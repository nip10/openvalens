import type { Database } from "@openvalens/db";
import { metricDefinition, metricSample, healthEvent } from "@openvalens/db/schema/health-record";
import { plainWaterEntry, plainWaterPreference } from "@openvalens/db/schema/nutrition";
import { labReadingUnit, referenceRangeFromSample } from "@openvalens/labs";
import { readNutritionTargetSettings, type NutritionScope } from "@openvalens/nutrition";
import { and, asc, eq, isNull, like, or, sql } from "drizzle-orm";
import type { CorrectRecordInput, SavedRecord, SavedRecordRef } from "./contracts/saved-record";
import { raiseApiError } from "./index";
import { checkManualSleepWindow, manualSleepDedupeHash } from "./presenters/manual-sleep";

/** A stale tab may still send with the new workspace's cookie. This value
 * can only refuse a write, never select an owner or grant access. */
export function assertSaveScope(
  authz: { user: { id: string }; activeOrganizationId: string },
  expected?: string,
) {
  const owner = { userId: authz.user.id, organizationId: authz.activeOrganizationId };
  if (expected !== undefined && expected !== owner.userId + ":" + owner.organizationId)
    throw raiseApiError("PERMISSION_DENIED", "The active workspace has changed.");
  return owner;
}

const ownReading = (owner: NutritionScope) =>
  and(
    eq(metricSample.organizationId, owner.organizationId),
    isNull(metricSample.supersededAt),
    isNull(metricSample.dataSourceId),
    sql`${metricSample.metadataJson}->>'ingestedByUserId' = ${owner.userId}`,
    sql`${metricSample.metadataJson}->'aiApp' is null`,
    or(isNull(metricSample.userId), eq(metricSample.userId, owner.userId)),
  );
const ownSleep = (owner: NutritionScope) =>
  and(
    eq(healthEvent.organizationId, owner.organizationId),
    eq(healthEvent.userId, owner.userId),
    eq(healthEvent.eventType, "sleep_session"),
    isNull(healthEvent.supersededAt),
    isNull(healthEvent.dataSourceId),
    sql`${healthEvent.payloadJson}->>'entryMode' = 'manual'`,
    sql`${healthEvent.payloadJson}->'aiApp' is null`,
  );
type Candidate = { createdAt: Date; record: SavedRecord };

async function reading(
  db: Database,
  owner: NutritionScope,
  ref?: SavedRecordRef,
): Promise<Candidate | null> {
  const [row] = await db
    .select({
      id: metricSample.id,
      at: metricSample.sampledAt,
      createdAt: metricSample.createdAt,
      value: metricSample.numericValue,
      unit: metricSample.unit,
      metadata: metricSample.metadataJson,
      markerUnit: metricDefinition.unit,
      code: metricDefinition.code,
      displayName: metricDefinition.displayName,
    })
    .from(metricSample)
    .innerJoin(
      metricDefinition,
      and(
        eq(metricDefinition.id, metricSample.metricDefinitionId),
        eq(metricDefinition.organizationId, owner.organizationId),
      ),
    )
    .where(
      and(
        ownReading(owner),
        ref ? eq(metricSample.id, ref.id) : sql`${metricSample.metadataJson}->>'firstRun' = 'true'`,
        or(
          eq(metricDefinition.code, "weight"),
          sql`starts_with(${metricDefinition.code},'blood_marker_')`,
        ),
      ),
    )
    .orderBy(asc(metricSample.createdAt), asc(metricSample.id))
    .limit(1);
  if (!row || row.value === null) return null;
  const base = { id: row.id, at: row.at.toISOString(), value: row.value };
  const record: SavedRecord =
    row.code === "weight"
      ? { ...base, kind: "weight", unit: "kg" }
      : {
          ...base,
          kind: "lab",
          unit: labReadingUnit(row.unit, row.markerUnit),
          code: row.code,
          displayName: row.displayName,
          range: referenceRangeFromSample(row.metadata, row.unit, row.markerUnit),
        };
  return ref && ref.kind !== record.kind ? null : { createdAt: row.createdAt, record };
}

async function sleep(
  db: Database,
  owner: NutritionScope,
  ref?: SavedRecordRef,
): Promise<Candidate | null> {
  const [row] = await db
    .select({
      id: healthEvent.id,
      at: healthEvent.eventAt,
      createdAt: healthEvent.createdAt,
      endAt: sql<string>`${healthEvent.payloadJson}->>'endAt'`,
    })
    .from(healthEvent)
    .where(
      and(
        ownSleep(owner),
        ref ? eq(healthEvent.id, ref.id) : sql`${healthEvent.payloadJson}->>'firstRun' = 'true'`,
      ),
    )
    .orderBy(asc(healthEvent.createdAt), asc(healthEvent.id))
    .limit(1);
  if (!row || !Number.isFinite(Date.parse(row.endAt))) return null;
  return {
    createdAt: row.createdAt,
    record: { id: row.id, kind: "sleep", at: row.at.toISOString(), endAt: row.endAt },
  };
}

async function water(
  db: Database,
  owner: NutritionScope,
  ref?: SavedRecordRef,
): Promise<Candidate | null> {
  if ((await readNutritionTargetSettings(db, owner)).hideNumbers) return null;
  const [row] = await db
    .select({ entry: plainWaterEntry })
    .from(plainWaterEntry)
    .innerJoin(
      plainWaterPreference,
      and(
        eq(plainWaterPreference.organizationId, owner.organizationId),
        eq(plainWaterPreference.userId, owner.userId),
        eq(plainWaterPreference.enabled, true),
      ),
    )
    .where(
      and(
        eq(plainWaterEntry.organizationId, owner.organizationId),
        eq(plainWaterEntry.userId, owner.userId),
        isNull(plainWaterEntry.deletedAt),
        ref ? eq(plainWaterEntry.id, ref.id) : like(plainWaterEntry.clientMutationId, "first-%"),
      ),
    )
    .orderBy(asc(plainWaterEntry.createdAt), asc(plainWaterEntry.id))
    .limit(1);
  if (!row) return null;
  const entry = row.entry;
  return {
    createdAt: entry.createdAt,
    record: {
      id: entry.id,
      kind: "water",
      at: entry.observedAt.toISOString(),
      unit: "ml",
      value: entry.quantityMl,
      revision: entry.revision,
    },
  };
}

/** Explicit receipts never fall back to a different item. For interrupted
 * first runs, search only marked writes, in creation order, even when backdated. */
export async function loadSavedRecord(
  db: Database,
  owner: NutritionScope,
  ref?: SavedRecordRef,
): Promise<SavedRecord | null> {
  if (ref) {
    const load = ref.kind === "water" ? water : ref.kind === "sleep" ? sleep : reading;
    return (await load(db, owner, ref))?.record ?? null;
  }
  const rows = await Promise.all([reading(db, owner), water(db, owner), sleep(db, owner)]);
  return (
    rows
      .filter((row): row is Candidate => !!row)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0]?.record ?? null
  );
}

/** Compare-and-set: a stale receipt cannot silently overwrite a correction. */
export async function correctRecord(
  db: Database,
  owner: NutritionScope,
  input: CorrectRecordInput,
) {
  if (input.kind === "sleep") {
    const window = checkManualSleepWindow(input.startAt, input.endAt);
    if (!window.ok) throw raiseApiError("INVALID_INPUT", "Invalid sleep window.");
    const [row] = await db
      .update(healthEvent)
      .set({
        eventAt: new Date(window.window.startAt),
        updatedAt: new Date(),
        dedupeHash: manualSleepDedupeHash(owner.userId, window.window),
        payloadJson: sql`jsonb_set(${healthEvent.payloadJson},'{endAt}',to_jsonb(${window.window.endAt}::text))`,
      })
      .where(
        and(
          ownSleep(owner),
          eq(healthEvent.id, input.id),
          eq(healthEvent.eventAt, new Date(input.previous)),
          sql`${healthEvent.payloadJson}->>'endAt' = ${input.previousEnd}`,
        ),
      )
      .returning({ id: healthEvent.id });
    return row;
  }
  if (input.kind === "weight" && (input.value < 20 || input.value > 300))
    throw raiseApiError("INVALID_INPUT", "Invalid weight.");
  const [row] = await db
    .update(metricSample)
    .set({ numericValue: input.value })
    .where(
      and(
        ownReading(owner),
        eq(metricSample.id, input.id),
        sql`${metricSample.numericValue} = ${input.previous}::real`,
        sql`${metricSample.metricDefinitionId} in (${db
          .select({ id: metricDefinition.id })
          .from(metricDefinition)
          .where(
            and(
              eq(metricDefinition.organizationId, owner.organizationId),
              input.kind === "weight"
                ? eq(metricDefinition.code, "weight")
                : sql`starts_with(${metricDefinition.code},'blood_marker_')`,
            ),
          )})`,
      ),
    )
    .returning({ id: metricSample.id });
  return row;
}
