import { pairedHuaweiScale } from "./huawei-scale";
import { expect, test } from "bun:test";
import { SCALE_CATALOG, type PhoneProtocol } from "@openvalens/api/presenters/scale-catalog";
import {
  readScaleBeacon,
  createScaleDecoder,
  qnProfile,
  identifyScale,
  scaleLinks,
  scaleSetup,
  sigReading,
  usesProfile,
} from "./phone-scale";

const now = new Date(2026, 1, 3, 7, 30);
const bytes = (...values: number[]) => Uint8Array.from(values);
const zeros = (count: number) => Array<number>(count).fill(0);
const xor = (body: number[]) =>
  bytes(
    ...body,
    body.reduce((a, b) => a ^ b, 0),
  );
const sum = (body: number[], start = 0, seed = 0) =>
  bytes(
    ...body,
    body.slice(start).reduce((a, b) => a + b, seed),
  );
const date = [234, 7, 2, 3, 7, 30, 0];

const silver = [32, 161, 177, 208, 13];
const vectors: [PhoneProtocol, string, Uint8Array, Record<string, Uint8Array>?][] = [
  ["fit8", "", bytes(208, 6, 1, ...zeros(9), 112, 17, 1, 0, 0, 1, 0, 0, 0, 0)],
  ["eufyP2", "Eufy T9149", bytes(255, 255, ...zeros(6), 207, 0, 0, 88, 27, ...zeros(8))],
  ["eufy", "Eufy T9130", bytes(1, 1, ...zeros(10), 5, 0, 88, 27, 0, 0, 0, 0)],
  ["picooc", "PICOOC-L", bytes(0, 0, 1, 2, 3, 4, 57, 31, 5, 120, 0, 0, 6, 7, 0, 0)],
  ["qn", "", bytes(255, 255, 170, 187, ...zeros(13), 32, 0, 88, 27)],
  ["silvergear", "AAA002", sum([172, 160, ...zeros(6), ...silver], 8)],
  ["ifB7", "IF_B7", sum([0, 1, 2, 3, 17, ...zeros(6), 0, 27, 88, 0, 0, 160, 0], 11)],
  ["okok", "Yoda1", bytes(192, 2, 27, 88, 0, 0, 0, 0, 37, ...zeros(6))],
  ["miSmart", "MI SCALE2", bytes(), { "181d": bytes(32, 176, 54, ...date) }],
  ["miBody", "MIBFS", bytes(), { "181b": bytes(0, 32, ...date, 0, 0, 176, 54) }],
];

const cases: [PhoneProtocol, string, Uint8Array][] = [
  ["sig", "", bytes(0, 176, 54)],
  ["senssun", "Senssun Fat", bytes(255, 165, 2, 188, 0, 0, 170)],
  ["robi", "Robi S9", bytes(1, 2, 0, 163, 0, 1, 17, 112, 0, 0, 0)],
  ["speediance", "SPEED_S_01", bytes(1, 2, 0, 167, 0, 0, 0, 0, 0, 1, 17, 112)],
  ["msc04", "R-MSC04", sum([85, 170, 36, 0, 3, 1, 27, 88])],
  ["trisa", "01257B", bytes(0, 188, 2, 0, 255)],
  ["renpho", "ES-WBE28", bytes(32, 120, 5)],
  ["and", "A&D_UC-352BLE", bytes(0, 176, 54)],
  ["mgb", "Swan", bytes(172, 2, 255, ...zeros(9), 2, 188, 0, 0, 0, 0)],
  ["hutbit", "Hutbit", sum([172, 2, 2, 188, 0, 0, 202], 2)],
  ["oneByOne", "1byone scale", bytes(171, 42, 128, 1, 17, 112)],
  ["lefu", "Health Scale", xor([207, 0, 0, 88, 27, 0, 0, 0, 0, 0])],
  ["digoo", "Mengii", bytes(9, 0, 0, 27, 88, 1, ...zeros(13))],
  ["inlife", "042FatScale01", bytes(2, 0, 2, 188, ...zeros(10))],
  ["exingtech", "vscale", bytes(0, 0, 0, 0, 2, 188, ...zeros(9))],
  ["excelvan", "Electronic Scale", bytes(207, 0, 0, 0, 2, 188, ...zeros(8))],
  ["hesley", "YunChen", bytes(0, 0, 27, 88, ...zeros(10))],
  ["hoffen", "Hoffen BS-8107", bytes(250, 0, 0, 188, 2, ...zeros(14))],
  ["activeEra", "AE BS-06", sum([172, 39, 128, 1, 17, 112, ...zeros(12), 213], 2)],
  ["koogeek", "Koogeek-S1", xor([85, 170, 85, 170, 3, 0, 0, 0, 0, 2, 188, 0, 0])],
  ["soehnle", "Shape50", bytes(9, 1, 7, 234, 2, 3, 7, 30, 0, 2, 188, ...zeros(4))],
  ["es26", "ES-26BB-B", sum([85, 170, 20, 0, 7, 1, 0, 0, 27, 88, 0, 0])],
  ["es20", "ES-CS20M", sum([85, 170, 20, 0, 7, 17, 0, 0, 27, 88, 0, 0])],
  ["yunmai", "yunmai SE", bytes(13, ...xor([31, 18, 2, ...zeros(9), 27, 88, 0, 0]))],
  ["ifB2", "IF_B2", sum([16, 0, 0, 197, 14, 3, 128, 2, 188, 0, 0, 1, 160], 4)],
  ["beurer", "BF720", bytes(4, 176, 54, 1)],
  ["sbf72", "SBF72", bytes(4, 176, 54, 1)],
  ["bf700", "BF-700", bytes(247, 0, 0, 0, 5, 120)],
  [
    "salter",
    "Salter-123",
    bytes(
      1,
      0,
      ...[0, 8, 16, 24].map((shift) => (now.getTime() / 1000) >>> shift),
      188,
      2,
      ...zeros(12),
    ),
  ],
  [
    "medisana",
    "0203B",
    bytes(29, 88, 27, 0, 0, ...[0, 8, 16, 24].map((shift) => (now.getTime() / 1000) >>> shift)),
  ],
];
const esf = bytes(165, 2, 0, 16, 0, 0, 1, 97, 161, 0, 112, 17, 1, ...zeros(6), 1, 0, 0);
esf[5] = 255 - esf.reduce((a, b) => a + b, 0);
cases.push(["esf551", "Etekcity", esf]);

test("standard Bluetooth weight, lb conversion, BCS offsets, local time, slot and invalid fields", () => {
  expect(sigReading(bytes(1, 0x10, 0x27), false, now)?.weightKg).toBeCloseTo(45.359, 3);
  const wss = bytes(14, 176, 54, ...date, 4, 0, 0, 0, 0);
  expect(sigReading(wss, false, now)).toEqual({
    weightKg: 70,
    measuredAt: now.toISOString(),
    slot: 4,
  });
  const bcs = bytes(0xfe, 15, 170, 0, ...date, 2, ...zeros(14), 176, 54, 1, 0);
  expect(sigReading(bcs, true, now)).toMatchObject({ weightKg: 70, slot: 2 });
  for (const frame of [
    bytes(0, 255, 255),
    bytes(0, 0, 0),
    bytes(32, 176, 54),
    wss.slice(1),
    wss.slice(0, -1),
    bytes(2, 176, 54, 234, 7, 2, 30, 1, 1, 1),
  ])
    expect(sigReading(frame, false, now)).toBeUndefined();
  expect(sigReading(bcs.slice(0, -1), true, now)).toBeUndefined();
});

test("advertisement-only scales require settled results and validate integrity fields", () => {
  const advert = (
    name: string,
    manufacturer: Uint8Array,
    serviceData: Record<string, Uint8Array> = {},
  ) => identifyScale({ name, manufacturer, serviceData, services: [] }, now);

  for (const [id, name, data, service] of vectors) {
    const found = advert(name, data, service);
    expect([id, found?.protocol, found?.reading?.weightKg]).toEqual([id, id, 70]);
    expect(advert(name, data.slice(0, -1))?.reading).toBeUndefined();
  }
  const corrupt = vectors.find(([id]) => id === "ifB7")![2].slice();
  corrupt[11] = 9;
  expect(advert("IF_B7", corrupt)).toBeUndefined();
  expect(advert("Yoda0", bytes(192, 2, 27, 88, 0, 0, 0, 0, 36, ...zeros(6)))).toBeUndefined();
});

test("synthetic 70 kg packets exercise each advertised phone reader and its setup", () => {
  for (const [id, name, frame] of cases) {
    expect(
      identifyScale({ name, manufacturer: bytes(), services: ["181d"], serviceData: {} }, now)
        ?.protocol,
    ).toBe(id);
    const links = scaleLinks(id);
    const account = { slot: 1, code: 777 };
    const decode = createScaleDecoder(id, () => {}, account);
    if (id === "salter") decode("ffc1", bytes(8, 1, 1), now);
    if (usesProfile(id)) expect(() => scaleSetup(id, now)).toThrow();
    for (const command of scaleSetup(
      id,
      now,
      { heightCm: 180, age: 30, sex: "female" },
      name,
      account,
    ))
      expect(command.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)).toBe(true);
    expect(decode(links[0]!.notify, bytes(), now)).toBeUndefined();
    if (id === "ifB2")
      expect(decode("fff1", frame, new Date(now.getTime() - 3100))).toBeUndefined();
    const result = decode(links[0]!.notify, frame, now);
    expect([id, result?.weightKg]).toEqual([id, 70]);
  }
});

test("QN notification sessions require their own intact scale info, checksum, unit and final flag", () => {
  const writes: number[][] = [];
  const read = createScaleDecoder("qn", (data) => writes.push(data));
  const info = sum([18, 20, 1, ...zeros(7), 1, ...zeros(8)]);
  const value = sum([16, 14, 0, 0, 2, 27, 88, ...zeros(6)]);
  expect(read("fff1", value, now)).toBeUndefined();
  read("fff1", info, now);
  expect(writes.length).toBe(1);
  expect(read("fff1", value, now)?.weightKg).toBe(70);
  value[5] = 20;
  expect(read("fff1", value, now)).toBeUndefined();
  expect(read("fff1", sum([16, 14, 0, 0, 1, 27, 88, ...zeros(6)]), now)).toBeUndefined();
});

test("CS10K live packets keep the slot, ignore continuation parts and use the scale clock epoch", () => {
  const writes: number[][] = [];
  const decode = createScaleDecoder("qn", (data) => writes.push(data));
  decode("fff1", sum([18, 20, 255, ...zeros(16)]), now);
  decode("fff1", sum([20, 4, 0]), now);
  const seconds = Math.floor((now.getTime() - Date.UTC(2000, 0, 1)) / 1000);
  expect(writes[1]?.slice(0, 7)).toEqual([
    32,
    9,
    255,
    ...[0, 8, 16, 24].map((n) => (seconds >>> n) & 255),
  ]);
  const part = (status: number, index: number) =>
    sum([16, 20, 3, status, index, 27, 88, ...zeros(12)]);
  expect(decode("fff1", part(0, 17), now)).toBeUndefined();
  expect(decode("fff1", part(2, 50), now)).toBeUndefined();
  expect(decode("fff1", part(1, 17), now)).toMatchObject({ weightKg: 70, slot: 3 });
});

test("extended QN keeps profile writes optional and only accepts a fresh sweep's first part", () => {
  const writes: number[][] = [];
  const read = createScaleDecoder("qn", (d) => writes.push(d));
  const live = (kind: number, part: number) => sum([kind, 20, 3, part, 1, 88, 27, ...zeros(12)]);
  const send = (packet: Uint8Array) => read("fff1", packet, now);
  expect(send(live(177, 1))).toBeUndefined();
  send(sum([18, 20, 255, ...zeros(16)]));
  send(sum([20, 4, 255]));
  send(sum([33, 4, 255]));
  expect(writes.map((w) => w[0])).toEqual([19, 32]);
  expect(send(live(180, 1))).toBeUndefined();
  expect(send(live(177, 2))).toBeUndefined();
  expect(send(live(177, 1))).toMatchObject({ weightKg: 70, slot: 1 });
});

test("extended QN waits for the selected slot before starting and never requests deletion", () => {
  const account = { slot: 3, code: 1234 };
  const profile = { heightCm: 174, age: 47, sex: "female" as const };
  expect(qnProfile()).toBeUndefined();
  expect(() => qnProfile(profile, { ...account, slot: 9 }, 70)).toThrow();
  expect(() => qnProfile(profile, account)).toThrow();
  const visit = qnProfile(profile, account, 70);
  const writes: number[][] = [];
  const read = createScaleDecoder("qn", (d) => writes.push(d), account, false, visit);
  const send = (payload: number[]) => read("fff1", sum(payload), now);
  send([18, 20, 255, ...zeros(16)]);
  send([33, 4, 255]);
  expect(writes).toHaveLength(1);
  send([20, 4, 255]);
  send([33, 4, 255]);
  send([33, 4, 255]);
  expect(writes).toHaveLength(3);
  expect(writes[2]).toEqual([...sum([160, 13, 2, 3, 4, 210, 1, 47, 6, 204, 4, 2])]);
  const weight = (slot: number) => [16, 20, slot, 1, 17, 27, 88, ...zeros(12)];
  expect(send(weight(3))).toBeUndefined();
  expect(() => send([161, 6, 2, 4, 1])).toThrow();
  expect(() => send([161, 6, 2, 3, 0])).toThrow();
  expect(writes).toHaveLength(3);
  send([161, 6, 2, 3, 1]);
  send([161, 6, 2, 3, 1]);
  expect(writes.slice(3)).toEqual([
    [...sum([34, 6, 255, 0, 9])],
    [...sum([162, 6, 3, 27, 88])],
    [...sum([162, 6, 3, 27, 88])],
  ]);
  expect(send(weight(2))).toBeUndefined();
  expect(send(weight(3))).toMatchObject({ weightKg: 70, slot: 3 });
});

test("consent and slot selection cannot silently select a different user", () => {
  expect(() => scaleSetup("beurer", now)).toThrow();
  expect(scaleSetup("beurer", now, undefined, "", { slot: 5, code: 300 })).toEqual([[2, 5, 44, 1]]);
  const decode = createScaleDecoder("beurer", () => {}, { slot: 1, code: 42 });
  expect(decode("2a9d", bytes(4, 176, 54, 2), now)).toBeUndefined();
  expect(() => scaleSetup("salter", now, undefined, "", { slot: 8, code: 0 })).toThrow();
});

test("Xiaomi MiBeacon uses the supplied device key, rejects invalid tags and reads only weight objects", () => {
  const mac = bytes(1, 2, 3, 4, 5, 6);
  const key = bytes(...zeros(16));
  const count = bytes(0, 0, 1);
  for (const id of ["s400", "s800"] as const) {
    const prefix = bytes(0x58, 0x50, ...(id === "s400" ? [0xd9, 0x30] : [0xe2, 0x51]), 11, ...mac);
    const object =
      id === "s400"
        ? bytes(22, 110, 9, 1, 188, 2, ...zeros(6))
        : bytes(22, 78, 9, ...zeros(7), 88, 27);
    const nonce = bytes(...mac, ...prefix.slice(2, 5), ...count);
    // Bun's node:crypto lacks CCM. Exercise the boundary with an injected
    // provider, including a failed authentication and exact nonce/AAD.
    const sealed = bytes(...zeros(12), 4, 5, 6, 7);
    const data = bytes(...prefix, ...sealed.slice(0, -4), ...count, ...sealed.slice(-4));
    const provider = {
      aesCcmDecrypt(k: Uint8Array, n: Uint8Array, message: Uint8Array, aad?: Uint8Array) {
        expect(k).toEqual(key);
        expect(n).toEqual(nonce);
        expect(aad).toEqual(bytes(17));
        if (!sealed.every((v, i) => v === message[i])) throw new Error("AUTH_FAILED");
        return object;
      },
    };
    expect(readScaleBeacon(data, mac, key, provider, now)?.weightKg).toBe(70);
    data[12] = data[12]! ^ 1;
    expect(readScaleBeacon(data, mac, key, provider, now)).toBeUndefined();
  }
});

test("a CH100 requires an existing binding, explicit approval and the matching scale slot", () => {
  const fake = { aesCtrCrypt: (_key: Uint8Array, _iv: Uint8Array, data: Uint8Array) => data };
  const profile = { age: 31, heightCm: 175, sex: "male" as const };
  const address = "00:00:00:00:00:00";
  const make = (key: string) => pairedHuaweiScale(address, key, profile, 70, fake);
  expect(() => make("")).toThrow();
  const link = make("00000000000003");
  const frame = bytes(188, 16, 14, 3, 188, 2, ...zeros(13));
  const sent: number[][] = [];
  const onData = (data: Uint8Array) => link.receive(data, now, (cmd) => sent.push(cmd));
  expect(onData(frame)).toBeUndefined();
  onData(bytes(189, 2, 38, 1, 37));
  expect(sent).toHaveLength(1);
  expect(onData(frame)?.weightKg).toBe(70);
  frame[3] = 2;
  expect(onData(frame)).toBeUndefined();
  link.close();
});

test("every advertised phone path has a tested weight and all upstream adapters are accounted for", () => {
  expect(Object.keys(SCALE_CATALOG)).toHaveLength(44);
  const observed = new Set<string>([...cases, ...vectors].map((row) => row[0]));
  observed.add("huawei");
  observed.add("s400");
  observed.add("s800");
  expect([...observed].sort()).toEqual(
    Object.entries(SCALE_CATALOG)
      .map(([key]) => key)
      .sort(),
  );
});
