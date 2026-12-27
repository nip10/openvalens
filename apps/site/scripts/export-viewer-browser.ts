#!/usr/bin/env bun
/**
 * Opens an export in the built health export viewer in headless Chrome, over
 * the DevTools protocol (no Playwright dependency), and reports what the page
 * did (#596):
 *
 * - every network request after the viewer was ready (the promise: none);
 * - CSP violations reported in the console;
 * - whether `fetch` is refused in the page and in the viewer's worker (the
 *   `connect-src 'none'` proof);
 * - the viewer's result, and how long reading took.
 *
 * The site is served the way nginx serves it: `$uri`, then `$uri.html`, with
 * the `_headers` security headers. `build.test.ts` runs it on a synthetic
 * export when Chrome is installed. By hand, for a timing on a large file:
 *
 *   bun scripts/export-viewer-browser.ts <built dist> <export file>
 */
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, normalize } from "node:path";

/** Chrome or Chromium: `CHROME_PATH`, the macOS app, or one on the PATH. */
export function findChrome(): string | undefined {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    Bun.which("google-chrome"),
    Bun.which("google-chrome-stable"),
    Bun.which("chromium"),
    Bun.which("chromium-browser"),
  ];
  return candidates.find((path): path is string => Boolean(path) && Bun.file(path!).size > 0);
}

/** Serves a built site like `deploy/default.conf.template`, with the `_headers` headers. */
export async function serveSite(dir: string) {
  const headerLines = (await readFile(join(dir, "_headers"), "utf8"))
    .split("\n")
    .filter((line) => line.startsWith("  "))
    .map((line) => line.trim());
  const headers: Record<string, string> = {};
  for (const line of headerLines) {
    const at = line.indexOf(": ");
    headers[line.slice(0, at)] = line.slice(at + 2);
  }
  return Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    async fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname);
      const safe = normalize(path).replace(/^(\.\.[/\\])+/, "");
      for (const candidate of [safe, `${safe}.html`, join(safe, "index.html")]) {
        const file = Bun.file(join(dir, candidate));
        if ((await file.exists()) && !candidate.endsWith("/")) {
          const response = new Response(file, { headers });
          // As nginx does: the viewer's worker may not connect anywhere.
          if (/^\/?_astro\/worker-/.test(candidate)) {
            response.headers.append("Content-Security-Policy", "connect-src 'none'");
          }
          return response;
        }
      }
      return new Response("not found", { status: 404, headers });
    },
  });
}

type CdpMessage = {
  id?: number;
  method?: string;
  params?: Record<string, unknown>;
  result?: Record<string, unknown>;
  error?: { message: string };
  sessionId?: string;
};

class Cdp {
  private nextId = 1;
  private readonly pending = new Map<number, (message: CdpMessage) => void>();
  readonly listeners: ((message: CdpMessage) => void)[] = [];

  constructor(private readonly socket: WebSocket) {
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data)) as CdpMessage;
      if (message.id !== undefined) {
        this.pending.get(message.id)?.(message);
        this.pending.delete(message.id);
      } else {
        for (const listener of this.listeners) listener(message);
      }
    });
  }

  static async connect(url: string): Promise<Cdp> {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });
    return new Cdp(socket);
  }

  send(method: string, params: Record<string, unknown> = {}, sessionId?: string) {
    const id = this.nextId++;
    this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise<Record<string, unknown>>((resolve, reject) => {
      this.pending.set(id, (message) =>
        message.error
          ? reject(new Error(`${method}: ${message.error.message}`))
          : resolve(message.result ?? {}),
      );
    });
  }

  close() {
    this.socket.close();
  }
}

export type ViewerRun = {
  status: string;
  /** The viewer's text once it finished (cards, file line). */
  text: string;
  /** Requests sent after the viewer reported ready (should be none). */
  requestsAfterReady: string[];
  /** Every request of the visit, for the record. */
  requests: string[];
  cspViolations: string[];
  pageFetch: string;
  workerFetch: string;
  /** Seconds from choosing the file to the result. */
  seconds: number;
  /** The worker's JavaScript heap after reading, in MB. */
  workerHeapMb: number;
};

/** Opens `file` in the viewer at `baseUrl` with the Chrome at `chrome`. */
export async function runViewer(
  chrome: string,
  baseUrl: string,
  file: string,
  timeoutMs = 120_000,
  /** Also saves a full-page PNG of the result here, at this width, light or dark. */
  screenshot?: { path: string; width: number; dark?: boolean },
): Promise<ViewerRun> {
  const profile = await mkdtemp(join(tmpdir(), "openvalens-chrome-"));
  const browser = Bun.spawn(
    [
      chrome,
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-sync",
      "--metrics-recording-only",
      "--no-sandbox",
      "about:blank",
    ],
    { stdout: "ignore", stderr: "pipe" },
  );
  let cdp: Cdp | undefined;
  try {
    const wsUrl = await (async () => {
      const decoder = new TextDecoder();
      let text = "";
      for await (const chunk of browser.stderr) {
        text += decoder.decode(chunk);
        const match = /DevTools listening on (ws:\/\/\S+)/.exec(text);
        if (match) return match[1]!;
      }
      throw new Error(`Chrome did not start:\n${text}`);
    })();
    cdp = await Cdp.connect(wsUrl);
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = (await cdp.send("Target.attachToTarget", {
      targetId,
      flatten: true,
    })) as {
      sessionId: string;
    };

    const requests: string[] = [];
    const requestsAfterReady: string[] = [];
    const cspViolations: string[] = [];
    const sessions = new Set<string>([sessionId]);
    let ready = false;
    let workerSession: string | undefined;
    cdp.listeners.push((message) => {
      const params = message.params ?? {};
      if (message.method === "Network.requestWillBeSent") {
        const url = String((params.request as { url: string }).url);
        // data: URLs (Chrome's own date-picker icon) never leave the browser.
        if (url.startsWith("data:")) return;
        requests.push(url);
        if (ready) requestsAfterReady.push(url);
      }
      if (message.method === "Target.attachedToTarget") {
        const info = params.targetInfo as { type: string };
        const child = String(params.sessionId);
        sessions.add(child);
        if (info.type === "worker") workerSession = child;
        void cdp!.send("Network.enable", {}, child).catch(() => {});
        void cdp!.send("Runtime.enable", {}, child).catch(() => {});
        void cdp!.send("Runtime.runIfWaitingForDebugger", {}, child).catch(() => {});
      }
      const text =
        message.method === "Log.entryAdded"
          ? String((params.entry as { text: string }).text)
          : message.method === "Runtime.consoleAPICalled"
            ? JSON.stringify(params.args)
            : "";
      if (/Content Security Policy|Refused to/i.test(text)) cspViolations.push(text);
    });
    await cdp.send("Network.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Log.enable", {}, sessionId);
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send(
      "Target.setAutoAttach",
      { autoAttach: true, waitForDebuggerOnStart: true, flatten: true },
      sessionId,
    );

    const evaluate = async (expression: string, session = sessionId) => {
      const { result } = (await cdp!.send(
        "Runtime.evaluate",
        { expression, awaitPromise: true, returnByValue: true },
        session,
      )) as { result: { value: unknown } };
      return result.value;
    };
    const waitFor = async (expression: string) => {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        if (await evaluate(expression).catch(() => false)) return;
        await Bun.sleep(50);
      }
      throw new Error(`timed out waiting for ${expression}`);
    };

    await cdp.send("Page.navigate", { url: `${baseUrl}/tools/health-export-viewer` }, sessionId);
    await waitFor(`document.readyState === "complete"`);
    await evaluate(`document.querySelector(".tool-app").scrollIntoView()`);
    await waitFor(`document.querySelector('.viewer[data-ready="true"]') !== null`);
    // Let anything still in flight from loading settle before counting.
    await Bun.sleep(500);
    ready = true;

    const { root } = (await cdp.send("DOM.getDocument", {}, sessionId)) as {
      root: { nodeId: number };
    };
    const { nodeId } = (await cdp.send(
      "DOM.querySelector",
      { nodeId: root.nodeId, selector: ".viewer-input" },
      sessionId,
    )) as { nodeId: number };
    const started = performance.now();
    await cdp.send("DOM.setFileInputFiles", { nodeId, files: [file] }, sessionId);
    await waitFor(`["done", "error"].includes(document.querySelector(".viewer").dataset.status)`);
    const seconds = (performance.now() - started) / 1000;
    await Bun.sleep(300);
    ready = false;

    if (screenshot) {
      await cdp.send(
        "Emulation.setEmulatedMedia",
        {
          features: [{ name: "prefers-color-scheme", value: screenshot.dark ? "dark" : "light" }],
        },
        sessionId,
      );
      const height = Number(await evaluate(`document.documentElement.scrollHeight`));
      await cdp.send(
        "Emulation.setDeviceMetricsOverride",
        { width: screenshot.width, height, deviceScaleFactor: 1, mobile: screenshot.width < 600 },
        sessionId,
      );
      await Bun.sleep(300);
      const { data } = (await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId)) as {
        data: string;
      };
      await Bun.write(screenshot.path, Buffer.from(data, "base64"));
    }

    const status = String(await evaluate(`document.querySelector(".viewer").dataset.status`));
    const text = String(await evaluate(`document.querySelector(".viewer").innerText`));
    const workerHeapMb = workerSession
      ? Math.round(
          Number(
            (
              (await cdp.send("Runtime.getHeapUsage", {}, workerSession).catch(() => ({}))) as {
                totalSize?: number;
              }
            ).totalSize ?? 0,
          ) / 1e6,
        )
      : 0;
    const probe = `fetch("/favicon.svg").then(() => "allowed", () => "refused")`;
    const pageFetch = String(await evaluate(probe));
    const workerFetch = workerSession
      ? String(await evaluate(probe, workerSession).catch((error) => `error: ${error}`))
      : "no worker";
    return {
      status,
      text,
      requestsAfterReady,
      requests,
      cspViolations: cspViolations.filter((line) => !line.includes("favicon.svg")),
      pageFetch,
      workerFetch,
      seconds,
      workerHeapMb,
    };
  } finally {
    cdp?.close();
    browser.kill();
    await browser.exited;
    await rm(profile, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const [dist, file] = process.argv.slice(2);
  const chrome = findChrome();
  if (!dist || !file || !chrome) {
    console.error(
      "usage: bun scripts/export-viewer-browser.ts <built dist> <export file> (needs Chrome)",
    );
    process.exit(2);
  }
  const server = await serveSite(dist);
  try {
    const run = await runViewer(chrome, `http://127.0.0.1:${server.port}`, file, 30 * 60_000);
    console.log(JSON.stringify({ ...run, requests: run.requests.length }, null, 2));
  } finally {
    await server.stop(true);
  }
}
