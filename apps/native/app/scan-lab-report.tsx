import { reviewedReceipt, type ReportSetup } from "@openvalens/api/presenters/first-result";
import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import type {
  LabReportMarker,
  SaveLabReportOutput,
  ScanLabReportOutput,
} from "@openvalens/api/contracts/lab-report-drafts";
import {
  CUSTOM_LAB_MARKER_LIMITS,
  LAB_MARKER_CATALOG,
  labMarkerCatalogEntry,
  labMarkerName,
} from "@openvalens/api/presenters/lab-marker-catalog";
import { parseLabRangeFields } from "@openvalens/api/presenters/lab-range-input";
import {
  LAB_REPORT_COPY,
  labReportMarkerName,
  labReportRangeDisplay,
  labReportReviewProblem,
  labReportReviewRows,
  labReportRowsToSave,
  type LabReportReviewRow,
} from "@openvalens/api/presenters/lab-report-draft";
import {
  formatLabRangeShort,
  groupLabMarkersByPanel,
  LAB_PANEL_LABELS,
} from "@openvalens/api/presenters/labs";
import { isPayloadTooLarge } from "@openvalens/api/photo-upload";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { File } from "expo-file-system";
import { Stack, useRouter } from "expo-router";
import { Button } from "heroui-native";
import { Pencil, X } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { Platform, Pressable, Switch, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DISPLAY_MAX_FONT_SCALE, Icon } from "@/components/bloom";
import { CameraCapture } from "@/components/camera-capture";
import { LabRangeInputs } from "@/components/lab-range-inputs";
import { SelectField } from "@/components/select-field";
import { useCacheFirst } from "@/lib/offline/sync";
import { uploadBlob } from "@/lib/upload-body";
import { client, orpc } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";

const INPUT_CLASS =
  "min-h-11 rounded-xl border border-rule-2 bg-paper-2 px-3 font-sans text-base text-ink";
const NEW_MARKER = "__new";
const CATALOG = "catalog:";

type Marker = { code: string; displayName: string; unit: string | null };
type SaveStatus = Exclude<SaveLabReportOutput["results"][number]["status"], "saved">;

/**
 * Scan a lab report (#654), the twin of the web dialog: a photo of the
 * report, sent once to the AI provider the member confirms (with its metadata
 * stripped on the server), read into a draft, and reviewed row by row. Each
 * row opens on its own sheet to fix the marker, value, range or date, or is
 * skipped. Nothing is saved until "Save N results". PDFs are web only for now:
 * the app has no document picker.
 */
export default function ScanLabReportRoute() {
  const router = useRouter();
  const close = () => (router.canGoBack() ? router.back() : router.replace("/records/labs"));
  return <LabReportScanner close={close} logByHand={() => router.replace("/log-lab-result")} />;
}

export function LabReportScanner({
  close,
  logByHand,
  setup,
}: {
  close: () => void;
  logByHand: () => void;
  setup?: ReportSetup;
}) {
  const { t, i18n } = useLingui();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const provider = useQuery(orpc.labs.reportScanProvider.queryOptions({ input: {} }));
  const latest = useCacheFirst(
    "labs.latest",
    orpc.labs.latest.queryOptions({ input: { recentLimit: 10 } }),
  );
  const markers: Marker[] = latest.data ?? [];

  const [photo, setPhoto] = useState<File | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [draft, setDraft] = useState<ScanLabReportOutput | null>(null);
  const [rows, setRows] = useState<LabReportReviewRow[]>([]);
  const [editing, setEditing] = useState<LabReportReviewRow | null>(null);
  const [refused, setRefused] = useState<Record<string, SaveStatus>>({});

  const info = provider.data;
  const providerName = info?.host ? `${info.provider} (${info.host})` : (info?.provider ?? "");

  const scan = useMutation({
    mutationFn: async (file: File) =>
      client.labs.scanReport({
        file: await uploadBlob(file),
        sendToProvider: { provider: info?.provider ?? "", host: info?.host ?? null },
      }),
    onSuccess: (result) => {
      // A confirmation covers this one photo only.
      setAgreed(false);
      if (result.status === "ready") {
        setDraft(result);
        setRows(labReportReviewRows(result, i18n.locale));
        setStatus(null);
      } else setStatus(i18n._(LAB_REPORT_COPY.status[result.status]));
    },
    onError: (error) =>
      setStatus(
        i18n._(isPayloadTooLarge(error) ? LAB_REPORT_COPY.tooLarge : LAB_REPORT_COPY.failed),
      ),
  });

  const toSave = labReportRowsToSave(rows, i18n.locale);
  const save = useMutation({
    mutationFn: () =>
      client.labs.saveReport({
        rows: toSave.rows,
        ...(setup ? { firstRun: true, expectedScope: setup.scope } : {}),
      }),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: orpc.labs.key() });
      const done = new Set<string>();
      const notSaved: Record<string, SaveStatus> = {};
      result.results.forEach((outcome, index) => {
        const id = toSave.ids[index];
        if (!id) return;
        if (outcome.status === "saved") done.add(id);
        else notSaved[id] = outcome.status;
      });
      if (Object.keys(notSaved).length === 0) {
        const receipt = reviewedReceipt(
          result,
          toSave.rows,
          rows.find((row) => row.id === toSave.ids[0])?.printedName ?? t`Lab result`,
        );
        if (setup && receipt) setup.onSaved(receipt);
        close();
        return;
      }
      setRows((current) =>
        current
          .filter((row) => !done.has(row.id))
          .map((row) => (notSaved[row.id] ? { ...row, skipped: true } : row)),
      );
      setRefused(notSaved);
    },
  });

  const update = (next: LabReportReviewRow) =>
    setRows((current) => current.map((row) => (row.id === next.id ? next : row)));

  const title = editing ? editing.printedName : i18n._(LAB_REPORT_COPY.title);

  let body: ReactNode;
  if (editing) {
    body = (
      <RowEditor
        key={editing.id}
        row={editing}
        markers={markers}
        onCancel={() => setEditing(null)}
        onApply={(next) => {
          update(next);
          setRefused((current) => {
            const { [next.id]: _dropped, ...rest } = current;
            return rest;
          });
          setEditing(null);
        }}
      />
    );
  } else if (draft) {
    const count = toSave.rows.length;
    body = (
      <>
        {draft.labName || draft.collectedOn ? (
          <Text className="font-sans text-sm text-ink-3">
            {[draft.labName, draft.collectedOn].filter(Boolean).join(" · ")}
          </Text>
        ) : null}
        <View className="overflow-hidden rounded-2xl border border-rule">
          {rows.map((row, index) => (
            <ReviewRow
              key={row.id}
              row={row}
              first={index === 0}
              refused={refused[row.id] ?? null}
              onToggle={(keep) => update({ ...row, skipped: !keep })}
              onEdit={() => setEditing(row)}
            />
          ))}
        </View>
        <Text className="font-sans text-sm text-ink-3">{i18n._(LAB_REPORT_COPY.rangeNote)}</Text>
        {save.isError ? (
          <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
            {t`Could not save.`}
          </Text>
        ) : null}
        <Button
          testID="lab-report-save"
          isDisabled={count === 0 || save.isPending}
          onPress={() => save.mutate()}
        >
          <Button.Label>
            {save.isPending
              ? t`Saving…`
              : // Inside `t`: a bare `plural()` uses Lingui's global i18n, which the app never activates.
                t`${plural(count, { one: "Save # result", other: "Save # results" })}`}
          </Button.Label>
        </Button>
        <Button
          variant="ghost"
          isDisabled={save.isPending}
          onPress={() => {
            setDraft(null);
            setRows([]);
            setPhoto(null);
            setRefused({});
          }}
        >
          <Button.Label>{t`Take another photo`}</Button.Label>
        </Button>
      </>
    );
  } else if (provider.isPending) {
    body = null;
  } else if (!info?.available || !info.consented) {
    body = (
      <>
        <Text className="font-sans text-base text-ink-2">
          {i18n._(info?.available ? LAB_REPORT_COPY.aiOff : LAB_REPORT_COPY.noProvider)}
        </Text>
        <Button variant="outline" onPress={logByHand}>
          <Button.Label>{t`Log a result by hand`}</Button.Label>
        </Button>
      </>
    );
  } else {
    body = (
      <>
        <Text className="font-sans text-base text-ink-2">{i18n._(LAB_REPORT_COPY.intro)}</Text>
        <CameraCapture
          startLabel={t`Take a photo of the report`}
          height={360}
          onPhoto={(file) => {
            setPhoto(file);
            setAgreed(false);
            setStatus(null);
          }}
          onInvalid={() => setStatus(i18n._(LAB_REPORT_COPY.status.invalid_file))}
        />
        {photo ? (
          <View className="gap-3">
            <View className="min-h-11 flex-row items-center justify-between gap-3">
              <Text className="flex-1 font-sans text-sm text-ink-2">
                {t({ message: `Send this photo to ${providerName} now.`, comment: "safety" })}{" "}
                {i18n._(LAB_REPORT_COPY.disclosure)}
              </Text>
              <Switch
                testID="lab-report-agree"
                value={agreed}
                onValueChange={setAgreed}
                accessibilityLabel={t`Agree to send this photo to the AI provider now`}
              />
            </View>
            <Button
              testID="lab-report-read"
              isDisabled={!agreed || scan.isPending}
              onPress={() => scan.mutate(photo)}
            >
              <Button.Label>{scan.isPending ? t`Reading…` : t`Read the report`}</Button.Label>
            </Button>
          </View>
        ) : null}
        <Button variant="ghost" onPress={logByHand}>
          <Button.Label>{t`Log by hand`}</Button.Label>
        </Button>
        {status ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-ink-2">
            {status}
          </Text>
        ) : null}
      </>
    );
  }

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
          testID="lab-report-close"
          onPress={editing ? () => setEditing(null) : close}
          accessibilityRole="button"
          accessibilityLabel={t`Close`}
          hitSlop={8}
          className="min-h-11 min-w-11 items-center justify-center rounded-full active:opacity-70"
        >
          <Icon icon={X} size={22} color="ink-2" />
        </Pressable>
      </View>
      <KeyboardAwareScrollView
        contentContainerClassName="gap-4 px-5 pb-8 pt-2"
        keyboardShouldPersistTaps="handled"
      >
        {body}
      </KeyboardAwareScrollView>
    </View>
  );
}

function ReviewRow({
  row,
  first,
  refused,
  onToggle,
  onEdit,
}: {
  row: LabReportReviewRow;
  first: boolean;
  refused: SaveStatus | null;
  onToggle: (keep: boolean) => void;
  onEdit: () => void;
}) {
  const { t, i18n } = useLingui();
  const problem = labReportReviewProblem(row, i18n.locale);
  const name = labReportMarkerName(i18n, row.marker) ?? row.printedName;
  const range = labReportRangeDisplay(row.range, row.unit);
  const kept = !row.skipped && problem === null;
  const reason = refused
    ? i18n._(LAB_REPORT_COPY.saveResults[refused])
    : problem
      ? i18n._(LAB_REPORT_COPY.problems[problem])
      : null;
  const detail = [range ? formatLabRangeShort(i18n, range, row.unit) : null, row.date || null]
    .filter(Boolean)
    .join(" · ");
  return (
    <View
      className={`min-h-16 flex-row items-center gap-3 px-4 py-3 ${first ? "" : "border-t border-rule"}`}
    >
      <Switch
        value={kept}
        disabled={problem !== null}
        onValueChange={onToggle}
        accessibilityLabel={t`Save ${name}`}
      />
      <View className="flex-1 gap-0.5">
        <Text className={`font-sans text-base font-semibold ${kept ? "text-ink" : "text-ink-3"}`}>
          {name}
        </Text>
        {name !== row.printedName ? (
          <Text className="font-sans text-xs text-ink-3">{row.printedName}</Text>
        ) : null}
        {detail ? <Text className="font-sans text-sm text-ink-3">{detail}</Text> : null}
        {reason ? <Text className="font-sans text-sm text-ink-2">{reason}</Text> : null}
      </View>
      <Text className={`font-display text-lg ${kept ? "text-ink" : "text-ink-3"}`}>
        {row.value || row.valueText}
        {row.unit ? <Text className="font-sans text-sm text-ink-3"> {row.unit}</Text> : null}
      </Text>
      <Button
        size="sm"
        variant="ghost"
        isIconOnly
        isDisabled={problem === "censored"}
        className="min-h-11 min-w-11"
        accessibilityLabel={t`Edit ${name}`}
        onPress={onEdit}
      >
        <Icon icon={Pencil} size={18} color="ink-2" />
      </Button>
    </View>
  );
}

function RowEditor({
  row,
  markers,
  onCancel,
  onApply,
}: {
  row: LabReportReviewRow;
  markers: readonly Marker[];
  onCancel: () => void;
  onApply: (row: LabReportReviewRow) => void;
}) {
  const { t, i18n } = useLingui();
  const placeholderColor = useThemeColor("ink-3");
  const [next, setNext] = useState(row);
  const newName = (row.marker.kind === "new" ? row.marker.name : row.printedName).slice(
    0,
    CUSTOM_LAB_MARKER_LIMITS.name,
  );
  const have = new Set(markers.map((marker) => marker.code.replace(/^blood_marker_/, "")));
  const options = [
    ...markers.map((marker) => ({
      value: marker.code,
      label: marker.unit
        ? `${labMarkerName(i18n, marker)} · ${marker.unit}`
        : labMarkerName(i18n, marker),
    })),
    ...groupLabMarkersByPanel(LAB_MARKER_CATALOG.filter((entry) => !have.has(entry.code))).flatMap(
      ({ panel, markers: entries }) =>
        entries.map((entry) => ({
          value: `${CATALOG}${entry.code}`,
          label: `${i18n._(entry.name)} · ${i18n._(LAB_PANEL_LABELS[panel])}`,
        })),
    ),
    ...(newName.trim() ? [{ value: NEW_MARKER, label: t`New marker: ${newName}` }] : []),
  ];
  const current =
    next.marker.kind === "existing"
      ? next.marker.code
      : next.marker.kind === "catalog"
        ? `${CATALOG}${next.marker.code}`
        : next.marker.kind === "new"
          ? NEW_MARKER
          : undefined;
  const pick = (value: string) => {
    let marker: LabReportMarker | null = null;
    if (value === NEW_MARKER) marker = { kind: "new", name: newName };
    else if (value.startsWith(CATALOG)) {
      const entry = labMarkerCatalogEntry(value.slice(CATALOG.length));
      if (entry) marker = { kind: "catalog", code: entry.code, name: i18n._(entry.name) };
    } else {
      const found = markers.find((option) => option.code === value);
      if (found)
        marker = { kind: "existing", code: found.code, name: found.displayName, unit: found.unit };
    }
    if (marker) setNext({ ...next, marker });
  };
  const range = parseLabRangeFields(next.range, i18n.locale);
  const problem = labReportReviewProblem(next, i18n.locale);
  const keptUnit = next.marker.kind === "existing" ? next.marker.unit : null;

  return (
    <>
      <View className="gap-2">
        <Text className="font-sans text-sm text-ink-3">{t`Marker`}</Text>
        <SelectField
          accessibilityLabel={t`Marker`}
          placeholder={t`Choose a marker`}
          value={current}
          onChange={pick}
          options={options}
        />
        {keptUnit ? (
          <Text className="font-sans text-sm text-ink-3">{t`Kept in ${keptUnit}`}</Text>
        ) : null}
      </View>
      <View className="gap-2">
        <Text className="font-sans text-sm text-ink-3">{t`Value`}</Text>
        <TextInput
          accessibilityLabel={t`Value`}
          value={next.value}
          onChangeText={(value) => setNext({ ...next, value })}
          keyboardType="decimal-pad"
          className={INPUT_CLASS}
          placeholderTextColor={placeholderColor}
        />
      </View>
      <View className="gap-2">
        <Text className="font-sans text-sm text-ink-3">{t`Unit`}</Text>
        {/* A printed unit stays as printed: nothing is converted or relabelled. */}
        <TextInput
          accessibilityLabel={t`Unit`}
          value={next.unit}
          editable={row.printedUnit === ""}
          maxLength={CUSTOM_LAB_MARKER_LIMITS.unit}
          autoCapitalize="none"
          onChangeText={(unit) => setNext({ ...next, unit })}
          className={INPUT_CLASS}
        />
      </View>
      <LabRangeInputs
        value={next.range}
        onChange={(fields) => setNext({ ...next, range: fields })}
        unit={next.unit.trim() || null}
        error={range.ok ? null : range.error}
        label={t`Range on the report`}
      />
      <View className="gap-2">
        <Text className="font-sans text-sm text-ink-3">{t`Date`}</Text>
        <TextInput
          accessibilityLabel={t`Date`}
          value={next.date}
          onChangeText={(date) => setNext({ ...next, date })}
          placeholder="YYYY-MM-DD"
          className={INPUT_CLASS}
          placeholderTextColor={placeholderColor}
        />
      </View>
      {problem ? (
        <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-ink-2">
          {i18n._(LAB_REPORT_COPY.problems[problem])}
        </Text>
      ) : null}
      <Button
        isDisabled={!range.ok}
        onPress={() => {
          if (range.ok) onApply({ ...next, skipped: problem !== null });
        }}
      >
        <Button.Label>{t`Done`}</Button.Label>
      </Button>
      <Button variant="ghost" onPress={onCancel}>
        <Button.Label>{t`Cancel`}</Button.Label>
      </Button>
    </>
  );
}
