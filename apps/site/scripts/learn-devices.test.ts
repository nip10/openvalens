/**
 * The `/learn` device guides (#620) name models, their status, where they
 * sync and what syncs, in Markdown. This test pins every one of those claims
 * to the code they come from (`packages/health-record/src/device-*.ts`), so a
 * change there that makes a guide wrong fails here: update the guide (both
 * languages) and this table together.
 */
import { describe, expect, test } from "bun:test";

import {
  type DeviceMetric,
  deviceMetrics,
  FAMILY_CAPABILITIES,
} from "../../../packages/health-record/src/device-capabilities";
import {
  directDevicePlatformList,
  type DirectDevicePlatformEntry,
} from "../../../packages/health-record/src/device-platform-support";
import { FEATURED_MODEL_GROUPS } from "../src/lib/device-model-groups";
import { modelPageModels, modelPath } from "../src/lib/device-pages";
import { readLearnSources } from "./learn-sources";

const models = directDevicePlatformList();

function model(modelId: string): DirectDevicePlatformEntry {
  const found = models.find((entry) => entry.modelId === modelId);
  if (!found) throw new Error(`no registered model ${modelId}`);
  return found;
}

type Claim = Readonly<{
  status: "supported" | "experimental";
  /** iPhone: "sync", "sync_with_limit" or "connection_only". */
  ios: "sync" | "sync_with_limit" | "connection_only";
  android: "sync";
  metrics: readonly DeviceMetric[];
}>;

const WATCH: readonly DeviceMetric[] = ["steps", "heart_rate", "sleep"];
const SYNC_BOTH = { ios: "sync", android: "sync" } as const;

/** Model ids, grouped as the guides state them. */
const CLAIMS: ReadonlyArray<readonly [readonly string[], Claim]> = [
  // Mi Band / Xiaomi Smart Band (mi-band-iphone).
  [
    [
      "xiaomi_mi_band_2",
      "xiaomi_mi_band_2_hrx",
      "xiaomi_mi_band_3",
      "xiaomi_mi_band_4",
      "xiaomi_mi_band_5",
      "xiaomi_mi_band_6",
    ],
    { status: "supported", ...SYNC_BOTH, metrics: WATCH },
  ],
  [["xiaomi_mi_band_7"], { status: "supported", ...SYNC_BOTH, metrics: WATCH }],
  [
    ["xiaomi_mi_band_8", "xiaomi_mi_band_9", "xiaomi_mi_band_10"],
    { status: "supported", ...SYNC_BOTH, metrics: ["steps"] },
  ],
  [
    [
      "xiaomi_mi_band_7_pro",
      "xiaomi_mi_band_8_active",
      "xiaomi_mi_band_8_pro",
      "xiaomi_mi_band_9_active",
      "xiaomi_mi_band_9_pro",
      "xiaomi_mi_band_10_pro",
      "xiaomi_mi_band_11",
      "xiaomi_mi_band_11_active",
      "xiaomi_mi_band_4c",
      "xiaomi_redmi_smart_band_2",
      "xiaomi_redmi_smart_band_3",
      "xiaomi_redmi_smart_band_pro",
    ],
    { status: "experimental", ...SYNC_BOTH, metrics: ["steps"] },
  ],
  [
    [
      "xiaomi_redmi_watch_5",
      "xiaomi_redmi_watch_5_lite",
      "xiaomi_redmi_watch_6",
      "xiaomi_redmi_watch_move",
      "xiaomi_watch_s4",
    ],
    { status: "supported", ...SYNC_BOTH, metrics: ["steps"] },
  ],
  // Colmi and Yawell rings (colmi-ring-iphone, smart-ring-no-subscription).
  [
    [
      "colmi_r02",
      "colmi_r03",
      "colmi_r06",
      "colmi_r07",
      "colmi_r09",
      "colmi_r10",
      "colmi_r12",
      "yawell_r05",
      "yawell_r10",
      "yawell_r11",
      "yawell_ai_health_watchpad",
    ],
    { status: "supported", ...SYNC_BOTH, metrics: WATCH },
  ],
  // Amazfit (amazfit-iphone, smart-ring-no-subscription, fitness-tracker-no-subscription).
  [
    ["amazfit_helio_strap", "amazfit_band_7"],
    { status: "supported", ...SYNC_BOTH, metrics: WATCH },
  ],
  [
    [
      "amazfit_active_edge",
      "amazfit_balance_ultra",
      "amazfit_cheetah_2_pro",
      "amazfit_cheetah_2_ultra",
      "amazfit_trex_3",
      "amazfit_trex_ultra_2",
      "amazfit_helio_ring",
    ],
    { status: "experimental", ...SYNC_BOTH, metrics: WATCH },
  ],
  // Huawei and Honor (huawei-android, gadgetbridge-iphone).
  [
    [
      "huawei_watch_gt_2",
      "huawei_watch_gt_3",
      "huawei_watch_gt_3_pro",
      "huawei_watch_gt_3_se",
      "huawei_watch_gt_4",
      "huawei_watch_gt_5",
      "huawei_watch_gt_5_pro",
      "huawei_watch_gt_6",
      "huawei_watch_gt_6_pro",
      "huawei_watch_gt_7",
      "huawei_watch_gt_7_pro",
      "huawei_watch_gt_cyber",
      "huawei_watch_gt_runner",
      "huawei_watch_gt_runner_2",
      "huawei_watch_fit_2",
      "huawei_watch_fit_3",
      "huawei_watch_fit_4",
      "huawei_watch_fit_4_pro",
      "huawei_watch_fit_5",
      "huawei_watch_3",
      "huawei_watch_3_pro",
      "huawei_watch_d2",
      "huawei_watch_d3",
      "huawei_watch_ultimate",
      "huawei_watch_ultimate_2",
      "huawei_talk_band_b6",
      "honor_magicwatch_2",
      "honor_watch_4",
      "honor_watch_4_pro",
      "honor_watch_5",
      "honor_watch_5_pro",
      "honor_watch_6",
      "honor_watch_gs_3",
      "honor_watch_gs_pro",
    ],
    { status: "supported", ios: "connection_only", android: "sync", metrics: WATCH },
  ],
  [
    [
      "huawei_watch_gt_2_pro",
      "huawei_watch_fit_5_pro",
      "huawei_watch_4",
      "huawei_watch_4_pro",
      "huawei_watch_5",
      "huawei_watch_6",
      "huawei_watch_6_pro",
    ],
    { status: "experimental", ios: "connection_only", android: "sync", metrics: WATCH },
  ],
  [
    [
      "huawei_band_2",
      "huawei_band_3_pro",
      "huawei_band_3e",
      "huawei_band_4",
      "huawei_band_4_pro",
      "huawei_band_4e",
      "huawei_band_6",
      "huawei_band_7",
      "huawei_band_8",
      "huawei_band_9",
      "huawei_band_10",
      "honor_band_3",
      "honor_band_4",
      "honor_band_5",
      "honor_band_6",
      "honor_magic_watch",
      "huawei_watch_gt",
      "huawei_watch_fit",
    ],
    { status: "supported", ios: "sync_with_limit", android: "sync", metrics: WATCH },
  ],
  [
    [
      "huawei_band_2_pro",
      "huawei_band_11",
      "huawei_band_11_pro",
      "honor_band_7",
      "honor_band_9",
      "honor_band_10",
      "huawei_watch_gt_2e",
    ],
    { status: "experimental", ios: "sync_with_limit", android: "sync", metrics: WATCH },
  ],
];

function iosLevel(entry: DirectDevicePlatformEntry): Claim["ios"] | string {
  const { level, caveat } = entry.platforms.ios;
  return level === "sync" && caveat ? "sync_with_limit" : level;
}

describe("/learn device guides state what the device code says (#620)", () => {
  for (const [ids, claim] of CLAIMS) {
    test(`${ids[0]} and ${ids.length - 1} more: ${claim.status}, iPhone ${claim.ios}`, () => {
      for (const id of ids) {
        const entry = model(id);
        expect({
          id,
          status: entry.support.status,
          ios: iosLevel(entry),
          android: entry.platforms.android.level,
          metrics: [...deviceMetrics(entry)],
        }).toEqual({ id, ...claim, metrics: [...claim.metrics] });
      }
    });
  }

  test("every Huawei and Honor model syncs on Android, and every Amazfit model on iPhone", () => {
    for (const entry of models.filter((candidate) => candidate.family === "huawei")) {
      expect({ id: entry.modelId, android: entry.platforms.android.level }).toEqual({
        id: entry.modelId,
        android: "sync",
      });
    }
    for (const entry of models.filter(
      (candidate) => candidate.family === "zepp_os" || candidate.family === "huami_legacy",
    )) {
      expect({ id: entry.modelId, ios: entry.platforms.ios.level }).toEqual({
        id: entry.modelId,
        ios: "sync",
      });
    }
  });

  test("the setup the guides describe: keys for Amazfit, Mi Band and Xiaomi; none for Colmi and Garmin", () => {
    expect(FAMILY_CAPABILITIES.zepp_os.setup).toContain("auth_key");
    expect(FAMILY_CAPABILITIES.huami_legacy.setup).toContain("auth_key");
    expect(FAMILY_CAPABILITIES.xiaomi.setup).toContain("auth_key");
    expect(FAMILY_CAPABILITIES.colmi_ring.setup).toEqual([]);
    expect(FAMILY_CAPABILITIES.garmin.setup).toEqual([]);
    expect(FAMILY_CAPABILITIES.huawei.setup).toEqual(["confirm_on_watch", "bluetooth_pairing"]);
    expect([...FAMILY_CAPABILITIES.garmin.metrics]).toEqual([
      "steps",
      "heart_rate",
      "sleep",
      "spo2",
      "respiration",
      "hrv",
      "resting_heart_rate",
      "workouts",
    ]);
  });

  test("every popular-model page (#628) links a device guide that exists in both languages", async () => {
    const sources = await readLearnSources();
    for (const group of FEATURED_MODEL_GROUPS) {
      const locales = sources
        .filter(
          ({ article }) => article.category === "devices" && article.translationKey === group.guide,
        )
        .map(({ article }) => article.locale)
        .sort();
      expect({ group: group.models[0], locales }).toEqual({
        group: group.models[0],
        locales: ["en", "pt"],
      });
    }
  });

  test("every device page a guide links exists", async () => {
    const pages = new Set(modelPageModels().map((entry) => modelPath(entry)));
    const hubs = new Set(models.map((entry) => modelPath(entry).split("/").slice(0, 3).join("/")));
    const sources = await readLearnSources();
    let checked = 0;
    for (const { article, body } of sources.filter(
      (source) => source.article.category === "devices",
    )) {
      for (const [, href] of body.matchAll(/\]\(((?:\/pt)?\/devices\/[^)#\s]+)/g)) {
        const path = href!.replace(/^\/pt/, "");
        const known = path.split("/").length === 3 ? hubs.has(path) : pages.has(path);
        expect({ file: article.file, href, known }).toEqual({
          file: article.file,
          href,
          known: true,
        });
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
});
