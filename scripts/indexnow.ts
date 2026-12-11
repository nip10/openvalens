#!/usr/bin/env bun
/**
 * IndexNow for openvalens.com (#582): tells Bing, Copilot and the other
 * IndexNow engines which site URLs were added, changed or removed, so they
 * recrawl the device list and the changelog soon after a deploy rather than
 * weeks later. Ported from Wonder Money (`apps/landing/scripts/indexnow-submit.mjs`).
 *
 * The site deploys from Coolify, outside GitHub, so this runs on a schedule
 * (`.github/workflows/indexnow.yml`) and compares the **live** sitemap with
 * the snapshot it saved after its last successful run:
 *
 *   added    a URL only the live sitemap lists
 *   changed  a URL whose <lastmod> differs from the snapshot
 *   removed  a URL only the snapshot lists (engines then see its 404 or redirect)
 *
 * and POSTs them to api.indexnow.org, which shares them with every IndexNow
 * engine. Nothing changed: nothing is sent. With no snapshot yet (the first
 * run, or an evicted cache) every live URL counts as added.
 *
 * It never exits non-zero for a network problem: an unreachable sitemap, a
 * missing key file or a refused POST is logged, the snapshot is left as it was
 * so the next run tries again, and the run ends with exit code 0.
 *
 *   bun scripts/indexnow.ts [--state <file>] [--dry-run]
 *
 * `--state` defaults to `.indexnow/sitemap.json`; `--dry-run` lists the URLs
 * and posts nothing (and saves nothing). The key is not a secret: the site
 * serves it at KEY_LOCATION.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const SITE = "https://openvalens.com";
export const KEY = "7fdd063fd999ac84e52b7e5d101ebf00";
export const KEY_LOCATION = `${SITE}/${KEY}.txt`;
export const ENDPOINT = "https://api.indexnow.org/indexnow";
/** Tried in order; Astro's sitemap integration writes `sitemap-index.xml`. */
export const SITEMAP_PATHS = ["/sitemap.xml", "/sitemap-index.xml"] as const;
/** The protocol's limit per POST. */
export const MAX_URLS_PER_REQUEST = 10_000;
const TIMEOUT_MS = 15_000;
const USER_AGENT = "OpenValensIndexNow/1.0 (+https://openvalens.com)";

/** Every sitemap URL with its <lastmod> (null when it has none). */
export type SitemapEntries = Map<string, string | null>;

export type Snapshot = { site: string; savedAt: string; urls: Record<string, string | null> };

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;
type Log = Pick<Console, "log" | "warn">;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (text: string) =>
  text.trim().replace(/&(amp|lt|gt|quot|apos);/g, (_, name: string) => ENTITIES[name]!);
const tag = (block: string, name: string) => {
  const match = new RegExp(`<${name}>([^<]*)</${name}>`).exec(block);
  return match ? decode(match[1]!) : null;
};

export function isSitemapIndex(xml: string): boolean {
  return /<sitemapindex[\s>]/.test(xml);
}

/** The child sitemaps' URLs in a sitemap index. */
export function parseSitemapIndex(xml: string): string[] {
  return [...xml.matchAll(/<sitemap>([\s\S]*?)<\/sitemap>/g)]
    .map(([, block]) => tag(block!, "loc"))
    .filter((loc): loc is string => Boolean(loc));
}

/** A urlset's URLs, each with its <lastmod>. */
export function parseUrlset(xml: string): SitemapEntries {
  const entries: SitemapEntries = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = tag(block!, "loc");
    if (loc) entries.set(loc, tag(block!, "lastmod"));
  }
  return entries;
}

export type Changes = { added: string[]; changed: string[]; removed: string[] };

/** What changed between the last snapshot and the live sitemap, each list sorted. */
export function diffSitemaps(previous: SitemapEntries | null, live: SitemapEntries): Changes {
  const before = previous ?? new Map<string, string | null>();
  const added: string[] = [];
  const changed: string[] = [];
  for (const [loc, lastmod] of live) {
    if (!before.has(loc)) added.push(loc);
    else if (lastmod !== before.get(loc)) changed.push(loc);
  }
  const removed = [...before.keys()].filter((loc) => !live.has(loc));
  return { added: added.sort(), changed: changed.sort(), removed: removed.sort() };
}

/** Only this host's URLs: IndexNow refuses a batch with another host in it. */
export function sameHost(urls: readonly string[], site = SITE): string[] {
  const { host } = new URL(site);
  return urls.filter((url) => {
    try {
      return new URL(url).host === host;
    } catch {
      return false;
    }
  });
}

export function snapshotOf(entries: SitemapEntries, now: Date, site = SITE): Snapshot {
  return {
    site,
    savedAt: now.toISOString(),
    urls: Object.fromEntries([...entries].sort(([a], [b]) => a.localeCompare(b))),
  };
}

export function entriesOf(snapshot: Snapshot): SitemapEntries {
  return new Map(Object.entries(snapshot.urls));
}

/** A sitemap's text, or an error. Redirects are not followed: a redirect is not a sitemap. */
async function fetchXml(fetchImpl: Fetch, url: string): Promise<string> {
  const response = await fetchImpl(url, {
    redirect: "manual",
    headers: { "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status !== 200) throw new Error(`${url} answered ${response.status}`);
  const text = await response.text();
  if (!/<(urlset|sitemapindex)[\s>]/.test(text)) throw new Error(`${url} is not a sitemap`);
  return text;
}

/** The live sitemap, following one level of sitemap index. Throws when it cannot be read. */
export async function fetchLiveSitemap(fetchImpl: Fetch, site = SITE): Promise<SitemapEntries> {
  const errors: string[] = [];
  for (const path of SITEMAP_PATHS) {
    let root: string;
    try {
      root = await fetchXml(fetchImpl, `${site}${path}`);
    } catch (error) {
      errors.push((error as Error).message);
      continue;
    }
    if (!isSitemapIndex(root)) return parseUrlset(root);
    const children = parseSitemapIndex(root);
    if (children.length === 0) throw new Error(`${site}${path} lists no sitemap`);
    const entries: SitemapEntries = new Map();
    for (const child of children)
      for (const [loc, lastmod] of parseUrlset(await fetchXml(fetchImpl, child)))
        entries.set(loc, lastmod);
    return entries;
  }
  throw new Error(`no sitemap found (${errors.join("; ")})`);
}

/** POSTs the URLs, at most MAX_URLS_PER_REQUEST at a time. Returns each request's status. */
export async function submitUrls(
  fetchImpl: Fetch,
  urls: readonly string[],
  site = SITE,
): Promise<number[]> {
  const { host } = new URL(site);
  const statuses: number[] = [];
  for (let start = 0; start < urls.length; start += MAX_URLS_PER_REQUEST) {
    const response = await fetchImpl(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8", "user-agent": USER_AGENT },
      body: JSON.stringify({
        host,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList: urls.slice(start, start + MAX_URLS_PER_REQUEST),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    statuses.push(response.status);
  }
  return statuses;
}

export type RunResult = {
  /** URLs IndexNow accepted (200 or 202). */
  submitted: string[];
  /** Why nothing was submitted, when nothing was. */
  skipped?: string;
  statuses?: number[];
  /** The snapshot to keep for the next run, or null to keep the old one. */
  snapshot: Snapshot | null;
};

/** The whole run, without touching the disk. Never throws. */
export async function runIndexNow(options: {
  previous: Snapshot | null;
  fetchImpl?: Fetch;
  now?: Date;
  dryRun?: boolean;
  log?: Log;
}): Promise<RunResult> {
  const fetchImpl = options.fetchImpl ?? ((input, init) => fetch(input, init));
  const log = options.log ?? console;
  const skip = (reason: string): RunResult => {
    log.log(`IndexNow: ${reason}`);
    return { submitted: [], skipped: reason, snapshot: null };
  };
  try {
    const live = await fetchLiveSitemap(fetchImpl);
    const snapshot = snapshotOf(live, options.now ?? new Date());
    const previous = options.previous ? entriesOf(options.previous) : null;
    const { added, changed, removed } = diffSitemaps(previous, live);
    const urls = sameHost([...added, ...changed, ...removed]);
    const summary = `${added.length} added, ${changed.length} changed, ${removed.length} removed`;
    // Nothing changed: the old snapshot still holds, so keep it.
    if (urls.length === 0)
      return skip(`no URL changed since the last run (${live.size} in the sitemap).`);
    if (options.dryRun) {
      log.log(`IndexNow: dry run, would submit ${urls.length} URLs (${summary}):`);
      for (const url of urls) log.log(`  ${url}`);
      return { submitted: [], skipped: "dry run", snapshot: null };
    }

    // The engines check the key file before they accept anything; without it
    // a submission is wasted, so wait for the site to serve it.
    const keyFile = await fetchImpl(KEY_LOCATION, {
      redirect: "manual",
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const served = keyFile.status === 200 ? (await keyFile.text()).trim() : null;
    if (served !== KEY)
      return skip(
        `${KEY_LOCATION} does not serve the key yet (${keyFile.status}); nothing submitted, the next run retries.`,
      );

    const statuses = await submitUrls(fetchImpl, urls);
    // 200 OK and 202 Accepted (key check pending) both mean received.
    if (statuses.some((status) => status !== 200 && status !== 202)) {
      log.warn(
        `IndexNow: ${ENDPOINT} answered ${statuses.join(", ")} for ${urls.length} URLs (${summary}); the next run retries.`,
      );
      return { submitted: [], statuses, snapshot: null };
    }
    log.log(
      `IndexNow: submitted ${urls.length} URLs (${summary}); ${ENDPOINT} answered ${statuses.join(", ")}.`,
    );
    for (const url of urls) log.log(`  ${url}`);
    return { submitted: urls, statuses, snapshot };
  } catch (error) {
    log.warn(
      `IndexNow: ${error instanceof Error ? error.message : String(error)}; nothing submitted.`,
    );
    return { submitted: [], skipped: "error", snapshot: null };
  }
}

function readSnapshot(path: string, log: Log): Snapshot | null {
  if (!existsSync(path)) return null;
  try {
    const snapshot = JSON.parse(readFileSync(path, "utf8")) as Snapshot;
    if (snapshot.site !== SITE || typeof snapshot.urls !== "object") return null;
    return snapshot;
  } catch {
    log.warn(`IndexNow: ${path} is not a snapshot; treating this as the first run.`);
    return null;
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const stateIndex = args.indexOf("--state");
  const statePath = stateIndex >= 0 ? args[stateIndex + 1]! : ".indexnow/sitemap.json";
  const previous = readSnapshot(statePath, console);
  if (!previous) console.log(`IndexNow: no snapshot at ${statePath}; every live URL is new.`);
  const result = await runIndexNow({ previous, dryRun: args.includes("--dry-run") });
  if (result.snapshot) {
    mkdirSync(dirname(statePath), { recursive: true });
    writeFileSync(statePath, `${JSON.stringify(result.snapshot, null, 2)}\n`);
  }
  // For the workflow: whether a new snapshot was written (and should be cached).
  if (process.env.GITHUB_OUTPUT)
    writeFileSync(process.env.GITHUB_OUTPUT, `snapshot=${result.snapshot ? "new" : "same"}\n`, {
      flag: "a",
    });
  process.exit(0);
}
