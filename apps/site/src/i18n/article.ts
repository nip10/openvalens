/**
 * The shape of a text page in either language (#595): about, the editorial
 * policy and support. `ArticlePage.astro` renders it, so English and pt-PT
 * share the markup and differ only in their string tables. Block strings are
 * HTML: they may hold links and emphasis.
 */
export type Block =
  | { p: string; note?: boolean }
  | { ul: readonly string[] }
  | { ol: readonly string[] }
  | { h3: string }
  /** The intended-purpose statement, word for word, as a quotation. */
  | { purpose: true };

export type ArticleSection = { id: string; heading: string; blocks: readonly Block[] };

export type Article = {
  /** The `<title>` and meta description. */
  title: string;
  description: string;
  /** The line above the `<h1>`, and the `<h1>`. */
  eyebrow: string;
  heading: string;
  /** The page's name in the breadcrumb trail (JSON-LD). */
  crumb: string;
  /** Shows "By the OpenValens team · Last updated …" under the heading. */
  byline: boolean;
  intro: readonly Block[];
  sections: readonly ArticleSection[];
};
