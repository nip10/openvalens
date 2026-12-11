import { BRAND_ICON_PATHS, BRAND_ICON_PNG_SIZE, BRAND_ICON_SVG } from "@openvalens/mcp/server-info";
import type { Hono } from "hono";
import sharp from "sharp";

/** A day; the paths are stable, and a changed icon may take that long to show. */
const CACHE_CONTROL = "public, max-age=86400";

/**
 * The app icon, public and unauthenticated (#591): the MCP server's
 * `serverInfo.icons` point here, so ChatGPT, Claude and other MCP clients show
 * the OpenValens icon instead of a generic one. Under `/api`, which every
 * deployment already routes to this server.
 *
 * - `GET /api/brand/icon.svg`: the app icon as SVG.
 * - `GET /api/brand/icon-512.png`: the same icon rendered at 512 px, once per
 *   process.
 */
export function registerBrandIconRoutes(
  app: Hono,
  options: { renderPng?: (svg: string, size: number) => Promise<Uint8Array> } = {},
): void {
  const render = options.renderPng ?? renderPng;
  let png: Promise<Uint8Array> | null = null;

  app.get(BRAND_ICON_PATHS.svg, (c) =>
    c.body(BRAND_ICON_SVG, 200, {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    }),
  );

  app.get(BRAND_ICON_PATHS.png512, async (c) => {
    png ??= render(BRAND_ICON_SVG, BRAND_ICON_PNG_SIZE).catch((error: unknown) => {
      // Try again on the next request rather than caching a failure.
      png = null;
      throw error;
    });
    const bytes = await png;
    return c.body(new Uint8Array(bytes), 200, {
      "Content-Type": "image/png",
      "Cache-Control": CACHE_CONTROL,
    });
  });
}

async function renderPng(svg: string, size: number): Promise<Uint8Array> {
  return sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
}
