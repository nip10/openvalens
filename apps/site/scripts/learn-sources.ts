/**
 * The `/learn` articles (#617) read straight from their Markdown, for the
 * tests: the front matter parsed with Bun's YAML reader and the collection's
 * own schema (`src/lib/learn.ts`), and the body.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import {
  type LearnArticle,
  LEARN_CONTENT_DIR,
  learnArticleSchema,
  learnFileParts,
} from "../src/lib/learn";

export const SITE_DIR = join(import.meta.dir, "..");

export type LearnSource = { article: LearnArticle; body: string };

/** Splits a Markdown file into its YAML front matter and its body. */
export function splitFrontMatter(source: string): { data: unknown; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error("no front matter");
  return { data: Bun.YAML.parse(match[1]!), body: match[2]! };
}

/** Every article under `src/content/learn/<locale>/<category>/`, parsed. */
export async function readLearnSources(siteDir = SITE_DIR): Promise<LearnSource[]> {
  const root = join(siteDir, LEARN_CONTENT_DIR);
  const files = (await readdir(root, { recursive: true }))
    .map((file) => String(file).split("\\").join("/"))
    .filter((file) => /^(en|pt)\/[^/]+\/[^/]+\.md$/.test(file))
    .sort();
  return Promise.all(
    files.map(async (file) => {
      const parts = learnFileParts(`${LEARN_CONTENT_DIR}/${file}`)!;
      const { data, body } = splitFrontMatter(await readFile(join(root, file), "utf8"));
      const parsed = learnArticleSchema.safeParse(data);
      if (!parsed.success) throw new Error(`${parts.file}: ${parsed.error.message}`);
      return { article: { ...parsed.data, ...parts }, body };
    }),
  );
}
