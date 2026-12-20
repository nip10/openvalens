import { describe, expect, test } from "bun:test";

import {
  editLabRangeFields,
  EMPTY_LAB_RANGE_FIELDS,
  LAB_RANGE_TEXT_MAX,
  labRangeFieldsFrom,
  labRangePayload,
  labRangeProblem,
  parseLabRangeFields,
} from "./lab-range-input";

describe("parseLabRangeFields", () => {
  test("all blank is no range", () => {
    expect(parseLabRangeFields(EMPTY_LAB_RANGE_FIELDS)).toEqual({ ok: true, range: null });
    expect(parseLabRangeFields({ low: " ", high: "", text: "  " })).toEqual({
      ok: true,
      range: null,
    });
  });

  test("reads both bounds, a comma or a point", () => {
    expect(parseLabRangeFields({ low: "3,5", high: "5.1", text: "" }, "pt-PT")).toEqual({
      ok: true,
      range: { low: 3.5, high: 5.1, text: null },
    });
  });

  test("either bound alone, or only the text as printed", () => {
    expect(parseLabRangeFields({ low: "", high: "100", text: "" })).toEqual({
      ok: true,
      range: { low: null, high: 100, text: null },
    });
    expect(parseLabRangeFields({ low: "", high: "", text: " < 5.0 " })).toEqual({
      ok: true,
      range: { low: null, high: null, text: "< 5.0" },
    });
  });

  test("a negative bound is kept", () => {
    expect(parseLabRangeFields({ low: "-2", high: "2", text: "" })).toEqual({
      ok: true,
      range: { low: -2, high: 2, text: null },
    });
  });

  test("refuses a bound that is not a number", () => {
    expect(parseLabRangeFields({ low: "abc", high: "5", text: "" })).toEqual({
      ok: false,
      error: "low",
    });
    expect(parseLabRangeFields({ low: "", high: "< 5", text: "" })).toEqual({
      ok: false,
      error: "high",
    });
  });

  test("refuses a low above the high; equal is fine", () => {
    expect(parseLabRangeFields({ low: "10", high: "5", text: "" })).toEqual({
      ok: false,
      error: "order",
    });
    expect(parseLabRangeFields({ low: "5", high: "5", text: "" }).ok).toBe(true);
  });

  test("refuses text longer than the stored length", () => {
    expect(
      parseLabRangeFields({ low: "", high: "", text: "x".repeat(LAB_RANGE_TEXT_MAX + 1) }),
    ).toEqual({ ok: false, error: "text" });
  });
});

describe("labRangeFieldsFrom", () => {
  test("no range is blank fields", () => {
    expect(labRangeFieldsFrom(null)).toEqual(EMPTY_LAB_RANGE_FIELDS);
  });

  test("writes numbers for the member's locale, and they read back the same", () => {
    const stored = { low: 1.125, high: 2.5, text: "1,125–2,5" };
    const fields = labRangeFieldsFrom(stored, "pt-PT");
    expect(fields).toEqual({ low: "1,125", high: "2,5", text: "1,125–2,5" });
    expect(parseLabRangeFields(fields, "pt-PT")).toEqual({ ok: true, range: stored });
    const en = labRangeFieldsFrom({ low: 1200, high: null, text: null }, "en");
    expect(en).toEqual({ low: "1200", high: "", text: "" });
  });
});

describe("labRangePayload", () => {
  test("stores the range like an AI app's, labelled as the report's", () => {
    expect(labRangePayload({ low: 30, high: null, text: null })).toEqual({
      refRangeLow: 30,
      refRangeHigh: null,
      refRangeText: null,
      refRangeSource: "report",
    });
    expect(labRangePayload(null)).toEqual({});
  });
});

describe("labRangeProblem", () => {
  test("names what keeps a range from being stored", () => {
    expect(labRangeProblem({ low: null, high: null, text: " " })).toBe("empty");
    expect(labRangeProblem({ low: 9, high: 3 })).toBe("order");
    expect(labRangeProblem({ text: "y".repeat(LAB_RANGE_TEXT_MAX + 1) })).toBe("text");
    expect(labRangeProblem({ low: 3, high: 9, text: null })).toBeNull();
    expect(labRangeProblem({ text: "< 5.0" })).toBeNull();
  });
});

describe("editLabRangeFields", () => {
  const stored = { low: "15", high: "150", text: "15–150" };

  test("changing a bound clears the stored text", () => {
    expect(editLabRangeFields(stored, { ...stored, high: "200" }, stored)).toEqual({
      low: "15",
      high: "200",
      text: "",
    });
  });

  test("text typed in this edit is kept", () => {
    const typed = { ...stored, text: "15 a 200" };
    expect(editLabRangeFields(typed, { ...typed, high: "200" }, stored)).toEqual({
      low: "15",
      high: "200",
      text: "15 a 200",
    });
  });

  test("editing only the text leaves the bounds", () => {
    expect(editLabRangeFields(stored, { ...stored, text: "< 150" }, stored)).toEqual({
      ...stored,
      text: "< 150",
    });
  });
});
