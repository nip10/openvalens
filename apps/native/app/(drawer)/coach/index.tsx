import { Plural, Trans, useLingui } from "@lingui/react/macro";
import {
  aiUsageLimitMessage,
  aiUsageLimitOf,
  previewLine,
  relativeTime,
  truncate,
} from "@openvalens/api/presenters/cochat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Button, Spinner } from "heroui-native";
import { MessageCircle, Plus } from "lucide-react-native";
import { useState } from "react";
import { RefreshControl, Text, View } from "react-native";

import { AiProviderNote, useAiConsentFlow } from "@/components/ai-consent-sheet";
import {
  EmptyState,
  ErrorState,
  Icon,
  ListCard,
  Page,
  PageHeader,
  Section,
} from "@/components/bloom";
import { Container } from "@/components/container";
import { orpc } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";
import { ModuleHiddenNote } from "@/components/module-hidden-note";

export default function CoachListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const foreground = useThemeColor("foreground");
  const threads = useQuery(orpc.ai.listThreads.queryOptions({ input: { limit: 50 } }));
  const [starting, setStarting] = useState(false);
  const { t, i18n } = useLingui();
  // Apple 5.1.1(i), 5.1.2(i): nothing is sent before the person agrees in the sheet.
  const consent = useAiConsentFlow();

  const start = useMutation(
    orpc.ai.chat.mutationOptions({
      onError: () => setStarting(false),
      onSuccess: async (result) => {
        await queryClient.invalidateQueries({ queryKey: orpc.ai.listThreads.key() });
        router.push(`/coach/${result.conversationId}`);
      },
    }),
  );

  // Issue #299: a used-up monthly allowance is not a failure; say when it resets.
  const startLimit = start.isError ? aiUsageLimitOf(start.error) : false;

  const startConversation = () => {
    setStarting(true);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    start.mutate({
      conversationId: id,
      message: t({
        message:
          "Hi coach, give me a one-line summary of where I am today and one concrete suggestion.",
        comment:
          "First message sent to the AI coach for a new conversation; shown as the person's own message",
      }),
    });
  };

  const onNew = () => consent.withConsent(startConversation);

  if (threads.isPending)
    return (
      <Container className="items-center justify-center" isScrollable={false}>
        <Spinner />
      </Container>
    );

  if (threads.isError || !threads.data)
    return (
      <Container>
        <Page>
          <ModuleHiddenNote module="coach" />
          <ErrorState
            title={<Trans>Could not load threads.</Trans>}
            action={
              <Button variant="outline" size="sm" onPress={() => void threads.refetch()}>
                <Button.Label>
                  <Trans>Retry</Trans>
                </Button.Label>
              </Button>
            }
          />
        </Page>
      </Container>
    );

  const list = threads.data;

  return (
    <Container
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={threads.isRefetching}
            onRefresh={() => void threads.refetch()}
            tintColor={foreground}
          />
        ),
      }}
    >
      <Page>
        <ModuleHiddenNote module="coach" />
        <PageHeader
          title={<Trans>Coach</Trans>}
          actions={
            <Button
              onPress={onNew}
              isDisabled={
                starting || start.isPending || consent.provider.data?.configured === false
              }
            >
              <Icon icon={Plus} size={18} color="primary-foreground" />
              <Button.Label>{start.isPending ? t`Starting…` : t`New`}</Button.Label>
            </Button>
          }
        />

        {startLimit ? (
          <View
            accessibilityRole="text"
            className="rounded-2xl border border-rule bg-paper-2 px-4 py-3"
          >
            <Text className="font-sans text-sm text-ink-2">
              {i18n._(aiUsageLimitMessage(startLimit.resetsOn, i18n.locale))}
            </Text>
          </View>
        ) : start.isError ? (
          <ErrorState
            title={
              <Trans>Could not start a conversation. Check that AI is enabled in Settings.</Trans>
            }
          />
        ) : null}

        <AiProviderNote provider={consent.provider.data} onDetails={consent.showDetails} />

        <Section title={<Trans>Conversations</Trans>}>
          {list.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              tone="signal"
              title={<Trans>No conversations yet</Trans>}
              description={
                <Trans>Start a new conversation to ask the AI coach for guidance.</Trans>
              }
            />
          ) : (
            <View className="gap-3">
              {list.map((thread) => (
                <ListCard
                  key={thread.conversationId}
                  icon={MessageCircle}
                  tone="signal"
                  title={truncate(previewLine(thread), 80)}
                  subtitle={
                    <Text>
                      {i18n._(relativeTime(thread.lastMessageAt))},{" "}
                      <Plural value={thread.messageCount} one="# message" other="# messages" />
                    </Text>
                  }
                  onPress={() => router.push(`/coach/${thread.conversationId}`)}
                />
              ))}
            </View>
          )}
        </Section>
      </Page>
      {consent.sheet}
    </Container>
  );
}
