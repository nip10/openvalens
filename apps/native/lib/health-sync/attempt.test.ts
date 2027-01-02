import { expect, test } from "bun:test";

import { addBatch, importOutcome, startImport, type BatchUpdate } from "./attempt";
import type { HealthSyncResult } from "./run-sync";
import { importScope, sourceForModules } from "./modules";
import { EMPTY, nextSyncStatus } from "./run-status";
import type { HealthSource } from "./drain";

const night = {
  status: "applied",
  accepted: 1,
  rejected: 0,
  type: "sleep_segment",
  latest: { at: "2027-01-01T22:00:00Z", endAt: "2027-01-02T06:00:00Z" },
} satisfies BatchUpdate;
const done: HealthSyncResult = {
  status: "done",
  summary: { types: { sleep_segment: { status: "ok", batchesSent: 1 } } },
};

test("a previous sleep import survives independently of new, empty or denied attempts", () => {
  const prior = addBatch(startImport(), night);
  expect(importOutcome(prior, done)).toBe("imported");
  const next = startImport();
  expect(importOutcome(next, done)).toBe("empty");
  expect(importOutcome(next, { status: "skipped", reason: "no_permissions" })).toBe("check_access");
  expect(next.latest).toBeNull();
  expect(prior.latest).toEqual({ type: "sleep_segment", ...night.latest });
});

test("mixed batches only preview confirmed writes. Replay and waiting are never new data", () => {
  const partial = addBatch(startImport(), { ...night, rejected: 1 });
  expect(importOutcome(partial, done)).toBe("rejected");
  const queued = addBatch(partial, { ...night, status: "queued" });
  expect(queued).toMatchObject({ imported: 1, waitingBatches: 1, rejected: 1 });
  const replay = addBatch(startImport(), { ...night, status: "duplicate" });
  expect(replay).toEqual(startImport());
  const waiting = addBatch(replay, { ...night, status: "queued" });
  expect(waiting.latest).toBeNull();
  expect(importOutcome(waiting, done)).toBe("waiting");
  const rejected = addBatch(queued, {
    type: "weight",
    status: "applied",
    accepted: 0,
    rejected: 1,
    latest: { at: "2027-01-08T03:00:00Z", value: 71, unit: "kg" },
  });
  expect(rejected.latest).toEqual(partial.latest);
  expect(rejected.rejected).toBe(2);
  // An older server may only return counts. Do not guess from the uploaded batch.
  expect(addBatch(startImport(), { ...night, latest: undefined }).latest).toBeNull();
});

test("a later page can extend the same night", () => {
  const full = { ...night.latest, endAt: "2027-01-02T07:00:00Z" };
  const progress = addBatch(addBatch(startImport(), night), { ...night, latest: full });
  expect(progress.latest).toEqual({ type: "sleep_segment", ...full });
});

test("a timeout, fatal refusal, or offline failure after a write keeps progress", () => {
  const progress = addBatch(startImport(), night);
  expect(
    importOutcome(progress, {
      status: "done",
      summary: { types: { weight: { status: "budget_exhausted", batchesSent: 2 } } },
    }),
  ).toBe("more");
  expect(
    importOutcome(progress, {
      status: "done",
      summary: { types: {}, fatalErrorCode: "PERMISSION_DENIED" },
    }),
  ).toBe("failed");
  expect(importOutcome(progress, { status: "failed", errorCode: "SEND_FAILED" })).toBe("failed");
  expect(importOutcome(progress, { status: "skipped", reason: "unavailable" })).toBe("unavailable");
  expect(progress.imported).toBe(1);
});

test("a one-time sleep request narrows pre-existing grants and later sync respects revocation", async () => {
  let revoked = false;
  const source: HealthSource = {
    grantedTypes: async () =>
      revoked ? ["steps", "weight"] : ["steps", "weight", "sleep_session"],
    captureToken: async () => "",
    readWindow: async () => [],
    getChanges: async () => {
      throw new Error("not used");
    },
  };
  const enabled = { enabledModules: ["sleep", "body"] as const };
  const scoped = sourceForModules(source, importScope(enabled, ["activity", "sleep"]));
  const later = sourceForModules(source, importScope(enabled));
  expect(await scoped.grantedTypes()).toEqual(["sleep_session"]);
  expect(await later.grantedTypes()).toEqual(["weight", "sleep_session"]);
  revoked = true;
  expect(await scoped.grantedTypes()).toEqual([]);
  expect(await later.grantedTypes()).toEqual(["weight"]);
  expect(await sourceForModules(source, importScope(null, [])).grantedTypes()).toEqual([]);
});

test("only an acknowledged write advances the saved import time and no preview is saved", () => {
  const at = new Date();
  const progress = addBatch(startImport(), night);
  const success = nextSyncStatus(EMPTY, at, { types: {} }, null, progress);
  expect(success.lastImportAt).toBeString();
  expect(success).not.toHaveProperty("latest");
  expect(JSON.stringify(success)).not.toContain(night.latest.at);
  const previous = { ...success, lastImportAt: "2026-01-01T10:00:00Z" };
  for (const [counts, code] of [
    [startImport(), null],
    [{ ...startImport(), waitingBatches: 1 }, "QUEUED"],
    [{ ...startImport(), rejected: 2 }, "REJECTED_RECORDS"],
  ] as const) {
    const next = nextSyncStatus(previous, at, { types: {} }, null, counts);
    expect(next.lastErrorCode).toBe(code);
    expect(next.lastImportAt).toBe(previous.lastImportAt);
    expect(nextSyncStatus(EMPTY, at, null, null, counts).lastImportAt).toBeNull();
  }
  expect(nextSyncStatus(previous, at, null, "SEND_FAILED", startImport()).lastImportAt).toBe(
    previous.lastImportAt,
  );
});
