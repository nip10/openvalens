import type { AppRouterClient } from "../routers";
import type { SavedRecordRef } from "../contracts/saved-record";
import { labRangePayload, type LabRangeValue } from "./lab-range-input";
import { newClientMutationId } from "./nutrition-diary";
import {
  isAccessReadOnlySyncError,
  isAuthSyncError,
  isPermanentSyncError,
  type MetricSamplePayload,
} from "./offline";
import type { QuickLogWrite } from "./quick-log";

type Api = Pick<AppRouterClient, "plainWater" | "healthRecord" | "sleep" | "labs">;
export type SetupWrite =
  | { type: "metric"; input: MetricSamplePayload & { expectedScope: string; dedupeHash: string } }
  | { type: "water"; input: Parameters<Api["plainWater"]["add"]>[0] & { expectedScope: string } };
export type SetupQueue = (write: SetupWrite) => boolean | Promise<boolean>;
export type SaveOutcome =
  | { queued: true; queueId: string; ref?: undefined }
  | { queued: false; ref: SavedRecordRef };

export function canRetryEntry(error: unknown) {
  const { code, status } = (error ?? {}) as { code?: string; status?: number };
  return !(
    isPermanentSyncError(error) ||
    isAuthSyncError(error) ||
    isAccessReadOnlySyncError(error) ||
    [
      "NOT_FOUND",
      "PERMISSION_DENIED",
      "DEMO_READ_ONLY",
      "CONFLICT",
      "FORBIDDEN",
      "BAD_REQUEST",
    ].includes(code ?? "") ||
    (status && status >= 400 && status < 500 && ![408, 429].includes(status))
  );
}

export async function sendSetupWrite(write: SetupWrite, api: Api): Promise<SavedRecordRef> {
  if (write.type === "water") {
    const saved = await api.plainWater.add(write.input);
    if (saved.outcome === "conflict") throw { code: "CONFLICT" };
    return { kind: "water", id: saved.entry.id };
  }
  const saved = await api.healthRecord.ingestMetricSample(write.input);
  return { kind: write.input.metricCode === "weight" ? "weight" : "lab", id: saved.id };
}

async function saveOrQueue(write: SetupWrite, api: Api, queue: SetupQueue): Promise<SaveOutcome> {
  try {
    return { queued: false, ref: await sendSetupWrite(write, api) };
  } catch (error) {
    if (!canRetryEntry(error) || !(await queue(write))) throw error;
    return {
      queued: true,
      queueId: write.type === "water" ? write.input.clientMutationId : write.input.dedupeHash,
    };
  }
}

export function isFirstWrite(write: SetupWrite) {
  return write.type === "water"
    ? write.input.clientMutationId.startsWith("first-")
    : write.input.payload?.firstRun === true;
}

type SaveOptions = { api: Api; scope: string; firstRun: boolean; queue: SetupQueue };

export async function saveSetupEntry(
  write: QuickLogWrite,
  options: SaveOptions & { id: string; enableLogging: boolean },
): Promise<SaveOutcome> {
  const { api, scope, firstRun, queue, id, enableLogging } = options;
  if (write.type === "sleep") {
    const saved = await api.sleep.logManualSession({
      ...write.input,
      expectedScope: scope,
      ...(firstRun ? { firstRun: true } : {}),
    });
    return { queued: false, ref: { kind: "sleep", id: saved.id } };
  }
  if (write.type === "water") {
    return saveOrQueue(
      {
        type: "water",
        input: {
          ...write.input,
          clientMutationId: firstRun ? "first-" + id : id,
          expectedScope: scope,
          ...(enableLogging ? { enableLogging: true } : {}),
        },
      },
      api,
      queue,
    );
  }
  if (write.type === "metric" && write.samples.length === 1 && write.kind === "weight") {
    return saveOrQueue(
      {
        type: "metric",
        input: {
          ...write.samples[0]!,
          expectedScope: scope,
          dedupeHash: "manual-" + id,
          ...(firstRun ? { payload: { firstRun: true } } : {}),
        },
      },
      api,
      queue,
    );
  }
  throw new Error("Unsupported setup entry");
}

type Marker =
  | Parameters<Api["labs"]["addMarker"]>[0]
  | { kind: "existing"; code: string; unit: string };
export type LabWrite = {
  marker: Marker;
  observedAt: string;
  value: number;
  range: LabRangeValue | null;
};
export type LabFailure = "marker" | "unit" | "retry" | "rejected";

/** A form owns a write identity. Keep a confirmed marker through transient
 * failure; changing the input starts a new identity, retrying it does not. */
export function createLabWriter() {
  let lastMarker: { key: string; code: string; unit: string | null } | undefined;
  let attempt: { key: string; id: string } | undefined;
  return async (
    entry: LabWrite,
    { api, scope, firstRun, queue }: SaveOptions,
  ): Promise<SaveOutcome | LabFailure> => {
    const { marker, observedAt, value, range } = entry;
    const key = JSON.stringify([scope, marker]);
    if (lastMarker?.key !== key) {
      try {
        const saved =
          marker.kind === "existing"
            ? marker
            : await api.labs.addMarker({ ...marker, expectedScope: scope });
        lastMarker = { key, code: saved.code, unit: saved.unit };
      } catch {
        return "marker";
      }
    }
    if (!marker.unit || marker.unit !== lastMarker.unit) return "unit";
    const identity = JSON.stringify([key, observedAt, value, range]);
    if (attempt?.key !== identity)
      attempt = { key: identity, id: "manual-" + newClientMutationId() };
    const input = {
      expectedScope: scope,
      metricCode: lastMarker.code,
      observedAt,
      valueNumeric: value,
      dedupeHash: attempt.id,
      payload: {
        unit: marker.unit,
        ...labRangePayload(range),
        ...(firstRun ? { firstRun: true } : {}),
      },
    };
    try {
      const result = await saveOrQueue({ type: "metric", input }, api, queue);
      attempt = undefined;
      return result;
    } catch (error) {
      return canRetryEntry(error) ? "retry" : "rejected";
    }
  };
}
