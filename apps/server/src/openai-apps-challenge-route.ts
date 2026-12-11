import type { Hono } from "hono";

/** OpenAI's domain verification path for a ChatGPT app whose MCP server is this API. */
export const OPENAI_APPS_CHALLENGE_PATH = "/.well-known/openai-apps-challenge";

/** The configured token, trimmed; null when unset or blank. */
export function openAiAppsChallenge(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

/**
 * `GET /.well-known/openai-apps-challenge` (#591, #592): the exact token
 * OpenAI's plugin dashboard shows when it verifies the MCP server's domain, as
 * plain text and nothing else. 404 while `OPENAI_APPS_CHALLENGE` is unset, so
 * a self-hosted server answers nothing here. Never cached, so a replaced token
 * is served at once. Ported from Wonder Money.
 */
export function registerOpenAiAppsChallengeRoute(
  app: Hono,
  options: { token: () => string | null | undefined },
): void {
  app.get(OPENAI_APPS_CHALLENGE_PATH, (c) => {
    const token = openAiAppsChallenge(options.token());
    if (!token) return c.json({ error: "NOT_FOUND" }, 404, { "Cache-Control": "no-store" });
    return c.text(token, 200, { "Cache-Control": "no-store" });
  });
}
