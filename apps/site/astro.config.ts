/**
 * The landing site (openvalens.com): static HTML, pre-rendered by Astro, with
 * React islands only where a page needs one (#576). Nothing is fetched from
 * another origin, and the CSP has no `'unsafe-inline'`: Astro puts the hashes
 * of what it inlines in each page's CSP `<meta>`.
 *
 * After the build, `siteFiles` writes `sitemap.xml` and `_headers` and runs
 * the audit and the JSON-LD checks (`scripts/postbuild.ts`); a finding fails
 * the build.
 */
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import type { AstroIntegration } from "astro";

import { postbuild } from "./scripts/postbuild";
import { docsMarkdownPlugin } from "./src/lib/docs-markdown";
import { CSP_DIRECTIVES, SITE_URL } from "./src/lib/site";

/** The repository root, for pages that read files at build time (the release notes). */
const REPO_ROOT = join(import.meta.dirname, "..", "..");

/**
 * Adds the step that rewrites the links of the guides rendered from `docs/`
 * (#587, #588) to Astro's default Markdown processor (Sätteri), whose options
 * integrations may extend in place.
 */
function docsMarkdown(): AstroIntegration {
  return {
    name: "openvalens-docs-markdown",
    hooks: {
      "astro:config:setup": ({ config }) => {
        const processor = config.markdown.processor as
          | { name: string; options: { mdastPlugins: unknown[] } }
          | undefined;
        if (processor?.name !== "satteri") {
          throw new Error("the docs pages need Astro's default Markdown processor (Sätteri)");
        }
        processor.options.mdastPlugins.push(docsMarkdownPlugin);
      },
    },
  };
}

function siteFiles(): AstroIntegration {
  return {
    name: "openvalens-site-files",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const { findings, sitemap, jsonLdBlocks } = await postbuild(fileURLToPath(dir));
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
  markdown: { syntaxHighlight: "prism" },
  integrations: [react(), docsMarkdown(), siteFiles()],
  vite: {
    // Bundled pages lose their own location, so file reads go through this.
    define: { __REPO_ROOT__: JSON.stringify(REPO_ROOT) },
  },
  devToolbar: { enabled: false },
});
