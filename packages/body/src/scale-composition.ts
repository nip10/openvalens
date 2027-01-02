import {
  computeBodyComposition,
  type BodyComposition,
  type BodyCompositionInput,
} from "./body-composition-calculator";

type Percentages = {
  bodyFatPercent: number | null;
  bodyWaterPercent: number | null;
};

export type ScaleComposition = {
  version: 1;
  scale: Percentages | null;
  openValens: BodyComposition | null;
  method: "single_frequency_v1";
  unavailable: "no_whole_body_input" | "missing_profile" | "invalid_input" | null;
  selected: Record<keyof Percentages, "scale" | "openValens" | null>;
};

function percentage(value: unknown): number | null {
  return typeof value === "number" && value > 0 && value < 100 ? value : null;
}

function percentages(input: Partial<Percentages> | undefined): Percentages | null {
  const bodyFatPercent = percentage(input?.bodyFatPercent);
  const bodyWaterPercent = percentage(input?.bodyWaterPercent);
  return bodyFatPercent === null && bodyWaterPercent === null
    ? null
    : { bodyFatPercent, bodyWaterPercent };
}

/**
 * Only a verified, profile-matched decoder can supply scale percentages.
 * Single-frequency whole-body resistance is a separate input. Segments
 * and multi-frequency arrays are deliberately outside this interface.
 */
export function resolveScaleComposition(input: {
  weightKg: number;
  wholeBodyImpedanceOhm?: number;
  profile?: Omit<BodyCompositionInput, "weightKg" | "impedanceOhm">;
  scale?: Partial<Percentages>;
}): ScaleComposition | null {
  const { weightKg, wholeBodyImpedanceOhm: impedanceOhm, profile } = input;
  const scale = percentages(input.scale);
  const openValens =
    profile &&
    impedanceOhm !== undefined &&
    [impedanceOhm, weightKg, profile.ageYears, profile.heightCm].every(Number.isFinite)
      ? computeBodyComposition({ ...profile, weightKg, impedanceOhm })
      : null;
  if (!scale && !openValens) return null;
  const select = (key: keyof Percentages) =>
    scale?.[key] != null ? "scale" : openValens ? "openValens" : null;
  return {
    version: 1,
    scale,
    openValens,
    method: "single_frequency_v1",
    unavailable: openValens
      ? null
      : impedanceOhm === undefined
        ? "no_whole_body_input"
        : !profile
          ? "missing_profile"
          : "invalid_input",
    selected: {
      bodyFatPercent: select("bodyFatPercent"),
      bodyWaterPercent: select("bodyWaterPercent"),
    },
  };
}

/** Only the two displayable percentages per method leave the metadata envelope. */
export function readScaleEstimates(metadata: unknown, source = "smart_scale") {
  if (
    !metadata ||
    typeof metadata !== "object" ||
    !("version" in metadata) ||
    metadata.version !== 1
  )
    return;
  const read = (value: unknown) =>
    value && typeof value === "object"
      ? percentages({
          bodyFatPercent: "bodyFatPercent" in value ? percentage(value.bodyFatPercent) : null,
          bodyWaterPercent: "bodyWaterPercent" in value ? percentage(value.bodyWaterPercent) : null,
        })
      : null;
  if (source === "ble_scale_sync") {
    const bleScaleSync = read("bleScaleSync" in metadata ? metadata.bleScaleSync : null);
    return bleScaleSync ? { scale: null, openValens: null, bleScaleSync } : undefined;
  }
  if (source !== "smart_scale") return;
  const scale = read("scale" in metadata ? metadata.scale : null);
  const openValens = read("openValens" in metadata ? metadata.openValens : null);
  if (scale || openValens) return { scale, openValens };
}
