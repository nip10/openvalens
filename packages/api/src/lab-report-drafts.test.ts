import { describe, expect, test } from "bun:test";

import { describeLabReportProvider, labReportDraftFromReply } from "./lab-report-drafts";
import type { LabMarkerRow } from "./lab-marker-match";
import {
  isCensoredResult,
  labReportReviewProblem,
  labReportReviewRows,
  labReportRowsToSave,
  parseReportValue,
} from "./presenters/lab-report-draft";

/**
 * Lab report drafts (#654): the provider's reply checked row by row and each
 * printed name matched to the member's markers. All data is synthetic.
 */

const NOW = new Date("2026-12-20T10:00:00Z");
const MARKERS: LabMarkerRow[] = [
  { code: "blood_marker_glucose", displayName: "Glucose", unit: "mg/dL" },
  { code: "blood_marker_ferritin", displayName: "Ferritin", unit: "ng/mL" },
];

function draft(results: unknown[], extra: Record<string, unknown> = {}) {
  return labReportDraftFromReply({ results, ...extra }, MARKERS, NOW);
}

const row = (fields: Record<string, unknown>) => ({
  unit: null,
  range_low: null,
  range_high: null,
  range_text: null,
  collected_on: null,
  ...fields,
});

describe("labReportDraftFromReply", () => {
  test("matches existing, catalog (pt-PT too) and new markers, keeping what was printed", () => {
    const result = draft(
      [
        row({ name: "Glicose", value: "92", unit: "mg/dL", range_low: 70, range_high: 100 }),
        row({ name: "Colesterol total", value: "5,2", unit: "mmol/L", range_text: "< 5,0" }),
        row({ name: "Fosfatase ácida prostática", value: "1.5", unit: "U/L" }),
        row({ name: "Ferritin", value: 45, unit: "ng/mL" }),
      ],
      { lab: " Laboratório Exemplo ", collected_on: "2026-12-01" },
    );
    expect(result.labName).toBe("Laboratório Exemplo");
    expect(result.collectedOn).toBe("2026-12-01");
    expect(result.rows.map((r) => [r.printedName, r.marker, r.value, r.unit, r.problem])).toEqual([
      [
        "Glicose",
        { kind: "existing", code: "blood_marker_glucose", name: "Glucose", unit: "mg/dL" },
        92,
        "mg/dL",
        null,
      ],
      [
        "Colesterol total",
        { kind: "catalog", code: "total_cholesterol", name: "Total cholesterol" },
        5.2,
        "mmol/L",
        null,
      ],
      [
        "Fosfatase ácida prostática",
        { kind: "new", name: "Fosfatase ácida prostática" },
        1.5,
        "U/L",
        null,
      ],
      [
        "Ferritin",
        { kind: "existing", code: "blood_marker_ferritin", name: "Ferritin", unit: "ng/mL" },
        45,
        "ng/mL",
        null,
      ],
    ]);
    expect(result.rows[0]!.range).toEqual({ low: 70, high: 100, text: null });
    expect(result.rows[1]!.range).toEqual({ low: null, high: null, text: "< 5,0" });
    expect(result.rows[2]!.range).toBeNull();
  });

  test("a result in another unit than its marker's is marked, never converted", () => {
    const [glucose] = draft([row({ name: "Glucose", value: "5.1", unit: "mmol/L" })]).rows;
    expect(glucose).toMatchObject({ value: 5.1, unit: "mmol/L", problem: "unit_mismatch" });
  });

  test("results printed with < or > are kept as skipped, not as numbers", () => {
    const rows = draft([
      row({ name: "CRP", value: "< 0.5", unit: "mg/L", collected_on: "2026-12-01" }),
      row({ name: "Ferritin", value: ">1000", unit: "ng/mL", collected_on: "2026-12-01" }),
      row({ name: "Urine glucose", value: "Negativo", collected_on: "2026-12-01" }),
    ]).rows;
    expect(rows.map((r) => [r.valueText, r.value, r.problem])).toEqual([
      ["< 0.5", null, "censored"],
      [">1000", null, "censored"],
      ["Negativo", null, "not_a_number"],
    ]);
  });

  test("drops malformed rows instead of guessing", () => {
    const rows = draft([
      row({ name: "", value: "4" }),
      row({ name: "Glucose" }),
      { value: "4" },
      "Glucose 92",
      null,
      row({ name: "Glucose", value: "92", unit: 7 }),
      row({ name: "Glucose", value: "92", range_low: "70" }),
      row({ name: "Ferritin", value: "45", unit: "ng/mL", collected_on: "2026-12-01" }),
    ]).rows;
    expect(rows.map((r) => r.printedName)).toEqual(["Ferritin"]);
    expect(rows[0]!.id).toBe("row-0");
  });

  test("never makes up a range or a date", () => {
    const rows = draft([
      // A low above the high is dropped, not swapped.
      row({ name: "Ferritin", value: "45", unit: "ng/mL", range_low: 300, range_high: 30 }),
      row({ name: "Ferritin", value: "46", unit: "ng/mL", collected_on: "2027-03-01" }),
      row({ name: "Ferritin", value: "47", unit: "ng/mL", collected_on: "2026-02-30" }),
      row({ name: "Ferritin", value: "48", unit: "ng/mL", collected_on: "1990-01-01" }),
    ]).rows;
    expect(rows.map((r) => [r.range, r.collectedOn, r.problem])).toEqual([
      [null, null, "no_date"],
      [null, null, "no_date"],
      [null, null, "no_date"],
      [null, null, "no_date"],
    ]);
  });

  test("a name that can't be a marker is unmatched", () => {
    const [result] = draft([row({ name: "血糖", value: "5", unit: "mmol/L" })]).rows;
    expect(result).toMatchObject({ marker: { kind: "unmatched" }, problem: "unmatched" });
  });
});

describe("describeLabReportProvider", () => {
  const config = (provider: "anthropic" | "openai-compatible") => ({
    AI_PROVIDER: provider,
    AI_API_KEY: "test-key",
    AI_BASE_URL: provider === "anthropic" ? null : "http://127.0.0.1:11434/v1",
    AI_MODEL: "test-model",
    AI_SUPPORTS_STRUCTURED_OUTPUTS: false,
    AI_RATE_LIMIT_PER_MINUTE: 10,
  });

  test("offers PDFs only to a provider that reads them", () => {
    expect(describeLabReportProvider(config("anthropic"))).toMatchObject({
      available: true,
      provider: "anthropic",
      pdf: true,
    });
    expect(describeLabReportProvider(config("openai-compatible"))).toMatchObject({
      available: true,
      pdf: false,
    });
  });
});

describe("the review", () => {
  const scanned = draft(
    [
      row({ name: "Glicose", value: "92", unit: "mg/dL", range_low: 70, range_high: 100 }),
      row({ name: "Glucose", value: "5.1", unit: "mmol/L" }),
      row({ name: "CRP", value: "< 0.5", unit: "mg/L" }),
      row({ name: "Vitamin D", value: "31,5", unit: "ng/mL", range_text: "30 - 100" }),
    ],
    { collected_on: "2026-12-01" },
  );

  test("starts with rows that have a problem skipped, numbers in the member's locale", () => {
    const rows = labReportReviewRows({ ...scanned, status: "ready" } as never, "pt-PT");
    expect(rows.map((r) => [r.value, r.date, r.skipped])).toEqual([
      ["92", "2026-12-01", false],
      ["5,1", "2026-12-01", true],
      ["", "2026-12-01", true],
      ["31,5", "2026-12-01", false],
    ]);
    expect(rows[0]!.range).toEqual({ low: "70", high: "100", text: "" });
  });

  test("saves only kept rows without a problem, at midday on the report's date", () => {
    const rows = labReportReviewRows(scanned, "en");
    // Un-skipping a censored or mismatched row doesn't make it savable.
    const edited = rows.map((r) => ({ ...r, skipped: false }));
    expect(edited.map((r) => labReportReviewProblem(r, "en"))).toEqual([
      null,
      "unit_mismatch",
      "censored",
      null,
    ]);
    const { ids, rows: toSave } = labReportRowsToSave(edited, "en");
    expect(ids).toEqual(["row-0", "row-3"]);
    expect(toSave[0]).toEqual({
      marker: { kind: "existing", code: "blood_marker_glucose" },
      value: 92,
      unit: "mg/dL",
      observedAt: new Date(2026, 11, 1, 12, 0).toISOString(),
      range: { low: 70, high: 100, text: null },
    });
    expect(toSave[1]).toMatchObject({
      marker: { kind: "catalog", code: "vitamin_d" },
      value: 31.5,
      range: { low: null, high: null, text: "30 - 100" },
    });
    // Skipping a row leaves it out.
    expect(labReportRowsToSave([{ ...edited[0]!, skipped: true }], "en").rows).toEqual([]);
  });

  test("a member can fix a row: pick the marker's unit or another marker", () => {
    const rows = labReportReviewRows(scanned, "en");
    const fixed = {
      ...rows[1]!,
      marker: { kind: "new" as const, name: "Glucose (mmol)" },
      skipped: false,
    };
    expect(labReportReviewProblem(fixed, "en")).toBeNull();
    expect(labReportRowsToSave([fixed], "en").rows[0]).toMatchObject({
      marker: { kind: "custom", name: "Glucose (mmol)" },
      unit: "mmol/L",
      value: 5.1,
    });
  });

  test("reads printed results strictly", () => {
    expect(parseReportValue("5,4")).toBe(5.4);
    expect(parseReportValue("92")).toBe(92);
    expect(parseReportValue("1.234")).toBeNull();
    expect(parseReportValue("≤ 3")).toBeNull();
    expect(isCensoredResult("<5")).toBe(true);
    expect(isCensoredResult("5")).toBe(false);
  });
});
