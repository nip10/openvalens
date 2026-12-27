import type { Database } from "@openvalens/db";

import {
  claimNextQueuedJob,
  reclaimStaleRunningJobs,
  type ClaimableIngestionJob,
} from "./claim-jobs";
import { failClaimedJob, safeErrorCategory } from "./job-runner-state";
import { runRawPayloadPurge } from "./raw-payload-purge";
import { runClaimedJob, type IngestionJobRunners, type RunClaimedJobResult } from "./run-job";

/**
 * One ingestion cron tick, ported from anchovy `run-cron-orchestrator.ts`.
 * Authentication is not repeated here: the oRPC `cronProcedure` already
 * requires `Authorization: Bearer ${CRON_SECRET}`.
 *
 * Per tick: retry at most one stale `running` job (>15 min without update),
 * then run queued jobs, oldest first, until none is left or a limit is
 * reached. A job that keeps failing therefore never blocks the queue. Every
 * failure is logged at `error`, which also reports it (see
 * `setErrorLogListener`). Raw-payload purge always runs afterwards and its
 * failure never fails the tick.
 */
export const STALE_RUNNING_JOB_THRESHOLD_MS = 15 * 60 * 1000;
export const MAX_JOBS_PER_TICK = 50;
/** No new job is claimed after this long, so a tick ends before the next one. */
export const TICK_CLAIM_BUDGET_MS = 60 * 1000;

type Logger = {
  info(event: string, fields?: Record<string, unknown>): void;
  warn(event: string, fields?: Record<string, unknown>): void;
  error(event: string, fields?: Record<string, unknown>): void;
};

export type IngestionTickDependencies = {
  now: () => Date;
  nowMs?: () => number;
  logger: Logger;
  jobTypes: readonly string[];
  reclaimStaleRunningJobs: (input: {
    staleBefore: Date;
    now: Date;
    limit: number;
    jobTypes: readonly string[];
  }) => Promise<ClaimableIngestionJob[]>;
  claimNextQueuedJob: (input: {
    now: Date;
    jobTypes: readonly string[];
  }) => Promise<ClaimableIngestionJob | null>;
  runClaimedJob: (job: ClaimableIngestionJob) => Promise<RunClaimedJobResult>;
  failClaimedJob: (job: ClaimableIngestionJob, error: unknown) => Promise<unknown>;
  runRawPayloadPurge: (input: { now: Date }) => Promise<{ rawArtifactsPurged: number }>;
};

export type IngestionTickResult = {
  status: "ok" | "failed";
  processed: number;
  succeeded: number;
  failed: number;
  jobIds: number[];
  reclaimedStale: number;
  rawArtifactsPurged: number;
};

export function createIngestionTick(deps: IngestionTickDependencies) {
  return async (correlationId: string): Promise<IngestionTickResult> => {
    const { logger } = deps;
    const now = deps.now();
    const nowMs = deps.nowMs ?? Date.now;
    const startedAtMs = nowMs();
    const staleBefore = new Date(now.getTime() - STALE_RUNNING_JOB_THRESHOLD_MS);
    const outcome: Omit<IngestionTickResult, "rawArtifactsPurged"> = {
      status: "ok",
      processed: 0,
      succeeded: 0,
      failed: 0,
      jobIds: [],
      reclaimedStale: 0,
    };
    logger.info("cron.ingestion.run.start", { correlationId, jobTypes: deps.jobTypes.length });

    const run = async (job: ClaimableIngestionJob) => {
      const jobStartedAtMs = nowMs();
      outcome.processed += 1;
      outcome.jobIds.push(job.id);
      try {
        const result = await deps.runClaimedJob(job);
        if (result.status === "succeeded") {
          outcome.succeeded += 1;
          return;
        }
        outcome.failed += 1;
        logger.error("cron.ingestion.job.failure", {
          correlationId,
          jobId: result.jobId,
          jobType: result.jobType,
          errorCode: result.errorCode ?? undefined,
          durationMs: nowMs() - jobStartedAtMs,
        });
      } catch (error) {
        outcome.failed += 1;
        try {
          await deps.failClaimedJob(job, error);
        } catch (failError) {
          logger.error("cron.ingestion.job.fail_marking_failed", {
            correlationId,
            jobId: job.id,
            category: safeErrorCategory(failError),
          });
        }
        logger.error("cron.ingestion.job.failure", {
          correlationId,
          jobId: job.id,
          jobType: job.jobType,
          category: safeErrorCategory(error),
          error,
          durationMs: nowMs() - jobStartedAtMs,
        });
      }
    };

    try {
      const reclaimed = await deps.reclaimStaleRunningJobs({
        staleBefore,
        now,
        limit: 1,
        jobTypes: deps.jobTypes,
      });
      outcome.reclaimedStale = reclaimed.length;
      for (const job of reclaimed) await run(job);
      while (
        outcome.processed < MAX_JOBS_PER_TICK &&
        nowMs() - startedAtMs < TICK_CLAIM_BUDGET_MS
      ) {
        const job = await deps.claimNextQueuedJob({ now: deps.now(), jobTypes: deps.jobTypes });
        if (!job) break;
        await run(job);
      }
    } catch (error) {
      logger.error("cron.ingestion.run.failure", {
        correlationId,
        category: safeErrorCategory(error),
        error,
      });
      outcome.status = "failed";
    }

    let purge = { rawArtifactsPurged: 0 };
    try {
      purge = await deps.runRawPayloadPurge({ now });
    } catch (error) {
      logger.error("cron.ingestion.raw_payload_purge_failed", {
        correlationId,
        category: safeErrorCategory(error),
        error,
      });
    }
    const result = { ...outcome, ...purge };
    logger.info("cron.ingestion.run.completed", {
      correlationId,
      ...result,
      durationMs: nowMs() - startedAtMs,
    });
    return result;
  };
}

/** Production wiring over one database and a runner registry. */
export function createDatabaseIngestionTick(input: {
  db: Database;
  logger: Logger;
  runners: IngestionJobRunners;
  now?: () => Date;
}) {
  const { db, runners } = input;
  return createIngestionTick({
    now: input.now ?? (() => new Date()),
    logger: input.logger,
    jobTypes: Object.keys(runners).sort(),
    // No registered runner → never open a transaction on the job queue.
    reclaimStaleRunningJobs: async (args) =>
      args.jobTypes.length === 0 ? [] : db.transaction((tx) => reclaimStaleRunningJobs(tx, args)),
    claimNextQueuedJob: async (args) =>
      args.jobTypes.length === 0 ? null : db.transaction((tx) => claimNextQueuedJob(tx, args)),
    runClaimedJob: (job) => runClaimedJob(runners, job),
    failClaimedJob: (job, error) => failClaimedJob(db, job, error, new Date()),
    runRawPayloadPurge: ({ now }) => runRawPayloadPurge(db, now),
  });
}
