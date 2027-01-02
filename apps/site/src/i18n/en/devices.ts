/**
 * The words of the device pages in English (#586): `/devices`, the brand hubs
 * and the model pages (`components/pages/Device*.astro`). The sentences are
 * built from the device data by `lib/device-pages.ts` and `lib/devices.ts`;
 * this table gathers them with the pages' own labels. `../pt-PT/devices.ts`
 * has the same shape.
 */
import {
  CAPTURE_TEXT,
  familyAnswer,
  familyFaqs,
  familyPlatformSummaries,
  FAMILY_PAGES,
  gadgetbridgeFamilyPages,
  hubPath,
  keepAndLose,
  LEVEL_LABELS,
  metricLabels,
  modelAnswer,
  modelDescription,
  modelHeading,
  modelPageFacts,
  featuredPageFacts,
  modelPath,
  modelRowNote,
  pageTitle,
  platformCell,
  platformExplanations,
  PLATFORM_LABELS,
  setupSteps,
  type DeviceModel,
  type Faq,
  type ModelFact,
  type ModelPage,
  type PlatformSummary,
  type SetupStep,
  type UpstreamStatus,
} from "../../lib/device-pages";
import { DEVICE_LIST_TEXT, type DeviceListText } from "../../lib/devices";
import type {
  DeviceCaptureMode,
  DeviceMetric,
  DeviceSetupStep,
} from "../../../../../packages/health-record/src/device-capabilities";
import type {
  DevicePlatform,
  PlatformSupport,
  PlatformSupportLevel,
} from "../../../../../packages/health-record/src/device-platform-support";
import type { DirectDeviceFamily } from "../../../../../packages/health-record/src/direct-device-models";

export type DeviceText = {
  list: DeviceListText;
  /** `/devices` itself. */
  index: {
    title: string;
    description: string;
    eyebrow: string;
    heading: string;
    crumb: string;
    familiesList: string;
    /** HTML paragraphs before the list; `iphone` has the `#iphone` anchor. */
    intro: (counts: { android: number; ios: number }) => {
      paragraphs: readonly string[];
      iphone: string;
      pairing: string;
      note: string;
      report: string;
    };
    credits: string;
  };
  /** A hub's and a model page's generated sentences. */
  familyHeading: (family: DirectDeviceFamily) => string;
  familyDescription: (family: DirectDeviceFamily) => string;
  familyAnswer: (family: DirectDeviceFamily) => string;
  familyFaqs: (family: DirectDeviceFamily) => Faq[];
  familyPlatformSummaries: (family: DirectDeviceFamily) => PlatformSummary[];
  keepAndLose: (family: DirectDeviceFamily) => { keep: string[]; lose: string[] };
  /** The keep/lose heading: compared with the maker's app, or what you get. */
  keepLoseHeading: (family: DirectDeviceFamily) => string;
  syncNote: (family: DirectDeviceFamily) => string | undefined;
  setupSteps: (
    family: DirectDeviceFamily,
    steps?: readonly DeviceSetupStep[],
    capture?: DeviceCaptureMode,
  ) => SetupStep[];
  platformExplanations: (models: readonly DeviceModel[]) => string[];
  metricLabels: (metrics: readonly DeviceMetric[]) => string[];
  captureText: Readonly<Record<DeviceCaptureMode, string>>;
  levelLabels: Readonly<Record<PlatformSupportLevel, string>>;
  platformLabels: Readonly<Record<DevicePlatform, string>>;
  withLimit: string;
  platformCell: (support: PlatformSupport) => string;
  modelRowNote: (model: DeviceModel) => string;
  modelPageFacts: (model: DeviceModel) => ModelFact[];
  /** A popular model's page facts (#628); empty for a page that passes the bar alone. */
  featuredPageFacts: (page: ModelPage) => ModelFact[];
  modelHeading: (model: DeviceModel) => string;
  modelDescription: (model: DeviceModel) => string;
  modelAnswer: (model: DeviceModel) => string;
  pageTitle: (heading: string) => string;
  gadgetbridgeFamilyPages: (family: DirectDeviceFamily) => { href: string; label: string }[];
  hubPath: (family: DirectDeviceFamily) => string;
  modelPath: (model: DeviceModel) => string;
  /** The pages' own labels. */
  ui: {
    whatSyncs: string;
    iphoneAndroid: string;
    setUp: string;
    youKeep: string;
    notInOpenValens: string;
    modelsHeading: (count: number) => string;
    columns: { model: string; status: string; iphone: string; android: string; note: string };
    legend: string;
    questions: string;
    familyModels: (label: string) => string;
    /** The Gadgetbridge credit; `{pages}` is replaced by the links to its pages, when any. */
    credit: string;
    creditPages: string;
    owners: string;
    lastUpdated: string;
    hubReport: string;
    modelReport: string;
    allDevices: string;
    goodToKnow: string;
    untried: string;
    untriedMany: string;
    recordsSync: string;
    seeLimit: string;
    connectionOnly: string;
    backTo: (label: string) => string;
    onGadgetbridge: (name: string) => string;
    /** A popular model's page (#628): its models' table and its /learn guide. */
    pageModels: string;
    upstreamColumn: string;
    upstreamLabels: Readonly<Record<UpstreamStatus, string>>;
    guide: string;
  };
};

const HARDWARE_REPORT =
  "https://github.com/nip10/openvalens/issues/new?template=hardware-report.yml";

export const devices: DeviceText = {
  list: DEVICE_LIST_TEXT,
  index: {
    title: "Supported devices · OpenValens",
    description:
      "Watches, rings, scales and sensors that sync to the OpenValens app over Bluetooth, without the maker's app, and the status of each model.",
    eyebrow: "Devices",
    heading: "Supported devices",
    crumb: "Supported devices",
    familiesList: "Device families",
    intro: ({ android, ios }) => ({
      paragraphs: [
        "The OpenValens app talks to these watches, rings, scales and sensors directly over Bluetooth. It never asks for your account with the device’s maker, and saves your records to OpenValens Cloud unless you choose another server. What syncs depends on the device: steps, heart rate, sleep, weight or workouts. The app shows what a device sends once you connect it.",
      ],
      iphone: `All ${android} Supported models sync with the Android app; ${ios} of them also sync with the iPhone app. The Garmin Edge bike computers use Bluetooth Classic, which only the Android app has, so on iPhone the app can only check their connection. Some Huawei and Honor watches can finish pairing only on Android.`,
      pairing:
        "Some Amazfit, Xiaomi and Fossil watches need their pairing key, which you get once from the maker’s account. The app links to a guide when it asks for one.",
      note: "Direct Bluetooth support is new, so some models are still experimental; each one’s note says why. The list is generated from the app’s code.",
      report: `A model doesn’t sync as it should? Open a <a href="${HARDWARE_REPORT}">hardware report</a> on GitHub with the model, firmware, phone, app version and what synced. Leave out health data, PINs and MAC addresses.`,
    }),
    credits:
      'Most of these protocols are ported from <a href="https://gadgetbridge.org/">Gadgetbridge</a>, the free and open-source app for wearables. Brand and model names belong to their owners; OpenValens is not affiliated with them.',
  },
  familyHeading: (family) => FAMILY_PAGES[family].heading,
  familyDescription: (family) => FAMILY_PAGES[family].description,
  familyAnswer,
  familyFaqs,
  familyPlatformSummaries,
  keepAndLose,
  keepLoseHeading: (family) => {
    const { makerApp } = FAMILY_PAGES[family];
    return makerApp ? `Compared with ${makerApp}` : "What you get";
  },
  syncNote: (family) => FAMILY_PAGES[family].syncNote,
  setupSteps,
  platformExplanations,
  metricLabels,
  captureText: CAPTURE_TEXT,
  levelLabels: LEVEL_LABELS,
  platformLabels: PLATFORM_LABELS,
  withLimit: ", with a limit",
  platformCell,
  modelRowNote,
  modelPageFacts,
  featuredPageFacts,
  modelHeading,
  modelDescription,
  modelAnswer,
  pageTitle,
  gadgetbridgeFamilyPages: (family) => gadgetbridgeFamilyPages(family),
  hubPath,
  modelPath,
  ui: {
    whatSyncs: "What syncs",
    iphoneAndroid: "iPhone and Android",
    setUp: "Set it up",
    youKeep: "You keep",
    notInOpenValens: "Not in OpenValens",
    modelsHeading: (count) => `${count} ${count === 1 ? "model" : "models"}`,
    columns: {
      model: "Model",
      status: "Status",
      iphone: "iPhone",
      android: "Android",
      note: "Note",
    },
    legend:
      "Supported: records sync. Experimental: it may not work yet, and the note says why. Direct Bluetooth support is new, so not every model has been tried on real hardware.",
    questions: "Questions",
    familyModels: (label) => `${label} models`,
    credit:
      'The protocol work and device data behind this page come from <a href="https://gadgetbridge.org/">Gadgetbridge</a>, the free and open-source app for wearables (AGPL).',
    creditPages: "Its pages for these devices:",
    owners: "Brand and model names belong to their owners; OpenValens is not affiliated with them.",
    lastUpdated: "Last updated",
    hubReport: `A model doesn’t sync as it should? Open a <a href="${HARDWARE_REPORT}">hardware report</a>.`,
    modelReport: `It doesn’t sync as it should? Open a <a href="${HARDWARE_REPORT}">hardware report</a>.`,
    allDevices: "All supported devices",
    goodToKnow: "Good to know",
    untried: "Direct Bluetooth support is new: this model hasn’t been tried on real hardware yet.",
    untriedMany:
      "Direct Bluetooth support is new: these models haven’t been tried on real hardware yet.",
    recordsSync: "Records sync.",
    seeLimit: "See the limit below.",
    connectionOnly: "The app checks the connection; no records sync.",
    backTo: (label) => `Back to ${label}`,
    onGadgetbridge: (name) => `The ${name} on Gadgetbridge`,
    pageModels: "Models on this page",
    upstreamColumn: "Gadgetbridge",
    upstreamLabels: {
      listed: "Supported",
      experimental: "Experimental",
      unlisted: "Not listed",
    },
    guide: "Guide:",
  },
};
