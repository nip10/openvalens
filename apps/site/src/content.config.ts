/**
 * Content collections rendered from the repository's `docs/`, so the Markdown
 * stays the single source for the site, the wiki and GitHub:
 *
 * - The AI-app and self-hosting guides (#587, #588). Entry ids are the file
 *   names (`claude-ai.md`); `lib/docs.ts` maps them to site paths. These
 *   documents have no front matter: the title is the first `# ` heading.
 * - The help pages in `docs/help` (#590), read in place. The site pages add
 *   their H1, dates, sources and links around them (`src/lib/help.ts`).
 *
 * - The pt-PT pages written in Markdown (#595), in `src/content/pt`: the
 *   AI-apps page and the Portugal checklist. Their links are site paths.
 *
 * - The `/learn` articles (#617), in `src/content/learn/<locale>/<category>/<slug>.md`:
 *   both languages in one folder tree inside the site, not in `docs/`. They are
 *   site content, not product documentation, so they stay out of the wiki that
 *   `docs/` syncs to; one tree with one schema keeps each article's English and
 *   pt-PT files side by side, paired by `translationKey`, and the slug may
 *   differ by language. The schema and the checks are in `lib/learn.ts`; the
 *   folder's README is the authoring guide.
 *
 * Relative links are rewritten by `docs-markdown.ts` and `helpMarkdown.ts`.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { DOC_SECTIONS } from "./lib/docs";
import { HELP_SECTIONS } from "./lib/help";
import { LEARN_CONTENT_DIR, learnArticleSchema } from "./lib/learn";

function docsCollection(dir: string) {
  return defineCollection({
    loader: glob({
      pattern: "*.md",
      base: `../../${dir}`,
      generateId: ({ entry }) => entry,
    }),
  });
}

/** `YYYY-MM-DD`; YAML reads an unquoted date as a `Date`. */
const isoDate = z
  .union([z.date(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
  .transform((value) => (typeof value === "string" ? value : value.toISOString().slice(0, 10)));

const helpPage = z.object({
  title: z.string().min(1),
  description: z.string().min(1).max(160),
  /** The day the page was last checked against its sources. */
  updated: isoDate,
  sources: z.array(z.url()),
});

/** A glob loader over a `docs/help` folder; paths are relative to `apps/site`. */
function helpCollection(dir: string) {
  return defineCollection({
    loader: glob({ pattern: "*.md", base: `../../${dir}` }),
    schema: helpPage,
  });
}

/** A pt-PT page in Markdown: its title and description in the front matter. */
const ptPage = z.object({
  title: z.string().min(1),
  description: z.string().min(1).max(160),
  updated: isoDate.optional(),
  sources: z.array(z.url()).default([]),
});

export const collections = {
  ptPages: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/pt" }),
    schema: ptPage,
  }),
  aiApps: docsCollection(DOC_SECTIONS.aiApps.dir),
  aiAppGuides: docsCollection(DOC_SECTIONS.aiAppGuides.dir),
  selfHosting: docsCollection(DOC_SECTIONS.selfHosting.dir),
  exportGuides: helpCollection(HELP_SECTIONS.export.dir),
  templates: helpCollection(HELP_SECTIONS.templates.dir),
  preventiveCare: helpCollection(HELP_SECTIONS["preventive-care"].dir),
  // `en/labs/reference-ranges`; the folder's README is not an article.
  learn: defineCollection({
    loader: glob({
      pattern: "{en,pt}/*/*.md",
      base: `./${LEARN_CONTENT_DIR}`,
      generateId: ({ entry }) => entry.replace(/\.md$/, ""),
    }),
    schema: learnArticleSchema,
  }),
};
