import { useLingui } from "@lingui/react/macro";
import {
  AI_CONSENT_COPY,
  AI_PROVIDER_NOTE_LINK,
  aiProviderNoteLine,
  aiReceiverLine,
  canTurnOnAi,
  type AiProviderLike,
} from "@openvalens/api/presenters/ai-consent";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as WebBrowser from "expo-web-browser";
import { Button, Spinner } from "heroui-native";
import { Building2, MessageSquareText, ShieldCheck, Sparkles } from "lucide-react-native";
import { useRef, useState, type ReactNode } from "react";
import { Modal, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ToneIcon, type LucideIcon } from "@/components/bloom";
import { orpc } from "@/utils/orpc";

type ConsentLike = { granted: boolean; revokedAt: string | null } | null | undefined;

/** The person's own AI consent is on (granted and not revoked). */
export function isAiConsentGranted(consent: ConsentLike): boolean {
  return consent != null && consent.granted && consent.revokedAt === null;
}

/**
 * Who processes Coach messages on this server (`ai.provider`). An older
 * server without the read leaves `data` undefined; the sheet then says so
 * plainly instead of naming anyone.
 */
export function useAiProvider() {
  return useQuery({
    ...orpc.ai.provider.queryOptions({ input: {} }),
    retry: false,
    staleTime: 5 * 60_000,
  });
}

/**
 * Apple 5.1.1(i), 5.1.2(i): the consent sheet shown before AI is turned on.
 * It says what is sent, who receives it, that nothing is sent before "Agree"
 * and where to turn it off. Only "Agree and turn on" calls `onAgree`. With no
 * provider on the server it explains that and offers only "Close".
 * `mode="details"` is the same text for someone who already agreed.
 */
export function AiConsentSheet({
  visible,
  mode,
  provider,
  agreeing,
  failed,
  onAgree,
  onClose,
}: {
  visible: boolean;
  mode: "consent" | "details";
  provider: AiProviderLike | undefined;
  agreeing: boolean;
  failed: boolean;
  onAgree: () => void;
  onClose: () => void;
}) {
  const { i18n, t } = useLingui();
  const insets = useSafeAreaInsets();
  const canAgree = mode === "consent" && canTurnOnAi(provider);
  const privacyUrl = provider?.privacyUrl ?? null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-paper" style={{ paddingBottom: insets.bottom + 12 }}>
        <ScrollView
          testID="ai-consent-sheet"
          contentContainerClassName="gap-5 px-5 pt-6 pb-4"
          accessibilityViewIsModal
        >
          <View className="gap-3">
            <ToneIcon icon={Sparkles} tone="signal" size="lg" />
            <Text accessibilityRole="header" className="font-display text-2xl text-ink">
              {i18n._(AI_CONSENT_COPY.title)}
            </Text>
            <Text className="font-sans text-base leading-relaxed text-ink-2">
              {i18n._(AI_CONSENT_COPY.intro)}
            </Text>
          </View>

          <DisclosureRow icon={MessageSquareText} title={i18n._(AI_CONSENT_COPY.sentHeading)}>
            <Body>{i18n._(AI_CONSENT_COPY.sent)}</Body>
            <Body>{i18n._(AI_CONSENT_COPY.records)}</Body>
            <Body>{i18n._(AI_CONSENT_COPY.optIn)}</Body>
          </DisclosureRow>

          <DisclosureRow icon={Building2} title={i18n._(AI_CONSENT_COPY.receiverHeading)}>
            <Body testID="ai-consent-receiver">{i18n._(aiReceiverLine(provider))}</Body>
          </DisclosureRow>

          <DisclosureRow icon={ShieldCheck} title={i18n._(AI_CONSENT_COPY.controlHeading)}>
            <Body>{i18n._(AI_CONSENT_COPY.control)}</Body>
            {privacyUrl ? (
              <Text
                accessibilityRole="link"
                testID="ai-consent-privacy"
                onPress={() => void WebBrowser.openBrowserAsync(privacyUrl)}
                className="min-h-11 py-2 font-sans text-base font-semibold text-signal underline"
              >
                {i18n._(AI_CONSENT_COPY.privacyLink)}
              </Text>
            ) : null}
          </DisclosureRow>

          {failed ? (
            <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
              {t`Could not update AI consent.`}
            </Text>
          ) : null}
        </ScrollView>

        <View className="gap-2 border-t border-rule px-5 pt-3">
          {canAgree ? (
            <>
              <Button testID="ai-consent-agree" onPress={onAgree} isDisabled={agreeing}>
                {agreeing ? <Spinner size="sm" /> : null}
                <Button.Label>{i18n._(AI_CONSENT_COPY.agree)}</Button.Label>
              </Button>
              <Button testID="ai-consent-not-now" variant="ghost" onPress={onClose}>
                <Button.Label>{i18n._(AI_CONSENT_COPY.notNow)}</Button.Label>
              </Button>
            </>
          ) : (
            <Button testID="ai-consent-close" variant="secondary" onPress={onClose}>
              <Button.Label>{i18n._(AI_CONSENT_COPY.close)}</Button.Label>
            </Button>
          )}
        </View>
      </View>
    </Modal>
  );
}

function DisclosureRow({
  icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <View className="flex-row items-start gap-3">
      <ToneIcon icon={icon} tone="signal" size="sm" />
      <View className="flex-1 gap-1.5">
        <Text accessibilityRole="header" className="font-sans text-base font-semibold text-ink">
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}

function Body({ children, testID }: { children: ReactNode; testID?: string }) {
  return (
    <Text testID={testID} className="font-sans text-sm leading-relaxed text-ink-2">
      {children}
    </Text>
  );
}

/**
 * The consent flow for one screen: the person's consent and the server's
 * provider, the sheet to render, and `withConsent(action)`, which runs
 * `action` at once when consent is on and otherwise opens the sheet and runs
 * it after "Agree and turn on" succeeds. Nothing is sent before that.
 */
export function useAiConsentFlow() {
  const queryClient = useQueryClient();
  const provider = useAiProvider();
  const consent = useQuery(orpc.ai.consent.get.queryOptions({ input: {} }));
  const [open, setOpen] = useState(false);
  const after = useRef<(() => void) | null>(null);
  const granted = isAiConsentGranted(consent.data);

  const grant = useMutation(
    orpc.ai.consent.grant.mutationOptions({
      onSuccess: () => {
        setOpen(false);
        const next = after.current;
        after.current = null;
        next?.();
      },
      onSettled: () => void queryClient.invalidateQueries({ queryKey: orpc.ai.consent.key() }),
    }),
  );

  const close = () => {
    after.current = null;
    grant.reset();
    setOpen(false);
  };

  /**
   * Runs `action` when consent is on. While consent is still unknown (loading
   * or failed to load) it runs too: the server refuses any AI call without a
   * grant, so nothing can leave before the person agrees.
   */
  const withConsent = (action: () => void) => {
    if (granted || consent.data === undefined) {
      action();
      return;
    }
    after.current = action;
    grant.reset();
    setOpen(true);
  };

  /** Opens the sheet to ask for consent (the Settings switch). */
  const requestConsent = () => {
    after.current = null;
    grant.reset();
    setOpen(true);
  };

  const showDetails = () => {
    after.current = null;
    grant.reset();
    setOpen(true);
  };

  const sheet = (
    <AiConsentSheet
      visible={open}
      mode={granted ? "details" : "consent"}
      provider={provider.data}
      agreeing={grant.isPending}
      failed={grant.isError}
      onAgree={() => grant.mutate({})}
      onClose={close}
    />
  );

  return { consent, provider, granted, grant, withConsent, requestConsent, showDetails, sheet };
}

/**
 * One line naming who writes the Coach's replies ("Replies are generated by
 * Anthropic."), or that AI isn't available here, with a link to the sheet.
 */
export function AiProviderNote({
  provider,
  onDetails,
}: {
  provider: AiProviderLike | undefined;
  onDetails: () => void;
}) {
  const { i18n } = useLingui();
  return (
    <Text testID="ai-provider-note" className="font-sans text-sm leading-relaxed text-ink-3">
      {i18n._(aiProviderNoteLine(provider))}{" "}
      <Text
        accessibilityRole="link"
        onPress={onDetails}
        className="font-semibold text-ink-2 underline"
      >
        {i18n._(AI_PROVIDER_NOTE_LINK)}
      </Text>
    </Text>
  );
}
