import type { Device, Subscription } from "react-native-ble-plx";
import type { PhoneProtocol } from "@openvalens/api/presenters/scale-catalog";
import {
  createScaleDecoder,
  identifyScale,
  beaconProtocol,
  readScaleBeacon,
  scaleLinks,
  scaleSetup,
  qnProfile,
  type PhoneReading,
  type ScaleProfile,
  type ScaleAccount,
  requiresConsent,
} from "../protocol/phone-scale";
import { pairedHuaweiScale } from "../protocol/huawei-scale";
import { loadXiaomiCrypto } from "../crypto/xiaomi-auth";
import { loadBlePlx, loadRuntime, requestBlePermissions, waitUntilPoweredOn } from "../setup/radio";
import { decodeBase64 } from "./ble-gatt-sensors";
import { encodeBase64 } from "./ble-scale";

export type NearbyScale = {
  key: number;
  name: string;
  protocol: PhoneProtocol;
  reading?: PhoneReading;
};
type Events = {
  discovered: (scale: NearbyScale) => void;
  received: (reading: PhoneReading) => void;
  failed: (reason: "radio" | "timeout" | "connection") => void;
};
const short = (uuid: string) =>
  uuid.toLowerCase().replace(/^0000([0-9a-f]{4})-0000-1000-8000-00805f9b34fb$/, "$1");
function packet(data: string | null | undefined) {
  if (!data || data.length > 768) return new Uint8Array();
  return decodeBase64(data);
}
function beaconData(device: Device) {
  const data = Object.entries(device.serviceData ?? {}).find(([key]) => short(key) === "fe95");
  try {
    return data ? packet(data[1]) : undefined;
  } catch {
    return;
  }
}
export function identifyPeripheral(device: Device, now: Date) {
  const name = device.localName ?? device.name ?? "";
  const serviceData: Record<string, Uint8Array> = {};
  for (const [id, value] of Object.entries(device.serviceData ?? {}))
    serviceData[short(id)] = packet(value);
  return identifyScale(
    {
      name,
      address: device.id,
      manufacturer: packet(device.manufacturerData),
      services: (device.serviceUUIDs ?? []).map(short),
      serviceData,
    },
    now,
  );
}

// One foreground scan, then at most one selected peripheral. Only a
// nonpersistent list index goes to React. Addresses and packets stay here.
export function phoneScaleSession(
  events: Events,
  deps = { runtime: loadRuntime, radio: loadBlePlx },
) {
  let radio: ReturnType<typeof loadBlePlx> | undefined;
  let readyCancel: (() => void) | null = null;
  let ended = false,
    selected = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let chosen: Device | undefined;
  let huawei: ReturnType<typeof pairedHuaweiScale> | undefined;
  let beaconKey: Uint8Array | undefined;
  let checkBeacon: ((device: Device) => void) | undefined;
  const beaconAddresses = new Map<string, Uint8Array>();
  const listeners: Subscription[] = [];
  const nearby: { device: Device; scale: NearbyScale }[] = [];
  let writes = Promise.resolve();
  let opening: Promise<void> | undefined;
  let closing: Promise<void> | undefined;
  const close = () => {
    if (closing) return closing;
    ended = true;
    huawei?.close();
    beaconKey?.fill(0);
    checkBeacon = undefined;
    beaconAddresses.clear();
    clearTimeout(timer);
    readyCancel?.();
    closing = (async () => {
      for (const listener of listeners) listener.remove();
      if (!radio) return;
      await opening?.catch(() => {});
      await radio.manager.stopDeviceScan().catch(() => {});
      if (chosen) await chosen.cancelConnection().catch(() => {});
      await radio.manager.destroy().catch(() => {});
    })();
    return closing;
  };
  const fail = (reason: Parameters<Events["failed"]>[0]) => {
    if (ended) return;
    void close();
    events.failed(reason);
  };
  const receive = (reading: PhoneReading) => {
    if (ended) return;
    void close();
    events.received(reading);
  };
  const deadline = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => fail("timeout"), ms);
  };
  async function start() {
    if (ended || radio) return;
    try {
      const runtime = deps.runtime();
      if (runtime.platform === "web" || runtime.hasBluetoothLe?.() === false) return fail("radio");
      if (runtime.platform === "android") await requestBlePermissions(runtime);
      if (ended) return;
      radio = deps.radio();
      const state = await waitUntilPoweredOn(
        radio,
        () => !ended,
        10000,
        (cancel) => {
          readyCancel = cancel;
        },
      );
      if (ended) return;
      if (state !== "PoweredOn") return fail("radio");
      deadline(60000);
      opening = radio.manager.startDeviceScan(null, { allowDuplicates: true }, (error, device) => {
        if (ended) return;
        if (selected) {
          if (!error && device) checkBeacon?.(device);
          return;
        }
        if (error) return fail("radio");
        if (!device) return;
        let candidate;
        try {
          candidate = identifyPeripheral(device, new Date());
        } catch {
          return;
        }
        if (!candidate) return;
        if (candidate.protocol === "huawei" && runtime.platform !== "android") return;
        const beacon = candidate.protocol === "s400" || candidate.protocol === "s800";
        if (!candidate.reading && !beacon && !scaleLinks(candidate.protocol).length) return;
        const existing = nearby.find((row) => row.device.id === device.id);
        // Freeze the first settled broadcast per peripheral. Repeat advertising
        // must not change its timestamp, even while the user is reviewing it.
        if (
          existing?.scale.reading ||
          (existing && !candidate.reading && !beacon) ||
          (!existing && nearby.length >= 30)
        )
          return;
        if (beacon) {
          const data = beaconData(device);
          if (data && data[0]! & 16 && data.length >= 11)
            beaconAddresses.set(device.id, data.slice(5, 11));
          if (existing) {
            if (candidate.protocol === existing.scale.protocol && data && data[0]! & 64)
              existing.device = device;
            return;
          }
        }
        const key = existing?.scale.key ?? nearby.length;
        const scale = {
          key,
          name: (device.localName ?? device.name ?? "").trim().slice(0, 40),
          ...candidate,
        };
        nearby[key] = { device, scale };
        events.discovered(scale);
      });
      await opening;
    } catch {
      fail("radio");
    }
  }
  async function select(
    key: number,
    profile?: ScaleProfile,
    account?: ScaleAccount,
    bindKey?: string,
    previousKg?: number,
  ) {
    const found = nearby[key];
    if (ended || selected || !radio || !found) return;
    selected = true;
    const { scale, device } = found;
    if (scale.reading) return receive(scale.reading);
    deadline(45000);
    try {
      if (scale.protocol === "s400" || scale.protocol === "s800") {
        if (!bindKey || !/^([a-fA-F0-9]{2}){16}$/.test(bindKey)) return fail("connection");
        const crypto = await loadXiaomiCrypto();
        if (ended) return;
        beaconKey = Uint8Array.from(bindKey.match(/../g)!, (pair) => parseInt(pair, 16));
        checkBeacon = (peer) => {
          if (peer.id !== device.id || !beaconKey) return;
          const data = beaconData(peer);
          if (!data || beaconProtocol(data) !== scale.protocol) return;
          if (data[0]! & 16) beaconAddresses.set(peer.id, data.slice(5, 11));
          const mac = beaconAddresses.get(peer.id);
          if (!mac) return;
          const result = readScaleBeacon(data, mac, beaconKey, crypto, new Date());
          if (result) receive(result);
        };
        checkBeacon(device);
        return;
      }
      const visit = scale.protocol === "qn" ? qnProfile(profile, account, previousKg) : undefined;
      const setup = scaleSetup(scale.protocol, new Date(), profile, scale.name, account);
      if (scale.protocol === "huawei") {
        if (!profile || !bindKey || !previousKg) return fail("connection");
        const crypto = await loadXiaomiCrypto();
        if (ended) return;
        huawei = pairedHuaweiScale(device.id, bindKey, profile, previousKg, crypto);
        setup.push(huawei.start());
      }
      await opening;
      await radio.manager.stopDeviceScan();
      if (ended) return;
      chosen = device;
      const peer = await device.connect({ timeout: 12000 });
      if (ended) {
        await peer.cancelConnection().catch(() => {});
        return;
      }
      await peer.discoverAllServicesAndCharacteristics();
      if (ended) return;
      const services = await peer.services();
      let ade = false;
      let authorized = !requiresConsent(scale.protocol);
      for (const link of scaleLinks(scale.protocol)) {
        for (const service of services) {
          if (ended) return;
          if (link.service && short(service.uuid) !== link.service) continue;
          const chars = await peer.characteristicsForService(service.uuid);
          if (ended) return;
          const reader = chars.find(
            (c) => short(c.uuid) === link.notify && (c.isNotifiable || c.isIndicatable),
          );
          const writer = chars.find(
            (c) =>
              short(c.uuid) === link.write &&
              (c.isWritableWithResponse || c.isWritableWithoutResponse),
          );
          if (!reader || (link.write && !writer)) continue;
          const write = (data: number[], delayMs = 0) => {
            if (!writer || ended) return;
            writes = writes
              .then(async () => {
                if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
                if (ended) return;
                const bytes = encodeBase64(Uint8Array.from(data));
                if (writer.isWritableWithResponse)
                  await peer.writeCharacteristicWithResponseForService(
                    service.uuid,
                    writer.uuid,
                    bytes,
                  );
                else
                  await peer.writeCharacteristicWithoutResponseForService(
                    service.uuid,
                    writer.uuid,
                    bytes,
                  );
                if (scale.protocol === "hutbit")
                  await new Promise((resolve) => setTimeout(resolve, 150));
              })
              .catch(() => fail("connection"));
          };
          if (link.notify === "8a24") ade = true;
          const decode = createScaleDecoder(scale.protocol, write, account, ade, visit);
          const subscription = peer.monitorCharacteristicForService(
            service.uuid,
            reader.uuid,
            (error, value) => {
              if (ended) return;
              if (error) return fail("connection");
              if (!value?.value) return;
              try {
                const data = packet(value.value);
                if (link.notify === "2a9f") {
                  if (data[0] === 32 && data[1] === 2) {
                    if (data[2] !== 1) return fail("connection");
                    authorized = true;
                  }
                  return;
                }
                if (!authorized) return;
                const reading = huawei
                  ? huawei.receive(data, new Date(), write)
                  : decode(link.notify, data, new Date());
                if (reading) receive(reading);
              } catch {
                fail("connection");
              }
            },
          );
          if (ended) {
            subscription.remove();
            return;
          }
          listeners.push(subscription);
          if (writer) {
            if ((link.notify === "2a9f" || link.notify === "8a82") && listeners.length === 1)
              return fail("connection");
            // BLE PLX queues subscription activation before characteristic writes.
            for (const command of setup) write(command);
            if (link.notify === "8a82") write([ade ? 34 : 33]);
            return;
          }
          break;
        }
      }
      if (!listeners.length || requiresConsent(scale.protocol) || scale.protocol === "trisa")
        fail("connection");
    } catch {
      fail("connection");
    }
  }
  function prepare(key: number) {
    // Leave time for an owner to enter a profile or binding details.
    if (!ended && !selected && nearby[key]) deadline(180000);
  }
  return { start, prepare, select, close };
}
