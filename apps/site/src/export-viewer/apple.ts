/**
 * Apple Health `export.xml` → {@link DailyTotals}. The file is streamed
 * through {@link StartTagScanner}; only `Record`, `Workout` and
 * `ActivitySummary` start tags are looked at, and only the record types the
 * viewer shows are read. Dates in the file carry their own UTC offset
 * (`2024-01-15 08:30:00 +0100`), so the local day is the date as written.
 */
import { DailyTotals, sentenceCase } from "./model";
import { attribute, decodeEntities, StartTagScanner } from "./xml";

const STEPS = "HKQuantityTypeIdentifierStepCount";
const ACTIVE_ENERGY = "HKQuantityTypeIdentifierActiveEnergyBurned";
const HEART_RATE = "HKQuantityTypeIdentifierHeartRate";
const RESTING_HEART_RATE = "HKQuantityTypeIdentifierRestingHeartRate";
const BODY_MASS = "HKQuantityTypeIdentifierBodyMass";
const SLEEP = "HKCategoryTypeIdentifierSleepAnalysis";

/** Sleep values that mean asleep (not in bed or awake), old and new (iOS 16+ stages). */
const ASLEEP = new Set([
  "HKCategoryValueSleepAnalysisAsleep",
  "HKCategoryValueSleepAnalysisAsleepUnspecified",
  "HKCategoryValueSleepAnalysisAsleepCore",
  "HKCategoryValueSleepAnalysisAsleepDeep",
  "HKCategoryValueSleepAnalysisAsleepREM",
]);

const KILOCALORIES: Record<string, number> = { kcal: 1, Cal: 1, kJ: 1 / 4.184, cal: 0.001 };
const KILOGRAMS: Record<string, number> = { kg: 1, lb: 0.45359237, g: 0.001, st: 6.35029318 };
const MINUTES: Record<string, number> = { min: 1, s: 1 / 60, hr: 60, h: 60 };

/** `2024-01-15 08:30:00 +0100` → the wall-clock time as if UTC, and the epoch time. */
export function parseAppleDate(value: string): { wall: number; epoch: number } | undefined {
  if (value.length < 19) return undefined;
  const wall = Date.UTC(
    Number(value.slice(0, 4)),
    Number(value.slice(5, 7)) - 1,
    Number(value.slice(8, 10)),
    Number(value.slice(11, 13)),
    Number(value.slice(14, 16)),
    Number(value.slice(17, 19)),
  );
  if (Number.isNaN(wall)) return undefined;
  let offsetMinutes = 0;
  const zone = value.slice(20).trim();
  if (/^[+-]\d{4}$/.test(zone)) {
    const sign = zone[0] === "-" ? -1 : 1;
    offsetMinutes = sign * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(3, 5)));
  }
  return { wall, epoch: wall - offsetMinutes * 60_000 };
}

/** `HKWorkoutActivityTypeTraditionalStrengthTraining` → `Traditional strength training`. */
export function workoutName(activityType: string): string {
  const name = activityType.replace(/^HKWorkoutActivityType/, "");
  return name ? sentenceCase(name) : "Workout";
}

/** Feeds the start tags of an Apple Health export into `totals`. */
export function appleTagHandler(totals: DailyTotals): (tag: string) => void {
  const sources = new Map<string, string>();
  const sourceOf = (tag: string): string => {
    const raw = attribute(tag, "sourceName") ?? "";
    let name = sources.get(raw);
    if (name === undefined) {
      name = decodeEntities(raw) || "Unknown source";
      sources.set(raw, name);
      totals.source(name);
    }
    return name;
  };

  return (tag) => {
    if (tag.startsWith("Record ")) {
      const type = attribute(tag, "type");
      if (
        type !== STEPS &&
        type !== HEART_RATE &&
        type !== ACTIVE_ENERGY &&
        type !== RESTING_HEART_RATE &&
        type !== BODY_MASS &&
        type !== SLEEP
      ) {
        return;
      }
      const startText = attribute(tag, "startDate") ?? "";
      const day = startText.slice(0, 10);
      if (day.length !== 10) return;
      totals.records += 1;
      const value = attribute(tag, "value") ?? "";
      switch (type) {
        case STEPS:
          totals.addSourced("steps", day, sourceOf(tag), Number(value));
          return;
        case HEART_RATE:
          sourceOf(tag);
          totals.addSample("averageHeartRate", day, Number(value));
          return;
        case RESTING_HEART_RATE:
          sourceOf(tag);
          totals.addSample("restingHeartRate", day, Number(value));
          return;
        case ACTIVE_ENERGY: {
          const factor = KILOCALORIES[attribute(tag, "unit") ?? "kcal"];
          if (factor !== undefined) {
            totals.addSourced("activeEnergyKcal", day, sourceOf(tag), Number(value) * factor);
          }
          return;
        }
        case BODY_MASS: {
          const factor = KILOGRAMS[attribute(tag, "unit") ?? "kg"];
          const at = parseAppleDate(startText);
          sourceOf(tag);
          if (factor !== undefined && at) totals.addWeight(day, at.epoch, Number(value) * factor);
          return;
        }
        case SLEEP: {
          if (!ASLEEP.has(value)) return;
          const start = parseAppleDate(startText);
          const end = parseAppleDate(attribute(tag, "endDate") ?? "");
          if (start && end) totals.addSleep(start.wall, sourceOf(tag), start.epoch, end.epoch);
          return;
        }
      }
      return;
    }
    if (tag.startsWith("Workout ")) {
      const startText = attribute(tag, "startDate") ?? "";
      const start = parseAppleDate(startText);
      if (!start) return;
      totals.records += 1;
      sourceOf(tag);
      let minutes = Number(attribute(tag, "duration"));
      const factor = MINUTES[attribute(tag, "durationUnit") ?? "min"];
      if (Number.isFinite(minutes) && factor !== undefined) {
        minutes *= factor;
      } else {
        const end = parseAppleDate(attribute(tag, "endDate") ?? "");
        minutes = end ? (end.epoch - start.epoch) / 60_000 : 0;
      }
      totals.addWorkout(
        startText.slice(0, 10),
        workoutName(attribute(tag, "workoutActivityType") ?? ""),
        minutes,
      );
      return;
    }
    if (tag.startsWith("ActivitySummary ")) {
      // Apple's own daily total, with its sources already merged.
      const day = attribute(tag, "dateComponents") ?? "";
      const factor = KILOCALORIES[attribute(tag, "activeEnergyBurnedUnit") ?? "kcal"];
      if (day.length === 10 && factor !== undefined) {
        totals.setStated(
          "activeEnergyKcal",
          day,
          Number(attribute(tag, "activeEnergyBurned")) * factor,
        );
      }
    }
  };
}

/** Reads an `export.xml` byte stream (the caller counts bytes for progress). */
export async function readAppleExport(stream: ReadableStream<Uint8Array>): Promise<DailyTotals> {
  const totals = new DailyTotals();
  const scanner = new StartTagScanner(appleTagHandler(totals));
  const reader = stream
    .pipeThrough(new TextDecoderStream() as unknown as TransformStream<Uint8Array, string>)
    .getReader();
  let sawHealthData = false;
  let head = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!sawHealthData) {
      head += value;
      if (head.includes("<HealthData")) sawHealthData = true;
      else if (head.length > 1_000_000) {
        throw new Error("This file does not look like an Apple Health export.");
      }
    }
    scanner.push(value);
  }
  scanner.end();
  if (!sawHealthData) throw new Error("This file does not look like an Apple Health export.");
  return totals;
}
