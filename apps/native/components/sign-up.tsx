import { Trans, useLingui } from "@lingui/react/macro";
import { signUpAvailability } from "@openvalens/api/presenters/sign-up";
import { useMutation, useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Button, Input, Label, Spinner, TextField, useToast } from "heroui-native";
import { Check, MailCheck, UserPlus } from "lucide-react-native";
import { useRef, useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import z from "zod";

import { ErrorState, Icon, Sheet, ToneIcon, DISPLAY_MAX_FONT_SCALE } from "@/components/bloom";
import { SocialSignInButtons } from "@/components/social-sign-in";
import { authClient } from "@/lib/auth-client";
import {
  cleanEmailCode,
  isCompleteEmailCode,
  signUpWithEmailCode,
  type CodeSignInFetch,
} from "@/lib/code-sign-in";
import { useAppLocale } from "@/lib/i18n/provider";
import { probeServer } from "@/lib/server/server-meta";
import { useServer } from "@/lib/server/server-url";
import {
  acceptedEverything,
  signUpRequestInput,
  signUpRequestProblem,
  socialSignUpData,
  type SignUpAcceptance,
} from "@/lib/sign-up";
import { client, orpc } from "@/utils/orpc";

/**
 * Cloud sign-up inside the app (Apple Guideline 4: no account is created in
 * the browser). Email and three separate, unticked acknowledgements (terms,
 * privacy policy, the explicit health-data consent with its version), whose
 * documents open in an in-app browser sheet. Then "Enter the code we
 * emailed": the code creates the account (personal workspace, legal and
 * consent records, trial) and signs in; the route then hands over to the
 * normal onboarding. Google and Apple can create the account too, once the
 * same boxes are ticked.
 */
export function SignUp() {
  const { t } = useLingui();
  const server = useServer();
  const url = server.status === "set" ? server.url : null;
  const options = useQuery({
    ...orpc.signUp.options.queryOptions({ input: {} }),
    networkMode: "always",
    retry: 1,
  });
  const meta = useQuery({
    queryKey: ["serverMeta", url],
    queryFn: () => probeServer(url ?? ""),
    enabled: !!url,
    staleTime: 5 * 60_000,
  });

  if (options.isPending) {
    return (
      <Sheet className="items-center gap-3 p-6">
        <Spinner />
      </Sheet>
    );
  }
  const data = signUpAvailability(options.data, options.isError);
  if (data.state !== "ready") {
    return (
      <View className="gap-4">
        <ErrorState
          title={
            data.state === "failed"
              ? t`Could not reach the server. Check your connection and try again.`
              : data.state === "missing"
                ? t`We couldn't load all the required documents. Please try again before creating your account.`
                : t`This server does not take new sign-ups.`
          }
          action={
            data.state === "disabled" ? undefined : (
              <Button
                variant="outline"
                isDisabled={options.isFetching}
                onPress={() => void options.refetch()}
              >
                <Button.Label>{t`Retry`}</Button.Label>
              </Button>
            )
          }
        />
        <BackToSignIn />
      </View>
    );
  }

  const methods = meta.data?.ok ? meta.data.meta.signIn : null;
  return (
    <SignUpForm
      key={data.key}
      terms={data.terms}
      privacy={data.privacy}
      healthDataConsent={data.healthDataConsent}
      google={methods?.google === true}
      apple={methods?.apple === true}
    />
  );
}

type LegalDocument = { url: string; version: string };

function Heading({ icon, children }: { icon: typeof UserPlus; children: ReactNode }) {
  return (
    <View className="items-center gap-3">
      <ToneIcon icon={icon} tone="signal" size="lg" />
      <Text
        className="text-center font-display text-[26px] font-semibold leading-[32px] text-ink"
        accessibilityRole="header"
        maxFontSizeMultiplier={DISPLAY_MAX_FONT_SCALE}
      >
        {children}
      </Text>
    </View>
  );
}

/** Sibling targets keep reading independent of agreement on touch and screen readers. */
function Acknowledgement({
  checked,
  onToggle,
  label,
  link,
  document,
  testID,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  link: string;
  document: LegalDocument;
  testID: string;
}) {
  const { t } = useLingui();
  const { toast } = useToast();
  return (
    <View>
      <Pressable
        testID={testID}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={label}
        onPress={onToggle}
        className="min-h-12 flex-row items-start gap-3"
      >
        <View
          className={`mt-0.5 h-6 w-6 items-center justify-center rounded-md border ${checked ? "border-primary bg-primary" : "border-rule-2 bg-paper"}`}
        >
          {checked ? <Icon icon={Check} size={16} color="primary-foreground" /> : null}
        </View>
        <Text className="flex-1 font-sans text-sm leading-relaxed text-ink-2">{label}</Text>
      </Pressable>
      <Pressable
        testID={`${testID}-document`}
        accessibilityRole="link"
        accessibilityLabel={link}
        className="min-h-12 justify-center pl-9"
        onPress={() => {
          void WebBrowser.openBrowserAsync(document.url).catch(() => {
            toast.show({
              variant: "danger",
              label: t`Could not open this document. Please try again.`,
            });
          });
        }}
      >
        <Text className="font-semibold text-signal underline">{link}</Text>
      </Pressable>
    </View>
  );
}

function SignUpForm({
  terms,
  privacy,
  healthDataConsent,
  google,
  apple,
}: {
  terms: LegalDocument;
  privacy: LegalDocument;
  healthDataConsent: LegalDocument;
  google: boolean;
  apple: boolean;
}) {
  const { t } = useLingui();
  const { locale } = useAppLocale();
  const appleOptions = useQuery({
    ...orpc.signIn.options.queryOptions({ input: {} }),
    enabled: apple,
  });
  const [sentTo, setSentTo] = useState<{ email: string; resend?: () => Promise<boolean> } | null>(
    null,
  );
  const [email, setEmail] = useState("");
  const [acceptance, setAcceptance] = useState<SignUpAcceptance>({
    terms: false,
    privacy: false,
    healthData: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState(false);
  const version = healthDataConsent.version;
  const ready = acceptedEverything(acceptance);

  const problemCopy = (problem: ReturnType<typeof signUpRequestProblem>) => {
    switch (problem) {
      case "rate-limited":
        return t`Too many attempts. Wait a few minutes and try again.`;
      case "email-unavailable":
        return t`This server can't send email right now, so sign-up is unavailable.`;
      case "invalid":
        return t`Enter a valid email address and accept the terms to continue.`;
      default:
        return t`Could not send the code. Please try again.`;
    }
  };

  const request = useMutation({
    mutationFn: (input: Parameters<typeof client.signUp.request>[0]) =>
      client.signUp.request(input),
  });

  const submit = async (resume = false) => {
    if (request.isPending) return;
    const parsed = z.string().trim().email().safeParse(email);
    if (!parsed.success) {
      setEmailError(true);
      return;
    }
    // Resume only verifies an existing server-side request and its recorded
    // consent. Never persist an address, code or acknowledgement to resume.
    if (resume) {
      setError(null);
      setSentTo({ email: parsed.data });
      return;
    }
    const input = signUpRequestInput({
      email: parsed.data,
      acceptance,
      healthDataConsentVersion: version,
      locale,
    });
    if (!input) {
      setError(t`Tick all three to continue.`);
      return;
    }
    setError(null);
    try {
      await request.mutateAsync(input);
    } catch (caught) {
      setError(problemCopy(signUpRequestProblem(caught)));
      return;
    }
    // Asking again re-sends the same request (the server keeps any code
    // already emailed working until it expires).
    setSentTo({
      email: input.email,
      resend: async () => {
        try {
          await client.signUp.request(input);
          return true;
        } catch {
          return false;
        }
      },
    });
  };

  const toggle = (key: keyof SignUpAcceptance) =>
    setAcceptance((current) => ({ ...current, [key]: !current[key] }));

  if (sentTo) {
    return (
      <EnterCode
        email={sentTo.email}
        resend={sentTo.resend}
        onDifferentEmail={() => {
          setSentTo(null);
          setAcceptance({ terms: false, privacy: false, healthData: false });
        }}
      />
    );
  }

  return (
    <View className="gap-5">
      <Heading icon={UserPlus}>
        <Trans>Create your account</Trans>
      </Heading>
      <Sheet className="gap-5 p-6">
        <TextField isInvalid={emailError}>
          <Label>{t`Email`}</Label>
          <Input
            testID="sign-up-email-input"
            value={email}
            editable={!request.isPending}
            onChangeText={(value) => {
              setError(null);
              setEmailError(false);
              setEmail(value);
            }}
            placeholder="email@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="done"
          />
        </TextField>

        {emailError ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-danger">
            {t`Enter a valid email address`}
          </Text>
        ) : null}
        <Button
          testID="sign-up-resume"
          variant="ghost"
          onPress={() => void submit(true)}
          isDisabled={request.isPending}
        >
          <Button.Label>{t`I already have a sign-up code`}</Button.Label>
        </Button>
        <View className="gap-2">
          <Text className="font-sans text-sm text-ink-2">
            {t`To start a new registration, read each document and tick all three boxes.`}
          </Text>
          <Acknowledgement
            testID="sign-up-accept-terms"
            checked={acceptance.terms}
            onToggle={() => toggle("terms")}
            label={t`I agree to the terms of service.`}
            link={t`Read the terms of service`}
            document={terms}
          />
          <Acknowledgement
            testID="sign-up-accept-privacy"
            checked={acceptance.privacy}
            onToggle={() => toggle("privacy")}
            label={t`I agree to the privacy policy.`}
            link={t`Read the privacy policy`}
            document={privacy}
          />
          <Acknowledgement
            testID="sign-up-accept-health-data"
            checked={acceptance.healthData}
            onToggle={() => toggle("healthData")}
            label={t`I consent to OpenValens processing my health data to provide the service. This includes any birth year and sex I add to my profile, used to place me in a broad age band and to choose age- and sex-specific guidance and reference ranges.`}
            link={t`Read about health data processing`}
            document={healthDataConsent}
          />
          <Text className="pl-9 font-sans text-xs text-ink-3">{t`Consent version: ${version}`}</Text>
        </View>

        {!ready ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-ink-3">
            {t`Tick all three to continue.`}
          </Text>
        ) : null}
        {error ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-danger">
            {error}
          </Text>
        ) : null}
        <Button
          testID="sign-up-submit"
          onPress={() => void submit()}
          isDisabled={request.isPending || !ready}
        >
          {request.isPending ? (
            <Spinner size="sm" />
          ) : (
            <Button.Label>
              <Trans>Email me a code</Trans>
            </Button.Label>
          )}
        </Button>

        {google || apple ? (
          <View className="gap-4">
            <View className="flex-row items-center gap-3">
              <View className="h-px flex-1 bg-rule" />
              <Text className="font-sans text-sm text-ink-3">{t`or`}</Text>
              <View className="h-px flex-1 bg-rule" />
            </View>
            <SocialSignInButtons
              google={google}
              apple={apple}
              appleNative={appleOptions.data?.appleNative === true}
              signUpAvailable
              disabled={!ready || request.isPending}
              signUp={() => {
                const accepted = socialSignUpData({
                  acceptance,
                  healthDataConsentVersion: version,
                  locale,
                });
                if (!accepted) setError(t`Tick all three to continue.`);
                return accepted;
              }}
            />
          </View>
        ) : null}
      </Sheet>
      <BackToSignIn />
    </View>
  );
}

function BackToSignIn() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="min-h-11"
      testID="sign-up-back"
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
    >
      <Button.Label>
        <Trans>Already have an account? Sign in</Trans>
      </Button.Label>
    </Button>
  );
}

/** "Enter the code we emailed": the code creates the account and signs in. */
function EnterCode({
  email,
  resend,
  onDifferentEmail,
}: {
  email: string;
  resend?: () => Promise<boolean>;
  onDifferentEmail: () => void;
}) {
  const { t } = useLingui();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const submit = async () => {
    if (inFlight.current) return;
    if (!isCompleteEmailCode(code)) {
      setError(t`Enter the 6-digit code from the email`);
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      // On success the auth client stores the session; the route moves on
      // to onboarding as soon as it sees it.
      const outcome = await signUpWithEmailCode(authClient.$fetch as unknown as CodeSignInFetch, {
        email,
        code,
      });
      if (outcome === "signed-in") return;
      if (outcome === "account-ready") {
        toast.show({ variant: "default", label: t`Your account is ready. Sign in to continue.` });
        if (router.canGoBack()) router.back();
        else router.replace("/");
        return;
      }
      setError(
        outcome === "rate-limited"
          ? t`Too many attempts. Wait a moment, then try again.`
          : t`That code did not work. Check it, or send a new one.`,
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const again = async () => {
    if (inFlight.current || !resend) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const ok = await resend();
      if (ok) {
        setError(null);
        setCode("");
      }
      toast.show(
        ok
          ? { variant: "default", label: t`We sent a new email.` }
          : { variant: "danger", label: t`Could not send the code. Please try again.` },
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <View className="gap-5">
      <Heading icon={MailCheck}>
        <Trans>Enter the code we emailed</Trans>
      </Heading>
      <Sheet className="gap-5 p-6">
        <Text
          testID="sign-up-code-sent"
          className="text-center font-sans text-base leading-relaxed text-ink-2"
        >
          <Trans>Open the sign-up email for {email}. The code works for 1 hour.</Trans>
        </Text>
        <TextField isInvalid={!!error}>
          <Label>{t`6-digit sign-up code`}</Label>
          <Input
            testID="sign-up-code-input"
            value={code}
            onChangeText={(value) => setCode(cleanEmailCode(value))}
            placeholder="123456"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={12}
            autoFocus
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
        </TextField>
        {error ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-danger">
            {error}
          </Text>
        ) : null}
        <Button
          testID="sign-up-code-submit"
          onPress={() => void submit()}
          isDisabled={busy || !isCompleteEmailCode(code)}
        >
          {busy ? (
            <Spinner size="sm" />
          ) : (
            <Button.Label>
              <Trans>Create account</Trans>
            </Button.Label>
          )}
        </Button>
        <Text className="text-center font-sans text-sm text-ink-3">
          <Trans>No code? If this email already has an account, we sent a note instead.</Trans>
        </Text>
        <View className="flex-row flex-wrap justify-center gap-2">
          {resend ? (
            <Button
              testID="sign-up-resend"
              variant="ghost"
              size="sm"
              onPress={() => void again()}
              isDisabled={busy}
            >
              <Button.Label>
                <Trans>Send a new code</Trans>
              </Button.Label>
            </Button>
          ) : null}
          <Button
            testID="sign-up-restart"
            variant="ghost"
            size="sm"
            onPress={onDifferentEmail}
            isDisabled={busy}
          >
            <Button.Label>
              {resend ? t`Use a different email` : t`Start again or request a new code`}
            </Button.Label>
          </Button>
        </View>
      </Sheet>
      <BackToSignIn />
    </View>
  );
}
