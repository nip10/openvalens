import type { RecordType } from "react-native-health-connect";

import type { MobileRecordType } from "./map-health-connect";

/**
 * HealthKit-only types: Health Connect stores whole sleep sessions, not
 * segments, and HRV as RMSSD, not SDNN (#655).
 */
export type HealthConnectRecordType = Exclude<MobileRecordType, "sleep_segment" | "hrv_sdnn">;

/** Contract record type ↔ Health Connect record type. One cursor per type. */
export const HEALTH_CONNECT_RECORD_TYPES = {
  weight: "Weight",
  body_fat: "BodyFat",
  steps: "Steps",
  heart_rate: "HeartRate",
  active_calories: "ActiveCaloriesBurned",
  distance: "Distance",
  sleep_session: "SleepSession",
  workout: "ExerciseSession",
  // #655: vitals. Members who connected before these were added are asked
  // for just these from Settings; everything else keeps syncing meanwhile.
  hrv_rmssd: "HeartRateVariabilityRmssd",
  oxygen_saturation: "OxygenSaturation",
  resting_heart_rate: "RestingHeartRate",
  respiratory_rate: "RespiratoryRate",
} as const satisfies Record<HealthConnectRecordType, RecordType>;

export const SYNCED_TYPES = Object.keys(HEALTH_CONNECT_RECORD_TYPES) as HealthConnectRecordType[];

export const isHealthConnectRecordType = (
  type: MobileRecordType,
): type is HealthConnectRecordType => type in HEALTH_CONNECT_RECORD_TYPES;
