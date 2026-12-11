/**
 * What the health export viewer (`/tools/health-export-viewer`, #596) makes of
 * an export: one row per day, the workouts and the apps that wrote the data.
 * Both readers (`apple.ts`, `health-connect.ts`) feed a {@link DailyTotals},
 * so Apple Health and Health Connect are counted by the same rules:
 *
 * - **Days** are the local calendar day where the reading was taken, in the
 *   time zone the phone stored with it.
 * - **Steps and active energy**: several apps and devices often count the same
 *   steps (the phone and the watch both do). Adding them up would count them
 *   twice, so each day takes the one app or device with the highest total that
 *   day. That can come out a little lower than the Health app, which merges
 *   sources by priority.
 * - **Sleep**: time asleep (not time in bed). Within one app, overlapping
 *   periods are merged; across apps, each night takes the app with the most
 *   sleep. A night belongs to the day you wake up: sleep that starts at or
 *   after 18:00 counts toward the next day.
 * - **Heart rate**: the day's average of all samples; resting heart rate is the
 *   average of that day's resting values.
 * - **Weight**: the day's last reading, in kilograms.
 */

export type ExportFormat = "apple-health" | "health-connect";

/** One calendar day. A metric is absent when the export has nothing for that day. */
export type DayRow = {
  /** `YYYY-MM-DD`, the local date. */
  date: string;
  steps?: number;
  activeEnergyKcal?: number;
  restingHeartRate?: number;
  averageHeartRate?: number;
  sleepMinutes?: number;
  weightKg?: number;
  workouts?: number;
  workoutMinutes?: number;
};

export type WorkoutRow = { date: string; type: string; minutes: number };

export type ExportSummary = {
  format: ExportFormat;
  days: DayRow[];
  workouts: WorkoutRow[];
  /** Apps and devices that wrote the records read, sorted. */
  sources: string[];
  /** Records read (samples, sessions and workouts of the types shown). */
  records: number;
  /** Things the reader could not use, in plain words. */
  notes: string[];
};

export type Progress = {
  phase: "reading" | "unpacking" | "database";
  /** Bytes of the chosen file read so far. */
  done: number;
  total: number;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * A "wall" time is the local clock time stored as if it were UTC
 * (`epoch + offset`), so calendar fields come from the UTC getters.
 */
export function dayOfWall(wallMs: number): string {
  return new Date(wallMs).toISOString().slice(0, 10);
}

/** The day a sleep period counts toward: starting at or after 18:00 moves it to the next day. */
export function sleepDayOfWall(startWallMs: number): string {
  return dayOfWall(startWallMs + 6 * HOUR);
}

type SourcedMetric = "steps" | "activeEnergyKcal";
type MeanMetric = "averageHeartRate" | "restingHeartRate";

/** Sum of merged intervals, in milliseconds. */
function mergedLength(intervals: [number, number][]): number {
  intervals.sort((a, b) => a[0] - b[0]);
  let total = 0;
  let start = Number.NEGATIVE_INFINITY;
  let end = Number.NEGATIVE_INFINITY;
  for (const [s, e] of intervals) {
    if (s > end) {
      if (end > start) total += end - start;
      start = s;
      end = e;
    } else if (e > end) {
      end = e;
    }
  }
  if (end > start) total += end - start;
  return total;
}

function addTo<K>(map: Map<K, number>, key: K, value: number): void {
  map.set(key, (map.get(key) ?? 0) + value);
}

/** Collects readings as they stream in and turns them into {@link DayRow}s. */
export class DailyTotals {
  private readonly sourced: Record<SourcedMetric, Map<string, Map<string, number>>> = {
    steps: new Map(),
    activeEnergyKcal: new Map(),
  };
  /** A day total the export states itself (Apple's Activity summary), used instead of the sources. */
  private readonly stated: Record<SourcedMetric, Map<string, number>> = {
    steps: new Map(),
    activeEnergyKcal: new Map(),
  };
  private readonly means: Record<MeanMetric, Map<string, [number, number]>> = {
    averageHeartRate: new Map(),
    restingHeartRate: new Map(),
  };
  private readonly weight = new Map<string, { at: number; kg: number }>();
  private readonly sleep = new Map<string, Map<string, [number, number][]>>();
  private readonly workoutRows: WorkoutRow[] = [];
  private readonly sourceNames = new Set<string>();
  records = 0;
  readonly notes: string[] = [];

  source(name: string): void {
    this.sourceNames.add(name);
  }

  addSourced(metric: SourcedMetric, day: string, source: string, value: number): void {
    if (!Number.isFinite(value)) return;
    let bySource = this.sourced[metric].get(day);
    if (!bySource) {
      bySource = new Map();
      this.sourced[metric].set(day, bySource);
    }
    addTo(bySource, source, value);
  }

  setStated(metric: SourcedMetric, day: string, value: number): void {
    if (Number.isFinite(value) && value > 0) this.stated[metric].set(day, value);
  }

  addSample(metric: MeanMetric, day: string, value: number): void {
    if (!Number.isFinite(value) || value <= 0) return;
    const entry = this.means[metric].get(day);
    if (entry) {
      entry[0] += value;
      entry[1] += 1;
    } else {
      this.means[metric].set(day, [value, 1]);
    }
  }

  addWeight(day: string, atMs: number, kg: number): void {
    if (!Number.isFinite(kg) || kg <= 0) return;
    const current = this.weight.get(day);
    if (!current || atMs >= current.at) this.weight.set(day, { at: atMs, kg });
  }

  /** A period asleep, in epoch milliseconds; `startWallMs` decides the night. */
  addSleep(startWallMs: number, source: string, startMs: number, endMs: number): void {
    if (!(endMs > startMs)) return;
    const day = sleepDayOfWall(startWallMs);
    let bySource = this.sleep.get(day);
    if (!bySource) {
      bySource = new Map();
      this.sleep.set(day, bySource);
    }
    const list = bySource.get(source);
    if (list) list.push([startMs, endMs]);
    else bySource.set(source, [[startMs, endMs]]);
  }

  addWorkout(day: string, type: string, minutes: number): void {
    if (!Number.isFinite(minutes) || minutes < 0) return;
    this.workoutRows.push({ date: day, type, minutes });
  }

  finish(format: ExportFormat): ExportSummary {
    const rows = new Map<string, DayRow>();
    const row = (date: string): DayRow => {
      let existing = rows.get(date);
      if (!existing) {
        existing = { date };
        rows.set(date, existing);
      }
      return existing;
    };
    for (const metric of ["steps", "activeEnergyKcal"] as const) {
      for (const [day, bySource] of this.sourced[metric]) {
        row(day)[metric] = Math.max(...bySource.values());
      }
      for (const [day, value] of this.stated[metric]) row(day)[metric] = value;
    }
    for (const metric of ["averageHeartRate", "restingHeartRate"] as const) {
      for (const [day, [sum, count]] of this.means[metric]) row(day)[metric] = sum / count;
    }
    for (const [day, { kg }] of this.weight) row(day).weightKg = kg;
    for (const [day, bySource] of this.sleep) {
      let best = 0;
      for (const intervals of bySource.values()) best = Math.max(best, mergedLength(intervals));
      if (best > 0) row(day).sleepMinutes = best / MINUTE;
    }
    for (const workout of this.workoutRows) {
      const day = row(workout.date);
      day.workouts = (day.workouts ?? 0) + 1;
      day.workoutMinutes = (day.workoutMinutes ?? 0) + workout.minutes;
    }
    return {
      format,
      days: [...rows.values()].sort((a, b) => a.date.localeCompare(b.date)),
      workouts: this.workoutRows.sort((a, b) => a.date.localeCompare(b.date)),
      sources: [...this.sourceNames].sort((a, b) => a.localeCompare(b)),
      records: this.records,
      notes: this.notes,
    };
  }
}

/** `TraditionalStrengthTraining` → `Traditional strength training`. */
export function sentenceCase(camel: string): string {
  const words = camel
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
  const lower = words.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}
