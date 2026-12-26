/**
 * The Markdown copy of a built page (#594), for coding agents and assistants
 * that read `/<page>.md` or ask for `Accept: text/markdown`.
 *
 * It is converted from the page's own built HTML, so it says exactly what the
 * page says: the `<main>` element, with only the breadcrumb trail, decorative
 * (`aria-hidden`) marks, hidden elements, empty table rows (a printable
 * sheet's blank lines) and scripts left out. Nothing is added, so there is no
 * agent-only text (which search engines treat as cloaking). Links become
 * absolute, so the copy also reads correctly inside `/llms-full.txt`.
 */
import type { Element, Nodes, Root } from "hast";
import { fromHtml } from "hast-util-from-html";
import { toMdast } from "hast-util-to-mdast";
import { gfmToMarkdown } from "mdast-util-gfm";
import { toMarkdown } from "mdast-util-to-markdown";

import { siteUrl } from "./site";

/** The Markdown twin of the page at `path`: `/` → `/index.md`, `/devices` → `/devices.md`. */
export function markdownPath(path: string): string {
  return path === "/" ? "/index.md" : `${path}.md`;
}

const DROPPED_TAGS = new Set(["script", "style", "template", "noscript", "svg"]);

/** The text inside a node, for telling an empty table row from one with content. */
function textOf(node: Element | Root["children"][number]): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

function isDropped(node: Element): boolean {
  if (DROPPED_TAGS.has(node.tagName)) return true;
  const { ariaHidden, className, ariaLabel, hidden } = node.properties;
  // Hidden until a script shows it (a template's print button, #622).
  if (hidden === true || hidden === "") return true;
  if (String(ariaHidden) === "true") return true;
  // A printable sheet's blank rows (#622) say nothing; its headings and labelled rows stay.
  if (node.tagName === "tr" && textOf(node).trim() === "") return true;
  // The visible breadcrumb trail repeats the site's structure, not the page's content.
  if (node.tagName === "nav" && ariaLabel === "Breadcrumb") return true;
  return Array.isArray(className) && className.includes("breadcrumbs");
}

function findMain(node: Nodes): Element | undefined {
  if (node.type === "element" && node.tagName === "main") return node;
  if ("children" in node) {
    for (const child of node.children) {
      const found = findMain(child);
      if (found) return found;
    }
  }
  return undefined;
}

const INLINE_TAGS = new Set([
  "span",
  "a",
  "button",
  "strong",
  "em",
  "b",
  "i",
  "code",
  "time",
  "small",
  "abbr",
]);
const isInline = (node: Element | Root["children"][number] | undefined) =>
  node?.type === "element" && INLINE_TAGS.has(node.tagName);

/**
 * Drops what the copy leaves out, and puts a space between two inline elements
 * that touch (`<span>Garmin CIRQA</span><span>Experimental</span>`): the page's
 * CSS sets them apart, and Markdown would run them together.
 */
function prune(node: Element | Root): void {
  const kept = node.children.filter(
    (child) => !(child.type === "comment" || (child.type === "element" && isDropped(child))),
  );
  node.children = kept.flatMap((child, index) => {
    const spaced = [child, ...outerSpace(child)];
    return index > 0 && isInline(child) && isInline(kept[index - 1])
      ? [{ type: "text" as const, value: " " }, ...spaced]
      : spaced;
  });
  for (const child of node.children) if (child.type === "element") prune(child);
}

const EMPHASIS_TAGS = new Set(["strong", "em", "b", "i"]);

/**
 * `<strong>Continue with </strong>on` → `<strong>Continue with</strong> on`:
 * Markdown emphasis cannot end in a space (it would be written as `&#x20;`), so
 * a trailing space moves out after the element. Returns that space, if any.
 */
function outerSpace(node: Root["children"][number]): { type: "text"; value: string }[] {
  if (node.type !== "element" || !EMPHASIS_TAGS.has(node.tagName)) return [];
  const last = node.children.at(-1);
  if (last?.type !== "text" || !/\s$/.test(last.value)) return [];
  last.value = last.value.trimEnd();
  return [{ type: "text", value: " " }];
}

/** Every link and image as an absolute URL, resolved against the page's own URL. */
function absolutizeLinks(node: Element, base: string): void {
  for (const key of ["href", "src"] as const) {
    const value = node.properties[key];
    if (typeof value === "string") node.properties[key] = new URL(value, base).href;
  }
  for (const child of node.children) if (child.type === "element") absolutizeLinks(child, base);
}

/**
 * The `<main>` of the page at `path` as GitHub-flavoured Markdown; throws
 * when the page has no `<main>`.
 */
export function pageMarkdown(html: string, path: string): string {
  const main = findMain(fromHtml(html));
  if (!main) throw new Error("the page has no <main> to convert");
  prune(main);
  absolutizeLinks(main, siteUrl(path));
  const tree = toMdast({ type: "root", children: main.children });
  return toMarkdown(tree, {
    extensions: [gfmToMarkdown()],
    bullet: "-",
    emphasis: "_",
    rule: "-",
    fences: true,
  })
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
    .concat("\n");
}
