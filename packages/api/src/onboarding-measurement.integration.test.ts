import { readdir } from "node:fs/promises";

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createDb, sql } from "@openvalens/db";
import { member, organization, user } from "@openvalens/db/schema/auth";
import { cyclePeriod, cycleImport } from "@openvalens/db/schema/cycle";
import { providerConnection } from "@openvalens/db/schema/ingestion";
import { analyticsConsent } from "@openvalens/db/schema/analytics";
import {
  dataSource,
  healthEvent,
  metricDefinition,
  metricSample,
} from "@openvalens/db/schema/health-record";
import { plainWaterEntry } from "@openvalens/db/schema/nutrition";
import { painEntry } from "@openvalens/db/schema/pain";
import { workout } from "@openvalens/db/schema/plans";

import type { Context } from "./context";
import type { OnboardingTotals } from "./contracts/onboarding-measurement";
import { readOnboardingCounts, readOnboardingTotals } from "./onboarding-measurement";
import { readTodayRecord } from "./today-record";
import { appRouter } from "./routers/index";

/**
 * Issue #444 — onboarding totals against a disposable PostgreSQL: the cohort
 * maths (first entry within 10 minutes, 1 day, 7 days; any entry on days
 * 2–7), what counts as an entry, small-group suppression, and that only an
 * instance administrator can read them. All data is synthetic.
 */

const url = process.env.ONBOARDING_MEASUREMENT_TEST_DATABASE_URL;
if (url) {
  const parsed = new URL(url);
  if (
    !["127.0.0.1", "localhost"].includes(parsed.hostname) ||
    parsed.pathname !== "/onboarding_measurement_test"
  )
    throw new Error("Empty disposable loopback onboarding_measurement_test database required.");
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const ORG = "org-onboarding";

describe.skipIf(!url)("onboarding totals against disposable PostgreSQL (#444)", () => {
  const db = createDb({
    DATABASE_URL: url ?? "postgres://127.0.0.1/onboarding_measurement_test",
  });
  // The router reads up to the real clock, so the main cohort ends now.
  const now = new Date();
  // A second, smaller cohort a year and a bit earlier, outside every window.
  const earlier = new Date(now.getTime() - 400 * DAY);

  const before = (base: Date, ms: number) => new Date(base.getTime() - ms);
  const after = (base: Date, ms: number) => new Date(base.getTime() + ms);

  /** Main cohort: sign-up time of each account. */
  const signUp = {
    a1: before(now, 20 * DAY),
    a2: before(now, 20 * DAY),
    a3: before(now, 20 * DAY),
    a4: before(now, 20 * DAY),
    a5: before(now, 20 * DAY),
    a6: before(now, 10 * DAY),
    a7: before(now, 3 * DAY),
    a8: before(now, 2 * HOUR),
    a9: before(now, 5 * MINUTE),
    // Outside the 30-day window.
    a0: before(now, 40 * DAY),
    optedOut: before(now, 8 * DAY),
    // The small cohort, four accounts.
    s1: before(earlier, 20 * DAY),
    s2: before(earlier, 20 * DAY),
    s3: before(earlier, 20 * DAY),
    s4: before(earlier, 20 * DAY),
    // The administrator, long before both.
    admin: before(now, 1000 * DAY),
  } as const;
  type Account = keyof typeof signUp;

  let weightId = 0;
  let counter = 0;
  const weight = (userId: Account | null, createdAt: Date, extra: Record<string, unknown> = {}) => {
    counter += 1;
    return {
      organizationId: ORG,
      metricDefinitionId: weightId,
      sampledAt: createdAt,
      numericValue: 80,
      dedupeHash: `w-${counter}`,
      metadataJson: userId ? { ingestedByUserId: userId } : null,
      createdAt,
      ...extra,
    };
  };
  const water = (userId: Account, createdAt: Date, extra: Record<string, unknown> = {}) => {
    counter += 1;
    return {
      organizationId: ORG,
      userId,
      quantityMl: 250,
      observedAt: createdAt,
      timeZone: "UTC",
      clientMutationId: `water-${counter}`,
      createdAt,
      ...extra,
    };
  };
  const sleep = (userId: Account, createdAt: Date, entryMode: string) => {
    counter += 1;
    return {
      organizationId: ORG,
      userId,
      eventType: "sleep_session",
      // A night that started before it was saved.
      eventAt: before(createdAt, 8 * HOUR),
      payloadJson: { endAt: createdAt.toISOString(), entryMode },
      dedupeHash: `sleep-${counter}`,
      createdAt,
    };
  };

  async function asUser(userId: Account | null, input: unknown) {
    const context = {
      session: userId
        ? {
            user: { id: userId, email: `${userId}@example.invalid`, name: null },
            session: { id: `s-${userId}`, userId, activeOrganizationId: ORG },
          }
        : null,
      db,
      correlationId: "corr-444",
      honoContext: { req: { raw: { headers: new Headers() } } },
    } as unknown as Context;
    return appRouter.adminSettings.onboardingTotals.callable({ context })(input as never);
  }

  function figure(totals: OnboardingTotals, id: string) {
    return totals.figures.find((row) => row.id === id);
  }

  beforeAll(async () => {
    const tables = await db.execute(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    if (tables.rows.length) throw new Error("Integration database must be empty.");
    const root = new URL("../../db/src/migrations/", import.meta.url);
    for (const directory of (await readdir(root)).sort()) {
      if (!/^\d/.test(directory)) continue;
      const text = await Bun.file(new URL(`${directory}/migration.sql`, root)).text();
      for (const statement of text.split("--> statement-breakpoint"))
        if (statement.trim()) await db.execute(sql.raw(statement));
    }

    await db.insert(organization).values({ id: ORG, name: "Onboarding", slug: "onboarding" });
    const accounts = Object.entries(signUp) as [Account, Date][];
    await db.insert(user).values(
      accounts.map(([id, createdAt]) => ({
        id,
        email: `${id}@fixture.internal`,
        name: `Person ${id}`,
        role: id === "admin" ? "admin" : "user",
        createdAt,
      })),
    );
    await db.insert(analyticsConsent).values({ userId: "optedOut", enabled: false });
    await db.insert(member).values(
      accounts.map(([id]) => ({
        id: `member-${id}`,
        userId: id,
        organizationId: ORG,
        role: id === "admin" ? "owner" : "collaborator",
      })),
    );
    const [definition] = await db
      .insert(metricDefinition)
      .values({ organizationId: ORG, code: "weight", displayName: "Weight" })
      .returning({ id: metricDefinition.id });
    weightId = definition!.id;

    const [lab] = await db
      .insert(metricDefinition)
      .values({
        organizationId: ORG,
        code: "blood_marker_glucose",
        displayName: "Glucose",
      })
      .returning();
    const source = async (id: Account) => {
      const [pc] = await db
        .insert(providerConnection)
        .values({
          userId: id,
          organizationId: ORG,
          provider: "health_connect",
          externalUserId: id,
        })
        .returning();
      const [ds] = await db
        .insert(dataSource)
        .values({
          organizationId: ORG,
          providerConnectionId: pc!.id,
          sourceType: "device",
          sourceKey: id,
        })
        .returning();
      return ds!.id;
    };
    const a1Source = await source("a1");
    const a3Source = await source("a3");
    const a4Source = await source("a4");
    const a5Source = await source("a5");
    await db.insert(metricSample).values([
      // A manual lab and an imported sample for the same person as a weight.
      weight("a1", after(signUp.a1, HOUR), { metricDefinitionId: lab!.id }),
      weight(null, after(signUp.a1, HOUR), { dataSourceId: a1Source }),
      // Automatic data on day 2 cannot qualify as a return.
      weight(null, after(signUp.a4, HOUR), { dataSourceId: a4Source }),
      weight(null, after(signUp.a4, DAY), { dataSourceId: a4Source }),
      // The exact 24h boundary and superseded imports are excluded.
      weight(null, after(signUp.a5, DAY), { dataSourceId: a5Source }),
      weight(null, after(signUp.a5, HOUR), { dataSourceId: a5Source, supersededAt: now }),
      weight("optedOut", after(signUp.optedOut, MINUTE)),
      // a1: a weight 5 minutes in.
      weight("a1", after(signUp.a1, 5 * MINUTE)),
      // a5: an unstamped reading (not typed in by anyone) and a superseded one.
      weight(null, after(signUp.a5, MINUTE)),
      weight("a5", after(signUp.a5, MINUTE), { supersededAt: after(signUp.a5, 2 * MINUTE) }),
      // a7: a weight a minute in.
      weight("a7", after(signUp.a7, MINUTE)),
      // a0: outside the window entirely.
      weight("a0", after(signUp.a0, MINUTE)),
      // s1, s2: the small cohort, both quick.
      weight("s1", after(signUp.s1, MINUTE)),
      weight("s2", after(signUp.s2, MINUTE)),
    ]);
    await db.insert(plainWaterEntry).values([
      // a1: back on day 4.
      water("a1", after(signUp.a1, 3 * DAY)),
      // a2: water two hours in, nothing after.
      water("a2", after(signUp.a2, 2 * HOUR)),
      // a5: a deleted entry does not count.
      water("a5", after(signUp.a5, MINUTE), { deletedAt: after(signUp.a5, 2 * MINUTE) }),
      // a8: water 5 minutes in.
      water("a8", after(signUp.a8, 5 * MINUTE)),
    ]);
    await db.insert(healthEvent).values([
      { ...sleep("a3", after(signUp.a3, HOUR), "imported"), dataSourceId: a3Source },
      // a3: last night's sleep, saved on day 4.
      sleep("a3", after(signUp.a3, 3 * DAY), "manual"),
      // a5: a sleep session that was not typed in.
      sleep("a5", after(signUp.a5, MINUTE), "imported"),
    ]);
    await db.insert(workout).values({
      // a4: a first workout on day 9, too late for every figure.
      organizationId: ORG,
      userId: "a4",
      date: after(signUp.a4, 8 * DAY)
        .toISOString()
        .slice(0, 10),
      type: "weights",
      createdAt: after(signUp.a4, 8 * DAY).toISOString(),
    });
    await db.insert(painEntry).values({
      // a6: pain 9 minutes in.
      organizationId: ORG,
      userId: "a6",
      region: "front.thigh_left",
      rating: 3,
      loggedAt: after(signUp.a6, 9 * MINUTE),
      localDate: after(signUp.a6, 9 * MINUTE)
        .toISOString()
        .slice(0, 10),
      createdAt: after(signUp.a6, 9 * MINUTE),
    });
    await db.insert(cyclePeriod).values({
      // a6: a period logged on day 7.
      organizationId: ORG,
      userId: "a6",
      startDate: after(signUp.a6, 6 * DAY)
        .toISOString()
        .slice(0, 10),
      createdAt: after(signUp.a6, 6 * DAY),
    });
  });

  afterAll(async () => {
    await db.$client.end();
  });

  test("Today distinguishes an empty workspace, a diary, and this member’s latest import", async () => {
    const org = "today";
    await db.insert(organization).values({ id: org, name: org, slug: org });
    await db.insert(member).values(
      ["a1", "a2", "a3"].map((userId) => ({
        id: "today-" + userId,
        userId,
        organizationId: org,
        role: "collaborator",
      })),
    );
    const read = (userId: Account, body = true) =>
      readTodayRecord(db, { organizationId: org, userId }, null, body);
    expect(await read("a1")).toEqual({ hasRecords: false, latest: null });
    await db.insert(plainWaterEntry).values({ ...water("a1", now), organizationId: org });
    expect(await read("a1")).toEqual({ hasRecords: true, latest: null });
    expect((await read("a2")).hasRecords).toBe(false);
    const [pc] = await db
      .insert(providerConnection)
      .values({
        userId: "a2",
        organizationId: org,
        provider: "health_connect",
        externalUserId: "today",
      })
      .returning();
    const [ds] = await db
      .insert(dataSource)
      .values({
        organizationId: org,
        providerConnectionId: pc!.id,
        sourceType: "device",
        sourceKey: "today",
      })
      .returning();
    const [md] = await db
      .insert(metricDefinition)
      .values({ organizationId: org, code: "weight", displayName: "Weight" })
      .returning();
    await db.insert(metricSample).values({
      ...weight(null, now),
      organizationId: org,
      userId: "a2",
      metricDefinitionId: md!.id,
      dataSourceId: ds!.id,
    });
    expect(await read("a2")).toEqual({
      hasRecords: true,
      latest: { code: "weight", provider: "health_connect", at: now.toISOString() },
    });
    expect((await read("a2", false)).latest).toBeNull();
    expect(
      (
        await readTodayRecord(
          db,
          { organizationId: org, userId: "a2" },
          { enabledModules: ["sleep"] },
          true,
        )
      ).latest,
    ).toBeNull();
    expect(await read("a3")).toEqual({ hasRecords: false, latest: null });
    await db.delete(organization).where(sql`id = ${org}`);
  });

  test("each figure counts the accounts old enough for it", async () => {
    const totals = await readOnboardingTotals(db, 30, now);
    expect(totals.windowDays).toBe(30);
    expect(totals.minimumGroupSize).toBe(5);
    expect(totals.to).toBe(now.toISOString());
    expect(totals.from).toBe(before(now, 30 * DAY).toISOString());
    // a1 to a9; a0 signed up before the window, the admin long before.
    expect(totals.signUps).toBe(9);
    expect(totals.figures).toEqual([
      // a1–a8 are at least 10 minutes old; a1, a6, a7 and a8 logged within 10 minutes.
      { id: "first_entry_10m", eligible: 8, reached: 4, share: 0.5, suppressed: false },
      // a1–a7 are at least a day old; a2's water at 2 hours also counts.
      { id: "first_entry_1d", eligible: 7, reached: 4, share: 0.571, suppressed: false },
      // a1–a6 are at least 7 days old; a3's sleep on day 4 counts, a4's day-9 workout does not.
      { id: "first_entry_7d", eligible: 6, reached: 4, share: 0.667, suppressed: false },
      // a1 (water), a3 (sleep) and a6 (period) came back on days 2–7.
      { id: "active_days_2_7", eligible: 6, reached: 3, share: 0.5, suppressed: false },
      { id: "first_lab_1d", eligible: 7, reached: 1, share: 0.143, suppressed: false },
      { id: "first_import_1d", eligible: 7, reached: 3, share: 0.429, suppressed: false },
      { id: "activated_1d", eligible: 7, reached: 6, share: 0.857, suppressed: false },
      { id: "returned_days_2_7", eligible: 5, reached: 3, share: 0.6, suppressed: false },
      { id: "setup_finished", eligible: 9, reached: 0, share: 0, suppressed: false },
      { id: "first_paid", eligible: 0, reached: null, share: null, suppressed: true },
    ]);
  });

  test("a cohort below the minimum group size shows no count or share", async () => {
    const totals = await readOnboardingTotals(db, 30, earlier);
    expect(totals.signUps).toBe(4);
    for (const row of totals.figures) {
      expect(row).toMatchObject({
        eligible: row.id === "returned_days_2_7" ? 2 : row.id === "first_paid" ? 0 : 4,
        reached: null,
        share: null,
        suppressed: true,
      });
    }
  });

  test("boundaries, owner attribution, Explore, opt-outs and payment stay independent", async () => {
    const joined = before(now, 600 * DAY);
    const observe = () =>
      readOnboardingCounts(db, { from: before(joined, DAY), to: after(joined, 40 * DAY) });
    const ids = ["early", "exact", "late", "delegated", "explore", "replayed", "fixture", "demo"];
    for (const id of ids) {
      await db.insert(user).values({
        id,
        email: id === "fixture" ? "test@example.com" : `${id}@fixture.internal`,
        createdAt: joined,
        role: id === "demo" ? "demo" : "user",
      });
      await db
        .insert(member)
        .values({ id: "m-" + id, userId: id, organizationId: ORG, role: "collaborator" });
    }
    await db.execute(
      sql`insert into wellness_profile(user_id,setup_status) values ('explore','completed')`,
    );
    await db.execute(sql`insert into subscription(id,user_id,customer_ref,status,trial_ends_at,initial_trial_ends_at,first_paid_at)
      select id,id,id,'trialing',created_at + interval '30 days',created_at + interval '30 days',
        case when id='early' then created_at + interval '31 days' when id='late' then created_at + interval '37 days' end
        from "user" where created_at = ${joined.toISOString()}::timestamptz`);
    await db.insert(metricSample).values([
      weight(null, after(joined, DAY - 1000), { metadataJson: { ingestedByUserId: "early" } }),
      weight(null, after(joined, DAY), { metadataJson: { ingestedByUserId: "exact" } }),
      weight(null, after(joined, DAY + 1000), { metadataJson: { ingestedByUserId: "late" } }),
      weight(null, after(joined, HOUR), {
        metadataJson: { ingestedByUserId: "delegated", aiApp: { grantId: "x" } },
      }),
      weight(null, after(joined, HOUR), {
        userId: "explore",
        metadataJson: { ingestedByUserId: "delegated" },
      }),
      weight(null, after(joined, 2 * DAY), {
        metadataJson: { ingestedByUserId: "early", aiApp: { grantId: "x" } },
      }),
    ]);
    const [delegated] = await db
      .insert(plainWaterEntry)
      .values({
        ...water("a1", after(joined, HOUR)),
        userId: "delegated",
      })
      .returning();
    await db.execute(sql`with g as (
      insert into ai_app_grant (organization_id,user_id,kind,label,scopes,consent_version,consented_at)
        values (${ORG},'delegated','personal_key','Synthetic',array['records:read'],'v1',now()) returning id
    ), w as (
      insert into ai_app_write (grant_id,organization_id,user_id,mutation_id,tool,fingerprint,entry_count)
        select id,${ORG},'delegated','fixture','water','test',1 from g returning id,grant_id
    ) insert into ai_app_entry(grant_id,organization_id,user_id,write_id,item_index,kind,target_table,target_ids)
      select grant_id,${ORG},'delegated',id,0,'water','plain_water_entry',array[${delegated!.id}::int] from w`);
    // One queued entry, recorded before the deadline but accepted on day two.
    // Replaying the same mutation never creates another account or entry.
    const queued = {
      ...water("a1", after(joined, DAY + 1000)),
      userId: "replayed",
      observedAt: after(joined, HOUR),
    };
    await db.insert(plainWaterEntry).values(queued);
    await db.insert(plainWaterEntry).values(queued).onConflictDoNothing();
    expect(await observe()).toMatchObject({
      signUps: 6,
      setup_finished: { eligible: 6, reached: 1 },
      first_paid: { eligible: 6, reached: 1 },
      activated_1d: { eligible: 6, reached: 1 },
      first_entry_1d: { reached: 1 },
      first_entry_7d: { reached: 4 },
      active_days_2_7: { reached: 3 },
      returned_days_2_7: { eligible: 1, reached: 0 },
    });
    await db.execute(
      sql`update metric_sample set superseded_at=now() where metadata_json->>'ingestedByUserId'='early'`,
    );
    expect((await observe()).activated_1d.reached).toBe(0);
    await db.execute(sql`update plain_water_entry set deleted_at=now() where user_id='replayed'`);
    expect((await observe()).active_days_2_7.reached).toBe(2);
    const [cycle] = await db
      .insert(cycleImport)
      .values({
        organizationId: ORG,
        userId: "replayed",
        source: "health_connect",
        periodCount: 1,
      })
      .returning();
    await db.insert(cyclePeriod).values({
      organizationId: ORG,
      userId: "replayed",
      importId: cycle!.id,
      startDate: "2025-01-01",
      source: "health_connect",
      sourceRecordId: "synthetic",
      createdAt: after(joined, HOUR),
    });
    expect(await observe()).toMatchObject({
      first_import_1d: { reached: 1 },
      activated_1d: { reached: 1 },
      first_entry_1d: { reached: 0 },
    });
    await db.insert(analyticsConsent).values({ userId: "early", enabled: false });
    expect(await observe()).toMatchObject({ signUps: 5, first_paid: { eligible: 5, reached: 0 } });
  });

  test("the output is aggregates only: no ids, names or emails", async () => {
    const text = JSON.stringify(await readOnboardingTotals(db, 365, now));
    for (const id of Object.keys(signUp)) expect(text).not.toContain(`"${id}"`);
    expect(text).not.toContain("example.invalid");
    expect(text).not.toContain("Person");
  });

  test("only an instance administrator can read the totals", async () => {
    await expect(asUser(null, {})).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
    await expect(asUser("a1", {})).rejects.toMatchObject({
      code: "PERMISSION_DENIED",
      status: 403,
    });

    const totals = await asUser("admin", {});
    expect(totals.windowDays).toBe(30);
    // The placeholder account the baseline migration created just now is not a sign-up.
    expect(totals.signUps).toBe(9);
    expect(figure(totals, "first_entry_7d")).toMatchObject({ eligible: 6, reached: 4 });

    // The 90-day window adds a0 (40 days old, a first weight a minute in).
    const wider = await asUser("admin", { windowDays: 90 });
    expect(wider.signUps).toBe(10);
    expect(figure(wider, "first_entry_10m")).toMatchObject({ eligible: 9, reached: 5 });

    await expect(asUser("admin", { windowDays: 7 })).rejects.toMatchObject({
      code: "INVALID_INPUT",
    });
  });
});
