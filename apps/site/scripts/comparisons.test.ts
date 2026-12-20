/**
 * The `/compare` registry (#589) without a build: the research files parse,
 * every claim has a source and a date, the stale-claim guard's thresholds, the
 * page copy keeps to the wording rules, and OpenValens's device figures come
 * from the code (tokens in the research, never typed-out counts). The built pages are tested in `build.test.ts`.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
  CLAIM_FAIL_DAYS,
  CLAIM_WARN_DAYS,
  claimsToday,
  fillDeviceFigures,
  parseResearch,
  readAllResearch,
  ResearchFormatError,
  staleClaims,
  type Research,
} from "../src/lib/comparisonResearch";
import {
  claimOf,
  COMPARISON_COPY,
  comparisons,
  inlineHtml,
  ROUNDUPS,
  sourceLabel,
  visibleCopy,
} from "../src/lib/comparisons";
import { deviceFigures, supportedDeviceCount } from "../src/lib/devices";
import { ALLOWED_PHRASES, BANNED_TERMS, competitorNameHits } from "./wording-rules";

const REPO_ROOT = join(import.meta.dir, "..", "..", "..");
const research = readAllResearch();

const SAMPLE = `---
name: Example
slug: example
checked: 2026-12-11
category: Test
url: https://example.com/
---

# Example and OpenValens

A summary with **bold** and \`code\`.

## Claims

| Attribute | Example | OpenValens | Source | Quote or note |
| --------- | ------- | ---------- | ------ | ------------- |
| Price     | Free.   | Paid.      | https://example.com/pricing | "Free" |

## Where they're better

- It is free.

## Who should pick which

- Pick Example if free matters.

## Search intent

- "example alternative"

## Not verified

- Nothing.
`;

describe("research files", () => {
  test("every file parses, with claims, a checked date and a better section", () => {
    expect(research.size).toBeGreaterThanOrEqual(10);
    for (const entry of research.values()) {
      expect(entry.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.claims.length).toBeGreaterThan(0);
      expect(entry.better.length).toBeGreaterThan(0);
      expect(entry.whoShouldPick.length).toBeGreaterThan(0);
      expect(entry.searchIntents.length).toBeGreaterThan(0);
      for (const claim of entry.claims) {
        expect(claim.source).toMatch(/^https:\/\/\S+$/);
        expect(claim.checked).toBe(entry.checked);
      }
    }
  });

  test("a sample file parses into its parts", () => {
    const parsed = parseResearch(SAMPLE, "docs/research/comparisons/example.md");
    expect(parsed).toMatchObject({
      slug: "example",
      column: "Example",
      summary: "A summary with bold and code.",
      better: ["It is free."],
      searchIntents: ["example alternative"],
    });
    expect(parsed.claims).toEqual([
      {
        attribute: "Price",
        theirs: "Free.",
        ours: "Paid.",
        source: "https://example.com/pricing",
        note: '"Free"',
        checked: "2026-12-11",
      },
    ]);
  });

  test("a claim without a source, a broken row or no better section fails", () => {
    const file = "docs/research/comparisons/example.md";
    expect(() =>
      parseResearch(SAMPLE.replace("https://example.com/pricing", "the pricing page"), file),
    ).toThrow(ResearchFormatError);
    expect(() => parseResearch(SAMPLE.replace("| Free.   |", "| Free | or not |"), file)).toThrow(
      /6 cells/,
    );
    expect(() => parseResearch(SAMPLE.replace("- It is free.", ""), file)).toThrow(
      /Where they're better/,
    );
    expect(() => parseResearch(SAMPLE.replace("2026-12-11", "December 2026"), file)).toThrow(
      /YYYY-MM-DD/,
    );
  });

  test("OpenValens's device figures are tokens, never numbers that go stale", async () => {
    for (const entry of research.values()) {
      const source = await Bun.file(join(REPO_ROOT, entry.file)).text();
      // A count of our own models, typed out: "284 supported models", "108 Garmin models".
      const typed = [
        ...source.matchAll(
          /\b\d+ (?:supported (?:wearable )?models|models marked|models directly|(?:Garmin|Huawei|Colmi|Amazfit)\b[^|.]*?models|supported Colmi)/g,
        ),
      ].map((match) => match[0]);
      expect({ file: entry.file, typed }).toEqual({ file: entry.file, typed: [] });
    }
  });

  test("the pages fill the tokens with the counts from the code", () => {
    const filled = readAllResearch(REPO_ROOT, deviceFigures);
    const total = supportedDeviceCount();
    const garmin = filled.get("garmin-connect")!;
    expect(claimOf(garmin, "Wearable support").ours).toStartWith(
      `Direct Bluetooth sync with ${total} supported models, including ${deviceFigures("supported", "garmin")} Garmin models (plus ${deviceFigures("experimental", "garmin")} experimental)`,
    );
    for (const entry of filled.values()) {
      expect({ file: entry.file, token: JSON.stringify(entry).includes("{{") }).toEqual({
        file: entry.file,
        token: false,
      });
    }
    for (const page of comparisons()) expect(page.research).toEqual(filled.get(page.slug)!);
  });

  test("an unknown figure or family fails, naming the file", () => {
    const figures = (kind: "supported" | "experimental", family?: string) =>
      deviceFigures(kind, family);
    expect(fillDeviceFigures("{{supported}} and {{supported:garmin}}", figures, "x.md")).toBe(
      `${supportedDeviceCount()} and ${deviceFigures("supported", "garmin")}`,
    );
    expect(() => fillDeviceFigures("{{supported:fitbit}}", figures, "x.md")).toThrow(/fitbit/);
    expect(() => fillDeviceFigures("{{models}}", figures, "x.md")).toThrow(/x\.md: unknown figure/);
  });
});

describe("the stale-claim guard", () => {
  const at = (checked: string) => [{ file: "x.md", checked } as Research];

  test(`warns after ${CLAIM_WARN_DAYS} days and fails after ${CLAIM_FAIL_DAYS}`, () => {
    expect(staleClaims(at("2026-12-11"), "2027-04-10")).toEqual([]); // 120 days
    expect(staleClaims(at("2026-12-11"), "2027-04-11")).toEqual([
      { file: "x.md", checked: "2026-12-11", days: 121, level: "warn" },
    ]);
    expect(staleClaims(at("2026-12-11"), "2027-06-09")[0]?.level).toBe("warn"); // 180 days
    expect(staleClaims(at("2026-12-11"), "2027-06-10")).toEqual([
      { file: "x.md", checked: "2026-12-11", days: 181, level: "fail" },
    ]);
  });

  test("measures from SITE_CLAIMS_TODAY when set, else today", () => {
    expect(claimsToday({ SITE_CLAIMS_TODAY: "2027-01-01" })).toBe("2027-01-01");
    expect(claimsToday({})).toBe(new Date().toISOString().slice(0, 10));
  });

  test("today's research is not stale", () => {
    expect(
      staleClaims(research.values(), claimsToday({})).filter((s) => s.level === "fail"),
    ).toEqual([]);
  });
});

describe("page copy", () => {
  const pages = comparisons(research);

  /** Every string of a page's own copy, as a reader sees it. */
  const copyOf = (page: (typeof COMPARISON_COPY)[number]) =>
    [
      page.title,
      page.description,
      page.h1,
      page.hubSummary,
      page.answer,
      ...page.different,
      page.switching.exportText,
      ...page.switching.intoOpenValens,
      ...page.faq.flatMap((entry) => [entry.question, entry.answer]),
      ...page.roundups.map((link) => link.label),
    ].map(visibleCopy);

  test("every research file has a page and every page has its research", () => {
    expect(pages.map((page) => page.slug).sort()).toEqual([...research.keys()].sort());
  });

  test("no page's copy uses a banned term", () => {
    const hits: string[] = [];
    for (const page of COMPARISON_COPY) {
      for (const text of copyOf(page)) {
        let scanned = text;
        for (const phrase of ALLOWED_PHRASES) scanned = scanned.replace(phrase, " ");
        for (const term of BANNED_TERMS) if (term.test(scanned)) hits.push(`${page.slug}: ${term}`);
      }
    }
    expect(hits).toEqual([]);
  });

  test("every page and the hub link /learn roundups that exist (#626)", () => {
    const missing = [...COMPARISON_COPY.flatMap((page) => page.roundups), ...ROUNDUPS]
      .map((link) => link.path)
      .filter(
        (path) => !existsSync(join(REPO_ROOT, "apps/site/src/content/learn/en", `${path}.md`)),
      );
    expect(missing).toEqual([]);
    for (const page of COMPARISON_COPY) expect(page.roundups.length).toBeGreaterThan(0);
  });

  test("descriptions fit the snippet and questions number 3 to 5", () => {
    for (const page of COMPARISON_COPY) {
      expect({ slug: page.slug, length: page.description.length <= 160 }).toEqual({
        slug: page.slug,
        length: true,
      });
      expect(page.faq.length).toBeGreaterThanOrEqual(3);
      expect(page.faq.length).toBeLessThanOrEqual(5);
    }
  });

  test("the copy names its product only because it is a /compare page", () => {
    for (const page of COMPARISON_COPY) {
      const text = copyOf(page).join(" ");
      expect(competitorNameHits(text, `/compare/${page.slug}`)).toEqual([]);
    }
    expect(competitorNameHits(copyOf(COMPARISON_COPY[0]!).join(" "), "/")).toContain(
      "Garmin Connect",
    );
  });
});

describe("inline copy", () => {
  test("escapes HTML and links only site paths and https URLs", () => {
    expect(inlineHtml("A <b> & [list](/devices#garmin)")).toBe(
      'A &lt;b&gt; &amp; <a href="/devices#garmin">list</a>',
    );
    expect(inlineHtml("[x](javascript:alert(1))")).toBe("[x](javascript:alert(1))");
    expect(visibleCopy("See the [device list](/devices).")).toBe("See the device list.");
  });

  test("labels a source by its host", () => {
    expect(sourceLabel("https://www.garmin.com/en-US/privacy/connect/policy/")).toBe("garmin.com");
    expect(sourceLabel("https://www8.garmin.com/manuals/")).toBe("garmin.com");
    expect(sourceLabel("https://support.ouraring.com/hc/")).toBe("support.ouraring.com");
  });
});
