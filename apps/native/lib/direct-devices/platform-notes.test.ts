import { expect, test } from "bun:test";

import { directDeviceIntroNotes, phonePlatform, platformSyncCaveat } from "./platform-notes";

test("phonePlatform maps iOS and Android and ignores other hosts", () => {
  expect(phonePlatform("ios")).toBe("ios");
  expect(phonePlatform("android")).toBe("android");
  expect(phonePlatform("web")).toBeNull();
  expect(phonePlatform("macos")).toBeNull();
});

test("Android intro: Huawei/Honor Bluetooth Classic watches and Garmin Edge sync, no pairing caveat", () => {
  expect(directDeviceIntroNotes("android")).toEqual({
    huaweiBtClassicSyncs: true,
    huaweiMacCaveat: false,
    garminEdgeSyncs: true,
  });
});

test("iPhone intro: connection checks only for Bluetooth Classic and Edge, plus the pairing caveat", () => {
  expect(directDeviceIntroNotes("ios")).toEqual({
    huaweiBtClassicSyncs: false,
    huaweiMacCaveat: true,
    garminEdgeSyncs: false,
  });
});

test("intro claims nothing platform-specific without a phone platform", () => {
  expect(directDeviceIntroNotes(null)).toEqual({
    huaweiBtClassicSyncs: false,
    huaweiMacCaveat: false,
    garminEdgeSyncs: false,
  });
});

test("Huawei/Honor Bluetooth LE watches carry the iPhone pairing caveat only on iPhone", () => {
  const band = { family: "huawei", modelId: "huawei_band_8" } as const;
  expect(platformSyncCaveat(band, "ios")).toBe("mac_address_bonding");
  expect(platformSyncCaveat(band, "android")).toBeNull();
  expect(platformSyncCaveat(band, null)).toBeNull();
});

test("Bluetooth Classic watches get no sync caveat: on iPhone they do not sync at all", () => {
  const watch = { family: "huawei", modelId: "huawei_watch_gt_4" } as const;
  expect(platformSyncCaveat(watch, "ios")).toBeNull();
  expect(platformSyncCaveat(watch, "android")).toBeNull();
});

test("Pebble carries the already-paired caveat on iPhone", () => {
  const pebble = { family: "pebble", modelId: "pebble_time_2" } as const;
  expect(platformSyncCaveat(pebble, "ios")).toBe("already_paired");
  expect(platformSyncCaveat(pebble, "android")).toBeNull();
});
