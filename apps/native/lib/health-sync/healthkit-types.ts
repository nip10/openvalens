import type { HealthKitRecordType } from "./map-healthkit";

/**
 * HealthKit type identifiers per contract record type. Pure (no native
 * imports) so the module-based permission logic runs under `bun test`.
 */
export const HEALTHKIT_QUANTITY_TYPES = {
  weight: { identifier: "HKQuantityTypeIdentifierBodyMass", unit: "kg" },
  body_fat: { identifier: "HKQuantityTypeIdentifierBodyFatPercentage", unit: "%" },
  steps: { identifier: "HKQuantityTypeIdentifierStepCount", unit: "count" },
  heart_rate: { identifier: "HKQuantityTypeIdentifierHeartRate", unit: "count/min" },
  active_calories: { identifier: "HKQuantityTypeIdentifierActiveEnergyBurned", unit: "kcal" },
  distance: { identifier: "HKQuantityTypeIdentifierDistanceWalkingRunning", unit: "m" },
  // #655: vitals. HealthKit's HRV is SDNN (never RMSSD); `%` comes back as a
  // 0–1 fraction, scaled to percent by the mapper.
  hrv_sdnn: { identifier: "HKQuantityTypeIdentifierHeartRateVariabilitySDNN", unit: "ms" },
  oxygen_saturation: { identifier: "HKQuantityTypeIdentifierOxygenSaturation", unit: "%" },
  resting_heart_rate: { identifier: "HKQuantityTypeIdentifierRestingHeartRate", unit: "count/min" },
  respiratory_rate: { identifier: "HKQuantityTypeIdentifierRespiratoryRate", unit: "count/min" },
} as const;
export const HEALTHKIT_WORKOUT_TYPE = "HKWorkoutTypeIdentifier" as const;
export const HEALTHKIT_SLEEP_TYPE = "HKCategoryTypeIdentifierSleepAnalysis" as const;

type HealthKitQuantityRecordType = keyof typeof HEALTHKIT_QUANTITY_TYPES;

export type HealthKitReadIdentifier =
  | (typeof HEALTHKIT_QUANTITY_TYPES)[HealthKitQuantityRecordType]["identifier"]
  | typeof HEALTHKIT_WORKOUT_TYPE
  | typeof HEALTHKIT_SLEEP_TYPE;

/** The read identifier each synced HealthKit record type needs. */
export const HEALTHKIT_TYPE_IDENTIFIERS: Record<HealthKitRecordType, HealthKitReadIdentifier> = {
  weight: HEALTHKIT_QUANTITY_TYPES.weight.identifier,
  body_fat: HEALTHKIT_QUANTITY_TYPES.body_fat.identifier,
  steps: HEALTHKIT_QUANTITY_TYPES.steps.identifier,
  heart_rate: HEALTHKIT_QUANTITY_TYPES.heart_rate.identifier,
  active_calories: HEALTHKIT_QUANTITY_TYPES.active_calories.identifier,
  distance: HEALTHKIT_QUANTITY_TYPES.distance.identifier,
  workout: HEALTHKIT_WORKOUT_TYPE,
  sleep_segment: HEALTHKIT_SLEEP_TYPE,
  hrv_sdnn: HEALTHKIT_QUANTITY_TYPES.hrv_sdnn.identifier,
  oxygen_saturation: HEALTHKIT_QUANTITY_TYPES.oxygen_saturation.identifier,
  resting_heart_rate: HEALTHKIT_QUANTITY_TYPES.resting_heart_rate.identifier,
  respiratory_rate: HEALTHKIT_QUANTITY_TYPES.respiratory_rate.identifier,
};
