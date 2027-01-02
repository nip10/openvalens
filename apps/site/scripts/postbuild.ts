/**
 * What runs after `astro build` (the `siteFiles` integration in
 * `astro.config.ts`), over the built directory:
 *
 * 1. `sitemap.xml` from the built pages (#577): every page except the 404 page,
 *    `noindex` pages and redirects, at its canonical URL, dated by the page's
 *    `dcterms.modified` (`lib/lastmod.ts`), never the build time.
 * 2. `_headers` with the security headers, whose CSP is the pages' `<meta>`
 *    policy plus the inline hashes of every page and `frame-ancestors`.
 *    The Dockerfile turns it into nginx `add_header` lines.
 * 3. The Markdown copy of every indexable page (`<page>.md`, #594), which the
 *    page announces with `<link rel="alternate" type="text/markdown">`, and
 *    `llms.txt` / `llms-full.txt` from them (`lib/llmsTxt.ts`). A listed page
 *    that is not built, or a page without its copy, is a finding.
 * 4. The checks; any finding fails the build:
 *    - the third-party audit (`audit.ts`);
 *    - the JSON-LD (#581): every block parses and its prices, version and URLs
 *      match `site.ts`, the root `package.json`, the built pages and the page's
 *      visible text.
 */
import { androidAssetLinks } from "./phone-links";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { buildLlmsFullTxt, buildLlmsTxt, LLMS_ABOUT, type LlmsPage } from "../src/lib/llmsTxt";
import { localeOfRoute } from "../src/lib/locales";
import { markdownPath, pageMarkdown } from "../src/lib/pageMarkdown";

import { CLOUD_PRICES, PRICE_CURRENCY, SITE_NAME, SITE_URL, siteUrl } from "../src/lib/site";
import {
  LICENSE_SCHEMA_URL,
  ORGANIZATION_PROFILES,
  SOFTWARE_VERSION,
} from "../src/lib/structuredData";
import { auditSite, filesUnder, type Finding, metaCsp, parseCsp } from "./audit";

/** A built HTML page and what the sitemap and the checks need from it. */
export type BuiltPage = {
  file: string;
  /** Site path: `/`, `/devices`, `/pt/devices`. */
  path: string;
  html: string;
};

/** `index.html` → `/`, `devices.html` → `/devices`, `pt/index.html` → `/pt` (`build.format: "file"`). */
export function pathOfHtmlFile(file: string): string {
  const path = `/${file.split("\\").join("/")}`.replace(/\.html$/, "").replace(/\/index$/, "");
  return path === "/index" || path === "" ? "/" : path;
}

export async function builtPages(dir: string): Promise<BuiltPage[]> {
  const files = (await filesUnder(dir)).filter((file) => file.endsWith(".html"));
  return Promise.all(
    files.map(async (file) => ({
      file,
      path: pathOfHtmlFile(file),
      html: await readFile(join(dir, file), "utf8"),
    })),
  );
}

function metaContent(html: string, name: string): string | undefined {
  const pattern = new RegExp(`<meta\\s+name="${name.replaceAll(".", "\\.")}"\\s+content="([^"]*)"`);
  return pattern.exec(html)?.[1];
}

function canonicalOf(html: string): string | undefined {
  return /<link\s+rel="canonical"\s+href="([^"]*)"/.exec(html)?.[1];
}

export function isNoindex(html: string): boolean {
  return /noindex/i.test(metaContent(html, "robots") ?? "");
}

function isRedirect(html: string): boolean {
  return /<meta\s+http-equiv="refresh"/i.test(html);
}

export type SitemapEntry = {
  loc: string;
  lastmod: string;
  alternates: { hreflang: string; href: string }[];
};

/** The pages the sitemap lists, sorted by URL. */
export function sitemapEntries(pages: readonly BuiltPage[], findings: Finding[]): SitemapEntry[] {
  const entries: SitemapEntry[] = [];
  for (const page of pages) {
    if (!isIndexable(page)) continue;
    const loc = siteUrl(page.path);
    const canonical = canonicalOf(page.html);
    if (canonical !== loc) {
      findings.push({ file: page.file, problem: `canonical ${canonical} is not ${loc}` });
      continue;
    }
    const lastmod = metaContent(page.html, "dcterms.modified");
    if (!lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
      findings.push({ file: page.file, problem: "no dcterms.modified date for the sitemap" });
      continue;
    }
    const alternates = [
      ...page.html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/g),
    ].map((match) => ({ hreflang: match[1]!, href: match[2]! }));
    entries.push({ loc, lastmod, alternates });
  }
  return entries.sort((a, b) => a.loc.localeCompare(b.loc));
}

export function renderSitemap(entries: readonly SitemapEntry[]): string {
  const hasAlternates = entries.some((entry) => entry.alternates.length > 0);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${hasAlternates ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ""}>`,
    ...entries.map((entry) =>
      [
        "  <url>",
        `    <loc>${entry.loc}</loc>`,
        `    <lastmod>${entry.lastmod}</lastmod>`,
        ...entry.alternates.map(
          (alternate) =>
            `    <xhtml:link rel="alternate" hreflang="${alternate.hreflang}" href="${alternate.href}"/>`,
        ),
        "  </url>",
      ].join("\n"),
    ),
    "</urlset>",
    "",
  ].join("\n");
}

/**
 * The CSP header: the `<meta>` policy every page shares, with the union of the
 * pages' script, style and connection sources, plus `frame-ancestors`, which
 * only works as a header. Each page's own `<meta>` still applies, so the health
 * export viewer keeps its `connect-src 'none'`.
 */
export function headerCsp(pages: readonly BuiltPage[]): string {
  const merged = new Map<string, string[]>();
  for (const page of pages) {
    const policy = metaCsp(page.html);
    if (policy === undefined) continue;
    for (const [name, sources] of parseCsp(policy)) {
      const existing = merged.get(name) ?? [];
      for (const source of sources) if (!existing.includes(source)) existing.push(source);
      merged.set(name, existing);
    }
  }
  // `'none'` means nothing beside another source: a page that may connect wins here.
  for (const [name, sources] of merged) {
    if (sources.length > 1) {
      merged.set(
        name,
        sources.filter((source) => source !== "'none'"),
      );
    }
  }
  merged.set("frame-ancestors", ["'none'"]);
  return [...merged].map(([name, sources]) => [name, ...sources].join(" ")).join("; ");
}

/** `_headers` (Netlify / Cloudflare Pages format); the Dockerfile turns it into nginx `add_header`s. */
export function renderHeaders(csp: string): string {
  return [
    "/*",
    `  Content-Security-Policy: ${csp}`,
    // Not includeSubDomains or preload: mail autoconfig names share the domain.
    "  Strict-Transport-Security: max-age=31536000",
    "  Referrer-Policy: no-referrer",
    "  X-Content-Type-Options: nosniff",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()",
    "",
  ].join("\n");
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** A page's visible text: no tags, scripts or styles; entities decoded; whitespace squashed. */
export function visibleText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|head)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (entity, dec, hex, name) =>
      dec
        ? String.fromCodePoint(Number(dec))
        : hex
          ? String.fromCodePoint(Number.parseInt(hex, 16))
          : (ENTITIES[name] ?? entity),
    )
    .replace(/\s+/g, " ")
    .trim();
}

type Node = Record<string, unknown>;

/** Every object in a JSON-LD value, depth first. */
function* nodesOf(value: unknown): Generator<Node> {
  if (Array.isArray(value)) {
    for (const item of value) yield* nodesOf(item);
  } else if (value && typeof value === "object") {
    yield value as Node;
    for (const child of Object.values(value)) yield* nodesOf(child);
  }
}

/** Every string value in a JSON-LD value except node identifiers (`@id`, such as `…/#app`). */
function* stringsOf(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (Array.isArray(value)) for (const item of value) yield* stringsOf(item);
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) if (key !== "@id") yield* stringsOf(child);
  }
}

function typesOf(node: Node): string[] {
  const type = node["@type"];
  return Array.isArray(type) ? type.map(String) : type === undefined ? [] : [String(type)];
}

/** URLs off this site that structured data may name. */
const EXTERNAL_URLS = new Set<string>([
  ...ORGANIZATION_PROFILES,
  LICENSE_SCHEMA_URL,
  "https://schema.org",
]);

/** The `<script type="application/ld+json">` bodies of a page. */
export function jsonLdBlocks(html: string): string[] {
  return [
    ...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
  ].map((match) => match[1]!);
}

/**
 * Checks every JSON-LD block of the built pages against the page, the site
 * facts and the build. Returns the number of blocks checked.
 */
export function checkStructuredData(pages: readonly BuiltPage[], findings: Finding[]): number {
  const byPath = new Map(pages.map((page) => [page.path, page]));
  let blocks = 0;
  for (const page of pages) {
    const problem = (text: string) => findings.push({ file: page.file, problem: text });
    const text = visibleText(page.html);
    // A page may name another site's URL it links itself: a `/learn` article's sources (#617).
    const linked = new Set(
      [...page.html.matchAll(/<a\b[^>]*\shref="(https?:[^"]+)"/g)].map((match) =>
        match[1]!.replaceAll("&amp;", "&"),
      ),
    );
    for (const json of jsonLdBlocks(page.html)) {
      blocks += 1;
      let data: unknown;
      try {
        data = JSON.parse(json);
      } catch (error) {
        problem(`JSON-LD does not parse: ${(error as Error).message}`);
        continue;
      }
      const root = data as Node;
      if (root["@context"] !== "https://schema.org" || typesOf(root).length === 0) {
        problem("JSON-LD block without the schema.org @context or an @type");
      }
      for (const url of stringsOf(data)) {
        if (!/^https?:\/\//.test(url)) continue;
        if (url.startsWith(`${SITE_URL}/`) || url === SITE_URL) {
          const target = new URL(url);
          const path = target.pathname === "/" ? "/" : target.pathname.replace(/\/$/, "");
          const built = byPath.get(path);
          const isFile = /\.[a-z0-9]+$/i.test(path);
          if (!built && !isFile) problem(`JSON-LD links ${url}, which is not a built page`);
          if (built && target.hash && !built.html.includes(`id="${target.hash.slice(1)}"`)) {
            problem(`JSON-LD links ${url}, but ${path} has no ${target.hash} anchor`);
          }
        } else if (!EXTERNAL_URLS.has(url) && !linked.has(url)) {
          problem(`JSON-LD names ${url}, which site.ts does not list and the page does not link`);
        }
      }
      for (const node of nodesOf(data)) {
        const types = typesOf(node);
        if (types.includes("Organization") && node.name !== SITE_NAME) {
          problem(`Organization name ${String(node.name)} is not ${SITE_NAME}`);
        }
        if (typeof node.softwareVersion === "string") {
          if (node.softwareVersion !== SOFTWARE_VERSION) {
            problem(
              `softwareVersion ${node.softwareVersion} is not package.json's ${SOFTWARE_VERSION}`,
            );
          }
        }
        if (types.includes("Offer") || types.includes("UnitPriceSpecification")) {
          const price = String(node.price);
          if (node.priceCurrency !== PRICE_CURRENCY) {
            problem(`offer currency ${String(node.priceCurrency)} is not ${PRICE_CURRENCY}`);
          }
          const known = Object.values(CLOUD_PRICES).find((plan) => plan.amount === price);
          // A pt-PT page (#595) states the same prices as Portugal writes them.
          const pt = localeOfRoute(page.path) === "pt";
          if (price === "0") {
            if (!(pt ? /\bgratuit[oa]s?\b/i : /\bfree\b/i).test(text)) {
              problem("a free offer on a page that never says free");
            }
          } else if (!known) {
            problem(`offer price ${price} is not a price in site.ts`);
          } else if (!text.includes(pt ? known.labelPt : known.label)) {
            problem(
              `offer price ${price}: the page does not show "${pt ? known.labelPt : known.label}"`,
            );
          }
        }
        if (types.includes("BreadcrumbList")) {
          const items = (node.itemListElement as Node[] | undefined) ?? [];
          items.forEach((item, index) => {
            if (item.position !== index + 1) problem("BreadcrumbList positions are not 1, 2, 3…");
          });
          if (items.at(-1)?.item !== siteUrl(page.path)) {
            problem(`BreadcrumbList does not end at the page itself (${siteUrl(page.path)})`);
          }
        }
        if (types.includes("FAQPage")) {
          for (const question of (node.mainEntity as Node[] | undefined) ?? []) {
            const answer = (question.acceptedAnswer as Node | undefined)?.text;
            for (const part of [question.name, answer]) {
              const shown = typeof part === "string" ? part.replace(/\s+/g, " ").trim() : "";
              if (!shown || !text.includes(shown)) {
                problem(
                  `FAQPage states "${String(part).slice(0, 80)}", which the page does not show`,
                );
              }
            }
          }
        }
      }
      const release = [...nodesOf(data)].find(
        (node) => typeof node.softwareVersion === "string" && node.releaseNotes,
      );
      if (release && !text.includes(`Version ${String(release.softwareVersion)}`)) {
        problem(`the page does not show Version ${String(release.softwareVersion)}`);
      }
    }
  }
  return blocks;
}

export type PostbuildResult = {
  findings: Finding[];
  sitemap: SitemapEntry[];
  jsonLdBlocks: number;
};

/**
 * Moves the CSP `<meta>`, which Astro appends to the `<head>`, to right after
 * `<meta charset>`: a `<meta>` policy only governs what comes after it.
 */
export function hoistCspMeta(html: string): string {
  const meta = /\s*<meta http-equiv="content-security-policy" content="[^"]*">/.exec(html)?.[0];
  if (!meta) return html;
  const without = html.replace(meta, "");
  return without.replace(/(<meta charset="utf-8">)/, `$1\n    ${meta.trim()}`);
}

/** Whether a page belongs in the sitemap, llms.txt and the Markdown copies. */
export function isIndexable(page: BuiltPage): boolean {
  return page.path !== "/404" && !isNoindex(page.html) && !isRedirect(page.html);
}

/** The `href` of the page's `<link rel="alternate" type="text/markdown">`, if any. */
export function markdownAlternateOf(html: string): string | undefined {
  return /<link\s+rel="alternate"\s+type="text\/markdown"\s+href="([^"]+)"/.exec(html)?.[1];
}

/** `docs/brand.md`'s text between the `<!-- brand:<key> -->` markers, on one line. */
export function brandText(markdown: string, key: string): string {
  const match = new RegExp(`<!-- brand:${key} -->([\\s\\S]*?)<!-- /brand:${key} -->`).exec(
    markdown,
  );
  if (!match) throw new Error(`docs/brand.md has no brand:${key} block`);
  return match[1]!.trim().replace(/\s+/g, " ");
}

/**
 * Writes each indexable page's Markdown copy next to it. A page without the
 * `<link rel="alternate" type="text/markdown">`, or with one to another path,
 * is a finding. Returns the copies by page path.
 */
export async function writeMarkdownCopies(
  dir: string,
  pages: readonly BuiltPage[],
  findings: Finding[],
): Promise<Map<string, string>> {
  const copies = new Map<string, string>();
  for (const page of pages) {
    const alternate = markdownAlternateOf(page.html);
    if (!isIndexable(page)) {
      if (alternate) {
        findings.push({
          file: page.file,
          problem: "a page kept out of search names a Markdown copy",
        });
      }
      continue;
    }
    if (alternate !== markdownPath(page.path)) {
      findings.push({
        file: page.file,
        problem: `the Markdown alternate is ${alternate ?? "missing"}, not ${markdownPath(page.path)}`,
      });
      continue;
    }
    const markdown = pageMarkdown(page.html, page.path);
    await mkdir(dirname(join(dir, alternate)), { recursive: true });
    await writeFile(join(dir, alternate), markdown);
    copies.set(page.path, markdown);
  }
  return copies;
}

/** What llms.txt needs from a built page: its title, description, `<main>` links and ids. */
export function llmsPageOf(page: BuiltPage): LlmsPage {
  const title = visibleText(/<title>([\s\S]*?)<\/title>/.exec(page.html)?.[1] ?? "").replace(
    /\s+[·|]\s+OpenValens$/,
    "",
  );
  const description = visibleText(metaContent(page.html, "description") ?? "");
  const main = /<main\b[\s\S]*?<\/main>/.exec(page.html)?.[0] ?? "";
  const links = [...main.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)/g)].map((match) => match[1]!);
  const ids = [...page.html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!);
  return { title, description, links, ids };
}

/**
 * Writes `llms.txt` and `llms-full.txt` (#594) and returns llms.txt. Every
 * link in it to this site must be a built file (a Markdown copy, or an anchor
 * of a built page), or the build fails.
 */
export async function writeLlmsFiles(
  dir: string,
  pages: readonly BuiltPage[],
  copies: ReadonlyMap<string, string>,
  oneLiner: string,
  findings: Finding[],
): Promise<string> {
  const llmsPages = new Map(pages.filter(isIndexable).map((page) => [page.path, llmsPageOf(page)]));
  const llms = buildLlmsTxt(llmsPages, oneLiner, LLMS_ABOUT);
  for (const problem of llms.problems) findings.push({ file: "llms.txt", problem });
  await writeFile(
    join(dir, "llms-full.txt"),
    buildLlmsFullTxt(llms.paths, (path) => copies.get(path) ?? "", oneLiner),
  );
  await writeFile(join(dir, "llms.txt"), llms.text);
  for (const [, url] of llms.text.matchAll(/\]\((https:\/\/openvalens\.com[^)]*)\)/g)) {
    const file = new URL(url!).pathname;
    if (file !== "/" && !existsSync(join(dir, file))) {
      findings.push({ file: "llms.txt", problem: `links ${url}, which is not a built file` });
    }
  }
  return llms.text;
}

/** The repository root, for `docs/brand.md`. */
const REPO_ROOT = join(import.meta.dirname, "..", "..", "..");

/**
 * Moves each page's CSP `<meta>` up; writes the Markdown copies, `llms.txt`,
 * `llms-full.txt`, `sitemap.xml` and `_headers` into `dir`; runs every check.
 */
export async function postbuild(dir: string, repoRoot = REPO_ROOT): Promise<PostbuildResult> {
  for (const page of await builtPages(dir)) {
    const hoisted = hoistCspMeta(page.html);
    if (hoisted !== page.html) await writeFile(join(dir, page.file), hoisted);
  }
  const pages = await builtPages(dir);
  const findings: Finding[] = [];
  const copies = await writeMarkdownCopies(dir, pages, findings);
  const brand = await readFile(join(repoRoot, "docs", "brand.md"), "utf8");
  await writeLlmsFiles(dir, pages, copies, brandText(brand, "one-liner"), findings);
  findings.push(...(await auditSite(dir)));
  const sitemap = sitemapEntries(pages, findings);
  await writeFile(join(dir, "sitemap.xml"), renderSitemap(sitemap));
  await writeFile(join(dir, "_headers"), renderHeaders(headerCsp(pages)));
  await writeFile(
    join(dir, ".well-known", "assetlinks.json"),
    JSON.stringify(androidAssetLinks(process.env.PLAY_APP_SIGNING_SHA256)),
  );
  const blocks = checkStructuredData(pages, findings);
  return { findings, sitemap, jsonLdBlocks: blocks };
}
