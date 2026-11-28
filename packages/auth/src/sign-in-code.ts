import { createHash } from "node:crypto";

import { sql, type Database, type DbTransaction } from "@openvalens/db";
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { z } from "zod";

import {
  constantTimeHashEquals,
  generateEmailCode,
  hashEmailCode,
  newId,
  normalizeEmailCode,
  SIGN_IN_CODE_DOMAIN,
} from "./admission/crypto";
import { canonicalizeEmail } from "./admission/email";

/**
 * Emailed sign-in codes for the mobile app (Apple Guideline 4: sign in
 * without being sent to the browser).
 *
 * When the app asks for a magic link it also asks for a code
 * (`metadata.appCode`), and the same email then carries a six-digit code the
 * person types into the app. The magic link keeps working for the web and for
 * older app versions. Nothing about who may sign in changes:
 *
 * - A code is issued only for an email that already has an account (never a
 *   demo account). Verifying one only ever signs in that existing account; it
 *   never creates a user, so a self-hosted server stays invite-only.
 * - One live code per email, stored in Better Auth's `verification` table as
 *   an HMAC-SHA256 digest under a server-only key (never the code), keyed by
 *   a digest of the email (never the address). It expires with the magic
 *   link ({@link SIGN_IN_CODE_TTL_MS}) and is deleted when used.
 * - At most {@link SIGN_IN_CODE_MAX_FAILURES} wrong guesses per email in a
 *   {@link SIGN_IN_CODE_TTL_MS} window. Asking for a new email keeps the count,
 *   so more emails never buy more guesses; the endpoint also has a per-IP
 *   limit.
 * - Every refusal is the same `401 INVALID_EMAIL_OR_CODE`, whether the email
 *   has no account, no code, a used or expired one, or ran out of guesses.
 *   The session is a normal Better Auth session, started like the magic
 *   link's (`internalAdapter.createSession` runs the same hooks: active
 *   workspace, the admin plugin's ban check).
 *
 * Nothing here logs an email or a code.
 */
export const SIGN_IN_CODE_PATH = "/sign-in/email-code";
/** The magic link's lifetime: the code is good for exactly as long. */
export const SIGN_IN_CODE_TTL_MS = 10 * 60 * 1000;
export const SIGN_IN_CODE_MAX_FAILURES = 5;
/** Per-IP limit on attempts (Better Auth's limiter, on in production). */
export const SIGN_IN_CODE_RATE_LIMIT = { window: 60, max: 10 } as const;
export const SIGN_IN_CODE_ERROR_CODE = "INVALID_EMAIL_OR_CODE";

const IDENTIFIER_PREFIX = "openvalens-sign-in-code:";
const PRUNE_AFTER_MS = 24 * 60 * 60 * 1000;
const PRUNE_BATCH = 100;

type StoredCode = {
  /** The code's keyed digest. */
  digest: string;
  /** Wrong guesses since `windowStart`. */
  failures: number;
  /** When the current guess window opened (epoch ms). */
  windowStart: number;
};

function identifierFor(canonicalEmail: string): string {
  return `${IDENTIFIER_PREFIX}${createHash("sha256").update(canonicalEmail, "utf8").digest("hex")}`;
}

function parseStored(value: unknown): StoredCode | null {
  if (typeof value !== "string") return null;
  try {
    const raw = JSON.parse(value) as Partial<StoredCode>;
    if (
      typeof raw.digest !== "string" ||
      typeof raw.failures !== "number" ||
      !Number.isSafeInteger(raw.failures) ||
      typeof raw.windowStart !== "number" ||
      !Number.isFinite(raw.windowStart)
    )
      return null;
    return { digest: raw.digest, failures: raw.failures, windowStart: raw.windowStart };
  } catch {
    return null;
  }
}

async function lockIdentifier(tx: DbTransaction, identifier: string): Promise<void> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${identifier}, 0))`);
}

async function dbNowMs(tx: DbTransaction): Promise<number> {
  const result = await tx.execute<{ now: unknown }>(sql`select clock_timestamp() as now`);
  const raw = result.rows[0]?.now;
  const now = raw instanceof Date ? raw : new Date(String(raw));
  if (Number.isNaN(now.getTime())) throw new Error("Database time is unavailable.");
  return now.getTime();
}

async function readCode(
  tx: DbTransaction,
  identifier: string,
): Promise<{ id: string; stored: StoredCode | null; expiresAt: number } | null> {
  const rows = await tx.execute<{ id: string; value: string; expires_at: unknown }>(
    sql`select "id", "value", "expires_at" from "verification" where "identifier" = ${identifier} order by "created_at" desc limit 1 for update`,
  );
  const row = rows.rows[0];
  if (!row) return null;
  const expires =
    row.expires_at instanceof Date ? row.expires_at : new Date(String(row.expires_at));
  return { id: row.id, stored: parseStored(row.value), expiresAt: expires.getTime() };
}

export type SignInCodes = {
  /**
   * A fresh code for an email that has an account, or `null` (no account, a
   * demo account, or codes are off). Replaces any earlier code for the email.
   */
  issue(email: string): Promise<string | null>;
  /** The user id the code signs in, or `null` for every kind of refusal. */
  verify(email: string, code: string): Promise<string | null>;
};

export function createSignInCodes(deps: {
  database: Database;
  /** Server-only HMAC key; derived from `BETTER_AUTH_SECRET`. */
  key: string;
}): SignInCodes {
  const { database, key } = deps;

  async function accountFor(tx: DbTransaction, canonical: string): Promise<string | null> {
    const rows = await tx.execute<{ id: string; role: string | null }>(
      sql`select "id", "role" from "user" where lower("email") = ${canonical} limit 2`,
    );
    // Emails are unique; anything else is treated as no account.
    if (rows.rows.length !== 1) return null;
    const row = rows.rows[0]!;
    return row.role === "demo" ? null : row.id;
  }

  return {
    async issue(email) {
      const canonical = canonicalizeEmail(email?.trim());
      if (!canonical) return null;
      const identifier = identifierFor(canonical);
      return database.transaction(async (tx) => {
        if (!(await accountFor(tx, canonical))) return null;
        await lockIdentifier(tx, identifier);
        const now = await dbNowMs(tx);
        const previous = await readCode(tx, identifier);
        // Wrong guesses carry over while their window is open.
        const carried =
          previous?.stored && now - previous.stored.windowStart < SIGN_IN_CODE_TTL_MS
            ? previous.stored
            : null;
        const code = generateEmailCode();
        const stored: StoredCode = {
          digest: hashEmailCode(key, SIGN_IN_CODE_DOMAIN, canonical, code),
          failures: carried?.failures ?? 0,
          windowStart: carried?.windowStart ?? now,
        };
        await tx.execute(sql`delete from "verification" where "identifier" = ${identifier}`);
        // Bounded retention: codes nobody came back for only hold an email
        // digest; clear a few long-expired ones on each issue.
        await tx.execute(
          sql`delete from "verification" where "id" in (select "id" from "verification" where "identifier" like ${`${IDENTIFIER_PREFIX}%`} and "expires_at" < ${new Date(now - PRUNE_AFTER_MS).toISOString()} limit ${PRUNE_BATCH})`,
        );
        await tx.execute(
          sql`insert into "verification" ("id", "identifier", "value", "expires_at", "created_at", "updated_at") values (${newId()}, ${identifier}, ${JSON.stringify(stored)}, ${new Date(now + SIGN_IN_CODE_TTL_MS).toISOString()}, clock_timestamp(), clock_timestamp())`,
        );
        return code;
      });
    },

    async verify(email, rawCode) {
      const canonical = canonicalizeEmail(email?.trim());
      const code = normalizeEmailCode(rawCode);
      if (!canonical || !code) return null;
      const identifier = identifierFor(canonical);
      return database.transaction(async (tx) => {
        await lockIdentifier(tx, identifier);
        const found = await readCode(tx, identifier);
        if (!found?.stored) return null;
        const now = await dbNowMs(tx);
        if (found.expiresAt <= now) {
          await tx.execute(sql`delete from "verification" where "id" = ${found.id}`);
          return null;
        }
        // A closed window starts over.
        const current: StoredCode =
          now - found.stored.windowStart < SIGN_IN_CODE_TTL_MS
            ? found.stored
            : { ...found.stored, failures: 0, windowStart: now };
        if (current.failures >= SIGN_IN_CODE_MAX_FAILURES) return null;
        const digest = hashEmailCode(key, SIGN_IN_CODE_DOMAIN, canonical, code);
        if (!constantTimeHashEquals(current.digest, digest)) {
          const next: StoredCode = { ...current, failures: current.failures + 1 };
          await tx.execute(
            sql`update "verification" set "value" = ${JSON.stringify(next)}, "updated_at" = clock_timestamp() where "id" = ${found.id}`,
          );
          return null;
        }
        // Single use.
        await tx.execute(sql`delete from "verification" where "id" = ${found.id}`);
        return accountFor(tx, canonical);
      });
    },
  };
}

export function signInCodePlugin(options: { codes: SignInCodes | null }) {
  const { codes } = options;
  const refuse = (): never => {
    throw new APIError("UNAUTHORIZED", {
      code: SIGN_IN_CODE_ERROR_CODE,
      message: "That email and code do not match.",
    });
  };

  return {
    id: "openvalens-sign-in-code",
    endpoints: {
      signInEmailCode: createAuthEndpoint(
        SIGN_IN_CODE_PATH,
        {
          method: "POST",
          body: z.object({ email: z.string().max(320), code: z.string().max(32) }),
        },
        async (ctx) => {
          if (!codes) return refuse();
          let userId: string | null;
          try {
            userId = await codes.verify(ctx.body.email, ctx.body.code);
          } catch {
            userId = null;
          }
          if (!userId) return refuse();

          let session: Awaited<ReturnType<typeof ctx.context.internalAdapter.createSession>> | null;
          let user: Awaited<ReturnType<typeof ctx.context.internalAdapter.findUserById>>;
          try {
            user = await ctx.context.internalAdapter.findUserById(userId);
            session = user ? await ctx.context.internalAdapter.createSession(userId) : null;
          } catch {
            session = null;
            user = null;
          }
          if (!session || !user) return refuse();

          await setSessionCookie(ctx, { session, user });
          return ctx.json({ status: true });
        },
      ),
    },
    rateLimit: [
      {
        pathMatcher: (path: string) => path === SIGN_IN_CODE_PATH,
        ...SIGN_IN_CODE_RATE_LIMIT,
      },
    ],
  } satisfies BetterAuthPlugin;
}
