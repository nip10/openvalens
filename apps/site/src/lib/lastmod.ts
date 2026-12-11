/**
 * Honest `lastmod` dates for the sitemap (#577): the day a page's source, or
 * the data it is built from, last changed. Never the build time.
 *
 * The site image is built without the git history (`.git` is not in the
 * Docker build context, and CI checks out one commit), so the dates are kept
 * in `src/data/lastmod.json`: one entry per tracked file, with the day its
 * content last changed and the SHA-256 of that content. `scripts/lastmod.ts`
 * maintains it (`bun run --cwd apps/site lastmod`): an entry whose hash no
 * longer matches gets the file's last commit date when that commit holds the
 * current content, or today otherwise. `build.test.ts` fails while an entry is
 * stale or a page has none.
 */
import manifest from "../data/lastmod.json";

export type LastmodEntry = { date: string; sha256: string };
export type LastmodManifest = { files: Record<string, LastmodEntry> };

export const LASTMOD_MANIFEST: LastmodManifest = manifest;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export class LastmodError extends Error {}

/** The recorded change date of a repository-relative file. */
export function fileLastmod(file: string, source: LastmodManifest = LASTMOD_MANIFEST): string {
  const entry = source.files[file];
  if (!entry) {
    throw new LastmodError(
      `${file} has no entry in apps/site/src/data/lastmod.json: run \`bun run --cwd apps/site lastmod ${file}\``,
    );
  }
  return entry.date;
}

/**
 * The latest of the recorded dates of `files` and the given data dates
 * (`YYYY-MM-DD`, such as a release date). Throws when there is nothing to
 * date the page by, so a page is never dated by the build.
 */
export function latestDate(
  files: readonly string[],
  dataDates: readonly string[] = [],
  source: LastmodManifest = LASTMOD_MANIFEST,
): string {
  const dates = [...files.map((file) => fileLastmod(file, source)), ...dataDates];
  for (const date of dates) {
    if (!ISO_DATE.test(date)) throw new LastmodError(`not a YYYY-MM-DD date: ${date}`);
  }
  const latest = dates.sort().at(-1);
  if (!latest) throw new LastmodError("a page needs at least one source file or data date");
  return latest;
}
