import { offlineScope } from "@openvalens/api/presenters/offline";
import { saveSetupEntry } from "@openvalens/api/presenters/save-entry";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { INSIGHT_DELIVERY_COPY } from "@openvalens/api/presenters/insights";
import { logKindPermissionCheck, type LogKind } from "@openvalens/api/presenters/log-kinds";
import { defaultModulesForFocus, type PersonModule } from "@openvalens/api/presenters/modules";
import { newClientMutationId, deviceTimeZone } from "@openvalens/api/presenters/nutrition-diary";
import {
  firstLogKinds,
  canLogLab,
  FIRST_LOG_WATER_NOTE,
  phoneAppLink,
  turnsOnWater,
  type FirstLogKindId,
} from "@openvalens/api/presenters/onboarding";
import { buildQuickLogWrite, quickFormDefaults } from "@openvalens/api/presenters/quick-log";
import {
  buildSectionPatch,
  describeProfileSaveError,
  draftFromSnapshot,
  isAdultConfirmed,
  parseBirthYearInput,
  WELLNESS_CHOICE_LABELS,
  type WellnessProfileDraft,
} from "@openvalens/api/presenters/wellness-profile";
import {
  unavailableExplanation,
  WELLNESS_FIELD_COPY,
  WELLNESS_REGIONS,
  type FocusAnswer,
  type WellnessProfileSnapshot,
  type WellnessProfileUpdateInput,
} from "@openvalens/api/wellness-profile-contract";
import { Button } from "@openvalens/ui/components/button";
import { Skeleton } from "@openvalens/ui/components/skeleton";
import { Switch } from "@openvalens/ui/components/switch";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LabReportScanDialog,
  ScanLabReportButton,
  useLabReportScanProvider,
} from "@/components/lab-report-scan";
import { AddReadingForm } from "@/components/add-reading-form";
import { authClient } from "@/lib/auth-client";
import { labMarkerName } from "@openvalens/api/presenters/lab-marker-catalog";
import {
  receiptForRecord,
  type RecordResult,
  quickResult,
  stageResult,
  type FirstResult,
} from "@openvalens/api/presenters/first-result";
import { Watch, FlaskConical, BellRing } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { AiConsentSection } from "@/components/ai-consent-section";
import { AnalyticsConsentSection } from "@/components/analytics-consent-section";
import { LanguageSection } from "@/components/language-section";
import {
  ConnectBody,
  FirstLogCards,
  GoalBody,
  ModulesBody,
  StepFrame,
} from "@/components/onboarding/onboarding-steps";
import { ErrorState, InfoTip } from "@/components/page";
import { QuickForm } from "@/components/quick-log/quick-form";
import { SettingsGroup, SettingsRow } from "@/components/settings-rows";
import { AgeAndSexFields, answerValue, RadioGroup } from "@/components/wellness-profile-editor";
import { ENV } from "@/env";
import { freeTextGoalInput } from "@/utils/free-text-goal";
import { withBrowserTimeZone } from "@/utils/insight-time-zone";
import { client, orpc } from "@/utils/orpc";
import { useProductSettings } from "@/utils/product-settings";
import { devicePromptAvailable, dismissDevicePrompt } from "@/utils/registration-task";
import { serverAddress } from "@/utils/server-address";
import { enqueueSetupWrite, useOutboxStatus } from "@/utils/sync-engine";
import { useUpdateWellnessProfile } from "@/utils/wellness-profile";

/**
 * Onboarding (#444) — the screens behind the first run and the "Finish
 * setting up" items, each wired to the existing APIs and usable on its own:
 * the first run offers a task, and Settings opens each tool independently.
 */

/** Where a screen sits and what its buttons do. */
export type SetupStepProps = {
  /** "Step N of 2" in the first run; left out on a card item's screen. */
  progress?: { index: number; total: number; label: string };
  /** Called once the screen is answered or skipped. */
  onDone: () => void;
  onBack?: () => void;
  /** The main button's label (the first run says "Continue", a card item "Save"). */
  doneLabel?: MessageDescriptor;
};

const COPY = {
  save: msg`Save`,
  saved: msg`Saved: {what}`,
  savedOffline: msg`Saved on this device: {what}. It syncs when you are back online.`,
  connectFailed: msg`Could not start connecting. Try again.`,
};

/** Saves a partial profile update against the snapshot's revision; true when saved. */
function useProfileSave(snapshot: WellnessProfileSnapshot, userId: string, reload: () => unknown) {
  const update = useUpdateWellnessProfile(userId);
  const [error, setError] = useState<MessageDescriptor | null>(null);
  const save = async (patch: Omit<WellnessProfileUpdateInput, "expectedRevision">) => {
    setError(null);
    if (Object.keys(patch).length === 0) return true;
    try {
      await update.mutateAsync({ ...patch, expectedRevision: snapshot.revision });
      return true;
    } catch (e) {
      const described = describeProfileSaveError(e);
      if (described.kind === "conflict") await reload();
      setError(described.message);
      return false;
    }
  };
  return { save, error, setError, pending: update.isPending };
}

const changed = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

// ─── First log ─────────────────────────────────────────────────

/**
 * Weight, Water or Last night's sleep, through the quick-log forms and save
 * path (#440). Saving water turns plain water on.
 */
export function FirstLogStep({
  snapshot,
  progress,
  onDone,
  onBack,
  onConnect,
  finishing,
}: SetupStepProps & {
  snapshot: Pick<WellnessProfileSnapshot, "enabledModules">;
  onConnect?: (device: boolean) => void;
  finishing?: boolean;
}) {
  const [devicePrompt] = useState(() => !!progress && devicePromptAvailable());
  const { i18n } = useLingui();
  const titleId = useId();
  const queryClient = useQueryClient();
  const timeZone = useMemo(() => deviceTimeZone(), []);
  const me = useQuery(orpc.sharing.me.queryOptions({ input: {} }));
  const water = useQuery(orpc.plainWater.getPreferences.queryOptions({ input: {} }));
  const products = useProductSettings();
  const weightUnit = products.data?.units === "imperial" ? "lb" : "kg";
  const context = {
    enabledModules: snapshot.enabledModules,
    can: logKindPermissionCheck(me.data?.role),
  };
  const kinds = firstLogKinds(context);
  const { data: session } = authClient.useSession();
  const [lab, setLab] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const scanProvider = useLabReportScanProvider(!!progress && lab);
  const [saved, setSaved] = useState<RecordResult | null>(null);
  const scope = offlineScope(session);
  const outbox = useOutboxStatus();
  const firstRun = !!progress;
  const recovery = useQuery({
    ...orpc.quickLog.savedRecord.queryOptions({ input: { expectedScope: scope ?? "" } }),
    enabled: firstRun && !!scope,
    retry: 1,
  });
  const markers = useQuery({
    ...orpc.labs.latest.queryOptions({ input: { recentLimit: 10 } }),
    enabled: lab,
  });
  const finish = (result: FirstResult) => {
    stageResult(queryClient, session?.session, result);
    if (firstRun && result.kind === "record") setSaved(result);
    onDone();
  };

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
        queue: enqueueSetupWrite,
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
      toast.success(
        i18n._({ ...(result.queued ? COPY.savedOffline : COPY.saved), values: { what } }),
      );
      finish({ ...quickResult(kind.id, what, values, result.queued), ...result });
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const queued = outbox.firstPending;
  const resumed =
    firstRun && ((!kind && !lab) || saved?.queued) && recovery.data
      ? receiptForRecord(recovery.data, i18n)
      : null;
  const receipt = saved?.queued && resumed ? resumed : (saved ?? resumed);
  const local = receipt?.queued ?? queued;
  if (receipt || (firstRun && queued && !kind && !lab))
    return (
      <StepFrame
        titleId={titleId}
        progress={progress}
        title={
          local ? <Trans>Saved on this device. Waiting to sync.</Trans> : <Trans>Entry saved</Trans>
        }
        description={
          receipt
            ? [receipt.title, receipt.value, receipt.when].filter(Boolean).join(" · ")
            : undefined
        }
        busy={finishing}
        onContinue={() => {
          if (receipt) stageResult(queryClient, session?.session, receipt);
          onDone();
        }}
        continueLabel={<Trans>Go to Today</Trans>}
      />
    );
  if (firstRun && !kind && !lab && scope && (recovery.isLoading || !outbox.setupLoaded))
    return <Skeleton className="h-36 w-full rounded-3xl" />;
  if (firstRun && !kind && !lab && !recovery.data && (recovery.isError || recovery.isPaused)) {
    return (
      <StepFrame
        titleId={titleId}
        progress={progress}
        continueLabel={<Trans>Retry</Trans>}
        onSkip={onDone}
        skipLabel={<Trans>Explore Today</Trans>}
        title={<Trans>Could not check for a saved entry.</Trans>}
        onContinue={() => void recovery.refetch()}
      />
    );
  }
  if (lab)
    return (
      <StepFrame
        titleId={titleId}
        progress={progress}
        title={<Trans>Add a lab result</Trans>}
        onBack={() => setLab(false)}
      >
        {firstRun && scope && scanProvider.data?.available && markers.data && (
          <>
            <ScanLabReportButton onClick={() => setScanOpen(true)} />
            <LabReportScanDialog
              open={scanOpen}
              onOpenChange={setScanOpen}
              markers={markers.data}
              setup={{ scope, onSaved: finish }}
              onLogByHand={() => setScanOpen(false)}
              onSaved={() => {
                void markers.refetch();
                void recovery.refetch();
              }}
            />
          </>
        )}
        {markers.isPending ? (
          <Skeleton className="h-36 w-full rounded-3xl" />
        ) : markers.isError ? (
          <Button onClick={() => void markers.refetch()}>
            <Trans>Retry</Trans>
          </Button>
        ) : (
          <AddReadingForm
            firstRun={firstRun}
            markers={markers.data.map((marker) => ({
              ...marker,
              displayName: labMarkerName(i18n, marker),
            }))}
            onSaved={(result) => {
              void queryClient.invalidateQueries({ queryKey: orpc.labs.key() });
              finish(result);
            }}
          />
        )}
      </StepFrame>
    );
  return (
    <StepFrame
      titleId={titleId}
      progress={progress}
      title={
        kind ? (
          i18n._(kind.label)
        ) : progress ? (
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
        ) : progress ? (
          <Trans>Choose one task or explore Today. You can do the rest later.</Trans>
        ) : undefined
      }
      onSkip={progress && !kind ? () => finish({ kind: "explore" }) : undefined}
      skipLabel={<Trans>Explore Today</Trans>}
      onBack={kind ? undefined : onBack}
      busy={saving || finishing}
    >
      {!kind && (
        <div className="grid gap-3 sm:grid-cols-2">
          {onConnect && (
            <Button
              variant={devicePrompt ? "default" : "outline"}
              className="h-auto min-h-16 whitespace-normal"
              disabled={finishing}
              onClick={() => {
                dismissDevicePrompt();
                onConnect(devicePrompt);
              }}
            >
              <Watch />
              {devicePrompt ? (
                <Trans>Continue with your device</Trans>
              ) : (
                <Trans>Connect a watch, phone or account</Trans>
              )}
            </Button>
          )}
          {!me.isPending && canLogLab(context) && (
            <Button
              variant="outline"
              className="h-auto min-h-16 whitespace-normal"
              disabled={finishing}
              onClick={() => setLab(true)}
            >
              <FlaskConical />
              <Trans>Add a lab result</Trans>
            </Button>
          )}
        </div>
      )}
      {kind && parsed ? (
        <div className="rounded-3xl border border-rule bg-card">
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
            onBack={() => setKind(null)}
          />
        </div>
      ) : me.isPending ? (
        <Skeleton className="h-36 w-full rounded-3xl" />
      ) : (
        <FirstLogCards
          kinds={kinds}
          plainWaterEnabled={water.data?.enabled ?? null}
          disabled={saving || finishing}
          onPick={(next) => void open(next)}
        />
      )}
    </StepFrame>
  );
}

// ─── Connect ───────────────────────────────────────────────────

/** The web's "Connect": get the phone app (QR) and the operator's wearable accounts. */
export function ConnectStep({
  progress,
  onDone,
  onBack,
  doneLabel,
  device,
}: SetupStepProps & { device?: boolean }) {
  const { i18n } = useLingui();
  const titleId = useId();
  const [error, setError] = useState<MessageDescriptor | null>(null);
  const wearables = useQuery(orpc.wearables.list.queryOptions({ input: {} }));
  const connect = useMutation(
    orpc.wearables.connect.mutationOptions({
      onMutate: () => setError(null),
      // Full-page navigation: the vendor returns to Settings › Devices.
      onSuccess: ({ authorizationUrl }) => window.location.assign(authorizationUrl),
      onError: () => setError(COPY.connectFailed),
    }),
  );
  const server = serverAddress(ENV.VITE_SERVER_URL, window.location.origin);
  return (
    <StepFrame
      titleId={titleId}
      progress={progress}
      title={<Trans>Connect your data</Trans>}
      description={
        <Trans>Bring in what your phone and devices already record. You can do this later.</Trans>
      }
      skipLabel={
        progress ? <Trans>Explore Today</Trans> : doneLabel ? i18n._(doneLabel) : undefined
      }
      onSkip={onDone}
      backLabel={progress ? <Trans>Choose another task</Trans> : undefined}
      onBack={onBack}
      error={error ? i18n._(error) : undefined}
    >
      <ConnectBody
        retryAccounts={wearables.isError ? () => void wearables.refetch() : undefined}
        initialRoute={device ? "bluetooth" : null}
        phoneLink={phoneAppLink(server, i18n.locale)}
        serverUrl={server}
        providers={wearables.data?.providers ?? (wearables.isError ? [] : null)}
        busyProvider={connect.isPending ? (connect.variables?.provider ?? null) : null}
        onConnect={(provider) => connect.mutate({ provider })}
      />
    </StepFrame>
  );
}

// ─── Card items: modules, basics, goal, privacy ────────────────

type ProfileStepProps = SetupStepProps & {
  snapshot: WellnessProfileSnapshot;
  userId: string;
  reload: () => unknown;
};

/** Focus areas and the module cards; the cards follow the focus until touched. */
export function ModulesStep({
  snapshot,
  userId,
  reload,
  onDone,
  onBack,
  doneLabel,
}: ProfileStepProps) {
  const { i18n } = useLingui();
  const titleId = useId();
  const { save, error, pending } = useProfileSave(snapshot, userId, reload);
  const [focus, setFocus] = useState<FocusAnswer>(snapshot.focus);
  const [modules, setModules] = useState<PersonModule[]>(() =>
    snapshot.enabledModules !== null
      ? [...snapshot.enabledModules]
      : defaultModulesForFocus(snapshot.focus),
  );
  const touched = useRef(snapshot.enabledModules !== null);
  return (
    <StepFrame
      titleId={titleId}
      title={<Trans>What brings you here?</Trans>}
      description={<Trans>Pick any. We'll switch on the matching parts of the app.</Trans>}
      continueLabel={i18n._(doneLabel ?? COPY.save)}
      busy={pending}
      onContinue={() =>
        void save({
          ...(changed(focus, snapshot.focus) ? { focus } : {}),
          enabledModules: modules,
        }).then((ok) => ok && onDone())
      }
      onBack={onBack}
      error={error ? i18n._(error) : undefined}
    >
      <ModulesBody
        focus={focus}
        onFocusChange={(answer) => {
          setFocus(answer);
          if (!touched.current) setModules(defaultModulesForFocus(answer));
        }}
        modules={modules}
        onToggleModule={(module) => {
          touched.current = true;
          setModules((current) =>
            current.includes(module) ? current.filter((m) => m !== module) : [...current, module],
          );
        }}
      />
    </StepFrame>
  );
}

/** Region, and birth year and sex for adults; plus the language. */
export function BasicsStep({
  snapshot,
  userId,
  reload,
  onDone,
  onBack,
  doneLabel,
}: ProfileStepProps) {
  const { i18n } = useLingui();
  const titleId = useId();
  const { save, error, pending } = useProfileSave(snapshot, userId, reload);
  const [basics, setBasics] = useState<WellnessProfileDraft>(() => draftFromSnapshot(snapshot));
  const [birthYearText, setBirthYearText] = useState(() =>
    snapshot.birthYear.state === "recorded" ? String(snapshot.birthYear.value) : "",
  );
  const adult = isAdultConfirmed(snapshot);
  const birthYearInvalid = !parseBirthYearInput(birthYearText, new Date()).ok;

  const onSave = () => {
    const draft: WellnessProfileDraft = {
      ...basics,
      answers: { ...basics.answers, eligibility: snapshot.eligibility },
    };
    const region = buildSectionPatch(snapshot, draft, "region");
    const ageAndSex = adult ? buildSectionPatch(snapshot, draft, "ageAndSex") : null;
    const { expectedRevision: _r1, ...regionPatch } = region ?? { expectedRevision: 0 };
    const { expectedRevision: _r2, ...agePatch } = ageAndSex ?? { expectedRevision: 0 };
    void save({ ...regionPatch, ...agePatch }).then((ok) => ok && onDone());
  };

  return (
    <StepFrame
      titleId={titleId}
      title={<Trans>A few basics</Trans>}
      description={<Trans>Birth year and sex are optional.</Trans>}
      continueLabel={i18n._(doneLabel ?? COPY.save)}
      continueDisabled={birthYearInvalid}
      busy={pending}
      onContinue={onSave}
      onBack={onBack}
      error={error ? i18n._(error) : undefined}
    >
      <div className="grid gap-6">
        <fieldset className="grid min-w-0 gap-2">
          <legend className="mb-2 flex items-center gap-1.5 font-display font-medium text-ink">
            {WELLNESS_FIELD_COPY.region.question}
            <InfoTip>
              <p>{WELLNESS_FIELD_COPY.region.purpose}</p>
              <p>{WELLNESS_FIELD_COPY.region.limits}</p>
            </InfoTip>
          </legend>
          <RadioGroup
            name="onboarding-region"
            value={answerValue(basics.answers.region)}
            options={[
              ...WELLNESS_REGIONS.map((value) => ({
                value,
                label: i18n._(WELLNESS_CHOICE_LABELS.region[value]),
              })),
              { value: "declined", label: i18n._(WELLNESS_CHOICE_LABELS.decline) },
            ]}
            onChange={(value) =>
              setBasics({
                ...basics,
                answers: {
                  ...basics.answers,
                  region:
                    value === "declined"
                      ? { state: "declined" }
                      : { state: "recorded", value: value as (typeof WELLNESS_REGIONS)[number] },
                },
              })
            }
          />
        </fieldset>
        {adult ? (
          <AgeAndSexFields
            draft={basics}
            onDraftChange={setBasics}
            birthYearText={birthYearText}
            onBirthYearTextChange={setBirthYearText}
            now={new Date()}
          />
        ) : (
          <p className="max-w-[65ch] text-sm text-ink-3">
            {unavailableExplanation("adult_confirmation_required")}{" "}
            <Trans>Age and sex are only used by adult features, so they are not asked here.</Trans>
          </p>
        )}
        <LanguageSection />
      </div>
    </StepFrame>
  );
}

/** One goal in the person's own words, saved to Goals. */
export function GoalStep({
  onDone,
  onBack,
  doneLabel,
  goalCount,
}: SetupStepProps & { goalCount: number }) {
  const { i18n } = useLingui();
  const titleId = useId();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [error, setError] = useState<MessageDescriptor | null>(null);
  // Use the same personal goals as the Goals page.
  const addGoal = useMutation(
    orpc.goals.create.mutationOptions({
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: orpc.goals.key() }),
    }),
  );
  const onSave = () => {
    const trimmed = title.trim();
    if (!trimmed) return onDone();
    setError(null);
    addGoal.mutate(freeTextGoalInput(trimmed), {
      onSuccess: onDone,
      onError: (e) => setError(describeProfileSaveError(e).message),
    });
  };
  return (
    <StepFrame
      titleId={titleId}
      title={<Trans>One goal (optional)</Trans>}
      description={<Trans>Something to work toward, in your own words.</Trans>}
      continueLabel={i18n._(doneLabel ?? COPY.save)}
      busy={addGoal.isPending}
      onContinue={onSave}
      onBack={onBack}
      error={error ? i18n._(error) : undefined}
    >
      <GoalBody title={title} onTitleChange={setTitle} existingGoals={goalCount} />
    </StepFrame>
  );
}

/** AI, daily reminders and usage analytics: the existing switches. Analytics starts on in Cloud. */
export function PrivacyStep({ onDone, onBack, doneLabel }: SetupStepProps) {
  const { i18n } = useLingui();
  const titleId = useId();
  return (
    <StepFrame
      titleId={titleId}
      title={<Trans>Your privacy choices</Trans>}
      description={
        <Trans>
          Change these now or later in Settings. Your records stay on your server either way.
        </Trans>
      }
      continueLabel={doneLabel ? i18n._(doneLabel) : <Trans>Done</Trans>}
      onContinue={onDone}
      onBack={onBack}
    >
      <div className="grid gap-8">
        <AiConsentSection />
        <DailyRemindersSwitch />
        <AnalyticsConsentSection />
      </div>
    </StepFrame>
  );
}

/** Daily reminders by email: the existing switch, copy and mutation from Settings. */
function DailyRemindersSwitch() {
  const queryClient = useQueryClient();
  const { t, i18n } = useLingui();
  const preferences = useQuery(orpc.insights.preferences.get.queryOptions({ input: {} }));
  const update = useMutation(
    orpc.insights.preferences.update.mutationOptions({
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: orpc.insights.key() }),
    }),
  );
  if (preferences.isPending) return <Skeleton className="h-16 w-full rounded-3xl" />;
  if (preferences.isError || !preferences.data) {
    return (
      <ErrorState
        title={<Trans>Could not load your notification settings.</Trans>}
        action={
          <Button variant="outline" onClick={() => void preferences.refetch()}>
            <Trans>Retry</Trans>
          </Button>
        }
      />
    );
  }
  const data = preferences.data;
  return (
    <section className="grid gap-3">
      <h2 className="text-xl leading-tight text-ink">
        {i18n._(INSIGHT_DELIVERY_COPY.dailyRemindersTitle)}
      </h2>
      <SettingsGroup>
        <SettingsRow
          icon={BellRing}
          htmlFor="onboarding-daily-reminder-email"
          label={i18n._(INSIGHT_DELIVERY_COPY.dailyRemindersEmail)}
          info={
            <>
              <p>{i18n._(INSIGHT_DELIVERY_COPY.dailyRemindersEmailNote)}</p>
              <p>{i18n._(INSIGHT_DELIVERY_COPY.dailyRemindersTelegram)}</p>
            </>
          }
          description={
            data.emailAvailable ? undefined : i18n._(INSIGHT_DELIVERY_COPY.emailUnavailable)
          }
        >
          {data.emailAvailable ? (
            <Switch
              id="onboarding-daily-reminder-email"
              checked={data.dailyReminders.email}
              disabled={update.isPending}
              onCheckedChange={(email) =>
                update.mutate(
                  withBrowserTimeZone(
                    data,
                    { dailyReminders: { email } },
                    Intl.DateTimeFormat().resolvedOptions().timeZone,
                  ),
                )
              }
            />
          ) : null}
        </SettingsRow>
      </SettingsGroup>
      {update.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {t`Could not update notification settings.`}
        </p>
      ) : null}
    </section>
  );
}
