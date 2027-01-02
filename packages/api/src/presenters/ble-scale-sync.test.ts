import { expect, test } from "bun:test";
import { importBleScaleSyncInput } from "../contracts/ble-scale-sync";
import { parseBleScaleSync, selectedScaleBatches } from "./ble-scale-sync";
import { latestScaleReading } from "./body";

const one = { user: "User A", timestamp: "2026-03-08T12:15:00.000Z", weight: 75.31 };
const rich = { ...one, bodyFatPercent: 18.5, waterPercent: 61, impedance: 501, raw: "discard" };
const lines = (...rows: unknown[]) => rows.map((row) => JSON.stringify(row)).join("\r\n");

test("profile selection, unassigned readings and optional estimates are isolated", () => {
  const file = parseBleScaleSync(
    "\uFEFF" + lines(rich, { ...one, user: "User B", weight: 81 }, { ...one, user: undefined }),
  );
  expect(file.profiles.map((profile) => profile.name)).toEqual(["User A", "User B", null]);
  expect(file.invalid).toBe(0);
  const a = file.profiles[0]!;
  expect([...selectedScaleBatches(a, new Set(), true)]).toEqual([]);
  const selected = new Set([one.timestamp]);
  const weight = { measuredAt: one.timestamp, weightKg: 75.31 };
  expect([...selectedScaleBatches(a, selected, false)]).toEqual([[weight]]);
  const preview = [...selectedScaleBatches(a, selected, true)];
  expect(preview).toEqual([[{ ...weight, bodyFatPercent: 18.5, bodyWaterPercent: 61 }]]);
  expect(JSON.stringify(preview)).not.toMatch(/User|impedance|raw|discard/);
});

test("rejects malformed, unit-ambiguous and out-of-range readings without discarding valid weights", () => {
  const parsed = parseBleScaleSync(
    " \n{\n" +
      lines(
        null,
        [],
        2,
        { ...one, weight: 501 },
        { ...one, weight: "75" },
        { ...one, user: 3 },
        { ...one, timestamp: "2026-02-29T04:00:00.000Z" },
        { ...one, timestamp: "2026-05-01" },
        { ...one, weightUnit: "lb" },
        { ...one, unit: "lb" },
        { ...one, bodyFatPercent: -1, waterPercent: 0 },
      ),
  );
  expect(parsed.invalid).toBe(11);
  const row = parsed.profiles[0]!.readings[0]!;
  expect(row.bodyFatPercent).toBeUndefined();
  expect(row.bodyWaterPercent).toBeUndefined();
  expect(row.weightKg).toBe(75.31);
});

test("duplicates collapse, conflicting instants are excluded, genuine nearby readings remain", () => {
  const file = parseBleScaleSync(
    lines(
      one,
      one,
      { ...one, weight: 71 },
      one,
      { ...one, timestamp: "2026-03-08T12:15:00.001Z" },
      { ...one, timestamp: "2026-03-08T12:15:01.000Z" },
    ),
  );
  expect(file.profiles[0]).toMatchObject({ conflicts: 1, duplicates: 1 });
  expect(file.profiles[0]!.readings.map((row) => row.measuredAt)).toEqual([
    "2026-03-08T12:15:01.000Z",
    "2026-03-08T12:15:00.001Z",
  ]);
});

test("large selections use bounded requests validated by the same strict contract", () => {
  const rows = Array.from({ length: 203 }, (_, i) => ({
    ...one,
    timestamp: new Date(Date.parse(one.timestamp) + i * 1000).toISOString(),
  }));
  const profile = parseBleScaleSync(lines(...rows)).profiles[0]!;
  const selected = new Set(rows.slice(1).map((row) => row.timestamp));
  const batches = [...selectedScaleBatches(profile, selected, false)];
  expect(batches.map((batch) => batch.length)).toEqual([100, 100, 2]);
  for (const readings of batches)
    expect(
      importBleScaleSyncInput.safeParse({
        timeZone: "Europe/Lisbon",
        expectedContext: { userId: "a", organizationId: "b" },
        readings,
      }).success,
    ).toBeTrue();
  expect(() => parseBleScaleSync("{}\n".repeat(10001))).toThrow("SCALE_FILE_TOO_LARGE");
});

test("bridge percentages remain attributed to the bridge on both clients", () => {
  const reading = latestScaleReading(
    [
      {
        date: "2026-03-08",
        weightKg: 75.31,
        estimates: {
          scale: null,
          openValens: null,
          bleScaleSync: { bodyFatPercent: 18.5, bodyWaterPercent: null },
        },
      },
    ],
    "pt-PT",
  );
  expect(reading).toMatchObject({ imported: true, hasOpenValens: false });
  expect(reading?.rows.map((row) => row.scale)).toEqual(["18,5%", "—"]);
});
