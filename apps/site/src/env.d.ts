declare namespace App {
  interface Locals {
    /**
     * The page's change date (`YYYY-MM-DD`), set by `BaseLayout` from the same
     * data as `dcterms.modified` and the sitemap's `lastmod`, for `LastUpdated`.
     */
    pageLastmod?: string;
  }
}
