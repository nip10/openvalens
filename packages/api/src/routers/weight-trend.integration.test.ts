import { readdir } from "node:fs/promises";

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { clearRegisteredAuth, setRegisteredAuth, type Auth } from "@openvalens/auth";
import { createDb, sql, type Database } from "@openvalens/db";
import { RPCHandler } from "@orpc/server/fetch";

import type { Context } from "../context";
import type { DailyWeightLike } from "../presenters/body";
import type { WeightTrendOutput } from "../contracts/weight-trend";
import { receiveScaleMeasurement } from "../scale-bridge";
import { appRouter } from "./index";

/**
 * `body.weightTrend` over HTTP (oRPC `RPCHandler`) against a disposable
 * PostgreSQL (Issue #87). Weights are written through the existing body
 * procedures (auto ingestion + manual override), and the trend must read
 * exactly those canonical daily rows: no copies, no filled-in days, member
 * and workspace isolation, permission denial. All data is synthetic.
 */

const url = process.env.WEIGHT_TREND_TEST_DATABASE_URL;
if (url) {
  const parsed = new URL(url);
  if (
    !["127.0.0.1", "localhost"].includes(parsed.hostname) ||
    parsed.pathname !== "/weight_trend_test"
  )
    throw new Error("Empty disposable loopback weight_trend_test database required.");
}

async function migrate(db: Database): Promise<void> {
  const root = new URL("../../../db/src/migrations/", import.meta.url);
  for (const directory of (await readdir(root)).sort()) {
    if (!/^\d/.test(directory)) continue;
    const text = await Bun.file(new URL(`${directory}/migration.sql`, root)).text();
    for (const statement of text.split("--> statement-breakpoint"))
      if (statement.trim()) await db.execute(sql.raw(statement));
  }
}

/**
 * A and A2 share workspace org-a; B owns org-b. `user-r` is a member of org-a
 * whose weight access was reduced by a permission override.
 */
const MEMBERS: Record<string, { org: string; role: string }> = {
  "user-c": { org: "org-a", role: "owner" },
  "user-a": { org: "org-a", role: "owner" },
  "user-a2": { org: "org-a", role: "collaborator" },
  "user-b": { org: "org-b", role: "owner" },
  "user-r": { org: "org-a", role: "collaborator" },
};
const NO_WEIGHT_READ = new Set(["user-r"]);

function actorOf(headers: Headers): string {
  return headers.get("x-test-user") ?? "user-a";
}

const fakeAuth = {
  api: {
    getSession: async ({ headers }: { headers: Headers }) => {
      const id = actorOf(headers);
      if (!MEMBERS[id]) return null;
      return {
        user: { id, email: `${id}@example.test`, name: null },
        session: {
          id: `s-${id}`,
          userId: id,
          activeOrganizationId: MEMBERS[id]!.org,
          expiresAt: new Date(Date.now() + 3_600_000),
        },
      };
    },
    getActiveMember: async ({ headers }: { headers: Headers }) => {
      const id = actorOf(headers);
      if (!MEMBERS[id]) return null;
      return {
        id: `m-${id}`,
        userId: id,
        organizationId: MEMBERS[id]!.org,
        role: MEMBERS[id]!.role,
      };
    },
    getActiveMemberRole: async ({ headers }: { headers: Headers }) => ({
      role: MEMBERS[actorOf(headers)]?.role,
    }),
    hasPermission: async ({
      headers,
      body,
    }: {
      headers: Headers;
      body: { permissions: Record<string, string[]> };
    }) => {
      const id = actorOf(headers);
      const denied = NO_WEIGHT_READ.has(id) && "weight" in body.permissions;
      return { success: !denied };
    },
  },
} as unknown as Auth;

describe.skipIf(!url)("body.weightTrend over HTTP against disposable PostgreSQL", () => {
  const db = createDb({ DATABASE_URL: url ?? "postgres://127.0.0.1/weight_trend_test" });
  const rpc = new RPCHandler(appRouter);

  function contextFor(headers: Headers): Context {
    const id = actorOf(headers);
    return {
      session: MEMBERS[id]
        ? { user: { id }, session: { activeOrganizationId: MEMBERS[id]!.org } }
        : null,
      db,
      correlationId: "corr-87",
      cronSecret: "cron-secret-long-enough-value",
      betterAuthSecretConfigured: true,
      capabilities: { telegram: false, anthropic: false, resend: false, mobilePairing: true },
      telegram: { connectTokenTtlSeconds: 600 },
      telegramClient: null,
      aiConfig: {} as never,
      aiRateLimiter: { check: () => ({ allowed: true }) } as never,
      honoContext: { req: { raw: { headers } } },
    } as unknown as Context;
  }

  async function call<T = Record<string, unknown>>(
    procedure: string,
    input: unknown,
    user = "user-a",
  ): Promise<{ status: number; body: T }> {
    const headers = new Headers({ "content-type": "application/json", "x-test-user": user });
    const request = new Request(`http://test.local/rpc/body/${procedure}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ json: input }),
    });
    const { matched, response } = await rpc.handle(request, {
      prefix: "/rpc",
      context: contextFor(headers),
    });
    if (!matched || !response) throw new Error("unmatched RPC path");
    const parsed = (await response.json()) as { json: T };
    return { status: response.status, body: parsed.json };
  }

  const ingest = (date: string, measuredAt: string, weightKg: number, user = "user-a") =>
    call(
      "ingestAutoWeightEvent",
      { date, measuredAt, weightKg, sourceDetail: "synthetic-scale", metadataJson: {} },
      user,
    );

  const trend = (from: string, to: string, user = "user-a") =>
    call<WeightTrendOutput>("weightTrend", { from, to }, user);

  const count = async (table: string) =>
    Number(
      (
        (await db.execute(sql.raw(`select count(*)::int as n from ${table}`))).rows[0] as {
          n: number;
        }
      ).n,
    );

  beforeAll(async () => {
    const tables = await db.execute(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    if (tables.rows.length) throw new Error("Integration database must be empty.");
    await migrate(db);
    await db.execute(
      sql.raw(`
      insert into "user" (id, email) values
        ('user-c', 'c@example.test'), ('user-a', 'a@example.test'), ('user-a2', 'a2@example.test'),
        ('user-b', 'b@example.test'), ('user-r', 'r@example.test');
      insert into organization (id, name, slug) values
        ('org-a', 'Record A', 'record-a'), ('org-b', 'Record B', 'record-b');
      insert into member (id, organization_id, user_id, role) values
        ('m-user-c','org-a','user-c','owner'), ('m-user-a', 'org-a', 'user-a', 'owner'), ('m-user-a2', 'org-a', 'user-a2', 'collaborator'),
        ('m-user-b', 'org-b', 'user-b', 'owner'), ('m-user-r', 'org-a', 'user-r', 'collaborator');
    `),
    );
    setRegisteredAuth(fakeAuth);

    // Member A, synthetic readings through the existing ingestion path.
    for (const [date, measuredAt, kg] of [
      ["2026-03-01", "2026-03-01T07:00:00.000Z", 80.0],
      // Three readings on one day (one sent twice): the canonical row is their median.
      ["2026-03-02", "2026-03-02T06:00:00.000Z", 80.6],
      ["2026-03-02", "2026-03-02T07:00:00.000Z", 80.2],
      ["2026-03-02", "2026-03-02T07:00:00.000Z", 80.2],
      ["2026-03-02", "2026-03-02T21:00:00.000Z", 79.8],
      // 2026-03-03: nothing recorded.
      // A late-evening local reading whose UTC instant is already the next day.
      ["2026-03-04", "2026-03-05T03:30:00.000Z", 80.4],
      ["2026-03-05", "2026-03-05T07:00:00.000Z", 80.8],
    ] as const)
      expect((await ingest(date, measuredAt, kg)).status).toBe(200);

    // A manual correction replaces 2026-03-05's automatic value.
    const corrected = await call("writeManualWeight", {
      date: "2026-03-05",
      weightKg: 79.4,
      useAsDailyWeight: true,
    });
    expect(corrected.status).toBe(200);

    // Other members' data must never appear in A's trend.
    expect((await ingest("2026-03-03", "2026-03-03T07:00:00.000Z", 61, "user-a2")).status).toBe(
      200,
    );
    expect((await ingest("2026-03-03", "2026-03-03T07:00:00.000Z", 72, "user-b")).status).toBe(200);
  });

  afterAll(() => clearRegisteredAuth());

  test("a reviewed phone weight is private, labelled separately, and idempotent on retry", async () => {
    const input = {
      expectedContext: { userId: "user-c", organizationId: "org-a" },
      timeZone: "Asia/Tokyo",
      reading: { measuredAt: "2026-10-01T22:00:00.001Z", weightKg: 70.25 },
    };
    const submit = (reading: Record<string, unknown>, actor = "user-c") =>
      call("recordPhoneScale", { ...input, reading }, actor);
    expect((await submit(input.reading, "user-a")).status).toBe(403);
    expect((await submit({ ...input.reading, deviceName: "other" })).status).toBe(400);
    expect((await submit({ ...input.reading, bodyFatPercent: 27 })).status).toBe(400);
    expect((await submit(input.reading)).body).toMatchObject({ imported: 1 });
    expect((await submit(input.reading)).body).toMatchObject({ duplicates: 1 });
    expect(
      (
        await db.execute(
          sql`select user_id, date, metadata_json->>'provider' as provider from weight_event where measured_at=${input.reading.measuredAt}`,
        )
      ).rows,
    ).toEqual([{ user_id: "user-c", date: "2026-10-02", provider: "smart_scale" }]);
  });

  test("a per-person scale token accepts only its own weights and estimates and can be revoked", async () => {
    const expectedContext = { organizationId: "org-a", userId: "user-c" };
    const options = { expectedContext, timeZone: "America/New_York", includeComposition: true };
    const measuredAt = "2026-09-10T01:01:05.001Z";
    const weight = { measuredAt, type: "WEIGHT", value: 80 };
    const send = (token: string, payload: unknown, allow = true) =>
      receiveScaleMeasurement(db, {
        authorization: "Bearer " + token,
        payload,
        correlationId: "test",
        canWrite: async (owner) =>
          allow &&
          owner.userId === expectedContext.userId &&
          owner.organizationId === expectedContext.organizationId,
      });
    expect((await call("connectScaleBridge", options, "user-b")).status).toBe(403);
    expect(
      (
        await call(
          "connectScaleBridge",
          { ...options, expectedContext: { ...expectedContext, userId: "user-r" } },
          "user-r",
        )
      ).status,
    ).toBe(403);
    const {
      body: { token },
    } = await call<{ token: string }>("connectScaleBridge", options, "user-c");
    expect(token).toMatch(/^ovscale_/);
    expect(await send("invalid", weight)).toBe(401);
    expect(await send(token, weight, false)).toBe(403);
    expect(await send(token, { ...weight, userId: "user-b" })).toBe(422);
    const fat = { measuredAt, type: "BODY_FAT", value: 24 };
    expect(await send(token, fat)).toBe(422);
    expect(
      await Promise.all([send(token, weight), send(token, weight)]).then((status) => status.sort()),
    ).toEqual([200, 201]);
    expect(await send(token, { ...weight, value: 79 })).toBe(422);
    expect(await send(token, fat)).toBe(201);
    expect(await send(token, fat)).toBe(200);
    expect(await send(token, { ...fat, value: 20 })).toBe(422);
    for (const [type, value] of [
      ["TOTAL_BODY_WATER", 40],
      ["BONE_MASS", 3],
      ["MUSCLE_MASS", 38],
      ["VISCERAL_FAT", 9],
    ]) {
      expect(await send(token, { measuredAt, type, value })).toBe(201);
    }
    const result = await db.execute(
      sql`select organization_id,user_id,date,body_fat_pct,bone_mass_kg,metadata_json->'bleScaleSync' as estimates from body_comp_event where measured_at=${measuredAt}`,
    );
    expect(result.rows).toEqual([
      {
        organization_id: "org-a",
        user_id: "user-c",
        date: "2026-09-09",
        body_fat_pct: 24,
        bone_mass_kg: 3,
        estimates: {
          bodyFatPercent: 24,
          bodyWaterPercent: 50,
          waterKg: 40,
          boneMassKg: 3,
          muscleMassKg: 38,
          visceralFatRating: 9,
        },
      },
    ]);
    const status = await call("scaleBridgeStatus", { expectedContext }, "user-c");
    expect(status.body).toEqual({
      lastSyncedAt: expect.any(String),
      includeComposition: true,
      timeZone: options.timeZone,
    });
    expect((await call("disconnectScaleBridge", { expectedContext }, "user-a2")).status).toBe(403);
    const time = "2026-09-11T00:00:00.000Z";
    expect((await ingest("2026-09-11", time, 80, "user-c")).status).toBe(200);
    expect(await send(token, { ...weight, measuredAt: time })).toBe(200);
    expect(await send(token, { ...fat, measuredAt: time })).toBe(422);
    const {
      body: { token: second },
    } = await call<{ token: string }>(
      "connectScaleBridge",
      { ...options, includeComposition: false },
      "user-c",
    );
    expect(await send(token, weight)).toBe(401);
    expect(await send(second, fat)).toBe(403);
    await db.execute(sql`update member set role='viewer' where id='m-user-c'`);
    try {
      expect(await send(second, weight)).toBe(403);
    } finally {
      await db.execute(sql`update member set role='owner' where id='m-user-c'`);
    }
    expect((await call("disconnectScaleBridge", { expectedContext }, "user-c")).status).toBe(200);
    expect(await send(second, weight)).toBe(401);
    expect((await call("scaleBridgeStatus", { expectedContext }, "user-c")).body).toBeNull();
  });

  test("reads the canonical daily rows: one per day, gaps kept, labelled provisional", async () => {
    const result = await trend("2026-03-01", "2026-03-06");
    expect(result.status).toBe(200);
    const body = result.body;
    expect(body.provisional).toBe(true);
    expect(body.method).toMatchObject({ id: "trailing_mean", version: 1, windowDays: 7 });
    expect(body.notes.provisional).toMatch(/^Provisional/);

    expect(body.points.map((p) => [p.date, p.observedKg, p.source, p.manualCorrection])).toEqual([
      ["2026-03-01", 80, "auto", false],
      ["2026-03-02", 80.2, "auto", false],
      ["2026-03-04", 80.4, "auto", false],
      ["2026-03-05", 79.4, "override", true],
    ]);
    expect(body.gaps).toEqual([
      { from: "2026-03-03", to: "2026-03-03", days: 1 },
      { from: "2026-03-06", to: "2026-03-06", days: 1 },
    ]);
    expect(body.points.map((p) => p.trendKg)).toEqual([null, null, 80.2, 80]);
    expect(body.completeness).toEqual({
      days: 6,
      observedDays: 4,
      missingDays: 2,
      trendDays: 2,
      manualCorrectionDays: 1,
      longestGapDays: 1,
      firstObservedDate: "2026-03-01",
      lastObservedDate: "2026-03-05",
    });
    expect(body.status).toBe("provisional");
    expect(body.change).toEqual({ from: "2026-03-04", to: "2026-03-05", days: 1, kg: -0.2 });
  });

  test("reading the trend writes nothing and duplicates no weights", async () => {
    const tables = ["daily_weight", "weight_event", "weight_checkin", "daily_weight_override"];
    const before = await Promise.all(tables.map(count));
    await trend("2026-03-01", "2026-03-06");
    await trend("2026-02-01", "2026-03-31");
    expect(await Promise.all(tables.map(count))).toEqual(before);
    // Exactly one canonical row per recorded day for member A.
    expect(
      (
        await db.execute(
          sql`select count(*)::int as n from daily_weight where organization_id = 'org-a' and user_id = 'user-a'`,
        )
      ).rows[0],
    ).toEqual({ n: 4 });
  });

  test("sparse ranges stay sparse and report insufficient data", async () => {
    const empty = await trend("2026-04-01", "2026-04-30");
    expect(empty.status).toBe(200);
    expect(empty.body).toMatchObject({
      status: "insufficient_data",
      provisional: true,
      points: [],
      change: null,
      gaps: [{ from: "2026-04-01", to: "2026-04-30", days: 30 }],
    });
    expect(empty.body.completeness).toMatchObject({ observedDays: 0, missingDays: 30 });

    const single = await trend("2026-03-01", "2026-03-01");
    expect(single.body.status).toBe("insufficient_data");
    expect(single.body.points).toEqual([
      {
        date: "2026-03-01",
        observedKg: 80,
        source: "auto",
        manualCorrection: false,
        trendKg: null,
        windowObservations: 1,
      },
    ]);
  });

  test("timezone: a day is the stored local date, never recomputed from UTC", async () => {
    const day = await trend("2026-03-04", "2026-03-04");
    expect(day.body.points.map((p) => [p.date, p.observedKg])).toEqual([["2026-03-04", 80.4]]);
    // Recorded days before the range still feed the window.
    expect(day.body.points[0]!.windowObservations).toBe(3);
  });

  test("member and workspace isolation", async () => {
    const sameWorkspace = await trend("2026-03-01", "2026-03-06", "user-a2");
    expect(sameWorkspace.status).toBe(200);
    expect(sameWorkspace.body.points.map((p) => [p.date, p.observedKg])).toEqual([
      ["2026-03-03", 61],
    ]);
    const otherWorkspace = await trend("2026-03-01", "2026-03-06", "user-b");
    expect(otherWorkspace.body.points.map((p) => [p.date, p.observedKg])).toEqual([
      ["2026-03-03", 72],
    ]);
  });

  test("displayed weights respect weight access, workspace, time zone and row limit (#702)", async () => {
    const input = { timeZone: "UTC", limit: 2 };
    expect((await call("displayWeights", input, "user-r")).status).toBe(403);
    expect((await call("displayWeights", input, "anonymous")).status).toBe(401);
    for (const invalid of [
      { userId: "user-b" },
      { organizationId: "org-b" },
      { limit: 91 },
      { timeZone: "Unknown/Zone" },
    ]) {
      expect((await call("displayWeights", { ...input, ...invalid })).status).toBe(400);
    }
    expect((await call<DailyWeightLike[]>("displayWeights", input, "user-b")).body).toEqual([
      { date: "2026-03-03", weightKg: 72, source: "auto" },
    ]);
  });

  test("permission denial, missing session and tenant overrides", async () => {
    const denied = await trend("2026-03-01", "2026-03-06", "user-r");
    expect(denied.status).toBe(403);
    expect(JSON.stringify(denied.body)).not.toContain("80");
    expect((await trend("2026-03-01", "2026-03-06", "anonymous")).status).toBe(401);

    for (const input of [
      { from: "2026-03-01", to: "2026-03-06", organizationId: "org-b" },
      { from: "2026-03-01", to: "2026-03-06", userId: "user-b" },
    ])
      expect((await call("weightTrend", input)).status).toBe(400);
  });

  test("invalid ranges are rejected without values", async () => {
    for (const [from, to] of [
      ["2026-03-06", "2026-03-01"],
      ["2026-02-30", "2026-03-01"],
      ["2025-01-01", "2026-03-01"],
    ]) {
      const result = await trend(from!, to!);
      expect(result.status).toBe(400);
      expect(result.body).toMatchObject({ code: "INVALID_INPUT" });
    }
  });

  test("BLE Scale Sync import is private, replay-safe and respects local days and manual corrections", async () => {
    const request = {
      expectedContext: { userId: "user-a", organizationId: "org-a" },
      timeZone: "America/Los_Angeles",
      readings: [
        { measuredAt: "2026-03-06T04:30:00.000Z", weightKg: 78.9 },
        {
          measuredAt: "2026-03-09T06:59:00.000Z",
          weightKg: 80.32,
          bodyFatPercent: 19.2,
          bodyWaterPercent: 54.6,
        },
        { measuredAt: "2026-03-09T07:01:00.000Z", weightKg: 80.54 },
      ],
    };
    const before = await Promise.all(
      ["metric_sample", "weight_event", "body_comp_event"].map(count),
    );
    const upload = () => call("importBleScaleSync", request);
    const results = await Promise.all([upload(), upload()]);
    expect(results.map((result) => result.status)).toEqual([200, 200]);
    expect(results.map((result) => result.body.imported).sort()).toEqual([0, 3]);
    expect(results.map((result) => result.body.duplicates).sort()).toEqual([0, 3]);
    const after = await Promise.all(
      ["metric_sample", "weight_event", "body_comp_event"].map(count),
    );
    expect(after.map((n, i) => n - before[i]!)).toEqual([3, 3, 1]);
    // Today and Body must show the imported local dates and retain the manual override.
    const displayed = await call<DailyWeightLike[]>("displayWeights", {
      timeZone: request.timeZone,
      limit: 3,
    });
    expect(displayed.body).toEqual([
      { date: "2026-03-09", weightKg: 80.54, source: "auto" },
      { date: "2026-03-08", weightKg: 80.32, source: "auto" },
      { date: "2026-03-05", weightKg: 79.4, source: "override" },
    ]);
    const series = await trend("2026-03-05", "2026-03-09");
    expect(
      series.body.points.map((row) => [row.date, row.observedKg, row.manualCorrection]),
    ).toEqual([
      ["2026-03-05", 79.4, true],
      ["2026-03-08", 80.32, false],
      ["2026-03-09", 80.54, false],
    ]);
    const timeline = await call("getBodyCompositionTimeline", {});
    expect(timeline.body.compositionMarkers).toMatchObject([
      {
        date: "2026-03-08",
        source: "ble_scale_sync",
        estimates: {
          scale: null,
          openValens: null,
          bleScaleSync: { bodyFatPercent: 19.2, bodyWaterPercent: 54.6 },
        },
      },
    ]);
    expect(JSON.stringify(timeline.body)).not.toMatch(/metadataJson|metricSampleId|bss:v1/);
    for (const actor of ["user-a2", "user-b"])
      expect((await call("getBodyCompositionTimeline", {}, actor)).body.compositionMarkers).toEqual(
        [],
      );
    // Same physical time, new envelope, changed value. Keep the original.
    const collision = await call("importBleScaleSync", {
      ...request,
      readings: [
        { ...request.readings[1], weightKg: 81 },
        { measuredAt: "2026-03-01T07:00:00.000Z", weightKg: 80 },
      ],
    });
    expect(collision.body).toEqual({ imported: 0, duplicates: 1, conflicts: 1 });
    expect(await count("weight_event")).toBe(after[1]!);
    // Another member can import a coincident identical weight independently.
    const otherMember = await call(
      "importBleScaleSync",
      {
        ...request,
        expectedContext: { ...request.expectedContext, userId: "user-a2" },
      },
      "user-a2",
    );
    expect(otherMember.body).toEqual({ imported: 3, duplicates: 0, conflicts: 0 });
  });

  test("BLE Scale Sync rejects stale scopes, unauthorized writes and untrusted fields before storage", async () => {
    const before = await count("weight_event");
    const reading = { measuredAt: "2026-03-07T04:30:00.000Z", weightKg: 78.99 };
    const input = {
      expectedContext: { userId: "user-a", organizationId: "org-a" },
      timeZone: "UTC",
      readings: [reading],
    };
    const send = (payload: unknown, user?: string) => call("importBleScaleSync", payload, user);
    expect((await send(input, "anonymous")).status).toBe(401);
    expect((await send(input, "user-a2")).status).toBe(403);
    expect(
      (await send({ ...input, expectedContext: { userId: "user-a", organizationId: "org-b" } }))
        .status,
    ).toBe(403);
    expect(
      (
        await send(
          { ...input, expectedContext: { userId: "user-r", organizationId: "org-a" } },
          "user-r",
        )
      ).status,
    ).toBe(403);
    for (const bad of [
      { ...input, timeZone: "Area/Unknown" },
      { ...input, userId: "user-b" },
      { ...input, readings: [reading, reading] },
      { ...input, readings: [{ ...reading, user: "private-profile" }] },
      { ...input, readings: [{ ...reading, impedance: 420 }] },
      { ...input, readings: [{ ...reading, bodyFatPercent: 112 }] },
    ]) {
      const response = await send(bad);
      expect(response.status).toBe(400);
      expect(JSON.stringify(response.body)).not.toMatch(/private-profile|78\.99/);
    }
    expect(await count("weight_event")).toBe(before);
  });
});
