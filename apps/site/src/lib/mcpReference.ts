/**
 * The public MCP reference (`/ai-apps/mcp`, #587): every fact on that page
 * comes from the server's code. The tools and scopes are the generated catalog
 * `docs/reference/mcp-tools.json` (`bun run mcp:catalog`, from the tool
 * registry); the limits and token lifetimes are the constants the server uses.
 * `scripts/docs-pages.test.ts` fails when the built page and the catalog
 * disagree, and when a constant copied here (marked below) drifts.
 */
import catalog from "../../../../docs/reference/mcp-tools.json";
import {
  MCP_OAUTH_ACCESS_TOKEN_TTL_SECONDS,
  MCP_OAUTH_REFRESH_TOKEN_TTL_SECONDS,
} from "../../../../packages/auth/src/mcp-oauth/tokens";
import {
  DEFAULT_MCP_RATE_LIMIT_PER_GRANT,
  DEFAULT_MCP_RATE_LIMIT_PER_MEMBER,
  DEFAULT_MCP_WRITE_ENTRIES_PER_CALL,
  DEFAULT_MCP_WRITE_ENTRIES_PER_DAY,
  MCP_ENDPOINT_PATH,
} from "../../../../packages/mcp/src/config";
import {
  DEFAULT_PERSONAL_KEY_EXPIRY_DAYS,
  MAX_ACTIVE_PERSONAL_KEYS,
  PERSONAL_KEY_EXPIRY_DAYS,
  PERSONAL_KEY_PREFIX,
} from "../../../../packages/mcp/src/keys";
import { APP_URL } from "./site";

export const MCP_CATALOG_FILE = "docs/reference/mcp-tools.json";

export type McpTool = {
  name: string;
  title: string;
  description: string;
  access: "read" | "write";
  writeKind?: "add" | "delete";
  scope: string;
};

export type McpScope = { scope: string; kind: string; tools: string[] };

export const MCP_TOOLS: readonly McpTool[] = catalog.tools as McpTool[];
export const MCP_SCOPES: readonly McpScope[] = catalog.scopes;
export const MCP_SERVER = catalog.server;

/** OpenValens Cloud's MCP endpoint (also the MCP Registry remote in `server.json`). */
export const CLOUD_MCP_URL = `${APP_URL}${MCP_ENDPOINT_PATH}`;
export const SELF_HOSTED_MCP_URL = `https://<your server>${MCP_ENDPOINT_PATH}`;

/**
 * What the consent screen calls each scope
 * (`apps/web/src/components/oauth-consent-view.tsx`,
 * `packages/api/src/presenters/ai-apps.ts`). The test fails when the catalog
 * has a scope without a name here.
 */
export const SCOPE_LABELS: Readonly<Record<string, string>> = {
  "records:read": "Your records",
  "nutrition:read": "Nutrition",
  "private_body:read": "Private body measurements",
  "notes:read": "Notes",
  "trackers:read": "Custom trackers",
  "pain:read": "Pain log",
  "water:write": "Add water",
  "body:write": "Add weight and body composition",
  "vitals:write": "Add vitals",
  "supplements:write": "Add supplements taken",
  "workouts:write": "Add workouts",
  "sleep:write": "Add sleep",
  "trackers:write": "Add to custom trackers",
  "pain:write": "Add to pain log",
  "food:write": "Suggest meals",
  "labs:write": "Suggest lab results",
};

/** How the page labels a tool's access: read, add or delete. */
export function accessLabel(tool: McpTool): string {
  if (tool.access === "read") return "Read";
  return tool.writeKind === "delete" ? "Write (delete)" : "Write (add)";
}

const days = (seconds: number) => Math.round(seconds / 86_400);

export const MCP_LIMITS = {
  perGrantPerMinute: DEFAULT_MCP_RATE_LIMIT_PER_GRANT,
  perMemberPerMinute: DEFAULT_MCP_RATE_LIMIT_PER_MEMBER,
  writeEntriesPerCall: DEFAULT_MCP_WRITE_ENTRIES_PER_CALL,
  writeEntriesPerDay: DEFAULT_MCP_WRITE_ENTRIES_PER_DAY,
  accessTokenMinutes: Math.round(MCP_OAUTH_ACCESS_TOKEN_TTL_SECONDS / 60),
  refreshTokenDays: days(MCP_OAUTH_REFRESH_TOKEN_TTL_SECONDS),
  keyPrefix: PERSONAL_KEY_PREFIX,
  keyExpiryDays: PERSONAL_KEY_EXPIRY_DAYS,
  defaultKeyExpiryDays: DEFAULT_PERSONAL_KEY_EXPIRY_DAYS,
  maxActiveKeys: MAX_ACTIVE_PERSONAL_KEYS,
  // Copied from code that cannot be imported here; the test reads the source.
  /** `packages/auth/src/mcp-oauth/plugin.ts`: `register: { window: 60, max: 5 }`, per IP. */
  registrationsPerMinute: 5,
  /** `packages/auth/src/mcp-oauth/plugin.ts`: `authorize: { window: 60, max: 30 }`, per IP. */
  authorizePerMinute: 30,
  /** `packages/mcp/src/grants.ts`: `ABANDONED_OAUTH_CLIENT_HOURS`. */
  abandonedClientHours: 24,
  /** `packages/mcp/src/grants.ts`: `AI_APP_CALL_RETENTION_DAYS`. */
  usageRecordDays: 90,
  /** Range reads cover at most this many days (`docs/ai-apps.md`, `packages/mcp/src/tools.ts`). */
  maxRangeDays: 365,
} as const;
