import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openvalens/ui/components/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState, type ReactElement } from "react";

import { accessStateQueryOptions, type AccessState } from "@/components/access-banner";
import type { BillingStatus } from "@/components/billing-plan-view";
import { useOpenLog } from "@/components/quick-log/log-launcher";
import { ENV } from "@/env";
import { orpc } from "@/utils/orpc";

const variants = ["return", "trial", "family", "exit"] as const;
type Variant = (typeof variants)[number];

/** Facilitator controlled. Never activate on a hosted site or a remote API. */
export function studyVariant(
  host: string,
  api: string,
  email: string | undefined,
  choice: string | null,
) {
  const local = ["127.0.0.1", "localhost"];
  if (
    !local.includes(host) ||
    !URL.canParse(api) ||
    !local.includes(new URL(api).hostname) ||
    !email?.toLowerCase().endsWith("@example.com")
  )
    return null;
  return variants.find((value) => value === choice) ?? null;
}

function localVariant(email: string | undefined) {
  try {
    if (!["127.0.0.1", "localhost"].includes(window.location.hostname)) return null;
    return studyVariant(
      window.location.hostname,
      ENV.VITE_SERVER_URL,
      email,
      sessionStorage.getItem("ov-study"),
    );
  } catch {
    return null;
  }
}

export function eligibleOwner(access: AccessState | undefined) {
  return (
    access?.mode === "cloud" &&
    !access.demo &&
    access.viewer === "owner" &&
    access.level === "full" &&
    access.state === "trialing"
  );
}

export function TrialPreview({ plan, now = Date.now() }: { plan: BillingStatus; now?: number }) {
  const { i18n } = useLingui();
  const end = Date.parse(plan.trialEndsAt ?? "");
  const monthly = plan.prices.monthly;
  if (
    plan.viewer !== "owner" ||
    plan.access !== "full" ||
    plan.status !== "trialing" ||
    !(end > now) ||
    !monthly ||
    !plan.canSubscribe ||
    plan.plan
  )
    return null;
  const date = new Intl.DateTimeFormat(i18n.locale, { dateStyle: "long" }).format(end);
  const price = new Intl.NumberFormat(i18n.locale, {
    style: "currency",
    currency: monthly.currency,
  }).format(monthly.amount / 100);
  return (
    <details>
      <summary className="cursor-pointer font-medium">
        <Trans>Your Cloud trial ends on {date}</Trans>
      </summary>
      <p className="mt-2">
        <Trans>
          Keep adding and syncing records for {price} a month. There’s no automatic charge. Without
          a plan you can still read and export your records.
        </Trans>
      </p>
      <Link className="underline" to="/settings/billing">
        <Trans>Plan & billing</Trans>
      </Link>
    </details>
  );
}

function OwnerTrial({ scope }: { scope: string }) {
  const billing = useQuery({
    ...orpc.billing.status.queryOptions({ input: {} }),
    queryKey: [...orpc.billing.status.key(), scope],
    gcTime: 0,
    retry: false,
  });
  return billing.isSuccess && !billing.isFetching ? <TrialPreview plan={billing.data} /> : null;
}

export function ExitPreview() {
  const [leaving, setLeaving] = useState(false);
  const [answered, setAnswered] = useState<ReactElement | null>(null);
  if (!leaving)
    return (
      <Button variant="outline" onClick={() => setLeaving(true)}>
        <Trans>Finish this session</Trans>
      </Button>
    );
  if (answered)
    return (
      <p role="status">
        <Trans>Thank you. Your answer stays on this screen.</Trans> <strong>{answered}</strong>
      </p>
    );
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="mb-2">
        <Trans>What made you stop today? Optional</Trans>
      </legend>
      {[
        <Trans key="time">I ran out of time</Trans>,
        <Trans key="email">My email didn’t arrive</Trans>,
        <Trans key="setup">I couldn’t connect</Trans>,
        <Trans key="cost">The price</Trans>,
        <Trans key="privacy">Privacy concerns</Trans>,
        <Trans key="done">I finished what I needed</Trans>,
      ].map((choice) => (
        <Button key={choice.key} variant="outline" onClick={() => setAnswered(choice)}>
          {choice}
        </Button>
      ))}
    </fieldset>
  );
}

function StudyTask({
  variant,
  scope,
  synced,
}: {
  variant: Variant;
  scope: string;
  synced: boolean;
}) {
  const openLog = useOpenLog();
  const [closed, setClosed] = useState(false);
  const access = useQuery({ ...accessStateQueryOptions(), enabled: !closed });
  if (closed || !access.isSuccess || !eligibleOwner(access.data)) return null;
  if (variant === "trial") return <OwnerTrial scope={scope} />;
  return (
    <section className="sheet flex flex-wrap items-center gap-3 p-4">
      {variant === "exit" ? (
        <ExitPreview />
      ) : variant === "family" ? (
        <details className="mr-auto">
          <summary className="cursor-pointer font-medium">
            <Trans>What would my family see?</Trans>
          </summary>
          <p className="mt-2">
            <Trans>
              A member can read shared records, including lab results and imaging. Your personal
              workouts, sleep and body measurements stay private. Older workspace records may be
              shared.
            </Trans>
          </p>
          <p>
            <Trans>
              An owner can also delete shared records and manage people. In Sharing you can revoke a
              pending invitation or remove a member. Copies already saved by someone else remain
              with them.
            </Trans>
          </p>
          <p>
            <Trans>This preview sends no invitation.</Trans>
          </p>
        </details>
      ) : synced ? (
        <Link className="mr-auto underline" to="/records/timeline">
          <Trans>Check last sync</Trans>
        </Link>
      ) : (
        <Button variant="outline" onClick={() => openLog()}>
          <Trans>Log again</Trans>
        </Button>
      )}
      <Button variant="ghost" onClick={() => setClosed(true)}>
        <Trans>Dismiss</Trans>
      </Button>
    </section>
  );
}

/** No exposure events, responses, health values or contact details are stored. */
export function OnboardingStudy({
  email,
  scope,
  hasRecords,
  synced,
}: {
  email?: string;
  scope: string;
  hasRecords: boolean;
  synced: boolean;
}) {
  const variant = localVariant(email);
  if (!variant || (!hasRecords && variant !== "exit")) return null;
  return <StudyTask key={scope} scope={scope} variant={variant} synced={synced} />;
}
