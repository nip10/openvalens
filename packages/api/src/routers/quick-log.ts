import { z } from "zod";
import { savedRecordInput, savedRecord, correctRecordInput } from "../contracts/saved-record";
import { assertSaveScope, correctRecord, loadSavedRecord } from "../saved-record";
import { requirePermission } from "@openvalens/auth/authz/guard";
import { readNutritionTargetSettings } from "@openvalens/nutrition";

import {
  quickLogRecentsInput,
  quickLogRecentsOutput,
  supplementsDueInput,
  supplementsDueOutput,
} from "../contracts/quick-log";
import {
  permissionedProcedure,
  validateInput,
  tenantScopedProcedure,
  raiseApiError,
} from "../index";
import {
  buildRecentLogEntries,
  countRecentKinds,
  DEFAULT_RECENTS_LIMIT,
  loadRecentDrinkRows,
  loadRecentIntakeRows,
  loadRecentMetricRows,
  loadRecentWaterRows,
  loadSupplementsDue,
} from "../quick-log";

/**
 * Quick log (#440): reads behind the web command palette and the mobile log
 * picker. Writes go through each kind's own procedure (ingestMetricSample,
 * plainWater.add, supplementIntake.create, sleep.logManualSession, …).
 */
export const quickLogRouter = {
  savedRecord: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(savedRecordInput))
    .input(savedRecordInput)
    .output(savedRecord.nullable())
    .handler(({ input, context }) =>
      loadSavedRecord(context.db, assertSaveScope(context.authz, input.expectedScope), input.ref),
    ),
  correctRecord: tenantScopedProcedure({
    resource: "records",
    action: "write",
    auditAction: "RECORD_UPDATED",
    targetType: "manual_record",
  })
    .use(validateInput(correctRecordInput))
    .input(correctRecordInput)
    .output(z.object({ targetId: z.string() }))
    .handler(async ({ input, context }) => {
      const row = await correctRecord(
        context.db,
        assertSaveScope(context.authz, input.expectedScope),
        input,
      );
      if (!row) throw raiseApiError("CONFLICT", "This entry changed or is no longer available.");
      return { targetId: String(row.id) };
    }),
  /**
   * The member's last distinct typed-in entries (metrics, blood pressure,
   * water, supplement intakes, drink presets), newest first, to repeat with
   * the time set to now. Supplement intakes are left out when the role cannot
   * read supplements; water and drinks when the member hides nutrition
   * numbers.
   */
  recents: permissionedProcedure({ resource: "records", action: "read" })
    .use(validateInput(quickLogRecentsInput))
    .input(quickLogRecentsInput)
    .output(quickLogRecentsOutput)
    .handler(async ({ input, context }) => {
      const owner = {
        organizationId: context.authz.activeOrganizationId,
        userId: context.authz.user.id,
      };
      const canReadSupplements = await requirePermission(
        { req: { raw: { headers: context.honoContext.req.raw.headers } } },
        { resource: "supplements", action: "read" },
      ).then(
        () => true,
        () => false,
      );
      const [metrics, settings, intakes] = await Promise.all([
        loadRecentMetricRows(context.db, owner),
        readNutritionTargetSettings(context.db, owner),
        canReadSupplements ? loadRecentIntakeRows(context.db, owner) : Promise.resolve([]),
      ]);
      const [water, drinks] = settings.hideNumbers
        ? [[], []]
        : await Promise.all([
            loadRecentWaterRows(context.db, owner),
            loadRecentDrinkRows(context.db, owner),
          ]);
      const sources = { metrics, water, intakes, drinks };
      return {
        entries: buildRecentLogEntries(sources, input?.limit ?? DEFAULT_RECENTS_LIMIT),
        kindCounts: countRecentKinds(sources),
      };
    }),

  /**
   * Supplements whose scheduled time has come today (in `timeZone`) and that
   * are not yet taken as often as they were due, for a one-tap "Taken".
   */
  supplementsDue: permissionedProcedure({ resource: "supplements", action: "read" })
    .use(validateInput(supplementsDueInput))
    .input(supplementsDueInput)
    .output(supplementsDueOutput)
    .handler(({ input, context }) =>
      loadSupplementsDue(
        context.db,
        { organizationId: context.authz.activeOrganizationId, userId: context.authz.user.id },
        input.timeZone,
      ),
    ),
};
