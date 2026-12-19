/**
 * The health calculators in English (#630): the `/tools` hub and one page per
 * calculator, rendered by `ToolsHub.astro` and `CalculatorPage.astro`.
 * Numbers come from `lib/calculatorMath.ts` through `n`, so the copy, the
 * tables and the calculator always agree. No result is called good or bad,
 * and no cut-off is given as advice: each page says what the formula is, when
 * it does not apply, and that a doctor reads the result with everything else.
 */
import type { CalculatorsCopy } from "../calculators";
import {
  CHOLESTEROL_MG_PER_MMOL as CHOL,
  ckdEpi2021,
  EXAMPLES,
  homaIr,
  INSULIN_PMOL_PER_UIU_LEGACY as LEGACY,
  ldlEstimates,
  type LdlEstimate,
  maxHrFox,
  maxHrTanaka,
  karvonen,
  sleepDebt,
  TG_HDL_MG_PER_MMOL_RATIO as TG_HDL_FACTOR,
  tgHdlRatio,
  TRIGLYCERIDES_MMOL_PER_MG as TG,
} from "../../lib/calculatorMath";

const converter = (slug: string, text: string) => `<a href="/tools/lab-units/${slug}">${text}</a>`;
const calc = (slug: string, text: string) => `<a href="/tools/${slug}">${text}</a>`;

/** An LDL estimate's value; the examples below are all within the equations' limits. */
const value = (estimate: LdlEstimate) =>
  "value" in estimate && estimate.value !== undefined ? estimate.value : Number.NaN;
const PANEL_MG = ldlEstimates(200, 50, 150, "mg/dL");
const PANEL_MMOL = ldlEstimates(5.2, 1.3, 1.7, "mmol/L");
const HIGH_TG = ldlEstimates(160, 40, 300, "mg/dL");
const HOMA = homaIr(5, "mmol/L", 10, "µIU/mL");
const HOMA_LEGACY = homaIr(5, "mmol/L", 60 / LEGACY, "µIU/mL");
const EGFR_F = ckdEpi2021(1, 50, "female");
const EGFR_M = ckdEpi2021(1, 50, "male");
const WEEK = sleepDebt(EXAMPLES.sleepTarget, EXAMPLES.sleepWeek);

// The lab marker guides (#645) each calculator links first.
const NON_HDL = {
  href: "/learn/labs/non-hdl-cholesterol",
  text: "Non-HDL cholesterol: how it's calculated",
};
const APOB = { href: "/learn/labs/apob-vs-ldl-cholesterol", text: "ApoB vs LDL cholesterol" };
const TG_HDL = {
  href: "/learn/labs/triglyceride-hdl-ratio",
  text: "Triglyceride/HDL ratio: why the unit changes the number",
};
const EGFR = {
  href: "/learn/labs/egfr-kidney-function",
  text: "eGFR: what the kidney filtration estimate means",
};
const HBA1C = {
  href: "/learn/labs/hba1c-test",
  text: "The HbA1c test: what the 3-month average shows",
};

const LIPID_LEARN = [
  { href: "/learn/labs/fasting-before-blood-test", text: "Fasting before a blood test" },
  {
    href: "/learn/labs/reference-range-vs-optimal-range",
    text: "Why labs' reference ranges differ",
  },
  {
    href: "/learn/data/compare-results-from-different-labs",
    text: "Comparing results from different labs",
  },
];

const LAB_MEANING =
  "Your doctor reads the result together with your other results, your history and the reference range your lab prints. Keeping each result with its date and unit makes that conversation easier.";

export const calculators: CalculatorsCopy = {
  ui: {
    eyebrow: "Health calculator",
    hubCrumb: "Health calculators and converters",
    free: "It is free, works in your browser with no sign-up, and nothing you type leaves this page.",
    calculator: "Calculate",
    noscript:
      "The calculator needs JavaScript. The formula, the worked example and the tables below work without it.",
    formula: "The formula",
    units: "Units: mg/dL, mmol/L and the rest",
    example: "Worked example",
    table: "Tables",
    limits: "When the formula does not apply",
    meaning: "What the number does not tell you",
    faq: "Questions",
    sources: "Sources",
    otherLanguage: "(in Portuguese)",
    related: "Related",
    learn: "Guides",
    converters: "Lab unit converters",
    calculators: "Other calculators",
    allTools: "All calculators and converters",
    checked: (date) => `Formulas checked against these sources on ${date}.`,
    cta: {
      heading: "Keep your results in one private record",
      text: "OpenValens keeps your lab results, sleep and workouts in one record, marker by marker and night by night, so you can follow them over the years and take them to your doctor.",
      trial: "Start free trial",
      demo: "Try the demo",
    },
    browserRequirements:
      "The calculator needs JavaScript; the formula and the tables work without it.",
    words: {
      none: "–",
      kdigo: {
        G1: "Normal or high",
        G2: "Mildly decreased",
        G3a: "Mildly to moderately decreased",
        G3b: "Moderately to severely decreased",
        G4: "Severely decreased",
        G5: "Kidney failure",
      },
      zones: ["Zone 1", "Zone 2", "Zone 3", "Zone 4", "Zone 5"],
      sleepAges: [
        "Newborns (0–3 months)",
        "Infants (4–11 months)",
        "Toddlers (1–2 years)",
        "Preschool (3–5 years)",
        "School age (6–13 years)",
        "Teenagers (14–17 years)",
        "Young adults (18–25 years)",
        "Adults (26–64 years)",
        "Older adults (65 and over)",
      ],
      nights: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    },
  },

  island: {
    units: "Units",
    glucose: "Fasting glucose",
    insulin: "Fasting insulin",
    total: "Total cholesterol",
    hdl: "HDL cholesterol",
    ldl: "LDL cholesterol",
    triglycerides: "Triglycerides",
    creatinine: "Serum creatinine",
    age: "Age (years)",
    sex: "Sex",
    female: "Female",
    male: "Male",
    restingHr: "Resting heart rate (bpm)",
    optional: "optional",
    measuredMax: "Measured maximum heart rate (bpm)",
    maxFormula: "Maximum heart rate from",
    target: "Sleep you aim for (hours a night)",
    nights: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    hours: "h",
    minutes: "min",
    bpm: "bpm",
    homaIr: "HOMA-IR",
    friedewald: "Friedewald (1972)",
    martinHopkins: "Martin-Hopkins (2013)",
    sampson: "Sampson/NIH (2020)",
    nonHdl: "Non-HDL cholesterol",
    remnant: "Remnant cholesterol",
    ratio: "Total/HDL cholesterol ratio",
    tgHdlMg: "Triglyceride/HDL ratio, mg/dL",
    tgHdlMmol: "Triglyceride/HDL ratio, mmol/L",
    egfr: "eGFR (CKD-EPI 2021)",
    kdigo: "KDIGO GFR category",
    kdigoNames: {
      G1: "normal or high",
      G2: "mildly decreased",
      G3a: "mildly to moderately decreased",
      G3b: "moderately to severely decreased",
      G4: "severely decreased",
      G5: "kidney failure",
    },
    maxFox: "220 − age",
    maxTanaka: "208 − 0.7 × age (Tanaka)",
    zone: "Zone",
    zones: ["Zone 1", "Zone 2", "Zone 3", "Zone 4", "Zone 5"],
    zonesHeading: "Your zones",
    reserveNote: "By heart-rate reserve (Karvonen), with your resting rate.",
    percentNote: "As a percentage of maximum heart rate. Add a resting rate for Karvonen zones.",
    debt: "Sleep debt",
    surplus: "Over your target by",
    average: "Average a night",
    nightsCounted: "Nights counted",
    tgLimit: "not used at these triglycerides",
    negative: "no result: below zero",
    invalid: "Enter a number, such as 5 or 4.5.",
    adultsOnly: "The equation is for adults: enter an age of 18 or over.",
    hint: "A comma or a point both work as the decimal mark. Nothing you type leaves this page.",
  },

  hub: {
    title: "Health calculators and lab unit converters",
    description:
      "Free health calculators with their formulas and sources: HOMA-IR, LDL (Friedewald, Martin-Hopkins, Sampson), eGFR, cholesterol ratios, heart-rate zones.",
    heading: "Health calculators and converters",
    lede: "Calculators for the numbers people work out from a blood test, a heart-rate strap or a sleep diary. Each page states its formula with the paper it comes from and the year, works in mg/dL and mmol/L where the units differ, shows a worked example and a table, and says when the formula does not apply.",
    calculatorsHeading: "Calculators",
    columns: { calculator: "Calculator", computes: "What it works out", formula: "Formula" },
    convertersHeading: "Lab unit converters",
    converters:
      'The <a href="/tools/lab-units">lab unit converters</a> turn a result from one unit into another: glucose and cholesterol between mg/dL and mmol/L, HbA1c between % and mmol/mol, vitamin D between ng/mL and nmol/L, and nine more, each with its factor and source.',
    otherHeading: "Other tools",
    other:
      'The <a href="/tools/health-export-viewer">health export viewer</a> opens an Apple Health or Google Health Connect export in your browser and shows what is in it, without uploading the file.',
    methodHeading: "How these calculators are built",
    method: [
      "Each calculator uses the formula as its authors published it, with the coefficients and limits they gave. The code is open source, and each formula is tested against worked examples computed from the published equation.",
      "Results in mmol/L are converted to mg/dL with the same factors as the lab unit converters (38.67 for cholesterol, 0.0113 for triglycerides), run through the equation as published, and converted back. No result is labelled good or bad: the lab's reference range and your doctor's reading apply.",
    ],
    faqs: [
      {
        question: "Are these calculators free?",
        answer:
          "Yes. They run in your browser with no sign-up, and nothing you type is sent anywhere. Each page also works without JavaScript: the formula, a worked example and a table are on the page.",
      },
      {
        question: "Can a calculator tell me if my result is good?",
        answer:
          "No. A calculator does the arithmetic and says when the formula does not apply. What a result means for you depends on your other results and your history, which your doctor reads together.",
      },
      {
        question: "Why do some calculators ask for the unit?",
        answer:
          "Because some formulas were published in mg/dL and give a different number in mmol/L. The calculators convert for you, and the triglyceride/HDL ratio shows both, because its value depends on the unit.",
      },
    ],
  },

  calculators: {
    "homa-ir": {
      name: "HOMA-IR calculator",
      summary: "An estimate of insulin resistance from fasting glucose and insulin",
      formulaLine: "glucose (mmol/L) × insulin (µIU/mL) ÷ 22.5; ÷ 405 with mg/dL",
      title: "HOMA-IR calculator: mg/dL or mmol/L, µIU/mL or pmol/L",
      description:
        "HOMA-IR = fasting glucose (mmol/L) × fasting insulin (µIU/mL) ÷ 22.5, or ÷ 405 with glucose in mg/dL (Matthews 1985). Insulin in pmol/L ÷ 6.00.",
      heading: "HOMA-IR calculator",
      answer: (n) =>
        `HOMA-IR is fasting glucose times fasting insulin, divided by a constant: <strong>glucose (mmol/L) × insulin (µIU/mL) ÷ 22.5</strong>, or ÷ 405 with glucose in mg/dL. It is the approximation from Matthews and colleagues' homeostasis model assessment (Diabetologia, 1985). Glucose of ${n(5, 1)} mmol/L (${n(90, 0)} mg/dL) and insulin of ${n(10, 0)} µIU/mL give a HOMA-IR of ${n(HOMA, 2)}.`,
      scope:
        "This page does the arithmetic only. HOMA-IR has no single cut-off that applies to everyone, and the page does not say what a result means for you.",
      formulas: () => [
        "HOMA-IR = glucose (mmol/L) × insulin (µIU/mL) ÷ 22.5",
        "HOMA-IR = glucose (mg/dL) × insulin (µIU/mL) ÷ 405",
        "insulin (µIU/mL) = insulin (pmol/L) ÷ 6.00",
      ],
      formulaText: (n) => [
        "Matthews and colleagues, in Oxford, built HOMA (homeostasis model assessment) as a model of how fasting glucose and fasting insulin settle against each other. Their 1985 paper gave the short formula used ever since: the product of the two, divided by 22.5. The constant is 4.5 mmol/L × 5 µU/mL, the fasting values the authors took as their reference, so those values give a HOMA-IR of exactly 1.",
        `The mg/dL form divides by 405, which is 22.5 × 18, glucose's factor rounded. With the exact factor (${n(18.016, 3)}) the constant would be ${n(22.5 * 18.016, 1)}; the two results differ by less than 0.1%.`,
        "This is the original, linear HOMA, often called HOMA1. The same group later published a computer model, HOMA2 (Levy, Matthews and Hermans, 1998), which gives different numbers from the same inputs. This page computes HOMA1; check which one a lab or a study reports before comparing.",
      ],
      units: (n) => [
        `<strong>Glucose.</strong> Labs in the United States and Portugal mostly report mg/dL; labs in the UK report mmol/L. Choose the unit printed on your report and the calculator uses 405 or 22.5 to match. To convert a value, see the ${converter("glucose", "glucose converter")}.`,
        `<strong>Insulin.</strong> Reports give µIU/mL (also written µU/mL, or mU/L, the same number) or pmol/L. The formula needs µIU/mL, so this calculator divides pmol/L by <strong>${n(6, 2)}</strong>. That is the factor for human insulin that Knopp, Holder-Pearson and Chase (2019) derive from its molar mass and its international standard, and the ratio the Insulin Standardization Workgroup uses (12 pmol/L is about 2 µU/mL; Staten et al., 2010).`,
        `Some labs and assays still use ${n(LEGACY, 3)}. Knopp and colleagues trace it to a 1959 standard and a rounded molar mass (6000 g/mol instead of 5808). It reads the same pmol/L result about 14% lower in µIU/mL, and HOMA-IR with it. If your report gives insulin in pmol/L, ask which factor the lab uses, or use the µIU/mL value if the report prints one.`,
      ],
      example: (n) => [
        `A fasting sample has glucose ${n(5, 1)} mmol/L and insulin ${n(10, 0)} µIU/mL: ${n(5, 1)} × ${n(10, 0)} = ${n(50, 0)}, and ${n(50, 0)} ÷ 22.5 = <strong>${n(HOMA, 2)}</strong>.`,
        `The same sample on a US or Portuguese report reads glucose ${n(90, 0)} mg/dL: ${n(90, 0)} × ${n(10, 0)} ÷ 405 = ${n(HOMA, 2)} as well.`,
        `If the lab gave insulin as ${n(60, 0)} pmol/L, divide by 6.00 first: ${n(60, 0)} ÷ 6.00 = ${n(10, 0)} µIU/mL. With ${n(LEGACY, 3)} the insulin would read ${n(60 / LEGACY, 2)} µIU/mL and HOMA-IR ${n(HOMA_LEGACY, 2)}.`,
      ],
      tables: (n) => [
        {
          caption: "HOMA-IR by fasting glucose and fasting insulin",
          head: [
            "Glucose (mmol/L)",
            "Glucose (mg/dL)",
            ...[5, 10, 15, 20, 25].map((insulin) => `Insulin ${n(insulin, 0)} µIU/mL`),
          ],
        },
        {
          caption: "Insulin: µIU/mL in pmol/L, with each factor",
          head: ["µIU/mL", `pmol/L (× ${n(6, 2)})`, `pmol/L (× ${n(LEGACY, 3)})`],
        },
      ],
      limits: () => [
        "Both values must come from the same fasting sample. A glucose and an insulin from different days, or after a meal, do not fit the model.",
        "If you inject insulin, part of the insulin in the sample is injected insulin, which the 1985 model does not describe. Ask your doctor before reading anything into a HOMA-IR.",
        "Insulin assays differ between labs, and most published cut-offs predate efforts to standardize them (Staten et al., 2010), so the same blood can give a different HOMA-IR in two labs.",
        "One result is imprecise: Matthews and colleagues reported a coefficient of variation of 31% for the insulin resistance estimate. Wallace, Levy and Matthews (2004) describe HOMA as suited above all to cohort and population studies.",
      ],
      meaning: () => [
        "HOMA-IR estimates insulin resistance from one fasting sample; it does not measure it. Studies that use a cut-off choose their own, and those differ by population, age and lab method, so this page lists none.",
        "Your doctor reads it together with your glucose, your HbA1c, your history and your other results. Keeping each result with its date and unit makes that conversation easier.",
      ],
      faqs: (n) => [
        {
          question: "What is the HOMA-IR formula?",
          answer:
            "Fasting glucose in mmol/L times fasting insulin in µIU/mL, divided by 22.5. With glucose in mg/dL, divide by 405 instead. It comes from Matthews and colleagues' 1985 paper in Diabetologia.",
        },
        {
          question: "How do I convert insulin from pmol/L to µIU/mL for HOMA-IR?",
          answer: `Divide by 6.00, the factor for human insulin. Some labs use ${n(LEGACY, 3)}, an older factor that gives values about 14% lower; ask your lab which one it uses.`,
        },
        {
          question: "Is HOMA-IR the same with glucose in mg/dL and mmol/L?",
          answer: `Yes. The constant changes, 405 for mg/dL and 22.5 for mmol/L, so the result does not: ${n(90, 0)} mg/dL or ${n(5, 1)} mmol/L of glucose with ${n(10, 0)} µIU/mL of insulin both give ${n(HOMA, 2)}.`,
        },
        {
          question: "Is HOMA2 the same as HOMA-IR?",
          answer:
            "No. HOMA2 is the computer model the same group published in 1998. It gives different numbers from the same inputs, so a HOMA2 value cannot be compared with a HOMA-IR from this formula.",
        },
      ],
      learn: [
        HBA1C,
        { href: "/learn/labs/fasting-before-blood-test", text: "Fasting before a blood test" },
        { href: "/learn/labs/hba1c-percent-mmol-mol", text: "HbA1c in % and mmol/mol" },
        {
          href: "/learn/labs/reference-range-vs-optimal-range",
          text: "Why labs' reference ranges differ",
        },
      ],
      features: [
        "Computes HOMA-IR from fasting glucose and fasting insulin",
        "Glucose in mg/dL or mmol/L; insulin in µIU/mL or pmol/L",
        "Table of HOMA-IR by glucose and insulin",
      ],
    },

    ldl: {
      name: "LDL cholesterol calculator",
      summary: "LDL cholesterol by three equations side by side",
      formulaLine:
        "Friedewald: TC − HDL − TG/5; Martin-Hopkins: non-HDL − TG/factor; Sampson: NIH equation",
      title: "LDL calculator: Friedewald, Martin-Hopkins and Sampson",
      description:
        "Calculated LDL three ways: Friedewald (TC − HDL − TG/5, 1972), Martin-Hopkins (2013, 180-cell factor) and Sampson/NIH (2020), in mg/dL or mmol/L.",
      heading: "LDL calculator: Friedewald, Martin-Hopkins and Sampson",
      answer: (n) =>
        `Most labs do not measure LDL cholesterol: they calculate it from total cholesterol, HDL and triglycerides. This calculator shows the three equations side by side: <strong>Friedewald</strong> (1972), LDL = total − HDL − triglycerides/5 in mg/dL; <strong>Martin-Hopkins</strong> (2013), which replaces the 5 with a factor from a 180-cell table; and <strong>Sampson/NIH</strong> (2020). For total ${n(200, 0)}, HDL ${n(50, 0)} and triglycerides ${n(150, 0)} mg/dL they give ${n(value(PANEL_MG.friedewald), 0)}, ${n(value(PANEL_MG.martinHopkins), 0)} and ${n(value(PANEL_MG.sampson), 0)} mg/dL.`,
      scope:
        "This page does the arithmetic only. The LDL on your report may come from one of these equations or from a direct measurement, and the page does not say what a result means for you.",
      formulas: () => [
        "Friedewald:     LDL = TC − HDL − TG / 5",
        "Martin-Hopkins: LDL = (TC − HDL) − TG / factor",
        "Sampson (NIH):  LDL = TC/0.948 − HDL/0.971 − (TG/8.56 + TG × (TC − HDL)/2140 − TG²/16100) − 9.44",
      ],
      formulaText: (n) => [
        "All three take total cholesterol (TC), HDL cholesterol and triglycerides (TG) in mg/dL, and estimate the cholesterol carried by very-low-density lipoprotein (VLDL), which they subtract from non-HDL cholesterol.",
        "<strong>Friedewald, Levy and Fredrickson (Clinical Chemistry, 1972)</strong> estimated VLDL cholesterol as triglycerides divided by 5. They advised against using it with triglycerides above 400 mg/dL, with chylomicrons in the sample (after a meal), or in type III hyperlipoproteinaemia.",
        "<strong>Martin and colleagues (JAMA, 2013)</strong> found that the ratio of triglycerides to VLDL cholesterol is not fixed at 5: it changes with both triglycerides and non-HDL cholesterol. From more than a million US lipid profiles measured by ultracentrifugation they built a table of 180 factors, 30 triglyceride strata by 6 non-HDL strata, printed in full below. This page uses that original table, for triglycerides under 400 mg/dL.",
        `<strong>Sampson and colleagues at the NIH (JAMA Cardiology, 2020)</strong> fitted an equation to 8,656 patients whose LDL was measured by β-quantification, the reference method. They recommend it for triglycerides up to ${n(800, 0)} mg/dL.`,
      ],
      units: (n) => [
        "The equations were published in mg/dL, as US labs and most Portuguese labs report lipids. UK labs report mmol/L.",
        `With mmol/L, this calculator converts each value to mg/dL (cholesterol × ${n(CHOL, 2)}, triglycerides ÷ ${n(TG, 4)}), applies the equation as published, and converts the LDL back. For Friedewald that is the same as dividing triglycerides in mmol/L by ${n(5 * CHOL * TG, 2)}; UK labs commonly round it to 2.2. Martin-Hopkins needs mg/dL anyway, because its table is in mg/dL.`,
        `To convert single values, see the ${converter("cholesterol", "cholesterol converter")} and the ${converter("triglycerides", "triglycerides converter")}.`,
      ],
      example: (n) => [
        `Total cholesterol ${n(200, 0)}, HDL ${n(50, 0)} and triglycerides ${n(150, 0)} mg/dL; non-HDL is ${n(200, 0)} − ${n(50, 0)} = ${n(150, 0)}.`,
        `<strong>Friedewald:</strong> ${n(150, 0)} − ${n(150, 0)}/5 = ${n(150, 0)} − ${n(30, 0)} = <strong>${n(value(PANEL_MG.friedewald), 0)} mg/dL</strong>.`,
        `<strong>Martin-Hopkins:</strong> triglycerides of ${n(150, 0)} fall in the 147–154 row, non-HDL of ${n(150, 0)} in the 130–159 column: the factor is ${n(5.7, 1)}. ${n(150, 0)} − ${n(150, 0)}/${n(5.7, 1)} = ${n(150, 0)} − ${n(150 / 5.7, 1)} = <strong>${n(value(PANEL_MG.martinHopkins), 0)} mg/dL</strong>.`,
        `<strong>Sampson:</strong> ${n(200 / 0.948, 1)} − ${n(50 / 0.971, 1)} − (${n(150 / 8.56, 1)} + ${n((150 * 150) / 2140, 1)} − ${n(150 ** 2 / 16100, 1)}) − 9.44 = <strong>${n(value(PANEL_MG.sampson), 0)} mg/dL</strong>.`,
        `In mmol/L, the same kind of panel (total ${n(5.2, 1)}, HDL ${n(1.3, 1)}, triglycerides ${n(1.7, 1)}) gives ${n(value(PANEL_MMOL.friedewald), 2)}, ${n(value(PANEL_MMOL.martinHopkins), 2)} and ${n(value(PANEL_MMOL.sampson), 2)} mmol/L. The gap grows as triglycerides rise and LDL falls: with total ${n(160, 0)}, HDL ${n(40, 0)} and triglycerides ${n(300, 0)} mg/dL, Friedewald gives ${n(value(HIGH_TG.friedewald), 0)}, Martin-Hopkins ${n(value(HIGH_TG.martinHopkins), 0)} and Sampson ${n(value(HIGH_TG.sampson), 0)} mg/dL.`,
      ],
      tables: () => {
        const head = (unit: string) => [
          `Total (${unit})`,
          `HDL (${unit})`,
          `Triglycerides (${unit})`,
          `Non-HDL (${unit})`,
          "Friedewald",
          "Martin-Hopkins",
          "Sampson",
        ];
        return [
          {
            caption: "The three equations on example panels, mg/dL",
            head: head("mg/dL"),
            note: "A dash: the equation is not used at those triglycerides (Friedewald and the 180-cell table at 400 mg/dL and above, Sampson above 800).",
          },
          { caption: "The same in mmol/L", head: head("mmol/L") },
          {
            caption:
              "Martin-Hopkins factors (Martin et al. 2013, Figure 2): triglycerides (rows) by non-HDL cholesterol (columns), mg/dL",
            head: [
              "Triglycerides",
              "Non-HDL < 100",
              "100–129",
              "130–159",
              "160–189",
              "190–219",
              "≥ 220",
            ],
          },
        ];
      },
      limits: (n) => [
        `Friedewald and the 180-cell Martin-Hopkins table: triglycerides under ${n(400, 0)} mg/dL (${n(400 * TG, 2)} mmol/L). Above that, this calculator shows no result for them. Martin's group later published an extended table for 400 to 799 mg/dL (Sajja et al., 2021), which this page does not use.`,
        `Sampson: triglycerides up to ${n(800, 0)} mg/dL (${n(800 * TG, 2)} mmol/L), the range its authors recommend it for.`,
        "Friedewald also does not apply with chylomicrons in the sample or in type III hyperlipoproteinaemia (dysbetalipoproteinaemia); its authors said so in 1972. When the equations cannot be used, labs measure LDL directly.",
        "At low LDL with high triglycerides, Friedewald tends to give a lower LDL than the other two; that is the gap Martin and Sampson set out to close.",
        "All three need total cholesterol, HDL and triglycerides from the same sample. A result below zero means the inputs do not fit the equation; the calculator shows none.",
      ],
      meaning: () => [
        "Calculated LDL is an estimate, and the three equations can give different numbers from the same panel. Your report may name the method; if it does not, the lab can say which one it uses.",
        `${LAB_MEANING} The ESC/EAS guidelines also look at non-HDL cholesterol and apolipoprotein B (apoB); see the ${calc("non-hdl-cholesterol-calculator", "non-HDL calculator")}.`,
      ],
      faqs: (n) => [
        {
          question: "What is the Friedewald equation?",
          answer:
            "LDL = total cholesterol − HDL − triglycerides/5, all in mg/dL. Friedewald, Levy and Fredrickson published it in 1972, and advised against using it with triglycerides above 400 mg/dL.",
        },
        {
          question: "Which is more accurate: Friedewald, Martin-Hopkins or Sampson?",
          answer:
            "Against reference measurements, Martin-Hopkins and Sampson are closer than Friedewald, mostly when triglycerides are high or LDL is low. At usual values the three often agree within a few mg/dL. Your lab chooses which one it reports.",
        },
        {
          question: "Can I calculate LDL with high triglycerides?",
          answer: `Friedewald and the original Martin-Hopkins table stop at 400 mg/dL. Sampson's equation was recommended up to ${n(800, 0)} mg/dL. Above that, labs measure LDL directly.`,
        },
        {
          question: "How do I use these equations with mmol/L?",
          answer: `Convert to mg/dL, apply the equation and convert back; this calculator does it for you. For Friedewald alone, divide triglycerides in mmol/L by about ${n(5 * CHOL * TG, 2)} (2.2 is a common rounding).`,
        },
      ],
      learn: [APOB, NON_HDL, ...LIPID_LEARN],
      features: [
        "Friedewald, Martin-Hopkins (180-cell table) and Sampson/NIH LDL side by side",
        "Inputs in mg/dL or mmol/L",
        "Flags when an equation is not used at the triglycerides entered",
        "The full Martin-Hopkins factor table",
      ],
    },

    "non-hdl": {
      name: "Non-HDL cholesterol calculator",
      summary: "The cholesterol in every particle except HDL",
      formulaLine: "non-HDL = total cholesterol − HDL cholesterol",
      title: "Non-HDL cholesterol calculator: mg/dL and mmol/L",
      description:
        "Non-HDL cholesterol = total cholesterol − HDL cholesterol, in mg/dL or mmol/L. Calculator, tables both ways, and why it needs no fasting sample.",
      heading: "Non-HDL cholesterol calculator",
      answer: (n) =>
        `Non-HDL cholesterol is <strong>total cholesterol minus HDL cholesterol</strong>, in the same unit. It is the cholesterol carried by every particle except HDL: LDL, VLDL, their remnants and lipoprotein(a). A total of ${n(5.2, 1)} mmol/L and an HDL of ${n(1.3, 1)} give ${n(3.9, 1)} mmol/L; ${n(200, 0)} and ${n(50, 0)} mg/dL give ${n(150, 0)} mg/dL.`,
      scope: "This page does the subtraction only, and does not say what a result means for you.",
      formulas: () => ["non-HDL = total cholesterol − HDL cholesterol"],
      formulaText: () => [
        "There is no equation to estimate: non-HDL is the difference between two measured values, so it holds whatever error those two measurements have, and no more.",
        "The NHS lists non-HDL alongside total and HDL cholesterol as part of a cholesterol test, and NICE uses it to follow lipid-lowering medicine (NG238, 2023). The ESC/EAS guidelines (2019) give it as an alternative to LDL, particularly when triglycerides are high.",
      ],
      units: (n) => [
        "Subtract in one unit: both values in mg/dL (United States, most Portuguese labs) or both in mmol/L (UK). The result is in that unit.",
        `To change units, multiply mmol/L by ${n(CHOL, 2)} for mg/dL, or divide mg/dL by ${n(CHOL, 2)}. The factor is the same for total, HDL and non-HDL cholesterol; see the ${converter("cholesterol", "cholesterol converter")}.`,
      ],
      example: (n) => [
        `A UK report: total cholesterol ${n(5.2, 1)} mmol/L, HDL ${n(1.3, 1)} mmol/L. Non-HDL = ${n(5.2, 1)} − ${n(1.3, 1)} = <strong>${n(3.9, 1)} mmol/L</strong>, which is ${n(3.9 * CHOL, 0)} mg/dL.`,
        `A US or Portuguese report: total ${n(200, 0)} mg/dL, HDL ${n(50, 0)} mg/dL. Non-HDL = <strong>${n(150, 0)} mg/dL</strong> (${n(150 / CHOL, 2)} mmol/L).`,
      ],
      tables: (n) => [
        {
          caption: "Non-HDL cholesterol in mmol/L: total (rows) minus HDL (columns)",
          head: ["Total (mmol/L)", ...[1, 1.3, 1.6, 2].map((hdl) => `HDL ${n(hdl, 1)}`)],
        },
        {
          caption: "Non-HDL cholesterol in mg/dL",
          head: ["Total (mg/dL)", ...[40, 50, 60, 70].map((hdl) => `HDL ${n(hdl, 0)}`)],
        },
      ],
      limits: () => [
        "Both values must come from the same sample and be in the same unit.",
        "Non-HDL does not use triglycerides, which rise after a meal, so it changes little between a fasting and a non-fasting sample; calculated LDL does use them.",
        "Non-HDL includes lipoprotein(a), which a standard panel does not report on its own.",
      ],
      meaning: () => [
        "Non-HDL is a sum of several kinds of particles, so two people with the same non-HDL can have it split differently between LDL and the rest.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "How do you calculate non-HDL cholesterol?",
          answer: `Subtract HDL cholesterol from total cholesterol, both in the same unit. For example, ${n(5.2, 1)} − ${n(1.3, 1)} = ${n(3.9, 1)} mmol/L.`,
        },
        {
          question: "Is non-HDL cholesterol the same as LDL?",
          answer:
            "No. Non-HDL includes LDL plus the cholesterol in VLDL, remnants and lipoprotein(a), so it is higher than LDL from the same sample.",
        },
        {
          question: "Do I need to fast for non-HDL cholesterol?",
          answer:
            "Non-HDL uses only total and HDL cholesterol, which change little after a meal, so it does not need a fasting sample. Follow your lab's instructions for the rest of the panel.",
        },
      ],
      learn: [NON_HDL, APOB, ...LIPID_LEARN],
      features: [
        "Computes non-HDL cholesterol from total and HDL",
        "Works in mg/dL or mmol/L",
        "Tables in both units",
      ],
    },

    remnant: {
      name: "Remnant cholesterol calculator",
      summary: "The cholesterol in triglyceride-rich particles",
      formulaLine: "remnant = total cholesterol − HDL − LDL",
      title: "Remnant cholesterol calculator: mmol/L and mg/dL",
      description:
        "Remnant cholesterol = total cholesterol − HDL − LDL, in mmol/L or mg/dL, as Varbo et al. (2013) calculate it. Calculator, examples and the caveats.",
      heading: "Remnant cholesterol calculator",
      answer: (n) =>
        `Remnant cholesterol is <strong>total cholesterol minus HDL minus LDL</strong>: the cholesterol in triglyceride-rich particles (VLDL and its remnants, and chylomicron remnants). With total ${n(5.2, 1)}, HDL ${n(1.3, 1)} and LDL ${n(3.1, 1)} mmol/L it is ${n(0.8, 1)} mmol/L (about ${n(0.8 * CHOL, 0)} mg/dL). This is how Varbo and colleagues calculated it in the Copenhagen studies (2013).`,
      scope: "This page does the subtraction only, and does not say what a result means for you.",
      formulas: () => ["remnant cholesterol = total cholesterol − HDL − LDL"],
      formulaText: () => [
        "Varbo and colleagues (Journal of the American College of Cardiology, 2013) calculated remnant cholesterol from a standard non-fasting lipid panel this way, in more than 73,000 people from Copenhagen. The European Atherosclerosis Society's 2021 consensus statement on triglyceride-rich lipoproteins describes the same calculation.",
        "Which LDL you subtract matters. If the LDL on your report was itself calculated with Friedewald's equation, the subtraction just gives back triglycerides ÷ 5 (in mg/dL): the remnant figure adds nothing the triglycerides did not say. It carries more information with a directly measured LDL, or one from the Martin-Hopkins or Sampson equation.",
      ],
      units: (n) => [
        "Use one unit for all three values. Most remnant cholesterol studies report mmol/L; US and Portuguese labs report mg/dL.",
        `Cholesterol's factor converts any of them: mg/dL = mmol/L × ${n(CHOL, 2)}. See the ${converter("cholesterol", "cholesterol converter")}.`,
      ],
      example: (n) => [
        `Total ${n(5.2, 1)}, HDL ${n(1.3, 1)}, LDL ${n(3.1, 1)} mmol/L: ${n(5.2, 1)} − ${n(1.3, 1)} − ${n(3.1, 1)} = <strong>${n(0.8, 1)} mmol/L</strong>, or ${n(0.8 * CHOL, 0)} mg/dL.`,
        `In mg/dL: total ${n(200, 0)}, HDL ${n(50, 0)}, LDL ${n(120, 0)} give ${n(30, 0)} mg/dL. If that LDL of ${n(120, 0)} came from Friedewald with triglycerides of ${n(150, 0)}, the ${n(30, 0)} is simply ${n(150, 0)} ÷ 5. With the ${calc("ldl-calculator", "Martin-Hopkins or Sampson LDL")} for the same panel (${n(value(PANEL_MG.martinHopkins), 0)} or ${n(value(PANEL_MG.sampson), 0)}), it is ${n(150 - value(PANEL_MG.martinHopkins), 0)} or ${n(150 - value(PANEL_MG.sampson), 0)} mg/dL.`,
      ],
      tables: () => [
        {
          caption: "Remnant cholesterol from example panels",
          head: ["Total (mmol/L)", "HDL", "LDL", "Remnant (mmol/L)", "Remnant (mg/dL)"],
        },
      ],
      limits: () => [
        "All three values must come from the same sample. Remnant cholesterol changes after a meal; the Copenhagen studies used non-fasting samples, so note whether yours was fasting.",
        "With a Friedewald LDL the result is triglycerides ÷ 5 (mg/dL) and says nothing new; Friedewald itself is not used with triglycerides of 400 mg/dL or more.",
        "A result below zero means the values do not fit together (usually an LDL from another sample or another method).",
        "Some labs measure remnant-like particle cholesterol directly; that is a different test, and its numbers are not interchangeable with this calculation.",
      ],
      meaning: () => [
        "Remnant cholesterol is studied mostly in research cohorts, and labs rarely print it. Studies that report a cut-off choose their own; this page lists none.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "How is remnant cholesterol calculated?",
          answer: `Total cholesterol minus HDL minus LDL, all in the same unit. For ${n(5.2, 1)}, ${n(1.3, 1)} and ${n(3.1, 1)} mmol/L it is ${n(0.8, 1)} mmol/L.`,
        },
        {
          question: "Does it matter how my LDL was measured?",
          answer:
            "Yes. With a Friedewald LDL, remnant cholesterol equals triglycerides divided by 5 in mg/dL and adds nothing. A measured LDL, or one from Martin-Hopkins or Sampson, gives a more informative figure.",
        },
        {
          question: "What is remnant cholesterol in mg/dL?",
          answer: `Multiply mmol/L by ${n(CHOL, 2)}: ${n(0.8, 1)} mmol/L is ${n(0.8 * CHOL, 0)} mg/dL. Or subtract in mg/dL from the start.`,
        },
      ],
      learn: [NON_HDL, TG_HDL, ...LIPID_LEARN],
      features: [
        "Computes remnant cholesterol from total, HDL and LDL",
        "Works in mmol/L or mg/dL",
        "Explains the effect of a calculated LDL",
      ],
    },

    "cholesterol-ratio": {
      name: "Cholesterol ratio calculator",
      summary: "Total cholesterol divided by HDL",
      formulaLine: "ratio = total cholesterol ÷ HDL cholesterol",
      title: "Cholesterol ratio calculator: total/HDL, mmol/L or mg/dL",
      description:
        "Total cholesterol/HDL ratio = total ÷ HDL, the same number in mmol/L or mg/dL; UK reports print it and QRISK3 takes it as an input. Calculator and table.",
      heading: "Cholesterol ratio calculator (total/HDL)",
      answer: (n) =>
        `The cholesterol ratio is <strong>total cholesterol divided by HDL cholesterol</strong>. Because both are cholesterol, the unit cancels: ${n(5.2, 1)} ÷ ${n(1.3, 1)} mmol/L and ${n(200, 0)} ÷ ${n(50, 0)} mg/dL both give ${n(4, 1)}. UK lab reports often print it, and QRISK3, the cardiovascular calculator GPs in England use, takes it as one of its inputs.`,
      scope:
        "This page does the division only. The ratio is one input among many in the tools doctors use, and the page does not say what a result means for you.",
      formulas: () => ["ratio = total cholesterol ÷ HDL cholesterol"],
      formulaText: () => [
        "NICE asks for both total and HDL cholesterol to be measured, to get the best estimate of cardiovascular risk (NG238, recommendation 1.4.1). QRISK3 asks for the cholesterol/HDL ratio rather than the two values, so UK reports often give it.",
        "The ratio is unitless, so it is the only lipid figure that reads the same on a US, a UK and a Portuguese report.",
      ],
      units: (n) => [
        `Use the same unit for both values; the ratio is then the same whichever unit you chose. Mixing them gives a wrong ratio: ${n(200, 0)} mg/dL ÷ ${n(1.3, 1)} mmol/L is not ${n(200 / 1.3, 0)}. Convert one first with the ${converter("cholesterol", "cholesterol converter")}.`,
      ],
      example: (n) => [
        `Total ${n(5.2, 1)} mmol/L and HDL ${n(1.3, 1)} mmol/L: ${n(5.2, 1)} ÷ ${n(1.3, 1)} = <strong>${n(4, 1)}</strong>.`,
        `The same panel in mg/dL, ${n(5.2 * CHOL, 0)} and ${n(1.3 * CHOL, 0)}: ${n(5.2 * CHOL, 0)} ÷ ${n(1.3 * CHOL, 0)} = ${n(4, 1)} as well.`,
      ],
      tables: (n) => [
        {
          caption: "Total/HDL ratio by total cholesterol (rows) and HDL (columns)",
          head: [
            "Total (mmol/L)",
            "Total (mg/dL)",
            ...[0.9, 1.2, 1.5, 2].map(
              (hdl) => `HDL ${n(hdl, 1)} mmol/L (${n(hdl * CHOL, 0)} mg/dL)`,
            ),
          ],
        },
      ],
      limits: () => [
        "Both values must come from the same sample, in the same unit.",
        "The ratio hides the two numbers behind it: a ratio of 4 can be 4.0 ÷ 1.0 or 8.0 ÷ 2.0 mmol/L. Keep the values too.",
        "Some reports print HDL/total instead, a number below 1. Check which way round yours is.",
      ],
      meaning: () => [
        "The ratio is a calculation, not a verdict. In QRISK3 it is one of more than a dozen inputs, alongside age, blood pressure and history; on its own it does not give a cardiovascular figure.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "How do I calculate my cholesterol ratio?",
          answer: `Divide total cholesterol by HDL cholesterol, both in the same unit. ${n(5.2, 1)} ÷ ${n(1.3, 1)} = ${n(4, 1)}.`,
        },
        {
          question: "Is the cholesterol ratio different in mg/dL and mmol/L?",
          answer:
            "No. Both values are cholesterol and share one factor, so the units cancel and the ratio is the same.",
        },
        {
          question: "What does the NHS use the ratio for?",
          answer:
            "It is one of the inputs to QRISK3, the calculator GPs in England use to estimate a person's 10-year cardiovascular risk, together with age, blood pressure and other factors.",
        },
      ],
      learn: [NON_HDL, ...LIPID_LEARN],
      features: [
        "Computes the total/HDL cholesterol ratio",
        "Works in mmol/L or mg/dL",
        "Table by total cholesterol and HDL",
      ],
    },

    "tg-hdl": {
      name: "Triglyceride/HDL ratio calculator",
      summary: "Triglycerides divided by HDL, in both units",
      formulaLine: "TG ÷ HDL; the mg/dL ratio is 2.29 × the mmol/L ratio",
      title: "Triglyceride/HDL ratio calculator: mg/dL and mmol/L",
      description:
        "TG/HDL ratio = triglycerides ÷ HDL. Unlike total/HDL it depends on the unit: the mg/dL ratio is 2.29 × the mmol/L one. Calculator showing both.",
      heading: "Triglyceride/HDL ratio calculator",
      answer: (n) =>
        `The triglyceride/HDL ratio is <strong>triglycerides divided by HDL cholesterol</strong>, but unlike the total/HDL ratio it depends on the unit: the ratio in mg/dL is <strong>${n(TG_HDL_FACTOR, 2)} times</strong> the ratio in mmol/L. Triglycerides of ${n(150, 0)} and HDL of ${n(50, 0)} mg/dL give ${n(3, 2)}; the same blood in mmol/L (${n(150 * TG, 2)} and ${n(50 / CHOL, 2)}) gives ${n(tgHdlRatio(150, 50, "mg/dL").mmol, 2)}. This calculator shows both.`,
      scope: "This page does the division only, and does not say what a result means for you.",
      formulas: (n) => [
        "ratio = triglycerides ÷ HDL cholesterol (same unit system)",
        `ratio (mg/dL) = ratio (mmol/L) × ${n(TG_HDL_FACTOR, 2)}`,
      ],
      formulaText: (n) => [
        `Triglycerides and cholesterol have different molar masses, so they convert with different factors: triglycerides × ${n(TG, 4)} and cholesterol ÷ ${n(CHOL, 2)} for mmol/L. Dividing one by the other leaves 1 ÷ (${n(TG, 4)} × ${n(CHOL, 2)}) = ${n(TG_HDL_FACTOR, 3)} between the two ratios.`,
        "McLaughlin and colleagues (Annals of Internal Medicine, 2003) studied the ratio in 258 overweight adults as a marker of insulin resistance. Their abstract gives a cut-point of 3.0 in traditional units and 1.8 in SI units; converting 3.0 with the factors here gives 1.3, so check which unit, and which conversion, any figure you read uses.",
      ],
      units: (n) => [
        `Enter both values in mg/dL or both in mmol/L; the calculator converts and shows the ratio both ways. To convert single values see the ${converter("triglycerides", "triglycerides converter")} and the ${converter("cholesterol", "cholesterol converter")}.`,
        `US and Portuguese labs report mg/dL, UK labs mmol/L. A ratio quoted without its unit cannot be compared: ${n(3, 1)} in mg/dL and ${n(3, 1)} in mmol/L are different panels.`,
      ],
      example: (n) => {
        const mg = tgHdlRatio(150, 50, "mg/dL");
        const mmol = tgHdlRatio(1.7, 1.3, "mmol/L");
        return [
          `Triglycerides ${n(150, 0)} mg/dL and HDL ${n(50, 0)} mg/dL: ${n(150, 0)} ÷ ${n(50, 0)} = <strong>${n(mg.mg, 2)}</strong> (mg/dL). In mmol/L that is ${n(150 * TG, 2)} ÷ ${n(50 / CHOL, 2)} = <strong>${n(mg.mmol, 2)}</strong>, which is ${n(mg.mg, 2)} ÷ ${n(TG_HDL_FACTOR, 2)}.`,
          `A UK report with triglycerides ${n(1.7, 1)} and HDL ${n(1.3, 1)} mmol/L: ${n(mmol.mmol, 2)} in mmol/L, or ${n(mmol.mg, 2)} in mg/dL.`,
        ];
      },
      tables: () => [
        {
          caption: "The same panels, the ratio in each unit",
          head: [
            "TG (mg/dL)",
            "TG (mmol/L)",
            "HDL (mg/dL)",
            "HDL (mmol/L)",
            "Ratio, mg/dL",
            "Ratio, mmol/L",
          ],
        },
      ],
      limits: () => [
        "Both values must come from the same sample. Triglycerides rise after a meal, so a non-fasting sample gives a higher ratio; note which kind yours was.",
        "Most studies of the ratio were done in specific groups (such as overweight adults in McLaughlin's study), and their cut-points are not interchangeable across populations or units.",
      ],
      meaning: () => [
        "The ratio is a calculation from two lipid results; it is not a test of insulin resistance and has no cut-off that applies to everyone.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "How do I calculate the triglyceride to HDL ratio?",
          answer: `Divide triglycerides by HDL cholesterol, both in mg/dL or both in mmol/L, and note the unit: ${n(150, 0)} ÷ ${n(50, 0)} mg/dL = ${n(3, 1)}.`,
        },
        {
          question: "Why is my TG/HDL ratio different in mmol/L?",
          answer: `Because triglycerides and cholesterol convert with different factors. The ratio in mg/dL is ${n(TG_HDL_FACTOR, 2)} times the ratio in mmol/L.`,
        },
        {
          question: "How do I convert a TG/HDL ratio from mmol/L to mg/dL?",
          answer: `Multiply by ${n(TG_HDL_FACTOR, 2)}. A ratio of ${n(1, 1)} in mmol/L is ${n(TG_HDL_FACTOR, 2)} in mg/dL.`,
        },
      ],
      learn: [TG_HDL, ...LIPID_LEARN],
      features: [
        "Computes the triglyceride/HDL ratio",
        "Shows the ratio in mg/dL and in mmol/L",
        "Inputs in either unit",
      ],
    },

    egfr: {
      name: "eGFR calculator (CKD-EPI 2021)",
      summary: "Estimated glomerular filtration rate from creatinine, age and sex",
      formulaLine: "142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^age × 1.012 (female)",
      title: "eGFR calculator: CKD-EPI 2021 creatinine equation",
      description:
        "eGFR by the race-free CKD-EPI 2021 equation (Inker et al., NEJM): 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.2 × 0.9938^age, × 1.012 if female.",
      heading: "eGFR calculator: CKD-EPI 2021",
      answer: (n) =>
        `eGFR, the estimated glomerular filtration rate, is calculated from serum creatinine, age and sex. The current equation is <strong>CKD-EPI 2021</strong> (Inker et al., New England Journal of Medicine), which removed the race term of the 2009 version: eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^age × 1.012 if female. A woman of ${n(50, 0)} with creatinine ${n(1, 1)} mg/dL (${n(88, 0)} µmol/L) has an eGFR of ${n(EGFR_F, 0)} mL/min/1.73 m²; a man of the same age and creatinine, ${n(EGFR_M, 0)}.`,
      scope:
        "This page does the arithmetic only, for adults. A single eGFR does not establish kidney disease, and the page does not say what a result means for you.",
      formulas: () => [
        "eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^age × 1.012 [if female]",
        "women: κ = 0.7, α = −0.241    men: κ = 0.9, α = −0.302",
        "Scr in mg/dL = Scr in µmol/L ÷ 88.4",
      ],
      formulaText: () => [
        "Scr is serum creatinine in mg/dL, measured by a method traceable to isotope-dilution mass spectrometry (IDMS), as labs' methods now are. The result is in mL/min per 1.73 m² of body surface area, the size the equation standardizes to.",
        "Inker and colleagues for the CKD-EPI group (2021) refitted the 2009 equation without the coefficient for Black race, which had been criticized. The National Kidney Foundation lists the 2021 equation as its recommended method for adults, and the NIDDK gives the same coefficients.",
        "Below κ, creatinine enters with the small exponent α; above κ, with −1.200. That is why eGFR changes slowly at low creatinine and quickly above it.",
      ],
      units: (n) => [
        `<strong>Creatinine.</strong> US and Portuguese labs mostly report mg/dL, UK labs µmol/L. The equation needs mg/dL, so this calculator divides µmol/L by ${n(88.4, 1)}. See the ${converter("creatinine", "creatinine converter")}.`,
        "<strong>Age</strong> in whole years, and <strong>sex</strong> as the equation defines it (it was fitted for women and men). The result is mL/min/1.73 m², which labs often write mL/min/1.73m2.",
      ],
      example: (n) => [
        `A woman of ${n(50, 0)}, creatinine ${n(1, 1)} mg/dL. Scr/κ = ${n(1, 1)} ÷ ${n(0.7, 1)} = ${n(1 / 0.7, 3)}, above 1, so the min term is 1 and the max term is ${n(1 / 0.7, 3)}^−1.200 = ${n((1 / 0.7) ** -1.2, 4)}. The age term is 0.9938^50 = ${n(0.9938 ** 50, 4)}.`,
        `142 × ${n((1 / 0.7) ** -1.2, 4)} × ${n(0.9938 ** 50, 4)} × 1.012 = <strong>${n(EGFR_F, 1)}</strong>, reported as ${n(EGFR_F, 0)} mL/min/1.73 m².`,
        `With creatinine reported as ${n(88, 0)} µmol/L: ${n(88, 0)} ÷ ${n(88.4, 1)} = ${n(88 / 88.4, 3)} mg/dL, which gives ${n(ckdEpi2021(88 / 88.4, 50, "female"), 0)}.`,
      ],
      tables: () => {
        const head = ["Creatinine (mg/dL)", "(µmol/L)", "Age 30", "40", "50", "60", "70", "80"];
        return [
          { caption: "eGFR (mL/min/1.73 m²) for women, CKD-EPI 2021", head },
          { caption: "eGFR (mL/min/1.73 m²) for men, CKD-EPI 2021", head },
          {
            caption: "KDIGO GFR categories (KDIGO 2024 guideline), mL/min/1.73 m²",
            head: ["Category", "GFR", "KDIGO's term"],
            note: "KDIGO defines chronic kidney disease by markers of kidney damage or a GFR under 60 lasting more than 3 months, with the albumin in urine as a second axis. One eGFR does not place anyone in a category.",
          },
        ];
      },
      limits: () => [
        "Adults only: the equation was developed in people aged 18 and over. Children's eGFR uses other equations.",
        "Kidney function must be stable. During an acute illness creatinine lags behind changes in filtration, and the estimate can be far off.",
        "Creatinine comes from muscle, so very high or very low muscle mass (bodybuilders, amputation, frailty), creatine supplements or a large meat meal shortly before the test move it without any change in the kidneys.",
        "It is less reliable in pregnancy and at extremes of body size. A cystatin C test, or the combined creatinine–cystatin C equation from the same paper, is an alternative your doctor may use.",
      ],
      meaning: () => [
        "eGFR estimates filtration; it is not measured filtration, and for one person the two can differ by a wide margin. Many labs already print an eGFR next to creatinine, and the report says which equation it used.",
        "KDIGO's table is shown for reference, as KDIGO publishes it. Whether a result matters, and what to do next, is for your doctor, who reads it with your urine albumin, earlier results and history.",
      ],
      faqs: (n) => [
        {
          question: "What is the CKD-EPI 2021 equation?",
          answer:
            "eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^age, multiplied by 1.012 for women, with κ 0.7 and α −0.241 for women, 0.9 and −0.302 for men, and creatinine in mg/dL. Inker and colleagues published it in 2021.",
        },
        {
          question: "Why does the 2021 equation not use race?",
          answer:
            "The 2009 equation multiplied eGFR for Black patients, a coefficient that was criticized. The CKD-EPI group refitted the equation without it in 2021, and the National Kidney Foundation recommends the new version.",
        },
        {
          question: "How do I use creatinine in µmol/L?",
          answer: `Divide by ${n(88.4, 1)} to get mg/dL first: ${n(88, 0)} µmol/L is ${n(88 / 88.4, 2)} mg/dL. This calculator accepts either unit.`,
        },
        {
          question: "Can I use this eGFR calculator for a child?",
          answer:
            "No. CKD-EPI 2021 was developed in adults. Children's eGFR uses other equations, such as the bedside Schwartz equation.",
        },
      ],
      learn: [
        EGFR,
        {
          href: "/learn/labs/how-to-read-blood-test-results",
          text: "How to read a Portuguese blood test report",
        },
        {
          href: "/learn/labs/reference-range-vs-optimal-range",
          text: "Why labs' reference ranges differ",
        },
      ],
      features: [
        "Computes eGFR with the race-free CKD-EPI 2021 creatinine equation",
        "Creatinine in mg/dL or µmol/L",
        "Tables by creatinine and age for women and men",
        "KDIGO GFR categories for reference",
      ],
    },

    "heart-rate-zones": {
      name: "Heart rate zone calculator",
      summary: "Maximum heart rate two ways, and five training zones",
      formulaLine: "max HR 220 − age or 208 − 0.7 × age; Karvonen: rest + % × (max − rest)",
      title: "Heart rate zone calculator: Karvonen and max heart rate",
      description:
        "Heart-rate zones by Karvonen (rest + % × (max − rest)) or % of max, with max HR from 220 − age or Tanaka's 208 − 0.7 × age (2001). Both shown.",
      heading: "Heart rate zone calculator",
      answer: (n) =>
        `Heart-rate zones start from a maximum heart rate. The usual estimate is <strong>220 − age</strong>; Tanaka, Monahan and Seals (2001) found <strong>208 − 0.7 × age</strong> fits measured maximums better, especially after 40. The <strong>Karvonen</strong> method then places each zone within your heart-rate reserve: resting + intensity × (maximum − resting). At ${n(40, 0)} both formulas give ${n(maxHrFox(40), 0)} bpm; with a resting rate of ${n(60, 0)}, 70% of the reserve is ${n(karvonen(180, 60, 0.7), 0)} bpm.`,
      scope:
        "This page does the arithmetic only. A formula gives a population average, and the page does not say how hard you should exercise.",
      formulas: () => [
        "max HR = 220 − age",
        "max HR = 208 − 0.7 × age (Tanaka, 2001)",
        "Karvonen: target HR = resting HR + intensity × (max HR − resting HR)",
        "% of max: target HR = intensity × max HR",
      ],
      formulaText: (n) => [
        "220 − age goes back to Fox and colleagues in 1971, who drew it from a handful of earlier studies. Tanaka and colleagues noted that its validity had never been established in a sample with enough older adults. It is still what most charts and many watches use.",
        `Tanaka, Monahan and Seals (Journal of the American College of Cardiology, 2001) pooled 351 studies with 18,712 people and confirmed the result in a lab study of 514 healthy adults: 208 − 0.7 × age, the same for women and men and for active and sedentary people. The two formulas meet at 40; below that 220 − age gives more, above it less (${n(maxHrFox(60), 0)} against ${n(maxHrTanaka(60), 0)} bpm at 60). Gellish and colleagues (2007), following the same people over 25 years, found almost the same line, 207 − 0.7 × age.`,
        "Karvonen, Kentala and Mustala (1957) measured training intensity as a share of the heart-rate reserve, the gap between resting and maximum heart rate, rather than of the maximum alone. For the same percentage, Karvonen zones are higher than plain percentage-of-maximum zones, and they move with your resting rate.",
        "The five 10% bands from 50% to 100% are a common convention, not part of either paper; watch makers and coaches draw their zones differently. MedlinePlus gives 50–70% of maximum for moderate exercise and 70–85% for vigorous.",
      ],
      units: () => [
        "Heart rates are in beats per minute (bpm). Take your resting rate on waking, sitting or lying still, or use the resting value your watch reports over several days.",
        "If you have a maximum heart rate from an exercise test, enter it: it replaces both formulas.",
      ],
      example: (n) => {
        const max = maxHrTanaka(55);
        return [
          `A ${n(55, 0)}-year-old: 220 − ${n(55, 0)} = ${n(maxHrFox(55), 0)} bpm; 208 − 0.7 × ${n(55, 0)} = ${n(max, 1)} bpm.`,
          `With Tanaka's ${n(max, 1)} and a resting rate of ${n(65, 0)}, the reserve is ${n(max - 65, 1)} bpm. Karvonen at 60% is ${n(65, 0)} + 0.6 × ${n(max - 65, 1)} = <strong>${n(karvonen(max, 65, 0.6), 0)} bpm</strong>, and at 70%, ${n(karvonen(max, 65, 0.7), 0)} bpm. As plain percentages of the maximum, 60% and 70% would be ${n(0.6 * max, 0)} and ${n(0.7 * max, 0)} bpm.`,
        ];
      },
      tables: (n) => [
        {
          caption: "Maximum heart rate by age, two formulas (bpm)",
          head: ["Age", "220 − age", "208 − 0.7 × age", "Difference"],
        },
        {
          caption: `Zones for a ${n(40, 0)}-year-old with a resting rate of ${n(60, 0)} bpm (maximum ${n(180, 0)}, bpm)`,
          head: ["Zone", "Intensity", "Karvonen (reserve)", "% of maximum"],
        },
      ],
      limits: () => [
        "Age formulas describe averages. Measured maximums of people the same age spread widely around the line, so your own can differ from both formulas.",
        "Both formulas come from studies of adults.",
        "Medicines that slow the heart, such as beta-blockers, lower both resting and maximum heart rate; MedlinePlus advises asking your doctor for your range if you take blood pressure medicine.",
        "Wrist sensors can lag or misread at high intensity; a chest strap is usually closer.",
      ],
      meaning: () => [
        "Zones are a way to describe effort, not a measure of fitness. A heart rate in a given zone is not good or bad in itself.",
        "If you have a heart condition, or symptoms such as chest pain, faintness or unusual breathlessness during exercise, talk to your doctor before training by zones.",
      ],
      faqs: (n) => [
        {
          question: "What is the Karvonen formula?",
          answer:
            "Target heart rate = resting heart rate + intensity × (maximum heart rate − resting heart rate). The gap between maximum and resting is the heart-rate reserve.",
        },
        {
          question: "Is 220 minus age accurate?",
          answer: `It is a rough average. Tanaka's 208 − 0.7 × age matches measured maximums better, especially after 40: at 60, 220 − age gives ${n(maxHrFox(60), 0)} bpm and Tanaka ${n(maxHrTanaka(60), 0)}.`,
        },
        {
          question: "Why are my watch's zones different?",
          answer:
            "Watch makers choose their own maximum heart rate formula, zone boundaries and whether to use heart-rate reserve. Set the same maximum and resting rate in both to compare.",
        },
      ],
      learn: [],
      features: [
        "Maximum heart rate from 220 − age and from Tanaka (208 − 0.7 × age)",
        "Five zones by heart-rate reserve (Karvonen) or % of maximum",
        "Accepts a measured maximum heart rate",
      ],
    },

    "sleep-debt": {
      name: "Sleep debt calculator",
      summary: "Hours short of your sleep target over a week",
      formulaLine: "debt = target × nights − hours slept",
      title: "Sleep debt calculator: a week against your target",
      description:
        "Sleep debt = your target × nights − hours slept, over up to 7 nights. With the AASM/SRS adult recommendation (7 h or more) and the NSF table by age.",
      heading: "Sleep debt calculator",
      answer: (n) =>
        `Sleep debt is the gap between the sleep you aim for and the sleep you got: <strong>target × nights − hours slept</strong>. With a target of ${n(8, 0)} hours and a week of ${EXAMPLES.sleepWeek.map((hours) => n(hours, 1)).join(", ")} hours, the debt is ${n(WEEK.total, 1)} hours. For adults, the American Academy of Sleep Medicine and the Sleep Research Society recommend 7 hours or more a night (2015).`,
      scope:
        "This page adds hours only. It does not say how much sleep you need or what a debt means for you.",
      formulas: () => [
        "debt = target × nights − Σ hours slept",
        "each night: target − hours slept (negative when you slept more)",
      ],
      formulaText: () => [
        "There is no single published formula for sleep debt. This calculator keeps a simple running total, with nights over the target netted against nights under it. Some apps cap what a long night can pay back, or weight recent nights more; this calculator does neither.",
        "The target is yours to set. As a reference, the AASM and SRS consensus (Watson et al., 2015) recommends 7 hours or more a night on a regular basis for adults, and the National Sleep Foundation's panel (Hirshkowitz et al., 2015) gives ranges by age, in the table below.",
      ],
      units: () => [
        "Hours of sleep, not hours in bed: a sleep diary or a watch's sleep total, not the time between lights out and getting up. Enter 7.5 or 7,5 for seven and a half hours, or 7:30.",
        "Leave a night empty if you do not know it; the calculator counts only the nights you enter.",
      ],
      example: (n) => [
        `Target ${n(8, 0)} hours, seven nights: ${EXAMPLES.sleepWeek.map((hours) => n(hours, 1)).join(" + ")} = ${n(
          EXAMPLES.sleepWeek.reduce((a, b) => a + b, 0),
          1,
        )} hours slept.`,
        `${n(8, 0)} × 7 = ${n(56, 0)} hours aimed for, so the debt is ${n(56, 0)} − ${n(52.5, 1)} = <strong>${n(WEEK.total, 1)} hours</strong> (3 h 30 min), an average of ${n(WEEK.average, 1)} hours a night. The weekend's longer nights paid back 1.5 hours of it.`,
      ],
      tables: (n) => [
        {
          caption: "Recommended sleep by age, hours (National Sleep Foundation, 2015)",
          head: ["Age group", "Hours"],
          note: "For healthy people without a sleep disorder; the panel notes that needs vary from person to person. The AASM and SRS recommend 7 hours or more for adults.",
        },
        {
          caption: `The worked week, target ${n(8, 0)} hours`,
          head: ["Night", "Slept (h)", "Debt that night (h)", "Running total (h)"],
        },
      ],
      limits: () => [
        "Sleep trackers estimate sleep from movement and heart rate, and can count quiet wakefulness as sleep; a diary has its own errors. Compare like with like.",
        "The calculation counts every hour as equal. It says nothing about how deep or regular the sleep was, or whether a long night repays a short one.",
        "The NSF and AASM figures are for people without a sleep disorder; shift work, illness and some medicines change what applies.",
      ],
      meaning: () => [
        "A sleep debt figure is a running total, not a measurement of tiredness or of anything else.",
        "If you sleep poorly most nights, snore loudly or feel very sleepy in the day, talk to your doctor.",
      ],
      faqs: (n) => [
        {
          question: "How do you calculate sleep debt?",
          answer: `Multiply the hours you aim for by the number of nights, and subtract the hours you slept. ${n(8, 0)} hours × 7 nights = ${n(56, 0)}; after ${n(52.5, 1)} hours of sleep the debt is ${n(3.5, 1)} hours.`,
        },
        {
          question: "How much sleep do adults need?",
          answer:
            "The American Academy of Sleep Medicine and the Sleep Research Society recommend 7 hours or more a night for adults; the National Sleep Foundation gives 7 to 9 hours for adults aged 18 to 64 and 7 to 8 from 65.",
        },
        {
          question: "Can you catch up on lost sleep at the weekend?",
          answer:
            "In this calculation, extra hours on one night offset short nights. Whether that makes up for lost sleep in the body is a separate question, and this calculator does not answer it.",
        },
      ],
      learn: [],
      features: [
        "Adds up sleep debt over up to seven nights",
        "Accepts hours as 7.5, 7,5 or 7:30",
        "NSF recommended sleep by age",
      ],
    },
  },
};
