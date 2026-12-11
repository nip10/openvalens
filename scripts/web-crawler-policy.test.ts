import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";

/**
 * #578 — the web app stays out of search results on every instance. The
 * header half (`X-Robots-Tag`) is covered by `render-web-security-headers.test.ts`
 * and the server's `security-config.test.ts`; this covers the files the web
 * image serves and the routing in front of it.
 */

const ROOT = join(import.meta.dir, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** The robots.txt rules as `[field, value]` pairs, comments dropped. */
function robotsRules(text: string): Array<[string, string]> {
  return text
    .split("\n")
    .map((line) => line.replace(/#.*$/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim()];
    });
}

describe("apps/web/public/robots.txt", () => {
  const rules = robotsRules(read("apps/web/public/robots.txt"));

  test("disallows everything for every crawler", () => {
    expect(rules[0]).toEqual(["user-agent", "*"]);
    expect(rules).toContainEqual(["disallow", "/"]);
  });

  test("keeps the OAuth/MCP metadata and the preview image fetchable", () => {
    expect(rules).toContainEqual(["allow", "/.well-known/"]);
    expect(rules).toContainEqual(["allow", "/og.png"]);
  });

  test("names only fields crawlers understand", () => {
    for (const [field] of rules) expect(["user-agent", "allow", "disallow"]).toContain(field);
  });
});

describe("apps/web/index.html", () => {
  const html = read("apps/web/index.html");

  test("asks crawlers not to index the shell", () => {
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  test("has no canonical or og:url pointing at the app", () => {
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
  });

  test("keeps the link-preview image so shared links still preview", () => {
    expect(html).toContain(
      '<meta property="og:image" content="https://app.openvalens.com/og.png" />',
    );
  });

  test("describes the product the same way as the website", () => {
    expect(html).toContain(
      'content="OpenValens is an open-source, private health record for labs, sleep, workouts, food and your watch. Hosted in the EU or on your own server."',
    );
  });
});

describe("serving /robots.txt", () => {
  test("nginx serves the file itself, never the SPA shell", () => {
    const conf = read("apps/web/nginx.conf");
    const block = conf.match(/location = \/robots\.txt \{([^}]*)\}/)?.[1] ?? "";
    expect(block).toContain("try_files /robots.txt =404;");
    expect(block).toContain("include /etc/nginx/security-headers/active.conf;");
  });

  test("the self-host proxy sends /robots.txt to the web app, not the API", () => {
    const caddy = read("deploy/Caddyfile");
    const apiPaths = caddy.match(/@api path ([^\n]+)/)?.[1]?.split(/\s+/) ?? [];
    expect(apiPaths.length).toBeGreaterThan(0);
    expect(apiPaths.some((path) => "/robots.txt".startsWith(path.replace(/\*$/, "")))).toBe(false);
    expect(apiPaths).toContain("/.well-known/openvalens");
  });
});
