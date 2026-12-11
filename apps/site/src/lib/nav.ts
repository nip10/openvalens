/**
 * The site's navigation, in one place: the header menu every page shows (the
 * home page included) and the footer's page links. The header stays short
 * (six links; the brand links home); everything else is in the footer.
 * `/compare` is linked from the footer only (#589).
 */
import { GITHUB_URL } from "./site";

export type NavLink = { href: string; label: string; current?: boolean };

/** The header menu. Pricing is a section of the home page. */
export const HEADER_LINKS: readonly NavLink[] = [
  { href: "/devices", label: "Devices" },
  { href: "/ai-apps", label: "AI apps" },
  { href: "/self-hosting", label: "Self-hosting" },
  { href: "/export", label: "Export guides" },
  { href: "/#pricing", label: "Pricing" },
  { href: GITHUB_URL, label: "Source" },
];

/** The footer's page links, before the copyright line. */
export const FOOTER_LINKS: readonly NavLink[] = [
  { href: "/about", label: "About" },
  { href: "/editorial-policy", label: "Editorial policy" },
  { href: "/devices", label: "Supported devices" },
  { href: "/ai-apps", label: "Connect an AI app" },
  { href: "/ai-apps/mcp", label: "MCP reference" },
  { href: "/self-hosting", label: "Self-hosting" },
  { href: "/export", label: "Export guides" },
  { href: "/preventive-care", label: "Preventive care" },
  { href: "/compare", label: "Compare" },
  { href: "/changelog", label: "Changelog" },
  { href: "/support", label: "Support" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/subprocessors", label: "Subprocessors" },
];

/** Other sections a header link stands for: the templates sit with the export guides. */
const ALSO_UNDER: Readonly<Record<string, readonly string[]>> = { "/export": ["/templates"] };

/** A built page's path without `.html` or a trailing slash (`/devices/garmin`). */
function cleanPath(pathname: string): string {
  const path = pathname
    .replace(/\.html$/, "")
    .replace(/\/index$/, "")
    .replace(/\/$/, "");
  return path === "" ? "/" : path;
}

/**
 * The header menu for the page at `pathname`: the section the page is in is
 * marked current, and on the home page Pricing is the in-page `#pricing`.
 */
export function headerLinks(pathname: string): NavLink[] {
  const path = cleanPath(pathname);
  return HEADER_LINKS.map((link) => {
    if (link.href === "/#pricing") return path === "/" ? { ...link, href: "#pricing" } : link;
    const current = [link.href, ...(ALSO_UNDER[link.href] ?? [])].some(
      (section) => path === section || path.startsWith(`${section}/`),
    );
    return current ? { ...link, current } : link;
  });
}
