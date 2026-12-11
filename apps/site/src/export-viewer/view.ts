/**
 * What the viewer shows for a date range: the summary numbers, the chart
 * points and the CSV. Pure functions of an {@link ExportSummary}, shared by
 * the island and the tests.
 */
import type { DayRow, ExportSummary, WorkoutRow } from "./model";

export type Range = { from: string; to: string };

export function inRange<T extends { date: string }>(rows: readonly T[], range: Range): T[] {
  return rows.filter((row) => row.date >= range.from && row.date <= range.to);
}

/** `YYYY-MM-DD` plus or minus days. */
export function addDays(date: string, days: number): string {
  const time = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

/** The last `days` days of data, ending on the export's last day (`0` = everything). */
export function presetRange(summary: ExportSummary, days: number): Range {
  const first = summary.days[0]?.date ?? "";
  const last = summary.days.at(-1)?.date ?? "";
  if (days === 0 || !last) return { from: first, to: last };
  const from = addDays(last, -(days - 1));
  return { from: from < first ? first : from, to: last };
}

type Numeric = Exclude<keyof DayRow, "date">;

function values(rows: readonly DayRow[], key: Numeric): number[] {
  const out: number[] = [];
  for (const row of rows) {
    const value = row[key];
    if (value !== undefined) out.push(value);
  }
  return out;
}

const mean = (list: readonly number[]): number | undefined =>
  list.length === 0 ? undefined : list.reduce((a, b) => a + b, 0) / list.length;

export type RangeSummary = {
  days: number;
  averageSteps?: number;
  averageSleepMinutes?: number;
  averageRestingHeartRate?: number;
  averageHeartRate?: number;
  averageActiveEnergyKcal?: number;
  latestWeightKg?: number;
  weightChangeKg?: number;
  workouts: number;
  workoutMinutes: number;
  workoutTypes: { type: string; count: number; minutes: number }[];
};

export function summarize(summary: ExportSummary, range: Range): RangeSummary {
  const rows = inRange(summary.days, range);
  const weights = values(rows, "weightKg");
  const workouts = inRange(summary.workouts, range);
  const types = new Map<string, { type: string; count: number; minutes: number }>();
  for (const workout of workouts) {
    const entry = types.get(workout.type) ?? { type: workout.type, count: 0, minutes: 0 };
    entry.count += 1;
    entry.minutes += workout.minutes;
    types.set(workout.type, entry);
  }
  return {
    days: rows.length,
    averageSteps: mean(values(rows, "steps")),
    averageSleepMinutes: mean(values(rows, "sleepMinutes")),
    averageRestingHeartRate: mean(values(rows, "restingHeartRate")),
    averageHeartRate: mean(values(rows, "averageHeartRate")),
    averageActiveEnergyKcal: mean(values(rows, "activeEnergyKcal")),
    latestWeightKg: weights.at(-1),
    weightChangeKg: weights.length > 1 ? weights.at(-1)! - weights[0]! : undefined,
    workouts: workouts.length,
    workoutMinutes: workouts.reduce((total, workout: WorkoutRow) => total + workout.minutes, 0),
    workoutTypes: [...types.values()].sort((a, b) => b.count - a.count || b.minutes - a.minutes),
  };
}

export type Granularity = "day" | "week" | "month";
export type Point = { start: string; value: number };

export function granularityFor(range: Range): Granularity {
  const span = (Date.parse(range.to) - Date.parse(range.from)) / 86_400_000 + 1;
  if (span <= 92) return "day";
  if (span <= 731) return "week";
  return "month";
}

function bucketStart(date: string, granularity: Granularity): string {
  if (granularity === "day") return date;
  if (granularity === "month") return `${date.slice(0, 7)}-01`;
  // Weeks start on Monday.
  const weekday = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
  return addDays(date, -weekday);
}

/**
 * Chart points for one metric: per day, or the average of each week or month
 * over the days that have a value (weight: the last reading of the period).
 */
export function chartPoints(
  rows: readonly DayRow[],
  key: Numeric,
  granularity: Granularity,
): Point[] {
  const buckets = new Map<string, number[]>();
  for (const row of rows) {
    const value = row[key];
    if (value === undefined) continue;
    const start = bucketStart(row.date, granularity);
    const list = buckets.get(start);
    if (list) list.push(value);
    else buckets.set(start, [value]);
  }
  return [...buckets].map(([start, list]) => ({
    start,
    value: key === "weightKg" ? list.at(-1)! : mean(list)!,
  }));
}

const CSV_COLUMNS: { key: Numeric; header: string; digits: number }[] = [
  { key: "steps", header: "steps", digits: 0 },
  { key: "activeEnergyKcal", header: "active_energy_kcal", digits: 1 },
  { key: "restingHeartRate", header: "resting_heart_rate_bpm", digits: 1 },
  { key: "averageHeartRate", header: "average_heart_rate_bpm", digits: 1 },
  { key: "sleepMinutes", header: "sleep_minutes", digits: 0 },
  { key: "weightKg", header: "weight_kg", digits: 2 },
  { key: "workouts", header: "workouts", digits: 0 },
  { key: "workoutMinutes", header: "workout_minutes", digits: 1 },
];

/** The daily rows of the range as CSV, one line per day with data, blank where a metric is missing. */
export function toCsv(rows: readonly DayRow[]): string {
  const lines = [["date", ...CSV_COLUMNS.map((column) => column.header)].join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.date,
        ...CSV_COLUMNS.map(({ key, digits }) => {
          const value = row[key];
          return value === undefined ? "" : String(Number(value.toFixed(digits)));
        }),
      ].join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}
