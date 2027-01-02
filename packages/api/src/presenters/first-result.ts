import type { LabRangeFields } from "./lab-range-input";
import type { FirstLogKindId } from "./onboarding";

export function offerFirstRecord(
  status: string | null | undefined,
  query: { data?: { hasRecords: boolean } | null; isSuccess: boolean; fetchStatus: string },
  outbox: { pending: number; state: string },
): boolean {
  return (
    status === "completed" &&
    query.isSuccess &&
    query.fetchStatus === "idle" &&
    query.data?.hasRecords === false &&
    outbox.pending === 0 &&
    outbox.state === "online"
  );
}

export function pastFirstWeek(created: Date | string | null | undefined, now = Date.now()) {
  return !!created && new Date(created).getTime() <= now - 7 * 86400000;
}

export type FirstResult =
  | { kind: "explore" }
  | { kind: "sync"; source: string; syncedAt: number; latest: string }
  | {
      kind: "record";
      title: string;
      value: string;
      when: string;
      queued?: boolean;
      path: "/records/labs" | "/body" | "/records/sleep" | "/nutrition";
    };

export function quickResult(
  id: FirstLogKindId,
  title: string,
  values: Record<string, string>,
  queued = false,
): FirstResult {
  const localTime = (s: string) => s.replace("T", " ");
  if (id === "sleep")
    return {
      kind: "record",
      title,
      value: `${localTime(values.bedtime!)} – ${localTime(values.wakeAt!)}`,
      path: "/records/sleep",
      when: "",
      queued,
    };
  const water = id === "water";
  const key = water ? "quantity" : "value";
  const unit = values[`${key}:unit`] ?? (water ? "ml" : "kg");
  return {
    kind: "record",
    title,
    value: `${values[key]?.trim()} ${unit === "fl_oz" ? "fl oz" : unit}`,
    path: water ? "/nutrition" : "/body",
    when: localTime(values.observedAt ?? ""),
    queued,
  };
}

export function labResult(
  title: string,
  value: string,
  unit: string | null,
  when: string,
  fields: LabRangeFields,
): FirstResult {
  const low = fields.low.trim();
  const high = fields.high.trim();
  const bounds = low && high ? `${low}–${high}` : low ? `≥ ${low}` : high ? `≤ ${high}` : "";
  const range = [bounds, fields.text.trim()].filter(Boolean).join(" · ");
  return {
    kind: "record",
    title,
    value: [value.trim(), unit, range && `(${range})`].filter(Boolean).join(" "),
    when: when.replace("T", " "),
    path: "/records/labs",
  };
}

// One handoff from setup to Today. Never put health values in a URL,
// persisted query, profile, or analytics. Bind it to this session and workspace.
type Session = { id: string; activeOrganizationId?: string | null };
const pending = new WeakMap<object, { session: Session; result: FirstResult }>();
export function stageResult(client: object, session: Session | undefined, result: FirstResult) {
  if (!session) return;
  const entry = {
    session: { id: session.id, activeOrganizationId: session.activeOrganizationId },
    result,
  };
  pending.set(client, entry);
  setTimeout(() => {
    if (pending.get(client) === entry) pending.delete(client);
  }, 120_000);
}

export function takeResult(client: object, session: Session | undefined): FirstResult | null {
  const entry = pending.get(client);
  if (!session || !entry) return null;
  pending.delete(client);
  return entry.session.id === session.id &&
    entry.session.activeOrganizationId === session.activeOrganizationId
    ? entry.result
    : null;
}
