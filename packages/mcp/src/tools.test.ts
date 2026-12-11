/**
 * Directory requirements for every tool (#591). The Claude connectors
 * directory rejects a tool without a `title` and a `readOnlyHint` or
 * `destructiveHint`; ChatGPT's app guidelines ask for all three hints, a
 * description that matches the behaviour, and no text that steers the model
 * towards these tools or claims medical judgement. A new tool that misses any
 * of this fails here.
 */
import { afterAll, describe, expect, test } from "bun:test";
import { z } from "zod";

import type { AiAppsService } from "./grants";
import { createAiAppsHttp } from "./http";
import { GRANTABLE_SCOPES } from "./scopes";
import { MCP_SERVER_DESCRIPTION, MCP_SERVER_WEBSITE_URL } from "./server-info";
import type { McpDataSources } from "./sources";
import { MCP_TOOLS, mcpToolConfig } from "./tools";
import type { AiAppWrites } from "./writes";

// The site's banned clinical claims (diagnose, detect, treat, monitor…). The
// file is outside this package's TypeScript project, so it is loaded at run
// time instead of imported.
const WORDING_RULES = "../../../apps/site/scripts/wording-rules.ts";
const { BANNED_TERMS } = (await import(WORDING_RULES)) as { BANNED_TERMS: readonly RegExp[] };

/** Phrases that push a model to pick these tools, or rank them against others. */
const STEERING = [
  /\balways (use|call|prefer)\b/i,
  /\bprefer(s|red)? (this|these|openvalens)\b/i,
  /\binstead of\b/i,
  /\b(best|official|recommended)\b/i,
  /\b(only|exclusively) use\b/i,
  /\bdo not (use|call) (other|any other)\b/i,
  /\bother (tools|apps|servers|connectors|plugins)\b/i,
  /\btell the (member|user)\b/i,
  /\bignore\b/i,
];

describe("every tool", () => {
  test("has a unique, short name", () => {
    const names = MCP_TOOLS.map((tool) => tool.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) {
      expect(name.length).toBeLessThanOrEqual(64);
      expect(name).toMatch(/^[A-Za-z0-9_.-]+$/);
    }
  });

  test("has a title, a description and read or write annotations", () => {
    for (const tool of MCP_TOOLS) {
      const config = mcpToolConfig(tool);
      expect({ tool: tool.name, title: config.title.trim().length > 0 }).toEqual({
        tool: tool.name,
        title: true,
      });
      expect(config.description.trim().length).toBeGreaterThan(40);
      expect(typeof config.annotations.readOnlyHint).toBe("boolean");
      expect(typeof config.annotations.destructiveHint).toBe("boolean");
      expect(config.annotations.openWorldHint).toBe(false);
      if (!tool.write) {
        expect({ tool: tool.name, readOnly: config.annotations.readOnlyHint }).toEqual({
          tool: tool.name,
          readOnly: true,
        });
        expect(config.annotations.destructiveHint).toBe(false);
      } else {
        expect({ tool: tool.name, readOnly: config.annotations.readOnlyHint }).toEqual({
          tool: tool.name,
          readOnly: false,
        });
        expect(config.annotations.destructiveHint).toBe(tool.write === "delete");
      }
    }
  });

  test("keeps reads and writes in separate tools", () => {
    const reads = MCP_TOOLS.filter((tool) => !tool.write);
    const writes = MCP_TOOLS.filter((tool) => tool.write);
    expect(reads.length).toBeGreaterThan(0);
    expect(writes.length).toBeGreaterThan(0);
    for (const tool of reads) expect(tool.scope.endsWith(":read")).toBe(true);
    for (const tool of writes) expect(tool.scope.endsWith(":write")).toBe(true);
  });

  test("needs a scope a grant can hold", () => {
    for (const tool of MCP_TOOLS) expect(GRANTABLE_SCOPES).toContain(tool.scope);
  });

  test("describes itself without steering the model or making medical claims", () => {
    for (const tool of MCP_TOOLS) {
      const text = [tool.title, tool.description, JSON.stringify(z.toJSONSchema(tool.input))].join(
        "\n",
      );
      const hits = [...BANNED_TERMS, ...STEERING].filter((term) => term.test(text)).map(String);
      expect({ tool: tool.name, hits }).toEqual({ tool: tool.name, hits: [] });
    }
  });
});

describe("the MCP server as a client sees it", () => {
  const principal = {
    grantId: "grant-1",
    kind: "personal_key" as const,
    userId: "user-1",
    organizationId: "org-1",
    scopes: [...GRANTABLE_SCOPES],
    label: "test",
  };
  const http = createAiAppsHttp({
    db: {} as never,
    service: {
      authenticate: async () => ({ ok: true, principal }),
      recordCall: async () => {},
    } as unknown as AiAppsService,
    sources: {} as McpDataSources,
    config: {
      enabled: true,
      rateLimits: { perGrantPerMinute: 1000, perMemberPerMinute: 1000 },
      writeLimits: { entriesPerCall: 100, entriesPerDay: 1000 },
    },
    version: "9.9.9",
    serverUrl: "https://app.example.test/some/path",
    writes: {} as AiAppWrites,
  });
  afterAll(() => http.close());

  async function rpc(method: string, params: unknown = {}) {
    const response = await http.handleMcp(
      new Request("https://app.example.test/api/mcp", {
        method: "POST",
        headers: {
          authorization: "Bearer ov_test",
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          "mcp-protocol-version": "2025-06-18",
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      }),
    );
    const text = await response.text();
    const payload = text.trimStart().startsWith("{")
      ? text
      : (text
          .split("\n")
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trim())
          .at(-1) ?? "null");
    return JSON.parse(payload) as { result: Record<string, any> };
  }

  test("initialize names the website, the description and the icons", async () => {
    const init = await rpc("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "test", version: "1" },
    });
    expect(init.result.serverInfo).toEqual({
      name: "openvalens",
      title: "OpenValens",
      version: "9.9.9",
      description: MCP_SERVER_DESCRIPTION,
      websiteUrl: MCP_SERVER_WEBSITE_URL,
      icons: [
        {
          src: "https://app.example.test/api/brand/icon.svg",
          mimeType: "image/svg+xml",
          sizes: ["any"],
        },
        {
          src: "https://app.example.test/api/brand/icon-512.png",
          mimeType: "image/png",
          sizes: ["512x512"],
        },
      ],
    });
  });

  test("tools/list gives every registered tool a title, a description and annotations", async () => {
    const list = await rpc("tools/list");
    const tools = list.result.tools as Array<{
      name: string;
      title?: string;
      description?: string;
      annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean };
    }>;
    expect(tools.map((tool) => tool.name).sort()).toEqual(
      MCP_TOOLS.map((tool) => tool.name).sort(),
    );
    for (const tool of tools) {
      expect({ name: tool.name, title: Boolean(tool.title?.trim()) }).toEqual({
        name: tool.name,
        title: true,
      });
      expect(Boolean(tool.description?.trim())).toBe(true);
      expect(typeof tool.annotations?.readOnlyHint).toBe("boolean");
      expect(typeof tool.annotations?.destructiveHint).toBe("boolean");
    }
  });
});
