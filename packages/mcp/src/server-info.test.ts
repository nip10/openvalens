import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { BRAND_ICON_SVG, mcpServerInfo } from "./server-info";

describe("mcpServerInfo", () => {
  test("the icon is the app icon", () => {
    const source = readFileSync(
      join(import.meta.dir, "../../../apps/native/assets/source/icon.svg"),
      "utf8",
    );
    expect(BRAND_ICON_SVG).toBe(source);
  });

  test("leaves the icons out without a public server URL", () => {
    expect(mcpServerInfo({ version: "1.0.0" }).icons).toBeUndefined();
    expect(mcpServerInfo({ version: "1.0.0", serverUrl: "not a url" }).icons).toBeUndefined();
    expect(
      mcpServerInfo({ version: "1.0.0", serverUrl: "ftp://files.example" }).icons,
    ).toBeUndefined();
  });

  test("points the icons at the server's own origin", () => {
    const info = mcpServerInfo({ version: "1.0.0", serverUrl: "https://health.example.org/" });
    expect(info.icons?.map((icon) => icon.src)).toEqual([
      "https://health.example.org/api/brand/icon.svg",
      "https://health.example.org/api/brand/icon-512.png",
    ]);
    expect(info.websiteUrl).toBe("https://openvalens.com");
  });
});
