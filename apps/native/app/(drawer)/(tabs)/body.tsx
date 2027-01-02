import { useLingui } from "@lingui/react/macro";
import {
  formatKg,
  formatKgDelta,
  latestScaleReading,
  summarizeDailyWeights,
  weightSourceLabel,
} from "@openvalens/api/presenters/body";
import { deviceTimeZone } from "@openvalens/api/presenters/nutrition-diary";
import {
  defaultObservedAt,
  MANUAL_ENTRY_FIELDS,
  makeManualEntryHash,
  parseManualEntryValue,
} from "@openvalens/api/presenters/manual-entry";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "heroui-native";
import { CalendarDays, Plus, Scale, TrendingDown, TrendingUp } from "lucide-react-native";
import { RefreshControl, Text, TextInput, View } from "react-native";
import { useState } from "react";

import { DecimalHint } from "@/components/decimal-hint";
import {
  Details,
  EmptyState,
  ErrorState,
  Page,
  PageHeader,
  Section,
  Sheet,
  StatTile,
  TileRow,
  useStackedLayout,
} from "@/components/bloom";
import { TrendChart } from "@/components/chart";
import { Container } from "@/components/container";
import { SyncStatusBadge } from "@/components/sync-status-badge";
import { enqueueMetricSample, useCacheFirst, useOfflineScope } from "@/lib/offline/sync";
import { friendlyDate } from "@/utils/friendly";
import { orpc } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";
import { ModuleHiddenNote } from "@/components/module-hidden-note";

const SERIES_DAYS = 90;

const INPUT_CLASS =
  "min-h-11 rounded-xl border border-rule-2 bg-sheet px-3 font-sans text-base text-ink";

function AddWeightForm() {
  const stacked = useStackedLayout();
  const field = MANUAL_ENTRY_FIELDS.weight;
  const queryClient = useQueryClient();
  const { t, i18n } = useLingui();
  const placeholder = useThemeColor("ink-3");
  const unit = i18n._(field.unit);
  const [value, setValue] = useState("");
  const [observedAt, setObservedAt] = useState(defaultObservedAt());

  const save = useMutation(
    orpc.healthRecord.ingestMetricSample.mutationOptions({
      onSuccess: () => {
        setValue("");
        setObservedAt(defaultObservedAt());
        void queryClient.invalidateQueries({ queryKey: orpc.body.displayWeights.key() });
        void queryClient.invalidateQueries({ queryKey: orpc.quickLog.recents.key() });
      },
      onError: (error, variables) => enqueueMetricSample(variables, error),
    }),
  );

  const numeric = parseManualEntryValue(field, value, i18n.locale);
  const submit = () => {
    if (numeric === null) return;
    save.mutate({
      metricCode: "weight",
      observedAt,
      valueNumeric: numeric,
      dedupeHash: makeManualEntryHash("weight", observedAt, numeric),
    });
  };

  return (
    <Section icon={Plus} tone="weight" title={t`Add weight`} sheet>
      {/* One field under the other at the accessibility text sizes (#379). */}
      <View className={stacked ? "gap-3" : "flex-row gap-3"}>
        <View className={stacked ? "gap-2" : "flex-1 gap-2"}>
          <Text className="font-sans text-sm font-medium text-ink-2">{t`Weight (${unit})`}</Text>
          <TextInput
            testID="weight-value-input"
            accessibilityLabel={t`Weight (${unit})`}
            value={value}
            onChangeText={setValue}
            placeholder={`${field.min}–${field.max}`}
            keyboardType="numeric"
            className={INPUT_CLASS}
            placeholderTextColor={placeholder}
          />
          <DecimalHint value={value} />
        </View>
        <View className={stacked ? "gap-2" : "flex-1 gap-2"}>
          <Text className="font-sans text-sm font-medium text-ink-2">{t`Observed at`}</Text>
          <TextInput
            value={observedAt}
            onChangeText={setObservedAt}
            placeholder="YYYY-MM-DDTHH:MM"
            className={INPUT_CLASS}
            placeholderTextColor={placeholder}
          />
        </View>
      </View>
      <View className="flex-row flex-wrap items-center gap-3">
        <Button onPress={submit} isDisabled={numeric === null || save.isPending}>
          {save.isPending ? t`Saving…` : t`Save`}
        </Button>
        {numeric === null && value.length > 0 ? (
          <Text className="font-sans text-sm text-destructive">
            {field.min}–{field.max} {unit}
          </Text>
        ) : save.isSuccess ? (
          <Text className="font-sans text-sm text-success">{t`Saved`}</Text>
        ) : save.isError ? (
          <Text className="font-sans text-sm text-destructive">{t`Could not save.`}</Text>
        ) : null}
      </View>
    </Section>
  );
}

export default function BodyScreen() {
  const foreground = useThemeColor("foreground");
  const { t, i18n } = useLingui();

  const timeZone = deviceTimeZone();
  const daily = useCacheFirst(
    `body.displayWeights:${timeZone}`,
    orpc.body.displayWeights.queryOptions({ input: { limit: SERIES_DAYS, timeZone } }),
  );
  const scope = useOfflineScope();
  const timelineOptions = orpc.body.getBodyCompositionTimeline.queryOptions({
    input: { limit: 30 },
  });
  const timeline = useQuery({
    ...timelineOptions,
    queryKey: [...timelineOptions.queryKey, { offlineScope: scope }],
    enabled: !!scope,
    retry: false,
  });
  const reading = latestScaleReading(timeline.data?.compositionMarkers ?? [], i18n.locale);
  const rows = daily.data ?? [];
  const summary = summarizeDailyWeights(rows);
  const refetch = () => {
    void daily.refetch();
    void timeline.refetch();
  };

  const weights = summary.series.map((point) => point.weightKg);
  const recent = [...summary.series].reverse().slice(0, 14);

  return (
    <Container
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={daily.isRefetching || timeline.isRefetching}
            onRefresh={refetch}
            tintColor={foreground}
          />
        ),
      }}
    >
      <Page>
        <ModuleHiddenNote module="body" />
        <PageHeader title={t`Body`} actions={<SyncStatusBadge />} />

        {daily.isPending ? (
          <View className="gap-3">
            <Sheet className="h-36" />
            <Sheet className="h-56" />
          </View>
        ) : daily.isError ? (
          <ErrorState
            title={t`Could not load weight.`}
            action={
              <Button variant="outline" size="sm" onPress={refetch}>
                {t`Retry`}
              </Button>
            }
          />
        ) : !summary.latest ? (
          <EmptyState
            icon={Scale}
            tone="weight"
            title={t`No weight yet`}
            description={t`Sync a scale through Health Connect or Apple Health, or add a weight.`}
          />
        ) : (
          <>
            <View className="gap-3">
              <StatTile
                icon={Scale}
                tone="weight"
                label={t`Weight`}
                value={formatKg(summary.latest.weightKg, null, i18n.locale)}
                note={friendlyDate(i18n, summary.latest.date)}
              />
              <TileRow>
                <StatTile
                  icon={CalendarDays}
                  tone="weight"
                  label={t`7 days`}
                  value={summary.change7d === null ? "—" : formatKgDelta(i18n, summary.change7d)}
                />
                <StatTile
                  icon={TrendingDown}
                  tone="weight"
                  label={t`30 days`}
                  value={summary.change30d === null ? "—" : formatKgDelta(i18n, summary.change30d)}
                />
              </TileRow>
            </View>

            {weights.length > 1 && (
              <Section icon={TrendingUp} tone="weight" title={t`Last 90 days`}>
                <Sheet>
                  <TrendChart
                    tone="weight"
                    data={summary.series.map((point) => ({
                      value: point.weightKg,
                      label: friendlyDate(i18n, point.date),
                    }))}
                    minValue={Math.floor(Math.min(...weights) - 1)}
                    maxValue={Math.ceil(Math.max(...weights) + 1)}
                    formatYLabel={(label) => String(Math.round(Number(label)))}
                  />
                </Sheet>
              </Section>
            )}
          </>
        )}

        {reading ? (
          <Section icon={Scale} tone="weight" title={t`Smart scale estimates`} sheet>
            <View className="gap-3">
              <Text className="font-sans text-sm text-ink-2">
                {friendlyDate(i18n, reading.date)} · {formatKg(reading.weightKg, null, i18n.locale)}
              </Text>
              <View className="flex-row gap-2">
                <Text className="flex-1 font-sans text-sm text-ink-3">{t`Measurement`}</Text>
                {reading.hasScale && (
                  <Text className="flex-1 text-right font-sans text-sm text-ink-3">
                    {reading.imported ? "BLE Scale Sync" : t`Scale`}
                  </Text>
                )}
                {reading.hasOpenValens && (
                  <Text className="flex-1 text-right font-sans text-sm text-ink-3">OpenValens</Text>
                )}
              </View>
              {reading.rows.map((row) => (
                <View key={row.label.id} className="flex-row gap-2">
                  <Text className="flex-1 font-sans text-base text-ink">{i18n._(row.label)}</Text>
                  {reading.hasScale && (
                    <Text className="flex-1 text-right font-sans text-base text-ink">
                      {row.scale}
                    </Text>
                  )}
                  {reading.hasOpenValens && (
                    <Text className="flex-1 text-right font-sans text-base text-ink">
                      {row.openValens}
                    </Text>
                  )}
                </View>
              ))}
              {!reading.hasOpenValens && (
                <Text className="font-sans text-sm text-ink-3">{t`OpenValens estimate unavailable for this measurement.`}</Text>
              )}
            </View>
          </Section>
        ) : null}
        {daily.isError ? null : <AddWeightForm />}

        {recent.length > 0 ? (
          <Details summary={t`All readings`}>
            <Sheet className="px-4 py-1">
              {recent.map((point, index) => {
                const source = rows.find((row) => row.date === point.date)?.source ?? "";
                return (
                  <View
                    key={point.date}
                    className={`flex-row items-center justify-between gap-3 py-3 ${
                      index < recent.length - 1 ? "border-b border-rule" : ""
                    }`}
                  >
                    <View className="min-w-0 flex-1 gap-0.5">
                      <Text className="font-sans text-base font-medium text-ink">
                        {friendlyDate(i18n, point.date)}
                      </Text>
                      <Text className="font-sans text-sm text-ink-3">
                        {i18n._(weightSourceLabel(source))}
                      </Text>
                    </View>
                    <Text
                      className="font-sans text-base font-semibold text-ink"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {formatKg(point.weightKg, null, i18n.locale)}
                    </Text>
                  </View>
                );
              })}
            </Sheet>
          </Details>
        ) : null}
      </Page>
    </Container>
  );
}
