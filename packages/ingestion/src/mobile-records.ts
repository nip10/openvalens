import { computeBodyComposition } from "@openvalens/body/body-composition-calculator";
import type { BodyCompositionGender } from "@openvalens/body/body-composition-calculator";

import {
  normalizeSleepStageIntervals,
  type CanonicalMetricWriteIntent,
  type CanonicalWriteIntent,
} from "./health-connect";
import type { HealthKitSleepValue } from "./healthkit-sleep";

/**
 * Typed records sent by the mobile app through `mobile.ingestBatch`
 * (docs/architecture/mobile-sync-decision.md). The Zod contract in
 * `@openvalens/api/contracts/mobile-ingest` validates the wire shape and is
 * checked against these types; this package stays free of Zod.
 * Timestamps are canonical UTC ISO strings.
 */
type MobileRecordBase = {
  /** Health Connect `metadata.id` or HealthKit sample UUID. */
  externalRecordId: string;
  /** Health Connect `metadata.lastModifiedTime`. */
  lastModifiedAt?: string;
  /** Health Connect `dataOrigin` or HealthKit `sourceRevision.bundleId`. */
  sourceApp: string | null;
  sourceDevice?: { type?: string; model?: string };
};

type Interval = { startTime: string; endTime: string };

export type MobileHealthRecord = MobileRecordBase &
  (
    | { type: "weight"; startTime: string; valueKg: number }
    | { type: "body_fat"; startTime: string; percent: number }
    | ({ type: "steps"; count: number } & Interval)
    | ({ type: "steps_interval"; count: number } & Interval)
    | ({ type: "heart_rate"; samples: { time: string; bpm: number }[] } & Interval)
    | ({ type: "active_calories"; kcal: number } & Interval)
    | ({ type: "distance"; meters: number } & Interval)
    | ({
        type: "sleep_session";
        stages?: { stage: string; startTime: string; endTime: string }[];
      } & Interval)
    | ({ type: "workout"; activity: string; title: string | null } & Interval)
    /** One HealthKit sleep sample; grouped into sessions by `healthkit-sleep.ts`. */
    | ({ type: "sleep_segment"; value: HealthKitSleepValue; timeZone?: string } & Interval)
    | ({ type: "body_temperature"; celsius: number } & Interval)
    /** RMSSD heart-rate variability (direct devices, Health Connect). */
    | ({ type: "hrv_rmssd"; rmssdMs: number } & Interval)
    /** SDNN heart-rate variability (Apple Health, #655). Never converted to RMSSD. */
    | ({ type: "hrv_sdnn"; sdnnMs: number } & Interval)
    /** Resting heart rate (a direct device's daily value, or a phone reading). */
    | ({ type: "resting_heart_rate"; bpm: number } & Interval)
    /** SpO₂ readings, percent. */
    | ({ type: "oxygen_saturation"; samples: { time: string; percent: number }[] } & Interval)
    /** Respiration readings, breaths per minute. */
    | ({
        type: "respiratory_rate";
        samples: { time: string; breathsPerMinute: number }[];
      } & Interval)
    | ({
        type: "blood_pressure";
        systolic: number;
        diastolic: number;
        meanArterialPressure?: number;
        pulseRate?: number;
      } & Interval)
    | {
        type: "weight_measurement";
        startTime: string;
        weightKg: number;
        impedanceOhm?: number;
      }
  );

export type MobileHealthRecordType = MobileHealthRecord["type"];

/** Profile inputs the body-composition estimate needs (Issue #424). */
export type BodyCompositionProfile = {
  gender: BodyCompositionGender;
  ageYears: number;
  heightCm: number;
};

export type AdaptMobileHealthRecordsOptions = {
  /**
   * Server-side profile for smart-scale body composition. Missing/incomplete
   * profile degrades to weight only; it never blocks the weight measurement.
   */
  bodyCompositionProfile?: BodyCompositionProfile;
};

/**
 * Mobile records → canonical write intents. Unlike the legacy envelope
 * adapter, input is already validated, so every record yields intents.
 * Heart-rate records fan out to one sample per reading, each carrying only
 * its own reading as the raw record (not the whole series).
 */
export function adaptMobileHealthRecords(
  records: MobileHealthRecord[],
  options: AdaptMobileHealthRecordsOptions = {},
): CanonicalWriteIntent[] {
  const intents: CanonicalWriteIntent[] = [];
  for (const record of records) {
    // Normalized so stored versions compare consistently (`…00Z` vs `…00.000Z`).
    const lastModifiedAt = record.lastModifiedAt
      ? new Date(record.lastModifiedAt).toISOString()
      : undefined;
    const common = {
      externalId: record.externalRecordId,
      sourceApp: record.sourceApp,
      ...(lastModifiedAt ? { lastModifiedAt } : {}),
    };
    const metric = (
      canonicalType: CanonicalMetricWriteIntent["canonicalType"],
      value: number,
      unit: string,
      endAt?: string,
      externalId = record.externalRecordId,
    ) =>
      intents.push({
        kind: "metric_sample",
        canonicalType,
        sampledAt: record.startTime,
        ...(endAt ? { endAt } : {}),
        value,
        unit,
        rawRecord: record,
        ...common,
        externalId,
      });

    switch (record.type) {
      case "weight":
        metric("weight", record.valueKg, "kg");
        break;
      case "body_fat":
        metric("body_fat", record.percent, "%");
        break;
      case "steps":
        metric("steps", record.count, "count", record.endTime);
        break;
      case "steps_interval":
        // Rings report arbitrary buckets (typically 15 minutes). The suffix
        // keeps the canonical sample id distinct from the exact-minute
        // `steps` path that shares the same canonical metric code.
        metric("steps", record.count, "count", record.endTime, `${record.externalRecordId}:steps`);
        break;
      case "active_calories":
        metric("active_calories", record.kcal, "kcal", record.endTime);
        break;
      case "distance":
        metric("distance", record.meters, "m", record.endTime);
        break;
      case "heart_rate":
        for (const sample of record.samples)
          intents.push({
            kind: "metric_sample",
            canonicalType: "heart_rate",
            sampledAt: sample.time,
            value: sample.bpm,
            unit: "bpm",
            rawRecord: { externalRecordId: record.externalRecordId, ...sample },
            ...common,
          });
        break;
      case "body_temperature":
        metric("body_temperature", record.celsius, "°C");
        break;
      case "hrv_rmssd":
        metric("hrv_rmssd", record.rmssdMs, "ms");
        break;
      case "hrv_sdnn":
        metric("hrv_sdnn", record.sdnnMs, "ms");
        break;
      case "resting_heart_rate":
        metric("resting_heart_rate", record.bpm, "bpm");
        break;
      case "oxygen_saturation":
      case "respiratory_rate":
        // Like heart rate: one canonical sample per reading, keyed by its time.
        for (const sample of record.samples)
          intents.push({
            kind: "metric_sample",
            canonicalType: record.type,
            sampledAt: sample.time,
            value: "percent" in sample ? sample.percent : sample.breathsPerMinute,
            unit: record.type === "oxygen_saturation" ? "%" : "breaths/min",
            rawRecord: { externalRecordId: record.externalRecordId, ...sample },
            ...common,
          });
        break;
      case "blood_pressure": {
        const base = record.externalRecordId;
        metric("blood_pressure_systolic", record.systolic, "mmHg", undefined, `${base}:systolic`);
        metric(
          "blood_pressure_diastolic",
          record.diastolic,
          "mmHg",
          undefined,
          `${base}:diastolic`,
        );
        if (record.meanArterialPressure !== undefined)
          metric(
            "blood_pressure_mean_arterial",
            record.meanArterialPressure,
            "mmHg",
            undefined,
            `${base}:map`,
          );
        if (record.pulseRate !== undefined)
          intents.push({
            kind: "metric_sample",
            canonicalType: "heart_rate",
            sampledAt: record.startTime,
            value: record.pulseRate,
            unit: "bpm",
            rawRecord: { externalRecordId: record.externalRecordId, pulseRate: record.pulseRate },
            ...common,
            externalId: `${base}:pulse`,
          });
        break;
      }
      case "weight_measurement": {
        // Weight is always honest on its own. Body composition is an estimate
        // that needs impedance plus a complete server-side profile; anything
        // missing degrades to weight only rather than inventing values.
        const base = record.externalRecordId;
        metric("weight", record.weightKg, "kg", undefined, `${base}:weight`);
        const profile = options.bodyCompositionProfile;
        if (record.impedanceOhm !== undefined && profile) {
          let composition: ReturnType<typeof computeBodyComposition> = null;
          try {
            composition = computeBodyComposition({
              ...profile,
              weightKg: record.weightKg,
              impedanceOhm: record.impedanceOhm,
            });
          } catch {
            composition = null;
          }
          if (composition) {
            metric("body_fat", composition.bodyFatPercent, "%", undefined, `${base}:body_fat`);
            metric("muscle_mass", composition.muscleMassKg, "kg", undefined, `${base}:muscle_mass`);
            metric(
              "body_water",
              composition.bodyWaterPercent,
              "%",
              undefined,
              `${base}:body_water`,
            );
            metric("bone_mass", composition.boneMassKg, "kg", undefined, `${base}:bone_mass`);
          }
        }
        break;
      }
      case "sleep_session": {
        const sleepStageIntervals = normalizeSleepStageIntervals(record.stages ?? []);
        // Direct-device records are normalized with a `wearable` source device.
        // Their sleep events get a deterministic suffix so a ring session can
        // never collide with a phone session that shares the vendor record id.
        const sourceEventId =
          record.sourceDevice?.type === "wearable"
            ? `${record.externalRecordId}:sleep`
            : record.externalRecordId;
        intents.push({
          kind: "health_event",
          canonicalType: "sleep_session",
          eventAt: record.startTime,
          endAt: record.endTime,
          title: null,
          sourceEventId,
          sourceApp: record.sourceApp,
          rawRecord: record,
          ...(sleepStageIntervals.length ? { payloadJson: { sleepStageIntervals } } : {}),
          ...(lastModifiedAt ? { lastModifiedAt } : {}),
        });
        break;
      }
      case "sleep_segment":
        // Segments are not canonical rows on their own: the batch runner
        // regroups them into `sleep_session` events (`applyHealthKitSleepSegments`).
        break;
      case "workout":
        intents.push({
          kind: "health_event",
          canonicalType: "workout",
          eventAt: record.startTime,
          endAt: record.endTime,
          title: record.title,
          sourceEventId: record.externalRecordId,
          sourceApp: record.sourceApp,
          rawRecord: record,
          payloadJson: { activity: record.activity },
          ...(lastModifiedAt ? { lastModifiedAt } : {}),
        });
        break;
    }
  }
  return intents;
}
