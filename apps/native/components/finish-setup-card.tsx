import { RecordReceipt } from "@/components/onboarding/saved-record";
import { useLingui } from "@lingui/react/macro";
import { todaySyncLabel } from "@openvalens/api/presenters/timeline";
import {
  offerFirstRecord,
  takeResult,
  type FirstResult as Result,
} from "@openvalens/api/presenters/first-result";
import {
  firstRunAccess,
  isStartDone,
  SETUP_ITEMS,
  SETUP_ITEM_COPY,
} from "@openvalens/api/presenters/onboarding";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useFocusEffect, usePathname } from "expo-router";
import { Button } from "heroui-native";
import { Settings2, Sparkles } from "lucide-react-native";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { AppState, Text, View } from "react-native";

import { ListCard, Section, Sheet } from "@/components/bloom";
import {
  OnboardingLoadError,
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
import { usePendingSetupWater } from "@/lib/plain-water/sync";
import { useServer } from "@/lib/server/server-url";
import { needsHealthConsent } from "@/lib/health-consent";
import { readCache, writeCache } from "@/lib/offline/cache";
import { useOfflineScope, useOutboxStatus } from "@/lib/offline/sync";
import { firstRunEntry } from "@/lib/onboarding/steps";

/** Hold the original drawer/tab/modal route in the stack. No destination,
 * record or invite parameters have to be copied into an onboarding URL. */
export function FirstRunGate({
  children,
  startOnly = false,
}: {
  children: ReactNode;
  startOnly?: boolean;
}) {
  const pathname = usePathname();
  const { isPending } = authClient.useSession();
  const { userId, snapshot, profile } = useOnboardingProfile();
  const scope = useOfflineScope();
  const consent = useHealthConsentStatus(userId);
  const admin = useIsInstanceAdmin(userId);
  // Only a boolean, never the wellness profile. The scoped cache is cleared
  // on sign-out and server switch. Failure to cache cannot undo completion.
  const confirmedOffline = useMemo(() => {
    try {
      return !!scope && readCache<boolean>(scope, "first-run-complete")?.data === true;
    } catch {
      return false;
    }
  }, [scope]);
  const access = firstRunAccess(snapshot, {
    failed: profile.isError,
    paused: profile.isPaused,
    confirmedOffline,
  });
  useEffect(() => {
    if (!scope || !snapshot) return;
    try {
      writeCache(scope, "first-run-complete", access === "ready");
    } catch {
      // The confirmed in-memory snapshot still takes precedence.
    }
  }, [access, scope, snapshot]);

  const bypass =
    (admin.isAdmin && pathname === "/admin/settings") ||
    (startOnly &&
      snapshot &&
      consent.data &&
      isStartDone(snapshot, { consentNeeded: needsHealthConsent(consent.data) }));
  const route =
    !bypass && access === "setup" && snapshot && admin.loaded && consent.data
      ? firstRunEntry(
          snapshot,
          { consentNeeded: needsHealthConsent(consent.data) },
          { isInstanceAdmin: admin.isAdmin },
        )
      : null;
  useFocusEffect(
    useCallback(() => {
      if (route) openFirstRun(route);
    }, [route]),
  );
  if (isPending && !userId) return <OnboardingLoading />;
  if (!userId || access === "ready" || bypass) return children;
  if (
    access === "retry" ||
    (access === "setup" && !consent.data && (consent.isError || consent.isPaused))
  ) {
    return (
      <OnboardingLoadError
        onRetry={() => {
          void profile.refetch();
          void consent.refetch();
        }}
      />
    );
  }
  return <OnboardingLoading />;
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
  const pendingWater = usePendingSetupWater();
  const enabled = !!url && !!session && !pendingWater && outbox.state === "online";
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
      if (next) {
        setResult(next);
      }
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
          <RecordReceipt result={result} />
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
