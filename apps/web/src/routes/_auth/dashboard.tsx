import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { formatSteps, summarizeDailyActivity } from "@openvalens/api/presenters/activity";
import { formatKg, formatKgDelta, summarizeDailyWeights } from "@openvalens/api/presenters/body";
import { deviceTimeZone } from "@openvalens/api/presenters/nutrition-diary";
import { kgToLb } from "@openvalens/api/presenters/product-formatting";
import { COCKPIT_SLEEP_WINDOW_DAYS } from "@openvalens/api/presenters/cockpit";
import {
  formatSleepDuration,
  sleepStatusLabel,
  sleepStatusTone,
} from "@openvalens/api/presenters/sleep";
import { formatBpm } from "@openvalens/api/presenters/vitals";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@openvalens/ui/components/chart";
import { Skeleton } from "@openvalens/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { Footprints, HeartPulse, Moon, Scale, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { InsightsSection, ReadinessSummary } from "@/components/insights-section";
import { ErrorState, Figure, Page, PageHeader, Section, StatTile } from "@/components/page";
import { ProductSettingsStatus } from "@/components/product-settings-status";
import { TodaySoFar } from "@/components/today-so-far";
import { OnboardingStudy } from "@/components/onboarding/study";
import { FirstResultCard, useTodayRecord } from "@/components/onboarding/finish-setup-card";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";
import { friendlyDate, pillTone } from "@/utils/friendly";
import { useEnabledModules } from "@/utils/modules";
import { dayMs, restingHeartRateTile, weightAxisTicks } from "@/utils/dashboard";
import { needsWelcomeRedirect } from "@/utils/onboarding-data";
import { useProductSettings } from "@/utils/product-settings";

export const Route = createFileRoute("/_auth/dashboard")({
  component: DashboardPage,
  // Onboarding (#444): a new account lands on /welcome once; someone who left
  // before the age check and consent goes back there.
  beforeLoad: async ({ context }) => {
    if (await needsWelcomeRedirect(context.queryClient, context.session?.user?.id)) {
      throw redirect({ to: "/welcome" });
    }
  },
});

// The dashboard's chart reads the same 90-day window the Body screen does.
const WEIGHT_TREND_DAYS = 90;
// Two tiles a row on a phone, so all four figures sit above the fold.
const TILE = "max-sm:gap-2 max-sm:p-4";
// Resting heart rate: the latest day in this window, and its own usual.
const HEART_WINDOW_DAYS = 14;

function greeting(hour: number) {
  if (hour < 12) return msg`Good morning`;
  if (hour < 18) return msg`Good afternoon`;
  return msg`Good evening`;
}

function DashboardPage() {
  const { isEnabled } = useEnabledModules();
  const record = useTodayRecord();
  const hideEmptySections = record.isSuccess && record.data?.hasRecords === false;
  const weight = useQuery(
    orpc.body.displayWeights.queryOptions({
      input: { limit: WEIGHT_TREND_DAYS, timeZone: deviceTimeZone() },
    }),
  );
  const sleep = useQuery(
    orpc.sleep.summary.queryOptions({ input: { days: COCKPIT_SLEEP_WINDOW_DAYS } }),
  );
  const activity = useQuery(orpc.activity.dailyTotals.queryOptions({ input: { days: 30 } }));
  const vitals = useQuery(orpc.vitals.daily.queryOptions({ input: { days: HEART_WINDOW_DAYS } }));
  const settingsQuery = useProductSettings();
  const settings = settingsQuery.data;
  const { data: session } = authClient.useSession();
  const { t, i18n } = useLingui();
  // Onboarding stage 1: tiles of hidden modules are left out (all show until
  // the person chooses, or while the profile loads).

  const isPending = weight.isPending || sleep.isPending || activity.isPending || vitals.isPending;
  const isError = weight.isError || sleep.isError || activity.isError || vitals.isError;

  const weights = weight.data ?? [];
  const weightRow = weights[0];
  const weightSummary = summarizeDailyWeights(weights);
  const sleepRow = sleep.data?.lastNight;
  const lastActivity = activity.data?.at(-1);
  const activityRow = lastActivity?.steps != null ? lastActivity : undefined;
  // "Usual" steps: the same seven-day average the Activity screen shows.
  const usualSteps = activity.data
    ? summarizeDailyActivity(activity.data).sevenDayAverageSteps || null
    : null;
  const vitalsRow = vitals.data?.at(-1);
  const resting = restingHeartRateTile(vitals.data ?? []);

  const now = new Date();
  const firstName = session?.user?.name?.trim().split(/\s+/)[0];
  const hello = i18n._(greeting(now.getHours()));
  const today = new Intl.DateTimeFormat(i18n.locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  return (
    <Page>
      <PageHeader title={firstName ? `${hello}, ${firstName}` : hello} description={today} />

      <FirstResultCard today={record} />

      {/* dashboard#12: what today holds so far, with "Log…" and the full timeline. */}
      <TodaySoFar isEnabled={isEnabled} imperial={settings?.units === "imperial"} />

      <ProductSettingsStatus />
      {session && record.isSuccess && record.data && (
        <OnboardingStudy
          email={session.user.email}
          scope={JSON.stringify([session.session.id, session.session.activeOrganizationId])}
          hasRecords={record.data.hasRecords}
          synced={!!record.data.latest}
        />
      )}

      {/* The one dominant tier (#dashboard-0): today's figures and readiness. */}
      {isPending ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-40 w-full rounded-3xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title={<Trans>Could not load your data.</Trans>}
          description={<Trans>Check your connection, then reload the page.</Trans>}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {isEnabled("sleep") && sleepRow ? (
              <StatTile
                className={TILE}
                icon={Moon}
                tone="sleep"
                label={<Trans>Sleep</Trans>}
                to="/records/sleep"
                value={sleepRow ? formatSleepDuration(sleepRow.asleepMinutes) : "—"}
                meter={
                  sleepRow && sleepRow.targetMinutes
                    ? { value: sleepRow.asleepMinutes / sleepRow.targetMinutes }
                    : undefined
                }
                status={
                  sleepRow
                    ? {
                        label: i18n._(sleepStatusLabel(sleepRow.status)),
                        tone: pillTone(sleepStatusTone(sleepRow.status)),
                      }
                    : undefined
                }
                note={sleepRow ? undefined : t`No reading yet`}
              />
            ) : null}
            {isEnabled("activity") && activityRow ? (
              <StatTile
                className={TILE}
                icon={Footprints}
                tone="steps"
                label={<Trans>Steps</Trans>}
                to="/records/activity"
                value={activityRow ? formatSteps(activityRow.steps ?? 0) : "—"}
                meter={
                  activityRow && usualSteps
                    ? { value: (activityRow.steps ?? 0) / usualSteps }
                    : undefined
                }
                note={
                  activityRow
                    ? usualSteps
                      ? t`Your usual: ${formatSteps(Math.round(usualSteps))}`
                      : friendlyDate(i18n, activityRow.date)
                    : t`No activity logged`
                }
              />
            ) : null}
            {isEnabled("heart") && (resting.latest || vitalsRow?.heartRate.avgBpm != null) ? (
              resting.latest ? (
                // Resting heart rate, the figure people follow (#dashboard-10).
                <StatTile
                  className={TILE}
                  icon={HeartPulse}
                  tone="heart"
                  label={<Trans>Resting heart rate</Trans>}
                  to="/records/vitals"
                  value={formatBpm(resting.latest.bpm)}
                  note={
                    resting.usualBpm !== null
                      ? t`Your usual: ${formatBpm(resting.usualBpm)}`
                      : friendlyDate(i18n, resting.latest.date)
                  }
                />
              ) : (
                <StatTile
                  className={TILE}
                  icon={HeartPulse}
                  tone="heart"
                  label={<Trans>Heart rate</Trans>}
                  to="/records/vitals"
                  value={
                    vitalsRow && vitalsRow.heartRate.avgBpm !== null
                      ? formatBpm(vitalsRow.heartRate.avgBpm)
                      : "—"
                  }
                  note={
                    vitalsRow && vitalsRow.heartRate.avgBpm !== null
                      ? t`Average, ${friendlyDate(i18n, vitalsRow.date)}`
                      : t`No reading yet`
                  }
                />
              )
            ) : null}
            {isEnabled("body") && weightRow ? (
              <StatTile
                className={TILE}
                icon={Scale}
                tone="weight"
                label={<Trans>Weight</Trans>}
                to="/body"
                value={weightRow ? formatKg(weightRow.weightKg, settings) : "—"}
                note={
                  weightSummary.change30d !== null
                    ? t`${formatKgDelta(i18n, weightSummary.change30d, settings)} in 30 days`
                    : weightRow
                      ? friendlyDate(i18n, weightRow.date)
                      : t`No reading yet`
                }
              />
            ) : null}
          </div>
        </>
      )}
      {!hideEmptySections && <ReadinessSummary />}

      {!isPending && !isError && isEnabled("body") && weights.length > 1 ? (
        <WeightTrend
          rows={weights}
          settings={settings}
          emptyLabel={t`No weight logged in the last ${WEIGHT_TREND_DAYS} days.`}
        />
      ) : null}

      {!hideEmptySections && <InsightsSection />}
    </Page>
  );
}

type WeightRow = Parameters<typeof summarizeDailyWeights>[0][number];
type Settings = Parameters<typeof formatKg>[1];

function weightAxisFormatter(value: number, settings: Settings): string {
  if (settings?.units === "imperial") return Math.round(kgToLb(value)).toString();
  return value.toFixed(0);
}

/** One chart, set large: the weight series over the window, with its change. */
function WeightTrend({
  rows,
  settings,
  emptyLabel,
}: {
  rows: readonly WeightRow[];
  settings: Settings;
  emptyLabel: string;
}) {
  const { t, i18n } = useLingui();
  const summary = summarizeDailyWeights(rows);
  // A time axis, so the gap between ticks reads as time even with missed days.
  const series = summary.series.map((point) => ({ ...point, day: dayMs(point.date) }));
  const ticks =
    summary.series.length > 0
      ? weightAxisTicks(summary.series[0]!.date, summary.series.at(-1)!.date).map(dayMs)
      : [];
  const dayLabel = (ms: number) => friendlyDate(i18n, new Date(ms).toISOString().slice(0, 10));
  const unit = settings?.units === "imperial" ? "lb" : "kg";
  const config: ChartConfig = {
    weightKg: { label: t`Weight (${unit})`, color: "var(--tone-weight)" },
  };

  return (
    <Section
      icon={TrendingUp}
      tone="weight"
      title={<Trans>Weight, last {WEIGHT_TREND_DAYS} days</Trans>}
    >
      <div className="sheet grid gap-5 p-5">
        {summary.latest ? (
          <>
            <dl className="grid grid-cols-3 divide-x divide-rule">
              <Figure
                className="pr-4"
                label={friendlyDate(i18n, summary.latest.date)}
                value={formatKg(summary.latest.weightKg, settings)}
              />
              <Figure
                className="px-4"
                label={<Trans>7 days</Trans>}
                value={
                  summary.change7d === null ? "—" : formatKgDelta(i18n, summary.change7d, settings)
                }
              />
              <Figure
                className="pl-4"
                label={<Trans>30 days</Trans>}
                value={
                  summary.change30d === null
                    ? "—"
                    : formatKgDelta(i18n, summary.change30d, settings)
                }
              />
            </dl>
            <ChartContainer config={config} className="aspect-auto h-56 w-full">
              <AreaChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--tone-weight)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--tone-weight)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--rule)" strokeDasharray="4 6" />
                <XAxis
                  dataKey="day"
                  type="number"
                  scale="time"
                  domain={["dataMin", "dataMax"]}
                  tickLine={false}
                  axisLine={false}
                  ticks={ticks}
                  minTickGap={16}
                  tickFormatter={(value: number) => dayLabel(value)}
                />
                <YAxis
                  domain={["dataMin - 1", "dataMax + 1"]}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  tickCount={4}
                  tickFormatter={(value: number) => weightAxisFormatter(value, settings)}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload) => {
                        const day = payload?.[0]?.payload?.day;
                        return typeof day === "number" ? dayLabel(day) : null;
                      }}
                      formatter={(value) => [formatKg(value as number, settings), t`Weight`]}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="weightKg"
                  stroke="var(--color-weightKg)"
                  strokeWidth={3}
                  fill="url(#weight-fill)"
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
          </>
        ) : (
          <div className="grid justify-items-start gap-2 py-4">
            <p className="text-ink-2">{emptyLabel}</p>
            <Link
              to="/body"
              className="font-display text-sm font-medium text-ink underline decoration-signal underline-offset-[0.15em]"
            >
              <Trans>Add a weight</Trans>
            </Link>
          </div>
        )}
      </div>
    </Section>
  );
}
