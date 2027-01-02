import { Trans, useLingui } from "@lingui/react/macro";
import {
  connectAnswer,
  connectRequestUrl,
  popularConnectNames,
  searchConnectSources,
  type ConnectContext,
  type ConnectSource,
} from "@openvalens/api/presenters/connect-catalog";
import { Button } from "heroui-native";
import { Bluetooth, HeartPulse, Search, Smartphone, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { Keyboard, Linking, Platform, Pressable, Text, TextInput, View } from "react-native";

import { ListCard, Section, Sheet, type StatusTone } from "@/components/bloom";
import { phonePlatform } from "@/lib/direct-devices/platform-notes";

const SURFACE = phonePlatform(Platform.OS) ?? "web";

const ICONS: Record<ConnectSource["kind"], LucideIcon> = {
  health_store: HeartPulse,
  app: Smartphone,
  device: Bluetooth,
};

export type ConnectSearchProps = {
  providers: ConnectContext["providers"];
  healthConnected: boolean;
  /** Ask this phone's health store for access, or open where that is done. */
  onHealthAccess: () => void;
  /** Go to the Bluetooth panel to look for a device nearby. */
  onScan: (scale?: boolean) => void;
};

/**
 * "What do you use?": one search over health apps, wearable accounts and
 * Bluetooth models, on the connect screen and Settings › Devices. Each result
 * says how it connects from this phone, or that it can't yet.
 */
export function ConnectSearch(props: ConnectSearchProps) {
  const { t } = useLingui();
  const [query, setQuery] = useState("");
  return (
    <Section icon={Search} tone="signal" title={t`What do you use?`}>
      <View className="gap-3">
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t`Search a watch, ring, scale or app`}
          accessibilityLabel={t`Search a watch, ring, scale or app`}
          placeholderTextColor="#9ca3af"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
          returnKeyType="search"
          maxLength={80}
          testID="connect-search"
          className="min-h-12 rounded-xl border border-rule-2 bg-paper-2 px-3 font-sans text-base text-ink"
        />
        {query.trim() ? (
          <ConnectResults query={query} {...props} />
        ) : (
          <View className="flex-row flex-wrap gap-2">
            {popularConnectNames(SURFACE).map((name) => (
              <Button key={name} variant="outline" size="sm" onPress={() => setQuery(name)}>
                <Button.Label>{name}</Button.Label>
              </Button>
            ))}
          </View>
        )}
      </View>
    </Section>
  );
}

function ConnectResults({ query, ...props }: ConnectSearchProps & { query: string }) {
  const { results, total } = searchConnectSources(query);
  const more = total - results.length;
  return (
    <View className="gap-3" testID="connect-results">
      {total === 0 ? (
        <Sheet className="p-4">
          <Text
            className="font-sans text-sm leading-relaxed text-ink-2"
            accessibilityLiveRegion="polite"
          >
            <Trans>
              Not on the list. If its app shares data with Apple Health or Health Connect, the phone
              app can read it from there.
            </Trans>
          </Text>
        </Sheet>
      ) : null}
      {results.map((source) => (
        <ConnectResult key={source.id} source={source} {...props} />
      ))}
      {more > 0 ? (
        <Text className="font-sans text-sm text-ink-3">
          <Trans>{more} more. Type the model to narrow it down.</Trans>
        </Text>
      ) : null}
      <Pressable
        onPress={() => void Linking.openURL(connectRequestUrl(query))}
        accessibilityRole="link"
        className="min-h-11 justify-center active:opacity-70"
        testID="connect-request"
      >
        <Text className="font-sans text-sm text-ink-3">
          <Text className="font-medium text-ink underline">
            <Trans>Request a device or app</Trans>
          </Text>{" "}
          <Trans>on GitHub. Requests are public.</Trans>
        </Text>
      </Pressable>
    </View>
  );
}

function ConnectResult({
  source,
  providers,
  healthConnected,
  onHealthAccess,
  onScan,
}: ConnectSearchProps & { source: ConnectSource }) {
  const { t, i18n } = useLingui();
  const answer = connectAnswer(source, { surface: SURFACE, providers, healthConnected });
  const { guideUrl } = answer;
  const status: { label: string; tone: StatusTone } | undefined = answer.connected
    ? { label: t`Connected`, tone: "good" }
    : source.kind === "device" && source.experimental
      ? { label: t`Experimental`, tone: "warn" }
      : undefined;
  const lines = [
    i18n._(answer.text),
    ...(answer.note ? [i18n._(answer.note)] : []),
    ...(answer.metrics.length > 0
      ? [answer.metrics.map((metric) => i18n._(metric)).join(" · ")]
      : []),
  ];
  return (
    <ListCard
      icon={ICONS[source.kind]}
      tone="signal"
      title={source.name}
      subtitle={lines.join("\n")}
      status={status}
      testID={`connect-result-${source.id}`}
    >
      {answer.action || guideUrl ? (
        <View className="flex-row flex-wrap gap-2">
          {answer.action === "scan" ? (
            <Button
              variant="outline"
              size="sm"
              className="min-h-11"
              onPress={() => {
                Keyboard.dismiss();
                onScan(source.id.startsWith("scale:"));
              }}
            >
              <Button.Label>{t`Find it nearby`}</Button.Label>
            </Button>
          ) : answer.action === "health_access" ? (
            <Button variant="outline" size="sm" className="min-h-11" onPress={onHealthAccess}>
              {/* Apple 5.1.1(iv): lead on to the permission sheet with "Continue". */}
              <Button.Label>{t`Continue`}</Button.Label>
            </Button>
          ) : null}
          {guideUrl ? (
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11"
              accessibilityLabel={t`Guide: ${source.name}`}
              onPress={() => void Linking.openURL(guideUrl)}
            >
              <Button.Label>{t`Guide`}</Button.Label>
            </Button>
          ) : null}
        </View>
      ) : null}
    </ListCard>
  );
}
