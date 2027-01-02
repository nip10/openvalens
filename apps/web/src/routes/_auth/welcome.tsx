import { createFileRoute } from "@tanstack/react-router";

import { WelcomeFlow } from "@/components/onboarding/welcome-flow";

/** Onboarding (#444) — first-run checks and a task chooser (focused layout: the shell hides the sidebar here). */
export const Route = createFileRoute("/_auth/welcome")({
  component: WelcomeFlow,
});
