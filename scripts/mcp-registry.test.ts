/**
 * `server.json`, the official MCP Registry entry (#591). The registry
 * validates it again on `mcp-publisher publish` (docs/mcp-directories.md);
 * this catches the mistakes that would only show up then. The version check
 * is `bun run release:version --check`, which covers this file too.
 */
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { MCP_PATH } from "../apps/server/src/ai-apps-routes";
import { BRAND_ICON_PATHS, MCP_SERVER_TITLE } from "../packages/mcp/src/server-info";

const ROOT = join(import.meta.dir, "..");
const server = JSON.parse(readFileSync(join(ROOT, "server.json"), "utf8"));
const rootPackage = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

describe("server.json (#591)", () => {
  test("uses the current registry schema and our domain namespace", () => {
    expect(server.$schema).toBe(
      "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    );
    // Domain authentication (DNS or HTTP on openvalens.com) grants com.openvalens/*.
    expect(server.name).toBe("com.openvalens/openvalens");
    expect(server.name).toMatch(/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
  });

  test("fits the registry's limits", () => {
    expect(server.title).toBe(MCP_SERVER_TITLE);
    expect(server.description.length).toBeGreaterThan(0);
    expect(server.description.length).toBeLessThanOrEqual(100);
    expect(server.title.length).toBeLessThanOrEqual(100);
  });

  test("carries the release version", () => {
    expect(server.version).toBe(rootPackage.version);
  });

  test("points at OpenValens Cloud's MCP endpoint and icons", () => {
    expect(server.websiteUrl).toBe("https://openvalens.com");
    expect(server.repository).toEqual({
      url: "https://github.com/nip10/openvalens",
      source: "github",
    });
    expect(server.remotes).toEqual([
      { type: "streamable-http", url: `https://app.openvalens.com${MCP_PATH}` },
    ]);
    expect(server.icons.map((icon: { src: string }) => icon.src)).toEqual([
      `https://app.openvalens.com${BRAND_ICON_PATHS.svg}`,
      `https://app.openvalens.com${BRAND_ICON_PATHS.png512}`,
    ]);
    for (const icon of server.icons) {
      expect(icon.src.length).toBeLessThanOrEqual(255);
      for (const size of icon.sizes) expect(size).toMatch(/^(\d+x\d+|any)$/);
    }
    expect(server.packages).toBeUndefined();
  });
});
