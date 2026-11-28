/**
 * Cloud sign-up in the app (Apple Guideline 4: create the account in the app,
 * never in the browser). Kept free of Expo imports so it can be tested.
 *
 * The screen sends `signUp.request` with `client: "app"`; the email then
 * carries a six-digit code, which `signUpWithEmailCode` (`code-sign-in.ts`)
 * turns into the account and a session. The answer to the request is the same
 * whether or not the email already has an account.
 */

/** What the person ticked; all three are needed, each on its own. */
export type SignUpAcceptance = {
  terms: boolean;
  privacy: boolean;
  healthData: boolean;
};

export function acceptedEverything(acceptance: SignUpAcceptance): boolean {
  return acceptance.terms && acceptance.privacy && acceptance.healthData;
}

/** The `signUp.request` input for the app, or `null` while something is unticked. */
export function signUpRequestInput<Locale extends string>(input: {
  email: string;
  acceptance: SignUpAcceptance;
  healthDataConsentVersion: string;
  locale?: Locale;
}) {
  if (!acceptedEverything(input.acceptance)) return null;
  return {
    email: input.email.trim(),
    acceptedLegal: true as const,
    acceptedHealthDataConsent: true as const,
    healthDataConsentVersion: input.healthDataConsentVersion,
    client: "app" as const,
    ...(input.locale ? { locale: input.locale } : {}),
  };
}

/**
 * What Google and Apple get to create the account (`additionalData`): the
 * same acceptance, stamped by the server with the versions it serves.
 */
export function socialSignUpData(input: {
  acceptance: SignUpAcceptance;
  healthDataConsentVersion: string;
  locale?: string;
}): Record<string, unknown> | null {
  if (!acceptedEverything(input.acceptance)) return null;
  return {
    acceptLegal: true,
    acceptedHealthDataConsent: true,
    healthDataConsentVersion: input.healthDataConsentVersion,
    ...(input.locale ? { locale: input.locale } : {}),
  };
}

export type SignUpRequestProblem = "rate-limited" | "email-unavailable" | "invalid" | "failed";

/** Sorts a failed `signUp.request` (an oRPC error, never shown raw). */
export function signUpRequestProblem(error: unknown): SignUpRequestProblem {
  const code = (error as { code?: unknown } | null)?.code;
  if (code === "RATE_LIMITED") return "rate-limited";
  if (code === "EMAIL_UNAVAILABLE") return "email-unavailable";
  if (code === "INVALID_INPUT") return "invalid";
  return "failed";
}
