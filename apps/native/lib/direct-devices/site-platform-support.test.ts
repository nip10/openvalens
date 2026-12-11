/**
 * Keeps the public iPhone/Android support and "what syncs" data
 * (`@openvalens/health-record/device-platform-support` and
 * `device-capabilities`, used by the device pages, #586) honest against the
 * native registries and protocol record types: a model must never be listed as
 * syncing on iPhone when the app reaches it only over Bluetooth Classic.
 */
import { expect, test } from "bun:test";

import {
  deviceMetrics,
  FAMILY_CAPABILITIES,
  type DeviceMetric,
} from "@openvalens/health-record/device-capabilities";
import {
  deviceDataPath,
  devicePlatformSupport,
  type DeviceDataPath,
} from "@openvalens/health-record/device-platform-support";

import { BANGLE_JS_MODELS } from "./models/bangle-js";
import { BLE_GATT_MODELS } from "./models/ble-gatt";
import { BLE_SCALE_MODELS } from "./models/ble-scale";
import { CASIO_MODELS } from "./models/casio";
import { COLMI_RING_MODELS } from "./models/colmi-ring";
import { FITPRO_MODELS } from "./models/fitpro";
import { FOSSIL_HR_MODELS } from "./models/fossil-hr";
import { GARMIN_MODELS, garminUsesRfcommFileTransfer } from "./models/garmin";
import { GLORYFIT_MODELS } from "./models/gloryfit";
import { HUAMI_LEGACY_MODELS } from "./models/huami-legacy";
import { HUAWEI_MODELS } from "./models/huawei";
import { MOYOUNG_MODELS } from "./models/moyoung";
import { PEBBLE_MODELS } from "./models/pebble";
import { XIAOMI_MODELS } from "./models/xiaomi";
import { ZEPP_OS_MODELS } from "./models/zepp-os";
import type { BangleJsRecord } from "./protocol/bangle-js";
import type { BleGattSample } from "./protocol/ble-gatt";
import type { WeightMeasurementSample } from "./protocol/ble-scale";
import type { CasioRecord } from "./protocol/casio";
import type { ColmiRingRecord } from "./protocol/colmi-ring";
import type { FitProRecord } from "./protocol/fitpro";
import type { GarminRecord } from "./protocol/garmin";
import type { GloryFitRecord } from "./protocol/gloryfit";
import type { HuaweiRecord } from "./protocol/huawei";
import type { HuamiLegacyRecord } from "./protocol/huami-legacy";
import type { MoyoungRecord } from "./protocol/moyoung";
import type { PebbleRecord } from "./protocol/pebble";
import type { FossilHrRecordType } from "./models/fossil-hr";
import type { DirectDeviceFamily } from "./setup/types";

/**
 * Every native record type and the metric the pages call it. `satisfies`
 * makes this exhaustive: a new record type fails type-checking until mapped.
 */
const RECORD_METRIC = {
  steps: "steps",
  steps_interval: "steps",
  heart_rate: "heart_rate",
  sleep_session: "sleep",
  oxygen_saturation: "spo2",
  respiratory_rate: "respiration",
  hrv_rmssd: "hrv",
  resting_heart_rate: "resting_heart_rate",
  workout: "workouts",
  weight_measurement: "weight",
  blood_pressure: "blood_pressure",
  body_temperature: "body_temperature",
} as const satisfies Record<
  | GarminRecord["type"]
  | HuaweiRecord["type"]
  | HuamiLegacyRecord["type"]
  | ColmiRingRecord["type"]
  | BangleJsRecord["type"]
  | GloryFitRecord["type"]
  | MoyoungRecord["type"]
  | FitProRecord["type"]
  | CasioRecord["type"]
  | PebbleRecord["type"]
  | BleGattSample["type"]
  | WeightMeasurementSample["type"]
  | FossilHrRecordType,
  DeviceMetric
>;

const metricsOf = (types: readonly (keyof typeof RECORD_METRIC)[]): DeviceMetric[] => [
  ...new Set(types.map((type) => RECORD_METRIC[type])),
];

/** Garmin wearables decode every `GarminRecord` type from their FIT files. */
const GARMIN_WEARABLE_TYPES = {
  steps: true,
  heart_rate: true,
  sleep_session: true,
  hrv_rmssd: true,
  resting_heart_rate: true,
  workout: true,
  oxygen_saturation: true,
  respiratory_rate: true,
} as const satisfies Record<GarminRecord["type"], true>;

const HUAWEI_TYPES = {
  steps: true,
  heart_rate: true,
  sleep_session: true,
} as const satisfies Record<HuaweiRecord["type"], true>;

type Expected = Readonly<{ path: DeviceDataPath; metrics: readonly DeviceMetric[] }>;
type Registry = readonly [
  DirectDeviceFamily,
  readonly { id: string }[],
  (model: never) => Expected,
];

const ble = (metrics: readonly DeviceMetric[]): Expected => ({ path: "ble", metrics });
const recordsOrConnectionOnly = (records: readonly (keyof typeof RECORD_METRIC)[]): Expected =>
  records.length > 0 ? ble(metricsOf(records)) : { path: "connection_only", metrics: [] };

/** What the native code does with each model, per registry. */
const REGISTRIES: readonly Registry[] = [
  // Per-minute steps with heart rate and sleep (`HelioStepMinute`, Zepp sleep
  // pages). SPP models fall back to BLE, which iOS always uses.
  ["zepp_os", ZEPP_OS_MODELS, () => ble(["steps", "heart_rate", "sleep"])],
  // Activity files carry steps only (`xiaomi-activity.ts`).
  ["xiaomi", XIAOMI_MODELS, () => ble(["steps"])],
  [
    "huawei",
    HUAWEI_MODELS,
    (model: (typeof HUAWEI_MODELS)[number]) => ({
      // The setup controller runs `runHuaweiBrSync` only where the
      // Bluetooth Classic module is supported (Android).
      path: model.transport === "br" ? "bt_classic" : "ble",
      metrics: metricsOf(Object.keys(HUAWEI_TYPES) as (keyof typeof HUAWEI_TYPES)[]),
    }),
  ],
  [
    "garmin",
    GARMIN_MODELS,
    (model: (typeof GARMIN_MODELS)[number]) =>
      model.sync
        ? ble(metricsOf(Object.keys(GARMIN_WEARABLE_TYPES) as (keyof typeof RECORD_METRIC)[]))
        : garminUsesRfcommFileTransfer(model.id)
          ? { path: "bt_classic", metrics: ["workouts"] }
          : { path: "connection_only", metrics: [] },
  ],
  [
    "ble_gatt",
    BLE_GATT_MODELS,
    (model: (typeof BLE_GATT_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
  [
    "ble_scale",
    BLE_SCALE_MODELS,
    (model: (typeof BLE_SCALE_MODELS)[number]) => recordsOrConnectionOnly(model.records),
  ],
  [
    "colmi_ring",
    COLMI_RING_MODELS,
    (model: (typeof COLMI_RING_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
  [
    "bangle_js",
    BANGLE_JS_MODELS,
    (model: (typeof BANGLE_JS_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
  [
    "gloryfit",
    GLORYFIT_MODELS,
    (model: (typeof GLORYFIT_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
  [
    "huami_legacy",
    HUAMI_LEGACY_MODELS,
    (model: (typeof HUAMI_LEGACY_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
  [
    "moyoung",
    MOYOUNG_MODELS,
    (model: (typeof MOYOUNG_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
  [
    "fitpro",
    FITPRO_MODELS,
    // Heart rate arrives only after the realtime request this flag gates.
    (model: (typeof FITPRO_MODELS)[number]) =>
      ble(
        metricsOf(
          model.records.filter((type) => type !== "heart_rate" || model.heartRateMeasurement),
        ),
      ),
  ],
  [
    "casio",
    CASIO_MODELS,
    (model: (typeof CASIO_MODELS)[number]) => recordsOrConnectionOnly(model.records),
  ],
  [
    "pebble",
    PEBBLE_MODELS,
    // The session resolves only the Bluetooth LE generations (`pebbleIdentity`).
    (model: (typeof PEBBLE_MODELS)[number]) =>
      model.bleOnly ? recordsOrConnectionOnly(model.records) : { path: "unreachable", metrics: [] },
  ],
  [
    "fossil_hr",
    FOSSIL_HR_MODELS,
    (model: (typeof FOSSIL_HR_MODELS)[number]) => ble(metricsOf(model.records)),
  ],
];

const sorted = (metrics: readonly DeviceMetric[]) => [...metrics].sort();

test("every native model's data path and metrics match the public data", () => {
  const mismatched: unknown[] = [];
  for (const [family, models, expected] of REGISTRIES) {
    for (const model of models) {
      const want = (expected as (model: unknown) => Expected)(model);
      const identity = { family, modelId: model.id };
      const got = { path: deviceDataPath(identity), metrics: sorted(deviceMetrics(identity)) };
      if (got.path !== want.path || got.metrics.join() !== sorted(want.metrics).join())
        mismatched.push({ id: model.id, want: { ...want, metrics: sorted(want.metrics) }, got });
    }
  }
  expect(mismatched).toEqual([]);
});

test("no model reached only over Bluetooth Classic syncs on iPhone", () => {
  const classic = [
    ...HUAWEI_MODELS.filter((model) => model.transport === "br").map((model) => ({
      family: "huawei" as const,
      modelId: model.id,
    })),
    ...GARMIN_MODELS.filter((model) => !model.sync && garminUsesRfcommFileTransfer(model.id)).map(
      (model) => ({ family: "garmin" as const, modelId: model.id }),
    ),
  ];
  expect(classic).toHaveLength(41 + 24);
  for (const identity of classic)
    expect(devicePlatformSupport(identity).ios.level).toBe("connection_only");
});

test("the families whose sync action takes a device key are the ones the pages say need one", () => {
  // `direct-device-settings.tsx` shows the key panel for Zepp OS and Xiaomi, and
  // for Fossil and legacy Huami before "Sync steps"; the rest sync without one.
  const withKey = (Object.keys(FAMILY_CAPABILITIES) as DirectDeviceFamily[]).filter((family) =>
    FAMILY_CAPABILITIES[family].setup.includes("auth_key"),
  );
  expect(withKey.sort()).toEqual(["fossil_hr", "huami_legacy", "xiaomi", "zepp_os"]);
});
