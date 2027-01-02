import { createAppI18n } from "@openvalens/i18n";
import { englishI18n, inEnglish } from "@openvalens/i18n/testing";
import { describe, expect, test } from "bun:test";

import {
  evenAxisTicks,
  formatKg,
  formatKgDelta,
  latestScaleReading,
  summarizeDailyWeights,
  weightSourceLabel,
} from "./body";

test("scale comparison keeps a single reading, including unavailable estimates", () => {
  const marker = {
    date: "2026-03-10",
    weightKg: 73,
    estimates: { scale: { bodyFatPercent: 21.4, bodyWaterPercent: 55 }, openValens: null },
  };
  const both = {
    ...marker,
    date: "2026-03-09",
    estimates: { ...marker.estimates, openValens: { bodyFatPercent: 22, bodyWaterPercent: 54.3 } },
  };
  expect(latestScaleReading([{ date: "2026-03-11", weightKg: 73 }], "en")).toBeNull();
  const latest = latestScaleReading([marker, both], "pt-PT")!;
  expect(latest.rows.map((r) => [r.scale, r.openValens])).toEqual([
    ["21,4%", "—"],
    ["55,0%", "—"],
  ]);
  expect(latest.hasOpenValens).toBe(false);
  expect(latestScaleReading([both], "en")!.rows.map((r) => [r.scale, r.openValens])).toEqual([
    ["21.4%", "22.0%"],
    ["55.0%", "54.3%"],
  ]);
});

describe("evenAxisTicks", () => {
  test("a round step with even gaps", () => {
    expect(evenAxisTicks(64.6, 70.4)).toEqual([64, 66, 68, 70, 72]);
    expect(evenAxisTicks(66.2, 69.8)).toEqual([66, 68, 70]);
    expect(evenAxisTicks(65.1, 69.4, 3)).toEqual([65, 67.5, 70]);
  });

  test("every gap is the same and the range is covered", () => {
    const ticks = evenAxisTicks(140.2, 156.9);
    const gaps = ticks.slice(1).map((tick, index) => Math.round((tick - ticks[index]!) * 100));
    expect(new Set(gaps).size).toBe(1);
    expect(ticks[0]).toBeLessThanOrEqual(140.2);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(156.9);
  });

  test("no ticks for an empty range", () => {
    expect(evenAxisTicks(Infinity, -Infinity)).toEqual([]);
  });
});

const row = (date: string, weightKg: number, source = "auto") => ({ date, weightKg, source });

describe("body presenter", () => {
  test("latest, 7- and 30-day change, and an oldest-first series", () => {
    const summary = summarizeDailyWeights([
      row("2026-10-01", 72.4),
      row("2026-09-28", 72.9),
      row("2026-09-24", 73.0),
      row("2026-09-01", 74.1, "manual"),
    ]);
    expect(summary.latest).toEqual({ date: "2026-10-01", weightKg: 72.4, source: "auto" });
    // 7 days back is 2026-09-24 (the nearest day on or before it).
    expect(summary.change7d).toBeCloseTo(-0.6);
    // 30 days back is 2026-09-01.
    expect(summary.change30d).toBeCloseTo(-1.7);
    expect(summary.series.map((p) => p.date)).toEqual([
      "2026-09-01",
      "2026-09-24",
      "2026-09-28",
      "2026-10-01",
    ]);
  });

  test("no comparison point means no change, and empty input is empty", () => {
    expect(summarizeDailyWeights([row("2026-10-01", 72.4)]).change7d).toBeNull();
    expect(summarizeDailyWeights([])).toEqual({
      latest: null,
      change7d: null,
      change30d: null,
      series: [],
    });
  });

  test("formatting: one decimal, explicit sign, sources in plain words", () => {
    expect(formatKg(72.44)).toBe("72.4 kg");
    expect(formatKgDelta(englishI18n, -0.6)).toBe("−0.6 kg");
    expect(formatKgDelta(englishI18n, 0.25)).toBe("+0.3 kg");
    expect(formatKgDelta(englishI18n, 0.01)).toBe("No change");
    expect(inEnglish(weightSourceLabel("auto"))).toBe("Synced");
    expect(inEnglish(weightSourceLabel("manual"))).toBe("Manual");
    expect(inEnglish(weightSourceLabel("override"))).toBe("Override");
  });

  test("weights follow the app language", () => {
    expect(formatKg(66.62, null, "pt-PT")).toBe("66,6 kg");
    expect(formatKgDelta(createAppI18n("pt-PT"), -0.14)).toBe("−0,1 kg");
  });

  test("imperial weight: real kg→lb conversion, canonical record unchanged", () => {
    const imperial = { units: "imperial" as const, locale: "en-US" as const };
    expect(formatKg(100, imperial)).toBe("220.5 lb");
    expect(formatKg(72.44, imperial)).toBe("159.7 lb");
    expect(formatKg(100, { units: "metric", locale: "en-US" })).toBe("100.0 kg");
    // Presentation never mutates the stored kilograms.
    const summary = summarizeDailyWeights([row("2026-10-01", 100)]);
    expect(summary.latest?.weightKg).toBe(100);
    expect(summary.series[0]?.weightKg).toBe(100);
  });

  test("imperial deltas: sign, magnitude, and no negative zero", () => {
    const imperial = { units: "imperial" as const, locale: "en-US" as const };
    expect(formatKgDelta(englishI18n, -1, imperial)).toBe("−2.2 lb");
    expect(formatKgDelta(englishI18n, 1, imperial)).toBe("+2.2 lb");
    expect(formatKgDelta(englishI18n, 0, imperial)).toBe("No change");
    expect(formatKgDelta(englishI18n, -0, imperial)).toBe("No change");
    expect(formatKgDelta(englishI18n, 0.01, imperial)).toBe("No change");
    expect(formatKgDelta(englishI18n, 0.25, { units: "metric", locale: "en-US" })).toBe("+0.3 kg");
  });
});
