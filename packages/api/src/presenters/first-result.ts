import type { I18n } from "@lingui/core";
import type { SaveLabReportOutput, SaveLabReportRow } from "../contracts/lab-report-drafts";
import type { SavedRecord, SavedRecordRef } from "../contracts/saved-record";
import { labRangeFieldsFrom, type LabRangeFields } from "./lab-range-input";
import { labMarkerName } from "./lab-marker-catalog";
import { defaultObservedAt } from "./manual-entry";
import { FIRST_LOG_CARD_COPY } from "./onboarding";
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
      queueId?: string;
      ref?: SavedRecordRef;
      path: "/records/labs" | "/body" | "/records/sleep" | "/nutrition";
    };

export type RecordResult = Extract<FirstResult, { kind: "record" }>;

/** In-memory acknowledgement for the exact queued write shown in Today.
 * The key contains an opaque write identifier, never measurements. */
export function receiptStatusKey(scope: string | null, id?: string) {
  return ["setup-save-status", scope, id] as const;
}
export type ReceiptStatus = SavedRecordRef | "rejected";

export function quickResult(
  id: FirstLogKindId,
  title: string,
  values: Record<string, string>,
  queued = false,
): RecordResult {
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
): RecordResult {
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

/** Reconstruct an interrupted handoff from the authenticated record only. */
export function receiptForRecord(record: SavedRecord, i18n: I18n): RecordResult {
  const local = (instant: string) => defaultObservedAt(new Date(instant));
  const when = local(record.at);
  const ref = { kind: record.kind, id: record.id };
  if (record.kind === "lab")
    return {
      ...labResult(
        labMarkerName(i18n, record),
        String(record.value),
        record.unit,
        when,
        labRangeFieldsFrom(record.range, i18n.locale),
      ),
      ref,
    };
  const values: Record<string, string> =
    record.kind === "sleep"
      ? { bedtime: when, wakeAt: local(record.endAt) }
      : {
          [record.kind === "water" ? "quantity" : "value"]: String(record.value),
          observedAt: when,
        };
  return { ...quickResult(record.kind, i18n._(FIRST_LOG_CARD_COPY[record.kind]), values), ref };
}

export type ReportSetup = { scope: string; onSaved: (result: RecordResult) => void };

/** A reviewed batch links to its first successful row. The others are in
 * Labs. Failed rows remain in the scanner for review. */
export function reviewedReceipt(
  result: SaveLabReportOutput,
  rows: SaveLabReportRow[],
  title: string,
): RecordResult | null {
  const index = result.results.findIndex((row) => row.status === "saved" && !!row.sampleId);
  const ref = result.results[index]?.sampleId;
  const row = rows[index];
  if (!ref || !row) return null;
  return {
    ...labResult(
      title,
      String(row.value),
      row.unit,
      row.observedAt.slice(0, 10),
      labRangeFieldsFrom(row.range),
    ),
    ref: { kind: "lab", id: ref },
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
