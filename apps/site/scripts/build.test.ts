/**
 * Landing site guards (Issue #66, Astro since #576): the built output makes no
 * third-party request, carries a strict CSP, keeps its copy within the wording
 * rules, states the honest limits of the current release, and serves crawlers
 * a robots.txt, a sitemap with honest dates and checked JSON-LD (#577, #581).
 *
 * Builds the site once into a temporary directory, in its own process (other
 * test files replace globals Vite relies on) with the clock set far in the
 * future, so any date taken from the build time would show. No network. The
 * health export viewer's check opens the built page in headless Chrome when
 * Chrome is installed (`export-viewer-browser.ts`), and is skipped otherwise.
 */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { chmod, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { unzipSync } from "fflate";

import {
  ALLOWED_PHRASES,
  ALLOWED_PHRASES_PT,
  BANNED_TERMS,
  BANNED_TERMS_PT,
  COMPARED_PRODUCTS,
  COMPETITOR_NAMES,
  competitorNameHits,
  PT_BR_MARKERS,
} from "./wording-rules";

import { readAllReleaseNotes } from "../../../scripts/release-notes";
import { directDeviceSupportList } from "../../../packages/health-record/src/device-support-status";
import {
  directDevicePlatformList,
  familyPlatformSupport,
} from "../../../packages/health-record/src/device-platform-support";
import {
  ANDROID_SYNC_NEW_NOTE,
  experimentalNote,
  FAMILY_LABELS,
  platformDeviceCounts,
  hubPath,
  registeredBrands,
  REASON_NOTES,
  STATUS_LABELS,
  supportedDeviceCount,
  supportedDeviceCountLabel,
  supportedPlatformCounts,
} from "../src/lib/devices";
import { formatReleaseDate, readReleases, renderChangelogFeed } from "../src/lib/changelog";
import { buildHomeFacts, EXPORT_FORMATS, homeFacts } from "../src/lib/homeFacts";
import { LOCALES as APP_LOCALES } from "../../../packages/i18n/src/locales";
import {
  FAMILY_ORDER,
  FAMILY_PAGES,
  familyModels,
  HARDWARE_REPORT_URL,
  featuredPageFacts,
  modelAnchor,
  modelPageFacts,
  modelPageModels,
  modelPages,
  modelPath,
  upstreamStatus,
} from "../src/lib/device-pages";
import { DOC_SECTIONS } from "../src/lib/docs";
import { latestDate, LASTMOD_MANIFEST } from "../src/lib/lastmod";
import { readAllResearch } from "../src/lib/comparisonResearch";
import { comparisons, ROUNDUPS } from "../src/lib/comparisons";
import { localeOfRoute, routeInLocale } from "../src/lib/locales";
import { NAMED_AGENTS, renderRobotsTxt } from "../src/lib/robots";
import {
  APP_STORE_URL,
  APP_URL,
  CLOUD_PRICES,
  CLOUD_SIGNUP_URL,
  CONTACT_EMAIL,
  CSP_DIRECTIVES,
  demoUrl,
  GITHUB_URL,
  INDEXNOW_KEY,
  LEGAL_ENTITY,
  PLAY_STORE_URL,
  signInUrl,
  signupUrl,
} from "../src/lib/site";
import { SOFTWARE_VERSION } from "../src/lib/structuredData";
import { EXPORT_DEVICE_HUBS, HELP_SECTIONS, helpRoute } from "../src/lib/help";
import { auditCss, auditMarkup, auditSite, cspHash, type Finding } from "./audit";
import { findChrome, runViewer, serveSite } from "./export-viewer-browser";
import { syntheticAppleZip, syntheticHealthConnectZip } from "./fixtures/synthetic-exports";
import { pageSources, staleEntries } from "./lastmod";
import {
  brandText,
  builtPages,
  checkStructuredData,
  isIndexable,
  jsonLdBlocks,
  markdownAlternateOf,
  pathOfHtmlFile,
  visibleText,
  type BuiltPage,
} from "./postbuild";
import { buildLlmsTxt, LLMS_ABOUT, LLMS_SECTIONS } from "../src/lib/llmsTxt";
import { FOOTER_LINKS, footerLinks, HEADER_LINKS, headerLinks } from "../src/lib/nav";
import { cloudOffer, hasTranslation, localHref, TRANSLATED_PAGES } from "../src/i18n";
import { markdownPath, pageMarkdown } from "../src/lib/pageMarkdown";
import {
  articleAlternates,
  articlePath,
  articlesFor,
  categoriesWithArticles,
  isLearnArticlePath,
  isYmyl,
  learnPath,
} from "../src/lib/learn";
import { readLearnSources } from "./learn-sources";
import { XLSX_CONTENT_TYPE } from "../src/lib/spreadsheet";
import {
  downloadBody,
  TEMPLATE_SPECS,
  templateDownloads,
  templateSheet,
  templateSpec,
  templatesRoute,
} from "../src/lib/templates";
import { LAB_MARKERS, labUnitPath, labUnitsHubPath } from "../src/lib/labUnits";
import { labUnits as labEn } from "../src/i18n/en/lab-units";
import { labUnits as labPt } from "../src/i18n/pt-PT/lab-units";
import {
  CALCULATOR_IDS,
  CALCULATOR_TABLES,
  CALCULATORS,
  calculator,
  calculatorPath,
  toolsHubPath,
} from "../src/lib/calculators";
import { calculators as calcEn } from "../src/i18n/en/calculators";
import { calculators as calcPt } from "../src/i18n/pt-PT/calculators";
import { formatValue } from "../src/lib/labUnitMath";
import { feature, FEATURE_SLUGS, featurePath, featureProblems } from "../src/lib/features";

const SITE_DIR = join(import.meta.dir, "..");
/** The templates' sheets (#622), which date every template page that has one. */
const TEMPLATES_MODULE = "apps/site/src/lib/templates.ts";
const REPO_ROOT = join(SITE_DIR, "..", "..");
/** The clock during the build: a date no honest lastmod can have. */
const BUILD_CLOCK = new Date("2099-06-15T12:00:00Z");

let outDir: string;

beforeAll(async () => {
  outDir = await mkdtemp(join(tmpdir(), "openvalens-site-"));
  const build = Bun.spawn(
    ["bun", "--preload", "./scripts/fixtures/fixed-clock.ts", "scripts/build.ts", outDir],
    {
      cwd: SITE_DIR,
      env: {
        ...process.env,
        SITE_TEST_NOW: BUILD_CLOCK.toISOString(),
        // The stale-claim guard (#589) measures from the real day, not the fixed clock.
        SITE_CLAIMS_TODAY: new Date().toISOString().slice(0, 10),
      },
      stdout: "pipe",
      stderr: "pipe",
    },
  );
  if ((await build.exited) !== 0) {
    throw new Error(`site build failed:\n${await new Response(build.stderr).text()}`);
  }
}, 120_000);

afterAll(async () => {
  await rm(outDir, { recursive: true, force: true });
});

async function html(page = "index.html"): Promise<string> {
  return readFile(join(outDir, page), "utf8");
}

/**
 * A cited work's own title in a `/learn` article's sources (#617), such as
 * "How to Understand Your Lab Results": another publisher's words, not the
 * site's copy, so the wording rules skip it.
 */
const CITED_TITLE = /<cite class="source-title"[^>]*>[\s\S]*?<\/cite>/g;

/** Visible text of a built page: tags, comments, scripts and entities flattened. */
async function pageText(
  dir = outDir,
  page = "index.html",
  { withoutCitedTitles = false } = {},
): Promise<string> {
  const markup = await readFile(join(dir, page), "utf8");
  return (withoutCitedTitles ? markup.replace(CITED_TITLE, " ") : markup)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ");
}

function readNginx(): Promise<string> {
  return readFile(join(SITE_DIR, "deploy", "default.conf.template"), "utf8");
}

/** The paths nginx redirects to the web app, as a regular expression. */
async function legacyAppPattern(): Promise<RegExp> {
  const conf = await readNginx();
  const pattern = /location ~ (\^\/\(rpc\|[^ ]+) \{\s*return 301 \$\{SITE_APP_URL\}/.exec(
    conf,
  )?.[1];
  expect(pattern).toBeDefined();
  return new RegExp(pattern!);
}

describe("built site", () => {
  test("has no audit findings (no third-party resources, all local references resolve)", async () => {
    expect(await auditSite(outDir)).toEqual([]);
  });

  test("every page carries the CSP <meta>, and _headers sends it with frame-ancestors", async () => {
    for (const page of await builtPages(outDir)) {
      const meta = /<meta http-equiv="content-security-policy" content="([^"]+)"/.exec(page.html);
      expect({ page: page.file, csp: Boolean(meta) }).toEqual({ page: page.file, csp: true });
      for (const directive of CSP_DIRECTIVES) expect(meta![1]).toContain(directive);
      expect(meta![1]).toMatch(/script-src 'self'/);
      expect(meta![1]).not.toMatch(/'unsafe-|https?:|\*/);
      // A <meta> policy governs only what follows it: first in the <head>, after the charset.
      const position = page.html.indexOf('<meta http-equiv="content-security-policy"');
      expect(position).toBeLessThan(page.html.indexOf("<title>"));
      expect(position).toBeLessThan(page.html.indexOf('<link rel="stylesheet"'));
      expect(position).toBeGreaterThan(page.html.indexOf('<meta charset="utf-8">'));
    }
    const headers = await readFile(join(outDir, "_headers"), "utf8");
    const csp = /Content-Security-Policy: (.+)/.exec(headers)?.[1] ?? "";
    for (const directive of CSP_DIRECTIVES) expect(csp).toContain(directive);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toMatch(/'unsafe-|https?:|\*/);
    expect(headers).toContain("Referrer-Policy: no-referrer");
    expect(headers).toContain("Strict-Transport-Security: max-age=31536000\n");
  });

  test("the home page carries the canonical URL, Open Graph and Twitter card tags", async () => {
    const markup = await html();
    const meta = (key: "property" | "name", value: string) =>
      new RegExp(`<meta\\s+${key}="${value.replaceAll(".", "\\.")}"\\s+content="([^"]*)"`).exec(
        markup.replace(/\s+/g, " "),
      )?.[1];
    expect(markup).toContain('<link rel="canonical" href="https://openvalens.com/">');
    expect(meta("name", "description")).toContain("private health record");
    expect(meta("property", "og:type")).toBe("website");
    expect(meta("property", "og:site_name")).toBe("OpenValens");
    expect(meta("property", "og:title")).toBe("OpenValens, your private health record");
    expect(meta("property", "og:description")).toContain("private health record");
    expect(meta("property", "og:url")).toBe("https://openvalens.com/");
    expect(meta("property", "og:image")).toBe("https://openvalens.com/og.png");
    expect(meta("property", "og:image:width")).toBe("1200");
    expect(meta("property", "og:image:height")).toBe("630");
    expect(meta("property", "og:image:alt")).toBeTruthy();
    expect(meta("name", "twitter:card")).toBe("summary_large_image");
    expect(meta("name", "twitter:title")).toBeTruthy();
    expect(meta("name", "twitter:description")).toBeTruthy();
    expect(meta("name", "twitter:image")).toBe("https://openvalens.com/og.png");
  });

  test("ships og.png as a 1200 x 630 PNG under 300 KB", async () => {
    const png = await readFile(join(outDir, "og.png"));
    expect(png.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    expect(png.length).toBeLessThan(300 * 1024);
  });

  test("serves the IndexNow key file with exactly the key (#582)", async () => {
    expect(await readFile(join(outDir, `${INDEXNOW_KEY}.txt`), "utf8")).toBe(INDEXNOW_KEY);
  });
});

describe("auditMarkup / auditCss catch third-party resources and unhashed inline code", () => {
  const audit = (markup: string) => {
    const findings: Finding[] = [];
    auditMarkup("x.html", markup, findings);
    return findings.map((f) => f.problem);
  };

  test.each([
    ['<script src="https://cdn.example.com/a.js"></script>', "<script src>"],
    ['<script type="module" src="//cdn.example.com/a.js"></script>', "<script src>"],
    [
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">',
      "<link href>",
    ],
    ['<link rel="preconnect" href="//fonts.gstatic.com">', "<link href>"],
    ['<img src="http://tracker.example/pixel.gif">', "<img src>"],
    ['<img srcset="a.png 1x, https://cdn.example/b.png 2x">', "<img srcset>"],
    ['<video poster="https://cdn.example/p.jpg"></video>', "<video poster>"],
    ['<iframe src="https://www.youtube.com/embed/x"></iframe>', "<iframe>"],
    ['<svg><image href="https://cdn.example/x.png"/></svg>', "<image href>"],
    ['<meta http-equiv="refresh" content="0; url=https://example.com">', "refresh"],
    ["<style>body{}</style>", "inline <style>"],
    ["<script>alert(1)</script>", "inline <script>"],
    ['<script type="module">import "/a.js"</script>', "inline <script>"],
    ['<script type="application/ld+json" src="/data.json"></script>', "must not have a src"],
    ['<div style="color:red"></div>', "inline style"],
    ['<button onclick="x()"></button>', "onclick"],
  ])("%s", (markup, expected) => {
    expect(audit(markup).join("\n")).toContain(expected);
  });

  test("allows an inline script or style whose hash is in the page's CSP <meta>", () => {
    const code = "console.log(1)";
    const style = "astro-island{display:contents}";
    expect(
      audit(
        `<meta http-equiv="content-security-policy" content="default-src 'none'; script-src 'self' ${cspHash(code)}; style-src 'self' ${cspHash(style)}"><script>${code}</script><style>${style}</style>`,
      ),
    ).toEqual([]);
  });

  test("allows JSON-LD data blocks and same-origin module scripts", () => {
    expect(
      audit(
        '<script type="application/ld+json">{"@context":"https://schema.org"}</script><script type="module" src="/_astro/a.js"></script>',
      ),
    ).toEqual([]);
  });

  test("allows crawler metadata: Open Graph <meta content>, canonical and hreflang links", () => {
    expect(
      audit(
        '<meta property="og:image" content="https://openvalens.com/og.png"><link rel="canonical" href="https://openvalens.com/"><link rel="alternate" hreflang="pt-PT" href="https://openvalens.com/pt">',
      ),
    ).toEqual([]);
  });

  test("allows plain anchors to other sites and SVG namespaces", () => {
    expect(
      audit(
        '<a href="https://github.com/nip10/openvalens">x</a><svg xmlns="http://www.w3.org/2000/svg"></svg>',
      ),
    ).toEqual([]);
  });

  test("flags remote url() and @import in CSS", () => {
    const findings: Finding[] = [];
    auditCss(
      "x.css",
      '@import "https://fonts.googleapis.com/css";\n@font-face{src:url(https://fonts.gstatic.com/a.woff2)}\n.a{background:url("img/ok.png")}',
      findings,
    );
    expect(findings.map((f) => f.problem)).toEqual([
      "third-party resource in CSS: https://fonts.gstatic.com/a.woff2",
      "third-party resource in CSS: https://fonts.googleapis.com/css",
    ]);
  });
});

/** The intended-purpose statement's first and last words, in English and pt-PT. */
const PURPOSE_BOUNDS = [
  ["OpenValens is a personal record-keeping", "about your health."],
  ["O OpenValens é uma aplicação de registo pessoal", "sobre a sua saúde."],
] as const;

/** Text with the intended-purpose statement and the allowed phrases taken out. */
function withoutAllowed(text: string): string {
  let scanned = text;
  for (const [first, last] of PURPOSE_BOUNDS) {
    const start = scanned.indexOf(first);
    if (start > -1) {
      const end = scanned.indexOf(last, start);
      scanned = scanned.slice(0, start) + (end > -1 ? scanned.slice(end) : "");
    }
  }
  for (const phrase of [...ALLOWED_PHRASES, ...ALLOWED_PHRASES_PT]) {
    scanned = scanned.replace(phrase, " ");
  }
  return scanned;
}

/** Whether a built file (`pt/devices.html`) is a pt-PT page. */
const isPtFile = (file: string) => file === "pt.html" || file.startsWith("pt/");

/**
 * The legal documents state what OpenValens does not do ("we do not sell your
 * data", "preventing abuse", a breach that "puts your data at risk"). They are
 * reviewed as legal text; the banned terms are marketing-claim rules.
 */
const LEGAL_DOCUMENTS = new Set(["privacy.html", "subprocessors.html", "terms.html"]);

describe("site copy", () => {
  test("no built page uses a banned term outside the intended-purpose statement", async () => {
    const pages = (await readdir(outDir, { recursive: true }))
      .map(String)
      .filter((file) => file.endsWith(".html") && !LEGAL_DOCUMENTS.has(file));
    expect(pages.length).toBeGreaterThan(4);
    const hits: string[] = [];
    for (const page of pages) {
      const scanned = withoutAllowed(await pageText(outDir, page, { withoutCitedTitles: true }));
      // A pt-PT page (#595) keeps both lists: product and device names stay English.
      const banned = isPtFile(page) ? [...BANNED_TERMS, ...BANNED_TERMS_PT] : BANNED_TERMS;
      for (const term of banned) if (term.test(scanned)) hits.push(`${page}: ${term}`);
    }
    expect(pages.filter(isPtFile).length).toBeGreaterThan(20);
    expect(hits).toEqual([]);
  });

  test("the home page states the intended purpose", async () => {
    const text = await pageText();
    const purposeStart = text.indexOf("OpenValens is a personal record-keeping");
    expect(purposeStart).toBeGreaterThan(-1);
    expect(text.indexOf("about your health.", purposeStart)).toBeGreaterThan(purposeStart);
  });

  test("states the name, the hero and the intended purpose", async () => {
    const text = await pageText();
    expect(text).toContain("All your health, in one place.");
    expect(text).toContain("€7.99 / month");
    expect(text).toContain("€69 / year");
    expect(text).toContain("VAT included");
    expect(text).toContain("30 days free");
    expect(text).toContain("Family included");
    expect(text).toContain("OpenValens is not a medical device.");
  });

  test("states no pre-launch or misleading claims on the home page", async () => {
    const text = await pageText();
    expect(text).not.toContain("waiting for App Store review");
    expect(text).not.toContain("Mobile apps are not published in the stores yet.");
    expect(text).not.toContain("No hosted service.");
    expect(text).not.toMatch(/tested on (a real device|real hardware)/i);
    expect(text).not.toContain("no analytics and no telemetry");
  });

  test("claims only what ships (#445 claims audit)", async () => {
    const text = await pageText();
    // The "pdf" export renders HTML (packages/clinical-export/src/render-pdf.ts).
    expect(text).not.toMatch(/\bPDF\b/);
    // Only JSON is the full export; CSV and the printable page cover chosen records.
    expect(text).not.toContain("JSON, CSV or PDF");
    // No comparison screen for labs; Coach compares.
    expect(text).not.toContain("Keep and compare your lab results");
    // Preventive-care packs exist for three regions only.
    expect(text).not.toContain("in your region");
    // Both stores ship direct wearable sync: no "requires app 1.2.1" left (#580).
    for (const page of ["index.html", "devices.html"]) {
      const copy = await pageText(outDir, page);
      expect({ page, stale: /(requires|arrives with) app \d/i.test(copy) }).toEqual({
        page,
        stale: false,
      });
    }
  });

  test("the install command matches the supported Compose install guide", async () => {
    // The command lives on /self-hosting; the home page links there (#616).
    const markup = await html("self-hosting.html");
    const install = await readFile(join(REPO_ROOT, "docs", "self-hosting", "install.md"), "utf8");
    const command = /<pre><code>([\s\S]*?)<\/code><\/pre>/
      .exec(markup)?.[1]
      ?.replaceAll("&quot;", '"')
      .replaceAll("&#39;", "'");
    expect(command).toBeDefined();
    expect(command).toContain("deploy/setup.sh install");
    expect(install).toContain(command!);
    const readme = await readFile(join(REPO_ROOT, "README.md"), "utf8");
    expect(readme).toContain(command!);
  });
});

describe("legal and support pages", () => {
  const PAGES = ["privacy", "subprocessors", "support", "terms"] as const;

  test("each page is built with its canonical URL and absolute asset paths", async () => {
    for (const page of PAGES) {
      const markup = await html(`${page}.html`);
      expect(markup).toContain(`<link rel="canonical" href="https://openvalens.com/${page}">`);
      // Absolute asset paths so the page renders at any depth.
      expect(markup).toContain('href="/styles.css"');
    }
  });

  test("the home page links to every page", async () => {
    const markup = await html();
    for (const page of PAGES) expect(markup).toContain(`href="/${page}"`);
  });

  test("support links to the Cloud status page", async () => {
    expect(await html("support.html")).toContain(
      'href="https://stats.uptimerobot.com/hYgbJCzAWr" id="status"',
    );
  });

  test("support explains account deletion at a stable anchor (Google Play deletion URL)", async () => {
    const markup = await html("support.html");
    expect(markup).toContain('id="delete-account"');
    expect(markup).toContain("Delete account and all data");
    expect(markup).toContain("hello@openvalens.com");
    // The three ways, and what is deleted and kept (same facts as /privacy).
    const section = markup.slice(
      markup.indexOf('id="delete-account"'),
      markup.indexOf('id="privacy"'),
    );
    for (const heading of [
      "In the app",
      "On the web",
      "By email",
      "What is deleted",
      "What is kept",
    ])
      expect(section).toContain(`<h3>${heading}</h3>`);
    expect(section).toContain("10 years");
    expect(section).toContain("14 days");
  });

  test("the privacy policy names the contact and leaves no draft placeholders", async () => {
    for (const page of ["privacy", "subprocessors", "terms"]) {
      const markup = await html(`${page}.html`);
      expect(markup).not.toMatch(/\[(CONFIRM|[A-Z][A-Z ]{3,})[^\]]*\]/);
      expect(markup).not.toMatch(/Lawyer:|Draft —/);
    }
    expect(await html("privacy.html")).toContain("hello@openvalens.com");
  });
});

describe("Cloud decisions in English and Portuguese (#713–715, #717)", () => {
  for (const locale of ["en", "pt"] as const) {
    const pt = locale === "pt";
    const prefix = pt ? "pt/" : "";
    const built = (page: string) => html(`${prefix}${page}.html`);
    const main = async (page: string) =>
      (await built(page)).split("<main")[1]!.split("</main>")[0]!;
    const offer = cloudOffer(locale);
    test(`${locale} offer and recovery cover the first decision`, async () => {
      const home = await html(pt ? "pt.html" : "index.html");
      const intro = home.slice(home.indexOf("home-trial-note"), home.indexOf("home-mock-hero"));
      expect(intro).toContain(offer.trial);
      expect(intro).toContain(`href="#pricing">${offer.prices}</a>`);
      expect(intro).toContain(offer.end);
      const support = await main("support");
      const steps = pt
        ? [
            "Criar conta na Cloud",
            "uma hora",
            "dez minutos",
            "Usar outro email",
            "Mudar de servidor",
            "Versões anteriores",
          ]
        : [
            "Create a Cloud account",
            "one hour",
            "ten minutes",
            "Use a different email",
            "Change server",
            "Older app versions",
          ];
      let previous = -1;
      for (const label of steps) {
        const pos = support.indexOf(label);
        expect(pos, label).toBeGreaterThan(previous);
        previous = pos;
      }
      expect(support).not.toContain("/signup?");
    });

    test(`${locale} Edge differentiates connection checks from workout sync before signup`, async () => {
      const markup = await main("devices/garmin/edge-explore");
      const ios = markup.slice(
        markup.indexOf('data-platform="ios"'),
        markup.indexOf('data-platform="android"'),
      );
      expect(ios).toContain('data-level="connection_only"');
      expect(ios).toContain(pt ? "não sincroniza os treinos" : "can’t sync workouts");
      expect(ios).toContain(`href="/${prefix}features/import-and-export"`);
      expect(ios).not.toContain("/signup?");
      const beforeTrial = markup.slice(
        markup.indexOf('data-platform="android"'),
        markup.indexOf("/signup?"),
      );
      expect(beforeTrial).toContain(pt ? "Treinos" : "Workouts");
      expect(beforeTrial).toContain('class="device-evidence"');
      expect(beforeTrial).toContain("Android");
      expect(markup).toContain(offer.prices);
      const hub = await main("devices/huawei");
      expect(hub.slice(0, hub.indexOf("/signup?"))).toContain("Bluetooth Classic");
      expect(hub).toContain('href="#models"');
      expect(hub).toContain('class="device-evidence"');
      const protocol = await main("devices");
      expect(protocol).toContain('id="verification"');
      expect(protocol).toContain(pt ? "números de série" : "serial numbers");
    });

    test(`${locale} Learn answers precede compatibility, trial and the detailed guide`, async () => {
      const page = await main(
        `learn/devices/${pt ? "alternativas-mi-fitness" : "mi-fitness-alternatives"}`,
      );
      const action = page.indexOf('class="answer-action"');
      const key = page.indexOf(pt ? "chave do Mi Fitness" : "pairing key from Mi Fitness");
      expect(key).toBeGreaterThan(0);
      expect(action).toBeGreaterThan(key);
      expect(page.indexOf(`href="/${prefix}devices/xiaomi#models"`)).toBeLessThan(
        page.indexOf("/signup?"),
      );
      expect(page.indexOf("/signup?")).toBeLessThan(page.indexOf("<table"));
      expect(page).toContain(`Cloud ${offer.prices}`);
      expect(page).not.toContain("{{cloud-price}}");
    });

    test(`${locale} contextual examples use fixed destinations and send no results`, async () => {
      for (const [page, section] of [
        ["tools/homa-ir-calculator", "tools"],
        ["tools/lab-units/glucose", "tools"],
        ["export/mi-fitness", "export-mi-fitness"],
        ["devices/garmin/edge-explore", "devices"],
      ] as const) {
        const markup = await main(page);
        const example = /<details class="record-example">([\s\S]*?)<\/details>/.exec(markup)?.[1];
        expect(example, page).toBeDefined();
        expect(example).toMatch(pt ? /fictício/ : /Synthetic/);
        expect(example).toContain(`href="${signupUrl(section, locale).replace("&", "&amp;")}"`);
        expect(example).not.toMatch(/<input|<form|<script/);
        if (section === "tools")
          expect(markup.indexOf("record-example")).toBeGreaterThan(
            markup.indexOf("lab-calculator"),
          );
      }
    });
  }
});

describe("Cloud sign-up (#309)", () => {
  test("Start free trial links to sign-up and no pre-launch copy is left", async () => {
    const markup = await html();
    const text = await pageText();
    expect(markup).toContain(
      `<a class="button primary" href="${CLOUD_SIGNUP_URL}?src=site-hero&amp;lang=en">Start free trial</a>`,
    );
    expect(text).toContain("30 days free");
    for (const prelaunch of [
      "Cloud · coming soon",
      "Cloud is not live yet.",
      "not available yet",
      "planned",
      "future hosted service",
    ]) {
      expect(text).not.toContain(prelaunch);
    }
    expect(markup).not.toContain("future hosted service");
  });

  test("every link into the app's sign-up or demo names its place as ?src=site-<section> (#584)", async () => {
    const pages = (await readdir(outDir, { recursive: true }))
      .map(String)
      .filter((file) => file.endsWith(".html"));
    const sources: string[] = [];
    for (const page of pages) {
      const markup = await html(page);
      for (const [, href] of markup.matchAll(/href="([^"]*)"/g)) {
        const url = href!.replaceAll("&amp;", "&");
        if (!url.startsWith(`${APP_URL}/signup`) && !url.startsWith(`${APP_URL}/login`)) continue;
        const { pathname, searchParams } = new URL(url);
        if (pathname === "/signup") {
          const pt = page === "pt.html" || page.startsWith("pt/");
          expect(searchParams.get("lang"), page).toBe(pt ? "pt-PT" : "en");
        }
        const src = searchParams.get("src");
        expect({ page, url, src: /^site-[a-z-]+$/.test(src ?? "") }).toEqual({
          page,
          url,
          src: true,
        });
        sources.push(src!);
      }
    }
    for (const section of ["header", "hero", "pricing"] as const) {
      expect(sources).toContain(`site-${section}`);
      expect(signupUrl(section, "en")).toBe(`${CLOUD_SIGNUP_URL}?src=site-${section}&lang=en`);
    }
    // The header's Sign in (#616).
    expect(signInUrl("header")).toBe(`${APP_URL}/login?src=site-header`);
    expect(demoUrl("hero")).toBe(`${APP_URL}/login?demo=true&src=site-hero`);
    expect(await html()).toContain(`href="${APP_URL}/login?demo=true&amp;src=site-hero"`);
  });
});

describe("Cloud vs self-host and the store apps", () => {
  test("/self-hosting compares who runs the server, where records live and the price", async () => {
    const text = await pageText(outDir, "self-hosting.html");
    expect(text).toContain("Cloud and self-host, side by side");
    expect(text).toContain("Who runs the server");
    expect(text).toContain("Where your records live");
    expect(text).toContain("In the EU, with our hosting provider in Germany");
    expect(text).toContain("The software is free; you pay for your own hosting");
  });

  test("both store apps link their official badges, served locally", async () => {
    const markup = await html();
    const badges = /<ul class="store-badges"[\s\S]*?<\/ul>/.exec(markup)?.[0];
    expect(badges).toBeDefined();
    expect(badges).toContain(`href="${APP_STORE_URL}"`);
    expect(badges).toContain('src="/badges/app-store.svg"');
    expect(badges).toContain('alt="Download on the App Store"');
    expect(badges).toContain(`href="${PLAY_STORE_URL}"`);
    expect(badges).toContain('src="/badges/google-play.png"');
    expect(badges).toContain('alt="Get it on Google Play"');
    expect(badges).not.toContain("coming soon");
    // Images come from this site only: the CSP blocks remote badges.
    expect(badges).not.toMatch(/<img[^>]+src="(https?:)?\/\//);
    await expect(readFile(join(outDir, "badges", "app-store.svg"))).resolves.toBeDefined();
    await expect(readFile(join(outDir, "badges", "google-play.png"))).resolves.toBeDefined();
    // Each store's badge guidelines ask for this attribution wherever the badge is shown.
    const text = await pageText();
    expect(text).toContain("App Store is a service mark of Apple Inc.");
    expect(text).toContain("Google Play and the Google Play logo are trademarks of Google LLC.");
  });
});

describe("robots.txt (#577)", () => {
  test("allows every agent by name, the rest by default, and points at the sitemap", async () => {
    const robots = await readFile(join(outDir, "robots.txt"), "utf8");
    expect(robots).toBe(renderRobotsTxt());
    const required = [
      "Googlebot",
      "Bingbot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "GPTBot",
      "Claude-SearchBot",
      "Claude-User",
      "ClaudeBot",
      "PerplexityBot",
      "Perplexity-User",
      "Google-Extended",
      "Applebot",
      "Applebot-Extended",
      "DuckAssistBot",
      "CCBot",
      "Meta-ExternalAgent",
      "Amazonbot",
      "MistralAI-User",
    ];
    const agents = [...robots.matchAll(/^User-agent: (.+)$/gm)].map((match) => match[1]);
    for (const agent of required) expect(agents).toContain(agent);
    expect(agents).toContain("*");
    expect(Object.values(NAMED_AGENTS).flat()).toEqual(expect.arrayContaining(required));
    expect(robots).not.toMatch(/^Disallow:/m);
    expect(robots).toContain("\nUser-agent: *\nAllow: /\n");
    expect(robots).toContain("User-agent: MistralAI-User\nUser-agent: GPTBot");
    expect(
      robots
        .trimEnd()
        .endsWith(
          "Allow: /\n\nSitemap: https://openvalens.com/sitemap.xml\n# llms.txt: https://openvalens.com/llms.txt",
        ),
    ).toBe(true);
  });

  test("records the policy decision and when to re-check it", async () => {
    const robots = await readFile(join(outDir, "robots.txt"), "utf8");
    expect(robots).toContain("owner decision 2026-12-11");
    expect(robots).toContain("Re-check this decision in 2027-06");
  });
});

describe("sitemap.xml (#577)", () => {
  async function sitemap(): Promise<{ loc: string; lastmod: string }[]> {
    const xml = await readFile(join(outDir, "sitemap.xml"), "utf8");
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((match) => ({
      loc: match[1]!,
      lastmod: match[2]!,
    }));
  }

  test("lists every indexable built page, and only those", async () => {
    const entries = await sitemap();
    const pages = await builtPages(outDir);
    const indexable = pages
      .filter((page) => page.path !== "/404" && !page.html.includes('content="noindex"'))
      .map((page) =>
        page.path === "/" ? "https://openvalens.com/" : `https://openvalens.com${page.path}`,
      )
      .sort();
    expect(entries.map((entry) => entry.loc)).toEqual(indexable);
    for (const path of ["/", "/devices", "/changelog", "/privacy", "/terms", "/support"]) {
      expect(entries.map((entry) => new URL(entry.loc).pathname)).toContain(path);
    }
    expect(entries.map((entry) => entry.loc)).not.toContain("https://openvalens.com/404");
  });

  test("every URL is a built page that nginx serves without a redirect", async () => {
    const legacy = await legacyAppPattern();
    for (const { loc } of await sitemap()) {
      const path = new URL(loc).pathname;
      const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
      await expect(readFile(join(outDir, file))).resolves.toBeDefined();
      expect(pathOfHtmlFile(file)).toBe(path);
      expect({ path, redirected: legacy.test(path) }).toEqual({ path, redirected: false });
      expect(path === "/" || !path.endsWith("/")).toBe(true);
      expect(path).not.toMatch(/\.html$/);
    }
  });

  test("lastmod is the date the page or its data last changed, never the build time", async () => {
    const entries = await sitemap();
    const buildDay = BUILD_CLOCK.toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    for (const { loc, lastmod } of entries) {
      expect(lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect({ loc, lastmod }).not.toEqual({ loc, lastmod: buildDay });
      expect(lastmod <= today).toBe(true);
    }
    const byPath = new Map(entries.map((entry) => [new URL(entry.loc).pathname, entry.lastmod]));
    expect(byPath.get("/privacy")).toBe(
      LASTMOD_MANIFEST.files["apps/site/src/pages/privacy.astro"]!.date,
    );
    const latestRelease = readAllReleaseNotes()[0]!.date;
    expect(byPath.get("/changelog")! >= latestRelease).toBe(true);
    expect(byPath.get("/changelog")).toBe(
      latestDate(["apps/site/src/pages/changelog.astro"], [latestRelease]),
    );
  });

  test("lastmod.json covers every page and matches the files (run `bun run --cwd apps/site lastmod`)", () => {
    for (const page of pageSources()) expect(Object.keys(LASTMOD_MANIFEST.files)).toContain(page);
    expect(staleEntries()).toEqual([]);
  });
});

describe("structured data (#581)", () => {
  async function blocks(page: string): Promise<Record<string, unknown>[]> {
    return jsonLdBlocks(await html(page)).map((json) => JSON.parse(json));
  }

  test("the home page describes the organization, the website and the application", async () => {
    const data = await blocks("index.html");
    const byType = new Map(data.map((block) => [block["@type"], block]));
    expect(byType.get("Organization")).toMatchObject({
      name: "OpenValens",
      url: "https://openvalens.com/",
      sameAs: [GITHUB_URL, APP_STORE_URL, PLAY_STORE_URL],
    });
    expect(byType.get("WebSite")).toMatchObject({ url: "https://openvalens.com/" });
    const app = byType.get("SoftwareApplication")!;
    expect(app).toMatchObject({
      applicationCategory: "HealthApplication",
      operatingSystem: "iOS, Android, Web, Linux (Docker)",
      softwareVersion: SOFTWARE_VERSION,
      license: "https://spdx.org/licenses/AGPL-3.0-or-later.html",
    });
    const offers = app.offers as { price: string; priceCurrency: string }[];
    expect(offers.map((offer) => offer.price)).toEqual([
      CLOUD_PRICES.monthly.amount,
      CLOUD_PRICES.yearly.amount,
      "0",
    ]);
    for (const offer of offers) expect(offer.priceCurrency).toBe("EUR");
    expect(byType.get("SoftwareSourceCode")).toMatchObject({ codeRepository: GITHUB_URL });
    const rootPackage = JSON.parse(await readFile(join(REPO_ROOT, "package.json"), "utf8"));
    expect(SOFTWARE_VERSION).toBe(rootPackage.version);
  });

  test("every subpage has a breadcrumb that ends at itself", async () => {
    for (const page of [
      "devices",
      "changelog",
      "privacy",
      "subprocessors",
      "support",
      "terms",
      "about",
      "editorial-policy",
    ]) {
      const crumbs = (await blocks(`${page}.html`)).find(
        (block) => block["@type"] === "BreadcrumbList",
      );
      const items = crumbs?.itemListElement as { item: string; position: number }[];
      expect(items[0]!.item).toBe("https://openvalens.com/");
      expect(items.at(-1)!.item).toBe(`https://openvalens.com/${page}`);
    }
  });

  test("/devices lists its families and /changelog states the latest version", async () => {
    const list = (await blocks("devices.html")).find((block) => block["@type"] === "ItemList");
    expect(list?.numberOfItems).toBe(Object.keys(FAMILY_LABELS).length);
    const release = (await blocks("changelog.html")).find(
      (block) => block["@type"] === "SoftwareApplication",
    );
    expect(release?.softwareVersion).toBe(readAllReleaseNotes()[0]!.version);
  });

  test("the build check passes on the built pages", async () => {
    const findings: Finding[] = [];
    expect(checkStructuredData(await builtPages(outDir), findings)).toBeGreaterThan(5);
    expect(findings).toEqual([]);
  });

  describe("the build check fails when JSON-LD disagrees with the page or the facts", () => {
    async function check(edit: (markup: string) => string): Promise<string[]> {
      const page: BuiltPage = { file: "index.html", path: "/", html: edit(await html()) };
      const others = (await builtPages(outDir)).filter((other) => other.path !== "/");
      const findings: Finding[] = [];
      checkStructuredData([page, ...others], findings);
      return findings.map((finding) => finding.problem);
    }

    test("a block that does not parse", async () => {
      const problems = await check((markup) =>
        markup.replace(
          '<script type="application/ld+json">{',
          '<script type="application/ld+json">{,',
        ),
      );
      expect(problems.join("\n")).toContain("does not parse");
    });

    test("a price that is not in site.ts", async () => {
      const problems = await check((markup) =>
        markup.replaceAll('"price":"7.99"', '"price":"6.99"'),
      );
      expect(problems.join("\n")).toContain("offer price 6.99 is not a price in site.ts");
    });

    test("a price the page does not show", async () => {
      const problems = await check((markup) => markup.replaceAll("€7.99 / month", "€8 / month"));
      expect(problems.join("\n")).toContain('the page does not show "€7.99 / month"');
    });

    test("a version that is not package.json's", async () => {
      const problems = await check((markup) =>
        markup.replace(`"softwareVersion":"${SOFTWARE_VERSION}"`, '"softwareVersion":"0.0.1"'),
      );
      expect(problems.join("\n")).toContain("softwareVersion 0.0.1");
    });

    test("a URL that is not a built page or a listed profile", async () => {
      const problems = await check((markup) =>
        markup
          .replace('"url":"https://openvalens.com/"', '"url":"https://openvalens.com/nope"')
          .replace(GITHUB_URL, "https://example.com/elsewhere"),
      );
      expect(problems.join("\n")).toContain(
        "https://openvalens.com/nope, which is not a built page",
      );
      expect(problems.join("\n")).toContain(
        "https://example.com/elsewhere, which site.ts does not list",
      );
    });

    test("an FAQ answer the page does not show", async () => {
      const faq = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Is it really open source?",
            acceptedAnswer: { "@type": "Answer", text: "An answer the page never prints." },
          },
        ],
      });
      const problems = await check((markup) =>
        markup.replace("</head>", `<script type="application/ld+json">${faq}</script></head>`),
      );
      expect(problems.join("\n")).toContain('FAQPage states "An answer the page never prints."');
    });
  });
});

describe("hreflang", () => {
  test("routes map between English and pt-PT", () => {
    expect(localeOfRoute("/devices")).toBe("en");
    expect(localeOfRoute("/pt/devices")).toBe("pt");
    expect(localeOfRoute("/pt")).toBe("pt");
    expect(localeOfRoute("/ptx")).toBe("en");
    expect(routeInLocale("/devices", "pt")).toBe("/pt/devices");
    expect(routeInLocale("/", "pt")).toBe("/pt");
    expect(routeInLocale("/pt", "en")).toBe("/");
    expect(routeInLocale("/pt/devices", "en")).toBe("/devices");
  });

  /** A built page's `<link rel="alternate" hreflang>` links, by hreflang. */
  function alternatesOf(html: string): Record<string, string> {
    return Object.fromEntries(
      [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(
        (match) => [match[1]!, match[2]!],
      ),
    );
  }

  const ptPages = async () =>
    (await builtPages(outDir)).filter((page) => localeOfRoute(page.path) === "pt");
  /**
   * The pt-PT pages at their English page's path under `/pt`: all but the
   * `/learn` articles, which pair by `translationKey` (#617, tested below).
   */
  const samePathPtPages = async () =>
    (await ptPages()).filter((page) => !isLearnArticlePath(page.path));

  test("the pt-PT pages are the ones TRANSLATED_PAGES lists, both ways (#595)", async () => {
    const pages = await builtPages(outDir);
    const english = new Set(
      pages
        .map((page) => page.path)
        .filter((path) => !path.startsWith("/pt") && !isLearnArticlePath(path)),
    );
    const translated = (await samePathPtPages()).map((page) => routeInLocale(page.path, "en"));
    for (const path of translated) {
      expect({ path, listed: hasTranslation(path), english: english.has(path) }).toEqual({
        path,
        listed: true,
        english: true,
      });
    }
    for (const path of english) {
      expect({ path, translated: translated.includes(path) }).toEqual({
        path,
        translated: hasTranslation(path),
      });
    }
    for (const pattern of TRANSLATED_PAGES) {
      expect({
        pattern,
        built: translated.some((path) => hasTranslationPattern(pattern, path)),
      }).toEqual({ pattern, built: true });
    }
    for (const path of [
      "/",
      "/devices",
      "/devices/garmin",
      "/self-hosting",
      "/ai-apps",
      "/about",
      "/editorial-policy",
      "/support",
      "/preventive-care/portugal",
    ]) {
      expect(translated).toContain(path);
    }
  });

  function hasTranslationPattern(pattern: string, path: string): boolean {
    return new RegExp(`^${pattern.replaceAll("*", "[^/]+")}$`).test(path);
  }

  test("every translated page and its counterpart name each other, with x-default in English", async () => {
    const byPath = new Map((await builtPages(outDir)).map((page) => [page.path, page]));
    for (const pt of await samePathPtPages()) {
      const en = byPath.get(routeInLocale(pt.path, "en"))!;
      const expected = {
        en: siteUrlOf(en.path),
        "pt-PT": siteUrlOf(pt.path),
        "x-default": siteUrlOf(en.path),
      };
      expect({ page: pt.file, alternates: alternatesOf(pt.html) }).toEqual({
        page: pt.file,
        alternates: expected,
      });
      expect({ page: en.file, alternates: alternatesOf(en.html) }).toEqual({
        page: en.file,
        alternates: expected,
      });
    }
  });

  test("an English page without a translation has no hreflang links", async () => {
    for (const page of await builtPages(outDir)) {
      // A `/learn` article's pair is by translationKey (#617), tested with the section.
      if (
        localeOfRoute(page.path) === "pt" ||
        hasTranslation(page.path) ||
        isLearnArticlePath(page.path)
      ) {
        continue;
      }
      expect({ page: page.file, hreflang: page.html.includes('hreflang="pt-PT" href') }).toEqual({
        page: page.file,
        hreflang: false,
      });
    }
  });

  test("the sitemap lists both versions with xhtml:link alternates", async () => {
    const xml = await readFile(join(outDir, "sitemap.xml"), "utf8");
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    for (const path of ["/", "/devices/garmin", "/preventive-care/portugal"]) {
      const pt = routeInLocale(path, "pt");
      for (const loc of [path, pt]) {
        const entry = new RegExp(
          `<url>\\s*<loc>${siteUrlOf(loc).replaceAll(".", "\\.")}</loc>[\\s\\S]*?</url>`,
        ).exec(xml)?.[0];
        expect(entry).toBeDefined();
        expect(entry).toContain(
          `<xhtml:link rel="alternate" hreflang="en" href="${siteUrlOf(path)}"/>`,
        );
        expect(entry).toContain(
          `<xhtml:link rel="alternate" hreflang="pt-PT" href="${siteUrlOf(pt)}"/>`,
        );
        expect(entry).toContain(
          `<xhtml:link rel="alternate" hreflang="x-default" href="${siteUrlOf(path)}"/>`,
        );
      }
    }
  });

  test("pt-PT pages say their language: <html lang>, og:locale and JSON-LD", async () => {
    for (const page of await ptPages()) {
      expect({ page: page.file, lang: /<html lang="pt-PT">/.test(page.html) }).toEqual({
        page: page.file,
        lang: true,
      });
      expect(page.html).toContain('<meta property="og:locale" content="pt_PT">');
      expect(page.html).toContain('<meta property="og:locale:alternate" content="en_GB">');
      const blocks = jsonLdBlocks(page.html).map((json) => JSON.parse(json));
      expect({
        page: page.file,
        inLanguage: blocks.some((block) => block.inLanguage === "pt-PT"),
      }).toEqual({ page: page.file, inLanguage: true });
      const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
      if (crumbs) {
        expect(crumbs.itemListElement[0]).toMatchObject({
          name: "Início",
          item: "https://openvalens.com/pt",
        });
      }
    }
    expect(await html()).toContain('<html lang="en">');
  });

  test("the pt-PT home page states the same prices, as Portugal writes them", async () => {
    const markup = await html("pt.html");
    const text = await pageText(outDir, "pt.html");
    for (const price of ["€7,99/mês", "€69/ano", "IVA incluído"]) expect(text).toContain(price);
    expect(text).not.toContain("€7.99");
    const application = jsonLdBlocks(markup)
      .map((json) => JSON.parse(json))
      .find((block) => block["@type"] === "SoftwareApplication");
    expect(application.inLanguage).toBe("pt-PT");
    expect(application.offers.map((offer: { price: string }) => offer.price)).toEqual([
      CLOUD_PRICES.monthly.amount,
      CLOUD_PRICES.yearly.amount,
      "0",
    ]);
    expect(application.offers[0].url).toBe("https://openvalens.com/pt#pricing");
  });

  test("every pt-PT page has its own Portuguese title and a description of at most 160 characters", async () => {
    const byPath = new Map((await builtPages(outDir)).map((page) => [page.path, page]));
    const meta = (markup: string) =>
      visibleText(/<meta name="description" content="([^"]*)"/.exec(markup)?.[1] ?? "");
    const title = (markup: string) => /<title>([^<]*)<\/title>/.exec(markup)?.[1];
    for (const pt of await ptPages()) {
      // A `/learn` article's English pair is the one its hreflang names (#617).
      const enPath = isLearnArticlePath(pt.path)
        ? new URL(alternatesOf(pt.html).en!).pathname
        : routeInLocale(pt.path, "en");
      const en = byPath.get(enPath)!;
      expect({ page: pt.file, length: meta(pt.html).length <= 160 }).toEqual({
        page: pt.file,
        length: true,
      });
      expect({ page: pt.file, same: meta(pt.html) === meta(en.html) }).toEqual({
        page: pt.file,
        same: false,
      });
      expect({ page: pt.file, same: title(pt.html) === title(en.html) }).toEqual({
        page: pt.file,
        same: false,
      });
    }
  });

  test("dates on pt-PT pages are written as Portugal writes them", async () => {
    const text = await pageText(outDir, "pt/about.html");
    expect(text).toMatch(/Última atualização \d{1,2} de [a-zç]+ de \d{4}/);
    expect(await pageText(outDir, "pt.html")).toMatch(/\d{1,2} de [a-zç]+/);
  });

  test("the header's language switch links the page's counterpart, never a redirect", async () => {
    const switchOf = (markup: string) =>
      /<a class="lang-switch" href="([^"]+)" hreflang="([^"]+)" lang="[^"]+"[^>]*>([^<]+)<\/a>/.exec(
        markup,
      );
    expect(switchOf(await html("devices/garmin.html"))?.slice(1)).toEqual([
      "/pt/devices/garmin",
      "pt-PT",
      "Português",
    ]);
    expect(switchOf(await html("pt/devices/garmin.html"))?.slice(1)).toEqual([
      "/devices/garmin",
      "en",
      "English",
    ]);
    expect(switchOf(await html("pt.html"))?.[1]).toBe("/");
    // A page without a translation offers the other language's home page.
    expect(switchOf(await html("export/garmin.html"))?.[1]).toBe("/pt");
    // No redirect by the browser's language: nginx serves by path only.
    expect(await readNginx()).not.toMatch(/accept[_-]language/i);
  });

  test("no pt-PT page uses Brazilian Portuguese words", async () => {
    const hits: string[] = [];
    for (const page of await ptPages()) {
      const text = await pageText(outDir, page.file);
      for (const marker of PT_BR_MARKERS)
        if (marker.test(text)) hits.push(`${page.file}: ${marker}`);
    }
    expect(hits).toEqual([]);
    expect(PT_BR_MARKERS.some((marker) => marker.test("Baixe o arquivo no seu celular"))).toBe(
      true,
    );
  });

  test("the pt-PT wording rules catch the claims the English ones do", () => {
    for (const claim of [
      "Ajuda a diagnosticar",
      "deteta arritmias",
      "rastrear o cancro",
      "prevê o risco",
      "trata a insónia",
      "de nível médico",
      "clinicamente validado",
      "valores anormais",
      "em risco",
      "a sua idade biológica",
      "conselho médico personalizado",
      "monitorizar a tensão",
      "prevenir doenças",
      "longevidade",
      "conforme com o RGPD",
      "nunca partilhamos os seus dados",
      "não vendemos os seus dados",
      "sincroniza em tempo real",
    ]) {
      expect({ claim, banned: BANNED_TERMS_PT.some((term) => term.test(claim)) }).toEqual({
        claim,
        banned: true,
      });
    }
    // The noun for a screening programme and the app's section names are allowed.
    for (const allowed of [
      "Rastreio do colo do útero",
      "Cuidados preventivos",
      "Os prestadores que tratam dados pessoais",
      "Os seus registos nunca são vendidos",
    ]) {
      const scanned = ALLOWED_PHRASES_PT.reduce(
        (rest, phrase) => rest.replace(phrase, " "),
        allowed,
      );
      expect({ allowed, banned: BANNED_TERMS_PT.some((term) => term.test(scanned)) }).toEqual({
        allowed,
        banned: false,
      });
    }
  });

  test("pt-PT pages link the English-only pages as English, the legal pages among them", async () => {
    for (const file of ["pt.html", "pt/about.html", "pt/support.html"]) {
      const markup = await html(file);
      const footer = markup.slice(markup.lastIndexOf("<footer"));
      expect(footer).toContain("Disponível em inglês");
      for (const legal of ["/terms", "/privacy", "/subprocessors"]) {
        expect(footer).toContain(`href="${legal}" hreflang="en"`);
      }
    }
    // No pt-PT legal text exists, so none is built.
    for (const legal of ["terms", "privacy", "subprocessors"]) {
      expect(await Bun.file(join(outDir, `pt/${legal}.html`)).exists()).toBe(false);
    }
  });
});

/** `/` → `https://openvalens.com/`, `/pt` → `https://openvalens.com/pt`. */
function siteUrlOf(path: string): string {
  return path === "/" ? "https://openvalens.com/" : `https://openvalens.com${path}`;
}

/**
 * Top-level app routes whose path on this domain is a site page now, so nginx
 * serves the page instead of redirecting to the app: the preventive-care
 * checklists (#590).
 */
const SITE_OWNED_APP_ROUTES = new Set(["preventive-care"]);

describe("nginx (#577)", () => {
  test("serves every built file from the site and 404s the rest, with no catch-all to the app", async () => {
    const conf = await readNginx();
    expect(conf).toContain("error_page 404 /404.html;");
    expect(conf).toMatch(
      /location \/ \{[^}]*try_files \$uri\$markdown_suffix \$uri \$uri\.html =404;/,
    );
    expect(conf).not.toMatch(/location \/ \{\s*return 301/);
    expect(conf).toMatch(/location = \/404\.html \{\s*internal;/);
    // The security headers on every location that serves content.
    const serving = [...conf.matchAll(/location [^{]+\{([^}]*)\}/g)].filter((m) =>
      /try_files|internal/.test(m[1]!),
    );
    for (const location of serving) {
      expect(location[1]).toContain("include /etc/nginx/site-security-headers.conf;");
    }
  });

  test("redirects the web app's legacy paths, including every top-level app route", async () => {
    const legacy = await legacyAppPattern();
    for (const path of [
      "/rpc",
      "/rpc/health.check",
      "/api/auth/magic-link/verify?token=x",
      "/login",
      "/signup",
      "/sign-in",
      "/verify",
      "/invite/abc",
      "/reset-password",
      "/settings",
      "/settings/billing",
      "/dashboard",
      "/oauth/consent",
      "/auth/callback",
    ]) {
      expect({ path, redirected: legacy.test(path) }).toEqual({ path, redirected: true });
    }
    const routes = await readdir(join(REPO_ROOT, "apps", "web", "src", "routes"), {
      recursive: true,
    });
    const topLevel = new Set(
      routes
        .map(String)
        .filter((file) => file.endsWith(".tsx") && !/(^|\/)-/.test(file) && !file.includes("test"))
        .map((file) => file.replace(/^_auth\//, ""))
        .map((file) => file.split(/[/.]/)[0]!)
        .filter((segment) => !["__root", "index", "route", "_auth"].includes(segment)),
    );
    expect(topLevel.size).toBeGreaterThan(10);
    for (const segment of topLevel) {
      const redirected = !SITE_OWNED_APP_ROUTES.has(segment);
      expect({ segment, redirected: legacy.test(`/${segment}`) }).toEqual({ segment, redirected });
    }
  });

  test("never redirects a page or file the site builds", async () => {
    const legacy = await legacyAppPattern();
    const entries = await readdir(outDir);
    for (const entry of entries) {
      const path = `/${entry.replace(/\.html$/, "")}`;
      expect({ path, redirected: legacy.test(path) }).toEqual({ path, redirected: false });
    }
  });

  test("serves crawler files with the right types, gzip and long-lived hashed assets", async () => {
    const conf = await readNginx();
    const feed = /location = \/changelog\.xml \{([\s\S]*?)\n    \}/.exec(conf)?.[1];
    expect(feed).toContain("default_type application/atom+xml;");
    const sitemaps = /location ~ \^\/sitemap[^{]*\{([\s\S]*?)\n    \}/.exec(conf)?.[1];
    expect(sitemaps).toContain("default_type application/xml;");
    const gzip = /gzip_types ([^;]+);/.exec(conf)?.[1]?.split(/\s+/) ?? [];
    for (const type of [
      "application/javascript",
      "application/xml",
      "text/xml",
      "application/json",
      "text/css",
      "text/plain",
    ]) {
      expect(gzip).toContain(type);
    }
    expect(conf).toMatch(/location \^~ \/_astro\/ \{[^}]*immutable/);
    expect(conf).toContain("return 301 https://$1$request_uri;");
  });
});

describe("changelog (#446)", () => {
  const releases = readAllReleaseNotes();
  const tags = releases.map((notes) => notes.tag);

  test("docs/releases has every tag from v0.9.0, newest first", () => {
    expect(tags.at(-1)).toBe("v0.9.0");
    expect(tags).toContain("v1.1.0");
    for (const notes of releases) expect(notes.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("/changelog lists each release's Highlights, date and self-hosting link, newest first", async () => {
    const markup = await html("changelog.html");
    expect(markup).toContain('<link rel="canonical" href="https://openvalens.com/changelog">');
    expect(markup).toMatch(/<link\s+rel="alternate"\s+type="application\/atom\+xml"/);
    const order = [...markup.matchAll(/<section class="release" id="(v[\d.]+)"/g)].map((m) => m[1]);
    expect(order).toEqual(tags);
    for (const notes of releases) {
      const section = markup.slice(markup.indexOf(`id="${notes.tag}"`)).split("</section>")[0]!;
      expect(section).toContain(`<h2 id="${notes.tag}-title">Version ${notes.version}</h2>`);
      expect(section).toContain(
        `<time datetime="${notes.date}">${formatReleaseDate(notes.date)}</time>`,
      );
      expect(section).toContain(
        `<a href="https://github.com/nip10/openvalens/releases/tag/${notes.tag}">Self-hosting notes for ${notes.tag}</a>`,
      );
      expect(section).toContain("<li>");
      // Only the Highlights: the upgrade notes stay on the GitHub Release.
      expect(section).not.toContain("Migrations:");
    }
  });

  test("/changelog.xml is an Atom feed of the same releases, with no build time in it", async () => {
    const xml = await readFile(join(outDir, "changelog.xml"), "utf8");
    expect(xml).toStartWith(
      '<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">',
    );
    expect(xml).toContain(
      '<link rel="self" type="application/atom+xml" href="https://openvalens.com/changelog.xml"/>',
    );
    expect(xml).toContain(`<updated>${releases[0]!.date}T00:00:00Z</updated>`);
    const ids = [...xml.matchAll(/<id>https:\/\/openvalens\.com\/changelog#(v[\d.]+)<\/id>/g)].map(
      (m) => m[1],
    );
    expect(ids).toEqual(tags);
    // Entry content is escaped HTML; no raw markup inside <content>.
    for (const content of xml.matchAll(/<content type="html">([\s\S]*?)<\/content>/g)) {
      expect(content[1]).not.toMatch(/<[a-z]/);
    }
    // Built under a 2099 clock, yet byte-identical to a render now.
    expect(xml).toBe(renderChangelogFeed(releases));
  });

  test("the home page links to the changelog", async () => {
    expect(await html()).toContain('href="/changelog"');
  });
});

describe("the site image", () => {
  test("builds with Bun from the workspace and turns _headers into nginx headers", async () => {
    const dockerfile = await readFile(join(SITE_DIR, "Dockerfile"), "utf8");
    expect(dockerfile).toContain("bun install --frozen-lockfile --filter openvalens --filter site");
    expect(dockerfile).toContain("bun scripts/build.ts dist");
    expect(dockerfile).toContain("dist/_headers > /app/security-headers.conf");
    expect(dockerfile).toContain("COPY apps/site/deploy/default.conf.template");
  });
});

describe("positioning (#445)", () => {
  test("the home page follows the 3-beat order: hero, features stage, pricing strip, intended purpose", async () => {
    const markup = await html();
    const order = ['id="hero-title"', 'id="features"', 'id="pricing"', 'id="purpose"'].map(
      (marker) => markup.indexOf(marker),
    );
    expect(order.every((index) => index > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  test("the home page features stage covers sleep, labs, meals, workouts and wearables", async () => {
    const text = await pageText();
    for (const label of ["Sleep", "Labs", "Meals", "Workouts", "Wearables"]) {
      expect(text).toContain(label);
    }
    const platforms = platformDeviceCounts();
    expect(text).toContain(supportedDeviceCountLabel(platforms.android.sync));
    expect(text).toContain(supportedDeviceCountLabel(platforms.ios.sync));
  });

  test("the AI apps help link matches the app's AI_APPS_HELP_BASE_URL", async () => {
    // Read as text: the presenter imports Lingui macros the site build has no use for.
    const presenter = await readFile(
      join(REPO_ROOT, "packages", "api", "src", "presenters", "ai-apps.ts"),
      "utf8",
    );
    const base = /AI_APPS_HELP_BASE_URL =\s*"([^"]+)"/.exec(presenter)?.[1];
    expect(base).toBeDefined();
    // The home page links /ai-apps, which renders that same README (#587).
    expect(base).toBe(`${GITHUB_URL}/blob/main/${DOC_SECTIONS.aiApps.dir}`);
    expect(await html()).toContain('href="/ai-apps"');
    expect(await pageText(outDir, "ai-apps.html")).toContain("Connect");
  });

  test("the wearables counts are derived from Supported models and every headline brand is in the allowlist", async () => {
    const markup = await html();
    const text = await pageText();
    const platforms = platformDeviceCounts();
    expect(platforms.android.sync).toBe(supportedDeviceCount());
    expect(platforms.ios.sync).toBeLessThan(platforms.android.sync);
    expect(text).toContain(`${supportedDeviceCountLabel(platforms.android.sync)} wearables`);
    expect(text).toContain(`${supportedDeviceCountLabel(platforms.ios.sync)} on iPhone`);
    expect(supportedDeviceCountLabel(284)).toBe("280+");
    expect(supportedDeviceCountLabel(7)).toBe("7");
    expect(Number.parseInt(supportedDeviceCountLabel(), 10)).toBeLessThanOrEqual(
      supportedDeviceCount(),
    );
    const brands = registeredBrands();
    for (const brand of ["Garmin", "Huawei", "Amazfit"]) expect(brands).toContain(brand);
    expect(markup).toContain('href="/devices"');
  });

  test("the meta, Open Graph and Twitter descriptions are docs/brand.md's one-liner (#580)", async () => {
    const markup = (await html()).replace(/\s+/g, " ");
    const brand = await readFile(join(REPO_ROOT, "docs", "brand.md"), "utf8");
    const description = /<!-- brand:one-liner -->\s*([\s\S]*?)\s*<!-- \/brand:one-liner -->/
      .exec(brand)?.[1]
      ?.replaceAll("'", "&#39;");
    expect(description).toBeDefined();
    expect(markup).toContain(`<meta name="description" content="${description}">`);
    expect(markup).toContain(`<meta property="og:description" content="${description}">`);
    expect(markup).toContain(`<meta name="twitter:description" content="${description}">`);
    expect(markup).toContain("OpenValens: All your health, in one place.");
  });

  test("the OG card source carries the new headline", async () => {
    const card = await readFile(join(SITE_DIR, "og", "site.html"), "utf8");
    expect(card).toContain("All your health, in one place.");
  });
});

describe("supported devices page (#445)", () => {
  test("lists every allowlisted model once, with its status, generated at build time", async () => {
    const markup = await html("devices.html");
    const items = [
      ...markup.matchAll(
        /<li><span class="device-name">([^<]+)<\/span><span class="status [^"]+">([^<]+)<\/span>/g,
      ),
    ];
    const list = directDeviceSupportList();
    expect(items).toHaveLength(list.length);
    const unescape = (name: string) => name.replaceAll("&amp;", "&");
    const shown = new Map(items.map((m) => [unescape(m[1]!), m[2]]));
    for (const model of list) {
      expect({ model: model.displayName, status: shown.get(model.displayName) }).toEqual({
        model: model.displayName,
        status: STATUS_LABELS[model.support.status],
      });
    }
  });

  test("each experimental model shows why, and the legend explains every status", async () => {
    const markup = await html("devices.html");
    const experimental = directDeviceSupportList().filter(
      (model) => model.support.status === "experimental",
    ).length;
    const notes = [...Object.values(REASON_NOTES), ANDROID_SYNC_NEW_NOTE]
      .map((note) => markup.split(`<span class="device-note">${note}</span>`).length - 1)
      .reduce((a, b) => a + b, 0);
    expect(notes).toBe(experimental);
    // A model the code syncs on Android is never noted as syncing nothing.
    for (const model of directDevicePlatformList()) {
      if (model.support.status === "experimental" && model.platforms.android.level === "sync") {
        expect(experimentalNote(model.support.reason, model.platforms)).not.toBe(
          REASON_NOTES.no_records_yet,
        );
      }
    }
    for (const label of Object.values(STATUS_LABELS)) expect(markup).toContain(label);
    for (const label of Object.values(FAMILY_LABELS)) {
      expect(markup).toContain(label.replaceAll("&", "&amp;"));
    }
  });

  test("has two statuses, Supported and Experimental, and no tested-on-a-device copy", async () => {
    const markup = await html("devices.html");
    expect(/<h1>([^<]*)<\/h1>/.exec(markup)?.[1]).toBe("Supported devices");
    expect(Object.values(STATUS_LABELS)).toEqual(["Supported", "Experimental"]);
    expect(await pageText(outDir, "devices.html")).not.toMatch(
      /tested on a (real )?device|works in testing/i,
    );
  });

  test("is linked from the home page", async () => {
    const markup = await html();
    expect(markup).toContain('href="/devices"');
  });

  test("links every family section to its hub and states the iPhone and Android counts (#586)", async () => {
    const markup = await html("devices.html");
    for (const family of FAMILY_ORDER) {
      const section = markup.slice(
        markup.indexOf(`<section class="device-family" id="${family}"`),
        markup.indexOf("</section>", markup.indexOf(`id="${family}"`)),
      );
      expect(section).toContain(`href="${hubPath(family)}"`);
    }
    const counts = supportedPlatformCounts();
    const text = await pageText(outDir, "devices.html");
    expect(text).toContain(`${counts.android} on Android`);
    expect(text).toContain(`${counts.ios} on iPhone`);
    expect(counts.ios).toBeLessThan(counts.android);
  });
});

describe("device hubs and model pages (#586)", () => {
  /** `<tr id="model-…">` rows of a hub: anchor → iPhone and Android levels. */
  function rowLevels(markup: string): Map<string, { ios?: string; android?: string }> {
    const rows = new Map<string, { ios?: string; android?: string }>();
    for (const row of markup.matchAll(/<tr id="([^"]+)">([\s\S]*?)<\/tr>/g)) {
      const levels: { ios?: string; android?: string } = {};
      for (const cell of row[2]!.matchAll(
        /data-platform="(ios|android)" data-level="([a-z_]+)"/g,
      )) {
        levels[cell[1] as "ios" | "android"] = cell[2]!;
      }
      rows.set(row[1]!, levels);
    }
    return rows;
  }

  function headMeta(markup: string): { title: string; description: string } {
    return {
      title: /<title>([^<]*)<\/title>/.exec(markup)?.[1] ?? "",
      description: /<meta name="description" content="([^"]*)"/.exec(markup)?.[1] ?? "",
    };
  }

  test("every family has a hub with its heading, models and JSON-LD", async () => {
    for (const family of FAMILY_ORDER) {
      const path = hubPath(family);
      const markup = await html(`${path.slice(1)}.html`);
      expect(/<h1>([^<]*)<\/h1>/.exec(markup)?.[1]).toBe(
        FAMILY_PAGES[family].heading.replaceAll("&", "&amp;"),
      );
      const models = familyModels(family);
      const rows = rowLevels(markup);
      expect([...rows.keys()].sort()).toEqual(models.map(modelAnchor).sort());
      const data = jsonLdBlocks(markup).map((json) => JSON.parse(json));
      const crumbs = data.find((block) => block["@type"] === "BreadcrumbList");
      expect(crumbs.itemListElement.map((item: { item: string }) => item.item)).toEqual([
        "https://openvalens.com/",
        "https://openvalens.com/devices",
        `https://openvalens.com${path}`,
      ]);
      const list = data.find((block) => block["@type"] === "ItemList");
      expect(list.numberOfItems).toBe(models.length);
      // Credits Gadgetbridge, dates itself and links the hardware report.
      expect(markup).toContain('href="https://gadgetbridge.org/"');
      expect(markup).toContain(`href="${HARDWARE_REPORT_URL.replaceAll("&", "&amp;")}"`);
      expect(await pageText(outDir, `${path.slice(1)}.html`)).toMatch(
        /Last updated \d{4}-\d{2}-\d{2}/,
      );
      // A visible FAQ of four to six questions.
      const faq = markup.slice(markup.indexOf('class="device-faq"'));
      const questions = faq.slice(0, faq.indexOf("</section>")).match(/<h3>/g) ?? [];
      expect(questions.length).toBeGreaterThanOrEqual(4);
      expect(questions.length).toBeLessThanOrEqual(6);
    }
  });

  test("every model row states iPhone and Android exactly as the data does", async () => {
    for (const family of FAMILY_ORDER) {
      const rows = rowLevels(await html(`${hubPath(family).slice(1)}.html`));
      for (const model of familyModels(family)) {
        expect({ model: model.modelId, ...rows.get(modelAnchor(model)) }).toEqual({
          model: model.modelId,
          ios: model.platforms.ios.level,
          android: model.platforms.android.level,
        });
      }
    }
  });

  test("model pages are built for exactly the models that meet the content bar", async () => {
    const built = (await builtPages(outDir))
      .map((page) => page.path)
      .filter((path) => /^\/devices\/[^/]+\/[^/]+$/.test(path))
      .sort();
    const expected = modelPageModels().map(modelPath).sort();
    expect(built).toEqual(expected);
    expect(built.length).toBeGreaterThan(0);
    for (const page of modelPages()) {
      const { model } = page;
      if (!page.group) expect(model.support.status).toBe("supported");
      const facts = [...modelPageFacts(model), ...featuredPageFacts(page)];
      expect(facts.length).toBeGreaterThan(0);
      const text = await pageText(outDir, `${modelPath(model).slice(1)}.html`);
      for (const fact of facts) expect(text).toContain(fact.text);
    }
  });

  test("a popular model's page (#628) lists its models with their status and Gadgetbridge's, in both languages", async () => {
    const pages = modelPages().filter((page) => page.group);
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      for (const prefix of ["", "pt/"]) {
        const file = `${prefix}${modelPath(page.model).slice(1)}.html`;
        const markup = await html(file);
        const rows = [
          ...markup.matchAll(
            /<tr data-model="([^"]+)">[\s\S]*?status-([a-z]+)[\s\S]*?data-upstream="([a-z]+)"/g,
          ),
        ].map((row) => ({ id: row[1], status: row[2], upstream: row[3] }));
        expect({ file, rows }).toEqual({
          file,
          rows: page.models.map((model) => ({
            id: model.modelId,
            status: model.support.status,
            upstream: upstreamStatus(model),
          })),
        });
        // Links its brand hub, its /learn guide and the hardware report.
        const hub = `${prefix ? "/pt" : ""}${hubPath(page.model.family)}`;
        expect(markup).toContain(`href="${hub}"`);
        expect(markup).toMatch(
          new RegExp(`href="${prefix ? "/pt" : ""}/learn/devices/[a-z0-9-]+"`),
        );
        expect(markup).toContain(`href="${HARDWARE_REPORT_URL.replaceAll("&", "&amp;")}"`);
      }
      // Every variant's row on the hub links to the page.
      const hubMarkup = await html(`${hubPath(page.model.family).slice(1)}.html`);
      for (const model of page.models) {
        const row = new RegExp(
          `<tr id="${modelAnchor(model)}">\\s*<th scope="row">\\s*<a href="${modelPath(page.model)}">`,
        );
        expect({ model: model.modelId, linked: row.test(hubMarkup) }).toEqual({
          model: model.modelId,
          linked: true,
        });
      }
    }
  });

  test("no page says a model syncs on iPhone when the data says it doesn't", async () => {
    for (const model of modelPageModels()) {
      const markup = await html(`${modelPath(model).slice(1)}.html`);
      const card = /data-platform="ios" data-level="([a-z_]+)"/.exec(markup)?.[1];
      expect({ model: model.modelId, ios: card }).toEqual({
        model: model.modelId,
        ios: model.platforms.ios.level,
      });
      if (model.platforms.ios.level !== "sync") {
        const text = await pageText(outDir, `${modelPath(model).slice(1)}.html`);
        expect(text).not.toMatch(/on iPhone and Android|iPhone, with a limit|syncs on iPhone/);
        expect(headMeta(markup).description).not.toContain("iPhone");
      }
    }
    for (const family of FAMILY_ORDER) {
      const markup = await html(`${hubPath(family).slice(1)}.html`);
      const card = /data-platform="ios" data-level="([a-z_]+)"/.exec(markup)?.[1];
      expect(card).toBe(familyPlatformSupport(family).ios);
      const someIosGap = familyModels(family).some(
        (model) => model.platforms.ios.level !== model.platforms.android.level,
      );
      if (someIosGap) {
        expect(await pageText(outDir, `${hubPath(family).slice(1)}.html`)).not.toContain(
          "It works on iPhone and Android.",
        );
      }
    }
  });

  test("descriptions fit in 160 characters; titles over 60 are reported", async () => {
    const pages = (await builtPages(outDir)).filter((page) => page.path.startsWith("/devices/"));
    expect(pages.length).toBe(FAMILY_ORDER.length + modelPageModels().length);
    const long: string[] = [];
    for (const page of pages) {
      const { title, description } = headMeta(page.html);
      expect({ page: page.path, length: description.length <= 160 }).toEqual({
        page: page.path,
        length: true,
      });
      if (title.length > 60) long.push(`${page.path} (${title.length}): ${title}`);
    }
    if (long.length > 0) console.warn(`Device page titles over 60 characters:\n${long.join("\n")}`);
  });
});

describe("the 404 page", () => {
  test("is built, kept out of search and the sitemap, and links home", async () => {
    const markup = await html("404.html");
    expect(markup).toContain('<meta name="robots" content="noindex">');
    expect(markup).toContain("<h1>Page not found</h1>");
    expect(markup).toContain('href="/"');
    expect(await readFile(join(outDir, "sitemap.xml"), "utf8")).not.toContain("/404");
  });
});

describe("competitors are named only under /compare and the pages about them (#445, #589)", () => {
  test("in any other built page, the feed or the OG card sources", async () => {
    const files = (await readdir(outDir, { recursive: true }))
      .map(String)
      .filter((file) => /\.(html|xml|txt|css|svg)$/.test(file));
    const sources = await Promise.all([
      ...files.map(
        async (file) =>
          [file, pathOfHtmlFile(file), await readFile(join(outDir, file), "utf8")] as const,
      ),
      ...["site.html", "app.html"].map(
        async (file) =>
          [
            `og/${file}`,
            `/og/${file}`,
            await readFile(join(SITE_DIR, "og", file), "utf8"),
          ] as const,
      ),
    ]);
    expect(sources.some(([file]) => file.startsWith("compare/"))).toBe(true);
    const hits = sources.flatMap(([file, path, text]) =>
      competitorNameHits(text, path).map((name) => `${file}: ${name}`),
    );
    expect(hits).toEqual([]);
  });

  test("the guard catches a compared product outside /compare, and allows it inside", async () => {
    const page = await html("compare/myfitnesspal.html");
    expect(competitorNameHits(page, "/compare/myfitnesspal")).toEqual([]);
    expect(competitorNameHits(page, "/about")).toContain("MyFitnessPal");
    expect(competitorNameHits("Sync without Oura.", "/")).toEqual(["Oura"]);
    // Device families and links to the section stay allowed everywhere.
    expect(competitorNameHits("Amazfit (Zepp OS), Huawei and Garmin watches", "/devices")).toEqual(
      [],
    );
    expect(competitorNameHits('<a href="/compare/cronometer">Compare</a>', "/")).toEqual([]);
    expect(competitorNameHits("favourable", "/terms")).toEqual([]);
    // Pages about the product itself name it: export guides, device hubs, AI-app guides.
    expect(competitorNameHits("Export your Oura data", "/export/oura")).toEqual([]);
    expect(competitorNameHits("Export your Oura data", "/export/oura.md")).toEqual([]);
    expect(competitorNameHits("without Huawei Health", "/devices/huawei/band-4")).toEqual([]);
    expect(competitorNameHits("Export your Oura data", "/llms.txt")).toEqual([]);
    expect(competitorNameHits("Export your Oura data", "/about")).toEqual(["Oura"]);
    expect(competitorNameHits("Export your Oura data", "/exporter")).toEqual(["Oura"]);
    // /learn articles name the products they are about (device guides #620, migration and export guides #619), and the hubs list their titles.
    expect(
      competitorNameHits("without Huawei Health", "/pt/learn/devices/relogio-huawei-android"),
    ).toEqual([]);
    expect(competitorNameHits("Garmin Connect+ alternatives", "/learn")).toEqual([]);
    expect(competitorNameHits("Garmin Connect+ alternatives", "/pt/learn")).toEqual([]);
    expect(competitorNameHits("Export Oura data to Claude", "/learn/ai/x")).toEqual([]);
    expect(competitorNameHits("Sync without Oura.", "/learning")).toEqual(["Oura"]);
    // The wearable-metric explainers compare how named makers measure (#625).
    expect(competitorNameHits("Oura and WHOOP HRV", "/learn/wearables/hrv-by-age")).toEqual([]);
    expect(competitorNameHits("Oura and WHOOP HRV", "/pt/learn/wearables")).toEqual([]);
  });

  test("the guard itself matches the names", () => {
    expect(COMPETITOR_NAMES.length).toBeGreaterThan(0);
    for (const name of COMPETITOR_NAMES) expect(name).toMatch(/^[a-z0-9.-]+$/);
    const names = COMPARED_PRODUCTS.map(({ name }) => name);
    for (const sample of [
      "Garmin Connect",
      "the Zepp app",
      "Huawei Health",
      "MyFitnessPal",
      "Cronometer",
      "exist.io",
      "Bearable",
      "Fasten Health",
      "Oura",
      "WHOOP",
    ]) {
      const matched = COMPARED_PRODUCTS.filter(({ pattern }) => pattern.test(sample));
      expect({ sample, matched: matched.length }).toEqual({ sample, matched: 1 });
    }
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("focused home page", () => {
  test("the hero is concise: h1, short subtitle and two actions", async () => {
    const markup = await html();
    const hero = markup.slice(
      markup.indexOf('class="wrap home-hero"'),
      markup.indexOf('id="features"'),
    );
    const subtitle =
      /<\/h1>\s*<p class="home-hero-line home-reveal">([^<]+)<\/p>/.exec(hero)?.[1] ?? "";
    expect(subtitle.split(/\s+/).length).toBeLessThanOrEqual(16);
    const actions =
      /<div class="actions home-hero-ctas home-reveal">([\s\S]*?)<\/div>/.exec(hero)?.[1] ?? "";
    expect([...actions.matchAll(/<a /g)].length).toBe(2);
    expect(hero).toContain(
      `${supportedDeviceCountLabel(platformDeviceCounts().android.sync)} wearables`,
    );
  });

  test("the home page links every feature page and never mentions Bluetooth", async () => {
    const text = await pageText();
    expect(text).not.toMatch(/\bbluetooth\b/i);
    const markup = await html();
    for (const slug of FEATURE_SLUGS) {
      expect(markup).toContain(`href="${featurePath("en", slug)}"`);
    }
  });

  test("a fact without a source link fails", () => {
    for (const fact of homeFacts(readReleases())) {
      expect({ key: fact.key, href: fact.source.link.href.length > 0 }).toEqual({
        key: fact.key,
        href: true,
      });
      expect(fact.source.link.label.length).toBeGreaterThan(0);
      expect(fact.figure.length).toBeGreaterThan(0);
    }
  });

  test("the figures are counted from the repository", () => {
    const releases = readAllReleaseNotes();
    const facts = new Map(homeFacts(readReleases()).map((fact) => [fact.key, fact]));
    const platforms = platformDeviceCounts();
    expect(facts.get("devices")?.figure).toBe(supportedDeviceCountLabel(platforms.android.sync));
    expect(facts.get("devices")?.text).toContain(
      `${supportedDeviceCountLabel(platforms.ios.sync)} with the iPhone app`,
    );
    expect(facts.get("releases")?.figure).toBe(String(releases.length));
    expect(facts.get("releases")?.text).toContain(
      `version ${releases[0]!.version}, came out on ${formatReleaseDate(releases[0]!.date)}`,
    );
    expect(facts.get("exports")?.figure).toBe(String(EXPORT_FORMATS.length));
    expect(facts.get("languages")?.figure).toBe(String(APP_LOCALES.length));
    expect(facts.get("licence")?.source.link.href).toBe(`${GITHUB_URL}/blob/main/LICENSE`);
    // The figures follow their inputs, so they cannot go stale.
    const built = buildHomeFacts({
      devices: { android: 321, ios: 299 },
      releases: [
        { version: "2.0.0", date: "2027-01-02" },
        { version: "1.0.0", date: "2026-11-02" },
      ],
      languages: ["en"],
    });
    expect(built.map((fact) => fact.figure)).toEqual(["320+", "2", "3", "AGPL", "1"]);
    expect(built[0]!.text).toContain("290+ with the iPhone app");
    expect(built[4]!.text).toBe("languages in the app: English.");
  });
});

describe("trust pages (#585)", () => {
  async function dcModified(page: string): Promise<string> {
    return /<meta name="dcterms\.modified" content="([^"]+)">/.exec(await html(page))?.[1] ?? "";
  }

  test("/about says who builds OpenValens, where it runs, how it is funded, its licence, contact and credits", async () => {
    const text = await pageText(outDir, "about.html");
    for (const fact of [
      LEGAL_ENTITY,
      "a company registered in Portugal",
      "netcup GmbH in Nuremberg, Germany",
      "By OpenValens Cloud subscriptions",
      CLOUD_PRICES.monthly.label,
      "GNU Affero General Public License, version 3.0 or later",
      CONTACT_EMAIL,
      "Gadgetbridge",
      "USDA FoodData Central",
      "Open Food Facts",
      "USPSTF",
      "NHS England",
      "DGS",
      "EFSA",
      "NASEM",
    ]) {
      expect(text).toContain(fact);
    }
    // The same entity and host as the legal pages.
    expect(await pageText(outDir, "terms.html")).toContain(`run by ${LEGAL_ENTITY}`);
    expect(await pageText(outDir, "privacy.html")).toContain("netcup GmbH");
  });

  test("/editorial-policy covers claims checks, primary sources, comparisons and corrections", async () => {
    const markup = await html("editorial-policy.html");
    const text = await pageText(outDir, "editorial-policy.html");
    expect(markup).toContain(`href="${GITHUB_URL}/tree/main/apps/site/scripts/wording-rules.ts"`);
    for (const fact of [
      "Figures are counted, not typed.",
      "The device list is generated from the app’s code",
      "iPhone and Android support are stated separately",
      "OpenValens is not a medical device.",
      "USPSTF",
      "NICE",
      "DGS",
      "EFSA",
      "NASEM",
      "with the date we checked it",
      "Every page is checked against its sources",
      CONTACT_EMAIL,
    ]) {
      expect(text).toContain(fact);
    }
  });

  test("content pages show a Last updated date equal to their sitemap lastmod", async () => {
    const xml = await readFile(join(outDir, "sitemap.xml"), "utf8");
    for (const page of ["about", "editorial-policy", "devices"]) {
      const markup = await html(`${page}.html`);
      const shown =
        /<p class="meta last-updated">[\s\S]*?<time datetime="([^"]+)">([^<]+)<\/time>/.exec(
          markup,
        );
      expect(shown).not.toBeNull();
      const modified = await dcModified(`${page}.html`);
      expect(shown![1]).toBe(modified);
      expect(shown![2]).toBe(formatReleaseDate(modified));
      expect(xml).toContain(
        `<loc>https://openvalens.com/${page}</loc>\n    <lastmod>${modified}</lastmod>`,
      );
    }
    expect(await pageText(outDir, "about.html")).toContain("By the OpenValens team");
  });

  test("the Organization links /about and the editorial policy", async () => {
    const blocks = jsonLdBlocks(await html()).map((json) => JSON.parse(json));
    const organization = blocks.find((block) => block["@type"] === "Organization");
    expect(organization).toMatchObject({
      legalName: LEGAL_ENTITY,
      url: "https://openvalens.com/",
      mainEntityOfPage: "https://openvalens.com/about",
      publishingPrinciples: "https://openvalens.com/editorial-policy",
    });
    expect(blocks.find((block) => block["@type"] === "WebSite")).toMatchObject({
      publishingPrinciples: "https://openvalens.com/editorial-policy",
    });
    const about = jsonLdBlocks(await html("about.html")).map((json) => JSON.parse(json));
    expect(about.find((block) => block["@type"] === "AboutPage")).toMatchObject({
      url: "https://openvalens.com/about",
      mainEntity: { "@type": "Organization", legalName: LEGAL_ENTITY },
    });
  });

  test("every page's footer links About and the editorial policy, in its language", async () => {
    for (const page of (await builtPages(outDir)).filter((built) => built.path !== "/404")) {
      const locale = localeOfRoute(page.path);
      const footer = page.html.slice(page.html.lastIndexOf("<footer"));
      const about = localHref("/about", locale);
      expect({ page: page.file, about: footer.includes(`href="${about}"`) }).toEqual({
        page: page.file,
        about: true,
      });
      expect(footer).toContain(`href="${localHref("/editorial-policy", locale)}"`);
    }
  });
});

describe("claims audit (#580)", () => {
  test("/terms has its own meta description, and no two pages share one", async () => {
    const pages = (await builtPages(outDir)).filter((page) => page.path !== "/404");
    const descriptions = pages.map(
      (page) => /<meta name="description" content="([^"]+)">/.exec(page.html)?.[1] ?? "",
    );
    expect(new Set(descriptions).size).toBe(descriptions.length);
    const terms = descriptions[pages.findIndex((page) => page.path === "/terms")]!;
    expect(terms).toContain("OpenValens Cloud");
    expect(terms).not.toContain("service providers that process personal data");
  });

  test("/devices states iPhone and Android support separately", async () => {
    const text = await pageText(outDir, "devices.html");
    const platforms = platformDeviceCounts();
    expect(text).not.toContain("The OpenValens app for iPhone and Android talks to these");
    expect(platforms.android.sync).toBe(platforms.models);
    expect(text).toContain(
      `All ${platforms.android.sync} Supported models sync with the Android app; ${platforms.ios.sync} of them also sync with the iPhone app.`,
    );
    expect(text).toContain("Garmin Edge bike computers use Bluetooth Classic");
  });
});

describe("wording rules (#585)", () => {
  test("ban unverifiable security, compliance and freshness claims", () => {
    for (const claim of [
      "GDPR-compliant hosting",
      "fully GDPR compliant",
      "bank-level encryption",
      "military-grade security",
      "100% secure",
      "an unhackable vault",
      "real-time sync",
      "updates in real time",
    ]) {
      expect({ claim, banned: BANNED_TERMS.some((term) => term.test(claim)) }).toEqual({
        claim,
        banned: true,
      });
    }
    // Naming the law is not a compliance claim.
    expect(BANNED_TERMS.some((term) => term.test("Legal basis (GDPR)"))).toBe(false);
  });
});

describe("help pages from docs/help (#590)", () => {
  type HelpDoc = {
    file: string;
    route: string;
    title: string;
    description: string;
    updated: string;
    sources: string[];
  };

  /** Every Markdown page in the three help folders, with its front matter and site route. */
  async function helpDocs(): Promise<HelpDoc[]> {
    const docs: HelpDoc[] = [];
    for (const { dir } of Object.values(HELP_SECTIONS)) {
      for (const name of (await readdir(join(REPO_ROOT, dir))).filter((n) => n.endsWith(".md"))) {
        const file = `${dir}/${name}`;
        const source = await readFile(join(REPO_ROOT, file), "utf8");
        const meta = Bun.YAML.parse(/^---\n([\s\S]*?)\n---\n/.exec(source)![1]!) as Record<
          string,
          unknown
        >;
        const updated =
          meta.updated instanceof Date ? meta.updated : new Date(String(meta.updated));
        docs.push({
          file,
          route: helpRoute(file)!,
          title: String(meta.title),
          description: String(meta.description),
          updated: updated.toISOString().slice(0, 10),
          sources: (meta.sources as string[] | undefined) ?? [],
        });
      }
    }
    return docs;
  }

  const fileOf = (route: string) => `${route.slice(1)}.html`;

  async function sitemapLastmod(): Promise<Map<string, string>> {
    const xml = await readFile(join(outDir, "sitemap.xml"), "utf8");
    return new Map(
      [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((match) => [
        new URL(match[1]!).pathname,
        match[2]!,
      ]),
    );
  }

  test("every guide, template and checklist is a built page in the sitemap", async () => {
    const docs = await helpDocs();
    expect(docs.filter((doc) => doc.route.startsWith("/export/")).length).toBe(16);
    const lastmod = await sitemapLastmod();
    for (const route of [
      "/export",
      "/export/garmin",
      "/export/apple-health",
      "/export/health-connect",
      "/templates",
      "/templates/blood-test-tracker",
      "/templates/doctor-visit-summary",
      "/templates/food-diary",
      "/templates/food-and-symptom-diary",
      "/templates/blood-pressure-log",
      "/templates/body-measurement-tracker",
      "/templates/preventive-care-checklist",
      "/preventive-care",
      "/preventive-care/us",
      "/preventive-care/england",
      "/preventive-care/portugal",
      ...docs.map((doc) => doc.route),
    ]) {
      expect({ route, inSitemap: lastmod.has(route) }).toEqual({ route, inSitemap: true });
    }
  });

  test("the visible date, dcterms.modified and the sitemap's lastmod agree, and are not older than the front matter", async () => {
    const lastmod = await sitemapLastmod();
    for (const doc of await helpDocs()) {
      const markup = await html(fileOf(doc.route));
      const shown = /<p class="meta last-updated">[\s\S]*?<time datetime="([^"]+)">/.exec(markup);
      const modified = /<meta name="dcterms\.modified" content="([^"]+)">/.exec(markup)?.[1];
      expect({ route: doc.route, shown: shown?.[1] }).toEqual({
        route: doc.route,
        shown: modified,
      });
      expect(lastmod.get(doc.route)).toBe(modified!);
      expect(modified! >= doc.updated).toBe(true);
      expect(modified).toBe(
        latestDate([pageSourceOf(doc.route), doc.file], [doc.updated, ...extraDates(doc)]),
      );
    }
  });

  /** The page source a help route is rendered by. */
  function pageSourceOf(route: string): string {
    if (route === "/export") return "apps/site/src/pages/export/index.astro";
    if (route.startsWith("/export/")) return "apps/site/src/pages/export/[slug].astro";
    if (route.startsWith("/templates/")) return "apps/site/src/pages/templates/[slug].astro";
    return "apps/site/src/pages/preventive-care/[region].astro";
  }

  /** The other files a help page shows: the guides for the index, the sheets for a template. */
  function extraDates(doc: HelpDoc): string[] {
    const files =
      doc.route === "/export"
        ? Object.keys(LASTMOD_MANIFEST.files).filter((file) =>
            file.startsWith(`${HELP_SECTIONS.export.dir}/`),
          )
        : templateSpec(doc.route.replace("/templates/", ""))
          ? [TEMPLATES_MODULE]
          : [];
    return files.map((file) => LASTMOD_MANIFEST.files[file]!.date);
  }

  test("an export guide's H1 is how people search for it, and its title comes from the front matter", async () => {
    for (const doc of (await helpDocs()).filter((d) => d.route.startsWith("/export/"))) {
      const markup = await html(fileOf(doc.route));
      const h1s = [...markup.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1]!.trim());
      expect(h1s).toEqual([doc.title.replace(/^Export /, "How to export ")]);
      expect(markup).toContain(`<title>${h1s[0]} · OpenValens</title>`);
      expect(markup).toContain(`<meta name="description" content="${doc.description}">`);
    }
    const index = await html("export.html");
    expect(index).toContain("<h1>Export your health data: guides for 16 apps</h1>");
  });

  test("each page lists its sources, labelled with the page's own link text, never a bare URL", async () => {
    for (const doc of await helpDocs()) {
      const markup = await html(fileOf(doc.route));
      if (doc.sources.length > 0) expect(markup).toContain('id="sources"');
      for (const source of doc.sources) {
        const escaped = source.replaceAll("&", "&amp;");
        expect({ route: doc.route, linked: markup.includes(`href="${escaped}"`) }).toEqual({
          route: doc.route,
          linked: true,
        });
        expect({ route: doc.route, shownAsText: markup.includes(`>${escaped}<`) }).toEqual({
          route: doc.route,
          shownAsText: false,
        });
      }
    }
  });

  test("relative Markdown links become site pages, other repository files go to GitHub", async () => {
    for (const doc of await helpDocs()) {
      // The page's own Markdown copy (#594) is the one .md link it should have.
      // Its translation's hreflang links (#595) are absolute, as hreflang requires.
      const markup = (await html(fileOf(doc.route)))
        .replace(`<link rel="alternate" type="text/markdown" href="${doc.route}.md">`, "")
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">/g, "");
      for (const [, href] of markup.matchAll(/href="([^"]*)"/g)) {
        expect({
          route: doc.route,
          href,
          relativeMd: /^(?!https?:)[^#]*\.md(#|$)/.test(href!),
        }).toEqual({
          route: doc.route,
          href,
          relativeMd: false,
        });
        // Links to this site are root-relative, so the build checks they resolve;
        // the canonical URL is the one absolute self-reference.
        if (href!.startsWith("https://openvalens.com")) {
          expect(href).toBe(`https://openvalens.com${doc.route}`);
        }
      }
    }
    const index = await html("export.html");
    expect(index).toContain('href="/export/garmin"');
    expect(index).toContain('href="/templates/blood-test-tracker"');
    expect(index).toContain('href="/preventive-care/us"');
    expect(index).toContain(`href="${GITHUB_URL}/blob/main/docs/wearables.md"`);
    expect(index).toContain(`href="${GITHUB_URL}/blob/main/docs/data-export.md"`);
    // The Markdown's own H1 is replaced by the page's.
    expect(index.match(/<h1/g)?.length).toBe(1);
  });

  test("each page has its BreadcrumbList, ending at the page", async () => {
    for (const doc of await helpDocs()) {
      const blocks = jsonLdBlocks(await html(fileOf(doc.route))).map((json) => JSON.parse(json));
      const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
      expect(crumbs?.itemListElement.at(-1).item).toBe(`https://openvalens.com${doc.route}`);
      expect(crumbs?.itemListElement[0].item).toBe("https://openvalens.com/");
    }
  });

  test("the call to action names its page and is honest about imports", async () => {
    for (const doc of await helpDocs()) {
      const markup = await html(fileOf(doc.route));
      const text = await pageText(outDir, fileOf(doc.route));
      expect(text).toContain("Keep it as a record in OpenValens");
      const slug = doc.route.split("/").at(-1)!;
      const section =
        doc.route === "/export" ? "export-index" : doc.route.slice(1).replace("/", "-");
      expect(markup).toContain(`href="${CLOUD_SIGNUP_URL}?src=site-${section}&amp;lang=en"`);
      if (doc.route.startsWith("/export/")) {
        expect({ slug, honest: text.includes("can’t import") }).toEqual({ slug, honest: true });
      }
    }
  });

  test("the guides of makers whose devices sync over Bluetooth link the device pages", async () => {
    const hubs = await readdir(join(outDir, "devices")).catch(() => [] as string[]);
    for (const [slug, hub] of Object.entries(EXPORT_DEVICE_HUBS)) {
      const markup = await html(`export/${slug}.html`);
      const target = hubs.includes(`${hub.slug}.html`) ? `/devices/${hub.slug}` : "/devices";
      const related = /id="related"[\s\S]*?<\/section>/.exec(markup)?.[0] ?? "";
      expect({ slug, linked: related.includes(`href="${target}"`) }).toEqual({
        slug,
        linked: true,
      });
    }
  });

  test("each template's downloads are generated files, linked as downloads, served as attachments", async () => {
    for (const spec of TEMPLATE_SPECS) {
      for (const locale of ["en", "pt"] as const) {
        const page = `${templatesRoute(locale).slice(1)}/${spec.slug}.html`;
        const markup = await html(page);
        for (const download of templateDownloads(spec, locale)) {
          const label = { page, file: download.path };
          const built = new Uint8Array(await readFile(join(outDir, download.path.slice(1))));
          // Written at build time from lib/templates.ts, byte for byte.
          expect({
            ...label,
            same: Bun.deepEquals(built, downloadBody(spec, locale, download.format)),
          }).toEqual({
            ...label,
            same: true,
          });
          expect({
            ...label,
            linked: markup.includes(`href="${download.path}" download="${download.filename}"`),
          }).toEqual({
            ...label,
            linked: true,
          });
          const header = templateSheet(spec, locale).columns.map((column) => column.header);
          if (download.format === "csv") {
            const text = new TextDecoder().decode(built);
            const firstLine = text.replace(/^\uFEFF/, "").split("\r\n")[0]!;
            expect(firstLine.split(locale === "pt" ? ";" : ",")).toEqual(header);
          } else {
            const parts = unzipSync(built);
            expect(Object.keys(parts)).toContain("xl/worksheets/sheet1.xml");
            const sheet = new TextDecoder().decode(parts["xl/worksheets/sheet1.xml"]);
            const firstRow = /<row r="1">([\s\S]*?)<\/row>/.exec(sheet)?.[1] ?? "";
            const cells = [...firstRow.matchAll(/<t xml:space="preserve">([^<]*)<\/t>/g)].map(
              (match) => match[1]!.replaceAll("&amp;", "&"),
            );
            expect(cells).toEqual(header);
          }
        }
      }
    }
    // No hand-made file is kept beside the Markdown any more.
    expect(
      (await readdir(join(REPO_ROOT, HELP_SECTIONS.templates.dir))).filter(
        (name) => !name.endsWith(".md"),
      ),
    ).toEqual([]);
    const conf = await readNginx();
    const block = /location ~ \^\(\/pt\)\?\/templates\/[^{]*\{([\s\S]*?)\n    \}/.exec(conf)?.[1];
    expect(block).toContain("text/csv csv;");
    expect(block).toContain(`${XLSX_CONTENT_TYPE} xlsx;`);
    expect(block).toContain('add_header Content-Disposition "attachment";');
    expect(block).toContain("include /etc/nginx/site-security-headers.conf;");
  });

  test("each template page has its printable sheet, and the print styles that print only the sheet", async () => {
    const css = (
      await Promise.all(
        (await readdir(join(outDir, "_astro")))
          .filter((name) => name.endsWith(".css"))
          .map((name) => readFile(join(outDir, "_astro", name), "utf8")),
      )
    ).join("\n");
    expect(css).toMatch(/@media print/);
    expect(css).toMatch(/\.prose:has\(>\s*\.print-sheet\)\s*>\s*:not\(\.print-sheet\)/);
    expect(css).toMatch(/@page\s*\{\s*margin:\s*12mm/);
    for (const spec of TEMPLATE_SPECS) {
      for (const locale of ["en", "pt"] as const) {
        const page = `${templatesRoute(locale).slice(1)}/${spec.slug}.html`;
        const markup = await html(page);
        const sheet = /<section class="print-sheet"[\s\S]*?<\/section>/.exec(markup)?.[0] ?? "";
        expect({ page, title: sheet.includes(spec.printable.title[locale]) }).toEqual({
          page,
          title: true,
        });
        const rows = spec.printable.tables.reduce(
          (sum, table) => sum + table.groups.reduce((n, group) => n + group.rows, 0),
          0,
        );
        expect({
          page,
          rows: (sheet.match(/<tbody>[\s\S]*?<\/tbody>/g) ?? []).join("").split("<tr").length - 1,
        }).toEqual({ page, rows });
        // The sheet's stylesheet is the page's.
        const sheets = [
          ...markup.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)"/g),
        ].map((m) => m[1]!);
        const linkedCss = (
          await Promise.all(sheets.map((href) => readFile(join(outDir, href.slice(1)), "utf8")))
        ).join("\n");
        expect({ page, printCss: linkedCss.includes(".print-sheet") }).toEqual({
          page,
          printCss: true,
        });
      }
    }
  });

  test("the templates hub lists every template, in both languages", async () => {
    const en = await html("templates.html");
    const pt = await html("pt/templates.html");
    for (const spec of TEMPLATE_SPECS) {
      expect(en).toContain(`href="/templates/${spec.slug}"`);
      expect(pt).toContain(`href="/pt/templates/${spec.slug}"`);
    }
    expect(en).toContain('href="/templates/doctor-visit-summary"');
    // The doctor visit summary is English only; pt-PT links it as such.
    expect(pt).toContain('href="/templates/doctor-visit-summary" hreflang="en"');
    for (const [file, other] of [
      ["templates.html", "https://openvalens.com/pt/templates"],
      ["pt/templates.html", "https://openvalens.com/templates"],
    ] as const) {
      expect(await html(file)).toContain(`href="${other}"`);
    }
  });

  test("every template with a sheet has an English and a pt-PT page that name each other", async () => {
    for (const spec of TEMPLATE_SPECS) {
      for (const source of [
        join(REPO_ROOT, HELP_SECTIONS.templates.dir, `${spec.slug}.md`),
        join(SITE_DIR, "src", "content", "pt", "templates", `${spec.slug}.md`),
      ]) {
        expect({ source, exists: await Bun.file(source).exists() }).toEqual({
          source,
          exists: true,
        });
      }
      const en = await html(`templates/${spec.slug}.html`);
      const pt = await html(`pt/templates/${spec.slug}.html`);
      for (const markup of [en, pt]) {
        expect(markup).toContain(
          `hreflang="en" href="https://openvalens.com/templates/${spec.slug}"`,
        );
        expect(markup).toContain(
          `hreflang="pt-PT" href="https://openvalens.com/pt/templates/${spec.slug}"`,
        );
      }
      expect(pt).toContain('<html lang="pt-PT">');
    }
    // No pt-PT page for the doctor visit summary, so no hreflang to one.
    expect(await html("templates/doctor-visit-summary.html")).not.toContain(
      `<link rel="alternate" hreflang="pt-PT"`,
    );
  });

  test("every page's footer links the export guides", async () => {
    for (const page of (await builtPages(outDir)).filter((built) => built.path !== "/404")) {
      const footer = page.html.slice(page.html.lastIndexOf("<footer"));
      // The pt-PT pages link the pt-PT hub (#629).
      const hub = localeOfRoute(page.path) === "pt" ? "/pt/export" : "/export";
      expect({ page: page.file, linked: footer.includes(`href="${hub}"`) }).toEqual({
        page: page.file,
        linked: true,
      });
    }
  });

  test("the pt-PT export guides pair with their English guides, and only they do (#629)", async () => {
    const fitbit = await html("pt/export/fitbit.html");
    expect(fitbit).toContain('hreflang="en" href="https://openvalens.com/export/fitbit"');
    expect(fitbit).toContain("<h1>Como exportar os seus dados da Fitbit</h1>");
    expect(await html("export/withings.html")).toContain(
      'hreflang="pt-PT" href="https://openvalens.com/pt/export/withings"',
    );
    expect(await html("export/garmin.html")).not.toContain('rel="alternate" hreflang="pt-PT"');
    expect(await Bun.file(join(outDir, "pt/export/garmin.html")).exists()).toBe(false);
    // The pt-PT hub lists every guide: the pt-PT ones here, the rest in English.
    const hub = await html("pt/export.html");
    expect(hub).toContain('href="/pt/export/mi-fitness"');
    expect(hub).toContain('href="/export/garmin"');
  });

  test("/preventive-care is the site's page, not a redirect to the app", async () => {
    const legacy = await legacyAppPattern();
    for (const path of ["/preventive-care", "/preventive-care/us"]) {
      expect({ path, redirected: legacy.test(path) }).toEqual({ path, redirected: false });
    }
    const text = await pageText(outDir, "preventive-care.html");
    expect(text).toContain("It is not advice for you personally");
    for (const country of ["United States", "England", "Portugal"]) expect(text).toContain(country);
  });
});

describe("/compare pages (#589)", () => {
  const pages = comparisons();

  /** The value of an attribute as it appears in built HTML. */
  const attr = (value: string) => value.replaceAll("&", "&amp;");
  const textOf = (markup: string) =>
    markup
      .replace(/<[^>]+>/g, " ")
      .replaceAll("&#39;", "'")
      .replaceAll("&quot;", '"')
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&amp;", "&")
      .replace(/\s+/g, " ");

  test("there is a page for every research file, and at least four are indexed", () => {
    expect(pages.length).toBe(readAllResearch().size);
    expect(pages.filter((page) => !page.noindex).length).toBeGreaterThanOrEqual(4);
  });

  test("every page renders every claim with its source link and checked date", async () => {
    for (const { slug, research } of pages) {
      const markup = await html(`compare/${slug}.html`);
      for (const claim of research.claims) {
        const start = markup.indexOf(`data-claim="${attr(claim.attribute)}"`);
        expect({ slug, claim: claim.attribute, found: start > -1 }).toEqual({
          slug,
          claim: claim.attribute,
          found: true,
        });
        const row = markup.slice(start, markup.indexOf("</tr>", start));
        expect(row).toContain(`href="${attr(claim.source)}"`);
        expect(row).toContain(`<time datetime="${claim.checked}">`);
        expect(textOf(row)).toContain(textOf(claim.theirs).trim().slice(0, 60));
        if (claim.attribute === "Price" || claim.attribute === "Subscription price") {
          expect(textOf(row)).toContain(
            `OpenValens Cloud · ${cloudOffer("en").trial} ${cloudOffer("en").prices}`,
          );
          expect(textOf(row)).toContain("The software is free and you pay for hosting.");
        } else if (claim.attribute === "Self-hosting") {
          expect(textOf(row)).toContain("Optional. The software is free. You provide the server");
        } else {
          expect(textOf(row)).toContain(textOf(claim.ours).trim().slice(0, 60));
        }
      }
    }
  });

  test("every page says where the other product is better, from its research", async () => {
    for (const { slug, shortName, verb, research } of pages) {
      const markup = await html(`compare/${slug}.html`);
      expect(markup).toContain(
        `<h2 id="where-they-are-better">Where ${shortName} ${verb ?? "is"} better</h2>`,
      );
      const start = markup.indexOf("data-better");
      const list = textOf(markup.slice(start, markup.indexOf("</ul>", start)));
      expect(research.better.length).toBeGreaterThan(0);
      for (const item of research.better) expect(list).toContain(textOf(item).trim());
    }
  });

  test("each page answers first, then has its sections, questions, date and policy link", async () => {
    for (const { slug, faq, research } of pages) {
      const markup = await html(`compare/${slug}.html`);
      const afterH1 = markup.slice(markup.indexOf("</h1>") + "</h1>".length);
      const answer = /^\s*<p class="lede compare-answer" data-answer>([\s\S]*?)<\/p>/.exec(
        afterH1,
      )?.[1];
      expect({ slug, answer: answer !== undefined }).toEqual({ slug, answer: true });
      const sentences = answer!.trim().split(/(?<=\.)\s+(?=[A-Z])/).length;
      expect({ slug, sentences: sentences >= 2 && sentences <= 3 }).toEqual({
        slug,
        sentences: true,
      });
      for (const id of [
        "who-should-pick",
        "compared",
        "where-they-are-better",
        "where-openvalens-is-different",
        "switching",
        "more-options",
        "questions",
      ]) {
        expect(markup).toContain(`id="${id}"`);
      }
      expect(faq.length).toBeGreaterThanOrEqual(3);
      expect(faq.length).toBeLessThanOrEqual(5);
      for (const entry of faq) expect(markup).toContain(`<h3>${entry.question}</h3>`);
      expect(markup).toContain('class="meta last-updated"');
      expect(markup).toContain('href="/editorial-policy#comparisons"');
      const text = textOf(markup);
      for (const item of research.whoShouldPick) expect(text).toContain(textOf(item).trim());
    }
  });

  test("titles and descriptions match the search and fit the snippet", async () => {
    for (const { slug, title, description, research } of pages) {
      const markup = await html(`compare/${slug}.html`);
      expect({ slug, length: description.length <= 160 }).toEqual({ slug, length: true });
      expect(textOf(/<title>(.*?)<\/title>/.exec(markup)?.[1] ?? "")).toBe(title);
      expect(title.toLowerCase()).toContain(research.column.split(" / ")[0]!.toLowerCase());
    }
    expect(pages.find((page) => page.slug === "garmin-connect")!.title).toBe(
      "Garmin Connect alternative: OpenValens vs Garmin Connect",
    );
    expect(pages.find((page) => page.slug === "myfitnesspal")!.title).toStartWith(
      "Open-source MyFitnessPal alternative",
    );
  });

  test("structured data is a breadcrumb trail, with no review or rating markup", async () => {
    for (const { slug, h1 } of pages) {
      const blocks = jsonLdBlocks(await html(`compare/${slug}.html`)).map((json) =>
        JSON.parse(json),
      );
      expect(blocks.map((block) => block["@type"])).toEqual(["BreadcrumbList"]);
      expect(blocks[0].itemListElement.map((item: { name: string }) => item.name)).toEqual([
        "Home",
        "Compare",
        h1,
      ]);
    }
    for (const file of [...pages.map(({ slug }) => `compare/${slug}.html`), "compare.html"]) {
      expect(await html(file)).not.toMatch(/"@type":"(Review|Rating|AggregateRating)"/);
    }
  });

  test("Gadgetbridge's page stays out of search until its maintainers are asked", async () => {
    const markup = await html("compare/gadgetbridge.html");
    expect(markup).toContain('<meta name="robots" content="noindex">');
    expect(markup).toContain("<h1>Gadgetbridge and OpenValens</h1>");
    expect(markup).not.toMatch(/OpenValens vs Gadgetbridge|Gadgetbridge alternative/);
    const sitemap = await readFile(join(outDir, "sitemap.xml"), "utf8");
    expect(sitemap).not.toContain("/compare/gadgetbridge");
    for (const page of pages.filter((candidate) => !candidate.noindex)) {
      expect(sitemap).toContain(`<loc>https://openvalens.com/compare/${page.slug}</loc>`);
    }
  });

  test("Fasten's page states the archive date", async () => {
    const text = await pageText(outDir, "compare/fasten-health.html");
    expect(text).toContain("archived (read-only) on 18 July 2026");
  });

  test("the hub lists every page; every footer links the hub, the home page body does not", async () => {
    const hub = await html("compare.html");
    for (const { slug } of pages) expect(hub).toContain(`href="/compare/${slug}"`);
    for (const { path } of ROUNDUPS) expect(hub).toContain(`href="/learn/${path}"`);
    for (const { slug, roundups } of pages) {
      const markup = await html(`compare/${slug}.html`);
      for (const { path } of roundups) expect(markup).toContain(`href="/learn/${path}"`);
    }
    for (const page of (await builtPages(outDir)).filter((built) => built.path !== "/404")) {
      const footer = page.html.slice(page.html.lastIndexOf("<footer"));
      expect({ page: page.file, compare: footer.includes('href="/compare"') }).toEqual({
        page: page.file,
        compare: true,
      });
    }
    const home = await html();
    const body = home.slice(home.indexOf("<main"), home.indexOf("</main>"));
    expect(body).not.toContain('href="/compare');
  });
});

test("the public phone handoff offers an installed app link, both stores and a web exit", async () => {
  for (const file of ["phone.html", "pt/phone.html"]) {
    const body = await html(file);
    expect(body).toContain('href="openvalens://phone"');
    expect(body).toContain('href="https://apps.apple.com/app/openvalens/id6829515766"');
    expect(body).toContain(
      'href="https://play.google.com/store/apps/details?id=com.openvalens.app"',
    );
    expect(body).toContain('href="https://app.openvalens.com"');
    expect(body).toContain('content="noindex"');
  }
  const apple = JSON.parse(
    await readFile(join(outDir, ".well-known/apple-app-site-association"), "utf8"),
  );
  expect(apple.applinks.details[0].components).toEqual([{ "/": "/phone" }, { "/": "/pt/phone" }]);
});

describe("health export viewer (#596)", () => {
  const page = "tools/health-export-viewer.html";

  test("the app handoff is offline and only the viewer allows WebAssembly", async () => {
    for (const built of await builtPages(outDir)) {
      const csp = /<meta http-equiv="content-security-policy" content="([^"]+)"/.exec(
        built.html,
      )![1]!;
      const offline = [page, "phone.html", "pt/phone.html"].includes(built.file);
      expect({ file: built.file, connect: /connect-src [^;]+/.exec(csp)?.[0] }).toEqual({
        file: built.file,
        connect: offline ? "connect-src 'none'" : "connect-src 'self'",
      });
      expect({ file: built.file, analytics: built.html.includes("/_astro/Analytics") }).toEqual({
        file: built.file,
        analytics: !offline,
      });
      expect({ file: built.file, wasm: csp.includes("'wasm-unsafe-eval'") }).toEqual({
        file: built.file,
        wasm: built.file === page,
      });
    }
    // The header is the union of the pages; nginx narrows it for the worker (tested below).
    const headers = await readFile(join(outDir, "_headers"), "utf8");
    expect(headers).toContain("connect-src 'self';");
  });

  test("the page states what the tool does, honestly, as text and JSON-LD", async () => {
    const markup = await html(page);
    const text = await pageText(outDir, page);
    expect(text).toContain(
      "Open your Apple Health or Health Connect export in your browser. Nothing is uploaded.",
    );
    expect(text).toContain("totals may differ slightly from the Health app");
    expect(text).toContain("Sync it with the OpenValens app");
    expect(text).toContain("Can OpenValens import this file? Not yet.");
    const types = jsonLdBlocks(markup).map((json) => JSON.parse(json)["@type"]);
    expect(types).toEqual(["WebApplication", "BreadcrumbList"]);
    expect(markup).toContain('client="visible"');
  });

  const chrome = findChrome();
  test.skipIf(!chrome)(
    "opens synthetic Apple and Health Connect exports in headless Chrome without a network request",
    async () => {
      const server = await serveSite(outDir);
      const dir = await mkdtemp(join(tmpdir(), "openvalens-viewer-"));
      try {
        const apple = join(dir, "export.zip");
        const healthConnect = join(dir, "Health Connect.zip");
        await Bun.write(apple, syntheticAppleZip(40));
        await Bun.write(healthConnect, syntheticHealthConnectZip(10));
        for (const [file, source] of [
          [apple, "Apple Health"],
          [healthConnect, "Health Connect"],
        ] as const) {
          const run = await runViewer(chrome!, `http://127.0.0.1:${server.port}`, file, 60_000);
          expect({ status: run.status, source: run.text.includes(source) }).toEqual({
            status: "done",
            source: true,
          });
          expect(run.text).toContain("7 h 30 min");
          expect(run.requestsAfterReady).toEqual([]);
          expect(run.cspViolations).toEqual([]);
          const origin = `http://127.0.0.1:${server.port}/`;
          expect(run.requests.filter((url) => !url.startsWith(origin))).toEqual([]);
          // connect-src 'none' holds in the page and in its worker.
          expect(run.pageFetch).toBe("refused");
          expect(run.workerFetch).toBe("refused");
        }
      } finally {
        await server.stop(true);
        await rm(dir, { recursive: true, force: true });
      }
    },
    180_000,
  );
});

describe("/learn (#617)", () => {
  const fileOf = (path: string) => `${path.slice(1)}.html`;
  const articles = async () => (await readLearnSources()).map((source) => source.article);
  const blocksOf = (markup: string) =>
    jsonLdBlocks(markup).map((json) => JSON.parse(json) as Record<string, unknown>);
  const hreflangOf = (markup: string) =>
    Object.fromEntries(
      [...markup.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(
        (match) => [match[1]!, match[2]!],
      ),
    );

  test("every article, category hub and the hub are built pages in the sitemap", async () => {
    const all = await articles();
    const xml = await readFile(join(outDir, "sitemap.xml"), "utf8");
    const paths = [
      ...all.map(articlePath),
      ...(["en", "pt"] as const).flatMap((locale) => [
        learnPath(locale),
        ...categoriesWithArticles(all).map((category) => learnPath(locale, category)),
      ]),
    ];
    for (const path of paths) {
      expect({ path, built: await Bun.file(join(outDir, fileOf(path))).exists() }).toEqual({
        path,
        built: true,
      });
      expect(xml).toContain(`<loc>${siteUrlOf(path)}</loc>`);
    }
  });

  test("no orphans: every article is on its category hub, and every hub on /learn", async () => {
    const all = await articles();
    for (const locale of ["en", "pt"] as const) {
      const hub = await html(fileOf(learnPath(locale)));
      for (const category of categoriesWithArticles(all)) {
        expect(hub).toContain(`href="${learnPath(locale, category)}"`);
        const categoryHub = await html(fileOf(learnPath(locale, category)));
        for (const article of articlesFor(locale, all).filter((a) => a.category === category)) {
          expect({
            locale,
            hub: category,
            links: categoryHub.includes(`href="${articlePath(article)}"`),
          }).toEqual({
            locale,
            hub: category,
            links: true,
          });
        }
      }
    }
    // The header and every footer link the section, in the page's language.
    expect(await html("about.html")).toContain('href="/learn"');
    expect(await html("pt/about.html")).toContain('href="/pt/learn"');
  });

  test("paired articles name each other by translationKey; an English-only one has no hreflang", async () => {
    const all = await articles();
    for (const article of all) {
      const markup = await html(fileOf(articlePath(article)));
      const alternates = articleAlternates(article, all);
      const expected: Record<string, string> = alternates.en
        ? {
            en: siteUrlOf(alternates.en),
            "pt-PT": siteUrlOf(alternates.pt!),
            "x-default": siteUrlOf(alternates.en),
          }
        : {};
      expect({ file: article.file, hreflang: hreflangOf(markup) }).toEqual({
        file: article.file,
        hreflang: expected,
      });
    }
    // The hubs pair at the same path.
    expect(hreflangOf(await html("learn.html"))).toEqual({
      en: "https://openvalens.com/learn",
      "pt-PT": "https://openvalens.com/pt/learn",
      "x-default": "https://openvalens.com/learn",
    });
  });

  test("an article shows its date and reviewer, its sources numbered, related links and the CTA", async () => {
    for (const article of await articles()) {
      const markup = await html(fileOf(articlePath(article)));
      const text = visibleText(markup);
      expect(visibleText(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(markup)?.[1] ?? "")).toBe(
        article.title,
      );
      expect(markup).toMatch(
        new RegExp(`class="meta learn-checked">[\\s\\S]*?<time datetime="${article.updated}">`),
      );
      const list = /<ol class="learn-sources"[^>]*>([\s\S]*?)<\/ol>/.exec(markup)?.[1] ?? "";
      for (const source of article.sources) {
        // An attribute escapes "&" in a query string (`?type=x&amp;locale=en_GB`).
        expect(list).toContain(`href="${source.url.replaceAll("&", "&amp;")}"`);
        expect(visibleText(list)).toContain(source.title);
      }
      expect(markup).toContain('id="related"');
      expect(markup).toContain(`href="${learnPath(article.locale, article.category)}"`);
      expect(markup).toContain("https://app.openvalens.com/signup?src=site-learn");
      expect(markup, article.slug).toMatch(/<\/p>\s*<aside class="answer-action">/);
      expect(markup, article.slug).not.toContain("{{cloud-price}}");
      expect(markup).toContain("https://app.openvalens.com/login?demo=true&amp;src=site-learn");
      const note =
        article.locale === "pt"
          ? "Esta página é informação geral, não é aconselhamento médico."
          : "This page is general information, not medical advice.";
      expect({ file: article.file, note: text.includes(note) }).toEqual({
        file: article.file,
        note: isYmyl(article.category),
      });
    }
  });

  test("JSON-LD: MedicalWebPage on YMYL topics, Article otherwise, with breadcrumbs and the FAQ", async () => {
    for (const article of await articles()) {
      const path = articlePath(article);
      const blocks = blocksOf(await html(fileOf(path)));
      const page = blocks.find((block) =>
        ["MedicalWebPage", "Article"].includes(String(block["@type"])),
      );
      expect({ file: article.file, type: page?.["@type"] }).toEqual({
        file: article.file,
        type: isYmyl(article.category) ? "MedicalWebPage" : "Article",
      });
      expect(page).toMatchObject({
        url: siteUrlOf(path),
        name: article.title,
        inLanguage: article.locale === "pt" ? "pt-PT" : "en",
        citation: article.sources.map((source) => source.url),
      });
      if (isYmyl(article.category)) {
        expect(page).toMatchObject({
          lastReviewed: article.updated,
          reviewedBy: { "@type": "Organization", name: "OpenValens" },
        });
      }
      const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
      const items = crumbs?.itemListElement as { item: string }[];
      expect(items.map((item) => item.item)).toEqual([
        siteUrlOf(article.locale === "pt" ? "/pt" : "/"),
        siteUrlOf(learnPath(article.locale)),
        siteUrlOf(learnPath(article.locale, article.category)),
        siteUrlOf(path),
      ]);
      const faq = blocks.find((block) => block["@type"] === "FAQPage");
      expect((faq?.mainEntity as unknown[] | undefined)?.length ?? 0).toBe(article.faq.length);
      // No second WebPage node beside the article's own.
      expect(blocks.some((block) => block["@type"] === "WebPage")).toBe(false);
    }
  });

  test("llms.txt lists every page of the section, and llms-full.txt holds the articles", async () => {
    const llms = await readFile(join(outDir, "llms.txt"), "utf8");
    const full = await readFile(join(outDir, "llms-full.txt"), "utf8");
    for (const article of await articles()) {
      const path = articlePath(article);
      expect(llms).toContain(`(https://openvalens.com${markdownPath(path)})`);
      expect(full).toContain(`Source: https://openvalens.com${path} `);
    }
    expect(llms).toContain("(https://openvalens.com/learn.md)");
    expect(llms).toContain("(https://openvalens.com/pt/learn.md)");
  });
});

describe("lab unit converters (#618)", () => {
  const LOCALES_BUILT = ["en", "pt"] as const;
  const copyOf = (locale: (typeof LOCALES_BUILT)[number]) => (locale === "pt" ? labPt : labEn);
  const fileOf = (path: string) => `${path.slice(1)}.html`;

  test("the hub and every marker are built in English and pt-PT, and name each other", async () => {
    for (const locale of LOCALES_BUILT) {
      const hub = labUnitsHubPath(locale);
      const hubHtml = await html(fileOf(hub));
      for (const marker of LAB_MARKERS) {
        const path = labUnitPath(marker, locale);
        expect(hubHtml).toContain(`href="${path}"`);
        const page = await html(fileOf(path));
        const other = labUnitPath(marker, locale === "pt" ? "en" : "pt");
        expect(page).toContain(
          `hreflang="${locale === "pt" ? "en" : "pt-PT"}" href="${siteUrlOf(other)}"`,
        );
        expect(page).toContain(
          `hreflang="x-default" href="${siteUrlOf(labUnitPath(marker, "en"))}"`,
        );
      }
    }
    expect(LAB_MARKERS.length).toBe(12);
  });

  test("each page states its factor, a worked example and its tables as static HTML", async () => {
    for (const locale of LOCALES_BUILT) {
      for (const marker of LAB_MARKERS) {
        const file = fileOf(labUnitPath(marker, locale));
        const markup = await html(file);
        const text = visibleText(markup);
        for (const id of ["formula", "table", "regions", "example", "notes", "faq", "sources"]) {
          expect({ file, id, found: markup.includes(`id="${id}"`) }).toEqual({
            file,
            id,
            found: true,
          });
        }
        // Every table row is in the HTML, so the page works without JavaScript.
        const rows = marker.tables.reduce((sum, table) => sum + table.values.length, 0);
        const tables = markup.slice(markup.indexOf('id="table"'), markup.indexOf('id="regions"'));
        expect({ file, rows: (tables.match(/<th scope="row">/g) ?? []).length }).toEqual({
          file,
          rows,
        });
        // The calculator renders with the worked example, before any script runs.
        expect(markup).toContain('client="visible"');
        expect(markup).toMatch(/inputmode="decimal"/i);
        // Both languages say what the page does not do, and that it is free.
        expect(text).toContain(
          marker.kind === "dose" ? copyOf(locale).ui.doseScope : copyOf(locale).ui.scope,
        );
        expect(text).toContain(copyOf(locale).ui.free);
      }
    }
  });

  test("pt-PT pages write numbers with a decimal comma, English pages with a point", async () => {
    const en = await pageText(outDir, "tools/lab-units/vitamin-d.html");
    const pt = await pageText(outDir, "pt/tools/lab-units/vitamin-d.html");
    expect(en).toContain("30 ng/mL is 74.9 nmol/L");
    expect(pt).toContain("30 ng/mL são 74,9 nmol/L");
    expect(await pageText(outDir, "pt/tools/lab-units/hba1c.html")).toContain(
      "7% são 53 mmol/mol, e 48 mmol/mol são 6,5%",
    );
    expect(await pageText(outDir, "tools/lab-units/hba1c.html")).toContain(
      "For 7% it is 154 mg/dL (8.6 mmol/L)",
    );
  });

  test("structured data: the calculator, its questions and the breadcrumb", async () => {
    for (const locale of LOCALES_BUILT) {
      for (const marker of LAB_MARKERS) {
        const path = labUnitPath(marker, locale);
        const blocks = jsonLdBlocks(await html(fileOf(path))).map((json) => JSON.parse(json));
        const types = blocks.map((block) => block["@type"]);
        expect(types.slice(0, 3)).toEqual(["WebApplication", "FAQPage", "BreadcrumbList"]);
        const app = blocks[0];
        expect(app).toMatchObject({ url: siteUrlOf(path), isAccessibleForFree: true });
        const faq = blocks[1];
        expect(faq.mainEntity.length).toBeGreaterThanOrEqual(2);
        expect(faq.mainEntity.length).toBeLessThanOrEqual(4);
        if (locale === "pt") expect(app.inLanguage).toBe("pt-PT");
      }
    }
  });

  test("blood markers cite at least two https sources, linked on the page", async () => {
    for (const marker of LAB_MARKERS) {
      expect(marker.sources.length).toBeGreaterThanOrEqual(marker.kind === "blood" ? 2 : 1);
      for (const locale of LOCALES_BUILT) {
        const markup = await html(fileOf(labUnitPath(marker, locale)));
        const sources = markup.slice(markup.indexOf('id="sources"'));
        for (const source of marker.sources) {
          expect(source.url).toStartWith("https://");
          expect(sources).toContain(`href="${source.url}"`);
        }
      }
    }
  });

  test("states no reference range or threshold as advice, within the wording rules", async () => {
    const hits: string[] = [];
    for (const locale of LOCALES_BUILT) {
      const files = [
        labUnitsHubPath(locale),
        ...LAB_MARKERS.map((m) => labUnitPath(m, locale)),
      ].map(fileOf);
      for (const file of files) {
        const text = withoutAllowed(await pageText(outDir, file));
        const banned =
          locale === "pt" ? [...BANNED_TERMS, ...BANNED_TERMS_PT, ...PT_BR_MARKERS] : BANNED_TERMS;
        for (const term of banned) if (term.test(text)) hits.push(`${file}: ${term}`);
        // No "normal" or "optimal" levels: the lab's own range applies.
        if (/\b(normal|optimal|healthy|ideal) (range|level|value)/i.test(text))
          hits.push(`${file}: range`);
        if (/valores? (normais|ideais|ótimos)/i.test(text)) hits.push(`${file}: range`);
      }
    }
    expect(hits).toEqual([]);
  });

  test("the call to action names its place, and the hub is linked from every footer and the viewer", async () => {
    for (const locale of LOCALES_BUILT) {
      const markup = await html(fileOf(labUnitPath(LAB_MARKERS[0]!, locale)));
      expect(markup).toContain(`href="${signupUrl("tools", locale).replace("&", "&amp;")}"`);
      expect(markup).toContain(`href="${demoUrl("tools").replace("&", "&amp;")}"`);
      const footer = markup.slice(markup.lastIndexOf("<footer"));
      expect(footer).toContain(`href="${labUnitsHubPath(locale)}"`);
    }
  });

  test("llms.txt lists every converter with its factor", async () => {
    const text = await readFile(join(outDir, "llms.txt"), "utf8");
    const tools = text.slice(
      text.indexOf("## Tools"),
      text.indexOf("\n## ", text.indexOf("## Tools") + 3),
    );
    expect(tools).toContain("(https://openvalens.com/tools/lab-units.md)");
    for (const marker of LAB_MARKERS) {
      expect(tools).toContain(`(https://openvalens.com/tools/lab-units/${marker.slug}.md)`);
    }
    for (const factor of [
      "18.016",
      "38.67",
      "0.0113",
      "10.93",
      "2.496",
      "1 µg = 40 IU",
      "0.738",
      "88.4",
      "59.48",
      "28.84",
      "3.671",
    ]) {
      expect(tools).toContain(factor);
    }
    expect(text).toContain("(https://openvalens.com/pt/tools/lab-units.md)");
  });
});

describe("health calculators (#630)", () => {
  const LOCALES_BUILT = ["en", "pt"] as const;
  const copyOf = (locale: (typeof LOCALES_BUILT)[number]) => (locale === "pt" ? calcPt : calcEn);
  const fileOf = (path: string) => `${path.slice(1)}.html`;

  test("the tools hub and every calculator are built in English and pt-PT, and name each other", async () => {
    expect(CALCULATORS.map((calc) => calc.id)).toEqual([...CALCULATOR_IDS]);
    for (const locale of LOCALES_BUILT) {
      const hubHtml = await html(fileOf(toolsHubPath(locale)));
      // One hub for both kinds of tool: the calculators and the converters.
      expect(hubHtml).toContain(`href="${labUnitsHubPath(locale)}"`);
      for (const marker of LAB_MARKERS)
        expect(hubHtml).toContain(`href="${labUnitPath(marker, locale)}"`);
      for (const calc of CALCULATORS) {
        expect(calc.slug).toEndWith("-calculator");
        const path = calculatorPath(calc, locale);
        expect(hubHtml).toContain(`href="${path}"`);
        const page = await html(fileOf(path));
        const other = calculatorPath(calc, locale === "pt" ? "en" : "pt");
        expect(page).toContain(
          `hreflang="${locale === "pt" ? "en" : "pt-PT"}" href="${siteUrlOf(other)}"`,
        );
        expect(page).toContain(
          `hreflang="x-default" href="${siteUrlOf(calculatorPath(calc, "en"))}"`,
        );
        // Back to the hub, and on to the related calculators.
        expect(page).toContain(`href="${toolsHubPath(locale)}"`);
        for (const id of calc.calculators) {
          expect(page).toContain(`href="${calculatorPath(calculator(id), locale)}"`);
        }
      }
      // The converters sit under the tools hub too.
      const converter = await html(fileOf(labUnitPath(LAB_MARKERS[0]!, locale)));
      expect(converter).toContain(`href="${toolsHubPath(locale)}"`);
    }
  });

  test("each page states the formula, its units, a worked example, tables and limits as static HTML", async () => {
    for (const locale of LOCALES_BUILT) {
      const intl = locale === "pt" ? "pt-PT" : "en-GB";
      const n = (value: number, decimals: number) => formatValue(value, decimals, intl);
      for (const calc of CALCULATORS) {
        const file = fileOf(calculatorPath(calc, locale));
        const markup = await html(file);
        const text = visibleText(markup);
        for (const id of [
          "formula",
          "units",
          "example",
          "table",
          "limits",
          "meaning",
          "faq",
          "sources",
        ]) {
          expect({ file, id, found: markup.includes(`id="${id}"`) }).toEqual({
            file,
            id,
            found: true,
          });
        }
        // Every table row is in the HTML, so the page works without JavaScript.
        const rows = CALCULATOR_TABLES[calc.id](n, copyOf(locale).ui.words).reduce(
          (sum, table) => sum + table.length,
          0,
        );
        const tables = markup.slice(markup.indexOf('id="table"'), markup.indexOf('id="limits"'));
        expect({ file, rows: (tables.match(/<th scope="row">/g) ?? []).length }).toEqual({
          file,
          rows,
        });
        // The calculator renders with the worked example, before any script runs.
        expect(markup).toContain('client="visible"');
        expect(markup).toMatch(/inputmode="decimal"/i);
        expect(text).toContain(copyOf(locale).ui.free);
        expect(text).not.toContain("undefined");
        expect(text).not.toContain("NaN");
      }
    }
  });

  test("the published worked examples show on the pages, in each language's decimal mark", async () => {
    const en = (slug: string) => pageText(outDir, `tools/${slug}.html`);
    const pt = (slug: string) => pageText(outDir, `pt/tools/${slug}.html`);
    // HOMA-IR: 5.0 mmol/L × 10 µIU/mL ÷ 22.5.
    expect(await en("homa-ir-calculator")).toContain("2.22");
    expect(await pt("homa-ir-calculator")).toContain("2,22");
    // The three LDL equations on 200/50/150 mg/dL: 120, 124 and 123.
    const ldl = await en("ldl-calculator");
    expect(ldl).toMatch(/they give 120, 124 and 123 mg\/dL/);
    // The 180-cell Martin-Hopkins table, in full: 30 rows of 6, first and last as published.
    const markup = await html("tools/ldl-calculator.html");
    /** A table row's cells, in order, whatever the whitespace between them. */
    const cells = (row: string) =>
      new RegExp(
        row
          .split(" ")
          .map((cell) => `<t[dh][^>]*>${cell.replaceAll(".", "\\.")}</t[dh]>`)
          .join("\\s*"),
      );
    expect(markup).toMatch(cells("7–49 3.5 3.4 3.3 3.3 3.2 3.1"));
    expect(markup).toMatch(cells("400–13,975 11.9 10.0 8.8 8.1 7.5 6.7"));
    const factors = markup.slice(markup.indexOf("Martin-Hopkins factors"));
    expect(factors.slice(0, factors.indexOf("</table>")).match(/<td>/g)).toHaveLength(180);
    // CKD-EPI 2021: a woman of 50 with creatinine 1.0 mg/dL.
    expect(await en("egfr-calculator")).toContain("eGFR of 69 mL/min/1.73 m²");
    // Heart rate: both maximum formulas meet at 40.
    expect(await en("heart-rate-zone-calculator")).toContain("At 40 both formulas give 180 bpm");
    // Sleep debt: target 8 h, the example week.
    expect(await en("sleep-debt-calculator")).toContain("the debt is 3.5 hours");
    expect(await pt("sleep-debt-calculator")).toContain("3,5");
  });

  test("structured data: the calculator, its questions and the breadcrumb", async () => {
    for (const locale of LOCALES_BUILT) {
      for (const calc of CALCULATORS) {
        const path = calculatorPath(calc, locale);
        const blocks = jsonLdBlocks(await html(fileOf(path))).map((json) => JSON.parse(json));
        const types = blocks.map((block) => block["@type"]);
        expect(types.slice(0, 3)).toEqual(["WebApplication", "FAQPage", "BreadcrumbList"]);
        const app = blocks[0];
        expect(app).toMatchObject({ url: siteUrlOf(path), isAccessibleForFree: true });
        const faq = blocks[1];
        expect(faq.mainEntity.length).toBeGreaterThanOrEqual(2);
        expect(faq.mainEntity.length).toBeLessThanOrEqual(4);
        const crumbs = blocks[2].itemListElement.map((item: { item: string }) => item.item);
        expect(crumbs).toContain(siteUrlOf(toolsHubPath(locale)));
        if (locale === "pt") expect(app.inLanguage).toBe("pt-PT");
      }
    }
  });

  test("every calculator cites at least two https sources, its formula's paper first, linked on the page", async () => {
    for (const calc of CALCULATORS) {
      expect(calc.sources.length).toBeGreaterThanOrEqual(2);
      for (const locale of LOCALES_BUILT) {
        const markup = await html(fileOf(calculatorPath(calc, locale)));
        const sources = markup.slice(markup.indexOf('id="sources"'));
        for (const source of calc.sources) {
          expect(source.url).toStartWith("https://");
          expect(sources).toContain(`href="${source.url}"`);
        }
      }
    }
  });

  test("calls no result good or bad, within the wording rules", async () => {
    const hits: string[] = [];
    for (const locale of LOCALES_BUILT) {
      const files = [
        toolsHubPath(locale),
        ...CALCULATORS.map((c) => calculatorPath(c, locale)),
      ].map(fileOf);
      for (const file of files) {
        const text = withoutAllowed(await pageText(outDir, file, { withoutCitedTitles: true }));
        const banned =
          locale === "pt" ? [...BANNED_TERMS, ...BANNED_TERMS_PT, ...PT_BR_MARKERS] : BANNED_TERMS;
        for (const term of banned) if (term.test(text)) hits.push(`${file}: ${term}`);
        if (/\b(normal|optimal|healthy|ideal|good|bad) (range|level|value|result)/i.test(text))
          hits.push(`${file}: range`);
        if (/(valores?|resultados?) (normais|ideais|ótimos|bons|maus)/i.test(text))
          hits.push(`${file}: range`);
      }
    }
    expect(hits).toEqual([]);
  });

  test("the call to action names its place, and the hub is in every footer", async () => {
    for (const locale of LOCALES_BUILT) {
      const markup = await html(fileOf(calculatorPath(CALCULATORS[0]!, locale)));
      expect(markup).toContain(`href="${signupUrl("tools", locale).replace("&", "&amp;")}"`);
      expect(markup).toContain(`href="${demoUrl("tools").replace("&", "&amp;")}"`);
      const footer = (await html(locale === "pt" ? "pt.html" : "index.html")).slice(
        (await html(locale === "pt" ? "pt.html" : "index.html")).lastIndexOf("<footer"),
      );
      expect(footer).toContain(`href="${toolsHubPath(locale)}"`);
    }
  });

  test("llms.txt lists the hub and every calculator with its formula", async () => {
    const text = await readFile(join(outDir, "llms.txt"), "utf8");
    const tools = text.slice(
      text.indexOf("## Tools"),
      text.indexOf("\n## ", text.indexOf("## Tools") + 3),
    );
    expect(tools).toContain("(https://openvalens.com/tools.md)");
    for (const calc of CALCULATORS) {
      expect(tools).toContain(`(https://openvalens.com/tools/${calc.slug}.md)`);
    }
    for (const formula of [
      "÷ 22.5",
      "TC − HDL − TG/5",
      "total cholesterol − HDL cholesterol",
      "total cholesterol − HDL − LDL",
      "total ÷ HDL",
      "2.29 ×",
      "0.9938^age",
      "208 − 0.7 × age",
      "target × nights − hours slept",
    ]) {
      expect(tools).toContain(formula);
    }
    expect(text).toContain("(https://openvalens.com/pt/tools.md)");
    const full = await readFile(join(outDir, "llms-full.txt"), "utf8");
    expect(full).toContain("https://openvalens.com/tools/ldl-calculator.md");
  });
});

describe("/features (#621)", () => {
  const fileOf = (path: string) => `${path.slice(1)}.html`;
  const locales = ["en", "pt"] as const;
  const blocksOf = (markup: string) =>
    jsonLdBlocks(markup).map((json) => JSON.parse(json) as Record<string, unknown>);

  test("the feature text passes its own checks: substance, descriptions and screenshots", () => {
    expect(featureProblems()).toEqual([]);
    expect(FEATURE_SLUGS.length).toBeGreaterThanOrEqual(12);
  });

  test("every feature page and the hub are built in English and pt-PT, in the sitemap", async () => {
    const xml = await readFile(join(outDir, "sitemap.xml"), "utf8");
    for (const locale of locales) {
      for (const path of [
        featurePath(locale),
        ...FEATURE_SLUGS.map((s) => featurePath(locale, s)),
      ]) {
        const built = await Bun.file(join(outDir, fileOf(path))).exists();
        expect({ path, built }).toEqual({ path, built: true });
        expect(xml).toContain(`<loc>${siteUrlOf(path)}</loc>`);
      }
    }
  });

  test("the hub links every feature page, and every page links the hub, in its language", async () => {
    for (const locale of locales) {
      const hub = await html(fileOf(featurePath(locale)));
      for (const slug of FEATURE_SLUGS) {
        expect({
          locale,
          slug,
          linked: hub.includes(`href="${featurePath(locale, slug)}"`),
        }).toEqual({ locale, slug, linked: true });
        const page = await html(fileOf(featurePath(locale, slug)));
        expect(page).toContain(`href="${featurePath(locale)}"`);
        // The header's Features link is marked current on every feature page.
        expect(page).toContain(`<a href="${featurePath(locale)}" aria-current="page">`);
      }
    }
  });

  test("the header links the hub from every page, and the home page links every feature page", async () => {
    expect(HEADER_LINKS[0]).toEqual({ href: "/features", label: "Features" });
    for (const page of await builtPages(outDir)) {
      const nav = /<header class="wrap site-header">[\s\S]*?<\/header>/.exec(page.html)?.[0] ?? "";
      const hub = featurePath(localeOfRoute(page.path));
      expect({ page: page.file, linked: nav.includes(`href="${hub}"`) }).toEqual({
        page: page.file,
        linked: true,
      });
    }
    for (const locale of locales) {
      const home = await html(locale === "pt" ? "pt.html" : "index.html");
      for (const slug of FEATURE_SLUGS) {
        expect(home).toContain(`href="${featurePath(locale, slug)}"`);
      }
    }
  });

  test("each page names its translation by hreflang, at the same slug", async () => {
    for (const slug of FEATURE_SLUGS) {
      const markup = await html(fileOf(featurePath("en", slug)));
      expect(markup).toContain(
        `<link rel="alternate" hreflang="pt-PT" href="${siteUrlOf(featurePath("pt", slug))}">`,
      );
      const pt = await html(fileOf(featurePath("pt", slug)));
      expect(pt).toContain(
        `<link rel="alternate" hreflang="en" href="${siteUrlOf(featurePath("en", slug))}">`,
      );
      expect(pt).toContain('<html lang="pt-PT"');
    }
  });

  test("each page shows its sections, its FAQ word for word as JSON-LD, and the CTA", async () => {
    for (const locale of locales) {
      for (const slug of FEATURE_SLUGS) {
        const path = featurePath(locale, slug);
        const markup = await html(fileOf(path));
        const text = feature(slug).text[locale];
        for (const id of ["can", "how", "privacy", "faq", "related", "cta"]) {
          expect({ path, id, shown: markup.includes(`id="${id}"`) }).toEqual({
            path,
            id,
            shown: true,
          });
        }
        expect(visibleText(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(markup)?.[1] ?? "")).toBe(text.h1);
        expect(markup).toContain(`href="${signupUrl("features", locale).replace("&", "&amp;")}"`);
        const blocks = blocksOf(markup);
        const types = blocks.map((block) => block["@type"]);
        expect(types.filter((type) => type === "WebPage")).toHaveLength(1);
        expect(types).toContain("BreadcrumbList");
        const faq = blocks.find((block) => block["@type"] === "FAQPage");
        const questions = (faq?.mainEntity as { name: string }[] | undefined) ?? [];
        expect(questions.map((question) => question.name)).toEqual(text.faq.map(({ q }) => q));
        // The related features are other feature pages.
        for (const other of feature(slug).related) {
          expect(markup).toContain(`href="${featurePath(locale, other)}"`);
        }
      }
    }
  });

  test("every screenshot a page shows is a real capture in public/screenshots", async () => {
    for (const locale of locales) {
      for (const path of [
        featurePath(locale),
        ...FEATURE_SLUGS.map((s) => featurePath(locale, s)),
      ]) {
        const markup = await html(fileOf(path));
        for (const [, src] of markup.matchAll(/(?:src|srcset)="(\/screenshots\/[^"]+)"/g)) {
          const exists = await Bun.file(join(SITE_DIR, "public", src!)).exists();
          expect({ path, src, exists }).toEqual({ path, src, exists: true });
        }
      }
    }
    for (const slug of FEATURE_SLUGS) {
      const shot = feature(slug).shot;
      if (!shot) continue;
      expect(await Bun.file(join(SITE_DIR, "public", "screenshots", shot.file)).exists()).toBe(
        true,
      );
      expect(await html(fileOf(featurePath("en", slug)))).toContain(
        `src="/screenshots/${shot.file}"`,
      );
    }
  });

  test("the feature pages keep to the wording rules in both languages", async () => {
    const hits: string[] = [];
    for (const locale of locales) {
      for (const path of [
        featurePath(locale),
        ...FEATURE_SLUGS.map((s) => featurePath(locale, s)),
      ]) {
        const scanned = withoutAllowed(await pageText(outDir, fileOf(path)));
        const banned = locale === "pt" ? [...BANNED_TERMS, ...BANNED_TERMS_PT] : BANNED_TERMS;
        for (const term of banned) if (term.test(scanned)) hits.push(`${path}: ${term}`);
        if (locale === "pt") {
          for (const marker of PT_BR_MARKERS)
            if (marker.test(scanned)) hits.push(`${path}: ${marker}`);
        }
        hits.push(...competitorNameHits(scanned, path).map((name) => `${path}: ${name}`));
      }
    }
    expect(hits).toEqual([]);
  });

  test("llms.txt lists the hub and every page in a Features section near the top", async () => {
    const llms = await readFile(join(outDir, "llms.txt"), "utf8");
    const sections = [...llms.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    expect(sections.indexOf("Features")).toBe(1);
    for (const locale of locales) {
      for (const path of [
        featurePath(locale),
        ...FEATURE_SLUGS.map((s) => featurePath(locale, s)),
      ]) {
        expect(llms).toContain(`(https://openvalens.com${markdownPath(path)})`);
      }
    }
    const full = await readFile(join(outDir, "llms-full.txt"), "utf8");
    expect(full).toContain(`Source: https://openvalens.com${featurePath("en", "labs")} `);
  });
});

describe("site navigation", () => {
  test("every page has the same short header menu, with its section marked", async () => {
    const pages = await builtPages(outDir);
    for (const page of pages) {
      const nav =
        /<header class="wrap site-header">[\s\S]*?<nav aria-label="Site">([\s\S]*?)<\/nav>/.exec(
          page.html,
        )?.[1];
      const labels = [...(nav ?? "").matchAll(/<a [^>]*>\s*([^<]*?)\s*<\/a>/g)].map((m) => m[1]);
      // The pt-PT pages show the same menu in Portuguese (#595).
      expect({ page: page.file, labels }).toEqual({
        page: page.file,
        labels: headerLinks(`/${page.file}`).map((link) => link.label),
      });
    }
    expect(headerLinks("/pt/about.html").map((link) => link.label)).toEqual([
      "Funcionalidades",
      "Dispositivos",
      "Aprender",
      "Aplicações de IA",
      "Preços",
    ]);
    expect(await html("pt/devices/garmin.html")).toContain(
      '<a href="/pt/devices" aria-current="page">',
    );
    expect(await html("pt.html")).toContain('<a href="#pricing">');
    expect(HEADER_LINKS.length).toBeLessThanOrEqual(7);
    const garmin = await html("devices/garmin.html");
    expect(garmin).toContain('<a href="/devices" aria-current="page">');
    // Pricing is an anchor of the home page: in-page there, /#pricing elsewhere.
    expect(await html()).toContain('<a href="#pricing">');
    expect(garmin).toContain('<a href="/#pricing">');
    expect(await html()).toContain('id="pricing"');
    // Features is the /features hub (#621), on every page, the home page included.
    expect(await html()).toContain('<a href="/features">');
    expect(garmin).toContain('<a href="/features">');
    expect(await html("pt/about.html")).toContain('<a href="/pt/features">');
    // Self-hosting, the export guides and the source left the header for the footer (#616).
    for (const href of ["/self-hosting", "/export", GITHUB_URL]) {
      expect(HEADER_LINKS.map((link) => link.href)).not.toContain(href);
      expect(FOOTER_LINKS.map((link) => link.href)).toContain(href);
    }
  });

  test("device, comparison, AI and Learn pages offer Cloud sign-up in the page body", async () => {
    const sections = ["devices", "compare", "ai-apps", "learn"] as const;
    const pages = await builtPages(outDir);
    for (const section of sections) {
      const family = pages.filter(({ file }) =>
        new RegExp(`^(pt/)?${section}(/|\\.html$)`).test(file),
      );
      expect(family.length).toBeGreaterThan(0);
      for (const page of family) {
        const main = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(page.html)?.[1];
        expect(main, page.file).toContain(
          `href="${signupUrl(section, localeOfRoute(page.path)).replace("&", "&amp;")}"`,
        );
        expect(main, page.file).toContain("OpenValens Cloud");
      }
    }
  });

  test("every header has Sign in and Start free trial beside the menu (#616)", async () => {
    for (const page of await builtPages(outDir)) {
      const header = /<header class="wrap site-header">([\s\S]*?)<\/header>/.exec(page.html)?.[1];
      expect({
        page: page.file,
        signIn: header?.includes(`href="${APP_URL}/login?src=site-header"`),
      }).toEqual({
        page: page.file,
        signIn: true,
      });
      expect({
        page: page.file,
        trial: header?.includes(
          `href="${signupUrl("header", localeOfRoute(page.path)).replace("&", "&amp;")}"`,
        ),
      }).toEqual({
        page: page.file,
        trial: true,
      });
    }
    const pt = await html("pt.html");
    expect(pt).toContain(">Iniciar sessão</a>");
    expect(pt).toContain(">Experimentar grátis</a>");
  });

  test("every footer lists the site's sections and legal pages", async () => {
    expect(footerLinks("en")).toEqual([...FOOTER_LINKS]);
    for (const page of (await builtPages(outDir)).filter((built) => built.path !== "/404")) {
      const footer = page.html.slice(page.html.lastIndexOf("<footer"));
      for (const link of footerLinks(localeOfRoute(page.path))) {
        const linked = footer.includes(`href="${link.href}"`);
        expect({ page: page.file, href: link.href, linked }).toEqual({
          page: page.file,
          href: link.href,
          linked: true,
        });
      }
    }
  });

  test("the home page links the self-hosting and AI-app pages, not GitHub's copies (#587, #588)", async () => {
    const home = await html();
    for (const href of ["/self-hosting", "/ai-apps"]) {
      expect(home).toContain(`href="${href}"`);
    }
    expect(home).not.toContain('href="#install"');
    expect(home).not.toContain(`href="${GITHUB_URL}/tree/main/docs/self-hosting"`);
    expect(home).not.toContain(`href="${GITHUB_URL}/blob/main/docs/self-hosting/install.md"`);
  });
});

describe("llms.txt and Markdown copies (#594)", () => {
  const llms = () => readFile(join(outDir, "llms.txt"), "utf8");

  test("llms.txt: the name, docs/brand.md's one-liner, a paragraph, then the sections", async () => {
    const text = await llms();
    const brand = await readFile(join(REPO_ROOT, "docs", "brand.md"), "utf8");
    const lines = text.split("\n");
    expect(lines[0]).toBe("# OpenValens");
    expect(lines[2]).toBe(`> ${brandText(brand, "one-liner")}`);
    expect(lines[4]).toBe(LLMS_ABOUT);
    const sections = [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    expect(sections).toEqual([...LLMS_SECTIONS.map((section) => section.title), "Optional"]);
    for (const line of lines.filter((candidate) => candidate.startsWith("- "))) {
      expect(line).toMatch(/^- \[[^\]]+\]\([^)\s]+\)(: \S.*)?$/);
    }
  });

  test("llms.txt links the Markdown copies of the pages #594 names, each one built", async () => {
    const text = await llms();
    const urls = [...text.matchAll(/\]\((https:\/\/openvalens\.com[^)]*)\)/g)].map((m) => m[1]!);
    for (const path of [
      "/index.md",
      "/about.md",
      "/editorial-policy.md",
      "/changelog.md",
      "/devices.md",
      "/devices/garmin.md",
      "/ai-apps.md",
      "/ai-apps/mcp.md",
      "/ai-apps/claude.md",
      "/self-hosting.md",
      "/self-hosting/install.md",
      "/compare.md",
      "/compare/garmin-connect.md",
      "/export.md",
      "/export/garmin.md",
      "/templates/blood-test-tracker.md",
      "/privacy.md",
      "/terms.md",
      "/subprocessors.md",
    ]) {
      expect(urls).toContain(`https://openvalens.com${path}`);
    }
    expect(urls).toContain("https://openvalens.com/#pricing");
    expect(text).toContain("(https://app.openvalens.com/api/mcp)");
    for (const url of urls) {
      const file = new URL(url).pathname;
      if (file === "/") continue;
      const built = await Bun.file(join(outDir, file)).exists();
      expect({ url, built }).toEqual({ url, built: true });
    }
    // Kept out of search, so out of llms.txt: the Gadgetbridge page and the 404 page.
    expect(text).not.toContain("/compare/gadgetbridge");
    expect(text).not.toContain("/404");
  });

  test("a listed page that is not built fails the build", () => {
    const page = { title: "Home", description: "d", links: [], ids: ["pricing"] };
    const { problems } = buildLlmsTxt(new Map([["/", page]]), "one", "about");
    expect(problems).toContain("llms.txt links /about, which is not built (or not indexable)");
    expect(problems).toContain("llms.txt lists the pages under /devices, and none is built");
    const noPricing = buildLlmsTxt(new Map([["/", { ...page, ids: [] }]]), "one", "about");
    expect(noPricing.problems).toContain("llms.txt links /#pricing, but / has no #pricing");
  });

  test("every indexable page names its Markdown copy, and the copy is built from it", async () => {
    let copies = 0;
    for (const page of await builtPages(outDir)) {
      const alternate = markdownAlternateOf(page.html);
      if (!isIndexable(page)) {
        expect({ page: page.file, alternate }).toEqual({ page: page.file, alternate: undefined });
        continue;
      }
      expect({ page: page.file, alternate }).toEqual({
        page: page.file,
        alternate: markdownPath(page.path),
      });
      const markdown = await readFile(join(outDir, alternate!), "utf8");
      expect(markdown).toBe(pageMarkdown(page.html, page.path));
      copies++;
    }
    expect(copies).toBeGreaterThan(100);
  });

  test("a copy says what its page says: the same words, nothing added", async () => {
    const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    for (const page of (await builtPages(outDir)).filter(isIndexable)) {
      const main = /<main\b[\s\S]*?<\/main>/.exec(page.html)![0];
      const shown = words(visibleText(main));
      const markdown = await readFile(join(outDir, markdownPath(page.path)), "utf8");
      // Link and image URLs are the page's own hrefs, an image's text its alt text, "1."
      // the Markdown of an <ol> and "```bash" a code block's language class.
      const copy = words(
        markdown
          .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
          .replace(/\]\([^)]*\)/g, "]")
          .replace(/<https?:[^>]+>/g, " ")
          .replace(/^\s*\d+\.\s/gm, " ")
          .replace(/^(\s*)```\S+$/gm, "$1```"),
      );
      const shownSet = new Set(shown);
      const added = [...new Set(copy)].filter((word) => !shownSet.has(word));
      expect({ page: page.file, added }).toEqual({ page: page.file, added: [] });
      // Only the breadcrumb trail and decorative marks are left out.
      const kept = copy.length / shown.length;
      expect({ page: page.file, mostKept: kept > 0.9 }).toEqual({
        page: page.file,
        mostKept: true,
      });
    }
  });

  test("llms-full.txt holds the guide and reference pages, not the legal ones", async () => {
    const full = await readFile(join(outDir, "llms-full.txt"), "utf8");
    for (const path of [
      "/ai-apps/mcp",
      "/self-hosting/install",
      "/export/garmin",
      "/templates/blood-test-tracker",
    ]) {
      expect(full).toContain(`Source: https://openvalens.com${path} `);
      expect(full).toContain(await readFile(join(outDir, markdownPath(path)), "utf8"));
    }
    for (const path of [
      "/privacy",
      "/terms",
      "/subprocessors",
      "/compare/zepp",
      "/devices/garmin",
    ]) {
      expect(full).not.toContain(`Source: https://openvalens.com${path} `);
    }
  });

  test("the sitemap lists pages only, never the .md copies or the .txt files", async () => {
    const sitemap = await readFile(join(outDir, "sitemap.xml"), "utf8");
    expect(sitemap).not.toMatch(/<loc>[^<]*\.(md|txt)<\/loc>/);
  });

  test("robots.txt names llms.txt in a comment, not a directive", async () => {
    const robots = await readFile(join(outDir, "robots.txt"), "utf8");
    expect(robots).toContain("\n# llms.txt: https://openvalens.com/llms.txt\n");
    expect(robots).not.toMatch(/^llms/im);
  });

  test("the MCP Registry key is built as one line", async () => {
    const key = await readFile(join(outDir, ".well-known", "mcp-registry-auth"), "utf8");
    expect(key).toBe(`${MCP_REGISTRY_AUTH}\n`);
  });
});

/** The public key line the MCP Registry fetches for the com.openvalens namespace (#592). */
const MCP_REGISTRY_AUTH = "v=MCPv1; k=ed25519; p=u+FXw27+SU6/pxBmQNmRkHTEUeGGKD/DdlGxsfbeR8E=";

/** The image's nginx, read from the Dockerfile so the test runs the same version. */
const NGINX_IMAGE = /^FROM (nginx:\S+) AS runner$/m.exec(
  await readFile(join(SITE_DIR, "Dockerfile"), "utf8"),
)![1]!;

/**
 * The built site behind the real nginx config, in the image's nginx, so the
 * rewrites are tested as they run (Wonder Money's silently returned 404 until a
 * test caught them). Needs Docker; CI has it, so there it never skips.
 */
const hasDocker = Bun.spawnSync(["docker", "info"], { stdout: "ignore", stderr: "ignore" }).success;
if (!hasDocker && process.env.CI) throw new Error("the nginx tests need Docker on CI");

describe.skipIf(!hasDocker)("nginx serves the agent files (#592, #594)", () => {
  let container = "";
  let base = "";

  beforeAll(async () => {
    const confDir = await mkdtemp(join(tmpdir(), "openvalens-nginx-"));
    // mkdtemp makes 0700 directories: on Linux, nginx's worker (uid 101)
    // could not enter the mounted site and answered 403.
    await Promise.all([chmod(outDir, 0o755), chmod(confDir, 0o755)]);
    // The Dockerfile's awk step: `_headers` → nginx add_header lines.
    const headers = (await readFile(join(outDir, "_headers"), "utf8"))
      .split("\n")
      .filter((line) => /^ {2}[A-Za-z-]+: /.test(line))
      .map((line) => {
        const [name, ...rest] = line.trim().split(": ");
        return `add_header ${name} "${rest.join(": ").replaceAll('"', '\\"')}" always;`;
      });
    await Bun.write(join(confDir, "security-headers.conf"), `${headers.join("\n")}\n`);
    const run = Bun.spawnSync([
      "docker",
      "run",
      "-d",
      "--rm",
      "-p",
      "127.0.0.1::80",
      "-e",
      "SITE_APP_URL=https://app.openvalens.com",
      "-e",
      "NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1",
      "-v",
      `${outDir}:/usr/share/nginx/html:ro`,
      "-v",
      `${join(SITE_DIR, "deploy", "default.conf.template")}:/etc/nginx/templates/default.conf.template:ro`,
      "-v",
      `${join(confDir, "security-headers.conf")}:/etc/nginx/site-security-headers.conf:ro`,
      NGINX_IMAGE,
    ]);
    if (!run.success) throw new Error(`docker run failed: ${run.stderr.toString()}`);
    container = run.stdout.toString().trim();
    const port = Bun.spawnSync(["docker", "port", container, "80/tcp"])
      .stdout.toString()
      .trim()
      .split(":")
      .at(-1);
    base = `http://127.0.0.1:${port}`;
    for (let attempt = 0; attempt < 150; attempt++) {
      try {
        if ((await fetch(`${base}/robots.txt`)).ok) return;
      } catch {
        // not listening yet
      }
      await Bun.sleep(100);
    }
    const logs = Bun.spawnSync(["docker", "logs", container]);
    throw new Error(`nginx did not start:\n${logs.stdout}${logs.stderr}`);
  }, 180_000);

  afterAll(() => {
    if (container) Bun.spawnSync(["docker", "rm", "-f", container]);
  });

  const get = (path: string, accept?: string) =>
    fetch(`${base}${path}`, {
      redirect: "manual",
      headers: { Host: "openvalens.test", ...(accept ? { Accept: accept } : {}) },
    });
  const built = (file: string) => readFile(join(outDir, file), "utf8");

  test("the viewer's worker may not connect anywhere; other bundles keep the site's policy", async () => {
    const bundles = await readdir(join(outDir, "_astro"));
    const worker = bundles.find((name) => name.startsWith("worker-"));
    const other = bundles.find((name) => name.startsWith("Analytics"));
    expect({ worker: Boolean(worker), other: Boolean(other) }).toEqual({
      worker: true,
      other: true,
    });
    const strict = await get(`/_astro/${worker}`);
    expect(strict.status).toBe(200);
    expect(strict.headers.get("content-security-policy")).toEndWith("connect-src 'none'");
    expect(strict.headers.get("cache-control")).toContain("immutable");
    const usual = await get(`/_astro/${other}`);
    expect(usual.headers.get("content-security-policy")).not.toContain("connect-src 'none'");
  });

  test("/relay passes on event delivery only", async () => {
    // GET is refused before anything is sent upstream.
    expect((await get("/relay/e/")).status).toBe(403);
    for (const path of ["/relay/array/x/config", "/relay/api/projects", "/relay/static/array.js"]) {
      expect({ path, status: (await get(path)).status }).toEqual({ path, status: 404 });
    }
  });

  test("/llms.txt and /llms-full.txt are plain text", async () => {
    for (const file of ["llms.txt", "llms-full.txt"]) {
      const response = await get(`/${file}`);
      expect({ file, status: response.status }).toEqual({ file, status: 200 });
      expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
      expect(await response.text()).toBe(await built(file));
    }
  });

  test("a .md copy is text/markdown, with the HTML page as its canonical URL", async () => {
    for (const [path, canonical] of [
      ["/devices.md", "/devices"],
      ["/self-hosting/install.md", "/self-hosting/install"],
      ["/index.md", "/"],
    ] as const) {
      const response = await get(path);
      expect({ path, status: response.status }).toEqual({ path, status: 200 });
      expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(response.headers.get("link")).toBe(
        `<https://openvalens.test${canonical}>; rel="canonical"`,
      );
      expect(response.headers.get("content-security-policy")).toBeTruthy();
      expect(await response.text()).toBe(await built(path.slice(1)));
    }
    expect((await get("/nope.md")).status).toBe(404);
  });

  test("Accept: text/markdown on a page URL gets its copy; other requests get the HTML", async () => {
    for (const [path, file] of [
      ["/devices", "devices.md"],
      ["/ai-apps/mcp", "ai-apps/mcp.md"],
      ["/", "index.md"],
    ] as const) {
      const markdown = await get(path, "text/markdown, text/html;q=0.9");
      expect({ path, status: markdown.status }).toEqual({ path, status: 200 });
      expect(markdown.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(markdown.headers.get("vary")).toContain("Accept");
      expect(await markdown.text()).toBe(await built(file));
      const page = await get(path, "text/html");
      expect({ path, type: page.headers.get("content-type") }).toEqual({
        path,
        type: "text/html; charset=utf-8",
      });
      expect(page.headers.get("vary")).toContain("Accept");
    }
    // A file with no copy is served as itself; an unknown page is still a 404.
    const robots = await get("/robots.txt", "text/markdown");
    expect(robots.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect((await get("/nope", "text/markdown")).status).toBe(404);
  });

  test("/.well-known/mcp-registry-auth is the key, as plain text, with no redirect", async () => {
    for (const accept of [undefined, "text/plain", "text/markdown"]) {
      const response = await get("/.well-known/mcp-registry-auth", accept);
      expect({ accept, status: response.status }).toEqual({ accept, status: 200 });
      expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
      expect((await response.text()).trim()).toBe(MCP_REGISTRY_AUTH);
    }
    // The API's discovery documents still go to the app.
    expect((await get("/.well-known/openvalens")).status).toBe(301);
  });

  test("the templates' downloads are attachments with their media types (#622)", async () => {
    for (const spec of TEMPLATE_SPECS) {
      for (const locale of ["en", "pt"] as const) {
        for (const download of templateDownloads(spec, locale)) {
          const response = await get(download.path);
          const label = { path: download.path };
          expect({ ...label, status: response.status }).toEqual({ ...label, status: 200 });
          expect({ ...label, type: response.headers.get("content-type") }).toEqual({
            ...label,
            type: download.contentType,
          });
          expect(response.headers.get("content-disposition")).toBe("attachment");
          expect(response.headers.get("content-security-policy")).toBeTruthy();
          const body = new Uint8Array(await response.arrayBuffer());
          expect(Bun.deepEquals(body, downloadBody(spec, locale, download.format))).toBe(true);
        }
      }
    }
    expect((await get("/templates/nope.xlsx")).status).toBe(404);
  });
});
