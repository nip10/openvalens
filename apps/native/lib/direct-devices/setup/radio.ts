import type { BleManager, Device, State, Subscription } from "react-native-ble-plx";
export type Radio = {
  manager: Pick<
    BleManager,
    | "state"
    | "onStateChange"
    | "startDeviceScan"
    | "stopDeviceScan"
    | "destroy"
    | "onDeviceDisconnected"
    | "cancelTransaction"
  >;
  devices: Map<string, Device>;
};
export type Runtime = {
  platform: string;
  version: number;
  requestPermissions(permissions: string[]): Promise<Record<string, string>>;
  granted: string;
  /**
   * False on a phone without Bluetooth LE hardware (#524), where the radio
   * must not be started. Absent means unknown: the radio's state decides.
   */
  hasBluetoothLe?: () => boolean;
};
export function loadBlePlx(): Radio {
  // Native BLE module is deliberately required only after an explicit scan/connect action.
  const { BleManager } = require("react-native-ble-plx") as typeof import("react-native-ble-plx");
  return { manager: new BleManager(), devices: new Map() };
}
export function loadRuntime(): Runtime {
  const { Platform, PermissionsAndroid } = require("react-native") as typeof import("react-native");
  return {
    platform: Platform.OS,
    version: Number(Platform.Version),
    granted: PermissionsAndroid.RESULTS.GRANTED,
    requestPermissions: (permissions) =>
      PermissionsAndroid.requestMultiple(permissions as never) as Promise<Record<string, string>>,
    hasBluetoothLe: () =>
      (
        require("../../../modules/bt-classic") as typeof import("../../../modules/bt-classic")
      ).hasBluetoothLeHardware(),
  };
}
export async function waitUntilPoweredOn(
  radio: Radio,
  active: () => boolean,
  timeoutMs: number,
  registerCancel: (cancel: (() => void) | null) => void,
): Promise<State> {
  const current = await radio.manager.state();
  if (!active()) throw new Error("CANCELLED");
  if (current === "PoweredOn" || ["PoweredOff", "Unauthorized", "Unsupported"].includes(current))
    return current;
  return new Promise<State>((resolve, reject) => {
    let settled = false;
    let subscription: Subscription | null = null;
    let timer: ReturnType<typeof setTimeout>;
    const finish = (state?: State, error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      subscription?.remove();
      registerCancel(null);
      if (error) reject(error);
      else if (state) resolve(state);
      else reject(new Error("BLUETOOTH_STATE_TIMEOUT"));
    };
    registerCancel(() => finish(undefined, new Error("CANCELLED")));
    timer = setTimeout(() => finish(undefined, new Error("BLUETOOTH_STATE_TIMEOUT")), timeoutMs);
    subscription = radio.manager.onStateChange((state) => {
      if (!active()) {
        finish(undefined, new Error("CANCELLED"));
        return;
      }
      if (["PoweredOn", "PoweredOff", "Unauthorized", "Unsupported"].includes(state)) finish(state);
    }, true);
    if (settled) subscription.remove();
  });
}

export async function requestBlePermissions(android: Runtime) {
  // Android 12+ scans with BLUETOOTH_SCAN marked neverForLocation, and
  // location is declared only up to Android 11 (maxSdkVersion 30), so
  // asking for it there would always be denied (#668).
  const required =
    android.version >= 31
      ? ["android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_CONNECT"]
      : ["android.permission.ACCESS_FINE_LOCATION"];
  const results = await android.requestPermissions(required);
  if (required.some((permission) => results[permission] !== android.granted))
    throw new Error("PERMISSION_DENIED");
}
