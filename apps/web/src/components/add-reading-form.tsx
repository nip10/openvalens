import { createLabWriter, type LabFailure } from "@openvalens/api/presenters/save-entry";
import { offlineScope } from "@openvalens/api/presenters/offline";
import { authClient } from "@/lib/auth-client";
import { Trans, useLingui } from "@lingui/react/macro";
import { labResult, type FirstResult } from "@openvalens/api/presenters/first-result";
import {
  CUSTOM_LAB_MARKER_LIMITS,
  customLabMarkerCode,
  LAB_MARKER_CATALOG,
  labMarkerCatalogEntry,
} from "@openvalens/api/presenters/lab-marker-catalog";
import { groupLabMarkersByPanel, LAB_PANEL_LABELS } from "@openvalens/api/presenters/labs";
import {
  EMPTY_LAB_RANGE_FIELDS,
  parseLabRangeFields,
  parseLabValue,
} from "@openvalens/api/presenters/lab-range-input";
import { defaultObservedAt, localDateTimeToIso } from "@openvalens/api/presenters/manual-entry";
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
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState, useRef } from "react";
import { DecimalHint } from "@/components/decimal-hint";
import { LabRangeInputs } from "@/components/lab-range-fields";
import { client, orpc } from "@/utils/orpc";
import { enqueueSetupWrite, useOutboxStatus } from "@/utils/sync-engine";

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
  firstRun = false,
}: {
  firstRun?: boolean;
  markers: ReadonlyArray<{ code: string; displayName: string; unit: string | null }>;
  onSaved: (result: FirstResult) => void;
}) {
  const { t, i18n } = useLingui();
  const { data: session } = authClient.useSession();
  const scope = offlineScope(session);
  const [send] = useState(createLabWriter);
  const [failure, setFailure] = useState<LabFailure | null>(null);
  const [pending, setPending] = useState(false);
  const sending = useRef(false);
  const queryClient = useQueryClient();
  useOutboxStatus();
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

  const numeric = parseLabValue(value, i18n.locale);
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
        { api: client, scope, firstRun, queue: enqueueSetupWrite },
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
      if (result.queued) toast.success(t`Saved on this device. Waiting to sync.`);
      onSaved(receipt);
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
          <Select
            value={markerCode}
            onValueChange={(code) => {
              if (code !== markerCode) clearReading();
              setMarkerCode(code);
            }}
          >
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
          {entry ? (
            <div className="grid gap-2">
              <Label className="text-sm font-medium">
                <Trans>Unit on your report</Trans>
              </Label>
              <Select
                value={unitChoice}
                onValueChange={(choice) => {
                  if (choice !== unitChoice) clearReading();
                  setUnitChoice(choice);
                }}
              >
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
                onChange={(event) => {
                  clearReading();
                  setUnitText(event.target.value);
                }}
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
              disabled={!unit || pending}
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
        ) : problem ? (
          <span role="alert" className="text-sm text-destructive">
            {problem}
          </span>
        ) : null}
        {unit && (
          <span className="text-sm text-ink-2">{t`Saving in ${unit}. If your report uses another unit, add a separate marker with that unit in its name.`}</span>
        )}
      </div>
    </form>
  );
}
