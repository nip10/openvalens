import { test, expect } from "bun:test";
import type { Device } from "react-native-ble-plx";
import type { Radio } from "../setup/radio";
import { phoneScaleSession, type NearbyScale } from "./phone-scale";
import { encodeBase64 } from "./ble-scale";

function fixture() {
  const seen: NearbyScale[] = [];
  const results: unknown[] = [];
  const failures: string[] = [];
  const actions: string[] = [];
  let found: (err: null, d: Device) => void;
  let notify: (err: null, item: { value: string }) => void;
  const radio = {
    devices: new Map(),
    manager: {
      state: async () => "PoweredOn",
      startDeviceScan: async (
        _: null,
        config: { allowDuplicates: boolean },
        next: typeof found,
      ) => {
        actions.push(config.allowDuplicates ? "stream" : "single");
        found = next;
      },
      stopDeviceScan: async () => {
        actions.push("stop");
      },
      destroy: async () => {
        actions.push("destroy");
      },
    },
  } as unknown as Radio;
  const device = {
    id: "private",
    localName: "scale",
    serviceUUIDs: ["181d"],
    connect: async () => {
      actions.push("connect");
      return device;
    },
    discoverAllServicesAndCharacteristics: async () => {},
    services: async () => [{ uuid: "181d" }],
    characteristicsForService: async () => [
      { uuid: "00002a9d-0000-1000-8000-00805f9b34fb", isIndicatable: true },
    ],
    monitorCharacteristicForService: (_: string, _c: string, cb: typeof notify) => {
      notify = cb;
      return {
        remove() {
          actions.push("unsub");
        },
      };
    },
    cancelConnection: async () => {
      actions.push("cancel");
    },
  };
  const session = phoneScaleSession(
    {
      discovered: (s) => seen.push(s),
      received: (r) => results.push(r),
      failed: (f) => failures.push(f),
    },
    {
      runtime: () => ({
        platform: "ios",
        version: 18,
        granted: "yes",
        requestPermissions: async () => ({}),
      }),
      radio: () => radio,
    },
  );
  return {
    session,
    actions,
    seen,
    results,
    failures,
    advertise: (props: Partial<Device> = {}) => found(null, { ...device, ...props } as Device),
    send: (...values: number[]) => notify(null, { value: encodeBase64(Uint8Array.from(values)) }),
  };
}

test("selecting a SIG scale subscribes once, closes on a complete result and ignores late packets", async () => {
  const f = fixture();
  await f.session.start();
  f.advertise();
  f.advertise();
  expect(f.actions).toEqual(["stream"]);
  expect(f.seen).toEqual([{ key: 0, name: "scale", protocol: "sig" }]);
  await f.session.select(0);
  f.send(0, 0);
  expect(f.results).toHaveLength(0);
  f.send(0, 176, 54);
  f.send(0, 176, 55);
  await f.session.close();
  expect(f.actions).toEqual(["stream", "stop", "connect", "unsub", "stop", "cancel", "destroy"]);
  expect(f.results).toEqual([{ weightKg: 70, measuredAt: expect.any(String) }]);
  expect(f.failures).toEqual([]);
});

test("cancelled connections and malformed adverts cannot surface a reading", async () => {
  const f = fixture();
  await f.session.start();
  f.advertise({ manufacturerData: "%" });
  expect(f.seen).toHaveLength(0);
  f.advertise();
  await f.session.select(0);
  await f.session.close();
  f.send(0, 176, 54);
  expect(f.results).toEqual([]);
});

test("settled broadcasts remain local until selection and never start GATT", async () => {
  const f = fixture();
  await f.session.start();
  const advert = {
    localName: "",
    serviceUUIDs: [],
    manufacturerData: encodeBase64(Uint8Array.of(192, 2, 27, 88, 0, 0, 0, 0, 37, 0, 0, 0, 0, 0, 0)),
  };
  f.advertise(advert);
  f.advertise(advert);
  expect(f.seen).toHaveLength(1);
  expect(f.results).toHaveLength(0);
  await f.session.select(0);
  await f.session.close();
  expect(f.results).toEqual([{ weightKg: 70, measuredAt: expect.any(String) }]);
  expect(f.actions).not.toContain("connect");
});
