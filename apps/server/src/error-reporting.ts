import { setErrorLogListener, type ErrorReportingConfig } from "@openvalens/observability";
import {
  captureServerError,
  initServerErrorReporting,
} from "@openvalens/observability/providers/sentry-server";
import { ORPCError } from "@orpc/server";

/**
 * Optional Sentry error reporting for the server (Issue #54). Off unless
 * `SENTRY_DSN` is set. Every `logger.error` line is reported, so a failure in
 * a request, cron run or background job needs no second call. Client errors
 * (validation, auth, not found) are never reported; see the adapter for what
 * is sent.
 */

let enabled = false;

export function initErrorReporting(config: ErrorReportingConfig | null): boolean {
  if (!config || enabled) return enabled;
  initServerErrorReporting(config);
  setErrorLogListener((event, metadata) => {
    const report = errorLogReport(event, metadata);
    if (report) captureServerError(report.error, report.tags);
  });
  enabled = true;
  return enabled;
}

/** True for failures worth reporting: not client errors such as validation or auth. */
export function isReportable(error: unknown): boolean {
  if (error instanceof ORPCError) return error.status >= 500;
  return true;
}

function codeOf(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { code, cause } = value as { code?: unknown; cause?: unknown };
  return typeof code === "string" && code ? code : codeOf(cause);
}

/**
 * What one `error` log line sends: the logged error, or a stand-in named after
 * the event when the line carries only a code, tagged with the event and code.
 * Returns `null` for client errors. The scrubber drops any tag value that is
 * not a plain identifier.
 */
export function errorLogReport(
  event: string,
  metadata: Record<string, unknown>,
): { error: Error; tags: Record<string, string> } | null {
  const logged = metadata.error;
  if (logged instanceof Error && !isReportable(logged)) return null;
  let error: Error;
  if (logged instanceof Error) error = logged;
  else {
    error = new Error(event);
    error.name = event.replaceAll("-", "_");
  }
  const code =
    codeOf(logged) ??
    [metadata.errorCode, metadata.code, metadata.category].find(
      (value): value is string => typeof value === "string" && value.length > 0,
    );
  return { error, tags: { log_event: event, ...(code ? { error_code: code } : {}) } };
}
