import {
  AiConsentError,
  describeAiEndpoint,
  describeAiIntegration,
  extractStructured,
  requireAiConsent,
  type AiConfig,
  type AiUsageMeter,
  type InMemoryRateLimiter,
} from "@openvalens/ai";
import { writeAuditLog } from "@openvalens/audit-security";
import type { Database } from "@openvalens/db";
import { metricSample } from "@openvalens/db/schema/health-record";
import {
  BLOOD_MARKER_CODE_PREFIX,
  CanonicalMetricNotFoundError,
  createHealthRecordRepository,
} from "@openvalens/health-record";
import { serverI18n } from "@openvalens/i18n/server";
import { addLabMarker } from "@openvalens/labs";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { beginAiUsage } from "./ai-usage";
import {
  LAB_REPORT_MAX_PAGES,
  LAB_REPORT_MAX_ROWS,
  type LabReportDraftRow,
  type LabReportMarker,
  type LabReportRange,
  type LabReportScanProvider,
  type SaveLabReportInput,
  type SaveLabReportOutput,
  type ScanLabReportInput,
  type ScanLabReportOutput,
} from "./contracts/lab-report-drafts";
import {
  acceptedLabUnits,
  createLabMarkerMatcher,
  labUnitKey,
  listLabMarkers,
  newLabMarker,
  type LabMarkerMatch,
  type LabMarkerRow,
} from "./lab-marker-match";
import { labMarkerCatalogEntry } from "./presenters/lab-marker-catalog";
import { LAB_RANGE_TEXT_MAX, labRangePayload, labRangeProblem } from "./presenters/lab-range-input";
import { isReportDate, labReportProblem, parseReportValue } from "./presenters/lab-report-draft";

/**
 * Lab report drafts (Issue #654): a photo or PDF of a lab report read by the
 * AI provider into rows the member reviews, the same rules as meal-photo
 * drafts (#71, `food-drafts.ts`).
 *
 * - Every gate is checked before the file leaves this server: a configured
 *   provider, a confirmation naming that exact provider and host, the
 *   workspace and member AI consent (#123), and the AI rate limit and
 *   monthly cap.
 * - A photo is decoded and re-encoded (`sanitizeImage`), which drops EXIF and
 *   location; a PDF is rewritten to its pages only (`sanitizePdf`). Only those
 *   bytes are sent, once, and then dropped. PDFs go only to a provider that
 *   reads them (Anthropic); an OpenAI-compatible endpoint gets photos only.
 * - The reply is validated row by row: a malformed row is dropped, a range is
 *   kept only as printed, and nothing is guessed. Each row names the marker it
 *   matches the way a connected AI app's results do (`lab-marker-match.ts`).
 * - Nothing is stored until the member saves the rows they kept
 *   (`save`): each in its marker's own unit, never converted, with the range
 *   from the report (`refRangeSource: "report"`). A marker the member doesn't
 *   have yet is added then, in the unit printed.
 */

const MAX_REPLY_ROWS = 200;
const MAX_PAST_DAYS = 3_650;
const DAY_MS = 86_400_000;

const PROMPT =
  'This is a medical laboratory report. List every test result exactly as printed. For each: "name" is the test name as printed; "value" is the result as printed, keeping any "<" or ">" sign and the decimal separator; "unit" is the unit as printed, or null; "range_low" and "range_high" are the numbers of the reference range printed for that result, or null; "range_text" is that reference range exactly as printed, or null; "collected_on" is that result\'s collection date as YYYY-MM-DD when printed, or null. Give "lab" (the laboratory name) and "collected_on" (the report\'s collection date) only when printed. Do not convert units, interpret, flag, or add a range that is not printed. Skip anything that is not a test result. If this is not a lab report, return {"lab":null,"collected_on":null,"results":[]}.';
const SHAPE =
  '{"lab":string|null,"collected_on":string|null,"results":[{"name":string,"value":string,"unit":string|null,"range_low":number|null,"range_high":number|null,"range_text":string|null,"collected_on":string|null}]}';

/** The reply's outline; each row is checked on its own so one bad row drops alone. */
const replyShape = z.object({
  lab: z.unknown().optional(),
  collected_on: z.unknown().optional(),
  results: z.array(z.unknown()).max(MAX_REPLY_ROWS),
});
type Reply = z.infer<typeof replyShape>;

const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .nullish()
    .transform((value) => value?.trim() || null);

const replyRow = z.object({
  name: z.string().trim().min(1).max(120),
  value: z
    .union([z.string().max(40), z.number().finite()])
    .transform((value) => String(value).trim())
    .pipe(z.string().min(1)),
  unit: optionalText(40),
  range_low: z.number().finite().nullish(),
  range_high: z.number().finite().nullish(),
  range_text: optionalText(LAB_RANGE_TEXT_MAX),
  collected_on: z.string().max(40).nullish(),
});

export class LabReportDraftError extends Error {
  constructor(readonly code: "AI_DISABLED" | "RATE_LIMITED") {
    super(code);
  }
}

export type LabReportScope = { organizationId: string; userId: string };

type AiDeps = {
  config: AiConfig;
  rateLimiter: Pick<InMemoryRateLimiter, "check">;
  /** Monthly AI usage cap (Issue #299); absent = nothing recorded, no cap. */
  usage?: { meter: AiUsageMeter | undefined; correlationId: string };
};

/** Which provider and host a report would go to, and whether it reads PDFs. */
export function describeLabReportProvider(
  config: AiConfig,
): Omit<LabReportScanProvider, "consented"> {
  if (describeAiIntegration(config).state !== "configured")
    return { available: false, provider: null, host: null, pdf: false };
  const endpoint = describeAiEndpoint(config);
  return {
    available: true,
    provider: endpoint.provider,
    host: endpoint.host,
    // The Anthropic API reads PDFs; OpenAI-compatible servers mostly don't.
    pdf: config.AI_PROVIDER === "anthropic",
  };
}

/** Whether the workspace and the member have AI processing on. */
export async function hasLabReportAiConsent(db: Database, scope: LabReportScope) {
  try {
    await requireAiConsent(db, scope.organizationId, "chat", scope.userId);
    return true;
  } catch (error) {
    if (error instanceof AiConsentError) return false;
    throw error;
  }
}

/** A printed date kept only when it is a real day in the last ten years, not in the future. */
function reportDate(value: unknown, now: Date): string | null {
  if (typeof value !== "string" || !isReportDate(value.trim())) return null;
  const date = value.trim();
  const at = Date.parse(`${date}T00:00:00Z`);
  if (at > now.getTime() + DAY_MS || at < now.getTime() - MAX_PAST_DAYS * DAY_MS) return null;
  return date;
}

/** The range as printed; bounds that contradict each other are dropped, not fixed. */
function reportRange(row: z.infer<typeof replyRow>): LabReportRange | null {
  let low = row.range_low ?? null;
  let high = row.range_high ?? null;
  if (low !== null && high !== null && low > high) {
    low = null;
    high = null;
  }
  const text = row.range_text;
  return low === null && high === null && !text ? null : { low, high, text };
}

function wireMarker(match: LabMarkerMatch): LabReportMarker {
  if (!match) return { kind: "unmatched" };
  if (match.kind === "existing")
    return {
      kind: "existing",
      code: match.marker.code,
      name: match.marker.displayName,
      unit: match.marker.unit,
    };
  return match.marker.catalog
    ? { kind: "catalog", code: match.marker.code, name: match.marker.displayName }
    : { kind: "new", name: match.marker.displayName };
}

/**
 * The draft from a provider reply: each row checked on its own, malformed
 * rows dropped, and each named marker matched to the member's markers.
 */
export function labReportDraftFromReply(
  reply: Reply,
  markers: readonly LabMarkerRow[],
  now: Date = new Date(),
): Omit<ScanLabReportOutput, "status"> {
  const match = createLabMarkerMatcher(markers);
  const collectedOn = reportDate(reply.collected_on, now);
  const lab =
    typeof reply.lab === "string" && reply.lab.trim() && reply.lab.trim().length <= 120
      ? reply.lab.trim()
      : null;
  const rows: LabReportDraftRow[] = [];
  for (const raw of reply.results) {
    if (rows.length >= LAB_REPORT_MAX_ROWS) break;
    const parsed = replyRow.safeParse(raw);
    if (!parsed.success) continue;
    const row = parsed.data;
    const marker = wireMarker(match(row.name));
    const value = parseReportValue(row.value);
    const date = reportDate(row.collected_on, now);
    rows.push({
      id: `row-${rows.length}`,
      printedName: row.name,
      marker,
      valueText: row.value,
      value,
      unit: row.unit,
      range: reportRange(row),
      collectedOn: date,
      problem: labReportProblem({
        marker,
        valueText: row.value,
        value,
        unit: row.unit,
        date: date ?? collectedOn,
      }),
    });
  }
  return { labName: lab, collectedOn, rows };
}

const empty = (status: ScanLabReportOutput["status"]): ScanLabReportOutput => ({
  status,
  labName: null,
  collectedOn: null,
  rows: [],
});

export type LabReportDraftDeps = { extract?: typeof extractStructured };

export function createLabReportDraftService(deps: LabReportDraftDeps = {}) {
  const extract = deps.extract ?? extractStructured;

  return {
    /**
     * Reads a report into a draft. Every gate is checked before the file
     * leaves this server; the cleaned bytes live only for the one call.
     */
    async scan(
      db: Database,
      scope: LabReportScope,
      input: ScanLabReportInput,
      ai: AiDeps,
    ): Promise<ScanLabReportOutput & { kind: "photo" | "pdf" | null }> {
      const provider = describeLabReportProvider(ai.config);
      if (!provider.available) return { ...empty("ai_unavailable"), kind: null };
      const confirmed = input.sendToProvider;
      if (confirmed.provider !== provider.provider || confirmed.host !== provider.host)
        return { ...empty("consent_required"), kind: null };
      if (!(await hasLabReportAiConsent(db, scope))) throw new LabReportDraftError("AI_DISABLED");

      const bytes = new Uint8Array(await input.file.arrayBuffer());
      const { isPdf, PdfSanitizationError, sanitizePdf } =
        await import("@openvalens/labs/sanitize-pdf");
      let file:
        | { image: { bytes: Uint8Array; mediaType: "image/jpeg" | "image/png" }; pages: 1 }
        | { document: { bytes: Uint8Array; mediaType: "application/pdf" }; pages: number };
      if (isPdf(bytes)) {
        if (!provider.pdf) return { ...empty("pdf_unsupported"), kind: "pdf" };
        try {
          const clean = await sanitizePdf(bytes, { maxPages: LAB_REPORT_MAX_PAGES });
          file = {
            document: { bytes: clean.bytes, mediaType: "application/pdf" },
            pages: clean.pages,
          };
        } catch (error) {
          if (!(error instanceof PdfSanitizationError)) throw error;
          return {
            ...empty(error.code === "too_many_pages" ? "too_many_pages" : "invalid_file"),
            kind: "pdf",
          };
        }
      } else {
        // Loaded on demand: Sharp is a native module only the server needs.
        const { ImageSanitizationError, sanitizeImage } =
          await import("@openvalens/body/sanitize-image");
        try {
          const clean = await sanitizeImage(bytes);
          file = {
            image: { bytes: new Uint8Array(clean.bytes), mediaType: clean.contentType },
            pages: 1,
          };
        } catch (error) {
          if (!(error instanceof ImageSanitizationError)) throw error;
          return { ...empty("invalid_file"), kind: "photo" };
        }
      }
      const kind = "document" in file ? "pdf" : "photo";
      if (!ai.rateLimiter.check(`${scope.userId}:${scope.organizationId}`).allowed)
        throw new LabReportDraftError("RATE_LIMITED");

      // A page costs far more than its byte count suggests; reserve for the
      // prompt plus a generous allowance per page (about 3,000 tokens).
      const usage = await beginAiUsage({
        meter: ai.usage?.meter,
        userId: scope.userId,
        promptChars: PROMPT.length + SHAPE.length + 9_000 * file.pages,
        correlationId: ai.usage?.correlationId ?? "",
      });
      let reply: Awaited<ReturnType<typeof extract<Reply>>>;
      try {
        reply = await extract({
          config: ai.config,
          text: "",
          promptHint: PROMPT,
          jsonShape: SHAPE,
          schema: replyShape,
          ...("document" in file ? { document: file.document } : { image: file.image }),
          onUsage: usage.record,
        });
      } catch {
        return { ...empty("provider_error"), kind };
      } finally {
        await usage.finish();
      }
      if (reply.status !== "ok") return { ...empty("unparseable"), kind };
      const markers = await listLabMarkers(db, scope.organizationId);
      const draft = labReportDraftFromReply(reply.data, markers);
      return { status: draft.rows.length ? "ready" : "unrecognized", ...draft, kind };
    },

    /**
     * Saves the rows the member kept, each on its own: a row in a unit its
     * marker doesn't use is refused (`unit_mismatch`), the same result on the
     * same day saved before is skipped (`duplicate`), and a marker the member
     * doesn't have yet is added in the unit printed.
     */
    async save(
      db: Database,
      scope: LabReportScope,
      input: SaveLabReportInput,
      correlationId: string | undefined,
    ): Promise<SaveLabReportOutput> {
      const health = createHealthRecordRepository(db);
      const byCode = new Map(
        (await listLabMarkers(db, scope.organizationId)).map((marker) => [marker.code, marker]),
      );
      const audit = (targetType: string, targetId: string, metricCode: string) =>
        writeAuditLog({
          db,
          organizationId: scope.organizationId,
          actorUserId: scope.userId,
          eventType: "RECORD_CREATED",
          targetType,
          targetId,
          correlationId,
          metadata: { resource: "records", action: "write", metricCode, via: "lab_report" },
        });

      const results: SaveLabReportOutput["results"] = [];
      for (const row of input.rows) {
        // The marker the row names: one the member has, or one to add.
        let proposed: { code: string; displayName: string } | null = null;
        if (row.marker.kind === "existing") {
          if (!byCode.has(row.marker.code)) {
            results.push({ status: "invalid", code: null });
            continue;
          }
        } else if (row.marker.kind === "catalog") {
          const entry = labMarkerCatalogEntry(row.marker.code);
          if (!entry) {
            results.push({ status: "invalid", code: null });
            continue;
          }
          // Stored in English, like one added on the Labs screen.
          proposed = { code: entry.code, displayName: serverI18n("en")._(entry.name) };
        } else {
          // A typed name that is a catalog marker (in English or pt-PT) is that marker.
          proposed = newLabMarker(row.marker.name);
          if (!proposed) {
            results.push({ status: "invalid", code: null });
            continue;
          }
        }
        const code =
          row.marker.kind === "existing"
            ? row.marker.code
            : `${BLOOD_MARKER_CODE_PREFIX}${proposed!.code}`;
        const range = row.range ? { ...row.range, text: row.range.text || null } : null;
        const rangeProblem = range ? labRangeProblem(range) : null;
        if (rangeProblem === "order" || rangeProblem === "text") {
          results.push({ status: "invalid", code });
          continue;
        }

        let marker = byCode.get(code);
        if (marker) {
          if (!acceptedLabUnits(marker).some((unit) => labUnitKey(unit) === labUnitKey(row.unit))) {
            results.push({ status: "unit_mismatch", code });
            continue;
          }
        }

        const dedupeHash = `report-${code}-${row.observedAt.slice(0, 10)}-${Math.round(row.value * 1000)}`;
        const [existing] = await db
          .select({ id: metricSample.id })
          .from(metricSample)
          .where(
            and(
              eq(metricSample.organizationId, scope.organizationId),
              eq(metricSample.dedupeHash, dedupeHash),
            ),
          )
          .limit(1);
        if (existing) {
          results.push({ status: "duplicate", code });
          continue;
        }

        if (!marker) {
          const added = await addLabMarker(db, scope.organizationId, {
            code: proposed!.code,
            displayName: proposed!.displayName,
            unit: row.unit,
          });
          marker = { code: added.code, displayName: added.displayName, unit: added.unit };
          byCode.set(added.code, marker);
          if (added.created) await audit("metric_definition", added.code, added.code);
          else if (labUnitKey(added.unit ?? "") !== labUnitKey(row.unit)) {
            // Added meanwhile, in another unit.
            results.push({ status: "unit_mismatch", code });
            continue;
          }
        }

        let saved: { id: number };
        try {
          saved = await health.ingestMetricSample({
            organizationId: scope.organizationId,
            userId: scope.userId,
            payload: {
              metricCode: code as never,
              observedAt: row.observedAt,
              valueNumeric: row.value,
              dedupeHash,
              payload: {
                unit: marker.unit ?? row.unit,
                ...(input.firstRun ? { firstRun: true } : {}),
                ...labRangePayload(rangeProblem === "empty" ? null : range),
              },
            },
          });
        } catch (error) {
          if (error instanceof CanonicalMetricNotFoundError) {
            results.push({ status: "invalid", code });
            continue;
          }
          throw error;
        }
        await audit("metric_sample", String(saved.id), code);
        results.push({ status: "saved", code, ...(input.firstRun ? { sampleId: saved.id } : {}) });
      }
      return { saved: results.filter((result) => result.status === "saved").length, results };
    },
  };
}

export type LabReportDraftService = ReturnType<typeof createLabReportDraftService>;
