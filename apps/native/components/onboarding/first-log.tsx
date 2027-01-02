import { offlineScope } from "@openvalens/api/presenters/offline";
import { saveSetupEntry } from "@openvalens/api/presenters/save-entry";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import {
  receiptForRecord,
  type RecordResult,
  quickResult,
  stageResult,
  type FirstResult,
} from "@openvalens/api/presenters/first-result";
import { logKindPermissionCheck, type LogKind } from "@openvalens/api/presenters/log-kinds";
import { deviceTimeZone, newClientMutationId } from "@openvalens/api/presenters/nutrition-diary";
import {
  FIRST_LOG_CARD_COPY,
  FIRST_LOG_WATER_NOTE,
  firstLogKinds,
  canLogLab,
  turnsOnWater,
  type FirstLogKindId,
} from "@openvalens/api/presenters/onboarding";
import { buildQuickLogWrite, quickFormDefaults } from "@openvalens/api/presenters/quick-log";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useToast } from "heroui-native";
import {
  BedDouble,
  Droplet,
  Scale,
  Watch,
  FlaskConical,
  type LucideIcon,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { BackHandler, Pressable, Text, View } from "react-native";

import { authClient } from "@/lib/auth-client";
import { LabResultForm } from "@/app/log-lab-result";
import { ListCard, Sheet, ToneIcon, type Tone } from "@/components/bloom";
import { QuickForm } from "@/components/quick-log/quick-form";
import { tryEnqueueMetric, useOutboxStatus } from "@/lib/offline/sync";
import { usePlainWaterOutbox } from "@/lib/plain-water/sync";
import { client, orpc } from "@/utils/orpc";

import type { OnboardingProfileFlow, StepNav } from "./flow";
import { openFirstRun, StepFrame, OnboardingLoading } from "./flow";

const CARD_ICON: Record<FirstLogKindId, { icon: LucideIcon; tone: Tone }> = {
  weight: { icon: Scale, tone: "weight" },
  water: { icon: Droplet, tone: "water" },
  sleep: { icon: BedDouble, tone: "sleep" },
};

const COPY = {
  saved: msg`Saved: {what}`,
  savedOffline: msg`Saved on this device: {what}. It syncs when you are back online.`,
};

/** One task, using the same write paths as the regular forms. */
export function FirstLogStep({
  flow,
  nav,
}: {
  flow: OnboardingProfileFlow & {
    snapshot: NonNullable<OnboardingProfileFlow["snapshot"]>;
  };
  nav: StepNav;
}) {
  const { t, i18n } = useLingui();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const timeZone = useMemo(() => deviceTimeZone(), []);
  const me = useQuery(orpc.sharing.me.queryOptions({ input: {} }));
  const water = useQuery(orpc.plainWater.getPreferences.queryOptions({ input: {} }));
  const waterOutbox = usePlainWaterOutbox();
  const products = useQuery(orpc.adminSettings.productSettings.queryOptions({ input: {} }));
  const weightUnit = products.data?.units === "imperial" ? "lb" : "kg";
  const context = {
    enabledModules: flow.snapshot.enabledModules,
    can: logKindPermissionCheck(me.data?.role),
  };
  const kinds = firstLogKinds(context);
  const { data: session } = authClient.useSession();
  const [lab, setLab] = useState(false);
  const [saved, setSaved] = useState<RecordResult | null>(null);
  const scope = offlineScope(session);
  const outbox = useOutboxStatus();
  const firstRun = !!nav.step;
  const recovery = useQuery({
    ...orpc.quickLog.savedRecord.queryOptions({ input: { expectedScope: scope ?? "" } }),
    enabled: firstRun && !!scope,
    retry: 1,
  });
  const finish = (result: FirstResult) => {
    stageResult(queryClient, session?.session, result);
    if (firstRun && result.kind === "record") setSaved(result);
    nav.onDone();
  };
  useFocusEffect(
    useCallback(() => {
      if (!lab || saved) return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        setLab(false);
        return true;
      });
      return () => sub.remove();
    }, [lab, saved]),
  );

  const [kind, setKind] = useState<LogKind<FirstLogKindId> | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [mutationId, setMutationId] = useState(newClientMutationId);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const open = (next: LogKind<FirstLogKindId>) => {
    setValues(quickFormDefaults(next, new Date(), { weightUnit }));
    setShowErrors(false);
    setFailed(false);
    setMutationId(newClientMutationId());
    setKind(next);
  };

  const parsed = kind
    ? buildQuickLogWrite(kind, values, {
        timeZone,
        locale: i18n.locale,
        // One id per open form, so a retried save cannot log twice.
        newId: () => mutationId,
      })
    : null;

  const submit = async () => {
    if (!kind || !parsed || saving) return;
    if (!parsed.ok) {
      setShowErrors(true);
      return;
    }
    setSaving(true);
    setFailed(false);
    try {
      if (!scope) throw new Error("Missing session");
      const result = await saveSetupEntry(parsed.write, {
        api: client,
        scope,
        firstRun,
        id: mutationId,
        enableLogging: turnsOnWater(kind.id, water.data?.enabled),
        queue: (write) =>
          write.type === "water"
            ? !!waterOutbox.enqueue({ kind: "add", input: write.input })
            : tryEnqueueMetric(write.input),
      });
      for (const key of [
        orpc.quickLog.key(),
        orpc.healthRecord.key(),
        orpc.body.key(),
        orpc.sleep.key(),
        orpc.plainWater.key(),
      ])
        void queryClient.invalidateQueries({ queryKey: key });
      const what = i18n._(kind.label);
      if (!nav.step || result.queued)
        toast.show({
          variant: "success",
          label: i18n._({ ...(result.queued ? COPY.savedOffline : COPY.saved), values: { what } }),
        });
      finish({ ...quickResult(kind.id, what, values, result.queued), ...result });
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  // Once the entry exists, a retry can only repeat the setup write.
  const queued =
    outbox.firstPending || waterOutbox.items.some((item) => item.id.startsWith("first-"));
  const resumed =
    firstRun && ((!kind && !lab) || saved?.queued) && recovery.data
      ? receiptForRecord(recovery.data, i18n)
      : null;
  const receipt = saved?.queued && resumed ? resumed : (saved ?? resumed);
  const local = receipt?.queued ?? queued;
  if (receipt || (firstRun && queued && !kind && !lab))
    return (
      <StepFrame
        step={nav.step}
        title={
          local ? <Trans>Saved on this device. Waiting to sync.</Trans> : <Trans>Entry saved</Trans>
        }
        description={
          receipt
            ? [receipt.title, receipt.value, receipt.when].filter(Boolean).join(" · ")
            : undefined
        }
        busy={flow.saving}
        error={flow.error}
        onContinue={() => {
          if (receipt) stageResult(queryClient, session?.session, receipt);
          nav.onDone();
        }}
        continueLabel={t`Go to Today`}
      />
    );
  if (firstRun && !kind && !lab && scope && recovery.isLoading) return <OnboardingLoading />;
  if (firstRun && !kind && !lab && !recovery.data && (recovery.isError || recovery.isPaused)) {
    return (
      <StepFrame
        step={nav.step}
        continueLabel={t`Retry`}
        onSkip={nav.onSkip}
        title={<Trans>Could not check for a saved entry.</Trans>}
        onContinue={() => void recovery.refetch()}
      />
    );
  }
  if (lab)
    return <LabResultForm firstRun={firstRun} close={() => setLab(false)} onSaved={finish} />;
  return (
    <StepFrame
      step={nav.step}
      title={
        kind ? (
          i18n._(kind.label)
        ) : nav.step ? (
          <Trans>What would you like to do first?</Trans>
        ) : (
          <Trans>Add a record</Trans>
        )
      }
      description={
        kind ? (
          turnsOnWater(kind.id, water.data?.enabled) ? (
            i18n._(FIRST_LOG_WATER_NOTE)
          ) : undefined
        ) : nav.step ? (
          <Trans>Choose one task or explore Today. You can do the rest later.</Trans>
        ) : undefined
      }
      continueLabel={t`Save`}
      onContinue={kind ? () => void submit() : undefined}
      busy={saving || flow.saving}
      error={flow.error}
      onSkip={
        kind || !nav.onSkip
          ? undefined
          : () => {
              stageResult(queryClient, session?.session, { kind: "explore" });
              nav.onSkip?.();
            }
      }
      onBack={kind ? () => setKind(null) : nav.onBack}
    >
      {!kind && nav.step && (
        <ListCard
          icon={Watch}
          tone="signal"
          title={t`Connect a watch, phone or account`}
          subtitle={t`Find your device or choose what to sync.`}
          testID="first-task-connect"
          onPress={() => openFirstRun("connect")}
        />
      )}
      {!kind && !me.isPending && canLogLab(context) && (
        <ListCard
          icon={FlaskConical}
          tone="sleep"
          title={t`Add a lab result`}
          subtitle={t`Enter a marker, value and unit from your report.`}
          testID="first-task-lab"
          onPress={() => setLab(true)}
        />
      )}
      {kind && parsed ? (
        <Sheet className="gap-5 p-4">
          {/* The picker's form; Save is the screen's own button at the bottom. */}
          <QuickForm
            kind={kind}
            values={values}
            errors={parsed.ok ? [] : parsed.errors}
            showErrors={showErrors}
            supplements={null}
            pending={saving}
            failed={failed}
            onChange={(id, value) => setValues((current) => ({ ...current, [id]: value }))}
            onSubmit={() => void submit()}
            showSave={false}
          />
        </Sheet>
      ) : me.isPending ? (
        <Sheet className="h-36" />
      ) : kinds.length === 0 && !canLogLab(context) ? (
        <Sheet>
          <Text className="font-sans text-sm leading-relaxed text-ink-2">
            <Trans>
              Your role in this workspace can't add entries. You can still look around and connect
              your data.
            </Trans>
          </Text>
        </Sheet>
      ) : (
        <View className="gap-3" accessibilityLabel={t`What to log`}>
          {kinds.map((card) => (
            <Pressable
              key={card.id}
              onPress={() => void open(card)}
              disabled={saving}
              accessibilityRole="button"
              testID={`first-log-${card.id}`}
              className="active:opacity-80"
            >
              <Sheet className="min-h-24 flex-row items-center gap-4 p-5">
                <ToneIcon icon={CARD_ICON[card.id].icon} tone={CARD_ICON[card.id].tone} />
                <View className="min-w-0 flex-1 gap-1">
                  <Text className="font-display text-lg font-semibold text-ink">
                    {i18n._(FIRST_LOG_CARD_COPY[card.id])}
                  </Text>
                  {turnsOnWater(card.id, water.data?.enabled ?? null) ? (
                    <Text className="font-sans text-sm text-ink-3">
                      {i18n._(FIRST_LOG_WATER_NOTE)}
                    </Text>
                  ) : null}
                </View>
              </Sheet>
            </Pressable>
          ))}
        </View>
      )}
    </StepFrame>
  );
}
