/**
 * The `/learn` section (#617): educational articles in English and pt-PT,
 * written in Markdown under `src/content/learn/<locale>/<category>/<slug>.md`
 * (see that folder's README for authors). This module holds what the pages,
 * the content collection and the tests share: the categories, the front-matter
 * schema, the site paths, the en/pt-PT pairing by `translationKey`, and the
 * checks every article must pass.
 *
 * Pure: no Astro or Vite APIs, so `content.config.ts`, the pages and the tests
 * (which read the Markdown from disk) can all use it.
 */
import { z } from "astro/zod";

import type { Locale } from "./site";

export const LEARN_ROUTE = "/learn";

/** The folder the articles live in, relative to `apps/site`. */
export const LEARN_CONTENT_DIR = "src/content/learn";

type CategoryWords = { label: string; intro: string };

/**
 * The categories, in the order the hub lists them. YMYL ("your money or your
 * life") categories carry health facts: their articles need at least two
 * primary sources, are marked up as MedicalWebPage, and show the
 * general-information note.
 */
export const LEARN_CATEGORIES = {
  labs: {
    ymyl: true,
    en: {
      label: "Lab results",
      intro:
        "How lab reports state results: reference ranges, units, and why the same number reads differently from one lab to another.",
    },
    pt: {
      label: "Análises clínicas",
      intro:
        "Como os boletins de análises apresentam os resultados: valores de referência, unidades e porque o mesmo valor se lê de outra forma noutro laboratório.",
    },
  },
  wearables: {
    ymyl: true,
    en: {
      label: "Wearable metrics",
      intro:
        "What a watch or ring measures, such as resting heart rate, heart rate variability and sleep stages, and what each number can and can't tell you.",
    },
    pt: {
      label: "Métricas dos dispositivos vestíveis",
      intro:
        "O que um relógio ou anel mede, como a frequência cardíaca em repouso, a sua variabilidade e as fases do sono, e o que cada número pode ou não dizer.",
    },
  },
  devices: {
    ymyl: false,
    en: {
      label: "Device guides",
      intro:
        "Which watches and bands work with which phones, and how to keep their data without the maker's cloud.",
    },
    pt: {
      label: "Guias de dispositivos",
      intro:
        "Que relógios e pulseiras funcionam com que telemóveis, e como guardar os seus dados sem a nuvem do fabricante.",
    },
  },
  ai: {
    ymyl: false,
    en: {
      label: "AI and your health data",
      intro:
        "Using AI apps such as Claude or ChatGPT with your own health records: what is available where, and what you share.",
    },
    pt: {
      label: "A IA e os seus dados de saúde",
      intro:
        "Usar aplicações de IA como o Claude ou o ChatGPT com os seus próprios registos de saúde: o que está disponível onde, e o que partilha.",
    },
  },
  data: {
    ymyl: false,
    en: {
      label: "Moving and exporting your data",
      intro:
        "Getting your records out of one app and into another, and keeping a copy you control.",
    },
    pt: {
      label: "Mover e exportar os seus dados",
      intro:
        "Tirar os seus registos de uma aplicação e levá-los para outra, e guardar uma cópia que controla.",
    },
  },
  nutrition: {
    ymyl: true,
    en: {
      label: "Nutrition",
      intro:
        "Nutrient reference values in the EU, the US and the UK, and how food diaries count what you eat.",
    },
    pt: {
      label: "Nutrição",
      intro:
        "Os valores de referência de nutrientes na UE, nos EUA e no Reino Unido, e como os diários alimentares contam o que come.",
    },
  },
  prevention: {
    ymyl: true,
    en: {
      label: "Preventive care",
      intro:
        "Checkups and screening programmes by age and country, as public-health authorities publish them.",
    },
    pt: {
      label: "Cuidados preventivos",
      intro:
        "Consultas e programas de rastreio por idade e por país, tal como as autoridades de saúde pública os publicam.",
    },
  },
  privacy: {
    ymyl: false,
    en: {
      label: "Health data privacy",
      intro:
        "Who can see your health data, what the law says in the EU and the UK, and how to ask an app for a copy.",
    },
    pt: {
      label: "Privacidade dos dados de saúde",
      intro:
        "Quem pode ver os seus dados de saúde, o que diz a lei na UE e no Reino Unido, e como pedir uma cópia a uma aplicação.",
    },
  },
} as const satisfies Record<string, { ymyl: boolean } & Record<Locale, CategoryWords>>;

export type LearnCategory = keyof typeof LEARN_CATEGORIES;

export const LEARN_CATEGORY_IDS = Object.keys(LEARN_CATEGORIES) as [
  LearnCategory,
  ...LearnCategory[],
];

export function isYmyl(category: LearnCategory): boolean {
  return LEARN_CATEGORIES[category].ymyl;
}

/** The minimum number of sources of a YMYL article. */
export const YMYL_MIN_SOURCES = 2;

/** `YYYY-MM-DD`; YAML reads an unquoted date as a `Date`. */
const isoDate = z
  .union([z.date(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
  .transform((value) => (typeof value === "string" ? value : value.toISOString().slice(0, 10)));

/** A kebab-case key or slug: `reference-ranges`. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** An article's front matter. */
export const learnArticleSchema = z.object({
  title: z.string().min(1),
  /** The meta description and the lede under the H1. */
  description: z.string().min(1).max(160),
  /** The day the article was last checked against its sources. */
  updated: isoDate,
  /** Who checked it. */
  reviewed: z.string().min(1).default("OpenValens team"),
  sources: z
    .array(
      z.object({
        title: z.string().min(1),
        url: z.url().refine((url) => url.startsWith("https://"), "a source must be https"),
      }),
    )
    .min(1),
  category: z.enum(LEARN_CATEGORY_IDS),
  /** The same value in the English and the pt-PT file of one article. */
  translationKey: z.string().regex(SLUG),
  /** Questions and answers shown under the article, as plain text (and FAQPage JSON-LD). */
  faq: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })).default([]),
  /** Other articles' translation keys. */
  related: z.array(z.string().regex(SLUG)).default([]),
  /** An English article with no pt-PT version, on purpose. */
  enOnly: z.boolean().default(false),
});

export type LearnFrontMatter = z.output<typeof learnArticleSchema>;

/** An article: its front matter, and its language, category folder and slug from its path. */
export type LearnArticle = LearnFrontMatter & {
  locale: Locale;
  /** The category folder the file is in (the front matter's `category` must match). */
  folder: string;
  slug: string;
  /** The file, relative to `apps/site` (`src/content/learn/en/labs/reference-ranges.md`). */
  file: string;
};

const LEARN_FILE = /(?:^|\/)src\/content\/learn\/(en|pt)\/([^/]+)\/([^/]+)\.md$/;

/**
 * The language, category folder and slug of an article file, from any path
 * that ends in `src/content/learn/<locale>/<category>/<slug>.md`.
 */
export function learnFileParts(
  path: string,
): { locale: Locale; folder: string; slug: string; file: string } | undefined {
  const normalized = path.split("\\").join("/");
  const match = LEARN_FILE.exec(normalized);
  if (!match) return undefined;
  const [, locale, folder, slug] = match as unknown as [string, Locale, string, string];
  return { locale, folder, slug, file: `${LEARN_CONTENT_DIR}/${locale}/${folder}/${slug}.md` };
}

/** `/learn`, `/learn/labs`, `/pt/learn/labs/intervalos-de-referencia`. */
export function learnPath(locale: Locale, category?: LearnCategory, slug?: string): string {
  const base = locale === "pt" ? `/pt${LEARN_ROUTE}` : LEARN_ROUTE;
  if (!category) return base;
  return slug ? `${base}/${category}/${slug}` : `${base}/${category}`;
}

export function articlePath(article: Pick<LearnArticle, "locale" | "category" | "slug">): string {
  return learnPath(article.locale, article.category, article.slug);
}

/** Whether a site path is an article page (not a hub): `/learn/labs/x`, `/pt/learn/labs/y`. */
export function isLearnArticlePath(path: string): boolean {
  return /^(?:\/pt)?\/learn\/[^/]+\/[^/]+$/.test(path);
}

/** The article's version in the other language, by `translationKey`. */
export function counterpart(
  article: LearnArticle,
  articles: readonly LearnArticle[],
): LearnArticle | undefined {
  return articles.find(
    (other) => other.locale !== article.locale && other.translationKey === article.translationKey,
  );
}

/**
 * The article's `hreflang` alternates: both paths when it has its pair, none
 * when it exists in one language (an en-only page has no hreflang, as the
 * site's other English-only pages).
 */
export function articleAlternates(
  article: LearnArticle,
  articles: readonly LearnArticle[],
): Partial<Record<Locale, string>> {
  const other = counterpart(article, articles);
  if (!other) return {};
  return { [article.locale]: articlePath(article), [other.locale]: articlePath(other) };
}

/**
 * What a hub in `locale` lists: the articles in that language, and on a pt-PT
 * hub the English-only articles too (shown as English).
 */
export function articlesFor(locale: Locale, articles: readonly LearnArticle[]): LearnArticle[] {
  return articles.filter(
    (article) => article.locale === locale || (locale === "pt" && article.enOnly),
  );
}

/** Newest first (by `updated`), then by title. */
export function byUpdated(a: LearnArticle, b: LearnArticle): number {
  return b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title);
}

/**
 * The categories that have articles, in hub order. Both languages build a hub
 * for each, so the hubs pair up: every pt-PT article has its English pair,
 * and a pt-PT hub also lists the English-only articles.
 */
export function categoriesWithArticles(articles: readonly LearnArticle[]): LearnCategory[] {
  return LEARN_CATEGORY_IDS.filter((category) =>
    articles.some((article) => article.locale === "en" && article.category === category),
  );
}

export type LearnLink = { href: string; label: string; englishOnly?: boolean };

/**
 * The article's related articles in its language, from its `related` keys:
 * the translation when there is one, else the English article (marked).
 */
export function relatedLinks(
  article: LearnArticle,
  articles: readonly LearnArticle[],
): LearnLink[] {
  return article.related.flatMap((key) => {
    const local = articles.find((a) => a.translationKey === key && a.locale === article.locale);
    const english = articles.find((a) => a.translationKey === key && a.locale === "en");
    const target = local ?? english;
    if (!target) return [];
    return [
      {
        href: articlePath(target),
        label: target.title,
        ...(target.locale !== article.locale && { englishOnly: true }),
      },
    ];
  });
}

/**
 * Every problem with a set of articles; empty when they are fine. `today` is
 * `YYYY-MM-DD`. The build fails on a schema error; the tests run this.
 */
export function learnProblems(articles: readonly LearnArticle[], today: string): string[] {
  const problems: string[] = [];
  const seenSlugs = new Map<string, string>();
  const seenKeys = new Map<string, string>();
  const keys = new Set(articles.map((article) => article.translationKey));
  for (const article of articles) {
    const at = article.file;
    if (article.folder !== article.category) {
      problems.push(
        `${at}: is in the ${article.folder} folder but its category is ${article.category}`,
      );
    }
    if (!SLUG.test(article.slug)) problems.push(`${at}: the file name is not a kebab-case slug`);
    const slugKey = `${article.locale}:${article.slug}`;
    if (seenSlugs.has(slugKey)) {
      problems.push(`${at}: shares its slug with ${seenSlugs.get(slugKey)} in the same language`);
    }
    seenSlugs.set(slugKey, at);
    const pairKey = `${article.locale}:${article.translationKey}`;
    if (seenKeys.has(pairKey)) {
      problems.push(
        `${at}: shares its translationKey with ${seenKeys.get(pairKey)} in the same language`,
      );
    }
    seenKeys.set(pairKey, at);
    if (article.description.length > 160) {
      problems.push(`${at}: the description is over 160 characters`);
    }
    if (article.updated > today)
      problems.push(`${at}: updated ${article.updated} is in the future`);
    if (isYmyl(article.category) && article.sources.length < YMYL_MIN_SOURCES) {
      problems.push(
        `${at}: a ${article.category} article needs at least ${YMYL_MIN_SOURCES} sources`,
      );
    }
    for (const source of article.sources) {
      if (!source.url.startsWith("https://")) problems.push(`${at}: ${source.url} is not https`);
    }
    for (const key of article.related) {
      if (key === article.translationKey) problems.push(`${at}: lists itself as related`);
      else if (!keys.has(key))
        problems.push(`${at}: related "${key}" is no article's translationKey`);
    }
    const other = counterpart(article, articles);
    if (article.locale === "pt") {
      if (article.enOnly) problems.push(`${at}: enOnly is for English articles`);
      if (!other) problems.push(`${at}: has no English article with its translationKey`);
    } else if (article.enOnly && other) {
      problems.push(`${at}: is enOnly but has a pt-PT article (${other.file})`);
    } else if (!article.enOnly && !other) {
      problems.push(`${at}: has no pt-PT article with its translationKey (or set enOnly: true)`);
    }
    if (other && other.category !== article.category) {
      problems.push(`${at}: its pt-PT pair ${other.file} is in another category`);
    }
  }
  return problems;
}

/** The words of the section's pages, by language. */
export const LEARN_WORDS = {
  en: {
    section: "Learn",
    hubTitle: "Learn: lab results, wearables and your health data",
    hubHeading: "Learn",
    hubDescription:
      "Plain-language guides to lab results, wearable metrics, AI apps and your health data, each with its sources and the date it was checked.",
    hubLede:
      "Plain-language guides to lab results, wearable metrics, moving your data and using AI apps with it. Every article lists its sources and the date we last checked it against them.",
    categories: "Topics",
    latest: "Latest articles",
    articleCount: (count: number) => (count === 1 ? "1 article" : `${count} articles`),
    categoryTitle: (label: string) => `${label}: guides and explainers`,
    articles: "Articles",
    englishOnly: "In English",
    checked: "Checked on",
    by: (reviewed: string) =>
      reviewed === "OpenValens team" ? "by the OpenValens team" : `by ${reviewed}`,
    lastUpdated: "last updated",
    faq: "Questions",
    sources: "Sources",
    related: "Related articles",
    moreIn: (label: string) => `More in ${label}`,
    allTopics: "All topics",
    noteHeading: "General information",
    note: [
      "This page is general information, not medical advice.",
      "For your own results, the range your lab printed and your clinician's view are what apply. Talk to a qualified healthcare professional about your health.",
    ],
    ctaHeading: "Keep your results in one private record",
    ctaText:
      "OpenValens keeps lab results, sleep, workouts, food and body measurements in one record you control, on OpenValens Cloud in the EU or on your own server.",
    trial: "Start free trial",
    demo: "Try the demo",
    policy: "How we write and check these pages:",
    policyLink: "editorial policy",
  },
  pt: {
    section: "Aprender",
    hubTitle: "Aprender: análises, dispositivos vestíveis e os seus dados de saúde",
    hubHeading: "Aprender",
    hubDescription:
      "Guias simples sobre análises clínicas, métricas de dispositivos vestíveis, aplicações de IA e os seus dados de saúde, com fontes e data de verificação.",
    hubLede:
      "Guias em linguagem simples sobre análises clínicas, métricas de dispositivos vestíveis, como mover os seus dados e como usar aplicações de IA com eles. Cada artigo indica as suas fontes e a data em que o verificámos pela última vez.",
    categories: "Temas",
    latest: "Artigos mais recentes",
    articleCount: (count: number) => (count === 1 ? "1 artigo" : `${count} artigos`),
    categoryTitle: (label: string) => `${label}: guias e explicações`,
    articles: "Artigos",
    englishOnly: "Disponível em inglês",
    checked: "Verificado a",
    by: (reviewed: string) =>
      reviewed === "OpenValens team" ? "pela equipa OpenValens" : `por ${reviewed}`,
    lastUpdated: "última atualização",
    faq: "Perguntas",
    sources: "Fontes",
    related: "Artigos relacionados",
    moreIn: (label: string) => `Mais em ${label}`,
    allTopics: "Todos os temas",
    noteHeading: "Informação geral",
    note: [
      "Esta página é informação geral, não é aconselhamento médico.",
      "Para os seus resultados, contam o intervalo impresso pelo seu laboratório e a opinião do seu médico. Fale com um profissional de saúde qualificado sobre a sua saúde.",
    ],
    ctaHeading: "Guarde os seus resultados num registo privado",
    ctaText:
      "O OpenValens guarda análises, sono, treinos, alimentação e medidas corporais num só registo que controla, no OpenValens Cloud na UE ou no seu próprio servidor.",
    trial: "Começar o período experimental",
    demo: "Experimentar a demonstração",
    policy: "Como escrevemos e verificamos estas páginas:",
    policyLink: "política editorial",
  },
} as const;

/** A category's label and hub intro in `locale`. */
export function categoryWords(category: LearnCategory, locale: Locale): CategoryWords {
  return LEARN_CATEGORIES[category][locale];
}
