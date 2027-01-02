import { createHash, randomBytes, randomUUID } from "node:crypto";
import { writeAuditLog } from "@openvalens/audit-security";
import { isRole, ROLE_PERMISSION_PRESETS } from "@openvalens/auth/access/roles";
import { DEMO_ROLE } from "@openvalens/auth/demo";
import { lockNutritionSafetyUser, type Database, type DbTransaction } from "@openvalens/db";
import { member, user } from "@openvalens/db/schema/auth";
import { scaleBridgeGrant as grants, bodyCompEvent, weightEvent } from "@openvalens/db/schema/body";
import { metricSample } from "@openvalens/db/schema/health-record";
import { importBleScaleSyncLocked } from "@openvalens/ingestion/ble-scale-sync";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { scaleImportReading } from "./contracts/ble-scale-sync";

type Owner = { organizationId: string; userId: string };
type Grant = typeof grants.$inferSelect;
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const ownedBy = (owner: Owner) =>
  and(eq(grants.organizationId, owner.organizationId), eq(grants.userId, owner.userId));

export async function connectScaleBridge(
  db: Database,
  owner: Owner,
  options: Pick<Grant, "timeZone" | "includeComposition">,
) {
  const token = "ovscale_" + randomBytes(32).toString("base64url");
  const values = {
    id: randomUUID(),
    tokenHash: digest(token),
    timeZone: options.timeZone,
    includeComposition: options.includeComposition,
    createdAt: new Date(),
    lastSyncedAt: null,
  };
  await db
    .insert(grants)
    .values({ ...owner, ...values })
    .onConflictDoUpdate({ target: [grants.organizationId, grants.userId], set: values });
  return { token, targetId: values.id };
}

export async function scaleBridgeStatus(db: Database, owner: Owner) {
  const [row] = await db
    .select({
      timeZone: grants.timeZone,
      includeComposition: grants.includeComposition,
      lastSyncedAt: grants.lastSyncedAt,
    })
    .from(grants)
    .where(ownedBy(owner));
  return row ? { ...row, lastSyncedAt: row.lastSyncedAt?.toISOString() ?? null } : null;
}

export async function disconnectScaleBridge(db: Database, owner: Owner) {
  const [row] = await db.delete(grants).where(ownedBy(owner)).returning({ id: grants.id });
  return row?.id;
}

// BLE Scale Sync's per-person HealthLog exporter sends kg first, then one
// request for each available estimate, all sharing the same UTC instant.
const measurement = z.strictObject({
  measuredAt: scaleImportReading.shape.measuredAt,
  type: z.enum([
    "WEIGHT",
    "BODY_FAT",
    "TOTAL_BODY_WATER",
    "MUSCLE_MASS",
    "BONE_MASS",
    "VISCERAL_FAT",
  ]),
  value: z.number().positive().max(500),
});
type Measurement = z.infer<typeof measurement>;
const fields = {
  BODY_FAT: ["bodyFatPercent", 1, 80],
  TOTAL_BODY_WATER: ["waterKg", 5, 100],
  MUSCLE_MASS: ["muscleMassKg", 5, 200],
  BONE_MASS: ["boneMassKg", 0.5, 8],
  VISCERAL_FAT: ["visceralFatRating", 0, 30],
} as const;

async function appendEstimate(
  tx: DbTransaction,
  grant: Grant,
  { type, value, measuredAt }: Measurement,
) {
  if (type === "WEIGHT" || !grant.includeComposition) return 403;
  const [key, min, max] = fields[type];
  if (value < min || value > max) return 422;
  const { organizationId, userId } = grant;
  // Never attach estimates to a manual, file, other bridge or superseded weight.
  const [weight] = await tx
    .select({ id: metricSample.id, kg: weightEvent.weightKg, date: weightEvent.date })
    .from(weightEvent)
    .innerJoin(
      metricSample,
      and(
        eq(metricSample.organizationId, organizationId),
        eq(metricSample.userId, userId),
        eq(metricSample.sampledAt, new Date(measuredAt)),
        isNull(metricSample.supersededAt),
        sql`${metricSample.id}::text = ${weightEvent.metadataJson}->>'metricSampleId'`,
      ),
    )
    .where(
      and(
        eq(weightEvent.organizationId, organizationId),
        eq(weightEvent.userId, userId),
        eq(weightEvent.measuredAt, measuredAt),
        isNull(weightEvent.supersededAt),
        sql`${weightEvent.metadataJson}->>'bridgeGrantId' = ${grant.id}`,
        sql`${weightEvent.metadataJson}->>'provider' = 'ble_scale_sync'`,
      ),
    );
  if (!weight || (type !== "BODY_FAT" && type !== "VISCERAL_FAT" && value >= weight.kg)) return 422;
  const [row] = await tx
    .select({ id: bodyCompEvent.id, metadata: bodyCompEvent.metadataJson })
    .from(bodyCompEvent)
    .where(
      and(
        eq(bodyCompEvent.organizationId, organizationId),
        eq(bodyCompEvent.userId, userId),
        eq(bodyCompEvent.source, "ble_scale_sync"),
        eq(bodyCompEvent.weightMetricSampleId, weight.id),
      ),
    );
  const prior =
    (row?.metadata as { bleScaleSync?: Record<string, number> } | undefined)?.bleScaleSync ?? {};
  if (prior[key] !== undefined) return prior[key] === value ? 200 : 422;
  const estimates = { ...prior, [key]: value };
  if (type === "TOTAL_BODY_WATER") estimates.bodyWaterPercent = (100 * value) / weight.kg;
  const changes = {
    metadataJson: { version: 1, bleScaleSync: estimates },
    bodyFatPct: estimates.bodyFatPercent,
    boneMassKg: estimates.boneMassKg,
  };
  if (row) await tx.update(bodyCompEvent).set(changes).where(eq(bodyCompEvent.id, row.id));
  else
    await tx.insert(bodyCompEvent).values({
      organizationId,
      userId,
      weightMetricSampleId: weight.id,
      weightKg: weight.kg,
      date: weight.date,
      source: "ble_scale_sync",
      measuredAt,
      ...changes,
    });
  return 201;
}

export async function receiveScaleMeasurement(
  db: Database,
  input: {
    authorization: string | null;
    payload: unknown;
    correlationId: string;
    canWrite: (owner: Owner) => Promise<boolean>;
  },
) {
  const token = /^Bearer (ovscale_[A-Za-z0-9_-]{43})$/.exec(input.authorization ?? "")?.[1];
  if (!token) return 401;
  const matches = eq(grants.tokenHash, digest(token));
  const [owner] = await db
    .select({ userId: grants.userId, organizationId: grants.organizationId })
    .from(grants)
    .where(matches);
  if (!owner) return 401;
  const parsed = measurement.safeParse(input.payload);
  if (!parsed.success) return 422;
  const reading = parsed.data;
  if (!(await input.canWrite(owner))) return 403;
  return db.transaction(async (tx) => {
    await lockNutritionSafetyUser(tx, owner.userId);
    // Recheck the token under lock after the entitlement check. A revocation
    // or membership change cannot race us between validation and persistence.
    const [access] = await tx
      .select({ grant: grants, role: member.role, banned: user.banned, userRole: user.role })
      .from(grants)
      .innerJoin(
        member,
        and(eq(member.userId, grants.userId), eq(member.organizationId, grants.organizationId)),
      )
      .innerJoin(user, eq(user.id, grants.userId))
      .where(and(matches, ownedBy(owner)))
      .for("update");
    if (!access) return 401;
    if (
      access.banned ||
      access.userRole === DEMO_ROLE ||
      !isRole(access.role) ||
      !ROLE_PERMISSION_PRESETS[access.role].weight.write
    )
      return 403;
    const { grant } = access;
    let status: 200 | 201 | 403 | 422;
    if (reading.type === "WEIGHT") {
      if (!scaleImportReading.shape.weightKg.safeParse(reading.value).success) return 422;
      const result = await importBleScaleSyncLocked(tx, {
        ...owner,
        bridgeGrantId: grant.id,
        timeZone: grant.timeZone,
        readings: [{ measuredAt: reading.measuredAt, weightKg: reading.value }],
      });
      if (result.conflicts) return 422;
      status = result.imported ? 201 : 200;
      await tx.update(grants).set({ lastSyncedAt: new Date() }).where(eq(grants.id, grant.id));
    } else status = await appendEstimate(tx, grant, reading);
    if (status === 201)
      await writeAuditLog({
        db: tx,
        organizationId: owner.organizationId,
        actorUserId: owner.userId,
        eventType: "RECORD_CREATED",
        targetType: "scale_bridge_measurement",
        targetId: grant.id,
        correlationId: input.correlationId,
      });
    return status;
  });
}
