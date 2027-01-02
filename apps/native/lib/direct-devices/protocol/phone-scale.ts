import type { XiaomiAuthCrypto } from "../crypto/xiaomi-auth";
import type { PhoneProtocol } from "@openvalens/api/presenters/scale-catalog";
import {
  parseLeFuFrame,
  parseMiCompositionScaleFrame,
  parseMiSmartScaleRecords,
} from "./ble-scale";

// Wire formats and device identifiers are documented in docs/ble-scale-sync.md.
// The native reader deliberately accepts only a final weight, never a guess
// from a changing display, body impedance, or a request for stored records.
export type PhoneReading = { weightKg: number; measuredAt: string; slot?: number };
export type ScaleAdvert = {
  name: string;
  address?: string;
  manufacturer: Uint8Array;
  services: string[];
  serviceData: Record<string, Uint8Array>;
};
type Candidate = { protocol: PhoneProtocol; reading?: PhoneReading };
const sum = (data: Uint8Array) => data.reduce((s, n) => s + n, 0);
const be = (d: Uint8Array, p: number) => d[p]! * 256 + d[p + 1]!;
const le = (d: Uint8Array, p: number) => d[p + 1]! * 256 + d[p]!;
const grams = (d: Uint8Array, p: number) => ((d[p]! & 3) * 65536 + be(d, p + 1)) / 1000;
const starts = (d: Uint8Array, ...bytes: number[]) => bytes.every((b, i) => d[i] === b);
const accepted = (kg: number, at: Date, slot?: number): PhoneReading | undefined =>
  kg >= 2 && kg <= 500
    ? {
        weightKg: Math.round(kg * 1000) / 1000,
        measuredAt: at.toISOString(),
        ...(slot !== undefined && slot !== 255 ? { slot } : {}),
      }
    : undefined;

// Bluetooth Weight Scale Service and Body Composition Service. The flags
// determine the length as well as which optional fields precede the weight.
export function sigReading(d: Uint8Array, body: boolean, now: Date): PhoneReading | undefined {
  if (d.length < (body ? 6 : 3)) return;
  const f = body ? le(d, 0) : d[0]!;
  if (body ? (f & 0xf000) !== 0 || !(f & 0x400) : f > 15) return;
  let offset = body ? 4 : 3;
  let at = now;
  if (f & 2) {
    if (offset + 7 > d.length) return;
    const year = le(d, offset);
    const [month, day, h, m, s] = Array.from(d.slice(offset + 2, offset + 7)) as [
      number,
      number,
      number,
      number,
      number,
    ];
    at = new Date(year, month - 1, day, h, m, s);
    if (
      year < 2000 ||
      at.getFullYear() !== year ||
      at.getMonth() !== month - 1 ||
      at.getDate() !== day ||
      at.getHours() !== h ||
      at.getMinutes() !== m ||
      at.getSeconds() !== s ||
      at.getTime() > now.getTime() + 300000
    )
      return;
    offset += 7;
  }
  const slot = f & 4 ? d[offset++] : undefined;
  if (body) for (let bit = 3; bit <= 9; bit++) if (f & (1 << bit)) offset += 2;
  const raw = body ? le(d, offset) : le(d, 1);
  offset += body ? (f & 0x800 ? 4 : 2) : f & 8 ? 4 : 0;
  if (d.length !== offset || raw === 65535) return;
  return accepted(raw * (f & 1 ? 0.0045359237 : 0.005), at, slot);
}

const named: Partial<Record<PhoneProtocol, RegExp>> = {
  huawei: /^(ch100|ah100)$/i,
  es26: /^es-26bb-b$/i,
  es20: /^(es-cs20m|es-32md|113360_)/i,
  yunmai: /yunmai/i,
  koogeek: /koogeek-s1/i,
  esf551: /etekcity/i,
  soehnle: /^(shape(50|100|200)|style100)/i,
  ifB2: /^if_b2$/i,
  medisana: /^(01319[78]|0202b6|0203b)/i,
  beurer: /\bbf[- ]?(720|105|500|788|915|950)\b/i,
  sbf72: /sbf7[23]/i,
  bf700: /bf[- ]?(700|710|800)|sbf7[05]|aicdscale1|libra-[bw]/i,
  salter: /^salter-/i,
  msc04: /^r-msc04$/i,
  trisa: /^(01257b|11257b)/i,
  renpho: /^(renpho|es-wbe28)/i,
  senssun: /^senssun fat$/i,
  robi: /\brobi\b|healthkeep-s11/i,
  speediance: /speed_s|speediance/i,
  qn: /^qn-scale/i,
  lefu: /^(health scale|.*\bt91(46|47|20)\b.*)$/i,
  oneByOne: /^1byone scale$/i,
  digoo: /^mengii$/i,
  hoffen: /^(hoffen bs-8107|pc-pw 3008 bt)$/i,
  activeEra: /^ae bs-06/i,
  excelvan: /^electronic scale$/i,
  exingtech: /^vscale$/i,
  hesley: /^yunchen$/i,
  mgb: /^(swan.*|icomon|yg)$/i,
  hutbit: /hutbit|fittrack/i,
  inlife: /^(000fatscale0[12]|042fatscale01)$/i,
  and: /^a&d_uc-352ble/i,
};

export function beaconProtocol(data?: Uint8Array) {
  if (!data || data.length < 5) return;
  const pid = le(data, 2);
  if (pid === 0x51e2) return "s800";
  if ([0x30d9, 0x3bd5, 0x48cf, 0x4b05].includes(pid)) return "s400";
}

// MiBeacon v5. The operator supplies their device's existing bind key.
// Only authenticated objects from that selected peripheral can be reviewed.
export function readScaleBeacon(
  data: Uint8Array,
  mac: Uint8Array,
  key: Uint8Array,
  crypto: Pick<XiaomiAuthCrypto, "aesCcmDecrypt">,
  now: Date,
) {
  const protocol = beaconProtocol(data);
  if (!protocol || key.length !== 16 || mac.length !== 6 || (le(data, 0) & 0xf048) !== 0x5048)
    return;
  let index = data[0]! & 16 ? 11 : 5;
  if (data[0]! & 32) index += data[index]! & 32 ? 2 : 1;
  if (index + 19 > data.length) return;
  const nonce = Uint8Array.of(...mac, ...data.subarray(2, 5), ...data.subarray(-7, -4));
  const sealed = Uint8Array.of(...data.subarray(index, -7), ...data.subarray(-4));
  let objects: Uint8Array;
  try {
    objects = crypto.aesCcmDecrypt(key, nonce, sealed, Uint8Array.of(17));
  } catch {
    return;
  }
  for (let i = 0; i + 3 <= objects.length;) {
    const type = le(objects, i);
    const length = objects[i + 2]!;
    i += 3;
    if (i + length > objects.length) return;
    if (length >= 9 && type === (protocol === "s400" ? 0x6e16 : 0x4e16)) {
      const kg = protocol === "s400" ? (le(objects, i + 1) & 2047) / 10 : le(objects, i + 7) / 100;
      if (kg >= 10 && kg <= 250)
        return accepted(kg, now, protocol === "s400" ? objects[i] : undefined);
    }
    i += length;
  }
}

// BLE PLX keeps the little-endian company number before the manufacturer's data.
export function identifyScale(ad: ScaleAdvert, now: Date): Candidate | undefined {
  const name = ad.name.trim().toLowerCase();
  const beacon = beaconProtocol(ad.serviceData.fe95);
  if (beacon) return { protocol: beacon };
  const company = le(ad.manufacturer, 0);
  if (!name && company === 65535 && ad.manufacturer.length === 19 && ad.address) {
    const address = Array.from(ad.manufacturer.slice(11, 17).reverse(), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join(":");
    if (address === ad.address.toLowerCase()) return { protocol: "qn" };
  }
  const d = ad.manufacturer.subarray(2);
  const result = (protocol: PhoneProtocol, kg: number): Candidate => ({
    protocol,
    reading: accepted(kg, now),
  });
  if (/^eufy t914[89]/.test(name) && d.length >= 19 && d[6] === 207 && d[15] === 0)
    return result("eufyP2", le(d, 9) / 100);
  if (company === 0xffff && d.length >= 19 && starts(d, 0xaa, 0xbb)) {
    return d[15]! & 32 ? result("qn", le(d, 17) / 100) : undefined;
  }
  if (company === 0x06d0 && d.length === 20 && d[0] === 1 && d[15] === 1) {
    return result("fit8", (le(d, 10) + d[12]! * 65536) / 1000);
  }
  if (
    company === 0xa0ac &&
    d.length === 12 &&
    d[10] === 13 &&
    !(d[6]! & 128) &&
    (sum(d.subarray(6, 11)) & 31) === (d[11]! & 31)
  ) {
    return result(
      "silvergear",
      grams(
        d.subarray(7, 10).map((n) => n ^ 0xa0),
        0,
      ),
    );
  }
  if (
    /^eufy t91(30|50)/.test(name) &&
    d.length >= 18 &&
    d[5] === 0 &&
    [5, 21, 37, 101, 165].includes(d[10]!)
  ) {
    return result("eufy", le(d, 12) / 100);
  }
  if (name === "picooc-l" && d.length === 14 && d[4] === 0x39 && d[5] === 31) {
    const kg = be(d, 6) / 20;
    const fromPounds = (be(d, 10) & 32767) * 0.045359237;
    if (Math.abs(kg - fromPounds) <= Math.max(0.2, kg / 100)) return result("picooc", kg);
  }
  if (company === 0x100 && d.length === 17) {
    const a = starts(d, 2, 3, 17);
    if (
      (a || starts(d, 1, 3, 40)) &&
      (d[14]! & 240) === (a ? 160 : 128) &&
      ((sum(d.subarray(9, 16)) + (a ? 0 : 32)) & 255) === d[16]
    )
      return result("ifB7", be(d, 10) / (a ? 100 : 10));
  }
  if ((company & 255) === 192 && d.length === 13 && (d[6] === 33 || d[6] === 37))
    return result("okok", be(d, 0) / (d[6] === 33 ? 10 : 100));
  if (
    company === 0x20ca &&
    d.length === 19 &&
    (d[6] === 1 || d[6] === 5) &&
    d.subarray(0, 13).reduce((a, b) => a ^ b, 32) === 0
  )
    return result("okok", be(d, 8) / (d[6] === 1 ? 10 : 100));
  const mi = ad.serviceData["181b"];
  if (mi?.length === 13 && /^(mibcs|mibfs)$/.test(name)) {
    const value = parseMiCompositionScaleFrame(mi, now);
    if (value) return result("miBody", value.weightKg);
    return;
  }
  const smart = ad.serviceData["181d"];
  if (smart?.length === 10 && name === "mi scale2") {
    const value = parseMiSmartScaleRecords(smart, now)[0];
    if (value) return result("miSmart", value.weightKg);
    return;
  }
  if (/^(mibcs|mibfs|mi scale2)$/.test(name)) return;
  if (/^(renpho|es-cs20m|es-32md)/i.test(name) && ad.services.includes("fff0"))
    return { protocol: "qn" };
  if (company === 0x27ac && ad.services.includes("ffb0")) return { protocol: "activeEra" };
  for (const [id, pattern] of Object.entries(named))
    if (pattern.test(name)) return { protocol: id as PhoneProtocol };
  if (ad.services.some((id) => id === "181b" || id === "181d")) return { protocol: "sig" };
  return;
}

export type ScaleAccount = { slot: number; code: number };
export const requiresConsent = (id: PhoneProtocol) => id === "sbf72" || id === "beurer";
export type ScaleProfile = { heightCm: number; age: number; sex: "male" | "female" };
export const usesProfile = (protocol: PhoneProtocol) =>
  [
    "huawei",
    "activeEra",
    "inlife",
    "digoo",
    "mgb",
    "excelvan",
    "exingtech",
    "hoffen",
    "hutbit",
  ].includes(protocol);
const checksum = (bytes: number[]) => bytes.reduce((total, x) => total + x, 0) & 255;
const xor = (bytes: number[]) => bytes.reduce((total, x) => total ^ x, 0);
const withSum = (bytes: number[]) => [...bytes, checksum(bytes)];

export type LinkSpec = { notify: string; write?: string; service?: string };
export function scaleLinks(protocol: PhoneProtocol): LinkSpec[] {
  switch (protocol) {
    case "huawei":
      return [{ notify: "faa2", write: "faa1" }];
    case "senssun":
      return [{ service: "fff0", notify: "fff1" }];
    case "robi":
    case "speediance":
      return [
        { service: "ffb0", notify: "ffb2" },
        { service: "ffb0", notify: "ffb3" },
      ];
    case "msc04":
      return [{ service: "1a10", notify: "2a12", write: "2a11" }];
    case "trisa":
      return [{ notify: "8a21" }, { notify: "8a24" }, { notify: "8a82", write: "8a81" }];
    case "renpho":
      return [{ service: "181d", notify: "2a9d" }];
    case "beurer":
    case "sbf72":
      return [...scaleLinks("sig"), { service: "181c", notify: "2a9f", write: "2a9f" }];
    case "salter":
      return [{ notify: "ffc1", write: "ffc1" }];
    case "bf700":
      return [{ notify: "ffe1", write: "ffe1" }];
    case "es20":
    case "es26":
      return [{ service: "1a10", notify: "2a10", write: "2a11" }];
    case "yunmai":
      return [{ notify: "ffe4", write: "ffe9" }];
    case "koogeek":
      return [{ notify: "fff4", write: "fff3" }];
    case "esf551":
    case "ifB2":
      return [{ service: "fff0", notify: "fff1" }];
    case "soehnle":
      return [
        {
          notify: "352e3001-28e9-40b8-a361-6db4cca4147c",
          write: "352e3002-28e9-40b8-a361-6db4cca4147c",
        },
      ];
    case "medisana":
      return [{ service: "78b2", notify: "8a21", write: "8a81" }];
    case "sig":
    case "and":
      return [
        { service: "181d", notify: "2a9d" },
        { service: "181b", notify: "2a9c" },
      ];
    case "qn":
      return [
        { service: "fff0", notify: "fff1", write: "fff2" },
        { service: "ffe0", notify: "ffe1", write: "ffe3" },
      ];
    case "lefu":
    case "hesley":
    case "excelvan":
      return [{ notify: "fff4", write: "fff1" }];
    case "hoffen":
      return [{ notify: "ffb2", write: "ffb2" }];
    case "digoo":
    case "inlife":
      return [{ notify: "fff1", write: "fff2" }];
    case "activeEra":
    case "oneByOne":
    case "mgb":
    case "hutbit":
      return [{ notify: "ffb2", write: "ffb1" }];
    case "exingtech":
      return [
        {
          notify: "1a2ea400-75b9-11e2-be05-0002a5d5c51b",
          write: "29f11080-75b9-11e2-8bf6-0002a5d5c51b",
        },
      ];
    default:
      return [];
  }
}

// Device-specific setup is opt-in. Salter reads one selected slot.
// No delete requests or guessed personal values. Dates use the phone clock.
export function scaleSetup(
  id: PhoneProtocol,
  now: Date,
  profile?: ScaleProfile,
  name = "",
  account?: ScaleAccount,
): number[][] {
  if (id === "es26" || id === "es20") return [withSum([0x55, 0xaa, 0x90, 0, 4, 1, 0, 0, 0])];
  if (id === "yunmai") return [[13, 5, 19, 0, 22]];
  if (id === "soehnle") return [[9, 1]];
  if (id === "medisana") {
    const seconds =
      Math.floor(now.getTime() / 1000) - (/^(01319[78]|0202b6)/i.test(name) ? 1262304000 : 0);
    return [[2, ...[0, 8, 16, 24].map((bits) => (seconds >>> bits) & 255)]];
  }
  if (id === "bf700") return [[/bf[- ]?710|sbf7|aicdscale/i.test(name) ? 0xe7 : 0xf7, 1]];
  if (id === "salter" || requiresConsent(id)) {
    if (
      !account ||
      !Number.isInteger(account.slot) ||
      account.slot < 0 ||
      account.slot > (id === "salter" ? 7 : 254)
    )
      throw new Error("INVALID_SCALE_SLOT");
    if (id === "salter") return [[11, 0], [2]];
    if (!Number.isInteger(account.code) || account.code < 0 || account.code > 9999)
      throw new Error("INVALID_SCALE_CODE");
    return [[2, account.slot, account.code & 255, account.code >> 8]];
  }
  if (id === "msc04") {
    // Clock-only session. Do not send a guessed guest profile.
    const sec = Math.floor(now.getTime() / 1000);
    const offset = now.getTimezoneOffset();
    const zone = Math.abs(offset) | (offset > 0 ? 0x8000 : 0);
    return [
      withSum([
        0x55,
        0xaa,
        0xb3,
        0,
        11,
        0,
        7,
        1,
        1,
        ...[24, 16, 8, 0].map((bits) => (sec >>> bits) & 255),
        zone >> 8,
        zone & 255,
        0,
      ]),
    ];
  }
  if (id === "trisa") {
    const sec = Math.floor(now.getTime() / 1000) - 1262304000;
    return [[2, ...[0, 8, 16, 24].map((bits) => (sec >>> bits) & 255)]];
  }
  // These scales may only transmit when configured by their own app.
  // Do not replay captured user data, URLs or proprietary session tokens.
  if (id === "oneByOne") return [[171, 42, ...Array<number>(17).fill(0), 215]];
  if (id === "hesley") return [[165, 1, 44, 171, 80, 90, 41]];
  const y = now.getFullYear(),
    date = [now.getMonth() + 1, now.getDate()],
    time = [now.getHours(), now.getMinutes(), now.getSeconds()];
  if (id === "lefu") {
    const mode = [253, 55, 0, 1, 0, 0, 0, 0, 0, 0];
    return [
      [...mode, xor(mode)],
      [241, y >> 8, y & 255, ...date, ...time],
    ];
  }
  if (!usesProfile(id)) return [];
  if (
    !profile ||
    !Number.isInteger(profile.heightCm) ||
    profile.heightCm < 50 ||
    profile.heightCm > 250 ||
    !Number.isInteger(profile.age) ||
    profile.age < 1 ||
    profile.age > 120
  )
    throw new Error("INVALID_SCALE_PROFILE");
  const { age, heightCm: h } = profile;
  const sex = profile.sex === "male" ? 0 : 1;
  switch (id) {
    case "digoo": {
      const fields = [17, 13, 1, h, age, sex, 1, 0, 0, 0, 0, 0];
      return [[9, 16, 18, ...fields, checksum(fields)]];
    }
    case "hoffen": {
      const fields = [250, 133, 3, sex, age, h];
      return [[...fields, xor(fields)]];
    }
    case "inlife": {
      const msg = [2, 210, 1, sex, 1, age, h, 0, 0, 0, 0, 0];
      return [[...msg, xor(msg), 170]];
    }
    case "excelvan": {
      const fields = [1, 1 - sex, 1, h, age, 1];
      return [[254, ...fields, xor(fields)]];
    }
    case "exingtech":
      return [[16, 1, sex, age, h]];
    case "hutbit":
    case "mgb": {
      const settings = [
        [250, id === "hutbit" ? 1 : 0, 0, 0],
        [251, sex + 1, age, h],
        [253, y % 100, ...date],
        [252, ...time],
        [254, 6, 0, 0],
      ];
      return id === "mgb"
        ? [[247, 0, 0, 0], ...settings]
        : settings.map((fields) => [172, 2, ...withSum([...fields, 204])]);
    }
    case "activeEra": {
      const seconds = Math.floor(now.getTime() / 1000);
      const stamp = [24, 16, 8, 0].map((bits) => (seconds >>> bits) & 255);
      const packet = [
        172,
        39,
        ...withSum([...stamp, 8, 0, 0, h, 0, 0, age, sex + 1, 0, 0, 3, 0, 208]),
      ];
      return [packet, [172, 39, 1, ...Array<number>(15).fill(0), 223, 224], packet];
    }
    default:
      return [];
  }
}

// A QN profile can change a slot on a shared device. Only use the owner's
// explicit selection. A blank form is the normal, profile-free flow.
export function qnProfile(profile?: ScaleProfile, account?: ScaleAccount, previousKg?: number) {
  if (!profile && !account) return;
  if (
    !profile ||
    !account ||
    !Number.isInteger(account.slot) ||
    account.slot < 1 ||
    account.slot > 8 ||
    !Number.isInteger(account.code) ||
    account.code < 1 ||
    account.code > 65535 ||
    !Number.isInteger(profile.heightCm) ||
    profile.heightCm < 50 ||
    profile.heightCm > 250 ||
    !Number.isInteger(profile.age) ||
    profile.age < 1 ||
    profile.age > 120 ||
    !(previousKg && previousKg >= 2 && previousKg <= 500)
  )
    throw new Error("INVALID_QN_PROFILE");
  const { slot, code } = account;
  const mm = profile.heightCm * 10;
  const raw = Math.round(previousKg * 100);
  return {
    slot,
    profile: withSum([
      0xa0,
      13,
      2,
      slot,
      code >> 8,
      code & 255,
      Number(profile.sex === "female"),
      profile.age,
      mm >> 8,
      mm & 255,
      4,
      2,
    ]),
    anchor: withSum([0xa2, 6, slot, raw >> 8, raw & 255]),
  };
}

// New instance per device connection. A divisor, partial frame or repeated
// weight from a different scale must never complete this session.
export function createScaleDecoder(
  id: PhoneProtocol,
  write: (data: number[], delayMs?: number) => void,
  account?: ScaleAccount,
  ade = false,
  visit?: ReturnType<typeof qnProfile>,
) {
  let sessionBytes: Uint8Array = new Uint8Array();
  let since = 0,
    count = 0,
    position = -1;
  let qnStep: "initial" | "ready" | "clock" | "profile" | "accepted" = "initial";
  let infoLength = 0,
    protocolByte = 0;
  let divisor = 0,
    extended = false,
    previous = -1;
  return (uuid: string, d: Uint8Array, now: Date): PhoneReading | undefined => {
    const size = d.length;
    const kg = (value: number) => accepted(value, now);
    switch (id) {
      case "sig":
      case "and":
        return sigReading(d, uuid === "2a9c", now);
      case "es20":
      case "es26": {
        if (
          size < 7 ||
          !starts(d, 0x55, 0xaa) ||
          be(d, 3) !== size - 6 ||
          (sum(d.subarray(0, -1)) & 255) !== d[size - 1]
        )
          return;
        if (id === "es20" && d[2] === 0x11 && d[5] === 1)
          write(withSum([0x55, 0xaa, 0x91, 0, 1, 1]));
        if (d[2] !== 0x14 || size < 11 || ![1, 17].includes(d[5]!)) return;
        if (id === "es20") return kg(be(d, 8) / 100);
        if (size < 13) return;
        return kg((be(d, 6) * 65536 + be(d, 8)) / 100);
      }
      case "esf551":
        if (
          size === 22 &&
          starts(d, 0xa5, 2) &&
          d[3] === 16 &&
          d[4] === 0 &&
          d[6] === 1 &&
          d[7] === 97 &&
          d[8] === 161 &&
          d[9] === 0 &&
          d[19] === 1 &&
          (sum(d) & 255) === 255
        )
          return kg((d[12]! * 65536 + le(d, 10)) / 1000);
        return;
      case "yunmai":
        if (
          size >= 16 &&
          d[0] === 13 &&
          d[2] === size &&
          d[3] === 2 &&
          d.subarray(1).reduce((a, b) => a ^ b, 0) === 0
        )
          return kg(be(d, 13) / 100);
        return;
      case "koogeek": {
        if (size < 6 || !starts(d, 85, 170, 85, 170) || d.reduce((a, b) => a ^ b, 0) !== 0) return;
        if (d[4] === 1 || (d[4] === 7 && size >= 8)) {
          const reply = [85, 170, 85, 170, 128 + d[4]!, 1, d[4] === 1 ? 1 : d[6]!];
          write([...reply, xor(reply)]);
        }
        if (size >= 14 && d[4] === 3) return kg(be(d, 9) / 10);
        return;
      }
      case "soehnle": {
        if (size < 15 || d[0] !== 9 || d[1] !== 1) return;
        // Reuse SIG date validation, reversing the big-endian year.
        const raw = be(d, 9) * 20;
        if (raw >= 65535) return;
        return sigReading(
          Uint8Array.of(6, raw & 255, raw >> 8, d[3]!, d[2]!, ...d.subarray(4, 9), 1),
          false,
          now,
        );
      }
      case "medisana": {
        if (size < 9 || d[0] !== 29) return;
        const stamp = (le(d, 5) + le(d, 7) * 65536) * 1000;
        const timestamp = [stamp, stamp + 1262304000000].find(
          (value) => Math.abs(now.getTime() - value) <= 60000,
        );
        if (timestamp !== undefined) return accepted(le(d, 1) / 100, new Date(timestamp));
        return;
      }
      case "ifB2": {
        if (
          size !== 14 ||
          !starts(d, 16, 0, 0, 197, 14, 3, 128) ||
          (sum(d.subarray(4, 13)) & 255) !== d[13]
        )
          return;
        // IF_B2 reports a live display. Require a plateau before offering it for review.
        const raw = be(d, 7);
        if (raw !== previous) {
          previous = raw;
          since = now.getTime();
          return;
        }
        if (now.getTime() - since >= 3000) return kg(raw / 10);
        return;
      }
      case "beurer":
      case "sbf72": {
        if (!account || uuid === "2a9f") return;
        const value = sigReading(d, uuid === "2a9c", now);
        return value && (value.slot === undefined || value.slot === account.slot)
          ? value
          : undefined;
      }
      case "bf700": {
        if (size >= 5 && starts(d, 0xe7, 0x58)) {
          const raw = be(d, 3);
          count = previous === raw ? count + 1 : 1;
          previous = raw;
          if (count >= 3) return kg(raw / 20);
        } else if (size >= 6 && d[0] === 0xf7) return kg(be(d, 4) / 20);
        return;
      }
      case "salter": {
        if (!account) return;
        const slot = account.slot;
        if (size === 5 && d[0] === 2) write([8, slot]);
        else if (size === 3 && starts(d, 8, slot) && d[2]! > 0) {
          position = d[2]! - 1;
          write([9, slot, position]);
        } else if (size === 20 && starts(d, slot, position)) {
          const stamp = (le(d, 2) + le(d, 4) * 65536) * 1000;
          if (stamp >= Date.UTC(2015, 0, 1) && stamp <= now.getTime() + 60000)
            return accepted(le(d, 6) / 10, new Date(stamp), slot);
        }
        return;
      }
      case "msc04": {
        if (
          size < 8 ||
          !starts(d, 0x55, 0xaa) ||
          be(d, 3) !== size - 6 ||
          (sum(d.subarray(0, -1)) & 255) !== d[size - 1]
        )
          return;
        if (d[2] === 32) write(withSum([85, 170, 176, 0, 2, d[5]!, 1]));
        if (d[2] === 36) return kg(be(d, size - 3) / 100);
        return;
      }
      case "trisa": {
        if (uuid === "8a82") {
          if (d[0] === 160 && size > 1) sessionBytes = d.slice(1);
          if (d[0] === 161 && size === 5) {
            if (ade) write([32, ...d.subarray(1)]);
            else if (sessionBytes.length)
              write([
                161,
                ...d.subarray(1).map((b, i) => b ^ sessionBytes[i % sessionBytes.length]!),
              ]);
          }
          return;
        }
        if (size < 5) return;
        const exponent = d[4]! > 127 ? d[4]! - 256 : d[4]!;
        if (exponent < -7 || exponent > 2) return;
        const weight = (le(d, 1) + 65536 * d[3]!) * Math.pow(10, exponent);
        if (!(d[0]! & 1)) return kg(weight);
        if (size < 9) return;
        const stamp = (1262304000 + le(d, 5) + le(d, 7) * 65536) * 1000;
        if (stamp >= 1600000000000 && stamp <= now.getTime() + 60000)
          return accepted(weight, new Date(stamp));
        return;
      }
      case "renpho": {
        // Renpho reuses the SIG UUID with an extra final flag and tenfold units.
        if (size < 3 || !(d[0]! & 32) || d[0]! & 64) return;
        const raw = le(d, 1);
        return kg(raw * (d[0]! & 1 ? 0.045359237 : 0.05));
      }
      case "senssun": {
        const start = d.findIndex((byte) => byte !== 255);
        if (start >= 0 && size >= start + 6 && d[start] === 165 && d[start + 5] === 170)
          return kg(be(d, start + 1) / 10);
        return;
      }
      case "robi":
      case "speediance": {
        if (size < 11) return;
        const offset = d[3] === 0 && be(d, 1) + 5 === size ? 4 : d[2] === 0 ? 3 : 0;
        if (!offset) return;
        const type = d[offset];
        let pos = 0;
        if (type === 0xa7) pos = offset + 6;
        else if (id === "robi" && type === 0xa3 && offset === 3) pos = 5;
        else if (id === "robi" && type === 0xa2 && d[offset + 1] === 3) pos = offset + 3;
        if (pos && size >= pos + 3) return kg((d[pos]! * 65536 + be(d, pos + 1)) / 1000);
        return;
      }
      case "qn": {
        if (size < 4 || d[1] !== size || (sum(d.subarray(0, -1)) & 255) !== d[size - 1]) return;
        if (d[0] === 18 && size >= 11 && size <= 20) {
          if (qnStep !== "initial") return;
          qnStep = "ready";
          divisor = d[10]! & 1 ? 100 : 10;
          extended = size >= 18;
          infoLength = size;
          protocolByte = size === 18 ? 0 : d[2]!;
          write(withSum([19, 9, protocolByte, 1, 16, 0, 0, 0]));
        } else if (d[0] === 20 && qnStep === "ready") {
          qnStep = "clock";
          // QN uses a 2000 epoch. Long clock frames carry the local
          // UTC offset as a signed magnitude in quarter-hours.
          const seconds = Math.floor((now.getTime() - Date.UTC(2000, 0, 1)) / 1000);
          const minutes = now.getTimezoneOffset();
          const zone = Math.trunc(Math.abs(minutes) / 15) | (minutes > 0 ? 128 : 0);
          const trailer = infoLength >= 19 ? [zone] : [];
          write(
            withSum([
              32,
              8 + trailer.length,
              protocolByte,
              ...[0, 8, 16, 24].map((bits) => (seconds >>> bits) & 255),
              ...trailer,
            ]),
          );
        } else if (d[0] === 0x21 && visit && extended && qnStep === "clock") {
          qnStep = "profile";
          write(visit.profile, 200);
        } else if (d[0] === 0xa1 && visit && qnStep === "profile" && size >= 6 && d[2] === 2) {
          if (d[3] !== visit.slot || d[4] !== 1) throw new Error("QN_PROFILE_REFUSED");
          qnStep = "accepted";
          const mask = 1 | (1 << visit.slot);
          write(withSum([0x22, 6, protocolByte, mask >> 8, mask & 255]));
          write(visit.anchor, infoLength === 20 ? 0 : 75);
          write(visit.anchor, 150);
        } else if (d[0] === 0xb1 && infoLength === 20 && size >= 8 && d[2] && d[3] === 1) {
          // A live sweep starts with a little-endian weight. Never use
          // 0xb4 history or subsequent parts as the current weigh-in.
          if (visit && (qnStep !== "accepted" || d[4] !== visit.slot)) return;
          return accepted(le(d, 5) / 100, now, d[4]);
        } else if (d[0] === 16 && size >= 10 && divisor) {
          if (visit && qnStep !== "accepted") return;
          // Arboleaf 19-byte and CS10K info variants both stream
          // multipart 20-byte results. Continuations do not carry kg.
          if (size === 20 && infoLength >= 19 && d[4]! >= 16) {
            if ((d[4]! & 15) !== 1 || (d[3] !== 1 && d[3] !== 2)) return;
            if (visit && d[2] !== visit.slot) return;
            return accepted(be(d, 5) / 100, now, d[2]);
          }
          if (size === 20 && (!extended || d[4]! > 2)) return;
          if (extended && size >= 14 && d[4]! <= 2) {
            if (visit && d[3] !== visit.slot) return;
            return d[4] === 2 ? accepted(be(d, 5) / divisor, now, d[3]) : undefined;
          }
          if (visit) return;
          if (d[5] === 1) return kg(be(d, 3) / divisor);
        }
        return;
      }
      case "lefu": {
        if (d[0] !== 207 || size > 11) return;
        if (size === 11) {
          const sample = parseLeFuFrame(d, now);
          return sample ? kg(sample.weightKg) : undefined;
        }
        if (size !== 10 || d[9] === 1) return;
        const raw = le(d, 3);
        const settled = previous === raw;
        previous = raw;
        return settled ? kg(raw / 100) : undefined;
      }
      case "oneByOne":
        if (size >= 6 && starts(d, 171, 42, 128)) return kg(grams(d, 3));
        return;
      case "digoo":
        if (size >= 19 && d[5]! & 3) return kg(be(d, 3) / 100);
        return;
      case "excelvan":
        if (size >= 14 && d[0] === 207) return kg(be(d, 4) / 10);
        return;
      case "hesley":
        if (size >= 14) return kg(be(d, 2) / 100);
        return;
      case "exingtech":
        if (size >= 15) return kg(be(d, 4) / 10);
        return;
      case "hoffen":
        if (size >= 19 && d[0] === 250 && d[5] === 0) return kg(le(d, 3) / 10);
        return;
      case "inlife":
        if (size >= 14 && d[0] === 2 && d[1] !== 210) return kg(be(d, 2) / 10);
        return;
      case "hutbit":
        if (
          size === 8 &&
          starts(d, 172, 2) &&
          d[2] !== 253 &&
          d[6] === 202 &&
          (sum(d.subarray(2, 7)) & 255) === d[7]
        )
          return kg(be(d, 2) / 10);
        return;
      case "mgb":
        if (size >= 18 && d[0] === 172 && (d[1] === 2 || d[1] === 3) && d[2] === 255)
          return kg(be(d, 12) / 10);
        return;
      case "activeEra":
        if (size !== 20 || !starts(d, 172, 39) || (sum(d.subarray(2, 19)) & 31) !== (d[19]! & 31))
          return;
        if (d[18] === 213 && d[2]! & 128) return kg(grams(d, 3));
        if (d[18] === 214 && d[7]! & 128) return kg(grams(d, 8));
        return;
      default:
        return;
    }
  };
}
