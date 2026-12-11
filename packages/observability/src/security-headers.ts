/**
 * Security-header helper (Issue #12).
 *
 * Builds the response header map that mirrors `anchovy/apps/web/next.config.ts`
 * (`getContentSecurityPolicy()` + the static header block) onto the Hono server.
 *
 * This is a pure function with no Hono dependency so it can be unit-tested in
 * isolation and reused by any transport (Hono middleware, tests, tooling).
 *
 * CSP rollout strategy: emit `Content-Security-Policy-Report-Only` first
 * (`cspMode: "report-only"`) so violations can be monitored without breaking
 * the app, then flip to `cspMode: "enforce"` once the report is clean. When a
 * reporting group is supplied, an enforced policy additionally advertises it via
 * the `report-to <group>` directive and — when a URL is also supplied — a
 * `report-uri` fallback directive plus the `Reporting-Endpoints` and legacy
 * `Report-To` headers (Issue #127); the report-only header stays
 * destination-free.
 */

export type CspMode = "enforce" | "report-only";

export type SecurityHeadersOptions = {
  /**
   * Whether the CSP is enforced or only reported. Report-only emits
   * `Content-Security-Policy-Report-Only` instead of `Content-Security-Policy`.
   */
  cspMode: CspMode;
  /**
   * Whether `'unsafe-eval'` is allowed in `script-src`. Defaults to `true`
   * (dev-friendly). Production callers should pass `false`.
   */
  allowDevScriptEval?: boolean;
  /**
   * Whether `'unsafe-inline'` is allowed in `script-src`. Defaults to `true`,
   * which the server needs for its API reference page. The web document has
   * no inline scripts, so its renderer passes `false`.
   */
  allowInlineScripts?: boolean;
  /**
   * Reporting group name (Issue #127). CSP3 defines `report-to` as a *group
   * name token* — not a URL — that browsers look up in the `Report-To`
   * JSON-document header to find the endpoint. When set and `cspMode` is
   * `"enforce"`, `report-to <reportToGroup>` is appended. Ignored for
   * `"report-only"` (legacy browsers fall back to the plain report-only header).
   */
  reportToGroup?: string;
  /**
   * Endpoint URL for the reporting group (Issue #127). The URL never appears in
   * the `report-to` directive (which takes a group token); it is emitted in the
   * `report-uri` fallback directive, `Reporting-Endpoints` and the `Report-To`
   * JSON body. Emitted only when both `reportToGroup` and `reportToUrl` are set
   * and `cspMode` is `"enforce"`.
   */
  reportToUrl?: string;
  /**
   * Extra `connect-src` sources appended after {@link CSP_CONNECT_SRC}. The web
   * document needs the API origin here because the SPA and the server are
   * served from different origins (`VITE_SERVER_URL`).
   */
  additionalConnectSrc?: readonly string[];
  /**
   * Extra `script-src` sources, after `'self'`. The server adds the pinned
   * Scalar bundle for its API reference page (#369). Use exact file URLs.
   */
  additionalScriptSrc?: readonly string[];
};

/**
 * `X-Robots-Tag` on every app and API response (#578). The web app and the
 * API hold private health records behind a sign-in, on Cloud and on every
 * self-hosted instance, so nothing they serve belongs in a search index. The
 * public website (`apps/site`) does not use this builder.
 */
export const ROBOTS_TAG = "noindex, nofollow";

/** Allowlisted third-party origins the app connects to. */
export const CSP_CONNECT_SRC = ["'self'", "api.resend.com", "api.telegram.org"] as const;

/**
 * Builds the full security-header map.
 *
 * The CSP directives are the anchovy set, tightened:
 *
 * - `frame-ancestors 'none'` mirrors `X-Frame-Options: DENY`;
 * - `object-src 'none'` and `base-uri 'self'` close plugin/base-tag vectors;
 * - `'unsafe-eval'` is only present when {@link SecurityHeadersOptions.allowDevScriptEval}
 *   is `true` (default), and should be disabled in production.
 */
export function buildSecurityHeaders({
  cspMode,
  allowDevScriptEval = true,
  allowInlineScripts = true,
  reportToGroup,
  reportToUrl,
  additionalConnectSrc = [],
  additionalScriptSrc = [],
}: SecurityHeadersOptions): Record<string, string> {
  const scriptSrc = [
    "'self'",
    ...additionalScriptSrc,
    ...(allowInlineScripts ? ["'unsafe-inline'"] : []),
    ...(allowDevScriptEval ? ["'unsafe-eval'"] : []),
  ];

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src ${[...CSP_CONNECT_SRC, ...additionalConnectSrc].join(" ")}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ];

  const reportingGroup = cspMode === "enforce" && reportToGroup ? reportToGroup : undefined;

  if (reportingGroup) {
    directives.push(`report-to ${reportingGroup}`);
    // `report-uri` is the CSP2 fallback for browsers without `report-to`
    // support (Firefox); browsers that support `report-to` ignore it.
    if (reportToUrl) {
      directives.push(`report-uri ${reportToUrl}`);
    }
  }

  const cspHeader =
    cspMode === "report-only" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";

  const headers: Record<string, string> = {
    [cspHeader]: directives.join("; "),
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Robots-Tag": ROBOTS_TAG,
  };

  if (reportingGroup && reportToUrl) {
    headers["Report-To"] = JSON.stringify({
      group: reportingGroup,
      max_age: 10886400,
      endpoints: [{ url: reportToUrl }],
    });
    // Reporting API v1 endpoint declaration; `Report-To` above is the legacy
    // (v0) form some browsers still read.
    headers["Reporting-Endpoints"] = `${reportingGroup}="${reportToUrl}"`;
  }

  return headers;
}
