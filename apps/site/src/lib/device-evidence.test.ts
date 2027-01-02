import { describe, expect, test } from "bun:test";
import { directDevicePlatformList } from "../../../../packages/health-record/src/device-platform-support";
import {
  evidenceSummary,
  hardwareChecks,
  REVIEWED_CHECKS,
  type HardwareCheck,
} from "./device-evidence";

const models = directDevicePlatformList();
const edge = models.find((model) => model.modelId === "garmin_edge_explore")!;
const check: HardwareCheck = {
  modelId: edge.modelId,
  platform: "android",
  phone: "Test phone",
  os: "Android 16",
  firmware: "test",
  app: "fixture",
  date: "2027-01-02",
  synced: ["workouts"],
};

describe("reviewed first sync evidence", () => {
  test("a report never covers another model, phone platform or unsupported metric", () => {
    expect(hardwareChecks([edge], "android", [check])).toEqual([check]);
    expect(hardwareChecks([edge], "ios", [check])).toEqual([]);
    expect(
      hardwareChecks(
        models.filter((model) => model !== edge),
        "android",
        [check],
      ),
    ).toEqual([]);
    expect(() => hardwareChecks([edge], "ios", [{ ...check, platform: "ios" }])).toThrow();
    expect(() => hardwareChecks([edge], "android", [{ ...check, synced: ["sleep"] }])).toThrow();
  });

  test("count successful first attempts separately from distinct combinations", () => {
    expect(
      evidenceSummary([
        check,
        { ...check, date: "2027-01-03" },
        { ...check, firmware: "other" },
        { ...check, synced: [] },
      ]),
    ).toEqual({
      attempts: 4,
      successes: 3,
      combinations: 2,
    });
    expect(evidenceSummary([])).toEqual({ attempts: 0, successes: 0, combinations: 0 });
  });

  test("every published check is compatible with the current catalogue", () => {
    for (const entry of REVIEWED_CHECKS) {
      expect(hardwareChecks(models, entry.platform, [entry])).toEqual([entry]);
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const value of [entry.phone, entry.os, entry.app, entry.firmware])
        expect(value.trim()).not.toBe("");
    }
  });
});
