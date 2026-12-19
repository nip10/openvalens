/**
 * The `/features` section (#621): a hub and one page per feature of the app,
 * in English and pt-PT (`/pt/features/…`, the same slugs: the hreflang helpers
 * pair pages by mirrored paths). This module holds what the pages, the home
 * page and the tests share: the features in hub order, each one's icon,
 * screenshot and related pages, and its text in either language
 * (`src/i18n/<locale>/feature-pages/<slug>.ts`).
 *
 * Every claim in the text is checked against the app's code and docs (the
 * comment at the top of each text file names where); what could not be
 * checked is left out.
 *
 * Pure: no Astro or Vite APIs, so the tests can use it.
 */
import { activity as activityEn } from "../i18n/en/feature-pages/activity";
import { body as bodyEn } from "../i18n/en/feature-pages/body";
import { coach as coachEn } from "../i18n/en/feature-pages/coach";
import { cycle as cycleEn } from "../i18n/en/feature-pages/cycle";
import { food as foodEn } from "../i18n/en/feature-pages/food";
import { dashboard as dashboardEn } from "../i18n/en/feature-pages/dashboard";
import { habits as habitsEn } from "../i18n/en/feature-pages/habits";
import { importExport as importExportEn } from "../i18n/en/feature-pages/import-export";
import { labs as labsEn } from "../i18n/en/feature-pages/labs";
import { preventive as preventiveEn } from "../i18n/en/feature-pages/preventive";
import { sleep as sleepEn } from "../i18n/en/feature-pages/sleep";
import { vitals as vitalsEn } from "../i18n/en/feature-pages/vitals";
import { workspaces as workspacesEn } from "../i18n/en/feature-pages/workspaces";
import { activity as activityPt } from "../i18n/pt-PT/feature-pages/activity";
import { body as bodyPt } from "../i18n/pt-PT/feature-pages/body";
import { coach as coachPt } from "../i18n/pt-PT/feature-pages/coach";
import { cycle as cyclePt } from "../i18n/pt-PT/feature-pages/cycle";
import { food as foodPt } from "../i18n/pt-PT/feature-pages/food";
import { dashboard as dashboardPt } from "../i18n/pt-PT/feature-pages/dashboard";
import { habits as habitsPt } from "../i18n/pt-PT/feature-pages/habits";
import { importExport as importExportPt } from "../i18n/pt-PT/feature-pages/import-export";
import { labs as labsPt } from "../i18n/pt-PT/feature-pages/labs";
import { preventive as preventivePt } from "../i18n/pt-PT/feature-pages/preventive";
import { sleep as sleepPt } from "../i18n/pt-PT/feature-pages/sleep";
import { vitals as vitalsPt } from "../i18n/pt-PT/feature-pages/vitals";
import { workspaces as workspacesPt } from "../i18n/pt-PT/feature-pages/workspaces";
import { features as wordsEn } from "../i18n/en/features";
import { features as wordsPt } from "../i18n/pt-PT/features";
import { LOCALES, type Locale } from "./site";

export const FEATURES_ROUTE = "/features";

/** The hub's text and the words every feature page shares, by locale. */
export const FEATURES_WORDS = { en: wordsEn, pt: wordsPt } as const;

/** A feature page's text in one language. Plain text unless a field says HTML. */
export type FeatureText = {
  /** The feature's name: the card, the breadcrumb and the related links. */
  name: string;
  /** One line for its card on the hub (plain text). */
  summary: string;
  /** The `<title>`, before " · OpenValens". */
  title: string;
  /** The meta description: at most 160 characters. */
  description: string;
  h1: string;
  /** One sentence under the H1. */
  lede: string;
  /** The screenshot's alt text and caption, when the feature has one. */
  shot?: { alt: string; caption: string };
  /** "What you can do": short bullets (HTML). */
  can: readonly string[];
  /** "How it works": a few steps, each a short title and a sentence or two (HTML). */
  how: readonly { title: string; text: string }[];
  /** "Privacy and limits": short bullets (HTML). */
  privacy: readonly string[];
  /** Questions and answers, plain text: the FAQPage JSON-LD states them word for word. */
  faq: readonly { q: string; a: string }[];
};

/** The app's tone colours (`public/styles.css`), as the home page's icons use them. */
export type Tone = "sleep" | "steps" | "heart" | "weight" | "food" | "water" | "plain";

/** A real capture of the synthetic demo account, in `public/screenshots/`. */
export type Screenshot = {
  file: string;
  width: number;
  height: number;
  /** The same screen in dark mode, shown when the system is dark. */
  dark?: string;
};

type FeatureMeta = {
  tone: Tone;
  /** The inner markup of a 24 x 24 stroke icon. */
  icon: string;
  shot?: Screenshot;
  /** Other feature pages, in the order the page lists them. */
  related: readonly FeatureSlug[];
  /** Site pages to read next (English paths; a pt-PT page links their translation). */
  links: readonly string[];
  /** `/learn` articles to read next, by `translationKey`, when built. */
  learn?: readonly string[];
  text: Record<Locale, FeatureText>;
};

const SHOT = (file: string): Screenshot => ({ file, width: 2560, height: 1600 });

/** The feature pages' slugs, in hub order: also the `/pt/features/…` slugs. */
export const FEATURE_SLUGS = [
  "labs",
  "sleep",
  "activity-and-workouts",
  "food-diary",
  "body-measurements",
  "vitals",
  "cycle-tracking",
  "supplements-and-habits",
  "preventive-care",
  "dashboard-and-timeline",
  "coach-and-ai",
  "workspaces-and-family",
  "import-and-export",
] as const;

export type FeatureSlug = (typeof FEATURE_SLUGS)[number];

/** The features. */
export const FEATURES: Record<FeatureSlug, FeatureMeta> = {
  labs: {
    tone: "water",
    icon: '<path d="M9 3h6M10 3v6.5L5 18a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8.5V3M7.6 15h8.8" />',
    shot: SHOT("labs.webp"),
    related: ["preventive-care", "coach-and-ai", "import-and-export"],
    links: ["/templates/blood-test-tracker", "/tools/lab-units"],
    learn: ["reference-ranges"],
    text: { en: labsEn, pt: labsPt },
  },
  sleep: {
    tone: "sleep",
    icon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />',
    shot: SHOT("sleep.webp"),
    related: ["vitals", "activity-and-workouts", "import-and-export"],
    links: ["/devices"],
    text: { en: sleepEn, pt: sleepPt },
  },
  "activity-and-workouts": {
    tone: "steps",
    icon: '<path d="M3 12h4l3-8 4 16 3-8h4" />',
    shot: SHOT("workouts.webp"),
    related: ["vitals", "supplements-and-habits", "food-diary"],
    links: ["/devices"],
    text: { en: activityEn, pt: activityPt },
  },
  "food-diary": {
    tone: "food",
    icon: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11" />',
    shot: SHOT("meal-diary.webp"),
    related: ["body-measurements", "supplements-and-habits", "coach-and-ai"],
    links: ["/ai-apps"],
    text: { en: foodEn, pt: foodPt },
  },
  "body-measurements": {
    tone: "weight",
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M8.5 9.5a5 5 0 0 1 7 0M12 9.5l1.3-1.8" />',
    related: ["food-diary", "activity-and-workouts", "workspaces-and-family"],
    links: ["/devices"],
    text: { en: bodyEn, pt: bodyPt },
  },
  vitals: {
    tone: "heart",
    icon: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" /><path d="M7 12.5h2.5l1.5-2.5 2 4 1.5-1.5H17" />',
    related: ["sleep", "activity-and-workouts", "import-and-export"],
    links: ["/devices"],
    text: { en: vitalsEn, pt: vitalsPt },
  },
  "cycle-tracking": {
    tone: "heart",
    icon: '<rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /><circle cx="12" cy="15.2" r="2" />',
    related: ["workspaces-and-family", "coach-and-ai", "import-and-export"],
    links: ["/ai-apps"],
    text: { en: cycleEn, pt: cyclePt },
  },
  "supplements-and-habits": {
    tone: "weight",
    icon: '<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" />',
    related: ["activity-and-workouts", "food-diary", "body-measurements"],
    links: [],
    text: { en: habitsEn, pt: habitsPt },
  },
  "preventive-care": {
    tone: "plain",
    icon: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6l-7-3Z" /><path d="m9 12 2 2 4-4" />',
    related: ["labs", "workspaces-and-family", "import-and-export"],
    links: ["/preventive-care", "/preventive-care/portugal"],
    text: { en: preventiveEn, pt: preventivePt },
  },
  "dashboard-and-timeline": {
    tone: "steps",
    icon: '<rect x="3.5" y="3.5" width="7" height="9" rx="2" /><rect x="13.5" y="3.5" width="7" height="5" rx="2" /><rect x="13.5" y="11.5" width="7" height="9" rx="2" /><rect x="3.5" y="15.5" width="7" height="5" rx="2" />',
    shot: { ...SHOT("dashboard.webp"), dark: "dashboard-dark.webp" },
    related: ["sleep", "vitals", "coach-and-ai"],
    links: [],
    text: { en: dashboardEn, pt: dashboardPt },
  },
  "coach-and-ai": {
    tone: "sleep",
    icon: '<path d="M5 4.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />',
    shot: SHOT("settings.webp"),
    related: ["labs", "food-diary", "import-and-export"],
    links: ["/ai-apps", "/ai-apps/mcp"],
    learn: ["ai-health-data-europe"],
    text: { en: coachEn, pt: coachPt },
  },
  "workspaces-and-family": {
    tone: "plain",
    icon: '<circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />',
    related: ["body-measurements", "cycle-tracking", "coach-and-ai"],
    links: ["/privacy"],
    text: { en: workspacesEn, pt: workspacesPt },
  },
  "import-and-export": {
    tone: "water",
    icon: '<path d="M7 4v14M3.5 14.5 7 18l3.5-3.5M17 20V6M13.5 9.5 17 6l3.5 3.5" />',
    related: ["labs", "workspaces-and-family", "coach-and-ai"],
    links: ["/devices", "/export", "/tools/health-export-viewer"],
    text: { en: importExportEn, pt: importExportPt },
  },
};

/** A feature's metadata and text. */
export function feature(slug: FeatureSlug): FeatureMeta {
  return FEATURES[slug];
}

/** `/features`, `/pt/features/labs`. */
export function featurePath(locale: Locale, slug?: FeatureSlug): string {
  return `${LOCALES[locale].path}${FEATURES_ROUTE}${slug ? `/${slug}` : ""}`;
}

/** The repository-relative text file of a feature in `locale`, for its `lastmod`. */
export function featureTextFile(slug: FeatureSlug, locale: Locale): string {
  const base = TEXT_FILES[slug];
  return `src/i18n/${locale === "pt" ? "pt-PT" : "en"}/feature-pages/${base}.ts`;
}

const TEXT_FILES: Record<FeatureSlug, string> = {
  labs: "labs",
  sleep: "sleep",
  "activity-and-workouts": "activity",
  "food-diary": "food",
  "body-measurements": "body",
  vitals: "vitals",
  "cycle-tracking": "cycle",
  "supplements-and-habits": "habits",
  "preventive-care": "preventive",
  "dashboard-and-timeline": "dashboard",
  "coach-and-ai": "coach",
  "workspaces-and-family": "workspaces",
  "import-and-export": "import-export",
};

/** This module, which every feature page's metadata comes from (`lastmod`). */
export const FEATURES_FILE = "src/lib/features.ts";

/**
 * Problems with the features' text: the build fails on any. Descriptions fit
 * a search snippet, and each page has enough of its own substance to stand
 * alone (#615's quality rules): bullets, steps, privacy notes and questions.
 */
export function featureProblems(): string[] {
  const problems: string[] = [];
  for (const locale of Object.keys(LOCALES) as Locale[]) {
    if (FEATURES_WORDS[locale].hubDescription.length > 160) {
      problems.push(`the hub (${locale}): description over 160 characters`);
    }
  }
  for (const slug of FEATURE_SLUGS) {
    const meta = feature(slug);
    for (const locale of Object.keys(LOCALES) as Locale[]) {
      const text = meta.text[locale];
      const where = `${slug} (${locale})`;
      if (text.description.length > 160) problems.push(`${where}: description over 160 characters`);
      if (text.can.length < 4) problems.push(`${where}: fewer than 4 "what you can do" bullets`);
      if (text.how.length < 2) problems.push(`${where}: fewer than 2 "how it works" steps`);
      if (text.privacy.length < 2) problems.push(`${where}: fewer than 2 privacy and limits notes`);
      if (text.faq.length < 2) problems.push(`${where}: fewer than 2 questions`);
      if (Boolean(meta.shot) !== Boolean(text.shot)) {
        problems.push(`${where}: a screenshot needs its alt text and caption, and only then`);
      }
    }
    if (meta.related.includes(slug)) problems.push(`${slug}: lists itself as related`);
  }
  return problems;
}
