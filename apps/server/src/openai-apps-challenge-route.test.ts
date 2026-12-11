import { describe, expect, test } from "bun:test";
import { Hono } from "hono";

import {
  OPENAI_APPS_CHALLENGE_PATH,
  registerOpenAiAppsChallengeRoute,
} from "./openai-apps-challenge-route";

function appWith(token: string | undefined) {
  const app = new Hono();
  registerOpenAiAppsChallengeRoute(app, { token: () => token });
  return app;
}

describe("GET /.well-known/openai-apps-challenge", () => {
  test("serves the token alone, as plain text, never cached", async () => {
    const response = await appWith("  abc123-token\n").request(OPENAI_APPS_CHALLENGE_PATH);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toStartWith("text/plain");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe("abc123-token");
  });

  test("answers 404 while OPENAI_APPS_CHALLENGE is unset or blank", async () => {
    expect((await appWith(undefined).request(OPENAI_APPS_CHALLENGE_PATH)).status).toBe(404);
    expect((await appWith("   ").request(OPENAI_APPS_CHALLENGE_PATH)).status).toBe(404);
  });

  test("matches the exact path only", async () => {
    const response = await appWith("abc").request(`${OPENAI_APPS_CHALLENGE_PATH}-other`);
    expect(response.status).toBe(404);
    expect(await response.text()).not.toBe("abc");
  });
});
