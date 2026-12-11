import { describe, expect, mock, test } from "bun:test";

import {
  diffSitemaps,
  ENDPOINT,
  KEY,
  KEY_LOCATION,
  MAX_URLS_PER_REQUEST,
  parseSitemapIndex,
  parseUrlset,
  runIndexNow,
  sameHost,
  SITE,
  snapshotOf,
  submitUrls,
  type SitemapEntries,
} from "./indexnow";

const NOW = new Date("2026-12-11T12:00:00Z");

const urlset = (entries: Array<[string, string?]>) =>
  `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries
    .map(
      ([path, lastmod]) =>
        `<url><loc>${SITE}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
    )
    .join("")}</urlset>`;
const index = (...children: string[]) =>
  `<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${children
    .map((child) => `<sitemap><loc>${child}</loc></sitemap>`)
    .join("")}</sitemapindex>`;

const map = (entries: Array<[string, string | null]>): SitemapEntries =>
  new Map(entries.map(([path, lastmod]) => [`${SITE}${path}`, lastmod]));

const quiet = () => ({ log: mock(() => {}), warn: mock(() => {}) });

/** A fake network: the live site's files by URL, and every IndexNow POST recorded. */
function network(live: Record<string, string | number>, indexNowStatus = 200) {
  const posts: Array<{ host: string; key: string; keyLocation: string; urlList: string[] }> = [];
  const fetchImpl = mock(async (url: string, init?: RequestInit) => {
    if (url === ENDPOINT) {
      posts.push(JSON.parse(String(init?.body)));
      return new Response(null, { status: indexNowStatus });
    }
    const body = live[url];
    if (body === undefined) return new Response("", { status: 301 });
    if (typeof body === "number") return new Response("", { status: body });
    return new Response(body);
  });
  return { fetchImpl, posts };
}

describe("parsing sitemaps", () => {
  test("reads a urlset with and without lastmod, decoding entities", () => {
    const xml = `${urlset([["/", "2026-12-01"], ["/devices"]])}`.replace(
      "/devices",
      "/devices?a=1&amp;b=2",
    );
    expect(parseUrlset(xml)).toEqual(
      map([
        ["/", "2026-12-01"],
        ["/devices?a=1&b=2", null],
      ]),
    );
  });

  test("reads a sitemap index's children", () => {
    expect(parseSitemapIndex(index(`${SITE}/sitemap-0.xml`, `${SITE}/sitemap-1.xml`))).toEqual([
      `${SITE}/sitemap-0.xml`,
      `${SITE}/sitemap-1.xml`,
    ]);
  });
});

describe("diffSitemaps", () => {
  test("finds added, changed and removed URLs only", () => {
    const previous = map([
      ["/", "2026-12-01"],
      ["/devices", "2026-12-01"],
      ["/old", "2026-11-01"],
      ["/changelog", null],
    ]);
    const live = map([
      ["/", "2026-12-01"],
      ["/devices", "2026-12-10"],
      ["/changelog", null],
      ["/compare/x", "2026-12-10"],
    ]);
    expect(diffSitemaps(previous, live)).toEqual({
      added: [`${SITE}/compare/x`],
      changed: [`${SITE}/devices`],
      removed: [`${SITE}/old`],
    });
  });

  test("a lastmod that appears or disappears counts as a change", () => {
    expect(diffSitemaps(map([["/a", null]]), map([["/a", "2026-12-10"]])).changed).toEqual([
      `${SITE}/a`,
    ]);
    expect(diffSitemaps(map([["/a", "2026-12-10"]]), map([["/a", null]])).changed).toEqual([
      `${SITE}/a`,
    ]);
  });

  test("with no snapshot every live URL is added", () => {
    expect(
      diffSitemaps(
        null,
        map([
          ["/b", null],
          ["/a", null],
        ]),
      ),
    ).toEqual({
      added: [`${SITE}/a`, `${SITE}/b`],
      changed: [],
      removed: [],
    });
  });

  test("keeps only this host's URLs", () => {
    expect(sameHost([`${SITE}/a`, "https://app.openvalens.com/x", "not a url"])).toEqual([
      `${SITE}/a`,
    ]);
  });
});

describe("submitUrls", () => {
  test("posts the host, key and key location, in batches", async () => {
    const { fetchImpl, posts } = network({}, 202);
    const urls = Array.from({ length: MAX_URLS_PER_REQUEST + 1 }, (_, i) => `${SITE}/p${i}`);
    expect(await submitUrls(fetchImpl, urls)).toEqual([202, 202]);
    expect(posts).toHaveLength(2);
    expect(posts[0]!.host).toBe("openvalens.com");
    expect(posts[0]!.key).toBe(KEY);
    expect(posts[0]!.keyLocation).toBe(`https://openvalens.com/${KEY}.txt`);
    expect(posts[0]!.urlList).toHaveLength(MAX_URLS_PER_REQUEST);
    expect(posts[1]!.urlList).toEqual([`${SITE}/p${MAX_URLS_PER_REQUEST}`]);
  });
});

describe("runIndexNow", () => {
  const live = (entries: Array<[string, string?]>, key: string | number = KEY) => ({
    [`${SITE}/sitemap.xml`]: urlset(entries),
    [KEY_LOCATION]: key,
  });
  const previous = snapshotOf(
    map([
      ["/", "2026-12-01"],
      ["/devices", "2026-12-01"],
    ]),
    new Date("2026-12-10T00:00:00Z"),
  );

  test("a deploy that changes /devices pings exactly that URL and saves the new snapshot", async () => {
    const { fetchImpl, posts } = network(
      live([
        ["/", "2026-12-01"],
        ["/devices", "2026-12-11"],
      ]),
    );
    const result = await runIndexNow({ previous, fetchImpl, now: NOW, log: quiet() });
    expect(result.submitted).toEqual([`${SITE}/devices`]);
    expect(posts.map((post) => post.urlList)).toEqual([[`${SITE}/devices`]]);
    expect(result.snapshot?.urls[`${SITE}/devices`]).toBe("2026-12-11");
    expect(result.snapshot?.savedAt).toBe(NOW.toISOString());
  });

  test("submits nothing and keeps the snapshot when nothing changed", async () => {
    const { fetchImpl, posts } = network(
      live([
        ["/", "2026-12-01"],
        ["/devices", "2026-12-01"],
      ]),
    );
    const result = await runIndexNow({ previous, fetchImpl, now: NOW, log: quiet() });
    expect(posts).toEqual([]);
    expect(result.submitted).toEqual([]);
    expect(result.snapshot).toBeNull();
  });

  test("follows a sitemap index at /sitemap-index.xml", async () => {
    const { fetchImpl, posts } = network({
      [`${SITE}/sitemap-index.xml`]: index(`${SITE}/sitemap-0.xml`),
      [`${SITE}/sitemap-0.xml`]: urlset([
        ["/", "2026-12-01"],
        ["/devices", "2026-12-01"],
        ["/compare", "2026-12-11"],
      ]),
      [KEY_LOCATION]: KEY,
    });
    const result = await runIndexNow({ previous, fetchImpl, now: NOW, log: quiet() });
    expect(posts.flatMap((post) => post.urlList)).toEqual([`${SITE}/compare`]);
    expect(result.snapshot).not.toBeNull();
  });

  test("waits while the site does not serve the key", async () => {
    const { fetchImpl, posts } = network(live([["/new", "2026-12-11"]], 404));
    const result = await runIndexNow({ previous, fetchImpl, now: NOW, log: quiet() });
    expect(posts).toEqual([]);
    expect(result.snapshot).toBeNull();
    expect(result.skipped).toContain("does not serve the key");
  });

  test("keeps the old snapshot when IndexNow refuses, so the next run retries", async () => {
    const { fetchImpl } = network(live([["/new", "2026-12-11"]]), 429);
    const log = quiet();
    const result = await runIndexNow({ previous, fetchImpl, now: NOW, log });
    expect(result.statuses).toEqual([429]);
    expect(result.snapshot).toBeNull();
    expect(log.warn).toHaveBeenCalled();
  });

  test("never throws when the network fails or the sitemap is missing", async () => {
    const failing = mock(async () => {
      throw new Error("getaddrinfo ENOTFOUND");
    });
    const log = quiet();
    expect(await runIndexNow({ previous, fetchImpl: failing, log })).toEqual({
      submitted: [],
      skipped: "error",
      snapshot: null,
    });
    // Today every unknown path on openvalens.com redirects to the app: not a sitemap.
    const { fetchImpl, posts } = network({});
    expect((await runIndexNow({ previous, fetchImpl, log })).snapshot).toBeNull();
    expect(posts).toEqual([]);
  });

  test("a dry run posts and saves nothing", async () => {
    const { fetchImpl, posts } = network(live([["/new", "2026-12-11"]]));
    const result = await runIndexNow({ previous, fetchImpl, dryRun: true, log: quiet() });
    expect(posts).toEqual([]);
    expect(result.snapshot).toBeNull();
  });
});
