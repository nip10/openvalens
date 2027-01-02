import { Trans, useLingui } from "@lingui/react/macro";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Button, Input, Label, Spinner, TextField, useToast } from "heroui-native";
import { ShieldCheck, UserPlus } from "lucide-react-native";
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import z from "zod";

import { ErrorState, Icon, Sheet, DISPLAY_MAX_FONT_SCALE } from "@/components/bloom";
import { useChangeServer } from "@/components/change-server";
import { useServerProblemCopy } from "@/components/server-choice";
import { SocialSignInButtons } from "@/components/social-sign-in";
import { DemoSignIn } from "@/components/demo-sign-in";
import { authClient } from "@/lib/auth-client";
import {
  cleanEmailCode,
  isCompleteEmailCode,
  signInWithCode,
  signInWithEmailCode,
  type CodeSignInFetch,
} from "@/lib/code-sign-in";
import { cancelPendingMagicLink, requestMagicLink } from "@/lib/magic-link";
import { CLOUD_SERVER_URL, serverLabel } from "@/lib/server/server-address";
import { probeServer } from "@/lib/server/server-meta";
import { isServerLocked, useServer } from "@/lib/server/server-url";
import { orpc } from "@/utils/orpc";

/**
 * Issue #295 — sign-in for the chosen server, showing only the methods its
 * `/.well-known/openvalens` advertises. A server that cannot be reached or
 * does not match this app says so, with a way to retry or change server.
 */
export function SignIn({ handoff = false }: { handoff?: boolean } = {}) {
  const { t } = useLingui();
  const server = useServer();
  const url = server.status === "set" ? server.url : null;
  const problemCopy = useServerProblemCopy();
  const changeServer = useChangeServer();
  const meta = useQuery({
    queryKey: ["serverMeta", url],
    queryFn: () => probeServer(url ?? ""),
    enabled: !!url,
    staleTime: 5 * 60_000,
  });
  if (!url) return null;
  const host = serverLabel(url);

  const footer = (
    <View className="items-center gap-1 pt-1">
      <Text className="text-center font-sans text-sm text-ink-3">
        <Trans>Signing in to {host}</Trans>
      </Text>
      {isServerLocked() ? null : (
        <Button
          variant="ghost"
          size="sm"
          onPress={changeServer}
          className="min-h-11"
          testID="change-server"
        >
          <Button.Label>
            <Trans>Change server</Trans>
          </Button.Label>
        </Button>
      )}
    </View>
  );

  if (meta.isPending) {
    return (
      <Sheet className="items-center gap-3 p-6">
        <Spinner />
        <Text className="font-sans text-sm text-ink-3" accessibilityLiveRegion="polite">
          <Trans>Checking {host}…</Trans>
        </Text>
      </Sheet>
    );
  }

  const check = meta.data;
  if (!check?.ok) {
    const copy = problemCopy(check ? check.problem : { kind: "unreachable" }, url);
    return (
      <View className="gap-3">
        <ErrorState
          title={copy.title}
          description={copy.description}
          action={
            <Button variant="outline" size="sm" onPress={() => void meta.refetch()}>
              <Button.Label>{t`Retry`}</Button.Label>
            </Button>
          }
        />
        {footer}
      </View>
    );
  }

  const methods = check.meta.signIn;
  const anyMethod = methods.magicLink || methods.oidc || methods.google || methods.apple;
  return (
    <Sheet className="gap-4 p-6">
      {methods.signUp && !handoff && url === CLOUD_SERVER_URL ? <CreateAccount prominent /> : null}
      {methods.magicLink ? <MagicLinkSignIn /> : <SignInHeading />}
      {methods.google || methods.apple ? (
        <SocialSignIn
          google={methods.google}
          apple={methods.apple}
          signUpAvailable={methods.signUp}
        />
      ) : null}
      {methods.oidc ? <OidcSignIn /> : null}
      {anyMethod ? null : (
        <Text className="text-center font-sans text-base text-ink-3">
          <Trans>This server offers no sign-in method this app supports. Sign in on the web.</Trans>
        </Text>
      )}
      {methods.signUp && url !== CLOUD_SERVER_URL ? <CreateAccount /> : null}
      {!handoff && <DemoSignIn />}
      {footer}
    </Sheet>
  );
}

function SignInHeading() {
  return (
    <View className="items-center">
      <Text
        className="font-display text-[26px] font-semibold leading-[32px] text-ink"
        accessibilityRole="header"
        maxFontSizeMultiplier={DISPLAY_MAX_FONT_SCALE}
      >
        <Trans>Sign in</Trans>
      </Text>
    </View>
  );
}

/**
 * Issue #296 — Google and Apple. Whether the iOS sheet may be used comes from
 * `signIn.options` (`appleNative`); until it loads, Apple uses the browser.
 */
function SocialSignIn({
  google,
  apple,
  signUpAvailable,
}: {
  google: boolean;
  apple: boolean;
  signUpAvailable: boolean;
}) {
  const options = useQuery(orpc.signIn.options.queryOptions({ input: {} }));
  return (
    <SocialSignInButtons
      google={google}
      apple={apple}
      appleNative={options.data?.appleNative === true}
      signUpAvailable={signUpAvailable}
    />
  );
}

/** "Continue with <name>" for the server's one OIDC provider (#65). */
function OidcSignIn() {
  const { t } = useLingui();
  const { toast } = useToast();
  const options = useQuery(orpc.signIn.options.queryOptions({ input: {} }));
  const [busy, setBusy] = useState(false);
  const oidc = options.data?.oidc;
  if (!oidc) return null;
  const displayName = oidc.displayName;
  const failed = t`Could not start sign-in with ${displayName}. Please try again.`;

  const start = async () => {
    setBusy(true);
    try {
      // The Expo client opens the provider in the browser and stores the
      // session the server hands back to `openvalens://`.
      const { error } = await authClient.signIn.social({
        provider: oidc.providerId,
        callbackURL: "/",
      });
      if (error) toast.show({ variant: "danger", label: failed });
    } catch {
      toast.show({ variant: "danger", label: failed });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" onPress={() => void start()} isDisabled={busy}>
      {busy ? <Spinner size="sm" /> : <Icon icon={ShieldCheck} size={18} color="ink-2" />}
      <Button.Label>{t`Continue with ${displayName}`}</Button.Label>
    </Button>
  );
}

/**
 * Public sign-up, shown only where the server takes it (Cloud, #294). It opens
 * the app's own sign-up screen: Apple Guideline 4 wants accounts created in
 * the app, never in the browser.
 */
function CreateAccount({ prominent = false }: { prominent?: boolean }) {
  return (
    <Button
      variant={prominent ? "outline" : "ghost"}
      onPress={() => router.push("/sign-up")}
      testID="create-account"
    >
      <Icon icon={UserPlus} size={18} color="ink-2" />
      <Button.Label>
        <Trans>Create an account</Trans>
      </Button.Label>
    </Button>
  );
}

/**
 * Passwordless sign-in for an existing account. On a self-hosted server
 * accounts are invite-only and created on the web (`/setup` for the first
 * administrator, `/join` for an invitation); neither a magic link nor a code
 * ever creates one. The email carries a six-digit code to type in here (Apple
 * Guideline 4: no trip to the browser) and the link, for the web or an older
 * app.
 */
function MagicLinkSignIn() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  // "Use a pre-issued access code" — always offered, so it reveals nothing about which
  // account may use one (only the app store review account can).
  const [codeMode, setCodeMode] = useState(false);
  const [code, setCode] = useState("");
  // The six-digit code in the sign-in email (Apple Guideline 4: sign in
  // without the browser). The emailed link keeps working too.
  const [emailCode, setEmailCode] = useState("");
  const inFlight = useRef(false);
  const { t } = useLingui();
  const invalidEmail = t`Enter a valid email address`;
  const sendFailed = t`Could not send the sign-in link. Please try again.`;

  const submit = async () => {
    if (inFlight.current) return;
    const parsed = z.string().trim().email(invalidEmail).safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? invalidEmail);
      return;
    }
    if (codeMode && code.trim().length === 0) {
      setError(t`Enter your pre-issued access code`);
      return;
    }
    inFlight.current = true;
    setError(null);
    setSending(true);
    try {
      if (codeMode) {
        // On success the auth client stores the session and the app moves on.
        const outcome = await signInWithCode(authClient.$fetch as unknown as CodeSignInFetch, {
          email: parsed.data,
          code,
        });
        if (outcome === "refused") setError(t`That email and code do not match.`);
        if (outcome === "rate-limited")
          setError(t`Too many attempts. Wait a moment, then try again.`);
        return;
      }
      const result = await requestMagicLink(parsed.data);
      if (result.error) setError(sendFailed);
      else {
        if (sentTo) toast.show({ variant: "default", label: t`We sent a new email.` });
        setEmailCode("");
        setSentTo(parsed.data);
      }
    } catch {
      setError(sendFailed);
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  const submitEmailCode = async () => {
    if (inFlight.current || !sentTo) return;
    if (!isCompleteEmailCode(emailCode)) {
      setError(t`Enter the 6-digit code from the email`);
      return;
    }
    inFlight.current = true;
    setError(null);
    setSending(true);
    try {
      // On success the auth client stores the session and the app moves on.
      const outcome = await signInWithEmailCode(authClient.$fetch as unknown as CodeSignInFetch, {
        email: sentTo,
        code: emailCode,
      });
      if (outcome === "signed-in") {
        // The emailed link is no longer needed on this phone.
        await cancelPendingMagicLink().catch(() => undefined);
        return;
      }
      setError(
        outcome === "rate-limited"
          ? t`Too many attempts. Wait a moment, then try again.`
          : t`That code did not work. Check it, or send a new email.`,
      );
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  const useDifferentEmail = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      await cancelPendingMagicLink();
      setSentTo(null);
      setEmailCode("");
      setError(null);
    } catch {
      toast.show({
        variant: "danger",
        label: t`Could not clear the pending sign-in. Please try again.`,
      });
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <>
      <SignInHeading />
      {sentTo ? (
        <View className="gap-4">
          <Text
            testID="sign-in-link-sent"
            className="text-center font-sans text-base leading-relaxed text-ink-2"
          >
            <Trans>
              Open the latest sign-in email for {sentTo}. Use the link or enter the code within 10
              minutes.
            </Trans>
          </Text>
          <TextField isInvalid={!!error}>
            <Label>{t`6-digit sign-in code`}</Label>
            <Input
              testID="sign-in-email-code-input"
              value={emailCode}
              onChangeText={(value) => setEmailCode(cleanEmailCode(value))}
              placeholder="123456"
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={12}
              returnKeyType="go"
              onSubmitEditing={() => void submitEmailCode()}
            />
          </TextField>
          {error && <Text className="font-sans text-sm text-danger">{error}</Text>}
          <Button
            testID="sign-in-email-code-submit"
            onPress={() => void submitEmailCode()}
            isDisabled={sending || !isCompleteEmailCode(emailCode)}
          >
            {sending ? (
              <Spinner size="sm" />
            ) : (
              <Button.Label>
                <Trans>Sign in</Trans>
              </Button.Label>
            )}
          </Button>
          <Text className="text-center font-sans text-sm text-ink-3">
            <Trans>The link only works for an existing account.</Trans>
          </Text>
          <Button
            variant="outline"
            testID="sign-in-resend"
            onPress={() => void submit()}
            isDisabled={sending}
          >
            <Button.Label>{t`Send a new email`}</Button.Label>
          </Button>
          <Button variant="ghost" onPress={() => void useDifferentEmail()} isDisabled={sending}>
            <Button.Label>
              <Trans>Use a different email</Trans>
            </Button.Label>
          </Button>
        </View>
      ) : (
        <View className="gap-4">
          <TextField isInvalid={!!error}>
            {/* heroui's Label takes a plain string; a <Trans> element is not one. */}
            <Label>{t`Email`}</Label>
            <Input
              testID="sign-in-email-input"
              value={email}
              editable={!sending}
              onChangeText={setEmail}
              placeholder="email@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
            />
          </TextField>
          {codeMode ? (
            <TextField isInvalid={!!error}>
              <Label>{t`Pre-issued access code`}</Label>
              <Input
                testID="sign-in-code-input"
                value={code}
                onChangeText={setCode}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                textContentType="none"
                returnKeyType="go"
                onSubmitEditing={() => void submit()}
              />
            </TextField>
          ) : null}
          {error && <Text className="font-sans text-sm text-danger">{error}</Text>}
          <Button onPress={() => void submit()} isDisabled={sending}>
            {sending ? (
              <Spinner size="sm" />
            ) : (
              <Button.Label>
                {codeMode ? (
                  <Trans>Sign in with code</Trans>
                ) : (
                  <Trans>Email me a sign-in link</Trans>
                )}
              </Button.Label>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11"
            testID="sign-in-code-toggle"
            accessibilityState={{ expanded: codeMode }}
            onPress={() => {
              setCodeMode((current) => !current);
              setCode("");
              setError(null);
            }}
            isDisabled={sending}
          >
            <Button.Label>
              {codeMode ? (
                <Trans>Email me a link instead</Trans>
              ) : (
                <Trans>Use a pre-issued access code</Trans>
              )}
            </Button.Label>
          </Button>
        </View>
      )}
    </>
  );
}
