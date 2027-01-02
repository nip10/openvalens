import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Input, Label, Spinner, TextField } from "heroui-native";
import * as Linking from "expo-linking";
import { Cloud, Link2, Server } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { BloomMark, Sheet, ToneIcon, DISPLAY_MAX_FONT_SCALE } from "@/components/bloom";
import { Container } from "@/components/container";
import {
  CLOUD_SERVER_URL,
  normalizeServerAddress,
  serverLabel,
  type AddressProblem,
} from "@/lib/server/server-address";
import {
  noteLinkOffered,
  parseServerLink,
  serverLinkAddress,
  linkedServer,
  rememberLinkedServer,
} from "@/lib/server/server-link";
import { probeServer, type ServerProblem } from "@/lib/server/server-meta";
import { allowsLocalHttp } from "@/lib/server/server-url";

export type ProblemCopy = { title: string; description: string };

/** One headline and one next step for each way a server check can fail. */
export function useServerProblemCopy(): (problem: ServerProblem, url: string) => ProblemCopy {
  const { t } = useLingui();
  return (problem, url) => {
    const host = serverLabel(url);
    switch (problem.kind) {
      case "unreachable":
        return {
          title: t`Could not reach ${host}`,
          description: t`Check the address and your network, then try again.`,
        };
      case "not-openvalens":
        return {
          title: t`${host} is not an OpenValens server`,
          description: t`Check the address. If it is right, the server may need an update.`,
        };
      case "not-https":
        return {
          title: t`${host} does not use HTTPS`,
          description: t`The app connects only over HTTPS. Use an address that starts with https://.`,
        };
      case "server-too-old": {
        const version = problem.serverVersion;
        return {
          title: t`This server needs an update`,
          description: t`${host} runs OpenValens ${version}, which this app no longer supports. Ask the server's administrator to update it.`,
        };
      }
      case "app-too-old": {
        const version = problem.serverVersion;
        return {
          title: t`Update the app`,
          description: t`${host} runs OpenValens ${version}, which needs a newer version of this app. Update it from your app store.`,
        };
      }
    }
  };
}

/**
 * Offer Cloud registration and sign-in separately. A typed server address is
 * checked before it is saved and always opens sign-in.
 *
 * #444 — a server link (`openvalens://server?url=…`, the web's "Get the phone
 * app" QR code) only fills in the address and says where it came from: the
 * person still checks it and taps Connect.
 */
export function ServerChoice({
  onChoose,
}: {
  onChoose: (url: string, destination: "sign-up" | "sign-in") => Promise<void>;
}) {
  const { t } = useLingui();
  const problemCopy = useServerProblemCopy();
  // A link's address, carried over when the person left another server for it.
  const [linked, setLinked] = useState<string | null>(linkedServer);
  const [address, setAddress] = useState(linked ?? "");
  const [error, setError] = useState<ProblemCopy | null>(null);
  const [busy, setBusy] = useState<"sign-up" | "sign-in" | "own" | null>(null);
  const cloudLink = linked === CLOUD_SERVER_URL;
  const [showOwn, setShowOwn] = useState(linked !== null && !cloudLink);
  const inFlight = useRef(false);
  const cloudHost = serverLabel(CLOUD_SERVER_URL);

  const addressCopy: Record<AddressProblem, ProblemCopy> = {
    empty: {
      title: t`Enter your server's address`,
      description: t`For example https://health.example.org.`,
    },
    invalid: {
      title: t`This is not a server address`,
      description: t`Use an address such as https://health.example.org.`,
    },
    "not-https": {
      title: t`This address does not use HTTPS`,
      description: t`The app connects only over HTTPS. Use an address that starts with https://.`,
    },
  };

  const run = async (kind: NonNullable<typeof busy>, task: () => Promise<void>) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(kind);
    setError(null);
    try {
      await task();
    } catch {
      setError({
        title: t`Could not save the server`,
        description: t`Try again. If it keeps failing, restart the app.`,
      });
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  };

  // A server link that opened (or reopens) the app fills in its address, for the person to confirm.
  useEffect(() => {
    // Shown now; a later visit to the server choice starts empty again.
    rememberLinkedServer(null);
    const offer = (url: string | null) => {
      const raw = serverLinkAddress(url);
      const parsed = parseServerLink(url, { allowLocalHttp: allowsLocalHttp() });
      if (raw === null || parsed === null) return;
      noteLinkOffered(raw);
      setLinked(raw);
      setAddress(parsed.ok ? parsed.url : raw);
      setShowOwn(raw !== CLOUD_SERVER_URL);
      setError(null);
    };
    void Linking.getInitialURL()
      .then(offer)
      .catch(() => undefined);
    const subscription = Linking.addEventListener("url", ({ url }) => offer(url));
    return () => subscription.remove();
  }, []);

  const chooseCloud = (destination: "sign-up" | "sign-in") =>
    run(destination, () => onChoose(CLOUD_SERVER_URL, destination));

  const connect = () =>
    run("own", async () => {
      const normalized = normalizeServerAddress(address, { allowLocalHttp: allowsLocalHttp() });
      if (!normalized.ok) {
        setError(addressCopy[normalized.problem]);
        return;
      }
      const check = await probeServer(normalized.url);
      if (!check.ok) {
        setError(problemCopy(check.problem, normalized.url));
        return;
      }
      await onChoose(normalized.url, "sign-in");
    });

  const problem = error && (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert" className="gap-1">
      <Text className="font-sans text-sm font-semibold text-danger">{error.title}</Text>
      <Text className="font-sans text-sm text-ink-2">{error.description}</Text>
    </View>
  );

  return (
    <Container isScrollable={false}>
      {/* Keeps the address field and Connect above the keyboard (Android covered them). */}
      <KeyboardAwareScrollView
        bottomOffset={96}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="gap-7 px-4 pb-12 pt-16">
          <View className="items-center gap-3">
            <BloomMark size={56} />
            <Text
              className="font-display text-[34px] font-semibold leading-[40px] text-ink"
              accessibilityRole="header"
              maxFontSizeMultiplier={DISPLAY_MAX_FONT_SCALE}
            >
              OpenValens
            </Text>
            <Text className="text-center font-sans text-base text-ink-3">
              <Trans>Your health record on phone and web</Trans>
            </Text>
          </View>

          <Sheet className="gap-4 p-5">
            <View className="flex-row items-start gap-3">
              <ToneIcon icon={Cloud} tone="signal" />
              <View className="min-w-0 flex-1 gap-1">
                <Text className="font-display text-xl font-semibold text-ink">
                  <Trans>OpenValens Cloud</Trans>
                </Text>
                <Text className="font-sans text-sm text-ink-3">
                  {cloudLink ? (
                    <Trans>Sign in with the same account you used on the web at {cloudHost}.</Trans>
                  ) : (
                    <Trans>
                      Keep labs, sleep and workouts together. Hosted in the EU at {cloudHost}.
                    </Trans>
                  )}
                </Text>
              </View>
            </View>
            {!cloudLink && (
              <Button
                testID="cloud-sign-up"
                onPress={() => void chooseCloud("sign-up")}
                isDisabled={busy !== null}
                accessibilityLabel={t`Create a Cloud account`}
              >
                {busy === "sign-up" ? (
                  <Spinner size="sm" />
                ) : (
                  <Button.Label>
                    <Trans>Create a Cloud account</Trans>
                  </Button.Label>
                )}
              </Button>
            )}
            <Button
              variant={cloudLink ? "primary" : "outline"}
              testID="cloud-sign-in"
              onPress={() => void chooseCloud("sign-in")}
              isDisabled={busy !== null}
              accessibilityLabel={t`Sign in`}
            >
              {busy === "sign-in" ? (
                <Spinner size="sm" />
              ) : (
                <Button.Label>
                  <Trans>Sign in</Trans>
                </Button.Label>
              )}
            </Button>
            {!showOwn && problem}
          </Sheet>

          {showOwn ? null : (
            <Button
              variant="ghost"
              onPress={() => {
                setError(null);
                setShowOwn(true);
              }}
              isDisabled={busy !== null}
              className="min-h-11 self-center"
              testID="own-server-toggle"
            >
              <Button.Label>
                <Trans>Use another server</Trans>
              </Button.Label>
            </Button>
          )}

          {showOwn ? (
            <Sheet className="gap-4 p-5">
              <View className="flex-row items-start gap-3">
                <ToneIcon icon={Server} tone="neutral" />
                <View className="min-w-0 flex-1 gap-1">
                  <Text className="font-display text-xl font-semibold text-ink">
                    <Trans>My own server</Trans>
                  </Text>
                  <Text className="font-sans text-sm text-ink-3">
                    <Trans>An OpenValens server you or your organization runs.</Trans>
                  </Text>
                </View>
              </View>
              {linked ? (
                <View
                  className="flex-row items-start gap-3 rounded-2xl bg-paper-2 p-3"
                  testID="server-link-note"
                >
                  <ToneIcon icon={Link2} tone="signal" size="sm" />
                  <Text className="min-w-0 flex-1 font-sans text-sm leading-relaxed text-ink-2">
                    <Trans>
                      Filled in from a link. Check that this is your server, then tap Connect.
                    </Trans>
                  </Text>
                </View>
              ) : null}
              <TextField isInvalid={!!error}>
                {/* heroui's Label takes a plain string; a <Trans> element is not one. */}
                <Label>{t`Server address`}</Label>
                <Input
                  testID="server-address-input"
                  value={address}
                  onChangeText={(next) => {
                    setAddress(next);
                    if (error) setError(null);
                  }}
                  placeholder="https://health.example.org"
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="url"
                  autoFocus={!linked}
                  textContentType="URL"
                  returnKeyType="go"
                  onSubmitEditing={() => void connect()}
                  accessibilityLabel={t`Server address`}
                />
              </TextField>
              {problem}
              <Button variant="outline" onPress={() => void connect()} isDisabled={busy !== null}>
                {busy === "own" ? (
                  <Spinner size="sm" />
                ) : (
                  <Button.Label>
                    <Trans>Connect</Trans>
                  </Button.Label>
                )}
              </Button>
            </Sheet>
          ) : null}
        </View>
      </KeyboardAwareScrollView>
    </Container>
  );
}
