// The capture module must be evaluated before `./env.server.ts`, which loads
// Varlock and injects the `CSP_MODE` schema default. See `./csp-mode-capture`.
import "./csp-mode-capture";
import { Readable } from "node:stream";
import { CSP_REPORT_PATH, createCspReportHandler, resolveCspMode } from "./security-csp-report";
import { pingDatabase } from "@openvalens/api/routers/health";
import { appRouter } from "@openvalens/api/routers/index";
import { ensureActiveOrganization, personalWorkspaceSlug } from "@openvalens/auth/authz/auth-org";
import { createMcpOAuthMetadata } from "@openvalens/auth/mcp-oauth";
import { InMemoryRateLimiter } from "@openvalens/ai/rate-limit";
import { cspViolationEvent } from "@openvalens/db/schema/security";
import {
  correlationMiddleware,
  createStructuredLogger,
  expectedOriginFrom,
  securityHeadersMiddleware,
} from "@openvalens/observability";
import { describeStorageError, LOCAL_DOWNLOAD_PATH_PREFIX } from "@openvalens/storage";
import { handleWebhookUpdate, verifyWebhookSecret } from "@openvalens/telegram";
import {
  describeWearableError,
  isWearableProviderId,
  WearableConnectError,
} from "@openvalens/wearables";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { forwardRpcResponse } from "./rpc-response";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { Hono } from "hono";
import { cors } from "hono/cors";

import {
  UPLOAD_MAX_BODY_BYTES,
  UPLOAD_ROUTE_PATHS,
  bodyLimitMiddleware,
  resolveMaxBodyBytes,
} from "./body-limit";
import { registerBillingWebhookRoute } from "./billing-webhook-route";
import { sampleFrameDir } from "@openvalens/exercise-catalog/sample";
import { registerExerciseCatalogAssetRoute } from "./exercise-catalog-asset-route";
import { scheduleExerciseCatalogBootstrap } from "./services/exercise-catalog-bootstrap";
import { createActivityAnalytics } from "./services/activity-analytics";
import { createContext } from "./context";
import { isDemoUser, DEMO_READ_ONLY_MESSAGE } from "@openvalens/auth/demo";
import { ENV } from "./env.server";
import { SCALAR_CONFIG, SCALAR_SCRIPT_URL } from "./api-reference";
import { aiAppsAllowedOriginHosts, registerAiAppsRoutes } from "./ai-apps-routes";
import { registerBrandIconRoutes } from "./brand-icon-route";
import { registerScaleBridgeRoute } from "./scale-bridge-route";
import { registerHealthRoute } from "./health-route";
import { registerOpenAiAppsChallengeRoute } from "./openai-apps-challenge-route";
import { registerServerMetaRoute } from "./server-meta-route";
import { createDataExportWorker, cleanupExportArtifacts } from "./data-export-worker";
import { openAuthorizedExportArchive } from "./data-export-download";
import {
  aiAppsHttp,
  aiAppsService,
  analyticsService,
  auth,
  db,
  deploymentConfig,
  deploymentInfo,
  getBillingService,
  getExerciseCatalogAssetService,
  mcpOAuthConsent,
  signInOptions,
  storageService,
  telegramClient,
  telegramWebhookSecret,
  wearablesService,
} from "./services";

declare module "hono" {
  interface ContextVariableMap {
    /** Resolved request correlation id, set by `correlationMiddleware()`. */
    correlationId: string;
  }
}

// Issue #9 — single PHI-safe structured logger for the server process.
const logger = createStructuredLogger({ level: "info" });

// Issue #297 — in Cloud, build the billing service (and load Stripe) at boot,
// so a malformed Stripe key or price id stops the server instead of failing
// the first checkout. The error names keys only. Self-host loads nothing.
if (deploymentConfig.mode === "cloud") {
  getBillingService().catch((error: unknown) => {
    logger.error("billing.config.invalid", { error });
    process.exit(1);
  });
}

// Issue #127 — process-local violation-sink limiter keyed by
// `(correlationId, origin)`. Browsers retry aggressively; the first 60/min per
// key are still recorded. TODO(#127-rate-limit): swap for Redis when the sink
// is multi-replica.
const recordActivity = createActivityAnalytics(analyticsService);
const cspReportRateLimiter = new InMemoryRateLimiter({ limitPerMinute: 60 });

/**
 * Reads the correlation id off an oRPC interceptor's request context without
 * depending on the handler's generic context type.
 */
function correlationIdFrom(context: unknown): string | undefined {
  if (context && typeof context === "object" && "correlationId" in context) {
    const value = (context as { correlationId?: unknown }).correlationId;
    return typeof value === "string" ? value : undefined;
  }
  return undefined;
}

const app = new Hono();

// Private subject export worker: one bounded in-process worker, fenced by DB lease.
const dataExportWorker = createDataExportWorker({
  db,
  storage: storageService,
  directory: ENV.DATA_EXPORT_DIR,
  logger,
});
void cleanupExportArtifacts(ENV.DATA_EXPORT_DIR, db).catch((error: unknown) => {
  logger.error("data_export.cleanup.failed", { error });
});
dataExportWorker.start();
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    void dataExportWorker.stop().finally(() => process.exit(0));
  });
}

// Issue #439 — connected AI apps keep a light per-call usage record for 90
// days. Purged at boot and every six hours; process-local and idempotent, so
// several replicas purging at once is harmless.
if (aiAppsService) {
  const service = aiAppsService;
  const purgeAiAppCalls = () =>
    void service.purgeExpiredCalls().catch((error: unknown) => {
      logger.error("ai_apps.call_purge.failed", { error });
    });
  purgeAiAppCalls();
  setInterval(purgeAiAppCalls, 6 * 60 * 60 * 1000).unref();
  // Issue #439 (M1b) — dynamically registered OAuth clients that never
  // completed a grant are deleted once 24 hours old; checked hourly.
  const purgeOAuthClients = () =>
    void service.purgeAbandonedOAuthClients().catch((error: unknown) => {
      logger.error("ai_apps.oauth_client_purge.failed", { error });
    });
  purgeOAuthClients();
  setInterval(purgeOAuthClients, 60 * 60 * 1000).unref();
}

// Issue #9 — resolve the correlation id before anything else so the CORS
// response, every downstream log line and the oRPC context share one id.
app.use(correlationMiddleware());

// Issue #12 — security headers + CSP on every response. Mounted before the
// routes so the headers are applied to success, error, root and oRPC
// responses. Issue #127 — `resolveCspMode` makes production default to
// `enforce` while an explicit `CSP_MODE` still wins; an invalid value fails
// startup in the schema instead of silently falling back. `'unsafe-eval'` is
// added only when `NODE_ENV=development` — never in production or test.
app.use(
  securityHeadersMiddleware({
    cspMode: resolveCspMode(ENV.NODE_ENV, ENV.CSP_MODE),
    allowDevScriptEval: ENV.NODE_ENV === "development",
    reportToGroup: "csp-endpoint",
    reportToUrl: CSP_REPORT_PATH,
    additionalScriptSrc: [SCALAR_SCRIPT_URL],
  }),
);

// Issue #126 — request-body size limit. Mounted after the correlation-id
// middleware (so rejections can carry an id), before CORS and every route
// handler, so oversized bodies are rejected before oRPC's parser, the
// Better Auth catch-all, the Telegram webhook or any future handler sees
// them. `API_MAX_BODY_BYTES` is schema-validated and falls back to
// `DEFAULT_MAX_BODY_BYTES` (1 MiB) when the value is missing or invalid.
// The photo upload procedures (`UPLOAD_ROUTE_PATHS`) alone get the larger
// `UPLOAD_MAX_BODY_BYTES` cap (10 MiB photo + framing).
app.use(
  bodyLimitMiddleware({
    maxBytes: resolveMaxBodyBytes(ENV.API_MAX_BODY_BYTES),
    logger,
    routeLimits: { paths: UPLOAD_ROUTE_PATHS, maxBytes: UPLOAD_MAX_BODY_BYTES },
  }),
);

// Structured request log — one JSON line per request, always tagged with the
// correlation id. Replaces the plain-text `hono/logger` output so no server
// log line is emitted without a correlation id.
app.use("/*", async (c, next) => {
  const startedAt = performance.now();
  await next();
  logger.info("http.request.completed", {
    correlationId: c.get("correlationId"),
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    durationMs: Math.round(performance.now() - startedAt),
  });
});

app.use(
  "/*",
  cors({
    origin: ENV.CORS_ORIGIN,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "x-correlation-id", "x-request-id"],
    credentials: true,
  }),
);

// Issue #127 — CSP violation sink. Mounted after the security headers so the
// 204/4xx/5xx responses carry them, after the correlation middleware so every
// log line and the persisted row share one id, and after CORS so cross-origin
// Reporting API uploads (mode "cors") from the web document are accepted.
app.use("/*", async (c, next) => {
  const path = c.req.path;
  if (
    c.req.method === "GET" &&
    (path === "/.well-known/openvalens" ||
      path === "/.well-known/openai-apps-challenge" ||
      path.startsWith("/api/brand/") ||
      path.startsWith("/api/exercise-assets/"))
  )
    return next();
  if (path.startsWith("/rpc/") || path.startsWith("/api-reference/")) return next();
  if (path.startsWith("/api/auth/") && path !== "/api/auth/ensure-active-organization")
    return next();
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (session?.user && (await isDemoUser(db, session.user.id)))
    return c.json({ code: "DEMO_READ_ONLY", message: DEMO_READ_ONLY_MESSAGE }, 403);
  return next();
});

app.post(
  CSP_REPORT_PATH,
  createCspReportHandler({
    logger,
    expectedOrigin: expectedOriginFrom(ENV.CORS_ORIGIN),
    cspMode: resolveCspMode(ENV.NODE_ENV, ENV.CSP_MODE),
    rateLimiter: cspReportRateLimiter,
    insert: async (rows) => {
      await db.insert(cspViolationEvent).values(rows);
    },
  }),
);

// Issue #6 — Personal-workspace bootstrap. Mounted BEFORE the Better Auth
// catch-all so Hono matches it first.
app.post("/api/auth/ensure-active-organization", async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const user = session?.user;

  if (!user || typeof user.id !== "string") {
    return c.json({ error: "UNAUTHENTICATED" }, 401);
  }

  const result = await ensureActiveOrganization(user.id, db);

  if (result.created) {
    // Set the new organization as the user's active org so subsequent
    // Better Auth calls (which read session.activeOrganizationId) resolve
    // to it.
    try {
      await auth.api.setActiveOrganization({
        headers: c.req.raw.headers,
        body: { organizationId: result.organizationId },
      });
    } catch (error) {
      // Issue #9 — PHI-safe: the logger serializes the error to
      // `{ name, code? }` and drops any blocked field values.
      logger.error("auth.ensure-active-organization.set-active-failed", {
        correlationId: c.get("correlationId"),
        userId: user.id,
        organizationId: result.organizationId,
        error,
      });
    }

    logger.info("auth.organization.auto-created", {
      correlationId: c.get("correlationId"),
      userId: user.id,
      organizationId: result.organizationId,
      slug: personalWorkspaceSlug(user.id),
      role: result.role,
    });
  }

  return c.json(result);
});

app.on(["POST", "GET"], "/api/auth/*", async (c) => auth.handler(c.req.raw));

registerScaleBridgeRoute(app, {
  db,
  canWrite: async (owner) => {
    if (deploymentConfig.mode !== "cloud") return true;
    const billing = await getBillingService();
    return billing !== null && (await billing.resolveAccess(owner)).level === "full";
  },
});

// Issue #14 — Telegram webhook. Plain Hono (NOT oRPC): Telegram is the caller,
// so the `X-Telegram-Bot-Api-Secret-Token` header is the auth (no session
// cookie / CSRF). Registered after `securityHeadersMiddleware` and the request
// logger so those still apply to the 200/401 responses, and before the oRPC
// catch-all so it is matched first.
app.post("/api/integrations/telegram/webhook", async (c) => {
  const correlationId = c.get("correlationId");

  if (!verifyWebhookSecret(c.req.raw.headers, telegramWebhookSecret())) {
    logger.warn("telegram.webhook.rejected", { correlationId, reason: "WEBHOOK_AUTH_FAILED" });
    return c.json({ error: "WEBHOOK_AUTH_FAILED" }, 401);
  }

  let rawUpdate: unknown;
  try {
    rawUpdate = await c.req.json();
  } catch {
    logger.warn("telegram.webhook.rejected", { correlationId, reason: "INVALID_JSON" });
    return c.json({ status: "unknown" }, 200);
  }

  const result = await handleWebhookUpdate({
    db,
    client: telegramClient,
    rawUpdate,
    logger,
    correlationId,
    ...(deploymentConfig.mode === "cloud"
      ? {
          canWriteWorkspace: async ({
            userId,
            organizationId,
          }: {
            userId: string;
            organizationId: string;
          }) => {
            try {
              const billing = await getBillingService();
              if (!billing) return false;
              return (await billing.resolveAccess({ userId, organizationId })).level === "full";
            } catch {
              return false;
            }
          },
        }
      : {}),
  });

  return c.json(result, 200);
});

// Issue #62 — signed object download route for local-disk storage. Plain Hono
// (NOT oRPC): the HMAC signature + expiry minted by `storage.downloadUrl` (after
// the session, tenant and RBAC checks) is the authorization, so the URL works
// in an <img> or download link for its few minutes of life. Forged, altered or
// expired URLs get 403 without a database lookup. Responses are `no-store`,
// `attachment`, `nosniff` and sandboxed. Only value-free outcomes are logged.
app.get(`${LOCAL_DOWNLOAD_PATH_PREFIX}:objectId`, async (c) => {
  const correlationId = c.get("correlationId");
  if (!storageService) return c.json({ error: "STORAGE_UNAVAILABLE" }, 503);
  try {
    const response = await storageService.serveSignedDownload(new URL(c.req.url));
    if (!response.ok) {
      logger.warn("storage.download.rejected", { correlationId, status: response.status });
    }
    return response;
  } catch (error) {
    logger.error("storage.download.failed", { correlationId, ...describeStorageError(error) });
    return c.json({ error: "INTERNAL" }, 500);
  }
});

app.get("/api/data-rights/exports/:jobId/download", async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const archive = await openAuthorizedExportArchive({
    db,
    directory: ENV.DATA_EXPORT_DIR,
    jobId: c.req.param("jobId"),
    userId: session?.user?.id,
    impersonatedBy: session?.session?.impersonatedBy,
  });
  if (!archive) return c.json({ error: "NOT_FOUND" }, 404);
  return new Response(Readable.toWeb(archive.body) as ReadableStream, {
    headers: {
      "content-type": "application/zip",
      "content-length": String(archive.size),
      "content-disposition": 'attachment; filename="openvalens-complete-export.zip"',
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
});

// Public media route consumes only the dedicated global manifest capability.
// Its opt-in registration does not modify the app's shared middleware stack.
registerExerciseCatalogAssetRoute(app, {
  enabled: true,
  getService: getExerciseCatalogAssetService,
});

// Issue #400 — the exercise catalog and its images import once, automatically,
// on every new server (Cloud and self-hosted); finished steps never repeat.
scheduleExerciseCatalogBootstrap({
  db,
  getAssets: getExerciseCatalogAssetService,
  logger,
  sampleFrameDir: sampleFrameDir(),
});

// Issue #295 — public server check the mobile app reads before connecting.
// Issue #294 — mode and sign-up come from the validated `DEPLOYMENT_MODE`.
registerServerMetaRoute(app, { signInOptions, profile: () => deploymentInfo });

// Issue #439 — MCP server (`/api/mcp`) and REST tool API (`/api/v1/tools`),
// mounted only when `MCP_ENABLED` is on. Bearer personal keys, plus (M1b)
// OAuth access tokens on `/api/mcp` and the RFC 9728 / RFC 8414 well-known
// documents when OAuth is on.
registerAiAppsRoutes(app, {
  http: aiAppsHttp,
  allowedOriginHosts: aiAppsAllowedOriginHosts([ENV.CORS_ORIGIN, ENV.BETTER_AUTH_URL]),
  oauth: mcpOAuthConsent ? createMcpOAuthMetadata(auth) : null,
});

// Issue #591 — the app icon the MCP server's `serverInfo.icons` point at, and
// OpenAI's domain check for the ChatGPT app (404 unless OPENAI_APPS_CHALLENGE
// is set). Public, mounted whether or not connected AI apps are on.
registerBrandIconRoutes(app);
registerOpenAiAppsChallengeRoute(app, { token: () => ENV.OPENAI_APPS_CHALLENGE });

// Issue #308 — GET liveness with a database ping, for uptime monitors.
registerHealthRoute(app, { pingDatabase: () => pingDatabase(db) });

// Issue #297 — Stripe webhook (Cloud only). Registered before the oRPC
// catch-all; reads the raw body for signature verification.
registerBillingWebhookRoute(app, {
  enabled: deploymentConfig.mode === "cloud",
  getService: getBillingService,
  logger,
});

// Issue #60 — cloud wearable OAuth callback. Plain Hono (NOT oRPC): the
// browser arrives here from the vendor with the one-time `code` and the
// `state` this server stored for the signed-in person. The callback is the
// only place a grant is bound to a session, so it checks the session and
// hands the code to the service, then returns the browser to the web app.
// Registered before the oRPC catch-all below so it is matched first.
app.get("/api/integrations/wearables/:provider/callback", async (c) => {
  const provider = c.req.param("provider");
  if (!wearablesService || !isWearableProviderId(provider))
    return c.json({ error: "NOT_FOUND" }, 404);

  let origin: string | undefined;
  try {
    origin = new URL(ENV.CORS_ORIGIN).origin;
  } catch {
    origin = undefined;
  }
  const back = (status: string) =>
    origin
      ? c.redirect(`${origin}/settings/devices?provider=${provider}&status=${status}`, 302)
      : c.json({ provider, status }, 200);

  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const userId = session?.user?.id;
  const code = c.req.query("code");
  const state = c.req.query("state");
  if (!userId) return back("unauthenticated");
  if (c.req.query("error") || !code || !state) return back("denied");
  try {
    await wearablesService.completeConnect({ provider, state, code, sessionUserId: userId });
  } catch (error) {
    logger.warn("wearables.callback.failed", {
      correlationId: c.get("correlationId"),
      provider,
      reason: error instanceof WearableConnectError ? error.code : "provider_failed",
    });
    return back("failed");
  }
  logger.info("wearables.callback.completed", { correlationId: c.get("correlationId"), provider });
  return back("connected");
});

// Issue #60 — cloud wearable vendor webhooks. The vendor is the caller, so
// its request signature is the auth (no session). The service verifies it and
// does only fast database work before this answers; the queued syncs run
// afterwards so the vendor gets its 2xx promptly (WHOOP expects ~1 s).
app.post("/api/integrations/wearables/:provider/webhook", async (c) => {
  const provider = c.req.param("provider");
  if (!wearablesService || !isWearableProviderId(provider))
    return c.json({ error: "NOT_FOUND" }, 404);
  const rawBody = await c.req.text();
  const result = await wearablesService.handleWebhook(provider, {
    headers: c.req.raw.headers,
    rawBody,
  });
  if (result.status !== 200) return c.json({ status: "rejected" }, result.status);
  if (result.events > 0)
    void wearablesService.runDueSyncs().catch((error) => {
      logger.error("wearables.webhook.sync.failed", {
        correlationId: c.get("correlationId"),
        provider,
        ...describeWearableError(error),
      });
    });
  return c.json({ status: "ok" }, 200);
});

export const apiHandler = new OpenAPIHandler(appRouter, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
      docsScriptUrl: SCALAR_SCRIPT_URL,
      docsConfig: { ...SCALAR_CONFIG },
    }),
  ],
  interceptors: [
    onError((error, options) => {
      logger.error("orpc.request.failed", {
        correlationId: correlationIdFrom(options.context),
        error,
      });
    }),
  ],
});

export const rpcHandler = new RPCHandler(appRouter, {
  interceptors: [
    onError((error, options) => {
      logger.error("orpc.request.failed", {
        correlationId: correlationIdFrom(options.context),
        error,
      });
    }),
  ],
});

app.use("/*", async (c, next) => {
  const context = await createContext({ context: c });
  if (context.session?.user) {
    recordActivity({
      userId: context.session.user.id,
      accountCreatedAt: new Date(context.session.user.createdAt),
      excluded: Boolean(context.isDemo || context.session.session.impersonatedBy),
      userAgent: c.req.header("user-agent"),
    });
  }

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context: context,
  });

  if (rpcResult.matched) {
    return forwardRpcResponse(c, rpcResult.response);
  }

  const apiResult = await apiHandler.handle(c.req.raw, {
    prefix: "/api-reference",
    context: context,
  });

  if (apiResult.matched) {
    return forwardRpcResponse(c, apiResult.response);
  }

  await next();
});

app.get("/", (c) => {
  return c.text("OK");
});

/**
 * Bun closes a request that is quiet for 10 seconds by default. A large health
 * import, a cron run or a slow AI reply can take longer than that.
 */
const IDLE_TIMEOUT_SECONDS = 120;

export default Object.assign(app, { idleTimeout: IDLE_TIMEOUT_SECONDS });
