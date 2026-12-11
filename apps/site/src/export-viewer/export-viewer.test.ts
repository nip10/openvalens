/**
 * The health export viewer's readers (#596), on synthetic exports
 * (`scripts/fixtures/synthetic-exports.ts`) whose daily totals are known.
 */
import { describe, expect, test } from "bun:test";

import {
  APPLE_HEAD,
  APPLE_START,
  APPLE_TAIL,
  appleDay,
  dayAfter,
  HC_START,
  syntheticAppleXml,
  syntheticAppleZip,
  syntheticHealthConnectDb,
  syntheticHealthConnectZip,
  zipArchive,
} from "../../scripts/fixtures/synthetic-exports";
import { parseAppleDate, workoutName } from "./apple";
import type { DayRow, ExportSummary } from "./model";
import { openExport } from "./open-export";
import { openDatabase } from "./sqlite";
import { chartPoints, granularityFor, presetRange, summarize, toCsv } from "./view";
import { attribute, decodeEntities, StartTagScanner } from "./xml";
import { listZipEntries } from "./zip";

const blob = (data: Uint8Array | string) =>
  new Blob([typeof data === "string" ? data : new Uint8Array(data)]);

function day(summary: ExportSummary, date: string): DayRow {
  const row = summary.days.find((candidate) => candidate.date === date);
  if (!row) throw new Error(`no row for ${date}`);
  return row;
}

describe("StartTagScanner", () => {
  test("reads start tags across any chunking, skipping the doctype subset, comments and end tags", () => {
    const xml = syntheticAppleXml(3);
    const whole: string[] = [];
    const scanner = new StartTagScanner((tag) => whole.push(tag));
    scanner.push(xml);
    scanner.end();
    expect(whole[0]).toStartWith("HealthData ");
    expect(whole.some((tag) => tag.startsWith("!") || tag.startsWith("?"))).toBe(false);
    for (const size of [1, 7, 64, 1000]) {
      const tags: string[] = [];
      const chunked = new StartTagScanner((tag) => tags.push(tag));
      for (let at = 0; at < xml.length; at += size) chunked.push(xml.slice(at, at + size));
      chunked.end();
      expect(tags).toEqual(whole);
    }
  });

  test("a > inside a quoted value does not end the tag", () => {
    const tags: string[] = [];
    const scanner = new StartTagScanner((tag) => tags.push(tag));
    scanner.push('<a x="1 > 0" y="2"/><b/>');
    scanner.end();
    expect(tags).toEqual(['a x="1 > 0" y="2"/', "b/"]);
  });

  test("a file cut off inside a tag is reported", () => {
    const scanner = new StartTagScanner(() => {});
    scanner.push('<HealthData><Record type="x" value=');
    expect(() => scanner.end()).toThrow("may be incomplete");
  });

  test("attribute() matches whole names only, and entities decode", () => {
    const tag = 'Record type="T" sourceVersion="17" value="5" sourceName="A &amp; B&#39;s"';
    expect(attribute(tag, "value")).toBe("5");
    expect(attribute(tag, "Version")).toBeUndefined();
    expect(attribute(tag, "missing")).toBeUndefined();
    expect(decodeEntities(attribute(tag, "sourceName")!)).toBe("A & B's");
  });
});

test("parseAppleDate keeps the local day and the real instant", () => {
  expect(parseAppleDate("2026-01-15 23:30:00 +0100")).toEqual({
    wall: Date.UTC(2026, 0, 15, 23, 30),
    epoch: Date.UTC(2026, 0, 15, 22, 30),
  });
  expect(parseAppleDate("2026-01-15 08:00:00 -0530")!.epoch).toBe(Date.UTC(2026, 0, 15, 13, 30));
  expect(workoutName("HKWorkoutActivityTypeTraditionalStrengthTraining")).toBe(
    "Traditional strength training",
  );
  expect(workoutName("HKWorkoutActivityTypeHighIntensityIntervalTraining")).toBe(
    "High intensity interval training",
  );
});

function expectAppleTotals(summary: ExportSummary, days: number) {
  expect(summary.format).toBe("apple-health");
  expect(summary.days).toHaveLength(days);
  expect(summary.sources).toEqual(["Alex & Sam's iPhone", "Alex's Apple Watch"]);
  for (let i = 0; i < days; i++) {
    const row = day(summary, dayAfter(APPLE_START, i));
    // The larger source per day, never phone + watch.
    expect(row.steps).toBe(Math.max(3 * (1000 + 10 * i), 4000));
    expect(row.averageHeartRate).toBe(70);
    expect(row.restingHeartRate).toBe(55 + (i % 5));
    // Apple's Activity summary when present (even days), else the larger source.
    expect(row.activeEnergyKcal).toBeCloseTo(i % 2 === 0 ? 320 : 300, 6);
    // Watch: 7.5 h asleep (in bed and awake not counted); phone 6.5 h; the night counts toward the morning.
    expect(row.sleepMinutes).toBe(i === 0 ? undefined : 450);
    expect(row.workouts).toBe(i % 3 === 0 ? 1 : undefined);
    expect(row.workoutMinutes).toBe(i % 3 === 0 ? 30.5 : undefined);
    if (i % 7 === 0) expect(row.weightKg).toBeCloseTo(i === 14 ? 80 : 80 - i * 0.05, 3);
    else expect(row.weightKg).toBeUndefined();
  }
  expect(summary.workouts.every((workout) => workout.type === "Running")).toBe(true);
}

describe("openExport: Apple Health", () => {
  test("export.xml", async () => {
    const progress: number[] = [];
    const summary = await openExport(blob(syntheticAppleXml(40)), openDatabase, (p) =>
      progress.push(p.done),
    );
    expectAppleTotals(summary, 40);
    expect(progress.at(-1)).toBeGreaterThan(0);
  });

  test("export.zip, plain and ZIP64", async () => {
    expectAppleTotals(await openExport(blob(syntheticAppleZip(40)), openDatabase), 40);
    expectAppleTotals(
      await openExport(blob(syntheticAppleZip(40, { zip64: true })), openDatabase),
      40,
    );
  });

  test("ZIP64 central directory entries carry 64-bit sizes and offsets", async () => {
    const entries = await listZipEntries(blob(syntheticAppleZip(2, { zip64: true })));
    expect(entries.map((entry) => entry.name)).toEqual([
      "apple_health_export/export_cda.xml",
      "apple_health_export/workout-routes/route_2026-01-01_6.30pm.gpx",
      "apple_health_export/export.xml",
    ]);
    expect(entries[2]!.uncompressedSize).toBe(
      new TextEncoder().encode(syntheticAppleXml(2)).length,
    );
    expect(entries[2]!.localHeaderOffset).toBeGreaterThan(0);
  });

  test("a localised export file name is still found", async () => {
    const zip = zipArchive([
      {
        name: "apple_health_export/exportación.xml",
        data: new TextEncoder().encode(syntheticAppleXml(3)),
      },
    ]);
    expect((await openExport(blob(zip), openDatabase)).days).toHaveLength(3);
  });

  test("a truncated export is refused, other files say what they are not", async () => {
    const truncated = APPLE_HEAD + appleDay(0) + appleDay(1).slice(0, 200);
    await expect(openExport(blob(truncated), openDatabase)).rejects.toThrow("incomplete");
    await expect(openExport(blob("hello"), openDatabase)).rejects.toThrow(
      "not an Apple Health or Health Connect export",
    );
    await expect(openExport(blob("<html><body/></html>"), openDatabase)).rejects.toThrow(
      "does not look like an Apple Health export",
    );
    const other = zipArchive([{ name: "photo.jpg", data: new Uint8Array([1, 2, 3]) }]);
    await expect(openExport(blob(other), openDatabase)).rejects.toThrow("no Apple Health");
    expect(APPLE_TAIL).toContain("HealthData");
  });
});

function expectHealthConnectTotals(summary: ExportSummary, days: number) {
  expect(summary.format).toBe("health-connect");
  expect(summary.days).toHaveLength(days);
  expect(summary.sources).toEqual(["Example Phone", "Example Watch"]);
  expect(summary.notes).toEqual([]);
  for (let i = 0; i < days; i++) {
    const row = day(summary, dayAfter(HC_START, i));
    expect(row.steps).toBe(3000);
    expect(row.activeEnergyKcal).toBe(200);
    expect(row.averageHeartRate).toBe(70);
    expect(row.restingHeartRate).toBe(58);
    expect(row.weightKg).toBe(i % 5 === 0 ? 72.5 : undefined);
    expect(row.sleepMinutes).toBe(i === 0 ? undefined : 450);
    expect(row.workoutMinutes).toBe(i % 2 === 0 ? 45 : undefined);
  }
  expect(new Set(summary.workouts.map((workout) => workout.type))).toEqual(new Set(["Running"]));
}

describe("openExport: Health Connect", () => {
  test("the ZIP and the bare database", async () => {
    expectHealthConnectTotals(
      await openExport(blob(syntheticHealthConnectZip(10)), openDatabase),
      10,
    );
    expectHealthConnectTotals(
      await openExport(blob(syntheticHealthConnectDb(10)), openDatabase),
      10,
    );
  });

  test("a SQLite file that is not Health Connect is refused", async () => {
    const { Database } = await import("bun:sqlite");
    const db = new Database(":memory:");
    db.run("CREATE TABLE notes (id INTEGER, body TEXT)");
    const bytes = new Uint8Array(db.serialize());
    db.close();
    await expect(openExport(blob(bytes), openDatabase)).rejects.toThrow("not a Health Connect");
  });
});

describe("view", () => {
  test("summary, presets, chart points and CSV of a range", async () => {
    const summary = await openExport(blob(syntheticAppleXml(40)), openDatabase);
    const range = presetRange(summary, 7);
    expect(range).toEqual({ from: dayAfter(APPLE_START, 33), to: dayAfter(APPLE_START, 39) });
    expect(presetRange(summary, 0)).toEqual({ from: APPLE_START, to: dayAfter(APPLE_START, 39) });
    expect(presetRange(summary, 365).from).toBe(APPLE_START);

    const stats = summarize(summary, range);
    expect(stats.days).toBe(7);
    expect(stats.averageSleepMinutes).toBe(450);
    expect(stats.workouts).toBe(3); // days 33, 36 and 39
    expect(stats.workoutTypes).toEqual([{ type: "Running", count: 3, minutes: 91.5 }]);
    expect(stats.latestWeightKg).toBeCloseTo(80 - 35 * 0.05, 6);

    expect(granularityFor(range)).toBe("day");
    expect(granularityFor({ from: "2025-01-01", to: "2025-12-31" })).toBe("week");
    expect(granularityFor({ from: "2020-01-01", to: "2025-12-31" })).toBe("month");
    const weekly = chartPoints(summary.days, "restingHeartRate", "week");
    expect(weekly[0]!.start).toBe("2025-12-29"); // the Monday of 2026-01-01's week
    expect(chartPoints(summary.days, "weightKg", "month")).toHaveLength(2);

    const csv = toCsv(summary.days.slice(0, 2));
    expect(csv.split("\n")[0]).toBe(
      "date,steps,active_energy_kcal,resting_heart_rate_bpm,average_heart_rate_bpm,sleep_minutes,weight_kg,workouts,workout_minutes",
    );
    expect(csv.split("\n")[1]).toBe("2026-01-01,4000,320,55,70,,80,1,30.5");
    expect(csv.split("\n")[2]).toBe("2026-01-02,4000,300,56,70,450,,,");
  });
});
