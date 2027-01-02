/**
 * "What do you use?" — one search over everything that can bring data into
 * OpenValens, shared by onboarding's connect screen and Settings › Devices on
 * web and mobile. Pure TypeScript — safe for the app bundle.
 *
 * Bluetooth models come from the direct-device allowlist, with what each one
 * syncs on iPhone and Android, so the search can never promise more than the
 * device pages do. Apps follow the export guides (`docs/help/export`), which
 * say how each app's data reaches OpenValens.
 */
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { type DeviceMetric, deviceMetrics } from "@openvalens/health-record/device-capabilities";
import {
  devicePlatformSupport,
  type DevicePlatform,
  type DevicePlatformSupport,
} from "@openvalens/health-record/device-platform-support";
import { deviceSupport } from "@openvalens/health-record/device-support-status";
import {
  DIRECT_DEVICE_MODELS,
  type DirectDeviceFamily,
} from "@openvalens/health-record/direct-device-models";

import { SCALE_CATALOG, type ScaleProtocol } from "./scale-catalog";
import type { WearableConnectionStatus, WearableProviderId } from "./wearables";

/** Which phone health stores an app can share with. */
type SharesWith = Readonly<Record<DevicePlatform, boolean>>;

export type ConnectSource =
  | Readonly<{ kind: "health_store"; id: string; name: string; platform: DevicePlatform }>
  | Readonly<{
      kind: "app";
      id: string;
      name: string;
      shares: SharesWith;
      /** Set when a server can also link the vendor account. */
      provider?: WearableProviderId;
      /** `openvalens.com/export/<guide>`. */
      guide: string;
    }>
  | Readonly<{
      kind: "device";
      id: string;
      name: string;
      platforms: DevicePlatformSupport;
      metrics: readonly DeviceMetric[];
      experimental: boolean;
    }>;

const BOTH: SharesWith = { ios: true, android: true };

type AppEntry = Exclude<ConnectSource, { kind: "device" }> & { keywords: string };

/** Health stores and apps; `keywords` are other words people type for them. */
const APPS: readonly AppEntry[] = [
  {
    kind: "health_store",
    id: "apple_health",
    name: "Apple Health",
    platform: "ios",
    keywords: "apple watch iphone healthkit",
  },
  {
    kind: "health_store",
    id: "health_connect",
    name: "Health Connect",
    platform: "android",
    keywords: "android phone google",
  },
  {
    kind: "app",
    id: "garmin_connect",
    name: "Garmin Connect",
    shares: BOTH,
    guide: "garmin",
    keywords: "",
  },
  {
    kind: "app",
    id: "google_health",
    name: "Fitbit (Google Health)",
    shares: BOTH,
    provider: "google_health",
    guide: "fitbit",
    keywords: "pixel watch charge versa sense inspire",
  },
  {
    kind: "app",
    id: "samsung_health",
    name: "Samsung Health",
    shares: { ios: false, android: true },
    guide: "samsung-health",
    keywords: "galaxy watch ring fit",
  },
  {
    kind: "app",
    id: "oura",
    name: "Oura",
    shares: BOTH,
    provider: "oura",
    guide: "oura",
    keywords: "ring",
  },
  {
    kind: "app",
    id: "whoop",
    name: "WHOOP",
    shares: BOTH,
    provider: "whoop",
    guide: "whoop",
    keywords: "band strap",
  },
  {
    kind: "app",
    id: "withings",
    name: "Withings",
    shares: BOTH,
    provider: "withings",
    guide: "withings",
    keywords: "scale body scanwatch nokia",
  },
  {
    kind: "app",
    id: "polar",
    name: "Polar Flow",
    shares: BOTH,
    provider: "polar",
    guide: "polar",
    keywords: "watch",
  },
  {
    kind: "app",
    id: "zepp",
    name: "Zepp",
    shares: BOTH,
    guide: "zepp",
    keywords: "amazfit",
  },
  {
    kind: "app",
    id: "mi_fitness",
    name: "Mi Fitness",
    shares: BOTH,
    guide: "mi-fitness",
    keywords: "xiaomi redmi",
  },
  {
    kind: "app",
    id: "huawei_health",
    name: "Huawei Health",
    shares: BOTH,
    guide: "huawei-health",
    keywords: "honor",
  },
  { kind: "app", id: "coros", name: "COROS", shares: BOTH, guide: "coros", keywords: "pace apex" },
  {
    kind: "app",
    id: "suunto",
    name: "Suunto",
    shares: { ios: true, android: false },
    guide: "suunto",
    keywords: "watch",
  },
  {
    kind: "app",
    id: "myfitnesspal",
    name: "MyFitnessPal",
    shares: { ios: false, android: false },
    guide: "myfitnesspal",
    keywords: "food calories nutrition mfp",
  },
  {
    kind: "app",
    id: "cronometer",
    name: "Cronometer",
    shares: { ios: false, android: false },
    guide: "cronometer",
    keywords: "food calories nutrition",
  },
];

/** What people call a family's devices when it is not in the model name. */
const FAMILY_KEYWORDS: Partial<Record<DirectDeviceFamily, string>> = {
  ble_scale: "smart scale weight",
  colmi_ring: "smart ring",
  ble_gatt: "sensor",
  zepp_os: "zepp",
  huami_legacy: "zepp",
};

type Indexed = { source: ConnectSource; name: string; words: string[]; compact: string };

function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function indexed(source: ConnectSource, keywords: string): Indexed {
  const name = normalize(source.name);
  return {
    source,
    name,
    words: `${name} ${normalize(keywords)}`.split(" ").filter(Boolean),
    compact: name.replaceAll(" ", ""),
  };
}

// Search can launch the explicit check without creating an uploadable model.
const CS10K_CHECK = "check:arboleaf_cs10k";
let index: readonly Indexed[] | null = null;

/** Apps first, then every Bluetooth model; built on the first search. */
function connectIndex(): readonly Indexed[] {
  index ??= [
    ...APPS.map(({ keywords, ...source }) => indexed(source, keywords)),
    indexed(
      {
        kind: "device",
        id: CS10K_CHECK,
        name: "Arboleaf CS10K",
        platforms: { ios: { level: "connection_only" }, android: { level: "connection_only" } },
        metrics: [],
        experimental: true,
      },
      "smart scale cs 10k",
    ),
    ...Object.entries(SCALE_CATALOG).map(([id, [name, mode]]) => {
      const support = { level: "sync" as const };
      return indexed(
        {
          kind: "device",
          id: "scale:" + id,
          name,
          platforms: {
            ios: mode === "paired_android" ? { level: "unavailable" } : support,
            android: support,
          },
          metrics: ["weight"],
          experimental: true,
        },
        "smart scale weight ble scale sync " + id,
      );
    }),
    ...DIRECT_DEVICE_MODELS.map((model) =>
      indexed(
        {
          kind: "device",
          id: `${model.family}:${model.modelId}`,
          name: model.displayName,
          platforms: devicePlatformSupport(model),
          metrics: deviceMetrics(model),
          experimental: deviceSupport(model).status === "experimental",
        },
        // The id carries older names, such as "mi band 8".
        `${model.modelId} ${FAMILY_KEYWORDS[model.family] ?? ""}`,
      ),
    ),
  ];
  return index;
}

/** Lower is better; null when the entry does not match. */
function rank(entry: Indexed, query: string): number | null {
  const compact = query.replaceAll(" ", "");
  const matches =
    query.split(" ").every((token) => entry.words.some((word) => word.startsWith(token))) ||
    (compact.length >= 3 && entry.compact.includes(compact));
  if (!matches) return null;
  const inName = entry.name === query ? 0 : entry.compact.startsWith(compact) ? 1 : 2;
  if (entry.source.kind !== "device") return inName;
  // Models after apps; experimental ones last, unless named exactly.
  return 10 + inName + (entry.source.experimental && inName > 0 ? 10 : 0);
}

export const CONNECT_RESULT_LIMIT = 8;

/** The best matches for what the person typed, and how many there are in all. */
export function searchConnectSources(
  text: string,
  limit: number = CONNECT_RESULT_LIMIT,
): { results: ConnectSource[]; total: number } {
  const query = normalize(text);
  if (!query) return { results: [], total: 0 };
  const matches = connectIndex()
    .flatMap((entry) => {
      const score = rank(entry, query);
      return score === null ? [] : [{ source: entry.source, score }];
    })
    .sort((a, b) => a.score - b.score);
  return { results: matches.slice(0, limit).map((match) => match.source), total: matches.length };
}

export type ConnectSurface = "web" | DevicePlatform;

/** Names offered before anything is typed; tapping one searches for it. */
export function popularConnectNames(surface: ConnectSurface): string[] {
  return [
    ...(surface === "android" ? [] : ["Apple Health"]),
    ...(surface === "ios" ? [] : ["Health Connect"]),
    "Garmin",
    "Fitbit",
    ...(surface === "ios" ? [] : ["Samsung Health"]),
    "Oura",
    "WHOOP",
    "Xiaomi",
  ];
}

/** What the button does; null when there is nothing to start from here. */
export type ConnectAction =
  /** Ask this phone's health store for access. */
  | "health_access"
  /** Link the vendor account in this browser. */
  | "connect_account"
  /** Show how to get the phone app. */
  | "phone_app"
  /** Look for the device over Bluetooth. */
  | "scan"
  | null;

export type ConnectAnswer = {
  text: MessageDescriptor;
  /** A limit worth knowing before trying. */
  note: MessageDescriptor | null;
  action: ConnectAction;
  connected: boolean;
  metrics: MessageDescriptor[];
  guideUrl: string | null;
};

export type ConnectContext = {
  surface: ConnectSurface;
  /** The vendor accounts this server offers; null while loading or unknown. */
  providers: readonly { provider: WearableProviderId; status: WearableConnectionStatus }[] | null;
  /** This phone's health store already gives access. */
  healthConnected?: boolean;
};

const METRIC_LABELS: Record<DeviceMetric, MessageDescriptor> = {
  steps: msg`Steps`,
  heart_rate: msg`Heart rate`,
  sleep: msg`Sleep`,
  spo2: msg`Blood oxygen`,
  respiration: msg`Respiratory rate`,
  hrv: msg`HRV`,
  resting_heart_rate: msg`Resting heart rate`,
  workouts: msg`Workouts`,
  weight: msg`Weight`,
  blood_pressure: msg`Blood pressure`,
  body_temperature: msg`Body temperature`,
};

/** How this source reaches OpenValens from where the person is now. */
export function connectAnswer(source: ConnectSource, context: ConnectContext): ConnectAnswer {
  switch (source.kind) {
    case "health_store":
      return healthStoreAnswer(source, context);
    case "app":
      return appAnswer(source, context);
    case "device":
      return deviceAnswer(source, context);
  }
}

const BASE = { note: null, action: null, connected: false, metrics: [], guideUrl: null } as const;

function healthStoreAnswer(
  source: Extract<ConnectSource, { kind: "health_store" }>,
  { surface, healthConnected = false }: ConnectContext,
): ConnectAnswer {
  if (surface === source.platform)
    return {
      ...BASE,
      metrics: [],
      text: msg`The app reads it directly and never writes to it.`,
      action: healthConnected ? null : "health_access",
      connected: healthConnected,
    };
  return {
    ...BASE,
    metrics: [],
    text:
      source.platform === "ios"
        ? msg`Connects in the phone app, on iPhone.`
        : msg`Connects in the phone app, on Android.`,
    action: surface === "web" ? "phone_app" : null,
  };
}

function appAnswer(
  source: Extract<ConnectSource, { kind: "app" }>,
  { surface, providers }: ConnectContext,
): ConnectAnswer {
  const { name } = source;
  const base = {
    ...BASE,
    metrics: [],
    guideUrl: `https://openvalens.com/export/${source.guide}`,
  };
  const account = providers?.find((row) => row.provider === source.provider);
  if (account?.status === "active")
    return { ...base, text: msg`Your account is connected.`, connected: true };
  if (account)
    return surface === "web"
      ? { ...base, text: msg`Connect your account to sync it.`, action: "connect_account" }
      : {
          ...base,
          text: msg`Connect your account in the web app: Settings, then Devices.`,
        };
  if (!source.shares.ios && !source.shares.android)
    return {
      ...base,
      text: msg`OpenValens can't import from ${name} yet. You can log meals in the meal diary.`,
    };
  if (surface === "web") {
    const text =
      source.shares.ios && source.shares.android
        ? msg`If ${name} shares data with Apple Health or Health Connect, the phone app reads it from there.`
        : source.shares.ios
          ? msg`If ${name} shares data with Apple Health, the iPhone app reads it from there.`
          : msg`If ${name} shares data with Health Connect, the Android app reads it from there.`;
    return { ...base, text, action: "phone_app" };
  }
  if (!source.shares[surface])
    return {
      ...base,
      text:
        surface === "ios"
          ? msg`${name} reaches OpenValens through Health Connect, which is on Android only.`
          : msg`${name} reaches OpenValens through Apple Health, which is on iPhone only.`,
    };
  return {
    ...base,
    text:
      surface === "ios"
        ? msg`Turn on sharing with Apple Health in ${name}. OpenValens reads it from there.`
        : msg`Turn on sharing with Health Connect in ${name}. OpenValens reads it from there.`,
  };
}

function deviceAnswer(
  source: Extract<ConnectSource, { kind: "device" }>,
  { surface }: ConnectContext,
): ConnectAnswer {
  const bridge = msg`In Body on the web, choose “Sync a scale” to use BLE Scale Sync on a computer or Raspberry Pi.`;
  if (source.id.startsWith("scale:")) {
    const direct = surface !== "web" && source.platforms[surface].level === "sync";
    const passive = SCALE_CATALOG[source.id.slice(6) as ScaleProtocol]?.[1] === "passive";
    return {
      ...BASE,
      metrics: [METRIC_LABELS.weight],
      text:
        source.id === "scale:huawei"
          ? msg`An Android phone can read a previously paired scale with your existing binding token. For iPhone or a new connection, use BLE Scale Sync.`
          : passive
            ? msg`“Read a scale” can listen for weights if this scale sends them on its own. Use BLE Scale Sync if the scale needs its startup sequence.`
            : msg`For an experimental weight reading on your phone, open Devices and choose “Read a scale”. Review your weight before saving.`,
      note: bridge,
      action: direct ? "scan" : null,
    };
  }
  if (source.id === CS10K_CHECK)
    return {
      ...BASE,
      metrics: [],
      note: bridge,
      text: msg`The phone app can check the Bluetooth format. Wake your scale and choose “Check my CS10K” under QN scale. For weight and estimates, use BLE Scale Sync.`,
      action: surface === "web" ? "phone_app" : "scan",
    };
  const { ios, android } = source.platforms;
  const syncs = { ios: ios.level === "sync", android: android.level === "sync" };
  if (!syncs.ios && !syncs.android)
    return {
      ...BASE,
      metrics: [],
      text:
        ios.level === "unavailable" && android.level === "unavailable"
          ? msg`OpenValens can't connect to this model yet.`
          : msg`The app can connect to it, but no records sync from it yet.`,
    };
  const metrics = source.metrics.map((metric) => METRIC_LABELS[metric]);
  if (surface !== "web" && !syncs[surface])
    return {
      ...BASE,
      metrics,
      text:
        surface === "ios"
          ? msg`Syncs with the Android app only.`
          : msg`Syncs with the iPhone app only.`,
    };
  return {
    ...BASE,
    metrics,
    text:
      surface !== "web"
        ? msg`Syncs over Bluetooth with this phone.`
        : syncs.ios && syncs.android
          ? msg`Syncs over Bluetooth with the phone app.`
          : syncs.android
            ? msg`Syncs over Bluetooth with the Android app only.`
            : msg`Syncs over Bluetooth with the iPhone app only.`,
    note: surface === "android" || ios.level !== "sync" ? null : caveatNote(ios.caveat),
    action: surface === "web" ? "phone_app" : "scan",
  };
}

function caveatNote(caveat: DevicePlatformSupport["ios"]["caveat"]): MessageDescriptor | null {
  switch (caveat) {
    case "already_paired":
      return msg`On iPhone, pair the watch with the phone first.`;
    case "mac_address_bonding":
      return msg`On iPhone, some of these watches can't finish pairing.`;
    default:
      return null;
  }
}

/** A public GitHub issue asking for a device or app, with its name filled in. */
export function connectRequestUrl(text: string): string {
  const name = text.trim().slice(0, 80);
  const params = new URLSearchParams({
    template: "device-request.yml",
    title: `[Devices] Request: ${name}`,
    name,
  });
  return `https://github.com/nip10/openvalens/issues/new?${params}`;
}
