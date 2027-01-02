/**
 * The `/compare` pages (#589): one entry per product, in the order of fit the
 * issue set. The owner lifted the #445 "never name competitors" rule for this
 * section only (2026-12-11, epic #576).
 *
 * What a page says about the other product comes from its research file in
 * `docs/research/comparisons/` (`comparisonResearch.ts`): the claims table
 * with a source per claim, "Where they're better", "Who should pick which" and
 * the checked date. This file holds only the page's own copy: the title and
 * description, the answer-first summary, where OpenValens is different, how to
 * move your data and the questions (picked from the research's search intents).
 * That copy restates facts from the research or from OpenValens itself, never
 * new facts about the other product. The one link to the other product's pages
 * outside the table, its export page, is the source of a named claim, not a URL
 * typed here.
 *
 * Copy may link with `[text](/path)` or `[text](https://…)`; see {@link inlineHtml}.
 */
import {
  readAllResearch,
  repoFileExists,
  repoRoot,
  type Claim,
  type Research,
} from "./comparisonResearch";
import { cloudOffer } from "../i18n";
import { deviceFigures } from "./devices";

export type FaqEntry = { question: string; answer: string };

/** A `/learn` article: its `<category>/<slug>` and the link text. */
export type LearnLink = { path: string; label: string };

export type ComparisonCopy = {
  slug: string;
  /** `<title>`, matching how people search, such as "Garmin Connect alternative: …". */
  title: string;
  /** Meta description, 160 characters or fewer. */
  description: string;
  h1: string;
  /** The product's name in headings and the hub: "Where {name} is better". */
  shortName: string;
  /** "is" or "are", for "Where Oura and WHOOP are better". */
  verb?: "is" | "are";
  /** One line on the `/compare` hub. */
  hubSummary: string;
  /** The answer-first summary right after the h1: who should choose which, 2–3 sentences. */
  answer: string;
  /** Where OpenValens is different: OpenValens facts only. */
  different: readonly string[];
  switching: {
    /** The claim whose source is the product's own export page. */
    exportClaim: string;
    /** How to get your data out of the product, restating that claim. */
    exportText: string;
    /** How the data reaches OpenValens instead. */
    intoOpenValens: readonly string[];
  };
  /** `docs/help/export` guides for this product, linked once they exist in the repository. */
  exportGuides?: readonly { file: string; label: string }[];
  /**
   * The `/learn` roundups that cover this product's alternatives (#626), as
   * `<category>/<slug>` of an English article: the page links them under
   * "More options". Each must be an article in `src/content/learn/en`.
   */
  roundups: readonly LearnLink[];
  faq: readonly FaqEntry[];
  /**
   * Kept out of search and the sitemap. Gadgetbridge's page waits for the
   * owner to coordinate with its maintainers (#589).
   */
  noindex?: boolean;
};

/** A page: its copy joined with its research. */
export type Comparison = ComparisonCopy & { research: Research };

/** The OpenValens facts several pages share, so they are worded once. */
const offer = cloudOffer("en");
const CLOUD_COST = `OpenValens Cloud · ${offer.trial} ${offer.prices} if you subscribe, VAT included. Self-hosting is optional. The software is free and you pay for hosting.`;
const OPEN_SOURCE =
  "OpenValens Cloud runs the open-source app (AGPL-3.0-or-later). Self-hosting is optional.";
const CLOUD_HOSTING =
  "OpenValens Cloud runs on netcup servers in Nuremberg, Germany. Self-hosted instances send no telemetry, and the apps carry no tracking or advertising SDKs.";
const WHOLE_RECORD =
  "One record for more than device data: labs marker by marker, clinical records, a food diary, sleep, workouts, cycle, supplements and custom trackers.";
const AI_OFF =
  "AI is optional and off by default. The Coach summarises your own records only after you agree, and you can connect your own AI app over MCP.";

export const COMPARISON_COPY: readonly ComparisonCopy[] = [
  {
    slug: "garmin-connect",
    title: "Garmin Connect alternative: OpenValens vs Garmin Connect",
    description:
      "Sync supported Garmin watches without a Garmin account and keep the data on OpenValens Cloud in Germany. A sourced, dated comparison with Garmin Connect.",
    h1: "OpenValens vs Garmin Connect",
    shortName: "Garmin Connect",
    hubSummary:
      "Garmin's free app, with its training metrics and coaching, against Garmin data synced over Bluetooth into a record you control.",
    answer:
      "Choose Garmin Connect if you want Garmin's training metrics, coaching plans, maps and every watch feature; the core app is free. Choose OpenValens if you want supported Garmin watches synced over Bluetooth without a Garmin account, with the data on OpenValens Cloud in Germany, next to labs, food and other records.",
    different: [
      "Supported Garmin watches sync straight over Bluetooth, with no Garmin account and no Garmin Connect app. Check your model in the [device list](/devices#garmin).",
      OPEN_SOURCE,
      WHOLE_RECORD,
      CLOUD_HOSTING,
      AI_OFF,
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "Garmin's privacy policy says you can export your data from the Account Management Center, and single activities download from the Garmin Connect website as FIT, TCX or GPX.",
      intoOpenValens: [
        "Pair a supported watch with the OpenValens app, and new readings sync straight to OpenValens Cloud.",
        "Or keep Garmin Connect: it writes activity and wellness data to Apple Health and Health Connect, and the OpenValens app reads both.",
      ],
    },
    exportGuides: [{ file: "docs/help/export/garmin.md", label: "Export your data from Garmin" }],
    roundups: [
      {
        path: "devices/garmin-connect-plus-alternative",
        label: "Garmin Connect+ alternatives: is it worth it?",
      },
      {
        path: "data/self-hosted-health-fitness-trackers",
        label: "Self-hosted health and fitness trackers",
      },
    ],
    faq: [
      {
        question: "Can I use a Garmin watch without Garmin Connect?",
        answer:
          "Yes, for the models on the [device list](/devices#garmin): the OpenValens app syncs them over Bluetooth with no Garmin account. You give up what only Garmin Connect offers, such as Garmin's training metrics, coaching plans, maps and LiveTrack.",
      },
      {
        question: "Is there an open-source alternative to Garmin Connect?",
        answer:
          "OpenValens is open source (AGPL-3.0-or-later) and can be self-hosted. On Android, Gadgetbridge is a free, open-source app that also works without the maker's app and keeps everything on the phone; OpenValens's Bluetooth support builds on its work.",
      },
      {
        question: "Where does Garmin Connect store my data?",
        answer:
          "Garmin's privacy policy says on servers in the US, the UK and/or Australia (in China for users in mainland China), with EEA, UK and Swiss data controlled by Garmin Würzburg GmbH in Germany. OpenValens Cloud stores your record on netcup servers in Nuremberg, Germany.",
      },
      {
        question: "Do I need Garmin Connect+?",
        answer:
          "No. Garmin says the app and every feature that existed before Connect+ stay free. Connect+ (US$6.99/month or US$69.99/year at its US launch in March 2025) adds AI insights, LiveTrack+, nutrition logging and more.",
      },
    ],
  },
  {
    slug: "zepp",
    title: "Zepp app alternative: OpenValens vs Zepp (Amazfit)",
    description:
      "Sync supported Amazfit and Mi Band models without the Zepp app, on iPhone and Android, into an open-source record. A sourced, dated comparison with Zepp.",
    h1: "OpenValens vs Zepp",
    shortName: "Zepp",
    hubSummary:
      "The Amazfit companion app against Amazfit and Mi Band data synced without it, into an open-source record.",
    answer:
      "Choose Zepp for the full Amazfit experience: setup, firmware updates, watch faces, maps and Amazfit's own scores, free at its core. Choose OpenValens if you want supported Amazfit and older Mi Band models synced without the Zepp app, into an open-source record on OpenValens Cloud in Germany.",
    different: [
      "Supported Amazfit (Zepp OS) and older Amazfit and Mi Band models sync straight over Bluetooth, with no Zepp app. Some need a pairing key you fetch once from the maker's account. Check your model in the [device list](/devices#zepp_os).",
      "Apps for iPhone and Android. Gadgetbridge, the open-source Android app OpenValens's Bluetooth support builds on, has no iPhone app.",
      OPEN_SOURCE,
      WHOLE_RECORD,
      CLOUD_HOSTING,
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "Zepp says EU users can access and retrieve their data in the app or by email request, and lists GPX, TCX, FIT and CSV as formats.",
      intoOpenValens: [
        "Pair a supported model with the OpenValens app, and new readings sync straight to OpenValens Cloud.",
        "Or keep Zepp: it links to Apple Health and writes to Health Connect, and the OpenValens app reads both.",
      ],
    },
    exportGuides: [{ file: "docs/help/export/zepp.md", label: "Export your data from Zepp" }],
    roundups: [
      {
        path: "devices/amazfit-iphone-without-zepp",
        label: "Use an Amazfit watch on iPhone without the Zepp app",
      },
      {
        path: "devices/mi-fitness-alternatives",
        label: "Mi Fitness alternatives for Xiaomi bands and watches",
      },
    ],
    faq: [
      {
        question: "Can I use an Amazfit watch without the Zepp app?",
        answer:
          "Yes, for the models on the [device list](/devices#zepp_os): the OpenValens app syncs them over Bluetooth. Some models need a pairing key fetched once from the maker's account. Watch faces, firmware updates, maps and full settings stay in Zepp.",
      },
      {
        question: "Is there an open-source Zepp alternative for iPhone?",
        answer:
          "OpenValens has an iPhone app that syncs supported Amazfit models directly. Gadgetbridge, the open-source app that works without Zepp, runs on Android only.",
      },
      {
        question: "Where does Zepp store my data?",
        answer:
          "Zepp's privacy policy names data centres in China, the US and Germany: EEA users' data is in Germany, US and Canadian users' in the US. Since Zepp App 10.8.5 you can turn off cloud sync for profile, health and workout data separately.",
      },
      {
        question: "Do I need Zepp Aura Premium?",
        answer:
          "No. Viewing device data, software updates and a core version of Zepp Aura are free. Premium is US$11.99/month or US$69.99/year on the US Amazfit site, after a 14-day free trial.",
      },
    ],
  },
  {
    slug: "huawei-health",
    title: "Huawei Health alternative: OpenValens vs Huawei Health",
    description:
      "Sync supported Huawei and Honor wearables without the Huawei Health app or AppGallery, into a record you control. A sourced, dated comparison.",
    h1: "OpenValens vs Huawei Health",
    shortName: "Huawei Health",
    hubSummary:
      "Huawei's companion app and Health+ against Huawei and Honor data synced into an open-source record.",
    answer:
      "Choose Huawei Health if you want every Huawei watch feature, guided workouts and Health+ content; the core app is free and keeps data on the phone unless you turn on cloud sync. Choose OpenValens if you want supported Huawei and Honor wearables synced without the Huawei Health app, into a record on OpenValens Cloud in Germany.",
    different: [
      "Supported Huawei and Honor models sync straight over Bluetooth, with no HUAWEI ID. Some can finish pairing only on Android. Check your model in the [device list](/devices#huawei).",
      "The Android app is on Google Play, so you don't need Huawei AppGallery.",
      WHOLE_RECORD,
      OPEN_SOURCE,
      CLOUD_HOSTING,
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "Huawei's privacy statement says you can request a copy of your data, in a machine-readable format, from the HUAWEI ID privacy centre.",
      intoOpenValens: [
        "Pair a supported model with the OpenValens app, and new readings sync straight to OpenValens Cloud.",
        "Or keep Huawei Health: with your consent it shares fitness and sleep data to Apple Health and Health Connect, and the OpenValens app reads both.",
      ],
    },
    exportGuides: [
      { file: "docs/help/export/huawei-health.md", label: "Export your data from Huawei Health" },
    ],
    roundups: [
      {
        path: "devices/huawei-watch-android-without-huawei-health",
        label: "Use a Huawei watch on Android without installing Huawei Health",
      },
      {
        path: "devices/huawei-health-apple-health-health-connect",
        label: "Get Huawei Health data into Apple Health or Health Connect",
      },
    ],
    faq: [
      {
        question: "Can I use a Huawei watch without the Huawei Health app?",
        answer:
          "Yes, for the models on the [device list](/devices#huawei): the OpenValens app syncs them over Bluetooth with no HUAWEI ID. Guided workouts, Health+ content and the watch's own settings stay in Huawei Health.",
      },
      {
        question: "Is Huawei Health on Google Play?",
        answer:
          "No. On Android, Huawei Health comes from Huawei AppGallery (Android 8.0 or later); there is also an iPhone app (iOS 13.0 or later). OpenValens is on Google Play and the App Store.",
      },
      {
        question: "Where does Huawei Health store my data?",
        answer:
          "On the phone by default; cloud sync is opt-in. Where the cloud copy goes depends on the Huawei company that serves your region: the September 2026 statement from Huawei Services (Hong Kong) names data centres in Singapore and Hong Kong.",
      },
      {
        question: "Can I bring my Huawei Health data into OpenValens?",
        answer:
          "Yes, through Apple Health or Health Connect: Huawei Health can share fitness and sleep data there with your consent, and the OpenValens app reads them.",
      },
    ],
  },
  {
    slug: "gadgetbridge",
    title: "Gadgetbridge and OpenValens: how they work together",
    description:
      "Gadgetbridge runs your watch on Android with no maker app; OpenValens adds an iPhone app and a long-term record on OpenValens Cloud. How the two fit together.",
    h1: "Gadgetbridge and OpenValens",
    shortName: "Gadgetbridge",
    hubSummary:
      "Not a rival: the open-source Android app OpenValens's Bluetooth support builds on, and how to use the two together.",
    answer:
      "Use Gadgetbridge on Android when you want your watch to work without the maker's app, with everything kept on the phone; it is free, needs no account, and OpenValens's Bluetooth support builds on its work. Use OpenValens when you want a long-term record on OpenValens Cloud, an iPhone app or web access. On Android the two work together.",
    different: [
      "A record on OpenValens Cloud that you can open on the web, iPhone and Android.",
      "An iPhone app: it syncs supported models over Bluetooth, using protocol work that builds on Gadgetbridge's.",
      WHOLE_RECORD,
      "Family workspaces, so a household can keep its records in one place.",
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "Gadgetbridge makes a full ZIP backup (database, GPX tracks, preferences), and exports its SQLite database and GPX and FIT files, also on a schedule.",
      intoOpenValens: [
        "Use both: let Gadgetbridge run the watch and write its data to Health Connect, and let the OpenValens Android app read Health Connect into OpenValens Cloud.",
        "On iPhone, pair a supported model with the OpenValens app directly.",
      ],
    },
    roundups: [
      { path: "devices/gadgetbridge-iphone", label: "Gadgetbridge for iPhone: is there one?" },
      {
        path: "data/open-source-health-apps-android-iphone",
        label: "Open-source health apps for Android and iPhone",
      },
    ],
    faq: [
      {
        question: "Is there a Gadgetbridge for iPhone?",
        answer:
          "No, Gadgetbridge runs on Android only. The OpenValens iPhone app syncs supported models directly over Bluetooth, using protocol work that builds on Gadgetbridge's.",
      },
      {
        question: "Can Gadgetbridge sync to a server?",
        answer:
          "Not by itself: the main app has no network permission and keeps your data on the phone. An optional Internet Helper add-on uploads to the self-hostable Endurain and Wanderer. For a long-term record, let Gadgetbridge write to Health Connect and the OpenValens Android app read it into OpenValens Cloud.",
      },
      {
        question: "Does OpenValens replace Gadgetbridge?",
        answer:
          "No. Gadgetbridge is a full companion app, with notifications, music control, alarms, firmware installs and a far longer device list. OpenValens syncs records from the models it supports and keeps them with labs, food and the rest of your record.",
      },
    ],
    noindex: true,
  },
  {
    slug: "myfitnesspal",
    title: "Open-source MyFitnessPal alternative: OpenValens vs MyFitnessPal",
    description:
      "An open-source food diary next to your labs, sleep and workouts, with barcode lookup and full export in one plan. A sourced, dated comparison with MyFitnessPal.",
    h1: "OpenValens vs MyFitnessPal",
    shortName: "MyFitnessPal",
    hubSummary:
      "The biggest calorie counter against a food diary that sits in an open-source health record.",
    answer:
      "Choose MyFitnessPal if calorie counting is the goal and you want the biggest food list, restaurant foods, photo and voice logging or meal plans; its free tier costs nothing. Choose OpenValens if you want your food diary in the same open-source record as lab results, sleep and workouts, with full export in every plan and no advertising.",
    different: [
      "The food diary is part of your whole record, next to lab results, vitals, sleep, workouts and wearables.",
      "Barcode lookup through Open Food Facts, your own foods and recipes, and micronutrients, all in the one plan.",
      "Full export in every plan: your whole record as a ZIP of JSON files, chosen records as CSV or a printable page.",
      "No advertising, and no tracking or advertising SDKs in the apps.",
      OPEN_SOURCE,
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "MyFitnessPal's Data Export, on Premium and Premium+, emails three CSV files (progress, exercise and nutrition) as one ZIP. On the free tier you can print a report or share your diary.",
      intoOpenValens: [
        "Log meals in the OpenValens food diary, with foods from USDA FoodData Central and Open Food Facts, barcode lookup and your own foods and recipes.",
      ],
    },
    exportGuides: [
      { file: "docs/help/export/myfitnesspal.md", label: "Export your data from MyFitnessPal" },
    ],
    roundups: [
      {
        path: "data/open-source-calorie-counters",
        label: "Open-source calorie counters: MyFitnessPal alternatives",
      },
      {
        path: "data/open-source-health-apps-android-iphone",
        label: "Open-source health apps for Android and iPhone",
      },
    ],
    faq: [
      {
        question: "Is there an open-source alternative to MyFitnessPal?",
        answer:
          "OpenValens is open source (AGPL-3.0-or-later), with a food diary that uses the USDA FoodData Central and Open Food Facts catalogs. Its food list is far smaller than MyFitnessPal's 20.5 million foods, and it has no restaurant database.",
      },
      {
        question: "Does the free version of MyFitnessPal scan barcodes?",
        answer:
          "No. Barcode scanning has been a Premium feature since 1 October 2022. OpenValens looks barcodes up in Open Food Facts in its one plan.",
      },
      {
        question: "Can I export my MyFitnessPal data without Premium?",
        answer:
          "Not as files: Data Export is a Premium and Premium+ feature. Free users can print a report from the website or share their diary.",
      },
      {
        question: "Does MyFitnessPal use my data for advertising?",
        answer:
          "Its privacy policy says “We engage in targeted advertising”, and that data from Apple HealthKit, Health Connect and Samsung Health is not used for marketing and advertising. OpenValens has no advertising.",
      },
    ],
  },
  {
    slug: "cronometer",
    title: "Open-source Cronometer alternative: OpenValens vs Cronometer",
    description:
      "An open-source food diary with micronutrients, next to your labs, sleep and workouts, hosted in the EU or by you. A sourced, dated comparison with Cronometer.",
    h1: "OpenValens vs Cronometer",
    shortName: "Cronometer",
    hubSummary:
      "The detailed nutrient tracker against a food diary inside an open-source health record.",
    answer:
      "Choose Cronometer if detailed nutrition tracking is the goal: up to 95 nutrients against a curated database of over 1 million foods, with a free Basic tier. Choose OpenValens if you want your food diary next to lab results, sleep, workouts and wearables in one record on OpenValens Cloud, hosted in the EU.",
    different: [
      "The food diary is part of your whole record, next to lab results, vitals, sleep, workouts and wearables.",
      "Hosted on OpenValens Cloud in Nuremberg, Germany, or on your own server.",
      OPEN_SOURCE,
      "Supported wearables sync straight over Bluetooth, without the maker's app or account.",
      "Full export in every plan: your whole record as a ZIP of JSON files, chosen records as CSV or a printable page.",
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "Cronometer exports your diary entries, exercises, biometrics, notes and nutrition summaries as CSV from its account settings; printable PDF reports are a Gold feature.",
      intoOpenValens: [
        "Log meals in the OpenValens food diary, with foods from USDA FoodData Central and Open Food Facts, barcode lookup and your own foods and recipes.",
      ],
    },
    exportGuides: [
      { file: "docs/help/export/cronometer.md", label: "Export your data from Cronometer" },
    ],
    roundups: [
      { path: "data/open-source-calorie-counters", label: "Open-source calorie counters" },
      {
        path: "data/supplement-tracker-apps",
        label: "Supplement tracker apps: the options compared",
      },
    ],
    faq: [
      {
        question: "Is there an open-source alternative to Cronometer?",
        answer:
          "OpenValens is open source (AGPL-3.0-or-later) and tracks daily totals and micronutrients with optional targets. Cronometer tracks more: up to 95 nutrients against lab-analysed or verified foods.",
      },
      {
        question: "Is Cronometer free?",
        answer:
          "Cronometer Basic is free. Gold is US$10.99/month or US$59.99/year on its Gold page.",
      },
      {
        question: "Where does Cronometer store my data?",
        answer:
          "Its privacy policy says on servers in the United States. OpenValens Cloud stores your record on netcup servers in Nuremberg, Germany, and you can also host OpenValens yourself.",
      },
      {
        question: "Can I export my Cronometer data?",
        answer:
          "Yes, as CSV files from your account settings; Cronometer's help article names no Gold requirement for it.",
      },
    ],
  },
  {
    slug: "exist",
    title: "Exist.io alternative: OpenValens vs Exist",
    description:
      "Custom trackers inside an open-source health record with labs, food and direct wearable sync, hosted in Germany or by you. A sourced comparison with Exist.",
    h1: "OpenValens vs Exist",
    shortName: "Exist",
    hubSummary:
      "Correlations across health and everyday services against custom trackers in a wider health record.",
    answer:
      "Choose Exist if you want automatic correlations between mood, habits, sleep, activity and non-health data such as productivity, music and weather. Choose OpenValens if you want custom trackers inside a wider open-source health record with labs, clinical records, food and direct wearable sync, on OpenValens Cloud in Germany.",
    different: [
      "Custom trackers (a number, a 1–5 scale, yes/no or a duration) sit next to labs, clinical records, food, sleep and workouts.",
      "Supported wearables sync straight over Bluetooth, without the maker's app or account.",
      OPEN_SOURCE,
      CLOUD_HOSTING,
    ],
    switching: {
      exportClaim: "Export formats",
      exportText:
        "Exist exports a PDF report, a CSV spreadsheet (up to five attributes at a time) and a full JSON export of your account.",
      intoOpenValens: [
        "Set up custom trackers for what you log by hand, and connect Apple Health or Health Connect in the OpenValens app for steps, heart rate, sleep, weight and workouts.",
      ],
    },
    roundups: [
      {
        path: "data/open-source-health-apps-android-iphone",
        label: "Open-source health apps for Android and iPhone",
      },
      {
        path: "data/self-hosted-health-fitness-trackers",
        label: "Self-hosted health and fitness trackers",
      },
    ],
    faq: [
      {
        question: "Is there an open-source alternative to Exist?",
        answer:
          "OpenValens is open source (AGPL-3.0-or-later), with custom trackers inside a wider health record. It has no correlation engine, which is the core of Exist.",
      },
      {
        question: "Does OpenValens find correlations like Exist does?",
        answer:
          "No. OpenValens has no correlation reports. Its optional AI Coach can summarise what changed in your own records.",
      },
      {
        question: "Can I export my Exist data?",
        answer:
          "Yes: a PDF report, a CSV spreadsheet of up to five attributes per export, and a full JSON export of your account.",
      },
      {
        question: "Where does Exist host my data?",
        answer:
          "Its privacy policy says outside the United States, without naming the country. OpenValens Cloud runs on netcup servers in Nuremberg, Germany.",
      },
    ],
  },
  {
    slug: "bearable",
    title: "Bearable alternative: OpenValens vs Bearable",
    description:
      "Custom trackers next to labs, food and wearable data on OpenValens Cloud, on your phone and the web. A sourced, dated comparison with Bearable.",
    h1: "OpenValens vs Bearable",
    shortName: "Bearable",
    hubSummary:
      "Quick symptom and mood logging with correlations against custom trackers in one record on OpenValens Cloud.",
    answer:
      "Choose Bearable for quick daily symptom, mood and energy logging with correlation reports, with a free tier for unlimited tracking. Choose OpenValens if you want custom trackers alongside labs, clinical records, food and wearable data in one open-source record with a web app, which you can also host yourself.",
    different: [
      "Custom trackers (a number, a 1–5 scale, yes/no or a duration) sit next to labs, clinical records, food, sleep and workouts.",
      "A web app as well as iPhone and Android apps.",
      OPEN_SOURCE,
      "No tracking or advertising SDKs in the apps; Cloud counts a few general usage events, never health data, and you can turn that off.",
      "Supported wearables sync straight over Bluetooth, without the maker's app or account.",
    ],
    switching: {
      exportClaim: "Export formats",
      exportText: "Bearable exports all your data as CSV, on the free plan too.",
      intoOpenValens: [
        "Set up custom trackers for what you log each day, and connect Apple Health or Health Connect in the OpenValens app for steps, heart rate, sleep, weight and workouts.",
      ],
    },
    roundups: [
      {
        path: "data/supplement-tracker-apps",
        label: "Supplement tracker apps: the options compared",
      },
      {
        path: "data/open-source-health-apps-android-iphone",
        label: "Open-source health apps for Android and iPhone",
      },
    ],
    faq: [
      {
        question: "Is there an open-source alternative to Bearable?",
        answer:
          "OpenValens is open source (AGPL-3.0-or-later), with custom trackers inside a wider health record. It has no correlation reports, which Bearable Premium has.",
      },
      {
        question: "Does Bearable have a web version?",
        answer:
          "No. Bearable has iPhone and Android apps and no browser or desktop version; the iPhone app runs on Macs with Apple silicon. OpenValens has a web app.",
      },
      {
        question: "Is Bearable free?",
        answer:
          "Yes for tracking: the free tier has unlimited tracking and CSV export. Premium, with correlation reports, is US$6.99/month or US$34.99/year.",
      },
      {
        question: "Where does Bearable store my data?",
        answer:
          "In Google Firebase Firestore in Frankfurt, Germany, according to its privacy policy. OpenValens Cloud is also in Germany, in Nuremberg.",
      },
    ],
  },
  {
    slug: "fasten-health",
    title: "Fasten Health alternative: OpenValens vs Fasten OnPrem (archived)",
    description:
      "Fasten OnPrem's repository was archived in July 2026. OpenValens Cloud is a maintained health record with phone apps. A sourced, dated comparison.",
    h1: "OpenValens vs Fasten OnPrem",
    shortName: "Fasten OnPrem",
    hubSummary:
      "A self-hosted FHIR records viewer, archived in July 2026, against a maintained record with phone apps.",
    answer:
      "Fasten OnPrem's GitHub repository was archived (read-only) on 18 July 2026, and its README says the open-source app no longer imports records from providers. Choose it, or its community fork YourPHR, if you have FHIR bundles from US patient portals and want a free local viewer. Choose OpenValens for a maintained record that adds wearables, sleep, workouts, food and phone apps to the labs and clinical notes you enter by hand.",
    different: [
      "Maintained: OpenValens Cloud and the web, iPhone and Android apps are live and get regular releases (see the [changelog](/changelog)).",
      "iPhone and Android apps that read Apple Health and Health Connect and sync supported wearables over Bluetooth.",
      "Labs marker by marker with the lab's range, clinical records, food, sleep, workouts, cycle, supplements and custom trackers, for you or a family workspace.",
      "OpenValens Cloud is hosted in Nuremberg, Germany. You can also host the software yourself.",
    ],
    switching: {
      exportClaim: "Getting records in",
      exportText:
        "Fasten OnPrem takes records you type in or FHIR bundles you exported elsewhere; its README describes no export feature, so keep the FHIR bundles you uploaded.",
      intoOpenValens: [
        "OpenValens has no FHIR import either: enter lab results marker by marker and clinical records by hand.",
      ],
    },
    roundups: [
      {
        path: "data/self-hosted-health-fitness-trackers",
        label: "Self-hosted health and fitness trackers",
      },
      {
        path: "data/open-source-health-apps-android-iphone",
        label: "Open-source health apps for Android and iPhone",
      },
    ],
    faq: [
      {
        question: "Is Fasten Health still maintained?",
        answer:
          "The fasten-onprem repository was archived on 18 July 2026. Its last commit is from 13 February 2026 and its last release, v1.1.3, from 1 October 2024. A community fork, YourPHR, not affiliated with Fasten Health, continues the code.",
      },
      {
        question: "Can Fasten OnPrem import records from my providers?",
        answer:
          "No. Its README says the open-source app can't import from healthcare providers: you type data in or upload FHIR bundles. Provider connections are part of Fasten Connect, a commercial API for businesses.",
      },
      {
        question: "Does OpenValens import FHIR records?",
        answer:
          "No. Labs are entered marker by marker and clinical records by hand. Neither OpenValens nor Fasten OnPrem imports US provider records for an individual today.",
      },
      {
        question: "Is there a maintained self-hosted personal health record?",
        answer:
          "OpenValens is open source (AGPL-3.0-or-later), self-hosted with Docker Compose, and maintained, with iPhone and Android apps. YourPHR, the community fork of Fasten OnPrem, is another option if FHIR is what you need.",
      },
    ],
  },
  {
    slug: "oura-whoop",
    title: "Oura or WHOOP without a subscription? What OpenValens can and can't do",
    description:
      "OpenValens doesn't replace the Oura or WHOOP subscription. OpenValens Cloud can keep their data alongside your other records. Sourced and dated.",
    h1: "Oura, WHOOP and OpenValens",
    shortName: "Oura and WHOOP",
    verb: "are",
    hubSummary:
      "Why OpenValens doesn't replace the Oura or WHOOP subscription, and the narrower no-fee option it does offer.",
    answer:
      "OpenValens doesn't remove the Oura or WHOOP subscription: WHOOP stops collecting data when the membership ends, and on Gen3 and later Oura rings the API and Apple Health sync need a membership. If you keep paying, OpenValens Cloud can hold their numbers next to labs, food and workouts. A supported Colmi ring can sync directly instead, with simpler hardware and no Oura- or WHOOP-style scores.",
    different: [
      CLOUD_COST,
      "Supported Colmi smart rings sync straight over Bluetooth, with no maker app and no maker account; check the [device list](/devices#colmi_ring).",
      "Oura or WHOOP data can sit next to labs, food, workouts and other devices: through Apple Health or Health Connect, or on a self-hosted server through the Oura and WHOOP adapters with your own developer app.",
      OPEN_SOURCE,
    ],
    switching: {
      exportClaim: "Data export from the app",
      exportText:
        "Oura exports all your data as CSV from the Membership Hub, with or without a membership, which can take up to 10 days. WHOOP's in-app Data Export emails a link to several CSV files, which expires after 7 days; request it before the membership ends.",
      intoOpenValens: [
        "While you keep Oura or WHOOP, let them write to Apple Health or Health Connect and let the OpenValens app read it, or, on a self-hosted server, connect the Oura and WHOOP adapters with your own developer app.",
      ],
    },
    exportGuides: [
      { file: "docs/help/export/oura.md", label: "Export your data from Oura" },
      { file: "docs/help/export/whoop.md", label: "Export your data from WHOOP" },
    ],
    roundups: [
      {
        path: "devices/smart-ring-without-subscription",
        label: "Smart rings without a subscription",
      },
      {
        path: "devices/fitness-tracker-without-subscription",
        label: "Fitness trackers without a subscription: WHOOP alternatives",
      },
    ],
    faq: [
      {
        question: "Is there an Oura alternative with no subscription?",
        answer:
          "Not one that keeps Oura's scores. A supported Colmi ring synced into a self-hosted OpenValens has no ongoing fee, no maker app and no maker account, but it is simpler hardware with no Readiness, Activity or Sleep scores.",
      },
      {
        question: "What works on an Oura ring without a membership?",
        answer:
          "On Gen3 and later rings, the ring and app keep working, but you see only the Readiness, Activity and Sleep scores, there is no API, and the CSV export still works. Gen2 rings need no membership.",
      },
      {
        question: "Does WHOOP work without a membership?",
        answer:
          "No. Once the membership ends, WHOOP no longer collects, uploads or analyses data, according to WHOOP's community forum.",
      },
      {
        question: "Can OpenValens read my Oura or WHOOP data?",
        answer:
          "Yes, while you keep your membership: through Apple Health or Health Connect in the OpenValens app, or through the Oura and WHOOP adapters on a self-hosted server with your own developer app.",
      },
    ],
  },
];

/**
 * The alternatives roundups of #626, listed on the `/compare` hub for the apps
 * and devices that have no page of their own (Fitbit and the Google Health
 * app, Google Fit, Samsung Health, Mi Fitness, Apple Health on Android).
 */
export const ROUNDUPS: readonly LearnLink[] = [
  {
    path: "data/google-health-app-alternatives",
    label: "Google Health app (ex-Fitbit) alternatives",
  },
  {
    path: "devices/fitbit-alternatives-without-google",
    label: "Fitbit alternatives without a Google account",
  },
  {
    path: "data/google-fit-retired-what-to-do",
    label: "Google Fit is being retired: what to do with your data",
  },
  { path: "devices/samsung-health-alternatives", label: "Samsung Health alternatives" },
  { path: "devices/mi-fitness-alternatives", label: "Mi Fitness alternatives" },
  { path: "data/apple-health-alternative-android", label: "Is there an Apple Health for Android?" },
  { path: "data/open-source-calorie-counters", label: "Open-source calorie counters" },
  {
    path: "data/open-source-health-apps-android-iphone",
    label: "Open-source health apps for Android and iPhone",
  },
  {
    path: "data/self-hosted-health-fitness-trackers",
    label: "Self-hosted health and fitness trackers",
  },
  { path: "data/supplement-tracker-apps", label: "Supplement tracker apps" },
];

/** The research claim named `attribute`, or an error naming the file. */
export function claimOf(research: Research, attribute: string): Claim {
  const claim = research.claims.find((candidate) => candidate.attribute === attribute);
  if (!claim) throw new Error(`${research.file} has no claim "${attribute}"`);
  return claim;
}

/**
 * Every page, its copy joined with its research, with OpenValens's device
 * figures counted from the code; throws when either is missing.
 */
export function comparisons(research = readAllResearch(repoRoot(), deviceFigures)): Comparison[] {
  const pages = COMPARISON_COPY.map((copy) => {
    const found = research.get(copy.slug);
    if (!found) throw new Error(`/compare/${copy.slug} has no research file`);
    claimOf(found, copy.switching.exportClaim);
    return { ...copy, research: found };
  });
  const missing = [...research.keys()].filter(
    (slug) => !COMPARISON_COPY.some((copy) => copy.slug === slug),
  );
  if (missing.length > 0) throw new Error(`research without a page: ${missing.join(", ")}`);
  return pages;
}

/** Show the current public offer alongside the dated competitor research. */
export function openValensClaim(claim: Claim): string {
  switch (claim.attribute) {
    case "Price":
    case "Subscription price":
      return CLOUD_COST;
    case "Self-hosting":
      return "Optional. The software is free. You provide the server, backups and upgrades.";
    default:
      return claim.ours;
  }
}

/** The export guides of a page that exist in the repository (`docs/help/export`, #590). */
export function availableExportGuides(copy: ComparisonCopy): { file: string; label: string }[] {
  return (copy.exportGuides ?? []).filter((guide) => repoFileExists(guide.file));
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Copy as HTML: escaped, with `[text](href)` links. Only site paths and
 * `https:` URLs are links; anything else stays text.
 */
export function inlineHtml(text: string): string {
  return escapeHtml(text).replace(
    /\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g,
    (_match, label: string, href: string) => `<a href="${href}">${label}</a>`,
  );
}

/** The copy with link syntax dropped: the text a reader sees. */
export function visibleCopy(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
}

/** `https://www.garmin.com/en-US/privacy/…` → `garmin.com`: a source link's label. */
export function sourceLabel(url: string): string {
  return new URL(url).hostname.replace(/^www\d*\./, "");
}
