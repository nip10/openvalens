import { describe, expect, test } from "bun:test";
import { englishI18n } from "@openvalens/i18n/testing";

import { EMPTY_WELLNESS_PROFILE } from "../wellness-profile-contract";
import { logKindPermissionCheck } from "./log-kinds";
import {
  canLogLab,
  FIRST_LOG_CARD_COPY,
  FIRST_LOG_KIND_IDS,
  FIRST_RUN_STEP_TITLES,
  FIRST_RUN_STEPS,
  firstLogKinds,
  firstRunAccess,
  firstRunPosition,
  firstRunResumeStep,
  isSetupItem,
  isStartDone,
  needsFirstRun,
  nextFirstRunStep,
  phoneAppLink,
  previousFirstRunStep,
  SETUP_ITEM_COPY,
  SETUP_ITEMS,
  turnsOnWater,
} from "./onboarding";

const empty = EMPTY_WELLNESS_PROFILE;
const adult = { state: "recorded", value: "adult" } as const;

describe("the first run", () => {
  test("two steps, with Connect as a branch of the second", () => {
    expect([...FIRST_RUN_STEPS]).toEqual(["start", "first_log", "connect"]);
    expect(firstRunPosition("start")).toEqual({ index: 1, total: 2 });
    expect(firstRunPosition("connect")).toEqual({ index: 2, total: 2 });
    expect(nextFirstRunStep("start")).toBe("first_log");
    expect(nextFirstRunStep("connect")).toBeNull();
    expect(previousFirstRunStep("start")).toBeNull();
    expect(previousFirstRunStep("connect")).toBe("first_log");
    for (const step of FIRST_RUN_STEPS) {
      expect(englishI18n._(FIRST_RUN_STEP_TITLES[step]).length).toBeGreaterThan(0);
    }
  });

  test("screen 1 needs an age answer and no waiting consent", () => {
    expect(isStartDone(empty)).toBe(false);
    expect(isStartDone({ eligibility: adult })).toBe(true);
    expect(isStartDone({ eligibility: { state: "declined" } })).toBe(true);
    expect(isStartDone({ eligibility: adult }, { consentNeeded: true })).toBe(false);
    // Unknown consent (still loading) does not hold anyone back.
    expect(isStartDone({ eligibility: adult }, { consentNeeded: null })).toBe(true);
  });

  test("resumes at screen 1 until it is answered, then at the first log", () => {
    expect(firstRunResumeStep(empty)).toBe("start");
    expect(firstRunResumeStep({ eligibility: adult }, { consentNeeded: true })).toBe("start");
    expect(firstRunResumeStep({ eligibility: adult })).toBe("first_log");
  });
});

describe("who is sent to the first run", () => {
  test("a failed cold read retries, a cached completion survives offline and fresh data wins", () => {
    expect(firstRunAccess(null, { failed: false })).toBe("loading");
    expect(firstRunAccess(undefined, { failed: true })).toBe("retry");
    expect(firstRunAccess(undefined, { failed: false, paused: true })).toBe("retry");
    expect(firstRunAccess(null, { failed: true, confirmedOffline: true })).toBe("ready");
    expect(firstRunAccess({ ...empty, setupStatus: "completed" }, { failed: true })).toBe("ready");
    expect(firstRunAccess(empty, { failed: false, confirmedOffline: true })).toBe("setup");
    for (const eligibility of [
      adult,
      { state: "recorded", value: "under_18" },
      { state: "declined" },
    ] as const) {
      expect(
        firstRunAccess({ ...empty, eligibility, setupStatus: "in_progress" }, { failed: false }),
      ).toBe("setup");
      expect(firstRunResumeStep({ eligibility }, { consentNeeded: true })).toBe("start");
      expect(firstRunResumeStep({ eligibility }, { consentNeeded: false })).toBe("first_log");
    }
  });

  test("a new account, once", () => {
    expect(needsFirstRun(empty)).toBe(true);
    expect(needsFirstRun(null)).toBe(false);
  });

  test("an account that chose modules without opening setup is not", () => {
    expect(needsFirstRun({ ...empty, enabledModules: ["sleep"] })).toBe(false);
  });

  test("someone part-way resumes the first run", () => {
    const partWay = { ...empty, setupStatus: "in_progress" as const };
    expect(needsFirstRun(partWay)).toBe(true);
    expect(needsFirstRun({ ...partWay, eligibility: adult })).toBe(true);
  });

  test("anyone who finished or dismissed the earlier flow is never sent again", () => {
    for (const setupStatus of ["completed", "skipped"] as const) {
      expect(needsFirstRun({ ...empty, setupStatus })).toBe(false);
    }
  });
});

describe("the first log", () => {
  test("Weight, Water and Last night's sleep, all on by default", () => {
    expect([...FIRST_LOG_KIND_IDS]).toEqual(["weight", "water", "sleep"]);
    expect(firstLogKinds({ enabledModules: null }).map((kind) => kind.id)).toEqual([
      "weight",
      "water",
      "sleep",
    ]);
    expect(englishI18n._(FIRST_LOG_CARD_COPY.sleep)).toBe("Last night's sleep");
  });

  test("Water shows while plain water is still off, because saving it turns it on", () => {
    expect(firstLogKinds({ enabledModules: ["food", "sleep"] }).map((kind) => kind.id)).toEqual([
      "water",
      "sleep",
    ]);
    expect(turnsOnWater("water", false)).toBe(true);
    expect(turnsOnWater("water", null)).toBe(true);
    expect(turnsOnWater("water", true)).toBe(false);
    expect(turnsOnWater("weight", false)).toBe(false);
  });

  test("lab entry respects the role and module selection", () => {
    expect(canLogLab({ enabledModules: null })).toBe(true);
    expect(canLogLab({ enabledModules: ["body"] })).toBe(false);
    expect(canLogLab({ enabledModules: ["labs"], can: logKindPermissionCheck("viewer") })).toBe(
      false,
    );
  });

  test("a role that cannot write records sees no cards", () => {
    expect(firstLogKinds({ enabledModules: null, can: logKindPermissionCheck("viewer") })).toEqual(
      [],
    );
  });
});

describe("the phone app link", () => {
  test("carries the server address", () => {
    expect(phoneAppLink("https://health.example.org/")).toBe(
      "openvalens://server?url=https%3A%2F%2Fhealth.example.org",
    );
  });
});

describe("Setup tools", () => {
  test("six items, each with copy", () => {
    expect([...SETUP_ITEMS]).toEqual([
      "first_log",
      "connect",
      "modules",
      "basics",
      "goal",
      "privacy",
    ]);
    for (const item of SETUP_ITEMS) {
      expect(englishI18n._(SETUP_ITEM_COPY[item].title).length).toBeGreaterThan(0);
      expect(englishI18n._(SETUP_ITEM_COPY[item].description).length).toBeGreaterThan(0);
    }
    expect(isSetupItem("goal")).toBe(true);
    expect(isSetupItem("age")).toBe(false);
  });
});
