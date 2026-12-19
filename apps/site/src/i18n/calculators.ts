/**
 * The shape of the health calculator pages' words (#630), in either language:
 * `src/i18n/en/calculators.ts` and `src/i18n/pt-PT/calculators.ts` fill it,
 * `CalculatorPage.astro` and `ToolsHub.astro` render it, and the island
 * (`HealthCalculator.tsx`) gets `island`. Numbers come from
 * `lib/calculatorMath.ts` and `lib/calculators.ts` through `n`, which writes a
 * value the way the page's language does (`2.22` or `2,22`), so the copy, the
 * tables and the calculator never disagree.
 *
 * Strings marked HTML may hold links and emphasis. FAQ answers are plain
 * text: the FAQPage JSON-LD repeats them word for word.
 *
 * No result is called good or bad: each page states the formula, what it is
 * for and when it does not apply, and that the person's doctor reads the
 * result with everything else they know.
 */
import type { KdigoCategory } from "../lib/calculatorMath";
import type { CalculatorId, TableWords } from "../lib/calculators";
import type { Faq, Num } from "./lab-units";

/** A link to a related page: a `/learn` guide in the page's language. */
export type RelatedLink = { href: string; text: string };

export type CalculatorCopy = {
  /** The calculator as a list or a breadcrumb names it: "HOMA-IR calculator". */
  name: string;
  /** What it computes, in a few words, for the hub's table: "Insulin resistance estimate". */
  summary: string;
  /** The formula in one line, for the hub's table and llms.txt. */
  formulaLine: string;
  /** The `<title>` (without the site name) and the meta description (≤ 160 characters, with the formula). */
  title: string;
  description: string;
  heading: string;
  /** The answer under the heading: the formula, its source and year (HTML). */
  answer: (n: Num) => string;
  /** What this page does not do, said for this calculator. */
  scope: string;
  /** The formula lines, shown as code. */
  formulas: (n: Num) => readonly string[];
  /** Where the formula comes from, and how it was built (HTML paragraphs). */
  formulaText: (n: Num) => readonly string[];
  /** The inputs and their units in both systems (HTML paragraphs). */
  units: (n: Num) => readonly string[];
  /** A worked example (HTML paragraphs). */
  example: (n: Num) => readonly string[];
  /** One caption and head per table, in the order of `CALCULATOR_TABLES`. */
  tables: (n: Num) => readonly { caption: string; head: readonly string[]; note?: string }[];
  /** When the formula does not apply (HTML list items). */
  limits: (n: Num) => readonly string[];
  /** What the number does not say, and who reads it (HTML paragraphs). */
  meaning: (n: Num) => readonly string[];
  faqs: (n: Num) => readonly Faq[];
  /** `/learn` guides in the page's language. */
  learn: readonly RelatedLink[];
  /** The calculator's features, for the WebApplication JSON-LD. */
  features: readonly string[];
};

/** The calculator island's words: plain strings, as props must be. */
export type IslandText = {
  units: string;
  glucose: string;
  insulin: string;
  total: string;
  hdl: string;
  ldl: string;
  triglycerides: string;
  creatinine: string;
  age: string;
  sex: string;
  female: string;
  male: string;
  restingHr: string;
  /** "optional": after the resting heart rate. */
  optional: string;
  measuredMax: string;
  maxFormula: string;
  target: string;
  nights: readonly string[];
  /** "h", for hours. */
  hours: string;
  minutes: string;
  bpm: string;
  homaIr: string;
  friedewald: string;
  martinHopkins: string;
  sampson: string;
  nonHdl: string;
  remnant: string;
  ratio: string;
  tgHdlMg: string;
  tgHdlMmol: string;
  egfr: string;
  /** "KDIGO GFR category", before "G2 (mildly decreased)". */
  kdigo: string;
  kdigoNames: Readonly<Record<KdigoCategory, string>>;
  maxFox: string;
  maxTanaka: string;
  zone: string;
  zones: readonly string[];
  zonesHeading: string;
  reserveNote: string;
  percentNote: string;
  debt: string;
  surplus: string;
  average: string;
  nightsCounted: string;
  /** Why an LDL equation gives no result. */
  tgLimit: string;
  negative: string;
  invalid: string;
  adultsOnly: string;
  hint: string;
};

export type CalculatorsCopy = {
  ui: {
    eyebrow: string;
    hubCrumb: string;
    free: string;
    calculator: string;
    noscript: string;
    formula: string;
    units: string;
    example: string;
    table: string;
    limits: string;
    meaning: string;
    faq: string;
    sources: string;
    otherLanguage: string;
    related: string;
    learn: string;
    converters: string;
    calculators: string;
    allTools: string;
    checked: (date: string) => string;
    cta: { heading: string; text: string; trial: string; demo: string };
    browserRequirements: string;
    /** The table words, shared by the pages and the island. */
    words: TableWords;
  };
  island: IslandText;
  hub: {
    title: string;
    description: string;
    heading: string;
    lede: string;
    calculatorsHeading: string;
    columns: { calculator: string; computes: string; formula: string };
    convertersHeading: string;
    /** HTML: the converters' paragraph. */
    converters: string;
    otherHeading: string;
    /** HTML: the health export viewer's paragraph. */
    other: string;
    /** HTML paragraphs: how the calculators are built and checked. */
    method: readonly string[];
    methodHeading: string;
    faqs: readonly Faq[];
  };
  calculators: Record<CalculatorId, CalculatorCopy>;
};
