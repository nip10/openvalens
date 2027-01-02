import { expect, test } from "bun:test";
import { readScaleEstimates, resolveScaleComposition } from "./scale-composition";

const reading = {
  weightKg: 72.4,
  profile: { gender: 1 as const, ageYears: 35, heightCm: 180 },
  wholeBodyImpedanceOhm: 480,
};

test("a verified scale result and an independent estimate are retained separately", () => {
  const scale = { bodyFatPercent: 17.9, bodyWaterPercent: 58.2 };
  const detail = resolveScaleComposition({ ...reading, scale })!;
  expect(detail.scale).toEqual(scale);
  expect(detail.openValens?.bodyFatPercent).toBeCloseTo(14.89, 1);
  expect(detail.openValens?.basalMetabolicRate).toBeGreaterThan(0);
  expect(detail.selected).toEqual({ bodyFatPercent: "scale", bodyWaterPercent: "scale" });
  expect(detail.unavailable).toBeNull();
  const view = readScaleEstimates({ ...detail, raw: "hidden", profile: reading.profile });
  expect(view).toEqual({
    scale,
    openValens: {
      bodyFatPercent: detail.openValens!.bodyFatPercent,
      bodyWaterPercent: detail.openValens!.bodyWaterPercent,
    },
  });
});

test("per-field fallback never selects invalid measurements or derives a BMI estimate", () => {
  for (const bodyWaterPercent of [NaN, Infinity, -1, 0, 100, 101]) {
    const detail = resolveScaleComposition({
      ...reading,
      scale: { bodyFatPercent: 18, bodyWaterPercent },
    })!;
    expect(detail.scale?.bodyWaterPercent).toBeNull();
    expect(detail.selected).toEqual({ bodyFatPercent: "scale", bodyWaterPercent: "openValens" });
  }
  expect(resolveScaleComposition({ weightKg: 73, profile: reading.profile })).toBeNull();
  expect(resolveScaleComposition({ ...reading, wholeBodyImpedanceOhm: NaN })).toBeNull();
  expect(readScaleEstimates({ version: 2, scale: { bodyFatPercent: 13 } })).toBeUndefined();
});

test("a scale-only reading survives absent or incompatible inputs", () => {
  const scale = { bodyFatPercent: 23 };
  const segmentOnly = {
    weightKg: 82,
    profile: reading.profile,
    scale,
    segments: [{ ohms: 480, kHz: 20 }],
  };
  expect(resolveScaleComposition(segmentOnly)).toMatchObject({
    scale,
    openValens: null,
    unavailable: "no_whole_body_input",
  });
  expect(resolveScaleComposition({ ...reading, scale, profile: undefined })?.unavailable).toBe(
    "missing_profile",
  );
  expect(
    resolveScaleComposition({ ...reading, scale, wholeBodyImpedanceOhm: 1234 })?.unavailable,
  ).toBe("invalid_input");
});
