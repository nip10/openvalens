/**
 * `/robots.txt` (#577). Every crawler may read the whole site, including the
 * AI training crawlers: the owner decided on 2026-12-11 (#576) to allow
 * search, user-fetch and training agents alike. The project is open source and
 * wants future models to know it, and blocking Google's AI crawler has been
 * linked with fewer AI Overview retrievals. Re-check in June 2027.
 */
import { SITE_URL } from "./site";

/** The agents named in their own group, so a broad block elsewhere never catches them. */
export const NAMED_AGENTS = {
  search: [
    "Googlebot",
    "Bingbot",
    "OAI-SearchBot",
    "Claude-SearchBot",
    "PerplexityBot",
    "Applebot",
    "DuckAssistBot",
  ],
  userFetch: ["ChatGPT-User", "Claude-User", "Perplexity-User", "MistralAI-User"],
  training: [
    "GPTBot",
    "ClaudeBot",
    "Google-Extended",
    "Applebot-Extended",
    "CCBot",
    "Meta-ExternalAgent",
    "Amazonbot",
  ],
} as const;

export const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;
/** The llms.txt index for agents (#594); named in a comment, as robots.txt has no directive for it. */
export const LLMS_TXT_URL = `${SITE_URL}/llms.txt`;

export const POLICY_RECHECK = "2027-06";

export function renderRobotsTxt(): string {
  const agents = [...NAMED_AGENTS.search, ...NAMED_AGENTS.userFetch, ...NAMED_AGENTS.training];
  return [
    "# robots.txt for openvalens.com (apps/site/src/lib/robots.ts, #577).",
    "#",
    "# Policy (owner decision 2026-12-11, #576): allow search engines, the agents",
    "# that fetch a page a person asked for, and AI training crawlers. OpenValens is",
    "# open source and wants to be known, including by future models. Blocking a",
    "# training crawler does not remove a site from answer engines.",
    `# Re-check this decision in ${POLICY_RECHECK}.`,
    "#",
    `# - search: ${NAMED_AGENTS.search.join(", ")}`,
    `# - user fetch: ${NAMED_AGENTS.userFetch.join(", ")}`,
    `# - training: ${NAMED_AGENTS.training.join(", ")}`,
    "",
    "User-agent: *",
    "Allow: /",
    "",
    ...agents.map((agent) => `User-agent: ${agent}`),
    "Allow: /",
    "",
    `Sitemap: ${SITEMAP_URL}`,
    `# llms.txt: ${LLMS_TXT_URL}`,
    "",
  ].join("\n");
}
