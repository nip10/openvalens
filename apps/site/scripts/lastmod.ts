#!/usr/bin/env bun
/**
 * Keeps `src/data/lastmod.json` current: the day each page source, content
 * entry and data file a page names in `lastmodFiles` last changed, with the
 * SHA-256 of that content (see `src/lib/lastmod.ts`, #577).
 *
 *   bun run --cwd apps/site lastmod                # update every entry, add new pages
 *   bun run --cwd apps/site lastmod <repo-path>…   # also start tracking these files
 *   bun scripts/lastmod.ts --check                 # list stale or missing entries
 *
 * A changed or new file gets the author date of its last commit when that
 * commit holds its current content, or today when it has uncommitted changes.
 * Entries of deleted files are dropped. `--renamed old=new` dates a moved file
 * by the history of its old path.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import type { LastmodManifest } from "../src/lib/lastmod";

export const REPO_ROOT = join(import.meta.dir, "..", "..", "..");
export const MANIFEST_PATH = join(import.meta.dir, "..", "src", "data", "lastmod.json");
/**
 * Page sources, and the entries of content collections that pages render:
 * those in `src/content` and the guides in `docs/` the site renders
 * (`src/lib/docs.ts`, #587, #588), with the MCP tool catalog the reference
 * page is generated from, and the help pages and downloads the site renders
 * from `docs/help` (#590); and the page components both languages share, with
 * their string tables (#595).
 */
const SOURCE_DIRS = [
  { dir: join(import.meta.dir, "..", "src", "pages"), pattern: /\.(astro|md|mdx)$/ },
  { dir: join(import.meta.dir, "..", "src", "content"), pattern: /\.(md|mdx|json|ya?ml)$/ },
  // The page components both languages share and their string tables (#595).
  { dir: join(import.meta.dir, "..", "src", "components", "pages"), pattern: /\.astro$/ },
  { dir: join(import.meta.dir, "..", "src", "i18n"), pattern: /\.ts$/ },
  { dir: join(REPO_ROOT, "docs", "help", "ai-apps"), pattern: /\.md$/ },
  { dir: join(REPO_ROOT, "docs", "self-hosting"), pattern: /\.md$/ },
  { dir: join(REPO_ROOT, "docs", "reference"), pattern: /^mcp-tools\.json$/ },
  ...["export", "templates", "preventive-care"].map((section) => ({
    dir: join(REPO_ROOT, "docs", "help", section),
    pattern: /\.(md|csv)$/,
  })),
];

export function sha256(path: string): string {
  return createHash("sha256")
    .update(readFileSync(join(REPO_ROOT, path)))
    .digest("hex");
}

/** Every page source, content entry and rendered help file (`SOURCE_DIRS`), repository-relative. */
export function pageSources(): string[] {
  return SOURCE_DIRS.filter(({ dir }) => existsSync(dir))
    .flatMap(({ dir, pattern }) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => pattern.test(file))
        .map((file) => relative(REPO_ROOT, join(dir, file)).split("\\").join("/")),
    )
    .sort();
}

export function readManifest(): LastmodManifest {
  return JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as LastmodManifest;
}

/** The files the manifest must cover: every page and every file it already tracks. */
export function trackedFiles(manifest: LastmodManifest, extra: readonly string[] = []): string[] {
  return [...new Set([...pageSources(), ...Object.keys(manifest.files), ...extra])]
    .filter((file) => existsSync(join(REPO_ROOT, file)))
    .sort();
}

/** Entries that are missing or whose recorded hash differs from the file. */
export function staleEntries(manifest: LastmodManifest = readManifest()): string[] {
  return trackedFiles(manifest).filter((file) => manifest.files[file]?.sha256 !== sha256(file));
}

function git(...args: string[]): string | undefined {
  const run = Bun.spawnSync(["git", ...args], { cwd: REPO_ROOT, stderr: "ignore" });
  return run.exitCode === 0 ? run.stdout.toString().trim() : undefined;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** The author date of the last commit of `historyPath`, if that commit holds `file`'s content. */
function committedDate(file: string, historyPath = file): string | undefined {
  const date = git("log", "-1", "--format=%as", "--", historyPath);
  if (!date) return undefined;
  const committed = git("show", `HEAD:${historyPath}`);
  if (committed === undefined) return undefined;
  const current = readFileSync(join(REPO_ROOT, file), "utf8").trim();
  return historyPath !== file || committed === current ? date : undefined;
}

export function updateManifest(
  manifest: LastmodManifest,
  extra: readonly string[] = [],
  renamed: ReadonlyMap<string, string> = new Map(),
): LastmodManifest {
  const files: LastmodManifest["files"] = {};
  for (const file of trackedFiles(manifest, extra)) {
    const hash = sha256(file);
    const entry = manifest.files[file];
    if (entry?.sha256 === hash) {
      files[file] = entry;
      continue;
    }
    const date = committedDate(file, renamed.get(file)) ?? today();
    files[file] = { date, sha256: hash };
  }
  return { files };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.includes("--check")) {
    const stale = staleEntries();
    if (stale.length > 0) {
      console.error(`Stale lastmod entries (run \`bun run --cwd apps/site lastmod\`):`);
      for (const file of stale) console.error(`  ${file}`);
      process.exit(1);
    }
    console.log("lastmod.json is current");
  } else {
    const renamed = new Map<string, string>();
    const extra: string[] = [];
    for (let index = 0; index < args.length; index++) {
      const arg = args[index]!;
      if (arg === "--write") continue;
      if (arg === "--renamed") {
        const [from, to] = (args[++index] ?? "").split("=");
        if (!from || !to) throw new Error("--renamed takes old=new");
        renamed.set(to, from);
        continue;
      }
      extra.push(arg);
    }
    const manifest = existsSync(MANIFEST_PATH) ? readManifest() : { files: {} };
    const updated = updateManifest(manifest, extra, renamed);
    writeFileSync(MANIFEST_PATH, `${JSON.stringify(updated, null, 2)}\n`);
    console.log(`Wrote ${Object.keys(updated.files).length} entries to ${MANIFEST_PATH}`);
  }
}
