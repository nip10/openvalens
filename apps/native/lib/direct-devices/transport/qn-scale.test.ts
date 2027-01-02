import { expect, test } from "bun:test";
import type { Characteristic, Device } from "react-native-ble-plx";
import { qnModelHint, qnScaleInfo, describeArboleafCheck } from "../protocol/qn-scale";
import { checkArboleaf } from "./qn-scale";

function info(dynamic: boolean, size = 20) {
  const bytes = new Uint8Array(size);
  bytes.set([0x12, size, 1, 2, 3, 4, 5, 6, 7, 8]);
  if (dynamic) bytes[18] = 0x20;
  bytes[size - 1] = bytes.reduce((sum, b) => sum + b, 0) & 255;
  return bytes;
}

function advert(marker: number) {
  const bytes = new Uint8Array(19);
  bytes.set([0xff, 0xff]);
  bytes[13] = marker;
  return bytes;
}

function fake(onSubscribe?: Uint8Array) {
  const subscriptions: string[] = [];
  let removed = 0;
  let callback: (error: unknown, value: Characteristic | null) => void = () => {};
  const notify = (bytes: Uint8Array) =>
    callback(null, { value: Buffer.from(bytes).toString("base64") } as Characteristic);
  const device = {
    characteristicsForService: async () => [
      { uuid: "FFF1", isNotifiable: true },
      { uuid: "FFF2", isWritableWithoutResponse: true },
    ],
    monitorCharacteristicForService(service: string, char: string, listener: typeof callback) {
      subscriptions.push(service, char);
      callback = listener;
      if (onSubscribe) notify(onSubscribe);
      return {
        remove() {
          removed++;
        },
      };
    },
  } as unknown as Device;
  return {
    device,
    notify,
    subscriptions,
    removed: () => removed,
    fail: () => callback(new Error("private"), null),
  };
}

test("manufacturer markers are hints only and never selected from other companies", () => {
  for (const marker of [0x51, 0x52]) expect(qnModelHint(advert(marker))).toBe(134);
  for (const marker of [0x67, 0x69]) expect(qnModelHint(advert(marker))).toBe(152);
  const vendor = advert(0x67);
  vendor.set([0xa8, 1]);
  expect(qnModelHint(vendor)).toBe(152);
  vendor[1] = 0;
  expect(qnModelHint(vendor)).toBeNull();
  expect(qnModelHint(advert(0x67).slice(0, 13))).toBeNull();
  expect(qnModelHint(advert(0x68))).toBeNull();
});

test("only complete, checksum-valid scale info selects a format", () => {
  const packet = info(false);
  for (let i = 1; i < packet.length; i++) expect(qnScaleInfo(packet.slice(0, i))).toBe("invalid");
  expect(qnScaleInfo(info(false, 19))).toBe("other");
  expect(qnScaleInfo(info(false, 21))).toBe("other");
  expect(qnScaleInfo(new Uint8Array([0x10, 0x14]))).toBeNull();
  packet[18] = 0x20;
  expect(qnScaleInfo(packet)).toBe("invalid");
});

for (const [marker, hint, dynamic] of [
  [0x52, 134, false],
  [0x69, 152, true],
] as const) {
  test(`CS10K candidate ${hint} needs both role and format evidence, ignoring other packets`, async () => {
    const f = fake();
    const result = checkArboleaf(
      f.device,
      ["FFF0"],
      Buffer.from(advert(marker)).toString("base64"),
      new AbortController().signal,
    );
    await Promise.resolve();
    expect(f.subscriptions).toEqual([
      "0000fff0-0000-1000-8000-00805f9b34fb",
      "0000fff1-0000-1000-8000-00805f9b34fb",
    ]);
    f.notify(new Uint8Array([0x10, 0x14, 33, 99]));
    f.notify(new Uint8Array([0x23, 0x14, 1]));
    f.notify(info(dynamic).slice(0, 14));
    f.notify(info(dynamic));
    f.notify(info(!dynamic));
    const check = (await result)!;
    expect(check).toMatchObject({
      hint,
      service: "fff0",
      format: dynamic ? "dynamic" : "fixed",
      status: "match",
    });
    expect(check.packets.map(({ kind, bytes }) => [kind, bytes])).toEqual([
      ["other", 4],
      ["other", 3],
      ["info", 14],
      ["info", 20],
    ]);
    expect(describeArboleafCheck(check).split("\n")[0]).toBe(
      `QN · ${hint} · FFF0 · ${check.format} · match`,
    );
    expect(f.removed()).toBe(1);
  });
}

test("the signal controls format even when the advertised marker conflicts or is missing", async () => {
  for (const marker of [null, Buffer.from(advert(0x51)).toString("base64"), "!!"]) {
    const f = fake(info(true));
    const check = await checkArboleaf(f.device, ["ffe0"], marker, new AbortController().signal);
    expect(check).toMatchObject({
      format: "dynamic",
      status: marker && marker !== "!!" ? "conflict" : "unconfirmed",
    });
    expect(f.removed()).toBe(1);
  }
});

test("shared service, wrong characteristic roles and missing command are not QN evidence", async () => {
  const f = fake();
  for (const chars of [
    [
      { uuid: "fff4", isNotifiable: true },
      { uuid: "fff1", isWritableWithResponse: true },
    ],
    [{ uuid: "fff1", isNotifiable: true }],
    [
      { uuid: "fff2", isNotifiable: true },
      { uuid: "fff1", isWritableWithResponse: true },
    ],
  ]) {
    f.device.characteristicsForService = async () => chars as unknown as Characteristic[];
    expect(
      await checkArboleaf(f.device, ["fff0"], null, new AbortController().signal),
    ).toMatchObject({ status: "unsupported" });
  }
  expect(f.subscriptions).toHaveLength(0);
});

test("timeout, bad data, errors and cancellation release the monitor exactly once", async () => {
  for (const outcome of ["timeout", "invalid", "failed", "cancel"] as const) {
    const f = fake();
    const abort = new AbortController();
    const pending = checkArboleaf(f.device, ["fff0"], null, abort.signal, 8);
    await Promise.resolve();
    if (outcome === "cancel") abort.abort();
    if (outcome === "failed") f.fail();
    if (outcome === "invalid") f.notify(new Uint8Array([0x12, 0x00]));
    const check = await pending;
    if (outcome === "cancel") expect(check).toBeNull();
    else
      expect(check).toMatchObject({ status: outcome, hint: null, service: "fff0", format: null });
    f.notify(info(true));
    abort.abort();
    expect(f.removed()).toBe(1);
  }
});
