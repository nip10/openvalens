import { describe, expect, test } from "bun:test";

import { approvedAnalyticsEventSchema } from "@openvalens/api/contracts/analytics";
import type { Database } from "@openvalens/db";
import { createAnalyticsService } from "./analytics";

type FakeOptions = {
  enabled?: boolean;
  readError?: Error;
  writeError?: Error;
  captureError?: Error;
};

function fakeDatabase(options: FakeOptions = {}) {
  let stored = options.enabled;
  const writes: boolean[] = [];
  const db = {
    select() {
      const builder: any = {
        from() {
          return builder;
        },
        where() {
          return builder;
        },
        for() {
          return builder;
        },
        limit() {
          if (options.readError) return Promise.reject(options.readError);
          if (options.captureError) return Promise.reject(options.captureError);
          return Promise.resolve(stored === undefined ? [] : [{ enabled: stored }]);
        },
      };
      return builder;
    },
    insert() {
      const builder: any = {
        values(value: { enabled: boolean }) {
          this.value = value;
          return builder;
        },
        onConflictDoUpdate() {
          if (options.writeError) return Promise.reject(options.writeError);
          stored = builder.value.enabled;
          writes.push(builder.value.enabled);
          return Promise.resolve();
        },
      };
      return builder;
    },
    async transaction(callback: (tx: unknown) => Promise<unknown>) {
      if (options.captureError) throw options.captureError;
      return callback(db);
    },
  };
  return { db: db as unknown as Database, writes };
}

function stubFetch(
  handler: (...args: Parameters<typeof fetch>) => Promise<Response>,
): typeof fetch {
  return Object.assign(handler, { preconnect: () => {} });
}

/** A self-hosted server: off until the person turns it on. */
const config = {
  enabled: true,
  projectToken: "test-project-token",
  ipCaptureDisabled: true,
  defaultEnabled: false,
  idKey: "test-id-key",
};
/** Cloud: on until the person turns it off. */
const cloudConfig = { ...config, defaultEnabled: true };

describe("analytics service consent persistence", () => {
  test("defaults consent to false and reports a failed preference read", async () => {
    const absent = fakeDatabase();
    const service = createAnalyticsService(
      absent.db,
      config,
      stubFetch(async () => {
        throw new Error("must not fetch");
      }),
    );
    expect(await service.getPreference("actor-a")).toEqual({ enabled: false, available: true });

    const failed = fakeDatabase({ readError: new Error("private database detail") });
    await expect(
      createAnalyticsService(failed.db, config).getPreference("actor-a"),
    ).rejects.toThrow();
  });

  test("Cloud is on until the person turns it off, and only while analytics runs", async () => {
    const untouched = createAnalyticsService(fakeDatabase().db, cloudConfig);
    expect(await untouched.getPreference("actor-a")).toEqual({ enabled: true, available: true });

    const turnedOff = createAnalyticsService(fakeDatabase({ enabled: false }).db, cloudConfig);
    expect(await turnedOff.getPreference("actor-a")).toEqual({ enabled: false, available: true });

    const unavailable = createAnalyticsService(fakeDatabase().db, {
      ...cloudConfig,
      enabled: false,
    });
    expect(await unavailable.getPreference("actor-a")).toEqual({
      enabled: false,
      available: false,
    });
  });

  test("does not acknowledge failed writes or failed authoritative readback", async () => {
    const writeFailure = fakeDatabase({ writeError: new Error("private write detail") });
    await expect(
      createAnalyticsService(writeFailure.db, config).setPreference("actor-a", false),
    ).rejects.toThrow();
    expect(writeFailure.writes).toEqual([]);

    let reads = 0;
    const readbackFailure = fakeDatabase({ enabled: true });
    const db = Object.assign(Object.create(readbackFailure.db), {
      select() {
        reads += 1;
        if (reads > 0)
          return {
            from() {
              return this;
            },
            where() {
              return this;
            },
            limit() {
              return Promise.reject(new Error("private read detail"));
            },
          };
        return readbackFailure.db.select();
      },
    }) as Database;
    await expect(
      createAnalyticsService(db, config).setPreference("actor-a", false),
    ).rejects.toThrow();
    expect(readbackFailure.writes).toEqual([false]);
  });

  test("unavailable enablement fails without writing while revocation is allowed", async () => {
    const fake = fakeDatabase({ enabled: true });
    const service = createAnalyticsService(fake.db, {
      ...cloudConfig,
      enabled: false,
      ipCaptureDisabled: false,
    });
    await expect(service.setPreference("actor-a", true)).rejects.toThrow(
      "Analytics is unavailable.",
    );
    expect(fake.writes).toEqual([]);
    expect(await service.setPreference("actor-a", false)).toEqual({
      enabled: false,
      available: false,
    });
  });
});

describe("approved analytics events", () => {
  test("only events with a real sender are accepted", () => {
    expect(approvedAnalyticsEventSchema.options).toEqual(["preferences_opened"]);
    for (const unsent of ["appearance_control_used", "preferences_load_failed"]) {
      expect(approvedAnalyticsEventSchema.safeParse(unsent).success).toBe(false);
    }
  });
});

describe("analytics service provider boundary", () => {
  test("off and unconsented states never call provider; failures are best effort", async () => {
    const noConsent = fakeDatabase();
    let calls = 0;
    const fetch = stubFetch(async () => {
      calls += 1;
      return new Response('{"status":"ok"}');
    });
    expect(
      await createAnalyticsService(noConsent.db, config, fetch).capture(
        "actor-a",
        "preferences_opened",
      ),
    ).toBe(false);
    expect(
      await createAnalyticsService(noConsent.db, { ...config, enabled: false }, fetch).capture(
        "actor-a",
        "preferences_opened",
      ),
    ).toBe(false);
    expect(calls).toBe(0);

    const broken = fakeDatabase({ enabled: true, captureError: new Error("private lock detail") });
    expect(
      await createAnalyticsService(broken.db, config, fetch).capture(
        "actor-a",
        "preferences_opened",
      ),
    ).toBe(false);
    expect(calls).toBe(0);
  });

  test("a saved off always wins over the Cloud default", async () => {
    let calls = 0;
    const fetch = stubFetch(async () => {
      calls += 1;
      return new Response('{"status":"ok"}');
    });
    const off = createAnalyticsService(fakeDatabase({ enabled: false }).db, cloudConfig, fetch);
    expect(await off.capture("actor-a", "user_active")).toBe(false);
    expect(calls).toBe(0);

    const untouched = createAnalyticsService(fakeDatabase().db, cloudConfig, fetch);
    expect(await untouched.capture("actor-a", "user_active")).toBe(true);
    expect(calls).toBe(1);
  });

  test("sends only the approved payload, under an id that is stable but not the account's", async () => {
    const payloads: Array<Record<string, unknown>> = [];
    const urls: string[] = [];
    const fetch = stubFetch(async (input, init) => {
      urls.push(String(input));
      expect(init!.headers).toEqual({ "content-type": "application/json" });
      payloads.push(JSON.parse(String(init!.body)));
      return new Response('{"status":"ok"}', { status: 200 });
    });
    const service = createAnalyticsService(fakeDatabase().db, cloudConfig, fetch);
    const monday = new Date("2026-12-28T09:00:00.000Z");
    const tuesday = new Date("2026-12-29T09:00:00.000Z");
    await service.capture("sensitive-user-id", "user_active", { platform: "ios", at: monday });
    await service.capture("sensitive-user-id", "user_active", { platform: "ios", at: monday });
    await service.capture("sensitive-user-id", "user_active", { at: tuesday });
    await service.capture("another-user-id", "user_active", { at: monday });

    expect(urls).toEqual(Array(4).fill("https://eu.i.posthog.com/i/v0/e/"));
    expect(payloads[0]).toEqual({
      api_key: "test-project-token",
      event: "user_active",
      uuid: expect.stringMatching(/^[0-9a-f-]{36}$/),
      distinct_id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      timestamp: "2026-12-28T09:00:00.000Z",
      properties: { $process_person_profile: false, $geoip_disable: true, platform: "ios" },
    });
    expect(JSON.stringify(payloads)).not.toContain("user-id");
    const [first, repeat, nextDay, other] = payloads;
    // Same person: one id. Same day: the same event id, so PostHog keeps one.
    expect(repeat).toEqual(first!);
    expect(nextDay!.distinct_id).toBe(first!.distinct_id);
    expect(nextDay!.uuid).not.toBe(first!.uuid);
    expect(other!.distinct_id).not.toBe(first!.distinct_id);

    const otherServer = createAnalyticsService(
      fakeDatabase().db,
      { ...cloudConfig, idKey: "another-key" },
      fetch,
    );
    await otherServer.capture("sensitive-user-id", "user_active", { at: monday });
    expect(payloads[4]!.distinct_id).not.toBe(first!.distinct_id);
  });

  test("rejects non-200, oversized and malformed acknowledgements without retry", async () => {
    const fake = fakeDatabase({ enabled: true });
    let calls = 0;
    const responses = [
      new Response("not acknowledged", { status: 500 }),
      new Response("x".repeat(129), { status: 200 }),
      new Response("not-json", { status: 200 }),
    ];
    const service = createAnalyticsService(
      fake.db,
      config,
      stubFetch(async () => {
        calls += 1;
        return responses.shift()!;
      }),
    );
    expect(await service.capture("actor-a", "preferences_opened")).toBe(false);
    expect(await service.capture("actor-a", "preferences_opened")).toBe(false);
    expect(await service.capture("actor-a", "preferences_opened")).toBe(false);
    expect(calls).toBe(3);
  });
});
