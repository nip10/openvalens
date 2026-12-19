/**
 * The popular models that get an indexable page of their own (#628), and the
 * size and edition variants each page covers. The selection follows the
 * searches in `docs/research/content-demand-2026-12.md` (cluster 4).
 *
 * This list only picks the models. Everything a page says about them (where
 * they sync, what syncs, Bluetooth LE or Classic, the pairing key, each
 * variant's status and Gadgetbridge's) comes from the device data in
 * `packages/health-record/src/device-*.ts` (`featuredPageFacts` in
 * `device-pages.ts`), and `device-pages.test.ts` checks every group against
 * it:
 *
 *  - every model id is registered, and in the group's family;
 *  - the models of a group sync on the same phones, over the same path, with
 *    the same records, so one page is true for all of them;
 *  - every model syncs on at least one phone: a model with connection checks
 *    only, or that the app can't reach, stays a row on its brand hub;
 *  - no model is on two pages.
 *
 * Variants named here are merged onto the first model's page, so "Forerunner
 * 265S" doesn't get a copy of "Forerunner 265" with another name.
 */
import type { DirectDeviceFamily } from "../../../../packages/health-record/src/direct-device-models";

export type FeaturedModelGroup = Readonly<{
  family: DirectDeviceFamily;
  /** Registry model ids. The first names the page; the rest are its variants. */
  models: readonly [string, ...string[]];
  /**
   * The page's name when it covers variants, the same in every language
   * ("Garmin Forerunner 265/265S"). Without it, the first model's name.
   */
  name?: string;
  /** The page's path segment, when the first model's slug would misname it. */
  slug?: string;
  /** The `/learn` guide the page links to, by its `translationKey`. */
  guide: string;
}>;

const GARMIN_GUIDE = "garmin-connect-plus";
const MI_BAND_GUIDE = "mi-band-iphone";

export const FEATURED_MODEL_GROUPS: readonly FeaturedModelGroup[] = [
  // Garmin: the most-searched current watches. Every Garmin watch syncs the
  // same records the same way, so a watch alone would have no fact of its
  // own: each page is a series, with the sizes and the Music, Solar,
  // Tactical and Pro editions, and a successor where Garmin made one (the
  // 570 after the 265, the 970 after the 965). The models' own facts are
  // their status and Gadgetbridge's, in the page's table.
  {
    family: "garmin",
    models: ["garmin_forerunner_165", "garmin_forerunner_165_music"],
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: [
      "garmin_forerunner_255",
      "garmin_forerunner_255s",
      "garmin_forerunner_255_music",
      "garmin_forerunner_255s_music",
    ],
    name: "Garmin Forerunner 255/255S",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_forerunner_265", "garmin_forerunner_265s", "garmin_forerunner_570"],
    name: "Garmin Forerunner 265/265S/570",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_forerunner_955", "garmin_forerunner_965", "garmin_forerunner_970"],
    name: "Garmin Forerunner 955/965/970",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_venu_3", "garmin_venu_3s"],
    name: "Garmin Venu 3/3S",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_venu_4", "garmin_venu_x1"],
    name: "Garmin Venu 4/X1",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_vivoactive_5", "garmin_vivoactive_6"],
    name: "Garmin Vívoactive 5/6",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: [
      "garmin_instinct_2",
      "garmin_instinct_2s",
      "garmin_instinct_2_solar",
      "garmin_instinct_2s_solar",
      "garmin_instinct_2_soltac",
      "garmin_instinct_2s_surf",
    ],
    name: "Garmin Instinct 2/2S",
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_instinct_2x", "garmin_instinct_2x_solar", "garmin_instinct_2x_tactical"],
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: [
      "garmin_instinct_3",
      "garmin_instinct_3_tactical",
      "garmin_instinct_3_solar",
      "garmin_instinct_3_solar_tactical",
    ],
    guide: GARMIN_GUIDE,
  },
  {
    family: "garmin",
    models: ["garmin_fenix_7", "garmin_fenix_7s", "garmin_fenix_7x"],
    name: "Garmin Fenix 7/7S/7X",
    guide: GARMIN_GUIDE,
  },
  // The Epix Pro is the Fenix 7 Pro's AMOLED twin, from the same generation.
  {
    family: "garmin",
    models: [
      "garmin_fenix_7_pro",
      "garmin_fenix_7s_pro",
      "garmin_fenix_7x_pro",
      "garmin_fenix_7_pro_solar",
      "garmin_fenix_7s_pro_solar",
      "garmin_fenix_7x_pro_solar",
      "garmin_epix_pro",
    ],
    name: "Garmin Fenix 7 Pro/Epix Pro",
    guide: GARMIN_GUIDE,
  },
  // The Enduro 3 came out with the Fenix 8, on the same platform.
  {
    family: "garmin",
    models: ["garmin_fenix_8", "garmin_fenix_8_solar", "garmin_fenix_8_pro", "garmin_enduro_3"],
    name: "Garmin Fenix 8/Enduro 3",
    guide: GARMIN_GUIDE,
  },

  // Xiaomi Smart Band 8 to 10, each with its Active edition where there is one.
  {
    family: "xiaomi",
    models: ["xiaomi_mi_band_8", "xiaomi_mi_band_8_active"],
    name: "Xiaomi Smart Band 8/8 Active",
    guide: MI_BAND_GUIDE,
  },
  {
    family: "xiaomi",
    models: ["xiaomi_mi_band_9", "xiaomi_mi_band_9_active"],
    name: "Xiaomi Smart Band 9/9 Active",
    guide: MI_BAND_GUIDE,
  },
  { family: "xiaomi", models: ["xiaomi_mi_band_10"], guide: MI_BAND_GUIDE },

  // Colmi rings: every Colmi model syncs the same records the same way, so
  // they share one page.
  {
    family: "colmi_ring",
    models: [
      "colmi_r02",
      "colmi_r03",
      "colmi_r06",
      "colmi_r07",
      "colmi_r09",
      "colmi_r10",
      "colmi_r12",
    ],
    name: "Colmi R02–R12",
    slug: "colmi-r02-r12",
    guide: "colmi-ring-iphone",
  },

  // Amazfit Helio Strap: the screenless WHOOP-style band.
  {
    family: "zepp_os",
    models: ["amazfit_helio_strap"],
    guide: "fitness-tracker-no-subscription",
  },

  // Pebble: the Core Devices watches.
  { family: "pebble", models: ["pebble_2_duo"], guide: "gadgetbridge-iphone" },
  { family: "pebble", models: ["pebble_time_2"], guide: "gadgetbridge-iphone" },
];
