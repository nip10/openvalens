import type { MobileReading } from "@openvalens/api/contracts/mobile-ingest";
import type { MobileRecordType } from "./map-health-connect";
import type { HealthSyncResult } from "./run-sync";

export type Reading = MobileReading & { type: MobileRecordType };
export type BatchUpdate = {
  type: MobileRecordType;
  status: "applied" | "queued" | "duplicate";
  accepted: number;
  rejected: number;
  latest?: MobileReading;
};

export type ImportProgress = {
  imported: number;
  waitingBatches: number;
  rejected: number;
  latest: Reading | null;
};

export function startImport(): ImportProgress {
  return { imported: 0, waitingBatches: 0, rejected: 0, latest: null };
}

/** A server may group many sleep samples into one night, split a series
 * into individual rows, or dedupe part of a batch. Never guess from input. */
export function addBatch(current: ImportProgress, batch: BatchUpdate): ImportProgress {
  const reading = batch.latest;
  const applied = batch.status === "applied" && batch.accepted > 0;
  const newer =
    applied &&
    reading &&
    Number.isFinite(Date.parse(reading.at)) &&
    (!current.latest || Date.parse(reading.at) >= Date.parse(current.latest.at));
  return {
    imported: current.imported + (applied ? batch.accepted : 0),
    waitingBatches: current.waitingBatches + Number(batch.status === "queued"),
    rejected: current.rejected + batch.rejected,
    latest: newer ? { ...reading, type: batch.type } : current.latest,
  };
}

export function importOutcome(progress: ImportProgress, sync: HealthSyncResult) {
  if (sync.status === "skipped") {
    if (sync.reason === "unavailable" || sync.reason === "unsupported_platform")
      return "unavailable";
    if (sync.reason === "no_permissions") return "check_access";
    return "paused";
  }
  if (
    sync.status === "failed" ||
    sync.summary.fatalErrorCode ||
    Object.values(sync.summary.types).some((type) => type?.status === "error")
  )
    return "failed";
  if (Object.values(sync.summary.types).some((type) => type?.status === "budget_exhausted"))
    return "more";
  if (Object.keys(sync.summary.types).length === 0) return "check_access";
  if (progress.rejected) return "rejected";
  if (progress.waitingBatches) return "waiting";
  return progress.imported ? "imported" : "empty";
}
