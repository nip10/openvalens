import type { Database } from "@openvalens/db";
import { metricDefinition } from "@openvalens/db/schema/health-record";
import { BLOOD_MARKER_CODE_PREFIX } from "@openvalens/health-record";
import { serverI18n } from "@openvalens/i18n/server";
import { and, eq, like } from "drizzle-orm";

import {
  catalogLabMarkerFor,
  CUSTOM_LAB_MARKER_LIMITS,
  customLabMarkerCode,
} from "./presenters/lab-marker-catalog";
import { labUnitKey } from "./presenters/lab-report-draft";

/**
 * Which lab marker a name on a report means (#659, #654): shared by a
 * connected AI app's lab results (`ai-app-writes.ts`) and a scanned lab
 * report (`lab-report-drafts.ts`), so both find the same marker and keep the
 * same unit rule.
 *
 * A name finds one of the member's markers by code or by its stored name.
 * Otherwise it proposes a new marker: the catalog marker it names in English
 * or pt-PT ("Glicose" is `glucose`), stored under its English name like one
 * added on the Labs screen, or else a marker of the member's own, named as
 * printed. A marker keeps the one unit it was added with; nothing is
 * converted.
 */

export type LabMarkerRow = { code: string; displayName: string; unit: string | null };

/** The member's lab markers: `blood_marker_*` definitions in this workspace. */
export async function listLabMarkers(
  db: Database,
  organizationId: string,
): Promise<LabMarkerRow[]> {
  return db
    .select({
      code: metricDefinition.code,
      displayName: metricDefinition.displayName,
      unit: metricDefinition.unit,
    })
    .from(metricDefinition)
    .where(
      and(
        eq(metricDefinition.organizationId, organizationId),
        like(metricDefinition.code, `${BLOOD_MARKER_CODE_PREFIX}%`),
      ),
    );
}

/** A marker reference as written: `ferritin`, `blood_marker_ferritin`, "Vitamin D". */
export function labMarkerKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^blood_marker_/, "")
    .replace(/[\s-]+/g, "_");
}

export { labUnitKey };

/** Units a marker accepts: the one it already uses. A marker without one accepts none. */
export function acceptedLabUnits(marker: { unit: string | null }): string[] {
  const unit = marker.unit?.trim();
  return unit && unit.toLowerCase() !== "varies" ? [unit] : [];
}

/** A marker the member doesn't have yet, as a name would add it. */
export type NewLabMarker = {
  /** Without `blood_marker_`. */
  code: string;
  displayName: string;
  /** A catalog marker (named in English or pt-PT), not one of the member's own. */
  catalog: boolean;
};

/** The marker a name would add, or `null` when the name can't be one. */
export function newLabMarker(name: string): NewLabMarker | null {
  const entry = catalogLabMarkerFor(name, [serverI18n("en"), serverI18n("pt-PT")]);
  if (entry)
    return { code: entry.code, displayName: serverI18n("en")._(entry.name), catalog: true };
  const displayName = name.trim();
  const code = customLabMarkerCode(displayName);
  return code && displayName.length <= CUSTOM_LAB_MARKER_LIMITS.name
    ? { code, displayName, catalog: false }
    : null;
}

export type LabMarkerMatch =
  | { kind: "existing"; marker: LabMarkerRow }
  | { kind: "new"; marker: NewLabMarker }
  | null;

/** Finds names among the member's markers, or the new marker each would add. */
export function createLabMarkerMatcher(markers: readonly LabMarkerRow[]) {
  const byKey = new Map<string, LabMarkerRow>();
  for (const marker of markers) {
    byKey.set(labMarkerKey(marker.code), marker);
    if (!byKey.has(labMarkerKey(marker.displayName)))
      byKey.set(labMarkerKey(marker.displayName), marker);
  }
  const byCode = new Map(markers.map((marker) => [marker.code, marker]));
  return (name: string): LabMarkerMatch => {
    const proposal = newLabMarker(name);
    const marker =
      byKey.get(labMarkerKey(name)) ??
      (proposal ? byCode.get(`${BLOOD_MARKER_CODE_PREFIX}${proposal.code}`) : undefined);
    if (marker) return { kind: "existing", marker };
    return proposal ? { kind: "new", marker: proposal } : null;
  };
}
