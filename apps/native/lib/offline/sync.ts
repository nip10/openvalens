import { receiptStatusKey } from "@openvalens/api/presenters/first-result";
import {
  CACHE_TTL_MS,
  SYNC_INTERVAL_MS,
  isAccessReadOnlySyncError,
  isAuthSyncError,
  isPermanentSyncError,
  offlineScope,
  queueKey,
  type MetricSamplePayload,
  type OutboxEntry,
} from "@openvalens/api/presenters/offline";
import { useQuery, type QueryFunction, type UseQueryResult } from "@tanstack/react-query";
import * as Network from "expo-network";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { AppState } from "react-native";

import { authClient } from "@/lib/auth-client";
import { client, orpc, queryClient } from "@/utils/orpc";

import {
  clearOfflineData,
  pushOutbox,
  readCache,
  readOutbox,
  removeOutboxEntry,
  writeCache,
} from "./cache";
import {
  isDroppedQueuedWriteError,
  queuedSupplementIntakes,
  sendQueuedWrite,
  supplementIntakeQueueKey,
  type QueuedWrite,
  type SupplementIntakePayload,
} from "./queued-write";
import {
  ServerLeaveBlockedError,
  type PreserveServerLeaveOptions,
  type ServerLeaveOptions,
} from "../server/server-leave-policy";

/**
 * Native sync engine (Issue #43). Drains the manual-entry outbox through
 * `healthRecord.ingestMetricSample` (and `supplementIntake.create` for intakes
 * queued by the log picker, #440) every `SYNC_INTERVAL_MS` while the app is
 * active, and exposes the cache-first query hook and outbox status badge state
 * used by the metric-domain screens.
 *
 * All offline data is scoped to the signed-in account (`offlineScope`): reads
 * and drains only touch the current account's entries, and
 * `prepareOfflineSignOut` syncs then wipes everything before sign-out.
 */

export type OutboxState = "online" | "offline" | "syncing";

export type OutboxStatus = {
  firstPending: boolean;
  pending: number;
  state: OutboxState;
};

const SIGN_OUT_SYNC_TIMEOUT_MS = 3_000;

let currentScope: string | null = null;
let currentSessionId: string | null = null;
const revokedSessionIds = new Set<string>();
let cacheAuthorityGeneration = 0;
declare const offlineWriteTicketBrand: unique symbol;
export type OfflineWriteTicket = { readonly [offlineWriteTicketBrand]: true };
type OfflineWriteMetadata = {
  scope: string;
  sessionId: string;
  generation: number;
};
const offlineWriteTickets = new WeakMap<object, OfflineWriteMetadata>();
let online = true;
let syncing = false;
let sending: string | null = null;
let started = false;
let interval: ReturnType<typeof setInterval> | null = null;
let snapshot: OutboxStatus = { pending: 0, state: "online", firstPending: false };
let queuedIntakes: readonly SupplementIntakePayload[] = [];
const listeners = new Set<() => void>();

function emit(): void {
  const entries = currentScope ? readOutbox(currentScope) : [];
  const state: OutboxState = syncing ? "syncing" : online ? "online" : "offline";
  snapshot = {
    pending: entries.length,
    state,
    firstPending: entries.some(
      ({ payload }) => "metricCode" in payload && payload.payload?.firstRun === true,
    ),
  };
  const intakes = queuedSupplementIntakes(entries.map((entry) => entry.payload));
  // A new array only when the list changed, so subscribers re-render only then.
  if (
    intakes.length !== queuedIntakes.length ||
    intakes.some(
      (intake, index) => intake.clientMutationId !== queuedIntakes[index]?.clientMutationId,
    )
  )
    queuedIntakes = intakes;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): OutboxStatus {
  return snapshot;
}

/** Capture write authority associated with this render's authenticated session. */
export function useOfflineWriteTicket(): () => OfflineWriteTicket | null {
  const { data } = authClient.useSession();
  const scope = offlineScope(data as Parameters<typeof offlineScope>[0]);
  const sessionId = data?.session?.id ?? null;
  return useCallback(() => {
    if (
      !scope ||
      !sessionId ||
      currentScope !== scope ||
      currentSessionId !== sessionId ||
      revokedSessionIds.has(sessionId)
    )
      return null;
    const ticket = Object.freeze({}) as OfflineWriteTicket;
    offlineWriteTickets.set(ticket, {
      scope,
      sessionId,
      generation: cacheAuthorityGeneration,
    });
    return ticket;
  }, [scope, sessionId]);
}

/** Ephemeral session identity for committing form context changes; never persisted or logged. */
export function useOfflineWriteSessionKey(): string | null {
  const { data } = authClient.useSession();
  return data?.session?.id ?? null;
}

export function isOfflineWriteTicketCurrent(ticket: OfflineWriteTicket, scope: string): boolean {
  const metadata = offlineWriteTickets.get(ticket as object);
  return (
    !!metadata &&
    metadata.scope === scope &&
    metadata.scope === currentScope &&
    metadata.sessionId === currentSessionId &&
    !revokedSessionIds.has(metadata.sessionId) &&
    metadata.generation === cacheAuthorityGeneration
  );
}

export function invalidateOfflineWriteTickets(): void {
  cacheAuthorityGeneration += 1;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isActive(): boolean {
  return AppState.currentState === "active";
}

/**
 * Drains the current account's queued writes oldest-first. Stops when the
 * account changes, the session is gone (entries stay queued for that account)
 * or a transient error occurs; only writes the server rejects as invalid are
 * dropped.
 */
export async function drainOutbox(): Promise<void> {
  const scope = currentScope;
  if (syncing || !online || !scope) return;
  syncing = true;
  try {
    emit();
    // Keep the durable row until acknowledgement, including while the
    // process is suspended or killed during the request.
    while (currentScope === scope) {
      const queued: OutboxEntry<QueuedWrite> | undefined = readOutbox(scope)[0];
      if (!queued) break;
      sending = queued.dedupeHash;
      let id: number | undefined;
      try {
        id = await sendQueuedWrite(queued.payload, client);
      } catch (error) {
        if (!isDroppedQueuedWriteError(queued.payload, error)) break;
      } finally {
        sending = null;
      }
      if (scope !== currentScope) break;
      removeOutboxEntry(scope, queued.dedupeHash, queued.savedAt);
      if ("metricCode" in queued.payload && queued.payload.expectedScope === scope) {
        queryClient.setQueryData(
          receiptStatusKey(scope, queued.dedupeHash),
          id ? { kind: queued.payload.metricCode === "weight" ? "weight" : "lab", id } : "rejected",
        );
      }
      if ("metricCode" in queued.payload)
        for (const queryKey of [
          orpc.quickLog.key(),
          orpc.healthRecord.key(),
          orpc.body.key(),
          orpc.labs.key(),
        ])
          void queryClient.invalidateQueries({ queryKey });
    }
  } finally {
    syncing = false;
    emit();
  }
}

/** True while a metric row may be between dequeue and transport settlement. */
export function isMetricOutboxBusy(): boolean {
  return syncing;
}

/** Manual sync, used by the status badge's press handler. */
export function syncNow(): Promise<void> {
  return drainOutbox();
}

/**
 * Queues a failed `ingestMetricSample` write for retry under the current
 * account. Invalid-input and auth errors are surfaced to the form instead of
 * being queued, as is a read-only Cloud workspace (#298), whose writes would
 * only fail again; nothing is queued while signed out.
 */
export function enqueueMetricSample(payload: MetricSamplePayload, error?: unknown): void {
  tryEnqueueMetric(payload, error);
}
export function tryEnqueueMetric(payload: MetricSamplePayload, error?: unknown): boolean {
  const scope = currentScope;
  if (
    !scope ||
    (payload.expectedScope && scope !== payload.expectedScope) ||
    !currentSessionId ||
    revokedSessionIds.has(currentSessionId)
  )
    return false;
  if (
    error !== undefined &&
    (isPermanentSyncError(error) || isAuthSyncError(error) || isAccessReadOnlySyncError(error))
  )
    return false;
  const dedupeHash = payload.dedupeHash ?? queueKey(payload.metricCode, payload.observedAt);
  pushOutbox({
    scope,
    dedupeHash,
    payload,
    savedAt: Date.now(),
    lastError: error === undefined ? null : messageOf(error),
  });
  emit();
  void drainOutbox();
  return true;
}

/**
 * Queues a supplement intake the log picker could not send (#440), under the
 * current account; the same rules as a metric sample decide what may wait.
 * Returns its queue key for an undo, or `null` when it was not queued.
 */
export function enqueueSupplementIntake(
  input: SupplementIntakePayload,
  error: unknown,
): string | null {
  const scope = currentScope;
  if (!scope) return null;
  if (isPermanentSyncError(error) || isAuthSyncError(error) || isAccessReadOnlySyncError(error))
    return null;
  const dedupeHash = supplementIntakeQueueKey(input.clientMutationId);
  pushOutbox({
    scope,
    dedupeHash,
    payload: { type: "supplement_intake", input },
    savedAt: Date.now(),
    lastError: messageOf(error),
  });
  emit();
  void drainOutbox();
  return dedupeHash;
}

/**
 * Takes a queued intake off the device before it is sent (#440 undo). False
 * once it has left the queue: it was sent, or is being sent now.
 */
export function discardQueuedSupplementIntake(queueKey: string): boolean {
  const scope = currentScope;
  if (!scope || sending === queueKey) return false;
  const removed = removeOutboxEntry(scope, queueKey);
  if (removed) emit();
  return removed;
}

/** This account's supplement intakes still waiting on the device, oldest first. */
export function useQueuedSupplementIntakes(): readonly SupplementIntakePayload[] {
  useOutboxStatus();
  return useSyncExternalStore(subscribe, getQueuedIntakes, getQueuedIntakes);
}

function getQueuedIntakes(): readonly SupplementIntakePayload[] {
  return queuedIntakes;
}

/**
 * Call before `authClient.signOut()`: tries to send pending writes for a few
 * seconds, then wipes every cached read and queued write from this device.
 */
export async function prepareOfflineSignOut(options?: ServerLeaveOptions): Promise<void> {
  if (options?.pendingDataPolicy === "preserve") {
    if (!options.hasInFlightWrites) throw new ServerLeaveBlockedError({ kind: "unknown" });
    // Preserve mode does not drain and then clear. Its atomic SQLite boundary
    // either proves empty/idle and deletes, or refuses without revoking writes.
    clearOfflineData(options as PreserveServerLeaveOptions);
    const signingOutSessionId = currentSessionId;
    if (signingOutSessionId) revokedSessionIds.add(signingOutSessionId);
    cacheAuthorityGeneration += 1;
    currentScope = null;
    currentSessionId = null;
    emit();
    return;
  }
  // Revoke in-flight cache writes before any await; hooks observing the same
  // still-mounted session must not re-arm authority during sign-out.
  const signingOutSessionId = currentSessionId;
  if (signingOutSessionId) revokedSessionIds.add(signingOutSessionId);
  cacheAuthorityGeneration += 1;
  await Promise.race([
    drainOutbox(),
    new Promise<void>((resolve) => setTimeout(resolve, SIGN_OUT_SYNC_TIMEOUT_MS)),
  ]);
  clearOfflineData();
  currentScope = null;
  currentSessionId = null;
  emit();
}

async function refreshNetworkState(): Promise<void> {
  try {
    const state = await Network.getNetworkStateAsync();
    online = state.isConnected !== false;
  } catch {
    online = true;
  }
  emit();
}

/** Starts the interval + connectivity/app-state listeners once per app run. */
export function startSyncEngine(): void {
  if (started) return;
  started = true;

  Network.addNetworkStateListener((state) => {
    const wasOffline = !online;
    online = state.isConnected !== false;
    emit();
    if (wasOffline && online) void drainOutbox();
  });

  AppState.addEventListener("change", (next) => {
    if (next === "active") void drainOutbox();
  });

  interval = setInterval(() => {
    if (isActive()) void drainOutbox();
  }, SYNC_INTERVAL_MS);

  void refreshNetworkState().then(() => drainOutbox());
}

/** Stops the interval (used by tests and teardown). */
export function stopSyncEngine(): void {
  if (interval !== null) {
    clearInterval(interval);
    interval = null;
  }
  started = false;
}

/** The signed-in account's offline scope; keeps the engine's scope in sync. */
export function useOfflineScope(): string | null {
  const { data } = authClient.useSession();
  const scope = offlineScope(data as Parameters<typeof offlineScope>[0]);
  const sessionId = data?.session?.id ?? null;
  useEffect(() => {
    if (sessionId && revokedSessionIds.has(sessionId)) return;
    if (currentScope === scope && currentSessionId === sessionId) return;
    if (currentSessionId && currentSessionId !== sessionId) {
      revokedSessionIds.add(currentSessionId);
    }
    cacheAuthorityGeneration += 1;
    currentScope = scope;
    currentSessionId = sessionId;
    emit();
    if (scope) void drainOutbox();
  }, [scope, sessionId]);
  return scope;
}

/** Live outbox status: pending write count plus the engine state. */
export function useOutboxStatus(): OutboxStatus {
  const scope = useOfflineScope();
  useEffect(() => {
    startSyncEngine();
  }, []);
  const status = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return scope === currentScope ? status : { ...status, pending: 0, firstPending: false };
}

type CacheFirstQueryOptions<T> = {
  queryKey: readonly unknown[];
  queryFn: QueryFunction<T>;
  /** False skips the network read; a cached value is still served. */
  enabled?: boolean;
};

/**
 * Cache-first query hook. Serves a fresh cached value without a network round
 * trip; a stale value renders immediately and revalidates in the background.
 * Successful responses are written back to the SQLite cache. Cached values
 * belong to the signed-in account; nothing is cached while signed out.
 */
export function useCacheFirst<T>(
  queryKey: string,
  queryOptions: CacheFirstQueryOptions<T>,
  ttlMs: number = CACHE_TTL_MS,
): UseQueryResult<T, Error> {
  const scope = useOfflineScope();
  const { data: sessionData } = authClient.useSession();
  const sessionIdForQuery = sessionData?.session?.id ?? null;
  const cached = useMemo(() => (scope ? readCache<T>(scope, queryKey) : null), [scope, queryKey]);

  return useQuery<T, Error>({
    queryKey: [...queryOptions.queryKey, { offlineScope: scope }],
    queryFn: async (context) => {
      const generation = cacheAuthorityGeneration;
      const sessionId = sessionIdForQuery;
      const data = await queryOptions.queryFn(context);
      if (
        scope &&
        generation === cacheAuthorityGeneration &&
        currentScope === scope &&
        currentSessionId === sessionId &&
        sessionId !== null &&
        !revokedSessionIds.has(sessionId)
      ) {
        writeCache(scope, queryKey, data);
      }
      return data;
    },
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.savedAt,
    staleTime: ttlMs,
    enabled: queryOptions.enabled,
  });
}
