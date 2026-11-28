/**
 * Signing in (and, in Cloud, signing up) with a code typed into the app, kept
 * free of Expo imports so it can be tested. Apple Guideline 4: the app never
 * sends anyone to the browser to sign in or create an account.
 *
 * - `/sign-in/review-code`: the app store review account's fixed code.
 * - `/sign-in/email-code`: the six-digit code in the sign-in email the app
 *   asked for (an existing account only).
 * - `/admission/sign-up/verify-code`: the six-digit code in the Cloud sign-up
 *   email; creates the account and signs it in.
 *
 * The server answers every refusal (wrong, used or expired code, an email
 * that cannot use one, the feature being off) the same way, so the screen
 * shows one generic message for all of them. On success the Expo auth client
 * stores the session cookie from the response, like any sign-in.
 */
export const CODE_SIGN_IN_PATH = "/sign-in/review-code";
export const EMAIL_CODE_SIGN_IN_PATH = "/sign-in/email-code";
export const SIGN_UP_CODE_PATH = "/admission/sign-up/verify-code";
/** The server's answer when the account exists but no session could start. */
const SIGN_UP_SESSION_ERROR = "SIGN_UP_SESSION_NOT_STARTED";

export type CodeSignInFetch = (
  path: string,
  options: { method: "POST"; body: { email: string; code: string } },
) => Promise<{ error?: { status?: number; code?: string } | null }>;

export type CodeSignInOutcome = "signed-in" | "refused" | "rate-limited";
/** `account-ready`: the account was created but signing in must be done separately. */
export type SignUpCodeOutcome = CodeSignInOutcome | "account-ready";

/** Digits only, at most six: what the code field keeps of what was typed or pasted. */
export function cleanEmailCode(input: string): string {
  return input.replace(/\D/g, "").slice(0, 6);
}

export function isCompleteEmailCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}

async function post(
  fetcher: CodeSignInFetch,
  path: string,
  input: { email: string; code: string },
): Promise<SignUpCodeOutcome> {
  try {
    const { error } = await fetcher(path, {
      method: "POST",
      body: { email: input.email.trim().toLowerCase(), code: input.code.trim() },
    });
    if (!error) return "signed-in";
    if (error.status === 429) return "rate-limited";
    if (error.code === SIGN_UP_SESSION_ERROR) return "account-ready";
    return "refused";
  } catch {
    return "refused";
  }
}

/** The review account's fixed code. */
export async function signInWithCode(
  fetcher: CodeSignInFetch,
  input: { email: string; code: string },
): Promise<CodeSignInOutcome> {
  const outcome = await post(fetcher, CODE_SIGN_IN_PATH, input);
  return outcome === "account-ready" ? "refused" : outcome;
}

/** The six-digit code from the sign-in email. */
export async function signInWithEmailCode(
  fetcher: CodeSignInFetch,
  input: { email: string; code: string },
): Promise<CodeSignInOutcome> {
  const outcome = await post(fetcher, EMAIL_CODE_SIGN_IN_PATH, {
    email: input.email,
    code: cleanEmailCode(input.code),
  });
  return outcome === "account-ready" ? "refused" : outcome;
}

/** The six-digit code from the Cloud sign-up email: creates the account and signs in. */
export function signUpWithEmailCode(
  fetcher: CodeSignInFetch,
  input: { email: string; code: string },
): Promise<SignUpCodeOutcome> {
  return post(fetcher, SIGN_UP_CODE_PATH, {
    email: input.email,
    code: cleanEmailCode(input.code),
  });
}
