import { Trans, useLingui } from "@lingui/react/macro";
import {
  CONNECTION_LABELS,
  CONNECTION_ROUTES,
  type ConnectionRoute,
} from "@openvalens/api/presenters/onboarding";
import { stageResult, type FirstResult } from "@openvalens/api/presenters/first-result";
import { wearableStatusLabel } from "@openvalens/api/presenters/wearables";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "heroui-native";
import { Bluetooth, Smartphone, Watch } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { Linking, Text, View } from "react-native";
import type { KeyboardAwareScrollViewRef } from "react-native-keyboard-controller";

import { Icon, Prose, Sheet } from "@/components/bloom";
import { ConnectSearch } from "@/components/connect-search";
import { DirectDeviceSettings } from "@/components/direct-device-settings";
import { PhoneScale } from "@/components/phone-scale";
import { authClient } from "@/lib/auth-client";
import { useServer } from "@/lib/server/server-url";
import { orpc } from "@/utils/orpc";
import { StepFrame } from "./flow";
import { PhoneImport } from "./phone-import";
import type { StepProps } from "./steps";

const ICONS = { bluetooth: Bluetooth, phone: Smartphone, account: Watch };

export function ConnectStep(props: StepProps) {
  const { data } = authClient.useSession();
  return (
    <ConnectTask
      key={JSON.stringify([data?.session.id, data?.session.activeOrganizationId])}
      {...props}
    />
  );
}

/** Mount only the chosen integration. Changing routes never requests access. */
function ConnectTask({ flow, nav }: StepProps) {
  const { t, i18n } = useLingui();
  const client = useQueryClient();
  const { data: session } = authClient.useSession();
  const server = useServer();
  const [route, setRoute] = useState<ConnectionRoute | null>(null);
  const [importing, setImporting] = useState(false);
  const [scan, setScan] = useState(0);
  const [scale, setScale] = useState(false);
  const stopScale = useCallback(() => setScale(false), []);
  const [receipt, setReceipt] = useState<FirstResult | null>(null);
  const scroll = useRef<KeyboardAwareScrollViewRef>(null);
  const panelY = useRef(0);
  const busy = flow.saving || importing;
  const wearables = useQuery({
    ...orpc.wearables.list.queryOptions({ input: {} }),
    enabled: route === "account" || route === "bluetooth",
  });
  const choose = (next: ConnectionRoute) => {
    if (busy || route === next) return;
    stopScale();
    setReceipt(null);
    setRoute(next);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };
  const readScale = () => {
    if (!context) return;
    setScale(true);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };
  const finish = () => {
    if (nav.step) stageResult(client, session?.session, receipt ?? { kind: "explore" });
    nav.onDone();
  };
  const context =
    server.status === "set" && session?.session.activeOrganizationId
      ? {
          serverUrl: server.url,
          userId: session.user.id,
          organizationId: session.session.activeOrganizationId,
          sessionId: session.session.id,
        }
      : null;
  return (
    <StepFrame
      step={nav.step}
      scrollRef={scroll}
      keyboardOffset={route === "bluetooth" ? 272 : undefined}
      title={<Trans>Connect your data</Trans>}
      busy={busy}
      error={flow.error}
      onSkip={nav.step ? finish : undefined}
      onBack={nav.onBack}
      backLabel={nav.step ? t`Choose another task` : undefined}
    >
      <View className="gap-2">
        {CONNECTION_ROUTES.map((id) => (
          <Button
            key={id}
            variant={route === id ? "primary" : "outline"}
            accessibilityState={{ selected: route === id }}
            isDisabled={busy}
            onPress={() => choose(id)}
            testID={`onboarding-connect-${id}`}
          >
            <Icon
              icon={ICONS[id]}
              size={18}
              color={route === id ? "primary-foreground" : "ink-2"}
            />
            <Button.Label>{i18n._(CONNECTION_LABELS[id])}</Button.Label>
          </Button>
        ))}
      </View>
      {route === "bluetooth" && scale && context && (
        <PhoneScale context={context} exit={stopScale} key={JSON.stringify(context)} />
      )}
      {route === "bluetooth" && !(scale && context) && (
        <>
          <Prose>
            <Trans>Keep your device awake and nearby. Bluetooth support is experimental.</Trans>
          </Prose>
          <ConnectSearch
            providers={wearables.data?.providers ?? null}
            healthConnected={false}
            onHealthAccess={() => choose("phone")}
            onScan={(isScale) => {
              if (isScale) return readScale();
              scroll.current?.scrollTo({ y: panelY.current, animated: true });
              setScan((count) => count + 1);
            }}
          />
          {context && (
            <Button variant="outline" onPress={readScale}>
              <Button.Label>
                <Trans>Read a scale</Trans>
              </Button.Label>
            </Button>
          )}
          <View
            onLayout={({ nativeEvent }) => {
              panelY.current = nativeEvent.layout.y;
            }}
          >
            <DirectDeviceSettings context={context} scanRequest={scan} />
          </View>
        </>
      )}
      {route === "account" && (
        <Sheet className="gap-3">
          {wearables.isError ? (
            <Button onPress={() => void wearables.refetch()}>
              <Button.Label>{t`Retry`}</Button.Label>
            </Button>
          ) : !wearables.data ? (
            <Prose>{t`Loading…`}</Prose>
          ) : !wearables.data.providers.length ? (
            <Prose>
              <Trans>No accounts available here. Try importing from your phone.</Trans>
            </Prose>
          ) : (
            <>
              {wearables.data.providers.map((row) => (
                <Text key={row.provider} className="font-sans text-base text-ink">
                  {row.displayName} · {i18n._(wearableStatusLabel(row.status))}
                </Text>
              ))}
              <Prose>
                <Trans>
                  Sign in with the same account on the web to link a service in Settings, then
                  Devices.
                </Trans>
              </Prose>
              {context && <AccountLink server={context.serverUrl} />}
            </>
          )}
        </Sheet>
      )}
      {route === "phone" && (
        <PhoneImport
          snapshot={flow.snapshot}
          onBusy={setImporting}
          onReceipt={setReceipt}
          onManual={nav.step ? nav.onBack : undefined}
        />
      )}
    </StepFrame>
  );
}

/** The OAuth callback belongs to the browser's session. Never send the app's session. */
function AccountLink({ server }: { server: string }) {
  const { t } = useLingui();
  const [failed, setFailed] = useState(false);
  const url = new URL("/settings/devices", server).toString();
  return (
    <>
      <Button onPress={() => void Linking.openURL(url).catch(() => setFailed(true))}>
        <Button.Label>{t`Open Devices on the web`}</Button.Label>
      </Button>
      {failed && <Prose>{url}</Prose>}
    </>
  );
}
