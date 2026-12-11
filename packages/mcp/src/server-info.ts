/**
 * What MCP clients and directories display about this server (#591): the
 * `serverInfo` of the `initialize` answer. ChatGPT shows a generic icon and
 * "Website: Unavailable" until `websiteUrl` and `icons` are set.
 *
 * The icons are served by the API itself (`apps/server`, `BRAND_ICON_PATHS`),
 * so a self-hosted server never points clients at another host for them.
 */

export const MCP_SERVER_NAME = "openvalens";
export const MCP_SERVER_TITLE = "OpenValens";

/** The canonical one-liner from `docs/brand.md`; `scripts/brand.test.ts` keeps them identical. */
export const MCP_SERVER_DESCRIPTION =
  "Labs, sleep, workouts, food and your watch, in one private health record. OpenValens is open source, hosted in the EU or on your own server.";

export const MCP_SERVER_WEBSITE_URL = "https://openvalens.com";

/** API paths of the app icon. Under `/api`, which every deployment routes to the server. */
export const BRAND_ICON_PATHS = {
  svg: "/api/brand/icon.svg",
  png512: "/api/brand/icon-512.png",
} as const;

/** Pixel size of the PNG icon. */
export const BRAND_ICON_PNG_SIZE = 512;

/**
 * The app icon (`apps/native/assets/source/icon.svg`, kept identical by
 * `server-info.test.ts`): the bloom on its paper background, square, so it
 * reads on light and dark client chrome alike.
 */
export const BRAND_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.9">
      <stop offset="0" stop-color="#fbe6db"/>
      <stop offset="1" stop-color="#fbf1ea"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#glow)"/><g transform="translate(71.68 71.68) scale(0.86)">
  <!--
    The OpenValens bloom: five soft petals round a warm centre, lit from the
    upper left like the web wordmark (tone-steps-soft into the terracotta
    signal). Transparent background; used for the splash, the Android
    adaptive foreground and as the centre of icon.svg.
  -->
  <defs>
    <radialGradient id="petals" gradientUnits="userSpaceOnUse" cx="420" cy="400" r="560">
      <stop offset="0" stop-color="#fbe6db"/>
      <stop offset="0.38" stop-color="#e98a62"/>
      <stop offset="0.78" stop-color="#c2512e"/>
      <stop offset="1" stop-color="#a8441f"/>
    </radialGradient>
    <radialGradient id="heart" gradientUnits="userSpaceOnUse" cx="490" cy="490" r="150">
      <stop offset="0" stop-color="#fff8f4"/>
      <stop offset="1" stop-color="#f8d6c4"/>
    </radialGradient>
  </defs>
  <g fill="url(#petals)">
    <circle cx="512" cy="322" r="178"/>
    <circle cx="693" cy="453" r="178"/>
    <circle cx="624" cy="666" r="178"/>
    <circle cx="400" cy="666" r="178"/>
    <circle cx="331" cy="453" r="178"/>
  </g>
  <circle cx="512" cy="512" r="118" fill="url(#heart)"/>
</g></svg>
`;

export type McpIcon = { src: string; mimeType: string; sizes: string[] };

export type McpServerInfo = {
  name: string;
  title: string;
  version: string;
  description: string;
  websiteUrl: string;
  icons?: McpIcon[];
};

/**
 * The `serverInfo` for one server. `serverUrl` is the API's public origin
 * (`BETTER_AUTH_URL`); without it the icons are left out, since an icon `src`
 * must be an absolute URL.
 */
export function mcpServerInfo(options: { version: string; serverUrl?: string | null }) {
  const info: McpServerInfo = {
    name: MCP_SERVER_NAME,
    title: MCP_SERVER_TITLE,
    version: options.version,
    description: MCP_SERVER_DESCRIPTION,
    websiteUrl: MCP_SERVER_WEBSITE_URL,
  };
  const origin = publicOrigin(options.serverUrl);
  if (origin) {
    info.icons = [
      { src: `${origin}${BRAND_ICON_PATHS.svg}`, mimeType: "image/svg+xml", sizes: ["any"] },
      {
        src: `${origin}${BRAND_ICON_PATHS.png512}`,
        mimeType: "image/png",
        sizes: [`${BRAND_ICON_PNG_SIZE}x${BRAND_ICON_PNG_SIZE}`],
      },
    ];
  }
  return info;
}

function publicOrigin(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.origin : null;
  } catch {
    return null;
  }
}
