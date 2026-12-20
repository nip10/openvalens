/**
 * Vitals presentation shared by web and mobile. Pure TypeScript — safe for
 * the app bundle. Copy follows docs/mobile/tone-of-voice.md (sentence case,
 * real units).
 */
import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

export type DailyVitalsLike = {
  date: string;
  heartRate: {
    avgBpm: number | null;
    minBpm: number | null;
    maxBpm: number | null;
    sampleCount: number;
  };
  restingHeartRate: {
    avgBpm: number | null;
    sampleCount: number;
  };
  /** Overnight HRV (RMSSD), ms. Optional: rows cached before it existed lack it. */
  hrv?: {
    avgMs: number | null;
    sampleCount: number;
  };
  /**
   * HRV as SDNN (Apple Health, #655), ms. A different measure from RMSSD with
   * different typical values: shown on its own, never mixed or converted.
   * Optional for the same reason.
   */
  hrvSdnn?: {
    avgMs: number | null;
    sampleCount: number;
  };
  /** SpO₂, %. Optional for the same reason. */
  oxygenSaturation?: {
    avgPercent: number | null;
    minPercent: number | null;
    sampleCount: number;
  };
  /** Breaths per minute. Optional for the same reason. */
  respiratoryRate?: {
    avgBreathsPerMinute: number | null;
    sampleCount: number;
  };
};

export type VitalsSampleLike = {
  sampledAt: string;
  heartRateBpm: number;
  source: string | null;
};

export type VitalsSummary = {
  days: DailyVitalsLike[];
  today: DailyVitalsLike | null;
  sevenDayAverageBpm: number | null;
  latestSample: VitalsSampleLike | null;
  /** Most recent day with an HRV value, or null (phone-only setups usually have none). */
  latestHrv: { date: string; avgMs: number } | null;
  /** Most recent day with an SDNN HRV value (Apple Health), or null. */
  latestHrvSdnn: { date: string; avgMs: number } | null;
  /** Most recent day with SpO₂ readings (average and lowest), or null. */
  latestOxygenSaturation: { date: string; avgPercent: number; minPercent: number | null } | null;
  /** Most recent day with respiration readings, or null. */
  latestRespiratoryRate: { date: string; avgBreathsPerMinute: number } | null;
};

/** Rounded mean across the days that actually have samples; null otherwise. */
export function summarizeVitals(
  days: readonly DailyVitalsLike[],
  samples: readonly VitalsSampleLike[],
): VitalsSummary {
  const last7 = days.slice(-7);
  const activeDays = last7.filter((day) => day.heartRate.avgBpm !== null);
  const sevenDayAverageBpm =
    activeDays.length > 0
      ? Math.round(
          activeDays.reduce((sum, day) => sum + (day.heartRate.avgBpm ?? 0), 0) / activeDays.length,
        )
      : null;

  return {
    days: [...days],
    today: days.at(-1) ?? null,
    sevenDayAverageBpm,
    latestSample: samples[0] ?? null,
    latestHrv: latestHrv(days),
    latestHrvSdnn: latestDay(days, (day) => {
      const avgMs = day.hrvSdnn?.avgMs;
      return avgMs === null || avgMs === undefined ? null : { avgMs };
    }),
    latestOxygenSaturation: latestDay(days, (day) => {
      const avgPercent = day.oxygenSaturation?.avgPercent;
      return avgPercent === null || avgPercent === undefined
        ? null
        : { avgPercent, minPercent: day.oxygenSaturation?.minPercent ?? null };
    }),
    latestRespiratoryRate: latestDay(days, (day) => {
      const avgBreathsPerMinute = day.respiratoryRate?.avgBreathsPerMinute;
      return avgBreathsPerMinute === null || avgBreathsPerMinute === undefined
        ? null
        : { avgBreathsPerMinute };
    }),
  };
}

/** The most recent day for which `pick` returns a value, tagged with its date. */
function latestDay<T extends object>(
  days: readonly DailyVitalsLike[],
  pick: (day: DailyVitalsLike) => T | null,
): ({ date: string } & T) | null {
  for (let index = days.length - 1; index >= 0; index -= 1) {
    const day = days[index];
    const value = day ? pick(day) : null;
    if (day && value) return { date: day.date, ...value };
  }
  return null;
}

function latestHrv(days: readonly DailyVitalsLike[]): { date: string; avgMs: number } | null {
  for (let index = days.length - 1; index >= 0; index -= 1) {
    const day = days[index];
    const avgMs = day?.hrv?.avgMs;
    if (day && avgMs !== null && avgMs !== undefined) return { date: day.date, avgMs };
  }
  return null;
}

/** "96%" / "—". */
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${Math.round(value)}%`;
}

/** "14.5/min" ("14,5/min" in pt-PT) / "—": one decimal, as wearables report it. */
export function formatBreathsPerMinute(value: number | null | undefined, locale?: string): string {
  if (value === null || value === undefined) return "—";
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  return `${number}/min`;
}

/** "45 ms" / "—". */
export function formatMs(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${Math.round(value)} ms`;
}

/** "72 bpm" / "—". */
export function formatBpm(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${Math.round(value)} bpm`;
}

/** "72 bpm (65 bpm–88 bpm)" / "—" when min/max missing. */
export function formatBpmRange(avg: number | null, min: number | null, max: number | null): string {
  if (avg === null) return "—";
  if (min === null || max === null) return formatBpm(avg);
  return `${formatBpm(avg)} (${formatBpm(min)}–${formatBpm(max)})`;
}

/** Chart series: oldest-first daily avg bpm. */
export function heartRateSeries(days: readonly DailyVitalsLike[]): {
  date: string;
  avgBpm: number | null;
  label: string;
}[] {
  return days.map((day) => ({
    date: day.date,
    avgBpm: day.heartRate.avgBpm,
    label: day.date.slice(5),
  }));
}

/** The daily vitals a trend chart can plot, one value per day. */
export type VitalsTrendMetric =
  | "heart_rate"
  | "resting_heart_rate"
  | "hrv"
  | "hrv_sdnn"
  | "spo2"
  | "breathing";

/** One day's value for `metric`, or null when the day has none. */
export function vitalsDayValue(day: DailyVitalsLike, metric: VitalsTrendMetric): number | null {
  switch (metric) {
    case "heart_rate":
      return day.heartRate.avgBpm;
    case "resting_heart_rate":
      return day.restingHeartRate.avgBpm;
    case "hrv":
      return day.hrv?.avgMs ?? null;
    case "hrv_sdnn":
      return day.hrvSdnn?.avgMs ?? null;
    case "spo2":
      return day.oxygenSaturation?.avgPercent ?? null;
    case "breathing":
      return day.respiratoryRate?.avgBreathsPerMinute ?? null;
  }
}

/** Chart series for one metric: oldest first, null on days without a value. */
export function vitalsTrendSeries(
  days: readonly DailyVitalsLike[],
  metric: VitalsTrendMetric,
): { date: string; value: number | null }[] {
  return days.map((day) => ({ date: day.date, value: vitalsDayValue(day, metric) }));
}

/** Mean of the last seven days that have a value (one decimal), or null. */
export function vitalsSevenDayAverage(
  days: readonly DailyVitalsLike[],
  metric: VitalsTrendMetric,
): number | null {
  const values = days
    .slice(-7)
    .map((day) => vitalsDayValue(day, metric))
    .filter((value): value is number => value !== null);
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

/**
 * "Health Connect" / "Apple Health" / "Other" — sentence-case source label.
 * Source names are brand names and stay as they are; only "Other" is
 * translated.
 */
export function vitalsSourceLabel(source: string | null, i18n: I18n): string {
  if (source?.includes("health_connect")) return "Health Connect";
  if (source?.includes("apple_health") || source?.includes("healthkit")) return "Apple Health";
  return i18n._(msg({ message: "Other", context: "data source" }));
}

// ─── Blood pressure (#440) ──────────────────────────────────────

export type BloodPressureReadingLike = {
  systolic: number;
  diastolic: number;
  pulse: number | null;
  source: string | null;
  manual: boolean;
  possibleDuplicate: boolean;
};

/** "120/80 mmHg". */
export function formatBloodPressure(
  reading: Pick<BloodPressureReadingLike, "systolic" | "diastolic">,
) {
  return `${Math.round(reading.systolic)}/${Math.round(reading.diastolic)} mmHg`;
}

/** Where a reading came from: "Typed in" for the manual form, else the device source. */
export function bloodPressureSourceLabel(
  reading: Pick<BloodPressureReadingLike, "manual" | "source">,
  i18n: I18n,
): string {
  if (reading.manual) return i18n._(msg({ message: "Typed in", context: "data source" }));
  if (
    reading.source &&
    !reading.source.includes("health_connect") &&
    !/apple|healthkit/.test(reading.source)
  )
    return i18n._(msg({ message: "Device", context: "data source" }));
  return vitalsSourceLabel(reading.source, i18n);
}

export const BLOOD_PRESSURE_DUPLICATE_NOTE = msg`Possible duplicate: a device reading is within 10 minutes. Both are kept.`;
