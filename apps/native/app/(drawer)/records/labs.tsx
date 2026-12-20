import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { displayLabValue } from "@openvalens/api/presenters/clinical-units";
import {
  displayLabRange,
  formatLabDate,
  formatLabRange,
  formatLabValue,
  labRangePosition,
} from "@openvalens/api/presenters/labs";
import { labMarkerName } from "@openvalens/api/presenters/lab-marker-catalog";
import { LAB_REPORT_COPY } from "@openvalens/api/presenters/lab-report-draft";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Button } from "heroui-native";
import { FlaskConical, Pencil, Plus, ScanText, TestTube } from "lucide-react-native";
import { RefreshControl, Text, View } from "react-native";

import {
  EmptyState,
  ErrorState,
  Icon,
  ListCard,
  Page,
  PageHeader,
  Section,
  Sheet,
} from "@/components/bloom";
import { Container } from "@/components/container";
import { LabReading } from "@/components/lab-reading";
import { SyncStatusBadge } from "@/components/sync-status-badge";
import { useDisplayPreferences } from "@/lib/display-preferences";
import { useCacheFirst } from "@/lib/offline/sync";
import { labRangeBar } from "@/utils/lab-range-bar";
import { orpc } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";
import { ModuleHiddenNote } from "@/components/module-hidden-note";
import { AiAppLabDrafts } from "@/components/ai-app-drafts";

export default function LabsScreen() {
  const foreground = useThemeColor("foreground");
  const onPrimary = useThemeColor("primary-foreground");
  const { t, i18n } = useLingui();
  const router = useRouter();
  const openLog = () => router.push("/log-lab-result");
  // Scan a lab report (#654): offered when an AI provider is set up.
  const scanProvider = useQuery(orpc.labs.reportScanProvider.queryOptions({ input: {} }));
  const openScan = () => router.push("/scan-lab-report");
  const canScan = scanProvider.data?.available === true;
  // The range printed on the report, on one of the marker's results (#640).
  const editRange = (code: string) =>
    router.push({ pathname: "/edit-lab-range", params: { code } });
  const { formatLocale, labUnits } = useDisplayPreferences();
  // "App default" follows the app's language, as the rest of the screen does.
  const dateSettings = {
    units: "metric" as const,
    locale: formatLocale ?? (i18n.locale === "pt-PT" ? ("pt-PT" as const) : ("en-US" as const)),
  };
  // Display only (#67): the stored reading and its reported unit never change.
  const shown = (marker: { code: string; unit: string | null; latestValue: number | null }) =>
    marker.latestValue === null
      ? { value: null, unit: marker.unit, converted: false }
      : displayLabValue(marker, marker.latestValue, labUnits);
  const markers = useCacheFirst(
    "labs.latest",
    orpc.labs.latest.queryOptions({ input: { recentLimit: 10 } }),
  );

  const header = (
    <PageHeader
      title={t`Labs`}
      description={t`Latest markers`}
      actions={
        <View className="flex-row items-center gap-2">
          <SyncStatusBadge />
          {canScan ? (
            <Button
              testID="lab-report-scan-open"
              size="sm"
              variant="outline"
              isIconOnly
              className="min-h-11 min-w-11"
              onPress={openScan}
              accessibilityLabel={i18n._(LAB_REPORT_COPY.action)}
            >
              <ScanText size={18} color={foreground} />
            </Button>
          ) : null}
          <Button
            testID="lab-result-open"
            size="sm"
            onPress={openLog}
            accessibilityLabel={t`Log a lab result`}
          >
            <Plus size={16} color={onPrimary} />
            <Button.Label>{t`Log`}</Button.Label>
          </Button>
        </View>
      }
    />
  );

  if (markers.isPending)
    return (
      <Container>
        <Page>
          <ModuleHiddenNote module="labs" />
          {header}
          <View className="gap-3">
            <Sheet className="h-24" />
            <Sheet className="h-24" />
            <Sheet className="h-24" />
          </View>
        </Page>
      </Container>
    );

  if (markers.isError || !markers.data)
    return (
      <Container>
        <Page>
          <ModuleHiddenNote module="labs" />
          {header}
          <ErrorState
            title={t`Could not load labs.`}
            action={
              <Button variant="outline" size="sm" onPress={() => void markers.refetch()}>
                <Button.Label>{t`Retry`}</Button.Label>
              </Button>
            }
          />
        </Page>
      </Container>
    );

  // Catalog markers by their name in the member's language.
  const list = markers.data.map((marker) => ({
    ...marker,
    displayName: labMarkerName(i18n, marker),
  }));
  const withResults = list.filter((marker) => marker.latestValue !== null);
  const waiting = list.filter((marker) => marker.latestValue === null);

  const markerCard = (marker: (typeof list)[number]) => {
    const name = marker.displayName;
    const display = shown(marker);
    // The lab's own range stored with the latest reading, shown as recorded.
    const range =
      marker.latestValue === null ? null : displayLabRange(marker, marker.referenceRange, labUnits);
    const position =
      display.value === null ? null : labRangePosition(display.value, display.unit, range);
    const flag =
      position === "above" ? t`Above range` : position === "below" ? t`Below range` : null;
    return (
      <ListCard
        key={marker.code}
        icon={TestTube}
        tone="water"
        title={marker.displayName}
        subtitle={
          marker.latestValue === null
            ? t`No readings yet`
            : t`${formatLabDate(marker.latestSampledAt, dateSettings)}, ${plural(marker.sampleCount, { one: "# reading", other: "# readings" })}`
        }
        trailing={
          marker.latestValue === null ? undefined : (
            <Button
              testID={`lab-range-edit-${marker.code}`}
              size="sm"
              variant="ghost"
              isIconOnly
              className="min-h-11 min-w-11"
              accessibilityLabel={t`Edit the reference range for ${name}`}
              onPress={() => editRange(marker.code)}
            >
              <Icon icon={Pencil} size={18} color="ink-2" />
            </Button>
          )
        }
      >
        {marker.latestValue === null ? null : (
          <LabReading
            valueText={formatLabValue(display.value, display.unit)}
            rangeText={range ? formatLabRange(i18n, range) : null}
            bar={labRangeBar(display.value, display.unit, range)}
            flag={flag}
            testID={`lab-reading-${marker.code}`}
          />
        )}
        {marker.unit && display.converted ? (
          <Text className="font-sans text-xs text-ink-3">
            {t({ message: `Converted from ${marker.unit}`, comment: "safety" })}
          </Text>
        ) : null}
      </ListCard>
    );
  };

  return (
    <Container
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={markers.isRefetching}
            onRefresh={() => void markers.refetch()}
            tintColor={foreground}
          />
        ),
      }}
    >
      <Page>
        <ModuleHiddenNote module="labs" />
        {header}

        {/* Lab results a connected AI app sent, waiting for the member (#439, M2c). */}
        <AiAppLabDrafts onSaved={() => void markers.refetch()} />

        {list.length === 0 ? (
          <EmptyState
            icon={FlaskConical}
            tone="water"
            title={t`No lab results yet`}
            description={t`Log a result from your report: pick the marker, or add your own, with the unit your lab prints.`}
            action={
              <View className="gap-2">
                <Button testID="lab-result-open-empty" onPress={openLog}>
                  <Button.Label>{t`Log a lab result`}</Button.Label>
                </Button>
                {canScan ? (
                  <Button testID="lab-report-scan-open-empty" variant="outline" onPress={openScan}>
                    <Button.Label>{i18n._(LAB_REPORT_COPY.action)}</Button.Label>
                  </Button>
                ) : null}
              </View>
            }
          />
        ) : (
          <>
            {withResults.length > 0 ? (
              <Section icon={FlaskConical} tone="water" title={t`Your results`}>
                <View className="gap-3">{withResults.map(markerCard)}</View>
              </Section>
            ) : null}
            {waiting.length > 0 ? (
              <Section
                icon={TestTube}
                tone="water"
                title={t`No readings yet`}
                info={t`Markers you added that have no results yet.`}
              >
                <View className="gap-3">{waiting.map(markerCard)}</View>
              </Section>
            ) : null}
          </>
        )}
      </Page>
    </Container>
  );
}
