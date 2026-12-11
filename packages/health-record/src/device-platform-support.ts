/**
 * iPhone and Android direct-Bluetooth support for every allowlisted model
 * (#586). The device pages state both separately and must never claim iPhone
 * support the app does not have.
 *
 * This is orthogonal to the Supported/Experimental status in
 * `device-support-status.ts`, which says how far the model's protocol is
 * proven. Platform support says on which phone the app can reach the model and
 * sync its records.
 *
 * Everything is derived from one fact per model, its {@link DeviceDataPath}:
 * how records reach the phone in the native app (`apps/native`). A native test
 * (`apps/native/lib/direct-devices/site-platform-support.test.ts`) checks every
 * model's data path against the native registries and transports.
 *
 *  - `ble`: records sync over Bluetooth LE, which both platforms have.
 *  - `bt_classic`: records sync only through the Bluetooth Classic (RFCOMM)
 *    module `apps/native/modules/bt-classic`, which is Android only (decided
 *    2026-11-13; iOS gives apps no RFCOMM to these devices). On iPhone the app
 *    still connects over Bluetooth LE for connection checks.
 *  - `connection_only`: the app connects and checks the device on both
 *    platforms, but no records sync from it.
 *  - `unreachable`: the app cannot connect to the model at all.
 *
 * Code is the source of truth; when it changes, update the data path here and
 * the native test tells you if you missed one.
 */
import {
  deviceSupport,
  type DeviceSupport,
  type DeviceSupportStatus,
} from "./device-support-status";
import {
  DIRECT_DEVICE_MODELS,
  type DirectDeviceFamily,
  type DirectDeviceIdentity,
  type DirectDeviceModelDescriptor,
} from "./direct-device-models";

export const DEVICE_PLATFORMS = ["ios", "android"] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];

export const DEVICE_DATA_PATHS = ["ble", "bt_classic", "connection_only", "unreachable"] as const;
export type DeviceDataPath = (typeof DEVICE_DATA_PATHS)[number];

/**
 * What the app does with a model on one platform:
 *
 *  - `sync`: the app connects and syncs records.
 *  - `connection_only`: the app connects and checks the device; no records.
 *  - `unavailable`: the app cannot connect to the model on this platform.
 */
export const PLATFORM_SUPPORT_LEVELS = ["sync", "connection_only", "unavailable"] as const;
export type PlatformSupportLevel = (typeof PLATFORM_SUPPORT_LEVELS)[number];

/**
 * A limit on `sync` the page must state next to it. Only iPhone has any.
 *
 *  - `already_paired`: Pebble. The app can start Bluetooth pairing only on
 *    Android (`modules/pebble-bond` is Android only), so on iPhone the watch
 *    must already be paired with the phone, for example by the Pebble app;
 *    otherwise the connection fails with `PEBBLE_PAIRING_UNSUPPORTED`.
 *  - `mac_address_bonding`: Huawei/Honor Bluetooth LE models. A watch that
 *    bonds with the older MAC-derived key needs the phone to know the watch's
 *    Bluetooth address, which iPhone hides, so its first sync fails there with
 *    `HUAWEI_MAC_UNAVAILABLE` (`transport/huawei.ts`). The watch picks its
 *    authentication method when it connects, so which models are affected is
 *    not known per model; newer watches that use HiChain sync on iPhone.
 */
export const PLATFORM_CAVEATS = ["already_paired", "mac_address_bonding"] as const;
export type PlatformCaveat = (typeof PLATFORM_CAVEATS)[number];

export type PlatformSupport = Readonly<{
  level: PlatformSupportLevel;
  /** Present only with `level: "sync"`. */
  caveat?: PlatformCaveat;
}>;

export type DevicePlatformSupport = Readonly<Record<DevicePlatform, PlatformSupport>>;

/**
 * The 41 Huawei/Honor watches upstream registers on `HuaweiBRCoordinator` /
 * `HonorBRCoordinator` (`transport: "br"` in `apps/native/lib/direct-devices/
 * models/huawei.ts`). Their history runs over RFCOMM
 * (`transport/huawei-rfcomm.ts`), so it syncs on Android only.
 */
export const HUAWEI_BT_CLASSIC_MODEL_IDS: ReadonlySet<string> = new Set([
  "honor_magicwatch_2",
  "honor_watch_4",
  "honor_watch_4_pro",
  "honor_watch_5",
  "honor_watch_5_pro",
  "honor_watch_6",
  "honor_watch_gs_3",
  "honor_watch_gs_pro",
  "huawei_talk_band_b6",
  "huawei_watch_3",
  "huawei_watch_3_pro",
  "huawei_watch_4",
  "huawei_watch_4_pro",
  "huawei_watch_5",
  "huawei_watch_6",
  "huawei_watch_6_pro",
  "huawei_watch_d2",
  "huawei_watch_d3",
  "huawei_watch_gt_2",
  "huawei_watch_gt_2_pro",
  "huawei_watch_gt_3",
  "huawei_watch_gt_3_pro",
  "huawei_watch_gt_3_se",
  "huawei_watch_gt_4",
  "huawei_watch_gt_5",
  "huawei_watch_gt_5_pro",
  "huawei_watch_gt_6",
  "huawei_watch_gt_6_pro",
  "huawei_watch_gt_7",
  "huawei_watch_gt_7_pro",
  "huawei_watch_gt_cyber",
  "huawei_watch_gt_runner",
  "huawei_watch_gt_runner_2",
  "huawei_watch_fit_2",
  "huawei_watch_fit_3",
  "huawei_watch_fit_4",
  "huawei_watch_fit_4_pro",
  "huawei_watch_fit_5",
  "huawei_watch_fit_5_pro",
  "huawei_watch_ultimate",
  "huawei_watch_ultimate_2",
]);

/**
 * Garmin Edge bike computers (`GARMIN_RFCOMM_MODEL_IDS` in
 * `apps/native/lib/direct-devices/models/garmin.ts`). The setup controller
 * starts their file sync only where the Bluetooth Classic module is available,
 * because the device may serve its files over RFCOMM only
 * (`transport/garmin-rfcomm.ts`). On iPhone they get connection checks.
 */
export function isGarminEdge(identity: DirectDeviceIdentity): boolean {
  return identity.family === "garmin" && identity.modelId.startsWith("garmin_edge_");
}

/**
 * Pebble models that talk Bluetooth Classic or have no built-in health. The
 * Pebble session resolves only the three Bluetooth LE models
 * (`pebbleIdentity` in `transport/pebble.ts`) and refuses the rest, so the
 * app cannot connect to these on either platform.
 */
export const UNREACHABLE_MODEL_IDS: ReadonlySet<string> = new Set([
  "pebble_classic",
  "pebble_steel",
  "pebble_time",
  "pebble_time_steel",
  "pebble_time_round",
]);

/**
 * How records from one model reach the phone. Models without a data path are
 * the `no_records_yet` rows of `DEVICE_SUPPORT_EXCEPTIONS` (Garmin navigators
 * and chest straps, scales and Casio watches without a capture path), less the
 * Bluetooth Classic and unreachable models above.
 */
export function deviceDataPath(identity: DirectDeviceIdentity): DeviceDataPath {
  if (identity.family === "huawei" && HUAWEI_BT_CLASSIC_MODEL_IDS.has(identity.modelId))
    return "bt_classic";
  if (isGarminEdge(identity)) return "bt_classic";
  if (UNREACHABLE_MODEL_IDS.has(identity.modelId)) return "unreachable";
  const support = deviceSupport(identity);
  if (support.status === "experimental" && support.reason === "no_records_yet")
    return "connection_only";
  return "ble";
}

/** iPhone caveats on Bluetooth LE sync, by family (see {@link PLATFORM_CAVEATS}). */
export const IOS_SYNC_CAVEATS: Readonly<Partial<Record<DirectDeviceFamily, PlatformCaveat>>> = {
  pebble: "already_paired",
  huawei: "mac_address_bonding",
};

const SYNC = { level: "sync" } as const;
const CONNECTION_ONLY = { level: "connection_only" } as const;
const UNAVAILABLE = { level: "unavailable" } as const;

/** iPhone and Android support for one registered model. */
export function devicePlatformSupport(identity: DirectDeviceIdentity): DevicePlatformSupport {
  switch (deviceDataPath(identity)) {
    case "ble": {
      const caveat = IOS_SYNC_CAVEATS[identity.family];
      return { ios: caveat ? { level: "sync", caveat } : SYNC, android: SYNC };
    }
    case "bt_classic":
      return { ios: CONNECTION_ONLY, android: SYNC };
    case "connection_only":
      return { ios: CONNECTION_ONLY, android: CONNECTION_ONLY };
    case "unreachable":
      return { ios: UNAVAILABLE, android: UNAVAILABLE };
  }
}

/** True when the model syncs records on that platform, caveats included. */
export function syncsOn(identity: DirectDeviceIdentity, platform: DevicePlatform): boolean {
  return devicePlatformSupport(identity)[platform].level === "sync";
}

/**
 * Model counts on one platform. The four buckets are disjoint and add up to
 * the number of models counted: `sync` has no caveat, `syncWithCaveat` has one.
 */
export type PlatformTally = Readonly<{
  sync: number;
  syncWithCaveat: number;
  connectionOnly: number;
  unavailable: number;
}>;

export type PlatformCounts = Readonly<Record<DevicePlatform, PlatformTally>> &
  Readonly<{ models: number }>;

/** Tallies iPhone and Android support over any list of registered models. */
export function countPlatformSupport(models: readonly DirectDeviceIdentity[]): PlatformCounts {
  const empty = () => ({ sync: 0, syncWithCaveat: 0, connectionOnly: 0, unavailable: 0 });
  const counts = { ios: empty(), android: empty() };
  for (const model of models) {
    const platforms = devicePlatformSupport(model);
    for (const platform of DEVICE_PLATFORMS) {
      const { level, caveat } = platforms[platform];
      const tally = counts[platform];
      if (level === "sync") {
        if (caveat) tally.syncWithCaveat += 1;
        else tally.sync += 1;
      } else if (level === "connection_only") tally.connectionOnly += 1;
      else tally.unavailable += 1;
    }
  }
  return { models: models.length, ...counts };
}

/**
 * Platform counts over the allowlist, optionally for one support status or
 * family. `platformSupportCounts({ status: "supported" })` is the basis for the
 * home page's device headline: `android.sync` and `ios.sync` are the Supported
 * models that sync on each phone without a caveat.
 */
export function platformSupportCounts(
  filter: Readonly<{ status?: DeviceSupportStatus; family?: DirectDeviceFamily }> = {},
): PlatformCounts {
  return countPlatformSupport(
    DIRECT_DEVICE_MODELS.filter(
      (model) =>
        (filter.family === undefined || model.family === filter.family) &&
        (filter.status === undefined || deviceSupport(model).status === filter.status),
    ),
  );
}

/**
 * One family's platform support, for a brand hub. `ios` and `android` are the
 * best level any model in the family reaches there; `iosCaveat` is the
 * family's iPhone caveat when some model syncs on iPhone with one.
 */
export type FamilyPlatformSupport = Readonly<{
  family: DirectDeviceFamily;
  ios: PlatformSupportLevel;
  android: PlatformSupportLevel;
  iosCaveat: PlatformCaveat | null;
  counts: PlatformCounts;
}>;

const LEVEL_RANK: Readonly<Record<PlatformSupportLevel, number>> = {
  sync: 2,
  connection_only: 1,
  unavailable: 0,
};

/** The best level one family reaches on each platform, with counts. */
export function familyPlatformSupport(family: DirectDeviceFamily): FamilyPlatformSupport {
  const models = DIRECT_DEVICE_MODELS.filter((model) => model.family === family);
  const best = (platform: DevicePlatform): PlatformSupportLevel =>
    models
      .map((model) => devicePlatformSupport(model)[platform].level)
      .reduce<PlatformSupportLevel>(
        (top, level) => (LEVEL_RANK[level] > LEVEL_RANK[top] ? level : top),
        "unavailable",
      );
  const iosCaveat =
    models
      .map((model) => devicePlatformSupport(model).ios)
      .find((ios) => ios.level === "sync" && ios.caveat)?.caveat ?? null;
  return {
    family,
    ios: best("ios"),
    android: best("android"),
    iosCaveat,
    counts: countPlatformSupport(models),
  };
}

export type DirectDevicePlatformEntry = DirectDeviceModelDescriptor &
  Readonly<{
    support: DeviceSupport;
    dataPath: DeviceDataPath;
    platforms: DevicePlatformSupport;
  }>;

/** Every registered model with its status, data path and platform support, in allowlist order. */
export function directDevicePlatformList(): readonly DirectDevicePlatformEntry[] {
  return DIRECT_DEVICE_MODELS.map((model) => ({
    ...model,
    support: deviceSupport(model),
    dataPath: deviceDataPath(model),
    platforms: devicePlatformSupport(model),
  }));
}
