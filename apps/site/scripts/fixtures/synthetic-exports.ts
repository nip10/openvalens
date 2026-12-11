/**
 * Synthetic Apple Health and Health Connect exports for the viewer's tests
 * and its browser check (#596). Every value is made up and deterministic, so
 * the tests can state the expected daily totals; no real person's data is
 * ever used. Bun only (it writes ZIPs with `node:zlib` and SQLite with
 * `bun:sqlite`).
 */
import { Database } from "bun:sqlite";
import { deflateRawSync } from "node:zlib";

const pad = (value: number) => String(value).padStart(2, "0");

/** `YYYY-MM-DD` of `start` plus `days`. */
export function dayAfter(start: string, days: number): string {
  return new Date(Date.parse(`${start}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

function appleDate(day: string, hour: number, minute = 0, zone = "+0100"): string {
  // Hours past 24 or below 0 roll into the next or previous day.
  const shift = Math.floor(hour / 24);
  const date = dayAfter(day, shift);
  return `${date} ${pad(hour - shift * 24)}:${pad(minute)}:00 ${zone}`;
}

export const APPLE_START = "2026-01-01";
export const PHONE = "Alex &amp; Sam's iPhone";
export const WATCH = "Alex's Apple Watch";

function record(
  type: string,
  source: string,
  unit: string,
  value: string,
  start: string,
  end: string,
): string {
  return ` <Record type="${type}" sourceName="${source}" sourceVersion="17.4 > 17" unit="${unit}" creationDate="${end}" startDate="${start}" endDate="${end}" value="${value}"/>\n`;
}

/**
 * One day of a synthetic Apple export. Expected per day `i` (see the tests):
 * steps max(3 × (1000 + 10i), 4000); heart rate 70; resting 55 + i % 5;
 * active energy 320 on even days (the Activity summary) and 300 on odd days;
 * sleep 450 minutes from day 1 on; a run of 30.5 minutes every third day;
 * weight every seventh day.
 */
export function appleDay(i: number): string {
  const day = dayAfter(APPLE_START, i);
  const parts: string[] = [];
  for (const hour of [8, 12, 18]) {
    parts.push(
      record(
        "HKQuantityTypeIdentifierStepCount",
        PHONE,
        "count",
        String(1000 + 10 * i),
        appleDate(day, hour),
        appleDate(day, hour, 30),
      ),
    );
  }
  for (const hour of [9, 17]) {
    parts.push(
      record(
        "HKQuantityTypeIdentifierStepCount",
        WATCH,
        "count",
        "2000",
        appleDate(day, hour),
        appleDate(day, hour, 45),
      ),
    );
  }
  for (const [hour, bpm] of [
    [7, 60],
    [13, 70],
    [20, 80],
  ] as const) {
    parts.push(
      ` <Record type="HKQuantityTypeIdentifierHeartRate" sourceName="${WATCH}" unit="count/min" startDate="${appleDate(day, hour)}" endDate="${appleDate(day, hour)}" value="${bpm}">\n  <MetadataEntry key="HKMetadataKeyHeartRateMotionContext" value="0"/>\n </Record>\n`,
    );
  }
  parts.push(
    record(
      "HKQuantityTypeIdentifierRestingHeartRate",
      WATCH,
      "count/min",
      String(55 + (i % 5)),
      appleDate(day, 0),
      appleDate(day, 23, 59),
    ),
    record(
      "HKQuantityTypeIdentifierActiveEnergyBurned",
      WATCH,
      "kcal",
      "300",
      appleDate(day, 10),
      appleDate(day, 11),
    ),
    record(
      "HKQuantityTypeIdentifierActiveEnergyBurned",
      PHONE,
      "kJ",
      String(250 * 4.184),
      appleDate(day, 10),
      appleDate(day, 11),
    ),
    record(
      "HKQuantityTypeIdentifierBasalEnergyBurned",
      WATCH,
      "kcal",
      "1600",
      appleDate(day, 0),
      appleDate(day, 23),
    ),
  );
  if (i > 0) {
    // The night before this day: in bed 22:45-07:00, asleep 23:00-06:30 on the watch, 23:30-06:00 on the phone.
    const sleep = (
      source: string,
      value: string,
      from: number,
      fromMinute: number,
      to: number,
      toMinute: number,
    ) =>
      record(
        "HKCategoryTypeIdentifierSleepAnalysis",
        source,
        "",
        value,
        appleDate(day, from - 24, fromMinute),
        appleDate(day, to - 24, toMinute),
      );
    parts.push(
      sleep(WATCH, "HKCategoryValueSleepAnalysisInBed", 22, 45, 31, 0),
      sleep(WATCH, "HKCategoryValueSleepAnalysisAsleepCore", 23, 0, 27, 0),
      sleep(WATCH, "HKCategoryValueSleepAnalysisAsleepDeep", 27, 0, 28, 0),
      sleep(WATCH, "HKCategoryValueSleepAnalysisAsleepREM", 28, 0, 30, 30),
      sleep(WATCH, "HKCategoryValueSleepAnalysisAwake", 30, 30, 30, 45),
      sleep(PHONE, "HKCategoryValueSleepAnalysisAsleepUnspecified", 23, 30, 30, 0),
    );
  }
  if (i % 7 === 0) {
    parts.push(
      i === 14
        ? record(
            "HKQuantityTypeIdentifierBodyMass",
            PHONE,
            "lb",
            "176.3698",
            appleDate(day, 7),
            appleDate(day, 7),
          )
        : record(
            "HKQuantityTypeIdentifierBodyMass",
            PHONE,
            "kg",
            String(80 - i * 0.05),
            appleDate(day, 7),
            appleDate(day, 7),
          ),
    );
  }
  if (i % 3 === 0) {
    parts.push(
      ` <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="30.5" durationUnit="min" sourceName="${WATCH}" creationDate="${appleDate(day, 19)}" startDate="${appleDate(day, 18, 30)}" endDate="${appleDate(day, 19)}">\n  <WorkoutStatistics type="HKQuantityTypeIdentifierActiveEnergyBurned" startDate="${appleDate(day, 18, 30)}" endDate="${appleDate(day, 19)}" sum="320" unit="kcal"/>\n </Workout>\n`,
    );
  }
  if (i % 2 === 0) {
    parts.push(
      ` <ActivitySummary dateComponents="${day}" activeEnergyBurned="320" activeEnergyBurnedGoal="400" activeEnergyBurnedUnit="kcal" appleExerciseTime="35" appleExerciseTimeGoal="30" appleStandHours="10" appleStandHoursGoal="12"/>\n`,
    );
  }
  return parts.join("");
}

export const APPLE_HEAD = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE HealthData [
<!-- HealthKit Export Version: 14 -->
<!ELEMENT HealthData (ExportDate,Me,(Record|Correlation|Workout|ActivitySummary|ClinicalRecord|Audiogram|VisionPrescription)*)>
<!ATTLIST HealthData
  locale CDATA #REQUIRED
>
<!ELEMENT Record ((MetadataEntry|HeartRateVariabilityMetadataList)*)>
<!ATTLIST Record
  type          CDATA #REQUIRED
  value         CDATA #IMPLIED
>
]>
<HealthData locale="en_GB">
 <ExportDate value="2026-12-01 10:00:00 +0100"/>
 <Me HKCharacteristicTypeIdentifierDateOfBirth="" HKCharacteristicTypeIdentifierBiologicalSex="HKBiologicalSexNotSet"/>
 <!-- synthetic test data, not a real person -->
`;
export const APPLE_TAIL = "</HealthData>\n";

/** A whole synthetic `export.xml` of `days` days. */
export function syntheticAppleXml(days = 30): string {
  let body = APPLE_HEAD;
  for (let i = 0; i < days; i++) body += appleDay(i);
  return body + APPLE_TAIL;
}

export type ZipInput = { name: string; data: Uint8Array; deflate?: boolean };

/**
 * A ZIP archive. `zip64` writes the ZIP64 records even for small entries, so
 * the reader's ZIP64 path is exercised without a 4 GB file.
 */
export function zipArchive(
  inputs: readonly ZipInput[],
  options: { zip64?: boolean } = {},
): Uint8Array {
  const zip64 = options.zip64 ?? false;
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const encoder = new TextEncoder();
  for (const input of inputs) {
    const name = encoder.encode(input.name);
    const body = input.deflate === false ? input.data : new Uint8Array(deflateRawSync(input.data));
    const method = input.deflate === false ? 0 : 8;
    const crc = Bun.hash.crc32(input.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, zip64 ? 45 : 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(8, method, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, zip64 ? 0xffffffff : body.length, true);
    local.setUint32(22, zip64 ? 0xffffffff : input.data.length, true);
    local.setUint16(26, name.length, true);
    const localExtra = new DataView(new ArrayBuffer(zip64 ? 20 : 0));
    if (zip64) {
      localExtra.setUint16(0, 0x0001, true);
      localExtra.setUint16(2, 16, true);
      localExtra.setBigUint64(4, BigInt(input.data.length), true);
      localExtra.setBigUint64(12, BigInt(body.length), true);
    }
    local.setUint16(28, localExtra.byteLength, true);
    chunks.push(new Uint8Array(local.buffer), name, new Uint8Array(localExtra.buffer), body);

    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, zip64 ? 45 : 20, true);
    entry.setUint16(6, zip64 ? 45 : 20, true);
    entry.setUint16(8, 0x0800, true);
    entry.setUint16(10, method, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, zip64 ? 0xffffffff : body.length, true);
    entry.setUint32(24, zip64 ? 0xffffffff : input.data.length, true);
    entry.setUint16(28, name.length, true);
    const extra = new DataView(new ArrayBuffer(zip64 ? 28 : 0));
    if (zip64) {
      extra.setUint16(0, 0x0001, true);
      extra.setUint16(2, 24, true);
      extra.setBigUint64(4, BigInt(input.data.length), true);
      extra.setBigUint64(12, BigInt(body.length), true);
      extra.setBigUint64(20, BigInt(offset), true);
    }
    entry.setUint16(30, extra.byteLength, true);
    entry.setUint32(42, zip64 ? 0xffffffff : offset, true);
    central.push(new Uint8Array(entry.buffer), name, new Uint8Array(extra.buffer));
    offset += 30 + name.length + localExtra.byteLength + body.length;
  }
  const directorySize = central.reduce((total, part) => total + part.length, 0);
  const tail: Uint8Array[] = [];
  if (zip64) {
    const record = new DataView(new ArrayBuffer(56));
    record.setUint32(0, 0x06064b50, true);
    record.setBigUint64(4, 44n, true);
    record.setUint16(12, 45, true);
    record.setUint16(14, 45, true);
    record.setBigUint64(24, BigInt(inputs.length), true);
    record.setBigUint64(32, BigInt(inputs.length), true);
    record.setBigUint64(40, BigInt(directorySize), true);
    record.setBigUint64(48, BigInt(offset), true);
    const locator = new DataView(new ArrayBuffer(20));
    locator.setUint32(0, 0x07064b50, true);
    locator.setBigUint64(8, BigInt(offset + directorySize), true);
    locator.setUint32(16, 1, true);
    tail.push(new Uint8Array(record.buffer), new Uint8Array(locator.buffer));
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, zip64 ? 0xffff : inputs.length, true);
  end.setUint16(10, zip64 ? 0xffff : inputs.length, true);
  end.setUint32(12, zip64 ? 0xffffffff : directorySize, true);
  end.setUint32(16, zip64 ? 0xffffffff : offset, true);
  tail.push(new Uint8Array(end.buffer));
  const parts = [...chunks, ...central, ...tail];
  const out = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** Apple's `export.zip` layout, with the CDA file and a workout route beside `export.xml`. */
export function syntheticAppleZip(days = 30, options: { zip64?: boolean } = {}): Uint8Array {
  const encoder = new TextEncoder();
  return zipArchive(
    [
      { name: "apple_health_export/export_cda.xml", data: encoder.encode("<ClinicalDocument/>\n") },
      {
        name: "apple_health_export/workout-routes/route_2026-01-01_6.30pm.gpx",
        data: encoder.encode("<gpx/>\n"),
      },
      { name: "apple_health_export/export.xml", data: encoder.encode(syntheticAppleXml(days)) },
    ],
    options,
  );
}

export const HC_START = "2026-03-01";
/** UTC+1, in seconds, as Health Connect stores zone offsets. */
const HC_OFFSET = 3600;

/** Epoch ms of a local wall time (UTC+1) on day `i` after {@link HC_START}. */
function hcTime(i: number, hour: number, minute = 0): number {
  return (
    Date.parse(`${dayAfter(HC_START, i)}T00:00:00Z`) +
    (hour * 60 + minute) * 60_000 -
    HC_OFFSET * 1000
  );
}

/**
 * A synthetic `health_connect_export.db` with the tables and columns the
 * viewer reads (plus some it ignores). Expected per day `i` of `days`:
 * steps 3000 (the larger of the two apps), active energy 200 kcal, heart rate
 * 70, resting 58, weight 72.5 kg on days 0 and 5, sleep 450 minutes from day 1
 * on, a 45-minute run on even days.
 */
export function syntheticHealthConnectDb(days = 10): Uint8Array {
  const db = new Database(":memory:");
  db.run(
    `CREATE TABLE application_info_table (row_id INTEGER PRIMARY KEY AUTOINCREMENT, package_name TEXT NOT NULL UNIQUE, app_name TEXT, app_icon BLOB, record_types_used TEXT)`,
  );
  const common =
    "row_id INTEGER PRIMARY KEY AUTOINCREMENT, uuid BLOB, last_modified_time INTEGER, client_record_id TEXT, client_record_version TEXT, device_info_id INTEGER, app_info_id INTEGER, recording_method INTEGER, dedupe_hash BLOB";
  db.run(
    `CREATE TABLE steps_record_table (${common}, start_time INTEGER NOT NULL, start_zone_offset INTEGER, end_time INTEGER NOT NULL, end_zone_offset INTEGER, local_date INTEGER, count INTEGER NOT NULL)`,
  );
  db.run(
    `CREATE TABLE active_calories_burned_record_table (${common}, start_time INTEGER NOT NULL, start_zone_offset INTEGER, end_time INTEGER NOT NULL, end_zone_offset INTEGER, local_date INTEGER, energy REAL NOT NULL)`,
  );
  db.run(
    `CREATE TABLE heart_rate_record_table (${common}, start_time INTEGER NOT NULL, start_zone_offset INTEGER, end_time INTEGER NOT NULL, end_zone_offset INTEGER, local_date INTEGER)`,
  );
  db.run(
    `CREATE TABLE heart_rate_record_series_table (row_id INTEGER PRIMARY KEY AUTOINCREMENT, beats_per_minute INTEGER NOT NULL, epoch_millis INTEGER NOT NULL, parent_key INTEGER NOT NULL)`,
  );
  db.run(
    `CREATE TABLE resting_heart_rate_record_table (${common}, time INTEGER NOT NULL, zone_offset INTEGER, local_date INTEGER, beats_per_minute INTEGER NOT NULL)`,
  );
  db.run(
    `CREATE TABLE weight_record_table (${common}, time INTEGER NOT NULL, zone_offset INTEGER, local_date INTEGER, weight REAL NOT NULL)`,
  );
  db.run(
    `CREATE TABLE sleep_session_record_table (${common}, start_time INTEGER NOT NULL, start_zone_offset INTEGER, end_time INTEGER NOT NULL, end_zone_offset INTEGER, local_date INTEGER, notes TEXT, title TEXT)`,
  );
  db.run(
    `CREATE TABLE sleep_stages_table (row_id INTEGER PRIMARY KEY AUTOINCREMENT, stage_start_time INTEGER NOT NULL, stage_end_time INTEGER NOT NULL, stage_type INTEGER NOT NULL, parent_key INTEGER NOT NULL)`,
  );
  db.run(
    `CREATE TABLE exercise_session_record_table (${common}, start_time INTEGER NOT NULL, start_zone_offset INTEGER, end_time INTEGER NOT NULL, end_zone_offset INTEGER, local_date INTEGER, notes TEXT, exercise_type INTEGER NOT NULL, title TEXT, has_route INTEGER)`,
  );
  db.run(`CREATE TABLE speed_record_table (${common}, start_time INTEGER NOT NULL)`);
  db.run(
    `INSERT INTO application_info_table (row_id, package_name, app_name) VALUES (1, 'com.example.watchapp', 'Example Watch'), (2, 'com.example.phoneapp', 'Example Phone')`,
  );

  const interval = db.prepare(
    "INSERT INTO steps_record_table (app_info_id, start_time, start_zone_offset, end_time, end_zone_offset, count) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const energy = db.prepare(
    "INSERT INTO active_calories_burned_record_table (app_info_id, start_time, start_zone_offset, end_time, end_zone_offset, energy) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const heart = db.prepare(
    "INSERT INTO heart_rate_record_table (app_info_id, start_time, start_zone_offset, end_time, end_zone_offset) VALUES (?, ?, ?, ?, ?) RETURNING row_id",
  );
  const sample = db.prepare(
    "INSERT INTO heart_rate_record_series_table (beats_per_minute, epoch_millis, parent_key) VALUES (?, ?, ?)",
  );
  const resting = db.prepare(
    "INSERT INTO resting_heart_rate_record_table (app_info_id, time, zone_offset, beats_per_minute) VALUES (?, ?, ?, ?)",
  );
  const weight = db.prepare(
    "INSERT INTO weight_record_table (app_info_id, time, zone_offset, weight) VALUES (?, ?, ?, ?)",
  );
  const session = db.prepare(
    "INSERT INTO sleep_session_record_table (app_info_id, start_time, start_zone_offset, end_time, end_zone_offset) VALUES (?, ?, ?, ?, ?) RETURNING row_id",
  );
  const stage = db.prepare(
    "INSERT INTO sleep_stages_table (stage_start_time, stage_end_time, stage_type, parent_key) VALUES (?, ?, ?, ?)",
  );
  const exercise = db.prepare(
    "INSERT INTO exercise_session_record_table (app_info_id, start_time, start_zone_offset, end_time, end_zone_offset, exercise_type) VALUES (?, ?, ?, ?, ?, ?)",
  );

  for (let i = 0; i < days; i++) {
    for (const hour of [9, 15])
      interval.run(1, hcTime(i, hour), HC_OFFSET, hcTime(i, hour, 50), HC_OFFSET, 1500);
    interval.run(2, hcTime(i, 12), HC_OFFSET, hcTime(i, 13), HC_OFFSET, 2500);
    energy.run(1, hcTime(i, 10), HC_OFFSET, hcTime(i, 11), HC_OFFSET, 200_000);
    const { row_id: heartId } = heart.get(1, hcTime(i, 7), HC_OFFSET, hcTime(i, 21), HC_OFFSET) as {
      row_id: number;
    };
    for (const [hour, bpm] of [
      [7, 60],
      [13, 70],
      [21, 80],
    ] as const)
      sample.run(bpm, hcTime(i, hour), heartId);
    resting.run(1, hcTime(i, 6), HC_OFFSET, 58);
    if (i % 5 === 0) weight.run(2, hcTime(i, 7), HC_OFFSET, 72_500);
    if (i > 0) {
      // The night before day i: 23:00-07:00 with stages; 7.5 hours asleep.
      const { row_id: night } = session.get(
        1,
        hcTime(i, -1),
        HC_OFFSET,
        hcTime(i, 7),
        HC_OFFSET,
      ) as { row_id: number };
      stage.run(hcTime(i, -1), hcTime(i, 2), 4, night);
      stage.run(hcTime(i, 2), hcTime(i, 3), 5, night);
      stage.run(hcTime(i, 3), hcTime(i, 3, 30), 1, night);
      stage.run(hcTime(i, 3, 30), hcTime(i, 7), 6, night);
      // The phone app's own session, without stages: 6 hours.
      session.run(2, hcTime(i, 0), HC_OFFSET, hcTime(i, 6), HC_OFFSET);
    }
    if (i % 2 === 0) exercise.run(1, hcTime(i, 18), HC_OFFSET, hcTime(i, 18, 45), HC_OFFSET, 33);
  }
  const bytes = db.serialize();
  db.close();
  return new Uint8Array(bytes);
}

/** Health Connect's ZIP: one entry, the database. */
export function syntheticHealthConnectZip(days = 10): Uint8Array {
  return zipArchive([{ name: "health_connect_export.db", data: syntheticHealthConnectDb(days) }]);
}
