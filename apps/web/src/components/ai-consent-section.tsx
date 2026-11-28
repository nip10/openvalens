import { useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

import { AiConsentCard } from "./ai-consent-card";

/**
 * Connected AI consent control (Issue #123): reads the caller's own consent
 * state and grants/revokes it. Granting is behind the consent dialog that says
 * what is sent and who receives it (Apple 5.1.1(i), 5.1.2(i)); revocation is
 * behind a confirm dialog because it stops AI features.
 */
export function AiConsentSection() {
  const queryClient = useQueryClient();
  const consent = useQuery(orpc.ai.consent.get.queryOptions({ input: {} }));
  const provider = useQuery({ ...orpc.ai.provider.queryOptions({ input: {} }), retry: false });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [grantOpen, setGrantOpen] = useState(false);
  const { t } = useLingui();

  const invalidateConsent = () =>
    void queryClient.invalidateQueries({ queryKey: orpc.ai.consent.key() });

  const grant = useMutation(
    orpc.ai.consent.grant.mutationOptions({
      onSuccess: () => {
        invalidateConsent();
        toast.success(t({ message: "AI processing enabled", comment: "safety" }));
      },
      onError: () => toast.error(t`Could not update AI consent.`),
    }),
  );

  const revoke = useMutation(
    orpc.ai.consent.revoke.mutationOptions({
      onSuccess: () => {
        invalidateConsent();
        toast.success(t({ message: "AI processing disabled", comment: "safety" }));
      },
      onError: () => toast.error(t`Could not update AI consent.`),
    }),
  );

  return (
    <AiConsentCard
      status={consent.isPending ? "pending" : consent.isError ? "error" : "ready"}
      state={consent.data ?? null}
      isPending={grant.isPending || revoke.isPending}
      confirmOpen={confirmOpen}
      onConfirmOpenChange={setConfirmOpen}
      provider={provider.data}
      grantOpen={grantOpen}
      onGrantOpenChange={setGrantOpen}
      onRetry={() => void consent.refetch()}
      onGrant={() => grant.mutate({})}
      onRequestRevoke={() => setConfirmOpen(true)}
      onRevoke={() => {
        setConfirmOpen(false);
        revoke.mutate({});
      }}
    />
  );
}
