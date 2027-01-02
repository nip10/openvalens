/**
 * Body presentation shared by web and mobile. Formatting follows
 * docs/mobile/tone-of-voice.md: one decimal, units always, a real minus sign
 * for decreases. Canonical values stay in kilograms; the optional display
 * settings only change the rendered unit.
 */
import type { I18n, MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { formatProductNumber, kgToLb, type ProductDisplaySettings } from "./product-formatting";

export type DailyWeightLike = { date: string; weightKg: number; source: string };

type ScalePercentages = { bodyFatPercent: number | null; bodyWaterPercent: number | null };
type ScaleMarker = {
  date: string;
  weightKg: number | null;
  estimates?: {
    scale: ScalePercentages | null;
    openValens: ScalePercentages | null;
    bleScaleSync?: ScalePercentages;
  };
};

/** Timeline is newest first. Never combine estimates from different readings. */
export function latestScaleReading(markers: readonly ScaleMarker[], locale: string) {
  const marker = markers.find((row) => row.estimates && row.weightKg !== null);
  if (!marker?.estimates || marker.weightKg === null) return null;
  const percent = (value: number | null | undefined) =>
    value == null ? "—" : `${oneDecimal(value, locale)}%`;
  const { bleScaleSync, openValens } = marker.estimates;
  const reported = bleScaleSync ?? marker.estimates.scale;
  return {
    date: marker.date,
    weightKg: marker.weightKg,
    rows: [
      {
        label: msg`Body fat`,
        scale: percent(reported?.bodyFatPercent),
        openValens: percent(openValens?.bodyFatPercent),
      },
      {
        label: msg`Body water`,
        scale: percent(reported?.bodyWaterPercent),
        openValens: percent(openValens?.bodyWaterPercent),
      },
    ],
    hasScale: !!reported,
    imported: !!bleScaleSync,
    hasOpenValens: !!openValens,
  };
}

export type WeightSummary = {
  latest: DailyWeightLike | null;
  /** kg change against the nearest day on or before 7 / 30 days earlier. */
  change7d: number | null;
  change30d: number | null;
  /** Oldest first, for charts. */
  series: { date: string; weightKg: number }[];
};

const DAY_MS = 86_400_000;

function daysBefore(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - days * DAY_MS).toISOString().slice(0, 10);
}

export function summarizeDailyWeights(rows: readonly DailyWeightLike[]): WeightSummary {
  const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const latest = sorted.at(-1) ?? null;
  const changeOver = (days: number) => {
    if (!latest) return null;
    const cutoff = daysBefore(latest.date, days);
    const base = sorted.findLast((point) => point.date <= cutoff);
    return base ? latest.weightKg - base.weightKg : null;
  };
  return {
    latest: latest ? { date: latest.date, weightKg: latest.weightKg, source: latest.source } : null,
    change7d: changeOver(7),
    change30d: changeOver(30),
    series: sorted.map(({ date, weightKg }) => ({ date, weightKg })),
  };
}

/**
 * Evenly spaced chart ticks covering `min` to `max` with a round step, so a
 * weight axis reads 65, 67.5, 70 rather than 65, 67, 70. Values are in the
 * displayed unit; an empty or invalid range gives no ticks.
 */
export function evenAxisTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) return [];
  const rough = Math.max(max - min, 1) / Math.max(count - 1, 1);
  const step = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100].find((size) => size >= rough) ?? 100;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let index = 0; start + index * step <= end + step / 1000; index++)
    ticks.push(Math.round((start + index * step) * 100) / 100);
  return ticks;
}

/**
 * "72.4 kg" (metric, default) or "159.6 lb" (imperial). The stored value stays
 * in kilograms; conversion happens here only.
 */
export function formatKg(
  value: number,
  settings?: ProductDisplaySettings | null,
  locale: string = settings?.locale ?? "en-US",
): string {
  if (settings?.units === "imperial") {
    const lb = formatProductNumber(kgToLb(value), settings.locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${lb} lb`;
  }
  return `${oneDecimal(value, locale)} kg`;
}

/** "72.4" in English, "72,4" in Portuguese. */
function oneDecimal(value: number, locale: string): string {
  return value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/**
 * "−0.6 kg" / "+0.3 kg" / "No change" (metric, default), or the same shape in
 * pounds. Sign and magnitude are taken in the displayed unit; a value that
 * rounds to zero stays "No change" with no negative zero.
 */
export function formatKgDelta(
  i18n: I18n,
  value: number,
  settings?: ProductDisplaySettings | null,
): string {
  const imperial = settings?.units === "imperial";
  const display = imperial ? kgToLb(value) : value;
  const rounded = Math.round(display * 10) / 10;
  if (rounded === 0) return i18n._(msg`No change`);
  const magnitude = oneDecimal(Math.abs(rounded), settings?.locale ?? i18n.locale);
  return `${rounded > 0 ? "+" : "−"}${magnitude} ${imperial ? "lb" : "kg"}`;
}

const SOURCE_LABELS: Record<string, MessageDescriptor> = {
  auto: msg({ message: "Synced", context: "weight source" }),
  manual: msg({ message: "Manual", context: "weight source" }),
  override: msg({ message: "Override", context: "weight source" }),
};

export function weightSourceLabel(source: string): MessageDescriptor {
  return SOURCE_LABELS[source] ?? msg({ message: "Other", context: "weight source" });
}
