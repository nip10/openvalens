/**
 * Content collections rendered from the repository's `docs/` (#587, #588), so
 * the Markdown stays the single source for the site, the wiki and GitHub.
 * Entry ids are the file names (`claude-ai.md`); `lib/docs.ts` maps them to
 * site paths. The documents have no front matter: the title is the first
 * `# ` heading.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";

import { DOC_SECTIONS } from "./lib/docs";

function docsCollection(dir: string) {
  return defineCollection({
    loader: glob({
      pattern: "*.md",
      base: `../../${dir}`,
      generateId: ({ entry }) => entry,
    }),
  });
}

export const collections = {
  aiApps: docsCollection(DOC_SECTIONS.aiApps.dir),
  aiAppGuides: docsCollection(DOC_SECTIONS.aiAppGuides.dir),
  selfHosting: docsCollection(DOC_SECTIONS.selfHosting.dir),
};
