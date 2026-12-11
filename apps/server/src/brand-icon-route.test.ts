import { describe, expect, test } from "bun:test";
import { BRAND_ICON_SVG } from "@openvalens/mcp/server-info";
import { Hono } from "hono";

import { registerBrandIconRoutes } from "./brand-icon-route";

function app() {
  const hono = new Hono();
  registerBrandIconRoutes(hono);
  return hono;
}

describe("brand icon routes (#591)", () => {
  test("serve the app icon as SVG without a session", async () => {
    const response = await app().request("/api/brand/icon.svg");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/svg+xml; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("public, max-age=86400");
    expect(await response.text()).toBe(BRAND_ICON_SVG);
  });

  test("serve a 512 px PNG rendered from it", async () => {
    const response = await app().request("/api/brand/icon-512.png");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    const png = Buffer.from(await response.arrayBuffer());
    // PNG signature, then IHDR with width and height.
    expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(png.subarray(12, 16).toString("ascii")).toBe("IHDR");
    expect(png.readUInt32BE(16)).toBe(512);
    expect(png.readUInt32BE(20)).toBe(512);
  });

  test("render the PNG once per process, and again after a failure", async () => {
    const hono = new Hono();
    let calls = 0;
    registerBrandIconRoutes(hono, {
      renderPng: async () => {
        calls += 1;
        if (calls === 1) throw new Error("render failed");
        return new Uint8Array([1, 2, 3]);
      },
    });
    expect((await hono.request("/api/brand/icon-512.png")).status).toBe(500);
    expect((await hono.request("/api/brand/icon-512.png")).status).toBe(200);
    expect((await hono.request("/api/brand/icon-512.png")).status).toBe(200);
    expect(calls).toBe(2);
  });
});
