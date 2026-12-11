/**
 * Health Connect export → {@link DailyTotals}.
 *
 * Google does not document the export's layout. What this reads was checked
 * against public sources on 2026-12-11, not against a specification:
 *
 * - The ZIP (`Health Connect.zip` by default) holds one SQLite database,
 *   `health_connect_export.db`, a copy of the phone's Health Connect store.
 *   (HealthLog's importer docs, `MBombeck/HealthLog`, and several other
 *   open-source readers name the same entry.)
 * - Table and column names, and units, follow the AOSP HealthFitness module,
 *   as ALEAPP's forensic Health Connect parser (`abrignoni/ALEAPP`,
 *   `scripts/artifacts/healthConnect.py`) reads them and checked on real
 *   stores: times in epoch milliseconds with zone offsets in seconds, weight in
 *   grams, energy in calories (not kilocalories), heart-rate samples in
 *   `heart_rate_record_series_table` keyed to their record by `parent_key`,
 *   sleep stages in `sleep_stages_table`, exercise types as the platform's
 *   `ExerciseSessionType` numbers.
 *
 * Columns are looked up by name, so a table without a column this needs is
 * skipped with a note instead of failing the whole file.
 */
import { DailyTotals, dayOfWall } from "./model";

export type SqlValue = number | string | Uint8Array | null;

/** The part of a SQLite connection this needs (sql.js's `Database` satisfies it). */
export interface SqlDatabase {
  prepare(sql: string): {
    step(): boolean;
    get(): SqlValue[];
    free(): boolean;
  };
}

/** The file Health Connect puts in its ZIP. */
export const HEALTH_CONNECT_DB = "health_connect_export.db";

/** Platform `ExerciseSessionType` values (AOSP; the numbering differs from Jetpack's). */
export const EXERCISE_TYPES: Record<number, string> = {
  1: "Badminton",
  2: "Baseball",
  3: "Basketball",
  4: "Cycling",
  5: "Stationary cycling",
  6: "Boot camp",
  7: "Boxing",
  8: "Calisthenics",
  9: "Cricket",
  10: "Dancing",
  11: "Exercise class",
  12: "Fencing",
  13: "American football",
  14: "Australian football",
  15: "Frisbee",
  16: "Golf",
  17: "Guided breathing",
  18: "Gymnastics",
  19: "Handball",
  20: "High intensity interval training",
  21: "Hiking",
  22: "Ice hockey",
  23: "Ice skating",
  24: "Martial arts",
  25: "Paddling",
  26: "Paragliding",
  27: "Pilates",
  28: "Racquetball",
  29: "Rock climbing",
  30: "Roller hockey",
  31: "Rowing",
  32: "Rugby",
  33: "Running",
  34: "Treadmill running",
  35: "Sailing",
  36: "Scuba diving",
  37: "Skating",
  38: "Skiing",
  39: "Snowboarding",
  40: "Snowshoeing",
  41: "Soccer",
  42: "Softball",
  43: "Squash",
  44: "Stair climbing",
  45: "Strength training",
  46: "Stretching",
  47: "Surfing",
  48: "Open water swimming",
  49: "Pool swimming",
  50: "Table tennis",
  51: "Tennis",
  52: "Volleyball",
  53: "Walking",
  54: "Water polo",
  55: "Weightlifting",
  56: "Wheelchair",
  57: "Yoga",
  58: "Other workout",
  59: "Stair climbing machine",
  60: "Elliptical",
  61: "Rowing machine",
};

/** `sleep_stages_table.stage_type` values that mean asleep: sleeping, light, deep, REM. */
const ASLEEP_STAGES = new Set([2, 4, 5, 6]);

type Schema = Map<string, Set<string>>;

function each(db: SqlDatabase, sql: string, row: (values: SqlValue[]) => void): void {
  const statement = db.prepare(sql);
  try {
    while (statement.step()) row(statement.get());
  } finally {
    statement.free();
  }
}

function schemaOf(db: SqlDatabase): Schema {
  const schema: Schema = new Map();
  const tables: string[] = [];
  each(db, "SELECT name FROM sqlite_master WHERE type = 'table'", ([name]) => {
    if (typeof name === "string" && /^[a-z_0-9]+$/.test(name)) tables.push(name);
  });
  for (const table of tables) {
    const columns = new Set<string>();
    each(db, `PRAGMA table_info(${table})`, (values) => columns.add(String(values[1])));
    schema.set(table, columns);
  }
  return schema;
}

const num = (value: SqlValue | undefined): number =>
  typeof value === "number"
    ? value
    : value === null || value === undefined
      ? Number.NaN
      : Number(value);

/** Epoch ms + zone offset (s) → wall time; a missing offset falls back to this browser's zone. */
function wallOf(epochMs: number, offsetSeconds: SqlValue | undefined): number {
  const offset = num(offsetSeconds);
  if (Number.isFinite(offset)) return epochMs + offset * 1000;
  return epochMs - new Date(epochMs).getTimezoneOffset() * 60_000;
}

/** Reads the Health Connect database into daily totals. */
export function readHealthConnect(db: SqlDatabase): DailyTotals {
  const totals = new DailyTotals();
  const schema = schemaOf(db);
  if (![...schema.keys()].some((table) => table.endsWith("_record_table"))) {
    throw new Error("This database is not a Health Connect export.");
  }

  const has = (table: string, columns: readonly string[], label: string): boolean => {
    const present = schema.get(table);
    if (!present) return false;
    const missing = columns.filter((column) => !present.has(column));
    if (missing.length === 0) return true;
    totals.notes.push(
      `${label} skipped: this export's layout is different (no ${missing.join(", ")}).`,
    );
    return false;
  };

  const apps = new Map<number, string>();
  if (schema.get("application_info_table")?.has("row_id")) {
    const nameColumn = schema.get("application_info_table")!.has("app_name") ? "app_name" : "NULL";
    const packageColumn = schema.get("application_info_table")!.has("package_name")
      ? "package_name"
      : "NULL";
    each(db, `SELECT row_id, ${nameColumn}, ${packageColumn} FROM application_info_table`, (v) => {
      const name = (typeof v[1] === "string" && v[1]) || (typeof v[2] === "string" && v[2]) || "";
      if (name) apps.set(num(v[0]), name);
    });
  }
  const used = new Set<number>();
  const appOf = (id: SqlValue | undefined): string => {
    const key = num(id);
    used.add(key);
    return apps.get(key) ?? "Unknown app";
  };
  const appColumn = (table: string) =>
    schema.get(table)?.has("app_info_id") ? "app_info_id" : "NULL";

  const interval = (
    table: string,
    column: string,
    metric: "steps" | "activeEnergyKcal",
    factor: number,
    label: string,
  ) => {
    if (!has(table, ["start_time", "start_zone_offset", column], label)) return;
    each(
      db,
      `SELECT start_time, start_zone_offset, ${column}, ${appColumn(table)} FROM ${table}`,
      (v) => {
        totals.records += 1;
        const day = dayOfWall(wallOf(num(v[0]), v[1]));
        totals.addSourced(metric, day, appOf(v[3]), num(v[2]) * factor);
      },
    );
  };
  interval("steps_record_table", "count", "steps", 1, "Steps");
  // Energy is stored in calories; the viewer shows kilocalories.
  interval(
    "active_calories_burned_record_table",
    "energy",
    "activeEnergyKcal",
    0.001,
    "Active energy",
  );

  if (
    has(
      "heart_rate_record_series_table",
      ["parent_key", "epoch_millis", "beats_per_minute"],
      "Heart rate",
    ) &&
    has("heart_rate_record_table", ["row_id", "start_zone_offset"], "Heart rate")
  ) {
    each(
      db,
      `SELECT s.epoch_millis, r.start_zone_offset, s.beats_per_minute, r.${appColumn("heart_rate_record_table")}
       FROM heart_rate_record_series_table s JOIN heart_rate_record_table r ON s.parent_key = r.row_id`,
      (v) => {
        totals.records += 1;
        appOf(v[3]);
        totals.addSample("averageHeartRate", dayOfWall(wallOf(num(v[0]), v[1])), num(v[2]));
      },
    );
  }

  if (
    has(
      "resting_heart_rate_record_table",
      ["time", "zone_offset", "beats_per_minute"],
      "Resting heart rate",
    )
  ) {
    each(
      db,
      `SELECT time, zone_offset, beats_per_minute, ${appColumn("resting_heart_rate_record_table")} FROM resting_heart_rate_record_table`,
      (v) => {
        totals.records += 1;
        appOf(v[3]);
        totals.addSample("restingHeartRate", dayOfWall(wallOf(num(v[0]), v[1])), num(v[2]));
      },
    );
  }

  if (has("weight_record_table", ["time", "zone_offset", "weight"], "Weight")) {
    each(
      db,
      `SELECT time, zone_offset, weight, ${appColumn("weight_record_table")} FROM weight_record_table`,
      (v) => {
        totals.records += 1;
        appOf(v[3]);
        const at = num(v[0]);
        // Grams → kilograms.
        totals.addWeight(dayOfWall(wallOf(at, v[1])), at, num(v[2]) / 1000);
      },
    );
  }

  const sessions = "sleep_session_record_table";
  if (has(sessions, ["row_id", "start_time", "end_time", "start_zone_offset"], "Sleep")) {
    const staged = new Set<number>();
    if (
      has(
        "sleep_stages_table",
        ["parent_key", "stage_start_time", "stage_end_time", "stage_type"],
        "Sleep stages",
      )
    ) {
      each(
        db,
        `SELECT g.parent_key, g.stage_start_time, g.stage_end_time, g.stage_type, s.start_time, s.start_zone_offset, s.${appColumn(sessions)}
         FROM sleep_stages_table g JOIN ${sessions} s ON g.parent_key = s.row_id`,
        (v) => {
          staged.add(num(v[0]));
          if (!ASLEEP_STAGES.has(num(v[3]))) return;
          // The session's start decides the night, so one night's stages stay together.
          totals.addSleep(wallOf(num(v[4]), v[5]), appOf(v[6]), num(v[1]), num(v[2]));
        },
      );
    }
    each(
      db,
      `SELECT row_id, start_time, end_time, start_zone_offset, ${appColumn(sessions)} FROM ${sessions}`,
      (v) => {
        totals.records += 1;
        // A session without stages counts as asleep throughout.
        if (staged.has(num(v[0]))) return;
        const start = num(v[1]);
        totals.addSleep(wallOf(start, v[3]), appOf(v[4]), start, num(v[2]));
      },
    );
  }

  const exercise = "exercise_session_record_table";
  if (has(exercise, ["start_time", "end_time", "start_zone_offset", "exercise_type"], "Workouts")) {
    each(
      db,
      `SELECT start_time, end_time, start_zone_offset, exercise_type, ${appColumn(exercise)} FROM ${exercise}`,
      (v) => {
        totals.records += 1;
        appOf(v[4]);
        const start = num(v[0]);
        totals.addWorkout(
          dayOfWall(wallOf(start, v[2])),
          EXERCISE_TYPES[num(v[3])] ?? "Other workout",
          (num(v[1]) - start) / 60_000,
        );
      },
    );
  }

  for (const id of used) totals.source(apps.get(id) ?? "Unknown app");
  return totals;
}
