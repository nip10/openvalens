import { describe, expect, test } from "bun:test";

import { mapHealthKitSample, type HealthKitSampleLike } from "./map-healthkit";

const OWN = "com.openvalens.app";
const opts = {
  ownBundleId: OWN,
  workoutActivityNames: { 37: "running", 50: "traditionalStrengthTraining" },
};
const base = {
  uuid: "6B3E2C1A-0000-4000-8000-000000000001",
  sourceRevision: { source: { bundleIdentifier: "com.withings.wiscale2" } },
  device: { model: "Watch" },
  startDate: new Date("2026-10-01T07:00:00Z"),
  endDate: new Date("2026-10-01T08:00:00Z"),
};

function map(type: Parameters<typeof mapHealthKitSample>[0], sample: HealthKitSampleLike) {
  return mapHealthKitSample(type, sample, opts);
}

describe("mapHealthKitSample", () => {
  test("weight uses the sample uuid, source bundle and device", () => {
    expect(map("weight", { ...base, quantity: 72.4 })).toEqual({
      type: "weight",
      externalRecordId: base.uuid,
      sourceApp: "com.withings.wiscale2",
      sourceDevice: { type: "watch", model: "Watch" },
      startTime: "2026-10-01T07:00:00.000Z",
      valueKg: 72.4,
    });
  });

  test("body fat converts HealthKit's fraction to a percentage", () => {
    expect(map("body_fat", { ...base, quantity: 0.182 })).toMatchObject({ percent: 18.2 });
  });

  test("interval metrics keep start and end", () => {
    expect(map("steps", { ...base, quantity: 1200 })).toMatchObject({
      type: "steps",
      count: 1200,
      endTime: "2026-10-01T08:00:00.000Z",
    });
    expect(map("active_calories", { ...base, quantity: 210.5 })).toMatchObject({ kcal: 210.5 });
    expect(map("distance", { ...base, quantity: 3400 })).toMatchObject({ meters: 3400 });
  });

  test("a heart-rate sample becomes a one-reading record", () => {
    expect(map("heart_rate", { ...base, quantity: 61 })).toMatchObject({
      type: "heart_rate",
      samples: [{ time: "2026-10-01T07:00:00.000Z", bpm: 61 }],
    });
  });

  describe("vitals (#655)", () => {
    const point = {
      ...base,
      startDate: new Date("2026-10-01T06:30:00Z"),
      endDate: new Date("2026-10-01T06:31:00Z"),
    };

    test("HRV is stored as SDNN with the value unchanged, never as RMSSD", () => {
      expect(map("hrv_sdnn", { ...point, quantity: 48.7 })).toEqual({
        type: "hrv_sdnn",
        externalRecordId: base.uuid,
        sourceApp: "com.withings.wiscale2",
        sourceDevice: { type: "watch", model: "Watch" },
        startTime: "2026-10-01T06:30:00.000Z",
        endTime: "2026-10-01T06:31:00.000Z",
        sdnnMs: 48.7,
      });
    });

    test("blood oxygen scales HealthKit's 0–1 fraction to percent", () => {
      expect(map("oxygen_saturation", { ...point, quantity: 0.97 })).toMatchObject({
        type: "oxygen_saturation",
        samples: [{ time: "2026-10-01T06:30:00.000Z", percent: 97 }],
      });
      expect(map("oxygen_saturation", { ...point, quantity: 0.955 })).toMatchObject({
        samples: [{ percent: 95.5 }],
      });
    });

    test("resting heart rate and respiratory rate keep their per-minute values", () => {
      expect(map("resting_heart_rate", { ...point, quantity: 54 })).toMatchObject({
        type: "resting_heart_rate",
        bpm: 54,
        startTime: "2026-10-01T06:30:00.000Z",
      });
      expect(map("respiratory_rate", { ...point, quantity: 14.5 })).toMatchObject({
        type: "respiratory_rate",
        samples: [{ time: "2026-10-01T06:30:00.000Z", breathsPerMinute: 14.5 }],
      });
    });

    test("values the contract would reject are dropped", () => {
      expect(map("hrv_sdnn", { ...point })).toBeNull();
      expect(map("resting_heart_rate", { ...point, quantity: 5 })).toBeNull();
      // Already a percentage (97, not 0.97) would scale to 9700 %.
      expect(map("oxygen_saturation", { ...point, quantity: 97 })).toBeNull();
    });
  });

  test("workouts use snake_case activity names", () => {
    expect(map("workout", { ...base, workoutActivityType: 50 })).toMatchObject({
      type: "workout",
      activity: "traditional_strength_training",
      title: null,
    });
    expect(map("workout", { ...base, workoutActivityType: 999 })).toMatchObject({
      activity: "workout_activity_type_999",
    });
  });

  test("own samples and samples the contract rejects are dropped", () => {
    expect(
      map("weight", {
        ...base,
        sourceRevision: { source: { bundleIdentifier: OWN } },
        quantity: 70,
      }),
    ).toBeNull();
    expect(map("weight", { ...base, quantity: 0 })).toBeNull();
    expect(map("steps", { ...base, quantity: 1.5 })).toBeNull();
  });

  test("an iPhone is a phone; unknown models keep the model only", () => {
    expect(map("steps", { ...base, device: { model: "iPhone" }, quantity: 1 })).toMatchObject({
      sourceDevice: { type: "phone", model: "iPhone" },
    });
    expect(map("steps", { ...base, device: { model: "Ring" }, quantity: 1 })).toMatchObject({
      sourceDevice: { model: "Ring" },
    });
  });

  test("sleep samples become segments with the stage value and recorded zone", () => {
    expect(
      map("sleep_segment", { ...base, value: 4, metadata: { HKTimeZone: "Europe/Lisbon" } }),
    ).toEqual({
      type: "sleep_segment",
      externalRecordId: base.uuid,
      sourceApp: "com.withings.wiscale2",
      sourceDevice: { type: "watch", model: "Watch" },
      startTime: "2026-10-01T07:00:00.000Z",
      endTime: "2026-10-01T08:00:00.000Z",
      value: "asleep_deep",
      timeZone: "Europe/Lisbon",
    });
  });

  test("maps every HKCategoryValueSleepAnalysis value and skips unknown ones", () => {
    const values = [0, 1, 2, 3, 4, 5].map((value) => {
      const record = map("sleep_segment", { ...base, value });
      return record?.type === "sleep_segment" ? record.value : null;
    });
    expect(values).toEqual([
      "in_bed",
      "asleep_unspecified",
      "awake",
      "asleep_core",
      "asleep_deep",
      "asleep_rem",
    ]);
    expect(map("sleep_segment", { ...base, value: 9 })).toBeNull();
    expect(map("sleep_segment", { ...base })).toBeNull();
  });

  test("a sleep segment without a usable zone omits it", () => {
    expect(
      map("sleep_segment", { ...base, value: 3, metadata: { HKTimeZone: 7 } }),
    ).not.toHaveProperty("timeZone");
  });
});
