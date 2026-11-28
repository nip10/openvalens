import { Trans, useLingui } from "@lingui/react/macro";
import {
  AI_CONSENT_COPY,
  aiReceiverLine,
  canTurnOnAi,
  type AiProviderLike,
} from "@openvalens/api/presenters/ai-consent";
import type { AppRouterClient } from "@openvalens/api/routers/index";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@openvalens/ui/components/alert-dialog";
import { Button } from "@openvalens/ui/components/button";
import { Skeleton } from "@openvalens/ui/components/skeleton";
import { Switch } from "@openvalens/ui/components/switch";

import { Building2, MessageSquareText, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import type { ReactNode } from "react";

import { ErrorState, Section, ToneIcon } from "@/components/page";
import { SettingsGroup, SettingsRow } from "@/components/settings-rows";

/**
 * Per-user AI consent state (Issue #123), derived from the oRPC output type
 * rather than re-imported from `@openvalens/ai`, so the web app stays a pure
 * API consumer.
 */
export type AiConsentState = NonNullable<
  Awaited<ReturnType<AppRouterClient["ai"]["consent"]["get"]>>
>;

export type AiConsentCardProps = {
  status: "pending" | "error" | "ready";
  state: AiConsentState | null;
  /** A grant/revoke mutation is in flight. */
  isPending: boolean;
  confirmOpen: boolean;
  onConfirmOpenChange: (open: boolean) => void;
  /** Who would receive Coach messages (`ai.provider`); `undefined` while unknown. */
  provider?: AiProviderLike;
  /** The consent dialog shown before granting (Apple 5.1.1(i), 5.1.2(i)). */
  grantOpen: boolean;
  onGrantOpenChange: (open: boolean) => void;
  onRetry: () => void;
  /** Only the consent dialog's "Agree and turn on" calls this. */
  onGrant: () => void;
  onRequestRevoke: () => void;
  onRevoke: () => void;
};

function formatGrantedAt(iso: string): string {
  return new Date(iso).toLocaleDateString();
}

/**
 * Presentational AI consent card. Free of data hooks and API imports (it only
 * reads the Lingui context) so it can be rendered and inspected in isolation
 * by tests; the connected
 * {@link AiConsentSection} supplies the query/mutation wiring. Turning the
 * switch on opens the consent dialog (what is sent, who receives it); only its
 * "Agree and turn on" grants.
 */
export function AiConsentCard({
  status,
  state,
  isPending,
  confirmOpen,
  onConfirmOpenChange,
  provider,
  grantOpen,
  onGrantOpenChange,
  onRetry,
  onGrant,
  onRequestRevoke,
  onRevoke,
}: AiConsentCardProps) {
  const granted = state !== null && state.granted && state.revokedAt === null;
  const { t, i18n } = useLingui();
  const canAgree = canTurnOnAi(provider);
  const unavailable = provider?.configured === false;

  return (
    <Section
      title={<Trans>AI processing</Trans>}
      icon={Sparkles}
      tone="signal"
      info={
        <Trans comment="safety">
          AI features are opt-in and revocable. This setting applies only to you and is independent
          of your organization or owner role.
        </Trans>
      }
    >
      {status === "pending" ? (
        <Skeleton className="h-12 w-full" />
      ) : status === "error" ? (
        <ErrorState
          title={<Trans>Could not load AI consent.</Trans>}
          action={
            <Button variant="outline" size="sm" onClick={onRetry}>
              <Trans>Retry</Trans>
            </Button>
          }
        />
      ) : (
        <SettingsGroup>
          <SettingsRow
            icon={UserCheck}
            label={
              granted && state
                ? t({
                    message: `Granted on ${formatGrantedAt(state.grantedAt)}`,
                    comment: "safety",
                  })
                : t({ message: "Not granted", comment: "safety" })
            }
            description={
              unavailable
                ? i18n._(AI_CONSENT_COPY.unavailable)
                : granted && state
                  ? t({ message: `Consent version ${state.consentVersion}`, comment: "safety" })
                  : t({
                      message: "Turn on to let AI features process your data.",
                      comment: "safety",
                    })
            }
          >
            <Switch
              aria-label={t({ message: "AI processing consent", comment: "safety" })}
              checked={granted}
              disabled={isPending}
              onCheckedChange={(checked) => {
                if (checked) onGrantOpenChange(true);
                else onRequestRevoke();
              }}
            />
          </SettingsRow>
        </SettingsGroup>
      )}
      <AlertDialog open={confirmOpen} onOpenChange={onConfirmOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <Trans comment="safety">Revoke AI consent?</Trans>
            </AlertDialogTitle>
            <AlertDialogDescription>
              <Trans comment="safety">
                AI features will stop processing your data until you turn consent back on. Your
                existing records are not deleted.
              </Trans>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Trans>Cancel</Trans>
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onRevoke}>
              <Trans>Revoke</Trans>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={grantOpen} onOpenChange={onGrantOpenChange}>
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>{i18n._(AI_CONSENT_COPY.title)}</AlertDialogTitle>
            <AlertDialogDescription>{i18n._(AI_CONSENT_COPY.intro)}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4 text-sm text-ink-2">
            <DisclosureRow icon={MessageSquareText} title={i18n._(AI_CONSENT_COPY.sentHeading)}>
              <p>{i18n._(AI_CONSENT_COPY.sent)}</p>
              <p>{i18n._(AI_CONSENT_COPY.records)}</p>
              <p>{i18n._(AI_CONSENT_COPY.optIn)}</p>
            </DisclosureRow>
            <DisclosureRow icon={Building2} title={i18n._(AI_CONSENT_COPY.receiverHeading)}>
              <p data-testid="ai-consent-receiver">{i18n._(aiReceiverLine(provider))}</p>
            </DisclosureRow>
            <DisclosureRow icon={ShieldCheck} title={i18n._(AI_CONSENT_COPY.controlHeading)}>
              <p>{i18n._(AI_CONSENT_COPY.control)}</p>
              {provider?.privacyUrl ? (
                <a
                  href={provider.privacyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-ink-2 underline decoration-signal underline-offset-[0.15em]"
                >
                  {i18n._(AI_CONSENT_COPY.privacyLink)}
                </a>
              ) : null}
            </DisclosureRow>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {i18n._(canAgree ? AI_CONSENT_COPY.notNow : AI_CONSENT_COPY.close)}
            </AlertDialogCancel>
            {canAgree ? (
              <AlertDialogAction
                data-testid="ai-consent-agree"
                disabled={isPending}
                onClick={() => {
                  onGrantOpenChange(false);
                  onGrant();
                }}
              >
                {i18n._(AI_CONSENT_COPY.agree)}
              </AlertDialogAction>
            ) : null}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Section>
  );
}

function DisclosureRow({
  icon,
  title,
  children,
}: {
  icon: typeof Sparkles;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex items-start gap-3">
      <ToneIcon icon={icon} tone="signal" size="sm" />
      <div className="grid gap-1.5">
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        {children}
      </div>
    </section>
  );
}
