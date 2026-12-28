/**
 * PHI-safe error reporting (Issue #54).
 *
 * Optional Sentry reporting for the server, web and native apps. Nothing is
 * sent unless an operator configures a DSN. Every event passes through
 * {@link scrubErrorEvent}, which keeps only what is needed to find the code
 * that failed — the exception type, mechanism and code frames, plus release
 * and environment, the log event name and error code of a logged failure, and
 * the source-map debug ids — and drops everything that could carry health data or
 * identity: error messages, request data, cookies, headers, URLs and query
 * strings, user, extras, other tags, breadcrumbs, host names and source lines.
 * Events without an exception (plain messages) are dropped entirely.
 *
 * This module is dependency-free and safe for app bundles; each app passes
 * {@link scrubErrorEvent} and {@link dropBreadcrumb} to its own Sentry SDK.
 */

/** The part of a Sentry event this module reads. Unknown fields are dropped. */
export type ErrorEvent = {
  event_id?: string;
  timestamp?: number;
  platform?: string;
  level?: string;
  release?: string;
  environment?: string;
  sdk?: { name?: string; version?: string };
  exception?: { values?: ExceptionValue[] };
  contexts?: Record<string, Record<string, unknown> | undefined>;
  debug_meta?: { images?: DebugImage[]; [key: string]: unknown };
  [key: string]: unknown;
};

/** A source-map image: how Sentry matches a minified file to its uploaded map. */
type DebugImage = { type?: string; debug_id?: string; code_file?: string; [key: string]: unknown };

type ExceptionValue = {
  type?: string;
  value?: string;
  mechanism?: { type?: string; handled?: boolean; [key: string]: unknown };
  stacktrace?: { frames?: Frame[]; [key: string]: unknown };
  [key: string]: unknown;
};

type Frame = {
  filename?: string;
  abs_path?: string;
  function?: string;
  module?: string;
  lineno?: number;
  colno?: number;
  in_app?: boolean;
  [key: string]: unknown;
};

export type ErrorReportingConfig = {
  dsn: string;
  environment: string;
  release: string | undefined;
};

/** Error names are identifiers; anything else (a message in disguise) is replaced. */
const ERROR_TYPE = /^[A-Za-z_$][\w$.]{0,99}$/;
const MAX_FRAMES = 100;
/**
 * The only tags kept. Both hold fixed code literals: the log event name and an
 * error code such as a PostgreSQL SQLSTATE. Anything else is dropped.
 */
const SAFE_TAGS = {
  log_event: /^[a-z][a-z0-9_-]*(?:\.[a-z0-9_-]+){0,6}$/,
  error_code:
    /^(?:[A-Z][A-Z0-9_]{1,59}|[0-9A-Z]{5}|code_\d{1,5}|[A-Z][A-Za-z]{0,50}(?:Error|Exception))$/,
} as const;
const DEBUG_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Drops the query string and fragment, which can carry ids or tokens. */
function stripUrlParts(path: string | undefined): string | undefined {
  if (path === undefined) return undefined;
  return path.replace(/[?#].*$/, "").slice(0, 500);
}

function scrubFrame(frame: Frame): Frame {
  const safe: Frame = {};
  const filename = stripUrlParts(frame.filename);
  if (filename) safe.filename = filename;
  const absPath = stripUrlParts(frame.abs_path);
  if (absPath) safe.abs_path = absPath;
  if (typeof frame.function === "string") safe.function = frame.function.slice(0, 200);
  if (typeof frame.module === "string") safe.module = frame.module.slice(0, 200);
  if (Number.isFinite(frame.lineno)) safe.lineno = frame.lineno;
  if (Number.isFinite(frame.colno)) safe.colno = frame.colno;
  if (typeof frame.in_app === "boolean") safe.in_app = frame.in_app;
  return safe;
}

function scrubException(value: ExceptionValue): ExceptionValue {
  const safe: ExceptionValue = {
    type: typeof value.type === "string" && ERROR_TYPE.test(value.type) ? value.type : "Error",
  };
  if (value.mechanism)
    safe.mechanism = {
      ...(typeof value.mechanism.type === "string" ? { type: value.mechanism.type } : {}),
      ...(typeof value.mechanism.handled === "boolean" ? { handled: value.mechanism.handled } : {}),
    };
  const frames = value.stacktrace?.frames;
  if (Array.isArray(frames))
    safe.stacktrace = { frames: frames.slice(-MAX_FRAMES).map(scrubFrame) };
  return safe;
}

/** Keeps only the runtime and OS name and version, never device or host details. */
function scrubContexts(contexts: ErrorEvent["contexts"]): ErrorEvent["contexts"] | undefined {
  const safe: NonNullable<ErrorEvent["contexts"]> = {};
  for (const key of ["runtime", "os"] as const) {
    const context = contexts?.[key];
    if (!context) continue;
    const kept: Record<string, unknown> = {};
    for (const field of ["name", "version"])
      if (typeof context[field] === "string") kept[field] = context[field];
    if (Object.keys(kept).length) safe[key] = kept;
  }
  return Object.keys(safe).length ? safe : undefined;
}

function scrubTags(tags: unknown): Record<string, string> | undefined {
  if (!tags || typeof tags !== "object") return undefined;
  const safe: Record<string, string> = {};
  for (const [key, pattern] of Object.entries(SAFE_TAGS)) {
    const value = (tags as Record<string, unknown>)[key];
    if (typeof value === "string" && value.length <= 100 && pattern.test(value)) safe[key] = value;
  }
  return Object.keys(safe).length ? safe : undefined;
}

/** Keeps source-map debug ids and their file paths (no query), nothing else. */
function scrubDebugMeta(meta: ErrorEvent["debug_meta"]): ErrorEvent["debug_meta"] | undefined {
  if (!Array.isArray(meta?.images)) return undefined;
  const images = meta.images
    .filter((image) => image.type === "sourcemap" && DEBUG_ID.test(image.debug_id ?? ""))
    .slice(0, MAX_FRAMES)
    .map((image) => {
      const safe: DebugImage = { type: "sourcemap", debug_id: image.debug_id };
      const codeFile = stripUrlParts(image.code_file);
      if (codeFile) safe.code_file = codeFile;
      return safe;
    });
  return images.length ? { images } : undefined;
}

/**
 * Returns the event reduced to its allowlisted fields, or `null` to drop it.
 * Pass as `beforeSend` to every Sentry SDK.
 */
export function scrubErrorEvent<T extends object>(input: T): T | null {
  const event = input as ErrorEvent;
  const values = event.exception?.values;
  if (!Array.isArray(values) || values.length === 0) return null;
  const safe: ErrorEvent = { exception: { values: values.map(scrubException) } };
  for (const key of ["event_id", "timestamp", "platform", "level", "release", "environment"])
    if (event[key] !== undefined) safe[key] = event[key];
  if (event.sdk) safe.sdk = { name: event.sdk.name, version: event.sdk.version };
  const contexts = scrubContexts(event.contexts);
  if (contexts) safe.contexts = contexts;
  const tags = scrubTags(event.tags);
  if (tags) {
    safe.tags = tags;
    // One issue per failing operation and code, split further by the default stack grouping.
    safe.fingerprint = ["{{ default }}", ...Object.values(tags)];
  }
  const debugMeta = scrubDebugMeta(event.debug_meta);
  if (debugMeta) safe.debug_meta = debugMeta;
  return safe as T;
}

/**
 * {@link scrubErrorEvent} for SDKs that hand over the thrown error: also keeps
 * its `code` (such as an API error's `UNAUTHORIZED`), without which a failed
 * request reads only "Error".
 */
export function scrubErrorEventWithCode<T extends object>(
  input: T,
  hint?: { originalException?: unknown },
): T | null {
  const event = input as ErrorEvent;
  const code = (hint?.originalException as { code?: unknown } | null | undefined)?.code;
  if (typeof code !== "string") return scrubErrorEvent(input);
  const tags = (event.tags ?? {}) as Record<string, unknown>;
  return scrubErrorEvent({ ...input, tags: { error_code: code, ...tags } });
}

/** Breadcrumbs record URLs, console output and UI text: never kept. */
export function dropBreadcrumb(): null {
  return null;
}

/**
 * Reads the optional reporting settings. Returns `null` (reporting off) when no
 * DSN is set; throws on a DSN that is not an `https` Sentry DSN with a key.
 */
export function errorReportingConfig(input: {
  dsn: string | undefined;
  environment: string | undefined;
  release: string | undefined;
  fallbackEnvironment: string;
}): ErrorReportingConfig | null {
  const dsn = input.dsn?.trim();
  if (!dsn) return null;
  let url: URL;
  try {
    url = new URL(dsn);
  } catch {
    throw new Error("SENTRY_DSN must be a Sentry DSN URL");
  }
  if (url.protocol !== "https:" || !url.username || url.password || url.pathname.length < 2)
    throw new Error("SENTRY_DSN must be an https Sentry DSN with a public key");
  return {
    dsn,
    environment: input.environment?.trim() || input.fallbackEnvironment,
    release: input.release?.trim() || undefined,
  };
}

/** The origin events are sent to, for a Content-Security-Policy `connect-src`. */
export function errorReportingOrigin(dsn: string): string {
  return new URL(dsn).origin;
}
