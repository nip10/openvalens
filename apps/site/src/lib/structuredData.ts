/**
 * Schema.org structured data (JSON-LD, #581). It states only what the page
 * itself shows: prices, version and links come from `site.ts` and the root
 * `package.json`, and `scripts/postbuild.ts` fails the build when a block does
 * not parse or disagrees with the page or with those sources.
 *
 * No ratings or reviews: the site shows none. FAQ entries only where a page
 * prints its questions and answers word for word (the `/learn` articles, #617,
 * and the lab unit converters, #618): Google stopped showing FAQ rich results
 * in 2026, but answer engines still read them.
 *
 * A pt-PT page (#595) states the same facts and prices, with its names in
 * Portuguese and `inLanguage: "pt-PT"`; the nodes it shares with the English
 * pages (organization, website, application) keep their `@id`.
 */
import rootPackage from "../../../../package.json";
import {
  APP_STORE_URL,
  CLOUD_PRICES,
  CONTACT_EMAIL,
  LOCALES,
  type Locale,
  GITHUB_URL,
  LEGAL_ENTITY,
  LICENSE_SPDX,
  PLAY_STORE_URL,
  PRICE_CURRENCY,
  SITE_NAME,
  SITE_URL,
  siteUrl,
} from "./site";

export type JsonLd = Record<string, unknown>;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const APPLICATION_ID = `${SITE_URL}/#app`;

/** The released version, as the root `package.json` and the changelog state it. */
export const SOFTWARE_VERSION: string = rootPackage.version;

/** The licence as a URL (schema.org `license` takes a URL or a CreativeWork). */
export const LICENSE_SCHEMA_URL = `https://spdx.org/licenses/${LICENSE_SPDX}.html`;

/** The profiles that identify OpenValens: the repository and the two store listings the site links. */
export const ORGANIZATION_PROFILES = [GITHUB_URL, APP_STORE_URL, PLAY_STORE_URL] as const;

/** The page that says who builds OpenValens, and the one that says how its claims are checked (#585). */
export const ABOUT_PATH = "/about";
export const EDITORIAL_POLICY_PATH = "/editorial-policy";

/**
 * OpenValens as an organization: the company that runs Cloud (`/terms`), its
 * profiles, the page about it and its editorial policy.
 */
export function organizationSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    legalName: LEGAL_ENTITY,
    url: siteUrl("/"),
    logo: `${SITE_URL}/favicon.svg`,
    email: CONTACT_EMAIL,
    sameAs: [...ORGANIZATION_PROFILES],
    mainEntityOfPage: siteUrl(ABOUT_PATH),
    publishingPrinciples: siteUrl(EDITORIAL_POLICY_PATH),
  };
}

/** The site's languages, as `inLanguage` names them. */
const SITE_LANGUAGES = Object.values(LOCALES).map((locale) => locale.hreflang);

/** A locale's path for an English path: `/about` → `/pt/about` in pt-PT. */
function localPath(path: string, locale: Locale): string {
  const prefix: string = LOCALES[locale].path;
  if (!prefix) return path;
  return path === "/" ? prefix : `${prefix}${path}`;
}

export function webSiteSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: siteUrl("/"),
    inLanguage: SITE_LANGUAGES,
    publisher: { "@id": ORGANIZATION_ID },
    publishingPrinciples: siteUrl(EDITORIAL_POLICY_PATH),
  };
}

/** `/about`: the page about the organization. */
export function aboutPageSchema(locale: Locale = "en"): JsonLd {
  const { "@context": _context, ...organization } = organizationSchema();
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: siteUrl(localPath(ABOUT_PATH, locale)),
    name: locale === "pt" ? `Sobre o ${SITE_NAME}` : `About ${SITE_NAME}`,
    ...(locale !== "en" && { inLanguage: LOCALES[locale].hreflang }),
    mainEntity: organization,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/**
 * A translated page (#595) as a WebPage in its language, part of the site.
 * `BaseLayout` adds it to every pt-PT page that has no page node of its own.
 */
export function webPageSchema(
  path: string,
  title: string,
  description: string,
  locale: Locale,
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: siteUrl(path),
    name: title,
    description,
    inLanguage: LOCALES[locale].hreflang,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

function cloudOffer(
  price: (typeof CLOUD_PRICES)[keyof typeof CLOUD_PRICES],
  name: string,
  locale: Locale,
): JsonLd {
  return {
    "@type": "Offer",
    name,
    price: price.amount,
    priceCurrency: PRICE_CURRENCY,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: price.amount,
      priceCurrency: PRICE_CURRENCY,
      billingDuration: price.billingDuration,
      valueAddedTaxIncluded: true,
    },
    url: siteUrl(localPath("/", locale)) + "#pricing",
  };
}

/**
 * OpenValens itself, on the home page: the apps and the web app, the Cloud
 * plans and the free self-hosted software, with its licence.
 */
export function softwareApplicationSchema(locale: Locale = "en"): JsonLd {
  const pt = locale === "pt";
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": APPLICATION_ID,
    name: SITE_NAME,
    url: siteUrl(localPath("/", locale)),
    ...(locale !== "en" && { inLanguage: LOCALES[locale].hreflang }),
    applicationCategory: "HealthApplication",
    operatingSystem: "iOS, Android, Web, Linux (Docker)",
    softwareVersion: SOFTWARE_VERSION,
    license: LICENSE_SCHEMA_URL,
    downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
    offers: [
      cloudOffer(
        CLOUD_PRICES.monthly,
        pt ? "OpenValens Cloud, mensal" : "OpenValens Cloud, monthly",
        locale,
      ),
      cloudOffer(
        CLOUD_PRICES.yearly,
        pt ? "OpenValens Cloud, anual" : "OpenValens Cloud, yearly",
        locale,
      ),
      {
        "@type": "Offer",
        name: pt ? "Alojamento próprio" : "Self-hosted",
        price: "0",
        priceCurrency: PRICE_CURRENCY,
        url: siteUrl(localPath("/self-hosting", locale)),
      },
    ],
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/**
 * The source code, with its repository and licence. `codeRepository` belongs
 * to SoftwareSourceCode in schema.org, so it is a node of its own that points
 * at the application.
 */
export function softwareSourceCodeSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: SITE_NAME,
    codeRepository: GITHUB_URL,
    license: LICENSE_SCHEMA_URL,
    programmingLanguage: "TypeScript",
    targetProduct: { "@id": APPLICATION_ID },
    author: { "@id": ORGANIZATION_ID },
  };
}

/** The home page's blocks. */
export function homeStructuredData(locale: Locale = "en"): JsonLd[] {
  return [
    organizationSchema(),
    webSiteSchema(),
    softwareApplicationSchema(locale),
    softwareSourceCodeSchema(),
  ];
}

export type Crumb = { name: string; path: string };

/** The first crumb of a trail: the home page in the page's language. */
export function homeCrumb(locale: Locale = "en"): Crumb {
  return locale === "pt"
    ? { name: "Início", path: localPath("/", locale) }
    : { name: "Home", path: "/" };
}

/** Home → … → this page, as the page's header and title show it. */
export function breadcrumbSchema(trail: readonly Crumb[], locale: Locale = "en"): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [homeCrumb(locale), ...trail].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: siteUrl(crumb.path),
    })),
  };
}

/**
 * A free tool that runs in the browser, such as the health export viewer
 * (#596) or a lab unit converter (#618).
 */
export function webApplicationSchema(tool: {
  name: string;
  path: string;
  description: string;
  featureList: readonly string[];
  /** What the browser needs; the export viewer's default. */
  browserRequirements?: string;
  locale?: Locale;
}): JsonLd {
  const locale = tool.locale ?? "en";
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: siteUrl(tool.path),
    description: tool.description,
    ...(locale !== "en" && { inLanguage: LOCALES[locale].hreflang }),
    applicationCategory: "HealthApplication",
    operatingSystem:
      locale === "pt" ? "Qualquer (corre num navegador)" : "Any (runs in a web browser)",
    browserRequirements: tool.browserRequirements ?? "Requires JavaScript and WebAssembly.",
    isAccessibleForFree: true,
    featureList: [...tool.featureList],
    offers: { "@type": "Offer", price: "0", priceCurrency: PRICE_CURRENCY },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** A list of named links on a page, such as the device families on `/devices`. */
export function itemListSchema(name: string, items: readonly Crumb[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: siteUrl(item.path),
    })),
  };
}

/** The changelog's latest release of the application (the full node is on the home page). */
export function releaseSchema(version: string, date: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": APPLICATION_ID,
    name: SITE_NAME,
    applicationCategory: "HealthApplication",
    operatingSystem: "iOS, Android, Web, Linux (Docker)",
    softwareVersion: version,
    dateModified: date,
    releaseNotes: siteUrl("/changelog"),
  };
}

/**
 * The self-hosted software on `/self-hosting` (#588): the same application
 * node as the home page's, with the free self-hosted offer only.
 */
export function selfHostedSoftwareSchema(locale: Locale = "en"): JsonLd {
  const url = siteUrl(localPath("/self-hosting", locale));
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": APPLICATION_ID,
    name: SITE_NAME,
    url,
    ...(locale !== "en" && { inLanguage: LOCALES[locale].hreflang }),
    applicationCategory: "HealthApplication",
    operatingSystem: "Linux (Docker)",
    softwareVersion: SOFTWARE_VERSION,
    license: LICENSE_SCHEMA_URL,
    offers: {
      "@type": "Offer",
      name: locale === "pt" ? "Alojamento próprio" : "Self-hosted",
      price: "0",
      priceCurrency: PRICE_CURRENCY,
      url,
    },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** What a `/learn` article (#617) states about itself, for its JSON-LD. */
export type LearnPageFacts = {
  path: string;
  title: string;
  description: string;
  locale: Locale;
  /** The day it was last checked against its sources (`updated`). */
  checked: string;
  /** The page's change date (`dcterms.modified`). */
  modified: string;
  /** Who checked it: the OpenValens team, or a named person. */
  reviewed: string;
  /** A YMYL category: a MedicalWebPage with its review date and reviewer. */
  medical: boolean;
  /** The source URLs, each linked on the page. */
  sources: readonly string[];
};

/**
 * A `/learn` article: a MedicalWebPage (with `lastReviewed` and `reviewedBy`)
 * for the lab, wearable, nutrition and preventive-care pages, an Article for
 * the others. `citation` lists the sources the page links.
 */
export function learnPageSchema(page: LearnPageFacts): JsonLd {
  const team = page.reviewed === "OpenValens team";
  const reviewer = team
    ? { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE_NAME }
    : { "@type": "Person", name: page.reviewed };
  return {
    "@context": "https://schema.org",
    "@type": page.medical ? "MedicalWebPage" : "Article",
    ...(page.medical ? {} : { headline: page.title }),
    name: page.title,
    description: page.description,
    url: siteUrl(page.path),
    inLanguage: LOCALES[page.locale].hreflang,
    dateModified: page.modified,
    ...(page.medical
      ? { lastReviewed: page.checked, reviewedBy: reviewer }
      : { author: team ? { "@id": ORGANIZATION_ID } : reviewer }),
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    citation: [...page.sources],
  };
}

/** The questions and answers a page prints, word for word (`postbuild.ts` checks it). */
export function faqPageSchema(
  path: string,
  faq: readonly { q: string; a: string }[],
  locale: Locale,
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: siteUrl(path),
    inLanguage: LOCALES[locale].hreflang,
    mainEntity: faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** Serialises a block for a `<script type="application/ld+json">`, safe inside HTML. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
}
