import { assertSaveScope } from "../saved-record";
import { expectedScope } from "../contracts/saved-record";
import { writeAuditLog } from "@openvalens/audit-security";
import { serverI18n } from "@openvalens/i18n/server";
import {
  addLabMarker,
  listLabMarkerHistory,
  listLabMarkerLatest,
  setLabReferenceRange,
} from "@openvalens/labs";
import { createStructuredLogger } from "@openvalens/observability";
import { z } from "zod";

import {
  labReportScanProviderOutput,
  saveLabReportInput,
  saveLabReportOutput,
  scanLabReportInput,
  scanLabReportOutput,
} from "../contracts/lab-report-drafts";
import { permissionedProcedure, raiseApiError, validateInput } from "../index";
import {
  createLabReportDraftService,
  describeLabReportProvider,
  hasLabReportAiConsent,
  LabReportDraftError,
} from "../lab-report-drafts";
import { requireProfileOwner } from "../wellness-profile";
import {
  CUSTOM_LAB_MARKER_LIMITS,
  customLabMarkerCode,
  labMarkerCatalogEntry,
} from "../presenters/lab-marker-catalog";
import { LAB_RANGE_TEXT_MAX, labRangeProblem } from "../presenters/lab-range-input";

/**
 * Labs oRPC surface — `metric_sample` rows whose canonical code starts with
 * `blood_marker_` (e.g. `blood_marker_glucose`, `blood_marker_hba1c`).
 *
 * Three procedures:
 *
 * - `labs.latest` — read; `permissionedProcedure` on `records` with `read`
 *   action. Returns one entry per defined lab marker for the active org,
 *   each with the latest reading, the most recent samples (oldest-first for
 *   a sparkline) and the unit on file. `referenceRange` is the lab's own
 *   range stored with the latest reading (`null` when none was recorded);
 *   the app never supplies or looks up a range.
 *
 * - `labs.history` — read, same permission: every reading of one marker
 *   (up to 500, oldest first), each with the range the lab printed with it,
 *   for the marker's history view, and whether the viewer may change that
 *   range (`editable`: they saved the reading). `null` when the workspace has
 *   no such marker.
 *
 * - `labs.setReferenceRange` — write; `records` with `write`. Sets or clears
 *   the range the lab printed on one reading the member saved (#640), stored
 *   like an AI app's range (`refRangeSource: "report"`). Only the range
 *   changes; the value, unit and date stay as recorded.
 *
 * - `labs.addMarker` — write; `records` with `write`. Adds a marker before
 *   its first result (#642): one from the shared catalog or one the member
 *   names, in the unit their lab prints (the catalog only suggests units). An
 *   existing marker comes back unchanged (`created: false`).
 *
 * - `labs.reportScanProvider` — read; which AI provider and host a scanned
 *   report would go to, whether it reads PDFs, and whether AI is on (#654).
 *
 * - `labs.scanReport` — `records` with `write`, class `ai`. Reads a photo or
 *   PDF of a lab report into a draft (`lab-report-drafts.ts`). The file is
 *   cleaned of its metadata, sent once to the provider the member just
 *   confirmed and dropped; the draft is not stored. The member's own session
 *   only, never an impersonated one.
 *
 * - `labs.saveReport` — write; saves the rows the member kept from a draft,
 *   each in its marker's own unit with the range from the report. A marker
 *   they don't have yet is added in the unit printed.
 *
 * Markers with no readings yet are included with `latestValue = null` so
 * the UI can show an empty state per marker. Org/user are taken
 * exclusively from authz — input is `strictObject` so any attempt to
 * override `organizationId` is rejected with `INVALID_INPUT` at the
 * boundary, before authz runs.
 */
const latestInput = z.strictObject({
  recentLimit: z.number().int().min(2).max(60).optional(),
});

const latestOutput = z.array(
  z.object({
    code: z.string(),
    displayName: z.string(),
    unit: z.string().nullable(),
    latestValue: z.number().nullable(),
    latestSampledAt: z.string().nullable(),
    sampleCount: z.number(),
    recentValues: z.array(
      z.object({
        sampledAt: z.string(),
        value: z.number(),
      }),
    ),
    referenceRange: z
      .object({
        low: z.number().nullable(),
        high: z.number().nullable(),
        text: z.string().nullable(),
        unit: z.string().nullable(),
      })
      .nullable(),
  }),
);

const historyInput = z.strictObject({
  code: z
    .string()
    .trim()
    .max(120)
    .regex(/^blood_marker_[a-z0-9_]+$/),
});

const historyOutput = z
  .object({
    code: z.string(),
    displayName: z.string(),
    unit: z.string().nullable(),
    readings: z.array(
      z.object({
        id: z.number().int(),
        sampledAt: z.string(),
        value: z.number(),
        referenceRange: latestOutput.element.shape.referenceRange,
        editable: z.boolean(),
      }),
    ),
    truncated: z.boolean(),
  })
  .nullable();

/** A range as printed on the report: low, high or text, the low never above the high. */
const referenceRangeInput = z
  .strictObject({
    low: z.number().finite().nullable(),
    high: z.number().finite().nullable(),
    text: z.string().trim().max(LAB_RANGE_TEXT_MAX).nullable(),
  })
  .superRefine((range, ctx) => {
    const problem = labRangeProblem(range);
    if (problem === "empty")
      ctx.addIssue({ code: "custom", message: "Give low, high or text, or null to clear." });
    if (problem === "order")
      ctx.addIssue({ code: "custom", message: "The low is above the high.", path: ["low"] });
  });

const setReferenceRangeInput = z.strictObject({
  id: z.number().int().positive(),
  /** `null` clears the range. */
  range: referenceRangeInput.nullable(),
});

const setReferenceRangeOutput = z.object({
  id: z.number(),
  code: z.string(),
  referenceRange: latestOutput.element.shape.referenceRange,
});

const unitShape = z.string().trim().min(1).max(CUSTOM_LAB_MARKER_LIMITS.unit);

const addMarkerInput = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("catalog"),
    code: z
      .string()
      .max(60)
      .regex(/^[a-z0-9_]+$/),
    unit: unitShape,
    expectedScope: expectedScope.optional(),
  }),
  z.strictObject({
    kind: z.literal("custom"),
    name: z.string().trim().min(1).max(CUSTOM_LAB_MARKER_LIMITS.name),
    unit: unitShape,
    expectedScope: expectedScope.optional(),
  }),
]);

const addMarkerOutput = z.object({
  code: z.string(),
  displayName: z.string(),
  unit: z.string().nullable(),
  created: z.boolean(),
});

const logger = createStructuredLogger({ level: "info" });
const defaultReportService = createLabReportDraftService();
const empty = z.strictObject({});

/** The member's own session; an impersonated one sends nothing to a provider. */
function reportScope(context: {
  session: Parameters<typeof requireProfileOwner>[0];
  authz: { activeOrganizationId: string; user: { id: string } };
}) {
  if (requireProfileOwner(context.session) !== context.authz.user.id)
    throw raiseApiError("PERMISSION_DENIED", "You do not have permission to perform this action.");
  return { organizationId: context.authz.activeOrganizationId, userId: context.authz.user.id };
}

export const labsRouter = {
  latest: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(latestInput))
    .input(latestInput)
    .output(latestOutput)
    .handler(async ({ input, context }) =>
      listLabMarkerLatest(context.db, context.authz.activeOrganizationId, input.recentLimit ?? 10),
    ),
  history: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(historyInput))
    .input(historyInput)
    .output(historyOutput)
    .handler(async ({ input, context }) =>
      listLabMarkerHistory(
        context.db,
        context.authz.activeOrganizationId,
        input.code,
        undefined,
        context.authz.user.id,
      ),
    ),
  setReferenceRange: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(setReferenceRangeInput))
    .input(setReferenceRangeInput)
    .output(setReferenceRangeOutput)
    .handler(async ({ input, context }) => {
      const range = input.range
        ? { low: input.range.low, high: input.range.high, text: input.range.text || null }
        : null;
      const row = await setLabReferenceRange(context.db, {
        organizationId: context.authz.activeOrganizationId,
        userId: context.authz.user.id,
        sampleId: input.id,
        range,
      });
      // Another workspace's reading, someone else's, or not a lab result.
      if (!row) throw raiseApiError("NOT_FOUND", "No such lab result of yours.");
      await writeAuditLog({
        db: context.db,
        organizationId: context.authz.activeOrganizationId,
        actorUserId: context.authz.user.id,
        eventType: "RECORD_UPDATED",
        targetType: "metric_sample",
        targetId: String(row.id),
        correlationId: context.correlationId,
        metadata: {
          resource: "records",
          action: "write",
          metricCode: row.code,
          field: "referenceRange",
          cleared: range === null,
        },
      });
      return row;
    }),
  addMarker: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(addMarkerInput))
    .input(addMarkerInput)
    .output(addMarkerOutput)
    .handler(async ({ input, context }) => {
      assertSaveScope(context.authz, input.expectedScope);
      let marker: { code: string; displayName: string; unit: string };
      if (input.kind === "catalog") {
        const entry = labMarkerCatalogEntry(input.code);
        if (!entry) throw raiseApiError("NOT_FOUND", "Not a catalog marker.");
        // Stored in English; the apps show the catalog's translated name.
        marker = {
          code: entry.code,
          displayName: serverI18n("en")._(entry.name),
          unit: input.unit,
        };
      } else {
        const code = customLabMarkerCode(input.name);
        if (!code) throw raiseApiError("INVALID_INPUT", "The marker name needs a letter or digit.");
        // A typed name that matches a catalog marker is that marker.
        const entry = labMarkerCatalogEntry(code);
        marker = {
          code,
          displayName: entry ? serverI18n("en")._(entry.name) : input.name,
          unit: input.unit,
        };
      }
      const row = await addLabMarker(context.db, context.authz.activeOrganizationId, marker);
      if (row.created) {
        await writeAuditLog({
          db: context.db,
          organizationId: context.authz.activeOrganizationId,
          actorUserId: context.authz.user.id,
          eventType: "RECORD_CREATED",
          targetType: "metric_definition",
          targetId: row.code,
          correlationId: context.correlationId,
          metadata: { resource: "records", action: "write", metricCode: row.code },
        });
      }
      return row;
    }),
  reportScanProvider: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(empty))
    .input(empty)
    .output(labReportScanProviderOutput)
    .handler(async ({ context }) => {
      const provider = describeLabReportProvider(context.aiConfig);
      return {
        ...provider,
        consented: provider.available
          ? await hasLabReportAiConsent(context.db, {
              organizationId: context.authz.activeOrganizationId,
              userId: context.authz.user.id,
            })
          : false,
      };
    }),
  scanReport: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(scanLabReportInput))
    .input(scanLabReportInput)
    .output(scanLabReportOutput)
    .handler(async ({ context, input }) => {
      const scope = reportScope(context);
      const service = context.labReportDraftService ?? defaultReportService;
      try {
        const { kind, ...result } = await service.scan(context.db, scope, input, {
          config: context.aiConfig,
          rateLimiter: context.aiRateLimiter,
          usage: { meter: context.aiUsage, correlationId: context.correlationId },
        });
        // The outcome only: never the file, the names or the values.
        logger.info("labs.report_scan", {
          correlationId: context.correlationId,
          kind,
          status: result.status,
          rows: result.rows.length,
        });
        return result;
      } catch (error) {
        if (error instanceof LabReportDraftError)
          throw error.code === "AI_DISABLED"
            ? raiseApiError("AI_DISABLED", "AI processing is disabled by org policy.")
            : raiseApiError("RATE_LIMITED", "AI usage limit reached. Try again later.");
        throw error;
      }
    }),
  saveReport: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(saveLabReportInput))
    .input(saveLabReportInput)
    .output(saveLabReportOutput)
    .handler(async ({ context, input }) => {
      const service = context.labReportDraftService ?? defaultReportService;
      assertSaveScope(context.authz, input.expectedScope);
      return service.save(
        context.db,
        { organizationId: context.authz.activeOrganizationId, userId: context.authz.user.id },
        input,
        context.correlationId,
      );
    }),
};
