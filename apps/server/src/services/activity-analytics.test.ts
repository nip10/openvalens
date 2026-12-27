import { describe, expect, test } from "bun:test";

import type { AnalyticsService } from "@openvalens/api/contracts/analytics";

import { createActivityAnalytics, platformFrom } from "./activity-analytics";

const BROWSER = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15";

function recorder(start: string) {
  let now = new Date(start);
  const calls: Array<[string, string, unknown]> = [];
  const analytics: AnalyticsService = {
    getPreference: async () => ({ enabled: true, available: true }),
    setPreference: async () => ({ enabled: true, available: true }),
    async capture(userId, event, details) {
      calls.push([userId, event, details]);
      return true;
    },
  };
  return {
    calls,
    record: createActivityAnalytics(analytics, () => now),
    setNow: (value: string) => (now = new Date(value)),
  };
}

const visitor = {
  userId: "a",
  accountCreatedAt: new Date("2026-10-01T00:00:00Z"),
  excluded: false,
  userAgent: BROWSER,
};

describe("daily activity", () => {
  test("counts a person once a day, however many requests they make", () => {
    const { calls, record, setNow } = recorder("2026-12-28T09:00:00Z");
    record(visitor);
    record(visitor);
    record({ ...visitor, userId: "b" });
    setNow("2026-12-29T00:00:01Z");
    record(visitor);
    expect(calls.map(([userId, event]) => [userId, event])).toEqual([
      ["a", "user_active"],
      ["b", "user_active"],
      ["a", "user_active"],
    ]);
  });

  test("a new account is also a sign-up, dated when it was created", () => {
    const { calls, record } = recorder("2026-12-28T09:00:00Z");
    const accountCreatedAt = new Date("2026-12-27T20:00:00Z");
    record({ ...visitor, accountCreatedAt });
    expect(calls[0]).toEqual(["a", "signed_up", { platform: "web", at: accountCreatedAt }]);
    expect(calls[1]![1]).toBe("user_active");
  });

  test("the demo account and impersonated sessions are never counted", () => {
    const { calls, record } = recorder("2026-12-28T09:00:00Z");
    record({ ...visitor, excluded: true });
    expect(calls).toEqual([]);
  });

  test("the user agent only ever becomes web, ios or android", () => {
    expect(platformFrom(BROWSER)).toBe("web");
    expect(platformFrom("OpenValens/150 CFNetwork/3826.500 Darwin/24.4.0")).toBe("ios");
    expect(platformFrom("okhttp/4.12.0")).toBe("android");
    expect(platformFrom("curl/8.7.1")).toBeUndefined();
    expect(platformFrom(undefined)).toBeUndefined();
  });
});
