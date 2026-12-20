import { describe, expect, test } from "bun:test";
import { PDFDocument, PDFName } from "pdf-lib";

import {
  PdfSanitizationError,
  sanitizePdf,
  stripJpegMetadata,
  type PdfSanitizationErrorCode,
} from "./sanitize-pdf";
import {
  jpegWithMetadata,
  PDF_SANITIZATION_FIXTURE_CANARIES as CANARIES,
  reportPdfWithMetadata as reportPdf,
} from "./sanitize-pdf.fixtures";


const latin1 = (bytes: Uint8Array) => Buffer.from(bytes).toString("latin1");

async function codeOf(promise: Promise<unknown>): Promise<PdfSanitizationErrorCode | "ok"> {
  try {
    await promise;
    return "ok";
  } catch (error) {
    if (error instanceof PdfSanitizationError) return error.code;
    throw error;
  }
}

describe("sanitizePdf (#654)", () => {
  test("keeps the pages and drops every identifying part", async () => {
    const source = await reportPdf(2);
    // The fixture really carries every canary, uncompressed.
    for (const canary of CANARIES) expect(latin1(source)).toContain(canary);

    const { bytes, pages } = await sanitizePdf(source);
    expect(pages).toBe(2);
    const text = latin1(bytes);
    for (const canary of CANARIES) expect(text).not.toContain(canary);
    expect(text).not.toContain("Exif");

    const out = await PDFDocument.load(bytes);
    expect(out.getPageCount()).toBe(2);
    expect(out.getTitle()).toBeUndefined();
    expect(out.getAuthor()).toBeUndefined();
    expect(out.catalog.get(PDFName.of("Names"))).toBeUndefined();
    expect(out.catalog.get(PDFName.of("Metadata"))).toBeUndefined();
    expect(out.getPage(0).node.get(PDFName.of("Annots"))).toBeUndefined();
  });

  test("refuses what it cannot check: not a PDF, too many pages, too large", async () => {
    expect(await codeOf(sanitizePdf(new TextEncoder().encode("hello")))).toBe("invalid_pdf");
    expect(await codeOf(sanitizePdf(new TextEncoder().encode("%PDF-1.7 broken")))).toBe(
      "invalid_pdf",
    );
    expect(await codeOf(sanitizePdf(await reportPdf(3), { maxPages: 2 }))).toBe("too_many_pages");
    expect(await codeOf(sanitizePdf(new Uint8Array(11 * 1024 * 1024)))).toBe("input_too_large");
  });
});

describe("stripJpegMetadata", () => {
  test("drops EXIF and comments, keeps JFIF, Adobe and the image data", () => {
    const stripped = stripJpegMetadata(jpegWithMetadata())!;
    const text = latin1(stripped);
    expect(text).not.toContain("CANARY_EXIF_GPS");
    expect(text).not.toContain("CANARY_JPEG_COMMENT");
    expect(text).toContain("JFIF");
    expect(text).toContain("Adobe");
    expect(Array.from(stripped.slice(-4))).toEqual([0x12, 0x34, 0xff, 0xd9]);
  });

  test("refuses bytes it cannot walk", () => {
    expect(stripJpegMetadata(new Uint8Array([1, 2, 3]))).toBeNull();
    expect(stripJpegMetadata(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff]))).toBeNull();
  });
});
