import { useLingui } from "@lingui/react/macro";
import { labMarkerName } from "@openvalens/api/presenters/lab-marker-catalog";
import {
  editLabRangeFields,
  labRangeFieldsFrom,
  parseLabRangeFields,
  type LabRangeFields,
} from "@openvalens/api/presenters/lab-range-input";
import { formatLabDate, formatLabValue } from "@openvalens/api/presenters/labs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "heroui-native";
import { X } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DISPLAY_MAX_FONT_SCALE, Icon } from "@/components/bloom";
import { LabRangeInputs } from "@/components/lab-range-inputs";
import { SelectField } from "@/components/select-field";
import { useDisplayPreferences } from "@/lib/display-preferences";
import { orpc } from "@/utils/orpc";

/**
 * Edit the reference range on one of a marker's results (#640), opened from
 * the marker's card on Labs: pick the result (the latest first), then the low,
 * high or range as printed, in the unit it was saved in. "Remove range"
 * clears it. Only results the member saved themselves are listed; the value,
 * unit and date never change here.
 */
export default function EditLabRangeRoute() {
  const { t, i18n } = useLingui();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { formatLocale } = useDisplayPreferences();
  const dateSettings = {
    units: "metric" as const,
    locale: formatLocale ?? (i18n.locale === "pt-PT" ? ("pt-PT" as const) : ("en-US" as const)),
  };
  const params = useLocalSearchParams<{ code?: string }>();
  const code = typeof params.code === "string" ? params.code : "";
  const close = () => (router.canGoBack() ? router.back() : router.replace("/records/labs"));

  const history = useQuery({
    ...orpc.labs.history.queryOptions({ input: { code: code || "blood_marker_none" } }),
    enabled: code.startsWith("blood_marker_"),
  });
  const data = history.data ?? null;
  // Newest first; only the member's own results can change.
  const readings = (data?.readings ?? []).filter((reading) => reading.editable).reverse();

  const [pickedId, setPickedId] = useState<number | null>(null);
  const reading = readings.find((option) => option.id === pickedId) ?? readings[0];
  const [edits, setEdits] = useState<Record<number, LabRangeFields>>({});
  const stored = reading ? labRangeFieldsFrom(reading.referenceRange, i18n.locale) : null;
  const fields = reading ? (edits[reading.id] ?? stored) : null;
  const parsed = fields ? parseLabRangeFields(fields, i18n.locale) : null;
  const unit = reading?.referenceRange?.unit ?? data?.unit ?? null;

  const save = useMutation(
    orpc.labs.setReferenceRange.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: orpc.labs.key() });
        close();
      },
    }),
  );

  const title = data ? labMarkerName(i18n, data) : t`Reference range`;
  const readingLabel = (option: (typeof readings)[number]) =>
    `${formatLabDate(option.sampledAt, dateSettings)} · ${formatLabValue(option.value, data?.unit ?? null)}`;

  return (
    <View
      className="flex-1 bg-background"
      style={{
        paddingTop: Platform.OS === "ios" ? 8 : insets.top,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View className="min-h-14 flex-row items-center gap-2 px-3">
        <Text
          className="flex-1 px-2 font-display text-2xl font-semibold text-ink"
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={DISPLAY_MAX_FONT_SCALE}
        >
          {title}
        </Text>
        <Pressable
          testID="lab-range-close"
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={t`Close`}
          hitSlop={8}
          className="min-h-11 min-w-11 items-center justify-center rounded-full active:opacity-70"
        >
          <Icon icon={X} size={22} color="ink-2" />
        </Pressable>
      </View>
      <KeyboardAwareScrollView
        contentContainerClassName="gap-5 px-5 pb-8 pt-2"
        keyboardShouldPersistTaps="handled"
      >
        {history.isPending && code ? (
          <Text className="font-sans text-sm text-ink-3">{t`Loading readings…`}</Text>
        ) : history.isError ? (
          <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
            {t`Could not load this marker's readings.`}
          </Text>
        ) : !reading || !fields || !parsed ? (
          <Text className="font-sans text-sm text-ink-3">
            {t`Only results you saved yourself can be changed.`}
          </Text>
        ) : (
          <>
            {readings.length > 1 ? (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-3">{t`Result`}</Text>
                <SelectField
                  testID="lab-range-reading-select"
                  accessibilityLabel={t`Result`}
                  value={String(reading.id)}
                  onChange={(next) => setPickedId(Number(next))}
                  options={readings.map((option) => ({
                    value: String(option.id),
                    label: readingLabel(option),
                  }))}
                />
              </View>
            ) : (
              <Text className="font-sans text-base text-ink-2">{readingLabel(reading)}</Text>
            )}
            <LabRangeInputs
              label={t`Reference range`}
              value={fields}
              onChange={(next) =>
                setEdits((all) => ({
                  ...all,
                  [reading.id]: stored
                    ? editLabRangeFields(all[reading.id] ?? stored, next, stored)
                    : next,
                }))
              }
              unit={unit}
              error={parsed.ok ? null : parsed.error}
            />
            {save.isError ? (
              <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
                {t`Could not save.`}
              </Text>
            ) : null}
            <Button
              testID="lab-range-save"
              onPress={() => {
                if (parsed.ok) save.mutate({ id: reading.id, range: parsed.range });
              }}
              isDisabled={!parsed.ok || save.isPending}
            >
              <Button.Label>{save.isPending ? t`Saving…` : t`Save`}</Button.Label>
            </Button>
            {reading.referenceRange ? (
              <Button
                testID="lab-range-remove"
                variant="outline"
                onPress={() => save.mutate({ id: reading.id, range: null })}
                isDisabled={save.isPending}
              >
                <Button.Label>{t`Remove range`}</Button.Label>
              </Button>
            ) : null}
          </>
        )}
      </KeyboardAwareScrollView>
    </View>
  );
}
