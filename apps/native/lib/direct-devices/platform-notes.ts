/**
 * Phone-specific facts for the direct-device settings copy, read from the
 * shared iPhone/Android support data (`@openvalens/health-record/
 * device-platform-support`) so the app's text cannot drift from the device
 * pages. Returns facts, not copy: the component maps them through the Lingui
 * `t` macro.
 */
import {
  deviceDataPath,
  devicePlatformSupport,
  isGarminEdge,
  type DevicePlatform,
  type PlatformCaveat,
} from "@openvalens/health-record/device-platform-support";
import {
  DIRECT_DEVICE_MODELS,
  type DirectDeviceIdentity,
} from "@openvalens/health-record/direct-device-models";

/** Maps `Platform.OS` to a phone platform; `null` for web and other hosts. */
export function phonePlatform(os: string): DevicePlatform | null {
  return os === "ios" || os === "android" ? os : null;
}

/** The limit on sync this phone has for the model, if any (iPhone only today). */
export function platformSyncCaveat(
  identity: DirectDeviceIdentity,
  platform: DevicePlatform | null,
): PlatformCaveat | null {
  if (!platform) return null;
  const support = devicePlatformSupport(identity)[platform];
  return support.level === "sync" ? (support.caveat ?? null) : null;
}

/** True when every registered model matching `match` syncs records on `platform`. */
function allSync(
  platform: DevicePlatform,
  match: (model: DirectDeviceIdentity) => boolean,
): boolean {
  const models = DIRECT_DEVICE_MODELS.filter(match);
  return (
    models.length > 0 &&
    models.every((model) => devicePlatformSupport(model)[platform].level === "sync")
  );
}

export type DirectDeviceIntroNotes = Readonly<{
  /** Huawei/Honor Bluetooth Classic watches sync on this phone. */
  huaweiBtClassicSyncs: boolean;
  /** Some Huawei/Honor Bluetooth LE watches may fail to pair on this phone. */
  huaweiMacCaveat: boolean;
  /** Garmin Edge bike computers sync recorded rides on this phone. */
  garminEdgeSyncs: boolean;
}>;

/** The platform-dependent clauses of the settings intro. Without a phone platform, claims nothing extra. */
export function directDeviceIntroNotes(platform: DevicePlatform | null): DirectDeviceIntroNotes {
  if (!platform)
    return { huaweiBtClassicSyncs: false, huaweiMacCaveat: false, garminEdgeSyncs: false };
  return {
    huaweiBtClassicSyncs: allSync(
      platform,
      (model) => model.family === "huawei" && deviceDataPath(model) === "bt_classic",
    ),
    huaweiMacCaveat: DIRECT_DEVICE_MODELS.some(
      (model) =>
        model.family === "huawei" && platformSyncCaveat(model, platform) === "mac_address_bonding",
    ),
    garminEdgeSyncs: allSync(platform, isGarminEdge),
  };
}
