import { createHmac } from "node:crypto";
import type {
  AnalyticsService,
  ApprovedAnalyticsEvent,
  ServerAnalyticsEvent,
} from "@openvalens/api/contracts/analytics";
import type { Database } from "@openvalens/db";
import { analyticsConsent } from "@openvalens/db/schema/analytics";
import { eq } from "drizzle-orm";

const POSTHOG_CAPTURE_URL = "https://eu.i.posthog.com/i/v0/e/";
const CAPTURE_TIMEOUT_MS = 3_000;
const MAX_ACK_BYTES = 128;

type AnalyticsEvent = ApprovedAnalyticsEvent | ServerAnalyticsEvent;

/** `once`: a person has at most one of these ever; `daily`: at most one per UTC day. */
const EVENTS: Record<AnalyticsEvent, { repeats: "once" | "daily" }> = {
  preferences_opened: { repeats: "daily" },
  signed_up: { repeats: "once" },
  onboarding_completed: { repeats: "once" },
  user_active: { repeats: "daily" },
  subscription_started: { repeats: "daily" },
};

export type AnalyticsConfig = {
  enabled: boolean;
  projectToken?: string;
  ipCaptureDisabled: boolean;
  /**
   * What applies to a person who never touched the setting: on in Cloud, off
   * on a self-hosted server. A saved choice always wins.
   */
  defaultEnabled: boolean;
  /** Keys the pseudonymous ids. Never sent. */
  idKey: string;
};

/** The key for the ids below, separate from every other use of the server secret. */
export function deriveAnalyticsIdKey(serverSecret: string): string {
  return createHmac("sha256", serverSecret).update("openvalens:analytics-id:v1").digest("hex");
}

/** A stable UUID that cannot be traced back to its input without the key. */
function keyedUuid(key: string, input: string): string {
  const bytes = createHmac("sha256", key).update(input).digest().subarray(0, 16);
  bytes[6] = (bytes[6]! & 0x0f) | 0x80;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export class AnalyticsUnavailableError extends Error {
  constructor() {
    super("Analytics is unavailable.");
    this.name = "AnalyticsUnavailableError";
  }
}

export function createAnalyticsService(
  db: Database,
  config: AnalyticsConfig,
  fetchImpl: typeof fetch = globalThis.fetch,
): AnalyticsService {
  const projectToken = config.projectToken?.trim();
  const available = Boolean(config.enabled && projectToken && config.ipCaptureDisabled);

  async function readPreference(userId: string) {
    const [row] = await db
      .select({ enabled: analyticsConsent.enabled })
      .from(analyticsConsent)
      .where(eq(analyticsConsent.userId, userId))
      .limit(1);
    return { enabled: row?.enabled ?? (available && config.defaultEnabled), available };
  }

  return {
    getPreference: readPreference,

    async setPreference(userId, enabled) {
      if (enabled && !available) throw new AnalyticsUnavailableError();
      await db
        .insert(analyticsConsent)
        .values({ userId, enabled, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: analyticsConsent.userId,
          set: { enabled, updatedAt: new Date() },
        });
      return await readPreference(userId);
    },

    async capture(userId, event, details = {}) {
      if (!available || !Object.hasOwn(EVENTS, event)) return false;
      const at = details.at ?? new Date();
      // The same event for the same person (and day) always gets the same id, so
      // PostHog keeps one copy when a restart or a second client sends it again.
      const occurrence = EVENTS[event].repeats === "once" ? "" : at.toISOString().slice(0, 10);

      try {
        return await db.transaction(async (tx) => {
          const [consent] = await tx
            .select({ enabled: analyticsConsent.enabled })
            .from(analyticsConsent)
            .where(eq(analyticsConsent.userId, userId))
            .for("share")
            .limit(1);

          if (!(consent?.enabled ?? config.defaultEnabled)) return false;

          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), CAPTURE_TIMEOUT_MS);
          try {
            const response = await fetchImpl(POSTHOG_CAPTURE_URL, {
              method: "POST",
              redirect: "error",
              signal: controller.signal,
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                api_key: projectToken,
                event,
                uuid: keyedUuid(config.idKey, `event:${userId}:${event}:${occurrence}`),
                distinct_id: keyedUuid(config.idKey, `person:${userId}`),
                timestamp: at.toISOString(),
                properties: {
                  $process_person_profile: false,
                  $geoip_disable: true,
                  ...(details.platform ? { platform: details.platform } : {}),
                },
              }),
            });
            if (response.status !== 200 || !response.body) {
              await response.body?.cancel().catch(() => undefined);
              return false;
            }

            const reader = response.body.getReader();
            const chunks: Uint8Array[] = [];
            let size = 0;
            let finished = false;
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) {
                  finished = true;
                  break;
                }
                size += value.byteLength;
                if (size > MAX_ACK_BYTES) return false;
                chunks.push(value);
              }
              const bytes = new Uint8Array(size);
              let offset = 0;
              for (const chunk of chunks) {
                bytes.set(chunk, offset);
                offset += chunk.byteLength;
              }
              try {
                return (
                  (JSON.parse(new TextDecoder().decode(bytes)) as { status?: unknown }).status ===
                  "ok"
                );
              } catch {
                return false;
              }
            } finally {
              if (!finished) await reader.cancel().catch(() => undefined);
              reader.releaseLock();
            }
          } finally {
            clearTimeout(timeout);
            controller.abort();
          }
        });
      } catch {
        return false;
      }
    },
  };
}
