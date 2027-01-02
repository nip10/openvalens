import { useLingui } from "@lingui/react/macro";
import { Redirect, router, useLocalSearchParams, useFocusEffect, useNavigation } from "expo-router";
import { useCallback, useEffect, useRef } from "react";

import {
  leaveOnboarding,
  OnboardingLoadError,
  OnboardingLoading,
  openFirstRun,
  useHealthConsentStatus,
  useOnboardingProfile,
  type StepNav,
} from "@/components/onboarding/flow";
import { FirstLogStep } from "@/components/onboarding/first-log";
import { ConnectStep, ServerStep, StartStep } from "@/components/onboarding/steps";
import { needsFirstRun } from "@openvalens/api/presenters/onboarding";
import { authClient } from "@/lib/auth-client";
import { needsHealthConsent } from "@/lib/health-consent";
import {
  canSkip,
  guardRoute,
  isOnboardingRoute,
  nextRoute,
  previousRoute,
} from "@/lib/onboarding/steps";

/** Unanswered eligibility and consent take precedence over a requested task. */
export default function OnboardingStepScreen() {
  const { data, isPending } = authClient.useSession();
  if (isPending && !data) return <OnboardingLoading />;
  return (
    <StepForSession key={JSON.stringify([data?.session.id, data?.session.activeOrganizationId])} />
  );
}

function StepForSession() {
  const params = useLocalSearchParams<{ step?: string }>();
  const requested = isOnboardingRoute(params.step) ? params.step : "start";
  const flow = useOnboardingProfile();
  const consent = useHealthConsentStatus(flow.userId);
  const { t } = useLingui();
  const { snapshot, userId } = flow;

  const root = useNavigation("/");
  const completed = !!snapshot && !needsFirstRun(snapshot);
  // A single pop on the parent drops the entire nested setup stack. This
  // also handles a stale tab after someone completed setup on another device.
  useFocusEffect(
    useCallback(() => {
      if (!completed) return;
      const state = root.getState();
      if (state && state.index > 0 && state.routes[state.index - 1]?.name !== "sign-up")
        root.goBack();
      else leaveOnboarding();
    }, [completed, root]),
  );

  // Opening the first run marks it as seen, so it opens by itself only once.
  // It goes through the flow's writes, so Continue waits for it.
  const marked = useRef(false);
  const { markStarted } = flow;
  useEffect(() => {
    if (completed || marked.current || !snapshot || snapshot.setupStatus !== null) return;
    marked.current = true;
    markStarted();
  }, [completed, snapshot, markStarted]);

  if (!userId) return <Redirect href="/" />;
  if (completed || flow.profile.isLoading || consent.isLoading) return <OnboardingLoading />;
  if (!snapshot || !consent.data) {
    return (
      <OnboardingLoadError
        onRetry={() => {
          void flow.profile.refetch();
          void consent.refetch();
        }}
      />
    );
  }

  const consentNeeded = consent.data ? needsHealthConsent(consent.data) : null;
  const step = guardRoute(requested, snapshot, { consentNeeded });
  if (step !== requested) {
    return <Redirect href={{ pathname: "/onboarding/[step]", params: { step } }} />;
  }

  // Only the confirmed snapshot above releases the original destination.
  const finish = () => flow.save({ setupStatus: "completed" });
  const next = nextRoute(step);
  const previous = previousRoute(step);
  const goNext = () => (next ? openFirstRun(next) : void finish());
  const nav: StepNav = {
    step,
    onDone: goNext,
    onSkip: canSkip(step) ? goNext : undefined,
    onBack: previous
      ? () => router.dismissTo({ pathname: "/onboarding/[step]", params: { step: previous } })
      : undefined,
    doneLabel: next ? undefined : t`Go to Today`,
  };
  const loaded = { ...flow, snapshot };

  switch (step) {
    case "server":
      return <ServerStep nav={nav} />;
    case "start":
      return <StartStep flow={loaded} nav={nav} />;
    case "first_log":
      return <FirstLogStep flow={loaded} nav={nav} />;
    case "connect":
      return <ConnectStep flow={loaded} nav={nav} />;
  }
}
