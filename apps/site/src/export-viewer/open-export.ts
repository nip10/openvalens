/**
 * Opens whatever file the person chose: Apple's `export.zip` or `export.xml`,
 * or Health Connect's ZIP or its `health_connect_export.db`. Runs in the
 * viewer's Web Worker (`worker.ts`) and in the tests; nothing here touches
 * the network.
 */
import { readAppleExport } from "./apple";
import { HEALTH_CONNECT_DB, readHealthConnect, type SqlDatabase } from "./health-connect";
import type { ExportSummary, Progress } from "./model";
import { entryStream, isZip, listZipEntries, readEntry, type ZipEntry } from "./zip";

/** Opens a SQLite database from its bytes (sql.js in the browser). */
export type OpenDatabase = (bytes: Uint8Array) => Promise<SqlDatabase & { close(): void }>;

const SQLITE_MAGIC = "SQLite format 3\0";

function counted(
  stream: ReadableStream<Uint8Array>,
  total: number,
  onProgress: (progress: Progress) => void,
): ReadableStream<Uint8Array> {
  let done = 0;
  return stream.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        done += chunk.byteLength;
        onProgress({ phase: "reading", done, total });
        controller.enqueue(chunk);
      },
    }),
  );
}

/** Apple's main file: `export.xml`, named differently in some languages, so the largest XML that is not the CDA file. */
export function appleXmlEntry(entries: readonly ZipEntry[]): ZipEntry | undefined {
  return entries
    .filter((entry) => /\.xml$/i.test(entry.name) && !/_cda\.xml$/i.test(entry.name))
    .filter((entry) => !entry.name.includes("/") || entry.name.split("/").length <= 2)
    .sort((a, b) => b.uncompressedSize - a.uncompressedSize)[0];
}

async function readHealthConnectBytes(
  bytes: Uint8Array,
  openDatabase: OpenDatabase,
  size: number,
  onProgress: (progress: Progress) => void,
): Promise<ExportSummary> {
  onProgress({ phase: "database", done: size, total: size });
  const db = await openDatabase(bytes);
  try {
    return readHealthConnect(db).finish("health-connect");
  } finally {
    db.close();
  }
}

export async function openExport(
  file: Blob,
  openDatabase: OpenDatabase,
  onProgress: (progress: Progress) => void = () => {},
): Promise<ExportSummary> {
  const size = file.size;
  if (size === 0) throw new Error("This file is empty.");

  if (await isZip(file)) {
    const entries = await listZipEntries(file);
    const database = entries.find((entry) => entry.name.split("/").pop() === HEALTH_CONNECT_DB);
    if (database) {
      const bytes = await readEntry(file, database, (done) =>
        onProgress({ phase: "unpacking", done, total: size }),
      );
      return readHealthConnectBytes(bytes, openDatabase, size, onProgress);
    }
    const xml = appleXmlEntry(entries);
    if (!xml) {
      throw new Error("This ZIP has no Apple Health export.xml or Health Connect database in it.");
    }
    let done = 0;
    const stream = await entryStream(file, xml, (read) => {
      done = read;
      onProgress({ phase: "reading", done, total: size });
    });
    const totals = await readAppleExport(stream);
    onProgress({ phase: "reading", done: Math.max(done, size), total: size });
    return totals.finish("apple-health");
  }

  const head = new TextDecoder().decode(await file.slice(0, 64).arrayBuffer());
  if (head.startsWith(SQLITE_MAGIC)) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    return readHealthConnectBytes(bytes, openDatabase, size, onProgress);
  }
  if (head.trimStart().startsWith("<")) {
    const totals = await readAppleExport(counted(file.stream(), size, onProgress));
    return totals.finish("apple-health");
  }
  throw new Error("This file is not an Apple Health or Health Connect export.");
}
