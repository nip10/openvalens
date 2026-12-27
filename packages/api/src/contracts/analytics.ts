import { z } from "zod";

/**
 * The only event the clients send. Event names are added here together with a
 * real sender, never ahead of one: an approved name with no sender is a promise
 * the product does not keep.
 */
export const approvedAnalyticsEventSchema = z.enum(["preferences_opened"]);

export type ApprovedAnalyticsEvent = z.infer<typeof approvedAnalyticsEventSchema>;

/**
 * Events the server records itself. General milestones only: never a health
 * feature's name, which would say something about the person's health.
 */
export type ServerAnalyticsEvent =
  | "signed_up"
  | "onboarding_completed"
  | "user_active"
  | "subscription_started";

/** The kind of client a request came from; nothing finer (no version, model or OS release). */
export type AnalyticsPlatform = "web" | "ios" | "android";

export const analyticsPreferenceSchema = z.strictObject({
  enabled: z.boolean(),
  available: z.boolean(),
});

export const analyticsCaptureResultSchema = z.strictObject({ accepted: z.boolean() });

/** Narrow server-injected analytics capability; it accepts no request context. */
export type AnalyticsService = {
  getPreference(userId: string): Promise<{ enabled: boolean; available: boolean }>;
  setPreference(
    userId: string,
    enabled: boolean,
  ): Promise<{ enabled: boolean; available: boolean }>;
  capture(
    userId: string,
    event: ApprovedAnalyticsEvent | ServerAnalyticsEvent,
    details?: { platform?: AnalyticsPlatform; at?: Date },
  ): Promise<boolean>;
};
