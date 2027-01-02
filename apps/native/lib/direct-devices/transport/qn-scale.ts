import type { Device, Subscription } from "react-native-ble-plx";

import { normalizeServiceUuid } from "../models/ble-gatt";
import { qnModelHint, qnScaleInfo, type ArboleafCheck } from "../protocol/qn-scale";
import { decodeBase64 } from "./ble-gatt-sensors";

type ProbeDevice = Pick<Device, "characteristicsForService" | "monitorCharacteristicForService">;

const INFO = normalizeServiceUuid("fff1");
const COMMAND = normalizeServiceUuid("fff2");

function readHint(manufacturerData: string | null) {
  if (!manufacturerData || manufacturerData.length > 512) return null;
  try {
    return qnModelHint(decodeBase64(manufacturerData));
  } catch {
    return null;
  }
}

/**
 * Subscribe only to the QN information channel. The write characteristic is
 * evidence of the profile, never a command destination here. A Lefu advert
 * can also name FFF0, with FFF1 used for writes instead of notifications.
 */
export function checkArboleaf(
  device: ProbeDevice,
  services: readonly string[],
  manufacturerData: string | null,
  signal: AbortSignal,
  timeoutMs = 8000,
): Promise<ArboleafCheck | null> {
  const hint = readHint(manufacturerData);
  const discovered = new Set(services.map(normalizeServiceUuid));
  return new Promise((resolve) => {
    let service: ArboleafCheck["service"] = null;
    let subscription: Subscription | undefined;
    const packets: ArboleafCheck["packets"][number][] = [];
    const started = Date.now();
    let done = false;
    let invalid = false;
    const finish = (
      status: ArboleafCheck["status"] | null,
      format: ArboleafCheck["format"] = null,
    ) => {
      if (done) return;
      done = true;
      signal.removeEventListener("abort", cancel);
      clearTimeout(timer);
      resolve(status ? { hint, service, format, status, packets } : null);
      subscription?.remove();
    };
    const cancel = () => finish(null);
    const timer = setTimeout(() => finish(invalid ? "invalid" : "timeout"), timeoutMs);
    if (signal.aborted) return cancel();
    signal.addEventListener("abort", cancel);

    const inspect = async () => {
      for (const candidate of ["fff0", "ffe0"] as const) {
        const uuid = normalizeServiceUuid(candidate);
        if (!discovered.has(uuid)) continue;
        const characteristics = await device.characteristicsForService(uuid);
        if (done) return;
        const info = characteristics.find((c) => normalizeServiceUuid(c.uuid) === INFO);
        const command = characteristics.find((c) => normalizeServiceUuid(c.uuid) === COMMAND);
        if (
          !(info?.isNotifiable || info?.isIndicatable) ||
          !(command?.isWritableWithResponse || command?.isWritableWithoutResponse)
        )
          continue;
        service = candidate;
        subscription = device.monitorCharacteristicForService(uuid, INFO, (error, value) => {
          if (done) return;
          if (error) return finish("failed");
          if (!value?.value || value.value.length > 344) return;
          try {
            const packet = decodeBase64(value.value);
            const format = qnScaleInfo(packet);
            // Retain a short, bounded sequence ending with the most recent
            // notification. Never retain the bytes or arbitrary opcodes.
            if (packets.length === 6) packets.shift();
            packets.push({
              kind: format === null ? "other" : "info",
              bytes: packet.length,
              elapsedMs: Math.max(0, Date.now() - started),
            });
            if (!format) return;
            if (format === "invalid") {
              invalid = true; // Allow a valid repeat before timing out.
              return;
            }
            if (format === "other") return finish("unsupported");
            const matches = format === "fixed" ? hint === 134 : hint === 152;
            finish(hint === null ? "unconfirmed" : matches ? "match" : "conflict", format);
          } catch {
            invalid = true;
          }
        });
        // Some transports deliver a cached notification during subscription.
        if (done) subscription.remove();
        return;
      }
      finish("unsupported");
    };
    void inspect().catch(() => finish("failed"));
  });
}
