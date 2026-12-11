/**
 * The Markdown step for documents rendered from `docs/` (`docs.ts`), as a
 * plugin for Astro's default Markdown processor (Sätteri): the page template
 * shows the title and the dates, so the document's own `# ` title and its
 * "**Applies to:** … · Last updated: …" line are dropped, and every link is
 * rewritten to its site page or to GitHub (`rewriteDocLink`). Any other
 * Markdown is left alone (the factory returns no plugin for it).
 *
 * `astro.config.ts` adds it to the processor's `mdastPlugins`.
 */
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

import { DOCS_REPO_ROOT, docRoutes, rewriteDocLink } from "./docs";

/** The parts of Sätteri's visitor context the plugin uses. */
type VisitorContext = {
  removeNode(node: object): void;
  setField(node: object, key: "url", value: string): void;
  textContent(node: object): string;
};
type UrlNode = { url: string };

export function docsMarkdownPlugin(context: { fileURL: URL | undefined }) {
  if (!context.fileURL) return null;
  const routes = docRoutes();
  const source = relative(DOCS_REPO_ROOT, fileURLToPath(context.fileURL)).split("\\").join("/");
  if (!routes.has(source)) return null;
  const rewrite = (node: UrlNode, ctx: VisitorContext) => {
    const url = rewriteDocLink(node.url, source, routes);
    if (url !== node.url) ctx.setField(node, "url", url);
  };
  return {
    name: "openvalens-docs",
    heading(node: { depth: number }, ctx: VisitorContext) {
      if (node.depth === 1) ctx.removeNode(node);
    },
    paragraph(node: object, ctx: VisitorContext) {
      if (ctx.textContent(node).startsWith("Applies to:")) ctx.removeNode(node);
    },
    link: rewrite,
    definition: rewrite,
    image: rewrite,
  };
}
