declare namespace App {
  interface Locals {
    /**
     * The page's change date (`YYYY-MM-DD`), set by `BaseLayout` from the same
     * data as `dcterms.modified` and the sitemap's `lastmod`, for `LastUpdated`.
     */
    pageLastmod?: string;
    /**
     * The page's versions in other languages by locale (`hreflang`), set by
     * `BaseLayout`, for the header's language switch (#595).
     */
    pageAlternates?: Partial<Record<import("./lib/site").Locale, string>>;
  }
}
