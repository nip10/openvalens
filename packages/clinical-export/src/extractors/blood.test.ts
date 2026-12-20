import { expect, test } from "bun:test";

import type { ExportBloodRecord } from "../types";
import { mergeLabResults } from "./clinical";

function record(overrides: Partial<ExportBloodRecord>): ExportBloodRecord {
  return {
    recordedAt: "2026-03-01",
    markerKey: "glucose",
    markerName: "Glucose",
    value: 91,
    unit: "mg/dL",
    refRangeLow: null,
    refRangeHigh: null,
    refRangeText: null,
    flag: null,
    ...overrides,
  };
}

test("Labs readings and older panel rows merge newest first (#643)", () => {
  const merged = mergeLabResults(
    [
      record({ recordedAt: "2026-04-02T08:00:00.000Z", value: 97 }),
      record({ recordedAt: "2026-01-10T08:00:00.000Z", value: 88 }),
    ],
    [record({ recordedAt: "2026-02-01", markerKey: "ast", markerName: "AST", value: 35 })],
  );
  expect(merged.map((row) => [row.markerKey, row.value])).toEqual([
    ["glucose", 97],
    ["ast", 35],
    ["glucose", 88],
  ]);
});

test("a panel row repeating a Labs reading on the same day is listed once, as the Labs reading", () => {
  const lab = record({ recordedAt: "2026-03-08T09:30:00.000Z", refRangeLow: 70 });
  const merged = mergeLabResults(
    [lab],
    [
      record({ recordedAt: "2026-03-08", markerKey: "Glucose", flag: "N" }),
      record({ recordedAt: "2026-03-08", value: 92 }),
      record({ recordedAt: "2026-03-09" }),
    ],
  );
  expect(merged).toHaveLength(3);
  expect(merged).toContain(lab);
  expect(merged.filter((row) => row.flag === "N")).toEqual([]);
});
