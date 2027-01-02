import type { XiaomiAuthCrypto } from "../crypto/xiaomi-auth";
import type { PhoneReading, ScaleProfile } from "./phone-scale";

// CH100/AH100 existing bindings only. The radio must supply the actual Bluetooth
// address. A CoreBluetooth peripheral UUID is not a usable substitute. Never
// generate, probe or fall back to another person's binding or profile.
export function pairedHuaweiScale(
  address: string,
  credential: string,
  profile: ScaleProfile,
  weightKg: number,
  crypto: Pick<XiaomiAuthCrypto, "aesCtrCrypt">,
) {
  if (
    !/^([A-F0-9]{2}:){5}[A-F0-9]{2}$/i.test(address) ||
    !/^[a-f0-9]{14}$/i.test(credential) ||
    !(weightKg >= 2 && weightKg <= 250)
  )
    throw new Error("INVALID_SCALE_BINDING");
  const bytes = (value: string) =>
    Uint8Array.from(value.match(/../g)!, (pair) => parseInt(pair, 16));
  const mac = bytes(address.replaceAll(":", ""));
  const token = bytes(credential);
  const applyAddress = (value: Uint8Array) => value.map((byte, i) => byte ^ mac[i % 6]!);
  const auth = applyAddress(token);
  const key = Uint8Array.of(...auth, ...bytes("2a980fde3456732156"));
  const crypt = (payload: Uint8Array) =>
    crypto.aesCtrCrypt(key, bytes("4ef764322fda7632123deb8790fea219"), payload);
  let ready = false;
  return {
    start: () => [219, 8, 36, ...auth],
    close: () => {
      ready = false;
      key.fill(0);
      token.fill(0);
      auth.fill(0);
    },
    receive(
      data: Uint8Array,
      now: Date,
      write: (frame: number[]) => void,
    ): PhoneReading | undefined {
      if (data[0] === 189 && data[2] === 38 && !ready) {
        const len = data[1]!;
        if (len < 2 || data.length < 3 + len) return;
        const reply = applyAddress(data.slice(3, 3 + len));
        if (reply.reduce((a, b) => a ^ b, len ^ 38) !== 0 || reply[0] !== 1) return;
        const raw = Math.round(weightKg * 10);
        const age = profile.age | (profile.sex === "female" ? 128 : 0);
        const plain = Uint8Array.of(
          ...token,
          age,
          profile.heightCm,
          0,
          raw & 255,
          raw >>> 8,
          255,
          255,
          28,
          226,
        );
        ready = true;
        write([220, 14, 9, ...applyAddress(crypt(plain))]);
        return;
      }
      if (!ready || data.length < 19 || data[0] !== 188 || data[2] !== 14) return;
      const record = crypt(applyAddress(data.slice(3, 19)));
      const weight = (record[1]! + record[2]! * 256) / 10;
      if (record[0] !== token[6] || !(weight >= 2 && weight <= 250)) return;
      return { weightKg: weight, measuredAt: now.toISOString(), slot: record[0] };
    },
  };
}
