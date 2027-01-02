import { Trans, useLingui } from "@lingui/react/macro";
import { SCALE_IMPORT_BATCH_SIZE } from "@openvalens/api/contracts/ble-scale-sync";
import {
  parseBleScaleSync,
  SCALE_FILE_MAX_BYTES,
  selectedScaleBatches,
  type ScaleFile,
} from "@openvalens/api/presenters/ble-scale-sync";
import { deviceTimeZone } from "@openvalens/api/presenters/nutrition-diary";
import { offlineScope } from "@openvalens/api/presenters/offline";
import { Button } from "@openvalens/ui/components/button";
import { useQueryClient } from "@tanstack/react-query";
import { FileUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ScaleBridgeButton } from "./scale-bridge";
import { FormDialog } from "@/components/form-dialog";
import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";

type Subject = { userId: string; organizationId: string };
const pageSize = 50;

export function ScaleImportButton() {
  const { data: auth } = authClient.useSession();
  const userId = auth?.user.id;
  const organizationId = auth?.session.activeOrganizationId;
  if (!userId || !organizationId) return null;
  return (
    <ScopedImport
      key={JSON.stringify([organizationId, userId])}
      subject={{ userId, organizationId }}
    />
  );
}

function ScopedImport({ subject }: { subject: Subject }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <ScaleBridgeButton subject={subject} />
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <FileUp aria-hidden="true" />
        <Trans>Import scale readings</Trans>
      </Button>
      <FormDialog
        open={open}
        onOpenChange={(value) => {
          if (!busy) setOpen(value);
        }}
        title={<Trans>Import from BLE Scale Sync</Trans>}
        description={
          <Trans>
            Choose a JSONL file from the File exporter. The file and profile names stay in this
            browser.
          </Trans>
        }
      >
        {open && (
          <ImportForm
            subject={subject}
            busy={busy}
            setBusy={setBusy}
            close={() => setOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}

function ImportForm({
  subject,
  busy,
  setBusy,
  close,
}: {
  subject: Subject;
  busy: boolean;
  setBusy: (value: boolean) => void;
  close: () => void;
}) {
  const { t, i18n } = useLingui();
  const qc = useQueryClient();
  const [timeZone] = useState(deviceTimeZone);
  const [file, setFile] = useState<ScaleFile | null>(null);
  const [index, setIndex] = useState(-1);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(new Set<string>());
  const [includeEstimates, setIncludeEstimates] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    imported: number;
    duplicates: number;
    conflicts: number;
  } | null>(null);
  const active = useRef(true);
  const stop = useRef(false);
  const [processed, setProcessed] = useState(0);
  const [stopping, setStopping] = useState(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const profile = file?.profiles[index];
  const rows = profile?.readings ?? [];
  const visible = rows.slice(page * pageSize, (page + 1) * pageSize);
  const reset = (index: number) => {
    setIndex(index);
    setPage(0);
    setSelected(new Set());
    setIncludeEstimates(false);
    setError("");
  };

  const readFile = async (input: File) => {
    setFile(null);
    reset(-1);
    setBusy(true);
    try {
      if (input.size > SCALE_FILE_MAX_BYTES) throw new Error("SCALE_FILE_TOO_LARGE");
      const parsed = parseBleScaleSync(await input.text());
      if (!parsed.profiles.length)
        setError(
          t`No valid weigh-ins found. Choose a BLE Scale Sync JSONL export with timestamps and weights in kg.`,
        );
      else setFile(parsed);
    } catch (error) {
      setError(
        error instanceof Error && error.message === "SCALE_FILE_TOO_LARGE"
          ? t`Choose a file up to 4 MB with at most 10,000 readings.`
          : t`Could not read the file. Try again.`,
      );
    } finally {
      setBusy(false);
    }
  };
  const submit = async () => {
    if (!profile || !selected.size || busy) return;
    stop.current = false;
    setStopping(false);
    setProcessed(0);
    setBusy(true);
    setError("");
    const totals = { imported: 0, duplicates: 0, conflicts: 0 };
    try {
      for (const readings of selectedScaleBatches(profile, selected, includeEstimates)) {
        if (!active.current) return;
        if (stop.current) {
          setError(
            t`Import stopped. Completed batches have been saved. You can retry the same selection.`,
          );
          return;
        }
        const batch = await client.body.importBleScaleSync({
          expectedContext: subject,
          timeZone,
          readings,
        });
        totals.imported += batch.imported;
        totals.duplicates += batch.duplicates;
        totals.conflicts += batch.conflicts;
        setProcessed(totals.imported + totals.duplicates + totals.conflicts);
      }
      setResult(totals);
      setFile(null);
      reset(-1);
    } catch {
      setError(
        t`Import interrupted. Some readings may have been saved. Retry the same selection to skip saved readings.`,
      );
    } finally {
      if (active.current) {
        setBusy(false);
        void qc.invalidateQueries({ queryKey: ["body"] });
        const scope = offlineScope({
          user: { id: subject.userId },
          session: { activeOrganizationId: subject.organizationId },
        });
        void qc.invalidateQueries({ queryKey: ["offline-cache", scope, "body.dailyWeights"] });
      }
    }
  };

  if (result) {
    const { imported, duplicates, conflicts } = result;
    return (
      <>
        <p role="status" className="text-sm text-ink">
          <Trans>
            Imported {imported}. Skipped {duplicates} already saved and {conflicts} with a different
            weight at the same time.
          </Trans>
        </p>
        <Button onClick={close}>
          <Trans>Done</Trans>
        </Button>
      </>
    );
  }
  const duplicates = profile?.duplicates ?? 0;
  const conflicts = profile?.conflicts ?? 0;
  const invalid = file?.invalid ?? 0;
  const count = selected.size;
  const total = rows.length;
  const formatDate = new Intl.DateTimeFormat(i18n.locale, {
    timeZone,
    dateStyle: "medium",
    timeStyle: "medium",
  });
  const formatNumber = new Intl.NumberFormat(i18n.locale, { maximumFractionDigits: 2 });
  return (
    <div className="grid gap-4 text-sm text-ink-2">
      <input
        type="file"
        accept=".jsonl,.ndjson,application/x-ndjson"
        disabled={busy}
        className="block min-w-0 w-full rounded-lg border border-rule p-2 text-sm file:mr-3 file:font-medium file:text-signal"
        aria-label={t`BLE Scale Sync file`}
        onChange={(event) => {
          const input = event.target.files?.[0];
          if (input) void readFile(input);
        }}
      />
      {file && (
        <label className="grid gap-1">
          <Trans>Which profile is yours?</Trans>
          <select
            className="w-full rounded-lg border border-rule bg-sheet p-2 text-ink"
            value={index}
            disabled={busy}
            onChange={(event) => reset(Number(event.target.value))}
          >
            <option value={-1}>
              <Trans>Choose a profile</Trans>
            </option>
            {file.profiles.map((item, i) => (
              <option key={i} value={i}>
                {item.name ?? t`Unassigned`} ({item.readings.length})
              </option>
            ))}
          </select>
        </label>
      )}
      {profile && (
        <>
          <p>
            <Trans>
              Check the times in {timeZone}. Only select your own weigh-ins. They will be added to
              your Body history.
            </Trans>
          </p>
          {invalid + duplicates + conflicts > 0 && (
            <p role="status">
              <Trans>
                Skipped {invalid} invalid lines in the file. This profile has {duplicates} repeats
                and {conflicts} conflicting times excluded.
              </Trans>
            </p>
          )}
          {total > 0 && (
            <>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={count === total}
                    onChange={(event) =>
                      setSelected(
                        new Set(event.target.checked ? rows.map((r) => r.measuredAt) : []),
                      )
                    }
                  />
                  <Trans>Select all {total}</Trans>
                </label>
                <span aria-live="polite">
                  <Trans>{count} selected</Trans>
                </span>
              </div>
              <div
                className="max-h-56 divide-y divide-rule overflow-y-auto rounded-lg border border-rule px-3"
                key={page}
              >
                {visible.map((row) => (
                  <label
                    key={row.measuredAt}
                    className="flex min-h-11 cursor-pointer items-center gap-3 py-2"
                  >
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={selected.has(row.measuredAt)}
                      onChange={() => {
                        const next = new Set(selected);
                        if (next.has(row.measuredAt)) next.delete(row.measuredAt);
                        else next.add(row.measuredAt);
                        setSelected(next);
                      }}
                    />
                    <span className="flex-1">{formatDate.format(new Date(row.measuredAt))}</span>
                    <span className="text-right font-medium tabular-nums text-ink">
                      {formatNumber.format(row.weightKg)} kg
                      {includeEstimates && (
                        <span className="block text-xs text-ink-3">
                          {row.bodyFatPercent != null && (
                            <span className="block">
                              {t`Body fat`} {formatNumber.format(row.bodyFatPercent)}%
                            </span>
                          )}
                          {row.bodyWaterPercent != null && (
                            <span className="block">
                              {t`Body water`} {formatNumber.format(row.bodyWaterPercent)}%
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
              {total > pageSize && (
                <div className="flex justify-between">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page === 0 || busy}
                    onClick={() => setPage(page - 1)}
                  >
                    <Trans>Previous</Trans>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={(page + 1) * pageSize >= total || busy}
                    onClick={() => setPage(page + 1)}
                  >
                    <Trans>Next</Trans>
                  </Button>
                </div>
              )}
              {rows.some((r) => r.bodyFatPercent != null || r.bodyWaterPercent != null) && (
                <label className="flex items-start gap-2">
                  <input
                    className="mt-1"
                    type="checkbox"
                    checked={includeEstimates}
                    disabled={busy}
                    onChange={(event) => setIncludeEstimates(event.target.checked)}
                  />
                  <span>
                    <Trans>
                      Include body fat and water percentages where available. BLE Scale Sync may
                      calculate these estimates.
                    </Trans>
                  </span>
                </label>
              )}
              <p className="text-xs text-ink-3">
                <Trans>
                  Readings at a time already in your history will be skipped. This also applies to
                  their estimates.
                </Trans>
              </p>
            </>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {busy && count - processed > SCALE_IMPORT_BATCH_SIZE ? (
          <Button
            variant="outline"
            disabled={stopping}
            onClick={() => {
              stop.current = true;
              setStopping(true);
            }}
          >
            <Trans>Stop after this batch</Trans>
          </Button>
        ) : (
          <Button variant="outline" disabled={busy} onClick={close}>
            <Trans>Cancel</Trans>
          </Button>
        )}
        <Button disabled={!count || busy} onClick={() => void submit()}>
          {busy
            ? count
              ? t`Processed ${processed} of ${count}`
              : t`Working…`
            : t`Import selected`}
        </Button>
      </div>
    </div>
  );
}
