/**
 * Facts the whole site shares: its address, the links it points people to and
 * the Cloud prices. Pages, the structured data (`structuredData.ts`) and the
 * build checks (`scripts/postbuild.ts`) read them from here, so a price or URL
 * is stated once.
 */
export const SITE_URL = "https://openvalens.com";
export const SITE_NAME = "OpenValens";

/** The hosted web app (`apps/web`); legacy app paths on this domain redirect there. */
export const APP_URL = "https://app.openvalens.com";
export const CLOUD_SIGNUP_URL = `${APP_URL}/signup`;
export const DEMO_URL = `${APP_URL}/login?demo=true`;
export const SIGN_IN_URL = `${APP_URL}/login`;

/**
 * Where a call to action sits on the site, sent to the app as `?src=site-<section>`
 * (#584). The landing site sends `Referrer-Policy: no-referrer`, so this static
 * parameter is how the access-log counts and `cta_clicked` (docs/analytics.md)
 * tell which link a sign-up came from. It names a place on the page only:
 * never a person, a health detail or free text.
 */
export type CtaSection =
  | "header"
  | "hero"
  | "devices"
  | "compare"
  | "ai-apps"
  | "pricing"
  | "faq"
  // The free tools: the lab unit converters (#618) and the health calculators (#630).
  | "tools"
  // The help pages (#590): `export-garmin`, `templates-blood-test-tracker`, `preventive-care-us`.
  | `export-${string}`
  | `templates-${string}`
  | `preventive-care-${string}`
  // The `/learn` articles (#617).
  | "learn"
  // The `/features` hub and pages (#621).
  | "features";

/** Preserve the site's chosen language separately from the static placement tag. */
export function signupUrl(section: CtaSection, locale: Locale): string {
  return `${CLOUD_SIGNUP_URL}?src=site-${section}&lang=${LOCALES[locale].hreflang}`;
}

/** The sign-in link for a call to action in `section` (the header's Sign in, #616). */
export function signInUrl(section: CtaSection): string {
  return `${SIGN_IN_URL}?src=site-${section}`;
}

/** The read-only demo link for a call to action in `section`. */
export function demoUrl(section: CtaSection): string {
  return `${DEMO_URL}&src=site-${section}`;
}

/** Who runs OpenValens Cloud, as `/terms` (section 19) and `/privacy` name it. */
export const LEGAL_ENTITY = "Radix Catch, Lda.";
export const CONTACT_EMAIL = "hello@openvalens.com";

export const GITHUB_URL = "https://github.com/nip10/openvalens";
export const LICENSE_URL = `${GITHUB_URL}/blob/main/LICENSE`;
/** SPDX identifier of the project licence (root `package.json`). */
export const LICENSE_SPDX = "AGPL-3.0-or-later";

export const APP_STORE_URL = "https://apps.apple.com/app/openvalens/id6829515766";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.openvalens.app";

/** The 1200 x 630 social card, rendered from `og/site.html` by `scripts/render-og.ts`. */
export const OG_IMAGE_PATH = "/og.png";
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const OG_IMAGE_ALT =
  "OpenValens: All your health, in one place. Beside it, the dashboard of a synthetic demo account.";

/**
 * OpenValens Cloud prices, in euros with VAT included, as the home page states
 * them: `label` in English, `labelPt` on the pt-PT pages (decimal comma).
 */
function cloudPrice(amount: string, period: "month" | "year") {
  return {
    amount,
    label: `€${amount} / ${period}`,
    labelPt: `€${amount.replace(".", ",")}/${period === "month" ? "mês" : "ano"}`,
    billingDuration: period === "month" ? "P1M" : "P1Y",
  };
}

export const CLOUD_PRICES = {
  monthly: cloudPrice("7.99", "month"),
  yearly: cloudPrice("69", "year"),
} as const;
export const PRICE_CURRENCY = "EUR";

/**
 * The public IndexNow key (#582). Not a secret: search engines fetch it from
 * `/<key>.txt` to check that a ping came from this site.
 */
export const INDEXNOW_KEY = "7fdd063fd999ac84e52b7e5d101ebf00";

/**
 * The website's own analytics (docs/analytics.md). The project token is public:
 * it can only add events, and every visitor's browser gets it. It is written here
 * rather than read from a build variable, so an image cannot be built without it.
 */
export const ANALYTICS_PROJECT_TOKEN = "phc_rh35fmRGsRiCAc6W32mWvbEBVq7sHmc9BMr834c6ef7M";
export const ANALYTICS_HOST = "openvalens.com";
export const ANALYTICS_RELAY_PATH = "/relay";

/**
 * Locales the site is built in; English is unprefixed, pt-PT lives under `/pt/`
 * (#595). `hreflang` is also the `<html lang>`, `intl` the `Intl` locale for
 * dates and numbers and `og` the Open Graph `og:locale`.
 */
export const LOCALES = {
  en: { path: "", hreflang: "en", intl: "en-GB", og: "en_GB" },
  pt: { path: "/pt", hreflang: "pt-PT", intl: "pt-PT", og: "pt_PT" },
} as const;
export type Locale = keyof typeof LOCALES;
export const DEFAULT_LOCALE: Locale = "en";

/** An absolute URL on this site for a path such as `/devices` (`/` for the home page). */
export function siteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/**
 * The CSP every page carries in a `<meta>`. Astro adds `script-src` and
 * `style-src` with `'self'` and the hashes of anything it inlines
 * (`astro.config.ts`). `frame-ancestors` only works as a header, so
 * `scripts/postbuild.ts` adds it to `_headers`.
 *
 * `connect-src` is added per page by `BaseLayout.astro`: `'self'` for the
 * site's analytics, or `'none'` on the health export viewer (#596), which
 * promises that the file never leaves the device. A Web Worker's CSP comes from
 * the response header of its script, not from the page's `<meta>`, so nginx
 * serves the viewer's worker with `connect-src 'none'` too.
 */
export const CSP_DIRECTIVES = [
  "default-src 'none'",
  "img-src 'self' data:",
  "font-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
] as const;
