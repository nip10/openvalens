import { createLabWriter, type LabFailure } from "@openvalens/api/presenters/save-entry";
import { offlineScope } from "@openvalens/api/presenters/offline";
import { authClient } from "@/lib/auth-client";
import { labResult, type FirstResult } from "@openvalens/api/presenters/first-result";
import { useLingui } from "@lingui/react/macro";
import {
  CUSTOM_LAB_MARKER_LIMITS,
  customLabMarkerCode,
  LAB_MARKER_CATALOG,
  labMarkerCatalogEntry,
  labMarkerName,
} from "@openvalens/api/presenters/lab-marker-catalog";
import { groupLabMarkersByPanel, LAB_PANEL_LABELS } from "@openvalens/api/presenters/labs";
import {
  EMPTY_LAB_RANGE_FIELDS,
  parseLabRangeFields,
  parseLabValue,
} from "@openvalens/api/presenters/lab-range-input";
import { defaultObservedAt, localDateTimeToIso } from "@openvalens/api/presenters/manual-entry";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { Button, useToast } from "heroui-native";
import { LabReportScanner } from "@/app/scan-lab-report";
import { LAB_REPORT_COPY } from "@openvalens/api/presenters/lab-report-draft";
import { X } from "lucide-react-native";
import { useState, useRef } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DISPLAY_MAX_FONT_SCALE, Icon, Sheet } from "@/components/bloom";
import { DecimalHint } from "@/components/decimal-hint";
import { LabRangeInputs } from "@/components/lab-range-inputs";
import { SelectField } from "@/components/select-field";
import { tryEnqueueMetric, useCacheFirst } from "@/lib/offline/sync";
import { client, orpc } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";

/** Choices that aren't marker or unit codes. */
const ADD_MARKER = "__add";
const CUSTOM_MARKER = "__custom";
const OTHER_UNIT = "__other";

const INPUT_CLASS =
  "min-h-11 rounded-xl border border-rule-2 bg-paper-2 px-3 font-sans text-base text-ink";

/**
 * Log a lab result by hand (#642), opened from the Labs screen: the marker,
 * the value in the marker's unit and when it was taken. The twin of the web
 * form. There is no default marker, and no unit is preselected when there is
 * a choice: a value saved to the wrong marker or unit reads as a real result.
 * A marker the workspace doesn't have yet is added from the catalog or by
 * name first, with the unit printed on the member's report. The reference
 * range printed on the report is optional (#640), stored like an AI app's.
 */
export default function LogLabResultRoute() {
  const router = useRouter();
  const close = () => (router.canGoBack() ? router.back() : router.replace("/records/labs"));
  return <LabResultForm close={close} />;
}

export function LabResultForm({
  close,
  onSaved,
  firstRun = false,
}: {
  firstRun?: boolean;
  close: () => void;
  onSaved?: (result: FirstResult) => void;
}) {
  const { t, i18n } = useLingui();
  const { data: session } = authClient.useSession();
  const scope = offlineScope(session);
  const [send] = useState(createLabWriter);
  const [failure, setFailure] = useState<LabFailure | null>(null);
  const [pending, setPending] = useState(false);
  const sending = useRef(false);
  const { toast } = useToast();
  const [scan, setScan] = useState(false);
  const provider = useQuery({
    ...orpc.labs.reportScanProvider.queryOptions({ input: {} }),
    enabled: firstRun,
  });
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const placeholderColor = useThemeColor("ink-3");

  const latest = useCacheFirst(
    "labs.latest",
    orpc.labs.latest.queryOptions({ input: { recentLimit: 10 } }),
  );
  const markers = (latest.data ?? []).map((marker) => ({
    ...marker,
    displayName: labMarkerName(i18n, marker),
  }));

  const [picked, setPicked] = useState("");
  // With no markers yet, the only way in is adding one.
  const markerCode = latest.data && markers.length === 0 ? ADD_MARKER : picked;
  const adding = markerCode === ADD_MARKER;
  const marker = adding ? undefined : markers.find((option) => option.code === markerCode);

  const [catalogCode, setCatalogCode] = useState("");
  const [customName, setCustomName] = useState("");
  const [unitChoice, setUnitChoice] = useState("");
  const [unitText, setUnitText] = useState("");
  const custom = catalogCode === CUSTOM_MARKER;
  const entry = adding && !custom ? labMarkerCatalogEntry(catalogCode) : undefined;
  const typedUnit = custom || unitChoice === OTHER_UNIT;
  const newUnit = (typedUnit ? unitText : unitChoice).trim();
  const newMarkerReady =
    adding &&
    (entry !== undefined || (custom && customLabMarkerCode(customName) !== null)) &&
    newUnit.length > 0 &&
    newUnit.length <= CUSTOM_LAB_MARKER_LIMITS.unit;
  const unit = adding ? newUnit || null : (marker?.unit ?? null);

  const have = new Set(markers.map((option) => option.code.replace(/^blood_marker_/, "")));
  const catalogOptions = groupLabMarkersByPanel(
    LAB_MARKER_CATALOG.filter((option) => !have.has(option.code)),
  ).flatMap(({ panel, markers: options }) =>
    options.map((option) => ({
      value: option.code,
      label: `${i18n._(option.name)} · ${i18n._(LAB_PANEL_LABELS[panel])}`,
      testID: `lab-catalog:${option.code}`,
    })),
  );

  // A value and its report range belong to the selected marker and unit.
  const clearReading = () => {
    setRangeFields(EMPTY_LAB_RANGE_FIELDS);
    setValue("");
    setFailure(null);
  };
  const pickCatalog = (code: string) => {
    if (code !== catalogCode) clearReading();
    setCatalogCode(code);
    setUnitChoice("");
    setUnitText("");
  };

  const [value, setValue] = useState("");
  const [observedAt, setObservedAt] = useState(defaultObservedAt());
  const numeric = parseLabValue(value, i18n.locale);
  const [rangeFields, setRangeFields] = useState(EMPTY_LAB_RANGE_FIELDS);
  const range = parseLabRangeFields(rangeFields, i18n.locale);

  const instant = localDateTimeToIso(observedAt);
  const ready =
    !!unit &&
    !!instant &&
    !!scope &&
    numeric !== null &&
    range.ok &&
    (adding ? newMarkerReady : marker !== undefined);
  const submit = async () => {
    if (!ready || !scope || !instant || !unit || !range.ok || numeric === null || sending.current)
      return;
    sending.current = true;
    setPending(true);
    setFailure(null);
    try {
      const result = await send(
        {
          marker: marker
            ? { kind: "existing", code: marker.code, unit }
            : custom
              ? { kind: "custom", name: customName.trim(), unit }
              : { kind: "catalog", code: catalogCode, unit },
          observedAt: instant,
          value: numeric,
          range: range.range,
        },
        {
          api: client,
          scope,
          firstRun,
          queue: (write) => write.type === "metric" && tryEnqueueMetric(write.input),
        },
      );
      if (typeof result === "string") {
        setFailure(result);
        return;
      }
      void queryClient.invalidateQueries({ queryKey: orpc.labs.key() });
      void queryClient.invalidateQueries({ queryKey: orpc.quickLog.key() });
      const receipt = {
        ...labResult(
          marker?.displayName ?? (entry ? i18n._(entry.name) : customName.trim()),
          value,
          unit,
          observedAt,
          rangeFields,
        ),
        ...result,
      };
      if (onSaved) onSaved(receipt);
      else {
        if (result.queued)
          toast.show({ variant: "success", label: t`Saved on this device. Waiting to sync.` });
        close();
      }
    } finally {
      sending.current = false;
      setPending(false);
    }
  };
  const problem = !instant
    ? t`Enter a valid date and time.`
    : failure === "marker"
      ? t`Could not add the marker.`
      : failure === "unit"
        ? t`This marker uses a different unit. Add a separate marker named with the report unit.`
        : failure === "retry"
          ? t`Could not confirm the save. Retry here to avoid a duplicate.`
          : failure === "rejected"
            ? t`The server rejected this reading. Check the entry and workspace access.`
            : null;
  if (scan && scope && onSaved)
    return (
      <LabReportScanner
        close={() => setScan(false)}
        logByHand={() => setScan(false)}
        setup={{ scope, onSaved }}
      />
    );
  return (
    <View
      className="flex-1 bg-background"
      style={{
        paddingTop: !onSaved && Platform.OS === "ios" ? 8 : insets.top,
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
          {t`Log a lab result`}
        </Text>
        <Pressable
          testID="lab-result-close"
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
        {firstRun && provider.data?.available && (
          <Button variant="outline" onPress={() => setScan(true)}>
            <Button.Label>{i18n._(LAB_REPORT_COPY.action)}</Button.Label>
          </Button>
        )}
        {markers.length > 0 ? (
          <View className="gap-2">
            <Text className="font-sans text-sm text-ink-3">{t`Marker`}</Text>
            <SelectField
              testID="lab-marker-select"
              accessibilityLabel={t`Marker`}
              placeholder={t`Choose a marker`}
              value={markerCode || undefined}
              onChange={(code) => {
                if (code !== markerCode) clearReading();
                setPicked(code);
              }}
              options={[
                ...markers.map((option) => ({
                  value: option.code,
                  label: option.unit
                    ? `${option.displayName} · ${option.unit}`
                    : option.displayName,
                  testID: `lab-marker:${option.code}`,
                })),
                { value: ADD_MARKER, label: t`Add a marker…`, testID: "lab-marker-add" },
              ]}
            />
          </View>
        ) : null}

        {adding ? (
          <Sheet className="gap-4">
            <Text className="font-sans text-base font-semibold text-ink">{t`New marker`}</Text>
            <View className="gap-2">
              <Text className="font-sans text-sm text-ink-3">{t`Marker`}</Text>
              <SelectField
                testID="lab-catalog-select"
                accessibilityLabel={t`New marker`}
                placeholder={t`Choose from the list`}
                value={catalogCode || undefined}
                onChange={pickCatalog}
                options={[
                  ...catalogOptions,
                  {
                    value: CUSTOM_MARKER,
                    label: t`Not listed: type its name`,
                    testID: "lab-catalog-custom",
                  },
                ]}
              />
            </View>
            {custom ? (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-3">
                  {t`Name as printed on your report`}
                </Text>
                <TextInput
                  testID="lab-marker-name-input"
                  accessibilityLabel={t`Name as printed on your report`}
                  value={customName}
                  maxLength={CUSTOM_LAB_MARKER_LIMITS.name}
                  onChangeText={setCustomName}
                  className={INPUT_CLASS}
                />
              </View>
            ) : null}
            {entry ? (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-3">{t`Unit on your report`}</Text>
                <SelectField
                  testID="lab-unit-select"
                  accessibilityLabel={t`Unit on your report`}
                  placeholder={t`Choose a unit`}
                  value={unitChoice || undefined}
                  onChange={(choice) => {
                    if (choice !== unitChoice) clearReading();
                    setUnitChoice(choice);
                  }}
                  options={[
                    ...entry.units.map((option) => ({ value: option, label: option })),
                    { value: OTHER_UNIT, label: t`Another unit` },
                  ]}
                />
              </View>
            ) : null}
            {typedUnit ? (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-3">
                  {t`Unit as printed on your report`}
                </Text>
                <TextInput
                  testID="lab-marker-unit-input"
                  accessibilityLabel={t`Unit as printed on your report`}
                  value={unitText}
                  maxLength={CUSTOM_LAB_MARKER_LIMITS.unit}
                  onChangeText={(text) => {
                    clearReading();
                    setUnitText(text);
                  }}
                  autoCapitalize="none"
                  className={INPUT_CLASS}
                />
              </View>
            ) : null}
            {catalogCode ? (
              <Text className="font-sans text-sm text-ink-3">
                {t`Results for this marker are kept in this unit, exactly as you type them.`}
              </Text>
            ) : null}
          </Sheet>
        ) : null}

        <View className="gap-2">
          <Text className="font-sans text-sm text-ink-3">
            {unit ? `${t`Value`} (${unit})` : t`Value`}
          </Text>
          <TextInput
            testID="lab-value-input"
            editable={!!unit && !pending}
            accessibilityLabel={unit ? `${t`Value`} (${unit})` : t`Value`}
            value={value}
            onChangeText={setValue}
            placeholder="0–100000"
            keyboardType="decimal-pad"
            className={INPUT_CLASS}
            placeholderTextColor={placeholderColor}
          />
          <DecimalHint value={value} />
        </View>
        <LabRangeInputs
          value={rangeFields}
          onChange={setRangeFields}
          unit={unit}
          error={range.ok ? null : range.error}
        />
        <View className="gap-2">
          <Text className="font-sans text-sm text-ink-3">{t`Observed at`}</Text>
          <TextInput
            accessibilityLabel={t`Observed at`}
            value={observedAt}
            onChangeText={setObservedAt}
            placeholder="YYYY-MM-DDTHH:MM"
            className={INPUT_CLASS}
            placeholderTextColor={placeholderColor}
          />
        </View>

        {numeric === null && value.length > 0 ? (
          <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
            {t`Value must be between 0 and 100,000.`}
          </Text>
        ) : problem ? (
          <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
            {problem}
          </Text>
        ) : null}
        {unit && (
          <Text className="font-sans text-sm text-ink-2">{t`Saving in ${unit}. If your report uses another unit, add a separate marker with that unit in its name.`}</Text>
        )}
        <Button
          testID="lab-result-save"
          onPress={() => void submit()}
          isDisabled={!ready || pending}
        >
          <Button.Label>{pending ? t`Saving…` : t`Save`}</Button.Label>
        </Button>
      </KeyboardAwareScrollView>
    </View>
  );
}
