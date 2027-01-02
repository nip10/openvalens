import { z } from "zod";
import { expectedScope } from "./saved-record";

import { PHOTO_UPLOAD_MAX_BYTES } from "../photo-upload";

/**
 * `labs.reportScan*` wire contract (Issue #654): a photo or PDF of a lab
 * report turned into a draft the member reviews, then the kept rows saved.
 * Shared by the server router, `apps/web` and `apps/native`, so this file
 * imports only `zod` and the import-free `../photo-upload` limits.
 *
 * The file is sent once to the AI provider the member just confirmed and then
 * discarded; the draft is never stored. Nothing is saved until the member
 * confirms the rows they kept (`labs.saveReport`).
 */

/** Largest report file, the same bound as a photo (10 MiB). */
export const LAB_REPORT_MAX_BYTES = PHOTO_UPLOAD_MAX_BYTES;
/** Most pages of a PDF report that are read. */
export const LAB_REPORT_MAX_PAGES = 10;
/** Most results kept from one report. */
export const LAB_REPORT_MAX_ROWS = 60;
export const LAB_REPORT_PHOTO_TYPES = ["image/jpeg", "image/png"] as const;
export const LAB_REPORT_PDF_TYPE = "application/pdf";

const sendToProvider = z.strictObject({ provider: z.string(), host: z.string().nullable() });

export const labReportScanProviderOutput = z.object({
  /** Whether an AI provider is configured; without one, results are typed in by hand. */
  available: z.boolean(),
  provider: z.string().nullable(),
  /** Hostname the file would be sent to. */
  host: z.string().nullable(),
  /** Whether the provider reads PDFs; otherwise photos only. */
  pdf: z.boolean(),
  /** Whether the workspace and the member have AI processing on. */
  consented: z.boolean(),
});
export type LabReportScanProvider = z.infer<typeof labReportScanProviderOutput>;

export const scanLabReportInput = z.strictObject({
  file: z.instanceof(Blob).refine((file) => file.size > 0 && file.size <= LAB_REPORT_MAX_BYTES, {
    message: "Choose a JPEG, PNG or PDF up to 10 MB.",
  }),
  /** The provider and host the member was shown and agreed to send this file to, just now. */
  sendToProvider,
});
export type ScanLabReportInput = z.infer<typeof scanLabReportInput>;

/** The range the lab printed next to a result, exactly as read; never looked up. */
export const labReportRange = z.object({
  low: z.number().nullable(),
  high: z.number().nullable(),
  text: z.string().nullable(),
});
export type LabReportRange = z.infer<typeof labReportRange>;

/**
 * Which marker a printed name means: one the member has, a catalog marker
 * they don't have yet, a new marker of their own named as printed, or none.
 */
export const labReportMarker = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("existing"),
    code: z.string(),
    name: z.string(),
    unit: z.string().nullable(),
  }),
  /** `code` without `blood_marker_`; `name` in English, the apps show it translated. */
  z.object({ kind: z.literal("catalog"), code: z.string(), name: z.string() }),
  z.object({ kind: z.literal("new"), name: z.string() }),
  z.object({ kind: z.literal("unmatched") }),
]);
export type LabReportMarker = z.infer<typeof labReportMarker>;

/** Why a row can't be saved as it is. */
export const LAB_REPORT_ROW_PROBLEMS = [
  /** Printed with < or >: not a number that can be stored. */
  "censored",
  "not_a_number",
  "out_of_range",
  /** The marker is kept in another unit; nothing is converted. */
  "unit_mismatch",
  "no_unit",
  "unmatched",
  "no_date",
] as const;
export type LabReportRowProblem = (typeof LAB_REPORT_ROW_PROBLEMS)[number];

export const labReportDraftRow = z.object({
  id: z.string(),
  /** The test's name as printed. */
  printedName: z.string(),
  marker: labReportMarker,
  /** The result as printed ("5,4", "< 0.5"). */
  valueText: z.string(),
  value: z.number().nullable(),
  /** The unit as printed. */
  unit: z.string().nullable(),
  range: labReportRange.nullable(),
  /** Collection date printed for this result (`YYYY-MM-DD`). */
  collectedOn: z.string().nullable(),
  problem: z.enum(LAB_REPORT_ROW_PROBLEMS).nullable(),
});
export type LabReportDraftRow = z.infer<typeof labReportDraftRow>;

export const scanLabReportOutput = z.object({
  status: z.enum([
    "ready",
    /** No results could be read; nothing was guessed. */
    "unrecognized",
    "ai_unavailable",
    /** No matching, contemporaneous provider confirmation; nothing was sent. */
    "consent_required",
    /** Not a readable JPEG, PNG or PDF (or one that can't be cleaned); nothing was sent. */
    "invalid_file",
    /** A PDF, and the provider reads photos only; nothing was sent. */
    "pdf_unsupported",
    /** A PDF with more pages than are read; nothing was sent. */
    "too_many_pages",
    "unparseable",
    /** The provider refused or failed the request. */
    "provider_error",
  ]),
  /** The lab's name, when printed. */
  labName: z.string().nullable(),
  /** The report's collection date, when printed once for all results. */
  collectedOn: z.string().nullable(),
  rows: z.array(labReportDraftRow),
});
export type ScanLabReportOutput = z.infer<typeof scanLabReportOutput>;

const markerCode = z
  .string()
  .max(120)
  .regex(/^blood_marker_[a-z0-9_]+$/);

export const saveLabReportRow = z.strictObject({
  marker: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("existing"), code: markerCode }),
    z.strictObject({
      kind: z.literal("catalog"),
      code: z
        .string()
        .max(60)
        .regex(/^[a-z0-9_]+$/),
    }),
    z.strictObject({ kind: z.literal("custom"), name: z.string().trim().min(1).max(60) }),
  ]),
  value: z.number().finite().min(0).max(100_000),
  /** The unit as printed; must be the marker's own unit. */
  unit: z.string().trim().min(1).max(24),
  observedAt: z.iso.datetime({ offset: true }),
  range: z
    .strictObject({
      low: z.number().finite().nullable(),
      high: z.number().finite().nullable(),
      text: z.string().trim().max(120).nullable(),
    })
    .nullable(),
});
export type SaveLabReportRow = z.infer<typeof saveLabReportRow>;

export const saveLabReportInput = z.strictObject({
  firstRun: z.literal(true).optional(),
  expectedScope: expectedScope.optional(),
  rows: z.array(saveLabReportRow).min(1).max(LAB_REPORT_MAX_ROWS),
});
export type SaveLabReportInput = z.infer<typeof saveLabReportInput>;

export const saveLabReportOutput = z.object({
  saved: z.number().int(),
  /** One per row, in order. */
  results: z.array(
    z.object({
      status: z.enum([
        "saved",
        /** The same result on the same day was saved before. */
        "duplicate",
        /** The marker is kept in another unit; nothing was converted or saved. */
        "unit_mismatch",
        /** The marker, or the range, could not be used. */
        "invalid",
      ]),
      code: z.string().nullable(),
      sampleId: z.number().int().positive().optional(),
    }),
  ),
});
export type SaveLabReportOutput = z.infer<typeof saveLabReportOutput>;
