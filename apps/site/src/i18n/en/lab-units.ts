/**
 * The lab unit converters in English (#618): the hub and one page per
 * marker, rendered by `LabUnitsHub.astro` and `LabUnitPage.astro`. Numbers
 * come from `lib/labUnits.ts` through `n`, so the copy, the tables and the
 * calculator always agree. No reference ranges or thresholds are stated as
 * advice: each page says the lab's own range applies.
 */
import type { LabUnitsCopy } from "../lab-units";
import {
  B12_PMOL_L_PER_PG_ML as B12,
  CHOLESTEROL_MG_DL_PER_MMOL_L as CHOLESTEROL,
  CREATININE_UMOL_L_PER_MG_DL as CREATININE,
  ESTRADIOL_PMOL_L_PER_PG_ML as ESTRADIOL,
  FERRITIN_PMOL_L_PER_NG_ML as FERRITIN_PMOL,
  GLUCOSE_MG_DL_PER_MMOL_L as GLUCOSE,
  TESTOSTERONE_NG_DL_PER_NMOL_L as TESTOSTERONE,
  TRIGLYCERIDES_MMOL_L_PER_MG_DL as TRIGLYCERIDES,
  URIC_ACID_UMOL_L_PER_MG_DL as URIC_ACID,
  VITAMIN_D2_NMOL_L_PER_NG_ML as VITAMIN_D2,
  VITAMIN_D_IU_PER_UG as IU_PER_UG,
  VITAMIN_D_NMOL_L_PER_NG_ML as VITAMIN_D,
} from "../../lib/labUnits";

const hub = "/tools/lab-units";
const link = (slug: string, text: string) => `<a href="${hub}/${slug}">${text}</a>`;
const US = "United States";
const UK = "United Kingdom";
const PT = "Portugal";

export const labUnits: LabUnitsCopy = {
  ui: {
    eyebrow: "Lab unit converter",
    hubCrumb: "Lab unit converters",
    free: "It is free, works in your browser with no sign-up, and nothing you type leaves this page.",
    calculator: "Convert a result",
    hint: "Type in any box and the others update. A comma or a point both work as the decimal mark.",
    invalid: "Enter a number, such as 30 or 4.5.",
    noscript: "The calculator needs JavaScript. The formula and the tables below work without it.",
    formula: "The formula",
    table: "Common values",
    regions: "Which unit your lab uses",
    place: "Where",
    unit: "Usual unit on lab reports",
    example: "Worked example",
    notes: "Before you compare results",
    faq: "Questions",
    sources: "Sources",
    otherLanguage: "(in Portuguese)",
    related: "Other converters",
    checked: (date) => `Factors checked against these sources on ${date}.`,
    scope:
      "This page converts units only. It does not say what a result means for you: the reference range printed by your lab applies, and your doctor can explain it.",
    doseScope:
      "This page converts dose units only. It does not say how much vitamin D to take: follow the product's label or your doctor.",
    cta: {
      heading: "Keep your lab results in one private record",
      text: "OpenValens keeps your lab results marker by marker, so you can follow each one over the years, and it can show glucose, cholesterol, triglycerides and creatinine in mg/dL or mmol/L, whichever you prefer.",
      trial: "Start free trial",
      demo: "Try the demo",
    },
    browserRequirements: "The calculator needs JavaScript; the tables work without it.",
  },

  hub: {
    title: "Lab unit converters for blood test results",
    description:
      "Convert blood test results between US and SI units: glucose, cholesterol, HbA1c, vitamin D, B12, ferritin, creatinine and more, each factor sourced.",
    heading: "Lab unit converters",
    lede: "Convert a blood test result between the units used in the United States (mg/dL, ng/mL) and SI units (mmol/L, nmol/L). Each converter states its factor and where it comes from, with a table of common values both ways.",
    listHeading: "The converters",
    columns: { marker: "Marker", units: "Units", factor: "Factor" },
    factors: (n) => ({
      glucose: `mmol/L = mg/dL ÷ ${n(GLUCOSE, 3)}`,
      cholesterol: `mmol/L = mg/dL ÷ ${n(CHOLESTEROL, 2)}`,
      triglycerides: `mmol/L = mg/dL × ${n(TRIGLYCERIDES, 4)}`,
      hba1c: "mmol/mol = 10.93 × % − 23.5",
      "vitamin-d": `nmol/L = ng/mL × ${n(VITAMIN_D, 3)}`,
      "vitamin-d-dose": `IU = µg × ${n(IU_PER_UG, 0)}`,
      "vitamin-b12": `pmol/L = pg/mL × ${n(B12, 3)}`,
      ferritin: "µg/L = ng/mL (the same number)",
      creatinine: `µmol/L = mg/dL × ${n(CREATININE, 1)}`,
      "uric-acid": `µmol/L = mg/dL × ${n(URIC_ACID, 2)}`,
      testosterone: `nmol/L = ng/dL ÷ ${n(TESTOSTERONE, 2)}`,
      estradiol: `pmol/L = pg/mL × ${n(ESTRADIOL, 3)}`,
    }),
    systemsHeading: "Why the same test comes in two units",
    systems: [
      "Conventional units give the mass of a substance in a volume of blood, such as milligrams per decilitre (mg/dL). SI units, from the International System of Units, give the amount of substance, such as millimoles per litre (mmol/L). Going from one to the other uses the substance's molar mass, so every marker has its own factor: there is no single factor for all tests.",
      "Labs in the United States report most results in conventional units. Labs in the UK report SI units: mmol/L for glucose and cholesterol, nmol/L for vitamin D, mmol/mol for HbA1c. Labs in Portugal mostly report mass units, as the national catalogue of lab tests lists them (mg/dL, ng/mL, pg/mL), and HbA1c in both % and mmol/mol. Units still vary by lab, so read the unit printed next to each number.",
      "HbA1c is the exception: its two units, % (NGSP) and mmol/mol (IFCC), come from two reference systems and are linked by an equation, not a factor. Ferritin is the same number in ng/mL and µg/L.",
    ],
    compareHeading: "Before you compare two results",
    compare: [
      "Check the unit printed next to each number. A glucose of 100 is in mg/dL; a glucose of 5.6 is in mmol/L. Both can describe the same blood sample.",
      "Convert a result and its reference range together, with the same factor, if you need both in one unit.",
      "Reference ranges belong to the lab that set them: methods differ, so the range printed on each report applies to that report.",
      "Rounding moves the last digit. 5.6 mmol/L of glucose converts back to 101 mg/dL, not 100, because the lab rounded the result first.",
    ],
    faqs: [
      {
        question: "Why is there no single factor for all blood tests?",
        answer:
          "Because each factor comes from the molar mass of the substance measured. From mg/dL, glucose divides by 18.016, cholesterol by 38.67, and creatinine and uric acid multiply by 88.4 and 59.48 to give µmol/L.",
      },
      {
        question: "Which unit does my lab use?",
        answer:
          "The one printed next to each result on your report. In the United States that is usually mg/dL or ng/mL; in the UK, mmol/L, nmol/L or µmol/L. Labs in Portugal mostly report mg/dL, ng/mL and pg/mL, but units vary by lab.",
      },
      {
        question: "Does converting a result change what it means?",
        answer:
          "No. A converted value is the same measurement in another unit. Compare it with a reference range in the same unit, ideally the one from the lab that did the test.",
      },
    ],
  },

  markers: {
    glucose: {
      name: "Glucose",
      title: "Glucose mg/dL to mmol/L converter",
      description: `Convert blood glucose between mg/dL and mmol/L: mmol/L = mg/dL ÷ 18.016. Calculator, a table from 70 to 300 mg/dL, and the source of the factor.`,
      heading: "Glucose converter: mg/dL to mmol/L",
      answer: (n) =>
        `To convert blood glucose from mg/dL to mmol/L, divide by <strong>${n(GLUCOSE, 3)}</strong> (or multiply by 0.0555). To go from mmol/L to mg/dL, multiply by ${n(GLUCOSE, 3)}. So 100 mg/dL is ${n(100 / GLUCOSE, 1)} mmol/L, and 7.0 mmol/L is ${n(7 * GLUCOSE, 0)} mg/dL.`,
      inputLabels: ["Glucose in mg/dL", "Glucose in mmol/L"],
      formulas: (n) => [`mmol/L = mg/dL ÷ ${n(GLUCOSE, 3)}`, `mg/dL = mmol/L × ${n(GLUCOSE, 3)}`],
      formulaText: (n) => [
        `Glucose (C₆H₁₂O₆) has a molar mass of 180.16 g/mol (PubChem). One millimole per litre is 180.16 mg per litre, and a decilitre is a tenth of a litre, so 1 mmol/L is ${n(GLUCOSE, 3)} mg/dL.`,
        "Reference tables round the factor: Labcorp's SI table uses 18.02, and the NIDDK multiplies mg/dL by 0.0555. The results agree to one decimal in mmol/L.",
      ],
      tableCaptions: ["mg/dL to mmol/L", "mmol/L to mg/dL"],
      regions: [
        { place: US, text: "mg/dL" },
        { place: UK, text: "mmol/L" },
        {
          place: PT,
          text: "mg/dL; DGS guidance adds mmol/L in brackets. Reports call it <em>glicemia</em> or <em>glucose</em>.",
        },
      ],
      example: (n) => [
        `A US report shows a fasting glucose of 95 mg/dL. Divide by ${n(GLUCOSE, 3)}: 95 ÷ ${n(GLUCOSE, 3)} = ${n(95 / GLUCOSE, 3)}, which rounds to <strong>${n(95 / GLUCOSE, 1)} mmol/L</strong>.`,
        `The other way, a UK result of 6.1 mmol/L: 6.1 × ${n(GLUCOSE, 3)} = ${n(6.1 * GLUCOSE, 2)}, so <strong>${n(6.1 * GLUCOSE, 0)} mg/dL</strong>.`,
      ],
      notes: () => [
        "Labs give glucose in mmol/L with one decimal and in mg/dL as a whole number, so a value converted there and back can move by 1 mg/dL.",
        "The factor is the same for fasting, random and after-meal glucose: only the sample differs. The report says which one it is.",
        "A glucose meter or sensor shows the unit set for the country it is sold in; check the unit on the screen before comparing it with a lab result.",
        `HbA1c is not glucose and has its own units: see the ${link("hba1c", "HbA1c converter")}.`,
      ],
      faqs: (n) => [
        {
          question: "How do I convert mg/dL to mmol/L for glucose?",
          answer: `Divide by ${n(GLUCOSE, 3)}. For example, 100 mg/dL ÷ ${n(GLUCOSE, 3)} = ${n(100 / GLUCOSE, 1)} mmol/L.`,
        },
        {
          question: "Why do some charts divide by 18?",
          answer: `18 is the factor rounded. Glucose's molar mass is 180.16 g/mol, so the exact factor is ${n(GLUCOSE, 3)}; both give the same result to one decimal in almost every case.`,
        },
        {
          question: "Is 5.5 mmol/L the same as 100 mg/dL?",
          answer: `Close, but not quite: 5.5 mmol/L is ${n(5.5 * GLUCOSE, 0)} mg/dL, and 100 mg/dL is ${n(100 / GLUCOSE, 1)} mmol/L.`,
        },
      ],
      features: [
        "Converts glucose between mg/dL and mmol/L both ways",
        "Table of common values from 70 to 300 mg/dL",
      ],
    },

    cholesterol: {
      name: "Cholesterol (total, LDL, HDL)",
      title: "Cholesterol mg/dL to mmol/L converter: LDL, HDL",
      description:
        "Convert total, LDL and HDL cholesterol between mg/dL and mmol/L: mmol/L = mg/dL ÷ 38.67. Calculator, tables of common values and sources.",
      heading: "Cholesterol converter: mg/dL to mmol/L",
      answer: (n) =>
        `To convert total, LDL or HDL cholesterol from mg/dL to mmol/L, divide by <strong>${n(CHOLESTEROL, 2)}</strong> (or multiply by 0.02586). To go from mmol/L to mg/dL, multiply by ${n(CHOLESTEROL, 2)}. So an LDL of 100 mg/dL is ${n(100 / CHOLESTEROL, 2)} mmol/L.`,
      inputLabels: ["Cholesterol in mg/dL", "Cholesterol in mmol/L"],
      formulas: (n) => [
        `mmol/L = mg/dL ÷ ${n(CHOLESTEROL, 2)}`,
        `mg/dL = mmol/L × ${n(CHOLESTEROL, 2)}`,
      ],
      formulaText: () => [
        "Cholesterol (C₂₇H₄₆O) has a molar mass of about 386.7 g/mol (PubChem), so 1 mmol/L is 38.67 mg/dL. The Merck Manual's SI table multiplies mg/dL by 0.02586, which is the same factor.",
        "The same factor applies to total, LDL, HDL and non-HDL cholesterol: the lab measures the cholesterol each fraction carries. The NIDDK, Labcorp and Portugal's DGS round it to 0.0259; results then differ by at most 0.01 mmol/L in the usual range.",
      ],
      tableCaptions: ["mg/dL to mmol/L", "mmol/L to mg/dL"],
      regions: [
        { place: US, text: "mg/dL" },
        { place: UK, text: "mmol/L" },
        {
          place: PT,
          text: "mg/dL. The DGS gives the conversion itself: mg/dL × 0.0259 = mmol/L.",
        },
      ],
      example: (n) => [
        `A US report shows an LDL of 130 mg/dL: 130 ÷ ${n(CHOLESTEROL, 2)} = ${n(130 / CHOLESTEROL, 3)}, so <strong>${n(130 / CHOLESTEROL, 2)} mmol/L</strong>.`,
        `A UK total cholesterol of 5.2 mmol/L: 5.2 × ${n(CHOLESTEROL, 2)} = ${n(5.2 * CHOLESTEROL, 2)}, so <strong>${n(5.2 * CHOLESTEROL, 0)} mg/dL</strong>.`,
      ],
      notes: () => [
        `Triglycerides have a different molar mass and a different factor: use the ${link("triglycerides", "triglycerides converter")}.`,
        "Non-HDL cholesterol is total cholesterol minus HDL, and converts with the same factor.",
        "LDL may be measured or calculated from the other values; either way it is cholesterol, and the factor is the same.",
        "In mmol/L, cholesterol is usually given with one or two decimals, so a value converted back to mg/dL can move by 1 or 2.",
      ],
      faqs: (n) => [
        {
          question: "Is the factor the same for LDL and HDL?",
          answer: `Yes. Total, LDL, HDL and non-HDL cholesterol all convert with ${n(CHOLESTEROL, 2)}, because each one is a measure of cholesterol.`,
        },
        {
          question: "What is an LDL of 100 mg/dL in mmol/L?",
          answer: `${n(100 / CHOLESTEROL, 2)} mmol/L (100 ÷ ${n(CHOLESTEROL, 2)}).`,
        },
        {
          question: "Can I use this factor for triglycerides?",
          answer: `No. Triglycerides convert with mg/dL × ${n(TRIGLYCERIDES, 4)}, about 2.3 times the cholesterol factor.`,
        },
      ],
      features: [
        "Converts total, LDL and HDL cholesterol between mg/dL and mmol/L",
        "Tables of common values both ways",
      ],
    },

    triglycerides: {
      name: "Triglycerides",
      title: "Triglycerides mg/dL to mmol/L converter",
      description:
        "Convert triglycerides between mg/dL and mmol/L: mmol/L = mg/dL × 0.0113. Calculator, tables of common values, and why the factor differs from cholesterol's.",
      heading: "Triglycerides converter: mg/dL to mmol/L",
      answer: (n) =>
        `To convert triglycerides from mg/dL to mmol/L, multiply by <strong>${n(TRIGLYCERIDES, 4)}</strong>. To go from mmol/L to mg/dL, divide by ${n(TRIGLYCERIDES, 4)} (about × ${n(1 / TRIGLYCERIDES, 1)}). So 150 mg/dL is ${n(150 * TRIGLYCERIDES, 2)} mmol/L.`,
      inputLabels: ["Triglycerides in mg/dL", "Triglycerides in mmol/L"],
      formulas: (n) => [
        `mmol/L = mg/dL × ${n(TRIGLYCERIDES, 4)}`,
        `mg/dL = mmol/L ÷ ${n(TRIGLYCERIDES, 4)}`,
      ],
      formulaText: (n) => [
        `Blood triglycerides are a mix of molecules, so conversion tables use one of them as the reference: triolein, with a molar mass of 885.4 g/mol (PubChem). The NIDDK, Labcorp and the Merck Manual all give mg/dL × ${n(TRIGLYCERIDES, 4)} = mmol/L; Labcorp gives ${n(1 / TRIGLYCERIDES, 1)} for the other direction.`,
        "Triolein's molar mass gives 0.01129, so the published factor is the same to three significant figures.",
      ],
      tableCaptions: ["mg/dL to mmol/L", "mmol/L to mg/dL"],
      regions: [
        { place: US, text: "mg/dL" },
        { place: UK, text: "mmol/L" },
        { place: PT, text: "mg/dL; reports call them <em>triglicéridos</em>." },
      ],
      example: (n) => [
        `A US report shows triglycerides of 180 mg/dL: 180 × ${n(TRIGLYCERIDES, 4)} = ${n(180 * TRIGLYCERIDES, 3)}, so <strong>${n(180 * TRIGLYCERIDES, 2)} mmol/L</strong>.`,
        `A UK result of 1.2 mmol/L: 1.2 ÷ ${n(TRIGLYCERIDES, 4)} = ${n(1.2 / TRIGLYCERIDES, 1)}, so <strong>${n(1.2 / TRIGLYCERIDES, 0)} mg/dL</strong>.`,
      ],
      notes: () => [
        `Don't use the cholesterol factor here. Cholesterol divides by 38.67; triglycerides, as a heavier molecule, divide by about 88.5. See the ${link("cholesterol", "cholesterol converter")}.`,
        "Reports say whether the sample was taken fasting. A fasting and a non-fasting result are different measurements, so compare like with like.",
        "Triglycerides in mmol/L are given with one or two decimals; a value converted back to mg/dL can move by a few units.",
      ],
      faqs: (n) => [
        {
          question: "What is 150 mg/dL of triglycerides in mmol/L?",
          answer: `${n(150 * TRIGLYCERIDES, 2)} mmol/L (150 × ${n(TRIGLYCERIDES, 4)}).`,
        },
        {
          question: "Why is the factor different from cholesterol's?",
          answer:
            "Because the molecules differ in mass. Triglycerides are converted as triolein, about 885 g/mol, while cholesterol is about 387 g/mol.",
        },
      ],
      features: [
        "Converts triglycerides between mg/dL and mmol/L both ways",
        "Tables of common values both ways",
      ],
    },

    hba1c: {
      name: "HbA1c",
      title: "HbA1c converter: % to mmol/mol, with eAG",
      description:
        "Convert HbA1c between % (NGSP) and mmol/mol (IFCC): mmol/mol = 10.93 × % − 23.5, so 7% = 53. Also shows estimated average glucose (ADAG).",
      heading: "HbA1c converter: % to mmol/mol",
      answer: (n) =>
        `HbA1c in mmol/mol (IFCC) = <strong>10.93 × HbA1c in % (NGSP) − 23.5</strong>. So 7% is ${n(10.93 * 7 - 23.5, 0)} mmol/mol, and 48 mmol/mol is ${n(0.09148 * 48 + 2.152, 1)}%. The calculator also shows the estimated average glucose (eAG) for the result.`,
      inputLabels: ["HbA1c in % (NGSP)", "HbA1c in mmol/mol (IFCC)"],
      derivedHeading: "Estimated average glucose (ADAG)",
      formulas: () => [
        "mmol/mol = 10.93 × % − 23.5",
        "% = 0.09148 × mmol/mol + 2.152",
        "eAG (mg/dL) = 28.7 × % − 46.7",
        "eAG (mmol/L) = 1.5944 × % − 2.594",
      ],
      formulaText: () => [
        "HbA1c has no molar-mass factor. Its two units come from two reference systems: the percentage is the NGSP scale, aligned with the DCCT study, and mmol/mol is the IFCC reference method. The NGSP publishes the master equation that links them, in both directions, as above.",
        "The estimated average glucose comes from the ADAG study (Nathan and colleagues, <em>Diabetes Care</em>, 2008), which compared HbA1c with frequent glucose measurements over three months. Its regression lines give eAG in mg/dL and in mmol/L; the American Diabetes Association's calculator and the NGSP use the same lines.",
      ],
      tableCaptions: [
        "% (NGSP) to mmol/mol (IFCC)",
        "mmol/mol (IFCC) to % (NGSP)",
        "% to estimated average glucose",
      ],
      regions: [
        { place: US, text: "% (NGSP)" },
        {
          place: UK,
          text: "mmol/mol (IFCC). Diabetes UK says mmol/mol has been the standard since 2009.",
        },
        {
          place: PT,
          text: "Both. DGS Norma 033/2011 asks labs to report mmol/mol (IFCC) and % (NGSP), and recommends showing the estimated average glucose. Some reports lead with one unit only, so check which.",
        },
      ],
      example: (n) => [
        `A US report shows HbA1c 6.8%. In mmol/mol: 10.93 × 6.8 − 23.5 = ${n(10.93 * 6.8 - 23.5, 2)}, so <strong>${n(10.93 * 6.8 - 23.5, 0)} mmol/mol</strong>.`,
        `Its estimated average glucose: 28.7 × 6.8 − 46.7 = ${n(28.7 * 6.8 - 46.7, 2)}, so <strong>${n(28.7 * 6.8 - 46.7, 0)} mg/dL</strong>; in mmol/L, 1.5944 × 6.8 − 2.594 = <strong>${n(1.5944 * 6.8 - 2.594, 1)} mmol/L</strong>.`,
        `The other way, a UK result of 42 mmol/mol: 0.09148 × 42 + 2.152 = ${n(0.09148 * 42 + 2.152, 3)}, so <strong>${n(0.09148 * 42 + 2.152, 1)}%</strong>.`,
      ],
      notes: () => [
        "The equations hold for results from NGSP-certified methods, which most labs use. A report that names another method may need the lab's own conversion.",
        "mmol/mol (HbA1c) and mmol/L (glucose) are different quantities. A HbA1c of 48 mmol/mol is not a glucose of 48.",
        "The eAG is the average glucose the ADAG study found for each HbA1c, with a wide spread between people. It is an estimate, not a measurement of your glucose.",
        "HbA1c in mmol/mol is a whole number and in % has one decimal, so a converted value can differ by 1 mmol/mol from the lab's own figure.",
      ],
      faqs: (n) => [
        {
          question: "What is 7% HbA1c in mmol/mol?",
          answer: `${n(10.93 * 7 - 23.5, 0)} mmol/mol (10.93 × 7 − 23.5 = ${n(10.93 * 7 - 23.5, 2)}).`,
        },
        {
          question: "What is 48 mmol/mol in %?",
          answer: `${n(0.09148 * 48 + 2.152, 1)}% (0.09148 × 48 + 2.152 = ${n(0.09148 * 48 + 2.152, 2)}).`,
        },
        {
          question: "What is eAG?",
          answer: `The estimated average glucose: the average blood glucose that goes with an HbA1c result, from the ADAG study. For 7% it is ${n(28.7 * 7 - 46.7, 0)} mg/dL (${n(1.5944 * 7 - 2.594, 1)} mmol/L).`,
        },
      ],
      features: [
        "Converts HbA1c between % (NGSP) and mmol/mol (IFCC) both ways",
        "Shows the estimated average glucose (ADAG) in mg/dL and mmol/L",
        "Tables of common values",
      ],
    },

    "vitamin-d": {
      name: "Vitamin D (25-OH)",
      title: "Vitamin D ng/mL to nmol/L converter (25-OH D)",
      description:
        "Convert 25-hydroxyvitamin D between ng/mL and nmol/L: nmol/L = ng/mL × 2.496, so 30 ng/mL = 74.9 nmol/L. Calculator and a table from 10 to 150 ng/mL.",
      heading: "Vitamin D converter: ng/mL to nmol/L",
      answer: (n) =>
        `To convert a vitamin D (25-hydroxyvitamin D) result from ng/mL to nmol/L, multiply by <strong>${n(VITAMIN_D, 3)}</strong>. To go from nmol/L to ng/mL, divide by ${n(VITAMIN_D, 3)} (or multiply by 0.4006). So 30 ng/mL is ${n(30 * VITAMIN_D, 1)} nmol/L, and 50 nmol/L is ${n(50 / VITAMIN_D, 1)} ng/mL.`,
      inputLabels: ["Vitamin D (25-OH) in ng/mL", "Vitamin D (25-OH) in nmol/L"],
      formulas: (n) => [
        `nmol/L = ng/mL × ${n(VITAMIN_D, 3)}`,
        `ng/mL = nmol/L ÷ ${n(VITAMIN_D, 3)}`,
      ],
      formulaText: (n) => [
        `A vitamin D blood test measures 25-hydroxyvitamin D, written 25(OH)D, the form that circulates. The CDC's analytical note for the NHANES survey gives 1 ng/mL = 2.4959 nmol/L for total 25(OH)D and 25(OH)D3, and the Merck Manual uses ${n(VITAMIN_D, 3)}.`,
        `Many charts round it to 2.5, or say 1 nmol/L = 0.4 ng/mL. The difference is under 0.2%, smaller than the rounding on most reports.`,
      ],
      tableCaptions: ["ng/mL to nmol/L", "nmol/L to ng/mL"],
      regions: [
        { place: US, text: "ng/mL (MedlinePlus gives both units)" },
        { place: UK, text: "nmol/L" },
        {
          place: PT,
          text: "ng/mL in the national catalogue of lab tests; DGS Norma 004/2019 writes both units.",
        },
      ],
      example: (n) => [
        `A US report shows 25(OH)D at 22 ng/mL: 22 × ${n(VITAMIN_D, 3)} = ${n(22 * VITAMIN_D, 3)}, so <strong>${n(22 * VITAMIN_D, 1)} nmol/L</strong>.`,
        `A UK report shows 60 nmol/L: 60 ÷ ${n(VITAMIN_D, 3)} = ${n(60 / VITAMIN_D, 3)}, so <strong>${n(60 / VITAMIN_D, 1)} ng/mL</strong>.`,
      ],
      notes: (n) => [
        `Vitamin D2 and D3: the CDC gives a slightly different factor for 25(OH)D2 alone, 1 ng/mL = ${n(VITAMIN_D2, 4)} nmol/L. Reports of total 25(OH)D use ${n(VITAMIN_D, 3)}. If your report lists D2 and D3 separately, the CDC adds them in nmol/L, not ng/mL.`,
        `This page is for blood results. Supplement doses in IU or µg are a different conversion: see the ${link("vitamin-d-iu", "vitamin D IU to µg converter")}.`,
        "1,25-dihydroxyvitamin D is a different test, reported in pg/mL or pmol/L; this factor is not for it.",
        "Different methods can give different values on the same sample, so compare results from the same lab where you can.",
      ],
      faqs: (n) => [
        {
          question: "What is 30 ng/mL of vitamin D in nmol/L?",
          answer: `${n(30 * VITAMIN_D, 1)} nmol/L (30 × ${n(VITAMIN_D, 3)}).`,
        },
        {
          question: "What is 50 nmol/L of vitamin D in ng/mL?",
          answer: `${n(50 / VITAMIN_D, 1)} ng/mL (50 ÷ ${n(VITAMIN_D, 3)}).`,
        },
        {
          question: "Why do some charts multiply by 2.5?",
          answer: `2.5 is ${n(VITAMIN_D, 3)} rounded. The results differ by less than 0.2%, which is below the rounding on most reports.`,
        },
      ],
      features: [
        "Converts 25-hydroxyvitamin D between ng/mL and nmol/L both ways",
        "Table of common values from 10 to 150 ng/mL",
      ],
    },

    "vitamin-d-dose": {
      name: "Vitamin D dose (IU and µg)",
      title: "Vitamin D IU to mcg (µg) converter",
      description:
        "Convert vitamin D doses between IU and micrograms: 1 µg = 40 IU, so 1,000 IU = 25 µg. For supplement labels; this is not a blood test unit.",
      heading: "Vitamin D dose converter: IU to µg",
      answer: (n) =>
        `For vitamin D, <strong>1 µg = ${n(IU_PER_UG, 0)} IU</strong>. Divide IU by ${n(IU_PER_UG, 0)} to get micrograms (µg, also written mcg), or multiply µg by ${n(IU_PER_UG, 0)} to get IU. So ${n(1000, 0)} IU is ${n(1000 / IU_PER_UG, 0)} µg, and 400 IU is ${n(400 / IU_PER_UG, 0)} µg. These are units of a dose, not of a blood test.`,
      inputLabels: ["Vitamin D in micrograms (µg)", "Vitamin D in international units (IU)"],
      formulas: (n) => [`IU = µg × ${n(IU_PER_UG, 0)}`, `µg = IU ÷ ${n(IU_PER_UG, 0)}`],
      formulaText: (n) => [
        `The NHS states that 1 microgram of vitamin D is equal to 40 IU, so 10 micrograms is 400 IU. The labelling guidance of the US Food and Drug Administration gives the same factor: 1 mcg of cholecalciferol (D3) is 40 IU, so µg = IU × 0.025.`,
        `These are dose units, for what is in a tablet, a capsule or drops. A blood result in ng/mL or nmol/L converts with a different factor: see the ${link("vitamin-d", "vitamin D blood test converter")}. ${n(IU_PER_UG, 0)} IU per µg holds for vitamin D only.`,
      ],
      tableCaptions: ["IU to µg", "µg to IU"],
      regions: [
        {
          place: US,
          text: "Supplement Facts labels give vitamin D in mcg, and may add IU, under US Food and Drug Administration rules.",
        },
        { place: UK, text: "Micrograms; the NHS gives IU beside them." },
        {
          place: PT,
          text: "The DGS writes doses as UI with µg in brackets, such as 400 UI (10 µg); medicine leaflets often do the same.",
        },
      ],
      example: (n) => [
        `A bottle says ${n(2000, 0)} IU per capsule: ${n(2000, 0)} ÷ ${n(IU_PER_UG, 0)} = <strong>${n(2000 / IU_PER_UG, 0)} µg</strong>.`,
        `A label says 25 µg: 25 × ${n(IU_PER_UG, 0)} = <strong>${n(25 * IU_PER_UG, 0)} IU</strong>.`,
      ],
      notes: () => [
        "40 IU per µg is for vitamin D only. Vitamins A and E have their own IU definitions, so this factor does not carry over.",
        "Drops are often labelled per drop and per millilitre: check which one a number refers to.",
        "mcg and µg are the same unit, a millionth of a gram. mg (milligram) is a thousand times larger: don't mix them up.",
      ],
      faqs: (n) => [
        {
          question: "How many µg is 1,000 IU of vitamin D?",
          answer: `${n(1000 / IU_PER_UG, 0)} µg (1,000 ÷ ${n(IU_PER_UG, 0)}).`,
        },
        {
          question: "Is mcg the same as µg?",
          answer:
            "Yes. Both mean microgram, a millionth of a gram; mcg is used where the µ sign is hard to print.",
        },
        {
          question: "Can I use IU to convert my vitamin D blood test?",
          answer:
            "No. IU and µg measure a dose. A blood test reports a concentration in ng/mL or nmol/L, which converts with 2.496.",
        },
      ],
      features: ["Converts vitamin D doses between IU and µg both ways", "Tables of common doses"],
    },

    "vitamin-b12": {
      name: "Vitamin B12",
      title: "Vitamin B12 pg/mL to pmol/L converter",
      description:
        "Convert vitamin B12 between pg/mL and pmol/L: pmol/L = pg/mL × 0.738. A result in ng/L is the same number as in pg/mL. Calculator and tables.",
      heading: "Vitamin B12 converter: pg/mL to pmol/L",
      answer: (n) =>
        `To convert vitamin B12 from pg/mL to pmol/L, multiply by <strong>${n(B12, 3)}</strong>. To go from pmol/L to pg/mL, divide by ${n(B12, 3)} (or multiply by ${n(1 / B12, 3)}). So 300 pg/mL is ${n(300 * B12, 0)} pmol/L. A result in ng/L is the same number as in pg/mL.`,
      inputLabels: ["Vitamin B12 in pg/mL (or ng/L)", "Vitamin B12 in pmol/L"],
      formulas: (n) => [`pmol/L = pg/mL × ${n(B12, 3)}`, `pg/mL = pmol/L ÷ ${n(B12, 3)}`],
      formulaText: () => [
        "Vitamin B12 is measured as cobalamin; cyanocobalamin has a molar mass of 1355.4 g/mol (PubChem), so 1 pg/mL is 0.738 pmol/L. Labcorp's SI table uses 0.738 (738 per ng/mL); the Merck Manual uses 0.7373. The two differ by under 0.1%.",
        "A picogram per millilitre is the same as a nanogram per litre: a litre is 1,000 millilitres, and a nanogram is 1,000 picograms. UK labs often write ng/L.",
      ],
      tableCaptions: ["pg/mL (or ng/L) to pmol/L", "pmol/L to pg/mL (or ng/L)"],
      regions: [
        { place: US, text: "pg/mL (MedlinePlus gives pmol/L too)" },
        { place: UK, text: "ng/L, the same number as pg/mL; some labs use pmol/L" },
        { place: PT, text: "pg/mL in the national catalogue of lab tests; some labs write ng/L" },
      ],
      example: (n) => [
        `A US report shows B12 at 450 pg/mL: 450 × ${n(B12, 3)} = ${n(450 * B12, 2)}, so <strong>${n(450 * B12, 0)} pmol/L</strong>.`,
        `A report in pmol/L shows 250: 250 ÷ ${n(B12, 3)} = ${n(250 / B12, 1)}, so <strong>${n(250 / B12, 0)} pg/mL</strong>.`,
      ],
      notes: () => [
        "ng/L and pg/mL need no conversion: 400 ng/L is 400 pg/mL.",
        "Active B12 (holotranscobalamin) is a different test, reported in pmol/L. This converter is for total vitamin B12.",
        "Folate is often reported next to B12 but has its own units and factor.",
      ],
      faqs: (n) => [
        {
          question: "What is 300 pg/mL of B12 in pmol/L?",
          answer: `${n(300 * B12, 0)} pmol/L (300 × ${n(B12, 3)}).`,
        },
        {
          question: "Is ng/L the same as pg/mL?",
          answer: "Yes. 1 ng/L = 1 pg/mL, so a B12 of 400 ng/L is 400 pg/mL.",
        },
      ],
      features: [
        "Converts vitamin B12 between pg/mL (ng/L) and pmol/L both ways",
        "Tables of common values both ways",
      ],
    },

    ferritin: {
      name: "Ferritin",
      title: "Ferritin ng/mL to µg/L: the same number",
      description:
        "Ferritin in ng/mL and µg/L is the same number: 1 ng/mL = 1 µg/L. Why the units look different, when pmol/L appears, and a table of common values.",
      heading: "Ferritin converter: ng/mL to µg/L",
      answer: () =>
        "Ferritin needs no conversion between ng/mL and µg/L: <strong>1 ng/mL = 1 µg/L</strong>, so 50 ng/mL is 50 µg/L. The units are written differently but measure the same thing.",
      inputLabels: ["Ferritin in ng/mL", "Ferritin in µg/L"],
      formulas: () => ["µg/L = ng/mL", "ng/mL = µg/L"],
      formulaText: (n) => [
        "A nanogram is a thousandth of a microgram, and a millilitre is a thousandth of a litre. The two thousandths cancel, so a nanogram per millilitre is a microgram per litre. Labcorp's SI table lists ferritin with a factor of 1.",
        `Ferritin is a large protein, and labs almost never report it in moles. The Merck Manual's converter gives 1 ng/mL = ${n(FERRITIN_PMOL, 3)} pmol/L; if a report ever uses pmol/L, divide by ${n(FERRITIN_PMOL, 3)} to get ng/mL.`,
      ],
      tableCaptions: ["ng/mL to µg/L"],
      regions: [
        { place: US, text: "ng/mL" },
        { place: UK, text: "µg/L" },
        { place: PT, text: "ng/mL in the national catalogue of lab tests" },
      ],
      example: () => [
        "A US report shows ferritin at 85 ng/mL. A UK report would print the same result as <strong>85 µg/L</strong>.",
        "Written with mcg, as some reports do, it is 85 mcg/L: the same unit again.",
      ],
      notes: () => [
        "mcg/L and µg/L are the same unit.",
        "Serum iron is a different test, reported in µg/dL or µmol/L, with its own factor. Don't convert it as ferritin.",
        "Ferritin, iron and transferrin saturation are often printed together, each in its own unit.",
      ],
      faqs: (n) => [
        {
          question: "Is ng/mL the same as µg/L for ferritin?",
          answer: "Yes. 1 ng/mL = 1 µg/L, so the number does not change.",
        },
        {
          question: "Is ferritin ever reported in pmol/L?",
          answer: `Rarely. The Merck Manual gives 1 ng/mL = ${n(FERRITIN_PMOL, 3)} pmol/L; labs in the US, the UK and Portugal report ng/mL or µg/L.`,
        },
      ],
      features: ["Shows ferritin in ng/mL and µg/L", "Table of common values"],
    },

    creatinine: {
      name: "Creatinine",
      title: "Creatinine µmol/L to mg/dL converter",
      description:
        "Convert serum creatinine between µmol/L and mg/dL: mg/dL = µmol/L ÷ 88.4. Calculator, tables of common values and the source of the factor.",
      heading: "Creatinine converter: µmol/L to mg/dL",
      answer: (n) =>
        `To convert creatinine from µmol/L to mg/dL, divide by <strong>${n(CREATININE, 1)}</strong>. To go from mg/dL to µmol/L, multiply by ${n(CREATININE, 1)}. So 88 µmol/L is ${n(88 / CREATININE, 2)} mg/dL, and 1.2 mg/dL is ${n(1.2 * CREATININE, 0)} µmol/L.`,
      inputLabels: ["Creatinine in mg/dL", "Creatinine in µmol/L"],
      formulas: (n) => [
        `mg/dL = µmol/L ÷ ${n(CREATININE, 1)}`,
        `µmol/L = mg/dL × ${n(CREATININE, 1)}`,
      ],
      formulaText: () => [
        "Creatinine (C₄H₇N₃O) has a molar mass of 113.12 g/mol (PubChem), so 1 mg/dL is 88.4 µmol/L. The NIDDK and the KDIGO guideline both divide µmol/L by 88.4 to get mg/dL.",
        "Equations that estimate kidney function from creatinine, such as CKD-EPI, are written with creatinine in mg/dL, which is why the NIDDK states the factor with them.",
      ],
      tableCaptions: ["mg/dL to µmol/L", "µmol/L to mg/dL"],
      regions: [
        { place: US, text: "mg/dL" },
        { place: UK, text: "µmol/L" },
        { place: PT, text: "mg/dL" },
      ],
      example: (n) => [
        `A UK report shows creatinine at 75 µmol/L: 75 ÷ ${n(CREATININE, 1)} = ${n(75 / CREATININE, 3)}, so <strong>${n(75 / CREATININE, 2)} mg/dL</strong>.`,
        `A US report shows 0.9 mg/dL: 0.9 × ${n(CREATININE, 1)} = ${n(0.9 * CREATININE, 2)}, so <strong>${n(0.9 * CREATININE, 0)} µmol/L</strong>.`,
      ],
      notes: () => [
        "In µmol/L creatinine is a whole number, and in mg/dL it has two decimals, so a value converted back can move by 1 µmol/L.",
        "Urine creatinine, and the albumin-to-creatinine ratio (mg/mmol or mg/g), use other units; this converter is for creatinine in blood.",
        "eGFR is calculated from creatinine with your age and sex; it is not a unit conversion.",
      ],
      faqs: (n) => [
        {
          question: "What is 1 mg/dL of creatinine in µmol/L?",
          answer: `${n(CREATININE, 1)} µmol/L.`,
        },
        {
          question: "How do I convert creatinine from µmol/L to mg/dL?",
          answer: `Divide by ${n(CREATININE, 1)}. For example, 70 µmol/L ÷ ${n(CREATININE, 1)} = ${n(70 / CREATININE, 2)} mg/dL.`,
        },
      ],
      features: [
        "Converts serum creatinine between mg/dL and µmol/L both ways",
        "Tables of common values both ways",
      ],
    },

    "uric-acid": {
      name: "Uric acid",
      title: "Uric acid mg/dL to µmol/L converter",
      description:
        "Convert uric acid (urate) between mg/dL and µmol/L: µmol/L = mg/dL × 59.48. Calculator, tables of common values and the source of the factor.",
      heading: "Uric acid converter: mg/dL to µmol/L",
      answer: (n) =>
        `To convert uric acid from mg/dL to µmol/L, multiply by <strong>${n(URIC_ACID, 2)}</strong>. To go from µmol/L to mg/dL, divide by ${n(URIC_ACID, 2)}. So 6 mg/dL is ${n(6 * URIC_ACID, 0)} µmol/L, and 360 µmol/L is ${n(360 / URIC_ACID, 1)} mg/dL.`,
      inputLabels: ["Uric acid in mg/dL", "Uric acid in µmol/L"],
      formulas: (n) => [
        `µmol/L = mg/dL × ${n(URIC_ACID, 2)}`,
        `mg/dL = µmol/L ÷ ${n(URIC_ACID, 2)}`,
      ],
      formulaText: () => [
        "Uric acid (C₅H₄N₄O₃) has a molar mass of 168.11 g/mol (PubChem), so 1 mg/dL is 59.48 µmol/L. The Merck Manual rounds the factor to 59.5.",
        "Some charts use 60, which is under 1% off: 6 mg/dL becomes 360 µmol/L instead of 357.",
      ],
      tableCaptions: ["mg/dL to µmol/L", "µmol/L to mg/dL"],
      regions: [
        { place: US, text: "mg/dL" },
        { place: UK, text: "µmol/L; the test is often called urate" },
        { place: PT, text: "mg/dL; reports call it <em>ácido úrico</em>" },
      ],
      example: (n) => [
        `A US report shows uric acid at 5.4 mg/dL: 5.4 × ${n(URIC_ACID, 2)} = ${n(5.4 * URIC_ACID, 2)}, so <strong>${n(5.4 * URIC_ACID, 0)} µmol/L</strong>.`,
        `A UK report shows urate at 420 µmol/L: 420 ÷ ${n(URIC_ACID, 2)} = ${n(420 / URIC_ACID, 2)}, so <strong>${n(420 / URIC_ACID, 1)} mg/dL</strong>.`,
      ],
      notes: () => [
        "Urate and uric acid are the same result on a lab report.",
        "With the rounded factor 60, a result close to a range limit can land on the other side of it. Compare with the range in the report's own unit.",
        "Urine uric acid is usually reported per 24 hours, in other units; this converter is for blood.",
      ],
      faqs: (n) => [
        {
          question: "What is 6 mg/dL of uric acid in µmol/L?",
          answer: `${n(6 * URIC_ACID, 0)} µmol/L (6 × ${n(URIC_ACID, 2)}).`,
        },
        {
          question: "Why do some charts multiply by 60?",
          answer: `60 is ${n(URIC_ACID, 2)} rounded for mental arithmetic. It is under 1% off.`,
        },
      ],
      features: [
        "Converts uric acid between mg/dL and µmol/L both ways",
        "Tables of common values both ways",
      ],
    },

    testosterone: {
      name: "Testosterone",
      title: "Testosterone ng/dL to nmol/L converter",
      description:
        "Convert total testosterone between ng/dL, nmol/L and ng/mL: nmol/L = ng/dL ÷ 28.84 (× 0.0347). Calculator and tables of common values.",
      heading: "Testosterone converter: ng/dL to nmol/L",
      answer: (n) =>
        `To convert total testosterone from ng/dL to nmol/L, divide by <strong>${n(TESTOSTERONE, 2)}</strong> (or multiply by 0.0347). To go from nmol/L to ng/dL, multiply by ${n(TESTOSTERONE, 2)}. So 300 ng/dL is ${n(300 / TESTOSTERONE, 1)} nmol/L. Some labs report ng/mL: 1 ng/mL = 100 ng/dL.`,
      inputLabels: ["Testosterone in ng/dL", "Testosterone in nmol/L", "Testosterone in ng/mL"],
      formulas: (n) => [
        `nmol/L = ng/dL ÷ ${n(TESTOSTERONE, 2)}`,
        `ng/dL = nmol/L × ${n(TESTOSTERONE, 2)}`,
        "ng/dL = ng/mL × 100",
      ],
      formulaText: () => [
        "Testosterone (C₁₉H₂₈O₂) has a molar mass of 288.4 g/mol (PubChem), so 1 nmol/L is 28.84 ng/dL. Labcorp's SI table and the Merck Manual multiply ng/dL by 0.0347, which is 1 ÷ 28.84 rounded.",
        "A decilitre is a tenth of a litre and a millilitre a thousandth, so 1 ng/mL is 100 ng/dL.",
      ],
      tableCaptions: [
        "ng/dL to nmol/L and ng/mL",
        "nmol/L to ng/dL and ng/mL",
        "ng/mL to ng/dL and nmol/L",
      ],
      regions: [
        { place: US, text: "ng/dL (MedlinePlus gives nmol/L too)" },
        { place: UK, text: "nmol/L" },
        {
          place: PT,
          text: "ng/mL in the national catalogue of lab tests; ng/dL also appears. Check the unit on your report.",
        },
      ],
      example: (n) => [
        `A US report shows total testosterone at 450 ng/dL: 450 ÷ ${n(TESTOSTERONE, 2)} = ${n(450 / TESTOSTERONE, 2)}, so <strong>${n(450 / TESTOSTERONE, 1)} nmol/L</strong>, or 4.50 ng/mL.`,
        `A UK result of 18 nmol/L: 18 × ${n(TESTOSTERONE, 2)} = ${n(18 * TESTOSTERONE, 2)}, so <strong>${n(18 * TESTOSTERONE, 0)} ng/dL</strong>.`,
      ],
      notes: () => [
        "ng/dL and ng/mL differ by a factor of 100. A result of 4.5 is in ng/mL; 450 is in ng/dL.",
        "This converts total testosterone. Free testosterone is a much smaller number, reported in pg/mL or pmol/L, and is not comparable with total.",
        "Results vary through the day, so reports often note the time the sample was taken.",
      ],
      faqs: (n) => [
        {
          question: "What is 300 ng/dL of testosterone in nmol/L?",
          answer: `${n(300 / TESTOSTERONE, 1)} nmol/L (300 ÷ ${n(TESTOSTERONE, 2)}).`,
        },
        {
          question: "What is 20 nmol/L in ng/dL?",
          answer: `${n(20 * TESTOSTERONE, 0)} ng/dL (20 × ${n(TESTOSTERONE, 2)}).`,
        },
        {
          question: "How do I convert ng/mL to ng/dL?",
          answer: "Multiply by 100. For example, 5 ng/mL is 500 ng/dL.",
        },
      ],
      features: [
        "Converts total testosterone between ng/dL, nmol/L and ng/mL",
        "Tables of common values from each unit",
      ],
    },

    estradiol: {
      name: "Estradiol",
      title: "Estradiol pg/mL to pmol/L converter",
      description:
        "Convert estradiol (E2) between pg/mL and pmol/L: pmol/L = pg/mL × 3.671. Calculator, tables of common values and the source of the factor.",
      heading: "Estradiol converter: pg/mL to pmol/L",
      answer: (n) =>
        `To convert estradiol from pg/mL to pmol/L, multiply by <strong>${n(ESTRADIOL, 3)}</strong>. To go from pmol/L to pg/mL, divide by ${n(ESTRADIOL, 3)} (or multiply by 0.2724). So 50 pg/mL is ${n(50 * ESTRADIOL, 0)} pmol/L.`,
      inputLabels: ["Estradiol in pg/mL", "Estradiol in pmol/L"],
      formulas: (n) => [
        `pmol/L = pg/mL × ${n(ESTRADIOL, 3)}`,
        `pg/mL = pmol/L ÷ ${n(ESTRADIOL, 3)}`,
      ],
      formulaText: () => [
        "Estradiol (17β-estradiol, E2, C₁₈H₂₄O₂) has a molar mass of 272.4 g/mol (PubChem), so 1 pg/mL is 3.671 pmol/L. The Merck Manual uses 3.671; Labcorp's table rounds to 3.67.",
        "pg/mL is the same as ng/L, so a result in ng/L converts with the same factor.",
      ],
      tableCaptions: ["pg/mL to pmol/L", "pmol/L to pg/mL"],
      regions: [
        { place: US, text: "pg/mL" },
        { place: UK, text: "pmol/L; UK reports spell it oestradiol" },
        { place: PT, text: "pg/mL in the national catalogue of lab tests" },
      ],
      example: (n) => [
        `A US report shows estradiol at 120 pg/mL: 120 × ${n(ESTRADIOL, 3)} = ${n(120 * ESTRADIOL, 2)}, so <strong>${n(120 * ESTRADIOL, 0)} pmol/L</strong>.`,
        `A UK report shows oestradiol at 250 pmol/L: 250 ÷ ${n(ESTRADIOL, 3)} = ${n(250 / ESTRADIOL, 2)}, so <strong>${n(250 / ESTRADIOL, 0)} pg/mL</strong>.`,
      ],
      notes: () => [
        "Estradiol changes through the menstrual cycle, so reports often list ranges by cycle phase; the range for the phase on your report applies.",
        "Very low levels are measured more precisely by mass spectrometry than by standard immunoassays, so methods can disagree there.",
        "Estrone and estriol are other estrogens with their own molar masses; this factor is for estradiol only.",
      ],
      faqs: (n) => [
        {
          question: "What is 100 pg/mL of estradiol in pmol/L?",
          answer: `${n(100 * ESTRADIOL, 0)} pmol/L (100 × ${n(ESTRADIOL, 3)}).`,
        },
        {
          question: "Is oestradiol the same as estradiol?",
          answer: "Yes. Oestradiol is the British spelling of the same hormone, E2.",
        },
      ],
      features: [
        "Converts estradiol between pg/mL and pmol/L both ways",
        "Tables of common values both ways",
      ],
    },
  },
};
