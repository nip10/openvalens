import { expect, test } from "bun:test";
import { latestMobileReading } from "./mobile-reading";

test("the receipt describes the inserted sleep session, never a later superseded row", () => {
  const night = { at: "2026-03-01T22:30:00Z", endAt: "2026-03-02T06:00:00Z" };
  expect(
    latestMobileReading(
      [
        { table: "health_event", id: 1, event: night },
        { table: "health_event", id: 2, event: { ...night, at: "2026-03-02T00:00:00Z" } },
      ],
      [2],
    ),
  ).toEqual(night);
  expect(latestMobileReading([], [])).toBeUndefined();
});

test("sample receipt excludes raw identifiers and picks the latest accepted time", () => {
  const metric = {
    sampledAt: "2026-03-01T21:00:00Z",
    value: 66.2,
    unit: "kg",
    code: "weight",
    externalId: "private",
    sourceApp: "private",
  };
  expect(
    latestMobileReading(
      [
        { table: "metric_sample", id: 2, metric },
        { table: "metric_sample", id: 1, metric: { ...metric, sampledAt: "2026-03-01T08:00:00Z" } },
      ],
      [],
    ),
  ).toEqual({ at: metric.sampledAt, value: 66.2, unit: "kg" });
});
