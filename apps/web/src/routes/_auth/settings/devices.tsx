import { Trans, useLingui } from "@lingui/react/macro";
import { phoneAppLink } from "@openvalens/api/presenters/onboarding";
import {
  wearableCallbackNotice,
  type WearableProviderId,
} from "@openvalens/api/presenters/wearables";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { ConnectSearch } from "@/components/connect-search";
import { Page } from "@/components/page";
import { PhoneSyncStatus } from "@/components/phone-sync-status";
import { SettingsPageHeader } from "@/components/settings-back-link";
import { WearableDevicesView, type WearableConfirm } from "@/components/wearable-devices-view";
import { ENV } from "@/env";
import { orpc } from "@/utils/orpc";
import { serverAddress } from "@/utils/server-address";
import { useIsCloud } from "@/utils/sign-up";

/**
 * Cloud wearable connections (Issue #60). The server's OAuth callback returns
 * the browser here with `?provider=<id>&status=connected|denied|failed|unauthenticated`.
 */
export const Route = createFileRoute("/_auth/settings/devices")({
  validateSearch: z.object({
    provider: z.string().optional(),
    status: z.string().optional(),
  }),
  component: DevicesSettingsPage,
});

function DevicesSettingsPage() {
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const { t, i18n } = useLingui();
  const [confirm, setConfirm] = useState<WearableConfirm | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [syncRequestedFor, setSyncRequestedFor] = useState<WearableProviderId | null>(null);

  const list = useQuery(orpc.wearables.list.queryOptions({ input: {} }));
  const cloud = useIsCloud();
  const providers = list.data?.providers ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: orpc.wearables.key() });

  const connect = useMutation(
    orpc.wearables.connect.mutationOptions({
      onMutate: () => setActionError(null),
      // Full-page navigation: the vendor returns to the server callback,
      // which needs this browser's session cookie, then back here.
      onSuccess: ({ authorizationUrl }) => window.location.assign(authorizationUrl),
      onError: () => setActionError(t`Could not start connecting. Try again.`),
    }),
  );
  const syncNow = useMutation(
    orpc.wearables.syncNow.mutationOptions({
      onMutate: () => {
        setActionError(null);
        setSyncRequestedFor(null);
      },
      onSuccess: (_data, input) => setSyncRequestedFor(input.provider),
      onError: () => setActionError(t`Could not request a sync.`),
      onSettled: () => void refresh(),
    }),
  );
  const disconnect = useMutation(
    orpc.wearables.disconnect.mutationOptions({
      onMutate: () => setActionError(null),
      onError: () => setActionError(t`Could not disconnect this device.`),
      onSettled: () => void refresh(),
    }),
  );
  const resolve = useMutation(
    orpc.wearables.resolveQuarantine.mutationOptions({
      onMutate: () => setActionError(null),
      onError: () => setActionError(t`Could not update these records.`),
      onSettled: () => void refresh(),
    }),
  );

  const server = serverAddress(ENV.VITE_SERVER_URL, window.location.origin);
  const running = [connect, syncNow, disconnect, resolve].find((mutation) => mutation.isPending);
  const busyProvider = running?.variables?.provider ?? null;

  const returnedName =
    providers.find((row) => row.provider === search.provider)?.displayName ?? search.provider ?? "";
  const notice = search.provider
    ? wearableCallbackNotice(search.status, returnedName, { cloud })
    : null;

  return (
    // #settings-devices-3 — the narrow column, like the other settings sub-pages.
    <Page width="narrow">
      <SettingsPageHeader
        title={<Trans>Devices</Trans>}
        info={
          <Trans>
            The mobile app already sends steps, heart rate, sleep, weight and workouts from Apple
            Health or Health Connect. Connect a vendor account here only for what the phone cannot
            carry, such as overnight HRV and the vendor's own scores.
          </Trans>
        }
      />
      <ConnectSearch
        phoneLink={phoneAppLink(server, i18n.locale)}
        serverUrl={server}
        providers={list.data?.providers ?? null}
        busyProvider={busyProvider}
        onConnect={(provider) => connect.mutate({ provider })}
      />
      <PhoneSyncStatus />
      <WearableDevicesView
        cloud={cloud}
        status={list.isPending ? "pending" : list.isError ? "error" : "ready"}
        providers={providers}
        notice={notice}
        busyProvider={busyProvider}
        actionError={actionError}
        syncRequestedFor={syncRequestedFor}
        confirm={confirm}
        onConfirmChange={setConfirm}
        onRetry={() => void list.refetch()}
        onConnect={(provider) => connect.mutate({ provider })}
        onSyncNow={(provider) => syncNow.mutate({ provider })}
        onDisconnect={(provider, deleteData) => {
          setConfirm(null);
          disconnect.mutate({ provider, deleteData });
        }}
        onResolveQuarantine={(provider, action) => {
          setConfirm(null);
          resolve.mutate({ provider, action });
        }}
      />
    </Page>
  );
}
