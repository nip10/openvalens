/**
 * The sourced comparison research in `docs/research/comparisons/<slug>.md`
 * (#589), read at build time. Those files are the single source of truth for
 * every statement the `/compare` pages make about another product: the claims
 * table (with a source URL per claim), "Where they're better", "Who should
 * pick which", the search intents and the date every claim was checked. The
 * pages render them as they are; nothing about a competitor is retyped here.
 *
 * The format is the one `docs/research/comparisons/README.md` describes: front
 * matter (`name`, `slug`, `checked`, `category`, `url`), a summary under the
 * `#` title, then `## Claims` (a five-column table: attribute, the product,
 * OpenValens, source URL, quote or note), `## Where they're better`,
 * `## Who should pick which`, `## Search intent` and `## Not verified`. A file
 * that breaks the format fails the build with the file and line.
 *
 * Plain module (no Vite-only APIs): `astro.config.ts` runs the stale-claim
 * guard with it before the build, and the tests import it directly.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** The research directory, repository-relative. */
export const RESEARCH_DIR = "docs/research/comparisons";

declare const __REPO_ROOT__: string | undefined;

/**
 * The repository root. In the Astro build the page modules are bundled away
 * from the repository, so they use the root `astro.config.ts` passes in.
 */
export function repoRoot(): string {
  return typeof __REPO_ROOT__ === "string"
    ? __REPO_ROOT__
    : join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
}

/** One row of a research file's claims table. */
export type Claim = {
  attribute: string;
  /** What the other product offers, as the research states it. */
  theirs: string;
  /** What OpenValens offers. */
  ours: string;
  /** The page the claim about the other product was read on. */
  source: string;
  /** The quote or note backing the claim (kept in the research, not shown). */
  note: string;
  /** The day the claim was last checked against `source` (`YYYY-MM-DD`). */
  checked: string;
};

export type Research = {
  /** Repository-relative path of the research file. */
  file: string;
  name: string;
  slug: string;
  /** The day every claim in the file was last verified (`YYYY-MM-DD`). */
  checked: string;
  category: string;
  url: string;
  /** The claims table's header for the product's column, such as "Garmin Connect". */
  column: string;
  summary: string;
  claims: Claim[];
  better: string[];
  whoShouldPick: string[];
  searchIntents: string[];
  notVerified: string[];
};

export class ResearchFormatError extends Error {}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SECTIONS = {
  claims: "Claims",
  better: "Where they're better",
  whoShouldPick: "Who should pick which",
  searchIntents: "Search intent",
  notVerified: "Not verified",
} as const;

/** Markdown emphasis and code marks dropped: the pages show plain text. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function frontMatter(source: string, file: string): Record<string, string> {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(source)?.[1];
  if (block === undefined) throw new ResearchFormatError(`${file}: no front matter`);
  const fields: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const pair = /^([a-z]+):\s*(.+)$/.exec(line);
    if (!pair) throw new ResearchFormatError(`${file}: cannot read front matter line "${line}"`);
    fields[pair[1]!] = pair[2]!.trim();
  }
  return fields;
}

/** The `## ` sections of the body, by heading; `""` is the text before the first. */
function sections(body: string): Map<string, string[]> {
  const result = new Map<string, string[]>([["", []]]);
  let current = "";
  for (const line of body.split("\n")) {
    const heading = /^## (.+)$/.exec(line);
    if (heading) {
      current = heading[1]!.trim();
      result.set(current, []);
    } else {
      result.get(current)!.push(line);
    }
  }
  return result;
}

function bullets(lines: readonly string[] | undefined, file: string, section: string): string[] {
  if (!lines) throw new ResearchFormatError(`${file}: no "## ${section}" section`);
  const items: string[] = [];
  for (const line of lines) {
    if (line.startsWith("- ")) items.push(plainText(line.slice(2)));
    else if (/^\s+\S/.test(line) && items.length > 0) items.push(`${items.pop()} ${line.trim()}`);
  }
  return items;
}

function cells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function claimsTable(
  lines: readonly string[] | undefined,
  file: string,
  checked: string,
): { column: string; claims: Claim[] } {
  if (!lines) throw new ResearchFormatError(`${file}: no "## Claims" section`);
  const rows = lines.filter((line) => line.startsWith("|"));
  const [header, separator, ...body] = rows;
  if (!header || !separator || !/^\|[\s|:-]+\|$/.test(separator.trim())) {
    throw new ResearchFormatError(`${file}: the claims table has no header row`);
  }
  const headings = cells(header);
  if (headings.length !== 5 || headings[0] !== "Attribute" || headings[2] !== "OpenValens") {
    throw new ResearchFormatError(
      `${file}: the claims table must have the columns Attribute | <product> | OpenValens | Source | Quote or note`,
    );
  }
  const claims = body.map((row) => {
    const values = cells(row);
    if (values.length !== 5) {
      throw new ResearchFormatError(
        `${file}: claims row "${values[0]}" has ${values.length} cells, not 5 (a "|" inside a cell?)`,
      );
    }
    const [attribute, theirs, ours, source, note] = values.map(plainText) as [
      string,
      string,
      string,
      string,
      string,
    ];
    if (!/^https:\/\/\S+$/.test(source)) {
      throw new ResearchFormatError(
        `${file}: claim "${attribute}" needs one https source URL, not "${source}"`,
      );
    }
    if (!attribute || !theirs || !ours) {
      throw new ResearchFormatError(`${file}: claim "${attribute}" has an empty cell`);
    }
    return { attribute, theirs, ours, source, note, checked };
  });
  if (claims.length === 0) throw new ResearchFormatError(`${file}: the claims table is empty`);
  return { column: plainText(headings[1]!), claims };
}

/** Parses one research file (`file` is repository-relative, for messages). */
export function parseResearch(source: string, file: string): Research {
  const meta = frontMatter(source, file);
  for (const key of ["name", "slug", "checked", "category", "url"] as const) {
    if (!meta[key]) throw new ResearchFormatError(`${file}: front matter has no ${key}`);
  }
  if (!ISO_DATE.test(meta.checked!)) {
    throw new ResearchFormatError(`${file}: checked must be YYYY-MM-DD, not ${meta.checked}`);
  }
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, "");
  const parts = sections(body);
  const summary = plainText(
    parts
      .get("")!
      .filter((line) => line.trim() !== "" && !line.startsWith("# "))
      .join(" "),
  );
  const { column, claims } = claimsTable(parts.get(SECTIONS.claims), file, meta.checked!);
  const research: Research = {
    file,
    name: meta.name!,
    slug: meta.slug!,
    checked: meta.checked!,
    category: meta.category!,
    url: meta.url!,
    column,
    summary,
    claims,
    better: bullets(parts.get(SECTIONS.better), file, SECTIONS.better),
    whoShouldPick: bullets(parts.get(SECTIONS.whoShouldPick), file, SECTIONS.whoShouldPick),
    searchIntents: bullets(parts.get(SECTIONS.searchIntents), file, SECTIONS.searchIntents).map(
      (intent) => intent.replace(/^"(.*)"$/, "$1"),
    ),
    notVerified: bullets(parts.get(SECTIONS.notVerified), file, SECTIONS.notVerified),
  };
  if (research.better.length === 0) {
    throw new ResearchFormatError(`${file}: "Where they're better" is required and has no items`);
  }
  if (`${research.slug}.md` !== file.split("/").at(-1)) {
    throw new ResearchFormatError(`${file}: slug ${research.slug} does not match the file name`);
  }
  return research;
}

/**
 * OpenValens's own device figures in the research, written as tokens so the
 * Markdown never goes stale when a model is added: `{{supported}}` is the
 * number of "Supported" models, `{{supported:garmin}}` and
 * `{{experimental:garmin}}` one family's (the family keys of
 * `direct-device-models.ts`). The pages render the figure the code counts.
 */
export const DEVICE_FIGURE_TOKEN = /\{\{(supported|experimental)(?::([a-z_]+))?\}\}/g;

/** Counts `kind` models, of one `family` or of all; throws for an unknown family. */
export type DeviceFigures = (kind: "supported" | "experimental", family?: string) => number;

/** `text` with every device-figure token replaced; a stray `{{` fails, naming `file`. */
export function fillDeviceFigures(text: string, figures: DeviceFigures, file: string): string {
  const filled = text.replace(DEVICE_FIGURE_TOKEN, (_, kind: string, family?: string) =>
    String(figures(kind as "supported" | "experimental", family)),
  );
  const stray = /\{\{[^}]*\}\}/.exec(filled);
  if (stray) {
    throw new ResearchFormatError(
      `${file}: unknown figure ${stray[0]} (use {{supported}}, {{supported:<family>}} or {{experimental:<family>}})`,
    );
  }
  return filled;
}

/**
 * Every research file, by slug (the directory's `README.md` is the method, not
 * a product). With `figures`, the device-figure tokens are filled in; without,
 * they stay as written (the stale-claim guard reads only the dates).
 */
export function readAllResearch(root = repoRoot(), figures?: DeviceFigures): Map<string, Research> {
  const dir = join(root, RESEARCH_DIR);
  const files = readdirSync(dir)
    .filter((name) => name.endsWith(".md") && name !== "README.md")
    .sort();
  return new Map(
    files.map((name) => {
      const file = `${RESEARCH_DIR}/${name}`;
      const source = readFileSync(join(dir, name), "utf8");
      const research = parseResearch(
        figures ? fillDeviceFigures(source, figures, file) : source,
        file,
      );
      return [research.slug, research];
    }),
  );
}

/** Whether a repository-relative file exists (such as an export guide in `docs/help/export`). */
export function repoFileExists(file: string, root = repoRoot()): boolean {
  return existsSync(join(root, file));
}

/** A claim older than this many days makes the build warn: re-check it this quarter. */
export const CLAIM_WARN_DAYS = 120;
/** A claim older than this many days fails the build: the page would state stale facts. */
export const CLAIM_FAIL_DAYS = 180;

export type ClaimAge = { file: string; checked: string; days: number; level: "warn" | "fail" };

function daysBetween(from: string, to: string): number {
  return Math.floor((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/**
 * The research files whose claims are due for a re-check on `today`
 * (`YYYY-MM-DD`): `warn` past {@link CLAIM_WARN_DAYS}, `fail` past
 * {@link CLAIM_FAIL_DAYS}. Every claim of a file shares its `checked` date.
 */
export function staleClaims(research: Iterable<Research>, today: string): ClaimAge[] {
  if (!ISO_DATE.test(today)) throw new Error(`not a YYYY-MM-DD date: ${today}`);
  const result: ClaimAge[] = [];
  for (const { file, checked } of research) {
    const days = daysBetween(checked, today);
    if (days > CLAIM_FAIL_DAYS) result.push({ file, checked, days, level: "fail" });
    else if (days > CLAIM_WARN_DAYS) result.push({ file, checked, days, level: "warn" });
  }
  return result;
}

/**
 * The day the stale-claim guard measures from. `SITE_CLAIMS_TODAY` overrides
 * it, for the test build, which runs with its clock set far in the future.
 */
export function claimsToday(env: Record<string, string | undefined> = process.env): string {
  return env.SITE_CLAIMS_TODAY ?? new Date().toISOString().slice(0, 10);
}
