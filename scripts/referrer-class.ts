/**
 * Where a visit came from, as one coarse class (#584): an AI assistant, a
 * search engine, a social network, no referrer at all (`direct`), a page of
 * OpenValens itself (`internal`) or anything else (`other`).
 *
 * Ported from Wonder Money's `apps/landing/src/lib/referrerClass.ts`. There
 * it runs in the browser; here it runs over nginx access-log lines
 * (`site-traffic-report.ts`), so it takes the referrer and the request path
 * instead of `document`. A click from one OpenValens page to the next is
 * `internal` (Wonder Money returns `undefined` for it), so the daily counts
 * still add up to the page views.
 */
export const REFERRER_CLASSES = [
  "ai_assistant",
  "search",
  "social",
  "direct",
  "internal",
  "other",
] as const;

export type ReferrerClass = (typeof REFERRER_CLASSES)[number];

// Hostnames, each matching itself and its subdomains (`www.perplexity.ai`).
const AI_ASSISTANT_HOSTS = [
  "chatgpt.com",
  "chat.openai.com",
  "perplexity.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "claude.ai",
  "grok.com",
  "meta.ai",
  "chat.mistral.ai",
  "duck.ai",
];
const SEARCH_HOSTS = [
  "bing.com",
  "duckduckgo.com",
  "ecosia.org",
  "search.yahoo.com",
  "search.brave.com",
  "startpage.com",
  "qwant.com",
  "kagi.com",
  "baidu.com",
];
const SOCIAL_HOSTS = [
  "facebook.com",
  "instagram.com",
  "t.co",
  "x.com",
  "twitter.com",
  "linkedin.com",
  "lnkd.in",
  "reddit.com",
  "youtube.com",
  "tiktok.com",
  "threads.net",
  "bsky.app",
  "mastodon.social",
  "news.ycombinator.com",
  "whatsapp.com",
  "t.me",
];
// Google's and Yandex's search run on a country domain: `www.google.pt`, `google.co.uk`.
const COUNTRY_SEARCH_HOST = /^(?:www\.)?(?:google|yandex)\.[a-z]{2,3}(?:\.[a-z]{2})?$/u;

// Names a campaign link gives as its `utm_source` (`utm_source=chatgpt.com` from ChatGPT's answers).
const AI_ASSISTANT_SOURCES = new Set([
  "chatgpt",
  "openai",
  "perplexity",
  "gemini",
  "copilot",
  "claude",
]);
const SEARCH_SOURCES = new Set([
  "google",
  "bing",
  "duckduckgo",
  "ecosia",
  "yahoo",
  "brave",
  "startpage",
  "qwant",
  "kagi",
  "yandex",
  "baidu",
]);
const SOCIAL_SOURCES = new Set([
  "facebook",
  "fb",
  "instagram",
  "ig",
  "twitter",
  "x",
  "linkedin",
  "reddit",
  "youtube",
  "tiktok",
  "threads",
  "bluesky",
  "mastodon",
  "hackernews",
  "whatsapp",
  "telegram",
]);

// Android apps send `android-app://<package>/` as the referrer.
const ANDROID_APPS: Record<string, ReferrerClass> = {
  "com.openai.chatgpt": "ai_assistant",
  "ai.perplexity.app.android": "ai_assistant",
  "com.google.android.apps.bard": "ai_assistant",
  "com.anthropic.claude": "ai_assistant",
  "com.google.android.googlequicksearchbox": "search",
  "com.facebook.katana": "social",
  "com.instagram.android": "social",
  "com.linkedin.android": "social",
  "com.reddit.frontpage": "social",
  "com.twitter.android": "social",
  "com.whatsapp": "social",
};

/** OpenValens' own hosts: the website, `www.` and the app. */
export const OWN_HOSTS = ["openvalens.com"] as const;

const matchesHost = (host: string, hosts: readonly string[]) =>
  hosts.some((candidate) => host === candidate || host.endsWith(`.${candidate}`));

function classifyHost(host: string): ReferrerClass {
  if (matchesHost(host, AI_ASSISTANT_HOSTS)) return "ai_assistant";
  if (COUNTRY_SEARCH_HOST.test(host) || matchesHost(host, SEARCH_HOSTS)) return "search";
  if (matchesHost(host, SOCIAL_HOSTS)) return "social";
  return "other";
}

/** A `utm_source`'s class, or undefined for a source this list does not know. */
export function classifyUtmSource(value: string): ReferrerClass | undefined {
  const source = value.trim().toLowerCase();
  if (!source) return undefined;
  if (source.includes(".")) {
    const byHost = classifyHost(source.replace(/^www\./u, ""));
    if (byHost !== "other") return byHost;
  }
  const name = source.split(/[.\s_-]/u)[0] ?? "";
  if (AI_ASSISTANT_SOURCES.has(name)) return "ai_assistant";
  if (SEARCH_SOURCES.has(name)) return "search";
  if (SOCIAL_SOURCES.has(name)) return "social";
  return undefined;
}

/**
 * The class of one page view, from its `Referer` header (`-` or empty when
 * there was none) and its URL's `utm_source`. A `utm_source` the list knows
 * wins over the referrer; an unknown one counts as `other` only when there is
 * no referrer to go by.
 */
export function classifyReferrer(
  referrer: string,
  utmSource: string | null | undefined,
  ownHosts: readonly string[] = OWN_HOSTS,
): ReferrerClass {
  const fromUtm = utmSource ? classifyUtmSource(utmSource) : undefined;
  if (fromUtm) return fromUtm;

  let from: URL;
  try {
    from = new URL(referrer);
  } catch {
    return utmSource?.trim() ? "other" : "direct";
  }

  if (from.protocol === "android-app:") {
    return ANDROID_APPS[from.hostname.toLowerCase()] ?? "other";
  }
  if (from.protocol !== "http:" && from.protocol !== "https:") return "other";
  const host = from.hostname.toLowerCase();
  if (matchesHost(host, ownHosts)) return "internal";
  return classifyHost(host);
}
