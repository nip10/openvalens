import { expect, test } from "bun:test";

import {
  DEVICE_METRICS,
  FAMILY_CAPABILITIES,
  MODEL_METRIC_OVERRIDES,
  deviceCapabilities,
  deviceMetrics,
  familyMetrics,
} from "./device-capabilities";
import { deviceDataPath, syncsOn } from "./device-platform-support";
import { DIRECT_DEVICE_FAMILIES, DIRECT_DEVICE_MODELS } from "./direct-device-models";

const MODEL_IDS = new Set(DIRECT_DEVICE_MODELS.map((model) => model.modelId));

test("every family has capabilities with at least one metric", () => {
  for (const family of DIRECT_DEVICE_FAMILIES) {
    expect(FAMILY_CAPABILITIES[family].metrics.length).toBeGreaterThan(0);
    expect(familyMetrics(family).length).toBeGreaterThan(0);
  }
});

test("every override names a real model", () => {
  expect(Object.keys(MODEL_METRIC_OVERRIDES).filter((id) => !MODEL_IDS.has(id))).toEqual([]);
});

test("a model syncs metrics exactly when it syncs on some platform", () => {
  for (const model of DIRECT_DEVICE_MODELS) {
    const metrics = deviceMetrics(model);
    const syncs = syncsOn(model, "android") || syncsOn(model, "ios");
    expect({ id: model.modelId, any: metrics.length > 0 }).toEqual({
      id: model.modelId,
      any: syncs,
    });
    for (const metric of metrics) expect(DEVICE_METRICS).toContain(metric);
  }
});

test("family metrics are the union of its models', in display order", () => {
  for (const family of DIRECT_DEVICE_FAMILIES) {
    const union = new Set(
      DIRECT_DEVICE_MODELS.filter((model) => model.family === family).flatMap((model) =>
        deviceMetrics(model),
      ),
    );
    expect(familyMetrics(family)).toEqual(DEVICE_METRICS.filter((metric) => union.has(metric)));
    expect(deviceCapabilities(family).metrics).toEqual(familyMetrics(family));
  }
});

test("only Garmin syncs SpO2, respiration, HRV, resting heart rate and workouts", () => {
  const garminOnly = ["spo2", "respiration", "hrv", "resting_heart_rate", "workouts"] as const;
  for (const family of DIRECT_DEVICE_FAMILIES) {
    const metrics = familyMetrics(family);
    for (const metric of garminOnly) expect(metrics.includes(metric)).toBe(family === "garmin");
  }
  expect(deviceMetrics({ family: "garmin", modelId: "garmin_fenix_7" })).toContain("spo2");
  expect(deviceMetrics({ family: "garmin", modelId: "garmin_edge_540" })).toEqual(["workouts"]);
  expect(deviceDataPath({ family: "garmin", modelId: "garmin_edge_540" })).toBe("bt_classic");
});

test("model-specific gaps from the native registries", () => {
  expect(familyMetrics("moyoung")).not.toContain("steps");
  expect(deviceMetrics({ family: "fitpro", modelId: "colacao_2021" })).not.toContain("heart_rate");
  expect(deviceMetrics({ family: "fitpro", modelId: "fitpro_m6" })).toContain("heart_rate");
  expect(deviceMetrics({ family: "pebble", modelId: "pebble_2_duo" })).toEqual(["steps", "sleep"]);
  expect(deviceMetrics({ family: "ble_gatt", modelId: "beurer_bm59" })).toEqual(["blood_pressure"]);
  expect(deviceMetrics({ family: "ble_gatt", modelId: "polar_h10" })).toEqual(["heart_rate"]);
  expect(deviceMetrics({ family: "casio", modelId: "casio_gb-5600b" })).toEqual([]);
  expect(familyMetrics("ble_gatt")).toEqual(["heart_rate", "blood_pressure", "body_temperature"]);
});

test("the families that need a device key are the ones whose sync action takes one", () => {
  const withKey = DIRECT_DEVICE_FAMILIES.filter((family) =>
    FAMILY_CAPABILITIES[family].setup.includes("auth_key"),
  );
  expect(withKey.sort()).toEqual(["fossil_hr", "huami_legacy", "xiaomi", "zepp_os"]);
});
