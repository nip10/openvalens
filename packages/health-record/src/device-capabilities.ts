/**
 * What each direct-device family and model syncs, and what setting it up
 * takes (#586), for the device pages.
 *
 * Derived from the native protocol code (`apps/native/lib/direct-devices`):
 * each family's record types and each registry's per-model `records`. A
 * native test (`site-platform-support.test.ts`) maps every native record type
 * to a {@link DeviceMetric} and fails when this file disagrees.
 *
 * Where a model syncs (iPhone, Android or neither) is in
 * `device-platform-support.ts`; a model with no data path syncs nothing here.
 */
import { deviceDataPath } from "./device-platform-support";
import {
  DIRECT_DEVICE_MODELS,
  type DirectDeviceFamily,
  type DirectDeviceIdentity,
} from "./direct-device-models";

/** Record kinds a device page can name, in display order. */
export const DEVICE_METRICS = [
  "steps",
  "heart_rate",
  "sleep",
  "spo2",
  "respiration",
  "hrv",
  "resting_heart_rate",
  "workouts",
  "weight",
  "blood_pressure",
  "body_temperature",
] as const;
export type DeviceMetric = (typeof DEVICE_METRICS)[number];

/**
 * When records are taken:
 *
 *  - `history`: stored records sync from the device when the app connects or
 *    when you tap sync.
 *  - `live`: readings are recorded only while the device is connected; there
 *    is no stored history (BLE health sensors). Some smart scales also send
 *    stored measurements on connection.
 *  - `history_and_live`: both (Bangle.js also streams live heart rate).
 */
export const DEVICE_CAPTURE_MODES = ["history", "live", "history_and_live"] as const;
export type DeviceCaptureMode = (typeof DEVICE_CAPTURE_MODES)[number];

/**
 * A setup step beyond scanning and connecting:
 *
 *  - `auth_key`: you enter the device's 16-byte key before syncing. The app
 *    has no vendor login, so it cannot fetch the key for you.
 *  - `confirm_on_watch`: newer Huawei/Honor watches ask you to confirm pairing
 *    on the watch on the first sync (30 seconds).
 *  - `bluetooth_pairing`: the phone's Bluetooth pairing prompt. Pebble always;
 *    Huawei/Honor Bluetooth Classic watches on Android.
 */
export const DEVICE_SETUP_STEPS = ["auth_key", "confirm_on_watch", "bluetooth_pairing"] as const;
export type DeviceSetupStep = (typeof DEVICE_SETUP_STEPS)[number];

export type FamilyCapabilities = Readonly<{
  /** What a model of this family syncs unless {@link MODEL_METRIC_OVERRIDES} says otherwise. */
  metrics: readonly DeviceMetric[];
  capture: DeviceCaptureMode;
  setup: readonly DeviceSetupStep[];
}>;

const WATCH = ["steps", "heart_rate", "sleep"] as const satisfies readonly DeviceMetric[];

/** Per family, from the native protocol and transport code. */
export const FAMILY_CAPABILITIES: Readonly<Record<DirectDeviceFamily, FamilyCapabilities>> = {
  // Per-minute steps with heart rate (`HelioStepMinute.heartRate`) and sleep
  // sessions (fetch type 0x48), or sleep estimated from activity minutes on
  // older models (`zepp-sleep-fallback.ts`). Key: `authKeyPanel` in settings.
  zepp_os: { metrics: WATCH, capture: "history", setup: ["auth_key"] },
  // Daily details/summary activity files: steps only (`xiaomi-activity.ts`).
  xiaomi: { metrics: ["steps"], capture: "history", setup: ["auth_key"] },
  // Service 0x07 history: `HuaweiRecord` (steps, heart rate, sleep). Auth is
  // automatic (MAC-derived key, HiChain or Honor PAKE).
  huawei: {
    metrics: WATCH,
    capture: "history",
    setup: ["confirm_on_watch", "bluetooth_pairing"],
  },
  // FIT files: `GarminRecord` (`garminFitRecordsFromMessages`). No key.
  garmin: {
    metrics: [
      "steps",
      "heart_rate",
      "sleep",
      "spo2",
      "respiration",
      "hrv",
      "resting_heart_rate",
      "workouts",
    ],
    capture: "history",
    setup: [],
  },
  // Live notifications only (`BleGattSample`); the model decides which one.
  ble_gatt: { metrics: ["heart_rate"], capture: "live", setup: [] },
  // `WeightMeasurementSample`, live and, on some scales, stored on connection.
  ble_scale: { metrics: ["weight"], capture: "live", setup: [] },
  colmi_ring: { metrics: WATCH, capture: "history", setup: [] },
  bangle_js: { metrics: ["steps", "heart_rate"], capture: "history_and_live", setup: [] },
  gloryfit: { metrics: WATCH, capture: "history", setup: [] },
  huami_legacy: { metrics: WATCH, capture: "history", setup: ["auth_key"] },
  // Steps are daily totals only on this protocol, so they are not synced.
  moyoung: { metrics: ["heart_rate", "sleep"], capture: "history", setup: [] },
  // 15-minute steps, staged sleep and realtime heart rate.
  fitpro: { metrics: WATCH, capture: "history", setup: [] },
  // Hourly step buckets; the Casio protocol carries no heart rate or sleep.
  casio: { metrics: ["steps"], capture: "history", setup: [] },
  // Health data log on "Sync steps". Pairing from the app is Android only.
  pebble: { metrics: WATCH, capture: "history", setup: ["bluetooth_pairing"] },
  // Activity file: per-minute steps and heart rate; no sleep upstream.
  fossil_hr: { metrics: ["steps", "heart_rate"], capture: "history", setup: ["auth_key"] },
};

/** Models that sync less, or something else, than their family default. */
export const MODEL_METRIC_OVERRIDES: Readonly<Record<string, readonly DeviceMetric[]>> = {
  // Blood-pressure cuffs and thermometers in the GATT sensor family.
  generic_blood_pressure_monitor: ["blood_pressure"],
  beurer_bm59: ["blood_pressure"],
  beurer_bm69: ["blood_pressure"],
  sanitas_sbm67: ["blood_pressure"],
  generic_health_thermometer: ["body_temperature"],
  femometer_vinca_2: ["body_temperature"],
  // The ColaCao coordinators disable heart-rate requests ("HR requests crash
  // the device"), and FitPro heart rate only arrives after that request.
  colacao_2021: ["steps", "sleep"],
  colacao_2023: ["steps", "sleep"],
  // No heart-rate sensor.
  pebble_2_duo: ["steps", "sleep"],
};

/** Garmin Edge bike computers sync recorded rides (activity FIT files) only. */
const GARMIN_EDGE_METRICS = ["workouts"] as const satisfies readonly DeviceMetric[];

/**
 * What one model syncs, on the platforms where it syncs at all. Empty for a
 * model with connection checks only or that the app cannot reach.
 */
export function deviceMetrics(identity: DirectDeviceIdentity): readonly DeviceMetric[] {
  const path = deviceDataPath(identity);
  if (path === "connection_only" || path === "unreachable") return [];
  if (Object.hasOwn(MODEL_METRIC_OVERRIDES, identity.modelId))
    return MODEL_METRIC_OVERRIDES[identity.modelId]!;
  if (identity.family === "garmin" && path === "bt_classic") return GARMIN_EDGE_METRICS;
  return FAMILY_CAPABILITIES[identity.family].metrics;
}

/** Every metric some model of the family syncs, in {@link DEVICE_METRICS} order. */
export function familyMetrics(family: DirectDeviceFamily): readonly DeviceMetric[] {
  const synced = new Set(
    DIRECT_DEVICE_MODELS.filter((model) => model.family === family).flatMap((model) =>
      deviceMetrics(model),
    ),
  );
  return DEVICE_METRICS.filter((metric) => synced.has(metric));
}

/** The capability facts a brand hub needs, with the metrics its models actually sync. */
export function deviceCapabilities(family: DirectDeviceFamily): FamilyCapabilities {
  const { capture, setup } = FAMILY_CAPABILITIES[family];
  return { metrics: familyMetrics(family), capture, setup };
}
