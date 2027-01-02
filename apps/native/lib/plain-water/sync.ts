import { receiptStatusKey } from "@openvalens/api/presenters/first-result";
import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { offlineScope } from "@openvalens/api/presenters/offline";
import { newClientMutationId } from "@openvalens/api/presenters/nutrition-diary";
import * as Network from "expo-network";
import { AppState } from "react-native";
import { authClient } from "@/lib/auth-client";
import { useOfflineScope } from "@/lib/offline/sync";
import { client, orpc, queryClient } from "@/utils/orpc";
import {
  canDiscardWaterItem,
  discard,
  drain,
  enqueue,
  resolveConflict as replaceConflict,
  retry,
  type WaterItem,
  type WaterOperation,
} from "./outbox";
import { sqliteWaterStore } from "./store";
import { readWaterQueueSnapshot } from "./queue-snapshot";

let activeScope: string | null = null;
let operationError: string | null = null;
let started = false;
const syncingScopes = new Set<string>();
const requestedScopes = new Set<string>();
let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // A subscriber failure cannot undo a durable queue transition.
    }
  });
};
const sender = {
  add: async (input: Parameters<typeof client.plainWater.add>[0]) => {
    const saved = await client.plainWater.add(input);
    if (input.expectedScope && input.expectedScope === activeScope)
      queryClient.setQueryData(
        receiptStatusKey(input.expectedScope, input.clientMutationId),
        saved.outcome === "conflict" ? "rejected" : { kind: "water", id: saved.entry.id },
      );
    return saved;
  },
  change: (input: Parameters<typeof client.plainWater.change>[0]) =>
    client.plainWater.change(input),
  delete: (input: Parameters<typeof client.plainWater.delete>[0]) =>
    client.plainWater.delete(input),
};
const hasActiveOrganization = (scope: string | null): scope is string => {
  if (!scope) return false;
  const separator = scope.indexOf(":");
  return separator > 0 && separator < scope.length - 1 && !scope.endsWith(":-");
};
async function sessionStillMatches(scope: string): Promise<boolean> {
  if (activeScope !== scope) return false;
  try {
    const { data } = await authClient.getSession();
    return activeScope === scope && offlineScope(data) === scope;
  } catch {
    return false;
  }
}
async function sync(scope: string) {
  if (syncingScopes.has(scope)) {
    requestedScopes.add(scope);
    return;
  }
  syncingScopes.add(scope);
  emit();
  try {
    do {
      requestedScopes.delete(scope);
      const result = await drain(sqliteWaterStore, sender, scope, () => sessionStillMatches(scope));
      operationError = null;
      emit();
      if (result.sent) {
        try {
          await Promise.all(
            [orpc.plainWater.key(), orpc.quickLog.key()].map((queryKey) =>
              queryClient.invalidateQueries({ queryKey }),
            ),
          );
        } catch {
          // The queue is already drained; a read refresh can happen on the next event.
        }
      }
    } while (requestedScopes.has(scope) && activeScope === scope);
  } catch {
    // Keep failures safe and observable without including water data or DB details.
    operationError = "STORAGE";
  } finally {
    syncingScopes.delete(scope);
    const rerun = requestedScopes.delete(scope);
    emit();
    // A request that arrived after the final loop check must not be lost.
    if (rerun && activeScope === scope) void sync(scope);
  }
}
function startSyncEvents() {
  if (started) return;
  started = true;
  Network.addNetworkStateListener((state) => {
    if (state.isConnected !== false && activeScope) void sync(activeScope);
  });
  AppState.addEventListener("change", (state) => {
    if (state === "active" && activeScope) void sync(activeScope);
  });
}

/** Read-only observer for Today, with no enqueue or sync side effects. */
export function usePendingSetupWater() {
  const { data } = authClient.useSession();
  const scope = offlineScope(data);
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => version,
  );
  return (
    !!scope &&
    readWaterQueueSnapshot(sqliteWaterStore, scope).items.some((item) =>
      item.id.startsWith("first-"),
    )
  );
}

export type PlainWaterOutbox = {
  scope: string | null;
  items: WaterItem[];
  busy: boolean;
  /** Safe storage failure code; null means local operations completed. */
  error: string | null;
  enqueue: (op: WaterOperation) => WaterItem | null;
  retry: (id: string) => void;
  discard: (id: string) => boolean;
  resolveConflict: (id: string) => boolean;
  syncNow: () => Promise<void>;
};
/** Scope-bound durable queue. IDs remain stable across retries and account changes. */
export function usePlainWaterOutbox(): PlainWaterOutbox {
  const offlineScope = useOfflineScope();
  const scope = hasActiveOrganization(offlineScope) ? offlineScope : null;
  useLayoutEffect(() => startSyncEvents(), []);
  useLayoutEffect(() => {
    activeScope = scope;
    operationError = null;
    emit();
    if (scope) void sync(scope);
  }, [scope]);
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => version,
  );
  const snapshot = readWaterQueueSnapshot(sqliteWaterStore, scope);
  const act = useCallback(
    (fn: (s: string) => void) => {
      if (!scope || activeScope !== scope) return;
      try {
        fn(scope);
        operationError = null;
        emit();
        void sync(scope);
      } catch {
        operationError = "STORAGE";
        emit();
      }
    },
    [scope],
  );
  return {
    scope,
    items: snapshot.items,
    busy: scope ? syncingScopes.has(scope) : false,
    error: snapshot.error ?? operationError,
    enqueue: (op) => {
      if (!scope || activeScope !== scope || snapshot.error) return null;
      try {
        const item = enqueue(sqliteWaterStore, scope, op);
        operationError = null;
        emit();
        void sync(scope);
        return item;
      } catch {
        operationError = "STORAGE";
        emit();
        return null;
      }
    },
    retry: (id) => act((s) => retry(sqliteWaterStore, s, id)),
    discard: (id) => {
      if (!scope || activeScope !== scope || snapshot.error) return false;
      try {
        const item = sqliteWaterStore.list(scope).find((candidate) => candidate.id === id);
        if (!item || !canDiscardWaterItem(item)) return false;
        const removed = discard(sqliteWaterStore, scope, id);
        if (!removed) return false;
        operationError = null;
        emit();
        void sync(scope);
        return true;
      } catch {
        operationError = "STORAGE";
        emit();
        return false;
      }
    },
    resolveConflict: (id) => {
      if (!scope || activeScope !== scope || snapshot.error) return false;
      let replaced: boolean;
      try {
        replaced = replaceConflict(sqliteWaterStore, scope, id, newClientMutationId);
      } catch {
        operationError = "STORAGE";
        emit();
        return false;
      }
      if (!replaced) return false;
      operationError = null;
      emit();
      // The atomic swap is already confirmed. Refresh/sync notification failure
      // cannot turn it into a reported rollback or trigger a second replacement.
      void sync(scope);
      return true;
    },
    syncNow: async () => {
      if (scope && activeScope === scope) await sync(scope);
    },
  };
}
