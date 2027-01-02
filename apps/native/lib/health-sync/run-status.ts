import type { DrainSummary } from "./drain";

/** Last-run summary for the UI. Stable codes only, never error messages. */
export type HealthSyncStatus = {
  lastRunAt: string | null;
  lastImportAt: string | null;
  lastErrorCode: string | null;
  types: DrainSummary["types"];
};

export const EMPTY: HealthSyncStatus = {
  lastRunAt: null,
  lastImportAt: null,
  lastErrorCode: null,
  types: {},
};

export function nextSyncStatus(
  previous: HealthSyncStatus,
  at: Date,
  summary: DrainSummary | null,
  errorCode: string | null,
  counts: { imported: number; rejected: number; waitingBatches: number },
): HealthSyncStatus {
  const typeError =
    summary && Object.values(summary.types).find((type) => type?.status === "error");
  const limited =
    summary && Object.values(summary.types).some((type) => type?.status === "budget_exhausted");
  const code =
    errorCode ??
    summary?.fatalErrorCode ??
    typeError?.errorCode ??
    (limited
      ? "MORE_TO_SYNC"
      : counts.rejected
        ? "REJECTED_RECORDS"
        : counts.waitingBatches
          ? "QUEUED"
          : null);
  return {
    lastRunAt: at.toISOString(),
    lastImportAt: counts.imported > 0 ? new Date().toISOString() : previous.lastImportAt,
    lastErrorCode: code,
    types: summary?.types ?? previous.types,
  };
}
