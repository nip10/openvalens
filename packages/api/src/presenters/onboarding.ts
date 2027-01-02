/**
 * One required check and one optional task. Connect is a branch of the task
 * chooser. Keep the existing route names and completed/dismissed profiles.
 */
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { WellnessProfileSnapshot } from "../wellness-profile-contract";
import {
  availableLogKinds,
  type BuiltInLogKindId,
  type LogKind,
  type LogKindContext,
  LOG_KINDS,
} from "./log-kinds";
import { hasChosenModules } from "./modules";

// ─── The first run ─────────────────────────────────────────────

export const FIRST_RUN_STEPS = ["start", "first_log", "connect"] as const;
export type FirstRunStep = (typeof FIRST_RUN_STEPS)[number];

export const FIRST_RUN_STEP_TITLES: Record<FirstRunStep, MessageDescriptor> = {
  start: msg`Before you start`,
  first_log: msg`Choose a task`,
  connect: msg`Connect your data`,
};

export const FIRST_RUN_AGE = {
  question: msg`Are you 18 or older?`,
  purpose: msg`OpenValens personalisation is designed for adults. Features that use age, sex or guideline ranges only turn on after you confirm you are 18 or older.`,
  limits: msg`If you are under 18 or prefer not to say, you can still keep your own records; adult-only personalisation stays off. We never guess your age.`,
};

// "Back" in the body map is a different translation.
export const FIRST_RUN_BACK = msg({ message: "Back", context: "navigation" });

export type OnboardingProfile = Pick<
  WellnessProfileSnapshot,
  "setupStatus" | "eligibility" | "enabledModules"
>;

/**
 * What else the rules read. Each is optional: `null` or missing means still
 * loading (or failed), and reads as "not done".
 */
export type OnboardingFacts = {
  /** The health-data consent still has to be accepted (this version). */
  consentNeeded?: boolean | null;
};

/** Screen 1 is answered: the age check has an answer and no consent is waiting. */
export function isStartDone(
  profile: Pick<OnboardingProfile, "eligibility">,
  facts: Pick<OnboardingFacts, "consentNeeded"> = {},
): boolean {
  return profile.eligibility.state !== "unknown" && facts.consentNeeded !== true;
}

/**
 * Whether a signed-in person with a loaded profile needs the first run:
 *   - a new account (setup never opened, no module choice), once — opening
 *     the first run records `in_progress`;
 *   - anyone who left before saving a task or explicitly exploring Today.
 * Anyone whose first run is over (`completed`, or the card dismissed) is never
 * sent again, whatever the earlier flow left unanswered.
 */
export function needsFirstRun(
  profile: Pick<OnboardingProfile, "setupStatus" | "eligibility" | "enabledModules"> | null,
): boolean {
  if (!profile) return false;
  if (profile.setupStatus === null) return !hasChosenModules(profile);
  if (profile.setupStatus === "in_progress") return true;
  return false;
}

/** Never infer completion from an absent profile. A previously confirmed
 * completion can keep the app usable offline without storing the profile. */
export function firstRunAccess(
  profile: OnboardingProfile | null | undefined,
  state: { failed: boolean; paused?: boolean; confirmedOffline?: boolean },
): "loading" | "retry" | "setup" | "ready" {
  if (profile) return needsFirstRun(profile) ? "setup" : "ready";
  if (state.failed || state.paused) return state.confirmedOffline ? "ready" : "retry";
  return "loading";
}

/** Where the first run opens: screen 1 until it is answered, then the task chooser. */
export function firstRunResumeStep(
  profile: Pick<OnboardingProfile, "eligibility">,
  facts: Pick<OnboardingFacts, "consentNeeded"> = {},
): FirstRunStep {
  return isStartDone(profile, facts) ? "first_log" : "start";
}

export function nextFirstRunStep(step: FirstRunStep): FirstRunStep | null {
  return step === "start" ? "first_log" : null;
}

export function previousFirstRunStep(step: FirstRunStep): FirstRunStep | null {
  return FIRST_RUN_STEPS[FIRST_RUN_STEPS.indexOf(step) - 1] ?? null;
}

/** Connect is part of step two. */
export function firstRunPosition(step: FirstRunStep): { index: number; total: number } {
  return { index: step === "start" ? 1 : 2, total: 2 };
}

// ─── Screen 2: the first log ───────────────────────────────────

/** The three large cards, in order. Each reuses its quick-log kind (#440). */
export const FIRST_LOG_KIND_IDS = [
  "weight",
  "water",
  "sleep",
] as const satisfies readonly BuiltInLogKindId[];
export type FirstLogKindId = (typeof FIRST_LOG_KIND_IDS)[number];

export const FIRST_LOG_CARD_COPY: Record<FirstLogKindId, MessageDescriptor> = {
  weight: msg`Weight`,
  water: msg`Water`,
  sleep: msg`Last night's sleep`,
};

/** Shown on the Water card while plain water is off: saving it turns it on. */
export const FIRST_LOG_WATER_NOTE = msg`Saving turns on water logging`;

/**
 * The cards this person can use: the module is on and their role can write.
 * Plain water counts as on, because saving the Water card turns it on.
 */
export function firstLogKinds(
  context: Pick<LogKindContext, "enabledModules" | "can">,
): LogKind<FirstLogKindId>[] {
  const kinds = FIRST_LOG_KIND_IDS.map(
    (id) => LOG_KINDS.find((kind) => kind.id === id) as LogKind<FirstLogKindId>,
  );
  return availableLogKinds({ ...context, preferences: { plain_water: true } }, kinds);
}

export function canLogLab(context: Pick<LogKindContext, "enabledModules" | "can">): boolean {
  return availableLogKinds({ ...context, preferences: {} }).some(
    (kind) => kind.id === "lab_result",
  );
}

/** Whether saving this card first turns plain water on. */
export function turnsOnWater(kindId: string, plainWaterEnabled: boolean | null | undefined) {
  return kindId === "water" && plainWaterEnabled !== true;
}

// ─── Optional device connection ─────────────────────────────────────────

/** The phone app's stores. */
export const PHONE_APP_STORES = [
  {
    id: "app_store",
    label: "App Store",
    url: "https://apps.apple.com/app/openvalens/id6829515766",
  },
  {
    id: "google_play",
    label: "Google Play",
    url: "https://play.google.com/store/apps/details?id=com.openvalens.app",
  },
] as const;

export const CONNECTION_ROUTES = ["bluetooth", "phone", "account"] as const;
export type ConnectionRoute = (typeof CONNECTION_ROUTES)[number];
export const CONNECTION_LABELS = {
  bluetooth: msg`Find a watch or ring`,
  phone: msg`Import phone data`,
  account: msg`Link a supported account`,
};

/**
 * Cloud uses a public install page with app links. A self-hosted server stays
 * between the browser and the app. A QR never contains credentials, paths,
 * query parameters, identifiers or the selection made on the web.
 */
export function phoneAppLink(serverUrl: string, locale?: string): string {
  const { origin } = new URL(serverUrl);
  if (origin === "https://app.openvalens.com") {
    return locale === "pt-PT" ? "https://openvalens.com/pt/phone" : "https://openvalens.com/phone";
  }
  return `openvalens://server?url=${encodeURIComponent(origin)}`;
}

// ─── Optional setup tools ──────────────────────────────

/** The setup tools, in order. Each opens its own screen. */
export const SETUP_ITEMS = [
  "first_log",
  "connect",
  "modules",
  "basics",
  "goal",
  "privacy",
] as const;
export type SetupItem = (typeof SETUP_ITEMS)[number];

export function isSetupItem(value: unknown): value is SetupItem {
  return (SETUP_ITEMS as readonly unknown[]).includes(value);
}

export const SETUP_ITEM_COPY: Record<
  SetupItem,
  { title: MessageDescriptor; description: MessageDescriptor }
> = {
  first_log: {
    title: msg`Log your first entry`,
    description: msg`Weight, water or last night's sleep.`,
  },
  connect: {
    title: msg`Connect your data`,
    description: msg`The phone app or a wearable account.`,
  },
  modules: {
    title: msg`Pick your modules`,
    description: msg`Show only the parts of the app you use.`,
  },
  basics: {
    title: msg`A few basics`,
    description: msg`Region, birth year and sex, all optional.`,
  },
  goal: {
    title: msg`Set one goal`,
    description: msg`Something to work toward, in your own words.`,
  },
  privacy: {
    title: msg`Privacy choices`,
    description: msg`AI, reminders and usage analytics. You choose what is on.`,
  },
};
