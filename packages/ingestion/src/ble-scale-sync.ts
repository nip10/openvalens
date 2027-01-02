import { createHash } from "node:crypto";
import { createAutoReconciliationTxService } from "@openvalens/body";
import { lockNutritionSafetyUser, type Database } from "@openvalens/db";
import { bodyCompEvent, weightEvent } from "@openvalens/db/schema/body";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { localDateIn } from "./healthkit-sleep";
import { persistCanonicalIntents } from "./persist-canonical-records";

type Reading = {
  measuredAt: string;
  weightKg: number;
  bodyFatPercent?: number;
  bodyWaterPercent?: number;
};

const provider = "ble_scale_sync";

/**
 * The export carries no stable device or reading ID. Accept at most one
 * bridge reading per member and exact instant. Never combine nearby times
 * or use a profile name from the file as an owner. The transaction lock is
 * shared with direct weight ingestion and manual overrides.
 */
export async function importBleScaleSync(
  db: Database,
  input: {
    organizationId: string;
    userId: string;
    timeZone: string;
    readings: readonly Reading[];
  },
) {
  const { organizationId, userId, timeZone, readings } = input;
  return db.transaction(async (tx) => {
    await lockNutritionSafetyUser(tx, userId);
    // Older phone records can omit the fractional seconds for a whole second.
    const times = readings.flatMap(({ measuredAt }) =>
      measuredAt.endsWith(".000Z") ? [measuredAt, measuredAt.replace(".000Z", "Z")] : [measuredAt],
    );
    const existing = await tx
      .select({ measuredAt: weightEvent.measuredAt, weightKg: weightEvent.weightKg })
      .from(weightEvent)
      .where(
        and(
          eq(weightEvent.organizationId, organizationId),
          eq(weightEvent.userId, userId),
          isNull(weightEvent.supersededAt),
          inArray(weightEvent.measuredAt, times),
        ),
      );
    const counts = { imported: 0, duplicates: 0, conflicts: 0 };
    const pending = new Map<string, Reading>();
    for (const reading of readings) {
      const match = existing.filter(
        (row) => new Date(row.measuredAt).toISOString() === reading.measuredAt,
      );
      if (match.length) {
        // Allow PostgreSQL real precision loss, never round distinct readings together.
        if (match.some((row) => Math.abs(row.weightKg - reading.weightKg) < 0.00005))
          counts.duplicates++;
        else counts.conflicts++;
        continue;
      }
      const key = createHash("sha256")
        .update(JSON.stringify([organizationId, userId, reading.measuredAt]))
        .digest("hex");
      pending.set(`bss:v1:${key}`, reading);
    }
    if (!pending.size) return counts;
    const result = await persistCanonicalIntents(tx, {
      organizationId,
      ownerUserId: userId,
      provider,
      dataSourceId: null,
      ingestionBatchId: null,
      dedupe: "mobile",
      intents: Array.from(pending, ([externalId, reading]) => ({
        kind: "metric_sample",
        canonicalType: "weight",
        sampledAt: reading.measuredAt,
        value: reading.weightKg,
        unit: "kg",
        externalId,
        sourceApp: "BLE Scale Sync",
        rawRecord: {},
      })),
    });
    if (result.rejectedCount) throw new Error("Scale import rejected");
    counts.duplicates += result.duplicateCount;
    const body = createAutoReconciliationTxService(tx, tx);
    for (const row of result.inserted) {
      if (row.table !== "metric_sample" || !row.metric.externalId)
        throw new Error("Missing weight reference");
      const reading = pending.get(row.metric.externalId);
      if (!reading) throw new Error("Unknown weight reference");
      const { measuredAt, bodyFatPercent, bodyWaterPercent } = reading;
      const weight = {
        organizationId,
        userId,
        date: localDateIn(measuredAt, timeZone),
        measuredAt,
        weightKg: row.metric.value,
      };
      await body.ingestAutoWeightEvent({
        ...weight,
        sourceDetail: "BLE Scale Sync",
        metadataJson: { provider, metricSampleId: row.id, externalRecordId: row.metric.externalId },
      });
      // Exporters can mix measured and formula-derived values. Keep them out
      // of the manufacturer's and OpenValens' own method columns.
      if (bodyFatPercent !== undefined || bodyWaterPercent !== undefined)
        await tx.insert(bodyCompEvent).values({
          ...weight,
          weightMetricSampleId: row.id,
          source: provider,
          bodyFatPct: bodyFatPercent,
          metadataJson: { version: 1, bleScaleSync: { bodyFatPercent, bodyWaterPercent } },
        });
      counts.imported++;
    }
    return counts;
  });
}
