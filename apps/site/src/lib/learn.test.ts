import { describe, expect, test } from "bun:test";

import {
  articleAlternates,
  articlesFor,
  categoriesWithArticles,
  isLearnArticlePath,
  type LearnArticle,
  learnArticleSchema,
  learnFileParts,
  learnPath,
  learnProblems,
  relatedLinks,
} from "./learn";

function article(overrides: Partial<LearnArticle> = {}): LearnArticle {
  const base = learnArticleSchema.parse({
    title: "Reference ranges",
    description: "Why labs' ranges differ.",
    updated: "2026-12-19",
    sources: [
      { title: "A", url: "https://example.org/a" },
      { title: "B", url: "https://example.org/b" },
    ],
    category: "labs",
    translationKey: "reference-ranges",
  });
  const merged = {
    ...base,
    locale: "en" as const,
    folder: "labs",
    slug: "reference-ranges",
    ...overrides,
  };
  return {
    ...merged,
    file: `src/content/learn/${merged.locale}/${merged.folder}/${merged.slug}.md`,
  };
}

const en = article();
const pt = article({ locale: "pt", slug: "valores-de-referencia", title: "Valores de referência" });
const TODAY = "2026-12-19";

describe("learn paths", () => {
  test("English at /learn, pt-PT under /pt, with the slug of each language", () => {
    expect(learnPath("en")).toBe("/learn");
    expect(learnPath("pt", "labs")).toBe("/pt/learn/labs");
    expect(learnPath("pt", "labs", "valores-de-referencia")).toBe(
      "/pt/learn/labs/valores-de-referencia",
    );
    expect(isLearnArticlePath("/learn/labs/x")).toBe(true);
    expect(isLearnArticlePath("/pt/learn/labs/x")).toBe(true);
    expect(isLearnArticlePath("/learn/labs")).toBe(false);
    expect(isLearnArticlePath("/pt/learn")).toBe(false);
    expect(isLearnArticlePath("/devices/garmin/x")).toBe(false);
  });

  test("the language, folder and slug come from the file path", () => {
    expect(learnFileParts("/abs/apps/site/src/content/learn/pt/ai/x-y.md")).toEqual({
      locale: "pt",
      folder: "ai",
      slug: "x-y",
      file: "src/content/learn/pt/ai/x-y.md",
    });
    expect(learnFileParts("src/content/learn/README.md")).toBeUndefined();
    expect(learnFileParts("src/content/learn/de/ai/x.md")).toBeUndefined();
  });
});

describe("learn pairing", () => {
  test("a pair names both versions; an English-only article has no hreflang", () => {
    expect(articleAlternates(en, [en, pt])).toEqual({
      en: "/learn/labs/reference-ranges",
      pt: "/pt/learn/labs/valores-de-referencia",
    });
    const only = article({ enOnly: true, translationKey: "us-only", slug: "us-only" });
    expect(articleAlternates(only, [en, pt, only])).toEqual({});
  });

  test("a pt-PT hub lists the pt-PT articles and the English-only ones", () => {
    const only = article({ enOnly: true, translationKey: "us-only", slug: "us-only" });
    expect(articlesFor("pt", [en, pt, only])).toEqual([pt, only]);
    expect(articlesFor("en", [en, pt, only])).toEqual([en, only]);
    expect(categoriesWithArticles([en, pt, only])).toEqual(["labs"]);
  });

  test("related links go to the translation, else to the English article, marked", () => {
    const ai = article({
      category: "ai",
      folder: "ai",
      slug: "ai",
      translationKey: "ai",
      enOnly: true,
    });
    const withRelated = { ...pt, related: ["ai"] };
    expect(relatedLinks(withRelated, [en, withRelated, ai])).toEqual([
      { href: "/learn/ai/ai", label: "Reference ranges", englishOnly: true },
    ]);
  });
});

describe("learnProblems", () => {
  test("a paired, sourced, dated set has none", () => {
    expect(learnProblems([en, pt], TODAY)).toEqual([]);
  });

  test("catches every broken rule", () => {
    const problems = (articles: LearnArticle[]) => learnProblems(articles, TODAY).join("\n");
    expect(problems([en])).toContain("has no pt-PT article with its translationKey");
    expect(problems([pt])).toContain("has no English article with its translationKey");
    expect(problems([{ ...en, enOnly: true }, pt])).toContain("is enOnly but has a pt-PT article");
    expect(problems([{ ...en, sources: en.sources.slice(0, 1) }, pt])).toContain(
      "a labs article needs at least 2 sources",
    );
    expect(
      problems([
        { ...en, sources: [...en.sources, { title: "C", url: "http://example.org" }] },
        pt,
      ]),
    ).toContain("is not https");
    expect(problems([{ ...en, updated: "2026-12-20" }, pt])).toContain("is in the future");
    expect(problems([{ ...en, folder: "ai" }, pt])).toContain("is in the ai folder");
    expect(problems([{ ...en, related: ["nope"] }, pt])).toContain('related "nope"');
    expect(problems([{ ...en, related: ["reference-ranges"] }, pt])).toContain("lists itself");
    const twin = article({ category: "ai", folder: "ai", translationKey: "other", enOnly: true });
    expect(problems([en, pt, twin])).toContain("shares its slug");
    expect(problems([en, { ...pt, category: "ai", folder: "ai" }])).toContain(
      "in another category",
    );
  });

  test("the schema refuses a long description and a plain-http source", () => {
    const base = {
      title: "T",
      updated: "2026-12-19",
      category: "labs",
      translationKey: "t",
      sources: [{ title: "A", url: "https://example.org" }],
    };
    expect(learnArticleSchema.safeParse({ ...base, description: "x".repeat(161) }).success).toBe(
      false,
    );
    expect(
      learnArticleSchema.safeParse({
        ...base,
        description: "d",
        sources: [{ title: "A", url: "http://example.org" }],
      }).success,
    ).toBe(false);
    expect(learnArticleSchema.parse({ ...base, description: "d" }).reviewed).toBe(
      "OpenValens team",
    );
  });
});
