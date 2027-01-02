/** The parts of the site's analytics that need no browser (`scripts/analytics.ts`). */
import { APP_STORE_URL, APP_URL, PLAY_STORE_URL } from "./site";

export type Cta = {
  target: "signup" | "sign_in" | "demo" | "app_store" | "play_store";
  section?: string;
};

/** Which call to action a link is, and the `src` label it already carries; `null` for other links. */
export function ctaOf(href: string): Cta | null {
  if (href.startsWith(APP_STORE_URL)) return { target: "app_store" };
  if (href.startsWith(PLAY_STORE_URL)) return { target: "play_store" };
  if (!URL.canParse(href)) return null;
  const url = new URL(href);
  if (url.origin !== APP_URL) return null;
  const target =
    url.pathname === "/signup"
      ? "signup"
      : url.pathname === "/login"
        ? url.searchParams.get("demo") === "true"
          ? "demo"
          : "sign_in"
        : null;
  if (!target) return null;
  const section = url.searchParams.get("src");
  return section ? { target, section } : { target };
}

/** Address properties that must lose their query and fragment. */
const PAGE_ADDRESSES = [
  "$current_url",
  "$session_entry_url",
  "$prev_pageview_url",
  "$initial_current_url",
];
const PAGE_PATHS = ["$pathname", "$session_entry_pathname", "$prev_pageview_pathname"];
// A tool slug can name a lab marker. Keep only the page family.
const TOOL_PAGE = /^(\/(?:pt\/)?tools)(?:[/?#]|$)/;
/** Other sites' addresses: only the site is kept, never which page. */
const REFERRERS = ["$referrer", "$session_entry_referrer"];

/** Ids that ad networks put in links to recognise one person's click. */
const AD_CLICK_IDS =
  /^(\$initial_|\$session_entry_)?(gclid|gclsrc|gad_source|dclid|gbraid|wbraid|fbclid|msclkid|twclid|li_fat_id|mc_cid|igshid|ttclid|rdt_cid|epik|qclid|sccid|oppref|bfcid|irclid|_kx)$/;

/** Campaign tags (`utm_*`) survive as their own properties; the rest of a query is dropped. */
export function withoutQuery<Event extends { properties: Record<string, unknown> }>(
  event: Event,
  pathname = "",
): Event {
  const properties = { ...event.properties };
  let toolPage = TOOL_PAGE.test(pathname);
  for (const name of PAGE_PATHS) {
    const value = properties[name];
    const family = typeof value === "string" && TOOL_PAGE.exec(value)?.[1];
    if (family) {
      properties[name] = family;
      toolPage = true;
    }
  }
  for (const name of Object.keys(properties)) {
    if (AD_CLICK_IDS.test(name)) delete properties[name];
  }
  for (const name of PAGE_ADDRESSES) {
    const value = properties[name];
    if (typeof value !== "string") continue;
    const url = URL.canParse(value) && new URL(value);
    const family = url && TOOL_PAGE.exec(url.pathname)?.[1];
    if (url && family) {
      properties[name] = url.origin + family;
      toolPage = true;
    } else {
      properties[name] = value.replace(/[?#].*$/, "");
    }
  }
  for (const name of REFERRERS) {
    const value = properties[name];
    if (typeof value === "string" && URL.canParse(value)) {
      properties[name] = `${new URL(value).origin}/`;
    }
  }
  if (toolPage) {
    // Drop even tagged queries, page titles and nested acquisition metadata.
    for (const name of Object.keys(properties)) {
      if (/^(\$initial_|\$session_entry_)?utm_|title|^\$set(_once)?$/i.test(name))
        delete properties[name];
    }
  }
  return { ...event, properties };
}
