/**
 * The landing site (openvalens.com): static HTML, pre-rendered by Astro, with
 * React islands only where a page needs one (#576). Nothing is fetched from
 * another origin, and the CSP has no `'unsafe-inline'`: Astro puts the hashes
 * of what it inlines in each page's CSP `<meta>`.
 *
 * After the build, `siteFiles` writes `sitemap.xml` and `_headers` and runs
 * the audit and the JSON-LD checks (`scripts/postbuild.ts`); a finding fails
 * the build. Before the build, the `/compare` research is checked for stale
 * claims (`src/lib/comparisonResearch.ts`, #589).
 */
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { satteri } from "@astrojs/markdown-satteri";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import type { AstroIntegration } from "astro";

import { postbuild } from "./scripts/postbuild";
import { answerActionsPlugin, learnPricesPlugin } from "./src/lib/answer-actions";
import { docsMarkdownPlugin } from "./src/lib/docs-markdown";
import { helpPagesMdastPlugin, helpTablesHastPlugin } from "./src/lib/helpMarkdown";
import {
  CLAIM_FAIL_DAYS,
  CLAIM_WARN_DAYS,
  claimsToday,
  readAllResearch,
  staleClaims,
} from "./src/lib/comparisonResearch";
import { CSP_DIRECTIVES, SITE_URL } from "./src/lib/site";

/** The repository root, for pages that read files at build time (the release notes). */
const REPO_ROOT = join(import.meta.dirname, "..", "..");

function siteFiles(): AstroIntegration {
  return {
    name: "openvalens-site-files",
    hooks: {
      // The /compare claims (#589): a quarter's re-check is due at 120 days,
      // and past 180 the pages would state facts nobody has checked.
      "astro:build:start": ({ logger }) => {
        const stale = staleClaims(readAllResearch(REPO_ROOT).values(), claimsToday());
        for (const { file, checked, days, level } of stale) {
          const message = `${file}: claims checked ${checked}, ${days} days ago; re-check them and update \`checked\``;
          if (level === "warn") {
            logger.warn(`${message} (the build fails after ${CLAIM_FAIL_DAYS} days)`);
          } else {
            logger.error(message);
          }
        }
        if (stale.some(({ level }) => level === "fail")) {
          throw new Error(
            `Comparison claims older than ${CLAIM_FAIL_DAYS} days (warned from ${CLAIM_WARN_DAYS}): see docs/research/comparisons/README.md`,
          );
        }
      },
      "astro:build:done": async ({ dir, logger }) => {
        const { findings, sitemap, jsonLdBlocks } = await postbuild(fileURLToPath(dir), REPO_ROOT);
        if (findings.length > 0) {
          for (const { file, problem } of findings) logger.error(`${file}: ${problem}`);
          throw new Error(`The site failed its checks (${findings.length} findings)`);
        }
        logger.info(
          `sitemap.xml lists ${sitemap.length} pages; ${jsonLdBlocks} JSON-LD blocks checked; no third-party requests`,
        );
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "never",
  // `devices.html` for /devices: nginx serves `$uri.html`, so URLs have no
  // trailing slash and no `.html`.
  build: { format: "file", inlineStylesheets: "never" },
  // Keep the HTML's own whitespace: the copy relies on it (`<strong>x</strong> y`),
  // and Astro 7's default JSX whitespace rules would drop it.
  compressHTML: false,
  i18n: {
    locales: ["en", { path: "pt", codes: ["pt-PT", "pt"] }],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },
  security: {
    csp: {
      directives: [...CSP_DIRECTIVES],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'"] },
    },
  },
  // Shiki highlights with inline styles, which the CSP refuses; Prism uses classes.
  markdown: {
    syntaxHighlight: "prism",
    // Pages rendered from docs/: the AI-app and self-hosting guides (#587, #588)
    // and the help pages in docs/help (#590). Site links, no Markdown H1,
    // scrolling tables. Each plugin returns nothing for files outside its folders.
    processor: satteri({
      mdastPlugins: [docsMarkdownPlugin, helpPagesMdastPlugin, learnPricesPlugin],
      hastPlugins: [helpTablesHastPlugin, answerActionsPlugin],
    }),
  },
  integrations: [react(), siteFiles()],
  vite: {
    // Bundled pages lose their own location, so file reads go through this.
    define: { __REPO_ROOT__: JSON.stringify(REPO_ROOT) },
    // The health export viewer's worker (#596) loads its SQLite reader with
    // a dynamic import, which needs module workers.
    worker: { format: "es" },
  },
  devToolbar: { enabled: false },
});
