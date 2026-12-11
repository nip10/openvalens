/** Routes across locales: English is unprefixed, other locales live under their path (`/pt`). */
import { LOCALES, type Locale } from "./site";

/** The locale of a route: `/pt/…` is Portuguese, everything else English. */
export function localeOfRoute(route: string): Locale {
  for (const [locale, { path }] of Object.entries(LOCALES) as [Locale, { path: string }][]) {
    if (path && (route === path || route.startsWith(`${path}/`))) return locale;
  }
  return "en";
}

/** The same route in another locale: `/devices` → `/pt/devices`, `/pt` → `/`. */
export function routeInLocale(route: string, locale: Locale): string {
  const from = LOCALES[localeOfRoute(route)].path;
  const bare = from ? route.slice(from.length) || "/" : route;
  const to = LOCALES[locale].path;
  if (!to) return bare;
  return bare === "/" ? to : `${to}${bare}`;
}
