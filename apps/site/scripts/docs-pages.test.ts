/**
 * The pages rendered from `docs/` and the MCP reference (#587, #588): every
 * document has its page, links between them resolve (anchors included), the
 * MCP reference agrees with the generated tool catalog and with the server's
 * constants, and the self-hosting page states only what the docs and the
 * repository say.
 *
 * Builds the site once into a temporary directory, as `build.test.ts` does.
 * The wording rules, the audit and the JSON-LD checks run over these pages in
 * the build itself and in `build.test.ts`.
 */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { WIKI_PAGES } from "../../../scripts/build-wiki";
import { readReleases } from "../src/lib/changelog";
import {
  DOC_SECTIONS,
  type DocSectionName,
  DocLinkError,
  docDescription,
  docFiles,
  docPath,
  docRoutes,
  docTitle,
  rewriteDocLink,
} from "../src/lib/docs";
import { fileLastmod } from "../src/lib/lastmod";
import {
  accessLabel,
  MCP_LIMITS,
  MCP_SCOPES,
  MCP_TOOLS,
  SCOPE_LABELS,
} from "../src/lib/mcpReference";
import {
  imageArchitectures,
  INSTALL_COMMAND,
  postgresMajor,
  readmeGuides,
  UPGRADE_COMMAND,
} from "../src/lib/selfHosting";
import { GITHUB_URL } from "../src/lib/site";
import { builtPages, jsonLdBlocks, visibleText, type BuiltPage } from "./postbuild";

const SITE_DIR = join(import.meta.dir, "..");
const REPO_ROOT = join(SITE_DIR, "..", "..");
const BUILD_CLOCK = new Date("2099-06-15T12:00:00Z");

let outDir: string;
let pages: Map<string, BuiltPage>;

beforeAll(async () => {
  outDir = await mkdtemp(join(tmpdir(), "openvalens-site-docs-"));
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
  pages = new Map((await builtPages(outDir)).map((page) => [page.path, page]));
}, 120_000);

afterAll(async () => {
  await rm(outDir, { recursive: true, force: true });
});

function page(path: string): BuiltPage {
  const built = pages.get(path);
  if (!built) throw new Error(`no built page at ${path}`);
  return built;
}

function readRepo(file: string): string {
  return readFileSync(join(REPO_ROOT, file), "utf8");
}

/** The `<main>` of a page, so header and footer links don't count. */
function mainOf(html: string): string {
  return /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? "";
}

const SECTIONS = Object.keys(DOC_SECTIONS) as DocSectionName[];

describe("pages rendered from docs/", () => {
  test("every document has its page, with its title, dates and breadcrumbs", () => {
    for (const section of SECTIONS) {
      const files = docFiles(section);
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) {
        const source = `${DOC_SECTIONS[section].dir}/${file}`;
        const built = page(docPath(section, file));
        const markdown = readRepo(source);
        const text = visibleText(mainOf(built.html));
        if (!(section === "selfHosting" && file === "README.md")) {
          expect(text).toContain(docTitle(markdown));
          const updated = fileLastmod(source);
          expect(built.html).toContain(`<time datetime="${updated}">`);
          // The document's own title and "Applies to … Last updated" line are dropped.
          expect(mainOf(built.html).match(/<h1\b/g)?.length).toBe(1);
          expect(text).not.toContain("Applies to:");
        }
        const crumbs = jsonLdBlocks(built.html)
          .map((json) => JSON.parse(json) as { "@type": string })
          .filter((block) => block["@type"] === "BreadcrumbList");
        expect(crumbs).toHaveLength(1);
        expect(built.html).toContain('<nav class="breadcrumbs" aria-label="Breadcrumb">');
      }
    }
  });

  test("the per-app pages live at the URLs the issue names", () => {
    for (const path of [
      "/ai-apps",
      "/ai-apps/claude",
      "/ai-apps/chatgpt",
      "/ai-apps/claude-code",
      "/ai-apps/claude-desktop",
      "/ai-apps/cursor",
      "/ai-apps/local-model",
      "/ai-apps/mcp",
      "/self-hosting",
      "/self-hosting/install",
    ]) {
      expect(pages.has(path)).toBe(true);
    }
  });

  test("links on these pages resolve, anchors included, and point at GitHub otherwise", () => {
    const problems: string[] = [];
    for (const built of pages.values()) {
      if (!/^\/(ai-apps|self-hosting)(\/|$)/.test(built.path)) continue;
      for (const [, href] of mainOf(built.html).matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
        const target = href!.replaceAll("&amp;", "&");
        if (/^https?:/.test(target)) {
          // Repository links go to the main branch on GitHub, never a relative path.
          if (target.startsWith(GITHUB_URL) && /\.md(#|$)/.test(target)) {
            const file = target.replace(/^.*\/(blob|tree)\/main\//, "").replace(/#.*$/, "");
            if (!existsSync(join(REPO_ROOT, decodeURIComponent(file)))) {
              problems.push(`${built.path}: ${target} names a missing file`);
            }
          }
          continue;
        }
        if (target.startsWith("mailto:")) continue;
        if (!target.startsWith("/") && !target.startsWith("#")) {
          problems.push(`${built.path}: relative link ${target}`);
          continue;
        }
        const [path, anchor] = target.split("#");
        const destination = path ? pages.get(path) : built;
        if (!destination) {
          problems.push(`${built.path}: ${target} is not a built page`);
          continue;
        }
        if (anchor && !destination.html.includes(`id="${anchor}"`)) {
          problems.push(`${built.path}: ${target} has no #${anchor} on ${destination.path}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  test("rewriteDocLink maps documents to pages and the rest of the repository to GitHub", () => {
    const routes = docRoutes();
    const from = "docs/help/ai-apps/README.md";
    expect(rewriteDocLink("claude-ai.md#steps", from, routes)).toBe("/ai-apps/claude#steps");
    expect(rewriteDocLink("guides/garmin-claude.md", from, routes)).toBe(
      "/ai-apps/guides/garmin-claude",
    );
    expect(rewriteDocLink("../../ai-apps.md", from, routes)).toBe(
      `${GITHUB_URL}/blob/main/docs/ai-apps.md`,
    );
    expect(rewriteDocLink("../../self-hosting/README.md", from, routes)).toBe("/self-hosting");
    expect(rewriteDocLink("../../reference", from, routes)).toBe(
      `${GITHUB_URL}/tree/main/docs/reference`,
    );
    expect(rewriteDocLink("https://example.org/x", from, routes)).toBe("https://example.org/x");
    expect(rewriteDocLink("#revoke", from, routes)).toBe("#revoke");
    expect(() => rewriteDocLink("missing.md", from, routes)).toThrow(DocLinkError);
  });

  test("docDescription takes whole sentences of the first paragraph", () => {
    const markdown =
      "# Title\n\n**Applies to:** OpenValens 1.3.0 · Last updated: 2026-10-31\n\nFirst sentence here. Second [one](x.md) with `code`.\n\n## Next";
    expect(docDescription(markdown)).toBe("First sentence here. Second one with code.");
    expect(docDescription(`# T\n\n${"Word ".repeat(30)}end. ${"More ".repeat(30)}end.`, 160)).toBe(
      `${"Word ".repeat(30)}end.`,
    );
  });
});

describe("device guides (#587)", () => {
  const guides = docFiles("aiAppGuides");

  test("there are at least four, each also a wiki page and listed in the AI-apps README", () => {
    expect(guides.length).toBeGreaterThanOrEqual(4);
    const wiki = new Set(WIKI_PAGES.map((entry) => entry.source));
    const readme = readRepo("docs/help/ai-apps/README.md");
    for (const file of guides) {
      expect(wiki.has(`docs/help/ai-apps/guides/${file}`)).toBe(true);
      expect(readme).toContain(`(guides/${file})`);
    }
  });

  test("each answers first, gives steps, scope limits, revoking and a labelled demo example", () => {
    for (const file of guides) {
      const markdown = readRepo(`docs/help/ai-apps/guides/${file}`);
      expect(markdown).toMatch(/^# .+\n\n\*\*In short:\*\*/);
      for (const heading of ["## What you need", "## Revoke access", "## Try it"]) {
        expect(markdown).toContain(heading);
      }
      expect(markdown).toMatch(/## What (Claude|ChatGPT) can and can't see/);
      expect(markdown).toContain("**cycle data** or **progress photos**");
      expect(markdown).toContain("**Example from the synthetic demo account.**");
      expect(markdown).toContain("https://app.openvalens.com/api/mcp");
      expect(markdown).toContain("once");
      expect(markdown).toMatch(/its own terms|terms and privacy policy apply/);
    }
  });
});

describe("MCP reference (/ai-apps/mcp)", () => {
  type Row = { name: string; title: string; access: string; scope: string; description: string };

  function rows(): Row[] {
    const html = page("/ai-apps/mcp").html;
    return [...html.matchAll(/<tr id="tool-[^"]+" data-tool="([^"]+)">([\s\S]*?)<\/tr>/g)].map(
      ([, name, body]) => {
        const field = (key: string) =>
          visibleText(new RegExp(`<td data-field="${key}">([\\s\\S]*?)</td>`).exec(body!)![1]!);
        return {
          name: name!,
          title: field("title"),
          access: field("access"),
          scope: field("scope"),
          description: field("description"),
        };
      },
    );
  }

  test("lists every tool of the catalog, in order, with its title, access, scope and description", () => {
    expect(rows()).toEqual(
      MCP_TOOLS.map((tool) => ({
        name: tool.name,
        title: tool.title,
        access: accessLabel(tool),
        scope: tool.scope,
        description: tool.description.replace(/\s+/g, " ").trim(),
      })),
    );
    expect(MCP_TOOLS).toEqual(
      (JSON.parse(readRepo("docs/reference/mcp-tools.json")) as { tools: typeof MCP_TOOLS }).tools,
    );
  });

  test("lists every scope, with the name the consent screen gives it", () => {
    const html = page("/ai-apps/mcp").html;
    const scopeRows = [...html.matchAll(/<tr id="scope-([^"]+)">/g)].map((match) => match[1]);
    expect(scopeRows).toEqual(MCP_SCOPES.map((scope) => scope.scope.replace(":", "-")));
    const screens =
      readRepo("apps/web/src/components/oauth-consent-view.tsx") +
      readRepo("packages/api/src/presenters/ai-apps.ts");
    for (const scope of MCP_SCOPES) {
      const label = SCOPE_LABELS[scope.scope];
      expect(label).toBeDefined();
      expect(screens).toContain(`\`${label}\``);
    }
  });

  test("the copied limits match the server's code", () => {
    const plugin = readRepo("packages/auth/src/mcp-oauth/plugin.ts");
    expect(plugin).toContain(`register: { window: 60, max: ${MCP_LIMITS.registrationsPerMinute} }`);
    expect(plugin).toContain(`authorize: { window: 60, max: ${MCP_LIMITS.authorizePerMinute} }`);
    const grants = readRepo("packages/mcp/src/grants.ts");
    expect(grants).toContain(`ABANDONED_OAUTH_CLIENT_HOURS = ${MCP_LIMITS.abandonedClientHours};`);
    expect(grants).toContain(`AI_APP_CALL_RETENTION_DAYS = ${MCP_LIMITS.usageRecordDays};`);
    expect(readRepo("packages/mcp/src/tools.ts")).toContain(
      `at most ${MCP_LIMITS.maxRangeDays} days`,
    );
  });

  test("states the endpoint, both sign-in methods and the limits", () => {
    const text = visibleText(page("/ai-apps/mcp").html);
    expect(text).toContain("https://app.openvalens.com/api/mcp");
    expect(text).toContain("https://<your server>/api/mcp");
    expect(text).toContain("Client ID Metadata Document");
    expect(text).toContain("dynamic client registration");
    expect(text).toContain(`Authorization: Bearer ${MCP_LIMITS.keyPrefix}`);
    expect(text).toContain(`${MCP_LIMITS.perGrantPerMinute} a minute`);
    expect(text).toContain(`${MCP_LIMITS.perMemberPerMinute} a minute`);
    expect(text).toContain("Cycle data and progress photos are never reachable");
    expect(readRepo("server.json")).toContain('"url": "https://app.openvalens.com/api/mcp"');
  });
});

describe("self-hosting page (#588)", () => {
  test("the install and upgrade commands are the guides' own", () => {
    expect(readRepo("docs/self-hosting/install.md")).toContain(INSTALL_COMMAND);
    expect(readRepo("docs/self-hosting/upgrading.md")).toContain(UPGRADE_COMMAND);
    const codes = (html: string) =>
      [...html.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)].map((match) =>
        match[1]!.replaceAll("&quot;", '"').replaceAll("&#39;", "'"),
      );
    expect(codes(page("/self-hosting").html)).toContain(INSTALL_COMMAND);
    // The home page keeps self-hosting to a short note that links here (#616).
    expect(codes(page("/").html)).not.toContain(INSTALL_COMMAND);
  });

  test("the facts strip shows the latest release, the image architectures and the guide count", () => {
    const text = visibleText(page("/self-hosting").html);
    const latest = readReleases()[0]!;
    expect(text).toContain(`Version ${latest.version}`);
    expect(text).toContain(
      imageArchitectures()
        .map((arch) => `linux/${arch}`)
        .join(" and "),
    );
    expect(text).toContain(`PostgreSQL ${postgresMajor()}`);
    expect(text).toContain(`${readmeGuides().length} guides`);
    expect(readmeGuides().length).toBe(docFiles("selfHosting").length - 1);
  });

  test("offers the self-hosted software at price 0 in JSON-LD", () => {
    const blocks = jsonLdBlocks(page("/self-hosting").html).map(
      (json) => JSON.parse(json) as Record<string, unknown>,
    );
    const app = blocks.find((block) => block["@type"] === "SoftwareApplication");
    expect(app?.offers).toMatchObject({ "@type": "Offer", price: "0", priceCurrency: "EUR" });
  });

  test("its Cloud and self-host table compares the server, the records and the price", () => {
    const table = (html: string) => {
      const markup =
        /<table class="compare" aria-labelledby="compare-title">[\s\S]*?<\/table>/.exec(
          html,
        )?.[0] ?? "";
      return [...markup.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((row) =>
        [...row[1]!.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((cell) =>
          visibleText(cell[1]!),
        ),
      );
    };
    const rows = table(page("/self-hosting").html);
    expect(rows.length).toBeGreaterThan(5);
    const text = rows.flat().join(" ");
    for (const fact of [
      "Who runs the server",
      "Where your records live",
      "In the EU, with our hosting provider in Germany",
      "The software is free; you pay for your own hosting",
    ]) {
      expect(text).toContain(fact);
    }
    // The home page no longer repeats the table (#616).
    expect(table(page("/").html)).toEqual([]);
  });
});
