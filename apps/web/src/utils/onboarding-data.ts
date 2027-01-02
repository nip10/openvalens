import { needsFirstRun } from "@openvalens/api/presenters/onboarding";
import type { QueryClient } from "@tanstack/react-query";

import { client } from "@/utils/orpc";
import { wellnessProfileQueryOptions } from "@/utils/wellness-profile";

/** The health-data consent status, shared by the banner, the first run and the redirect. */
export function healthConsentStatusQueryOptions(userId: string | null | undefined) {
  return {
    queryKey: ["healthConsent", "status", userId ?? null] as const,
    queryFn: () => client.healthConsent.status({}),
    staleTime: 60_000,
  };
}

/**
 * For a route's `beforeLoad`: whether this signed-in person is sent to
 * `/welcome` (see `needsFirstRun`). A cold failure uses the same retry
 * screen as an unavailable profile in the authenticated layout.
 */
export async function needsWelcomeRedirect(
  queryClient: QueryClient,
  userId: string | undefined,
): Promise<boolean> {
  if (!userId) return false;
  try {
    const profile = await queryClient.ensureQueryData(wellnessProfileQueryOptions(userId));
    return needsFirstRun(profile);
  } catch {
    return true;
  }
}
