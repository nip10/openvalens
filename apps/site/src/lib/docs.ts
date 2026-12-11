/**
 * Guides from `docs/` rendered on the site (#587, #588): the AI-app help
 * pages (`docs/help/ai-apps`), the device guides under it, and the
 * self-hosting guides (`docs/self-hosting`). The Markdown in `docs/` stays the
 * source of truth: the wiki (`scripts/build-wiki.ts`) and these pages are both
 * built from it, and nothing here is edited by hand.
 *
 * This module decides where each document lives on the site and rewrites the
 * links between them (`remark-docs.ts` applies it at render time): a link to
 * another rendered document points at its page, a link to anything else in
 * the repository points at GitHub, as the wiki build does.
 *
 * Plain Node: used by `astro.config.ts`, the pages and the tests.
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, posix } from "node:path";

import { GITHUB_URL } from "./site";

/** The repository root (this file is `apps/site/src/lib/docs.ts`). */
declare const __REPO_ROOT__: string | undefined;
export const DOCS_REPO_ROOT =
  typeof __REPO_ROOT__ === "string"
    ? __REPO_ROOT__
    : join(import.meta.dirname, "..", "..", "..", "..");

/** A folder of Markdown documents and the site section it is rendered under. */
type DocSection = {
  /** Repository-relative folder, such as `docs/self-hosting`. */
  dir: string;
  /** The section's site path, such as `/self-hosting`. */
  base: string;
  /**
   * File name → slug where the page is not named after its file. The
   * folder's `README.md` is always the section's own page (`base`).
   */
  slugs?: Readonly<Record<string, string>>;
};

export const DOC_SECTIONS = {
  aiApps: { dir: "docs/help/ai-apps", base: "/ai-apps", slugs: { "claude-ai.md": "claude" } },
  aiAppGuides: { dir: "docs/help/ai-apps/guides", base: "/ai-apps/guides" },
  selfHosting: { dir: "docs/self-hosting", base: "/self-hosting" },
} as const satisfies Record<string, DocSection>;

export type DocSectionName = keyof typeof DOC_SECTIONS;

/** `claude-ai.md` → `claude`, `install.md` → `install`, `README.md` → `""` (the section page). */
export function docSlug(section: DocSectionName, file: string): string {
  if (file === "README.md") return "";
  const slugs: Readonly<Record<string, string>> = (DOC_SECTIONS[section] as DocSection).slugs ?? {};
  return slugs[file] ?? file.replace(/\.md$/, "");
}

/** The site path of a document: `/ai-apps/claude`, `/self-hosting`. */
export function docPath(section: DocSectionName, file: string): string {
  const slug = docSlug(section, file);
  const base = DOC_SECTIONS[section].base;
  return slug ? `${base}/${slug}` : base;
}

/** The Markdown files of a section, sorted by name, without subfolders. */
export function docFiles(section: DocSectionName, root = DOCS_REPO_ROOT): string[] {
  const dir = join(root, DOC_SECTIONS[section].dir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith(".md") && statSync(join(dir, file)).isFile())
    .sort();
}

/** Repository-relative source path → site path, for every rendered document. */
export function docRoutes(root = DOCS_REPO_ROOT): Map<string, string> {
  const routes = new Map<string, string>();
  for (const section of Object.keys(DOC_SECTIONS) as DocSectionName[]) {
    for (const file of docFiles(section, root)) {
      routes.set(`${DOC_SECTIONS[section].dir}/${file}`, docPath(section, file));
    }
  }
  return routes;
}

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");
const IMAGE = /\.(png|jpe?g|gif|svg|webp|avif)$/i;

export class DocLinkError extends Error {}

/**
 * Rewrites one link target of the document `source` (repository-relative).
 * Absolute URLs and same-page anchors are kept; a relative link to a rendered
 * document becomes its site path (anchor kept); any other repository path
 * becomes a GitHub URL (`tree` for a folder, `blob` otherwise). A link to a
 * path that does not exist throws, as the wiki build does.
 */
export function rewriteDocLink(
  target: string,
  source: string,
  routes: ReadonlyMap<string, string>,
  root = DOCS_REPO_ROOT,
): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//") || target.startsWith("#")) {
    return target;
  }
  const hashAt = target.indexOf("#");
  const rawPath = hashAt === -1 ? target : target.slice(0, hashAt);
  const anchor = hashAt === -1 ? "" : target.slice(hashAt);
  const decoded = decodeURIComponent(rawPath);
  const path = decoded.startsWith("/")
    ? posix.normalize(decoded.slice(1))
    : posix.join(posix.dirname(source), decoded);
  const clean = path.replace(/\/$/, "") || ".";
  if (clean.startsWith("..") || !existsSync(join(root, clean))) {
    throw new DocLinkError(`${source} links to "${target}", which does not exist (${clean})`);
  }
  const page = routes.get(clean);
  if (page) return `${page}${anchor}`;
  if (statSync(join(root, clean)).isDirectory()) {
    return `${GITHUB_URL}/tree/main/${encodePath(clean)}${anchor}`;
  }
  if (IMAGE.test(clean)) {
    // The CSP allows same-origin images only; documents rendered here have none.
    throw new DocLinkError(
      `${source} embeds ${clean}; rendered docs cannot show repository images`,
    );
  }
  return `${GITHUB_URL}/blob/main/${encodePath(clean)}${anchor}`;
}

/** The document's title: its first `# ` heading. */
export function docTitle(markdown: string): string {
  const title = /^# (.+)$/m.exec(markdown)?.[1]?.trim();
  if (!title) throw new Error("a rendered document needs a `# ` title");
  return plainText(title);
}

/** The version an "**Applies to:** OpenValens X.Y.Z" line names, if the document has one. */
export function docAppliesTo(markdown: string): string | undefined {
  return /^\*\*Applies to:\*\* OpenValens (\d+\.\d+\.\d+)/m.exec(markdown)?.[1];
}

/** Inline Markdown → plain text: links keep their text, emphasis and code marks go. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * A meta description from the document's first prose paragraph (not the
 * title, the "Applies to" line, a quote, a list or a table): whole sentences
 * up to about 160 characters.
 */
export function docDescription(markdown: string, max = 160): string {
  const paragraphs = markdown
    .replace(/```[\s\S]*?```/g, "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block && !/^(#|>|\||[-*] |\d+\. |\*\*Applies to)/.test(block));
  const text = plainText(paragraphs[0] ?? "");
  if (text.length <= max) return text;
  // A sentence ends at ".", "!" or "?" before a space or the end, so "claude.ai"
  // and "setup.sh" stay inside theirs.
  const sentences = text.match(/\S.*?[.!?]+(?=\s|$)/g) ?? [text];
  let out = "";
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  return out || `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}
