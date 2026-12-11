import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";

import {
  buildReport,
  crawlerOf,
  isIdSegment,
  normalizePath,
  parseLine,
  renderMarkdown,
  utcDay,
} from "./site-traffic-report";

/** #584 — aggregate counts from the site's nginx access log, with no personal data. */

const HUMAN_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const OAI_SEARCH_UA =
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot";
const CHATGPT_USER_UA =
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot";
const CLAUDE_USER_UA = "Mozilla/5.0 (compatible; Claude-User/1.0; +Claude-User@anthropic.com)";
const GOOGLEBOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BINGBOT_UA =
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36";

const IP = "203.0.113.42";
const FORWARDED = "198.51.100.7";

/** One line in the nginx image's `main` format (combined + X-Forwarded-For). */
function line(opts: {
  time?: string;
  method?: string;
  target: string;
  status?: number;
  referrer?: string;
  ua?: string;
}): string {
  return `${IP} - - [${opts.time ?? "10/Dec/2026:13:55:36 +0000"}] "${opts.method ?? "GET"} ${opts.target} HTTP/1.1" ${opts.status ?? 200} 5120 "${opts.referrer ?? "-"}" "${opts.ua ?? HUMAN_UA}" "${FORWARDED}"`;
}

const FIXTURE = [
  "/docker-entrypoint.sh: Configuration complete; ready for start up",
  line({ target: "/", referrer: "https://chatgpt.com/" }),
  line({ target: "/?utm_source=chatgpt.com" }),
  line({ target: "/devices", referrer: "https://www.google.pt/" }),
  line({ target: "/devices" }),
  line({ target: "/compare/garmin-connect?utm_source=Newsletter&ref=a@b.example" }),
  line({ target: "/styles.css", referrer: "https://openvalens.com/" }),
  line({ target: "/og.png" }),
  line({ target: "/missing", status: 404 }),
  line({ method: "POST", target: "/" }),
  line({ target: "/robots.txt", ua: OAI_SEARCH_UA }),
  line({ target: "/", ua: OAI_SEARCH_UA }),
  line({ target: "/devices?utm_source=chatgpt.com", ua: CHATGPT_USER_UA }),
  line({ target: "/", ua: CLAUDE_USER_UA }),
  line({ target: "/sitemap.xml", ua: GOOGLEBOT_UA }),
  line({ target: "/", ua: BINGBOT_UA }),
  line({ target: "/", ua: "curl/8.7.1" }),
  line({ target: "/", ua: "Mozilla/5.0 (compatible; SomeNewBot/0.1)" }),
  line({ time: "11/Dec/2026:00:30:00 +0100", target: "/", referrer: "https://www.bing.com/" }),
  line({ time: "11/Dec/2026:09:00:00 +0000", target: "/signup?src=site-hero" }),
  line({ time: "11/Dec/2026:09:01:00 +0000", target: "/signup?src=Site%20Hero%3Cscript%3E" }),
  line({
    time: "11/Dec/2026:09:02:00 +0000",
    target: "/accept-invitation/Xk2l9mQpR4sT7uVw8yZa1bCd",
  }),
];

describe("parseLine", () => {
  test("keeps only the day, method, status, path, campaign values, referrer and crawler", () => {
    const entry = parseLine(line({ target: "/devices?utm_source=chatgpt.com&email=x@y.example" }));
    expect(entry).toEqual({
      day: "2026-12-10",
      method: "GET",
      status: 200,
      path: "/devices",
      utmSource: "chatgpt.com",
      src: null,
      referrer: "",
      crawler: null,
    });
  });

  test("tolerates a docker logs -t timestamp in front", () => {
    const entry = parseLine(`2026-12-10T13:55:36.123456789Z ${line({ target: "/" })}`);
    expect(entry?.path).toBe("/");
  });

  test("skips lines that are not access-log lines", () => {
    expect(parseLine("2026/12/10 13:55:36 [notice] 1#1: start worker processes")).toBeNull();
    expect(parseLine("")).toBeNull();
  });
});

describe("utcDay", () => {
  test("converts the local time to a UTC day", () => {
    expect(utcDay("11/Dec/2026:00:30:00 +0100")).toBe("2026-12-10");
    expect(utcDay("10/Dec/2026:23:30:00 -0100")).toBe("2026-12-11");
    expect(utcDay("not a time")).toBeNull();
  });
});

describe("normalizePath", () => {
  test("drops the query and fragment and a trailing slash", () => {
    expect(normalizePath("/devices/?utm_source=x#top")).toBe("/devices");
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("*")).toBe("/");
  });

  test("replaces ids and tokens, keeps page slugs", () => {
    expect(normalizePath("/accept-invitation/Xk2l9mQpR4sT7uVw8yZa1bCd")).toBe(
      "/accept-invitation/:id",
    );
    expect(normalizePath("/x/0b0f4e9a-2f0e-4c2a-9a55-6f1f0e2c7d11")).toBe("/x/:id");
    expect(normalizePath("/compare/garmin-connect-alternative")).toBe(
      "/compare/garmin-connect-alternative",
    );
    expect(isIdSegment("top-10-apps")).toBe(false);
    expect(isIdSegment("12345")).toBe(true);
  });
});

describe("crawlerOf", () => {
  test("names known crawlers by their token only", () => {
    expect(crawlerOf(OAI_SEARCH_UA)).toBe("OAI-SearchBot");
    expect(crawlerOf(CHATGPT_USER_UA)).toBe("ChatGPT-User");
    expect(crawlerOf(CLAUDE_USER_UA)).toBe("Claude-User");
    expect(crawlerOf("Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)")).toBe(
      "ClaudeBot",
    );
    expect(crawlerOf("Mozilla/5.0 (compatible; Claude-SearchBot/1.0)")).toBe("Claude-SearchBot");
    expect(crawlerOf("Mozilla/5.0 (compatible; PerplexityBot/1.0)")).toBe("PerplexityBot");
    expect(crawlerOf("Mozilla/5.0 (compatible; Perplexity-User/1.0)")).toBe("Perplexity-User");
    expect(crawlerOf("Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)")).toBe(
      "GPTBot",
    );
    expect(crawlerOf(GOOGLEBOT_UA)).toBe("Googlebot");
    expect(crawlerOf(BINGBOT_UA)).toBe("Bingbot");
    expect(crawlerOf("Mozilla/5.0 (Applebot/0.1; +http://www.apple.com/go/applebot)")).toBe(
      "Applebot",
    );
    expect(crawlerOf("DuckAssistBot/1.2; (+http://duckduckgo.com/duckassistbot.html)")).toBe(
      "DuckAssistBot",
    );
    expect(crawlerOf("CCBot/2.0 (https://commoncrawl.org/faq/)")).toBe("CCBot");
  });

  test("other automation is a bot without a name, people are null", () => {
    expect(crawlerOf("curl/8.7.1")).toBe("other-bot");
    expect(crawlerOf("python-requests/2.32")).toBe("other-bot");
    expect(crawlerOf(HUMAN_UA)).toBeNull();
  });
});

describe("buildReport", () => {
  const report = buildReport(FIXTURE);
  const [dec10, dec11] = report.days;

  test("one entry per UTC day, in order", () => {
    expect(report.from).toBe("2026-12-10");
    expect(report.to).toBe("2026-12-11");
    expect(report.days.map((day) => day.day)).toEqual(["2026-12-10", "2026-12-11"]);
  });

  test("counts people's page views by page and referrer class", () => {
    // 11 Dec 00:30 +0100 is still 10 Dec in UTC.
    expect(dec10?.pageViews.total).toBe(6);
    expect(dec10?.pageViews.byReferrerClass).toEqual({
      ai_assistant: 2,
      search: 2,
      social: 0,
      direct: 1,
      internal: 0,
      other: 1,
    });
    expect(dec10?.pageViews.byPage["/"]).toMatchObject({ ai_assistant: 2, search: 1, total: 3 });
    expect(dec10?.pageViews.byPage["/devices"]).toMatchObject({ search: 1, direct: 1, total: 2 });
    // Files, errors and POSTs are not page views.
    expect(Object.keys(dec10?.pageViews.byPage ?? {}).sort()).toEqual([
      "/",
      "/compare/garmin-connect",
      "/devices",
    ]);
  });

  test("counts crawler fetches by agent and page; other automation only as a total", () => {
    expect(dec10?.crawlers.byAgent).toEqual({
      "OAI-SearchBot": 2,
      "ChatGPT-User": 1,
      "Claude-User": 1,
      Googlebot: 1,
      Bingbot: 1,
    });
    expect(dec10?.crawlers.byAgentAndPage["OAI-SearchBot"]).toEqual({ "/robots.txt": 1, "/": 1 });
    expect(dec10?.crawlers.byAgentAndPage.Googlebot).toEqual({ "/sitemap.xml": 1 });
    expect(dec10?.crawlers.otherBots).toBe(2);
  });

  test("keeps utm_source and src values, and nothing else from the query", () => {
    expect(dec10?.attribution.utm_source).toEqual({ "chatgpt.com": 1, newsletter: 1 });
    expect(dec11?.attribution.src).toEqual({ "site-hero": 1, "(unrecognised)": 1 });
    expect(dec11?.pageViews.byPage["/signup"]?.total).toBe(2);
    expect(dec11?.pageViews.byPage["/accept-invitation/:id"]?.total).toBe(1);
  });

  test("the output carries no IP, user agent, other query value or token", () => {
    const output = JSON.stringify(report) + renderMarkdown(report);
    for (const secret of [
      IP,
      FORWARDED,
      "Safari",
      "Macintosh",
      "SomeNewBot",
      "curl",
      "a@b.example",
      "ref=",
      "script",
      "Xk2l9mQpR4sT7uVw8yZa1bCd",
      "+https://openai.com",
    ]) {
      expect(output).not.toContain(secret);
    }
  });

  test("own hosts are internal navigation", () => {
    const own = buildReport([line({ target: "/devices", referrer: "https://openvalens.com/" })]);
    expect(own.days[0]?.pageViews.byReferrerClass.internal).toBe(1);
  });
});

describe("renderMarkdown", () => {
  test("renders the page, campaign and crawler tables", () => {
    const markdown = renderMarkdown(buildReport(FIXTURE));
    expect(markdown).toContain("# Site traffic, 2026-12-10 to 2026-12-11 (UTC)");
    expect(markdown).toContain(
      "| Day | Page | ai_assistant | search | social | direct | internal | other | Total |",
    );
    expect(markdown).toContain("| 2026-12-10 | `/` | 2 | 1 | 0 | 0 | 0 | 0 | 3 |");
    expect(markdown).toContain("| 2026-12-11 | `src` | `site-hero` | 1 |");
    expect(markdown).toContain("| 2026-12-10 | OAI-SearchBot | 2 | `/` 1, `/robots.txt` 1 |");
    expect(markdown).toContain("| 2026-12-10 | other automation | 2 | |");
    expect(markdown).not.toContain("| 2026-12-11 | other automation");
  });

  test("an empty log says so", () => {
    expect(renderMarkdown(buildReport([]))).toBe("# Site traffic: no access-log lines\n");
  });
});

describe("CLI", () => {
  test("reads stdin and prints JSON", () => {
    const result = spawnSync(
      process.execPath,
      [join(import.meta.dir, "site-traffic-report.ts"), "--format", "json"],
      { input: FIXTURE.join("\n"), encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout).days).toHaveLength(2);
  });

  test("rejects an unknown option", () => {
    const result = spawnSync(
      process.execPath,
      [join(import.meta.dir, "site-traffic-report.ts"), "--ip"],
      { input: "", encoding: "utf8" },
    );
    expect(result.status).toBe(2);
  });
});
