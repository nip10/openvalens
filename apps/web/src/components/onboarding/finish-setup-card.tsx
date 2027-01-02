import { Trans, useLingui } from "@lingui/react/macro";
import { takeResult, type FirstResult } from "@openvalens/api/presenters/first-result";
import { SETUP_ITEMS, SETUP_ITEM_COPY } from "@openvalens/api/presenters/onboarding";
import { Button } from "@openvalens/ui/components/button";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { SetupItemLink } from "@/components/onboarding/onboarding-steps";
import { authClient } from "@/lib/auth-client";

export function FirstResultCard() {
  const client = useQueryClient();
  const { data } = authClient.useSession();
  const session = data?.session;
  const [receipt, setResult] = useState<{
    value: FirstResult;
    session: string;
    org?: string | null;
  } | null>(null);
  const result =
    session && session.id === receipt?.session && session.activeOrganizationId === receipt.org
      ? receipt.value
      : null;
  useEffect(() => {
    const next = takeResult(client, session);
    if (next && session)
      setResult({ value: next, session: session.id, org: session.activeOrganizationId });
  }, [client, session]);
  if (!result || result.kind === "sync") return null;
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
        <>
          <div className="mr-auto grid gap-1">
            <p className="text-sm text-ink-2">
              {result.queued ? (
                <Trans>Saved on this device. Waiting to sync.</Trans>
              ) : (
                <Trans>Saved</Trans>
              )}{" "}
              · {result.title}
            </p>
            <h2 className="font-display text-2xl font-medium">{result.value}</h2>
            <p className="text-sm text-ink-3">{result.when}</p>
          </div>
          {!result.queued && (
            <Link to={result.path} className="font-medium underline">
              <Trans>View record</Trans>
            </Link>
          )}
        </>
      )}
      <Button variant="ghost" onClick={() => setResult(null)}>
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
