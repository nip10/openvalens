/**
 * `/llms.txt` and `/llms-full.txt` (llmstxt.org, #594), built after the site
 * from the pages that were actually built, so a page is listed exactly when it
 * exists (a port of Wonder Money's `llmsTxt.ts`).
 *
 * llms.txt does not drive AI search citations. Coding agents (Claude Code,
 * Cursor) and some assistants read it when someone points them at the site,
 * and developers and self-hosters are a core audience, so it lists the pages
 * they need: each link is the page's Markdown copy (`pageMarkdown.ts`), with
 * the page's own title and meta description. `/llms-full.txt` is the plain
 * Markdown of the guide and reference pages in one file.
 */
import { CALCULATORS, calculatorPath } from "./calculators";
import { CLOUD_MCP_URL } from "./mcpReference";
import { markdownPath } from "./pageMarkdown";
import { CLOUD_PRICES, CLOUD_SIGNUP_URL, GITHUB_URL, SITE_URL } from "./site";

/** What the files need from a built, indexable page. */
export type LlmsPage = {
  /** The `<title>`, without the " · OpenValens" suffix. */
  title: string;
  /** The meta description. */
  description: string;
  /** The site paths `<main>` links to, in page order (for the order of a section's pages). */
  links: readonly string[];
  /** The page's element ids, for links to a part of it (`/#pricing`). */
  ids: readonly string[];
};

type Entry =
  /** One page, by path. */
  | { page: string }
  /** The pages one level under `prefix`, in the order the page `orderedBy` links them. */
  | { childrenOf: string; orderedBy?: string }
  /**
   * Every page under `prefix`, at any depth, by path: each `/learn` category hub
   * followed by its articles (#617).
   */
  | { under: string }
  /** A link that is not a page of this site (or a part of one). */
  | { title: string; url: string; description: string; mustExist?: string };

type Section = { title: string; entries: readonly Entry[] };

const PRICING = `${CLOUD_PRICES.monthly.label} or ${CLOUD_PRICES.yearly.label}, VAT included`;

/** The sections and what each lists. Everything in a listed path must be built. */
export const LLMS_SECTIONS: readonly Section[] = [
  {
    title: "Product",
    entries: [
      { page: "/" },
      {
        title: "Start a free trial of OpenValens Cloud",
        url: CLOUD_SIGNUP_URL,
        description: "Hosted in the EU. 30 days free with no card.",
      },
      {
        title: "Pricing",
        url: `${SITE_URL}/#pricing`,
        description: `OpenValens Cloud costs ${PRICING}, after a free trial; self-hosting is free.`,
        mustExist: "/#pricing",
      },
      { page: "/about" },
      { page: "/editorial-policy" },
      { page: "/changelog" },
      { page: "/support" },
    ],
  },
  // What the app does, page by page (#621): what AI answers about OpenValens quote.
  { title: "Features", entries: [{ page: "/features" }, { childrenOf: "/features" }] },
  { title: "Devices", entries: [{ page: "/devices" }, { childrenOf: "/devices" }] },
  {
    title: "AI apps and MCP",
    entries: [
      { page: "/ai-apps" },
      { page: "/ai-apps/mcp" },
      {
        title: "MCP server (OpenValens Cloud)",
        url: CLOUD_MCP_URL,
        description:
          "The Streamable HTTP endpoint to add as a connector; OAuth 2.1 or a personal key. A self-hosted server has its own at /api/mcp.",
      },
      { childrenOf: "/ai-apps" },
      { childrenOf: "/ai-apps/guides", orderedBy: "/ai-apps" },
    ],
  },
  { title: "Learn", entries: [{ page: "/learn" }, { under: "/learn" }] },
  { title: "Self-hosting", entries: [{ page: "/self-hosting" }, { childrenOf: "/self-hosting" }] },
  { title: "Compare", entries: [{ page: "/compare" }, { childrenOf: "/compare" }] },
  {
    title: "Export guides and templates",
    entries: [
      { page: "/export" },
      { childrenOf: "/export" },
      // The templates hub and its pages (#622), in the hub's order.
      { page: "/templates" },
      { childrenOf: "/templates", orderedBy: "/templates" },
      { page: "/tools/health-export-viewer" },
      { page: "/preventive-care" },
      { childrenOf: "/preventive-care" },
    ],
  },
  // The tools hub, the health calculators (#630) and the lab unit converters
  // (#618): each page's description states its formula or factor.
  {
    title: "Tools",
    entries: [
      { page: "/tools" },
      { childrenOf: "/tools", orderedBy: "/tools" },
      { childrenOf: "/tools/lab-units" },
    ],
  },
  {
    title: "Legal",
    entries: [{ page: "/privacy" }, { page: "/terms" }, { page: "/subprocessors" }],
  },
  // The main pt-PT pages (#595); each English page above links its own translation.
  {
    title: "Português",
    entries: [
      { page: "/pt" },
      { page: "/pt/features" },
      { childrenOf: "/pt/features", orderedBy: "/pt/features" },
      { page: "/pt/devices" },
      { page: "/pt/self-hosting" },
      { page: "/pt/ai-apps" },
      { page: "/pt/preventive-care/portugal" },
      { page: "/pt/learn" },
      { under: "/pt/learn" },
      { page: "/pt/tools" },
      { page: "/pt/tools/lab-units" },
      { page: "/pt/templates" },
      { childrenOf: "/pt/templates", orderedBy: "/pt/templates" },
      // The export guides written in pt-PT too (#629).
      { page: "/pt/export" },
      { childrenOf: "/pt/export" },
      { page: "/pt/about" },
      { page: "/pt/editorial-policy" },
      { page: "/pt/support" },
    ],
  },
];

/**
 * The sections whose pages `/llms-full.txt` holds: guides and reference
 * rendered from docs/, the `/learn` articles in both languages (#617), and the
 * English feature pages (#621).
 */
export const LLMS_FULL_SECTIONS = [
  "/features",
  "/ai-apps",
  "/self-hosting",
  "/export",
  "/pt/export",
  "/templates",
  "/preventive-care",
  "/learn",
  "/pt/learn",
  "/tools/lab-units",
  "/pt/templates",
  // The calculators one by one: `/tools` itself would take in the export viewer.
  ...CALCULATORS.map((calc) => calculatorPath(calc, "en")),
];

export function inLlmsFull(path: string): boolean {
  return LLMS_FULL_SECTIONS.some((section) => path === section || path.startsWith(`${section}/`));
}

// One line of a list: never a line break inside it, whatever the copy holds.
const oneLine = (text: string) => text.replace(/\s+/gu, " ").trim();
const link = (title: string, url: string, description: string) =>
  `- [${oneLine(title)}](${url})${description ? `: ${oneLine(description)}` : ""}`;

function childrenOf(
  prefix: string,
  orderedBy: string,
  pages: ReadonlyMap<string, LlmsPage>,
): string[] {
  const depth = prefix.split("/").length;
  const children = [...pages.keys()].filter(
    (path) => path.startsWith(`${prefix}/`) && path.split("/").length === depth + 1,
  );
  const order = pages.get(orderedBy)?.links ?? [];
  const rank = (path: string) => {
    const index = order.indexOf(path);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  return children.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

export type LlmsTxt = {
  text: string;
  /** Every site page listed, in order. */
  paths: string[];
  /** Listed things that are not built; the build fails on any. */
  problems: string[];
};

/**
 * `/llms.txt` from the built indexable pages. `oneLiner` is `docs/brand.md`'s
 * one-liner; `about` the paragraph under it.
 */
export function buildLlmsTxt(
  pages: ReadonlyMap<string, LlmsPage>,
  oneLiner: string,
  about: string,
): LlmsTxt {
  const problems: string[] = [];
  const listed = new Set<string>();
  const lines = (entry: Entry): string[] => {
    if ("title" in entry) {
      if (entry.mustExist) {
        const [path, anchor] = entry.mustExist.split("#") as [string, string];
        const target = pages.get(path);
        if (!target) problems.push(`llms.txt links ${entry.mustExist}, which is not built`);
        else if (anchor && !target.ids.includes(anchor)) {
          problems.push(`llms.txt links ${entry.mustExist}, but ${path} has no #${anchor}`);
        }
      }
      return [link(entry.title, entry.url, entry.description)];
    }
    const paths =
      "page" in entry
        ? [entry.page]
        : ("under" in entry
            ? [...pages.keys()].filter((path) => path.startsWith(`${entry.under}/`)).sort()
            : childrenOf(entry.childrenOf, entry.orderedBy ?? entry.childrenOf, pages)
          ).filter((path) => !listed.has(path));
    if (!("page" in entry) && paths.length === 0) {
      const prefix = "under" in entry ? entry.under : entry.childrenOf;
      problems.push(`llms.txt lists the pages under ${prefix}, and none is built`);
    }
    return paths.flatMap((path) => {
      const page = pages.get(path);
      if (!page) {
        problems.push(`llms.txt links ${path}, which is not built (or not indexable)`);
        return [];
      }
      listed.add(path);
      return [link(page.title, `${SITE_URL}${markdownPath(path)}`, page.description)];
    });
  };
  const sections = LLMS_SECTIONS.map(
    (section) => [section.title, section.entries.flatMap(lines)] as const,
  );
  const text = [
    "# OpenValens",
    "",
    `> ${oneLine(oneLiner)}`,
    "",
    oneLine(about),
    ...sections
      .filter(([, entries]) => entries.length > 0)
      .flatMap(([title, entries]) => ["", `## ${title}`, "", ...entries]),
    "",
    "## Optional",
    "",
    link(
      "Full text of the guides",
      `${SITE_URL}/llms-full.txt`,
      "The feature, AI-app, MCP, self-hosting, export, preventive-care, Learn, health calculator and lab unit converter pages above, as one Markdown file.",
    ),
    link("Source code", GITHUB_URL, "The server, web app and phone apps, under the GNU AGPL."),
    "",
  ].join("\n");
  return { text, paths: [...listed], problems };
}

/**
 * The paragraph under the one-liner. Facts only, each also on the home page;
 * it tells an agent what the links are.
 */
export const LLMS_ABOUT =
  "OpenValens Cloud keeps labs, sleep, workouts, food and body measurements in one record, hosted in the EU. New accounts get 30 days free without a card. The iPhone and Android apps sync watches over Bluetooth without the maker's cloud, and AI apps such as Claude or ChatGPT can use the record over MCP only if you connect them. Each link below is the Markdown copy of a page on openvalens.com, with the same content as the page.";

/** `/llms-full.txt`: the listed guide and reference pages' Markdown, in llms.txt order. */
export function buildLlmsFullTxt(
  paths: readonly string[],
  markdownOf: (path: string) => string,
  oneLiner: string,
): string {
  const parts = paths
    .filter(inLlmsFull)
    .map((path) =>
      [
        "---",
        "",
        `Source: ${SITE_URL}${path === "/" ? "/" : path} (Markdown: ${SITE_URL}${markdownPath(path)})`,
        "",
        markdownOf(path).trimEnd(),
        "",
      ].join("\n"),
    );
  return [
    "# OpenValens: guides and reference",
    "",
    `> ${oneLine(oneLiner)}`,
    "",
    "The full text of the feature, AI-app, MCP, self-hosting, export, preventive-care, Learn, health calculator and lab unit converter pages on openvalens.com, one page after another. The index is https://openvalens.com/llms.txt.",
    "",
    ...parts,
  ].join("\n");
}
