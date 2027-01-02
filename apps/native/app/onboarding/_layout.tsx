import { Stack } from "expo-router";
import { FirstRunGate } from "@/components/finish-setup-card";

/** Onboarding (#444) — the first run and individual setup tools, one screen each (see lib/onboarding/steps). */
export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false }}
      screenLayout={({ route, children }) =>
        route.name === "devices" ? (
          <FirstRunGate startOnly>{children}</FirstRunGate>
        ) : (
          <>{children}</>
        )
      }
    />
  );
}
