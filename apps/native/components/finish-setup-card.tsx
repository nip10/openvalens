import { useLingui } from "@lingui/react/macro";
import { todaySyncLabel } from "@openvalens/api/presenters/timeline";
import {
  offerFirstRecord,
  takeResult,
  type FirstResult as Result,
} from "@openvalens/api/presenters/first-result";
import { needsFirstRun, SETUP_ITEMS, SETUP_ITEM_COPY } from "@openvalens/api/presenters/onboarding";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useFocusEffect } from "expo-router";
import { Button } from "heroui-native";
import { Settings2, Sparkles } from "lucide-react-native";
import { type ReactNode, useCallback, useState } from "react";
import { AppState, Text, View } from "react-native";

import { ListCard, Section, Sheet } from "@/components/bloom";
import {
  OnboardingLoading,
  openFirstRun,
  openSetupItem,
  useHealthConsentStatus,
  useOnboardingProfile,
} from "@/components/onboarding/flow";
import { useIsInstanceAdmin } from "@/components/onboarding/steps";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";
import { useCloudAccess, writesPaused } from "@/lib/cloud-access";
import { useOutboxStatus } from "@/lib/offline/sync";
import { useServer } from "@/lib/server/server-url";
import { needsHealthConsent } from "@/lib/health-consent";
import { firstRunEntry } from "@/lib/onboarding/steps";

/** Re-evaluate on every focus. Never mount Today behind an unfinished check. */
export function FirstRunGate({ children }: { children: ReactNode }) {
  const { userId, snapshot, profile } = useOnboardingProfile();
  const consent = useHealthConsentStatus(userId);
  const admin = useIsInstanceAdmin(userId);
  const known = consent.data ? needsHealthConsent(consent.data) : null;
  const required = needsFirstRun(snapshot ?? null);
  const route =
    required && snapshot && admin.loaded && !consent.isLoading
      ? firstRunEntry(snapshot, { consentNeeded: known }, { isInstanceAdmin: admin.isAdmin })
      : null;
  useFocusEffect(
    useCallback(() => {
      if (route) openFirstRun(route);
    }, [route]),
  );
  if (required || (profile.isLoading && userId)) return <OnboardingLoading />;
  return children;
}

export function FirstResult() {
  const { t, i18n } = useLingui();
  const client = useQueryClient();
  const { data } = authClient.useSession();
  const session = data?.session;
  const server = useServer();
  const url = server.status === "set" ? server.url : null;
  const { profile, snapshot, save, saving, error } = useOnboardingProfile();
  const outbox = useOutboxStatus();
  const access = useCloudAccess();
  const enabled = !!url && !!session && outbox.state === "online";
  const today = useQuery({
    ...orpc.timeline.today.queryOptions({ input: {} }),
    queryKey: [...orpc.timeline.today.key(), url, session?.id, session?.activeOrganizationId],
    enabled,
    gcTime: 0,
    retry: false,
  });
  const [staged, setResult] = useState<Result | null>(null);
  const refresh = today.refetch;
  useFocusEffect(
    useCallback(() => {
      const next = takeResult(client, session);
      if (next) setResult(next);
      return () => setResult(null);
    }, [client, session?.id, session?.activeOrganizationId, url]),
  );
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      void refresh({ cancelRefetch: false });
      const listener = AppState.addEventListener("change", (state) => {
        if (state === "active") void refresh({ cancelRefetch: false });
      });
      return () => listener.remove();
    }, [enabled, refresh, session?.activeOrganizationId, session?.id, url]),
  );
  const result =
    staged && staged.kind !== "explore"
      ? staged
      : enabled &&
          access.isSuccess &&
          !writesPaused(access.data) &&
          today.data?.mayAdd &&
          profile.isSuccess &&
          offerFirstRecord(snapshot?.setupStatus, today, outbox)
        ? { kind: "explore" as const }
        : null;
  if (!result) {
    const latest = today.isSuccess && today.data?.latest && todaySyncLabel(today.data.latest, i18n);
    return latest ? (
      <Sheet className="gap-3 p-4">
        <Text className="font-sans text-sm text-ink-2">
          {latest.source} · {latest.time}
        </Text>
        <Text className="font-display text-lg font-semibold text-ink">{latest.title}</Text>
        <Button variant="outline" onPress={() => router.push("/timeline")}>
          <Button.Label>{t`View timeline`}</Button.Label>
        </Button>
      </Sheet>
    ) : null;
  }
  const dismiss = () => {
    if (result.kind === "explore") void save({ setupStatus: "skipped" });
    else setResult(null);
  };
  return (
    <Sheet className="gap-3 p-4">
      <View className="gap-2" testID="first-result">
        {result.kind === "explore" ? (
          <>
            <Text className="font-display text-lg font-semibold text-ink">{t`Add your first record`}</Text>
            <Button onPress={() => openSetupItem("first_log")}>
              <Button.Label>{t`Add a record`}</Button.Label>
            </Button>
            <Button variant="outline" onPress={() => openSetupItem("connect")}>
              <Button.Label>{t`Connect a device`}</Button.Label>
            </Button>
          </>
        ) : result.kind === "sync" ? (
          <>
            <Text className="font-display text-lg font-semibold text-ink">{result.latest}</Text>
            <Text className="font-sans text-sm text-ink-2">{result.source}</Text>
            <Text className="font-sans text-sm text-ink-2">{t`Synced at ${new Date(result.syncedAt).toLocaleTimeString()}`}</Text>
            <Button variant="outline" onPress={() => router.push("/timeline")}>
              <Button.Label>{t`View timeline`}</Button.Label>
            </Button>
          </>
        ) : (
          <>
            <Text className="font-sans text-sm text-ink-2">
              {result.queued ? t`Saved on this device. Waiting to sync.` : t`Saved`} ·{" "}
              {result.title}
            </Text>
            <Text className="font-display text-xl font-semibold text-ink">{result.value}</Text>
            {result.when ? (
              <Text className="font-sans text-sm text-ink-2">{result.when}</Text>
            ) : null}
            {!result.queued && (
              <Button variant="outline" onPress={() => router.push(result.path)}>
                <Button.Label>{t`View record`}</Button.Label>
              </Button>
            )}
          </>
        )}
        {error && (
          <Text accessibilityRole="alert" className="font-sans text-sm text-ink">
            {i18n._(error)}
          </Text>
        )}
        <Button variant="ghost" isDisabled={saving} onPress={dismiss}>
          <Button.Label>{t`Dismiss`}</Button.Label>
        </Button>
      </View>
    </Sheet>
  );
}

/** All optional setup tools stay available without a score or consent targets. */
export function SetupCardSetting() {
  const { t, i18n } = useLingui();
  return (
    <Section icon={Sparkles} tone="signal" title={t`Setup`}>
      {SETUP_ITEMS.map((item) => (
        <ListCard
          key={item}
          icon={Settings2}
          title={i18n._(SETUP_ITEM_COPY[item].title)}
          subtitle={i18n._(SETUP_ITEM_COPY[item].description)}
          onPress={() => openSetupItem(item)}
          testID={`setup-${item}`}
        />
      ))}
    </Section>
  );
}
