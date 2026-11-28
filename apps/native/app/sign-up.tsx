import { Redirect, Stack } from "expo-router";

import { Page } from "@/components/bloom";
import { Container } from "@/components/container";
import { SignUp } from "@/components/sign-up";
import { authClient } from "@/lib/auth-client";

/**
 * Cloud sign-up in the app (Apple Guideline 4). Opened from "Create an
 * account" on the sign-in screen and from the demo banner. As soon as a
 * session exists (the code was accepted, or Google or Apple created the
 * account) it hands over to the start screen, which opens onboarding.
 */
export default function SignUpScreen() {
  const { data: session } = authClient.useSession();
  if (session?.user) return <Redirect href="/" />;
  return (
    <Container>
      <Stack.Screen options={{ headerShown: false }} />
      <Page className="pt-14">
        <SignUp />
      </Page>
    </Container>
  );
}
