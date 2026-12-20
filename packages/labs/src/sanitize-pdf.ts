import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFStream,
} from "pdf-lib";

/**
 * A lab report PDF rewritten before it is sent to an AI provider (#654): only
 * its pages, with nothing that identifies the file, its author or the device
 * that made it.
 *
 * The pages are copied into a new, empty document, so everything that hangs
 * off the original's catalog and trailer is left behind: the document
 * information (title, author, producer, dates), the XMP metadata, attached
 * files, forms, scripts, outlines and the file identifier. Before the copy,
 * every page loses its annotations (links, comments, attachments) and page
 * actions, every object loses its own XMP metadata and private application
 * data, and every embedded JPEG loses its EXIF, XMP, ICC and comment
 * segments (where a phone or scanner writes the device and location).
 *
 * A file that is not a readable, unencrypted PDF, has more than
 * `maxPages` pages, or holds an image this cannot clean (a JPEG 2000 or a
 * JPEG behind another filter) is refused: nothing is sent rather than
 * sending something unchecked.
 */

export const PDF_SANITIZATION_LIMITS = Object.freeze({
  maxInputBytes: 10 * 1024 * 1024,
  maxPages: 10,
});

export type PdfSanitizationErrorCode =
  | "input_too_large"
  | "invalid_pdf"
  | "encrypted"
  | "too_many_pages"
  | "unsupported_image";

export class PdfSanitizationError extends Error {
  constructor(readonly code: PdfSanitizationErrorCode) {
    super(code);
    this.name = "PdfSanitizationError";
  }
}

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

/** Keys dropped from every dictionary: metadata and private application data. */
const DROPPED_KEYS = ["Metadata", "PieceInfo", "LastModified"].map((key) => PDFName.of(key));
/** Keys dropped from every page: annotations, actions, thumbnails, beads. */
const DROPPED_PAGE_KEYS = ["Annots", "AA", "Thumb", "B"].map((key) => PDFName.of(key));

export function isPdf(bytes: Uint8Array): boolean {
  return PDF_MAGIC.every((byte, index) => bytes[index] === byte);
}

/**
 * A JPEG without its application and comment segments: APP1 to APP13 and
 * APP15 (EXIF, XMP, ICC, Photoshop, …) and COM are dropped; JFIF (APP0) and
 * Adobe (APP14, which says how to read the colours) stay. `null` when the
 * bytes are not a JPEG this can walk.
 */
export function stripJpegMetadata(bytes: Uint8Array): Uint8Array | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const kept: Uint8Array[] = [bytes.subarray(0, 2)];
  let offset = 2;
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    // Fill bytes before a marker.
    while (offset < bytes.length && bytes[offset] === 0xff && bytes[offset + 1] === 0xff)
      offset += 1;
    const marker = bytes[offset + 1];
    if (marker === undefined) return null;
    // Start of scan: the rest is image data (and the end marker), kept as is.
    if (marker === 0xda) {
      kept.push(bytes.subarray(offset));
      break;
    }
    // Markers without a length (TEM, RSTn); nothing else may stand alone here.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      kept.push(bytes.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }
    if (marker === 0xd9) {
      kept.push(bytes.subarray(offset, offset + 2));
      break;
    }
    if (offset + 4 > bytes.length) return null;
    const length = (bytes[offset + 2]! << 8) | bytes[offset + 3]!;
    if (length < 2 || offset + 2 + length > bytes.length) return null;
    const isApp = marker >= 0xe0 && marker <= 0xef;
    const keep = !(marker === 0xfe || (isApp && marker !== 0xe0 && marker !== 0xee));
    if (keep) kept.push(bytes.subarray(offset, offset + 2 + length));
    offset += 2 + length;
  }
  const out = new Uint8Array(kept.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of kept) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function filterNames(dict: PDFDict): string[] | null {
  const filter = dict.get(PDFName.of("Filter"));
  if (filter === undefined) return [];
  if (filter instanceof PDFName) return [filter.decodeText()];
  if (filter instanceof PDFArray) {
    const names: string[] = [];
    for (let index = 0; index < filter.size(); index += 1) {
      const item = filter.get(index);
      if (!(item instanceof PDFName)) return null;
      names.push(item.decodeText());
    }
    return names;
  }
  return null;
}

function cleanDict(dict: PDFDict): void {
  for (const key of DROPPED_KEYS) dict.delete(key);
}

export async function sanitizePdf(
  input: Uint8Array,
  limits: { maxPages: number } = PDF_SANITIZATION_LIMITS,
): Promise<{ bytes: Uint8Array; pages: number }> {
  if (input.length > PDF_SANITIZATION_LIMITS.maxInputBytes)
    throw new PdfSanitizationError("input_too_large");
  if (!isPdf(input)) throw new PdfSanitizationError("invalid_pdf");
  try {
    return await rewrite(input, limits.maxPages);
  } catch (error) {
    // A malformed file can make the parser fail anywhere.
    if (error instanceof PdfSanitizationError) throw error;
    throw new PdfSanitizationError("invalid_pdf");
  }
}

async function rewrite(
  input: Uint8Array,
  maxPages: number,
): Promise<{ bytes: Uint8Array; pages: number }> {
  const source = await PDFDocument.load(input, { updateMetadata: false, ignoreEncryption: true });
  if (source.isEncrypted) throw new PdfSanitizationError("encrypted");
  const pages = source.getPageCount();
  if (pages === 0) throw new PdfSanitizationError("invalid_pdf");
  if (pages > maxPages) throw new PdfSanitizationError("too_many_pages");

  const context = source.context;
  for (const [ref, object] of context.enumerateIndirectObjects()) {
    if (object instanceof PDFDict) {
      cleanDict(object);
      continue;
    }
    if (!(object instanceof PDFStream)) continue;
    cleanDict(object.dict);
    const subtype = object.dict.get(PDFName.of("Subtype"));
    if (!(subtype instanceof PDFName) || subtype.decodeText() !== "Image") continue;
    const filters = filterNames(object.dict);
    if (filters === null || filters.includes("JPXDecode"))
      throw new PdfSanitizationError("unsupported_image");
    if (!filters.includes("DCTDecode")) continue;
    // Only a bare JPEG can be walked; one wrapped in another filter is refused.
    if (filters.length !== 1 || !(object instanceof PDFRawStream))
      throw new PdfSanitizationError("unsupported_image");
    const stripped = stripJpegMetadata(object.contents);
    if (!stripped) throw new PdfSanitizationError("unsupported_image");
    object.dict.set(PDFName.of("Length"), PDFNumber.of(stripped.length));
    context.assign(ref, PDFRawStream.of(object.dict, stripped));
  }

  const output = await PDFDocument.create({ updateMetadata: false });
  const sourcePages = source.getPages();
  for (const page of sourcePages) {
    for (const key of DROPPED_PAGE_KEYS) page.node.delete(key);
    cleanDict(page.node);
  }
  const copied = await output.copyPages(
    source,
    sourcePages.map((_, index) => index),
  );
  for (const page of copied) output.addPage(page);
  const bytes = await output.save({ useObjectStreams: false, updateFieldAppearances: false });
  return { bytes, pages };
}
