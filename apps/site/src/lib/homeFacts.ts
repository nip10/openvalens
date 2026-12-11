/**
 * The home page's "In figures" strip (#583): facts counted at build time from
 * the repository, never typed into the copy, so they stay true when the data
 * changes. Each fact starts with its figure and has a source line that links
 * where the figure comes from; `build.test.ts` fails when a fact has no link.
 *
 * Ported from Wonder Money's `homeFacts.ts` (#932).
 */
import {
  LOCALES as APP_LOCALES,
  type Locale as AppLocale,
} from "../../../../packages/i18n/src/locales";
import { formatReleaseDate, type ReleaseNotes } from "./changelog";
import { platformDeviceCounts, supportedDeviceCountLabel } from "./devices";
import { GITHUB_URL, LICENSE_URL } from "./site";

export type HomeFactKey = "devices" | "releases" | "exports" | "licence" | "languages";

export type HomeFact = {
  key: HomeFactKey;
  /** The figure the sentence starts with ("280+", "10"). */
  figure: string;
  /** The rest of the sentence, after the figure. */
  text: string;
  /** Where the figure comes from: `before`, then the link, then `after`. */
  source: { before: string; link: { href: string; label: string }; after: string };
};

/** The app's languages in English, typed over every shipped locale. */
export const APP_LANGUAGE_NAMES: Readonly<Record<AppLocale, string>> = {
  en: "English",
  "pt-PT": "Portuguese (Portugal)",
};

/**
 * What a member can export, as `/support#export` and `/privacy` describe it:
 * the whole record as JSON, chosen records as CSV or a printable page
 * (`packages/clinical-export`: `csv`, and `pdf`, which renders printable HTML).
 */
export const EXPORT_FORMATS = ["JSON", "CSV", "a printable page"] as const;

/** The source file the language count is read from, for its link and the page's `lastmod`. */
export const APP_LOCALES_FILE = "packages/i18n/src/locales.ts";

export type HomeFactInputs = {
  /** Supported models that sync on each phone without a caveat. */
  devices: { android: number; ios: number };
  /** Every release, newest first (`readReleases()`). */
  releases: readonly Pick<ReleaseNotes, "version" | "date">[];
  languages: readonly AppLocale[];
};

function listInWords(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

export function buildHomeFacts(inputs: HomeFactInputs): HomeFact[] {
  const latest = inputs.releases[0];
  const first = inputs.releases.at(-1);
  if (!latest || !first) throw new Error("the home page's facts need at least one release");
  return [
    {
      key: "devices",
      figure: supportedDeviceCountLabel(inputs.devices.android),
      text: `devices sync with the Android app over Bluetooth, and ${supportedDeviceCountLabel(inputs.devices.ios)} with the iPhone app, without the maker’s app.`,
      source: {
        before: "Counted from the app’s code: ",
        link: { href: "/devices", label: "supported devices" },
        after: ".",
      },
    },
    {
      key: "releases",
      figure: String(inputs.releases.length),
      text: `releases since ${formatReleaseDate(first.date)}. The latest, version ${latest.version}, came out on ${formatReleaseDate(latest.date)}.`,
      source: {
        before: "Every release’s notes: ",
        link: { href: "/changelog", label: "changelog" },
        after: ".",
      },
    },
    {
      key: "exports",
      figure: String(EXPORT_FORMATS.length),
      text: `export formats: your whole record as ${EXPORT_FORMATS[0]}, chosen records as ${EXPORT_FORMATS[1]} or ${EXPORT_FORMATS[2]}.`,
      source: {
        before: "How to export: ",
        link: { href: "/support#export", label: "support" },
        after: ".",
      },
    },
    {
      key: "licence",
      figure: "AGPL",
      text: "v3.0 or later: the code of the server, the web app and the phone apps is public, and Cloud runs the same code.",
      source: {
        before: "The licence: ",
        link: { href: LICENSE_URL, label: "LICENSE on GitHub" },
        after: ".",
      },
    },
    {
      key: "languages",
      figure: String(inputs.languages.length),
      text: `languages in the app: ${listInWords(inputs.languages.map((locale) => APP_LANGUAGE_NAMES[locale]))}.`,
      source: {
        before: "The app’s list of languages: ",
        link: {
          href: `${GITHUB_URL}/blob/main/${APP_LOCALES_FILE}`,
          label: "locales.ts on GitHub",
        },
        after: ".",
      },
    },
  ];
}

/** The facts from the repository's data. */
export function homeFacts(releases: readonly ReleaseNotes[]): HomeFact[] {
  const counts = platformDeviceCounts();
  return buildHomeFacts({
    devices: { android: counts.android.sync, ios: counts.ios.sync },
    releases,
    languages: APP_LOCALES,
  });
}
