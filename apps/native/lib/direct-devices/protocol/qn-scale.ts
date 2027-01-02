/**
 * QN discovery, based on CS10K field reports #530 and #331 in ble-scale-sync.
 * See docs/arboleaf-cs10k.md. Many unrelated scales use the same local name.
 * Neither a model hint nor a packet format by itself identifies a CS10K.
 */
export type QnModelHint = 134 | 152;
export type QnResultFormat = "fixed" | "dynamic";

/** BLE PLX includes the two little-endian company bytes in manufacturerData. */
export function qnModelHint(advert: Uint8Array): QnModelHint | null {
  if (advert.length < 14) return null;
  const company = advert[0]! | (advert[1]! << 8);
  if (company !== 0xffff && company !== 0x01a8) return null;
  switch (advert[13]) {
    case 0x51:
    case 0x52:
      return 134;
    case 0x67:
    case 0x69:
      return 152;
    default:
      return null;
  }
}

/** Only an intact 20-byte scale-information packet selects either result format. */
export function qnScaleInfo(packet: Uint8Array): QnResultFormat | "other" | "invalid" | null {
  if (packet[0] !== 0x12) return null;
  const size = packet.length;
  if (size < 3 || size !== packet[1]) return "invalid";
  let sum = 0;
  for (let i = 0; i < size - 1; i++) sum += packet[i]!;
  if ((sum & 255) !== packet[size - 1]) return "invalid";
  if (size !== 20) return "other";
  return (packet[18]! & 0x20) === 0 ? "fixed" : "dynamic";
}

export type ArboleafCheck = Readonly<{
  hint: QnModelHint | null;
  service: "fff0" | "ffe0" | null;
  format: QnResultFormat | null;
  status: "match" | "unconfirmed" | "conflict" | "unsupported" | "timeout" | "invalid" | "failed";
  packets: readonly { kind: "info" | "other"; bytes: number; elapsedMs: number }[];
}>;

/** Selectable, value-free text. Never include a device name, address or raw frame. */
export function describeArboleafCheck(check: ArboleafCheck): string {
  const summary = `QN · ${check.hint ?? "?"} · ${check.service?.toUpperCase() ?? "?"} · ${check.format ?? "?"} · ${check.status}`;
  const packets = check.packets.map(
    ({ kind, bytes, elapsedMs }) => `${kind}/${bytes}B @${elapsedMs}ms`,
  );
  return [summary, packets.join(" · ")].filter(Boolean).join("\n");
}
