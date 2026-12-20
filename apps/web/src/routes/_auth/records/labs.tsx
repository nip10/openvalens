import { Trans, useLingui } from "@lingui/react/macro";
import { displayLabValue } from "@openvalens/api/presenters/clinical-units";
import {
  CUSTOM_LAB_MARKER_LIMITS,
  customLabMarkerCode,
  LAB_MARKER_CATALOG,
  labMarkerCatalogEntry,
  labMarkerName,
} from "@openvalens/api/presenters/lab-marker-catalog";
import {
  displayLabRange,
  formatLabDate,
  formatLabRangeShort,
  formatLabValue,
  groupLabMarkersByPanel,
  LAB_PANEL_LABELS,
  labRangeLine,
  labRangePosition,
  type LabRangeDisplay,
} from "@openvalens/api/presenters/labs";
import {
  EMPTY_LAB_RANGE_FIELDS,
  labRangePayload,
  parseLabRangeFields,
} from "@openvalens/api/presenters/lab-range-input";
import {
  defaultObservedAt,
  makeManualEntryHash,
  parseManualEntryValue,
} from "@openvalens/api/presenters/manual-entry";
import { Button } from "@openvalens/ui/components/button";
import { Input } from "@openvalens/ui/components/input";
import { Label } from "@openvalens/ui/components/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@openvalens/ui/components/select";
import { Skeleton } from "@openvalens/ui/components/skeleton";
import { cn } from "@openvalens/ui/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FlaskConical, TestTube } from "lucide-react";

import { LabMarkerHistoryDialog } from "@/components/lab-marker-history";

import { DecimalHint } from "@/components/decimal-hint";
import { FormDialog } from "@/components/form-dialog";
import { LabRangeInputs } from "@/components/lab-range-fields";
import { EmptyState, ErrorState, Page, PageHeader, Section, StatusPill } from "@/components/page";
import { useLogDialog } from "@/components/quick-log/log-launcher";
import { SyncStatusBadge } from "@/components/sync-status-badge";
import { ProductSettingsStatus } from "@/components/product-settings-status";
import { friendlyDate } from "@/utils/friendly";
import { client, orpc } from "@/utils/orpc";
import { useDisplayPreferences } from "@/lib/display-preferences";
import { useProductSettings } from "@/utils/product-settings";
import { enqueueMetricSample, useCacheFirst } from "@/utils/sync-engine";
import { ModuleHiddenNote } from "@/components/module-hidden-note";
import { AiAppLabDrafts } from "@/components/ai-app-drafts";
import {
  LabReportScanDialog,
  ScanLabReportButton,
  useLabReportScanProvider,
} from "@/components/lab-report-scan";

export const Route = createFileRoute("/_auth/records/labs")({
  component: LabsPage,
});

type MarkerRow = {
  code: string;
  displayName: string;
  unit: string | null;
  latestValue: number | null;
  latestSampledAt: string | null;
  sampleCount: number;
  recentValues: { sampledAt: string; value: number }[];
  referenceRange?: Parameters<typeof displayLabRange>[1];
};

/** Select values that aren't marker or unit codes. */
const ADD_MARKER = "__add";
const CUSTOM_MARKER = "__custom";
const OTHER_UNIT = "__other";

/**
 * A lab result typed in by hand: the marker, the value in the marker's unit
 * and when it was taken. There is no default marker: a reading saved to the
 * wrong marker reads as a real result.
 *
 * A marker that isn't in the workspace yet (always the case for a first
 * result, #642) is added from the catalog or by name, with the unit printed
 * on the member's report. No unit is preselected when there is a choice:
 * the value is stored in the unit picked, as typed.
 *
 * The reference range printed on the report is optional (#640): low, high or
 * the range as printed, in the marker's unit, stored like an AI app's range
 * (`refRangeSource: "report"`).
 */
export function AddReadingForm({
  markers,
  onSaved,
}: {
  markers: ReadonlyArray<Pick<MarkerRow, "code" | "displayName" | "unit">>;
  onSaved: () => void;
}) {
  const { t, i18n } = useLingui();
  const [markerCode, setMarkerCode] = useState(markers.length === 0 ? ADD_MARKER : "");
  const adding = markerCode === ADD_MARKER;
  const marker = adding ? undefined : markers.find((option) => option.code === markerCode);
  const [value, setValue] = useState("");
  const [observedAt, setObservedAt] = useState(defaultObservedAt);
  const [rangeFields, setRangeFields] = useState(EMPTY_LAB_RANGE_FIELDS);

  // The marker being added.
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
  const catalogGroups = groupLabMarkersByPanel(
    LAB_MARKER_CATALOG.filter((option) => !have.has(option.code)),
  );

  const pickCatalog = (code: string) => {
    setCatalogCode(code);
    const units = labMarkerCatalogEntry(code)?.units;
    setUnitChoice(units?.length === 1 ? units[0] : "");
    setUnitText("");
  };

  const reset = () => {
    setValue("");
    setObservedAt(defaultObservedAt());
    setRangeFields(EMPTY_LAB_RANGE_FIELDS);
  };

  const save = useMutation(
    orpc.healthRecord.ingestMetricSample.mutationOptions({
      onSuccess: () => {
        reset();
        onSaved();
      },
      onError: (error, variables) => enqueueMetricSample(variables, error),
    }),
  );
  const addMarker = useMutation(orpc.labs.addMarker.mutationOptions());

  const field = { min: 0, max: 100_000 } as const;
  const numeric = parseManualEntryValue(field, value, i18n.locale);
  const pending = save.isPending || addMarker.isPending;
  const range = parseLabRangeFields(rangeFields, i18n.locale);
  const ready = numeric !== null && range.ok && (adding ? newMarkerReady : marker !== undefined);

  const submit = async () => {
    if (numeric === null || !ready || !range.ok) return;
    let code = marker?.code;
    if (adding) {
      const added = await addMarker
        .mutateAsync(
          custom
            ? { kind: "custom", name: customName.trim(), unit: newUnit }
            : { kind: "catalog", code: catalogCode, unit: newUnit },
        )
        .catch(() => null);
      if (!added) return;
      code = added.code;
    }
    if (!code) return;
    save.mutate({
      metricCode: code as never,
      observedAt,
      valueNumeric: numeric,
      dedupeHash: makeManualEntryHash(code as never, observedAt, numeric),
      ...(range.range ? { payload: labRangePayload(range.range) } : {}),
    });
  };

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {markers.length > 0 ? (
        <div className="grid gap-2">
          <Label className="text-sm font-medium">
            <Trans>Marker</Trans>
          </Label>
          <Select value={markerCode} onValueChange={setMarkerCode}>
            <SelectTrigger className="w-full" aria-label={t`Marker`}>
              <SelectValue placeholder={t`Choose a marker`}>
                {adding ? t`Add a marker` : marker?.displayName}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {markers.map((option) => (
                <SelectItem key={option.code} value={option.code}>
                  {option.displayName}
                  {option.unit ? <span className="text-ink-3"> · {option.unit}</span> : null}
                </SelectItem>
              ))}
              <SelectSeparator />
              <SelectItem value={ADD_MARKER}>
                <Trans>Add a marker…</Trans>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {adding ? (
        <fieldset className="grid gap-4 rounded-xl border border-rule p-4">
          <legend className="px-1 text-sm font-semibold text-ink">
            <Trans>New marker</Trans>
          </legend>
          <div className="grid gap-2">
            <Label className="text-sm font-medium">
              <Trans>Marker</Trans>
            </Label>
            <Select value={catalogCode} onValueChange={pickCatalog}>
              <SelectTrigger className="w-full" aria-label={t`New marker`}>
                <SelectValue placeholder={t`Choose from the list`}>
                  {custom ? t`Not listed` : entry ? i18n._(entry.name) : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {catalogGroups.map(({ panel, markers: options }) => (
                  <SelectGroup key={panel}>
                    <SelectLabel>{i18n._(LAB_PANEL_LABELS[panel])}</SelectLabel>
                    {options.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {i18n._(option.name)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
                <SelectSeparator />
                <SelectItem value={CUSTOM_MARKER}>
                  <Trans>Not listed: type its name</Trans>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          {custom ? (
            <div className="grid gap-2">
              <Label htmlFor="lab-marker-name" className="text-sm font-medium">
                <Trans>Name as printed on your report</Trans>
              </Label>
              <Input
                id="lab-marker-name"
                value={customName}
                maxLength={CUSTOM_LAB_MARKER_LIMITS.name}
                onChange={(event) => setCustomName(event.target.value)}
              />
            </div>
          ) : null}
          {entry && entry.units.length > 1 ? (
            <div className="grid gap-2">
              <Label className="text-sm font-medium">
                <Trans>Unit on your report</Trans>
              </Label>
              <Select value={unitChoice} onValueChange={setUnitChoice}>
                <SelectTrigger className="w-full" aria-label={t`Unit on your report`}>
                  <SelectValue placeholder={t`Choose a unit`}>
                    {unitChoice === OTHER_UNIT ? t`Another unit` : unitChoice || undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {entry.units.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                  <SelectSeparator />
                  <SelectItem value={OTHER_UNIT}>
                    <Trans>Another unit</Trans>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
          {custom || unitChoice === OTHER_UNIT ? (
            <div className="grid gap-2">
              <Label htmlFor="lab-marker-unit" className="text-sm font-medium">
                <Trans>Unit as printed on your report</Trans>
              </Label>
              <Input
                id="lab-marker-unit"
                value={unitText}
                maxLength={CUSTOM_LAB_MARKER_LIMITS.unit}
                onChange={(event) => setUnitText(event.target.value)}
              />
            </div>
          ) : null}
          {catalogCode ? (
            <p className="text-sm text-ink-3">
              <Trans>
                Results for this marker are kept in this unit, exactly as you type them.
              </Trans>
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="lab-value" className="text-sm font-medium">
            <Trans>Value</Trans>
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="lab-value"
              inputMode="decimal"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            {unit ? (
              <span className="num shrink-0 text-sm text-ink-3">
                <span className="sr-only">
                  <Trans>Unit</Trans>:{" "}
                </span>
                {unit}
              </span>
            ) : null}
          </div>
          <DecimalHint value={value} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lab-observed-at" className="text-sm font-medium">
            <Trans>Observed at</Trans>
          </Label>
          <Input
            id="lab-observed-at"
            type="datetime-local"
            value={observedAt}
            onChange={(event) => setObservedAt(event.target.value)}
          />
        </div>
      </div>
      <LabRangeInputs
        id="lab-range"
        value={rangeFields}
        onChange={setRangeFields}
        unit={unit}
        error={range.ok ? null : range.error}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!ready || pending}>
          {pending ? <Trans>Saving…</Trans> : <Trans>Save</Trans>}
        </Button>
        {numeric === null && value.length > 0 ? (
          <span className="text-sm text-destructive">
            <Trans>Value must be between 0 and 100,000.</Trans>
          </span>
        ) : addMarker.isError ? (
          <span className="text-sm text-destructive">
            <Trans>Could not add the marker.</Trans>
          </span>
        ) : save.isError ? (
          <span className="text-sm text-destructive">
            <Trans>Could not save.</Trans>
          </span>
        ) : null}
      </div>
    </form>
  );
}

/** The form in a dialog, opened from the "+" (`useLogDialog`). */
function LabResultDialog({
  markers,
  open,
  onOpenChange,
  onSaved,
}: {
  markers: readonly MarkerRow[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={<Trans>Log a lab result</Trans>}>
      <AddReadingForm
        markers={markers}
        onSaved={() => {
          onSaved();
          onOpenChange(false);
        }}
      />
    </FormDialog>
  );
}

/**
 * One marker as one row: its name, then a line with the lab's printed range
 * shaded and its limits labelled, the latest reading as a dot with its
 * number, and earlier readings as faint dots. A latest reading outside the
 * lab's range gets a warning dot and an "Above range" / "Below range" pill
 * (owner decision 2026-11-16, reopening never-add item 1).
 */
function MarkerRangeRow({
  marker,
  range,
  settings,
  showDate,
  onOpen,
}: {
  marker: MarkerRow;
  range: LabRangeDisplay | null;
  settings: Parameters<typeof formatLabDate>[1];
  showDate: boolean;
  /** Opens the marker's full history. */
  onOpen: () => void;
}) {
  const { t, i18n } = useLingui();
  const { labUnits } = useDisplayPreferences();
  const shown = marker.recentValues.map((point) => ({
    sampledAt: point.sampledAt,
    ...displayLabValue(marker, point.value, labUnits),
  }));
  const latest = shown.at(-1) ?? null;
  const previous = shown.length > 1 ? shown.at(-2)! : null;
  const unit = latest?.unit ?? marker.unit;
  // A printed text range ("< 100") that came with numeric bounds is drawn from
  // the bounds; the text itself is still shown as recorded.
  const numericRange =
    range?.kind === "text" &&
    marker.referenceRange &&
    (marker.referenceRange.low !== null || marker.referenceRange.high !== null)
      ? displayLabRange(marker, { ...marker.referenceRange, text: null }, labUnits)
      : range;
  const line = labRangeLine(
    shown.map((point) => point.value),
    unit,
    numericRange,
  );
  const rangeText = range ? formatLabRangeShort(i18n, range, unit) : null;
  const latestText = latest ? formatLabValue(latest.value, null) : "—";
  const previousValue = previous ? formatLabValue(previous.value, null) : "";
  const previousDate = previous ? friendlyDate(i18n, previous.sampledAt) : "";
  const latestPoint = line?.points.at(-1) ?? null;
  const position = latest ? labRangePosition(latest.value, unit, numericRange) : null;
  const flag = position === "above" ? t`Above range` : position === "below" ? t`Below range` : null;

  return (
    <li
      id={`marker-${marker.code}`}
      className="relative -mx-5 grid scroll-mt-24 gap-x-6 gap-y-2 px-5 py-4 transition-colors duration-[var(--dur-short)] hover:bg-paper-2/60 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-center"
    >
      <div className="grid min-w-0 gap-0.5">
        <span className="flex flex-wrap items-baseline gap-x-2 font-semibold break-words text-ink">
          {/* The whole row opens the history; the name is its one tab stop. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
          >
            {marker.displayName}
          </button>
          {unit ? <span className="text-sm font-normal text-ink-3">{unit}</span> : null}
          {flag ? <StatusPill tone="warn">{flag}</StatusPill> : null}
        </span>
        <span className="text-sm text-ink-3">
          {previous ? (
            <Trans>
              was {previousValue} on {previousDate}
            </Trans>
          ) : null}
          {showDate && marker.latestSampledAt ? (
            <>
              {previous ? " · " : null}
              <time
                dateTime={marker.latestSampledAt}
                title={formatLabDate(marker.latestSampledAt, settings)}
              >
                {friendlyDate(i18n, marker.latestSampledAt)}
              </time>
            </>
          ) : null}
        </span>
        {latest?.converted ? (
          <span className="text-sm text-ink-3">
            {t({ message: `Converted from ${marker.unit ?? ""}`, comment: "safety" })}
          </span>
        ) : null}
      </div>

      <div className="grid min-w-0 gap-1">
        <span className="sr-only">
          {[
            t`Latest ${latestText}`,
            flag,
            previous ? t`was ${previousValue} on ${previousDate}` : null,
            rangeText,
          ]
            .filter(Boolean)
            .join(". ")}
        </span>
        {line && latestPoint !== null ? (
          <div className="relative mx-3 h-14" aria-hidden="true">
            {/* The latest figure above its dot. */}
            <span
              className="num absolute top-0 -translate-x-1/2 font-display text-lg leading-none font-medium whitespace-nowrap text-ink"
              style={{ left: `${latestPoint}%` }}
            >
              {latestText}
            </span>
            <div className="absolute inset-x-0 top-8 h-2 rounded-full bg-paper-2">
              {line.band ? (
                <div
                  className="absolute inset-y-0 rounded-full bg-water-soft"
                  style={{
                    left: `${line.band.start}%`,
                    width: `${Math.max(line.band.end - line.band.start, 1)}%`,
                  }}
                />
              ) : null}
            </div>
            {line.points.slice(0, -1).map((point, index) => (
              <span
                key={shown[index]?.sampledAt ?? index}
                className="absolute top-8 size-2.5 -translate-x-1/2 -translate-y-[1px] rounded-full bg-water opacity-30"
                style={{ left: `${point}%` }}
              />
            ))}
            <span
              className={cn(
                "absolute top-8 size-4 -translate-x-1/2 -translate-y-1 rounded-full border-2 border-[var(--sheet)]",
                flag ? "bg-warning" : "bg-water",
              )}
              style={{ left: `${latestPoint}%` }}
            />
            {line.band?.low ? (
              <span
                className="num absolute top-11 -translate-x-1/2 text-xs text-ink-3"
                style={{ left: `${line.band.start}%` }}
              >
                {line.band.low}
              </span>
            ) : null}
            {line.band?.high ? (
              <span
                className="num absolute top-11 -translate-x-1/2 text-xs text-ink-3"
                style={{ left: `${line.band.end}%` }}
              >
                {line.band.high}
              </span>
            ) : null}
          </div>
        ) : (
          <span className="num font-display text-lg font-medium text-ink" aria-hidden="true">
            {latestText}
          </span>
        )}
        {rangeText && (!line?.band || range?.kind === "text") ? (
          <span className="num text-sm text-ink-3" aria-hidden="true">
            {rangeText}
          </span>
        ) : null}
      </div>
    </li>
  );
}

/** Local calendar date of a reading, for grouping by draw. */
function drawDay(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function LabsPage() {
  const markers = useCacheFirst("labs.latest", () => client.labs.latest({ recentLimit: 10 }));
  const settingsQuery = useProductSettings();
  const settings = settingsQuery.data;
  const { labUnits } = useDisplayPreferences();
  const { t, i18n } = useLingui();
  const [logOpen, setLogOpen] = useState(false);
  // Scan a lab report (#654): offered when an AI provider is set up.
  const [scanOpen, setScanOpen] = useState(false);
  const scanProvider = useLabReportScanProvider();
  const scanAction = scanProvider.data?.available ? (
    <ScanLabReportButton onClick={() => setScanOpen(true)} />
  ) : null;
  const [openMarker, setOpenMarker] = useState<MarkerRow | null>(null);
  // Catalog markers by their name in the member's language.
  const list = ((markers.data ?? []) as MarkerRow[]).map((marker) => ({
    ...marker,
    displayName: labMarkerName(i18n, marker),
  }));
  // The "+" opens the lab result form; a first result adds its marker (#642).
  useLogDialog("lab_result", () => setLogOpen(true));
  // The lab's own range stored with the latest reading, shown as recorded.
  // A link to one marker (clinical#7, "#marker-blood_marker_hba1c") lands on its
  // row once the list has loaded, not on the skeleton.
  const loaded = markers.data !== undefined;
  useEffect(() => {
    if (!loaded || typeof window === "undefined" || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [loaded]);
  const rangeOf = (marker: MarkerRow) =>
    marker.latestValue === null ? null : displayLabRange(marker, marker.referenceRange, labUnits);

  const header = <PageHeader title={<Trans>Labs</Trans>} actions={<SyncStatusBadge />} />;

  if (markers.isPending) {
    return (
      <Page>
        <ModuleHiddenNote module="labs" />
        {header}
        <div className="grid gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-3xl" />
          ))}
        </div>
      </Page>
    );
  }

  if (markers.isError || !markers.data) {
    return (
      <Page>
        <ModuleHiddenNote module="labs" />
        {header}
        <ErrorState
          title={<Trans>Could not load labs.</Trans>}
          action={
            <Button variant="outline" onClick={() => void markers.refetch()}>
              <Trans>Retry</Trans>
            </Button>
          }
        />
      </Page>
    );
  }

  const withResults = list.filter((marker) => marker.latestValue !== null);
  const waiting = list.filter((marker) => marker.latestValue === null);
  // Markers grouped by panel (Lipids, Metabolic, …). The latest draw's date is
  // said once; a marker last measured on another day shows its own date.
  const panels = groupLabMarkersByPanel(withResults);
  const latestDraw = withResults
    .map((marker) => drawDay(marker.latestSampledAt))
    .filter(Boolean)
    .sort()
    .at(-1);
  const when = latestDraw ? friendlyDate(i18n, latestDraw) : "";

  return (
    <Page>
      <ModuleHiddenNote module="labs" />
      <PageHeader
        title={<Trans>Labs</Trans>}
        description={latestDraw ? <Trans>Latest draw · {when}</Trans> : undefined}
        actions={
          <>
            <SyncStatusBadge />
            {scanAction}
          </>
        }
      />

      <ProductSettingsStatus />

      {/* Lab results a connected AI app sent, waiting for the member (#439, M2c). */}
      <AiAppLabDrafts onSaved={() => void markers.refetch()} />

      {list.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title={<Trans>No lab results yet</Trans>}
          description={
            <Trans>
              Log a result from your report: pick the marker, or add your own, with the unit your
              lab prints.
            </Trans>
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => setLogOpen(true)}>
                <Trans>Log a lab result</Trans>
              </Button>
              {scanAction}
            </div>
          }
        />
      ) : (
        <>
          {panels.map(({ panel, markers: rows }, index) => {
            return (
              <Section
                key={panel}
                icon={FlaskConical}
                tone="water"
                title={i18n._(LAB_PANEL_LABELS[panel])}
                info={
                  index === 0 ? (
                    <Trans comment="safety">
                      The shaded band is the range your lab printed with the result. Faint dots are
                      your earlier readings; open a marker for all of them. OpenValens shows where a
                      value sits and does not judge it.
                    </Trans>
                  ) : undefined
                }
              >
                <ul className="sheet grid divide-y divide-rule px-5 py-1">
                  {rows.map((marker) => (
                    <MarkerRangeRow
                      key={marker.code}
                      marker={marker}
                      range={rangeOf(marker)}
                      settings={settings}
                      showDate={drawDay(marker.latestSampledAt) !== latestDraw}
                      onOpen={() => setOpenMarker(marker)}
                    />
                  ))}
                </ul>
              </Section>
            );
          })}
          {waiting.length > 0 ? (
            <Section
              icon={TestTube}
              tone="water"
              title={t`No readings yet`}
              info={<Trans>Markers you added that have no results yet.</Trans>}
            >
              <ul className="sheet grid divide-y divide-rule px-5 py-1">
                {waiting.map((marker) => (
                  <li key={marker.code} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="font-semibold text-ink">{marker.displayName}</span>
                    {marker.unit ? <span className="text-sm text-ink-3">{marker.unit}</span> : null}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </>
      )}

      <LabMarkerHistoryDialog
        marker={openMarker}
        onClose={() => setOpenMarker(null)}
        onChanged={() => void markers.refetch()}
      />

      <LabResultDialog
        markers={list}
        open={logOpen}
        onOpenChange={setLogOpen}
        onSaved={() => void markers.refetch()}
      />

      <LabReportScanDialog
        open={scanOpen}
        onOpenChange={setScanOpen}
        markers={list}
        onSaved={() => void markers.refetch()}
        onLogByHand={() => setLogOpen(true)}
      />
    </Page>
  );
}
