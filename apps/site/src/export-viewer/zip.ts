/**
 * Reads a ZIP archive straight from a `Blob` (the `File` the person chose),
 * without loading it into memory: the central directory is read from the end
 * of the file, and one entry is streamed through the browser's own
 * `DecompressionStream`. ZIP64 is supported, so archives and entries over
 * 4 GB work. Only "stored" and "deflate" entries can be read, which is what
 * the Health app and Health Connect write.
 */

export type ZipEntry = {
  name: string;
  /** 0 stored, 8 deflate. */
  method: number;
  encrypted: boolean;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
};

const EOCD = 0x06054b50;
const ZIP64_LOCATOR = 0x07064b50;
const ZIP64_EOCD = 0x06064b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const MAX_COMMENT = 0xffff;

async function bytesOf(blob: Blob, start: number, end: number): Promise<DataView> {
  const buffer = await blob.slice(start, end).arrayBuffer();
  return new DataView(buffer);
}

function u64(view: DataView, offset: number): number {
  return Number(view.getBigUint64(offset, true));
}

/** True when the blob starts with a ZIP local file header. */
export async function isZip(blob: Blob): Promise<boolean> {
  if (blob.size < 4) return false;
  return (await bytesOf(blob, 0, 4)).getUint32(0, true) === LOCAL;
}

/** Every entry of the archive, from its central directory. */
export async function listZipEntries(blob: Blob): Promise<ZipEntry[]> {
  const tailStart = Math.max(0, blob.size - (22 + MAX_COMMENT + 20));
  const tail = await bytesOf(blob, tailStart, blob.size);
  let eocd = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) {
    if (tail.getUint32(i, true) === EOCD) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("This ZIP file is incomplete or damaged.");

  let count = tail.getUint16(eocd + 10, true);
  let directorySize = tail.getUint32(eocd + 12, true);
  let directoryOffset = tail.getUint32(eocd + 16, true);
  if (count === 0xffff || directorySize === 0xffffffff || directoryOffset === 0xffffffff) {
    const locator = eocd - 20;
    if (locator < 0 || tail.getUint32(locator, true) !== ZIP64_LOCATOR) {
      throw new Error("This ZIP file is incomplete or damaged.");
    }
    const zip64Offset = u64(tail, locator + 8);
    const zip64 = await bytesOf(blob, zip64Offset, zip64Offset + 56);
    if (zip64.getUint32(0, true) !== ZIP64_EOCD) {
      throw new Error("This ZIP file is incomplete or damaged.");
    }
    count = u64(zip64, 32);
    directorySize = u64(zip64, 40);
    directoryOffset = u64(zip64, 48);
  }

  const directory = await bytesOf(blob, directoryOffset, directoryOffset + directorySize);
  const decoder = new TextDecoder();
  const entries: ZipEntry[] = [];
  let at = 0;
  for (let index = 0; index < count; index++) {
    if (at + 46 > directory.byteLength || directory.getUint32(at, true) !== CENTRAL) {
      throw new Error("This ZIP file is incomplete or damaged.");
    }
    const flags = directory.getUint16(at + 8, true);
    const method = directory.getUint16(at + 10, true);
    let compressedSize = directory.getUint32(at + 20, true);
    let uncompressedSize = directory.getUint32(at + 24, true);
    const nameLength = directory.getUint16(at + 28, true);
    const extraLength = directory.getUint16(at + 30, true);
    const commentLength = directory.getUint16(at + 32, true);
    let localHeaderOffset = directory.getUint32(at + 42, true);
    const name = decoder.decode(
      new Uint8Array(directory.buffer, directory.byteOffset + at + 46, nameLength),
    );
    // ZIP64 extended information: the 64-bit values, in this order, for the fields set to 0xffffffff.
    let extra = at + 46 + nameLength;
    const extraEnd = extra + extraLength;
    while (extra + 4 <= extraEnd) {
      const id = directory.getUint16(extra, true);
      const size = directory.getUint16(extra + 2, true);
      if (id === 0x0001) {
        let field = extra + 4;
        if (uncompressedSize === 0xffffffff) {
          uncompressedSize = u64(directory, field);
          field += 8;
        }
        if (compressedSize === 0xffffffff) {
          compressedSize = u64(directory, field);
          field += 8;
        }
        if (localHeaderOffset === 0xffffffff) localHeaderOffset = u64(directory, field);
      }
      extra += 4 + size;
    }
    entries.push({
      name,
      method,
      encrypted: (flags & 1) === 1,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
    });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

/**
 * The entry's uncompressed bytes as a stream. `onRead` is told how many
 * compressed bytes have been read, for progress.
 */
export async function entryStream(
  blob: Blob,
  entry: ZipEntry,
  onRead?: (compressedBytes: number) => void,
): Promise<ReadableStream<Uint8Array>> {
  if (entry.encrypted) throw new Error("This ZIP file is password-protected.");
  if (entry.method !== 0 && entry.method !== 8) {
    throw new Error("This ZIP file uses a compression method the viewer cannot read.");
  }
  const local = await bytesOf(blob, entry.localHeaderOffset, entry.localHeaderOffset + 30);
  if (local.getUint32(0, true) !== LOCAL) throw new Error("This ZIP file is damaged.");
  const dataStart =
    entry.localHeaderOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
  let read = 0;
  const raw = blob
    .slice(dataStart, dataStart + entry.compressedSize)
    .stream()
    .pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          read += chunk.byteLength;
          onRead?.(read);
          controller.enqueue(chunk);
        },
      }),
    );
  return entry.method === 0
    ? raw
    : raw.pipeThrough(
        new DecompressionStream("deflate-raw") as unknown as TransformStream<
          Uint8Array,
          Uint8Array
        >,
      );
}

/** The whole entry in memory (for the Health Connect database, which SQLite needs in one piece). */
export async function readEntry(
  blob: Blob,
  entry: ZipEntry,
  onRead?: (compressedBytes: number) => void,
): Promise<Uint8Array> {
  const out = new Uint8Array(entry.uncompressedSize);
  let at = 0;
  const reader = (await entryStream(blob, entry, onRead)).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.byteLength > out.byteLength) throw new Error("This ZIP file is damaged.");
    out.set(value, at);
    at += value.byteLength;
  }
  if (at !== out.byteLength) throw new Error("This ZIP file is damaged.");
  return out;
}
