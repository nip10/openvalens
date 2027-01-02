/**
 * One reviewed first attempt on physical hardware. Keep this deliberately
 * separate from protocol coverage and from upstream's compatibility ratings.
 * Only publish the product names and versions, never a user's identifiers.
 */
import type { DevicePlatform } from "../../../../packages/health-record/src/device-platform-support";
import {
  deviceMetrics,
  type DeviceMetric,
} from "../../../../packages/health-record/src/device-capabilities";
import type { DeviceModel } from "./device-pages";

export type HardwareCheck = Readonly<{
  modelId: string;
  platform: DevicePlatform;
  phone: string;
  os: string;
  firmware: string;
  app: string;
  date: string;
  /** A connection alone is not a successful sync. Empty for a failed attempt. */
  synced: readonly DeviceMetric[];
}>;

// Only reviewed checks belong here. See apps/site/cloud-journeys.md.
export const REVIEWED_CHECKS: readonly HardwareCheck[] = [];

export function hardwareChecks(
  models: readonly DeviceModel[],
  platform: DevicePlatform,
  checks = REVIEWED_CHECKS,
) {
  return checks.filter((check) => {
    if (check.platform !== platform) return false;
    const model = models.find((entry) => entry.modelId === check.modelId);
    if (!model) return false;
    // A check cannot override the current product limits. Re-review the note
    // if a captured metric or platform is no longer available.
    if (
      model.platforms[platform].level !== "sync" ||
      check.synced.some((metric) => !deviceMetrics(model).includes(metric))
    ) {
      throw new Error(`Recheck hardware evidence for ${model.modelId} on ${platform}`);
    }
    return true;
  });
}

export function evidenceSummary(checks = REVIEWED_CHECKS) {
  const successes = checks.filter((check) => check.synced.length > 0);
  const combinations = new Set(
    successes.map(({ modelId, platform, phone, os, firmware, app }) =>
      JSON.stringify([modelId, platform, phone, os, firmware, app]),
    ),
  );
  return { combinations: combinations.size, successes: successes.length, attempts: checks.length };
}
