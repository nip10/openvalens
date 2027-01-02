/**
 * One description of OpenValens everywhere (#580). `docs/brand.md` holds the
 * canonical texts between `brand:` markers; this test fails when a surface in
 * this repository drifts from them, a text breaks its length limit, or a text
 * uses a term the site's wording rules ban. The site (`apps/site`) and the web
 * app meta check their own copy.
 */
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import storeConfig from "../apps/native/store.config.json";
import { ALLOWED_PHRASES, BANNED_TERMS } from "../apps/site/scripts/wording-rules";
import { MCP_SERVER_DESCRIPTION } from "../packages/mcp/src/server-info";

const ROOT = join(import.meta.dir, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** The text between `<!-- brand:<key> -->` and `<!-- /brand:<key> -->`, on one line. */
function brandText(key: string, markdown = read("docs/brand.md")): string {
  const match = new RegExp(`<!-- brand:${key} -->([\\s\\S]*?)<!-- /brand:${key} -->`).exec(
    markdown,
  );
  if (!match) throw new Error(`docs/brand.md has no brand:${key} block`);
  return match[1]!.trim().replace(/\s+/g, " ");
}

const oneLine = (text: string) => text.trim().replace(/\s+/g, " ");

const brand = {
  name: brandText("name"),
  tagline: brandText("tagline"),
  short: brandText("short"),
  oneLiner: brandText("one-liner"),
  description: brandText("description"),
  shortPt: brandText("short-pt"),
  oneLinerPt: brandText("one-liner-pt"),
};

describe("docs/brand.md (#580)", () => {
  test("texts fit their limits", () => {
    expect(brand.name).toBe("OpenValens");
    expect(brand.short.length).toBeLessThanOrEqual(80);
    expect(brand.shortPt.length).toBeLessThanOrEqual(80);
    expect(brand.oneLiner.length).toBeLessThanOrEqual(160);
    expect(brand.oneLinerPt.length).toBeLessThanOrEqual(170);
    const words = brand.description.split(" ").length;
    expect(words).toBeGreaterThanOrEqual(40);
    expect(words).toBeLessThanOrEqual(70);
  });

  test("the one-liner starts with the short description", () => {
    expect(brand.oneLiner.startsWith(brand.short)).toBe(true);
    expect(brand.oneLinerPt.startsWith(brand.shortPt)).toBe(true);
  });

  test("English texts keep the wording rules", () => {
    for (const [key, text] of Object.entries(brand)) {
      if (key.endsWith("Pt")) continue;
      let scanned = text;
      for (const phrase of ALLOWED_PHRASES) scanned = scanned.replace(phrase, " ");
      expect({ key, hits: BANNED_TERMS.filter((term) => term.test(scanned)).map(String) }).toEqual({
        key,
        hits: [],
      });
    }
  });
});

describe("surfaces match docs/brand.md (#580)", () => {
  test("README: the bold first line is the one-liner, the first paragraph the description", () => {
    const blocks = read("README.md").split(/\n\s*\n/);
    expect(blocks[0]).toBe("# OpenValens");
    expect(oneLine(blocks[1]!)).toBe(`**${brand.oneLiner}**`);
    expect(oneLine(blocks[2]!).startsWith(brand.description)).toBe(true);
  });

  test("the first README link opens Cloud registration", () => {
    const first = /\[[^\]]+\]\(([^)]+)\)/.exec(read("README.md"));
    expect(first?.[1]).toBe("https://app.openvalens.com/signup");
  });

  test("Google Play short descriptions are the short description", () => {
    expect(oneLine(read("apps/native/store/play/en-US/short_description.txt"))).toBe(brand.short);
    expect(oneLine(read("apps/native/store/play/pt-PT/short_description.txt"))).toBe(brand.shortPt);
  });

  test("App Store promotional texts are the one-liner", () => {
    expect(storeConfig.apple.info["en-US"].promoText).toBe(brand.oneLiner);
    expect(storeConfig.apple.info["pt-PT"].promoText).toBe(brand.oneLinerPt);
    expect(storeConfig.apple.info["en-US"].subtitle.toLowerCase()).toBe(
      brand.tagline.toLowerCase().replace(/^your /, ""),
    );
  });

  test("the MCP server, the MCP Registry entry and the ChatGPT app use it", () => {
    expect(MCP_SERVER_DESCRIPTION).toBe(brand.oneLiner);
    expect(JSON.parse(read("server.json")).description).toBe(brand.short);
    expect(JSON.parse(read("integrations/chatgpt-app/plugin.json")).description).toBe(
      brand.oneLiner,
    );
  });
});
