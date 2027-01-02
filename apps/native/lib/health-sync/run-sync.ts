import type { BatchUpdate } from "./attempt";
import type { PersonModule } from "@openvalens/api/presenters/modules";
import { Platform } from "react-native";

import { asyncStorageCursorStore, clearCursors } from "./cursor-store";
import { ensureDeviceRegistered, getDeviceId } from "./device";
import { drainHealthChanges, type DrainOptions, type DrainSummary } from "./drain";
import { healthConnectSource } from "./health-connect-source";
import { healthKitSource } from "./healthkit-source";
import { loadSyncModuleProfile } from "./module-profile";
import { importScope, sourceForModules } from "./modules";
import { getHealthAccess } from "./permissions";
import { recordHealthSyncRun } from "./status";

import { readCloudAccess, writesPaused } from "@/lib/cloud-access";
import { importTrackerFeeds } from "@/lib/tracker-feeds";
import { client } from "@/utils/orpc";

export type HealthSyncResult =
  | {
      status: "skipped";
      reason: "unsupported_platform" | "unavailable" | "no_permissions" | "access_ended";
    }
  | { status: "done"; summary: DrainSummary }
  | { status: "failed"; errorCode: string };

let inFlight: Promise<HealthSyncResult> | null = null;

/**
 * One sync run. Foreground and background callers share a single in-flight
 * run so two runs never move the same cursor concurrently.
 */
type SyncOptions = DrainOptions & {
  selection?: readonly PersonModule[];
  onBatch?: (batch: BatchUpdate) => void;
};

export function runHealthSync(options: SyncOptions): Promise<HealthSyncResult> {
  // A scoped foreground request must observe its own batches, never another
  // run's result. Serialize behind an already running background task.
  if (options.selection && inFlight) return inFlight.then(() => runHealthSync(options));
  inFlight ??= run(options)
    .then(async (result) => {
      if (options.selection) return result;
      // #452: then the linked tracker feeds (mindful minutes, State of Mind),
      // in what is left of the run's window. Best effort; never fails the sync.
      await importTrackerFeeds({
        force: true,
        maxPages: options.maxBatches,
        ...(options.deadline !== undefined ? { deadline: options.deadline } : {}),
      });
      return result;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

async function run(options: SyncOptions): Promise<HealthSyncResult> {
  const startedAt = new Date();
  const counts = { imported: 0, rejected: 0, waitingBatches: 0 };
  if (Platform.OS !== "android" && Platform.OS !== "ios")
    return { status: "skipped", reason: "unsupported_platform" };
  const ios = Platform.OS === "ios";
  const access = await getHealthAccess();
  if (!access.available) return { status: "skipped", reason: "unavailable" };
  if (access.grantedTypes.length === 0) return { status: "skipped", reason: "no_permissions" };

  // #298 — an OpenValens Cloud workspace whose access ended takes no new
  // records: skip without reading the health store or moving any cursor, so
  // the next run after access is back resumes exactly where this one stopped.
  // If the state cannot be read the run goes ahead; a refusal then stops it.
  if (writesPaused(await readCloudAccess())) {
    await recordHealthSyncRun(startedAt, null, "ACCESS_READ_ONLY");
    return { status: "skipped", reason: "access_ended" };
  }

  try {
    // Onboarding stage 1: hidden modules' data types are not read or sent.
    const profile = await loadSyncModuleProfile();
    const modules = importScope(profile, options.selection);
    const deviceId = await getDeviceId();
    await ensureDeviceRegistered(deviceId);
    const summary = await drainHealthChanges(
      {
        deviceId,
        provider: ios ? "apple_health" : "health_connect",
        clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        now: () => new Date(),
        source: sourceForModules(ios ? healthKitSource : healthConnectSource, modules),
        cursors: asyncStorageCursorStore,
        send: async (batch) => {
          const response = await client.mobile.ingestBatch(batch);
          if (response.status === "applied") counts.imported += response.accepted;
          if (response.status === "queued") counts.waitingBatches++;
          counts.rejected += response.rejected;
          options.onBatch?.({
            type: batch.recordType,
            status: response.status,
            accepted: response.accepted,
            rejected: response.rejected,
            latest: response.latest,
          });
        },
      },
      options,
    );
    // A revoked device starts from scratch if it is ever re-registered.
    if (summary.fatalErrorCode === "PERMISSION_DENIED") await clearCursors();
    await recordHealthSyncRun(startedAt, summary, null, counts);
    return { status: "done", summary };
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    const errorCode = typeof code === "string" ? code : "SYNC_FAILED";
    await recordHealthSyncRun(startedAt, null, errorCode, counts);
    return { status: "failed", errorCode };
  }
}
