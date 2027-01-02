import { Trans, useLingui } from "@lingui/react/macro";
import type { SavedRecord, SavedRecordRef } from "@openvalens/api/contracts/saved-record";
import {
  receiptForRecord,
  receiptStatusKey,
  type ReceiptStatus,
  type RecordResult,
} from "@openvalens/api/presenters/first-result";
import { offlineScope } from "@openvalens/api/presenters/offline";
import { correctionFields, recordCorrection } from "@openvalens/api/presenters/record-correction";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@openvalens/ui/components/button";
import { Input } from "@openvalens/ui/components/input";
import { Skeleton } from "@openvalens/ui/components/skeleton";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";
import { client, orpc } from "@/utils/orpc";

export function RecordReceipt({ result }: { result: RecordResult }) {
  const { data } = authClient.useSession();
  const [detail, setDetail] = useState(false);
  const { data: status } = useQuery<ReceiptStatus>({
    queryKey: receiptStatusKey(offlineScope(data), result.queueId),
    queryFn: skipToken,
    gcTime: 120_000,
  });
  const target = result.ref ?? (status === "rejected" ? undefined : status);
  return detail && target ? (
    <SavedRecordDetail target={target} />
  ) : (
    <>
      <div className="mr-auto grid gap-1">
        <p className="text-sm text-ink-2">
          {status === "rejected" ? (
            <Trans>The server rejected this reading. Check the entry and workspace access.</Trans>
          ) : result.queued && !target ? (
            <Trans>Saved on this device. Waiting to sync.</Trans>
          ) : (
            <Trans>Saved</Trans>
          )}{" "}
          · {result.title}
        </p>
        <h2 className="font-display text-2xl font-medium">{result.value}</h2>
        <p className="text-sm text-ink-3">{result.when}</p>
      </div>
      {target && (
        <Button variant="outline" onClick={() => setDetail(true)}>
          <Trans>View record</Trans>
        </Button>
      )}
    </>
  );
}

function SavedRecordDetail({ target }: { target: SavedRecordRef }) {
  const { data } = authClient.useSession();
  const scope = offlineScope(data);
  const query = useQuery({
    ...orpc.quickLog.savedRecord.queryOptions({
      input: { expectedScope: scope ?? "", ref: target },
    }),
    enabled: !!scope,
    gcTime: 0,
  });
  if (query.isLoading) return <Skeleton className="h-24 w-full rounded-xl" />;
  if (!scope || !query.data || query.isError)
    return (
      <>
        <p role="alert">
          <Trans>This entry is unavailable in this workspace.</Trans>
        </p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          <Trans>Retry</Trans>
        </Button>
      </>
    );
  return <EntryEditor record={query.data} scope={scope} key={JSON.stringify([scope, target])} />;
}

function EntryEditor({ record, scope }: { record: SavedRecord; scope: string }) {
  const { t, i18n } = useLingui();
  const queryClient = useQueryClient();
  const current = receiptForRecord(record, i18n);
  const [draft, setDraft] = useState<ReturnType<typeof correctionFields> | null>(null);
  const fields = draft ?? correctionFields(record, i18n.locale);
  const apply = draft && recordCorrection(record, draft, i18n.locale);
  const save = useMutation({
    mutationFn: async () => {
      if (apply) await apply(client, scope);
    },
    onSuccess: async () => {
      await Promise.all(
        [
          orpc.quickLog.key(),
          orpc.healthRecord.key(),
          orpc.body.key(),
          orpc.sleep.key(),
          orpc.plainWater.key(),
          orpc.labs.key(),
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
      setDraft(null);
    },
  });
  const label =
    record.kind === "sleep" ? t`Bedtime` : [t`Value`, record.unit].filter(Boolean).join(" · ");
  return (
    <form
      className="mr-auto grid w-full max-w-md gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (apply && !save.isPending) save.mutate();
      }}
    >
      <h2 className="font-display text-xl font-medium">
        {current.title} · {current.value}
      </h2>
      {!!current.when && <p className="text-sm text-ink-2">{current.when}</p>}
      <label className="grid gap-1 text-sm">
        {label}
        <Input
          value={fields.value}
          disabled={save.isPending}
          {...(record.kind === "sleep"
            ? { type: "datetime-local" }
            : { inputMode: "decimal" as const })}
          onChange={(event) => {
            save.reset();
            setDraft({ ...fields, value: event.target.value });
          }}
        />
      </label>
      {record.kind === "sleep" && (
        <label className="grid gap-1 text-sm">
          <Trans>Wake time</Trans>
          <Input
            type="datetime-local"
            value={fields.end}
            disabled={save.isPending}
            onChange={(event) => {
              save.reset();
              setDraft({ ...fields, end: event.target.value });
            }}
          />
        </label>
      )}
      {save.isError && (
        <p role="alert" className="text-sm text-destructive">
          <Trans>Could not update this entry. Reopen it to check the latest value.</Trans>
        </p>
      )}
      {save.isSuccess && (
        <p role="status" className="text-sm text-ink-2">
          <Trans>Entry updated</Trans>
        </p>
      )}
      <Button type="submit" disabled={!apply || save.isPending}>
        <Trans>Save correction</Trans>
      </Button>
    </form>
  );
}
