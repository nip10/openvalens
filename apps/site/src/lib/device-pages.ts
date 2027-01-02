/**
 * The device hubs (`/devices/<brand>`) and model pages
 * (`/devices/<brand>/<model>`), #586: what the pages say, generated at build
 * time from the allowlist, each model's support status, its iPhone and
 * Android support and what it syncs (`packages/health-record/src/device-*.ts`).
 *
 * A model gets a page of its own only when it passes the minimum-content bar
 * ({@link modelPageFacts}): it is Supported and the data says something about
 * it that its brand hub's defaults do not. The popular models people search
 * for (#628, `device-model-groups.ts`) get a page too, with their size and
 * edition variants merged onto it and facts from the same data
 * ({@link featuredFacts}). Every other model is a row on its hub, so no page
 * is a copy of another with a different name.
 *
 * The pages never claim iPhone sync the data does not give: every platform
 * statement comes from `devicePlatformSupport`.
 */
import {
  experimentalNote,
  FAMILY_LABELS,
  FAMILY_SLUGS,
  DEVICE_DATA_FILES,
  deviceCatalogDate,
  hubPath,
  STATUS_DESCRIPTIONS,
  STATUS_LABELS,
} from "./devices";
import { FEATURED_MODEL_GROUPS, type FeaturedModelGroup } from "./device-model-groups";
import { latestDate } from "./lastmod";
import {
  DEVICE_METRICS,
  deviceCapabilities,
  deviceMetrics,
  FAMILY_CAPABILITIES,
  type DeviceCaptureMode,
  type DeviceMetric,
  type DeviceSetupStep,
} from "../../../../packages/health-record/src/device-capabilities";
import { findGadgetbridgeDevice } from "../../../../packages/health-record/src/device-catalog";
import type { ExperimentalReason } from "../../../../packages/health-record/src/device-support-status";
import {
  type DeviceDataPath,
  type DevicePlatform,
  type DirectDevicePlatformEntry,
  directDevicePlatformList,
  familyPlatformSupport,
  isGarminEdge,
  type PlatformCaveat,
  type PlatformSupport,
  type PlatformSupportLevel,
} from "../../../../packages/health-record/src/device-platform-support";
import type { DirectDeviceFamily } from "../../../../packages/health-record/src/direct-device-models";

/** What a brand hub says besides the data: how people search for it. Its path is `FAMILY_SLUGS`. */
export type FamilyPage = Readonly<{
  /** How the copy names a device of this family: "your Garmin". */
  brand: string;
  /** The maker's app, as a sentence names it, or null when the device has none. */
  makerApp: string | null;
  /** The maker account people might expect to need, or null. */
  makerAccount: string | null;
  /** The hub's `<h1>`, phrased like the searches it answers. */
  heading: string;
  /** Meta description, at most 160 characters. */
  description: string;
  /** Maker scores that stay in the maker's app, such as Body Battery. */
  makerScores?: string;
  /** One short line about what syncs, where the family has a limit worth saying. */
  syncNote?: string;
  /** For the pairing-key step: Gadgetbridge's guide to getting the key. */
  keyGuideUrl?: string;
  /**
   * How the records arrive, from the family's protocol code, for the popular
   * models' pages (#628). Not on the hub.
   */
  dataNote?: string;
}>;

const HUAMI_KEY_GUIDE = "https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/";
const FOSSIL_KEY_GUIDE = "https://gadgetbridge.org/basics/pairing/fossil-server/";

/**
 * One hub per family, in the order of `/devices`. Typed over every family, so
 * a family added to the allowlist fails type checks until it has a hub.
 */
export const FAMILY_PAGES: Readonly<Record<DirectDeviceFamily, FamilyPage>> = {
  garmin: {
    brand: "Garmin",
    makerApp: "Garmin Connect",
    makerAccount: "Garmin",
    heading: "Use your Garmin without Garmin Connect",
    description:
      "Sync steps, heart rate, sleep, HRV, SpO₂ and workouts from your Garmin to your own records over Bluetooth. No Garmin Connect, no Garmin account.",
    makerScores: "Body Battery and Training Readiness",
    dataNote:
      "The app reads the watch’s own activity files (FIT files), the same files Garmin Connect reads. Body Battery and Training Readiness stay in Garmin Connect.",
  },
  huawei: {
    brand: "Huawei or Honor",
    makerApp: "Huawei Health",
    makerAccount: "Huawei",
    heading: "Use your Huawei or Honor without Huawei Health",
    description:
      "Sync steps, heart rate and sleep from your Huawei or Honor band or watch to your own records over Bluetooth. No Huawei Health, no Huawei ID.",
  },
  zepp_os: {
    brand: "Amazfit",
    makerApp: "the Zepp app",
    makerAccount: "Zepp",
    heading: "Use your Amazfit without the Zepp app",
    description:
      "Sync steps, heart rate and sleep from your Amazfit watch to your own records over Bluetooth, without the Zepp app. You need its pairing key once.",
    makerScores: "PAI and Readiness",
    syncNote: "On older models, sleep is estimated from activity minutes.",
    keyGuideUrl: HUAMI_KEY_GUIDE,
    dataNote: "Steps arrive minute by minute, each minute with its heart rate.",
  },
  huami_legacy: {
    brand: "Mi Band or older Amazfit",
    makerApp: "Zepp Life",
    makerAccount: "Zepp or Mi",
    heading: "Use your Mi Band or older Amazfit without Zepp Life",
    description:
      "Sync steps, heart rate and sleep from your Mi Band, Amazfit Bip, GTR or GTS to your own records over Bluetooth, without Zepp Life.",
    makerScores: "PAI",
    keyGuideUrl: HUAMI_KEY_GUIDE,
  },
  xiaomi: {
    brand: "Xiaomi or Redmi",
    makerApp: "Mi Fitness",
    makerAccount: "Xiaomi",
    heading: "Use your Xiaomi or Redmi without Mi Fitness",
    description:
      "Sync steps from your Xiaomi Smart Band, Redmi Watch or Xiaomi Watch to your own records over Bluetooth, without Mi Fitness.",
    syncNote: "Only steps sync for now.",
    keyGuideUrl: HUAMI_KEY_GUIDE,
    dataNote:
      "Only steps sync for now: the app reads them from the band’s daily activity files. Heart rate and sleep don’t sync from it yet.",
  },
  pebble: {
    brand: "Pebble",
    makerApp: "the Pebble app",
    makerAccount: null,
    heading: "Sync your Pebble’s steps and sleep",
    description:
      "Sync steps, sleep and heart rate from Pebble Classic 2, Pebble 2 Duo and Pebble Time 2 to your own records over Bluetooth.",
    dataNote: "The app reads the watch’s health log when you tap “Sync steps”.",
  },
  fossil_hr: {
    brand: "Fossil or Skagen hybrid",
    makerApp: "the Fossil Smartwatches app",
    makerAccount: "Fossil",
    heading: "Use your Fossil hybrid without the Fossil app",
    description:
      "Sync steps and heart rate from your Fossil or Skagen hybrid watch to your own records over Bluetooth. You need its pairing key once.",
    syncNote: "Sleep doesn’t sync from these watches.",
    keyGuideUrl: FOSSIL_KEY_GUIDE,
  },
  casio: {
    brand: "Casio",
    makerApp: "the Casio app",
    makerAccount: "Casio",
    heading: "Use your Casio G-Shock without the Casio app",
    description:
      "Sync hourly steps from your Casio G-Shock to your own records over Bluetooth, without the Casio app or a Casio account.",
    syncNote: "Steps arrive in hourly totals. These watches have no heart-rate or sleep data.",
  },
  bangle_js: {
    brand: "Bangle.js",
    makerApp: null,
    makerAccount: null,
    heading: "Sync your Bangle.js steps and heart rate",
    description:
      "Sync steps and heart rate from your Bangle.js 1 or 2 to your own records over Bluetooth, plus live heart rate while it is connected.",
    syncNote: "Live heart rate is saved while the app is connected, too.",
  },
  colmi_ring: {
    brand: "Colmi or Yawell ring",
    makerApp: "the QRing app",
    makerAccount: null,
    heading: "Use your Colmi ring without the QRing app",
    description:
      "Sync steps, heart rate and sleep from your Colmi or Yawell smart ring to your own records over Bluetooth, without the QRing app.",
    dataNote:
      "Steps arrive in 15-minute blocks and heart rate every 5 minutes. Sleep arrives as nights with their stages: awake, light, deep and REM.",
  },
  gloryfit: {
    brand: "GloryFit watch",
    makerApp: "the GloryFit app",
    makerAccount: null,
    heading: "Use your GloryFit watch without the GloryFit app",
    description:
      "Sync steps, heart rate and sleep from GloryFit watches (Haylou, IMIKI, Kieslect and others) to your own records over Bluetooth.",
  },
  moyoung: {
    brand: "Moyoung watch",
    makerApp: "Da Fit",
    makerAccount: null,
    heading: "Use your Moyoung watch without Da Fit",
    description:
      "Sync heart rate and sleep from Moyoung watches (Colmi, Fireboltt and others) to your own records over Bluetooth, without Da Fit.",
    syncNote: "Steps don’t sync: these watches only report a daily total.",
  },
  fitpro: {
    brand: "FitPro band",
    makerApp: "the FitPro app",
    makerAccount: null,
    heading: "Use your FitPro band without the FitPro app",
    description:
      "Sync 15-minute steps, sleep and heart rate from your FitPro band to your own records over Bluetooth, without the FitPro app.",
    syncNote: "Steps arrive in 15-minute blocks.",
  },
  ble_gatt: {
    brand: "strap, cuff or thermometer",
    makerApp: null,
    makerAccount: null,
    heading: "Heart-rate straps, cuffs and thermometers",
    description:
      "Save heart rate, blood pressure and body temperature from standard Bluetooth straps, cuffs, thermometers and PineTime to your own records.",
    syncNote: "These devices keep no history.",
  },
  ble_scale: {
    brand: "smart scale",
    makerApp: "the maker’s app",
    makerAccount: null,
    heading: "Use your smart scale without the maker’s app",
    description:
      "Save your weight from Xiaomi and Lefu Bluetooth scales to your own records, without the maker’s app or account.",
    makerScores: "Body-composition figures, such as body fat",
    syncNote: "Some scales also send readings they stored while the app was closed.",
  },
};

export const FAMILY_ORDER = Object.keys(FAMILY_LABELS) as DirectDeviceFamily[];

/** Short names for what syncs, in display order. */
export const METRIC_LABELS: Readonly<Record<DeviceMetric, string>> = {
  steps: "Steps",
  heart_rate: "Heart rate",
  sleep: "Sleep",
  spo2: "Blood oxygen (SpO₂)",
  respiration: "Breathing rate",
  hrv: "Heart rate variability (HRV)",
  resting_heart_rate: "Resting heart rate",
  workouts: "Workouts",
  weight: "Weight",
  blood_pressure: "Blood pressure",
  body_temperature: "Body temperature",
};

/** How one platform's support reads in a table cell or a card. */
export const LEVEL_LABELS: Readonly<Record<PlatformSupportLevel, string>> = {
  sync: "Syncs",
  connection_only: "Connection check only",
  unavailable: "Not available",
};

export const PLATFORM_LABELS: Readonly<Record<DevicePlatform, string>> = {
  ios: "iPhone",
  android: "Android",
};

/** Each iPhone caveat in plain words. */
export const CAVEAT_TEXT: Readonly<Record<PlatformCaveat, string>> = {
  already_paired:
    "On iPhone, the app can’t start Bluetooth pairing. Pair the watch with your iPhone first, for example in the Pebble app.",
  mac_address_bonding:
    "Some watches pair with an older method that needs the watch’s Bluetooth address, which iPhone keeps hidden. Those can’t finish their first sync on iPhone. The watch picks the method, so we can’t say which models in advance.",
};

/** Why a model does not sync on iPhone, by its data path. */
export const BT_CLASSIC_TEXT =
  "These models can send their records only over Bluetooth Classic, which iPhone apps can’t use for them. So on iPhone the app only checks the connection.";
export const CONNECTION_ONLY_TEXT =
  "The app connects and checks the device, but no records sync from it yet.";
export const UNAVAILABLE_TEXT = "The app can’t connect to these models.";

export const CAPTURE_TEXT: Readonly<Record<DeviceCaptureMode, string>> = {
  history: "Stored records sync when the app connects.",
  live: "Readings are saved while the app is connected, so keep it open while you measure. Then tap “Retry upload” to send them.",
  history_and_live:
    "Stored records sync when the app connects, and live readings are saved while it stays connected.",
};

export const HARDWARE_REPORT_URL =
  "https://github.com/nip10/openvalens/issues/new?template=hardware-report.yml";
export const GADGETBRIDGE_URL = "https://gadgetbridge.org/";

export type DeviceModel = DirectDevicePlatformEntry;

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Every model of a family, in name order. */
export function familyModels(family: DirectDeviceFamily): DeviceModel[] {
  return directDevicePlatformList()
    .filter((model) => model.family === family)
    .sort((a, b) => collator.compare(a.displayName, b.displayName));
}

export function familyOfSlug(slug: string): DirectDeviceFamily | undefined {
  return FAMILY_ORDER.find((family) => FAMILY_SLUGS[family] === slug);
}

/**
 * A model's path segment: its id in kebab case, without the brand when the
 * brand is the hub's (`garmin_edge_540` → `edge-540` under `/devices/garmin`).
 */
export function modelSlug(model: DeviceModel): string {
  const kebab = model.modelId.replaceAll("_", "-").toLowerCase();
  const prefix = `${FAMILY_SLUGS[model.family]}-`;
  return kebab.startsWith(prefix) && kebab.length > prefix.length
    ? kebab.slice(prefix.length)
    : kebab;
}

/**
 * The page a model is on: its own, or the page of the popular model it is a
 * variant of (#628). A model without a page gets its slug, as its row anchor
 * does.
 */
export function modelPath(model: DeviceModel): string {
  return `${hubPath(model.family)}/${modelPageOf(model)?.slug ?? modelSlug(model)}`;
}

/** The anchor of a model's row on its hub. */
export function modelAnchor(model: DeviceModel): string {
  return `model-${modelSlug(model)}`;
}

/** Metrics in display order, as labels. */
export function metricLabels(metrics: readonly DeviceMetric[]): string[] {
  return DEVICE_METRICS.filter((metric) => metrics.includes(metric)).map(
    (metric) => METRIC_LABELS[metric],
  );
}

/** Metric names as they read inside a sentence: "heart rate", but "SpO₂" and "HRV" kept. */
function inSentence(label: string): string {
  return label.replace(/^[A-Z][a-z]/, (start) => start.toLowerCase());
}

/** "steps, heart rate and sleep", for the middle of a sentence. */
export function metricPhrase(metrics: readonly DeviceMetric[]): string {
  return listText(metricLabels(metrics).map(inSentence));
}

/** "Steps, heart rate and sleep", to start a sentence or a list item. */
export function metricSentence(metrics: readonly DeviceMetric[]): string {
  const phrase = metricPhrase(metrics);
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

/** "a, b and c". */
export function listText(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** Per-model reasons behind a metric override, where the code says why. */
const MODEL_LIMIT_NOTES: Readonly<Record<string, string>> = {
  colacao_2021: "No heart rate: asking this band for it can crash it.",
  colacao_2023: "No heart rate: asking this band for it can crash it.",
  pebble_2_duo: "It has no heart-rate sensor.",
};

/** Why a model syncs other records than its family, where the code says so. */
function metricsReason(model: DeviceModel): string | undefined {
  if (isGarminEdge(model)) return "Your recorded rides sync as workouts.";
  return MODEL_LIMIT_NOTES[model.modelId];
}

/**
 * One thing the data says about a model that its hub's defaults don't:
 *
 *  - `metrics`: it syncs other records than the family default;
 *  - `ios_connection_only`: it syncs on Android, but on iPhone the app can
 *    only check the connection;
 *  - `ios_caveat`: it syncs on iPhone with a limit;
 *  - the rest are a popular model's page facts ({@link featuredPageFacts}).
 */
export type ModelFact = Readonly<{
  kind:
    | "metrics"
    | "ios_connection_only"
    | "ios_caveat"
    // A popular model's page (#628): see `featuredPageFacts`.
    | "data"
    | "transport"
    | "key"
    | "variants"
    | "experimental"
    | "upstream";
  text: string;
}>;

/**
 * The model-specific facts a model page is built on. The minimum-content bar:
 * a model gets its own page only when it is Supported and this is not empty
 * ({@link hasModelPage}).
 */
export function modelPageFacts(model: DeviceModel): ModelFact[] {
  const facts: ModelFact[] = [];
  const metrics = deviceMetrics(model);
  const familyDefault = FAMILY_CAPABILITIES[model.family].metrics;
  if (metrics.length > 0 && metrics.join() !== familyDefault.join()) {
    const reason = metricsReason(model);
    facts.push({
      kind: "metrics",
      text: `Only ${metricPhrase(metrics)} ${metrics.length === 1 && metrics[0] !== "workouts" ? "syncs" : "sync"} from this model.${reason ? ` ${reason}` : ""}`,
    });
  }
  const { ios, android } = model.platforms;
  if (ios.level !== "sync" && android.level === "sync") {
    facts.push({
      kind: "ios_connection_only",
      text: `It syncs on Android only. ${model.dataPath === "bt_classic" ? BT_CLASSIC_TEXT : ""}`.trim(),
    });
  }
  if (ios.level === "sync" && ios.caveat) {
    facts.push({ kind: "ios_caveat", text: CAVEAT_TEXT[ios.caveat] });
  }
  return facts;
}

/** The minimum-content bar for a model page of its own (see {@link modelPageFacts}). */
export function meetsModelBar(model: DeviceModel): boolean {
  return model.support.status === "supported" && modelPageFacts(model).length > 0;
}

/**
 * One model page: the model it is named after and every model it covers.
 * A page either passes the minimum-content bar alone ({@link meetsModelBar})
 * or is a popular model's page with its variants (#628,
 * `device-model-groups.ts`), built on {@link featuredFacts}.
 */
export type ModelPage = Readonly<{
  /** The model the page is named after. */
  model: DeviceModel;
  /** Every model on the page, `model` first. */
  models: readonly DeviceModel[];
  /** Its path segment under the brand hub. */
  slug: string;
  /** Its name, the same in every language: "Garmin Forerunner 265/265S". */
  name: string;
  /** The popular-model group, when the page is one (#628). */
  group?: FeaturedModelGroup;
}>;

/**
 * Why a popular-model group can't have a page, or an empty list. One page must
 * be true for every model on it: every model syncs on some phone, and all of
 * them sync on the same phones, over the same path, with the same records.
 */
export function groupProblems(group: FeaturedModelGroup): string[] {
  const problems: string[] = [];
  const all = directDevicePlatformList();
  const models = group.models.map((id) => all.find((model) => model.modelId === id));
  group.models.forEach((id, index) => {
    const model = models[index];
    if (!model) problems.push(`${id} is not a registered model`);
    else if (model.family !== group.family) problems.push(`${id} is not a ${group.family} model`);
    else if (model.platforms.android.level !== "sync" && model.platforms.ios.level !== "sync")
      problems.push(`${id} syncs on no phone`);
  });
  const [first] = models;
  if (!first) return problems;
  const shape = (model: DeviceModel) =>
    JSON.stringify([model.dataPath, model.platforms, deviceMetrics(model)]);
  for (const model of models.slice(1)) {
    if (model && shape(model) !== shape(first)) {
      problems.push(`${model.modelId} doesn't sync like ${first.modelId}`);
    }
  }
  return problems;
}

const byName = (a: ModelPage, b: ModelPage) => collator.compare(a.name, b.name);

let pageCache: readonly ModelPage[] | undefined;

/** Every model page, by family in hub order, then by name. */
export function modelPages(): readonly ModelPage[] {
  if (pageCache) return pageCache;
  const all = directDevicePlatformList();
  const featured: ModelPage[] = FEATURED_MODEL_GROUPS.map((group) => {
    const problems = groupProblems(group);
    if (problems.length > 0) {
      throw new Error(`The model page for ${group.models[0]}:\n${problems.join("\n")}`);
    }
    const models = group.models.map((id) => all.find((model) => model.modelId === id)!);
    const model = models[0]!;
    return {
      model,
      models,
      slug: group.slug ?? modelSlug(model),
      name: group.name ?? model.displayName,
      group,
    };
  });
  const grouped = featured.flatMap((page) => page.models.map((model) => model.modelId));
  if (new Set(grouped).size !== grouped.length) {
    throw new Error("A model is on two popular-model pages (device-model-groups.ts)");
  }
  const single: ModelPage[] = all
    .filter((model) => !grouped.includes(model.modelId) && meetsModelBar(model))
    .map((model) => ({ model, models: [model], slug: modelSlug(model), name: model.displayName }));
  const pages = [...single, ...featured];
  pageCache = FAMILY_ORDER.flatMap((family) =>
    pages.filter((page) => page.model.family === family).sort(byName),
  );
  return pageCache;
}

/** The page a model is on, its own or the one it is a variant on; undefined for a hub row only. */
export function modelPageOf(model: DeviceModel): ModelPage | undefined {
  return modelPages().find((page) => page.models.some((entry) => entry.modelId === model.modelId));
}

/** Whether a page is named after this model. */
export function hasModelPage(model: DeviceModel): boolean {
  return modelPages().some((page) => page.model.modelId === model.modelId);
}

/** The model every page is named after. */
export function modelPageModels(): DeviceModel[] {
  return modelPages().map((page) => page.model);
}

/** The name a model's page goes by: the group's ("Garmin Venu 3/3S") or the model's. */
export function modelPageName(model: DeviceModel): string {
  return modelPageOf(model)?.name ?? model.displayName;
}

/** What Gadgetbridge, whose protocol work the app ports, says about a model. */
export type UpstreamStatus = "listed" | "experimental" | "unlisted";

export function upstreamStatus(model: DeviceModel): UpstreamStatus {
  const device = findGadgetbridgeDevice(model.modelId);
  if (!device) return "unlisted";
  return device.experimental ? "experimental" : "listed";
}

/**
 * The facts of a popular model's page (#628), all from the device data, in
 * no language: the pages put them in words ({@link featuredPageFacts} and its
 * pt-PT twin).
 */
export type FeaturedFacts = Readonly<{
  /** How its records reach the phone: Bluetooth LE or Classic. */
  dataPath: DeviceDataPath;
  /** It needs its pairing key once (`auth_key` in its family's setup). */
  needsKey: boolean;
  /** The experimental models on the page, by reason. */
  experimental: ReadonlyArray<Readonly<{ reason: ExperimentalReason; models: DeviceModel[] }>>;
  /** Models Supported here although Gadgetbridge marks them experimental. */
  supportedOverUpstream: readonly DeviceModel[];
  /** Whether the family has a note on how the records arrive. */
  dataNote: boolean;
}>;

export function featuredFacts(page: ModelPage): FeaturedFacts {
  const experimental = new Map<ExperimentalReason, DeviceModel[]>();
  for (const model of page.models) {
    if (model.support.status !== "experimental") continue;
    experimental.set(model.support.reason, [
      ...(experimental.get(model.support.reason) ?? []),
      model,
    ]);
  }
  return {
    dataPath: page.model.dataPath,
    needsKey: FAMILY_CAPABILITIES[page.model.family].setup.includes("auth_key"),
    experimental: [...experimental].map(([reason, models]) => ({ reason, models })),
    supportedOverUpstream: page.models.filter(
      (model) => model.support.status === "supported" && upstreamStatus(model) === "experimental",
    ),
    dataNote: FAMILY_PAGES[page.model.family].dataNote !== undefined,
  };
}

/** "It is" on a page of one model, else "The Fenix 8 Solar and the Fenix 8 Pro are". */
function subject(page: ModelPage, models: readonly DeviceModel[]): string {
  if (page.models.length === 1) return "It is";
  const names = listText(models.map((model) => `the ${model.displayName}`));
  return `${names.charAt(0).toUpperCase()}${names.slice(1)} ${models.length === 1 ? "is" : "are"}`;
}

const EXPERIMENTAL_REASON_TEXT: Readonly<Record<ExperimentalReason, (many: boolean) => string>> = {
  upstream_experimental: (many) =>
    `Gadgetbridge, whose protocol work the app builds on, marks ${many ? "them" : "it"} experimental.`,
  new_capture_path: () => "Pebble sync is new in the app.",
  no_records_yet: () => "No records sync from it yet.",
};

/**
 * A popular model's page in words: how its records arrive, the Bluetooth it
 * uses, the pairing key, the variants it covers and their status. Empty for a
 * page that passes the bar alone.
 */
export function featuredPageFacts(page: ModelPage): ModelFact[] {
  if (!page.group) return [];
  const facts = featuredFacts(page);
  const family = FAMILY_PAGES[page.model.family];
  const list: ModelFact[] = [];
  if (facts.dataNote) list.push({ kind: "data", text: family.dataNote! });
  list.push({
    kind: "transport",
    text:
      facts.dataPath === "bt_classic"
        ? "It sends its records over Bluetooth Classic, which only the Android app can use."
        : "It talks to the app over Bluetooth LE, which the iPhone and Android apps both use.",
  });
  list.push({
    kind: "key",
    text: facts.needsKey
      ? `It needs its pairing key once: 32 characters from your ${family.makerAccount ?? "maker"} account. The setup steps link to a guide.`
      : `It needs no pairing key and no ${family.makerAccount ? `${family.makerAccount} ` : ""}account.`,
  });
  if (page.models.length > 1) {
    list.push({
      kind: "variants",
      text: `This page covers ${page.models.length} models that sync the same records the same way: the ${listText(page.models.map((model) => model.displayName))}.`,
    });
  }
  for (const { reason, models } of facts.experimental) {
    list.push({
      kind: "experimental",
      text: `${subject(page, models)} experimental: ${EXPERIMENTAL_REASON_TEXT[reason](models.length > 1)}`,
    });
  }
  for (const model of facts.supportedOverUpstream) {
    list.push({
      kind: "upstream",
      text: `Gadgetbridge marks the ${model.displayName} experimental. Here it is Supported: its pairing and history sync have been checked against the app’s code.`,
    });
  }
  return list;
}

/** The short note in a model's table row: why it is experimental, or what it syncs if that differs. */
export function modelRowNote(model: DeviceModel): string {
  const notes: string[] = [];
  if (model.support.status === "experimental") {
    notes.push(experimentalNote(model.support.reason, model.platforms));
  }
  const metrics = deviceMetrics(model);
  if (metrics.length > 0 && metrics.join() !== FAMILY_CAPABILITIES[model.family].metrics.join()) {
    notes.push(`${metricSentence(metrics)} only`);
  }
  return notes.join(" · ");
}

/** Setup steps for one model: the family's, less what does not apply to its data path. */
export function modelSetup(model: DeviceModel): readonly DeviceSetupStep[] {
  const { setup } = FAMILY_CAPABILITIES[model.family];
  if (model.family === "huawei" && model.dataPath !== "bt_classic") {
    return setup.filter((step) => step !== "bluetooth_pairing");
  }
  return setup;
}

export type SetupStep = Readonly<{ text: string; link?: { href: string; label: string } }>;

/** The numbered setup steps, from installing the app to the first sync. */
export function setupSteps(
  family: DirectDeviceFamily,
  steps: readonly DeviceSetupStep[] = FAMILY_CAPABILITIES[family].setup,
  capture: DeviceCaptureMode = FAMILY_CAPABILITIES[family].capture,
): SetupStep[] {
  const page = FAMILY_PAGES[family];
  const list: SetupStep[] = [
    { text: "Install the OpenValens app on your iPhone or Android phone and sign in." },
    { text: "Open Settings, then Devices. Under Direct devices, pick your device and connect." },
  ];
  for (const step of steps) {
    if (step === "auth_key") {
      list.push({
        text: `Enter the device’s pairing key (32 characters). You get it once from your ${page.makerAccount ?? "maker"} account.`,
        link: page.keyGuideUrl
          ? { href: page.keyGuideUrl, label: "Gadgetbridge’s guide to the key" }
          : undefined,
      });
    } else if (step === "confirm_on_watch") {
      list.push({
        text: "Newer watches ask you to confirm on the watch the first time. You have 30 seconds.",
      });
    } else if (family === "pebble") {
      list.push({
        text: "On Android, accept the pairing prompt. On iPhone, pair the watch with your iPhone first, for example in the Pebble app.",
      });
    } else {
      list.push({
        text: "On Android, Bluetooth Classic watches show the phone’s pairing prompt: accept it.",
      });
    }
  }
  list.push({
    text:
      steps.includes("auth_key") || family === "pebble"
        ? "Tap “Sync steps” to fetch the records stored on the device."
        : CAPTURE_TEXT[capture],
  });
  return list;
}

/** Plain-words explanations of every platform limit in a list of models. */
export function platformExplanations(models: readonly DeviceModel[]): string[] {
  const texts = new Set<string>();
  for (const model of models) {
    const { ios, android } = model.platforms;
    if (ios.level === "sync" && ios.caveat) texts.add(CAVEAT_TEXT[ios.caveat]);
    if (model.dataPath === "bt_classic") texts.add(BT_CLASSIC_TEXT);
    if (ios.level === "connection_only" && android.level === "connection_only")
      texts.add(CONNECTION_ONLY_TEXT);
    if (ios.level === "unavailable" && android.level === "unavailable") texts.add(UNAVAILABLE_TEXT);
  }
  return [...texts];
}

export type PlatformSummary = Readonly<{
  platform: DevicePlatform;
  level: PlatformSupportLevel;
  /** Models that sync on this platform, caveats included. */
  syncing: number;
  withCaveat: number;
  models: number;
  line: string;
}>;

/** One card per platform on a hub: the best level and how many models reach it. */
export function familyPlatformSummaries(family: DirectDeviceFamily): PlatformSummary[] {
  const support = familyPlatformSupport(family);
  return (["ios", "android"] as const).map((platform) => {
    const tally = support.counts[platform];
    const syncing = tally.sync + tally.syncWithCaveat;
    const models = support.counts.models;
    const parts = [`${syncing} of ${models} ${models === 1 ? "model syncs" : "models sync"}.`];
    if (tally.syncWithCaveat > 0) parts.push(`${tally.syncWithCaveat} with a limit, below.`);
    if (tally.connectionOnly > 0)
      parts.push(`${tally.connectionOnly} get a connection check only.`);
    if (tally.unavailable > 0) parts.push(`${tally.unavailable} can’t connect.`);
    return {
      platform,
      level: support[platform],
      syncing,
      withCaveat: tally.syncWithCaveat,
      models,
      line: parts.join(" "),
    };
  });
}

export type Faq = Readonly<{ question: string; answer: string }>;

/** The hub's visible questions, phrased as people ask them. */
export function familyFaqs(family: DirectDeviceFamily): Faq[] {
  const page = FAMILY_PAGES[family];
  const caps = deviceCapabilities(family);
  const [ios, android] = familyPlatformSummaries(family);
  const metrics = metricPhrase(caps.metrics);
  const needsKey = caps.setup.includes("auth_key");
  const pebbleCaveat = family === "pebble";
  const faqs: Faq[] = [];
  faqs.push({
    question: page.makerApp
      ? `Can I use my ${page.brand} without ${page.makerApp}?`
      : `Can I use my ${page.brand} with OpenValens?`,
    answer: pebbleCaveat
      ? "Yes on Android: the OpenValens app pairs with the watch and syncs it. On iPhone, pair the watch first, for example in the Pebble app; then OpenValens syncs it."
      : `Yes. The OpenValens app talks to it directly over Bluetooth and saves ${metrics} to your records.${needsKey ? " You need its pairing key once." : ""}`,
  });
  faqs.push({
    question: "Does it work on iPhone?",
    answer:
      ios!.syncing === android!.syncing && ios!.withCaveat === 0
        ? `Yes. The same ${ios!.syncing} models sync on iPhone and Android.`
        : `${ios!.syncing} of ${ios!.models} models sync on iPhone, and ${android!.syncing} on Android. The iPhone and Android section explains why.`,
  });
  faqs.push({
    question: `What syncs from my ${page.brand}?`,
    answer: `${metricSentence(caps.metrics)}.${page.syncNote ? ` ${page.syncNote}` : ""}${
      familyModels(family).some(
        (model) =>
          deviceMetrics(model).length > 0 &&
          deviceMetrics(model).join() !== FAMILY_CAPABILITIES[family].metrics.join(),
      )
        ? " Some models sync less: see the table."
        : ""
    }`,
  });
  if (page.makerAccount) {
    faqs.push({
      question: `Do I need a ${page.makerAccount} account?`,
      answer: needsKey
        ? "Only once, to get the pairing key. After that, OpenValens doesn’t need it."
        : "No. OpenValens never asks for it.",
    });
  }
  faqs.push({
    question: "Where do my records go?",
    answer: `Your records go to OpenValens Cloud in the EU unless you choose another server. OpenValens doesn’t send them to ${page.makerAccount ?? "the maker"}.`,
  });
  faqs.push({
    question: "Is my model supported?",
    answer:
      "Check the table. Supported means the app implements sync. Hardware tests are listed separately. Experimental means it may not work yet, and the note says why.",
  });
  return faqs;
}

/** What you keep, and what stays with the maker's app, compared with it. */
export function keepAndLose(family: DirectDeviceFamily): { keep: string[]; lose: string[] } {
  const page = FAMILY_PAGES[family];
  const caps = deviceCapabilities(family);
  const keep = [
    `${metricSentence(caps.metrics)}, in your own records`,
    page.makerAccount
      ? `No ${page.makerAccount} account for syncing${caps.setup.includes("auth_key") ? " (only once, for the key)" : ""}`
      : "No maker account",
    "Your history next to your other records, exportable any time",
  ];
  const lose = [
    page.makerScores ? `${page.makerScores}: these scores stay in ${page.makerApp}` : null,
    page.makerApp && family !== "ble_gatt"
      ? `Device settings, watch faces and firmware updates: use ${page.makerApp} for those`
      : null,
  ].filter((item): item is string => item !== null);
  return { keep, lose };
}

/** Gadgetbridge's pages for a family's devices (category and vendor), most models first. */
export function gadgetbridgeFamilyPages(
  family: DirectDeviceFamily,
  labelOf: (vendor: string, category: string) => string = (vendor, category) =>
    `${vendorLabel(vendor)} ${CATEGORY_LABELS[category] ?? category.replaceAll("-", " ")}`,
): { href: string; label: string }[] {
  const pages = new Map<string, { href: string; label: string; count: number }>();
  for (const model of familyModels(family)) {
    const device = findGadgetbridgeDevice(model.modelId);
    if (!device) continue;
    const key = `${device.category}/${device.resolvedVendor}`;
    const entry = pages.get(key) ?? {
      href: `https://gadgetbridge.org/gadgets/${key}/`,
      label: labelOf(device.resolvedVendor, device.category),
      count: 0,
    };
    entry.count += 1;
    pages.set(key, entry);
  }
  return [...pages.values()]
    .sort((a, b) => b.count - a.count)
    .map(({ href, label }) => ({ href, label }));
}

/** Gadgetbridge's entry for one model, on its vendor page. */
export function gadgetbridgeModelUrl(model: DeviceModel): string | undefined {
  const device = findGadgetbridgeDevice(model.modelId);
  if (!device) return undefined;
  return `https://gadgetbridge.org/gadgets/${device.category}/${device.resolvedVendor}/#device__${device.id}`;
}

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  wearables: "watches and bands",
  rings: "rings",
  "bike-computers": "bike computers",
  navigations: "navigators",
  "hr-bands": "heart-rate straps",
  "blood-monitors": "blood-pressure cuffs",
  thermometers: "thermometers",
  scales: "scales",
};

const VENDOR_LABELS: Readonly<Record<string, string>> = {
  "huawei-honor": "Huawei and Honor",
  banglejs: "Bangle.js",
  fitpro: "FitPro",
  gloryfit: "GloryFit",
};

export function vendorLabel(vendor: string): string {
  return (
    VENDOR_LABELS[vendor] ??
    vendor
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

/** A model page's title: "<Model> without <maker app>". */
export function modelHeading(model: DeviceModel): string {
  const { makerApp } = FAMILY_PAGES[model.family];
  const name = modelPageName(model);
  if (makerApp) return `${name} without ${makerApp}`;
  if (model.modelId.startsWith("generic_")) return `${name} with OpenValens`;
  return `${name} without the maker’s app`;
}

/**
 * A model page's meta description, from its facts: the first that fits in 160
 * characters (a long list of records, as Garmin watches sync, takes the last).
 */
export function modelDescription(model: DeviceModel): string {
  const metrics = metricPhrase(deviceMetrics(model));
  const name = modelPageName(model);
  const { makerApp } = FAMILY_PAGES[model.family];
  const { ios, android } = model.platforms;
  const where =
    ios.level === "sync" && android.level === "sync"
      ? ios.caveat
        ? "on Android (on iPhone with a limit)"
        : "on iPhone and Android"
      : android.level === "sync"
        ? "on Android"
        : "";
  const candidates = [
    `${name}: sync ${metrics} over Bluetooth ${where}, straight to your own records. Setup and known limits.`,
    `${name}: sync ${metrics} over Bluetooth ${where}, straight to your own records.`,
    `${name}${makerApp ? ` without ${makerApp}` : ""}: what syncs over Bluetooth ${where}, the setup and known limits.`,
  ].map((text) => text.replace(/\s+/g, " ").replace(" ,", ",").replace(" :", ":"));
  return candidates.find((text) => text.length <= 160) ?? candidates.at(-1)!;
}

/** The hub's answer-first opening line, from the data. */
export function familyAnswer(family: DirectDeviceFamily): string {
  const page = FAMILY_PAGES[family];
  const caps = deviceCapabilities(family);
  const metrics = metricPhrase(caps.metrics);
  if (family === "huawei") {
    return "On Android, the app can sync steps, heart rate and sleep from compatible Huawei and Honor models over Bluetooth. On iPhone, Bluetooth Classic models get a connection check only. Older pairing methods can also block the first sync. Check your model below.";
  }
  if (familyPlatformSupport(family).iosCaveat === "already_paired") {
    return `On Android, the OpenValens app pairs with your ${page.brand} and syncs ${metrics} to your own records. On iPhone, pair the watch first, for example in ${page.makerApp ?? "the maker’s app"}; then OpenValens syncs it.`;
  }
  const [ios, android] = familyPlatformSummaries(family);
  const parts = [
    `${page.makerApp ? "Yes. " : ""}The OpenValens app talks to your ${page.brand} directly over Bluetooth and saves ${metrics} to your own records${page.makerApp ? `, without ${page.makerApp}` : ""}.`,
    ios!.syncing === android!.syncing && ios!.withCaveat === 0
      ? "It works on iPhone and Android."
      : `Sync works on ${android!.syncing} models on Android and ${ios!.syncing} on iPhone${ios!.withCaveat > 0 ? ", some with a limit" : ""}.`,
  ];
  if (caps.setup.includes("auth_key")) parts.push("You need the device’s pairing key once.");
  return parts.join(" ");
}

/** A model page's answer-first opening line, from the data. */
export function modelAnswer(model: DeviceModel): string {
  const metrics = metricPhrase(deviceMetrics(model));
  const { ios, android } = model.platforms;
  const where =
    ios.level === "sync" && android.level === "sync"
      ? ios.caveat
        ? "on Android, and on iPhone with a limit"
        : "on iPhone and Android"
      : "on Android";
  const { makerApp } = FAMILY_PAGES[model.family];
  return `The OpenValens app syncs ${metrics} from the ${modelPageName(model)} ${where}, straight to your own records${makerApp ? `, without ${makerApp}` : ""}.`;
}

/** The page `<title>`, with the site name. */
export function pageTitle(heading: string): string {
  return heading.includes("OpenValens") ? heading : `${heading} | OpenValens`;
}

/** The text of one platform's support for a model. */
export function platformCell(support: PlatformSupport): string {
  return support.caveat
    ? `${LEVEL_LABELS[support.level]}, with a limit`
    : LEVEL_LABELS[support.level];
}

/**
 * The files every device page is generated from, besides its own source
 * (repository-relative, or `src/…` for this site's files, as `lastmodFiles`
 * takes them).
 */
export const DEVICE_PAGE_FILES = [
  ...DEVICE_DATA_FILES,
  "src/lib/device-pages.ts",
  "src/lib/device-model-groups.ts",
] as const;

/**
 * The date a device page shows as "Last updated": the same date as its sitemap
 * `lastmod`. `extra` are more repository paths the page is built from (its
 * component and string table, #595).
 */
export function devicePageLastmod(sourceFile: string, extra: readonly string[] = []): string {
  return latestDate(
    [
      sourceFile,
      ...DEVICE_PAGE_FILES.map((file) => (file.startsWith("src/") ? `apps/site/${file}` : file)),
      ...extra,
    ],
    [deviceCatalogDate()],
  );
}

export { hubPath, STATUS_DESCRIPTIONS, STATUS_LABELS };
