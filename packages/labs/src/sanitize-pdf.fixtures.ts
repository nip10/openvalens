import { PDFDict, PDFDocument, PDFName, PDFString } from "pdf-lib";

/**
 * Synthetic files for the PDF sanitizer tests (#654): a lab report PDF with a
 * canary in every place a PDF can say who or where it came from. Also used by
 * the API integration test, which checks that none of them reaches the
 * provider.
 */

/** Strings planted in every place a PDF can carry who or where it came from. */
export const PDF_SANITIZATION_FIXTURE_CANARIES = [
  "CANARY_TITLE",
  "CANARY_AUTHOR",
  "CANARY_PRODUCER",
  "CANARY_XMP",
  "CANARY_ATTACHMENT",
  "CANARY_LINK",
  "CANARY_EXIF_GPS",
  "CANARY_JPEG_COMMENT",
  "CANARY_PAGE_XMP",
];

const ascii = (text: string) => Array.from(text, (char) => char.charCodeAt(0));

function segment(marker: number, payload: number[]): number[] {
  const length = payload.length + 2;
  return [0xff, marker, length >> 8, length & 0xff, ...payload];
}

/** A tiny JPEG with JFIF, EXIF (with a "GPS" canary), a comment and an Adobe segment. */
export function jpegWithMetadata(): Uint8Array {
  return new Uint8Array([
    0xff,
    0xd8,
    ...segment(0xe0, [...ascii("JFIF"), 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]),
    ...segment(0xe1, [...ascii("Exif"), 0, 0, ...ascii("CANARY_EXIF_GPS")]),
    ...segment(0xfe, ascii("CANARY_JPEG_COMMENT")),
    ...segment(0xee, [...ascii("Adobe"), 0, 100, 0, 0, 0, 0, 1]),
    // SOF0: 8-bit, 1×1, one component.
    ...segment(0xc0, [8, 0, 1, 0, 1, 1, 1, 0x11, 0]),
    ...segment(0xda, [1, 1, 0, 0, 0x3f, 0]),
    0x12,
    0x34,
    0xff,
    0xd9,
  ]);
}

/** A report PDF carrying every canary, uncompressed so a byte search finds them. */
export async function reportPdfWithMetadata(pages = 2): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  // The document information dictionary, written directly so the strings stay plain.
  const info = (doc as unknown as { getInfoDict(): PDFDict }).getInfoDict();
  info.set(PDFName.of("Title"), PDFString.of("CANARY_TITLE"));
  info.set(PDFName.of("Author"), PDFString.of("CANARY_AUTHOR"));
  info.set(PDFName.of("Producer"), PDFString.of("CANARY_PRODUCER"));
  doc.catalog.set(
    PDFName.of("Metadata"),
    doc.context.register(doc.context.stream("<x:xmpmeta>CANARY_XMP</x:xmpmeta>")),
  );
  const attachment = doc.context.register(doc.context.stream("CANARY_ATTACHMENT"));
  doc.catalog.set(
    PDFName.of("Names"),
    doc.context.obj({
      EmbeddedFiles: {
        Names: [PDFString.of("report.txt"), { Type: "Filespec", EF: { F: attachment } }],
      },
    }),
  );
  const image = await doc.embedJpg(jpegWithMetadata());
  for (let index = 0; index < pages; index += 1) {
    const page = doc.addPage([200, 200]);
    page.drawText(`Glucose 92 mg/dL page ${index + 1}`, { x: 10, y: 100, size: 10 });
    page.drawImage(image, { x: 10, y: 10, width: 20, height: 20 });
    page.node.set(
      PDFName.of("Annots"),
      doc.context.obj([
        doc.context.obj({
          Type: "Annot",
          Subtype: "Link",
          Rect: [0, 0, 10, 10],
          A: { S: "URI", URI: PDFString.of("https://example.test/CANARY_LINK") },
        }),
      ]),
    );
    page.node.set(
      PDFName.of("Metadata"),
      doc.context.register(doc.context.stream("CANARY_PAGE_XMP")),
    );
  }
  return doc.save({ useObjectStreams: false });
}
