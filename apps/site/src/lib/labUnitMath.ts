/**
 * The arithmetic of the lab unit converters (#618): every unit of a marker is
 * a straight line from the marker's base unit, so one function converts any
 * pair, and the same numbers serve the static tables (`labUnits.ts`) and the
 * calculator island (`LabUnitConverter.tsx`).
 *
 * Kept apart from the page copy so the island's bundle holds only this file.
 * Plain TypeScript: no DOM, no Astro.
 */

/** `y = scale × x + offset`. */
export type Line = { scale: number; offset?: number };

/** A unit of one marker: how to reach it from the marker's base unit, and back. */
export type UnitSpec = {
  /** The unit as written, such as `mg/dL` or `nmol/L`. */
  label: string;
  /** Base unit → this unit. The base unit itself is `{ scale: 1 }`. */
  fromBase: Line;
  /**
   * This unit → base unit. For a plain factor it is the inverse of `fromBase`;
   * HbA1c's master equation is published in both directions, and each
   * direction uses its own published line.
   */
  toBase: Line;
  /** Decimal places a result in this unit is shown with. */
  decimals: number;
  /** Fewest decimal places shown; zeros past it are dropped (µg: `25`, `1.25`). */
  minDecimals?: number;
};

/** A value computed from the base unit and shown, never typed (HbA1c's estimated average glucose). */
export type DerivedSpec = {
  label: string;
  fromBase: Line;
  decimals: number;
  minDecimals?: number;
};

export function applyLine(line: Line, value: number): number {
  return line.scale * value + (line.offset ?? 0);
}

/** A unit whose value is `factor` times the base unit's (`nmol/L` = 2.496 × `ng/mL`). */
export function factorUnit(
  label: string,
  factor: number,
  decimals: number,
  minDecimals?: number,
): UnitSpec {
  return {
    label,
    fromBase: { scale: factor },
    toBase: { scale: 1 / factor },
    decimals,
    ...(minDecimals !== undefined && { minDecimals }),
  };
}

/** The base unit itself. */
export function baseUnit(label: string, decimals: number, minDecimals?: number): UnitSpec {
  return factorUnit(label, 1, decimals, minDecimals);
}

/** `value` in unit `from`, in unit `to`. */
export function convert(value: number, from: UnitSpec, to: UnitSpec): number {
  if (from === to) return value;
  return applyLine(to.fromBase, applyLine(from.toBase, value));
}

/** Rounds to `decimals` places, half away from zero, without binary surprises (1.005 → 1.01). */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const scaled = Math.abs(value) * factor;
  const rounded = Math.round(Number(scaled.toPrecision(12))) / factor;
  return Math.sign(value) * rounded;
}

/**
 * A number as the page's language writes it, rounded to `decimals` places and
 * showing at least `minDecimals`: `74.9` in English, `74,9` in pt-PT. Grouping
 * follows the language (`1,000`; pt-PT groups from 10 000 only) unless
 * `grouping` is false, as in an input.
 */
export function formatValue(
  value: number,
  decimals: number,
  intl: string,
  grouping = true,
  minDecimals = decimals,
): string {
  return new Intl.NumberFormat(intl, {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: decimals,
    // `true` would mean "always" and group 1000 in pt-PT too; the default follows the language.
    ...(!grouping && { useGrouping: false }),
  }).format(roundTo(value, decimals));
}

/**
 * What someone typed, as a number: `74,9` and `74.9` both work, and spaces
 * and thousands separators are ignored (`1 000`, and `1,000` in English).
 * Undefined when it is not a number.
 */
export function parseValue(text: string, intl: string): number | undefined {
  let cleaned = text.replace(/[\s  ]/g, "");
  if (!cleaned) return undefined;
  const commas = cleaned.split(",").length - 1;
  const dots = cleaned.split(".").length - 1;
  const groupsOfThree = (separator: string) =>
    new RegExp(`^-?\\d{1,3}(\\${separator}\\d{3})+$`).test(cleaned);
  if (commas > 0 && dots > 0) {
    // Both: the last one is the decimal separator.
    const decimal = cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".") ? "," : ".";
    const group = decimal === "," ? "." : ",";
    cleaned = cleaned.replaceAll(group, "").replace(decimal, ".");
  } else if (commas > 0) {
    // `1,000` is a thousand in English; anywhere else a comma is the decimal separator.
    const english = intl.startsWith("en");
    cleaned =
      commas > 1 || (english && groupsOfThree(","))
        ? cleaned.replaceAll(",", "")
        : cleaned.replace(",", ".");
  } else if (dots > 1) {
    // `1.000.000`. A single dot is always the decimal point: `0.900` is not 900.
    cleaned = cleaned.replaceAll(".", "");
  }
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
}
