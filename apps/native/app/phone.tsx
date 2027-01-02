import { Trans, useLingui } from "@lingui/react/macro";
import { Redirect, router, Stack } from "expo-router";
import { Button } from "heroui-native";
import { View } from "react-native";

import { Page, PageHeader } from "@/components/bloom";
import { Container } from "@/components/container";
import { authClient } from "@/lib/auth-client";
import { CLOUD_SERVER_URL } from "@/lib/server/server-address";
import { useServer } from "@/lib/server/server-url";

/** A public handoff never authenticates, chooses a task, or changes the server. */
export default function PhoneHandoff() {
  const { t } = useLingui();
  const server = useServer();
  const { data, isPending } = authClient.useSession();
  if (server.status !== "set") return <Redirect href="/" />;
  if (server.url !== CLOUD_SERVER_URL) {
    return <Redirect href={{ pathname: "/server", params: { url: CLOUD_SERVER_URL } }} />;
  }
  if (isPending) return null;
  if (!data?.session.activeOrganizationId) return <Redirect href="/" />;
  return (
    <Container>
      <Stack.Screen options={{ headerShown: false }} />
      <Page className="pt-16">
        <PageHeader
          title="OpenValens Cloud"
          description={
            <Trans>
              Using the same account as on the web? Choose what to connect on this phone.
            </Trans>
          }
        />
        <View className="gap-2">
          <Button
            onPress={() =>
              router.replace({ pathname: "/onboarding/[step]", params: { step: "connect" } })
            }
          >
            <Button.Label>{t`Connect your data`}</Button.Label>
          </Button>
          <Button variant="ghost" onPress={() => router.replace("/")}>
            <Button.Label>{t`Cancel`}</Button.Label>
          </Button>
        </View>
      </Page>
    </Container>
  );
}
