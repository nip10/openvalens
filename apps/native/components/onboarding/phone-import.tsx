import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import type { FirstResult } from "@openvalens/api/presenters/first-result";
import { enabledModuleSet, type PersonModule } from "@openvalens/api/presenters/modules";
import type { WellnessProfileSnapshot } from "@openvalens/api/wellness-profile-contract";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "heroui-native";
import { useEffect, useRef, useState } from "react";
import { AppState, Platform, Text, View } from "react-native";

import { Details, Prose, Sheet } from "@/components/bloom";
import { CheckboxToggle } from "@/components/wellness-profile-fields";
import {
  getHealthAccess,
  getHealthSyncStatus,
  requestHealthAccess,
  runHealthSync,
  syncableTypes,
} from "@/lib/health-sync";
import {
  addBatch,
  importOutcome,
  startImport,
  type ImportProgress,
  type Reading,
} from "@/lib/health-sync/attempt";
import type { MobileRecordType } from "@/lib/health-sync/map-health-connect";
import { healthPermissionOutcome } from "@/lib/onboarding/steps";
import { orpc } from "@/utils/orpc";

const RECORD_LABELS = {
  sleep_session: msg`Sleep sessions and stages`,
  sleep_segment: msg`Sleep sessions and stages`,
  weight: msg`Weight`,
  body_fat: msg`Body fat`,
  steps: msg`Steps`,
  active_calories: msg`Active energy`,
  distance: msg`Distance`,
  workout: msg`Workouts`,
  heart_rate: msg`Heart rate`,
  resting_heart_rate: msg`Resting heart rate`,
  hrv_rmssd: msg`Heart rate variability (RMSSD)`,
  hrv_sdnn: msg`Heart rate variability (SDNN)`,
  oxygen_saturation: msg`Oxygen saturation`,
  respiratory_rate: msg`Respiratory rate`,
} satisfies Record<MobileRecordType, ReturnType<typeof msg>>;

const OUTCOMES = {
  unavailable: msg`Your phone’s health service is unavailable. Check that it is installed and enabled.`,
  denied: msg`No access granted for this selection. Check Health Connect permissions and try again.`,
  check_access: msg`Check access in your phone’s health app and try again.`,
  paused: msg`This workspace is read-only. You can try again when access resumes.`,
  failed: msg`The import stopped. Check your connection and permissions, then try again.`,
  more: msg`There is more to import. Sync again to continue.`,
  rejected: msg`Some records were rejected. Check the source app.`,
  waiting: msg`Some batches are waiting for the server to process them.`,
  imported: msg`Records received from your phone.`,
  empty: msg`No new records found. Check for a recent entry in your health app and turn on sharing in the source app.`,
};
const accessKey = ["health-sync", "access"] as const;
const statusKey = ["health-sync", "status"] as const;
type Attempt = ImportProgress & {
  outcome: keyof typeof OUTCOMES;
  partial: boolean;
};
type Receipt = { reading: Reading; syncedAt: number };

export function PhoneImport({
  snapshot,
  onBusy,
  onReceipt,
  onManual,
}: {
  snapshot: WellnessProfileSnapshot;
  onBusy: (busy: boolean) => void;
  onReceipt: (receipt: FirstResult | null) => void;
  onManual?: () => void;
}) {
  const { t, i18n } = useLingui();
  const client = useQueryClient();
  const access = useQuery({ queryKey: accessKey, queryFn: getHealthAccess, staleTime: 0 });
  const status = useQuery({ queryKey: statusKey, queryFn: getHealthSyncStatus, staleTime: 0 });
  const [selected, setSelected] = useState<PersonModule[]>([]);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [last, setLast] = useState<Receipt | null>(null);
  const [settingsFailed, setSettingsFailed] = useState(false);
  const running = useRef(false);
  const ios = Platform.OS === "ios";
  const source = ios ? "Apple Health" : "Health Connect";
  const modules = [...enabledModuleSet(snapshot)].filter(
    (id) => syncableTypes({ enabledModules: [id] }).length,
  );
  const chosen = modules.filter((id) => selected.includes(id));
  const available = !!access.data?.available && !access.isError;
  const labels = (types: readonly MobileRecordType[]) =>
    types.map((type) => i18n._(RECORD_LABELS[type])).join(", ");
  const currentTypes = syncableTypes().filter((type) => access.data?.grantedTypes.includes(type));
  const current = labels(currentTypes);
  const when = (at: number | string) => new Date(at).toLocaleString(i18n.locale);
  const summary = (reading: Reading) => {
    const label =
      reading.type === "sleep_segment" || reading.type === "sleep_session"
        ? t`Sleep`
        : i18n._(RECORD_LABELS[reading.type]);
    const value =
      "endAt" in reading
        ? `${when(reading.at)} – ${when(reading.endAt)}`
        : `${reading.value.toLocaleString(i18n.locale)} ${reading.unit === "count" ? "" : reading.unit} · ${when(reading.at)}`;
    return `${label} · ${value}`;
  };

  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active" && !running.current)
        void client.invalidateQueries({ queryKey: accessKey });
    });
    return () => listener.remove();
  }, [client]);

  const start = async () => {
    if (running.current || !chosen.length) return;
    running.current = true;
    onBusy(true);
    onReceipt(null);
    setAttempt(null);
    let counts = startImport();
    setProgress(counts);
    let outcome: Attempt["outcome"] = "failed";
    let partial = false;
    try {
      const profile = { enabledModules: chosen };
      const result = await requestHealthAccess(profile, { extended: false });
      client.setQueryData(accessKey, result);
      const permission = healthPermissionOutcome(syncableTypes(profile), result);
      if (permission === "unavailable") outcome = "unavailable";
      else if (permission === "denied" || permission === "nothing_to_ask") {
        outcome = ios ? "check_access" : "denied";
      } else {
        partial = !ios && permission === "partial";
        const sync = await runHealthSync({
          selection: chosen,
          maxBatches: 24,
          deadline: Date.now() + 25_000,
          onBatch(batch) {
            counts = addBatch(counts, batch);
            setProgress(counts);
          },
        });
        outcome = importOutcome(counts, sync);
      }
    } catch {
      outcome = "failed";
    } finally {
      if (counts.latest) {
        const syncedAt = Date.now();
        setLast({ reading: counts.latest, syncedAt });
        // Never repeat a previous attempt as the outcome of this selection.
        if (outcome === "imported" && !partial) {
          onReceipt({ kind: "sync", source, syncedAt, latest: summary(counts.latest) });
        }
      } else if (counts.imported) setLast(null);
      setAttempt({ ...counts, outcome, partial });
      setProgress(null);
      onBusy(false);
      running.current = false;
      for (const key of [
        accessKey,
        statusKey,
        orpc.mobile.key(),
        orpc.sleep.key(),
        orpc.healthRecord.key(),
        orpc.body.key(),
      ]) {
        void client.invalidateQueries({ queryKey: key });
      }
    }
  };

  const lastTime = last?.syncedAt ?? status.data?.lastImportAt;
  const counts = progress ?? attempt;
  return (
    <Sheet className="gap-3" testID="phone-import">
      <Text className="font-display text-lg font-semibold text-ink">{source}</Text>
      {access.isPending ? (
        <Prose>{t`Checking…`}</Prose>
      ) : !available ? (
        <>
          <Prose>{i18n._(OUTCOMES.unavailable)}</Prose>
          <Button onPress={() => void access.refetch()} isDisabled={access.isFetching}>
            <Button.Label>{t`Retry`}</Button.Label>
          </Button>
        </>
      ) : !modules.length ? (
        <Prose>{t`Turn on a health module in your profile to sync data.`}</Prose>
      ) : (
        <>
          <Prose>
            <Trans>
              Choose what to import now. Later syncs, including background sync, can read all
              enabled modules with phone access, including earlier grants. Manage modules and
              background sync in Settings.
            </Trans>
          </Prose>
          <Prose>
            {ios
              ? t`Apple Health keeps read permissions private. An empty result can also mean there are no new records.`
              : t`This import does not ask for background or extended history access.`}
          </Prose>
          {current ? (
            <Prose>
              {ios ? t`Previously requested · ${current}` : t`Current access · ${current}`}
            </Prose>
          ) : null}
          {modules.map((id) => (
            <CheckboxToggle
              key={id}
              label={labels(syncableTypes({ enabledModules: [id] }))}
              checked={chosen.includes(id)}
              onPress={() => {
                if (running.current) return;
                setAttempt(null);
                onReceipt(null);
                setSelected((previous) =>
                  previous.includes(id)
                    ? previous.filter((item) => item !== id)
                    : [...previous, id],
                );
              }}
            />
          ))}
          <Button
            isDisabled={!chosen.length || !!progress}
            onPress={() => void start()}
            testID="onboarding-connect-health"
          >
            <Button.Label>
              {progress
                ? t`Syncing…`
                : attempt?.outcome === "imported" && !attempt.partial
                  ? t`Sync now`
                  : attempt
                    ? t`Try again`
                    : ios
                      ? t`Continue to Apple Health`
                      : t`Review permissions and import`}
            </Button.Label>
          </Button>
        </>
      )}
      {counts && (
        <View className="gap-1" accessibilityLiveRegion="polite" accessibilityRole="alert">
          <Text className="font-sans text-sm font-semibold text-ink">
            {attempt ? t`Latest attempt` : t`Syncing…`}
          </Text>
          <Prose>
            <Trans>
              Imported records · {counts.imported}. Waiting batches · {counts.waitingBatches}.
              Rejected records · {counts.rejected}.
            </Trans>
          </Prose>
          {attempt && <Prose>{i18n._(OUTCOMES[attempt.outcome])}</Prose>}
          {attempt?.partial && <Prose>{t`Only some of the data you chose is available.`}</Prose>}
        </View>
      )}
      {lastTime && (
        <View className="gap-1">
          <Prose>{t`Last import · ${when(lastTime)}`}</Prose>
          {last && (
            <Details summary={t`View record`} key={last.syncedAt} testID="phone-import-record">
              <Text className="font-sans text-base font-semibold text-ink">{source}</Text>
              <Prose>{summary(last.reading)}</Prose>
            </Details>
          )}
        </View>
      )}
      {ios ? (
        <Prose>
          <Trans>
            To change read access, open Apple Health and select OpenValens under your profile.
          </Trans>
        </Prose>
      ) : (
        Platform.OS === "android" && (
          <>
            <Button
              variant="outline"
              isDisabled={!!progress}
              onPress={async () => {
                try {
                  const hc = await import("react-native-health-connect");
                  hc.openHealthConnectSettings();
                } catch {
                  setSettingsFailed(true);
                }
              }}
            >
              <Button.Label>{t`Open Health Connect settings`}</Button.Label>
            </Button>
            {settingsFailed && (
              <Prose>{t`Open Health Connect in your phone settings and check app permissions.`}</Prose>
            )}
          </>
        )
      )}
      {onManual && (
        <Button variant="ghost" isDisabled={!!progress} onPress={onManual}>
          <Button.Label>{t`Log manually`}</Button.Label>
        </Button>
      )}
    </Sheet>
  );
}
