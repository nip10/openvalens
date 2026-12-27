import { describe, expect, test } from "bun:test";
import { ORPCError } from "@orpc/server";

import { errorLogReport, initErrorReporting, isReportable } from "./error-reporting";

describe("server error reporting", () => {
  test("stays off without a DSN", () => {
    expect(initErrorReporting(null)).toBe(false);
  });

  test("an error log line reports its error with the event name and database code", () => {
    const error = new Error("Failed query", { cause: { code: "54000" } });
    expect(errorLogReport("ingestion.batch.apply_deferred", { jobId: 7, error })).toEqual({
      error,
      tags: { log_event: "ingestion.batch.apply_deferred", error_code: "54000" },
    });
  });

  test("a line without an error object is reported under its event name", () => {
    const report = errorLogReport("email.send.failed", { errorCode: "RATE_LIMITED" });
    expect(report?.error.name).toBe("email.send.failed");
    expect(report?.tags).toEqual({ log_event: "email.send.failed", error_code: "RATE_LIMITED" });
  });

  test("client errors in a log line are not reported", () => {
    expect(
      errorLogReport("orpc.request.failed", { error: new ORPCError("BAD_REQUEST") }),
    ).toBeNull();
    expect(
      errorLogReport("orpc.request.failed", { error: new ORPCError("INTERNAL_SERVER_ERROR") }),
    ).not.toBeNull();
  });

  test("reports unexpected failures only, never client errors", () => {
    expect(isReportable(new Error("boom"))).toBe(true);
    expect(isReportable(new ORPCError("INTERNAL_SERVER_ERROR"))).toBe(true);
    expect(isReportable(new ORPCError("BAD_REQUEST"))).toBe(false);
    expect(isReportable(new ORPCError("UNAUTHORIZED"))).toBe(false);
    expect(isReportable(new ORPCError("NOT_FOUND"))).toBe(false);
  });
});
