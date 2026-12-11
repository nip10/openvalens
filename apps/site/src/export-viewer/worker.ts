/**
 * The viewer's Web Worker: opens the chosen file off the main thread, so a
 * multi-gigabyte export never freezes the page, and posts back progress and
 * the daily summary. It makes no network request: the browser reads the file
 * from disk, and the SQLite reader is loaded when the worker starts, before
 * any file is chosen.
 */
import type { ExportSummary, Progress } from "./model";
import { openExport } from "./open-export";

export type WorkerRequest = { type: "open"; file: File };
export type WorkerResponse =
  | { type: "ready" }
  | { type: "progress"; progress: Progress }
  | { type: "result"; summary: ExportSummary; seconds: number }
  | { type: "error"; message: string };

const post = (message: WorkerResponse) => postMessage(message);

const sqlite = import("./sqlite");
void sqlite.then(
  () => post({ type: "ready" }),
  () => post({ type: "ready" }),
);

let lastProgress = 0;

addEventListener("message", async (event: MessageEvent<WorkerRequest>) => {
  if (event.data?.type !== "open") return;
  const started = performance.now();
  try {
    const { openDatabase } = await sqlite;
    const summary = await openExport(event.data.file, openDatabase, (progress) => {
      const now = performance.now();
      if (now - lastProgress < 100) return;
      lastProgress = now;
      post({ type: "progress", progress });
    });
    post({ type: "result", summary, seconds: (performance.now() - started) / 1000 });
  } catch (error) {
    post({
      type: "error",
      message: error instanceof Error ? error.message : "The file could not be read.",
    });
  }
});
