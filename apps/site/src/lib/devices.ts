/**
 * The supported-devices page (`/devices`, Issue #445), generated at build time
 * from the direct-device allowlist and each model's support status
 * (`packages/health-record/src/device-support-status.ts`).
 *
 * The page lists every registered model with its status. The home page's
 * device count ({@link supportedDeviceCount}) counts "Supported" models only.
 *
 * The generated list takes its words from a {@link DeviceListText}: English
 * here, pt-PT in `src/i18n/pt-PT/devices.ts` (#595).
 */
import {
  type DeviceSupportStatus,
  DEVICE_SUPPORT_STATUSES,
  directDeviceSupportList,
  type ExperimentalReason,
} from "../../../../packages/health-record/src/device-support-status";
import type { DirectDeviceFamily } from "../../../../packages/health-record/src/direct-device-models";
import { GADGETBRIDGE_CATALOG } from "../../../../packages/health-record/src/device-catalog";
import {
  type PlatformCounts,
  type DevicePlatformSupport,
  directDevicePlatformList,
  platformSupportCounts,
} from "../../../../packages/health-record/src/device-platform-support";

export const STATUS_LABELS: Readonly<Record<DeviceSupportStatus, string>> = {
  supported: "Supported",
  experimental: "Experimental",
};

export const STATUS_DESCRIPTIONS: Readonly<Record<DeviceSupportStatus, string>> = {
  supported:
    "The app implements Bluetooth sync. Check the model table for phone limits and separate hardware tests.",
  experimental:
    "It may not work yet. The note says why: no records sync from it yet, Pebble sync is new, or Gadgetbridge, whose protocol work OpenValens builds on, marks it experimental.",
};

export const REASON_NOTES: Readonly<Record<ExperimentalReason, string>> = {
  no_records_yet: "No records sync from this model yet",
  upstream_experimental: "Experimental in Gadgetbridge",
  new_capture_path: "Pebble sync is new",
};

/**
 * Section heading per family, in page order (the best-known brands first).
 * Typed over every family, so a family added to the allowlist fails type checks
 * until it has a heading.
 */
export const FAMILY_LABELS: Readonly<Record<DirectDeviceFamily, string>> = {
  garmin: "Garmin",
  huawei: "Huawei and Honor",
  zepp_os: "Amazfit (Zepp OS)",
  huami_legacy: "Older Amazfit, Zepp and Mi Band",
  xiaomi: "Xiaomi, Mi and Redmi",
  pebble: "Pebble",
  fossil_hr: "Fossil and Skagen hybrids",
  casio: "Casio",
  bangle_js: "Bangle.js",
  colmi_ring: "Colmi and Yawell rings",
  gloryfit: "GloryFit watches (Haylou, IMIKI, Kieslect and others)",
  moyoung: "Moyoung watches",
  fitpro: "FitPro bands",
  ble_gatt: "Heart-rate straps, blood-pressure cuffs, thermometers and PineTime",
  ble_scale: "Smart scales",
};

const FAMILY_ORDER = Object.keys(FAMILY_LABELS) as DirectDeviceFamily[];

/**
 * Each family's hub, `/devices/<slug>` (#586). Readable and stable: changing a
 * slug breaks indexed URLs.
 */
export const FAMILY_SLUGS: Readonly<Record<DirectDeviceFamily, string>> = {
  garmin: "garmin",
  huawei: "huawei",
  zepp_os: "amazfit",
  huami_legacy: "mi-band",
  xiaomi: "xiaomi",
  pebble: "pebble",
  fossil_hr: "fossil",
  casio: "casio",
  bangle_js: "bangle-js",
  colmi_ring: "colmi-rings",
  gloryfit: "gloryfit",
  moyoung: "moyoung",
  fitpro: "fitpro",
  ble_gatt: "sensors",
  ble_scale: "scales",
};

export function hubPath(family: DirectDeviceFamily): string {
  return `/devices/${FAMILY_SLUGS[family]}`;
}

/**
 * The note of a "no records yet" model that the code syncs on Android anyway
 * (the Huawei/Honor Bluetooth Classic watches): saying "no records sync"
 * would contradict its Android column.
 */
export const ANDROID_SYNC_NEW_NOTE = "Android sync is new";

/** Why an experimental model is experimental, consistent with where it syncs. */
export function experimentalNote(
  reason: ExperimentalReason,
  platforms: DevicePlatformSupport,
  text: Pick<DeviceListText, "reasonNotes" | "androidSyncNew"> = DEVICE_LIST_TEXT,
): string {
  return reason === "no_records_yet" && platforms.android.level === "sync"
    ? text.androidSyncNew
    : text.reasonNotes[reason];
}

/** The words of the generated device list, in one language. */
export type DeviceListText = {
  familyLabels: Readonly<Record<DirectDeviceFamily, string>>;
  statusLabels: Readonly<Record<DeviceSupportStatus, string>>;
  statusDescriptions: Readonly<Record<DeviceSupportStatus, string>>;
  reasonNotes: Readonly<Record<ExperimentalReason, string>>;
  androidSyncNew: string;
  /** "1 model", "12 models". */
  models: (count: number) => string;
  /** "12 supported", "3 experimental": a family's tally. */
  statusCount: (status: DeviceSupportStatus, count: number) => string;
  /** The line under the legend, with the platform counts in `<strong>`. */
  platformCounts: (counts: { android: number; ios: number; iosWithLimit: number }) => string;
  familiesLabel: string;
  /** A family's meta line after its model count: "sync on iPhone: 12, on Android: 14". */
  familySync: (ios: number, android: number) => string;
  /** The link to a family's hub. */
  hubLink: (label: string) => string;
  /** A family's hub path (`/devices/garmin`, `/pt/devices/garmin`). */
  hubPath: (family: DirectDeviceFamily) => string;
};

/**
 * Supported models that sync on each phone (#586): `android` and `ios` count
 * sync without a limit, `iosWithLimit` the ones that sync on iPhone with one.
 * The home page's device headline can state both.
 */
export function supportedPlatformCounts(): { android: number; ios: number; iosWithLimit: number } {
  const counts = platformSupportCounts({ status: "supported" });
  return {
    android: counts.android.sync + counts.android.syncWithCaveat,
    ios: counts.ios.sync,
    iosWithLimit: counts.ios.syncWithCaveat,
  };
}

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slug(status: DeviceSupportStatus): string {
  return status.replaceAll("_", "-");
}

function statusBadge(status: DeviceSupportStatus, text: DeviceListText): string {
  return `<span class="status status-${slug(status)}">${text.statusLabels[status]}</span>`;
}

type Counts = Record<DeviceSupportStatus, number>;

function countsOf(statuses: readonly DeviceSupportStatus[]): Counts {
  const counts: Counts = { supported: 0, experimental: 0 };
  for (const status of statuses) counts[status] += 1;
  return counts;
}

function countsLine(counts: Counts, text: DeviceListText): string {
  return DEVICE_SUPPORT_STATUSES.filter((status) => counts[status] > 0)
    .map((status) => text.statusCount(status, counts[status]))
    .join(" · ");
}

/** The status legend with model counts (`__DEVICE_SUMMARY__`). */
export function renderDeviceSummary(text: DeviceListText = DEVICE_LIST_TEXT): string {
  const list = directDeviceSupportList();
  const counts = countsOf(list.map((model) => model.support.status));
  const rows = DEVICE_SUPPORT_STATUSES.map(
    (status) =>
      `<div class="status-row"><dt>${statusBadge(status, text)} <span class="status-count">${text.models(counts[status])}</span></dt><dd>${text.statusDescriptions[status]}</dd></div>`,
  );
  const families = FAMILY_ORDER.map((family) => {
    const size = list.filter((model) => model.family === family).length;
    return `<li><a href="#${family}">${escapeHtml(text.familyLabels[family])}</a> <span class="status-count">${size}</span></li>`;
  });
  return [
    `<dl class="status-legend">`,
    ...rows,
    `</dl>`,
    `<p class="platform-counts">${text.platformCounts(supportedPlatformCounts())}</p>`,
    `<nav aria-label="${text.familiesLabel}"><ul class="family-nav">`,
    ...families,
    `</ul></nav>`,
  ].join("\n");
}

/** One section per family, models in name order (`__DEVICE_FAMILIES__`). */
export function renderDeviceFamilies(text: DeviceListText = DEVICE_LIST_TEXT): string {
  const list = directDevicePlatformList();
  return FAMILY_ORDER.map((family) => {
    const models = list
      .filter((model) => model.family === family)
      .sort((a, b) => collator.compare(a.displayName, b.displayName));
    const items = models.map((model) => {
      const note =
        model.support.status === "experimental"
          ? `<span class="device-note">${experimentalNote(model.support.reason, model.platforms, text)}</span>`
          : "";
      return `<li><span class="device-name">${escapeHtml(model.displayName)}</span>${statusBadge(model.support.status, text)}${note}</li>`;
    });
    const syncing = (platform: "ios" | "android") =>
      models.filter((model) => model.platforms[platform].level === "sync").length;
    return [
      `<section class="device-family" id="${family}" aria-labelledby="${family}-title">`,
      `<h2 id="${family}-title">${escapeHtml(text.familyLabels[family])}</h2>`,
      `<p class="meta">${text.models(models.length)}: ${countsLine(countsOf(models.map((model) => model.support.status)), text)} · ${text.familySync(syncing("ios"), syncing("android"))}</p>`,
      `<p class="family-hub"><a href="${text.hubPath(family)}">${escapeHtml(text.hubLink(text.familyLabels[family]))}</a></p>`,
      `<ul class="device-list">`,
      ...items,
      `</ul>`,
      `</section>`,
    ].join("\n");
  }).join("\n");
}

/** How many registered models are "Supported". */
export function supportedDeviceCount(): number {
  return directDeviceSupportList().filter((model) => model.support.status === "supported").length;
}

/**
 * How many registered models have `status`, of one family (its key in
 * `direct-device-models.ts`) or of all. Fills the device-figure tokens of the
 * comparison research (`{{supported:garmin}}`, `comparisonResearch.ts`), so
 * the `/compare` pages state the live counts.
 */
export function deviceFigures(status: DeviceSupportStatus, family?: string): number {
  if (family !== undefined && !(family in FAMILY_LABELS)) {
    throw new Error(`unknown device family "${family}" (one of ${FAMILY_ORDER.join(", ")})`);
  }
  return directDeviceSupportList().filter(
    (model) => model.support.status === status && (family === undefined || model.family === family),
  ).length;
}

/**
 * The home page's device count (`__SUPPORTED_DEVICE_COUNT__`), rounded down to
 * a multiple of ten with a "+", so it never overstates: 284 → "280+".
 */
export function supportedDeviceCountLabel(count = supportedDeviceCount()): string {
  return count < 10 ? String(count) : `${Math.floor(count / 10) * 10}+`;
}

/**
 * iPhone and Android support of the "Supported" models, or of one family's
 * (`device-platform-support.ts`, #601). Bluetooth Classic models, such as the
 * Garmin Edge bike computers, sync only on Android, so the iPhone figure is
 * smaller: the site states both, never the Android figure alone.
 */
export function platformDeviceCounts(family?: DirectDeviceFamily): PlatformCounts {
  return platformSupportCounts({ status: "supported", family });
}

/** Brand names that start a registered model's display name. */
export function registeredBrands(): Set<string> {
  return new Set(directDeviceSupportList().map((model) => model.displayName.split(" ")[0]!));
}

/**
 * The files the device list is generated from (repository-relative). Their
 * recorded change dates (`src/data/lastmod.json`) date `/devices` in the
 * sitemap, with {@link deviceCatalogDate}.
 */
export const DEVICE_DATA_FILES = [
  "packages/health-record/src/device-support-status.ts",
  "apps/site/src/lib/device-evidence.ts",
  "packages/health-record/src/direct-device-models.ts",
  "packages/health-record/src/device-platform-support.ts",
  "packages/health-record/src/device-capabilities.ts",
] as const;

/** Each family's hub, in page order, for the `/devices` ItemList. */
export function deviceFamilyLinks(
  text: Pick<DeviceListText, "familyLabels" | "hubPath"> = DEVICE_LIST_TEXT,
): { name: string; path: string }[] {
  return FAMILY_ORDER.map((family) => ({
    name: text.familyLabels[family],
    path: text.hubPath(family),
  }));
}

/** The English words of the generated list. */
export const DEVICE_LIST_TEXT: DeviceListText = {
  familyLabels: FAMILY_LABELS,
  statusLabels: STATUS_LABELS,
  statusDescriptions: STATUS_DESCRIPTIONS,
  reasonNotes: REASON_NOTES,
  androidSyncNew: ANDROID_SYNC_NEW_NOTE,
  models: (count) => `${count} ${count === 1 ? "model" : "models"}`,
  statusCount: (status, count) => `${count} ${STATUS_LABELS[status].toLowerCase()}`,
  platformCounts: ({ android, ios, iosWithLimit }) =>
    `Supported models that sync: <strong>${android} on Android</strong> · <strong>${ios} on iPhone</strong>${iosWithLimit > 0 ? `, plus ${iosWithLimit} on iPhone with a limit` : ""}.`,
  familiesLabel: "Device families",
  familySync: (ios, android) => `sync on iPhone: ${ios}, on Android: ${android}`,
  hubLink: (label) => `${label}: what syncs, iPhone and Android, setup`,
  hubPath,
};

/** When the upstream Gadgetbridge catalog snapshot was retrieved (`YYYY-MM-DD`). */
export function deviceCatalogDate(): string {
  return GADGETBRIDGE_CATALOG.meta.retrievedAt.slice(0, 10);
}
