import type { I18n, MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { parseDecimal } from "@openvalens/i18n/numbers";

import type {
  LabReportDraftRow,
  LabReportMarker,
  LabReportRowProblem,
  SaveLabReportOutput,
  SaveLabReportRow,
  ScanLabReportOutput,
} from "../contracts/lab-report-drafts";
import { labMarkerCatalogEntry, labMarkerName } from "./lab-marker-catalog";
import type { LabRangeDisplay } from "./labs";
import { labRangeFieldsFrom, parseLabRangeFields, type LabRangeFields } from "./lab-range-input";

/**
 * A scanned lab report's draft (#654) as the member reviews it, shared by the
 * server (the first check of each row) and the web and mobile review. Pure
 * TypeScript, safe for the app bundle.
 *
 * A row saves only when it names a marker, holds a plain number, carries the
 * marker's own unit and has a date. A result printed with < or > is not a
 * number and is never stored as one. A marker keeps the unit it was added
 * with: a row in another unit is refused, never converted.
 */

/** The Labs screen's own bounds for a value. */
export const LAB_REPORT_VALUE_RANGE = { min: 0, max: 100_000 } as const;
const UNIT_MAX = 24;

/**
 * A unit compared only for spelling: case, spaces and the micro sign. No
 * other equivalence, and never a conversion.
 */
export function labUnitKey(unit: string): string {
  return unit
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/μ/g, "µ")
    .replace(/^u(?=mol|g|iu)/, "µ");
}

/** True when `unit` is the marker's unit (a marker without one, or "varies", takes none). */
export function labUnitMatches(markerUnit: string | null, unit: string): boolean {
  const own = markerUnit?.trim();
  if (!own || own.toLowerCase() === "varies") return false;
  return labUnitKey(own) === labUnitKey(unit);
}

/** A result printed with a bound sign ("< 0.5", ">90") rather than a number. */
export function isCensoredResult(text: string): boolean {
  return /[<>≤≥]/.test(text);
}

/**
 * The number a printed result holds, read without guessing: "5.4" and "5,4"
 * are 5.4, "1.234" (a thousands group or a decimal?) and "Negativo" are
 * `null`, and so is anything with a bound sign.
 */
export function parseReportValue(text: string): number | null {
  if (isCensoredResult(text)) return null;
  return parseDecimal(text);
}

/** A real calendar date written `YYYY-MM-DD`. */
export function isReportDate(text: string | null | undefined): text is string {
  if (!text) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toISOString().slice(0, 10) === text;
}

/** Why a row can't be saved as it is, or `null`. */
export function labReportProblem(row: {
  marker: LabReportMarker;
  valueText: string;
  value: number | null;
  unit: string | null;
  date: string | null;
}): LabReportRowProblem | null {
  if (isCensoredResult(row.valueText)) return "censored";
  if (row.marker.kind === "unmatched") return "unmatched";
  if (row.value === null) return "not_a_number";
  if (row.value < LAB_REPORT_VALUE_RANGE.min || row.value > LAB_REPORT_VALUE_RANGE.max)
    return "out_of_range";
  const unit = row.unit?.trim() ?? "";
  if (!unit || unit.length > UNIT_MAX) return "no_unit";
  if (row.marker.kind === "existing" && !labUnitMatches(row.marker.unit, unit))
    return "unit_mismatch";
  if (!isReportDate(row.date)) return "no_date";
  return null;
}

/** One row of the review, as the member edits it. */
export type LabReportReviewRow = {
  id: string;
  printedName: string;
  /** The result as printed; a censored one stays skipped. */
  valueText: string;
  marker: LabReportMarker;
  value: string;
  /** The unit as printed; when there is one it stays as printed. */
  printedUnit: string;
  unit: string;
  range: LabRangeFields;
  /** `YYYY-MM-DD`. */
  date: string;
  skipped: boolean;
};

function formatNumber(value: number | null, locale?: string): string {
  if (value === null) return "";
  try {
    return new Intl.NumberFormat(locale, {
      useGrouping: false,
      maximumFractionDigits: 6,
    }).format(value);
  } catch {
    return String(value);
  }
}

/** The draft's rows ready to review: a row with a problem starts skipped. */
export function labReportReviewRows(
  draft: Pick<ScanLabReportOutput, "rows" | "collectedOn">,
  locale?: string,
): LabReportReviewRow[] {
  return draft.rows.map((row: LabReportDraftRow) => ({
    id: row.id,
    printedName: row.printedName,
    valueText: row.valueText,
    marker: row.marker,
    value: formatNumber(row.value, locale),
    printedUnit: row.unit ?? "",
    unit: row.unit ?? "",
    range: labRangeFieldsFrom(row.range, locale),
    date: row.collectedOn ?? draft.collectedOn ?? "",
    skipped: row.problem !== null,
  }));
}

/** Why a reviewed row can't be saved as it is, or `null`. */
export function labReportReviewProblem(
  row: LabReportReviewRow,
  locale?: string,
): LabReportRowProblem | null {
  return labReportProblem({
    marker: row.marker,
    valueText: row.valueText,
    value: parseDecimal(row.value, locale),
    unit: row.unit,
    date: row.date,
  });
}

/** A `YYYY-MM-DD` date as midday on that day where the member is, as an instant. */
export function reportDateInstant(date: string): string {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return new Date(year, month - 1, day, 12, 0).toISOString();
}

/**
 * The rows the member kept, ready for `labs.saveReport`, with the review row
 * each came from. A kept row with a problem, or with a range that doesn't
 * read, is left out.
 */
export function labReportRowsToSave(
  rows: readonly LabReportReviewRow[],
  locale?: string,
): { ids: string[]; rows: SaveLabReportRow[] } {
  const ids: string[] = [];
  const out: SaveLabReportRow[] = [];
  for (const row of rows) {
    if (row.skipped || labReportReviewProblem(row, locale) !== null) continue;
    const range = parseLabRangeFields(row.range, locale);
    const value = parseDecimal(row.value, locale);
    if (!range.ok || value === null) continue;
    const marker: SaveLabReportRow["marker"] | null =
      row.marker.kind === "existing"
        ? { kind: "existing", code: row.marker.code }
        : row.marker.kind === "catalog"
          ? { kind: "catalog", code: row.marker.code }
          : row.marker.kind === "new"
            ? { kind: "custom", name: row.marker.name }
            : null;
    if (!marker) continue;
    ids.push(row.id);
    out.push({
      marker,
      value,
      unit: row.unit.trim(),
      observedAt: reportDateInstant(row.date),
      range: range.range,
    });
  }
  return { ids, rows: out };
}

/**
 * A reviewed row's range for display, in its own unit: the printed text when
 * there is one (what Labs shows), otherwise the bounds. `null` for none.
 */
export function labReportRangeDisplay(range: LabRangeFields, unit: string): LabRangeDisplay | null {
  const text = range.text.trim();
  const low = range.low.trim();
  const high = range.high.trim();
  if (text) return { kind: "text", text, unit, converted: false };
  if (low && high) return { kind: "between", low, high, unit, converted: false };
  if (high) return { kind: "upTo", high, unit, converted: false };
  if (low) return { kind: "from", low, unit, converted: false };
  return null;
}

/** The marker's name in the member's language, or `null` for none. */
export function labReportMarkerName(i18n: I18n, marker: LabReportMarker): string | null {
  if (marker.kind === "existing")
    return labMarkerName(i18n, { code: marker.code, displayName: marker.name });
  if (marker.kind === "catalog") {
    const entry = labMarkerCatalogEntry(marker.code);
    return entry ? i18n._(entry.name) : marker.name;
  }
  if (marker.kind === "new") return marker.name;
  return null;
}

/** Copy shared by the web and mobile scan (#654). */
export const LAB_REPORT_COPY = Object.freeze({
  action: msg`Scan a report`,
  title: msg`Scan a lab report`,
  intro: msg`Take a photo of your report and check each result before saving.`,
  introPdf: msg`Choose a photo or PDF of your report and check each result before saving.`,
  disclosure: msg({
    message:
      "The file is sent once, without its metadata, and nothing is stored until you save. The provider processes it under its own terms.",
    comment: "safety",
  }),
  noProvider: msg`Reading reports needs an AI provider, and none is set up on this server. Log each result by hand instead.`,
  aiOff: msg`AI processing is off. Turn it on in Settings to scan reports, or log each result by hand.`,
  rangeNote: msg({
    message: "Ranges are the ones printed on your report.",
    comment: "safety",
  }),
  failed: msg`Could not read the report. Nothing was saved.`,
  tooLarge: msg`This file is larger than 10 MB. Choose a smaller one.`,
  wrongType: msg`Use a JPEG or PNG photo, or a PDF where offered, up to 10 MB.`,
  status: {
    ready: msg`Check each result, then save. Nothing is saved yet.`,
    unrecognized: msg`No results could be read from this file, so nothing was guessed.`,
    ai_unavailable: msg`Reading reports needs an AI provider, and none is set up on this server.`,
    consent_required: msg`Confirm sending this file to the provider first.`,
    invalid_file: msg`This file could not be read or cleaned, so nothing was sent. Try a photo of the page.`,
    pdf_unsupported: msg`This server's AI provider reads photos only. Take a photo of the page instead.`,
    too_many_pages: msg`Only reports of up to 10 pages can be read. Try a photo of each page instead.`,
    unparseable: msg`The provider's reply could not be read, so nothing was guessed. Try again.`,
    provider_error: msg`The provider could not read this file. Try again, or try a photo.`,
  } satisfies Record<ScanLabReportOutput["status"], MessageDescriptor>,
  problems: {
    censored: msg`Printed with < or >, so it can't be stored as a number.`,
    not_a_number: msg`Not a number.`,
    out_of_range: msg`Must be between 0 and 100,000.`,
    unit_mismatch: msg`This marker is kept in another unit. Nothing is converted.`,
    no_unit: msg`Add the unit printed on the report.`,
    unmatched: msg`Choose the marker.`,
    no_date: msg`Add the date.`,
  } satisfies Record<LabReportRowProblem, MessageDescriptor>,
  saveResults: {
    duplicate: msg`Already saved.`,
    unit_mismatch: msg`Not saved: the marker is kept in another unit.`,
    invalid: msg`Not saved: check the marker and range.`,
  } satisfies Record<
    Exclude<SaveLabReportOutput["results"][number]["status"], "saved">,
    MessageDescriptor
  >,
});
