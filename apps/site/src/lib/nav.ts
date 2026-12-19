/**
 * The site's navigation, in one place: the header menu every page shows (the
 * home page included) and the footer's page links. The header stays short
 * (the brand links home; Sign in and Start free trial sit beside the menu,
 * #616); everything else, self-hosting and the source among it, is in the footer.
 * `/compare` is linked from the footer only (#589). The pt-PT pages show the
 * same links with Portuguese labels, to the pt-PT page where there is one (#595).
 */
import { cleanPath, isEnglishOnly, localeOfPath, localHref } from "../i18n";
import { GITHUB_URL, LOCALES, type Locale } from "./site";

export type NavLink = {
  href: string;
  label: string;
  current?: boolean;
  /** On a pt-PT page: the link leads to a page that exists in English only. */
  englishOnly?: boolean;
};

/** The header menu. Features is the `/features` hub (#621); Pricing is a section of the home page. */
export const HEADER_LINKS: readonly NavLink[] = [
  { href: "/features", label: "Features" },
  { href: "/devices", label: "Devices" },
  { href: "/learn", label: "Learn" },
  { href: "/ai-apps", label: "AI apps" },
  { href: "/#pricing", label: "Pricing" },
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
  { href: "/learn", label: "Learn" },
  { href: "/preventive-care", label: "Preventive care" },
  { href: "/tools", label: "Health calculators" },
  { href: "/tools/lab-units", label: "Lab unit converters" },
  { href: "/templates", label: "Templates" },
  { href: "/compare", label: "Compare" },
  { href: "/changelog", label: "Changelog" },
  { href: "/support", label: "Support" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/subprocessors", label: "Subprocessors" },
  { href: GITHUB_URL, label: "Source" },
];

/** The labels of the same links on the pt-PT pages, by English label. */
const PT_LABELS: Readonly<Record<string, string>> = {
  Features: "Funcionalidades",
  Devices: "Dispositivos",
  Learn: "Aprender",
  "AI apps": "Aplicações de IA",
  "Self-hosting": "Alojamento próprio",
  "Export guides": "Guias de exportação",
  Pricing: "Preços",
  Source: "Código-fonte",
  About: "Sobre",
  "Editorial policy": "Política editorial",
  "Supported devices": "Dispositivos suportados",
  "Connect an AI app": "Ligar uma aplicação de IA",
  "MCP reference": "Referência MCP",
  "Preventive care": "Cuidados preventivos",
  "Health calculators": "Calculadoras de saúde",
  "Lab unit converters": "Conversor de unidades de análises",
  Templates: "Modelos para imprimir",
  Compare: "Comparações",
  Changelog: "Histórico de versões",
  Support: "Suporte",
  Terms: "Termos",
  "Privacy policy": "Política de privacidade",
  Subprocessors: "Subcontratantes",
};

/**
 * pt-PT links that go somewhere else than the English link's translation: the
 * preventive-care checklists are English, except Portugal's.
 */
const PT_TARGETS: Readonly<Record<string, NavLink>> = {
  "/preventive-care": {
    href: "/pt/preventive-care/portugal",
    label: "Cuidados preventivos em Portugal",
  },
};

/**
 * A link as a page in `locale` shows it: the pt-PT label, and the pt-PT page
 * when one exists. A link to an English-only page is marked, so the footer
 * can say so.
 */
export function localizeLink(link: NavLink, locale: Locale): NavLink {
  if (locale === "en") return link;
  const target = PT_TARGETS[link.href];
  if (target) return { ...link, ...target };
  const label = PT_LABELS[link.label];
  if (!label) throw new Error(`nav.ts has no pt-PT label for "${link.label}"`);
  const englishOnly = isEnglishOnly(link.href, locale);
  return {
    ...link,
    label,
    href: localHref(link.href, locale),
    ...(englishOnly && { englishOnly }),
  };
}

/** The footer's page links on a page in `locale`. */
export function footerLinks(locale: Locale): NavLink[] {
  return FOOTER_LINKS.map((link) => localizeLink(link, locale));
}

/** Header links that are sections of the home page: in-page anchors there. */
const HOME_SECTIONS = new Set(["/#pricing"]);

/**
 * The header menu for the page at `pathname`: the section the page is in is
 * marked current, and on the home page Pricing is an in-page anchor.
 */
export function headerLinks(pathname: string): NavLink[] {
  const locale = localeOfPath(pathname);
  const prefix: string = LOCALES[locale].path;
  const path = cleanPath(pathname);
  const bare = prefix && path.startsWith(prefix) ? path.slice(prefix.length) || "/" : path;
  return HEADER_LINKS.map((english) => {
    const link = localizeLink(english, locale);
    if (HOME_SECTIONS.has(english.href)) {
      return bare === "/" ? { ...link, href: english.href.slice(1) } : link;
    }
    const current = bare === english.href || bare.startsWith(`${english.href}/`);
    return current ? { ...link, current } : link;
  });
}
