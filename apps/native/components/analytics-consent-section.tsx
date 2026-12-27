import { Trans, useLingui } from "@lingui/react/macro";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "heroui-native";
import { useFocusEffect } from "expo-router";
import { ChartNoAxesColumn, ChartPie } from "lucide-react-native";
import { Switch, Text, View } from "react-native";

import {
  analyticsConsentHidden,
  useAnalyticsConsent,
} from "@openvalens/ui/hooks/use-analytics-consent";

import { Section } from "@/components/bloom";
import { SettingsGroup, SettingsRow } from "@/components/language-section";
import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";

const analyticsApi = client.analytics;

export function AnalyticsConsentSection() {
  const { data: auth, isPending } = authClient.useSession();
  const user = auth?.user?.id;
  const org = auth?.session.activeOrganizationId;
  const scope = useMemo(
    () => (!isPending && user && org ? JSON.stringify([user, org]) : ""),
    [isPending, user, org],
  );
  const [focused, setFocused] = useState(false);
  const consent = useAnalyticsConsent({
    api: analyticsApi,
    scope,
    ownerId: user ?? "",
    active: false,
  });
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      consent.activate();
      return () => {
        consent.deactivate();
        setFocused(false);
      };
    }, [consent.activate, consent.deactivate]),
  );
  useEffect(() => {
    if (focused && scope) consent.activate();
  }, [focused, scope, consent.activate]);
  const { preference, pending, error, gate, locallyRevoked } = consent;
  const busy = pending !== null;
  const checked = preference?.enabled === true && !locallyRevoked;
  const { t } = useLingui();
  const signal = useThemeColor("signal");
  const stoppedLocally = t({
    message: "Stopped locally; server change unconfirmed. Retry turning it off.",
    comment: "safety",
  });
  const shareLabel = t({ message: "Share usage analytics", comment: "safety" });
  const status =
    isPending || !scope || (!preference && !error)
      ? t`Checking your account and server settings…`
      : error === "read"
        ? t`Could not load your preference.`
        : error === "revoke"
          ? stoppedLocally
          : error === "enable"
            ? t({ message: "Could not confirm enabling. Sharing remains off.", comment: "safety" })
            : !preference?.available
              ? t({
                  message:
                    "Analytics are unavailable on this server. You can still turn off sharing.",
                  comment: "safety",
                })
              : busy
                ? t`Updating your setting…`
                : gate
                  ? t({ message: "Sharing is on.", comment: "safety" })
                  : t({
                      message: "Sharing is off.",
                      comment: "safety",
                    });

  // Server has analytics off and sharing is already off: nothing to manage.
  if (!isPending && scope && analyticsConsentHidden(consent)) return null;

  return (
    <Section
      title={t`Usage analytics`}
      icon={ChartPie}
      tone="signal"
      description={
        <Trans comment="safety">
          Sends a few general events to PostHog in the EU: that you signed up, finished setting up,
          used OpenValens that day, opened this setting or started a subscription, and whether it
          was on the web, iPhone or Android. They carry a scrambled ID made from your account, which
          PostHog cannot trace back to you. No health records, feature names or free text are sent.
          On OpenValens Cloud this is on unless you turn it off; on a self-hosted server it is off
          unless you turn it on. Turning it off stops new events; already-sent events stay with
          PostHog until they expire.
        </Trans>
      }
    >
      <SettingsGroup>
        <SettingsRow
          icon={ChartNoAxesColumn}
          label={shareLabel}
          description={
            <Text accessibilityRole="alert" className="font-sans text-sm text-ink-3">
              {status}
            </Text>
          }
          trailing={
            <Switch
              accessibilityLabel={shareLabel}
              value={checked}
              disabled={
                busy ||
                !scope ||
                isPending ||
                !preference ||
                (!preference.available && !preference.enabled && error !== "revoke")
              }
              onValueChange={(next) => void consent.setPreference(next)}
              trackColor={{ true: signal }}
            />
          }
        >
          {error || (pending === null && !preference) || error === "revoke" ? (
            <View className="items-start gap-2 pl-12">
              {(error || (pending === null && !preference)) && (
                <Button
                  variant="outline"
                  size="sm"
                  onPress={error ? consent.retry : consent.refresh}
                  isDisabled={busy}
                  accessibilityLabel={t`Retry loading analytics preference`}
                >
                  <Button.Label>{t`Retry`}</Button.Label>
                </Button>
              )}
              {error === "revoke" && (
                <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
                  {stoppedLocally}
                </Text>
              )}
            </View>
          ) : null}
        </SettingsRow>
      </SettingsGroup>
    </Section>
  );
}
