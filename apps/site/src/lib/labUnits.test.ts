/**
 * The lab unit converters' arithmetic (#618): the values the sources print,
 * round trips through every unit, and the parsing and formatting the
 * calculator relies on in English and pt-PT.
 */
import { describe, expect, test } from "bun:test";

import { applyLine, convert, formatValue, parseValue, roundTo } from "./labUnitMath";
import {
  EAG_MG_DL_FROM_A1C,
  EAG_MMOL_L_FROM_A1C,
  LAB_MARKER_IDS,
  LAB_MARKERS,
  labMarker,
  labTable,
  type LabMarkerId,
} from "./labUnits";

/** `value` in the marker's unit `from`, in its unit `to`, rounded as the page shows it. */
function shown(id: LabMarkerId, value: number, from: number, to: number): number {
  const units = labMarker(id).units("en");
  return roundTo(convert(value, units[from]!, units[to]!), units[to]!.decimals);
}

describe("known values from the sources", () => {
  test.each([
    // CDC NHANES: 1 ng/mL = 2.496 nmol/L.
    ["vitamin-d", 30, 0, 1, 74.9],
    ["vitamin-d", 20, 0, 1, 49.9],
    ["vitamin-d", 75, 1, 0, 30],
    // NGSP: the IFCC–NGSP master equation.
    ["hba1c", 6.5, 0, 1, 48],
    ["hba1c", 7, 0, 1, 53],
    ["hba1c", 48, 1, 0, 6.5],
    ["hba1c", 53, 1, 0, 7],
    ["hba1c", 42, 1, 0, 6],
    // Molar masses.
    ["glucose", 100, 0, 1, 5.6],
    ["glucose", 126, 0, 1, 7],
    ["glucose", 5.5, 1, 0, 99],
    ["cholesterol", 100, 0, 1, 2.59],
    ["cholesterol", 200, 0, 1, 5.17],
    ["triglycerides", 150, 0, 1, 1.7],
    ["triglycerides", 1.7, 1, 0, 150],
    ["testosterone", 3.5, 2, 0, 350],
    ["testosterone", 3.5, 2, 1, 12.1],
    ["vitamin-b12", 300, 0, 1, 221],
    ["creatinine", 1, 0, 1, 88],
    ["creatinine", 88.4, 1, 0, 1],
    ["uric-acid", 6, 0, 1, 357],
    ["testosterone", 300, 0, 1, 10.4],
    ["testosterone", 10, 1, 0, 288],
    ["estradiol", 100, 0, 1, 367],
    ["ferritin", 50, 0, 1, 50],
    // 1 µg = 40 IU.
    ["vitamin-d-dose", 25, 0, 1, 1000],
    ["vitamin-d-dose", 400, 1, 0, 10],
  ] as const)("%s: %d in unit %d is %d in unit %d", (id, value, from, to, expected) => {
    expect(shown(id, value, from, to)).toBe(expected);
  });

  test("HbA1c 7% is an estimated average glucose of 154 mg/dL, 8.6 mmol/L (ADAG)", () => {
    expect(roundTo(applyLine(EAG_MG_DL_FROM_A1C, 7), 0)).toBe(154);
    expect(roundTo(applyLine(EAG_MMOL_L_FROM_A1C, 7), 1)).toBe(8.6);
    expect(roundTo(applyLine(EAG_MG_DL_FROM_A1C, 6), 0)).toBe(126);
    expect(roundTo(applyLine(EAG_MG_DL_FROM_A1C, 8), 0)).toBe(183);
  });
});

describe("every marker", () => {
  test("has a page, units and tables", () => {
    expect(LAB_MARKERS.map((marker) => marker.id)).toEqual([...LAB_MARKER_IDS]);
    expect(new Set(LAB_MARKERS.map((marker) => marker.slug)).size).toBe(LAB_MARKERS.length);
    for (const marker of LAB_MARKERS) {
      const units = marker.units("en");
      expect(units.length).toBeGreaterThanOrEqual(2);
      expect(marker.tables.length).toBeGreaterThanOrEqual(1);
      for (const table of marker.tables) {
        const view = labTable(marker, table, "en");
        expect(view.columns.length).toBe(1 + table.to.length);
        expect(view.rows.length).toBeGreaterThanOrEqual(8);
        for (const row of view.rows) expect(row.every(Number.isFinite)).toBe(true);
      }
    }
  });

  test("converts there and back to the same value", () => {
    for (const marker of LAB_MARKERS) {
      const units = marker.units("en");
      // HbA1c's master equation is published both ways, each rounded: within 0.01 % units.
      const hba1c = marker.id === "hba1c";
      const tolerance = hba1c ? 0.01 : 1e-9;
      const values = hba1c ? [4, 5.5, 7, 10, 14, 31, 53, 108] : [0.5, 1, 7, 30, 100, 1234.5];
      for (const from of units) {
        for (const to of units) {
          for (const value of values) {
            const back = convert(convert(value, from, to), to, from);
            const close = Math.abs(back - value) <= tolerance * Math.max(1, value);
            expect({ marker: marker.id, from: from.label, to: to.label, value, close }).toEqual({
              marker: marker.id,
              from: from.label,
              to: to.label,
              value,
              close: true,
            });
          }
        }
      }
    }
  });

  test("every table value survives the round trip as the page rounds it", () => {
    for (const marker of LAB_MARKERS) {
      const units = marker.units("en");
      for (const table of marker.tables) {
        const from = units[table.from]!;
        for (const column of table.to) {
          if (typeof column !== "number") continue;
          const to = units[column]!;
          for (const value of table.values) {
            const converted = roundTo(convert(value, from, to), to.decimals);
            const back = convert(converted, to, from);
            // Rounding the middle step loses at most half a step of `to`, scaled back.
            const scale = Math.abs(convert(1, to, from) - convert(0, to, from));
            const step = 0.5 * 10 ** -to.decimals * scale;
            expect(Math.abs(back - value)).toBeLessThanOrEqual(step + 10 ** -from.decimals);
          }
        }
      }
    }
  });

  test("HbA1c's table shows the estimated average glucose NGSP and the ADA print", () => {
    const marker = labMarker("hba1c");
    const view = labTable(marker, marker.tables[2]!, "en");
    expect(view.columns.map((column) => column.label)).toEqual(["%", "mg/dL", "mmol/L"]);
    const row = (a1c: number) => {
      const found = view.rows.find((candidate) => candidate[0] === a1c)!;
      return [roundTo(found[1]!, 0), roundTo(found[2]!, 1)];
    };
    expect(row(7)).toEqual([154, 8.6]);
    expect(row(6.5)).toEqual([140, 7.8]);
  });

  test("blood markers cite at least two https sources", () => {
    for (const marker of LAB_MARKERS) {
      expect(marker.sources.length).toBeGreaterThanOrEqual(marker.kind === "blood" ? 2 : 1);
      for (const source of marker.sources) expect(source.url).toStartWith("https://");
      expect(marker.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("labels IU as UI in pt-PT", () => {
    expect(
      labMarker("vitamin-d-dose")
        .units("en")
        .map((unit) => unit.label),
    ).toEqual(["µg", "IU"]);
    expect(
      labMarker("vitamin-d-dose")
        .units("pt")
        .map((unit) => unit.label),
    ).toEqual(["µg", "UI"]);
  });
});

describe("the calculator's numbers", () => {
  test("are written as the page's language writes them", () => {
    expect(formatValue(74.88, 1, "en-GB")).toBe("74.9");
    expect(formatValue(74.88, 1, "pt-PT")).toBe("74,9");
    expect(formatValue(1000, 0, "en-GB")).toBe("1,000");
    expect(formatValue(1000, 0, "en-GB", false)).toBe("1000");
    // µg drops trailing zeros: 1,000 IU is 25 µg, 50 IU is 1.25 µg.
    expect(formatValue(25, 2, "en-GB", true, 0)).toBe("25");
    expect(formatValue(1.25, 2, "pt-PT", true, 0)).toBe("1,25");
    // pt-PT groups from 10 000 only, with a space.
    expect(formatValue(1000, 0, "pt-PT")).toBe("1000");
    expect(formatValue(10000, 0, "pt-PT")).toMatch(/^10\s000$/);
    expect(formatValue(1.005, 2, "en-GB")).toBe("1.01");
    expect(formatValue(2.5, 0, "en-GB")).toBe("3");
  });

  test("read what people type, with a comma or a point", () => {
    expect(parseValue("74,9", "pt-PT")).toBe(74.9);
    expect(parseValue("74.9", "pt-PT")).toBe(74.9);
    expect(parseValue("74,9", "en-GB")).toBe(74.9);
    expect(parseValue("1,000", "en-GB")).toBe(1000);
    expect(parseValue("1,000", "pt-PT")).toBe(1);
    expect(parseValue("1 000", "pt-PT")).toBe(1000);
    expect(parseValue("1.234,5", "pt-PT")).toBe(1234.5);
    expect(parseValue("1,234.5", "en-GB")).toBe(1234.5);
    expect(parseValue("0.900", "pt-PT")).toBe(0.9);
    expect(parseValue(" 30 ", "en-GB")).toBe(30);
    expect(parseValue(".5", "en-GB")).toBe(0.5);
    for (const text of ["", "abc", "3e5", "1,2,3.4.5", "--1", "30 ng"]) {
      expect({ text, value: parseValue(text, "en-GB") }).toEqual({ text, value: undefined });
    }
  });
});
