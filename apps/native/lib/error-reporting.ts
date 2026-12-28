import { errorReportingConfig } from "@openvalens/observability/error-reporting";
import {
  captureNativeFailure,
  initNativeErrorReporting,
} from "@openvalens/observability/providers/sentry-native";

import { appBuildInfo } from "@/lib/app-version";
import type { DirectDeviceFailure } from "@/lib/direct-devices/sync/types";
import { ENV } from "@/src/env";

/**
 * Optional Sentry error reporting for the mobile app (Issue #54). Off unless
 * `EXPO_PUBLIC_SENTRY_DSN` was set at build time; see the adapter for what is
 * sent (JavaScript errors only, scrubbed).
 */
export function initErrorReporting(): void {
  const { version } = appBuildInfo();
  const config = errorReportingConfig({
    dsn: ENV.EXPO_PUBLIC_SENTRY_DSN,
    environment: ENV.EXPO_PUBLIC_SENTRY_ENVIRONMENT,
    release: ENV.EXPO_PUBLIC_SENTRY_RELEASE || (version ? `openvalens-app@${version}` : undefined),
    fallbackEnvironment: ENV.NODE_ENV,
  });
  if (config) initNativeErrorReporting(config);
}

/**
 * A watch, ring or scale that could not be found, connected, saved or synced:
 * the step, the device family and the fixed error code. Never the device's
 * name or id, a key, or a reading.
 */
export function reportDirectDeviceFailure({ step, family, code }: DirectDeviceFailure): void {
  const error = new Error();
  error.name = "DirectDeviceFailure";
  captureNativeFailure(error, {
    log_event: `direct_device.${step}.${family ?? "unknown"}`,
    error_code: code,
  });
}
