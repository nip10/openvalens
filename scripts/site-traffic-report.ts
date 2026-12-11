#!/usr/bin/env bun
/**
 * #584 — daily, aggregate traffic counts from an nginx access log, with no
 * third-party script and no personal data.
 *
 * It reads nginx `combined` (or the nginx image's `main`, which appends
 * `X-Forwarded-For`) lines from files or stdin, ignores anything else (the
 * image's start-up lines), and counts per UTC day:
 *
 * - **page views** by page and referrer class (`referrer-class.ts`), for
 *   requests that are not from a bot;
 * - the **`utm_source` and `src`** values of those page views (`src` is what
 *   the website's sign-up links carry, `site-<section>`);
 * - **crawler fetches** by known AI and search agent, and by page.
 *
 * What it never outputs: IP addresses or `X-Forwarded-For`, user agents of
 * people (a bot is named only by its entry in {@link CRAWLER_AGENTS}), query
 * strings other than `utm_source` and `src`, and any path segment that looks
 * like an id or a token (it becomes `:id`).
 *
 *   docker logs --since 168h <container> 2>/dev/null \
 *     | bun scripts/site-traffic-report.ts [--format markdown|json] [--json-out <file>]
 *   bun scripts/site-traffic-report.ts access.log [more.log …]
 *
 * See docs/analytics.md, "Search and AI visibility".
 */
import { readFileSync, writeFileSync } from "node:fs";

import { classifyReferrer, REFERRER_CLASSES, type ReferrerClass } from "./referrer-class";

/**
 * Crawlers by the token in their user agent, most specific first. Google-Extended
 * and Applebot-Extended are robots.txt tokens only; they never fetch, so they
 * are not here (their crawling shows up as Googlebot and Applebot).
 */
export const CRAWLER_AGENTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "DuckAssistBot",
  "Applebot",
  "CCBot",
  "Googlebot",
  "Bingbot",
] as const;

export type CrawlerAgent = (typeof CRAWLER_AGENTS)[number];

/** Anything else that says it is automated: counted as a total, never named. */
const OTHER_BOT =
  /bot\b|bot\/|crawl|spider|slurp|scrape|fetch|preview|headless|curl\/|wget\/|python-|go-http-client|node-fetch|axios\/|java\/|libwww|httpclient|okhttp|monitor|uptime|lighthouse/iu;

/** `src` on the website's sign-up links (`site-<section>`). */
const SRC_VALUE = /^[a-z0-9-]{1,40}$/u;
/** A campaign source such as `chatgpt.com` or `newsletter`. */
const UTM_SOURCE_VALUE = /^[a-z0-9._-]{1,40}$/u;
/** Counted under this name when a value is present but not a plain token. */
export const UNRECOGNISED = "(unrecognised)";

// `$remote_addr - $remote_user [$time_local] "$request" $status $bytes "$referer" "$user_agent"`,
// anywhere in the line so a `docker logs -t` timestamp in front does no harm.
const COMBINED_LINE =
  /\S+ \S+ \S+ \[([^\]]+)\] "([A-Z]+) (\S+)[^"]*" (\d{3}) \S+ "((?:[^"\\]|\\.)*)" "((?:[^"\\]|\\.)*)"/u;

const MONTHS: Record<string, string> = {
  Jan: "01",
  Feb: "02",
  Mar: "03",
  Apr: "04",
  May: "05",
  Jun: "06",
  Jul: "07",
  Aug: "08",
  Sep: "09",
  Oct: "10",
  Nov: "11",
  Dec: "12",
};

/** One access-log line, reduced to what the report may use. No IP, no raw user agent. */
export type LogEntry = {
  /** UTC day, `YYYY-MM-DD`. */
  day: string;
  method: string;
  status: number;
  /** Path without the query, ids replaced by `:id`. */
  path: string;
  utmSource: string | null;
  src: string | null;
  referrer: string;
  crawler: CrawlerAgent | "other-bot" | null;
};

/** `10/Dec/2026:13:55:36 +0100` → `2026-12-10` in UTC. */
export function utcDay(timeLocal: string): string | null {
  const match = /^(\d{2})\/([A-Za-z]{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})$/u.exec(
    timeLocal,
  );
  const month = match && MONTHS[match[2]!];
  if (!match || !month) return null;
  const [, dd, , yyyy, hh, mi, ss, zone] = match;
  const iso = `${yyyy}-${month}-${dd}T${hh}:${mi}:${ss}${zone!.slice(0, 3)}:${zone!.slice(3)}`;
  const time = new Date(iso);
  return Number.isNaN(time.getTime()) ? null : time.toISOString().slice(0, 10);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * Whether a path segment looks like an id or a token (an invitation id, a
 * sign-in token) rather than a page name: a UUID, a number, or a run of 12 or
 * more characters with a digit in it. Page slugs (`garmin-without-garmin-connect`)
 * stay as they are.
 */
export function isIdSegment(segment: string): boolean {
  if (UUID.test(segment) || /^\d+$/u.test(segment)) return true;
  return segment.split(/[-_.~]/u).some((part) => part.length >= 12 && /\d/u.test(part));
}

/** The request path without its query or fragment, with id-like segments replaced. */
export function normalizePath(target: string): string {
  let path = target.split(/[?#]/u, 1)[0] ?? "/";
  if (!path.startsWith("/")) path = "/";
  let decoded = path;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    // Keep the raw path; it is still only a path.
  }
  const segments = decoded
    .split("/")
    .map((segment) => (segment && isIdSegment(segment) ? ":id" : segment));
  let normalized = segments.join("/");
  if (normalized.length > 1 && normalized.endsWith("/")) normalized = normalized.slice(0, -1);
  return normalized.length > 120 ? `${normalized.slice(0, 120)}…` : normalized || "/";
}

function queryValue(target: string, name: string, shape: RegExp): string | null {
  const query = target.split("#", 1)[0]?.split("?").slice(1).join("?") ?? "";
  if (!query) return null;
  let value: string | null;
  try {
    value = new URLSearchParams(query).get(name);
  } catch {
    return null;
  }
  if (value === null) return null;
  const token = value.trim().toLowerCase();
  if (!token) return null;
  return shape.test(token) ? token : UNRECOGNISED;
}

/** The crawler a user agent names, `other-bot` for other automation, null for a person. */
export function crawlerOf(userAgent: string): CrawlerAgent | "other-bot" | null {
  const ua = userAgent.toLowerCase();
  for (const agent of CRAWLER_AGENTS) {
    if (ua.includes(agent.toLowerCase())) return agent;
  }
  return OTHER_BOT.test(userAgent) ? "other-bot" : null;
}

/** Parses one log line, or null for anything that is not an access-log line. */
export function parseLine(line: string): LogEntry | null {
  const match = COMBINED_LINE.exec(line);
  if (!match) return null;
  const [, timeLocal, method, target, status, referrer, userAgent] = match;
  const day = utcDay(timeLocal!);
  if (!day) return null;
  return {
    day,
    method: method!,
    status: Number(status),
    path: normalizePath(target!),
    utmSource: queryValue(target!, "utm_source", UTM_SOURCE_VALUE),
    src: queryValue(target!, "src", SRC_VALUE),
    referrer: referrer === "-" ? "" : referrer!,
    crawler: crawlerOf(userAgent!),
  };
}

/** Files and API calls; a page is a path with no extension, or `.html`. */
const ASSET_PATH = /\.(?!html?$)[a-z0-9]{1,8}$/iu;
const NOT_A_PAGE = /^\/(?:api|rpc|assets|\.well-known)(?:\/|$)/u;

/** Whether a person's request counts as a page view. */
export function isPageView(entry: LogEntry): boolean {
  if (entry.method !== "GET") return false;
  if (!(entry.status >= 200 && entry.status < 300) && entry.status !== 304) return false;
  return !ASSET_PATH.test(entry.path) && !NOT_A_PAGE.test(entry.path);
}

type ClassCounts = Record<ReferrerClass, number>;

export type DayReport = {
  day: string;
  pageViews: {
    total: number;
    byReferrerClass: ClassCounts;
    byPage: Record<string, ClassCounts & { total: number }>;
  };
  /** Page views by the campaign values they carried. */
  attribution: { utm_source: Record<string, number>; src: Record<string, number> };
  crawlers: {
    byAgent: Partial<Record<CrawlerAgent, number>>;
    byAgentAndPage: Partial<Record<CrawlerAgent, Record<string, number>>>;
    /** Requests from other automation; never named. */
    otherBots: number;
  };
};

export type TrafficReport = { from: string | null; to: string | null; days: DayReport[] };

const emptyClasses = (): ClassCounts =>
  Object.fromEntries(REFERRER_CLASSES.map((name) => [name, 0])) as ClassCounts;

const bump = (counts: Record<string, number>, key: string) => {
  counts[key] = (counts[key] ?? 0) + 1;
};

/** Aggregates log lines into daily counts. Lines that are not access-log lines are skipped. */
export function buildReport(
  lines: Iterable<string>,
  options: { ownHosts?: readonly string[] } = {},
): TrafficReport {
  const days = new Map<string, DayReport>();
  const dayOf = (day: string): DayReport => {
    let report = days.get(day);
    if (!report) {
      report = {
        day,
        pageViews: { total: 0, byReferrerClass: emptyClasses(), byPage: {} },
        attribution: { utm_source: {}, src: {} },
        crawlers: { byAgent: {}, byAgentAndPage: {}, otherBots: 0 },
      };
      days.set(day, report);
    }
    return report;
  };

  for (const line of lines) {
    const entry = parseLine(line);
    if (!entry) continue;
    const report = dayOf(entry.day);

    if (entry.crawler === "other-bot") {
      report.crawlers.otherBots += 1;
      continue;
    }
    if (entry.crawler) {
      bump(report.crawlers.byAgent, entry.crawler);
      const pages = (report.crawlers.byAgentAndPage[entry.crawler] ??= {});
      bump(pages, entry.path);
      continue;
    }
    if (!isPageView(entry)) continue;

    const referrerClass = classifyReferrer(entry.referrer, entry.utmSource, options.ownHosts);
    report.pageViews.total += 1;
    report.pageViews.byReferrerClass[referrerClass] += 1;
    const page = (report.pageViews.byPage[entry.path] ??= { ...emptyClasses(), total: 0 });
    page[referrerClass] += 1;
    page.total += 1;
    if (entry.utmSource) bump(report.attribution.utm_source, entry.utmSource);
    if (entry.src) bump(report.attribution.src, entry.src);
  }

  const sorted = [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
  return { from: sorted[0]?.day ?? null, to: sorted.at(-1)?.day ?? null, days: sorted };
}

const byCountDesc = ([a, x]: [string, number], [b, y]: [string, number]) =>
  y - x || a.localeCompare(b);

/** A short Markdown summary of the report: page views, campaign values, crawler fetches. */
export function renderMarkdown(report: TrafficReport): string {
  const out: string[] = [];
  out.push(
    report.from
      ? `# Site traffic, ${report.from} to ${report.to} (UTC)`
      : "# Site traffic: no access-log lines",
  );
  if (!report.from) return `${out.join("\n")}\n`;

  out.push("", "## Page views by referrer class", "");
  out.push(`| Day | Page | ${REFERRER_CLASSES.join(" | ")} | Total |`);
  out.push(`| --- | --- | ${REFERRER_CLASSES.map(() => "---:").join(" | ")} | ---: |`);
  for (const day of report.days) {
    const pages = Object.entries(day.pageViews.byPage).sort(
      ([a, x], [b, y]) => y.total - x.total || a.localeCompare(b),
    );
    for (const [path, counts] of pages) {
      out.push(
        `| ${day.day} | \`${path}\` | ${REFERRER_CLASSES.map((name) => counts[name]).join(" | ")} | ${counts.total} |`,
      );
    }
    out.push(
      `| ${day.day} | **all** | ${REFERRER_CLASSES.map((name) => day.pageViews.byReferrerClass[name]).join(" | ")} | ${day.pageViews.total} |`,
    );
  }

  const attribution = report.days.flatMap((day) => [
    ...Object.entries(day.attribution.src)
      .sort(byCountDesc)
      .map(([value, count]) => `| ${day.day} | \`src\` | \`${value}\` | ${count} |`),
    ...Object.entries(day.attribution.utm_source)
      .sort(byCountDesc)
      .map(([value, count]) => `| ${day.day} | \`utm_source\` | \`${value}\` | ${count} |`),
  ]);
  if (attribution.length > 0) {
    out.push("", "## Campaign values", "", "| Day | Parameter | Value | Page views |");
    out.push("| --- | --- | --- | ---: |", ...attribution);
  }

  out.push("", "## Crawler fetches", "", "| Day | Agent | Fetches | Top pages |");
  out.push("| --- | --- | ---: | --- |");
  for (const day of report.days) {
    for (const [agent, count] of Object.entries(day.crawlers.byAgent).sort(byCountDesc)) {
      const top = Object.entries(day.crawlers.byAgentAndPage[agent as CrawlerAgent] ?? {})
        .sort(byCountDesc)
        .slice(0, 3)
        .map(([path, n]) => `\`${path}\` ${n}`)
        .join(", ");
      out.push(`| ${day.day} | ${agent} | ${count} | ${top} |`);
    }
    if (day.crawlers.otherBots > 0) {
      out.push(`| ${day.day} | other automation | ${day.crawlers.otherBots} | |`);
    }
  }
  return `${out.join("\n")}\n`;
}

function parseArgs(argv: string[]) {
  const files: string[] = [];
  let format: "markdown" | "json" = "markdown";
  let jsonOut: string | null = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg === "--format") {
      const value = argv[++i];
      if (value !== "markdown" && value !== "json") throw new Error("--format markdown|json");
      format = value;
    } else if (arg === "--json-out") {
      jsonOut = argv[++i] ?? null;
      if (!jsonOut) throw new Error("--json-out <file>");
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown option ${arg}`);
    } else {
      files.push(arg);
    }
  }
  return { files, format, jsonOut };
}

if (import.meta.main) {
  let args: ReturnType<typeof parseArgs>;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(
      `${(error as Error).message}\nusage: bun scripts/site-traffic-report.ts [--format markdown|json] [--json-out <file>] [access.log …] (stdin when no file)`,
    );
    process.exit(2);
  }
  const text =
    args.files.length > 0
      ? args.files.map((file) => readFileSync(file, "utf8")).join("\n")
      : await Bun.stdin.text();
  const report = buildReport(text.split("\n"));
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (args.jsonOut) writeFileSync(args.jsonOut, json);
  process.stdout.write(args.format === "json" ? json : renderMarkdown(report));
}
