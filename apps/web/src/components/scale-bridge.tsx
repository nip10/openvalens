import { Trans, useLingui } from "@lingui/react/macro";
import { SCALE_BRIDGE_PATH } from "@openvalens/api/contracts/ble-scale-sync";
import { deviceTimeZone } from "@openvalens/api/presenters/nutrition-diary";
import { Button } from "@openvalens/ui/components/button";
import { useQuery } from "@tanstack/react-query";
import { Radio } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "@/components/form-dialog";
import { ENV } from "@/env";
import { client } from "@/utils/orpc";

type Subject = { userId: string; organizationId: string };

export function ScaleBridgeButton({ subject }: { subject: Subject }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Radio aria-hidden="true" />
        <Trans>Sync a scale</Trans>
      </Button>
      <FormDialog
        open={open}
        onOpenChange={(value) => {
          if (!busy) setOpen(value);
        }}
        title={<Trans>Automatic scale sync</Trans>}
        description={
          <Trans>
            Run BLE Scale Sync on a computer or Raspberry Pi near your scale. It can send readings
            to Body even when your phone is away.
          </Trans>
        }
      >
        {open && <BridgeSetup subject={subject} busy={busy} setBusy={setBusy} />}
      </FormDialog>
    </>
  );
}

function BridgeSetup({
  subject,
  busy,
  setBusy,
}: {
  subject: Subject;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const { t, i18n } = useLingui();
  const [includeComposition, setIncludeComposition] = useState(false);
  // Keep the secret out of query/mutation caches and discard it on close or account change.
  const [token, setToken] = useState("");
  const [error, setError] = useState(false);
  const request = { expectedContext: subject };
  const status = useQuery({
    queryKey: ["scale-bridge", subject],
    queryFn: () => client.body.scaleBridgeStatus(request),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  const timeZone = status.data?.timeZone ?? deviceTimeZone();
  const sendEstimates = status.data?.includeComposition ?? includeComposition;
  const base = new URL(
    ENV.VITE_SERVER_URL.replace(/\/$/, "") + SCALE_BRIDGE_PATH,
    window.location.origin,
  );
  const secure =
    base.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  async function change(connect: boolean) {
    setBusy(true);
    setError(false);
    try {
      if (connect) {
        const response = await client.body.connectScaleBridge({
          ...request,
          timeZone,
          includeComposition,
        });
        setToken(response.token);
      } else {
        await client.body.disconnectScaleBridge(request);
        setToken("");
        setIncludeComposition(false);
      }
      await status.refetch();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  const config = [
    "- type: healthlog",
    "  base_url: " + JSON.stringify(base.href),
    '  token: "${OPENVALENS_SCALE_TOKEN}"',
    "  sync_measurements: " + sendEstimates,
  ].join("\n");
  return (
    <div className="space-y-4 text-sm">
      <p>
        <Trans>
          Under your own profile in BLE Scale Sync, add this entry to exporters. The HealthLog
          format sends data directly to your OpenValens server. Check profile matching first on
          shared scales.
        </Trans>
      </p>
      <pre
        className="bg-muted select-all whitespace-pre-wrap break-all rounded-lg p-3 text-xs"
        dir="ltr"
      >
        {config}
      </pre>
      {token && (
        <div className="space-y-2">
          <p>
            <Trans>
              Save this key as OPENVALENS_SCALE_TOKEN on the bridge. It can write readings to this
              account. You can only see it here until you close this window.
            </Trans>
          </p>
          <code
            className="ph-no-capture ph-mask block select-all break-all rounded border p-2"
            dir="ltr"
          >
            {token}
          </code>
        </div>
      )}
      {status.data ? (
        <div className="space-y-2">
          <p>
            {status.data.lastSyncedAt
              ? t`Last sync ${i18n.date(new Date(status.data.lastSyncedAt), { dateStyle: "medium", timeStyle: "short" })}`
              : t`Waiting for the first weight`}{" "}
            · {timeZone}
          </p>
          <p>
            <Trans>Disconnect to revoke this key. Existing measurements stay in Body.</Trans>
          </p>
          <Button variant="outline" disabled={busy} onClick={() => void change(false)}>
            <Trans>Disconnect scale bridge</Trans>
          </Button>
        </div>
      ) : status.data === null && !token ? (
        <div className="space-y-3">
          <p>
            <Trans>Weights will use the {timeZone} time zone.</Trans>
          </p>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={includeComposition}
              disabled={busy}
              onChange={(event) => setIncludeComposition(event.target.checked)}
            />
            <Trans>
              Include body fat, water, bone, muscle and visceral fat estimates from BLE Scale Sync
            </Trans>
          </label>
          {secure ? (
            <Button disabled={busy || status.isFetching} onClick={() => void change(true)}>
              <Trans>Create scale key</Trans>
            </Button>
          ) : (
            <p role="alert">
              <Trans>Use HTTPS or a local server to protect your key and readings.</Trans>
            </p>
          )}
        </div>
      ) : null}
      {(error || status.isError) && (
        <p role="alert">
          <Trans>Could not update scale sync. Reopen this window to check the connection.</Trans>
        </p>
      )}
    </div>
  );
}
