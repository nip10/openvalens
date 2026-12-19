/**
 * The health calculators (#630): one entry per calculator, holding what its
 * page states that is not prose: its URL, its sources, the day its formulas
 * were last checked against them, the pages it links to, and the rows of its
 * tables. The words, in English and pt-PT, are
 * `src/i18n/<locale>/calculators.ts`, keyed by the same ids; the formulas are
 * `calculatorMath.ts`.
 *
 * The calculators sit beside the lab unit converters under `/tools`, at
 * `/tools/<slug>`, and `/tools` lists both. Every slug ends in `-calculator`,
 * which is how `TRANSLATED_PAGES` (`src/i18n/index.ts`) names them all.
 */
import type { Num } from "../i18n/lab-units";
import {
  CHOLESTEROL_MG_PER_MMOL,
  ckdEpi2021,
  CREATININE_UMOL_PER_MG,
  EXAMPLES,
  GLUCOSE_MG_PER_MMOL,
  homaIr,
  INSULIN_PMOL_PER_UIU,
  INSULIN_PMOL_PER_UIU_LEGACY,
  KDIGO_CATEGORIES,
  KDIGO_FROM,
  type KdigoCategory,
  ldlEstimates,
  type LdlEstimate,
  MARTIN_HOPKINS_FACTORS,
  MARTIN_HOPKINS_TG_STRATA,
  heartRateZones,
  HR_ZONE_BOUNDS,
  maxHrFox,
  maxHrTanaka,
  sleepDebt,
  tgHdlRatio,
  TRIGLYCERIDES_MMOL_PER_MG,
} from "./calculatorMath";
import type { LabMarkerId, LabSource } from "./labUnits";
import type { Locale } from "./site";

export const CALCULATOR_IDS = [
  "homa-ir",
  "ldl",
  "non-hdl",
  "remnant",
  "cholesterol-ratio",
  "tg-hdl",
  "egfr",
  "heart-rate-zones",
  "sleep-debt",
] as const;
export type CalculatorId = (typeof CALCULATOR_IDS)[number];

export type Calculator = {
  id: CalculatorId;
  /** The URL segment: `/tools/<slug>`, and the same under `/pt`. Ends in `-calculator`. */
  slug: string;
  /** A lab result (the page says the lab's range applies), exercise or sleep. */
  kind: "lab" | "exercise" | "sleep";
  /** The formula's own paper first, then guidelines and reference pages: at least two. */
  sources: readonly LabSource[];
  /** `YYYY-MM-DD`: when the formulas were last checked against the sources. */
  checked: string;
  /** Lab unit converters the page links to. */
  converters: readonly LabMarkerId[];
  /** Other calculators the page links to. */
  calculators: readonly CalculatorId[];
};

/** The day the formulas below were checked against their sources. */
export const FORMULAS_CHECKED = "2026-12-19";

const source = (title: string, publisher: string, url: string, lang: Locale = "en") => ({
  title,
  publisher,
  url,
  lang,
});
const pubmed = (title: string, journal: string, id: number) =>
  source(title, `${journal}, via PubMed`, `https://pubmed.ncbi.nlm.nih.gov/${id}/`);
const pmc = (title: string, journal: string, id: string) =>
  source(title, `${journal} (PubMed Central)`, `https://pmc.ncbi.nlm.nih.gov/articles/${id}/`);

const MATTHEWS = pubmed(
  "Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man (Matthews et al., 1985)",
  "Diabetologia",
  3899825,
);
const WALLACE = pubmed(
  "Use and abuse of HOMA modeling (Wallace, Levy and Matthews, 2004)",
  "Diabetes Care",
  15161807,
);
const LEVY = pubmed(
  "Correct homeostasis model assessment (HOMA) evaluation uses the computer program (Levy, Matthews and Hermans, 1998)",
  "Diabetes Care",
  9839117,
);
const KNOPP = pmc(
  "Insulin units and conversion factors: a story of truth, boots, and faster half-truths (Knopp, Holder-Pearson and Chase, 2019)",
  "Journal of Diabetes Science and Technology",
  "PMC6501531",
);
const STATEN = pmc(
  "Insulin assay standardization: leading to measures of insulin sensitivity and secretion for practical clinical care (Staten et al., 2010)",
  "Diabetes Care",
  "PMC2797975",
);
const FRIEDEWALD = pubmed(
  "Estimation of the concentration of low-density lipoprotein cholesterol in plasma, without use of the preparative ultracentrifuge (Friedewald, Levy and Fredrickson, 1972)",
  "Clinical Chemistry",
  4337382,
);
const MARTIN = pmc(
  "Comparison of a novel method vs the Friedewald equation for estimating low-density lipoprotein cholesterol levels from the standard lipid profile (Martin et al., 2013)",
  "JAMA",
  "PMC4226221",
);
const SAMPSON = pmc(
  "A new equation for calculation of low-density lipoprotein cholesterol in patients with normolipidemia and/or hypertriglyceridemia (Sampson et al., 2020)",
  "JAMA Cardiology",
  "PMC7240357",
);
const SAJJA = pmc(
  "Comparison of methods to estimate low-density lipoprotein cholesterol in patients with high triglyceride levels (Sajja et al., 2021)",
  "JAMA Network Open",
  "PMC8554644",
);
const ESC_2019 = pubmed(
  "2019 ESC/EAS Guidelines for the management of dyslipidaemias: lipid modification to reduce cardiovascular risk",
  "European Heart Journal",
  31504418,
);
const NHS_CHOLESTEROL = source(
  "Cholesterol levels",
  "NHS",
  "https://www.nhs.uk/conditions/high-cholesterol/cholesterol-levels/",
);
const NICE_NG238 = source(
  "Cardiovascular disease: risk assessment and reduction, including lipid modification (NG238): recommendations",
  "NICE",
  "https://www.nice.org.uk/guidance/ng238/chapter/Recommendations",
);
const QRISK3 = source("QRISK3", "ClinRisk", "https://qrisk.org/");
const DGS_LIPIDS = source(
  "Norma 066/2011: prescrição de exames laboratoriais para avaliação de dislipidemias",
  "Direção-Geral da Saúde",
  "https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf",
  "pt",
);
const VARBO = pubmed(
  "Remnant cholesterol as a causal risk factor for ischemic heart disease (Varbo et al., 2013)",
  "Journal of the American College of Cardiology",
  23265341,
);
const GINSBERG = pmc(
  "Triglyceride-rich lipoproteins and their remnants: metabolic insights, role in atherosclerotic cardiovascular disease, and emerging therapeutic strategies; a consensus statement from the European Atherosclerosis Society (Ginsberg et al., 2021)",
  "European Heart Journal",
  "PMC8670783",
);
const MCLAUGHLIN = pubmed(
  "Use of metabolic markers to identify overweight individuals who are insulin resistant (McLaughlin et al., 2003)",
  "Annals of Internal Medicine",
  14623617,
);
const NIDDK_CONVERSIONS = source(
  "Diabetes in America, 3rd edition: Appendix 1, Conversions",
  "NIDDK",
  "https://www.niddk.nih.gov/-/media/Files/Strategic-Plans/Diabetes-in-America-3rd-Edition/DIA_Conversions.pdf",
);
const INKER = pmc(
  "New creatinine- and cystatin C–based equations to estimate GFR without race (Inker et al., 2021)",
  "New England Journal of Medicine",
  "PMC8822996",
);
const NKF_2021 = source(
  "CKD-EPI creatinine equation (2021)",
  "National Kidney Foundation",
  "https://www.kidney.org/ckd-epi-creatinine-equation-2021-0",
);
const NIDDK_EGFR = source(
  "eGFR equations for adults",
  "NIDDK",
  "https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults",
);
const KDIGO_2024 = pubmed(
  "KDIGO 2024 clinical practice guideline for the evaluation and management of chronic kidney disease",
  "Kidney International",
  38490803,
);
const KARVONEN = pubmed(
  "The effects of training on heart rate; a longitudinal study (Karvonen, Kentala and Mustala, 1957)",
  "Annales Medicinae Experimentalis et Biologiae Fenniae",
  13470504,
);
const TANAKA = pubmed(
  "Age-predicted maximal heart rate revisited (Tanaka, Monahan and Seals, 2001)",
  "Journal of the American College of Cardiology",
  11153730,
);
const GELLISH = pubmed(
  "Longitudinal modeling of the relationship between age and maximal heart rate (Gellish et al., 2007)",
  "Medicine & Science in Sports & Exercise",
  17468581,
);
const MEDLINEPLUS_HEART = source(
  "Give your heart a workout",
  "MedlinePlus, US National Library of Medicine",
  "https://medlineplus.gov/ency/patientinstructions/000763.htm",
);
const AASM_SRS = pmc(
  "Recommended amount of sleep for a healthy adult: a joint consensus statement of the American Academy of Sleep Medicine and Sleep Research Society (Watson et al., 2015)",
  "Journal of Clinical Sleep Medicine",
  "PMC4442216",
);
const NSF = pubmed(
  "National Sleep Foundation's sleep time duration recommendations: methodology and results summary (Hirshkowitz et al., 2015)",
  "Sleep Health",
  29073412,
);
const AASM_PEDIATRIC = pmc(
  "Recommended amount of sleep for pediatric populations: a consensus statement of the American Academy of Sleep Medicine (Paruthi et al., 2016)",
  "Journal of Clinical Sleep Medicine",
  "PMC4877308",
);

const LIPIDS = ["ldl", "non-hdl", "remnant", "cholesterol-ratio", "tg-hdl"] as const;
const others = (id: CalculatorId) => LIPIDS.filter((other) => other !== id);

export const CALCULATORS: readonly Calculator[] = [
  {
    id: "homa-ir",
    slug: "homa-ir-calculator",
    kind: "lab",
    sources: [MATTHEWS, WALLACE, LEVY, KNOPP, STATEN],
    checked: FORMULAS_CHECKED,
    converters: ["glucose", "hba1c"],
    calculators: ["tg-hdl"],
  },
  {
    id: "ldl",
    slug: "ldl-calculator",
    kind: "lab",
    sources: [FRIEDEWALD, MARTIN, SAMPSON, SAJJA, ESC_2019, DGS_LIPIDS],
    checked: FORMULAS_CHECKED,
    converters: ["cholesterol", "triglycerides"],
    calculators: others("ldl"),
  },
  {
    id: "non-hdl",
    slug: "non-hdl-cholesterol-calculator",
    kind: "lab",
    sources: [NHS_CHOLESTEROL, ESC_2019, NICE_NG238, DGS_LIPIDS],
    checked: FORMULAS_CHECKED,
    converters: ["cholesterol"],
    calculators: others("non-hdl"),
  },
  {
    id: "remnant",
    slug: "remnant-cholesterol-calculator",
    kind: "lab",
    sources: [VARBO, GINSBERG, FRIEDEWALD, SAMPSON],
    checked: FORMULAS_CHECKED,
    converters: ["cholesterol", "triglycerides"],
    calculators: others("remnant"),
  },
  {
    id: "cholesterol-ratio",
    slug: "cholesterol-ratio-calculator",
    kind: "lab",
    sources: [NICE_NG238, QRISK3, NHS_CHOLESTEROL, ESC_2019],
    checked: FORMULAS_CHECKED,
    converters: ["cholesterol"],
    calculators: others("cholesterol-ratio"),
  },
  {
    id: "tg-hdl",
    slug: "triglyceride-hdl-ratio-calculator",
    kind: "lab",
    sources: [MCLAUGHLIN, NIDDK_CONVERSIONS, ESC_2019],
    checked: FORMULAS_CHECKED,
    converters: ["triglycerides", "cholesterol"],
    calculators: [...others("tg-hdl"), "homa-ir"],
  },
  {
    id: "egfr",
    slug: "egfr-calculator",
    kind: "lab",
    sources: [INKER, NKF_2021, NIDDK_EGFR, KDIGO_2024],
    checked: FORMULAS_CHECKED,
    converters: ["creatinine"],
    calculators: [],
  },
  {
    id: "heart-rate-zones",
    slug: "heart-rate-zone-calculator",
    kind: "exercise",
    sources: [KARVONEN, TANAKA, GELLISH, MEDLINEPLUS_HEART],
    checked: FORMULAS_CHECKED,
    converters: [],
    calculators: ["sleep-debt"],
  },
  {
    id: "sleep-debt",
    slug: "sleep-debt-calculator",
    kind: "sleep",
    sources: [AASM_SRS, NSF, AASM_PEDIATRIC],
    checked: FORMULAS_CHECKED,
    converters: [],
    calculators: ["heart-rate-zones"],
  },
];

export function calculator(id: CalculatorId): Calculator {
  const found = CALCULATORS.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no calculator ${id}`);
  return found;
}

/** The tools hub: `/tools`, which lists the calculators and the lab unit converters. */
export const TOOLS_PATH = "/tools";

export function toolsHubPath(locale: Locale): string {
  return locale === "pt" ? `/pt${TOOLS_PATH}` : TOOLS_PATH;
}

/** A calculator's page in `locale`: `/tools/egfr-calculator`, `/pt/tools/egfr-calculator`. */
export function calculatorPath(calc: Calculator, locale: Locale): string {
  return `${toolsHubPath(locale)}/${calc.slug}`;
}

/** The files every calculator page is built from, besides its page file (for its date). */
export const CALCULATOR_FILES = [
  "src/lib/calculators.ts",
  "src/lib/calculatorMath.ts",
  "src/components/HealthCalculator.tsx",
] as const;

// The tables. Each calculator's page shows its tables as static HTML, so it is
// useful without JavaScript. The rows are here, already written in the page's
// language by `n`; the captions and column heads are in the copy.

/** The words a table needs that are not numbers. */
export type TableWords = {
  /** Shown where an equation gives no result. */
  none: string;
  kdigo: Readonly<Record<KdigoCategory, string>>;
  /** The five heart-rate zones' names. */
  zones: readonly string[];
  /** The NSF age groups, youngest first. */
  sleepAges: readonly string[];
  /** The nights of the worked example's week. */
  nights: readonly string[];
};

export type TableRows = readonly (readonly string[])[];

/** "7–49", "400–13 975": a range in the page's language. */
const range = (n: Num, from: number, to: number, decimals = 0) =>
  `${n(from, decimals)}–${n(to, decimals)}`;

const ldlCell = (n: Num, estimate: LdlEstimate, decimals: number, none: string) =>
  "value" in estimate && estimate.value !== undefined ? n(estimate.value, decimals) : none;

/** The NSF recommendations (Hirshkowitz et al. 2015), in hours, youngest first. */
export const NSF_HOURS: readonly (readonly [number, number])[] = [
  [14, 17],
  [12, 15],
  [11, 14],
  [10, 13],
  [9, 11],
  [8, 10],
  [7, 9],
  [7, 9],
  [7, 8],
];

/** Lipid panels the LDL page compares the three equations on, in mg/dL and in mmol/L. */
const LDL_PANELS_MG = [
  [200, 50, 100],
  [200, 50, 150],
  [200, 50, 250],
  [160, 40, 300],
  [180, 45, 390],
  [220, 40, 500],
  [240, 35, 900],
] as const;
const LDL_PANELS_MMOL = [
  [5.2, 1.3, 1.1],
  [5.2, 1.3, 1.7],
  [5.2, 1.3, 2.8],
  [4.1, 1.0, 3.4],
  [4.7, 1.2, 4.4],
  [5.7, 1.0, 5.6],
  [6.2, 0.9, 10.2],
] as const;

const ldlTable = (
  n: Num,
  panels: readonly (readonly [number, number, number])[],
  unit: "mg/dL" | "mmol/L",
  none: string,
): TableRows => {
  const d = unit === "mg/dL" ? 0 : 2;
  const tgD = unit === "mg/dL" ? 0 : 1;
  return panels.map(([tc, hdl, tg]) => {
    const result = ldlEstimates(tc, hdl, tg, unit);
    return [
      n(tc, d === 0 ? 0 : 1),
      n(hdl, d === 0 ? 0 : 1),
      n(tg, tgD),
      n(result.nonHdl, d),
      ldlCell(n, result.friedewald, d, none),
      ldlCell(n, result.martinHopkins, d, none),
      ldlCell(n, result.sampson, d, none),
    ];
  });
};

export const CALCULATOR_TABLES: Record<
  CalculatorId,
  (n: Num, words: TableWords) => readonly TableRows[]
> = {
  "homa-ir": (n) => [
    // HOMA-IR by fasting glucose (rows) and fasting insulin (columns).
    [4, 4.5, 5, 5.5, 6, 7].map((glucose) => [
      n(glucose, 1),
      n(glucose * GLUCOSE_MG_PER_MMOL, 0),
      ...[5, 10, 15, 20, 25].map((insulin) => n(homaIr(glucose, "mmol/L", insulin, "µIU/mL"), 1)),
    ]),
    // Insulin with the two factors.
    [2, 5, 10, 15, 20, 25, 30].map((insulin) => [
      n(insulin, 0),
      n(insulin * INSULIN_PMOL_PER_UIU, 0),
      n(insulin * INSULIN_PMOL_PER_UIU_LEGACY, 0),
    ]),
  ],
  ldl: (n, { none }) => [
    ldlTable(n, LDL_PANELS_MG, "mg/dL", none),
    ldlTable(n, LDL_PANELS_MMOL, "mmol/L", none),
    MARTIN_HOPKINS_TG_STRATA.map(([from, to], row) => [
      range(n, from, to),
      ...MARTIN_HOPKINS_FACTORS[row]!.map((factor) => n(factor, 1)),
    ]),
  ],
  "non-hdl": (n) => [
    [4, 4.5, 5, 5.5, 6, 6.5, 7].map((total) => [
      n(total, 1),
      ...[1, 1.3, 1.6, 2].map((hdl) => n(total - hdl, 1)),
    ]),
    [160, 180, 200, 220, 240, 260].map((total) => [
      n(total, 0),
      ...[40, 50, 60, 70].map((hdl) => n(total - hdl, 0)),
    ]),
  ],
  remnant: (n) => [
    (
      [
        [5.2, 1.3, 3.1],
        [5.2, 1.6, 3.2],
        [6.0, 1.0, 3.9],
        [4.5, 1.1, 2.6],
      ] as const
    ).map(([tc, hdl, ldl]) => [
      n(tc, 1),
      n(hdl, 1),
      n(ldl, 1),
      n(tc - hdl - ldl, 1),
      n((tc - hdl - ldl) * CHOLESTEROL_MG_PER_MMOL, 0),
    ]),
  ],
  "cholesterol-ratio": (n) => [
    [3.5, 4, 4.5, 5, 5.5, 6, 7].map((total) => [
      n(total, 1),
      n(total * CHOLESTEROL_MG_PER_MMOL, 0),
      ...[0.9, 1.2, 1.5, 2].map((hdl) => n(total / hdl, 1)),
    ]),
  ],
  "tg-hdl": (n) => [
    (
      [
        [75, 60],
        [100, 50],
        [150, 50],
        [150, 40],
        [200, 40],
        [300, 35],
      ] as const
    ).map(([tg, hdl]) => {
      const ratio = tgHdlRatio(tg, hdl, "mg/dL");
      return [
        n(tg, 0),
        n(tg * TRIGLYCERIDES_MMOL_PER_MG, 2),
        n(hdl, 0),
        n(hdl / CHOLESTEROL_MG_PER_MMOL, 2),
        n(ratio.mg, 2),
        n(ratio.mmol, 2),
      ];
    }),
  ],
  egfr: (n, { kdigo }) => {
    const byAge = (sex: "female" | "male") =>
      [0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.5, 2].map((creatinine) => [
        n(creatinine, 1),
        n(creatinine * CREATININE_UMOL_PER_MG, 0),
        ...[30, 40, 50, 60, 70, 80].map((age) => n(ckdEpi2021(creatinine, age, sex), 0)),
      ]);
    return [
      byAge("female"),
      byAge("male"),
      KDIGO_CATEGORIES.map((category, index) => {
        const from = KDIGO_FROM[category];
        const above = index === 0 ? undefined : KDIGO_FROM[KDIGO_CATEGORIES[index - 1]!];
        const span =
          above === undefined
            ? `≥ ${n(from, 0)}`
            : from === 0
              ? `< ${n(above, 0)}`
              : range(n, from, above - 1);
        return [category, span, kdigo[category]];
      }),
    ];
  },
  "heart-rate-zones": (n, { zones }) => {
    const age = EXAMPLES.hrAge;
    const max = maxHrTanaka(age);
    const reserve = heartRateZones(max, EXAMPLES.restingHr);
    const plain = heartRateZones(max);
    return [
      [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80].map((years) => [
        n(years, 0),
        n(maxHrFox(years), 0),
        n(maxHrTanaka(years), 0),
        n(maxHrTanaka(years) - maxHrFox(years), 0),
      ]),
      zones.map((name, index) => [
        name,
        `${range(n, HR_ZONE_BOUNDS[index]! * 100, HR_ZONE_BOUNDS[index + 1]! * 100)} %`,
        range(n, reserve[index]!.from, reserve[index]!.to),
        range(n, plain[index]!.from, plain[index]!.to),
      ]),
    ];
  },
  "sleep-debt": (n, { sleepAges, nights }) => {
    const week = sleepDebt(EXAMPLES.sleepTarget, EXAMPLES.sleepWeek);
    return [
      sleepAges.map((group, index) => [group, range(n, ...NSF_HOURS[index]!)]),
      // The worked week: hours slept, that night's debt, and the running total.
      nights.map((night, index) => [
        night,
        n(EXAMPLES.sleepWeek[index]!, 1),
        n(week.nights[index]!, 1),
        n(
          week.nights.slice(0, index + 1).reduce((sum, hours) => sum + hours, 0),
          1,
        ),
      ]),
    ];
  },
};
