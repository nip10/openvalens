import type { AnalyticsPlatform, AnalyticsService } from "@openvalens/api/contracts/analytics";

/** A sign-up is reported from the person's first requests, so only while the account is this new. */
const NEW_ACCOUNT_MS = 48 * 60 * 60 * 1000;

type Visitor = {
  userId: string;
  accountCreatedAt: Date;
  /** The shared demo account and administrators acting as someone else are not usage. */
  excluded: boolean;
  userAgent: string | undefined;
};

/** Web, iOS or Android from the user agent, which itself is never sent on. */
export function platformFrom(userAgent: string | undefined): AnalyticsPlatform | undefined {
  if (!userAgent) return undefined;
  if (userAgent.startsWith("Mozilla/")) return "web";
  if (/\b(CFNetwork|Darwin)\b/.test(userAgent)) return "ios";
  if (/\bokhttp\b/i.test(userAgent)) return "android";
  return undefined;
}

/**
 * Records that a person used OpenValens, at most once a day each, whichever
 * client they use. Says nothing about what they did. Never delays or fails the
 * request it is called from.
 */
export function createActivityAnalytics(
  analytics: AnalyticsService,
  now: () => Date = () => new Date(),
) {
  let day = "";
  const seen = new Set<string>();

  return function recordActivity(visitor: Visitor): void {
    if (visitor.excluded) return;
    const at = now();
    const today = at.toISOString().slice(0, 10);
    if (today !== day) {
      day = today;
      seen.clear();
    }
    if (seen.has(visitor.userId)) return;
    seen.add(visitor.userId);

    const platform = platformFrom(visitor.userAgent);
    const details = platform ? { platform } : {};
    const createdAt = visitor.accountCreatedAt;
    if (at.getTime() - createdAt.getTime() < NEW_ACCOUNT_MS) {
      void analytics
        .capture(visitor.userId, "signed_up", { ...details, at: createdAt })
        .catch(() => undefined);
    }
    void analytics
      .capture(visitor.userId, "user_active", { ...details, at })
      .catch(() => undefined);
  };
}
