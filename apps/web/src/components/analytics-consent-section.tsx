import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openvalens/ui/components/button";
import { Switch } from "@openvalens/ui/components/switch";
import { ChartNoAxesColumn, ChartPie } from "lucide-react";
import { useMemo } from "react";

import {
  analyticsConsentHidden,
  useAnalyticsConsent,
} from "@openvalens/ui/hooks/use-analytics-consent";

import { InfoTip, ToneIcon } from "@/components/page";
import { SettingsGroup, SettingsIcon } from "@/components/settings-rows";
import { authClient } from "@/lib/auth-client";
import { client } from "@/utils/orpc";

const analyticsApi = client.analytics;

export function AnalyticsConsentSection() {
  const { data: auth, isPending } = authClient.useSession();
  const user = auth?.user?.id;
  const org = auth?.session.activeOrganizationId;
  const scope = useMemo(
    () => (!isPending && user && org ? JSON.stringify([user, org]) : ""),
    [isPending, user, org],
  );
  const consent = useAnalyticsConsent({ api: analyticsApi, scope, ownerId: user ?? "" });
  const { preference, pending, error, gate, locallyRevoked } = consent;
  const busy = pending !== null;
  const checked = preference?.enabled === true && !locallyRevoked;
  const { t } = useLingui();
  const stoppedLocally = t({
    message: "Stopped locally; server change unconfirmed. Retry turning it off.",
    comment: "safety",
  });
  const status =
    isPending || !scope || (!preference && !error)
      ? t`Checking your account and server settings…`
      : error === "read"
        ? t`Could not load your preference.`
        : error === "revoke"
          ? stoppedLocally
          : error === "enable"
            ? t({ message: "Could not confirm enabling. Sharing remains off.", comment: "safety" })
            : !preference?.available
              ? t({
                  message:
                    "Analytics are unavailable on this server. You can still turn off sharing.",
                  comment: "safety",
                })
              : busy
                ? t`Updating your setting…`
                : gate
                  ? t({ message: "Sharing is on.", comment: "safety" })
                  : t({
                      message: "Sharing is off.",
                      comment: "safety",
                    });

  // Server has analytics off and sharing is already off: nothing to manage.
  if (!isPending && scope && analyticsConsentHidden(consent)) return null;

  return (
    <section aria-labelledby="analytics-title" className="grid min-w-0 content-start gap-3">
      <div className="flex items-center gap-2">
        <ToneIcon icon={ChartPie} tone="signal" size="sm" />
        <h2 id="analytics-title" className="text-xl leading-tight text-ink">
          <Trans>Usage analytics</Trans>
        </h2>
        <InfoTip>
          <Trans comment="safety">
            Sends a few general events to PostHog in the EU: that you signed up, finished setting
            up, used OpenValens that day, opened this setting or started a subscription, and whether
            it was on the web, iPhone or Android. They carry a scrambled ID made from your account,
            which PostHog cannot trace back to you. No health records, feature names or free text
            are sent. On OpenValens Cloud this is on unless you turn it off; on a self-hosted server
            it is off unless you turn it on. Turning it off stops new events; already-sent events
            stay with PostHog until they expire.
          </Trans>
        </InfoTip>
      </div>
      <SettingsGroup>
        <div className="grid gap-2 py-3">
          <div className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2">
            <SettingsIcon icon={ChartNoAxesColumn} />
            <span className="grid min-w-0 flex-1 basis-40 gap-0.5">
              <label htmlFor="analytics-consent" className="font-medium text-ink">
                <Trans comment="safety">Share usage analytics</Trans>
              </label>
              <span role="status" className="text-sm text-ink-3">
                {status}
              </span>
            </span>
            {/* #settings-6 — a switch, like every other instant on/off setting. */}
            <Switch
              id="analytics-consent"
              aria-label={t({ message: "Share usage analytics", comment: "safety" })}
              checked={checked}
              disabled={
                busy ||
                !scope ||
                isPending ||
                !preference ||
                (!preference.available && !preference.enabled && error !== "revoke")
              }
              onCheckedChange={(next) => void consent.setPreference(next)}
            />
          </div>
          {(error || (pending === null && !preference)) && (
            <div className="pl-13">
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={error ? consent.retry : consent.refresh}
              >
                <Trans>Retry</Trans>
              </Button>
            </div>
          )}
          {error === "revoke" && (
            <p role="alert" className="pl-13 text-sm text-destructive">
              {stoppedLocally}
            </p>
          )}
        </div>
      </SettingsGroup>
    </section>
  );
}
