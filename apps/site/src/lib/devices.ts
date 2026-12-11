/**
 * The supported-devices page (`/devices`, Issue #445), generated at build time
 * from the direct-device allowlist and each model's support status
 * (`packages/health-record/src/device-support-status.ts`).
 *
 * The page lists every registered model with its status. The home page's
 * device count ({@link supportedDeviceCount}) counts "Supported" models only.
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
  platformSupportCounts,
} from "../../../../packages/health-record/src/device-platform-support";

export const STATUS_LABELS: Readonly<Record<DeviceSupportStatus, string>> = {
  supported: "Supported",
  experimental: "Experimental",
};

export const STATUS_DESCRIPTIONS: Readonly<Record<DeviceSupportStatus, string>> = {
  supported: "Records from this model sync to the OpenValens app over Bluetooth.",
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

function statusBadge(status: DeviceSupportStatus): string {
  return `<span class="status status-${slug(status)}">${STATUS_LABELS[status]}</span>`;
}

type Counts = Record<DeviceSupportStatus, number>;

function countsOf(statuses: readonly DeviceSupportStatus[]): Counts {
  const counts: Counts = { supported: 0, experimental: 0 };
  for (const status of statuses) counts[status] += 1;
  return counts;
}

function countsLine(counts: Counts): string {
  return DEVICE_SUPPORT_STATUSES.filter((status) => counts[status] > 0)
    .map((status) => `${counts[status]} ${STATUS_LABELS[status].toLowerCase()}`)
    .join(" · ");
}

/** The status legend with model counts (`__DEVICE_SUMMARY__`). */
export function renderDeviceSummary(): string {
  const list = directDeviceSupportList();
  const counts = countsOf(list.map((model) => model.support.status));
  const rows = DEVICE_SUPPORT_STATUSES.map(
    (status) =>
      `<div class="status-row"><dt>${statusBadge(status)} <span class="status-count">${counts[status]} ${counts[status] === 1 ? "model" : "models"}</span></dt><dd>${STATUS_DESCRIPTIONS[status]}</dd></div>`,
  );
  const families = FAMILY_ORDER.map((family) => {
    const size = list.filter((model) => model.family === family).length;
    return `<li><a href="#${family}">${escapeHtml(FAMILY_LABELS[family])}</a> <span class="status-count">${size}</span></li>`;
  });
  return [
    `<dl class="status-legend">`,
    ...rows,
    `</dl>`,
    `<nav aria-label="Device families"><ul class="family-nav">`,
    ...families,
    `</ul></nav>`,
  ].join("\n");
}

/** One section per family, models in name order (`__DEVICE_FAMILIES__`). */
export function renderDeviceFamilies(): string {
  const list = directDeviceSupportList();
  return FAMILY_ORDER.map((family) => {
    const models = list
      .filter((model) => model.family === family)
      .sort((a, b) => collator.compare(a.displayName, b.displayName));
    const items = models.map((model) => {
      const note =
        model.support.status === "experimental"
          ? `<span class="device-note">${REASON_NOTES[model.support.reason]}</span>`
          : "";
      return `<li><span class="device-name">${escapeHtml(model.displayName)}</span>${statusBadge(model.support.status)}${note}</li>`;
    });
    return [
      `<section class="device-family" id="${family}" aria-labelledby="${family}-title">`,
      `<h2 id="${family}-title">${escapeHtml(FAMILY_LABELS[family])}</h2>`,
      `<p class="meta">${models.length} ${models.length === 1 ? "model" : "models"}: ${countsLine(countsOf(models.map((model) => model.support.status)))}</p>`,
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
  "packages/health-record/src/direct-device-models.ts",
  "packages/health-record/src/device-platform-support.ts",
] as const;

/** Each family's section on `/devices`, in page order, for the page's ItemList. */
export function deviceFamilyLinks(): { name: string; path: string }[] {
  return FAMILY_ORDER.map((family) => ({
    name: FAMILY_LABELS[family],
    path: `/devices#${family}`,
  }));
}

/** When the upstream Gadgetbridge catalog snapshot was retrieved (`YYYY-MM-DD`). */
export function deviceCatalogDate(): string {
  return GADGETBRIDGE_CATALOG.meta.retrievedAt.slice(0, 10);
}
