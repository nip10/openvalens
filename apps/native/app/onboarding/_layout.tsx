import { Stack } from "expo-router";

/** Onboarding (#444) — the first run and individual setup tools, one screen each (see lib/onboarding/steps). */
export default function OnboardingLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
