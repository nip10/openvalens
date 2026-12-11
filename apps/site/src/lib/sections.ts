/**
 * The header menu and footer links of the AI-app and self-hosting sections
 * (#587, #588). The home page keeps its own header and footer.
 */
import { GITHUB_URL } from "./site";

export type SiteSection = "ai-apps" | "self-hosting";

type Link = { href: string; label: string; current?: boolean };

/** Home, the two sections (the page's own marked current), support and the source. */
export function sectionNav(current: SiteSection): Link[] {
  return [
    { href: "/", label: "Home" },
    { href: "/ai-apps", label: "AI apps", current: current === "ai-apps" },
    { href: "/self-hosting", label: "Self-hosting", current: current === "self-hosting" },
    { href: "/support", label: "Support" },
    { href: GITHUB_URL, label: "Source" },
  ];
}

/** Footer links before the support and legal ones. */
export function sectionFooterLinks(): Link[] {
  return [
    { href: "/ai-apps", label: "Connect an AI app" },
    { href: "/ai-apps/mcp", label: "MCP reference" },
    { href: "/self-hosting", label: "Self-hosting" },
    { href: "/devices", label: "Supported devices" },
    { href: "/changelog", label: "Changelog" },
  ];
}
