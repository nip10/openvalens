/**
 * The public changelog (`/changelog` and `/changelog.xml`, Issue #446), built
 * from the release notes in `docs/releases` (`scripts/release-notes.ts`).
 */
import {
  githubReleaseUrl,
  highlightsToHtml,
  readAllReleaseNotes,
  RELEASES_DIR,
  type ReleaseNotes,
} from "../../../../scripts/release-notes";
import { SITE_URL } from "./site";

export { RELEASES_DIR, type ReleaseNotes };

declare const __REPO_ROOT__: string | undefined;

/**
 * Every release, newest first. In the Astro build the page modules are
 * bundled away from the repository, so the releases are read from the root
 * `astro.config.ts` passes in (`__REPO_ROOT__`).
 */
export function readReleases(): ReleaseNotes[] {
  return readAllReleaseNotes(
    typeof __REPO_ROOT__ === "string" ? `${__REPO_ROOT__}/docs/releases` : RELEASES_DIR,
  );
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** `2026-11-05` → `5 November 2026`, without the build machine's locale. */
export function formatReleaseDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS[month! - 1]} ${year}`;
}

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function selfHostingLink(notes: ReleaseNotes): string {
  return `<p class="release-link"><a href="${githubReleaseUrl(notes.tag)}">Self-hosting notes for ${notes.tag}</a></p>`;
}

/** One `<section>` per release, newest first: its Highlights and a link to its GitHub Release. */
export function renderChangelogEntries(releases: ReleaseNotes[]): string {
  return releases
    .map((notes) =>
      [
        `<section class="release" id="${notes.tag}" aria-labelledby="${notes.tag}-title">`,
        `<h2 id="${notes.tag}-title">Version ${notes.version}</h2>`,
        `<p class="meta">Released <time datetime="${notes.date}">${formatReleaseDate(notes.date)}</time></p>`,
        highlightsToHtml(notes),
        selfHostingLink(notes),
        "</section>",
      ].join("\n"),
    )
    .join("\n");
}

/** The Atom feed of the same entries (`/changelog.xml`). Deterministic: no build time in it. */
export function renderChangelogFeed(releases: ReleaseNotes[]): string {
  const updated = `${releases[0]?.date ?? "2026-10-31"}T00:00:00Z`;
  const entries = releases.map((notes) => {
    const url = `${SITE_URL}/changelog#${notes.tag}`;
    const content = `${highlightsToHtml(notes)}\n${selfHostingLink(notes)}`;
    return [
      "  <entry>",
      `    <title>OpenValens ${notes.version}</title>`,
      `    <id>${url}</id>`,
      `    <link rel="alternate" type="text/html" href="${url}"/>`,
      `    <published>${notes.date}T00:00:00Z</published>`,
      `    <updated>${notes.date}T00:00:00Z</updated>`,
      `    <content type="html">${escapeXml(content)}</content>`,
      "  </entry>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    "  <title>OpenValens changelog</title>",
    "  <subtitle>What changed in each release of OpenValens.</subtitle>",
    `  <id>${SITE_URL}/changelog</id>`,
    `  <link rel="alternate" type="text/html" href="${SITE_URL}/changelog"/>`,
    `  <link rel="self" type="application/atom+xml" href="${SITE_URL}/changelog.xml"/>`,
    `  <updated>${updated}</updated>`,
    "  <author><name>The OpenValens contributors</name></author>",
    `  <icon>${SITE_URL}/favicon.svg</icon>`,
    ...entries,
    "</feed>",
    "",
  ].join("\n");
}
