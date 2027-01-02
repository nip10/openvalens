import { writeAuditLog } from "@openvalens/audit-security";
import { AuthzHttpError, requirePermission } from "@openvalens/auth/authz/guard";
import { requireTrustedIdentity } from "@openvalens/auth/authz/trusted-session";
import {
  createHealthRecordRepository,
  decodeCursor,
  PROVENANCE_TABLES,
  ProvenanceReferenceError,
  SourcePreferenceValidationError,
  validateTimelineFiltersShape,
  CANONICAL_TIMELINE_DOMAINS,
  CANONICAL_TIMELINE_SEVERITIES,
  CANONICAL_TIMELINE_CONFIDENCES,
  CANONICAL_TIMELINE_REVIEW_STATES,
  type TimelineViewer,
} from "@openvalens/health-record";
import { readNutritionTargetSettings } from "@openvalens/nutrition";
import { z } from "zod";
import type { Context } from "../context";
import { permissionedProcedure, raiseApiError, validateInput } from "../index";
import { isModuleEnabled, type PersonModule } from "../presenters/modules";
import { readTodayRecord } from "../today-record";
import { readWellnessProfile } from "../wellness-profile";
import { dayTotalsInputSchema, dayTotalsSchema, listDayTotals } from "../day-totals";

/**
 * Timeline oRPC surface (Issue #17 — bounded read-side).
 *
 * The mount point is `appRouter.timeline` and the existing surface
 * (`list`, `changesSinceReview`, `recordProvenanceLink`) is preserved.
 *
 * New procedures for the bounded read-side:
 *
 *   - `listMetrics`            — records:read; returns the
 *     tenant-scoped metric catalog.
 *   - `listSourcePriority`     — records:read; returns per-metric
 *     priority resolution for the active org + user.
 *   - `upsertSourcePreference` — records:write; upserts a user's
 *     source preference, audited exactly once.
 *   - `deleteSourcePreference` — records:write; deletes a user's
 *     source preference, audited exactly once.
 *
 * All write procedures derive `organizationId` and `userId` from the
 * authz context — never from the request payload. The strict Zod
 * schemas reject tenant-override attempts (including `organizationId`,
 * `userId`, `metadataJson`).
 */

export const timelineFiltersSchema = z
  .strictObject({
    from: z.string().optional(),
    to: z.string().optional(),
    domain: z.enum(CANONICAL_TIMELINE_DOMAINS).optional(),
    domains: z
      .array(z.enum(CANONICAL_TIMELINE_DOMAINS))
      .min(1)
      .max(CANONICAL_TIMELINE_DOMAINS.length)
      .optional(),
    source: z.string().min(1).max(200).optional(),
    q: z.string().trim().min(1).max(100).optional(),
    severity: z.enum(CANONICAL_TIMELINE_SEVERITIES).optional(),
    confidence: z.enum(CANONICAL_TIMELINE_CONFIDENCES).optional(),
    reviewState: z.enum(CANONICAL_TIMELINE_REVIEW_STATES).optional(),
    limit: z.number().int().min(1).max(200).optional(),
    cursor: z
      .string()
      .max(300)
      .refine((v) => decodeCursor(v) !== null)
      .optional(),
  })
  .superRefine((filters, ctx) => {
    const error = validateTimelineFiltersShape(filters);
    if (error) ctx.addIssue({ code: "custom", message: error });
  });
export const provenanceInputSchema = z.strictObject({
  targetTable: z.enum(PROVENANCE_TABLES),
  targetId: z.number().int().positive(),
  sourceTable: z.enum(PROVENANCE_TABLES),
  sourceId: z.number().int().positive(),
  relation: z.enum(["derived_from_raw_artifact", "derived_from", "source_record"]),
});
const changesSchema = z.strictObject({ limit: z.number().int().min(1).max(200).optional() });

const sourcePreferenceInputSchema = z.strictObject({
  metricCode: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z][a-z0-9_]*$/),
  preferredSources: z.array(z.string().min(1).max(80)).min(1).max(8),
});

const sourcePreferenceDeleteSchema = z.strictObject({
  metricCode: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z][a-z0-9_]*$/),
});

async function requireTimelineAuthz(
  context: { honoContext: { req: { raw: { headers: Headers } } }; db: unknown },
  resource: "records",
  action: "read" | "write",
) {
  try {
    return await requirePermission(context.honoContext as never, { resource, action });
  } catch (error) {
    if (error instanceof AuthzHttpError) {
      throw raiseApiError(error.code, error.message);
    }
    throw raiseApiError("INTERNAL", "Authorization failed.");
  }
}

/**
 * The member filter for custom trackers (#441): the session's own member, or
 * none for an impersonated or untrusted session (no tracker entries then).
 */
function trustedViewer(context: {
  session: unknown;
  authz: { user: { id: string } };
}): { userId: string } | null {
  try {
    const { userId } = requireTrustedIdentity(context.session);
    return userId === context.authz.user.id ? { userId } : null;
  } catch {
    return null;
  }
}

/**
 * #493 — which of the member's own diaries join the timeline. Each follows its
 * module (a module the member turned off hides its items) and the read
 * permission its own screen needs. Plain water follows hide-numbers mode
 * (#88): its amounts are dropped. Hide-numbers covers food and water values
 * only, so doses and session lengths stay, as on their own screens.
 */
export function timelineDiaries(input: {
  profile: { enabledModules: readonly PersonModule[] | null } | null;
  hideNumbers: boolean;
  canReadSupplements: boolean;
  canReadWorkouts: boolean;
}): Omit<TimelineViewer, "userId"> {
  const activity = isModuleEnabled(input.profile, "activity");
  return {
    water: isModuleEnabled(input.profile, "food") ? { hideNumbers: input.hideNumbers } : null,
    supplementIntakes: input.canReadSupplements && isModuleEnabled(input.profile, "supplements"),
    workouts: input.canReadWorkouts && activity,
    activityHidden: !activity,
  };
}

async function canRead(context: Context, resource: "supplements" | "workout" | "weight") {
  return requirePermission(
    { req: { raw: { headers: context.honoContext.req.raw.headers } } },
    { resource, action: "read" },
  ).then(
    () => true,
    () => false,
  );
}

/** The trusted viewer (#441) with their diaries (#493); null for anyone else. */
async function timelineViewer(
  context: Context & { authz: { user: { id: string }; activeOrganizationId: string } },
): Promise<TimelineViewer | null> {
  const viewer = trustedViewer(context);
  if (!viewer) return null;
  const [profile, settings, canReadSupplements, canReadWorkouts] = await Promise.all([
    readWellnessProfile(context.db, viewer.userId),
    readNutritionTargetSettings(context.db, {
      organizationId: context.authz.activeOrganizationId,
      userId: viewer.userId,
    }),
    canRead(context, "supplements"),
    canRead(context, "workout"),
  ]);
  return {
    ...viewer,
    ...timelineDiaries({
      profile,
      hideNumbers: settings.hideNumbers,
      canReadSupplements,
      canReadWorkouts,
    }),
  };
}

const metricDefinitionReadSchema = z.strictObject({
  id: z.number().int().positive(),
  code: z.string(),
  displayName: z.string(),
  category: z.string().nullable(),
  unit: z.string().nullable(),
  valueType: z.string(),
  aggregationDefault: z.string().nullable(),
  isActive: z.boolean(),
  canonicalMetricCode: z.string(),
  isBloodMarkerFamily: z.boolean(),
  taxonomy: z
    .object({
      code: z.string(),
      displayName: z.string(),
      category: z.string(),
      unit: z.string(),
      valueType: z.string(),
      aggregationDefault: z.string(),
      supportedSources: z.array(z.string()),
      hasDefaultPriority: z.boolean(),
    })
    .nullable(),
});

const sourcePriorityResolutionSchema = z.strictObject({
  metricCode: z.string(),
  canonicalMetricCode: z.string(),
  isBloodMarkerFamily: z.boolean(),
  manualOverride: z.array(z.string()).nullable(),
  familyHistoryEntry: z.array(z.string()).nullable(),
  defaultOrder: z.array(z.string()).nullable(),
  effectiveOrder: z.array(z.string()),
  rule: z.literal("source_priority_then_quality_then_recency"),
  reason: z.enum([
    "manual_override",
    "family_history_entry",
    "default_order",
    "unknown_metric_no_default",
    "unknown_metric_with_default",
  ]),
});

const sourcePreferenceUpsertOutputSchema = z.strictObject({
  id: z.number().int().positive(),
  metricCode: z.string(),
  userId: z.string().nullable(),
  preferredSources: z.array(z.string()),
  scope: z.enum(["organization", "user"]),
  updatedAt: z.string(),
  targetId: z.string(),
});

const sourcePreferenceDeleteOutputSchema = z.strictObject({
  metricCode: z.string(),
  removed: z.boolean(),
  removedIds: z.array(z.number().int().positive()),
  targetId: z.string(),
});

export const timelineRouter = {
  today: permissionedProcedure({ resource: "records", action: "read" })
    .input(z.strictObject({}))
    .handler(async ({ context }) => {
      const viewer = trustedViewer(context);
      if (!viewer) return null;
      const [profile, weight] = await Promise.all([
        readWellnessProfile(context.db, viewer.userId),
        canRead(context, "weight"),
      ]);
      const status = await readTodayRecord(
        context.db,
        {
          organizationId: context.authz.activeOrganizationId,
          userId: viewer.userId,
        },
        profile,
        weight,
      );
      return {
        ...status,
        mayAdd: ["owner", "collaborator", "admin"].includes(context.authz.role),
      };
    }),
  list: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(timelineFiltersSchema))
    .input(timelineFiltersSchema)
    .handler(async ({ context, input }) =>
      createHealthRecordRepository(context.db).listTimeline(
        context.authz.activeOrganizationId,
        input,
        [],
        await timelineViewer(context),
        // Sleep nights and weigh-ins: the signed-in member's own and legacy ones (#509).
        { memberUserId: context.authz.user.id },
      ),
    ),
  /**
   * timeline#6 — the day headers' figures (sleep, steps, meals, weight) for
   * each local date from `from` to `to` (at most 62 days), newest first. The
   * signed-in member's own figures; each part follows its module and the read
   * permission its own screen needs (weight needs `weight:read`).
   */
  dayTotals: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(dayTotalsInputSchema))
    .input(dayTotalsInputSchema)
    .output(z.array(dayTotalsSchema))
    .handler(async ({ context, input }) => {
      const userId = context.authz.user.id;
      const [profile, canReadWeight] = await Promise.all([
        readWellnessProfile(context.db, userId),
        canRead(context, "weight"),
      ]);
      return listDayTotals(
        context.db,
        { organizationId: context.authz.activeOrganizationId, userId },
        input,
        {
          sleep: isModuleEnabled(profile, "sleep"),
          steps: isModuleEnabled(profile, "activity"),
          meals: isModuleEnabled(profile, "food"),
          weight: canReadWeight && isModuleEnabled(profile, "body"),
        },
      );
    }),
  changesSinceReview: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(changesSchema))
    .input(changesSchema)
    .handler(async ({ context, input }) =>
      createHealthRecordRepository(context.db).listChangesSinceReview(
        context.authz.activeOrganizationId,
        {
          ...input,
          viewer: await timelineViewer(context),
          // Sleep nights and weigh-ins: the signed-in member's own and legacy ones (#509).
          memberUserId: context.authz.user.id,
        },
      ),
    ),
  listMetrics: permissionedProcedure({ resource: "records", action: "read" })
    .output(z.array(metricDefinitionReadSchema))
    .handler(({ context }) =>
      createHealthRecordRepository(context.db)
        .listMetrics(context.authz.activeOrganizationId)
        .then((rows) =>
          rows.map((row) => ({
            id: row.id,
            code: row.code,
            displayName: row.displayName,
            category: row.category,
            unit: row.unit,
            valueType: row.valueType,
            aggregationDefault: row.aggregationDefault,
            isActive: row.isActive,
            canonicalMetricCode: row.canonicalMetricCode,
            isBloodMarkerFamily: row.isBloodMarkerFamily,
            taxonomy: row.taxonomy
              ? {
                  code: row.taxonomy.code,
                  displayName: row.taxonomy.displayName,
                  category: row.taxonomy.category,
                  unit: row.taxonomy.unit,
                  valueType: row.taxonomy.valueType,
                  aggregationDefault: row.taxonomy.aggregationDefault,
                  supportedSources: [...row.taxonomy.supportedSources],
                  hasDefaultPriority: row.taxonomy.hasDefaultPriority,
                }
              : null,
          })),
        ),
    ),
  listSourcePriority: permissionedProcedure({ resource: "records", action: "read" })
    .output(z.array(sourcePriorityResolutionSchema))
    .handler(({ context }) =>
      createHealthRecordRepository(context.db)
        .listSourcePriority(context.authz.activeOrganizationId, context.authz.user.id)
        .then((rows) =>
          rows.map((row) => ({
            metricCode: row.metricCode,
            canonicalMetricCode: row.canonicalMetricCode,
            isBloodMarkerFamily: row.isBloodMarkerFamily,
            manualOverride: row.manualOverride ? [...row.manualOverride] : null,
            familyHistoryEntry: row.familyHistoryEntry ? [...row.familyHistoryEntry] : null,
            defaultOrder: row.defaultOrder ? [...row.defaultOrder] : null,
            effectiveOrder: [...row.effectiveOrder],
            rule: row.rule,
            reason: row.reason,
          })),
        ),
    ),
  upsertSourcePreference: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(sourcePreferenceInputSchema))
    .input(sourcePreferenceInputSchema)
    .output(sourcePreferenceUpsertOutputSchema)
    .handler(async ({ context, input }) => {
      let row;
      try {
        row = await createHealthRecordRepository(context.db).upsertSourcePreference({
          organizationId: context.authz.activeOrganizationId,
          userId: context.authz.user.id,
          metricCode: input.metricCode,
          preferredSources: input.preferredSources,
        });
      } catch (error) {
        if (error instanceof SourcePreferenceValidationError)
          throw raiseApiError("NOT_FOUND", error.message);
        throw raiseApiError("INTERNAL", "Unable to upsert source preference.");
      }
      await writeAuditLog({
        db: context.db,
        organizationId: context.authz.activeOrganizationId,
        actorUserId: context.authz.user.id,
        eventType: "RECORD_CREATED",
        targetType: "source_preference",
        targetId: String(row.id),
        correlationId: context.correlationId,
        metadata: { resource: "records", action: "write", metricCode: row.metricCode },
      });
      return {
        id: row.id,
        metricCode: row.metricCode,
        userId: row.userId,
        preferredSources: [...row.preferredSources],
        scope: row.scope,
        updatedAt: row.updatedAt,
        targetId: String(row.id),
      };
    }),
  deleteSourcePreference: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(sourcePreferenceDeleteSchema))
    .input(sourcePreferenceDeleteSchema)
    .output(sourcePreferenceDeleteOutputSchema)
    .handler(async ({ context, input }) => {
      const result = await createHealthRecordRepository(context.db).deleteSourcePreference({
        organizationId: context.authz.activeOrganizationId,
        userId: context.authz.user.id,
        metricCode: input.metricCode,
      });
      const targetId = result.ids[0] ? String(result.ids[0]) : `none:${input.metricCode}`;
      await writeAuditLog({
        db: context.db,
        organizationId: context.authz.activeOrganizationId,
        actorUserId: context.authz.user.id,
        eventType: "RECORD_DELETED",
        targetType: "source_preference_delete",
        targetId,
        correlationId: context.correlationId,
        metadata: {
          resource: "records",
          action: "write",
          metricCode: input.metricCode,
          removed: result.removed,
        },
      });
      return {
        metricCode: input.metricCode,
        removed: result.removed,
        removedIds: result.ids,
        targetId,
      };
    }),
  writeProvenanceLink: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(provenanceInputSchema))
    .input(provenanceInputSchema)
    .handler(async ({ context, input }) => {
      let row;
      try {
        row = await createHealthRecordRepository(context.db).writeProvenanceLink({
          ...input,
          organizationId: context.authz.activeOrganizationId,
        });
      } catch (error) {
        if (error instanceof ProvenanceReferenceError)
          throw raiseApiError("NOT_FOUND", error.message);
        throw raiseApiError("INTERNAL", "Unable to write provenance link.");
      }
      await writeAuditLog({
        db: context.db,
        organizationId: context.authz.activeOrganizationId,
        actorUserId: context.authz.user.id,
        eventType: "RECORD_CREATED",
        targetType: "provenance_link",
        targetId: String(row.id),
        correlationId: context.correlationId,
        metadata: { resource: "records", action: "write" },
      });
      return row;
    }),
};

/**
 * Convenience export so tests can exercise the protected procedures
 * without spinning up the full router. Mirrors the cockpit pattern:
 * `requireTimelineAuthz` composes the guard the authz-failed
 * assertions exercise.
 */
export const __testHelpers = {
  requireTimelineAuthz,
  sourcePreferenceInputSchema,
  sourcePreferenceDeleteSchema,
};
