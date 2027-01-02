import { createHash } from "node:crypto";
import type { Database } from "@openvalens/db";
import { isMemberPrivateEvent, isMemberPrivateMetric } from "@openvalens/db/member-private";
import { healthEvent, metricDefinition, metricSample } from "@openvalens/db/schema/health-record";
import {
  buildIngestDefinitionRow,
  normalizeMetricSample,
  resolveCanonicalMetricCode,
  stableSerialize,
} from "@openvalens/health-record";
import { and, eq } from "drizzle-orm";

import {
  adaptHealthConnectCanonicalRecords,
  type CanonicalHealthEventWriteIntent,
  type CanonicalMetricWriteIntent,
  type CanonicalWriteIntent,
  type MOBILE_INGESTION_PROVIDERS,
} from "./health-connect";

/**
 * Persist Health Connect records as canonical `metric_sample` /
 * `health_event` rows, ported from anchovy `persist-canonical-records.ts`.
 *
 * Deviations:
 * - Metric definitions are resolved (or registered) per organization. The
 *   source passed hardcoded ids `{ weight: 1, steps: 2, heart_rate: 3 }`,
 *   which are serial ids of arbitrary tenants.
 * - Inserts skip `(organization_id, dedupe_hash)` conflicts, so replaying
 *   an artifact is idempotent; skipped rows are counted as duplicates. The
 *   source's plain insert would fail the whole job on a re-run.
 * Dedupe hashes:
 * - `legacy` (anchovy envelope replay): computed exactly as in the source,
 *   including the full raw record.
 * - `mobile` (`mobile.ingestBatch`): keyed on provider, type, external record
 *   id, source revision (`lastModifiedAt`) and time/value, so re-serializing
 *   a record client-side never creates a duplicate row, while an edited
 *   record (new `lastModifiedAt`) is stored as a new version.
 */
type Tx = Pick<Database, "select" | "insert">;

/** Rows per insert, well under PostgreSQL's 65,535 parameters per statement. */
const SAMPLE_CHUNK_ROWS = 1_000;

export type PersistCanonicalRecordsResult = {
  metricSampleCount: number;
  healthEventCount: number;
  duplicateCount: number;
  rejectedCount: number;
};

export type CanonicalRowRef =
  | {
      table: "metric_sample";
      id: number;
      /** What was stored, for domain bridges (e.g. body weight). */
      metric: {
        code: string;
        sampledAt: string;
        value: number;
        unit: string;
        externalId: string | null;
        sourceApp: string | null;
        scaleComposition?: CanonicalMetricWriteIntent["scaleComposition"];
      };
    }
  | { table: "health_event"; id: number; event?: { at: string; endAt: string } };

export type PersistCanonicalIntentsResult = PersistCanonicalRecordsResult & {
  /** Rows actually inserted by this call (duplicates excluded), for provenance links. */
  inserted: CanonicalRowRef[];
};

/**
 * Phone providers, or a cloud wearable adapter id (`oura`, `whoop`, …, #60).
 * Cloud adapters use the `mobile` dedupe key too: it is keyed on provider,
 * type, external record id, revision and time/value.
 */
type Provider = (typeof MOBILE_INGESTION_PROVIDERS)[number] | (string & {});

function dedupeHash(kind: "metric_sample" | "health_event", payload: Record<string, unknown>) {
  return createHash("sha256")
    .update(`${kind}:${stableSerialize(payload)}`)
    .digest("hex");
}

function mobileMetricKey(
  provider: Provider,
  intent: CanonicalMetricWriteIntent,
  value: number,
  unit: string,
) {
  return {
    provider,
    canonicalType: intent.canonicalType,
    externalId: intent.externalId,
    lastModifiedAt: intent.lastModifiedAt ?? null,
    sampledAt: intent.sampledAt,
    value,
    unit,
  };
}

function mobileEventKey(provider: Provider, intent: CanonicalHealthEventWriteIntent) {
  return {
    provider,
    canonicalType: intent.canonicalType,
    externalId: intent.sourceEventId,
    lastModifiedAt: intent.lastModifiedAt ?? null,
    eventAt: intent.eventAt,
    endAt: intent.endAt,
  };
}

/**
 * The `mobile` dedupe hash a write intent is stored under, or `null` when the
 * intent would be rejected. Cloud wearable sync (#60) uses it to tell which
 * stored row is the current version of a re-fetched record.
 */
export function mobileIntentDedupeHash(
  provider: Provider,
  intent: CanonicalWriteIntent,
  ownerUserId?: string | null,
): string | null {
  if (intent.kind === "health_event")
    return dedupeHash("health_event", {
      ...mobileEventKey(provider, intent),
      ...(intent.canonicalType === "sleep_session" ? { ownerUserId: ownerUserId ?? null } : {}),
    });
  const normalized = normalizeMetricSample({
    metricCode: intent.canonicalType,
    value: intent.value,
    unit: intent.unit,
  });
  if (normalized.qualityFlags.some((flag) => flag !== "unit_mismatch")) return null;
  return dedupeHash(
    "metric_sample",
    mobileMetricKey(provider, intent, normalized.value, normalized.unit),
  );
}

async function metricDefinitionId(
  tx: Tx,
  organizationId: string,
  code: string,
  cache: Map<string, number>,
) {
  const cached = cache.get(code);
  if (cached !== undefined) return cached;
  const resolved = resolveCanonicalMetricCode({ metricCode: code });
  if (!resolved) throw new Error(`Unknown canonical metric: ${code}`);
  const row = buildIngestDefinitionRow({ organizationId, resolved });
  await tx
    .insert(metricDefinition)
    .values({ ...row, valueType: row.valueType as "number" | "text" | "boolean" | "json" })
    .onConflictDoNothing({ target: [metricDefinition.organizationId, metricDefinition.code] });
  const [definition] = await tx
    .select({ id: metricDefinition.id })
    .from(metricDefinition)
    .where(
      and(eq(metricDefinition.organizationId, organizationId), eq(metricDefinition.code, row.code)),
    )
    .limit(1);
  if (!definition) throw new Error("Metric definition was not resolvable.");
  cache.set(code, definition.id);
  return definition.id;
}

export async function persistCanonicalRecords(
  tx: Tx,
  input: {
    organizationId: string;
    dataSourceId: number | null;
    ingestionBatchId: number | null;
    provider: "health_connect";
    /** The connection's member, for the readings that belong to one (#509). */
    ownerUserId?: string | null;
    records: unknown[];
  },
): Promise<PersistCanonicalRecordsResult> {
  const intents = adaptHealthConnectCanonicalRecords(input.records);
  const { inserted: _inserted, ...result } = await persistCanonicalIntents(tx, {
    ...input,
    intents,
    dedupe: "legacy",
  });
  return { ...result, rejectedCount: result.rejectedCount + input.records.length - intents.length };
}

export async function persistCanonicalIntents(
  tx: Tx,
  input: {
    organizationId: string;
    dataSourceId: number | null;
    ingestionBatchId: number | null;
    provider: Provider;
    /** Resolved from the authenticated provider connection, never batch payload. */
    ownerUserId?: string | null;
    intents: CanonicalWriteIntent[];
    dedupe: "legacy" | "mobile";
  },
): Promise<PersistCanonicalIntentsResult> {
  const { intents } = input;
  const definitions = new Map<string, number>();
  const result: PersistCanonicalIntentsResult = {
    metricSampleCount: 0,
    healthEventCount: 0,
    duplicateCount: 0,
    rejectedCount: 0,
    inserted: [],
  };

  let samples: {
    intent: CanonicalMetricWriteIntent;
    value: number;
    row: typeof metricSample.$inferInsert & { dedupeHash: string; unit: string };
  }[] = [];
  const flushSamples = async () => {
    if (!samples.length) return;
    const pending = samples;
    samples = [];
    const stored = await tx
      .insert(metricSample)
      .values(pending.map((sample) => sample.row))
      .onConflictDoNothing({ target: [metricSample.organizationId, metricSample.dedupeHash] })
      .returning({ id: metricSample.id, dedupeHash: metricSample.dedupeHash });
    const ids = new Map(stored.map((row) => [row.dedupeHash, row.id]));
    for (const { intent, value, row } of pending) {
      const id = ids.get(row.dedupeHash);
      if (id === undefined) {
        result.duplicateCount += 1;
        continue;
      }
      // A repeat of the same reading inside this chunk is a duplicate.
      ids.delete(row.dedupeHash);
      result.metricSampleCount += 1;
      result.inserted.push({
        table: "metric_sample",
        id,
        metric: {
          code: intent.canonicalType,
          sampledAt: intent.sampledAt,
          unit: row.unit,
          value,
          externalId: intent.externalId,
          sourceApp: intent.sourceApp,
          ...(intent.scaleComposition ? { scaleComposition: intent.scaleComposition } : {}),
        },
      });
    }
  };

  for (const intent of intents) {
    if (intent.kind === "metric_sample") {
      const normalized = normalizeMetricSample({
        metricCode: intent.canonicalType,
        value: intent.value,
        unit: intent.unit,
      });
      const flags = normalized.qualityFlags;
      if (
        flags.includes("unknown_metric") ||
        flags.includes("non_finite_value") ||
        flags.includes("negative_value")
      ) {
        result.rejectedCount += 1;
        continue;
      }
      samples.push({
        intent,
        value: normalized.value,
        row: {
          organizationId: input.organizationId,
          // Weigh-ins, body composition and sleep belong to the device owner (#509).
          userId: isMemberPrivateMetric(intent.canonicalType) ? (input.ownerUserId ?? null) : null,
          metricDefinitionId: await metricDefinitionId(
            tx,
            input.organizationId,
            intent.canonicalType,
            definitions,
          ),
          dataSourceId: input.dataSourceId,
          ingestionBatchId: input.ingestionBatchId,
          sampledAt: new Date(intent.sampledAt),
          numericValue: normalized.value,
          textValue: null,
          unit: normalized.unit,
          externalSampleId: intent.externalId,
          dedupeHash: dedupeHash(
            "metric_sample",
            input.dedupe === "mobile"
              ? mobileMetricKey(input.provider, intent, normalized.value, normalized.unit)
              : {
                  canonicalType: intent.canonicalType,
                  sampledAt: intent.sampledAt,
                  value: normalized.value,
                  unit: normalized.unit,
                  externalId: intent.externalId,
                  rawRecord: intent.rawRecord,
                },
          ),
          metadataJson: {
            ...intent.detail,
            provider: input.provider,
            canonicalType: intent.canonicalType,
            sourceApp: intent.sourceApp,
            ...(intent.endAt ? { endAt: intent.endAt } : {}),
            ...(intent.lastModifiedAt ? { lastModifiedAt: intent.lastModifiedAt } : {}),
            rawRecord: intent.rawRecord,
            ...(flags.length ? { normalizationFlags: flags } : {}),
          },
        },
      });
      if (samples.length >= SAMPLE_CHUNK_ROWS) await flushSamples();
      continue;
    }

    const inserted = await tx
      .insert(healthEvent)
      .values({
        organizationId: input.organizationId,
        // Sleep nights and device workouts belong to the connection's member.
        // Only sleep carries the owner in its dedupe hash: adding it for
        // workouts would duplicate every stored workout on the next re-sync.
        userId: isMemberPrivateEvent(intent.canonicalType) ? (input.ownerUserId ?? null) : null,
        dataSourceId: input.dataSourceId,
        ingestionBatchId: input.ingestionBatchId,
        eventType: intent.canonicalType,
        eventAt: new Date(intent.eventAt),
        title: intent.title,
        payloadJson: {
          provider: input.provider,
          canonicalType: intent.canonicalType,
          sourceApp: intent.sourceApp,
          ...(intent.endAt ? { endAt: intent.endAt } : {}),
          ...(intent.lastModifiedAt ? { lastModifiedAt: intent.lastModifiedAt } : {}),
          ...intent.payloadJson,
          rawRecord: intent.rawRecord,
        },
        sourceEventId: intent.sourceEventId,
        dedupeHash: dedupeHash(
          "health_event",
          input.dedupe === "mobile"
            ? {
                ...mobileEventKey(input.provider, intent),
                ...(intent.canonicalType === "sleep_session"
                  ? { ownerUserId: input.ownerUserId ?? null }
                  : {}),
              }
            : {
                canonicalType: intent.canonicalType,
                eventAt: intent.eventAt,
                endAt: intent.endAt,
                title: intent.title,
                sourceEventId: intent.sourceEventId,
                payloadJson: intent.payloadJson,
                rawRecord: intent.rawRecord,
              },
        ),
      })
      .onConflictDoNothing({ target: [healthEvent.organizationId, healthEvent.dedupeHash] })
      .returning({ id: healthEvent.id });
    if (inserted[0]) {
      result.healthEventCount += 1;
      result.inserted.push({
        table: "health_event",
        id: inserted[0].id,
        ...(intent.endAt && { event: { at: intent.eventAt, endAt: intent.endAt } }),
      });
    } else result.duplicateCount += 1;
  }
  await flushSamples();
  return result;
}
