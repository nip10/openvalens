/**
 * The site's languages (#595): English at the root, European Portuguese
 * (pt-PT) under `/pt`. A page that exists in both is one component that takes
 * a `locale` and its text from a string table (`src/i18n/<locale>/<page>.ts`),
 * so both languages share the markup; this module holds what every page
 * shares: dates, numbers and lists in the page's language, the header and
 * footer labels, and where a link goes in the reader's language.
 *
 * pt-PT is Portuguese from Portugal: "ecrã", "telemóvel", "registo",
 * "utilizador", "aplicação", "transferir", "definições". Product terms are the
 * app's own (`packages/i18n/src/locales/pt-PT/messages.po`).
 *
 * Plain TypeScript: used by components, `lib/` modules and the tests.
 */
import { localeOfRoute, routeInLocale } from "../lib/locales";
import { CLOUD_PRICES, LOCALES, type Locale } from "../lib/site";
import { TRIAL_DAYS } from "../../../../packages/billing/src/status";

export type { Locale };

/** The locale of a built page from its URL path (`/pt/devices.html` → `pt`). */
export function localeOfPath(pathname: string): Locale {
  return localeOfRoute(cleanPath(pathname));
}

/** A built page's path without `.html`, `/index` or a trailing slash (`/devices/garmin`). */
export function cleanPath(pathname: string): string {
  const path = pathname
    .replace(/\.html$/, "")
    .replace(/\/index$/, "")
    .replace(/(.)\/$/, "$1");
  return path === "" ? "/" : path;
}

/** `2026-12-11` → "11 December 2026" or "11 de dezembro de 2026", never the build machine's locale. */
export function formatDate(date: string, locale: Locale): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(LOCALES[locale].intl, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year!, month! - 1, day!)));
}

/** A count in the page's language (no grouping below 10 000 in pt-PT, as Portugal writes it). */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALES[locale].intl).format(value);
}

/** "a, b and c" / "a, b e c". */
export function listText(items: readonly string[], locale: Locale): string {
  if (items.length <= 1) return items.join("");
  const and = locale === "pt" ? "e" : "and";
  return `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;
}

/** The Cloud prices as the page's language writes them: "€7.99 / month" or "€7,99/mês". */
export function priceLabels(locale: Locale): { monthly: string; yearly: string } {
  return locale === "pt"
    ? { monthly: CLOUD_PRICES.monthly.labelPt, yearly: CLOUD_PRICES.yearly.labelPt }
    : { monthly: CLOUD_PRICES.monthly.label, yearly: CLOUD_PRICES.yearly.label };
}

/** Shared by the hero, comparison tables and in-page Cloud offers. */
export function cloudOffer(locale: Locale) {
  const { monthly, yearly } = priceLabels(locale);
  const pt = locale === "pt";
  return {
    trial: pt ? `${TRIAL_DAYS} dias grátis, sem cartão.` : `${TRIAL_DAYS} days free, no card.`,
    prices: pt ? `${monthly} ou ${yearly}` : `${monthly} or ${yearly}`,
    end: pt
      ? "se subscrever. Sem subscrição, não há cobrança e pode continuar a consultar e exportar registos."
      : "if you subscribe. Otherwise there’s no charge and you can still read and export records.",
  };
}

/**
 * The English pages that have a pt-PT translation, as patterns of their path
 * (`*` is one path segment). `build.test.ts` checks the list against the built
 * pages, both ways, so a new `src/pages/pt/…` page must be added here, and a
 * link from a pt-PT page goes to the translation as soon as it exists.
 */
export const TRANSLATED_PAGES = [
  "/",
  "/about",
  "/editorial-policy",
  "/support",
  "/phone",
  "/devices",
  "/devices/*",
  "/devices/*/*",
  "/self-hosting",
  "/ai-apps",
  // The `/learn` hubs (#617). Articles pair by `translationKey`, so their slugs may
  // differ by language: each passes its own alternates (`lib/learn.ts`).
  "/learn",
  "/learn/*",
  "/preventive-care/portugal",
  "/tools/lab-units",
  "/tools/lab-units/*",
  // The tools hub and the health calculators (#630): every calculator's slug
  // ends in `-calculator`; the English-only export viewer is not matched.
  "/tools",
  "/tools/*-calculator",
  // The feature pages (#621), at the same slugs in both languages.
  "/features",
  "/features/*",
  // The templates hub and the templates with a sheet (#622); the doctor visit
  // summary is English only.
  "/templates",
  "/templates/food-diary",
  "/templates/food-and-symptom-diary",
  "/templates/blood-pressure-log",
  "/templates/blood-test-tracker",
  "/templates/body-measurement-tracker",
  "/templates/preventive-care-checklist",
  // The export hub and the guides written in pt-PT too (#629, `PT_EXPORT_GUIDES`
  // in lib/help.ts); the other guides are English only.
  "/export",
  "/export/withings",
  "/export/polar",
  "/export/coros",
  "/export/suunto",
  "/export/mi-fitness",
  "/export/fitbit",
  "/export/health-connect",
] as const;

const TRANSLATED_PATTERNS = TRANSLATED_PAGES.map(
  (page) => new RegExp(`^${page.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", "[^/]+")}$`),
);

/** Whether the English page at `path` (`/devices/garmin`) has a pt-PT translation. */
export function hasTranslation(path: string): boolean {
  return TRANSLATED_PATTERNS.some((pattern) => pattern.test(path));
}

/**
 * Where a link to an English page goes from a page in `locale`: its pt-PT
 * counterpart when the site has one, else the English page. Anchors and
 * queries are kept; links off this site are returned as they are.
 */
export function localHref(href: string, locale: Locale): string {
  if (locale === "en" || !href.startsWith("/")) return href;
  const [, path = "", rest = ""] = /^([^#?]*)(.*)$/.exec(href) ?? [];
  const bare = path === "" ? "/" : path;
  return hasTranslation(bare) ? `${routeInLocale(bare, locale)}${rest}` : href;
}

/** Whether a link from a pt-PT page leads to an English-only page. */
export function isEnglishOnly(href: string, locale: Locale): boolean {
  return locale !== "en" && href.startsWith("/") && localHref(href, locale) === href;
}

/** The words every page's frame uses: the skip link, breadcrumbs, dates and the language switch. */
export const UI = {
  en: {
    skip: "Skip to content",
    home: "Home",
    breadcrumb: "Breadcrumb",
    siteNav: "Site",
    signIn: "Sign in",
    trial: "Start free trial",
    lastUpdated: "Last updated",
    by: (author: string) => `By the ${author} · `,
    team: "OpenValens team",
    /** The switch to the other language: its name in that language. */
    switchLabel: "Português",
    switchTitle: "Ler esta página em português",
    englishOnly: "",
    copyright: "© 2026 The OpenValens contributors",
  },
  pt: {
    skip: "Saltar para o conteúdo",
    home: "Início",
    breadcrumb: "Navegação estrutural",
    siteNav: "Site",
    signIn: "Iniciar sessão",
    trial: "Experimentar grátis",
    lastUpdated: "Última atualização",
    by: (author: string) => `Pela ${author} · `,
    team: "equipa OpenValens",
    switchLabel: "English",
    switchTitle: "Read this page in English",
    englishOnly: "Disponível em inglês",
    copyright: "© 2026 Os contribuidores do OpenValens",
  },
} as const;
