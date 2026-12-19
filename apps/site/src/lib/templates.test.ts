import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { unzipSync } from "fflate";

import { BANNED_TERMS, BANNED_TERMS_PT, PT_BR_MARKERS } from "../../scripts/wording-rules";
import {
  columnLetter,
  CSV_ENGLISH,
  CSV_PORTUGUESE,
  dateSerial,
  type Sheet,
  timeFraction,
  toCsv,
  toXlsx,
  worksheetXml,
  XLSX_CONTENT_TYPE,
} from "./spreadsheet";
import {
  downloadBody,
  type Localized,
  TEMPLATE_SPECS,
  templateDownloads,
  templateSheet,
} from "./templates";

const SITE_DIR = join(import.meta.dir, "..", "..");
const REPO_ROOT = join(SITE_DIR, "..", "..");
const LOCALES = ["en", "pt"] as const;

const sheet: Sheet = {
  name: "Test",
  columns: [
    { header: "Date", type: "date", width: 12 },
    { header: "Time", type: "time", width: 8 },
    { header: "Value", type: "number", width: 8, validation: { kind: "whole", min: 0, max: 10 } },
    {
      header: "Note, quoted",
      type: "text",
      width: 20,
      validation: { kind: "list", options: ["A", "B"] },
    },
  ],
  rows: [["2026-01-15", "07:30", 4.5, 'Say "hi", <now>']],
};

describe("CSV", () => {
  test("English: commas, decimal points, quotes where needed, CRLF, no byte order mark", () => {
    expect(toCsv(sheet, CSV_ENGLISH)).toBe(
      'Date,Time,Value,"Note, quoted"\r\n2026-01-15,07:30,4.5,"Say ""hi"", <now>"\r\n',
    );
  });

  test("pt-PT: semicolons, decimal commas and a byte order mark, as Excel in Portuguese reads it", () => {
    expect(toCsv(sheet, CSV_PORTUGUESE)).toBe(
      '﻿Date;Time;Value;Note, quoted\r\n2026-01-15;07:30;4,5;"Say ""hi"", <now>"\r\n',
    );
  });
});

describe("XLSX", () => {
  test("dates, times and column letters", () => {
    expect(dateSerial("1900-03-01")).toBe(61);
    expect(dateSerial("2026-01-15")).toBe(46037);
    expect(timeFraction("12:00")).toBe(0.5);
    expect(timeFraction("07:30")).toBe(0.3125);
    expect([0, 25, 26, 27, 701, 702].map(columnLetter)).toEqual([
      "A",
      "Z",
      "AA",
      "AB",
      "ZZ",
      "AAA",
    ]);
    expect(() => dateSerial("15/01/2026")).toThrow();
  });

  test("is a ZIP of the parts Excel needs, with the header row, typed cells and validations", () => {
    const parts = unzipSync(toXlsx(sheet));
    expect(Object.keys(parts)).toEqual([
      "[Content_Types].xml",
      "_rels/.rels",
      "xl/workbook.xml",
      "xl/_rels/workbook.xml.rels",
      "xl/worksheets/sheet1.xml",
      "xl/styles.xml",
    ]);
    const xml = new TextDecoder().decode(parts["xl/worksheets/sheet1.xml"]);
    expect(xml).toContain(
      '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>',
    );
    expect(xml).toContain(
      '<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">Date</t></is></c>',
    );
    expect(xml).toContain('<c r="A2" s="2"><v>46037</v></c>');
    expect(xml).toContain('<c r="B2" s="3"><v>0.3125</v></c>');
    expect(xml).toContain('<c r="C2"><v>4.5</v></c>');
    expect(xml).toContain("Say &quot;hi&quot;, &lt;now&gt;");
    expect(xml).toContain('sqref="C2:C1001"><formula1>0</formula1><formula2>10</formula2>');
    expect(xml).toContain('sqref="D2:D1001"><formula1>"A,B"</formula1>');
    const workbook = new TextDecoder().decode(parts["xl/workbook.xml"]);
    expect(workbook).toContain('<sheet name="Test" sheetId="1" r:id="rId1"/>');
  });

  test("the same sheet always gives the same bytes", () => {
    expect(Bun.deepEquals(toXlsx(sheet), toXlsx(sheet))).toBe(true);
  });

  test("refuses what Excel would refuse", () => {
    expect(() => toXlsx({ ...sheet, name: "a/b" })).toThrow();
    expect(() => toXlsx({ ...sheet, name: "x".repeat(32) })).toThrow();
    expect(() => worksheetXml({ ...sheet, rows: [["2026-01-15"]] })).toThrow();
    expect(() =>
      worksheetXml({
        ...sheet,
        columns: [
          { header: "L", type: "text", width: 5, validation: { kind: "list", options: ["a,b"] } },
        ],
        rows: [],
      }),
    ).toThrow();
  });
});

/** Every string a template writes in a language: labels, examples, the printable sheet. */
function strings(value: unknown, locale: "en" | "pt"): string[] {
  if (value && typeof value === "object" && "en" in value && "pt" in value) {
    return [(value as Localized)[locale]];
  }
  if (Array.isArray(value)) return value.flatMap((item) => strings(item, locale));
  if (value && typeof value === "object")
    return Object.values(value).flatMap((v) => strings(v, locale));
  return [];
}

describe("the templates", () => {
  test("each has its English and pt-PT page", () => {
    for (const spec of TEMPLATE_SPECS) {
      expect(existsSync(join(REPO_ROOT, "docs", "help", "templates", `${spec.slug}.md`))).toBe(
        true,
      );
      expect(
        existsSync(join(SITE_DIR, "src", "content", "pt", "templates", `${spec.slug}.md`)),
      ).toBe(true);
    }
  });

  test("slugs and file names are unique and URL-safe", () => {
    const names = TEMPLATE_SPECS.flatMap((spec) => [spec.slug, spec.file.en, spec.file.pt]);
    for (const name of names) expect(name).toMatch(/^[a-z0-9-]+$/);
    expect(new Set(TEMPLATE_SPECS.map((spec) => spec.file.pt)).size).toBe(TEMPLATE_SPECS.length);
    expect(new Set(TEMPLATE_SPECS.map((spec) => spec.slug)).size).toBe(TEMPLATE_SPECS.length);
  });

  test("each offers an .xlsx and a .csv in each language, under its language's path", () => {
    for (const spec of TEMPLATE_SPECS) {
      expect(templateDownloads(spec, "en").map((d) => d.path)).toEqual([
        `/templates/${spec.file.en}.xlsx`,
        `/templates/${spec.file.en}.csv`,
      ]);
      expect(templateDownloads(spec, "pt").map((d) => [d.path, d.contentType])).toEqual([
        [`/pt/templates/${spec.file.pt}.xlsx`, XLSX_CONTENT_TYPE],
        [`/pt/templates/${spec.file.pt}.csv`, "text/csv; charset=utf-8"],
      ]);
    }
  });

  test("each file starts with its header row, and every example row has a cell per column", () => {
    for (const spec of TEMPLATE_SPECS) {
      for (const locale of LOCALES) {
        const { columns, rows } = templateSheet(spec, locale);
        for (const row of rows) expect(row.length).toBe(columns.length);
        const csv = new TextDecoder().decode(downloadBody(spec, locale, "csv"));
        const separator = locale === "pt" ? ";" : ",";
        expect(csv.replace(/^﻿/, "").split("\r\n")[0]).toBe(
          columns.map((column) => column.header).join(separator),
        );
        expect(Object.keys(unzipSync(downloadBody(spec, locale, "xlsx")))).toContain(
          "xl/worksheets/sheet1.xml",
        );
      }
    }
  });

  test("the blood test tracker keeps the CSV columns it has had since #590", () => {
    const spec = TEMPLATE_SPECS.find((candidate) => candidate.slug === "blood-test-tracker")!;
    expect(new TextDecoder().decode(downloadBody(spec, "en", "csv")).split("\r\n")[0]).toBe(
      "date,marker,value,unit,reference_low,reference_high,lab,notes",
    );
  });

  test("each printable sheet's row labels match its rows, and it fits one A4 or Letter page", () => {
    const rowMm = { s: 7, m: 9, l: 11 } as const;
    for (const spec of TEMPLATE_SPECS) {
      const { printable } = spec;
      let rows = 0;
      for (const table of printable.tables) {
        for (const group of table.groups) {
          rows += group.rows;
          if (table.rowLabelled) expect(group.rowLabels?.length).toBe(group.rows);
          if (table.grouped) expect(group.label).toBeDefined();
        }
      }
      // The rows, plus about 45 mm for the title, the headings and the reminder (measured
      // in Chrome on both papers), must fit the 255 mm both leave inside 12 mm margins.
      const lines = (printable.lines ?? []).reduce((sum, line) => sum + 4 + 7 * line.count, 0);
      expect({
        slug: spec.slug,
        fits: rows * rowMm[printable.rowHeight] + lines + 45 <= 255,
      }).toEqual({
        slug: spec.slug,
        fits: true,
      });
    }
  });

  test("their words follow the wording rules in both languages", () => {
    for (const spec of TEMPLATE_SPECS) {
      const en = strings(spec, "en").join("\n");
      const pt = strings(spec, "pt").join("\n");
      expect(BANNED_TERMS.filter((term) => term.test(en)).map(String)).toEqual([]);
      expect(
        [...BANNED_TERMS, ...BANNED_TERMS_PT, ...PT_BR_MARKERS]
          .filter((term) => term.test(pt))
          .map(String),
      ).toEqual([]);
    }
  });
});
