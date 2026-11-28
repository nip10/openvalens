import { beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { readdir } from "node:fs/promises";

import { createDb, sql, type Database } from "@openvalens/db";
import type { EmailService, SendEmailInput } from "@openvalens/email";

import { createAuth } from "./index";
import {
  SIGN_IN_CODE_ERROR_CODE,
  SIGN_IN_CODE_MAX_FAILURES,
  SIGN_IN_CODE_PATH,
  SIGN_IN_CODE_RATE_LIMIT,
} from "./sign-in-code";

/**
 * The app's emailed sign-in code (Apple Guideline 4) over the real Better
 * Auth handler and a disposable PostgreSQL. The app asks for a magic link
 * with `metadata.appCode`; the same email then carries a six-digit code that
 * signs the existing account in with a normal session. It never creates an
 * account (this auth is a self-hosted, invite-only one), works once, expires
 * with the link, and caps wrong guesses per email.
 *
 * Guarded by `SIGN_IN_CODE_TEST_DATABASE_URL`, an *empty* loopback database
 * named `sign_in_code_test` (`scripts/test-integration.sh`).
 */

const url = process.env.SIGN_IN_CODE_TEST_DATABASE_URL;
if (url) {
  const parsed = new URL(url);
  if (
    !["127.0.0.1", "localhost"].includes(parsed.hostname) ||
    parsed.pathname !== "/sign_in_code_test"
  ) {
    throw new Error("Empty disposable loopback sign_in_code_test database required.");
  }
}

const BASE = "http://localhost:3000";
const WEB = "http://localhost:3001";
const ENV = {
  BETTER_AUTH_URL: BASE,
  BETTER_AUTH_SECRET: "s".repeat(32),
  CORS_ORIGIN: WEB,
  NODE_ENV: "test",
};

async function migrate(db: Database): Promise<void> {
  const root = new URL("../../db/src/migrations/", import.meta.url);
  for (const directory of (await readdir(root)).sort()) {
    if (!/^\d/.test(directory)) continue;
    const text = await Bun.file(new URL(`${directory}/migration.sql`, root)).text();
    for (const statement of text.split("--> statement-breakpoint"))
      if (statement.trim()) await db.execute(sql.raw(statement));
  }
}

describe.skipIf(!url)("emailed sign-in code against disposable PostgreSQL", () => {
  const db = createDb({ DATABASE_URL: url ?? "postgres://127.0.0.1/sign_in_code_test" });
  let sent: SendEmailInput[] = [];
  const email: EmailService = {
    organizationName: "OpenValens",
    prepareEmail: (input) => input,
    sendEmail: async (input) => {
      sent.push(input);
      return { id: "msg-1", dryRun: false };
    },
  };
  const auth = createAuth(ENV, db, { email, rateLimitEnabled: false });
  const limited = createAuth(ENV, db, { email, rateLimitEnabled: true });

  let ip = 0;
  const appHeaders = (forwardedFor = `198.51.100.${(ip = (ip % 250) + 1)}`) => ({
    "content-type": "application/json",
    // What the Expo client sends instead of a browser Origin.
    "expo-origin": "openvalens://",
    "x-forwarded-for": forwardedFor,
  });

  /** "Email me a sign-in link" from the app (or, with `appCode: false`, from the web). */
  async function requestLink(address: string, appCode = true) {
    const response = await auth.handler(
      new Request(`${BASE}/api/auth/sign-in/magic-link`, {
        method: "POST",
        headers: appHeaders(),
        body: JSON.stringify({
          email: address,
          callbackURL: "/",
          ...(appCode ? { metadata: { appCode: true } } : {}),
        }),
      }),
    );
    expect(response.status).toBe(200);
    return [...sent].reverse().find((message) => message.to === address) ?? null;
  }

  const codeIn = (message: SendEmailInput | null): string | null =>
    message?.text?.match(/code: (\d{6})/)?.[1] ?? null;

  async function useCode(address: string, code: string, handler = auth, forwardedFor?: string) {
    const response = await handler.handler(
      new Request(`${BASE}/api/auth${SIGN_IN_CODE_PATH}`, {
        method: "POST",
        headers: appHeaders(forwardedFor),
        body: JSON.stringify({ email: address, code }),
      }),
    );
    const sessionCookie = (response.headers.getSetCookie?.() ?? []).find((cookie) =>
      cookie.includes("session_token="),
    );
    return {
      status: response.status,
      body: (await response.json().catch(() => null)) as Record<string, unknown> | null,
      cookie: sessionCookie ? sessionCookie.split(";")[0]! : null,
    };
  }

  const wrong = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");
  const count = async (table: string) =>
    Number(
      (
        (await db.execute(sql.raw(`select count(*)::int as n from "${table}"`))).rows[0] as {
          n: number;
        }
      ).n,
    );

  beforeAll(async () => {
    const tables = await db.execute(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    if (tables.rows.length) throw new Error("Integration database must be empty.");
    await migrate(db);
    await db.execute(sql`insert into "user" (id, email, email_verified, role, banned) values
      ('ana', 'Ana@Example.test', true, 'user', false),
      ('bo', 'bo@example.test', true, 'user', false),
      ('cy', 'cy@example.test', true, 'user', false),
      ('dee', 'dee@example.test', true, 'user', false),
      ('eve', 'eve@example.test', true, 'user', false),
      ('banned', 'banned@example.test', true, 'user', true),
      ('demo', 'demo@example.test', true, 'demo', false)`);
    await db.execute(sql`insert into organization (id, name, slug) values
      ('org-ana', 'Ana', 'ana')`);
    await db.execute(sql`insert into member (id, organization_id, user_id, role) values
      ('m-ana', 'org-ana', 'ana', 'owner')`);
  });

  beforeEach(() => {
    sent = [];
  });

  test("the app's link email carries a code; the right code signs the account in", async () => {
    const message = await requestLink("ana@example.test");
    const code = codeIn(message);
    expect(code).toMatch(/^\d{6}$/);
    // The code is in the body, never the subject; the link is still there.
    expect(message?.subject).toBe("Sign in to OpenValens");
    expect(message?.subject).not.toContain(code!);
    expect(message?.html).toContain(code!);
    expect(message?.html).toContain("magic-link/verify?token=");

    // Only a keyed digest is stored, under a digest of the email.
    const stored = await db.execute<{ identifier: string; value: string }>(
      sql`select "identifier", "value" from "verification" where "identifier" like 'openvalens-sign-in-code:%'`,
    );
    expect(stored.rows).toHaveLength(1);
    expect(stored.rows[0]!.identifier).not.toContain("ana");
    expect(stored.rows[0]!.value).not.toContain(code!);

    const outcome = await useCode(" ANA@example.test ", code!);
    expect(outcome.status).toBe(200);
    expect(outcome.body).toEqual({ status: true });
    expect(outcome.cookie).not.toBeNull();
    const me = await auth.handler(
      new Request(`${BASE}/api/auth/get-session`, { headers: { cookie: outcome.cookie! } }),
    );
    const session = (await me.json()) as {
      user: { id: string };
      session: { activeOrganizationId: string | null };
    };
    expect(session.user.id).toBe("ana");
    expect(session.session.activeOrganizationId).toBe("org-ana");
  });

  test("a code works once", async () => {
    const code = codeIn(await requestLink("bo@example.test"))!;
    expect((await useCode("bo@example.test", code)).status).toBe(200);
    const again = await useCode("bo@example.test", code);
    expect(again.status).toBe(401);
    expect(again.body).toMatchObject({ code: SIGN_IN_CODE_ERROR_CODE });
  });

  test("a new email replaces the code; only the latest works", async () => {
    const first = codeIn(await requestLink("cy@example.test"))!;
    const second = codeIn(await requestLink("cy@example.test"))!;
    if (first !== second) expect((await useCode("cy@example.test", first)).status).toBe(401);
    expect((await useCode("cy@example.test", second)).status).toBe(200);
  });

  test(`${SIGN_IN_CODE_MAX_FAILURES} wrong guesses lock the email, even across new emails`, async () => {
    const code = codeIn(await requestLink("dee@example.test"))!;
    for (let i = 0; i < SIGN_IN_CODE_MAX_FAILURES; i += 1) {
      expect((await useCode("dee@example.test", wrong(code))).status).toBe(401);
    }
    expect((await useCode("dee@example.test", code)).status).toBe(401);
    const fresh = codeIn(await requestLink("dee@example.test"))!;
    expect((await useCode("dee@example.test", fresh)).status).toBe(401);

    // Once the guess window has passed, a new code works again.
    await db.execute(sql`update "verification"
      set "value" = jsonb_set("value"::jsonb, '{windowStart}', to_jsonb(0))::text
      where "identifier" like 'openvalens-sign-in-code:%'`);
    const later = codeIn(await requestLink("dee@example.test"))!;
    expect((await useCode("dee@example.test", later)).status).toBe(200);
  });

  test("an expired code is refused", async () => {
    const code = codeIn(await requestLink("eve@example.test"))!;
    await db.execute(sql`update "verification" set "expires_at" = clock_timestamp() - interval '1 second'
      where "identifier" like 'openvalens-sign-in-code:%'`);
    expect((await useCode("eve@example.test", code)).status).toBe(401);
  });

  test("never an account: an unknown email gets no code and no user is created", async () => {
    const users = await count("user");
    const message = await requestLink("stranger@example.test");
    // The link email still goes out (it reveals nothing), just without a code.
    expect(message).not.toBeNull();
    expect(codeIn(message)).toBeNull();
    const outcome = await useCode("stranger@example.test", "123456");
    expect(outcome.status).toBe(401);
    expect(outcome.body).toMatchObject({ code: SIGN_IN_CODE_ERROR_CODE });
    expect(await count("user")).toBe(users);
  });

  test("the web (no appCode) gets the plain link email, unchanged", async () => {
    const message = await requestLink("ana@example.test", false);
    expect(codeIn(message)).toBeNull();
    expect(message?.text).toContain("Use the button below to continue.");
  });

  test("demo and banned accounts cannot sign in with a code", async () => {
    // A demo account gets no email at all (existing rule).
    expect(await requestLink("demo@example.test")).toBeNull();
    expect((await useCode("demo@example.test", "123456")).status).toBe(401);

    const code = codeIn(await requestLink("banned@example.test"));
    expect(code).not.toBeNull();
    const outcome = await useCode("banned@example.test", code!);
    expect(outcome.cookie).toBeNull();
    expect(outcome.status).toBeGreaterThanOrEqual(400);
  });

  test("every refusal looks the same", async () => {
    const bodies = [
      await useCode("nobody@example.test", "123456"),
      await useCode("ana@example.test", "000000"),
      await useCode("ana@example.test", "abc"),
      await useCode("not-an-email", "123456"),
    ].map((outcome) => [outcome.status, outcome.body]);
    for (const body of bodies) expect(body).toEqual(bodies[0]!);
  });

  test(`attempts are rate limited per IP (${SIGN_IN_CODE_RATE_LIMIT.max} a minute)`, async () => {
    const from = "203.0.113.9";
    for (let i = 0; i < SIGN_IN_CODE_RATE_LIMIT.max; i += 1) {
      expect((await useCode(`x${i}@example.test`, "123456", limited, from)).status).toBe(401);
    }
    expect((await useCode("x@example.test", "123456", limited, from)).status).toBe(429);
  });
});
