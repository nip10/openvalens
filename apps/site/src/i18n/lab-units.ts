/**
 * The shape of the lab unit converter pages' words (#618), in either
 * language: `src/i18n/en/lab-units.ts` and `src/i18n/pt-PT/lab-units.ts` fill
 * it, `LabUnitPage.astro` and `LabUnitsHub.astro` render it. The numbers come
 * from `lib/labUnits.ts`: copy that states one takes `n`, which writes a value
 * the way the page's language does (`74.9` or `74,9`), so the words and the
 * tables never disagree.
 *
 * Strings marked HTML may hold links and emphasis. FAQ answers are plain
 * text: the FAQPage JSON-LD repeats them word for word.
 */
import type { LabMarkerId } from "../lib/labUnits";

/** `n(74.88, 1)` → "74.9" in English, "74,9" in pt-PT. */
export type Num = (value: number, decimals: number) => string;

export type Faq = { question: string; answer: string };

export type MarkerCopy = {
  /** The marker as a list or a breadcrumb names it: "Vitamin D (25-OH)". */
  name: string;
  /** The `<title>` (without the site name) and the meta description (≤ 160 characters). */
  title: string;
  description: string;
  /** The `<h1>`. */
  heading: string;
  /** The answer under the heading, factor first (HTML). */
  answer: (n: Num) => string;
  /** Each calculator box's accessible name, in the order of the marker's units. */
  inputLabels: readonly string[];
  /** "Estimated average glucose", for a marker with derived values. */
  derivedHeading?: string;
  /** The formula lines, shown as code ("nmol/L = ng/mL × 2.496"). */
  formulas: (n: Num) => readonly string[];
  /** Where the factor comes from (HTML paragraphs). */
  formulaText: (n: Num) => readonly string[];
  /** Each table's caption, in the order of the marker's tables. */
  tableCaptions: readonly string[];
  /** Which unit labs use where: one row per place (HTML in `text`). */
  regions: readonly { place: string; text: string }[];
  /** A worked example (HTML paragraphs). */
  example: (n: Num) => readonly string[];
  /** Pitfalls (HTML list items). */
  notes: (n: Num) => readonly string[];
  faqs: (n: Num) => readonly Faq[];
  /** The calculator's features, for the WebApplication JSON-LD. */
  features: readonly string[];
};

export type LabUnitsCopy = {
  ui: {
    eyebrow: string;
    hubCrumb: string;
    /** "Free, in your browser, no sign-up": the WebApplication's free offer needs the word. */
    free: string;
    calculator: string;
    hint: string;
    invalid: string;
    noscript: string;
    formula: string;
    table: string;
    regions: string;
    place: string;
    unit: string;
    example: string;
    notes: string;
    faq: string;
    sources: string;
    /** "(in Portuguese)" / "(em inglês)": a source in the other language. */
    otherLanguage: string;
    related: string;
    checked: (date: string) => string;
    /** The short line on what the page does not do. */
    scope: string;
    doseScope: string;
    cta: { heading: string; text: string; trial: string; demo: string };
    browserRequirements: string;
  };
  hub: {
    title: string;
    description: string;
    heading: string;
    lede: string;
    /** HTML paragraphs on the two unit systems. */
    systems: readonly string[];
    systemsHeading: string;
    listHeading: string;
    columns: { marker: string; units: string; factor: string };
    /** The factor line of each marker in the hub's table. */
    factors: (n: Num) => Record<LabMarkerId, string>;
    compareHeading: string;
    /** HTML list items: what to check before comparing two results. */
    compare: readonly string[];
    faqs: readonly Faq[];
  };
  markers: Record<LabMarkerId, MarkerCopy>;
};
