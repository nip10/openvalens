/**
 * The site's pages as Astro routes them from `src/pages`, so the layout can
 * find a page's source file (to date it, `lastmod.ts`) and its translations
 * (for `hreflang`) without a central list of pages. A new page or section is
 * picked up by adding its file.
 *
 * Vite-only (`import.meta.glob`): used by `.astro` components, not by scripts.
 */
import { routeInLocale } from "./locales";
import { LOCALES, type Locale } from "./site";

/** Root-relative page files, such as `/src/pages/devices.astro`. */
const PAGE_FILES = Object.keys(import.meta.glob("/src/pages/**/*.{astro,md,mdx}"));

/** `/src/pages/devices/index.astro` → `/devices`; `/src/pages/index.astro` → `/`. */
export function routeOfPageFile(file: string): string {
  const route = file
    .replace(/^\/src\/pages/, "")
    .replace(/\.(astro|md|mdx)$/, "")
    .replace(/\/index$/, "");
  return route === "" ? "/" : route;
}

/**
 * The repository-relative source file of the page Astro rendered for a route
 * pattern (`Astro.routePattern`, such as `/devices` or `/devices/[slug]`).
 */
export function pageSourceFile(routePattern: string): string {
  const file = PAGE_FILES.find((candidate) => routeOfPageFile(candidate) === routePattern);
  if (!file) throw new Error(`no page file in src/pages for route ${routePattern}`);
  return `apps/site${file}`;
}

/**
 * The locales a route pattern has a page in (itself included), when it has a
 * translation; empty when the page exists in one locale only.
 */
export function translatedLocales(routePattern: string): Locale[] {
  const locales = (Object.keys(LOCALES) as Locale[]).filter((locale) => {
    const route = routeInLocale(routePattern, locale);
    return PAGE_FILES.some((file) => routeOfPageFile(file) === route);
  });
  return locales.length > 1 ? locales : [];
}

/**
 * Whether the site has a page file for a route pattern, such as
 * `/devices/[brand]`: for links to a section another change adds, so a page
 * links it only once it is built.
 */
export function hasPageRoute(routePattern: string): boolean {
  return PAGE_FILES.some((file) => routeOfPageFile(file) === routePattern);
}

/**
 * Whether some page file can render `path` (`/preventive-care/portugal` by
 * `/preventive-care/[region]`): for a link to a page another change adds,
 * such as `/tools/lab-units`, which a page shows only once its file exists.
 * A dynamic route may still not build that slug; the link audit catches it.
 */
export function hasPageFor(path: string): boolean {
  return PAGE_FILES.some((file) => {
    const pattern = routeOfPageFile(file)
      .split("/")
      .map((part) =>
        /^\[[^\]]+\]$/.test(part) ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      )
      .join("/");
    return new RegExp(`^${pattern}$`).test(path);
  });
}
