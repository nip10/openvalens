import { useLingui } from "@lingui/react/macro";
import { router, Stack } from "expo-router";

import { DevicesContent } from "../(drawer)/settings/devices";

/** Keep the catalog on the originating stack, including the nearby scan. */
export default function OnboardingDevices() {
  const { t } = useLingui();
  return (
    <>
      <Stack.Screen
        options={{ headerShown: true, headerBackButtonDisplayMode: "minimal", title: t`Devices` }}
      />
      <DevicesContent onHealthAccess={() => router.back()} />
    </>
  );
}
