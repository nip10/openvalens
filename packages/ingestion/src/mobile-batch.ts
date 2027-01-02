import { latestMobileReading, type MobileReading } from "./mobile-reading";
import { createHash } from "node:crypto";
import type { Database } from "@openvalens/db";
import {
  ingestionBatch,
  ingestionError,
  ingestionJob,
  ingestionRawArtifact,
  metricSample,
  provenanceLink,
} from "@openvalens/db/schema/health-record";
import { providerConnection } from "@openvalens/db/schema/ingestion";
import { bodyCompEvent } from "@openvalens/db/schema/body";
import { wellnessProfile } from "@openvalens/db/schema/profile";
import { nutritionTargetSettings } from "@openvalens/db/schema/nutrition";
import { createAutoReconciliationTxService } from "@openvalens/body";
import { BodyCompositionGender } from "@openvalens/body/body-composition-calculator";
import { lockNutritionSafetyUser } from "@openvalens/db";
import { stableSerialize } from "@openvalens/health-record";
import { and, desc, eq, inArray, like, sql } from "drizzle-orm";

import { INTERNAL_MOBILE_PROVIDERS, MOBILE_INGESTION_PROVIDERS } from "./health-connect";
import { applyHealthKitSleepSegments } from "./healthkit-sleep-ingest";
import { localDateIn } from "./healthkit-sleep";
import { IngestionStateError } from "./job-runner-state";
import {
  adaptMobileHealthRecords,
  type BodyCompositionProfile,
  type MobileHealthRecord,
  type MobileHealthRecordType,
} from "./mobile-records";
import {
  directSourceIdentity,
  resolveDataSource,
  sourceIdentity,
  type SourceIdentity,
} from "./mobile-data-source";
import {
  hasCloudWearableSources,
  latchSleepGoalEvidence,
  reconcilePhoneFirst,
} from "./phone-first";
import { lockActivityPublication, reconcileDirectStepsFallback } from "./direct-steps-fallback";
import {
  mobileIntentDedupeHash,
  persistCanonicalIntents,
  type CanonicalRowRef,
} from "./persist-canonical-records";
import type { RunClaimedJobResult } from "./run-job";
import {
  assertDirectDeviceIdentity,
  DirectDeviceIdentityError,
  type DirectDeviceRecordType,
} from "./direct-device-identity";
import type { DirectDeviceIdentity } from "@openvalens/health-record/direct-device-models";

/**
 * `mobile.ingestBatch` domain logic (issue #7, decided in
 * docs/architecture/mobile-sync-decision.md).
 *
 * The device sends batches read from Health Connect / HealthKit change
 * cursors and advances a cursor only after the server acknowledges. The
 * server makes that safe in two transactions:
 *
 * 1. **Accept** (durable): an `ingestion_job` keyed on the batch content hash
 *    plus an `ingestion_raw_artifact` holding the validated batch. A repeat of
 *    the same content hits the job's idempotency key and returns `duplicate`.
 * 2. **Apply**: canonical rows via `persistCanonicalIntents` (per-record
 *    dedupe), one `data_source` per source app/device, and one
 *    `provenance_link` per inserted row. If apply throws, the job stays
 *    `queued` and the `mobile_ingest_batch` cron runner retries it.
 *
 * Supersession (#44): canonical rows are never deleted. A deletion from the
 * device, or a newer version of a record (later `lastModifiedAt`), sets
 * `superseded_at` on the affected rows of the same device connection and
 * links them to the batch with a `superseded_by_raw_artifact` provenance
 * link. Read paths skip superseded rows.
 * PHI: errors store ids and fixed codes, never the payload.
 */
export const MOBILE_INGEST_JOB_TYPE = "mobile_ingest_batch";
export const MOBILE_BATCH_ARTIFACT_TYPE = "mobile_health_batch";
/** Raw batches are purged after this many days; canonical rows are kept. */
export const MOBILE_BATCH_RETENTION_DAYS = 30;

const IDEMPOTENCY_PREFIX = "mobile-ingest:";

export type MobileProvider = (typeof INTERNAL_MOBILE_PROVIDERS)[number];
export type LegacyMobileProvider = (typeof MOBILE_INGESTION_PROVIDERS)[number];

export type MobileIngestBatch = {
  schemaVersion: 1;
  deviceId: string;
  /** Optional only for legacy artifact parsing; new acceptance requires it. */
  deviceIdentity?: DirectDeviceIdentity;
  /** Server-stamped at acceptance so worker can detect ownership changes. */
  directDeviceOwnerId?: string;
  provider: MobileProvider;
  recordType: MobileHealthRecordType;
  mode: "changes" | "backfill";
  window?: { from: string; to: string };
  upserts: MobileHealthRecord[];
  deletions: { externalRecordId: string }[];
  clientTimezone: string;
};

export class MobileDeviceNotRegisteredError extends Error {
  constructor() {
    super("Mobile device is not registered in the active organization.");
    this.name = "MobileDeviceNotRegisteredError";
  }
}

export class MobileDeviceRevokedError extends Error {
  constructor() {
    super("Mobile device access has been revoked.");
    this.name = "MobileDeviceRevokedError";
  }
}

/** A direct binding already published a different value for this UTC minute. */
export class DirectDeviceMinuteConflictError extends Error {
  constructor() {
    super("A direct-device step minute conflicts with an existing value.");
    this.name = "DirectDeviceMinuteConflictError";
  }
}

const PLATFORM_PROVIDER: Record<"android" | "ios", MobileProvider> = {
  android: "health_connect",
  ios: "apple_health",
};

/** Record types a direct-device binding may publish (see direct-device-identity). */
function isDirectDeviceRecordType(value: MobileHealthRecordType): value is DirectDeviceRecordType {
  return (
    value === "steps" ||
    value === "steps_interval" ||
    value === "sleep_session" ||
    value === "heart_rate" ||
    value === "body_temperature" ||
    value === "blood_pressure" ||
    value === "weight_measurement" ||
    value === "hrv_rmssd" ||
    value === "resting_heart_rate" ||
    value === "workout" ||
    value === "oxygen_saturation" ||
    value === "respiratory_rate"
  );
}

/**
 * Upsert the device's `provider_connection` (`external_user_id = deviceId`).
 * A revoked or disconnected device stays that way: re-registering must not
 * silently undo a revocation.
 */
export async function registerMobileDevice(
  db: Database,
  input: {
    organizationId: string;
    /** The signed-in user registering the device becomes its owner. */
    userId: string;
    deviceId: string;
    platform: "android" | "ios";
    now?: Date;
  },
): Promise<{ providerConnectionId: number }> {
  const now = input.now ?? new Date();
  const provider = PLATFORM_PROVIDER[input.platform];
  await db
    .insert(providerConnection)
    .values({
      organizationId: input.organizationId,
      provider,
      externalUserId: input.deviceId,
      userId: input.userId,
      status: "active",
      connectedAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({
      target: [
        providerConnection.organizationId,
        providerConnection.provider,
        providerConnection.externalUserId,
      ],
    });
  const connection = await findConnection(db, input.organizationId, provider, input.deviceId);
  if (!connection) throw new Error("Provider connection was not resolvable.");
  if (connection.status !== "active") throw new MobileDeviceRevokedError();
  // The latest account to register this install owns it (sign-out then
  // sign-in as someone else re-registers the same device id).
  if (connection.userId !== input.userId)
    await db
      .update(providerConnection)
      .set({ userId: input.userId, updatedAt: now })
      .where(
        and(
          eq(providerConnection.id, connection.id),
          eq(providerConnection.organizationId, input.organizationId),
        ),
      );
  return { providerConnectionId: connection.id };
}

async function findConnection(
  db: Pick<Database, "select">,
  organizationId: string,
  provider: MobileProvider,
  deviceId: string,
) {
  const [row] = await db
    .select({
      id: providerConnection.id,
      status: providerConnection.status,
      userId: providerConnection.userId,
    })
    .from(providerConnection)
    .where(
      and(
        eq(providerConnection.organizationId, organizationId),
        eq(providerConnection.provider, provider),
        eq(providerConnection.externalUserId, deviceId),
      ),
    )
    .limit(1);
  return row ?? null;
}

/**
 * Content hash of a batch. Retrying after a crash re-reads the same changes
 * from the unadvanced cursor and produces the same hash.
 */
export function mobileBatchContentHash(organizationId: string, batch: MobileIngestBatch): string {
  return createHash("sha256")
    .update(
      [
        organizationId,
        batch.deviceId,
        batch.provider,
        batch.recordType,
        stableSerialize({
          upserts: batch.upserts,
          deletions: batch.deletions,
          deviceIdentity: batch.provider === "direct_device" ? batch.deviceIdentity : undefined,
        }),
      ].join("|"),
    )
    .digest("hex");
}

/** The record type is kept in the job key so status survives the raw-payload purge. */
function idempotencyKey(recordType: string, hash: string) {
  return `${IDEMPOTENCY_PREFIX}${recordType}:${hash}`;
}

export type AcceptMobileBatchResult =
  | { status: "accepted"; jobId: number; rawArtifactId: number }
  | {
      status: "duplicate";
      jobId: number;
      rawArtifactId: number;
      jobStatus: "queued" | "running" | "succeeded" | "failed";
      terminalErrorCode?: string;
    };

/** Transaction 1: durably record the batch, or detect that it was seen before. */
export async function acceptMobileBatch(
  db: Database,
  input: {
    organizationId: string;
    batch: MobileIngestBatch;
    traceId: string;
    now?: Date;
    expectedOwnerId?: string;
  },
): Promise<AcceptMobileBatchResult> {
  const now = input.now ?? new Date();
  const { batch, organizationId } = input;
  if (batch.provider === "direct_device" && input.expectedOwnerId === undefined)
    throw new MobileDeviceNotRegisteredError();
  const hash = mobileBatchContentHash(organizationId, batch);
  const key = idempotencyKey(batch.recordType, hash);
  return db.transaction(async (tx) => {
    const [connection] = await tx
      .select({
        id: providerConnection.id,
        status: providerConnection.status,
        userId: providerConnection.userId,
        directDeviceFamily: providerConnection.directDeviceFamily,
        directDeviceModelId: providerConnection.directDeviceModelId,
      })
      .from(providerConnection)
      .where(
        and(
          eq(providerConnection.organizationId, organizationId),
          eq(providerConnection.provider, batch.provider),
          eq(providerConnection.externalUserId, batch.deviceId),
        ),
      )
      .limit(1)
      .for("update");
    if (!connection) throw new MobileDeviceNotRegisteredError();
    if (connection.status !== "active") throw new MobileDeviceRevokedError();
    if (input.expectedOwnerId !== undefined && connection.userId !== input.expectedOwnerId)
      throw new MobileDeviceNotRegisteredError();
    if (batch.provider === "direct_device") {
      if (!isDirectDeviceRecordType(batch.recordType))
        throw new DirectDeviceIdentityError("HISTORY_UNSUPPORTED");
      assertDirectDeviceIdentity(connection, batch.deviceIdentity, {
        recordType: batch.recordType,
      });
      for (const record of batch.upserts) {
        if (record.type !== batch.recordType)
          throw new DirectDeviceIdentityError("HISTORY_UNSUPPORTED");
        if (batch.recordType !== "steps" || record.type !== "steps") continue;
        const start = new Date(record.startTime).getTime();
        const end = new Date(record.endTime).getTime();
        if (
          !Number.isFinite(start) ||
          !Number.isFinite(end) ||
          start % 60_000 !== 0 ||
          end - start !== 60_000
        )
          throw new DirectDeviceMinuteConflictError();
      }
    }
    const [created] = await tx
      .insert(ingestionJob)
      .values({
        organizationId,
        providerConnectionId: connection.id,
        jobType: MOBILE_INGEST_JOB_TYPE,
        status: "queued",
        triggeredBy: "mobile_device",
        idempotencyKey: key,
        windowStart: batch.window ? new Date(batch.window.from) : null,
        windowEnd: batch.window ? new Date(batch.window.to) : null,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing({ target: [ingestionJob.organizationId, ingestionJob.idempotencyKey] })
      .returning({ id: ingestionJob.id });

    if (!created) {
      const [existing] = await tx
        .select({
          jobId: ingestionJob.id,
          rawArtifactId: ingestionRawArtifact.id,
          jobStatus: ingestionJob.status,
        })
        .from(ingestionJob)
        .innerJoin(
          ingestionRawArtifact,
          and(
            eq(ingestionRawArtifact.ingestionJobId, ingestionJob.id),
            eq(ingestionRawArtifact.organizationId, ingestionJob.organizationId),
            eq(ingestionRawArtifact.artifactType, MOBILE_BATCH_ARTIFACT_TYPE),
          ),
        )
        .where(
          and(
            eq(ingestionJob.organizationId, organizationId),
            eq(ingestionJob.idempotencyKey, key),
          ),
        )
        .limit(1);
      if (!existing) throw new IngestionStateError("duplicate mobile batch has no raw artifact");
      if (batch.provider !== "direct_device") return { status: "duplicate", ...existing };
      let terminalErrorCode: string | undefined;
      if (existing.jobStatus === "failed") {
        const [failure] = await tx
          .select({ errorCode: ingestionError.errorCode })
          .from(ingestionError)
          .where(
            and(
              eq(ingestionError.organizationId, organizationId),
              eq(ingestionError.ingestionJobId, existing.jobId),
            ),
          )
          .orderBy(desc(ingestionError.id))
          .limit(1);
        terminalErrorCode = failure?.errorCode;
      }
      return { status: "duplicate", ...existing, terminalErrorCode };
    }

    const acceptedBatch =
      batch.provider === "direct_device"
        ? { ...batch, directDeviceOwnerId: connection.userId! }
        : batch;
    const serialized = JSON.stringify(acceptedBatch);
    const [artifact] = await tx
      .insert(ingestionRawArtifact)
      .values({
        organizationId,
        providerConnectionId: connection.id,
        ingestionJobId: created.id,
        artifactType: MOBILE_BATCH_ARTIFACT_TYPE,
        traceId: input.traceId,
        payloadJson: acceptedBatch,
        payloadHash: hash,
        sizeBytes: Buffer.byteLength(serialized, "utf8"),
        capturedAt: now,
        retentionUntil: new Date(now.getTime() + MOBILE_BATCH_RETENTION_DAYS * 86_400_000),
        retentionClass: MOBILE_BATCH_ARTIFACT_TYPE,
      })
      .returning({ id: ingestionRawArtifact.id });
    return { status: "accepted", jobId: created.id, rawArtifactId: artifact!.id };
  });
}

function isMobileBatchPayload(payload: unknown): payload is MobileIngestBatch {
  if (!payload || typeof payload !== "object") return false;
  const candidate = payload as Partial<MobileIngestBatch>;
  return (
    candidate.schemaVersion === 1 &&
    typeof candidate.provider === "string" &&
    Array.isArray(candidate.upserts)
  );
}

/**
 * Transaction 2: apply a queued (inline call) or running (cron claim) batch.
 * Also the `mobile_ingest_batch` cron runner.
 */
export async function runMobileIngestBatchJob(
  db: Database,
  input: { jobId: number; organizationId: string; receiptFor?: string },
  now: () => Date = () => new Date(),
): Promise<RunClaimedJobResult & { latest?: MobileReading }> {
  return db.transaction(async (tx) => {
    const { organizationId } = input;
    await lockActivityPublication(tx, organizationId);
    let [job] = await tx
      .select({ id: ingestionJob.id, providerConnectionId: ingestionJob.providerConnectionId })
      .from(ingestionJob)
      .where(
        and(
          eq(ingestionJob.id, input.jobId),
          eq(ingestionJob.organizationId, organizationId),
          eq(ingestionJob.jobType, MOBILE_INGEST_JOB_TYPE),
          inArray(ingestionJob.status, ["queued", "running"]),
        ),
      )
      .limit(1);
    if (!job) throw new IngestionStateError("pending mobile ingest job not found");

    // Direct-device registration and acceptance lock the provider connection
    // before touching jobs. Keep that same order here to avoid a connection/job
    // deadlock with an in-flight acceptance retry.
    if (job.providerConnectionId !== null) {
      const [connection] = await tx
        .select({ provider: providerConnection.provider })
        .from(providerConnection)
        .where(
          and(
            eq(providerConnection.id, job.providerConnectionId),
            eq(providerConnection.organizationId, organizationId),
          ),
        )
        .limit(1);
      if (connection?.provider === "direct_device") {
        await tx
          .select({ id: providerConnection.id })
          .from(providerConnection)
          .where(
            and(
              eq(providerConnection.id, job.providerConnectionId),
              eq(providerConnection.organizationId, organizationId),
            ),
          )
          .limit(1)
          .for("update");
      }
    }
    [job] = await tx
      .select({ id: ingestionJob.id, providerConnectionId: ingestionJob.providerConnectionId })
      .from(ingestionJob)
      .where(
        and(
          eq(ingestionJob.id, input.jobId),
          eq(ingestionJob.organizationId, organizationId),
          eq(ingestionJob.jobType, MOBILE_INGEST_JOB_TYPE),
          inArray(ingestionJob.status, ["queued", "running"]),
        ),
      )
      .limit(1)
      .for("update");
    if (!job) throw new IngestionStateError("pending mobile ingest job not found");

    const startedAt = now();
    await tx
      .update(ingestionJob)
      .set({ status: "running", startedAt, updatedAt: startedAt })
      .where(and(eq(ingestionJob.id, job.id), eq(ingestionJob.organizationId, organizationId)));
    const [batchRow] = await tx
      .insert(ingestionBatch)
      .values({ organizationId, ingestionJobId: job.id, status: "processing", startedAt })
      .returning({ id: ingestionBatch.id });
    const batchId = batchRow!.id;

    const finish = async (
      outcome: { job: "succeeded"; batch: "completed" } | { job: "failed"; batch: "failed" },
      counts: { record: number; accepted: number; rejected: number },
    ) => {
      const completedAt = now();
      await tx
        .update(ingestionBatch)
        .set({
          status: outcome.batch,
          recordCount: counts.record,
          acceptedCount: counts.accepted,
          rejectedCount: counts.rejected,
          completedAt,
          updatedAt: completedAt,
        })
        .where(
          and(eq(ingestionBatch.id, batchId), eq(ingestionBatch.organizationId, organizationId)),
        );
      await tx
        .update(ingestionJob)
        .set({ status: outcome.job, completedAt, updatedAt: completedAt })
        .where(and(eq(ingestionJob.id, job.id), eq(ingestionJob.organizationId, organizationId)));
      return completedAt;
    };

    const [artifact] = await tx
      .select({ id: ingestionRawArtifact.id, payloadJson: ingestionRawArtifact.payloadJson })
      .from(ingestionRawArtifact)
      .where(
        and(
          eq(ingestionRawArtifact.organizationId, organizationId),
          eq(ingestionRawArtifact.ingestionJobId, job.id),
          eq(ingestionRawArtifact.artifactType, MOBILE_BATCH_ARTIFACT_TYPE),
        ),
      )
      .limit(1);
    if (!artifact || !isMobileBatchPayload(artifact.payloadJson)) {
      const completedAt = await finish(
        { job: "failed", batch: "failed" },
        { record: 0, accepted: 0, rejected: 0 },
      );
      await tx.insert(ingestionError).values({
        organizationId,
        ingestionJobId: job.id,
        ingestionBatchId: batchId,
        errorCode: "mobile_batch_unreadable",
        message: "Mobile batch raw artifact missing, purged, or unreadable.",
        rawPayloadJson: { rawArtifactId: artifact?.id ?? null },
        occurredAt: completedAt,
      });
      return {
        jobId: job.id,
        jobType: MOBILE_INGEST_JOB_TYPE,
        batchId,
        status: "failed",
        counts: null,
        errorCode: "mobile_batch_unreadable",
      };
    }
    let batch = artifact.payloadJson;
    if (job.providerConnectionId === null)
      throw new IngestionStateError("mobile ingest job has no provider connection");

    let directIdentity: DirectDeviceIdentity | undefined;
    if (batch.provider === "direct_device") {
      const [binding] = await tx
        .select({
          externalUserId: providerConnection.externalUserId,
          userId: providerConnection.userId,
          status: providerConnection.status,
          directDeviceFamily: providerConnection.directDeviceFamily,
          directDeviceModelId: providerConnection.directDeviceModelId,
        })
        .from(providerConnection)
        .where(
          and(
            eq(providerConnection.id, job.providerConnectionId),
            eq(providerConnection.organizationId, organizationId),
            eq(providerConnection.provider, "direct_device"),
          ),
        )
        .limit(1)
        .for("update");

      let identityFailure: string | null = null;
      if (!binding) identityFailure = "direct_device_binding_missing";
      else if (binding.status !== "active") identityFailure = "direct_device_revoked";
      else if (binding.userId === null || batch.deviceId !== binding.externalUserId)
        identityFailure = "direct_device_owner_mismatch";
      else {
        try {
          if (!isDirectDeviceRecordType(batch.recordType))
            throw new DirectDeviceIdentityError("HISTORY_UNSUPPORTED");
          directIdentity = assertDirectDeviceIdentity(binding, batch.deviceIdentity, {
            recordType: batch.recordType,
          });
        } catch (error) {
          if (error instanceof DirectDeviceIdentityError) identityFailure = error.reason;
          else throw error;
        }
      }
      if (!identityFailure && batch.directDeviceOwnerId !== binding!.userId)
        identityFailure = "direct_device_owner_mismatch";

      if (
        !identityFailure &&
        (!Array.isArray(batch.upserts) ||
          batch.upserts.some(
            (record) => !record || typeof record !== "object" || record.type !== batch.recordType,
          ))
      )
        identityFailure = "HISTORY_UNSUPPORTED";
      if (!identityFailure && batch.recordType === "steps") {
        for (const record of batch.upserts as unknown as {
          startTime?: unknown;
          endTime?: unknown;
        }[]) {
          if (typeof record.startTime !== "string" || typeof record.endTime !== "string") {
            identityFailure = "HISTORY_UNSUPPORTED";
            break;
          }
          const start = new Date(record.startTime).getTime();
          const end = new Date(record.endTime).getTime();
          if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            start % 60_000 !== 0 ||
            end - start !== 60_000
          ) {
            identityFailure = "HISTORY_UNSUPPORTED";
            break;
          }
        }
      }
      if (identityFailure) {
        const failureAt = await finish(
          { job: "failed", batch: "failed" },
          { record: 0, accepted: 0, rejected: 0 },
        );
        await tx.insert(ingestionError).values({
          organizationId,
          ingestionJobId: job.id,
          ingestionBatchId: batchId,
          errorCode: identityFailure,
          message: "Direct-device batch identity is not eligible for ingestion.",
          rawPayloadJson: { rawArtifactId: artifact.id },
          occurredAt: failureAt,
        });
        return {
          jobId: job.id,
          jobType: MOBILE_INGEST_JOB_TYPE,
          batchId,
          status: "failed",
          counts: null,
          errorCode: identityFailure,
        };
      }
    }

    // Direct-device step identity is the owned binding plus normalized UTC
    // minute, not a client record id or pagination window. Do this under the
    // publication lock and before any canonical mutations in this transaction.
    if (batch.provider === "direct_device" && batch.recordType === "steps") {
      const uniqueRecords = new Map<string, MobileHealthRecord>();
      for (const record of batch.upserts) {
        if (record.type !== "steps") continue;
        const minuteMs = Math.floor(new Date(record.startTime).getTime() / 60_000) * 60_000;
        const minute = new Date(minuteMs).toISOString();
        const key = `${minute}`;
        const previous = uniqueRecords.get(key);
        if (previous && previous.type === "steps" && previous.count !== record.count)
          throw new DirectDeviceMinuteConflictError();
        if (!previous) uniqueRecords.set(key, record);
      }
      const existingMinutes = new Set<string>();
      for (const [minute, record] of uniqueRecords) {
        const existing = await tx.execute(sql`
          select ms.numeric_value from metric_sample ms
          join data_source ds on ds.id=ms.data_source_id and ds.organization_id=ms.organization_id
          join metric_definition md on md.id=ms.metric_definition_id and md.organization_id=ms.organization_id
          where ms.organization_id=${organizationId} and ds.provider_connection_id=${job.providerConnectionId}
            and ds.import_channel='direct_device' and md.code='steps' and ms.superseded_at is null
            and ms.sampled_at >= ${new Date(minute)} and ms.sampled_at < ${new Date(new Date(minute).getTime() + 60_000)}
          limit 1`);
        const row = existing.rows[0] as { numeric_value: number | string } | undefined;
        if (row && Number(row.numeric_value) !== (record.type === "steps" ? record.count : NaN))
          throw new DirectDeviceMinuteConflictError();
        if (row) existingMinutes.add(minute);
      }
      const filtered = batch.upserts
        .filter((record) => {
          if (record.type !== "steps") return true;
          const minute = new Date(
            Math.floor(new Date(record.startTime).getTime() / 60_000) * 60_000,
          ).toISOString();
          const canonical = uniqueRecords.get(minute);
          // A second client id for an already-seen logical minute is not an
          // upsert and must not supersede/rewrite the canonical provenance.
          return canonical === record && !existingMinutes.has(minute);
        })
        .map((record) =>
          record.type === "steps"
            ? {
                ...record,
                startTime: new Date(
                  Math.floor(new Date(record.startTime).getTime() / 60_000) * 60_000,
                ).toISOString(),
              }
            : record,
        );
      batch = { ...batch, upserts: filtered };
    }

    const containsWeight =
      batch.recordType === "weight" ||
      batch.recordType === "weight_measurement" ||
      batch.upserts.some((record) => record.type === "weight");
    const [owner] = await tx
      .select({ userId: providerConnection.userId })
      .from(providerConnection)
      .where(
        and(
          eq(providerConnection.id, job.providerConnectionId),
          eq(providerConnection.organizationId, organizationId),
        ),
      )
      .limit(1);
    const deviceOwnerId = owner?.userId ?? null;
    if (containsWeight && deviceOwnerId) await lockNutritionSafetyUser(tx, deviceOwnerId);

    // Smart-scale body composition (#424) needs the owner's sex, age and
    // height. Loaded once per batch; an incomplete profile simply means the
    // impedance measurement fans out to weight only.
    const bodyCompositionProfile =
      deviceOwnerId &&
      batch.upserts.some(
        (record) => record.type === "weight_measurement" && record.impedanceOhm !== undefined,
      )
        ? await loadBodyCompositionProfile(tx, organizationId, deviceOwnerId, startedAt)
        : undefined;

    const totals = {
      metricSampleCount: 0,
      healthEventCount: 0,
      duplicateCount: 0,
      rejectedCount: 0,
    };
    const inserted: CanonicalRowRef[] = [];
    let intentCount = 0;
    // HealthKit sleep segments are regrouped into sessions, which also
    // resolves their deletions (#131).
    const sleep =
      batch.recordType === "sleep_segment"
        ? await applyHealthKitSleepSegments(tx, {
            organizationId,
            providerConnectionId: job.providerConnectionId,
            ingestionBatchId: batchId,
            provider: batch.provider,
            ownerUserId: deviceOwnerId,
            batch,
            now: now(),
          })
        : null;
    if (sleep) {
      intentCount = sleep.recordCount;
      totals.healthEventCount = sleep.inserted.length;
      totals.duplicateCount = sleep.duplicateCount;
      totals.rejectedCount = sleep.rejectedCount;
      inserted.push(...sleep.inserted);
    }

    // One data_source per (source app, device) so source priority can tell a
    // scale from a watch.
    const groups = new Map<string, { identity: SourceIdentity; records: MobileHealthRecord[] }>();
    for (const record of sleep ? [] : batch.upserts) {
      const identity =
        batch.provider === "direct_device"
          ? directSourceIdentity(batch.deviceId, directIdentity!)
          : sourceIdentity(batch.provider, record);
      const group = groups.get(identity.sourceKey);
      if (group) group.records.push(record);
      else groups.set(identity.sourceKey, { identity, records: [record] });
    }
    for (const { identity, records } of groups.values()) {
      const dataSourceId = await resolveDataSource(
        tx,
        organizationId,
        job.providerConnectionId,
        identity,
      );
      const { intents, duplicates } =
        batch.provider === "direct_device" && batch.recordType === "weight_measurement"
          ? await adaptNewScaleReadings(tx, organizationId, records, bodyCompositionProfile)
          : {
              intents: adaptMobileHealthRecords(records, { bodyCompositionProfile }),
              duplicates: 0,
            };
      intentCount += intents.length + duplicates;
      totals.duplicateCount += duplicates;
      const persisted = await persistCanonicalIntents(tx, {
        organizationId,
        dataSourceId,
        ingestionBatchId: batchId,
        provider: batch.provider,
        ownerUserId: deviceOwnerId,
        intents,
        dedupe: "mobile",
      });
      totals.metricSampleCount += persisted.metricSampleCount;
      totals.healthEventCount += persisted.healthEventCount;
      totals.duplicateCount += persisted.duplicateCount;
      totals.rejectedCount += persisted.rejectedCount;
      inserted.push(...persisted.inserted);
    }

    await linkToRawArtifact(tx, {
      organizationId,
      rawArtifactId: artifact.id,
      relation: "derived_from_raw_artifact",
      targets: inserted,
    });

    // Body bridge: phone weights feed the per-user daily weight, as the old
    // Health Connect import did. Needs the device owner.
    const body = createAutoReconciliationTxService(tx, tx);
    if (deviceOwnerId)
      for (const row of inserted) {
        if (row.table !== "metric_sample" || row.metric.code !== "weight") continue;
        const date = localDateIn(row.metric.sampledAt, batch.clientTimezone);
        await body.ingestAutoWeightEvent({
          organizationId,
          userId: deviceOwnerId,
          date,
          measuredAt: row.metric.sampledAt,
          weightKg: row.metric.value,
          sourceDetail: row.metric.sourceApp ?? batch.provider,
          metadataJson: {
            provider: batch.provider,
            metricSampleId: row.id,
            externalRecordId: row.metric.externalId,
          },
        });
        // Write only for a newly inserted owner-scoped weight in this same
        // transaction. Replays never recalculate a saved marker on read.
        const detail = row.metric.scaleComposition;
        if (detail && batch.provider === "direct_device") {
          await tx.insert(bodyCompEvent).values({
            organizationId,
            userId: deviceOwnerId,
            weightMetricSampleId: row.id,
            source: "smart_scale",
            date,
            measuredAt: row.metric.sampledAt,
            weightKg: row.metric.value,
            bodyFatPct: detail.scale?.bodyFatPercent ?? detail.openValens?.bodyFatPercent,
            boneMassKg: detail.openValens?.boneMassKg,
            metadataJson: {
              ...detail,
              modelId: directIdentity?.modelId,
              calculatedAt: startedAt.toISOString(),
            },
          });
        }
      }

    const target = EVENT_TYPES.has(batch.recordType) ? TARGETS.health_event : TARGETS.metric_sample;
    const scope = {
      organizationId,
      providerConnectionId: job.providerConnectionId,
      ownerUserId: deviceOwnerId,
      now: now(),
    };
    // Preserve source immutability before accepted sleep rows can be retired
    // by this batch, even when the organization has no cloud wearable source.
    await latchSleepGoalEvidence(
      tx,
      organizationId,
      new Date(0),
      new Date("2200-01-01T00:00:00.000Z"),
    );
    const superseded = sleep
      ? sleep.superseded
      : [
          ...(await supersede(tx, target, {
            ...scope,
            externalIds: [...new Set(batch.deletions.map((d) => d.externalRecordId))],
            mode: "deleted",
          })),
          ...(await supersede(tx, target, {
            ...scope,
            externalIds: [...new Set(batch.upserts.map((r) => r.externalRecordId))],
            mode: "older_versions",
          })),
        ];
    if (target.table === "metric_sample")
      await body.supersedeForMetricSamples({
        organizationId,
        metricSampleIds: superseded,
        supersededAt: scope.now,
      });
    await linkToRawArtifact(tx, {
      organizationId,
      rawArtifactId: artifact.id,
      relation: "superseded_by_raw_artifact",
      targets: superseded.map((id) => ({ table: target.table, id })),
    });

    // Phone-first (#60): this batch may hide (or, after a deletion, restore)
    // cloud wearable rows for the same days. Skipped when no cloud source exists.
    if (batch.provider !== "direct_device" && (await hasCloudWearableSources(tx, organizationId))) {
      const window = await touchedWindow(tx, organizationId, target.table, batch, superseded);
      if (window) await reconcilePhoneFirst(tx, { organizationId, ...window, now: scope.now });
    }
    if (batch.recordType === "steps") {
      const window = await touchedWindow(tx, organizationId, target.table, batch, superseded);
      if (window)
        await reconcileDirectStepsFallback(tx, { organizationId, ...window, now: scope.now });
    }

    const accepted = totals.metricSampleCount + totals.healthEventCount;
    const completedAt = await finish(
      { job: "succeeded", batch: "completed" },
      { record: intentCount, accepted, rejected: totals.rejectedCount },
    );
    await tx
      .update(providerConnection)
      .set({ lastSyncedAt: completedAt, updatedAt: completedAt })
      .where(
        and(
          eq(providerConnection.id, job.providerConnectionId),
          eq(providerConnection.organizationId, organizationId),
        ),
      );
    return {
      jobId: job.id,
      jobType: MOBILE_INGEST_JOB_TYPE,
      batchId,
      status: "succeeded",
      // Only an inline phone request from the owning member gets a preview.
      // Keep reading data out of background jobs, logs and direct-device replies.
      ...(input.receiptFor &&
      input.receiptFor === deviceOwnerId &&
      batch.provider !== "direct_device" &&
      batch.upserts.length > 0
        ? { latest: latestMobileReading(inserted, superseded) }
        : {}),
      counts: {
        acceptedCount: accepted,
        rejectedCount: totals.rejectedCount,
        metricSampleCount: totals.metricSampleCount,
        healthEventCount: totals.healthEventCount,
        duplicateCount: totals.duplicateCount,
        supersededCount: superseded.length,
      },
      errorCode: null,
    };
  });
}

/** Rows per insert: PostgreSQL accepts at most 65,535 parameters in one statement. */
const LINK_CHUNK_ROWS = 5_000;

/** One phone batch can hold over 16,000 heart-rate readings, so links go in chunks. */
async function linkToRawArtifact(
  tx: Pick<Database, "insert">,
  input: {
    organizationId: string;
    rawArtifactId: number;
    relation: "derived_from_raw_artifact" | "superseded_by_raw_artifact";
    targets: readonly { table: "metric_sample" | "health_event"; id: number }[];
  },
): Promise<void> {
  for (let start = 0; start < input.targets.length; start += LINK_CHUNK_ROWS)
    await tx
      .insert(provenanceLink)
      .values(
        input.targets.slice(start, start + LINK_CHUNK_ROWS).map((target) => ({
          organizationId: input.organizationId,
          targetTable: target.table,
          targetId: target.id,
          sourceTable: "ingestion_raw_artifact",
          sourceId: input.rawArtifactId,
          relation: input.relation,
        })),
      )
      .onConflictDoNothing();
}

/**
 * Owner profile inputs for the smart-scale body-composition estimate (#424).
 * Sex and birth year live on the user-owned `wellness_profile`; height is the
 * self-declared `nutrition_target_settings.height_cm` for this workspace.
 * Returns undefined unless all three are recorded — never guesses.
 */
async function loadBodyCompositionProfile(
  tx: Pick<Database, "select">,
  organizationId: string,
  userId: string,
  asOf: Date,
): Promise<BodyCompositionProfile | undefined> {
  const [wellness] = await tx
    .select({ sex: wellnessProfile.sex, birthYear: wellnessProfile.birthYear })
    .from(wellnessProfile)
    .where(eq(wellnessProfile.userId, userId))
    .limit(1);
  const [targets] = await tx
    .select({ heightCm: nutritionTargetSettings.heightCm })
    .from(nutritionTargetSettings)
    .where(
      and(
        eq(nutritionTargetSettings.organizationId, organizationId),
        eq(nutritionTargetSettings.userId, userId),
      ),
    )
    .limit(1);
  const sex = wellness?.sex;
  const birthYear = wellness?.birthYear;
  const heightCm = targets?.heightCm;
  if ((sex !== "female" && sex !== "male") || !birthYear || !heightCm) return undefined;
  const ageYears = asOf.getUTCFullYear() - birthYear;
  if (ageYears <= 0) return undefined;
  return {
    gender: sex === "male" ? BodyCompositionGender.MALE : BodyCompositionGender.FEMALE,
    ageYears,
    heightCm,
  };
}

/**
 * The direct binding is locked for this transaction. A history replay in a
 * different batch may use a changed profile. Deduplicate each entire reading
 * on its existing v1 weight key before writing any of the derived values.
 */
async function adaptNewScaleReadings(
  tx: Pick<Database, "select">,
  organizationId: string,
  records: MobileHealthRecord[],
  bodyCompositionProfile?: BodyCompositionProfile,
) {
  const readings = records.map((record) => {
    const intents = adaptMobileHealthRecords([record], { bodyCompositionProfile });
    const weight = intents.find(
      (intent) => intent.kind === "metric_sample" && intent.canonicalType === "weight",
    );
    const hash = weight && mobileIntentDedupeHash("direct_device", weight);
    if (!hash) throw new IngestionStateError("Missing canonical scale weight");
    return { hash, intents };
  });
  const existing = await tx
    .select({ hash: metricSample.dedupeHash })
    .from(metricSample)
    .where(
      and(
        eq(metricSample.organizationId, organizationId),
        inArray(
          metricSample.dedupeHash,
          readings.map(({ hash }) => hash),
        ),
      ),
    );
  const seen = new Set(existing.map(({ hash }) => hash));
  let duplicates = 0;
  const intents = readings.flatMap((reading) => {
    if (seen.has(reading.hash)) {
      duplicates += reading.intents.length;
      return [];
    }
    seen.add(reading.hash);
    return reading.intents;
  });
  return { intents, duplicates };
}

/** Time span a batch touched: its upserts plus any rows it superseded. */
async function touchedWindow(
  tx: Pick<Database, "execute">,
  organizationId: string,
  table: "metric_sample" | "health_event",
  batch: MobileIngestBatch,
  supersededIds: number[],
): Promise<{ from: Date; to: Date } | null> {
  const times: number[] = [];
  for (const record of batch.upserts) {
    times.push(new Date(record.startTime).getTime());
    if ("endTime" in record) times.push(new Date(record.endTime).getTime());
  }
  if (supersededIds.length) {
    const column = sql.identifier(table === "metric_sample" ? "sampled_at" : "event_at");
    const result = await tx.execute(sql`
      select min(${column}) as min, max(${column}) as max from ${sql.identifier(table)}
      where organization_id = ${organizationId}
        and id in (${sql.join(
          supersededIds.map((id) => sql`${id}`),
          sql`, `,
        )})`);
    const row = result.rows[0] as
      | { min: string | Date | null; max: string | Date | null }
      | undefined;
    if (row?.min) times.push(new Date(row.min).getTime());
    if (row?.max) times.push(new Date(row.max).getTime());
  }
  const valid = times.filter((time) => Number.isFinite(time));
  if (!valid.length) return null;
  return { from: new Date(Math.min(...valid)), to: new Date(Math.max(...valid)) };
}

const EVENT_TYPES = new Set<MobileHealthRecordType>(["sleep_session", "workout", "sleep_segment"]);

type SupersedeTarget = {
  table: "metric_sample" | "health_event";
  idColumn: string;
  versionColumn: string;
  touchesUpdatedAt: boolean;
};

const TARGETS = {
  metric_sample: {
    table: "metric_sample",
    idColumn: "external_sample_id",
    versionColumn: "metadata_json",
    touchesUpdatedAt: false,
  },
  health_event: {
    table: "health_event",
    idColumn: "source_event_id",
    versionColumn: "payload_json",
    touchesUpdatedAt: true,
  },
} satisfies Record<string, SupersedeTarget>;

/**
 * Marks active rows superseded and returns their ids. Only rows written for
 * this device connection (via `data_source`) are touched.
 * - `deleted`: every active row of the given source records.
 * - `older_versions`: rows whose `lastModifiedAt` is older than the newest
 *   version stored for the same source record (missing counts as oldest),
 *   so an edit hides the previous version and a late, older batch never
 *   resurfaces it.
 */
async function supersede(
  tx: Pick<Database, "execute">,
  target: SupersedeTarget,
  input: {
    organizationId: string;
    providerConnectionId: number;
    ownerUserId: string | null;
    externalIds: string[];
    mode: "deleted" | "older_versions";
    now: Date;
  },
): Promise<number[]> {
  if (input.externalIds.length === 0) return [];
  const table = sql.identifier(target.table);
  const idColumn = sql.identifier(target.idColumn);
  const versionColumn = sql.identifier(target.versionColumn);
  const ids = sql.join(
    input.externalIds.map((id) => sql`${id}`),
    sql`, `,
  );
  const version = (alias: string) =>
    sql`(${sql.identifier(alias)}.${versionColumn}->>'lastModifiedAt')::timestamptz`;
  const versionOwnerScope =
    target.table === "health_event"
      ? sql`and (r2.event_type <> 'sleep_session' or r2.user_id is not distinct from ${input.ownerUserId})`
      : sql``;
  const olderThanNewest =
    input.mode === "older_versions"
      ? sql`and coalesce(${version("r")}, '-infinity'::timestamptz) < (
          select max(${version("r2")}) from ${table} r2
          join data_source d2 on d2.id = r2.data_source_id and d2.organization_id = r2.organization_id
          where r2.organization_id = ${input.organizationId}
             and d2.provider_connection_id = ${input.providerConnectionId}
             and r2.${idColumn} = r.${idColumn}
             ${versionOwnerScope})`
      : sql``;
  const touch = target.touchesUpdatedAt ? sql`, updated_at = ${input.now}` : sql``;
  const ownerScope =
    target.table === "health_event"
      ? sql`and (r.event_type <> 'sleep_session' or r.user_id is not distinct from ${input.ownerUserId})`
      : sql``;
  const result = await tx.execute(sql`
    update ${table} r set superseded_at = ${input.now} ${touch}
    from data_source d
    where d.id = r.data_source_id and d.organization_id = r.organization_id
      and r.organization_id = ${input.organizationId}
      and d.provider_connection_id = ${input.providerConnectionId}
      and r.${idColumn} in (${ids})
      ${ownerScope}
      and r.superseded_at is null
      ${olderThanNewest}
    returning r.id`);
  return (result.rows as { id: number }[]).map((row) => Number(row.id));
}

export type IngestMobileBatchResult = {
  latest?: MobileReading;
  status: "applied" | "queued" | "duplicate";
  jobId: number;
  rawArtifactId: number;
  accepted: number;
  duplicates: number;
  rejected: number;
  superseded: number;
};

function throwDirectDeviceTerminalError(errorCode?: string): never {
  if (errorCode === "MINUTE_CONFLICT") throw new DirectDeviceMinuteConflictError();
  if (
    errorCode === "IDENTITY_REQUIRED" ||
    errorCode === "IDENTITY_MISMATCH" ||
    errorCode === "HISTORY_UNSUPPORTED"
  )
    throw new DirectDeviceIdentityError(errorCode);
  if (errorCode === "direct_device_revoked") throw new MobileDeviceRevokedError();
  // Missing/legacy failure metadata and unknown codes fail closed as unavailable.
  throw new MobileDeviceNotRegisteredError();
}

/**
 * Accept then apply. A failed apply still returns `queued`: the raw artifact
 * is durable, so the device may advance its cursor and the cron runner
 * finishes the work.
 */
export async function ingestMobileBatch(
  db: Database,
  input: {
    organizationId: string;
    batch: MobileIngestBatch;
    traceId: string;
    now?: Date;
    /** Direct-device ownership is checked under the provider-connection row lock. */
    expectedOwnerId?: string;
    /** Test seam: replaces the inline apply step. */
    apply?: typeof runMobileIngestBatchJob;
    /** Told why an accepted batch was left for the cron runner, so it is not lost silently. */
    onApplyDeferred?: (failure: { jobId: number; error: unknown }) => void;
  },
): Promise<IngestMobileBatchResult> {
  const accepted = await acceptMobileBatch(db, input);
  const base = { jobId: accepted.jobId, rawArtifactId: accepted.rawArtifactId };
  if (accepted.status === "duplicate") {
    if (input.batch.provider === "direct_device") {
      if (accepted.jobStatus === "failed")
        throwDirectDeviceTerminalError(accepted.terminalErrorCode);
    }
    if (accepted.jobStatus === "queued" || accepted.jobStatus === "running") {
      return {
        status: "queued",
        ...base,
        accepted: 0,
        duplicates: 0,
        rejected: 0,
        superseded: 0,
      };
    }
    return {
      status: "duplicate",
      ...base,
      accepted: 0,
      duplicates: accepted.jobStatus === "failed" ? 0 : input.batch.upserts.length,
      rejected:
        accepted.jobStatus === "failed"
          ? input.batch.upserts.length + input.batch.deletions.length
          : 0,
      superseded: 0,
    };
  }

  const apply = input.apply ?? runMobileIngestBatchJob;
  const queued = {
    status: "queued" as const,
    ...base,
    accepted: 0,
    duplicates: 0,
    rejected: 0,
    superseded: 0,
  };
  let result: Awaited<ReturnType<typeof runMobileIngestBatchJob>>;
  try {
    const clock = input.now ? () => input.now! : undefined;
    result = await apply(
      db,
      {
        jobId: accepted.jobId,
        organizationId: input.organizationId,
        receiptFor: input.expectedOwnerId,
      },
      clock,
    );
  } catch (error) {
    const terminalCode =
      error instanceof DirectDeviceMinuteConflictError
        ? "MINUTE_CONFLICT"
        : error instanceof DirectDeviceIdentityError
          ? error.reason
          : error instanceof MobileDeviceRevokedError
            ? "direct_device_revoked"
            : error instanceof MobileDeviceNotRegisteredError
              ? "direct_device_owner_mismatch"
              : null;
    if (terminalCode && input.batch.provider === "direct_device") {
      const failedAt = input.now ?? new Date();
      await db
        .update(ingestionJob)
        .set({ status: "failed", completedAt: failedAt, updatedAt: failedAt })
        .where(
          and(
            eq(ingestionJob.id, accepted.jobId),
            eq(ingestionJob.organizationId, input.organizationId),
          ),
        );
      await db.insert(ingestionError).values({
        organizationId: input.organizationId,
        ingestionJobId: accepted.jobId,
        errorCode: terminalCode,
        message: "Direct-device batch failed a terminal ingestion guard.",
        rawPayloadJson: { rawArtifactId: accepted.rawArtifactId },
        occurredAt: failedAt,
      });
      throw error;
    }
    input.onApplyDeferred?.({ jobId: accepted.jobId, error });
    return queued;
  }
  if (result.status !== "succeeded" || !result.counts) {
    if (input.batch.provider === "direct_device")
      throwDirectDeviceTerminalError(result.errorCode ?? undefined);
    return queued;
  }
  return {
    status: "applied",
    ...base,
    ...(result.latest ? { latest: result.latest } : {}),
    accepted: result.counts.acceptedCount,
    duplicates: result.counts.duplicateCount ?? 0,
    rejected: result.counts.rejectedCount,
    superseded: result.counts.supersededCount ?? 0,
  };
}

export type MobileSyncStatus = {
  devices: {
    deviceId: string;
    provider: string;
    status: string;
    lastIngestAt: string | null;
    perType: Record<string, { lastAt: string | null; lastStatus: string | null }>;
  }[];
};

/** Safe status metadata only: ids, timestamps and job statuses. No PHI. */
export async function getMobileSyncStatus(
  db: Database,
  input: { organizationId: string; userId: string; jobsPerDevice?: number },
): Promise<MobileSyncStatus> {
  const connections = await db
    .select({
      id: providerConnection.id,
      deviceId: providerConnection.externalUserId,
      provider: providerConnection.provider,
      status: providerConnection.status,
      lastSyncedAt: providerConnection.lastSyncedAt,
    })
    .from(providerConnection)
    .where(
      and(
        eq(providerConnection.organizationId, input.organizationId),
        eq(providerConnection.userId, input.userId),
        inArray(providerConnection.provider, ["health_connect", "apple_health"]),
      ),
    )
    .orderBy(providerConnection.id);

  const devices: MobileSyncStatus["devices"] = [];
  for (const connection of connections) {
    const jobs = await db
      .select({
        key: ingestionJob.idempotencyKey,
        status: ingestionJob.status,
        createdAt: ingestionJob.createdAt,
        completedAt: ingestionJob.completedAt,
      })
      .from(ingestionJob)
      .where(
        and(
          eq(ingestionJob.organizationId, input.organizationId),
          eq(ingestionJob.providerConnectionId, connection.id),
          eq(ingestionJob.jobType, MOBILE_INGEST_JOB_TYPE),
          like(ingestionJob.idempotencyKey, `${IDEMPOTENCY_PREFIX}%`),
        ),
      )
      .orderBy(desc(ingestionJob.createdAt), desc(ingestionJob.id))
      .limit(input.jobsPerDevice ?? 200);
    const perType: MobileSyncStatus["devices"][number]["perType"] = {};
    for (const job of jobs) {
      const recordType = job.key?.slice(IDEMPOTENCY_PREFIX.length).split(":")[0];
      if (!recordType || perType[recordType]) continue;
      perType[recordType] = {
        lastAt: (job.completedAt ?? job.createdAt).toISOString(),
        lastStatus: job.status,
      };
    }
    devices.push({
      deviceId: connection.deviceId,
      provider: connection.provider,
      status: connection.status,
      lastIngestAt: connection.lastSyncedAt?.toISOString() ?? null,
      perType,
    });
  }
  return { devices };
}
