import { useLingui } from "@lingui/react/macro";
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
import { Button } from "heroui-native";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { authClient } from "@/lib/auth-client";
import { client, orpc } from "@/utils/orpc";

export function RecordReceipt({ result }: { result: RecordResult }) {
  const { t } = useLingui();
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
      <Text className="font-sans text-sm text-ink-2">
        {status === "rejected"
          ? t`The server rejected this reading. Check the entry and workspace access.`
          : result.queued && !target
            ? t`Saved on this device. Waiting to sync.`
            : t`Saved`}{" "}
        · {result.title}
      </Text>
      <Text className="font-display text-xl font-semibold text-ink">{result.value}</Text>
      {result.when ? <Text className="font-sans text-sm text-ink-2">{result.when}</Text> : null}
      {target && (
        <Button variant="outline" onPress={() => setDetail(true)}>
          <Button.Label>{t`View record`}</Button.Label>
        </Button>
      )}
    </>
  );
}

function SavedRecordDetail({ target }: { target: SavedRecordRef }) {
  const { t } = useLingui();
  const { data } = authClient.useSession();
  const scope = offlineScope(data);
  const query = useQuery({
    ...orpc.quickLog.savedRecord.queryOptions({
      input: { expectedScope: scope ?? "", ref: target },
    }),
    enabled: !!scope,
    gcTime: 0,
  });
  if (query.isLoading) return <Text className="font-sans text-ink-2">{t`Loading…`}</Text>;
  if (!scope || !query.data || query.isError)
    return (
      <View className="gap-2">
        <Text
          accessibilityRole="alert"
          className="font-sans text-ink-2"
        >{t`This entry is unavailable in this workspace.`}</Text>
        <Button variant="outline" onPress={() => void query.refetch()}>
          <Button.Label>{t`Retry`}</Button.Label>
        </Button>
      </View>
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
    <View className="gap-2">
      <Text className="font-display text-lg font-semibold text-ink">
        {current.title} · {current.value}
      </Text>
      {!!current.when && <Text className="font-sans text-ink-2">{current.when}</Text>}
      <Text className="font-sans text-sm text-ink-2">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={fields.value}
        editable={!save.isPending}
        className="min-h-11 rounded-xl border border-rule-2 bg-paper-2 px-3 font-sans text-base text-ink"
        keyboardType={record.kind === "sleep" ? "default" : "decimal-pad"}
        onChangeText={(value) => {
          save.reset();
          setDraft({ ...fields, value });
        }}
      />
      {record.kind === "sleep" && (
        <>
          <Text className="font-sans text-sm text-ink-2">{t`Wake time`}</Text>
          <TextInput
            accessibilityLabel={t`Wake time`}
            value={fields.end}
            editable={!save.isPending}
            className="min-h-11 rounded-xl border border-rule-2 bg-paper-2 px-3 font-sans text-base text-ink"
            onChangeText={(end) => {
              save.reset();
              setDraft({ ...fields, end });
            }}
          />
        </>
      )}
      {save.isError && (
        <Text
          accessibilityRole="alert"
          className="font-sans text-destructive"
        >{t`Could not update this entry. Reopen it to check the latest value.`}</Text>
      )}
      {save.isSuccess && (
        <Text
          accessibilityLiveRegion="polite"
          className="font-sans text-ink-2"
        >{t`Entry updated`}</Text>
      )}
      <Button isDisabled={!apply || save.isPending} onPress={() => save.mutate()}>
        <Button.Label>{t`Save correction`}</Button.Label>
      </Button>
    </View>
  );
}
