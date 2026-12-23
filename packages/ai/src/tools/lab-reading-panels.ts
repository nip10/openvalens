import {
  decorateMarkersWithContext,
  type BloodMarker,
  type BloodPanel,
  type BloodPanelWithContext,
} from "@openvalens/clinical";
import type { Database } from "@openvalens/db";
import { listLabReadings, type LabReading } from "@openvalens/labs";

/**
 * Lab results as blood panels, for the AI tools (labs, outOfRange,
 * panelCompare) and the MCP lab history.
 *
 * Lab results live as `blood_marker_*` metric samples: the Labs screen, the
 * exports and the lab write tools all use them. The `blood_panel` and
 * `blood_marker` tables are no longer written, so tools that read them saw no
 * labs at all. This builds the panel shape those tools expect from the same
 * readings the Labs screen lists: one panel per day with results, each marker
 * with the lab's own range and a HIGH/LOW flag when the value is outside it.
 */

const BLOOD_MARKER_PREFIX = "blood_marker_";

/** The day a reading was taken, as recorded (`YYYY-MM-DD`). */
export function labReadingDay(reading: Pick<LabReading, "sampledAt">): string {
  return reading.sampledAt.slice(0, 10);
}

/** A stable panel id for a day: `2026-12-17` → 20261217. */
export function labPanelId(day: string): number {
  return Number(day.replaceAll("-", ""));
}

/** The marker key without the `blood_marker_` prefix (`ferritin`). */
export function labMarkerKey(code: string): string {
  return code.startsWith(BLOOD_MARKER_PREFIX) ? code.slice(BLOOD_MARKER_PREFIX.length) : code;
}

/**
 * The section a lab report prints a marker under. Same grouping as the Labs
 * screen (`packages/api/src/presenters/labs.ts`), in English for the models.
 */
const CATEGORY_MARKERS: ReadonlyArray<readonly [string, readonly string[]]> = [
  [
    "Lipids",
    [
      "total_cholesterol",
      "cholesterol",
      "ldl",
      "hdl",
      "non_hdl",
      "triglycerides",
      "apob",
      "lipoprotein_a",
    ],
  ],
  [
    "Metabolic",
    [
      "glucose",
      "hba1c",
      "insulin",
      "creatinine",
      "egfr",
      "urea",
      "bun",
      "uric_acid",
      "alt",
      "ast",
      "ggt",
      "alp",
      "bilirubin",
      "albumin",
      "sodium",
      "potassium",
      "calcium",
    ],
  ],
  [
    "Blood count and iron",
    [
      "hemoglobin",
      "haemoglobin",
      "hematocrit",
      "rbc",
      "wbc",
      "platelets",
      "mcv",
      "ferritin",
      "iron",
      "transferrin",
      "transferrin_saturation",
      "tibc",
    ],
  ],
  ["Thyroid", ["tsh", "free_t4", "ft4", "t4", "free_t3", "ft3", "t3"]],
  ["Vitamins", ["vitamin_d", "vitamin_b12", "b12", "folate", "vitamin_b9"]],
  ["Inflammation", ["hs_crp", "crp", "esr"]],
];
const CATEGORY_BY_KEY = new Map(
  CATEGORY_MARKERS.flatMap(([category, keys]) => keys.map((key) => [key, category] as const)),
);

export function labMarkerCategory(code: string): string {
  return CATEGORY_BY_KEY.get(labMarkerKey(code).toLowerCase()) ?? "Other";
}

/** HIGH or LOW when the value is outside the lab's own range, else null. */
export function labReadingFlag(
  value: number,
  range: LabReading["referenceRange"],
): "HIGH" | "LOW" | null {
  if (!range || !Number.isFinite(value)) return null;
  if (range.low !== null && value < range.low) return "LOW";
  if (range.high !== null && value > range.high) return "HIGH";
  return null;
}

function panelForDay(organizationId: string, day: string): BloodPanel {
  return {
    id: labPanelId(day),
    organizationId,
    date: day,
    context: null,
    facility: null,
    physician: null,
    sourceFile: null,
    pdfPath: null,
    notes: null,
    createdAt: `${day}T00:00:00.000Z`,
  };
}

/** One panel per day with results, newest first, at most `limit`. */
export function labPanelsFromReadings(
  organizationId: string,
  readings: readonly LabReading[],
  limit: number,
): BloodPanel[] {
  const days = [...new Set(readings.map(labReadingDay))].sort().reverse();
  return days.slice(0, Math.max(0, limit)).map((day) => panelForDay(organizationId, day));
}

/** The markers recorded on one day, in report order (by category, then name). */
export function labMarkersForDay(
  organizationId: string,
  readings: readonly LabReading[],
  day: string,
): BloodMarker[] {
  const panelId = labPanelId(day);
  // Newest reading first per marker: a day with a corrected result keeps one.
  const byCode = new Map<string, LabReading>();
  for (const reading of readings) {
    if (labReadingDay(reading) !== day) continue;
    const kept = byCode.get(reading.code);
    if (!kept || reading.sampledAt > kept.sampledAt) byCode.set(reading.code, reading);
  }
  const order = new Map(CATEGORY_MARKERS.map(([category], index) => [category, index]));
  return [...byCode.values()]
    .map((reading, index): BloodMarker => {
      const range = reading.referenceRange;
      return {
        id: panelId * 1000 + index,
        organizationId,
        panelId,
        category: labMarkerCategory(reading.code),
        subcategory: null,
        testName: reading.displayName,
        testKey: labMarkerKey(reading.code),
        valueNumeric: reading.value,
        valueText: null,
        unit: reading.unit,
        refRangeLow: range?.low ?? null,
        refRangeHigh: range?.high ?? null,
        refRangeText: range?.text ?? null,
        flag: labReadingFlag(reading.value, range),
      };
    })
    .sort(
      (a, b) =>
        (order.get(a.category) ?? order.size) - (order.get(b.category) ?? order.size) ||
        a.testName.localeCompare(b.testName),
    );
}

/** One day's panel with its markers, or null when nothing was recorded that day. */
export function labPanelFromReadings(
  organizationId: string,
  readings: readonly LabReading[],
  panelId: number,
): BloodPanelWithContext | null {
  const day = [...new Set(readings.map(labReadingDay))].find((d) => labPanelId(d) === panelId);
  if (!day) return null;
  const { markers, outOfRangeCount } = decorateMarkersWithContext(
    labMarkersForDay(organizationId, readings, day),
    [],
  );
  return {
    panel: panelForDay(organizationId, day),
    markers,
    markerInfos: [],
    outOfRangeCount,
  };
}

/** One recorded lab result with the day and panel it belongs to. */
export type LabResultRow = BloodMarker & { date: string };

/**
 * Lab results from days in `[from, to]` (`YYYY-MM-DD`), newest day first,
 * optionally for one marker key (`ferritin` or `blood_marker_ferritin`).
 */
export function labResultRowsFromReadings(
  organizationId: string,
  readings: readonly LabReading[],
  filter: { from: string; to: string; marker?: string },
): LabResultRow[] {
  const key = filter.marker ? labMarkerKey(filter.marker.trim().toLowerCase()) : undefined;
  const days = [...new Set(readings.map(labReadingDay))]
    .filter((day) => day >= filter.from && day <= filter.to)
    .sort()
    .reverse();
  return days.flatMap((day) =>
    labMarkersForDay(organizationId, readings, day)
      .filter((marker) => !key || marker.testKey.toLowerCase() === key)
      .map((marker) => ({ ...marker, date: day })),
  );
}

/** {@link labResultRowsFromReadings} over the workspace's stored readings. */
export async function listLabResultRows(
  db: Database,
  organizationId: string,
  filter: { from: string; to: string; marker?: string },
): Promise<LabResultRow[]> {
  return labResultRowsFromReadings(
    organizationId,
    await listLabReadings(db, organizationId),
    filter,
  );
}
