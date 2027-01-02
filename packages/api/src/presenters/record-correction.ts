import { parseDecimal } from "@openvalens/i18n/numbers";
import type { SavedRecord } from "../contracts/saved-record";
import type { AppRouterClient } from "../routers";
import { defaultObservedAt, MANUAL_ENTRY_FIELDS } from "./manual-entry";
import { parseManualSleepForm } from "./manual-sleep";
import { newClientMutationId } from "./nutrition-diary";

export function correctionFields(record: SavedRecord, locale: string) {
  if (record.kind === "sleep")
    return {
      value: defaultObservedAt(new Date(record.at)),
      end: defaultObservedAt(new Date(record.endAt)),
    };
  return {
    value: new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 6 }).format(
      record.value,
    ),
    end: "",
  };
}

export function recordCorrection(
  record: SavedRecord,
  fields: { value: string; end: string },
  locale: string,
) {
  if (record.kind === "sleep") {
    const parsed = parseManualSleepForm(fields.value, fields.end);
    if (!parsed.ok) return null;
    const { startAt, endAt } = parsed.window;
    if (startAt === record.at && endAt === record.endAt) return null;
    return async (client: AppRouterClient, expectedScope: string) => {
      await client.quickLog.correctRecord({
        kind: "sleep",
        id: record.id,
        previous: record.at,
        previousEnd: record.endAt,
        startAt,
        endAt,
        expectedScope,
      });
    };
  }
  const value = parseDecimal(fields.value, locale);
  if (value === null || Math.fround(value) === Math.fround(record.value)) return null;
  if (record.kind === "water") {
    if (value <= 0 || value > 9_999_999) return null;
    return async (client: AppRouterClient, expectedScope: string) => {
      const result = await client.plainWater.change({
        id: record.id,
        expectedRevision: record.revision,
        quantity: value,
        unit: "ml",
        clientMutationId: newClientMutationId(),
        expectedScope,
      });
      if (result.outcome === "conflict") throw new Error("Entry changed");
    };
  }
  const limits = record.kind === "weight" ? MANUAL_ENTRY_FIELDS.weight : { min: 0, max: 100_000 };
  if (value < limits.min || value > limits.max) return null;
  return async (client: AppRouterClient, expectedScope: string) => {
    await client.quickLog.correctRecord({
      kind: record.kind,
      id: record.id,
      previous: record.value,
      value,
      expectedScope,
    });
  };
}
