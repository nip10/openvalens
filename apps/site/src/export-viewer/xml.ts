/**
 * A streaming scanner for the start tags of an XML document, made for Apple
 * Health's `export.xml`, which can be several gigabytes. Text arrives in
 * chunks and only an unfinished tag is carried over between them, so memory
 * stays flat whatever the file size. Comments, CDATA, processing instructions,
 * end tags and the `<!DOCTYPE … [ … ]>` block (Apple's has an internal
 * subset full of `>`) are skipped. Attribute values may contain `>`.
 *
 * It is not a validating parser: it reads well-formed files, which is what
 * the Health app writes.
 */

const BANG = 33; // !
const QUESTION = 63; // ?
const SLASH = 47; // /

/** A carried-over tag longer than this means the file is not the XML we expect. */
const MAX_PENDING = 64 * 1024 * 1024;

/** The index of the `>` that ends a tag opened before `from`, skipping quoted values; -1 if not in `text`. */
function tagEnd(text: string, from: number): number {
  let at = from;
  for (;;) {
    const gt = text.indexOf(">", at);
    if (gt === -1) return -1;
    const quote = text.indexOf('"', at);
    if (quote === -1 || quote > gt) return gt;
    const close = text.indexOf('"', quote + 1);
    if (close === -1) return -1;
    at = close + 1;
  }
}

export class StartTagScanner {
  private pending = "";

  /** @param onTag receives each start tag's text between `<` and `>`, such as `Record type="…" …/`. */
  constructor(private readonly onTag: (tag: string) => void) {}

  push(chunk: string): void {
    this.scan(this.pending ? this.pending + chunk : chunk, false);
  }

  /** Call once the text has ended; whatever is left is not a complete tag. */
  end(): void {
    if (this.pending) this.scan(this.pending, true);
    const left = this.pending;
    this.pending = "";
    if (left.trim().length > 0) {
      throw new Error("The file ends in the middle of a record. It may be incomplete.");
    }
  }

  private scan(text: string, final: boolean): void {
    let at = 0;
    const length = text.length;
    for (;;) {
      const lt = text.indexOf("<", at);
      if (lt === -1) {
        at = length;
        break;
      }
      // Enough of the tag to tell its kind (`<![CDATA[` is the longest prefix).
      if (!final && lt + 9 > length) {
        at = lt;
        break;
      }
      const kind = text.charCodeAt(lt + 1);
      let end: number;
      if (kind === BANG) {
        if (text.startsWith("<!--", lt)) {
          const close = text.indexOf("-->", lt + 4);
          end = close === -1 ? -1 : close + 2;
        } else if (text.startsWith("<![CDATA[", lt)) {
          const close = text.indexOf("]]>", lt + 9);
          end = close === -1 ? -1 : close + 2;
        } else {
          // <!DOCTYPE …> with an optional [ internal subset ].
          const gt = tagEnd(text, lt + 2);
          const bracket = text.indexOf("[", lt);
          if (bracket !== -1 && (gt === -1 || bracket < gt)) {
            const close = text.indexOf("]", bracket);
            end = close === -1 ? -1 : tagEnd(text, close);
          } else {
            end = gt;
          }
        }
      } else if (kind === QUESTION) {
        const close = text.indexOf("?>", lt + 2);
        end = close === -1 ? -1 : close + 1;
      } else if (kind === SLASH) {
        end = text.indexOf(">", lt + 2);
      } else {
        end = tagEnd(text, lt + 1);
        if (end !== -1) this.onTag(text.slice(lt + 1, end));
      }
      if (end === -1) {
        at = lt;
        break;
      }
      at = end + 1;
    }
    this.pending = at < length ? text.slice(at) : "";
    if (this.pending.length > MAX_PENDING) {
      throw new Error("This file does not look like an Apple Health export.");
    }
  }
}

const ENTITY = /&(?:#(\d+)|#x([\da-fA-F]+)|(amp|lt|gt|quot|apos));/g;
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export function decodeEntities(value: string): string {
  if (!value.includes("&")) return value;
  return value.replace(ENTITY, (_, dec: string, hex: string, name: string) =>
    dec
      ? String.fromCodePoint(Number(dec))
      : hex
        ? String.fromCodePoint(Number.parseInt(hex, 16))
        : NAMED[name]!,
  );
}

function isSpace(code: number): boolean {
  return code === 32 || code === 10 || code === 9 || code === 13;
}

/** The raw (still entity-encoded) value of a double-quoted attribute in a start tag's text. */
export function attribute(tag: string, name: string): string | undefined {
  const key = `${name}="`;
  let at = tag.indexOf(key);
  while (at > 0 && !isSpace(tag.charCodeAt(at - 1))) at = tag.indexOf(key, at + 1);
  if (at <= 0) return undefined;
  const start = at + key.length;
  const end = tag.indexOf('"', start);
  return end === -1 ? undefined : tag.slice(start, end);
}
