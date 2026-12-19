/**
 * Sätteri plugins (Astro's Markdown processor) for the help pages rendered
 * from `docs/help` (#590), registered in `astro.config.ts`. Each is a factory
 * that returns no plugin for any other file:
 *
 * - `helpPagesMdastPlugin` drops the page's `# H1` (the site page renders its
 *   own H1, phrased for search, above the "Last updated" line) and rewrites
 *   relative links to site URLs, or to GitHub for other repository files
 *   (`help.ts` `siteHref`).
 * - `helpTablesHastPlugin` wraps each table in the site's `.table-scroll` box,
 *   so a wide table scrolls inside the page on a phone. It also runs on the
 *   `/learn` articles and the pt-PT pages in `src/content/pt` (the templates'
 *   column tables, #622).
 */
import { fileURLToPath } from "node:url";

import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";

import { helpRepoPath, siteHref } from "./help";
import { learnFileParts } from "./learn";

type MdastPluginEntry = NonNullable<SatteriProcessorOptions["mdastPlugins"]>[number];
type HastPluginEntry = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

/** The `docs/help` path of the file being compiled, if it is a help page. */
function helpFile(fileURL: URL | undefined): string | undefined {
  return fileURL?.protocol === "file:" ? helpRepoPath(fileURLToPath(fileURL)) : undefined;
}

export const helpPagesMdastPlugin: MdastPluginEntry = ({ fileURL }) => {
  const repoPath = helpFile(fileURL);
  if (!repoPath) return null;
  let droppedTitle = false;
  return {
    name: "openvalens-help-pages",
    heading(node, ctx) {
      if (node.depth !== 1 || droppedTitle) return;
      droppedTitle = true;
      ctx.removeNode(node);
    },
    link(node, ctx) {
      ctx.setField(node, "url", siteHref(node.url, repoPath));
    },
    definition(node, ctx) {
      ctx.setField(node, "url", siteHref(node.url, repoPath));
    },
  };
};

/** Whether the file being compiled is a `/learn` article (#617), whose tables scroll too. */
function isLearnFile(fileURL: URL | undefined): boolean {
  return fileURL?.protocol === "file:" && learnFileParts(fileURLToPath(fileURL)) !== undefined;
}

/** Whether the file being compiled is a pt-PT page in `src/content/pt` (#595), such as a template (#622) or an export guide (#629). */
function isPtPageFile(fileURL: URL | undefined): boolean {
  return (
    fileURL?.protocol === "file:" && /[\\/]src[\\/]content[\\/]pt[\\/]/.test(fileURLToPath(fileURL))
  );
}

export const helpTablesHastPlugin: HastPluginEntry = ({ fileURL }) => {
  if (!helpFile(fileURL) && !isLearnFile(fileURL) && !isPtPageFile(fileURL)) return null;
  return {
    name: "openvalens-help-tables",
    element: {
      filter: ["table"],
      visit(node, ctx) {
        ctx.wrapNode(node, {
          type: "element",
          tagName: "div",
          properties: { className: ["table-scroll"] },
          children: [],
        });
      },
    },
  };
};
