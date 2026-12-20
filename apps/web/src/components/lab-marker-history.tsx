import { Trans, useLingui } from "@lingui/react/macro";
import { displayLabValue } from "@openvalens/api/presenters/clinical-units";
import {
  displayLabRange,
  formatLabDate,
  formatLabRangeShort,
  formatLabValue,
  labRangePosition,
  type LabReferenceRangeLike,
} from "@openvalens/api/presenters/labs";
import {
  editLabRangeFields,
  labRangeFieldsFrom,
  parseLabRangeFields,
} from "@openvalens/api/presenters/lab-range-input";
import { Button } from "@openvalens/ui/components/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@openvalens/ui/components/chart";
import { Skeleton } from "@openvalens/ui/components/skeleton";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { FormDialog } from "@/components/form-dialog";
import { LabRangeInputs } from "@/components/lab-range-fields";
import { ErrorState, StatusPill } from "@/components/page";
import { useDisplayPreferences } from "@/lib/display-preferences";
import { friendlyDate } from "@/utils/friendly";
import { orpc } from "@/utils/orpc";
import { useProductSettings } from "@/utils/product-settings";

export type LabHistoryReading = {
  /** The reading's id, to edit its range (#640). */
  id?: number;
  sampledAt: string;
  value: number;
  referenceRange: LabReferenceRangeLike | null;
  /** The viewer saved it, so may change its range. */
  editable?: boolean;
};

/**
 * One reading as the history list shows it: the value in the member's unit
 * choice, the range the lab printed with that reading, and whether the
 * reading sat above or below that range.
 */
export function labHistoryRows(
  marker: { code: string; unit: string | null },
  readings: readonly LabHistoryReading[],
  labUnits: Parameters<typeof displayLabValue>[2],
) {
  return readings.map((reading) => {
    const shown = displayLabValue(marker, reading.value, labUnits);
    const range = displayLabRange(marker, reading.referenceRange, labUnits);
    // A text range with numeric bounds is compared on its bounds.
    const numeric =
      range?.kind === "text" &&
      reading.referenceRange &&
      (reading.referenceRange.low !== null || reading.referenceRange.high !== null)
        ? displayLabRange(marker, { ...reading.referenceRange, text: null }, labUnits)
        : range;
    return {
      id: reading.id ?? null,
      editable: reading.editable === true && reading.id !== undefined,
      /** The range as stored, in the reading's own unit, for the editor. */
      storedRange: reading.referenceRange,
      sampledAt: reading.sampledAt,
      value: shown.value,
      unit: shown.unit,
      range,
      position: labRangePosition(shown.value, shown.unit, numeric),
    };
  });
}

type EditTarget = {
  id: number;
  sampledAt: string;
  range: LabReferenceRangeLike | null;
  unit: string | null;
};

/**
 * Edit the range the lab printed with one reading (#640): low, high or the
 * range as printed, in the unit the reading was saved in. Saving with every
 * field blank, or "Remove range", clears it. Only the range changes.
 */
function LabRangeEditor({
  target,
  onDone,
  onCancel,
}: {
  target: EditTarget;
  onDone: () => void;
  onCancel: () => void;
}) {
  const { i18n } = useLingui();
  const [stored] = useState(() => labRangeFieldsFrom(target.range, i18n.locale));
  const [fields, setFields] = useState(stored);
  const parsed = parseLabRangeFields(fields, i18n.locale);
  const save = useMutation(orpc.labs.setReferenceRange.mutationOptions({ onSuccess: onDone }));
  const when = friendlyDate(i18n, target.sampledAt);
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (parsed.ok) save.mutate({ id: target.id, range: parsed.range });
      }}
    >
      <LabRangeInputs
        id="lab-range-edit"
        value={fields}
        onChange={(next) => setFields((previous) => editLabRangeFields(previous, next, stored))}
        unit={target.unit}
        error={parsed.ok ? null : parsed.error}
        label={<Trans>Reference range · {when}</Trans>}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!parsed.ok || save.isPending}>
          {save.isPending ? <Trans>Saving…</Trans> : <Trans>Save</Trans>}
        </Button>
        {target.range ? (
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={() => save.mutate({ id: target.id, range: null })}
          >
            <Trans>Remove range</Trans>
          </Button>
        ) : null}
        <Button type="button" variant="ghost" onClick={onCancel}>
          <Trans>Back</Trans>
        </Button>
        {save.isError ? (
          <span className="text-sm text-destructive">
            <Trans>Could not save.</Trans>
          </span>
        ) : null}
      </div>
    </form>
  );
}

/**
 * A marker's full history, opened from its row on Labs: every reading as a
 * chart and as a list, newest first, each with the lab's own range. A reading
 * the member saved has an edit button for its range (#640), which turns the
 * dialog into the range editor until it is saved or left.
 */
export function LabMarkerHistoryDialog({
  marker,
  onClose,
  onChanged,
}: {
  marker: { code: string; displayName: string; unit: string | null } | null;
  onClose: () => void;
  /** A reading's range changed; the caller refreshes what it shows. */
  onChanged?: () => void;
}) {
  const { t, i18n } = useLingui();
  const { labUnits } = useDisplayPreferences();
  const settings = useProductSettings().data;
  const [editing, setEditing] = useState<EditTarget | null>(null);
  const history = useQuery({
    ...orpc.labs.history.queryOptions({ input: { code: marker?.code ?? "blood_marker_none" } }),
    enabled: marker !== null,
  });
  if (!marker) return null;
  const data = history.data ?? null;
  const rows = data ? labHistoryRows(data, data.readings, labUnits) : [];
  const unit = rows.at(-1)?.unit ?? marker.unit;
  const config = {
    value: { label: marker.displayName, color: "var(--tone-water)" },
  } satisfies ChartConfig;
  const series = rows.map((row) => ({ date: row.sampledAt, value: row.value }));

  return (
    <FormDialog
      open
      onOpenChange={(open) => {
        if (open) return;
        setEditing(null);
        onClose();
      }}
      size="lg"
      title={marker.displayName}
      description={unit ? t`Every reading on file, in ${unit}` : t`Every reading on file`}
    >
      {editing ? (
        <LabRangeEditor
          key={editing.id}
          target={editing}
          onCancel={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            void history.refetch();
            onChanged?.();
          }}
        />
      ) : history.isPending ? (
        <div className="grid gap-3" role="status" aria-label={t`Loading readings…`}>
          <Skeleton className="h-48 w-full rounded-3xl" />
          <Skeleton className="h-24 w-full rounded-3xl" />
        </div>
      ) : history.isError || !data ? (
        <ErrorState
          title={<Trans>Could not load this marker's readings.</Trans>}
          action={
            <Button variant="outline" onClick={() => void history.refetch()}>
              <Trans>Retry</Trans>
            </Button>
          }
        />
      ) : rows.length === 0 ? (
        <p className="text-ink-3">
          <Trans>No readings yet.</Trans>
        </p>
      ) : (
        <>
          {series.length > 1 ? (
            <ChartContainer
              config={config}
              className="aspect-auto h-48 w-full"
              role="img"
              aria-label={t`${marker.displayName} over time`}
            >
              <AreaChart data={series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="lab-history-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--tone-water)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--tone-water)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--rule)" strokeDasharray="4 6" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                  tickFormatter={(value: string) => friendlyDate(i18n, value)}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  domain={["auto", "auto"]}
                  tickFormatter={(value: number) => formatLabValue(value, null)}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload) =>
                        friendlyDate(i18n, String(payload?.[0]?.payload?.date ?? ""))
                      }
                      formatter={(value) => formatLabValue(Number(value), unit)}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-value)"
                  strokeWidth={3}
                  fill="url(#lab-history-fill)"
                  dot={{ r: 3, fill: "var(--tone-water)", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
          ) : null}
          <ul className="grid divide-y divide-rule rounded-2xl border border-rule px-4">
            {[...rows].reverse().map((row) => {
              const day = friendlyDate(i18n, row.sampledAt);
              const flag =
                row.position === "above"
                  ? t`Above range`
                  : row.position === "below"
                    ? t`Below range`
                    : null;
              return (
                <li
                  key={row.sampledAt}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 py-3"
                >
                  <time
                    dateTime={row.sampledAt}
                    title={formatLabDate(row.sampledAt, settings)}
                    className="text-sm text-ink-2"
                  >
                    {friendlyDate(i18n, row.sampledAt)}
                  </time>
                  <span className="num justify-self-end font-display text-lg font-medium text-ink">
                    {formatLabValue(row.value, null)}
                    {row.unit && row.unit !== unit ? (
                      <span className="ml-1 font-body text-sm text-ink-3">{row.unit}</span>
                    ) : null}
                  </span>
                  <span className="num text-sm text-ink-3">
                    {row.range ? formatLabRangeShort(i18n, row.range, row.unit) : null}
                  </span>
                  <span className="flex items-center gap-2 justify-self-end">
                    {flag ? <StatusPill tone="warn">{flag}</StatusPill> : null}
                    {row.editable && row.id !== null ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t`Edit the range for ${day}`}
                        onClick={() =>
                          setEditing({
                            id: row.id as number,
                            sampledAt: row.sampledAt,
                            range: row.storedRange,
                            unit: row.storedRange?.unit ?? data.unit,
                          })
                        }
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
          {data.truncated ? (
            <p className="text-sm text-ink-3">
              <Trans>Showing the latest 500 readings.</Trans>
            </p>
          ) : null}
        </>
      )}
    </FormDialog>
  );
}
