import { Trans, useLingui } from "@lingui/react/macro";
import { PHONE_APP_STORES } from "@openvalens/api/presenters/onboarding";
import { Smartphone } from "lucide-react";
import { useMemo } from "react";
import { encode } from "uqr";

const LINK =
  "font-medium text-ink underline decoration-signal underline-offset-[0.15em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A QR code drawn as SVG squares (dark on light in both themes, so phones read it). */
export function QrCode({ value, label }: { value: string; label: string }) {
  const matrix = useMemo(() => encode(value, { ecc: "M", border: 2 }), [value]);
  const path = useMemo(() => {
    let d = "";
    matrix.data.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) d += `M${x} ${y}h1v1h-1z`;
      }),
    );
    return d;
  }, [matrix]);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${matrix.size} ${matrix.size}`}
      shapeRendering="crispEdges"
      className="size-40 shrink-0 rounded-2xl bg-white"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}

/** Get the phone app: the stores and a QR code that opens it on this server. */
export function PhoneAppCard({ phoneLink, serverUrl }: { phoneLink: string; serverUrl: string }) {
  const { t } = useLingui();
  return (
    <section className="grid gap-4 rounded-3xl border border-rule bg-card p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6">
      <QrCode value={phoneLink} label={t`QR code that opens the phone app on this server`} />
      <div className="grid min-w-0 gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-medium text-ink">
          <Smartphone className="size-5 text-ink-3" aria-hidden="true" />
          <Trans>Get the phone app</Trans>
        </h2>
        <p className="max-w-[55ch] text-sm text-ink-2">
          <Trans>
            The phone app brings in weight, steps, heart rate, sleep and workouts from Apple Health
            or Health Connect, and connects watches and rings. Install it, then scan this code with
            your phone's camera to open it on this server.
          </Trans>
        </p>
        <p className="text-sm text-ink-3">
          <Trans>
            Server address: <span className="font-medium break-all text-ink">{serverUrl}</span>
          </Trans>
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {PHONE_APP_STORES.map((store) => (
            <li key={store.id}>
              <a className={LINK} href={store.url} target="_blank" rel="noreferrer">
                {store.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
