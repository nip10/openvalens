import { reviewedReceipt, type ReportSetup } from "@openvalens/api/presenters/first-result";
import type { MessageDescriptor } from "@lingui/core";
import { Plural, Trans, useLingui } from "@lingui/react/macro";
import {
  LAB_REPORT_MAX_BYTES,
  LAB_REPORT_PDF_TYPE,
  LAB_REPORT_PHOTO_TYPES,
  type LabReportMarker,
  type SaveLabReportOutput,
  type ScanLabReportOutput,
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
import { cn } from "@openvalens/ui/lib/utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Pencil, ScanText } from "lucide-react";
import { useEffect, useState } from "react";

import { textLinkClass } from "@/components/food-classes";
import { FormDialog } from "@/components/form-dialog";
import { LabRangeInputs } from "@/components/lab-range-fields";
import { friendlyDate } from "@/utils/friendly";
import { client } from "@/utils/orpc";

/**
 * Scan a lab report (#654): a photo, or a PDF where the provider reads them,
 * sent once to the AI provider the member confirms, read into a draft, and
 * reviewed row by row before anything is saved. The draft lives only here;
 * "Save N results" saves the kept rows, each in its marker's own unit, with
 * the range printed on the report.
 */

type Marker = { code: string; displayName: string; unit: string | null };

const NEW_MARKER = "__new";
const CATALOG = "catalog:";

/** The "Scan a report" button, shown only when a provider is set up. */
export function useLabReportScanProvider(enabled = true) {
  return useQuery({
    queryKey: ["labs", "reportScanProvider"],
    queryFn: () => client.labs.reportScanProvider({}),
    enabled,
  });
}

export function ScanLabReportButton({ onClick }: { onClick: () => void }) {
  const { i18n } = useLingui();
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <ScanText aria-hidden="true" />
      {i18n._(LAB_REPORT_COPY.action)}
    </Button>
  );
}

function fileProblem(file: File, pdf: boolean): MessageDescriptor | null {
  const types: readonly string[] = pdf
    ? [...LAB_REPORT_PHOTO_TYPES, LAB_REPORT_PDF_TYPE]
    : LAB_REPORT_PHOTO_TYPES;
  if (!types.includes(file.type) || file.size <= 0) return LAB_REPORT_COPY.wrongType;
  if (file.size > LAB_REPORT_MAX_BYTES) return LAB_REPORT_COPY.tooLarge;
  return null;
}

export function LabReportScanDialog({
  open,
  onOpenChange,
  markers,
  onSaved,
  onLogByHand,
  setup,
}: {
  setup?: ReportSetup;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  markers: readonly Marker[];
  onSaved: () => void;
  /** The no-AI fallback: the manual lab result form. */
  onLogByHand: () => void;
}) {
  const { t, i18n } = useLingui();
  const provider = useLabReportScanProvider(open);
  const [file, setFile] = useState<File | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState<MessageDescriptor | null>(null);
  const [draft, setDraft] = useState<ScanLabReportOutput | null>(null);

  // A closed dialog forgets the file and the draft.
  useEffect(() => {
    if (open) return;
    setFile(null);
    setAgreed(false);
    setMessage(null);
    setDraft(null);
  }, [open]);

  const scan = useMutation({
    mutationFn: (chosen: File) =>
      client.labs.scanReport({
        file: chosen,
        sendToProvider: {
          provider: provider.data?.provider ?? "",
          host: provider.data?.host ?? null,
        },
      }),
    onSuccess: (result) => {
      // A confirmation covers this one file only.
      setAgreed(false);
      setMessage(result.status === "ready" ? null : LAB_REPORT_COPY.status[result.status]);
      setDraft(result.status === "ready" ? result : null);
    },
    onError: (error) =>
      setMessage(isPayloadTooLarge(error) ? LAB_REPORT_COPY.tooLarge : LAB_REPORT_COPY.failed),
  });

  const info = provider.data;
  const providerName = info?.host ? `${info.provider} (${info.host})` : (info?.provider ?? "");
  const logByHand = (
    <Button
      variant="outline"
      className="w-fit"
      onClick={() => {
        onOpenChange(false);
        onLogByHand();
      }}
    >
      <Trans>Log a result by hand</Trans>
    </Button>
  );

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size={draft ? "lg" : "md"}
      title={i18n._(LAB_REPORT_COPY.title)}
      description={
        draft ? undefined : i18n._(info?.pdf ? LAB_REPORT_COPY.introPdf : LAB_REPORT_COPY.intro)
      }
    >
      {draft ? (
        <LabReportReview
          draft={draft}
          setup={setup}
          markers={markers}
          onBack={() => setDraft(null)}
          onDone={() => {
            onSaved();
            onOpenChange(false);
          }}
          onSaved={onSaved}
        />
      ) : provider.isPending ? null : !info?.available ? (
        <div className="grid gap-4">
          <p className="text-sm text-ink-2">{i18n._(LAB_REPORT_COPY.noProvider)}</p>
          {logByHand}
        </div>
      ) : !info.consented ? (
        <div className="grid gap-4">
          <p className="text-sm text-ink-2">
            {i18n._(LAB_REPORT_COPY.aiOff)}{" "}
            <Link to="/settings" className={textLinkClass}>
              <Trans>Settings</Trans>
            </Link>
          </p>
          {logByHand}
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="lab-report-file" className="text-sm font-medium">
              {info.pdf ? (
                <Trans>Photo or PDF, up to 10 MB</Trans>
              ) : (
                <Trans>Photo, up to 10 MB</Trans>
              )}
            </Label>
            <Input
              id="lab-report-file"
              type="file"
              accept={[...LAB_REPORT_PHOTO_TYPES, ...(info.pdf ? [LAB_REPORT_PDF_TYPE] : [])].join(
                ",",
              )}
              onChange={(event) => {
                const chosen = event.target.files?.[0] ?? null;
                // Checked before sending so a large file gets a clear message;
                // the server enforces the same limits.
                const problem = chosen ? fileProblem(chosen, info.pdf) : null;
                setFile(problem ? null : chosen);
                setAgreed(false);
                setMessage(problem);
              }}
            />
          </div>
          <label className="flex cursor-pointer items-start gap-2 text-sm text-ink-2">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-primary disabled:cursor-not-allowed"
              checked={agreed}
              disabled={!file}
              onChange={(event) => setAgreed(event.target.checked)}
            />
            <span>
              <Trans comment="safety">Send this file to {providerName} now.</Trans>{" "}
              {i18n._(LAB_REPORT_COPY.disclosure)}
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              disabled={!file || !agreed || scan.isPending}
              onClick={() => file && scan.mutate(file)}
            >
              <ScanText aria-hidden="true" />
              {scan.isPending ? t`Reading…` : t`Read the report`}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                onOpenChange(false);
                onLogByHand();
              }}
            >
              <Trans>Log by hand</Trans>
            </Button>
          </div>
          {message ? (
            <p role="status" aria-live="polite" className="text-sm text-ink-2">
              {i18n._(message)}
            </p>
          ) : null}
        </div>
      )}
    </FormDialog>
  );
}

type SaveStatus = Exclude<SaveLabReportOutput["results"][number]["status"], "saved">;

/**
 * The draft's rows, every one editable or skippable, then one "Save N
 * results". A row that can't be saved as it is starts skipped and says why.
 */
export function LabReportReview({
  draft,
  markers,
  onBack,
  onDone,
  onSaved,
  setup,
}: {
  setup?: ReportSetup;
  draft: ScanLabReportOutput;
  markers: readonly Marker[];
  onBack: () => void;
  /** Every kept row was saved. */
  onDone: () => void;
  /** Some rows were saved (the rest stay for the member). */
  onSaved: () => void;
}) {
  const { t, i18n } = useLingui();
  const [rows, setRows] = useState<LabReportReviewRow[]>(() =>
    labReportReviewRows(draft, i18n.locale),
  );
  const [editing, setEditing] = useState<LabReportReviewRow | null>(null);
  const [refused, setRefused] = useState<Record<string, SaveStatus>>({});
  const toSave = labReportRowsToSave(rows, i18n.locale);
  const count = toSave.rows.length;

  const save = useMutation({
    mutationFn: () =>
      client.labs.saveReport({
        rows: toSave.rows,
        ...(setup ? { firstRun: true, expectedScope: setup.scope } : {}),
      }),
    onSuccess: (result) => {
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
        onDone();
        return;
      }
      if (done.size > 0) onSaved();
      // Saved rows leave the list; the others stay, skipped, with the reason.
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

  return (
    <div className="grid gap-4">
      {draft.labName || draft.collectedOn ? (
        <p className="text-sm text-ink-3">
          {[draft.labName, draft.collectedOn ? friendlyDate(i18n, draft.collectedOn) : null]
            .filter(Boolean)
            .join(" · ")}
        </p>
      ) : null}
      <ul
        className="grid divide-y divide-rule rounded-2xl border border-rule"
        aria-label={t`Results`}
      >
        {rows.map((row) => (
          <ReviewRow
            key={row.id}
            row={row}
            refused={refused[row.id] ?? null}
            onToggle={(keep) => update({ ...row, skipped: !keep })}
            onEdit={() => setEditing(row)}
          />
        ))}
      </ul>
      <p className="text-sm text-ink-3">{i18n._(LAB_REPORT_COPY.rangeNote)}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={count === 0 || save.isPending} onClick={() => save.mutate()}>
          {save.isPending ? (
            <Trans>Saving…</Trans>
          ) : (
            <Plural value={count} one="Save # result" other="Save # results" />
          )}
        </Button>
        <Button variant="ghost" onClick={onBack} disabled={save.isPending}>
          <Trans>Choose another file</Trans>
        </Button>
        {save.isError ? (
          <span role="alert" className="text-sm text-destructive">
            <Trans>Could not save.</Trans>
          </span>
        ) : null}
      </div>
      <LabReportRowDialog
        row={editing}
        markers={markers}
        onClose={() => setEditing(null)}
        onApply={(next) => {
          update(next);
          setRefused((current) => {
            const { [next.id]: _dropped, ...rest } = current;
            return rest;
          });
          setEditing(null);
        }}
      />
    </div>
  );
}

function ReviewRow({
  row,
  refused,
  onToggle,
  onEdit,
}: {
  row: LabReportReviewRow;
  refused: SaveStatus | null;
  onToggle: (keep: boolean) => void;
  onEdit: () => void;
}) {
  const { t, i18n } = useLingui();
  const problem = labReportReviewProblem(row, i18n.locale);
  const name = labReportMarkerName(i18n, row.marker) ?? row.printedName;
  const range = labReportRangeDisplay(row.range, row.unit);
  const fixed = problem === "censored";
  const kept = !row.skipped && problem === null;
  const reason = refused
    ? i18n._(LAB_REPORT_COPY.saveResults[refused])
    : problem
      ? i18n._(LAB_REPORT_COPY.problems[problem])
      : null;
  return (
    <li
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3",
        !kept && "text-ink-3",
      )}
    >
      <input
        type="checkbox"
        className="size-4 accent-primary disabled:cursor-not-allowed"
        checked={kept}
        disabled={problem !== null}
        aria-label={t`Save ${name}`}
        onChange={(event) => onToggle(event.target.checked)}
      />
      <div className="grid min-w-0 gap-0.5">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className={cn("font-semibold break-words", kept ? "text-ink" : "text-ink-2")}>
            {name}
          </span>
          {name !== row.printedName ? (
            <span className="text-xs text-ink-3">{row.printedName}</span>
          ) : null}
        </span>
        <span className="num text-sm text-ink-3">
          {[
            range ? formatLabRangeShort(i18n, range, row.unit) : null,
            row.date ? friendlyDate(i18n, row.date) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        {reason ? <span className="text-sm text-ink-2">{reason}</span> : null}
      </div>
      <div className="flex items-center gap-1">
        <span className="num text-right font-display text-lg font-medium whitespace-nowrap">
          {row.value || row.valueText}
          {row.unit ? (
            <span className="ml-1 text-sm font-normal text-ink-3">{row.unit}</span>
          ) : null}
        </span>
        <Button
          variant="ghost"
          size="icon"
          disabled={fixed}
          aria-label={t`Edit ${name}`}
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}

function markerValue(marker: LabReportMarker): string {
  if (marker.kind === "existing") return marker.code;
  if (marker.kind === "catalog") return `${CATALOG}${marker.code}`;
  if (marker.kind === "new") return NEW_MARKER;
  return "";
}

/** One row in its own dialog: marker, value and unit, the report's range, the date. */
function LabReportRowDialog({
  row,
  markers,
  onClose,
  onApply,
}: {
  row: LabReportReviewRow | null;
  markers: readonly Marker[];
  onClose: () => void;
  onApply: (row: LabReportReviewRow) => void;
}) {
  return (
    <FormDialog
      open={row !== null}
      onOpenChange={(open) => !open && onClose()}
      title={row?.printedName ?? ""}
    >
      {row ? <RowEditor key={row.id} row={row} markers={markers} onApply={onApply} /> : null}
    </FormDialog>
  );
}

function RowEditor({
  row,
  markers,
  onApply,
}: {
  row: LabReportReviewRow;
  markers: readonly Marker[];
  onApply: (row: LabReportReviewRow) => void;
}) {
  const { t, i18n } = useLingui();
  const [next, setNext] = useState(row);
  const newName = (row.marker.kind === "new" ? row.marker.name : row.printedName).slice(
    0,
    CUSTOM_LAB_MARKER_LIMITS.name,
  );
  const have = new Set(markers.map((marker) => marker.code.replace(/^blood_marker_/, "")));
  const catalogGroups = groupLabMarkersByPanel(
    LAB_MARKER_CATALOG.filter((entry) => !have.has(entry.code)),
  );
  const range = parseLabRangeFields(next.range, i18n.locale);
  const problem = labReportReviewProblem(next, i18n.locale);
  const pick = (value: string) => {
    const marker: LabReportMarker | null = value.startsWith(CATALOG)
      ? (() => {
          const entry = labMarkerCatalogEntry(value.slice(CATALOG.length));
          return entry ? { kind: "catalog", code: entry.code, name: i18n._(entry.name) } : null;
        })()
      : value === NEW_MARKER
        ? { kind: "new", name: newName }
        : (() => {
            const found = markers.find((option) => option.code === value);
            return found
              ? { kind: "existing", code: found.code, name: found.displayName, unit: found.unit }
              : null;
          })();
    if (marker) setNext({ ...next, marker });
  };
  const markerLabel = labReportMarkerName(i18n, next.marker);
  const keptUnit = next.marker.kind === "existing" ? next.marker.unit : null;

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (range.ok) onApply({ ...next, skipped: problem !== null });
      }}
    >
      <div className="grid gap-2">
        <Label className="text-sm font-medium">
          <Trans>Marker</Trans>
        </Label>
        <Select value={markerValue(next.marker)} onValueChange={pick}>
          <SelectTrigger className="w-full" aria-label={t`Marker`}>
            <SelectValue placeholder={t`Choose a marker`}>{markerLabel ?? undefined}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {markers.length > 0 ? (
              <SelectGroup>
                <SelectLabel>
                  <Trans>Your markers</Trans>
                </SelectLabel>
                {markers.map((option) => (
                  <SelectItem key={option.code} value={option.code}>
                    {labMarkerName(i18n, option)}
                    {option.unit ? <span className="text-ink-3"> · {option.unit}</span> : null}
                  </SelectItem>
                ))}
              </SelectGroup>
            ) : null}
            {catalogGroups.map(({ panel, markers: options }) => (
              <SelectGroup key={panel}>
                <SelectLabel>{i18n._(LAB_PANEL_LABELS[panel])}</SelectLabel>
                {options.map((option) => (
                  <SelectItem key={option.code} value={`${CATALOG}${option.code}`}>
                    {i18n._(option.name)}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
            {newName.trim() ? (
              <>
                <SelectSeparator />
                <SelectItem value={NEW_MARKER}>
                  <Trans>New marker: {newName}</Trans>
                </SelectItem>
              </>
            ) : null}
          </SelectContent>
        </Select>
        {keptUnit ? (
          <span className="text-sm text-ink-3">
            <Trans>Kept in {keptUnit}</Trans>
          </span>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="lab-report-value" className="text-sm font-medium">
            <Trans>Value</Trans>
          </Label>
          <Input
            id="lab-report-value"
            inputMode="decimal"
            value={next.value}
            onChange={(event) => setNext({ ...next, value: event.target.value })}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lab-report-unit" className="text-sm font-medium">
            <Trans>Unit</Trans>
          </Label>
          {/* A printed unit stays as printed: nothing is converted or relabelled. */}
          <Input
            id="lab-report-unit"
            value={next.unit}
            readOnly={row.printedUnit !== ""}
            maxLength={CUSTOM_LAB_MARKER_LIMITS.unit}
            onChange={(event) => setNext({ ...next, unit: event.target.value })}
          />
        </div>
      </div>
      <LabRangeInputs
        id="lab-report-range"
        value={next.range}
        onChange={(fields) => setNext({ ...next, range: fields })}
        unit={next.unit.trim() || null}
        error={range.ok ? null : range.error}
        label={<Trans>Range on the report</Trans>}
      />
      <div className="grid gap-2">
        <Label htmlFor="lab-report-date" className="text-sm font-medium">
          <Trans>Date</Trans>
        </Label>
        <Input
          id="lab-report-date"
          type="date"
          value={next.date}
          onChange={(event) => setNext({ ...next, date: event.target.value })}
        />
      </div>
      {problem ? (
        <p role="status" className="text-sm text-ink-2">
          {i18n._(LAB_REPORT_COPY.problems[problem])}
        </p>
      ) : null}
      <Button type="submit" className="w-fit" disabled={!range.ok}>
        <Trans>Done</Trans>
      </Button>
    </form>
  );
}
