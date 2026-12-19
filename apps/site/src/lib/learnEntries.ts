/**
 * The `/learn` articles (#617) as the pages use them: each collection entry
 * with its language, category and slug from its path (`lib/learn.ts`). The
 * build fails when an article breaks a rule of `learnProblems`, such as a
 * missing pt-PT pair.
 *
 * Vite-only (`astro:content`): used by the pages, not by scripts or tests.
 */
import { type CollectionEntry, getCollection } from "astro:content";

import { type LearnArticle, learnFileParts, learnProblems } from "./learn";

export type LearnEntry = { article: LearnArticle; entry: CollectionEntry<"learn"> };

export async function learnEntries(): Promise<LearnEntry[]> {
  const entries = await getCollection("learn");
  const all = entries.map((entry) => {
    const parts = learnFileParts(entry.filePath ?? "");
    if (!parts) {
      throw new Error(`${entry.id}: not a src/content/learn/<locale>/<category>/<slug>.md file`);
    }
    return { entry, article: { ...entry.data, ...parts } };
  });
  const problems = learnProblems(
    all.map(({ article }) => article),
    new Date().toISOString().slice(0, 10),
  );
  if (problems.length > 0) throw new Error(`The /learn articles:\n${problems.join("\n")}`);
  return all;
}
