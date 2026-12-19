/**
 * The `/learn` articles (#617), checked from their Markdown, before any
 * build: the pairing and sourcing rules (`learnProblems`), the wording rules
 * in both languages, and the shape the pages expect. `build.test.ts` checks
 * the built pages: hubs, hreflang, JSON-LD, the sitemap and llms.txt.
 */
import { describe, expect, test } from "bun:test";

import { localHref } from "../src/i18n";
import {
  categoryWords,
  isYmyl,
  LEARN_CATEGORY_IDS,
  LEARN_WORDS,
  learnProblems,
} from "../src/lib/learn";
import { readLearnSources } from "./learn-sources";
import {
  ALLOWED_PHRASES,
  ALLOWED_PHRASES_PT,
  BANNED_TERMS,
  BANNED_TERMS_PT,
  PT_BR_MARKERS,
} from "./wording-rules";

const sources = await readLearnSources();
const articles = sources.map((source) => source.article);
const today = new Date().toISOString().slice(0, 10);

/**
 * The copy of an article a reader sees: title, description, body and FAQ.
 * Link targets are not copy, and neither are the cited works' own titles in
 * `sources` (another publisher's words, such as "How to Understand Your Lab
 * Results"); the link text in the body is.
 */
function copyOf({ article, body }: (typeof sources)[number]): string {
  const text = body
    .replace(/^\[[^\]]+\]:\s*\S+.*$/gm, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/\]\[[^\]]*\]/g, "]")
    .replace(/<?https?:\/\/\S+>?/g, " ");
  return [
    article.title,
    article.description,
    text,
    ...article.faq.flatMap(({ q, a }) => [q, a]),
  ].join("\n");
}

function bannedHits(text: string, pt: boolean): string[] {
  // Line breaks in the Markdown are spaces on the page.
  let scanned = text.replace(/\s+/g, " ");
  for (const phrase of [...ALLOWED_PHRASES, ...ALLOWED_PHRASES_PT]) {
    scanned = scanned.replace(phrase, " ");
  }
  const banned = pt ? [...BANNED_TERMS, ...BANNED_TERMS_PT, ...PT_BR_MARKERS] : BANNED_TERMS;
  return banned.filter((term) => term.test(scanned)).map(String);
}

describe("/learn articles (#617)", () => {
  test("there are articles in both languages", () => {
    expect(articles.filter((article) => article.locale === "en").length).toBeGreaterThan(0);
    expect(articles.filter((article) => article.locale === "pt").length).toBeGreaterThan(0);
  });

  test("each has its pt-PT pair (or is enOnly), its sources, a unique slug, and no future date", () => {
    expect(learnProblems(articles, today)).toEqual([]);
  });

  test("descriptions fit in 160 characters", () => {
    for (const article of articles) {
      expect({ file: article.file, fits: article.description.length <= 160 }).toEqual({
        file: article.file,
        fits: true,
      });
    }
  });

  test("YMYL articles cite at least two https sources", () => {
    for (const article of articles.filter((candidate) => isYmyl(candidate.category))) {
      expect({ file: article.file, sources: article.sources.length >= 2 }).toEqual({
        file: article.file,
        sources: true,
      });
      for (const source of article.sources) expect(source.url).toStartWith("https://");
    }
  });

  test("the wording rules pass in both languages, and pt-PT is Portugal's Portuguese", () => {
    for (const source of sources) {
      const { file, locale } = source.article;
      expect({ file, hits: bannedHits(copyOf(source), locale === "pt") }).toEqual({
        file,
        hits: [],
      });
    }
    // The scan does catch a claim in an article's copy.
    expect(bannedHits("Your results help diagnose anaemia.", false)).not.toEqual([]);
    expect(bannedHits("Ajuda a prevenir doenças no seu celular.", true).length).toBe(2);
  });

  test("the body has no H1 (the page prints the title) and no raw HTML", () => {
    for (const { article, body } of sources) {
      expect({ file: article.file, h1: /^# /m.test(body) }).toEqual({
        file: article.file,
        h1: false,
      });
      expect({ file: article.file, html: /<[a-z][^>]*>/i.test(body) }).toEqual({
        file: article.file,
        html: false,
      });
    }
  });

  test("a pt-PT article links the pt-PT version of a site page when there is one", () => {
    for (const { article, body } of sources.filter((source) => source.article.locale === "pt")) {
      for (const [, href] of body.matchAll(/\]\((\/[^)\s]*)\)/g)) {
        expect({ file: article.file, href }).toEqual({
          file: article.file,
          href: localHref(href!, "pt"),
        });
      }
    }
  });

  test("an English article links site pages, not the pt-PT ones", () => {
    for (const { article, body } of sources.filter((source) => source.article.locale === "en")) {
      expect({ file: article.file, pt: /\]\(\/pt(\/|\)|#)/.test(body) }).toEqual({
        file: article.file,
        pt: false,
      });
    }
  });
});

describe("/learn categories and frame words (#617)", () => {
  test("every category has a label and a hub intro of at most 160 characters in both languages", () => {
    for (const category of LEARN_CATEGORY_IDS) {
      for (const locale of ["en", "pt"] as const) {
        const { label, intro } = categoryWords(category, locale);
        expect(label.length).toBeGreaterThan(0);
        expect({ category, locale, fits: intro.length <= 160 }).toEqual({
          category,
          locale,
          fits: true,
        });
        expect({
          category,
          locale,
          hits: bannedHits(`${label}\n${intro}`, locale === "pt"),
        }).toEqual({ category, locale, hits: [] });
      }
    }
  });

  test("the frame's own words pass the wording rules, the YMYL note included", () => {
    for (const locale of ["en", "pt"] as const) {
      const words = Object.values(LEARN_WORDS[locale])
        .flatMap((value) =>
          typeof value === "function"
            ? [(value as (arg: string) => string)("OpenValens team")]
            : value,
        )
        .join("\n");
      expect({ locale, hits: bannedHits(words, locale === "pt") }).toEqual({ locale, hits: [] });
      expect(LEARN_WORDS[locale].hubDescription.length).toBeLessThanOrEqual(160);
    }
  });
});
