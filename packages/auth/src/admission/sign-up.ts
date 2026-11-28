import { sql, type Database, type DbTransaction } from "@openvalens/db";
import { isLocale, type Locale } from "@openvalens/i18n";

import { createDrizzleAuthOrgStore, ensureActiveOrganization } from "../authz/auth-org";
import { toDate } from "../authz/trusted-session";
import type { DeploymentConfig } from "../deployment";
import {
  constantTimeHashEquals,
  EMAIL_LOCK_DOMAIN,
  generateEmailCode,
  generateSignUpSecret,
  hashEmailCode,
  hashSignUpSecret,
  newId,
  normalizeEmailCode,
  SIGN_UP_CODE_DOMAIN,
} from "./crypto";
import { canonicalizeEmail } from "./email";
import { AdmissionError } from "./errors";

/**
 * Public sign-up for OpenValens Cloud (Issue #294).
 *
 * Self-host stays invite-only: on a `self-hosted` deployment every method here
 * refuses before touching the database. In Cloud, anyone may create an
 * account, but still only through the admission core — Better Auth's own
 * sign-up paths stay closed (`validateUserInfo`, the `user.create.before`
 * hook and `magicLink({ disableSignUp: true })` in `../index.ts`).
 *
 * The flow has two steps:
 * 1. {@link PublicSignUpService.signUpPublic} — the person enters an email and
 *    ticks the terms, privacy policy and separate health-data consent. A
 *    single-use link is emailed; only its SHA-256 digest is stored, with the
 *    accepted document versions and timestamps.
 *    **No `user` row is created**, so an address nobody controls never becomes
 *    an account. When the email already has an account, nothing is stored and
 *    the person is emailed a pointer to sign in instead. Both cases answer the
 *    caller identically, so the response never reveals whether an email is
 *    registered.
 * 2. {@link PublicSignUpService.completePublicSignUp} — the link is used. In
 *    one transaction the user (role `user`: a customer is never an instance
 *    administrator), their own personal workspace (role `owner`, onboarding
 *    `pending`, exactly as a first sign-in creates it), the legal acceptance
 *    records and an audit event are written, and the request is consumed. The
 *    Better Auth endpoint that serves the link then starts the session.
 *
 * The app (Apple Guideline 4: sign up inside the app) asks for a code as
 * well: {@link PublicSignUpService.completePublicSignUpWithCode} takes the
 * email and the six-digit code from the same email instead of the link, and
 * runs the very same account-creation transaction. The code is stored only
 * as a keyed digest, works once, lives no longer than the link, and every
 * email gets at most {@link SIGN_UP_CODE_MAX_FAILURES} wrong guesses per
 * {@link SIGN_UP_LINK_TTL_MS} across all of its requests.
 *
 * Locks follow the admission order: the request row, then the canonical-email
 * advisory lock shared with setup and invitations, then the `user` rows for
 * that email. Real wall-clock database time decides expiry.
 */

/** How long an emailed sign-up link stays usable. */
export const SIGN_UP_LINK_TTL_MS = 60 * 60 * 1000;
/** Expired requests older than this are pruned opportunistically. */
const PRUNE_AFTER_MS = 24 * 60 * 60 * 1000;
const PRUNE_BATCH = 100;
const TOKEN_MAX_LENGTH = 512;
/**
 * Wrong codes one email may submit within a link lifetime, across all of its
 * pending requests. A new request does not reset it, so asking for more
 * emails never buys more guesses.
 */
export const SIGN_UP_CODE_MAX_FAILURES = 5;

export type DeliverSignUp = (
  input:
    | {
        /** No account yet: `url` is the single-use link that creates it. */
        kind: "new";
        email: string;
        url: string;
        /** The app asked: the six-digit code it can enter instead of the link. */
        code?: string;
        locale?: Locale;
      }
    | {
        /** The email already has an account: point the person at sign-in. */
        kind: "existing";
        email: string;
        /** The request came from the app, so the pointer says to sign in there. */
        app?: boolean;
        locale?: Locale;
      },
) => Promise<void>;

/**
 * Runs inside the account-creation transaction, after the user and workspace
 * exist. Extension point for #297, which starts the 30-day no-card trial here
 * for the new workspace owner. A throw rolls the whole sign-up back.
 */
export type OnPublicAccountCreated = (input: {
  tx: DbTransaction;
  userId: string;
  organizationId: string;
}) => Promise<void>;

export type PublicSignUpDeps = {
  db: Database;
  deployment: DeploymentConfig;
  deliver: DeliverSignUp;
  /** Builds the emailed link for a raw token (served by the Better Auth plugin). */
  verifyUrl: (token: string) => string;
  /** Whether email is really delivered. Without it nothing is written. Defaults to true. */
  emailDeliveryAvailable?: () => boolean;
  onAccountCreated?: OnPublicAccountCreated;
  /**
   * Server-only key for the emailed codes' digests (derived from
   * `BETTER_AUTH_SECRET`). Without it no code is ever issued or accepted, and
   * sign-up stays link-only.
   */
  codeKey?: string | null;
};

export type SignUpPublicInput = {
  email: string;
  /** The app language: used for the email and saved as the account's language. */
  locale?: Locale;
  /** The person ticked the terms of service and privacy policy. Must be `true`. */
  acceptedLegal: boolean;
  acceptedHealthDataConsent: boolean;
  healthDataConsentVersion: string;
  /** `app`: the request came from the mobile app, which asks for a code. */
  client?: "app";
};

export type CompletePublicSignUpResult =
  | { status: "created"; userId: string; organizationId: string }
  /** Unknown token, or sign-up is off on this deployment. */
  | { status: "invalid" }
  | { status: "expired" }
  /** Already used, or the email got an account by another route meanwhile. */
  | { status: "used" };

export type PublicSignUpService = {
  /** True only on a Cloud deployment. */
  readonly enabled: boolean;
  signUpPublic(input: SignUpPublicInput): Promise<{ accepted: true }>;
  completePublicSignUp(token: string): Promise<CompletePublicSignUpResult>;
  /**
   * The app's path: the email and the code from the sign-up email. Every
   * refusal (wrong, expired or used code, too many guesses, no request, an
   * email that already has an account) is the same `invalid`, so the answer
   * never tells a caller whether an address has an account or a request.
   */
  completePublicSignUpWithCode(input: {
    email: string;
    code: string;
  }): Promise<CompletePublicSignUpResult>;
};

type CloudLegal = Extract<DeploymentConfig, { mode: "cloud" }>["legal"];

const REQUEST_COLUMNS = sql.raw(
  `"id", "canonical_email", "locale", "terms_version", "privacy_version", "health_data_consent_version", "health_data_consent_accepted_at", "accepted_at", "expires_at", "consumed_at"`,
);

type RequestRow = {
  id: string;
  canonical_email: string;
  locale: unknown;
  terms_version: string;
  privacy_version: string;
  health_data_consent_version: string | null;
  health_data_consent_accepted_at: unknown;
  accepted_at: unknown;
  expires_at: unknown;
  consumed_at: unknown;
};

async function dbNow(tx: DbTransaction): Promise<Date> {
  const result = await tx.execute<{ now: unknown }>(sql`select clock_timestamp() as now`);
  const now = toDate(result.rows[0]?.now);
  if (!now) throw new AdmissionError("INTERNAL");
  return now;
}

async function lockEmail(tx: DbTransaction, canonical: string): Promise<void> {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${EMAIL_LOCK_DOMAIN + canonical}, 0))`,
  );
}

async function hasAccount(tx: DbTransaction, canonical: string): Promise<boolean> {
  const result = await tx.execute<{ id: string }>(
    sql`select "id" from "user" where lower("email") = ${canonical} order by "id" for update`,
  );
  return result.rows.length > 0;
}

async function inTransaction<T>(db: Database, fn: (tx: DbTransaction) => Promise<T>): Promise<T> {
  try {
    return await db.transaction(fn);
  } catch (error) {
    // Never surface raw SQL, a DSN or an email from a driver error.
    if (error instanceof AdmissionError) throw error;
    throw new AdmissionError("INTERNAL");
  }
}

export function createPublicSignUpService(deps: PublicSignUpDeps): PublicSignUpService {
  const { db, deployment, deliver, verifyUrl } = deps;
  const emailDeliveryAvailable = deps.emailDeliveryAvailable ?? (() => true);
  const legal = deployment.mode === "cloud" ? deployment.legal : null;
  const codeKey = typeof deps.codeKey === "string" && deps.codeKey.length > 0 ? deps.codeKey : null;

  async function signUpPublic(input: SignUpPublicInput): Promise<{ accepted: true }> {
    if (!legal) throw new AdmissionError("DENIED");
    if (input?.acceptedLegal !== true) throw new AdmissionError("DENIED");
    if (
      input?.acceptedHealthDataConsent !== true ||
      input.healthDataConsentVersion !== legal.healthDataConsent.version
    )
      throw new AdmissionError("DENIED");
    const canonical = canonicalizeEmail(input.email);
    if (!canonical) throw new AdmissionError("DENIED");
    if (!emailDeliveryAvailable()) throw new AdmissionError("EMAIL_UNAVAILABLE");
    const locale = isLocale(input.locale) ? input.locale : undefined;

    const token = generateSignUpSecret();
    const app = input.client === "app";
    const code = app && codeKey ? generateEmailCode() : null;
    const codeHash =
      code && codeKey ? hashEmailCode(codeKey, SIGN_UP_CODE_DOMAIN, canonical, code) : null;
    const outcome = await inTransaction(db, async (tx): Promise<"new" | "existing"> => {
      await lockEmail(tx, canonical);
      const now = await dbNow(tx);
      // Bounded retention: requests that expired long ago carry an email and
      // nothing else useful.
      await tx.execute(
        sql`delete from "sign_up_request" where "id" in (select "id" from "sign_up_request" where "expires_at" < ${new Date(now.getTime() - PRUNE_AFTER_MS).toISOString()} order by "expires_at" asc limit ${PRUNE_BATCH})`,
      );
      if (await hasAccount(tx, canonical)) return "existing";
      await tx.execute(
        sql`insert into "sign_up_request" ("id", "canonical_email", "token_hash", "code_hash", "locale", "terms_version", "privacy_version", "health_data_consent_version", "health_data_consent_accepted_at", "accepted_at", "expires_at", "consumed_at", "user_id", "created_at") values (${newId()}, ${canonical}, ${hashSignUpSecret(token)}, ${codeHash}, ${locale ?? null}, ${legal.terms.version}, ${legal.privacy.version}, ${legal.healthDataConsent.version}, ${now.toISOString()}, ${now.toISOString()}, ${new Date(now.getTime() + SIGN_UP_LINK_TTL_MS).toISOString()}, null, null, clock_timestamp())`,
      );
      return "new";
    });

    try {
      await deliver(
        outcome === "new"
          ? {
              kind: "new",
              email: canonical,
              url: verifyUrl(token),
              ...(code ? { code } : {}),
              ...(locale ? { locale } : {}),
            }
          : {
              kind: "existing",
              email: canonical,
              ...(app ? { app: true } : {}),
              ...(locale ? { locale } : {}),
            },
      );
    } catch {
      // The same failure either way: a delivery error never tells the caller
      // which branch was taken.
      throw new AdmissionError("DELIVERY_FAILED");
    }
    return { accepted: true };
  }

  /**
   * Creates the account for a found, unconsumed request whose row is locked
   * `for update`. Shared by the link and the code, so both create exactly the
   * same account.
   */
  async function completeRequest(
    tx: DbTransaction,
    request: RequestRow,
    legal: CloudLegal,
  ): Promise<CompletePublicSignUpResult> {
    await lockEmail(tx, request.canonical_email);
    const accountExists = await hasAccount(tx, request.canonical_email);

    // Wall-clock time after every contended lock.
    const now = await dbNow(tx);
    const expiresAt = toDate(request.expires_at);
    if (!expiresAt || expiresAt.getTime() <= now.getTime()) return { status: "expired" };
    // Old pending rows (created before explicit consent) and links whose
    // consent version rotated cannot provision an account.
    if (
      request.health_data_consent_version !== legal.healthDataConsent.version ||
      !toDate(request.health_data_consent_accepted_at)
    )
      return { status: "invalid" };

    if (accountExists) {
      // Another link (or an invitation) created the account first. Retire
      // this one so it can never be replayed.
      await tx.execute(
        sql`update "sign_up_request" set "consumed_at" = clock_timestamp() where "id" = ${request.id}`,
      );
      return { status: "used" };
    }

    const userId = newId();
    // A customer is never an instance administrator: always role `user`.
    await tx.execute(
      sql`insert into "user" ("id", "email", "email_verified", "role", "banned", "name", "created_at", "updated_at") values (${userId}, ${request.canonical_email}, true, 'user', false, null, clock_timestamp(), clock_timestamp())`,
    );
    if (isLocale(request.locale)) {
      await tx.execute(
        sql`insert into "user_preference" ("user_id", "locale") values (${userId}, ${request.locale})`,
      );
    }

    // Their own personal workspace, owner role, onboarding pending — the same
    // shape a first sign-in creates, so the new account lands in `/welcome`.
    const workspace = await ensureActiveOrganization(
      userId,
      createDrizzleAuthOrgStore(tx as unknown as Database),
    );

    for (const [document, version] of [
      ["terms", request.terms_version],
      ["privacy", request.privacy_version],
      ["health_data_consent", request.health_data_consent_version],
    ] as const) {
      const acceptedAt =
        document === "health_data_consent"
          ? (toDate(request.health_data_consent_accepted_at) ?? now)
          : (toDate(request.accepted_at) ?? now);
      await tx.execute(
        sql`insert into "legal_acceptance" ("id", "user_id", "document", "version", "accepted_at", "source") values (${newId()}, ${userId}, ${document}, ${version}, ${acceptedAt.toISOString()}, 'sign_up')`,
      );
    }

    await tx.execute(
      sql`update "sign_up_request" set "consumed_at" = clock_timestamp(), "user_id" = ${userId} where "id" = ${request.id}`,
    );
    await tx.execute(
      sql`insert into "global_security_event" ("id", "event_type", "actor_user_id", "target_user_id", "grant_id") values (${newId()}, 'public_sign_up_completed', null, ${userId}, ${request.id})`,
    );

    // #297 — start the trial for the new workspace owner here.
    await deps.onAccountCreated?.({ tx, userId, organizationId: workspace.organizationId });

    return { status: "created", userId, organizationId: workspace.organizationId };
  }

  async function completePublicSignUp(rawToken: string): Promise<CompletePublicSignUpResult> {
    if (!legal) return { status: "invalid" };
    const token = typeof rawToken === "string" ? rawToken : "";
    if (token.length === 0 || token.length > TOKEN_MAX_LENGTH) return { status: "invalid" };

    return inTransaction(db, async (tx): Promise<CompletePublicSignUpResult> => {
      const found = await tx.execute<RequestRow>(
        sql`select ${REQUEST_COLUMNS} from "sign_up_request" where "token_hash" = ${hashSignUpSecret(token)} for update`,
      );
      const request = found.rows[0];
      if (!request) return { status: "invalid" };
      if (request.consumed_at) return { status: "used" };
      return completeRequest(tx, request, legal);
    });
  }

  async function completePublicSignUpWithCode(input: {
    email: string;
    code: string;
  }): Promise<CompletePublicSignUpResult> {
    const invalid: CompletePublicSignUpResult = { status: "invalid" };
    if (!legal || !codeKey) return invalid;
    const canonical = canonicalizeEmail(input?.email);
    const code = normalizeEmailCode(input?.code);
    // Not a code at all: refused without counting as a guess.
    if (!canonical || !code) return invalid;
    const digest = hashEmailCode(codeKey, SIGN_UP_CODE_DOMAIN, canonical, code);

    return inTransaction(db, async (tx): Promise<CompletePublicSignUpResult> => {
      // Lock order as for a link: the request rows, then the email.
      const found = await tx.execute<RequestRow & { code_hash: string | null }>(
        sql`select ${REQUEST_COLUMNS}, "code_hash" from "sign_up_request" where "canonical_email" = ${canonical} and "consumed_at" is null and "code_hash" is not null order by "created_at" desc, "id" desc for update`,
      );
      await lockEmail(tx, canonical);
      const now = await dbNow(tx);

      // The cap counts every request of this email still inside a link
      // lifetime, so a fresh request never resets it.
      const failures = await tx.execute<{ n: unknown }>(
        sql`select coalesce(sum("code_attempts"), 0)::int as n from "sign_up_request" where "canonical_email" = ${canonical} and "created_at" > ${new Date(now.getTime() - SIGN_UP_LINK_TTL_MS).toISOString()}`,
      );
      if (Number(failures.rows[0]?.n ?? 0) >= SIGN_UP_CODE_MAX_FAILURES) return invalid;

      const live = found.rows.filter((row) => {
        const expiresAt = toDate(row.expires_at);
        return !!expiresAt && expiresAt.getTime() > now.getTime();
      });
      const newest = live[0];
      if (!newest) return invalid;
      // Every live code is compared (constant time each), so the person may
      // type the code from any of their recent emails.
      let match: RequestRow | null = null;
      for (const row of live) {
        if (constantTimeHashEquals(row.code_hash, digest) && !match) match = row;
      }
      if (!match) {
        await tx.execute(
          sql`update "sign_up_request" set "code_attempts" = "code_attempts" + 1 where "id" = ${newest.id}`,
        );
        return invalid;
      }

      const result = await completeRequest(tx, match, legal);
      return result.status === "created" ? result : invalid;
    });
  }

  return {
    enabled: legal !== null,
    signUpPublic,
    completePublicSignUp,
    completePublicSignUpWithCode,
  };
}
