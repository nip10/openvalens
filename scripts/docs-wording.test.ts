/**
 * Wording and page guards for the public help guides (Issue #590): the export
 * guides, the templates and the preventive-care checklists. A later lane
 * renders these pages on the site, so they follow the same banned-terms rules
 * as the landing page and the store listings (`apps/site/scripts/wording-rules.ts`).
 *
 * Link targets and front-matter source URLs are not scanned: vendor and NHS
 * addresses contain words such as "treatments" that are not our claims. Link
 * text is scanned.
 */
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  ALLOWED_PHRASES,
  BANNED_TERMS,
  COMPETITOR_NAMES,
} from "../apps/site/scripts/wording-rules";

const repo = join(import.meta.dir, "..");
const HELP_DIRS = ["docs/help/export", "docs/help/templates", "docs/help/preventive-care"];

const filesIn = (dir: string, extension: string) =>
  readdirSync(join(repo, dir))
    .filter((name) => name.endsWith(extension))
    .map((name) => `${dir}/${name}`)
    .sort();

const PAGES = HELP_DIRS.flatMap((dir) => filesIn(dir, ".md"));
const TEXT_FILES = [...PAGES, ...HELP_DIRS.flatMap((dir) => filesIn(dir, ".csv"))];

const read = (path: string) => readFileSync(join(repo, path), "utf8");

/** The text a reader sees: no link targets, no bare URLs, no source list. */
export function readableText(source: string): string {
  return source
    .replace(/^---\n[\s\S]*?\n---\n/, (frontMatter) =>
      frontMatter.replace(/^\s*-\s+https?:\/\/\S+$/gm, ""),
    )
    .replace(/\]\(\s*<?[^)\s>]+>?(?:\s+"[^"]*")?\s*\)/g, "]")
    .replace(/https?:\/\/\S+/g, " ");
}

export function bannedHits(text: string): string[] {
  let scanned = text;
  for (const phrase of ALLOWED_PHRASES) scanned = scanned.replace(phrase, " ");
  const hits = BANNED_TERMS.filter((term) => term.test(scanned)).map(String);
  const lower = scanned.toLowerCase();
  return [...hits, ...COMPETITOR_NAMES.filter((name) => lower.includes(name))];
}

interface FrontMatter {
  title?: string;
  description?: string;
  updated?: string;
  sources?: string[];
}

/** The small YAML subset these pages use: scalars and one list of URLs. */
export function parseFrontMatter(source: string): FrontMatter | undefined {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(source)?.[1];
  if (block === undefined) return undefined;
  const result: Record<string, string | string[]> = {};
  let list: string[] | undefined;
  for (const line of block.split("\n")) {
    const item = /^\s+-\s+(.+)$/.exec(line);
    if (item && list) {
      list.push(item[1]!.trim());
      continue;
    }
    const pair = /^([a-z]+):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`front matter: cannot read "${line}"`);
    const key = pair[1]!;
    const value = pair[2]!;
    if (value === "" || value === "[]") {
      list = [];
      result[key] = list;
    } else {
      list = undefined;
      result[key] = value.replace(/^"(.*)"$/, "$1");
    }
  }
  return result as FrontMatter;
}

describe("help guide wording", () => {
  test("covers every help page and template", () => {
    expect(PAGES.length).toBeGreaterThanOrEqual(17);
    // The templates' downloads are written at build time from apps/site/src/lib/templates.ts (#622).
    expect(TEXT_FILES).not.toContain("docs/help/templates/blood-test-tracker.csv");
    expect(PAGES).toContain("docs/help/templates/food-diary.md");
  });

  for (const file of TEXT_FILES) {
    test(`${file} uses no banned terms`, () => {
      expect(bannedHits(readableText(read(file)))).toEqual([]);
    });
  }

  test("the scan still sees banned words in prose and link text", () => {
    expect(bannedHits(readableText("We detect things."))).not.toEqual([]);
    expect(bannedHits(readableText("[Monitor your data](https://example.com)"))).not.toEqual([]);
    expect(bannedHits(readableText("[NHS](https://www.nhs.uk/tests-and-treatments/x/)"))).toEqual(
      [],
    );
    expect(bannedHits(readableText("Preventive care"))).toEqual([]);
  });
});

describe("help page front matter", () => {
  for (const file of PAGES) {
    test(`${file} has a title, a short description, a date and sources`, () => {
      const meta = parseFrontMatter(read(file));
      expect(meta).toBeDefined();
      expect(meta!.title?.length ?? 0).toBeGreaterThan(0);
      expect(meta!.description?.length ?? 0).toBeGreaterThan(0);
      expect(meta!.description!.length).toBeLessThanOrEqual(155);
      expect(meta!.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Array.isArray(meta!.sources)).toBe(true);
      for (const url of meta!.sources!) expect(url).toMatch(/^https:\/\/\S+$/);
    });
  }

  // The site reads the front matter with a full YAML parser (Astro content
  // collections, #590): an unquoted value with ": " in it is not valid YAML.
  for (const file of PAGES) {
    test(`${file} front matter is valid YAML that matches the simple reading`, () => {
      const block = /^---\n([\s\S]*?)\n---\n/.exec(read(file))?.[1] ?? "";
      const yaml = Bun.YAML.parse(block) as Record<string, unknown>;
      const meta = parseFrontMatter(read(file))!;
      expect(yaml.title).toBe(meta.title);
      expect(yaml.description).toBe(meta.description);
      expect(yaml.sources ?? []).toEqual(meta.sources ?? []);
    });
  }

  test("export guides and checklists cite at least one source", () => {
    const cited = PAGES.filter((file) => !file.startsWith("docs/help/templates/"));
    for (const file of cited) {
      expect({ file, count: parseFrontMatter(read(file))!.sources!.length }).not.toEqual({
        file,
        count: 0,
      });
    }
  });
});
