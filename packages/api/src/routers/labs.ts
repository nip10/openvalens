import { writeAuditLog } from "@openvalens/audit-security";
import { serverI18n } from "@openvalens/i18n/server";
import { addLabMarker, listLabMarkerHistory, listLabMarkerLatest } from "@openvalens/labs";
import { z } from "zod";

import { permissionedProcedure, raiseApiError, validateInput } from "../index";
import {
  CUSTOM_LAB_MARKER_LIMITS,
  customLabMarkerCode,
  labMarkerCatalogEntry,
} from "../presenters/lab-marker-catalog";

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
 *   for the marker's history view. `null` when the workspace has no such
 *   marker.
 *
 * - `labs.addMarker` — write; `records` with `write`. Adds a marker before
 *   its first result (#642): one from the shared catalog or one the member
 *   names, in the unit their lab prints (the catalog only suggests units). An
 *   existing marker comes back unchanged (`created: false`).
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
        sampledAt: z.string(),
        value: z.number(),
        referenceRange: latestOutput.element.shape.referenceRange,
      }),
    ),
    truncated: z.boolean(),
  })
  .nullable();

const unitShape = z.string().trim().min(1).max(CUSTOM_LAB_MARKER_LIMITS.unit);

const addMarkerInput = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("catalog"),
    code: z
      .string()
      .max(60)
      .regex(/^[a-z0-9_]+$/),
    unit: unitShape,
  }),
  z.strictObject({
    kind: z.literal("custom"),
    name: z.string().trim().min(1).max(CUSTOM_LAB_MARKER_LIMITS.name),
    unit: unitShape,
  }),
]);

const addMarkerOutput = z.object({
  code: z.string(),
  displayName: z.string(),
  unit: z.string().nullable(),
  created: z.boolean(),
});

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
      listLabMarkerHistory(context.db, context.authz.activeOrganizationId, input.code),
    ),
  addMarker: permissionedProcedure({ resource: "records", action: "write" })
    .use(validateInput(addMarkerInput))
    .input(addMarkerInput)
    .output(addMarkerOutput)
    .handler(async ({ input, context }) => {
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
};
