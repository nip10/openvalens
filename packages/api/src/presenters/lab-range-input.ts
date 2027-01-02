/**
 * The reference range a member types from their lab report (#640), shared by
 * the web and mobile forms and the server's checks. Pure TypeScript, safe for
 * the app bundle.
 *
 * Same shape as the range a connected AI app sends (`ai-app-writes.ts`): a low
 * bound, a high bound and the range as printed ("< 5.0"), each optional, the
 * low never above the high. It is stored on the reading's `metadataJson` under
 * the clinical keys with `refRangeSource: "report"`, in the marker's unit.
 */
import { parseDecimal } from "@openvalens/i18n/numbers";

/** Keep the reported precision. Rounding a small value here can turn it into zero. */
export function parseLabValue(raw: string, locale?: string): number | null {
  const value = parseDecimal(raw, locale);
  return value !== null && value >= 0 && value <= 100_000 ? value : null;
}

/** Longest range text kept; `@openvalens/labs` drops anything longer. */
export const LAB_RANGE_TEXT_MAX = 120;

/** The form's three fields, as typed. */
export type LabRangeFields = { low: string; high: string; text: string };

/** A range as stored: at least one part set. */
export type LabRangeValue = { low: number | null; high: number | null; text: string | null };

/** Which part of the range is wrong; `order` = low above high. */
export type LabRangeError = "low" | "high" | "order" | "text";

export type LabRangeParse =
  | { ok: true; range: LabRangeValue | null }
  | { ok: false; error: LabRangeError };

export const EMPTY_LAB_RANGE_FIELDS: LabRangeFields = { low: "", high: "", text: "" };

/**
 * Reads the range fields. All blank is no range (`range: null`). A bound must
 * be a number ("3,5" and "3.5" both work); the low may not be above the high.
 */
export function parseLabRangeFields(fields: LabRangeFields, locale?: string): LabRangeParse {
  const lowText = fields.low.trim();
  const highText = fields.high.trim();
  const text = fields.text.trim();
  const low = lowText ? parseDecimal(lowText, locale) : null;
  if (lowText && low === null) return { ok: false, error: "low" };
  const high = highText ? parseDecimal(highText, locale) : null;
  if (highText && high === null) return { ok: false, error: "high" };
  if (low !== null && high !== null && low > high) return { ok: false, error: "order" };
  if (text.length > LAB_RANGE_TEXT_MAX) return { ok: false, error: "text" };
  if (low === null && high === null && !text) return { ok: true, range: null };
  return { ok: true, range: { low, high, text: text || null } };
}

/** A stored range back in the form, numbers written for the member's locale. */
export function labRangeFieldsFrom(
  range: { low: number | null; high: number | null; text: string | null } | null | undefined,
  locale?: string,
): LabRangeFields {
  if (!range) return EMPTY_LAB_RANGE_FIELDS;
  const number = (value: number | null) => {
    if (value === null) return "";
    try {
      return new Intl.NumberFormat(locale, {
        useGrouping: false,
        maximumFractionDigits: 6,
      }).format(value);
    } catch {
      return String(value);
    }
  };
  return { low: number(range.low), high: number(range.high), text: range.text ?? "" };
}

/**
 * The editor's next fields when the member changes a stored range. A range
 * printed as text is what Labs shows, so when the low or the high changes and
 * the text is still the one stored with the reading, the stale text is
 * cleared; text the member typed in this edit is kept.
 */
export function editLabRangeFields(
  previous: LabRangeFields,
  next: LabRangeFields,
  stored: LabRangeFields,
): LabRangeFields {
  const boundsChanged = next.low !== previous.low || next.high !== previous.high;
  if (boundsChanged && stored.text !== "" && next.text === stored.text) {
    return { ...next, text: "" };
  }
  return next;
}

/**
 * The `metadataJson` keys for a reading's range, labelled as the range from
 * the report, the way an AI app's range is saved. `{}` for no range.
 */
export function labRangePayload(range: LabRangeValue | null): Record<string, unknown> {
  if (!range) return {};
  return {
    refRangeLow: range.low,
    refRangeHigh: range.high,
    refRangeText: range.text,
    refRangeSource: "report",
  };
}

/**
 * The server's check on a range it is asked to store: what is wrong with it,
 * or `null` when it can be saved.
 */
export function labRangeProblem(range: {
  low?: number | null;
  high?: number | null;
  text?: string | null;
}): "empty" | "order" | "text" | null {
  const low = range.low ?? null;
  const high = range.high ?? null;
  const text = range.text?.trim() ?? "";
  if (low === null && high === null && !text) return "empty";
  if (low !== null && high !== null && low > high) return "order";
  if (text.length > LAB_RANGE_TEXT_MAX) return "text";
  return null;
}
