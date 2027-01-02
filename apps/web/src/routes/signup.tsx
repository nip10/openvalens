import { Trans } from "@lingui/react/macro";
import { signUpAvailability } from "@openvalens/api/presenters/sign-up";
import { Button } from "@openvalens/ui/components/button";
import { LOCALES } from "@openvalens/i18n";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import z from "zod";

import { ErrorState } from "@/components/page";
import SignUpForm from "@/components/sign-up-form";
import { authClient } from "@/lib/auth-client";
import { useAppLocale, useSuggestedLocale } from "@/lib/i18n";
import { orpc } from "@/utils/orpc";
import { isSocialProvider, signInOptionsQueryOptions } from "@/utils/sign-in-options";
import { SIGN_UP_LINK_ERRORS, signUpOptionsQueryOptions } from "@/utils/sign-up";

/**
 * Issue #294 — public sign-up, OpenValens Cloud only. The server says whether
 * sign-up exists (`signUp.options`); on a self-hosted instance this route is a
 * not-found page, like any other unknown path.
 */
export const Route = createFileRoute("/signup")({
  validateSearch: z.object({
    lang: z.enum(LOCALES).optional().catch(undefined),
    // A sign-up link reason, or (with `via`) a Google / Apple error code.
    error: z.string().max(64).optional().catch(undefined),
    via: z.string().max(16).optional().catch(undefined),
  }),
  // Signed in already: the sign-up form would sit inside the signed-in app
  // shell. Same rule as /login: only with an active workspace.
  beforeLoad: async () => {
    let signedIn = false;
    try {
      signedIn = Boolean((await authClient.getSession()).data?.session.activeOrganizationId);
    } catch {
      return;
    }
    if (signedIn) throw redirect({ to: "/dashboard" });
  },
  loader: async ({ context }) => {
    // Render failures in the page so the visitor can retry without reloading.
    const options = await context.queryClient
      .ensureQueryData(signUpOptionsQueryOptions())
      .catch(() => undefined);
    if (options && signUpAvailability(options, false).state === "disabled") throw notFound();
  },
  component: SignUpPage,
});

function SignUpPage() {
  const { error, via, lang } = Route.useSearch();
  useSuggestedLocale(lang);
  const { locale } = useAppLocale();
  const options = useQuery(signUpOptionsQueryOptions());
  // Issue #296 — "Continue with Google / Apple" when the server has them.
  const signInOptions = useQuery(signInOptionsQueryOptions());
  if (options.isPending)
    return (
      <p role="status" className="p-6 text-center">
        <Trans>Loading…</Trans>
      </p>
    );
  const availability = signUpAvailability(options.data, options.isError);
  if (availability.state === "disabled") throw notFound();
  if (availability.state !== "ready") {
    return (
      <ErrorState
        className="mx-auto mt-16 max-w-md"
        title={
          availability.state === "failed" ? (
            <Trans>Could not reach the server. Check your connection and try again.</Trans>
          ) : (
            <Trans>
              We couldn't load all the required documents. Please try again before creating your
              account.
            </Trans>
          )
        }
        action={
          <div className="flex items-center gap-4">
            <Button disabled={options.isFetching} onClick={() => void options.refetch()}>
              <Trans>Retry</Trans>
            </Button>
            <a href="/login" className="underline">
              <Trans>Back to sign in</Trans>
            </a>
          </div>
        }
      />
    );
  }
  const { terms, privacy, healthDataConsent } = availability;
  const socialFlow = isSocialProvider(via) ? via : null;
  const linkError = !socialFlow
    ? (SIGN_UP_LINK_ERRORS.find((reason) => reason === error) ?? null)
    : null;

  return (
    <SignUpForm
      key={availability.key}
      terms={terms}
      privacy={privacy}
      healthDataConsent={healthDataConsent}
      linkError={linkError}
      google={signInOptions.data?.google === true}
      apple={signInOptions.data?.apple === true}
      socialError={socialFlow ? { provider: socialFlow, code: error ?? "" } : null}
      locale={locale}
      onSubmit={async (email) => {
        // The emails are written in the language this page is shown in, which
        // also becomes the new account's language.
        await orpc.signUp.request.call({
          email,
          acceptedLegal: true,
          acceptedHealthDataConsent: true,
          healthDataConsentVersion: healthDataConsent.version,
          locale,
        });
      }}
    />
  );
}
