/**
 * Canonical metric taxonomy (Issue #17 — bounded read-side).
 *
 * Stable, in-memory vocabulary of metric codes downstream packages can
 * consume. Mirrors the anchovy `metric-taxonomy.ts` shape: every code
 * is a stable identifier, `canonicalizeMetricCode` resolves legacy
 * aliases (e.g. `heartRate` → `heart_rate`), and
 * `getMetricDefinition` looks up the canonical record.
 *
 * Pure — no DB calls. The catalog loader (`metric-loader.ts`) reads
 * tenant rows from `metric_definition` for the active org; this file
 * is the shared reference vocabulary used by that loader and by any
 * downstream package that needs to interpret metric codes.
 *
 * `weight`, `steps`, `heart_rate` and `sleep_duration` are the anchovy
 * source codes (Health Connect ingest writes them). `height`,
 * `resting_heart_rate`, `sleep_session` and `blood_marker` are target
 * extensions used by body/sleep/clinical read paths. The `blood_marker_*` family is exposed
 * as a wildcard prefix; specific markers (glucose, hba1c, ast, …) live
 * on the tenant `metric_definition` table.
 */

export type CanonicalMetricCode =
  | "weight"
  | "steps"
  | "heart_rate"
  | "sleep_duration"
  | "height"
  | "resting_heart_rate"
  | "sleep_session"
  | "blood_marker"
  | "body_fat"
  | "active_calories"
  | "distance"
  | "hrv_rmssd"
  | "provider_score"
  | "body_temperature"
  | "blood_pressure_systolic"
  | "blood_pressure_diastolic"
  | "blood_pressure_mean_arterial"
  | "muscle_mass"
  | "body_water"
  | "bone_mass"
  | "oxygen_saturation"
  | "respiratory_rate"
  | "hrv_sdnn";

export type CanonicalMetricCategory = "body" | "activity" | "vitals" | "cardiac" | "sleep" | "labs";

export type CanonicalMetricValueType = "number" | "text" | "boolean" | "json";

export type CanonicalMetricAggregation = "latest" | "sum" | "avg";

export type CanonicalMetricDefinition = {
  code: CanonicalMetricCode;
  displayName: string;
  category: CanonicalMetricCategory;
  unit: string;
  valueType: CanonicalMetricValueType;
  aggregationDefault: CanonicalMetricAggregation;
  /**
   * Source vocabulary the source-priority resolver considers valid for
   * this metric. Wildcard families (`blood_marker`) opt in to every
   * known source type.
   */
  supportedSources: readonly string[];
  /**
   * `true` when the metric can have a stable default source priority
   * order. Family-history and manual override slots are always
   * available; only metrics with `hasDefaultPriority === true` can
   * short-circuit to a non-null default without a stored preference.
   */
  hasDefaultPriority: boolean;
};

const METRIC_TAXONOMY: Record<CanonicalMetricCode, CanonicalMetricDefinition> = {
  weight: {
    code: "weight",
    displayName: "Weight",
    category: "body",
    unit: "kg",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["watch", "phone", "scale"]),
    hasDefaultPriority: true,
  },
  steps: {
    code: "steps",
    displayName: "Steps",
    category: "activity",
    unit: "count",
    valueType: "number",
    aggregationDefault: "sum",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
  heart_rate: {
    code: "heart_rate",
    displayName: "Heart Rate",
    category: "cardiac",
    unit: "bpm",
    valueType: "number",
    aggregationDefault: "avg",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
  sleep_duration: {
    code: "sleep_duration",
    displayName: "Sleep Duration",
    category: "sleep",
    unit: "min",
    valueType: "number",
    aggregationDefault: "sum",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
  height: {
    code: "height",
    displayName: "Height",
    category: "body",
    unit: "cm",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["watch", "phone", "manual"]),
    hasDefaultPriority: false,
  },
  resting_heart_rate: {
    code: "resting_heart_rate",
    displayName: "Resting Heart Rate",
    category: "vitals",
    unit: "bpm",
    valueType: "number",
    aggregationDefault: "avg",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
  sleep_session: {
    code: "sleep_session",
    displayName: "Sleep Session",
    category: "sleep",
    unit: "min",
    valueType: "number",
    aggregationDefault: "sum",
    supportedSources: Object.freeze(["watch", "phone", "ring"]),
    hasDefaultPriority: true,
  },
  blood_marker: {
    code: "blood_marker",
    displayName: "Blood Marker",
    category: "labs",
    unit: "varies",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["watch", "phone", "lab"]),
    hasDefaultPriority: true,
  },
  // Issue #45 — wearable types the mobile ingest contract carries.
  body_fat: {
    code: "body_fat",
    displayName: "Body Fat",
    category: "body",
    unit: "%",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["scale", "phone", "watch"]),
    hasDefaultPriority: true,
  },
  active_calories: {
    code: "active_calories",
    displayName: "Active Calories",
    category: "activity",
    unit: "kcal",
    valueType: "number",
    aggregationDefault: "sum",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
  distance: {
    code: "distance",
    displayName: "Distance",
    category: "activity",
    unit: "m",
    valueType: "number",
    aggregationDefault: "sum",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
  // Issue #60 — what cloud wearable adapters add beyond the phone: overnight
  // HRV (RMSSD, milliseconds) and a vendor's own 0–100 style score (Oura
  // readiness, Whoop recovery, Polar Nightly Recharge). A provider score is
  // the vendor's number as reported, tagged with its kind in the sample
  // metadata; it is never computed or reinterpreted here.
  hrv_rmssd: {
    code: "hrv_rmssd",
    displayName: "Heart Rate Variability (RMSSD)",
    category: "cardiac",
    unit: "ms",
    valueType: "number",
    aggregationDefault: "avg",
    supportedSources: Object.freeze(["watch", "ring", "phone"]),
    hasDefaultPriority: true,
  },
  provider_score: {
    code: "provider_score",
    displayName: "Provider Score",
    category: "vitals",
    unit: "score",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["watch", "ring"]),
    hasDefaultPriority: false,
  },
  // Issue #423 — standard GATT sensor metrics published by BLE devices.
  body_temperature: {
    code: "body_temperature",
    displayName: "Body Temperature",
    category: "vitals",
    unit: "°C",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["ble_sensor", "watch", "phone"]),
    hasDefaultPriority: true,
  },
  blood_pressure_systolic: {
    code: "blood_pressure_systolic",
    displayName: "Blood Pressure (Systolic)",
    category: "vitals",
    unit: "mmHg",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["ble_sensor", "watch", "phone"]),
    hasDefaultPriority: true,
  },
  blood_pressure_diastolic: {
    code: "blood_pressure_diastolic",
    displayName: "Blood Pressure (Diastolic)",
    category: "vitals",
    unit: "mmHg",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["ble_sensor", "watch", "phone"]),
    hasDefaultPriority: true,
  },
  blood_pressure_mean_arterial: {
    code: "blood_pressure_mean_arterial",
    displayName: "Blood Pressure (Mean Arterial)",
    category: "vitals",
    unit: "mmHg",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["ble_sensor", "watch", "phone"]),
    hasDefaultPriority: true,
  },
  // Issue #424 — body composition derived from a smart scale's weight and
  // bio-impedance measurement. The scale reports weight and impedance; the
  // server estimates these values, so they share the scale/ble_sensor sources.
  muscle_mass: {
    code: "muscle_mass",
    displayName: "Muscle Mass",
    category: "body",
    unit: "kg",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["scale", "ble_sensor", "phone", "watch"]),
    hasDefaultPriority: true,
  },
  body_water: {
    code: "body_water",
    displayName: "Body Water",
    category: "body",
    unit: "%",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["scale", "ble_sensor", "phone", "watch"]),
    hasDefaultPriority: true,
  },
  bone_mass: {
    code: "bone_mass",
    displayName: "Bone Mass",
    category: "body",
    unit: "kg",
    valueType: "number",
    aggregationDefault: "latest",
    supportedSources: Object.freeze(["scale", "ble_sensor", "phone", "watch"]),
    hasDefaultPriority: true,
  },
  // Standard physiological measurements wearables record (Garmin FIT
  // `spo2_data` / `respiration_rate`); averaged per day like heart rate.
  oxygen_saturation: {
    code: "oxygen_saturation",
    displayName: "Blood Oxygen (SpO₂)",
    category: "vitals",
    unit: "%",
    valueType: "number",
    aggregationDefault: "avg",
    supportedSources: Object.freeze(["watch", "ring", "ble_sensor", "phone"]),
    hasDefaultPriority: true,
  },
  respiratory_rate: {
    code: "respiratory_rate",
    displayName: "Respiratory Rate",
    category: "vitals",
    unit: "breaths/min",
    valueType: "number",
    aggregationDefault: "avg",
    supportedSources: Object.freeze(["watch", "ring", "phone"]),
    hasDefaultPriority: true,
  },
  // Issue #655 — Apple Health stores HRV as SDNN, not RMSSD. The two are
  // different measures with different typical values, so SDNN is its own
  // code and never converted into (or mixed with) `hrv_rmssd`.
  hrv_sdnn: {
    code: "hrv_sdnn",
    displayName: "Heart Rate Variability (SDNN)",
    category: "cardiac",
    unit: "ms",
    valueType: "number",
    aggregationDefault: "avg",
    supportedSources: Object.freeze(["watch", "phone"]),
    hasDefaultPriority: true,
  },
};

const METRIC_CODE_ALIASES = Object.freeze({
  // Source parity: instantaneous heart-rate samples are `heart_rate`,
  // not resting heart rate.
  heartRate: "heart_rate",
  restingHeartRate: "resting_heart_rate",
  sleepSession: "sleep_session",
  bloodMarker: "blood_marker",
  weightKg: "weight",
  heightCm: "height",
  bodyFat: "body_fat",
  activeCalories: "active_calories",
} as const satisfies Record<string, CanonicalMetricCode>);

export const CANONICAL_METRIC_CODES = Object.freeze(
  Object.keys(METRIC_TAXONOMY) as CanonicalMetricCode[],
);

export const CANONICAL_METRIC_DEFINITIONS = Object.freeze(
  CANONICAL_METRIC_CODES.map((code) => METRIC_TAXONOMY[code]),
);

/** Blood-marker family prefix (`blood_marker_glucose`, `blood_marker_hba1c`, …). */
export const BLOOD_MARKER_CODE_PREFIX = "blood_marker_";

export function isCanonicalMetricCode(code: string): code is CanonicalMetricCode {
  return Object.hasOwn(METRIC_TAXONOMY, code);
}

export function isBloodMarkerFamilyCode(code: string): boolean {
  return code.startsWith(BLOOD_MARKER_CODE_PREFIX);
}

export function canonicalizeMetricCode(code: string): string {
  const aliased = METRIC_CODE_ALIASES[code as keyof typeof METRIC_CODE_ALIASES] ?? code;
  if (isCanonicalMetricCode(aliased)) return aliased;
  if (isBloodMarkerFamilyCode(aliased)) return aliased;
  return aliased;
}

export function getMetricDefinition(code: string): CanonicalMetricDefinition | undefined {
  const canonical = canonicalizeMetricCode(code);
  if (isCanonicalMetricCode(canonical)) return METRIC_TAXONOMY[canonical];
  if (isBloodMarkerFamilyCode(canonical)) return METRIC_TAXONOMY.blood_marker;
  return undefined;
}

/**
 * Default source-priority order for a canonical metric code. The
 * resolver falls back to the order when no stored preference exists.
 * Mirrors the anchor `DEFAULT_SOURCE_PRIORITY` resolution, but only for
 * canonical metric codes with `hasDefaultPriority === true`.
 */
export function getDefaultSourcePriorityOrder(code: string): readonly string[] | null {
  const definition = getMetricDefinition(code);
  if (!definition || !definition.hasDefaultPriority) return null;
  switch (definition.code) {
    case "weight":
      return Object.freeze(["phone", "watch", "scale"]);
    case "steps":
    case "heart_rate":
    case "sleep_duration":
      return Object.freeze(["watch", "phone"]);
    case "height":
      return Object.freeze(["manual", "watch", "phone"]);
    case "resting_heart_rate":
      return Object.freeze(["watch", "phone"]);
    case "sleep_session":
      return Object.freeze(["watch", "ring", "phone"]);
    case "blood_marker":
      return Object.freeze(["lab", "phone", "watch"]);
    case "body_fat":
      return Object.freeze(["scale", "phone", "watch"]);
    case "active_calories":
    case "distance":
      return Object.freeze(["watch", "phone"]);
    case "hrv_rmssd":
      return Object.freeze(["ring", "watch", "phone"]);
    case "provider_score":
      return null;
    case "body_temperature":
    case "blood_pressure_systolic":
    case "blood_pressure_diastolic":
    case "blood_pressure_mean_arterial":
      return Object.freeze(["ble_sensor", "watch", "phone"]);
    case "muscle_mass":
    case "body_water":
    case "bone_mass":
      return Object.freeze(["scale", "ble_sensor", "phone", "watch"]);
    case "oxygen_saturation":
      return Object.freeze(["watch", "ring", "ble_sensor", "phone"]);
    case "respiratory_rate":
      return Object.freeze(["watch", "ring", "phone"]);
    case "hrv_sdnn":
      return Object.freeze(["watch", "phone"]);
  }
}
