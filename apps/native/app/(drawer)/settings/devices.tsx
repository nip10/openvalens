import { Trans, useLingui } from "@lingui/react/macro";
import {
  wearableErrorLabel,
  wearableSendsLabel,
  wearableStatusLabel,
} from "@openvalens/api/presenters/wearables";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "heroui-native";
import { MonitorSmartphone, Watch } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { RefreshControl, type ScrollView, Text, View } from "react-native";

import {
  ErrorState,
  ListCard,
  Page,
  PageHeader,
  Section,
  Sheet,
  type StatusTone,
  ToneIcon,
} from "@/components/bloom";
import { Container } from "@/components/container";
import { ConnectSearch } from "@/components/connect-search";
import { DirectDeviceSettings } from "@/components/direct-device-settings";
import { PhoneScale } from "@/components/phone-scale";
import { PhoneSyncStatus } from "@/components/phone-sync-status";
import { authClient } from "@/lib/auth-client";
import type { HelioSyncContext } from "@/lib/direct-devices/sync/types";
import { getHealthAccess } from "@/lib/health-sync";
import { useServer } from "@/lib/server/server-url";
import { orpc } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";

const STATUS_TONE: Record<string, StatusTone> = {
  active: "good",
  not_connected: "neutral",
  reconnect_needed: "warn",
  quarantined: "bad",
};

const useWearables = () => useQuery(orpc.wearables.list.queryOptions({ input: {} }));

/**
 * The device catalog (#444): every way to bring in a watch, ring or scale on
 * one screen. "Connect a watch or ring" in the first run and Settings ›
 * Devices both open it.
 *
 *   - Nearby over Bluetooth: the direct devices panel (#430), which is only
 *     mounted here so the phone keeps a single Bluetooth manager.
 *   - Wearable accounts (Issue #60), read-mostly. Connecting is done in the
 *     web app: the server's OAuth callback binds the vendor grant to the
 *     session cookie of the browser that arrives there, and then redirects to
 *     the web app's /settings/devices. This app keeps its session cookie in
 *     secure storage, which the system browser cannot see, so a connect
 *     started here would come back "unauthenticated". This screen shows
 *     status and can request a sync, and points to the web app for the rest.
 */
export default function DevicesSettingsScreen() {
  return <DevicesContent onHealthAccess={() => router.push("/settings")} />;
}

export function DevicesContent({ onHealthAccess }: { onHealthAccess: () => void }) {
  const foreground = useThemeColor("foreground");
  const list = useWearables();
  const health = useQuery({ queryKey: ["health-sync", "access"], queryFn: getHealthAccess });
  // "Find it nearby": here it scrolls to the Bluetooth panel and starts the
  // search; from the connect screen (`?find=1`) it opens at the panel.
  const { find } = useLocalSearchParams<{ find?: string }>();
  const scroll = useRef<ScrollView>(null);
  const panelY = useRef<number | null>(null);
  const [scale, setScale] = useState(find === "scale");
  const stopScale = useCallback(() => setScale(false), []);
  const [scanRequest, setScanRequest] = useState(0);
  const toPanel = () => {
    if (panelY.current !== null) scroll.current?.scrollTo({ y: panelY.current, animated: true });
  };
  const server = useServer();
  const { data: session } = authClient.useSession();
  const context: HelioSyncContext | null =
    session?.user?.id &&
    session.session.id &&
    session.session.activeOrganizationId &&
    server.status === "set"
      ? {
          serverUrl: server.url,
          userId: session.user.id,
          organizationId: session.session.activeOrganizationId,
          sessionId: session.session.id,
        }
      : null;

  return (
    <Container
      scrollRef={scroll}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={list.isRefetching}
            onRefresh={() => void list.refetch()}
            tintColor={foreground}
          />
        ),
      }}
    >
      <Page>
        <PageHeader
          eyebrow={<Trans>Integrations</Trans>}
          title={<Trans>Devices</Trans>}
          description={
            <Trans>See how your watch, ring, scale or app connects, and what has synced.</Trans>
          }
        />
        <ConnectSearch
          providers={list.data?.providers ?? null}
          healthConnected={
            health.data?.platform === "health_connect" && health.data.grantedTypes.length > 0
          }
          onHealthAccess={onHealthAccess}
          onScan={(readScale) => {
            toPanel();
            setScale(!!readScale);
            if (readScale) {
              setScanRequest(0);
              return;
            }
            setScanRequest((count) => count + 1);
          }}
        />
        <PhoneSyncStatus />
        <View
          onLayout={(event) => {
            const first = panelY.current === null;
            panelY.current = event.nativeEvent.layout.y;
            if (first && find) toPanel();
          }}
        >
          {context && scale ? (
            <PhoneScale context={context} exit={stopScale} key={JSON.stringify(context)} />
          ) : (
            <>
              {context && (
                <Button
                  variant="outline"
                  onPress={() => {
                    setScanRequest(0);
                    setScale(true);
                  }}
                >
                  <Button.Label>
                    <Trans>Read a scale</Trans>
                  </Button.Label>
                </Button>
              )}
              <DirectDeviceSettings
                scanRequest={scanRequest}
                key={
                  context
                    ? `${context.serverUrl}:${context.sessionId}:${context.userId}:${context.organizationId}`
                    : "no-scope"
                }
                context={context}
              />
            </>
          )}
        </View>
        {/* A server without vendor accounts, such as Cloud today, shows no empty section. */}
        {list.data?.providers.length === 0 ? null : <WearableAccounts list={list} />}
      </Page>
    </Container>
  );
}

function WearableAccounts({ list }: { list: ReturnType<typeof useWearables> }) {
  const queryClient = useQueryClient();
  const { t, i18n } = useLingui();
  const syncNow = useMutation(
    orpc.wearables.syncNow.mutationOptions({
      onSettled: () => void queryClient.invalidateQueries({ queryKey: orpc.wearables.key() }),
    }),
  );
  const providers = list.data?.providers ?? [];

  return (
    <Section title={t`Wearable accounts`} icon={Watch} tone="signal">
      <Sheet className="flex-row items-start gap-3 p-4">
        <ToneIcon icon={MonitorSmartphone} tone="signal" size="sm" />
        <Text className="flex-1 font-sans text-sm leading-relaxed text-ink-2">
          <Trans>
            To connect, disconnect or remove one of these accounts, sign in to the web app and open
            Settings, then Devices.
          </Trans>
        </Text>
      </Sheet>

      {list.isPending ? (
        <Sheet className="h-28" />
      ) : list.isError ? (
        <ErrorState
          title={<Trans>Could not load your devices.</Trans>}
          action={
            <Button variant="outline" size="sm" onPress={() => void list.refetch()}>
              <Button.Label>
                <Trans>Retry</Trans>
              </Button.Label>
            </Button>
          }
        />
      ) : (
        <View className="gap-3">
          {providers.map((row) => {
            const error = wearableErrorLabel(row.lastErrorCode);
            const lastSynced = row.lastSyncedAt
              ? new Date(row.lastSyncedAt).toLocaleString()
              : null;
            const busy = syncNow.isPending && syncNow.variables?.provider === row.provider;
            const requested = syncNow.isSuccess && syncNow.variables?.provider === row.provider;
            return (
              <ListCard
                key={row.provider}
                icon={Watch}
                tone="signal"
                title={row.displayName}
                status={{
                  label: i18n._(wearableStatusLabel(row.status)),
                  tone: STATUS_TONE[row.status] ?? "neutral",
                }}
                subtitle={i18n._(wearableSendsLabel(row.provider))}
              >
                {row.status !== "not_connected" ? (
                  <Text className="font-sans text-sm text-ink-3">
                    {lastSynced ? t`Last synced ${lastSynced}` : t`Not synced yet`}
                  </Text>
                ) : null}
                {error && row.status !== "quarantined" ? (
                  <Text className="font-sans text-sm text-destructive">{i18n._(error)}</Text>
                ) : null}
                {row.status === "quarantined" ? (
                  <Text className="font-sans text-sm text-ink-2">
                    <Trans>
                      Access was revoked. Choose whether to keep or delete its records in the web
                      app.
                    </Trans>
                  </Text>
                ) : null}
                {requested ? (
                  <Text className="font-sans text-sm text-ink-3">
                    <Trans>Sync requested. It runs on the next scheduled pass.</Trans>
                  </Text>
                ) : null}
                {syncNow.isError && syncNow.variables?.provider === row.provider ? (
                  <Text className="font-sans text-sm text-destructive">
                    <Trans>Could not request a sync.</Trans>
                  </Text>
                ) : null}
                {row.status === "active" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="self-start"
                    isDisabled={busy}
                    onPress={() => syncNow.mutate({ provider: row.provider })}
                  >
                    <Button.Label>{t`Sync now`}</Button.Label>
                  </Button>
                ) : null}
              </ListCard>
            );
          })}
        </View>
      )}
    </Section>
  );
}
