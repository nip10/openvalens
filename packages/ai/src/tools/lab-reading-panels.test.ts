import { describe, expect, test } from "bun:test";

import type { LabReading } from "@openvalens/labs";

import {
  labPanelFromReadings,
  labPanelsFromReadings,
  labReadingFlag,
  labResultRowsFromReadings,
} from "./lab-reading-panels";
import { buildOutOfRange } from "./out-of-range";

const ORG = "org-1";

function reading(
  code: string,
  sampledAt: string,
  value: number,
  range: { low?: number; high?: number; text?: string } | null,
): LabReading {
  return {
    code: `blood_marker_${code}`,
    displayName: code,
    sampledAt,
    value,
    unit: "ng/mL",
    referenceRange: range
      ? {
          low: range.low ?? null,
          high: range.high ?? null,
          text: range.text ?? null,
          unit: "ng/mL",
        }
      : null,
  };
}

// Two report days, as the Labs screen stores them (#592 review account shape).
const readings: LabReading[] = [
  reading("ferritin", "2026-12-17T09:00:00.000Z", 12, {
    low: 15,
    high: 150,
    text: "15–150",
  }),
  reading("ldl", "2026-12-17T09:00:00.000Z", 98, { high: 100, text: "< 100" }),
  reading("tsh", "2026-12-17T09:00:00.000Z", 1.8, null),
  reading("ferritin", "2026-11-07T09:00:00.000Z", 41, { low: 15, high: 150 }),
];

describe("lab results as panels", () => {
  test("one panel per day with results, newest first", () => {
    const panels = labPanelsFromReadings(ORG, readings, 10);
    expect(panels.map((p) => [p.id, p.date])).toEqual([
      [20261217, "2026-12-17"],
      [20261107, "2026-11-07"],
    ]);
    expect(labPanelsFromReadings(ORG, readings, 1)).toHaveLength(1);
    expect(labPanelsFromReadings(ORG, [], 10)).toEqual([]);
  });

  test("a panel carries each marker's lab range and a flag outside it", () => {
    const panel = labPanelFromReadings(ORG, readings, 20261217)!;
    expect(panel.panel.date).toBe("2026-12-17");
    const ferritin = panel.markers.find((m) => m.testKey === "ferritin")!;
    expect(ferritin).toMatchObject({
      category: "Blood count and iron",
      valueNumeric: 12,
      refRangeLow: 15,
      refRangeHigh: 150,
      refRangeText: "15–150",
      flag: "LOW",
      flaggedBySource: true,
    });
    expect(panel.markers.find((m) => m.testKey === "ldl")!.flag).toBeNull();
    expect(panel.markers.find((m) => m.testKey === "tsh")!.refRangeText).toBeNull();
    expect(labPanelFromReadings(ORG, readings, 20200101)).toBeNull();
  });

  test("flags only values outside the lab's own range", () => {
    expect(labReadingFlag(160, { low: 15, high: 150, text: null, unit: null })).toBe("HIGH");
    expect(labReadingFlag(15, { low: 15, high: 150, text: null, unit: null })).toBeNull();
    expect(labReadingFlag(5, null)).toBeNull();
  });

  test("the out-of-range tool sees a flagged reading", () => {
    const panels = labPanelsFromReadings(ORG, readings, 10).map((p) =>
      labPanelFromReadings(ORG, readings, p.id)!,
    );
    const result = buildOutOfRange(panels, {}, new Date("2026-12-23T00:00:00Z"));
    expect(result).toMatchObject({ status: "ok", flaggedCount: 1 });
  });

  test("history rows filter by day range and marker key", () => {
    const all = labResultRowsFromReadings(ORG, readings, {
      from: "2026-01-01",
      to: "2026-12-31",
    });
    expect(all.map((r) => [r.date, r.testKey])).toEqual([
      // Report order: lipids, then blood count and iron, then thyroid.
      ["2026-12-17", "ldl"],
      ["2026-12-17", "ferritin"],
      ["2026-12-17", "tsh"],
      ["2026-11-07", "ferritin"],
    ]);
    const ferritin = labResultRowsFromReadings(ORG, readings, {
      from: "2026-01-01",
      to: "2026-12-31",
      marker: "blood_marker_Ferritin",
    });
    expect(ferritin.map((r) => r.date)).toEqual(["2026-12-17", "2026-11-07"]);
    expect(
      labResultRowsFromReadings(ORG, readings, {
        from: "2026-12-01",
        to: "2026-12-31",
      }),
    ).toHaveLength(3);
  });
});
