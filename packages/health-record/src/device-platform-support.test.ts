import { expect, test } from "bun:test";

import {
  DEVICE_DATA_PATHS,
  DEVICE_PLATFORMS,
  HUAWEI_BT_CLASSIC_MODEL_IDS,
  PLATFORM_SUPPORT_LEVELS,
  UNREACHABLE_MODEL_IDS,
  countPlatformSupport,
  deviceDataPath,
  devicePlatformSupport,
  directDevicePlatformList,
  familyPlatformSupport,
  isGarminEdge,
  platformSupportCounts,
  syncsOn,
  type PlatformCounts,
} from "./device-platform-support";
import { deviceSupport } from "./device-support-status";
import { DIRECT_DEVICE_FAMILIES, DIRECT_DEVICE_MODELS } from "./direct-device-models";

const MODELS_BY_ID = new Map(DIRECT_DEVICE_MODELS.map((model) => [model.modelId, model]));
const total = (tally: PlatformCounts["ios"]) =>
  tally.sync + tally.syncWithCaveat + tally.connectionOnly + tally.unavailable;

test("every allowlisted model has an iPhone and an Android entry", () => {
  const list = directDevicePlatformList();
  expect(list).toHaveLength(DIRECT_DEVICE_MODELS.length);
  for (const model of list) {
    expect(DEVICE_DATA_PATHS).toContain(model.dataPath);
    for (const platform of DEVICE_PLATFORMS) {
      const support = model.platforms[platform];
      expect(PLATFORM_SUPPORT_LEVELS).toContain(support.level);
      // A caveat qualifies sync, and only iPhone has any.
      if (support.caveat)
        expect({ platform, level: support.level }).toEqual({ platform: "ios", level: "sync" });
    }
  }
});

test("the Bluetooth Classic lists name real models of the right family", () => {
  expect(HUAWEI_BT_CLASSIC_MODEL_IDS.size).toBe(41);
  for (const id of HUAWEI_BT_CLASSIC_MODEL_IDS) expect(MODELS_BY_ID.get(id)?.family).toBe("huawei");
  expect(DIRECT_DEVICE_MODELS.filter(isGarminEdge)).toHaveLength(24);
  for (const id of UNREACHABLE_MODEL_IDS) expect(MODELS_BY_ID.get(id)?.family).toBe("pebble");
});

test("Bluetooth Classic models never sync on iPhone, and sync on Android", () => {
  const btClassic = DIRECT_DEVICE_MODELS.filter((model) => deviceDataPath(model) === "bt_classic");
  expect(btClassic).toHaveLength(41 + 24);
  for (const model of btClassic) {
    expect({ id: model.modelId, ...devicePlatformSupport(model) }).toEqual({
      id: model.modelId,
      ios: { level: "connection_only" },
      android: { level: "sync" },
    });
    expect(syncsOn(model, "ios")).toBe(false);
  }
});

test("no model syncs on iPhone but not on Android", () => {
  for (const model of DIRECT_DEVICE_MODELS) {
    if (syncsOn(model, "ios"))
      expect({ id: model.modelId, android: syncsOn(model, "android") }).toEqual({
        id: model.modelId,
        android: true,
      });
  }
});

test("a Supported model syncs on at least one platform", () => {
  for (const model of DIRECT_DEVICE_MODELS) {
    if (deviceSupport(model).status !== "supported") continue;
    expect({
      id: model.modelId,
      syncs: syncsOn(model, "android") || syncsOn(model, "ios"),
    }).toEqual({ id: model.modelId, syncs: true });
  }
});

test("no-records models sync nowhere, except the Huawei Bluetooth Classic watches on Android", () => {
  const mismatched: string[] = [];
  for (const model of DIRECT_DEVICE_MODELS) {
    const support = deviceSupport(model);
    const noRecords = support.status === "experimental" && support.reason === "no_records_yet";
    const path = deviceDataPath(model);
    const syncsNowhere = path === "connection_only" || path === "unreachable";
    // Since #422 these sync over RFCOMM on Android, but the public status still
    // says no records (#586 leaves that to the owner). They never sync on iPhone.
    const huaweiClassic = HUAWEI_BT_CLASSIC_MODEL_IDS.has(model.modelId);
    if (noRecords !== (syncsNowhere || huaweiClassic)) mismatched.push(model.modelId);
  }
  expect(mismatched).toEqual([]);
});

test("spot checks against the native code", () => {
  const ios = (family: Parameters<typeof deviceDataPath>[0]["family"], modelId: string) =>
    devicePlatformSupport({ family, modelId });
  expect(ios("garmin", "garmin_fenix_7")).toEqual({
    ios: { level: "sync" },
    android: { level: "sync" },
  });
  expect(ios("garmin", "garmin_edge_540")).toEqual({
    ios: { level: "connection_only" },
    android: { level: "sync" },
  });
  expect(ios("garmin", "garmin_hrm_pro_plus")).toEqual({
    ios: { level: "connection_only" },
    android: { level: "connection_only" },
  });
  expect(ios("huawei", "huawei_watch_gt_5")).toEqual({
    ios: { level: "connection_only" },
    android: { level: "sync" },
  });
  expect(ios("huawei", "huawei_band_8")).toEqual({
    ios: { level: "sync", caveat: "mac_address_bonding" },
    android: { level: "sync" },
  });
  expect(ios("pebble", "pebble_2_duo")).toEqual({
    ios: { level: "sync", caveat: "already_paired" },
    android: { level: "sync" },
  });
  expect(ios("pebble", "pebble_time")).toEqual({
    ios: { level: "unavailable" },
    android: { level: "unavailable" },
  });
  // Zepp OS models that default to SPP fall back to BLE, which iPhone uses.
  expect(ios("zepp_os", "amazfit_balance_3")).toEqual({
    ios: { level: "sync" },
    android: { level: "sync" },
  });
  expect(ios("ble_scale", "viatom_f8")).toEqual({
    ios: { level: "connection_only" },
    android: { level: "connection_only" },
  });
});

test("counts add up per platform, per status and per family", () => {
  const all = platformSupportCounts();
  expect(all.models).toBe(DIRECT_DEVICE_MODELS.length);
  for (const platform of DEVICE_PLATFORMS) expect(total(all[platform])).toBe(all.models);
  expect(all.android.syncWithCaveat).toBe(0);

  const supported = platformSupportCounts({ status: "supported" });
  const experimental = platformSupportCounts({ status: "experimental" });
  expect(supported.models + experimental.models).toBe(all.models);
  for (const platform of DEVICE_PLATFORMS) {
    for (const key of ["sync", "syncWithCaveat", "connectionOnly", "unavailable"] as const)
      expect(supported[platform][key] + experimental[platform][key]).toBe(all[platform][key]);
  }

  const byFamily = DIRECT_DEVICE_FAMILIES.map((family) => familyPlatformSupport(family).counts);
  expect(byFamily.reduce((sum, counts) => sum + counts.models, 0)).toBe(all.models);
  expect(byFamily.reduce((sum, counts) => sum + counts.ios.sync, 0)).toBe(all.ios.sync);
  expect(countPlatformSupport([])).toEqual({
    models: 0,
    ios: { sync: 0, syncWithCaveat: 0, connectionOnly: 0, unavailable: 0 },
    android: { sync: 0, syncWithCaveat: 0, connectionOnly: 0, unavailable: 0 },
  });
});

test("the headline count on iPhone never exceeds Android's, and every Supported model syncs on Android", () => {
  const supported = platformSupportCounts({ status: "supported" });
  expect(supported.android.sync).toBe(supported.models);
  expect(supported.ios.sync).toBeLessThan(supported.android.sync);
  // Garmin Edge (Android only) and Huawei/Honor BLE (caveat) keep these apart.
  expect(supported.ios.connectionOnly).toBe(
    DIRECT_DEVICE_MODELS.filter(
      (model) => isGarminEdge(model) && deviceSupport(model).status === "supported",
    ).length,
  );
});

test("family support is the best level any of its models reaches", () => {
  expect(familyPlatformSupport("huawei")).toMatchObject({
    ios: "sync",
    android: "sync",
    iosCaveat: "mac_address_bonding",
  });
  expect(familyPlatformSupport("garmin")).toMatchObject({ ios: "sync", iosCaveat: null });
  expect(familyPlatformSupport("pebble")).toMatchObject({
    ios: "sync",
    iosCaveat: "already_paired",
  });
  for (const family of DIRECT_DEVICE_FAMILIES) {
    expect(familyPlatformSupport(family).android).toBe("sync");
  }
});
