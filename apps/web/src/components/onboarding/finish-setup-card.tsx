import { RecordReceipt } from "@/components/onboarding/saved-record";
import { Trans, useLingui } from "@lingui/react/macro";
import { todaySyncLabel } from "@openvalens/api/presenters/timeline";
import {
  offerFirstRecord,
  takeResult,
  type FirstResult,
} from "@openvalens/api/presenters/first-result";
import { SETUP_ITEMS, SETUP_ITEM_COPY } from "@openvalens/api/presenters/onboarding";
import { Button } from "@openvalens/ui/components/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { SetupItemLink } from "@/components/onboarding/onboarding-steps";
import { accessStateQueryOptions } from "@/components/access-banner";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";
import { useOutboxStatus } from "@/utils/sync-engine";
import { useWellnessProfile, useUpdateWellnessProfile } from "@/utils/wellness-profile";

// These mounted dashboard queries display the records that replaced the empty state.
const todaySummaries = [
  orpc.body.displayWeights.key(),
  orpc.sleep.summary.key(),
  orpc.activity.dailyTotals.key(),
  orpc.vitals.daily.key(),
  orpc.timeline.dayTotals.key(),
  orpc.plainWater.getDay.key(),
];

export function useTodayRecord() {
  const client = useQueryClient();
  const { data } = authClient.useSession();
  const session = data?.session;
  const outbox = useOutboxStatus();
  const today = useQuery({
    ...orpc.timeline.today.queryOptions({ input: {} }),
    queryKey: [...orpc.timeline.today.key(), session?.id, session?.activeOrganizationId],
    enabled: !!session && outbox.state === "online",
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
  });
  const { refetch } = today;
  useEffect(() => {
    if (!session || outbox.state !== "online") return;
    // Returning from another window need not fire a visibility change. Keep
    // requests already started by the browser's visibility handler.
    const refresh = () => {
      void refetch({ cancelRefetch: false });
      for (const queryKey of todaySummaries) {
        void client.refetchQueries({ queryKey, type: "active" }, { cancelRefetch: false });
      }
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [client, refetch, session, outbox.state]);
  return today;
}

export function FirstResultCard({ today }: { today: ReturnType<typeof useTodayRecord> }) {
  const access = useQuery(accessStateQueryOptions());
  const { i18n } = useLingui();
  const profile = useWellnessProfile();
  const update = useUpdateWellnessProfile(profile.userId);
  const outbox = useOutboxStatus();
  const client = useQueryClient();
  const { data } = authClient.useSession();
  const session = data?.session;
  const [receipt, setResult] = useState<{
    value: FirstResult;
    session: string;
    org?: string | null;
  } | null>(null);
  const staged =
    session && session.id === receipt?.session && session.activeOrganizationId === receipt.org
      ? receipt.value
      : null;
  useEffect(() => {
    const next = takeResult(client, session);
    if (next && session)
      setResult({ value: next, session: session.id, org: session.activeOrganizationId });
  }, [client, session]);
  const result =
    staged?.kind === "record"
      ? staged
      : access.isSuccess &&
          access.data.level === "full" &&
          !access.data.demo &&
          today.data?.mayAdd &&
          profile.isSuccess &&
          offerFirstRecord(profile.data.setupStatus, today, outbox)
        ? { kind: "explore" as const }
        : null;
  if (!result) {
    const latest = today.isSuccess && today.data?.latest && todaySyncLabel(today.data.latest, i18n);
    return latest ? (
      <section aria-live="polite" className="sheet flex flex-wrap items-center gap-4 p-5">
        <div className="mr-auto grid gap-1">
          <p className="text-sm text-ink-2">
            {latest.source} · {latest.time}
          </p>
          <h2 className="font-display text-xl font-medium">{latest.title}</h2>
        </div>
        <Link to="/records/timeline" className="font-medium underline">
          <Trans>View timeline</Trans>
        </Link>
      </section>
    ) : null;
  }
  const dismiss = () => {
    if (result.kind === "explore" && profile.data) {
      update.mutate(
        { expectedRevision: profile.data.revision, setupStatus: "skipped" },
        { onError: () => void profile.refetch() },
      );
    } else setResult(null);
  };
  return (
    <section
      aria-live="polite"
      className="flex flex-wrap items-center gap-4 rounded-3xl border border-rule bg-card p-5"
    >
      {result.kind === "explore" ? (
        <>
          <h2 className="mr-auto font-display text-xl font-medium">
            <Trans>Add your first record</Trans>
          </h2>
          <Link to="/setup/$item" params={{ item: "first_log" }} className="font-medium underline">
            <Trans>Add a record</Trans>
          </Link>
          <Link to="/setup/$item" params={{ item: "connect" }} className="font-medium underline">
            <Trans>Connect a device</Trans>
          </Link>
        </>
      ) : (
        <RecordReceipt result={result} />
      )}
      {update.isError && (
        <p role="alert">
          <Trans>Could not save. Try again.</Trans>
        </p>
      )}
      <Button variant="ghost" disabled={update.isPending} onClick={dismiss}>
        <Trans>Dismiss</Trans>
      </Button>
    </section>
  );
}

export function SetupCardSetting() {
  const { i18n } = useLingui();
  return (
    <details className="rounded-2xl border border-rule p-4">
      <summary className="cursor-pointer font-medium">
        <Trans>Setup</Trans>
      </summary>
      {SETUP_ITEMS.map((item) => (
        <SetupItemLink
          key={item}
          item={item}
          title={i18n._(SETUP_ITEM_COPY[item].title)}
          description={i18n._(SETUP_ITEM_COPY[item].description)}
        />
      ))}
    </details>
  );
}
