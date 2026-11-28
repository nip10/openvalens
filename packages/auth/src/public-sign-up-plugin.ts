import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { z } from "zod";

import type { CompletePublicSignUpResult } from "./admission/sign-up";

/**
 * Issue #294 — the endpoint behind an emailed Cloud sign-up link.
 *
 * Account creation stays with the admission core: this endpoint only hands
 * the link token to `completePublicSignUp`, which writes the user, their
 * personal workspace and the legal acceptance in one transaction. It never
 * calls a Better Auth create path (those all stay refused). Once the account
 * exists it starts a session the same way Better Auth's own magic-link
 * verification does (`internalAdapter.createSession` + `setSessionCookie`),
 * so the `session.create.before` hook selects the new workspace, and sends
 * the browser to onboarding (`/welcome`).
 *
 * Every failure is a redirect to the web `/signup?error=<reason>` page with a
 * fixed reason (`invalid`, `expired`, `used`) and never echoes the token.
 * Like the magic link, it is a GET so the link works from any mail client.
 */
export const PUBLIC_SIGN_UP_VERIFY_PATH = "/admission/sign-up/verify";

/**
 * The app's way in (Apple Guideline 4: sign up without leaving the app): a
 * POST with the email and the six-digit code from the sign-up email. It runs
 * the same `completePublicSignUp` transaction as the link through
 * `completePublicSignUpWithCode`, starts the session the same way, and
 * answers JSON instead of a redirect, so the Expo client stores the session
 * cookie (like `/sign-in/review-code`).
 *
 * Every refusal is one `401 INVALID_SIGN_UP_CODE`: a wrong, expired or used
 * code, too many guesses, an email with no pending request or one that
 * already has an account all look alike.
 */
export const PUBLIC_SIGN_UP_CODE_PATH = "/admission/sign-up/verify-code";
export const PUBLIC_SIGN_UP_CODE_ERROR = "INVALID_SIGN_UP_CODE";
/** The account exists, but no session could be started: sign in instead. */
export const PUBLIC_SIGN_UP_SESSION_ERROR = "SIGN_UP_SESSION_NOT_STARTED";
/** Per-IP limit on code attempts (Better Auth's limiter, on in production). */
export const PUBLIC_SIGN_UP_CODE_RATE_LIMIT = { window: 60, max: 10 } as const;

export type PublicSignUpPluginOptions = {
  completePublicSignUp: (token: string) => Promise<CompletePublicSignUpResult>;
  completePublicSignUpWithCode: (input: {
    email: string;
    code: string;
  }) => Promise<CompletePublicSignUpResult>;
  /** The web app origin (`CORS_ORIGIN`) to send the browser back to. */
  webOrigin: string;
};

/** Only a malformed URL query reaches the endpoint without a token. */
const verifyQuery = z.object({ token: z.string().max(512).optional() });
const verifyCodeBody = z.object({ email: z.string().max(320), code: z.string().max(32) });

export function publicSignUpPlugin(options: PublicSignUpPluginOptions) {
  const web = new URL(options.webOrigin).origin;

  return {
    id: "openvalens-public-sign-up",
    endpoints: {
      verifyPublicSignUp: createAuthEndpoint(
        PUBLIC_SIGN_UP_VERIFY_PATH,
        { method: "GET", query: verifyQuery },
        async (ctx) => {
          const fail = (reason: "invalid" | "expired" | "used"): never => {
            throw ctx.redirect(`${web}/signup?error=${reason}`);
          };

          const token = ctx.query?.token;
          if (!token) return fail("invalid");

          let result: CompletePublicSignUpResult;
          try {
            result = await options.completePublicSignUp(token);
          } catch {
            return fail("invalid");
          }
          if (result.status !== "created") return fail(result.status);

          // The account exists from here on. If a session cannot be started,
          // the person can still sign in with an email link.
          const session = await ctx.context.internalAdapter.createSession(result.userId);
          const user = session
            ? await ctx.context.internalAdapter.findUserById(result.userId)
            : null;
          if (!session || !user) throw ctx.redirect(`${web}/login`);

          await setSessionCookie(ctx, { session, user });
          throw ctx.redirect(`${web}/welcome`);
        },
      ),
      verifyPublicSignUpCode: createAuthEndpoint(
        PUBLIC_SIGN_UP_CODE_PATH,
        { method: "POST", body: verifyCodeBody },
        async (ctx) => {
          const refuse = (): never => {
            throw new APIError("UNAUTHORIZED", {
              code: PUBLIC_SIGN_UP_CODE_ERROR,
              message: "That code did not work.",
            });
          };

          let result: CompletePublicSignUpResult;
          try {
            result = await options.completePublicSignUpWithCode({
              email: ctx.body.email,
              code: ctx.body.code,
            });
          } catch {
            return refuse();
          }
          if (result.status !== "created") return refuse();

          // Same session start as the link: the `session.create` hooks pick
          // the new workspace, so the app lands in onboarding.
          let session: Awaited<ReturnType<typeof ctx.context.internalAdapter.createSession>> | null;
          let user: Awaited<ReturnType<typeof ctx.context.internalAdapter.findUserById>>;
          try {
            session = await ctx.context.internalAdapter.createSession(result.userId);
            user = session ? await ctx.context.internalAdapter.findUserById(result.userId) : null;
          } catch {
            session = null;
            user = null;
          }
          if (!session || !user) {
            throw new APIError("INTERNAL_SERVER_ERROR", {
              code: PUBLIC_SIGN_UP_SESSION_ERROR,
              message: "Your account is ready. Sign in to continue.",
            });
          }

          await setSessionCookie(ctx, { session, user });
          return ctx.json({ status: true });
        },
      ),
    },
    // Per-IP limit on link use (Better Auth's limiter, on in production).
    rateLimit: [
      {
        pathMatcher: (path: string) => path === PUBLIC_SIGN_UP_VERIFY_PATH,
        window: 60,
        max: 10,
      },
      {
        pathMatcher: (path: string) => path === PUBLIC_SIGN_UP_CODE_PATH,
        ...PUBLIC_SIGN_UP_CODE_RATE_LIMIT,
      },
    ],
  } satisfies BetterAuthPlugin;
}
