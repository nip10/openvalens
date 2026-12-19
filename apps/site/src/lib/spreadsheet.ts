/**
 * The spreadsheet files the templates offer (#622), written from code at build
 * time: no hand-made file is committed. Two formats:
 *
 * - CSV (RFC 4180, CRLF line ends). English uses a comma and a decimal point.
 *   pt-PT uses a semicolon and a decimal comma, with a UTF-8 byte order mark:
 *   that is what Excel set to Portuguese expects when it opens a CSV, and
 *   without the mark it shows "Refeição" as mojibake.
 * - XLSX (Office Open XML): the smallest package Excel, LibreOffice, Numbers
 *   and Google Sheets open: a workbook with one worksheet, inline strings
 *   (no shared-string table) and a style sheet for the bold header, dates and
 *   times. The header row is frozen, columns have widths, and a column may
 *   carry a data validation (a whole-number range or a list of choices). The
 *   ZIP is written by `fflate`, with a fixed timestamp so builds are repeatable.
 *
 * Pure: no Astro or Vite APIs, so the tests can use it.
 */
import { strToU8, zipSync } from "fflate";

/** What a column holds: it decides how an example value is written. */
export type CellType = "date" | "time" | "number" | "text";

export type Validation =
  /** A whole number from `min` to `max`; anything else is refused. */
  | { kind: "whole"; min: number; max: number }
  /** A drop-down of choices; other text is still accepted. */
  | { kind: "list"; options: readonly string[] };

export type SheetColumn = {
  header: string;
  type: CellType;
  /** Column width in characters. */
  width: number;
  validation?: Validation;
};

/** An example value: `YYYY-MM-DD` for a date, `HH:MM` for a time, null for empty. */
export type Cell = string | number | null;

export type Sheet = {
  /** The worksheet's tab name (at most 31 characters, none of `[]:*?/\`). */
  name: string;
  columns: readonly SheetColumn[];
  rows: readonly (readonly Cell[])[];
};

/** How a CSV is written for a language. */
export type CsvDialect = { separator: "," | ";"; decimal: "." | ","; bom: boolean };

export const CSV_ENGLISH: CsvDialect = { separator: ",", decimal: ".", bom: false };
export const CSV_PORTUGUESE: CsvDialect = { separator: ";", decimal: ",", bom: true };

export const CSV_CONTENT_TYPE = "text/csv; charset=utf-8";
export const XLSX_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** How many rows below the header a column's validation covers. */
export const VALIDATED_ROWS = 1000;

function csvField(value: string, dialect: CsvDialect): string {
  const needsQuotes =
    value.includes(dialect.separator) || /["\r\n]/.test(value) || /^\s|\s$/.test(value);
  return needsQuotes ? `"${value.replaceAll('"', '""')}"` : value;
}

function csvValue(cell: Cell, dialect: CsvDialect): string {
  if (cell === null) return "";
  if (typeof cell === "number") return String(cell).replace(".", dialect.decimal);
  return cell;
}

/** The sheet as CSV text: the header row, then the rows. */
export function toCsv(sheet: Sheet, dialect: CsvDialect): string {
  const lines = [
    sheet.columns.map((column) => column.header),
    ...sheet.rows.map((row) => row.map((cell) => csvValue(cell, dialect))),
  ].map((fields) => fields.map((field) => csvField(field, dialect)).join(dialect.separator));
  return `${dialect.bom ? "﻿" : ""}${lines.join("\r\n")}\r\n`;
}

function xml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** `0` → `A`, `25` → `Z`, `26` → `AA`. */
export function columnLetter(index: number): string {
  let letters = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters;
  }
  return letters;
}

/** A spreadsheet date serial (days since 1899-12-30) for `YYYY-MM-DD`. */
export function dateSerial(date: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`not a YYYY-MM-DD date: ${date}`);
  const [, year, month, day] = match.map(Number) as [number, number, number, number];
  return (Date.UTC(year, month - 1, day) - Date.UTC(1899, 11, 30)) / 86_400_000;
}

/** A spreadsheet time (a fraction of a day) for `HH:MM`. */
export function timeFraction(time: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) throw new Error(`not an HH:MM time: ${time}`);
  return (Number(match[1]) * 60 + Number(match[2])) / 1440;
}

/** Style indexes in `STYLES_XML`'s `cellXfs`. */
const STYLE = { header: 1, date: 2, time: 3 } as const;

// Fonts: regular, bold. Fills 0 and 1 are the two Excel requires. Number
// formats 14 (the reader's short date) and 20 (h:mm) are built in.
const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="20" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

function inlineString(ref: string, text: string, style?: number): string {
  const s = style === undefined ? "" : ` s="${style}"`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(text)}</t></is></c>`;
}

function cellXml(ref: string, cell: Cell, type: CellType): string {
  if (cell === null) return "";
  if (typeof cell === "number") return `<c r="${ref}"><v>${cell}</v></c>`;
  if (type === "date") return `<c r="${ref}" s="${STYLE.date}"><v>${dateSerial(cell)}</v></c>`;
  if (type === "time") return `<c r="${ref}" s="${STYLE.time}"><v>${timeFraction(cell)}</v></c>`;
  return inlineString(ref, cell);
}

function validationXml(column: SheetColumn, index: number): string {
  const { validation } = column;
  if (!validation) return "";
  const letter = columnLetter(index);
  const sqref = `${letter}2:${letter}${VALIDATED_ROWS + 1}`;
  if (validation.kind === "whole") {
    return `<dataValidation type="whole" operator="between" allowBlank="1" showErrorMessage="1" sqref="${sqref}"><formula1>${validation.min}</formula1><formula2>${validation.max}</formula2></dataValidation>`;
  }
  const list = validation.options.join(",");
  if (list.length > 255 || validation.options.some((option) => /[,"]/.test(option))) {
    throw new Error(`${column.header}: a list validation holds at most 255 characters, no commas`);
  }
  return `<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="${sqref}"><formula1>"${xml(list)}"</formula1></dataValidation>`;
}

/** The worksheet part (`xl/worksheets/sheet1.xml`). */
export function worksheetXml(sheet: Sheet): string {
  const { columns } = sheet;
  for (const row of sheet.rows) {
    if (row.length !== columns.length) {
      throw new Error(`${sheet.name}: a row has ${row.length} cells for ${columns.length} columns`);
    }
  }
  const cols = columns
    .map(
      (column, index) =>
        `<col min="${index + 1}" max="${index + 1}" width="${column.width}" customWidth="1"/>`,
    )
    .join("");
  const header = `<row r="1">${columns
    .map((column, index) => inlineString(`${columnLetter(index)}1`, column.header, STYLE.header))
    .join("")}</row>`;
  const body = sheet.rows
    .map(
      (row, rowIndex) =>
        `<row r="${rowIndex + 2}">${row
          .map((cell, index) =>
            cellXml(`${columnLetter(index)}${rowIndex + 2}`, cell, columns[index]!.type),
          )
          .join("")}</row>`,
    )
    .join("");
  const validations = columns.map(validationXml).filter(Boolean);
  const dataValidations =
    validations.length > 0
      ? `<dataValidations count="${validations.length}">${validations.join("")}</dataValidations>`
      : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${header}${body}</sheetData>${dataValidations}<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
}

const INVALID_SHEET_NAME = /[[\]:*?/\\]/;

/** The parts of the XLSX package, by path, in the order they are zipped. */
export function xlsxParts(sheet: Sheet): Record<string, string> {
  if (sheet.name.length === 0 || sheet.name.length > 31 || INVALID_SHEET_NAME.test(sheet.name)) {
    throw new Error(`not a worksheet name: "${sheet.name}"`);
  }
  return {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(sheet.name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/worksheets/sheet1.xml": worksheetXml(sheet),
    "xl/styles.xml": STYLES_XML,
  };
}

/** A fixed ZIP timestamp, so the same sheet always gives the same bytes. */
const ZIP_TIME = new Date(2026, 0, 1);

/** The sheet as an XLSX file. */
export function toXlsx(sheet: Sheet): Uint8Array {
  const files = Object.fromEntries(
    Object.entries(xlsxParts(sheet)).map(([path, text]) => [path, strToU8(text)]),
  );
  return zipSync(files, { level: 6, mtime: ZIP_TIME });
}
