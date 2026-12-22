#!/usr/bin/env bun
/**
 * Checks the ChatGPT app package (`integrations/chatgpt-app`) the way OpenAI's
 * upload and review read it (#591, #592). Ported from Wonder Money's
 * `apps/api/scripts/chatgpt-plugin.ts`.
 *
 *   bun run chatgpt-app:check            # what CI runs (scripts/chatgpt-app.test.ts)
 *   bun run chatgpt-app:check -- --urls  # also fetches every URL it names
 *
 * - `plugin.json` and `mcp.json` against the Agent Plugins 1.0.0 shapes
 *   (https://agent-plugins.org/schemas/1.0.0/), written out below in Zod so the
 *   check needs no schema validator. The MCP schema closes each server object,
 *   while OpenAI documents its authentication under the server's own
 *   `extensions["com.openai"]`, so that one member is checked by the OpenAI
 *   rules instead.
 * - OpenAI's submission limits (developers.openai.com/plugins/deploy/submission):
 *   text lengths, https listing URLs, at most three default prompts of 128
 *   characters, brand colours with 2:1 contrast against white and #212121,
 *   square PNG icons of 48 to 4096 pixels and at most 5 MiB, exactly five
 *   positive and three negative review cases, and none of the fields the
 *   upload rejects (credentials, reviewer instructions, app references, hooks,
 *   a client secret, server headers).
 * - The review cases name real tools (`MCP_TOOLS`), the server asks only for
 *   scopes the authorization server grants, and the listing keeps the site's
 *   wording rules.
 *
 * With `--urls` it also fetches every listing URL (each must answer 200 itself,
 * not redirect) and checks that the MCP endpoint asks for OAuth and serves its
 * protected resource metadata. That needs the network, so CI leaves it out.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { z } from "zod";

import { ALLOWED_PHRASES, BANNED_TERMS } from "../apps/site/scripts/wording-rules";
import { GRANTABLE_SCOPES } from "../packages/mcp/src/scopes";
import { MCP_TOOLS } from "../packages/mcp/src/tools";

export const APP_ROOT = join(import.meta.dir, "..", "integrations", "chatgpt-app");

/**
 * The categories the upload accepts (`plugin_category_unknown`,
 * developers.openai.com/plugins/deploy/submission-errors). Anything else fails
 * with "Select a valid category."; an omitted category means `Other`.
 */
export const PLUGIN_CATEGORIES = [
  "Productivity",
  "Creativity",
  "Developer Tools",
  "Business & Operations",
  "Data & Analytics",
  "Communication",
  "Education & Research",
  "Security",
  "Finance",
  "Healthcare",
  "Travel",
  "Entertainment",
  "Other",
] as const;

/** OAuth scopes the authorization server grants: the grant scopes plus refresh tokens. */
const KNOWN_SCOPES = new Set<string>([...GRANTABLE_SCOPES, "offline_access"]);

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const objectAt = (value: unknown): Json => (isObject(value) ? value : {});

// Agent Plugins 1.0.0, plugin.schema.json.
const pluginSchema = z.strictObject({
  $schema: z.literal("https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"),
  name: z
    .string()
    .min(1)
    .max(64)
    .regex(/^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/),
  version: z.string().optional(),
  description: z.string().optional(),
  author: z
    .strictObject({
      name: z.string().optional(),
      email: z.string().optional(),
      url: z.string().optional(),
    })
    .optional(),
  homepage: z.string().optional(),
  repository: z.string().optional(),
  license: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  extensions: z.record(z.string(), z.looseObject({})).optional(),
});

// Agent Plugins 1.0.0, mcp.schema.json (remote servers only: a public
// submission needs one).
const headersSchema = z.record(z.string(), z.string());
const mcpSchema = z.strictObject({
  $schema: z.literal("https://agent-plugins.org/schemas/1.0.0/mcp.schema.json"),
  mcpServers: z.record(
    z.string(),
    z.strictObject({
      type: z.enum(["streamable-http", "sse"]),
      url: z.string().min(1),
      headers: headersSchema.optional(),
    }),
  ),
});

const SUBMISSION_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const HEX = /^#[0-9A-Fa-f]{6}$/;

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Width and height of a PNG, from its IHDR chunk. */
function pngSize(file: string): { width: number; height: number } | null {
  const bytes = readFileSync(file);
  if (bytes.toString("latin1", 1, 4) !== "PNG" || bytes.toString("latin1", 12, 16) !== "IHDR")
    return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/** Every problem OpenAI's upload or review would find; empty when the package is ready. */
export function checkChatGptApp(root = APP_ROOT): string[] {
  const problems: string[] = [];
  const fail = (where: string, message: string) => problems.push(`${where}: ${message}`);
  const readJson = (name: string): Json => JSON.parse(readFileSync(join(root, name), "utf8"));

  const plugin = readJson("plugin.json");
  const mcp = readJson("mcp.json");

  // -- Shapes -------------------------------------------------------------
  const pluginShape = pluginSchema.safeParse(plugin);
  if (!pluginShape.success)
    for (const issue of pluginShape.error.issues)
      fail("plugin.json", `schema: /${issue.path.join("/")} ${issue.message}`);
  const portableMcp = structuredClone(mcp);
  for (const server of Object.values(objectAt(portableMcp.mcpServers)))
    if (isObject(server)) delete server.extensions;
  const mcpShape = mcpSchema.safeParse(portableMcp);
  if (!mcpShape.success)
    for (const issue of mcpShape.error.issues)
      fail("mcp.json", `schema: /${issue.path.join("/")} ${issue.message}`);

  // -- Fields the upload rejects, anywhere --------------------------------
  const REJECTED_KEYS = new Set(["clientSecret", "reviewer_instructions", "test_credentials"]);
  const findRejected = (file: string, value: unknown, path: string): void => {
    if (Array.isArray(value))
      value.forEach((item, index) => findRejected(file, item, `${path}[${index}]`));
    if (!isObject(value)) return;
    for (const [key, child] of Object.entries(value)) {
      if (REJECTED_KEYS.has(key))
        fail(file, `${path}.${key} is rejected by the upload; enter it in the dashboard instead`);
      findRejected(file, child, `${path}.${key}`);
    }
  };
  findRejected("plugin.json", plugin, "");
  findRejected("mcp.json", mcp, "");

  // -- Identity -----------------------------------------------------------
  const text = (where: string, value: unknown, max: number, required = true) => {
    if (value === undefined && !required) return undefined;
    if (typeof value !== "string" || value.trim() === "") {
      fail(where, "must be a non-empty string");
      return undefined;
    }
    if (value.length > max) fail(where, `is ${value.length} characters; at most ${max}`);
    return value;
  };
  const httpsUrl = (where: string, value: unknown, max: number, required = true) => {
    const url = text(where, value, max, required);
    if (url === undefined) return;
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      fail(where, `${url} is not a URL`);
      return;
    }
    if (parsed.protocol !== "https:") fail(where, `${url} must be https`);
    if (parsed.username || parsed.password) fail(where, `${url} must not embed credentials`);
  };

  const name = text("plugin.json name", plugin.name, 64);
  if (name !== undefined && !SUBMISSION_NAME.test(name))
    fail("plugin.json name", "use lowercase letters, numbers and single hyphens");
  const version = text("plugin.json version", plugin.version, 64);
  if (version !== undefined && !SEMVER.test(version))
    fail("plugin.json version", `${version} is not a semantic version`);
  text("plugin.json description", plugin.description, 4000, false);
  const author = objectAt(plugin.author);
  text("plugin.json author.name", author.name, 120);
  text("plugin.json author.email", author.email, 320, false);
  httpsUrl("plugin.json author.url", author.url, 2048, false);
  httpsUrl("plugin.json homepage", plugin.homepage, 2048, false);
  httpsUrl("plugin.json repository", plugin.repository, 2048, false);
  if (Array.isArray(plugin.keywords) && plugin.keywords.length > 25)
    fail("plugin.json keywords", `${plugin.keywords.length} keywords; at most 25`);

  const openai = objectAt(objectAt(plugin.extensions)["com.openai"]);
  for (const key of ["apps", "hooks"])
    if (key in openai)
      fail(
        `plugin.json extensions.com.openai.${key}`,
        "packages with app references or lifecycle hooks cannot be submitted",
      );

  // -- Listing ------------------------------------------------------------
  const ui = objectAt(openai.interface);
  const at = (field: string) => `plugin.json interface.${field}`;
  text(at("displayName"), ui.displayName, 30);
  text(at("shortDescription"), ui.shortDescription, 30);
  text(at("longDescription"), ui.longDescription, 4000);
  text(at("developerName"), ui.developerName, 80);
  const category = text(at("category"), ui.category, 80, false);
  if (category !== undefined && !(PLUGIN_CATEGORIES as readonly string[]).includes(category))
    fail(at("category"), `${category} is not one of ${PLUGIN_CATEGORIES.join(", ")}`);
  for (const field of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"])
    httpsUrl(at(field), ui[field], 1024);

  const prompts = typeof ui.defaultPrompt === "string" ? [ui.defaultPrompt] : ui.defaultPrompt;
  if (prompts !== undefined) {
    if (!Array.isArray(prompts)) fail(at("defaultPrompt"), "must be a string or an array");
    else {
      if (prompts.length > 3) fail(at("defaultPrompt"), `${prompts.length} prompts; at most 3`);
      if (new Set(prompts).size !== prompts.length)
        fail(at("defaultPrompt"), "prompts must be unique");
      prompts.forEach((prompt, index) => {
        const value = text(`${at("defaultPrompt")}[${index}]`, prompt, 128);
        if (value?.includes("@")) fail(`${at("defaultPrompt")}[${index}]`, "leave out @mentions");
      });
    }
  }

  // The listing is public copy: the site's wording rules apply (#445).
  for (const field of ["shortDescription", "longDescription"]) {
    let scanned = typeof ui[field] === "string" ? (ui[field] as string) : "";
    for (const phrase of ALLOWED_PHRASES) scanned = scanned.replace(phrase, " ");
    for (const term of BANNED_TERMS)
      if (term.test(scanned)) fail(at(field), `uses a banned term (${String(term)})`);
  }

  for (const [field, background] of [
    ["brandColor", "#FFFFFF"],
    ["brandColorDark", "#212121"],
  ] as const) {
    const color = ui[field];
    if (color === undefined) continue;
    if (typeof color !== "string" || !HEX.test(color)) {
      fail(at(field), "must be #RRGGBB");
      continue;
    }
    const ratio = contrast(color, background);
    if (ratio < 2)
      fail(at(field), `${color} has ${ratio.toFixed(2)}:1 contrast on ${background}; at least 2:1`);
  }

  for (const field of ["logo", "composerIcon", "logoDark", "composerIconDark"]) {
    const value = ui[field];
    if (value === undefined) {
      if (field === "logo" || field === "composerIcon") fail(at(field), "is required");
      continue;
    }
    if (typeof value !== "string" || !value.startsWith("./")) {
      fail(at(field), "must be a ./-prefixed path relative to the package root");
      continue;
    }
    const file = resolve(root, value);
    if (!file.startsWith(resolve(root) + sep) || !existsSync(file)) {
      fail(at(field), `${value} is not a file in the package`);
      continue;
    }
    if (!file.endsWith(".png")) fail(at(field), `${value}: use a PNG (this check reads its size)`);
    if (statSync(file).size > 5 * 1024 * 1024) fail(at(field), `${value} is over 5 MiB`);
    const size = pngSize(file);
    if (!size) fail(at(field), `${value}: could not read its size`);
    else if (size.width !== size.height || size.width < 48 || size.width > 4096)
      fail(at(field), `${value} is ${size.width}x${size.height}; square, 48 to 4096 pixels`);
  }

  // -- Review cases -------------------------------------------------------
  const tools = new Set(MCP_TOOLS.map((tool) => tool.name));
  const cases = objectAt(objectAt(openai.review).test_cases);
  const positive = Array.isArray(cases.positive) ? cases.positive : [];
  const negative = Array.isArray(cases.negative) ? cases.negative : [];
  if (positive.length !== 5)
    fail("plugin.json review.test_cases.positive", `${positive.length} cases; exactly 5`);
  if (negative.length !== 3)
    fail("plugin.json review.test_cases.negative", `${negative.length} cases; exactly 3`);
  positive.forEach((testCase: unknown, index) => {
    const where = `plugin.json review.test_cases.positive[${index}]`;
    const entry = objectAt(testCase);
    text(`${where}.description`, entry.description, 4000);
    text(`${where}.prompt`, entry.prompt, 4000);
    text(`${where}.expected_behavior`, entry.expected_behavior, 4000);
    const triggered = text(`${where}.tools_triggered`, entry.tools_triggered, 4000);
    for (const tool of triggered?.split(",").map((part) => part.trim()) ?? [])
      if (!tools.has(tool)) fail(`${where}.tools_triggered`, `${tool} is not an MCP tool`);
  });
  negative.forEach((testCase: unknown, index) => {
    const where = `plugin.json review.test_cases.negative[${index}]`;
    const entry = objectAt(testCase);
    text(`${where}.description`, entry.description, 4000);
    text(`${where}.prompt`, entry.prompt, 4000);
  });

  // -- MCP server ---------------------------------------------------------
  const servers = Object.entries(objectAt(mcp.mcpServers));
  if (servers.length !== 1)
    fail("mcp.json mcpServers", `${servers.length} servers; review cases need exactly one`);
  for (const [serverName, value] of servers) {
    const where = `mcp.json mcpServers.${serverName}`;
    const server = objectAt(value);
    if (server.type !== "streamable-http")
      fail(`${where}.type`, "public submission needs a remote streamable-http server");
    httpsUrl(`${where}.url`, server.url, 2048);
    if (Object.keys(objectAt(server.headers)).length > 0)
      fail(`${where}.headers`, "public submission rejects non-empty server headers");
    const auth = objectAt(objectAt(objectAt(server.extensions)["com.openai"]).auth);
    if (auth.type !== "oauth") fail(`${where} auth.type`, "the MCP server needs OAuth (`oauth`)");
    // The upload refuses OAuth without both endpoints ("Declare both
    // authorizationUrl and tokenUrl"), even for a cimd client.
    for (const field of ["authorizationUrl", "tokenUrl"])
      httpsUrl(`${where} auth.${field}`, auth[field], 2048);
    const client = objectAt(auth.client);
    if (client.mode !== "cimd" && client.mode !== "dcr")
      fail(
        `${where} auth.client.mode`,
        "the server takes `dcr` (what ChatGPT uses, see the README) or `cimd` clients",
      );
    if (client.mode === "cimd" && Object.keys(client).length !== 1)
      fail(`${where} auth.client`, "a cimd client carries only `mode`");
    for (const field of ["baseScopes", "defaultScopes"]) {
      const scopes = auth[field];
      if (scopes === undefined) continue;
      if (!Array.isArray(scopes)) fail(`${where} auth.${field}`, "must be an array");
      else
        for (const scope of scopes)
          if (!KNOWN_SCOPES.has(String(scope)))
            fail(`${where} auth.${field}`, `${String(scope)} is not a scope the server grants`);
    }
  }

  return problems;
}

/** Fetches every listing URL and the MCP server's OAuth challenge. Needs the network. */
async function checkUrls(root: string): Promise<string[]> {
  const problems: string[] = [];
  const plugin = JSON.parse(readFileSync(join(root, "plugin.json"), "utf8")) as Json;
  const mcp = JSON.parse(readFileSync(join(root, "mcp.json"), "utf8")) as Json;
  const ui = objectAt(objectAt(objectAt(plugin.extensions)["com.openai"]).interface);
  const tryFetch = (url: string, init: RequestInit = {}) =>
    fetch(url, { ...init, signal: AbortSignal.timeout(15_000) }).catch((error: unknown) =>
      error instanceof Error ? error : new Error(String(error)),
    );
  const listing = [
    objectAt(plugin.author).url,
    plugin.homepage,
    plugin.repository,
    ui.websiteURL,
    ui.supportURL,
    ui.privacyPolicyURL,
    ui.termsOfServiceURL,
  ].filter((url): url is string => typeof url === "string");
  for (const url of new Set(listing)) {
    const response = await tryFetch(url, { redirect: "manual" });
    if (response instanceof Error) problems.push(`${url}: ${response.message}`);
    else if (response.status !== 200)
      problems.push(`${url}: answered ${response.status}; it must answer 200 without a redirect`);
    else console.log(`200 ${url}`);
  }
  for (const [serverName, value] of Object.entries(objectAt(mcp.mcpServers))) {
    const url = objectAt(value).url;
    if (typeof url !== "string") continue;
    const response = await tryFetch(url, {
      method: "POST",
      headers: {
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    if (response instanceof Error) {
      problems.push(`mcp.json ${serverName}: ${url}: ${response.message}`);
      continue;
    }
    const metadataUrl = /resource_metadata="([^"]+)"/.exec(
      response.headers.get("www-authenticate") ?? "",
    )?.[1];
    if (response.status !== 401 || !metadataUrl) {
      problems.push(
        `mcp.json ${serverName}: ${url} answered ${response.status} without a resource_metadata challenge`,
      );
      continue;
    }
    const metadata = await tryFetch(metadataUrl);
    if (metadata instanceof Error) problems.push(`${metadataUrl}: ${metadata.message}`);
    else if (metadata.status !== 200) problems.push(`${metadataUrl}: answered ${metadata.status}`);
    else {
      console.log(`401 ${url}, OAuth metadata 200 at ${metadataUrl}`);
      // The declared endpoints must be the ones the authorization server publishes (RFC 8414).
      const servers = objectAt(await metadata.json()).authorization_servers;
      const issuer = String((Array.isArray(servers) && servers[0]) || "");
      const auth = objectAt(objectAt(objectAt(objectAt(value).extensions)["com.openai"]).auth);
      const issuerUrl = URL.canParse(issuer) ? new URL(issuer) : undefined;
      const serverMetadataUrl =
        issuerUrl &&
        `${issuerUrl.origin}/.well-known/oauth-authorization-server${issuerUrl.pathname.replace(/\/$/, "")}`;
      const server = serverMetadataUrl ? await tryFetch(serverMetadataUrl) : undefined;
      if (!serverMetadataUrl || !server || server instanceof Error || server.status !== 200)
        problems.push(`mcp.json ${serverName}: no authorization server metadata for ${issuer}`);
      else {
        const published = objectAt(await server.json());
        for (const [field, key] of [
          ["authorizationUrl", "authorization_endpoint"],
          ["tokenUrl", "token_endpoint"],
        ] as const)
          if (auth[field] !== published[key])
            problems.push(
              `mcp.json ${serverName} auth.${field}: ${String(auth[field])} is not the published ${key} ${String(published[key])}`,
            );
        console.log(`200 ${serverMetadataUrl}, endpoints match`);
      }
    }
  }
  return problems;
}

if (import.meta.main) {
  const problems = checkChatGptApp();
  if (process.argv.includes("--urls")) problems.push(...(await checkUrls(APP_ROOT)));
  const where = relative(process.cwd(), APP_ROOT) || ".";
  if (problems.length > 0) {
    console.error(`ChatGPT app package (${where}): ${problems.length} problem(s)`);
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log(`ChatGPT app package (${where}): OK`);
}
