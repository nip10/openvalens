import type { CanonicalRowRef } from "./persist-canonical-records";

/** Only data needed for an inline receipt. Never send source identifiers or raw payloads. */
export type MobileReading =
  | { at: string; endAt: string }
  | { at: string; value: number; unit: string };

/** Use actual writes, including grouped HealthKit nights, never proposed uploads. */
export function latestMobileReading(
  inserted: readonly CanonicalRowRef[],
  superseded: readonly number[],
): MobileReading | undefined {
  const hidden = new Set(superseded);
  let latest: MobileReading | undefined;
  for (const row of inserted) {
    if (hidden.has(row.id)) continue;
    const reading =
      row.table === "metric_sample"
        ? { at: row.metric.sampledAt, value: row.metric.value, unit: row.metric.unit }
        : row.event;
    if (reading && (!latest || Date.parse(reading.at) > Date.parse(latest.at))) latest = reading;
  }
  return latest;
}
