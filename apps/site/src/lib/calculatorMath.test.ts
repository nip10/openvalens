/**
 * The health calculators' formulas (#630) against worked examples: each
 * expected value is computed by hand from the published equation (the working
 * is in the comment), or is a figure the source itself prints.
 */
import { describe, expect, test } from "bun:test";

import {
  CHOLESTEROL_MG_PER_MMOL,
  CREATININE_UMOL_PER_MG,
  GLUCOSE_MG_PER_MMOL,
  TRIGLYCERIDES_MMOL_PER_MG,
  cholesterolRatio,
  ckdEpi2021,
  creatinineToMg,
  friedewald,
  heartRateZones,
  homaIr,
  hoursMinutes,
  insulinToMicroUnits,
  INSULIN_PMOL_PER_UIU_LEGACY,
  karvonen,
  kdigoCategory,
  ldlEstimates,
  MARTIN_HOPKINS_FACTORS,
  MARTIN_HOPKINS_TG_STRATA,
  martinHopkins,
  martinHopkinsFactor,
  maxHrFox,
  maxHrTanaka,
  nonHdl,
  remnant,
  sampson,
  sleepDebt,
  TG_HDL_MG_PER_MMOL_RATIO,
  tgHdlRatio,
} from "./calculatorMath";
import {
  CHOLESTEROL_MG_DL_PER_MMOL_L,
  CREATININE_UMOL_L_PER_MG_DL,
  GLUCOSE_MG_DL_PER_MMOL_L,
  TRIGLYCERIDES_MMOL_L_PER_MG_DL,
} from "./labUnits";

describe("the factors", () => {
  test("are the lab unit converters' factors", () => {
    expect(CHOLESTEROL_MG_PER_MMOL).toBe(CHOLESTEROL_MG_DL_PER_MMOL_L);
    expect(TRIGLYCERIDES_MMOL_PER_MG).toBe(TRIGLYCERIDES_MMOL_L_PER_MG_DL);
    expect(GLUCOSE_MG_PER_MMOL).toBe(GLUCOSE_MG_DL_PER_MMOL_L);
    expect(CREATININE_UMOL_PER_MG).toBe(CREATININE_UMOL_L_PER_MG_DL);
  });
});

describe("HOMA-IR (Matthews 1985)", () => {
  test("glucose in mmol/L × insulin in µIU/mL ÷ 22.5", () => {
    // 5.0 × 10 / 22.5 = 2.222…
    expect(homaIr(5, "mmol/L", 10, "µIU/mL")).toBeCloseTo(2.2222, 4);
    // Matthews' own reference point: 4.5 mmol/L and 5 µU/mL give 1.
    expect(homaIr(4.5, "mmol/L", 5, "µIU/mL")).toBeCloseTo(1, 10);
  });

  test("glucose in mg/dL ÷ 405, the same within rounding", () => {
    // 90 × 10 / 405 = 2.222…
    expect(homaIr(90, "mg/dL", 10, "µIU/mL")).toBeCloseTo(2.2222, 4);
    const mmol = homaIr(5.5, "mmol/L", 12, "µIU/mL");
    const mg = homaIr(5.5 * GLUCOSE_MG_PER_MMOL, "mg/dL", 12, "µIU/mL");
    expect(Math.abs(mmol - mg) / mmol).toBeLessThan(0.001);
  });

  test("insulin in pmol/L converts with 6.00 (Knopp et al.), not 6.945", () => {
    expect(insulinToMicroUnits(60, "pmol/L")).toBe(10);
    expect(homaIr(5, "mmol/L", 60, "pmol/L")).toBeCloseTo(homaIr(5, "mmol/L", 10, "µIU/mL"), 10);
    // The older factor reads the same pmol/L result about 14% lower in µIU/mL.
    expect(insulinToMicroUnits(60, "pmol/L", INSULIN_PMOL_PER_UIU_LEGACY)).toBeCloseTo(8.639, 3);
  });
});

describe("LDL equations", () => {
  test("Friedewald: TC − HDL − TG/5", () => {
    expect(friedewald(200, 50, 150)).toBe(120);
    expect(friedewald(180, 60, 100)).toBe(100);
  });

  test("the 180-cell table is 30 strata of 6, from Martin et al. Figure 2", () => {
    expect(MARTIN_HOPKINS_TG_STRATA).toHaveLength(30);
    expect(MARTIN_HOPKINS_FACTORS).toHaveLength(30);
    for (const row of MARTIN_HOPKINS_FACTORS) expect(row).toHaveLength(6);
    // Corners and a middle cell, as printed.
    expect(MARTIN_HOPKINS_FACTORS[0]).toEqual([3.5, 3.4, 3.3, 3.3, 3.2, 3.1]);
    expect(MARTIN_HOPKINS_FACTORS[29]).toEqual([11.9, 10.0, 8.8, 8.1, 7.5, 6.7]);
    expect(MARTIN_HOPKINS_FACTORS[20]).toEqual([6.5, 6.0, 5.7, 5.4, 5.1, 4.8]);
    // The strata run without gaps from 7 to 13 975 mg/dL.
    for (let i = 1; i < 30; i++) {
      expect(MARTIN_HOPKINS_TG_STRATA[i]![0]).toBe(MARTIN_HOPKINS_TG_STRATA[i - 1]![1] + 1);
    }
  });

  test("Martin-Hopkins picks the cell by triglycerides and non-HDL", () => {
    expect(martinHopkinsFactor(150, 150)).toBe(5.7); // 147–154, 130–159
    expect(martinHopkinsFactor(49, 99)).toBe(3.5);
    expect(martinHopkinsFactor(49.6, 99.9)).toBe(3.5);
    expect(martinHopkinsFactor(50, 100)).toBe(3.9);
    expect(martinHopkinsFactor(399, 220)).toBe(5.9);
    expect(martinHopkinsFactor(5, 50)).toBe(3.5);
    // 200/50/150: non-HDL 150, factor 5.7, 150 − 150/5.7 = 123.68
    expect(martinHopkins(200, 50, 150)).toBeCloseTo(123.684, 3);
    // 160/40/300: non-HDL 120, row 293–399, column 100–129: 8.3; 120 − 300/8.3 = 83.86
    expect(martinHopkins(160, 40, 300)).toBeCloseTo(83.855, 3);
  });

  test("Sampson (NIH): TC/0.948 − HDL/0.971 − (TG/8.56 + TG×non-HDL/2140 − TG²/16100) − 9.44", () => {
    // 210.970 − 51.493 − (17.523 + 10.514 − 1.398) − 9.44 = 123.397
    expect(sampson(200, 50, 150)).toBeCloseTo(123.397, 2);
    // 168.776 − 41.195 − (35.047 + 16.822 − 5.590) − 9.44 = 71.862
    expect(sampson(160, 40, 300)).toBeCloseTo(71.862, 2);
  });

  test("side by side, with each equation's triglyceride limit", () => {
    const panel = ldlEstimates(200, 50, 150, "mg/dL");
    expect(panel.nonHdl).toBe(150);
    expect(panel.friedewald).toEqual({ value: 120 });
    const high = ldlEstimates(220, 40, 500, "mg/dL");
    expect(high.friedewald).toEqual({ problem: "tg-limit" });
    expect(high.martinHopkins).toEqual({ problem: "tg-limit" });
    expect("value" in high.sampson).toBe(true);
    expect(ldlEstimates(220, 40, 900, "mg/dL").sampson).toEqual({ problem: "tg-limit" });
    expect(ldlEstimates(100, 90, 200, "mg/dL").friedewald).toEqual({ problem: "negative" });
  });

  test("a panel in mmol/L gives the same LDL as the panel in mg/dL", () => {
    const mmol = ldlEstimates(5.2, 1.3, 1.7, "mmol/L");
    const mg = ldlEstimates(
      5.2 * CHOLESTEROL_MG_PER_MMOL,
      1.3 * CHOLESTEROL_MG_PER_MMOL,
      1.7 / TRIGLYCERIDES_MMOL_PER_MG,
      "mg/dL",
    );
    for (const key of ["friedewald", "martinHopkins", "sampson"] as const) {
      const a = mmol[key];
      const b = mg[key];
      if (!("value" in a) || !("value" in b) || a.value === undefined || b.value === undefined)
        throw new Error(key);
      expect(a.value * CHOLESTEROL_MG_PER_MMOL).toBeCloseTo(b.value, 6);
    }
    // Friedewald in mmol/L divides triglycerides by 5 × 38.67 × 0.0113 ≈ 2.185.
    const { friedewald: f } = mmol;
    expect("value" in f && f.value).toBeCloseTo(5.2 - 1.3 - 1.7 / 2.1849, 3);
  });
});

describe("non-HDL, remnant and the ratios", () => {
  test("arithmetic on the panel", () => {
    expect(nonHdl(200, 50)).toBe(150);
    expect(nonHdl(5.2, 1.3)).toBeCloseTo(3.9, 10);
    expect(remnant(200, 50, 120)).toBe(30);
    expect(remnant(5.2, 1.3, 3.2)).toBeCloseTo(0.7, 10);
    expect(cholesterolRatio(200, 50)).toBe(4);
    expect(cholesterolRatio(5.2, 1.3)).toBeCloseTo(4, 10);
  });

  test("triglycerides/HDL depends on the unit: the mg/dL ratio is about 2.29 times the mmol/L one", () => {
    expect(TG_HDL_MG_PER_MMOL_RATIO).toBeCloseTo(2.2885, 4);
    const ratio = tgHdlRatio(150, 50, "mg/dL");
    expect(ratio.mg).toBe(3);
    expect(ratio.mmol).toBeCloseTo(3 / 2.2885, 3);
    const fromMmol = tgHdlRatio(1.7, 1.3, "mmol/L");
    expect(fromMmol.mmol).toBeCloseTo(1.7 / 1.3, 10);
    expect(fromMmol.mg).toBeCloseTo((1.7 / 1.3) * TG_HDL_MG_PER_MMOL_RATIO, 10);
  });
});

describe("eGFR, CKD-EPI 2021 (Inker et al. 2021)", () => {
  test("a woman of 50 with creatinine 1.0 mg/dL: 142 × (1/0.7)^−1.2 × 0.9938^50 × 1.012 ≈ 69", () => {
    expect(ckdEpi2021(1, 50, "female")).toBeCloseTo(68.6, 1);
  });

  test("a man of 50 with creatinine 1.0 mg/dL: 142 × (1/0.9)^−1.2 × 0.9938^50 ≈ 92", () => {
    expect(ckdEpi2021(1, 50, "male")).toBeCloseTo(91.7, 1);
  });

  test("below κ the α exponent applies, and at κ both terms are 1", () => {
    // At Scr = κ: 142 × 0.9938^age (× 1.012).
    expect(ckdEpi2021(0.9, 40, "male")).toBeCloseTo(142 * 0.9938 ** 40, 10);
    expect(ckdEpi2021(0.7, 40, "female")).toBeCloseTo(142 * 0.9938 ** 40 * 1.012, 10);
    // A man of 30 with 0.7 mg/dL: 142 × (0.7/0.9)^−0.302 × 0.9938^30 = 142 × 1.0789 × 0.8298 ≈ 127.1
    expect(ckdEpi2021(0.7, 30, "male")).toBeCloseTo(127.1, 1);
  });

  test("creatinine in µmol/L divides by 88.4", () => {
    expect(creatinineToMg(88.4, "µmol/L")).toBe(1);
    expect(ckdEpi2021(creatinineToMg(88.4, "µmol/L"), 50, "female")).toBeCloseTo(68.6, 1);
  });

  test("KDIGO categories by the rounded eGFR", () => {
    expect(kdigoCategory(120)).toBe("G1");
    expect(kdigoCategory(89.6)).toBe("G1");
    expect(kdigoCategory(89.4)).toBe("G2");
    expect(kdigoCategory(60)).toBe("G2");
    expect(kdigoCategory(59)).toBe("G3a");
    expect(kdigoCategory(45)).toBe("G3a");
    expect(kdigoCategory(44)).toBe("G3b");
    expect(kdigoCategory(30)).toBe("G3b");
    expect(kdigoCategory(29)).toBe("G4");
    expect(kdigoCategory(15)).toBe("G4");
    expect(kdigoCategory(14)).toBe("G5");
  });
});

describe("heart rate", () => {
  test("220 − age and 208 − 0.7 × age, which meet at 40", () => {
    expect(maxHrFox(40)).toBe(180);
    expect(maxHrTanaka(40)).toBe(180);
    expect(maxHrFox(20)).toBe(200);
    expect(maxHrTanaka(20)).toBe(194);
    expect(maxHrFox(60)).toBe(160);
    expect(maxHrTanaka(60)).toBe(166);
  });

  test("Karvonen: resting + intensity × reserve", () => {
    // Max 180, resting 60: reserve 120; 70% → 60 + 84 = 144.
    expect(karvonen(180, 60, 0.7)).toBe(144);
    const zones = heartRateZones(180, 60);
    expect(zones).toHaveLength(5);
    expect(zones[0]).toEqual({ from: 120, to: 132 });
    expect(zones[4]).toEqual({ from: 168, to: 180 });
  });

  test("without a resting rate the zones are percentages of the maximum", () => {
    const zones = heartRateZones(180);
    expect(zones[0]).toEqual({ from: 90, to: 108 });
    expect(zones[4]!.to).toBe(180);
  });
});

describe("sleep debt", () => {
  test("the target times the nights, minus the hours slept", () => {
    const week = sleepDebt(8, [7, 6.5, 7.5, 6, 8, 9, 8.5]);
    expect(week.nights).toEqual([1, 1.5, 0.5, 2, 0, -1, -0.5]);
    expect(week.total).toBe(3.5);
    expect(week.average).toBeCloseTo(52.5 / 7, 10);
  });

  test("hours and minutes", () => {
    expect(hoursMinutes(3.5)).toEqual({ hours: 3, minutes: 30 });
    expect(hoursMinutes(-1.25)).toEqual({ hours: 1, minutes: 15 });
    expect(hoursMinutes(7.999)).toEqual({ hours: 8, minutes: 0 });
  });
});
