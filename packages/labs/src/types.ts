/**
 * Labs — public type surface.
 *
 * Labs come from `metric_sample` rows whose canonical code starts with
 * ``blood_marker_`` (e.g. `blood_marker_glucose`, `blood_marker_hba1c`).
 * Each tenant defines its own marker rows in `metric_definition` with the
 * display name and unit; the canonical wildcard `blood_marker` carries
 * "varies" as the unit so each marker is responsible for its own.
 */

export type LabMarkerLatest = {
  code: string;
  displayName: string;
  unit: string | null;
  latestValue: number | null;
  latestSampledAt: string | null;
  sampleCount: number;
  /** Small series for a sparkline, oldest first. */
  recentValues: { sampledAt: string; value: number }[];
  /**
   * The reference range the lab printed with the latest reading, as stored
   * on that sample. `null` when none was recorded. Never a population range.
   */
  referenceRange: LabReferenceRange | null;
};

/**
 * A lab's own reference range for one result, exactly as recorded with it
 * (same fields as `blood_marker.ref_range_*`). `unit` is the unit the range
 * is expressed in: the reading's unit.
 */
export type LabReferenceRange = {
  low: number | null;
  high: number | null;
  text: string | null;
  unit: string | null;
};

/** One reading in a marker's history. */
export type LabHistoryReading = {
  /** The `metric_sample` id, for editing the reading's range. */
  id: number;
  sampledAt: string;
  value: number;
  referenceRange: LabReferenceRange | null;
  /**
   * The viewer may change this reading's range (#640): they saved it themselves,
   * by hand or by confirming an AI app's result.
   */
  editable: boolean;
};

/** One lab marker with every reading on file, for its history view. */
export type LabMarkerHistory = {
  code: string;
  displayName: string;
  unit: string | null;
  /** Oldest first. Each reading keeps the range the lab printed with it. */
  readings: LabHistoryReading[];
  /** True when there were more readings than the limit; the oldest are left out. */
  truncated: boolean;
};

/**
 * One lab reading as the Labs screen lists it, for exports (#643): every
 * non-superseded numeric `blood_marker_*` sample, with the unit it is in and
 * the lab's own range when one was stored with it.
 */
export type LabReading = {
  code: string;
  displayName: string;
  sampledAt: string;
  value: number;
  unit: string | null;
  referenceRange: LabReferenceRange | null;
};
