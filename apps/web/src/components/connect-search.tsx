import { Trans, useLingui } from "@lingui/react/macro";
import {
  connectAnswer,
  connectRequestUrl,
  popularConnectNames,
  searchConnectSources,
  type ConnectContext,
  type ConnectSource,
} from "@openvalens/api/presenters/connect-catalog";
import type { WearableProviderId } from "@openvalens/api/presenters/wearables";
import { Button } from "@openvalens/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@openvalens/ui/components/dialog";
import { Input } from "@openvalens/ui/components/input";
import { useId, useState } from "react";

import { StatusPill } from "@/components/page";
import { PhoneAppCard } from "@/components/phone-app-card";

const LINK =
  "font-medium text-ink underline decoration-signal underline-offset-[0.15em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export type ConnectSearchProps = {
  phoneLink: string;
  serverUrl: string;
  providers: ConnectContext["providers"];
  busyProvider: WearableProviderId | null;
  onConnect: (provider: WearableProviderId) => void;
};

/**
 * "What do you use?": one search over health apps, wearable accounts and
 * Bluetooth models, on the connect screen and Settings › Devices. Each result
 * says how it connects, or that it can't yet.
 */
export function ConnectSearch({
  phoneLink,
  serverUrl,
  initialQuery = "",
  ...results
}: ConnectSearchProps & { initialQuery?: string }) {
  const { t } = useLingui();
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const [phoneAppOpen, setPhoneAppOpen] = useState(false);
  return (
    <section className="grid gap-3">
      <label htmlFor={id} className="font-display text-lg font-medium text-ink">
        <Trans>What do you use?</Trans>
      </label>
      <Input
        id={id}
        type="search"
        autoComplete="off"
        className="h-11"
        placeholder={t`Search a watch, ring, scale or app`}
        value={query}
        maxLength={80}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query.trim() ? (
        <ConnectResults query={query} onPhoneApp={() => setPhoneAppOpen(true)} {...results} />
      ) : (
        <ul className="flex flex-wrap gap-2" aria-label={t`Popular choices`}>
          {popularConnectNames("web").map((name) => (
            <li key={name}>
              <Button variant="outline" size="sm" onClick={() => setQuery(name)}>
                {name}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={phoneAppOpen} onOpenChange={setPhoneAppOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              <Trans>Continue on your phone</Trans>
            </DialogTitle>
            <DialogDescription>
              <Trans>Open Settings, then Devices in the phone app and search for it there.</Trans>
            </DialogDescription>
          </DialogHeader>
          <PhoneAppCard phoneLink={phoneLink} serverUrl={serverUrl} />
        </DialogContent>
      </Dialog>
    </section>
  );
}

function ConnectResults({
  query,
  providers,
  busyProvider,
  onConnect,
  onPhoneApp,
}: Pick<ConnectSearchProps, "providers" | "busyProvider" | "onConnect"> & {
  query: string;
  onPhoneApp: () => void;
}) {
  const { t } = useLingui();
  const { results, total } = searchConnectSources(query);
  const more = total - results.length;
  return (
    <div className="grid gap-3">
      <p role="status" className={total === 0 ? "text-sm text-ink-2" : "sr-only"}>
        {total === 0 ? (
          <Trans>
            Not on the list. If its app shares data with Apple Health or Health Connect, the phone
            app can read it from there.
          </Trans>
        ) : (
          t`Results: ${total}`
        )}
      </p>
      {results.length > 0 ? (
        <ul className="grid gap-2" aria-label={t`Results`}>
          {results.map((source) => (
            <ConnectResult
              key={source.id}
              source={source}
              providers={providers}
              busyProvider={busyProvider}
              onConnect={onConnect}
              onPhoneApp={onPhoneApp}
            />
          ))}
        </ul>
      ) : null}
      {more > 0 ? (
        <p className="text-sm text-ink-3">
          <Trans>{more} more. Type the model to narrow it down.</Trans>
        </p>
      ) : null}
      <p className="text-sm text-ink-3">
        <a className={LINK} href={connectRequestUrl(query)} target="_blank" rel="noreferrer">
          <Trans>Request a device or app</Trans>
        </a>{" "}
        <Trans>on GitHub. Requests are public.</Trans>
      </p>
    </div>
  );
}

function ConnectResult({
  source,
  providers,
  busyProvider,
  onConnect,
  onPhoneApp,
}: Pick<ConnectSearchProps, "providers" | "busyProvider" | "onConnect"> & {
  source: ConnectSource;
  onPhoneApp: () => void;
}) {
  const { t, i18n } = useLingui();
  const answer = connectAnswer(source, { surface: "web", providers });
  const provider = source.kind === "app" ? source.provider : undefined;
  return (
    <li className="flex min-h-16 flex-wrap items-center gap-3 rounded-2xl border border-rule-2 bg-card px-4 py-3">
      <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-ink">{source.name}</span>
          {answer.connected ? <StatusPill tone="good">{t`Connected`}</StatusPill> : null}
          {source.kind === "device" && source.experimental ? (
            <StatusPill tone="warn">{t`Experimental`}</StatusPill>
          ) : null}
        </div>
        <p className="text-sm text-ink-2">{i18n._(answer.text)}</p>
        {answer.note ? <p className="text-sm text-ink-2">{i18n._(answer.note)}</p> : null}
        {answer.metrics.length > 0 ? (
          <p className="text-sm text-ink-3">
            {answer.metrics.map((metric) => i18n._(metric)).join(" · ")}
          </p>
        ) : null}
        {answer.guideUrl ? (
          <a
            className={`${LINK} justify-self-start text-sm`}
            href={answer.guideUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={t`Guide: ${source.name}`}
          >
            <Trans>Guide</Trans>
          </a>
        ) : null}
      </div>
      {answer.action === "connect_account" && provider ? (
        <Button size="sm" disabled={busyProvider !== null} onClick={() => onConnect(provider)}>
          {busyProvider === provider ? t`Opening…` : t`Connect`}
        </Button>
      ) : answer.action === "phone_app" ? (
        <Button variant="outline" size="sm" onClick={onPhoneApp}>
          <Trans>Use the phone app</Trans>
        </Button>
      ) : null}
    </li>
  );
}
