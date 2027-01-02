#!/usr/bin/env bun
/** Weekly, aggregate-only report. See docs/analytics.md. No network or identity joins. */
import { readFileSync } from "node:fs";
import { isPageView, parseLine } from "./site-traffic-report";

const families = [
  "home",
  "devices",
  "learn",
  "compare",
  "tools",
  "features",
  "phone",
  "other",
  "unknown",
];
const devices = ["Mobile", "Desktop", "Tablet", "unknown"];
const locales = ["en", "pt", "unknown"];
const targets = ["views", "signup", "sign_in", "demo", "app_store", "play_store", "other"];
const unavailable = "unavailable";
const columns = "surface|entry|device|locale|target|events|all_events";

function weekEnd(start: string) {
  const ms = Date.parse(start);
  if (
    !/^\d{4}-\d\d-\d\d$/.test(start) ||
    !Number.isFinite(ms) ||
    new Date(ms).toISOString().slice(0, 10) !== start
  )
    throw Error("Expected an ISO week start date");
  return new Date(ms + 7 * 86400000).toISOString().slice(0, 10);
}

function surface(field: string) {
  return `multiIf(${field} IS NULL OR ${field}='', 'unknown', ${field} IN ('/','/pt','/pt/'), 'home',
  ${families
    .slice(1, -2)
    .map((key) => `match(${field}, '^/(pt/)?${key}(/|$)'), '${key}'`)
    .join(",\n  ")}, 'other')`;
}

/** Classify before returning rows. Count entry mix weighted by events, not unique sessions. */
export function weeklyQuery(start: string) {
  return `SELECT ${surface("properties.$pathname")} AS surface,
  ${surface("session.$entry_pathname")} AS entry,
  if(properties.$device_type IN ('Mobile','Desktop','Tablet'), properties.$device_type, 'unknown') AS device,
  multiIf(properties.$pathname IS NULL OR properties.$pathname='', 'unknown',
    match(properties.$pathname, '^/pt(/|$)'), 'pt', 'en') AS locale,
  multiIf(event='$pageview','views',properties.target IN ('signup','sign_in','demo','app_store','play_store'), properties.target, 'other') AS target,
  count() AS events, sum(count()) OVER () AS all_events
FROM events
WHERE {filters} AND event IN ('$pageview','cta_clicked')
  AND timestamp >= toDateTime('${start}', 'UTC') AND timestamp < toDateTime('${weekEnd(start)}', 'UTC')
GROUP BY surface, entry, device, locale, target
ORDER BY events DESC LIMIT 10000`;
}

export function taggedArrivals(log: string, start: string) {
  const end = weekEnd(start);
  let lines = 0,
    arrivals = 0;
  for (const raw of log.split("\n")) {
    const row = parseLine(raw);
    if (!row || row.day < start || row.day >= end) continue;
    lines++;
    if (!row.crawler && isPageView(row) && row.path === "/signup" && row.src?.startsWith("site-"))
      arrivals++;
  }
  return lines ? arrivals : null;
}

const counts = [
  "searchImpressions",
  "organicClicks",
  "listingViews",
  "firstInstalls",
  "cloudAccounts",
  "crashFreeSessions",
  "sessions",
  "launchErrors",
  "registrationErrors",
  "verificationErrors",
  "firstSaveErrors",
] as const;
type Counts = Partial<Record<(typeof counts)[number], number | null>>;
const platforms = ["all", "android", "ios", "web"];
type Metrics = Counts & { platform: string; language: string; release: string };

function checkMetrics(row: Metrics) {
  if (
    !row ||
    !platforms.includes(row.platform) ||
    !["all", ...locales].includes(row.language) ||
    typeof row.release !== "string" ||
    !/^(?:unknown|v?\d+(?:\.\d+){1,3}(?:[-+]\d+)?)$/.test(row.release)
  )
    throw Error("Expected platform, language and version");
  for (const [key, value] of Object.entries(row)) {
    if (["platform", "language", "release"].includes(key)) continue;
    if (
      !counts.includes(key as keyof Counts) ||
      !(value === null || (typeof value === "number" && Number.isSafeInteger(value) && value >= 0))
    )
      throw Error("Only approved aggregate counts are accepted");
  }
  if (row.sessions != null && row.crashFreeSessions != null && row.crashFreeSessions > row.sessions)
    throw Error("Crash-free sessions exceed sessions");
}

export function report(start: string, stats: Metrics[], table?: string, arrivals?: number | null) {
  const out = [
    `# Cloud acquisition · ${start} to ${weekEnd(start)} (exclusive, UTC)`,
    "",
    `Tagged /signup requests · ${arrivals ?? unavailable}`,
    "",
    "## Weekly reach and service health",
    "",
    ["platform", "language", "release", ...counts].join(" | "),
    Array(counts.length + 3)
      .fill("---")
      .join(" | "),
  ];
  if (!stats.length)
    out.push(["all", "all", "unknown", ...counts.map(() => unavailable)].join(" | "));
  for (const row of stats) {
    checkMetrics(row);
    out.push(
      [row.platform, row.language, row.release, ...counts.map((k) => row[k] ?? unavailable)].join(
        " | ",
      ),
    );
  }
  out.push("", "## Site events", "");
  if (!table) return [...out, unavailable].join("\n");
  const [header, ...lines] = table.trim().split(/\r?\n/);
  if (header !== columns || !lines.length)
    throw Error("Expected the complete weekly site query with header");
  const byPage = new Map<string, number[]>(),
    byEntry = new Map<string, number[]>();
  let total = 0,
    views = 0,
    expected: number | undefined;
  const seen = new Set<string>();
  for (const line of lines) {
    const parts = line.split("|");
    const [page, entry, device, locale, target, n, all] = parts as [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    if (
      parts.length !== 7 ||
      !families.includes(page) ||
      !families.includes(entry) ||
      !devices.includes(device) ||
      !locales.includes(locale) ||
      !targets.includes(target) ||
      ![n, all].every((x) => /^[1-9]\d*$/.test(x) && Number.isSafeInteger(Number(x)))
    )
      throw Error("Unexpected site dimension or count");
    const key = parts.slice(0, 5).join("|");
    if (seen.has(key)) throw Error("Duplicate aggregate");
    seen.add(key);
    expected ??= Number(all);
    if (expected !== Number(all)) throw Error("Inconsistent totals");
    total += Number(n);
    if (target === "views") views += Number(n);
    for (const [map, group] of [
      [byPage, page],
      [byEntry, entry],
    ] as const) {
      const bucket = `${group} | ${device} | ${locale}`;
      const row = map.get(bucket) ?? targets.map(() => 0);
      row[targets.indexOf(target)]! += Number(n);
      map.set(bucket, row);
    }
  }
  if (total !== expected) throw Error("Truncated or inconsistent site export");
  out.push(`${views} page views · ${total - views} clicks`);
  for (const [label, map] of [
    ["Page of event", byPage],
    ["Entry page of these events", byEntry],
  ] as const) {
    out.push(
      "",
      [label, "device", "page language", ...targets].join(" | "),
      Array(targets.length + 3)
        .fill("---")
        .join(" | "),
    );
    for (const [group, row] of [...map].sort()) out.push([group, ...row].join(" | "));
  }
  return out.join("\n");
}

if (import.meta.main) {
  const [command, start, stats, site, log] = Bun.argv.slice(2);
  if (command === "query" && start) console.log(weeklyQuery(start));
  else if (command === "report" && start && stats) {
    const read = (file: string) => readFileSync(file, "utf8");
    console.log(
      report(
        start,
        JSON.parse(read(stats)),
        site && site !== "-" ? read(site) : undefined,
        log ? taggedArrivals(read(log), start) : null,
      ),
    );
  } else
    throw Error("Use query YYYY-MM-DD or report YYYY-MM-DD totals.json [site.psv|-] [app.log]");
}
