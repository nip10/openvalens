import AsyncStorage from "@react-native-async-storage/async-storage";

import type { DrainSummary } from "./drain";
import { EMPTY, nextSyncStatus, type HealthSyncStatus } from "./run-status";

export type { HealthSyncStatus };
const STATUS_KEY = "openvalens.health-sync.status";

export async function getHealthSyncStatus(): Promise<HealthSyncStatus> {
  try {
    const raw = await AsyncStorage.getItem(STATUS_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as HealthSyncStatus) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export async function recordHealthSyncRun(
  at: Date,
  summary: DrainSummary | null,
  errorCode: string | null,
  counts = { imported: 0, rejected: 0, waitingBatches: 0 },
) {
  const previous = await getHealthSyncStatus();
  const next = nextSyncStatus(previous, at, summary, errorCode, counts);
  await AsyncStorage.setItem(STATUS_KEY, JSON.stringify(next));
}

export async function clearHealthSyncStatus(): Promise<void> {
  await AsyncStorage.removeItem(STATUS_KEY);
}
