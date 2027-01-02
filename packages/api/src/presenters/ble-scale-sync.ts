import {
  SCALE_IMPORT_BATCH_SIZE,
  scaleImportReading,
  type ScaleImportReading,
} from "../contracts/ble-scale-sync";

export const SCALE_FILE_MAX_BYTES = 4 * 1024 * 1024;
const MAX_ROWS = 10000;

type Profile = {
  name: string | null;
  readings: ScaleImportReading[];
  duplicates: number;
  conflicts: number;
};

export type ScaleFile = { profiles: Profile[]; invalid: number };

function percentage(value: unknown): number | undefined {
  return typeof value === "number" && value > 0 && value < 100 ? value : undefined;
}

/** Parse locally. Never keep raw lines, device identifiers or unrecognized fields. */
export function parseBleScaleSync(text: string): ScaleFile {
  const groups = new Map<string | null, Map<string, ScaleImportReading | null>>();
  const duplicates = new Map<string | null, number>();
  let invalid = 0;
  let count = 0;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    if (++count > MAX_ROWS) throw new Error("SCALE_FILE_TOO_LARGE");
    let row: unknown;
    try {
      row = JSON.parse(line.trim());
    } catch {
      invalid++;
      continue;
    }
    if (
      !row ||
      typeof row !== "object" ||
      !("timestamp" in row) ||
      !("weight" in row) ||
      ("user" in row && (typeof row.user !== "string" || row.user.length > 200)) ||
      ("unit" in row && row.unit !== "kg") ||
      ("weightUnit" in row && row.weightUnit !== "kg")
    ) {
      invalid++;
      continue;
    }
    const name = "user" in row && typeof row.user === "string" && row.user.trim() ? row.user : null;
    const parsed = scaleImportReading.safeParse({
      measuredAt: row.timestamp,
      weightKg: row.weight,
      bodyFatPercent: percentage("bodyFatPercent" in row ? row.bodyFatPercent : undefined),
      bodyWaterPercent: percentage("waterPercent" in row ? row.waterPercent : undefined),
    });
    if (!parsed.success) {
      invalid++;
      continue;
    }
    const reading = parsed.data;
    const readings = groups.get(name) ?? new Map<string, ScaleImportReading | null>();
    groups.set(name, readings);
    const previous = readings.get(reading.measuredAt);
    if (previous === null) continue;
    if (!previous) readings.set(reading.measuredAt, reading);
    else if (
      previous.weightKg === reading.weightKg &&
      previous.bodyFatPercent === reading.bodyFatPercent &&
      previous.bodyWaterPercent === reading.bodyWaterPercent
    )
      duplicates.set(name, (duplicates.get(name) ?? 0) + 1);
    else readings.set(reading.measuredAt, null);
  }
  const profiles = Array.from(groups, ([name, byTime]) => {
    const readings = [...byTime.values()]
      .filter((item) => item !== null)
      .sort((a, b) => b.measuredAt.localeCompare(a.measuredAt));
    return {
      name,
      readings,
      duplicates: duplicates.get(name) ?? 0,
      conflicts: byTime.size - readings.length,
    };
  });
  return { profiles, invalid };
}

/** A file's profile name is never part of a request or an authorization decision. */
export function* selectedScaleBatches(
  profile: Profile,
  selected: ReadonlySet<string>,
  includeEstimates: boolean,
) {
  const readings = profile.readings
    .filter((r) => selected.has(r.measuredAt))
    .map((r) => (includeEstimates ? r : { measuredAt: r.measuredAt, weightKg: r.weightKg }));
  for (let start = 0; start < readings.length; start += SCALE_IMPORT_BATCH_SIZE)
    yield readings.slice(start, start + SCALE_IMPORT_BATCH_SIZE);
}
