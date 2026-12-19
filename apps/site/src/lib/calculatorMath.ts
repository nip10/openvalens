/**
 * The arithmetic of the health calculators (#630): HOMA-IR, the three LDL
 * equations, non-HDL and remnant cholesterol, the two lipid ratios, eGFR
 * (CKD-EPI 2021), maximum heart rate and heart-rate zones, and sleep debt.
 * Each function is the published formula and nothing more; the pages
 * (`lib/calculators.ts`, `CalculatorPage.astro`) say where each comes from,
 * and `calculatorMath.test.ts` checks them against worked examples.
 *
 * Kept apart from the page copy so the island (`HealthCalculator.tsx`) bundles
 * only this file and `labUnitMath.ts`. Plain TypeScript: no DOM, no Astro.
 */

// The lipid factors are the lab unit converters' (`labUnits.ts`); restated
// here so the island does not bundle the converters' sources. The test checks
// that they agree.

/** mg/dL per mmol/L of cholesterol (total, HDL, LDL, non-HDL, remnant). */
export const CHOLESTEROL_MG_PER_MMOL = 38.67;
/** mmol/L per mg/dL of triglycerides. */
export const TRIGLYCERIDES_MMOL_PER_MG = 0.0113;
/** mg/dL per mmol/L of glucose. */
export const GLUCOSE_MG_PER_MMOL = 18.016;
/** µmol/L per mg/dL of creatinine. */
export const CREATININE_UMOL_PER_MG = 88.4;

export type LipidUnit = "mg/dL" | "mmol/L";

/** Cholesterol in `unit`, in mg/dL. */
export function cholesterolToMg(value: number, unit: LipidUnit): number {
  return unit === "mg/dL" ? value : value * CHOLESTEROL_MG_PER_MMOL;
}

/** Cholesterol in mg/dL, in `unit`. */
export function cholesterolFromMg(value: number, unit: LipidUnit): number {
  return unit === "mg/dL" ? value : value / CHOLESTEROL_MG_PER_MMOL;
}

/** Triglycerides in `unit`, in mg/dL. */
export function triglyceridesToMg(value: number, unit: LipidUnit): number {
  return unit === "mg/dL" ? value : value / TRIGLYCERIDES_MMOL_PER_MG;
}

// HOMA-IR (Matthews et al., Diabetologia 1985).

/** HOMA-IR's constant with glucose in mmol/L and insulin in µIU/mL. */
export const HOMA_MMOL_CONSTANT = 22.5;
/** The same with glucose in mg/dL: 22.5 × 18, as the mg/dL form is published. */
export const HOMA_MG_CONSTANT = 405;
/** pmol/L per µIU/mL of human insulin (Knopp et al. 2019; Staten et al. 2010). */
export const INSULIN_PMOL_PER_UIU = 6;
/** The older factor some labs and assays still use (from a 1959 standard; Knopp et al.). */
export const INSULIN_PMOL_PER_UIU_LEGACY = 6.945;

export type GlucoseUnit = "mg/dL" | "mmol/L";
export type InsulinUnit = "µIU/mL" | "pmol/L";

/** Insulin in `unit`, in µIU/mL, with the 6.00 factor unless `factor` says otherwise. */
export function insulinToMicroUnits(
  value: number,
  unit: InsulinUnit,
  factor = INSULIN_PMOL_PER_UIU,
): number {
  return unit === "µIU/mL" ? value : value / factor;
}

/** HOMA-IR from fasting glucose and fasting insulin, in whichever units they were measured. */
export function homaIr(
  glucose: number,
  glucoseUnit: GlucoseUnit,
  insulin: number,
  insulinUnit: InsulinUnit,
): number {
  const microUnits = insulinToMicroUnits(insulin, insulinUnit);
  return glucoseUnit === "mmol/L"
    ? (glucose * microUnits) / HOMA_MMOL_CONSTANT
    : (glucose * microUnits) / HOMA_MG_CONSTANT;
}

// LDL cholesterol from the standard lipid panel, all in mg/dL.

/** The highest triglycerides (mg/dL, exclusive) Friedewald and the 180-cell Martin-Hopkins table are used for. */
export const FRIEDEWALD_TG_LIMIT = 400;
/** The highest triglycerides (mg/dL, inclusive) Sampson et al. validated their equation for. */
export const SAMPSON_TG_LIMIT = 800;

/** Friedewald, Levy and Fredrickson (Clin Chem 1972): LDL = TC − HDL − TG/5. */
export function friedewald(total: number, hdl: number, triglycerides: number): number {
  return total - hdl - triglycerides / 5;
}

/**
 * The 180-cell table of Martin et al. (JAMA 2013, Figure 2): the median ratio
 * of triglycerides to VLDL cholesterol, by triglyceride stratum (rows, mg/dL)
 * and non-HDL cholesterol stratum (columns: <100, 100–129, 130–159, 160–189,
 * 190–219, ≥220 mg/dL). Checked cell by cell against the published figure.
 */
export const MARTIN_HOPKINS_TG_STRATA: readonly (readonly [number, number])[] = [
  [7, 49],
  [50, 56],
  [57, 61],
  [62, 66],
  [67, 71],
  [72, 75],
  [76, 79],
  [80, 83],
  [84, 87],
  [88, 92],
  [93, 96],
  [97, 100],
  [101, 105],
  [106, 110],
  [111, 115],
  [116, 120],
  [121, 126],
  [127, 132],
  [133, 138],
  [139, 146],
  [147, 154],
  [155, 163],
  [164, 173],
  [174, 185],
  [186, 201],
  [202, 220],
  [221, 247],
  [248, 292],
  [293, 399],
  [400, 13975],
];
/** The lower bound of each non-HDL cholesterol column, in mg/dL. */
export const MARTIN_HOPKINS_NON_HDL_FROM = [0, 100, 130, 160, 190, 220] as const;
export const MARTIN_HOPKINS_FACTORS: readonly (readonly number[])[] = [
  [3.5, 3.4, 3.3, 3.3, 3.2, 3.1],
  [4.0, 3.9, 3.7, 3.6, 3.6, 3.4],
  [4.3, 4.1, 4.0, 3.9, 3.8, 3.6],
  [4.5, 4.3, 4.1, 4.0, 3.9, 3.9],
  [4.7, 4.4, 4.3, 4.2, 4.1, 3.9],
  [4.8, 4.6, 4.4, 4.2, 4.2, 4.1],
  [4.9, 4.6, 4.5, 4.3, 4.3, 4.2],
  [5.0, 4.8, 4.6, 4.4, 4.3, 4.2],
  [5.1, 4.8, 4.6, 4.5, 4.4, 4.3],
  [5.2, 4.9, 4.7, 4.6, 4.4, 4.3],
  [5.3, 5.0, 4.8, 4.7, 4.5, 4.4],
  [5.4, 5.1, 4.8, 4.7, 4.5, 4.3],
  [5.5, 5.2, 5.0, 4.7, 4.6, 4.5],
  [5.6, 5.3, 5.0, 4.8, 4.6, 4.5],
  [5.7, 5.4, 5.1, 4.9, 4.7, 4.5],
  [5.8, 5.5, 5.2, 5.0, 4.8, 4.6],
  [6.0, 5.5, 5.3, 5.0, 4.8, 4.6],
  [6.1, 5.7, 5.3, 5.1, 4.9, 4.7],
  [6.2, 5.8, 5.4, 5.2, 5.0, 4.7],
  [6.3, 5.9, 5.6, 5.3, 5.0, 4.8],
  [6.5, 6.0, 5.7, 5.4, 5.1, 4.8],
  [6.7, 6.2, 5.8, 5.4, 5.2, 4.9],
  [6.8, 6.3, 5.9, 5.5, 5.3, 5.0],
  [7.0, 6.5, 6.0, 5.7, 5.4, 5.1],
  [7.3, 6.7, 6.2, 5.8, 5.5, 5.2],
  [7.6, 6.9, 6.4, 6.0, 5.6, 5.3],
  [8.0, 7.2, 6.6, 6.2, 5.9, 5.4],
  [8.5, 7.6, 7.0, 6.5, 6.1, 5.6],
  [9.5, 8.3, 7.5, 7.0, 6.5, 5.9],
  [11.9, 10.0, 8.8, 8.1, 7.5, 6.7],
];

/**
 * The factor for a triglyceride and a non-HDL value in mg/dL. The strata are
 * whole numbers, so a value between two (such as 49.6, from a converted
 * mmol/L result) falls in the lower one, as the lab's whole-number result would.
 */
export function martinHopkinsFactor(triglycerides: number, nonHdl: number): number {
  const row = MARTIN_HOPKINS_TG_STRATA.findIndex(([, upper]) => triglycerides < upper + 1);
  const column = MARTIN_HOPKINS_NON_HDL_FROM.findLastIndex((from) => nonHdl >= from);
  const factors = MARTIN_HOPKINS_FACTORS[row === -1 ? MARTIN_HOPKINS_FACTORS.length - 1 : row]!;
  return factors[Math.max(column, 0)]!;
}

/** Martin et al. (JAMA 2013): LDL = non-HDL − TG / factor, the factor from the 180-cell table. */
export function martinHopkins(total: number, hdl: number, triglycerides: number): number {
  const nonHdl = total - hdl;
  return nonHdl - triglycerides / martinHopkinsFactor(triglycerides, nonHdl);
}

/**
 * Sampson et al. (JAMA Cardiology 2020), the NIH equation:
 * LDL = TC/0.948 − HDL/0.971 − (TG/8.56 + TG × non-HDL/2140 − TG²/16100) − 9.44.
 */
export function sampson(total: number, hdl: number, triglycerides: number): number {
  const nonHdl = total - hdl;
  return (
    total / 0.948 -
    hdl / 0.971 -
    (triglycerides / 8.56 + (triglycerides * nonHdl) / 2140 - triglycerides ** 2 / 16100) -
    9.44
  );
}

/** Why an equation gives no result for a panel. */
export type LdlProblem = "tg-limit" | "negative";

export type LdlEstimate = { value: number; problem?: undefined } | { problem: LdlProblem };

export type LdlEstimates = {
  nonHdl: number;
  friedewald: LdlEstimate;
  martinHopkins: LdlEstimate;
  sampson: LdlEstimate;
};

function estimate(value: number, withinLimit: boolean): LdlEstimate {
  if (!withinLimit) return { problem: "tg-limit" };
  return value > 0 ? { value } : { problem: "negative" };
}

/**
 * The three equations side by side for a panel in `unit`, each in `unit`,
 * or the reason one is not given: triglycerides past its limit, or a result
 * below zero.
 */
export function ldlEstimates(
  total: number,
  hdl: number,
  triglycerides: number,
  unit: LipidUnit,
): LdlEstimates {
  const tc = cholesterolToMg(total, unit);
  const h = cholesterolToMg(hdl, unit);
  const tg = triglyceridesToMg(triglycerides, unit);
  const back = (value: number) => cholesterolFromMg(value, unit);
  const within = tg < FRIEDEWALD_TG_LIMIT;
  return {
    nonHdl: back(tc - h),
    friedewald: estimate(back(friedewald(tc, h, tg)), within),
    martinHopkins: estimate(back(martinHopkins(tc, h, tg)), within),
    sampson: estimate(back(sampson(tc, h, tg)), tg <= SAMPSON_TG_LIMIT),
  };
}

// Non-HDL, remnant cholesterol and the ratios: arithmetic on the panel, any unit.

/** Non-HDL cholesterol: total − HDL, in the unit of both. */
export function nonHdl(total: number, hdl: number): number {
  return total - hdl;
}

/** Remnant cholesterol: total − HDL − LDL, in the unit of all three. */
export function remnant(total: number, hdl: number, ldl: number): number {
  return total - hdl - ldl;
}

/** Total cholesterol divided by HDL: the same number in mg/dL or mmol/L. */
export function cholesterolRatio(total: number, hdl: number): number {
  return total / hdl;
}

/**
 * Triglycerides divided by HDL, in mg/dL and in mmol/L. Unlike the total/HDL
 * ratio it depends on the unit, because the two have different factors: the
 * mg/dL ratio is 1 / (0.0113 × 38.67) ≈ 2.29 times the mmol/L one.
 */
export function tgHdlRatio(
  triglycerides: number,
  hdl: number,
  unit: LipidUnit,
): { mg: number; mmol: number } {
  const tgMg = triglyceridesToMg(triglycerides, unit);
  const hdlMg = cholesterolToMg(hdl, unit);
  return {
    mg: tgMg / hdlMg,
    mmol: (tgMg * TRIGLYCERIDES_MMOL_PER_MG) / (hdlMg / CHOLESTEROL_MG_PER_MMOL),
  };
}

/** How many times the mg/dL triglyceride/HDL ratio is the mmol/L one. */
export const TG_HDL_MG_PER_MMOL_RATIO = 1 / (TRIGLYCERIDES_MMOL_PER_MG * CHOLESTEROL_MG_PER_MMOL);

// eGFR: the CKD-EPI 2021 creatinine equation (Inker et al., NEJM 2021).

export type Sex = "female" | "male";
export type CreatinineUnit = "mg/dL" | "µmol/L";

/** The youngest age the equation is for: it was developed in adults. */
export const EGFR_MIN_AGE = 18;

/**
 * eGFR in mL/min/1.73 m² from serum creatinine (mg/dL, IDMS-standardized),
 * age and sex: 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^age
 * (× 1.012 if female), with κ 0.7 and α −0.241 for women, 0.9 and −0.302 for men.
 */
export function ckdEpi2021(creatinineMg: number, age: number, sex: Sex): number {
  const kappa = sex === "female" ? 0.7 : 0.9;
  const alpha = sex === "female" ? -0.241 : -0.302;
  const ratio = creatinineMg / kappa;
  return (
    142 *
    Math.min(ratio, 1) ** alpha *
    Math.max(ratio, 1) ** -1.2 *
    0.9938 ** age *
    (sex === "female" ? 1.012 : 1)
  );
}

/** Creatinine in `unit`, in mg/dL. */
export function creatinineToMg(value: number, unit: CreatinineUnit): number {
  return unit === "mg/dL" ? value : value / CREATININE_UMOL_PER_MG;
}

export const KDIGO_CATEGORIES = ["G1", "G2", "G3a", "G3b", "G4", "G5"] as const;
export type KdigoCategory = (typeof KDIGO_CATEGORIES)[number];

/** The lowest eGFR of each KDIGO GFR category (KDIGO 2024, mL/min/1.73 m²). */
export const KDIGO_FROM: Record<KdigoCategory, number> = {
  G1: 90,
  G2: 60,
  G3a: 45,
  G3b: 30,
  G4: 15,
  G5: 0,
};

/** The KDIGO GFR category of an eGFR, as labs report it: a whole number. */
export function kdigoCategory(egfr: number): KdigoCategory {
  const rounded = Math.round(egfr);
  return KDIGO_CATEGORIES.find((category) => rounded >= KDIGO_FROM[category]) ?? "G5";
}

// Heart rate.

/** The age-based estimate most charts use: 220 − age (Fox and colleagues, 1971). */
export function maxHrFox(age: number): number {
  return 220 - age;
}

/** Tanaka, Monahan and Seals (JACC 2001): 208 − 0.7 × age. */
export function maxHrTanaka(age: number): number {
  return 208 - 0.7 * age;
}

/** The Karvonen method: resting + intensity × (maximum − resting), the heart-rate reserve. */
export function karvonen(maxHr: number, restingHr: number, intensity: number): number {
  return restingHr + intensity * (maxHr - restingHr);
}

/** A plain percentage of the maximum heart rate. */
export function percentOfMax(maxHr: number, intensity: number): number {
  return intensity * maxHr;
}

/** The five 10% bands most watches and charts use, from 50% to 100%. */
export const HR_ZONE_BOUNDS = [0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;

export type HrZone = { from: number; to: number };

/** The five zones in beats per minute, by heart-rate reserve when a resting rate is given. */
export function heartRateZones(maxHr: number, restingHr?: number): HrZone[] {
  const at = (intensity: number) =>
    restingHr === undefined
      ? percentOfMax(maxHr, intensity)
      : karvonen(maxHr, restingHr, intensity);
  return HR_ZONE_BOUNDS.slice(0, -1).map((from, index) => ({
    from: at(from),
    to: at(HR_ZONE_BOUNDS[index + 1]!),
  }));
}

// Sleep debt.

export type SleepDebt = {
  /** Hours short (positive) or over (negative) the target, night by night. */
  nights: number[];
  /** The sum: hours short over the nights, net of the nights over the target. */
  total: number;
  average: number;
};

/** Sleep debt over the nights given: the target times the nights, minus the hours slept. */
export function sleepDebt(targetHours: number, slept: readonly number[]): SleepDebt {
  const nights = slept.map((hours) => targetHours - hours);
  const total = nights.reduce((sum, night) => sum + night, 0);
  const average = slept.reduce((sum, hours) => sum + hours, 0) / Math.max(slept.length, 1);
  return { nights, total, average };
}

/**
 * The values every page's worked example and calculator start with, in both
 * unit systems: one lipid panel for all the cholesterol calculators, so their
 * pages agree with each other.
 */
export const EXAMPLES = {
  glucose: { "mg/dL": 90, "mmol/L": 5 },
  insulin: { "µIU/mL": 10, "pmol/L": 60 },
  total: { "mg/dL": 200, "mmol/L": 5.2 },
  hdl: { "mg/dL": 50, "mmol/L": 1.3 },
  triglycerides: { "mg/dL": 150, "mmol/L": 1.7 },
  ldl: { "mg/dL": 120, "mmol/L": 3.1 },
  creatinine: { "mg/dL": 1, "µmol/L": 88 },
  egfrAge: 50,
  egfrSex: "female" as Sex,
  hrAge: 40,
  restingHr: 60,
  sleepTarget: 8,
  sleepWeek: [7, 6.5, 7.5, 6, 8, 9, 8.5] as readonly number[],
} as const;

/** Hours and minutes from decimal hours: 7.5 → { hours: 7, minutes: 30 }. */
export function hoursMinutes(decimalHours: number): { hours: number; minutes: number } {
  const totalMinutes = Math.round(Math.abs(decimalHours) * 60);
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}
