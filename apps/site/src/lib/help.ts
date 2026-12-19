/**
 * The help pages the site renders from `docs/help` (#590): the export guides,
 * the templates and the preventive-care checklists. The Markdown in `docs/help`
 * is the source of truth (it also syncs to the wiki), so this module maps its
 * repository paths to site URLs and back, rewrites its relative links, and
 * holds what each page adds around the Markdown: its H1, its source labels,
 * its related links and its call to action.
 *
 * Pure: no Astro or Vite APIs, so the Markdown plugins (`helpMarkdown.ts`) and
 * the tests can use it.
 */
import { GITHUB_URL, SITE_URL } from "./site";

/** A `docs/help` folder and the site path its pages live under. */
export const HELP_SECTIONS = {
  export: { dir: "docs/help/export", route: "/export", name: "Export guides" },
  templates: { dir: "docs/help/templates", route: "/templates", name: "Templates" },
  "preventive-care": {
    dir: "docs/help/preventive-care",
    route: "/preventive-care",
    name: "Preventive care checklists",
  },
} as const;

export type HelpSection = keyof typeof HELP_SECTIONS;

/** Joins and normalises a POSIX path (`a/b/../c` → `a/c`). */
function normalizePath(path: string): string {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

/**
 * The site path of a repository file under `docs/help`, or undefined when the
 * site has no page for it: `docs/help/export/garmin.md` → `/export/garmin`,
 * `docs/help/export/README.md` → `/export`. The templates' downloads are
 * written at build time (`templates.ts`, #622), not kept in `docs/help`, so
 * the Markdown links them by their site URL.
 */
export function helpRoute(repoPath: string): string | undefined {
  for (const { dir, route } of Object.values(HELP_SECTIONS)) {
    const prefix = `${dir}/`;
    if (!repoPath.startsWith(prefix)) continue;
    const name = repoPath.slice(prefix.length);
    if (name.includes("/") || !name.endsWith(".md")) return undefined;
    const slug = name.slice(0, -".md".length);
    // The templates and preventive-care folders have no README; their index
    // pages are written for the site.
    if (slug === "README") return dir === HELP_SECTIONS.export.dir ? route : undefined;
    return `${route}/${slug}`;
  }
  return undefined;
}

/**
 * A link in a help page, as the site should render it:
 * - a relative link to another help page → its site path;
 * - a relative link to any other repository file → the file on GitHub;
 * - an absolute link to this site → a root-relative path, so the build checks it;
 * - anything else (other sites, `mailto:`, `#anchors`) unchanged.
 */
export function siteHref(href: string, fromRepoPath: string): string {
  if (href.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//")) {
    if (href === SITE_URL || href.startsWith(`${SITE_URL}/`)) {
      return href.slice(SITE_URL.length) || "/";
    }
    return href;
  }
  const [pathPart = "", ...rest] = href.split("#");
  const hash = rest.length > 0 ? `#${rest.join("#")}` : "";
  const fromDir = fromRepoPath.split("/").slice(0, -1).join("/");
  const target = normalizePath(pathPart.startsWith("/") ? pathPart : `${fromDir}/${pathPart}`);
  const route = helpRoute(target);
  if (route) return `${route}${hash}`;
  return `${GITHUB_URL}/blob/main/${target}${hash}`;
}

/** The repository path of a help file from its absolute path on disk, if it is one. */
export function helpRepoPath(absolutePath: string): string | undefined {
  const match = /(?:^|[\\/])(docs[\\/]help[\\/].+)$/.exec(absolutePath);
  return match?.[1]?.split("\\").join("/");
}

/** One entry of a page's "Sources" list. */
export type SourceLink = { href: string; label: string };

/**
 * A page's front-matter sources, each labelled with the text the page itself
 * gives that link (`[USPSTF: Breast Cancer: Screening](…)`), or the address's
 * host when the page never links it. The URL itself is never the label: some
 * addresses contain words the wording rules keep out of the copy
 * (`nhs.uk/tests-and-treatments/…`), and link targets are not copy.
 */
export function sourceLinks(sources: readonly string[], markdown: string): SourceLink[] {
  const labels = new Map<string, string>();
  for (const match of markdown.matchAll(/\[([^\]]+)\]\(\s*<?([^)\s>]+)>?\s*\)/g)) {
    const label = match[1]!.replace(/\s+/g, " ").replace(/[`*_]/g, "").trim();
    if (!labels.has(match[2]!)) labels.set(match[2]!, label);
  }
  return sources.map((href) => ({
    href,
    label: labels.get(href) ?? new URL(href).hostname.replace(/^www\./, ""),
  }));
}

/**
 * The visible heading of an export guide: "Export your Garmin data" →
 * "How to export your Garmin data", the way people search for it.
 */
export function exportGuideHeading(title: string): string {
  return title.replace(/^Export /, "How to export ");
}

/** What a guide's name is in a list: "Export your Garmin data" → "Garmin". */
export function exportGuideName(title: string): string {
  return title.replace(/^Export your /, "").replace(/ data$/, "");
}

/**
 * The device hub (`/devices/<slug>`, #586) for an export guide whose maker's
 * devices sync with the OpenValens app over Bluetooth.
 */
export const EXPORT_DEVICE_HUBS: Readonly<Record<string, { slug: string; brand: string }>> = {
  garmin: { slug: "garmin", brand: "Garmin" },
  "huawei-health": { slug: "huawei", brand: "Huawei and Honor" },
  zepp: { slug: "amazfit", brand: "Amazfit" },
  "mi-fitness": { slug: "xiaomi", brand: "Xiaomi or Redmi band" },
  // Polar's watches don't sync over Bluetooth; its H9 and H10 straps do (#629).
  polar: { slug: "sensors", brand: "Polar H9 or H10 strap" },
};

/**
 * Other pages an export guide links besides its device hub (#629): the
 * `/learn` articles and the free viewer that answer the same searches.
 */
const EXPORT_GUIDE_EXTRAS: Readonly<Record<string, readonly RelatedLink[]>> = {
  fitbit: [
    {
      href: "/learn/data/google-health-app-alternatives",
      label: "Google Health app (ex-Fitbit) alternatives",
    },
    { href: "/learn/data/switch-fitbit-to-garmin", label: "Switching from Fitbit to Garmin" },
  ],
  "health-connect": [
    {
      href: "/tools/health-export-viewer",
      label: "Open your Health Connect export in the free viewer",
    },
    {
      href: "/learn/data/google-fit-retired-what-to-do",
      label: "Google Fit is being retired: what to do with your data",
    },
  ],
  "apple-health": [
    {
      href: "/tools/health-export-viewer",
      label: "Open your Apple Health export in the free viewer",
    },
  ],
};

/**
 * The export guides written in pt-PT too (#629), at `/pt/export/<slug>` from
 * `src/content/pt/export/<slug>.md`, with the name a pt-PT list gives each.
 * `TRANSLATED_PAGES` lists the same paths, and `build.test.ts` checks both.
 */
export const PT_EXPORT_GUIDES: Readonly<Record<string, string>> = {
  withings: "Withings",
  polar: "Polar",
  coros: "COROS",
  suunto: "Suunto",
  "mi-fitness": "Xiaomi Mi Fitness",
  fitbit: "Fitbit (Google)",
  "health-connect": "Health Connect",
};

/** A related-page link under a help page. */
export type RelatedLink = { href: string; label: string };

/**
 * The related pages of an export guide. The device hub is linked only when the
 * site builds hubs (`hasDeviceHubs`); otherwise the devices list stands in.
 */
export function exportGuideRelated(slug: string, hasDeviceHubs: boolean): RelatedLink[] {
  const hub = EXPORT_DEVICE_HUBS[slug];
  const links: RelatedLink[] = [];
  if (hub) {
    links.push(
      hasDeviceHubs
        ? {
            href: `/devices/${hub.slug}`,
            label: `Use your ${hub.brand} with OpenValens over Bluetooth`,
          }
        : { href: "/devices", label: "Devices that sync with the OpenValens app over Bluetooth" },
    );
  }
  links.push(...(EXPORT_GUIDE_EXTRAS[slug] ?? []));
  links.push(
    { href: "/export", label: "Export guides for other apps" },
    { href: "/templates/blood-test-tracker", label: "Blood test tracker template" },
    { href: "/templates/doctor-visit-summary", label: "Doctor visit summary template" },
  );
  return links;
}

/** The "Keep it as a record in OpenValens" box under a help page. */
export type HelpCta = { heading: string; text: string; href: string; label: string };

const CTA_HEADING = "Keep it as a record in OpenValens";
const CTA_LABEL = "Create your OpenValens account";

/**
 * What a template page's call to action says the app does with the same
 * records (#622). No sheet can be imported, and each text says so; the
 * doctor visit summary is a page to print, not a sheet.
 */
const TEMPLATE_CTA_TEXT: Readonly<Record<string, string>> = {
  index:
    "OpenValens can’t import these sheets. In the app you log the same things as you go: meals, blood pressure, lab results and body measurements, each with its date, so you can look back over time.",
  "doctor-visit-summary":
    "OpenValens makes a printable page from your own records for an appointment: lab results, medications, supplements and more, for the period you choose.",
  "blood-test-tracker":
    "OpenValens can’t import this sheet. In the app you log each result under Labs, with the reference range your lab printed, and see each marker’s readings over time.",
  "food-diary":
    "OpenValens can’t import this sheet. In the app you log meals as you eat them, from a food search, a barcode or your own recipes, and see each day’s totals.",
  "food-and-symptom-diary":
    "OpenValens can’t import this sheet. In the app you log meals, and a custom tracker can hold a symptom as a number or a 1–5 scale, so both sit on the same days.",
  "blood-pressure-log":
    "OpenValens can’t import this sheet. In the app you log blood pressure with your pulse, by hand or from a supported Bluetooth cuff, and see your readings over time.",
  "body-measurement-tracker":
    "OpenValens can’t import this sheet. In the app, private body measurements keep your weight, waist, hips, chest, arm and thigh with their dates, visible only to you.",
  "preventive-care-checklist":
    "OpenValens can’t import this sheet. In the app, Preventive care lists the items for your region and age band, and lets you record when you had each one and set your own next date.",
};

/**
 * The call to action of a help page, honest about what OpenValens can bring
 * in: no export file or spreadsheet can be imported today (the guides say so
 * where it matters). `href` is the sign-up link with the page's
 * `?src=site-<section>-<slug>` (#584).
 */
export function helpCta(section: HelpSection, slug: string | undefined, href: string): HelpCta {
  const cta = (text: string): HelpCta => ({ heading: CTA_HEADING, text, href, label: CTA_LABEL });
  if (section === "export") {
    return cta(
      slug
        ? "OpenValens is a private health record you control, on OpenValens Cloud in the EU or on your own server. It can’t import this export file yet: “Bring it into OpenValens” above says what can come in today. Keep the file as your own copy."
        : "OpenValens is a private health record you control, on OpenValens Cloud in the EU or on your own server. It can’t import export files yet. It can read your phone’s health store, sync supported devices over Bluetooth, and keep the lab results you enter.",
    );
  }
  if (section === "templates") {
    return cta(TEMPLATE_CTA_TEXT[slug ?? "index"] ?? TEMPLATE_CTA_TEXT.index!);
  }
  return cta(
    "In the OpenValens app, Preventive care lists these items for your region and age band, and lets you record when you had each one.",
  );
}
