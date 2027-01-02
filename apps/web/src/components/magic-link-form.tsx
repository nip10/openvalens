import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openvalens/ui/components/button";
import { Input } from "@openvalens/ui/components/input";
import { Label } from "@openvalens/ui/components/label";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { toast } from "sonner";
import z from "zod";

import { Mail, MailCheck } from "lucide-react";

import OidcSignInButton from "@/components/oidc-sign-in-button";
import { DemoSignIn } from "@/components/demo-sign-in";
import { ErrorState, ToneIcon } from "@/components/page";
import SocialSignInButtons from "@/components/social-sign-in-buttons";
import { authClient } from "@/lib/auth-client";
import { codeSignInErrorMessage, signInWithCode, type CodeSignInFetch } from "@/utils/code-sign-in";
import { validateReturnUrl } from "@/utils/return-url";
import {
  oidcSignInErrorMessage,
  socialProviderName,
  socialSignInErrorMessage,
  type SocialProvider,
} from "@/utils/sign-in-options";

export type MagicLinkFormProps = {
  demo?: boolean;
  startDemo?: boolean;
  /**
   * A failed magic-link redirect: Better Auth's error code (`""` when none),
   * or `null`. `new_user_signup_disabled` means the email has no account.
   */
  linkError?: string | null;
  setupAvailable?: boolean;
  /** Issue #294 — OpenValens Cloud: anyone may create an account at `/signup`. */
  signUpAvailable?: boolean;
  returnUrl?: string | null;
  /** Issue #65 — the configured OIDC provider, or `null` (no button). */
  oidc?: { providerId: string; displayName: string } | null;
  /** Issue #65 — error code from a failed OIDC redirect, or `null`. */
  oidcError?: string | null;
  /** Issue #296 — "Continue with Google" / "Continue with Apple". */
  google?: boolean;
  apple?: boolean;
  /** Issue #296 — a failed Google or Apple redirect, or `null`. */
  socialError?: { provider: SocialProvider; code: string } | null;
};

/**
 * Passwordless sign-in. Magic links only sign in existing accounts. New
 * accounts come from an invitation, the first setup, or — on OpenValens Cloud
 * only — the public `/signup` page (Issue #294).
 */
/**
 * Better Auth's code when a magic link was requested for an email that has no
 * account (`disableSignUp`). Only someone holding the emailed link (so, the
 * mailbox owner) lands on it, so naming the cause leaks nothing new.
 */
export const NO_ACCOUNT_LINK_ERROR = "new_user_signup_disabled";

const LINK_CLASS =
  "rounded font-display font-medium text-ink underline decoration-signal underline-offset-[0.15em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function MagicLinkForm({
  demo = false,
  startDemo = false,
  linkError = null,
  setupAvailable,
  signUpAvailable = false,
  returnUrl,
  oidc = null,
  oidcError = null,
  google = false,
  apple = false,
  socialError = null,
}: MagicLinkFormProps) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [emailCode, setEmailCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  // Review access is always offered, regardless of the email address.
  const [codeMode, setCodeMode] = useState(false);
  const { t, i18n } = useLingui();

  const callbackURL = (() => {
    const origin = window.location.origin;
    const safe = validateReturnUrl(returnUrl);
    return safe ? `${origin}${safe}` : `${origin}/dashboard`;
  })();

  const send = async (email: string) => {
    setBusy(true);
    setCodeError(null);
    try {
      const { error } = await authClient.signIn.magicLink({
        email,
        callbackURL,
        errorCallbackURL: `${window.location.origin}/login?error=link`,
        // Servers without email codes can still send the link.
        metadata: { appCode: true },
      });
      if (error) toast.error(t`Could not send the sign-in link. Please try again.`);
      else {
        if (sentTo) toast.success(t`We sent a new email.`);
        setSentTo(email);
        setEmailCode("");
      }
    } catch {
      toast.error(t`Could not send the sign-in link. Please try again.`);
    } finally {
      setBusy(false);
    }
  };

  const verifyEmailCode = async () => {
    if (busy || !sentTo || emailCode.length !== 6) return;
    setBusy(true);
    setCodeError(null);
    try {
      const outcome = await signInWithCode(
        authClient.$fetch as unknown as CodeSignInFetch,
        {
          email: sentTo,
          code: emailCode,
        },
        "email",
      );
      if (outcome === "signed-in") window.location.assign(callbackURL);
      else
        setCodeError(
          outcome === "rate-limited"
            ? i18n._(codeSignInErrorMessage(outcome))
            : t`That code did not work. Check it, or send a new email.`,
        );
    } finally {
      setBusy(false);
    }
  };

  const form = useForm({
    defaultValues: { email: "", code: "" },
    onSubmit: async ({ value }) => {
      const email = value.email.trim();
      if (codeMode) {
        const outcome = await signInWithCode(authClient.$fetch as unknown as CodeSignInFetch, {
          email,
          code: value.code,
        });
        if (outcome === "signed-in") window.location.assign(callbackURL);
        else toast.error(i18n._(codeSignInErrorMessage(outcome)));
        return;
      }
      await send(email);
    },
    validators: {
      onSubmit: z.object({
        email: z.email(t`Enter a valid email address`),
        code: codeMode
          ? z
              .string()
              .trim()
              .min(1, t`Enter your pre-issued access code`)
          : z.string(),
      }),
    },
  });

  if (sentTo) {
    return (
      <div className="mx-auto grid w-full max-w-md px-4 pt-16 pb-16">
        <div className="sheet grid justify-items-center gap-4 p-6 text-center sm:p-8">
          <ToneIcon icon={MailCheck} tone="signal" size="lg" />
          <h1 className="text-3xl">
            <Trans>Check your email</Trans>
          </h1>
          <p className="text-balance wrap-anywhere text-ink-2">
            <Trans>
              Open the latest sign-in email for {sentTo}. Use the link or enter the code within 10
              minutes.
            </Trans>
          </p>
          <form
            className="grid w-full gap-3 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              void verifyEmailCode();
            }}
          >
            <Label htmlFor="email-code">
              <Trans>6-digit sign-in code</Trans>
            </Label>
            <Input
              id="email-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={emailCode}
              onChange={(event) => setEmailCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            />
            {codeError && (
              <p role="alert" className="text-sm text-destructive">
                {codeError}
              </p>
            )}
            <Button type="submit" disabled={busy || emailCode.length !== 6}>
              <Trans>Sign in</Trans>
            </Button>
          </form>
          <p className="text-sm text-balance text-ink-3">
            <Trans>The link only works for an existing account.</Trans>
            <br />
            {signUpAvailable ? (
              <Trans>
                New to OpenValens?{" "}
                <a href="/signup" className={LINK_CLASS}>
                  Create an account
                </a>
              </Trans>
            ) : (
              <Trans>New accounts need an invitation.</Trans>
            )}
          </p>
          <Button variant="outline" disabled={busy} onClick={() => void send(sentTo)}>
            <Trans>Send a new email</Trans>
          </Button>
          <Button
            variant="link"
            disabled={busy}
            onClick={() => {
              setSentTo(null);
              setEmailCode("");
              setCodeError(null);
            }}
          >
            <Trans>Use a different email</Trans>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-md gap-6 px-4 pt-16 pb-16">
      <div className="sheet grid gap-6 p-6 sm:p-8">
        <div className="grid justify-items-center gap-3 text-center">
          <ToneIcon icon={Mail} tone="signal" size="lg" />
          <h1 className="text-3xl">
            <Trans>Sign in</Trans>
          </h1>
          <p className="text-ink-3">
            {codeMode ? (
              <Trans>Use the access code issued to you separately from email sign-in.</Trans>
            ) : (
              <Trans>We'll email you a link and a code to sign in. No password needed.</Trans>
            )}
          </p>
        </div>
        {oidcError !== null && (
          <ErrorState
            title={i18n._(
              oidcSignInErrorMessage(
                oidcError || undefined,
                oidc?.displayName ?? t`single sign-on`,
              ),
            )}
          />
        )}
        {socialError !== null && (
          <ErrorState
            title={i18n._(
              socialSignInErrorMessage(
                socialError.code || undefined,
                socialProviderName(socialError.provider),
                signUpAvailable,
              ),
            )}
          />
        )}
        {linkError === NO_ACCOUNT_LINK_ERROR ? (
          <ErrorState
            title={<Trans>There is no account for this email yet.</Trans>}
            description={
              signUpAvailable ? (
                <Trans>
                  <a href="/signup" className={LINK_CLASS}>
                    Create an account
                  </a>{" "}
                  first, then sign in.
                </Trans>
              ) : (
                <Trans>Ask your administrator for an invitation, then sign in.</Trans>
              )
            }
          />
        ) : linkError !== null ? (
          <ErrorState
            title={<Trans>That sign-in link is invalid or has expired. Request a new one.</Trans>}
            description={
              signUpAvailable ? (
                <Trans>
                  If you don't have an account yet,{" "}
                  <a href="/signup" className={LINK_CLASS}>
                    create one
                  </a>{" "}
                  first.
                </Trans>
              ) : (
                <Trans>If you don't have an account yet, you need an invitation first.</Trans>
              )
            }
          />
        ) : null}

        {demo ? <DemoSignIn start={startDemo} /> : null}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="grid gap-5"
        >
          <form.Field name="email">
            {(field) => (
              <div className="grid gap-2">
                <Label htmlFor={field.name}>
                  <Trans>Email</Trans>
                </Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  autoComplete="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.errors.map((error) => (
                  <p key={error?.message} className="text-sm text-destructive">
                    {error?.message}
                  </p>
                ))}
              </div>
            )}
          </form.Field>

          {codeMode ? (
            <form.Field name="code">
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor={field.name}>
                    <Trans>Pre-issued access code</Trans>
                  </Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  {field.state.meta.errors.map((error) => (
                    <p key={error?.message} className="text-sm text-destructive">
                      {error?.message}
                    </p>
                  ))}
                </div>
              )}
            </form.Field>
          ) : null}

          <form.Subscribe
            selector={(state) => ({ canSubmit: state.canSubmit, isSubmitting: state.isSubmitting })}
          >
            {({ canSubmit, isSubmitting }) => (
              <Button type="submit" className="w-full" disabled={!canSubmit || isSubmitting}>
                {codeMode
                  ? isSubmitting
                    ? t`Signing in…`
                    : t`Sign in with code`
                  : isSubmitting
                    ? t`Sending…`
                    : t`Email me a sign-in link`}
              </Button>
            )}
          </form.Subscribe>

          <Button
            type="button"
            variant="link"
            size="sm"
            className="justify-self-center text-ink-3"
            disabled={busy}
            aria-expanded={codeMode}
            onClick={() => {
              setCodeMode((current) => !current);
              form.setFieldValue("code", "");
            }}
          >
            {codeMode ? (
              <Trans>Email me a link instead</Trans>
            ) : (
              <Trans>Use a pre-issued access code</Trans>
            )}
          </Button>
        </form>

        {oidc || google || apple ? (
          <div className="grid gap-4">
            <div className="flex items-center gap-3 text-sm text-ink-3">
              <span className="h-px flex-1 bg-rule" />
              <Trans>or</Trans>
              <span className="h-px flex-1 bg-rule" />
            </div>
            <SocialSignInButtons
              google={google}
              apple={apple}
              callbackURL={callbackURL}
              errorCallbackURL={(provider) => `${window.location.origin}/login?via=${provider}`}
            />
            {oidc ? (
              <OidcSignInButton
                providerId={oidc.providerId}
                displayName={oidc.displayName}
                callbackURL={callbackURL}
              />
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid justify-items-center gap-2 text-center text-sm text-ink-3">
        {signUpAvailable ? (
          <p>
            <Trans>
              New to OpenValens?{" "}
              <a
                href="/signup"
                className="rounded font-display font-medium text-ink underline decoration-signal underline-offset-[0.15em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Create account
              </a>
            </Trans>
          </p>
        ) : (
          <p>
            <Trans>New accounts require an invitation.</Trans>
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {setupAvailable ? (
            <a
              href="/setup"
              className="rounded font-display font-medium text-ink underline decoration-signal underline-offset-[0.15em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Trans>First setup</Trans>
            </a>
          ) : null}
          <a
            href="/join"
            className="rounded font-display font-medium text-ink underline decoration-signal underline-offset-[0.15em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Trans>Redeem invitation</Trans>
          </a>
        </div>
      </div>
    </div>
  );
}
