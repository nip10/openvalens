import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { MCP_TOOLS } from "../src/tools";
import { buildToolCatalog, CATALOG_PATH, renderToolCatalog } from "./tool-catalog";

describe("docs/reference/mcp-tools.json (#591)", () => {
  test("is up to date with the tool registry", () => {
    // Regenerate with `bun run mcp:catalog`. Compared as data: oxfmt owns the layout.
    expect(JSON.parse(readFileSync(CATALOG_PATH, "utf8"))).toEqual(JSON.parse(renderToolCatalog()));
  });

  test("lists every tool once, with its access and scope", () => {
    const catalog = buildToolCatalog();
    expect(catalog.tools.map((tool) => tool.name)).toEqual(MCP_TOOLS.map((tool) => tool.name));
    for (const tool of catalog.tools) {
      expect(tool.access).toBe(tool.annotations.readOnlyHint ? "read" : "write");
      expect(catalog.scopes.find((scope) => scope.scope === tool.scope)?.tools).toContain(
        tool.name,
      );
    }
  });
});
