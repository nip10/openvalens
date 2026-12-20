import type { I18n, MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

/**
 * Common lab markers a member can add before their first result (#642).
 *
 * Each entry is a marker code (without `blood_marker_`), its name, and the
 * units labs print it in, most common first. The member picks the unit their
 * own report uses; the value is stored in that unit and never converted
 * (display conversion stays with `clinical-units.ts`). Codes match the panel
 * grouping in `labs.ts`, so a marker added here lands in its panel.
 *
 * Names are translated; codes and units never are.
 */
export type LabMarkerCatalogEntry = {
  code: string;
  name: MessageDescriptor;
  units: readonly [string, ...string[]];
};

const MOLAR_OR_MASS = ["mg/dL", "mmol/L"] as const;

export const LAB_MARKER_CATALOG: readonly LabMarkerCatalogEntry[] = [
  // Lipids
  {
    code: "total_cholesterol",
    name: msg({ message: "Total cholesterol", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "ldl",
    name: msg({ message: "LDL cholesterol", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "hdl",
    name: msg({ message: "HDL cholesterol", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "non_hdl",
    name: msg({ message: "Non-HDL cholesterol", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "triglycerides",
    name: msg({ message: "Triglycerides", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "apob",
    name: msg({ message: "Apolipoprotein B (ApoB)", context: "lab marker" }),
    units: ["mg/dL", "g/L"],
  },
  {
    code: "lipoprotein_a",
    name: msg({ message: "Lipoprotein(a)", context: "lab marker" }),
    units: ["nmol/L", "mg/dL"],
  },
  // Metabolic, kidney and liver
  {
    code: "glucose",
    name: msg({ message: "Glucose", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "hba1c",
    name: msg({ message: "HbA1c", context: "lab marker" }),
    units: ["%", "mmol/mol"],
  },
  {
    code: "insulin",
    name: msg({ message: "Insulin", context: "lab marker" }),
    units: ["µU/mL", "mU/L", "pmol/L"],
  },
  {
    code: "creatinine",
    name: msg({ message: "Creatinine", context: "lab marker" }),
    units: ["mg/dL", "µmol/L"],
  },
  {
    code: "egfr",
    name: msg({ message: "eGFR", context: "lab marker" }),
    units: ["mL/min/1.73 m²"],
  },
  {
    code: "urea",
    name: msg({ message: "Urea", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  {
    code: "uric_acid",
    name: msg({ message: "Uric acid", context: "lab marker" }),
    units: ["mg/dL", "µmol/L"],
  },
  { code: "alt", name: msg({ message: "ALT", context: "lab marker" }), units: ["U/L"] },
  { code: "ast", name: msg({ message: "AST", context: "lab marker" }), units: ["U/L"] },
  { code: "ggt", name: msg({ message: "GGT", context: "lab marker" }), units: ["U/L"] },
  {
    code: "alp",
    name: msg({ message: "Alkaline phosphatase", context: "lab marker" }),
    units: ["U/L"],
  },
  {
    code: "bilirubin",
    name: msg({ message: "Total bilirubin", context: "lab marker" }),
    units: ["mg/dL", "µmol/L"],
  },
  {
    code: "albumin",
    name: msg({ message: "Albumin", context: "lab marker" }),
    units: ["g/dL", "g/L"],
  },
  {
    code: "sodium",
    name: msg({ message: "Sodium", context: "lab marker" }),
    units: ["mmol/L", "mEq/L"],
  },
  {
    code: "potassium",
    name: msg({ message: "Potassium", context: "lab marker" }),
    units: ["mmol/L", "mEq/L"],
  },
  {
    code: "calcium",
    name: msg({ message: "Calcium", context: "lab marker" }),
    units: MOLAR_OR_MASS,
  },
  // Blood count and iron
  {
    code: "hemoglobin",
    name: msg({ message: "Haemoglobin", context: "lab marker" }),
    units: ["g/dL", "g/L"],
  },
  {
    code: "hematocrit",
    name: msg({ message: "Haematocrit", context: "lab marker" }),
    units: ["%", "L/L"],
  },
  {
    code: "rbc",
    name: msg({ message: "Red blood cells", context: "lab marker" }),
    units: ["×10¹²/L", "×10⁶/µL"],
  },
  {
    code: "wbc",
    name: msg({ message: "White blood cells", context: "lab marker" }),
    units: ["×10⁹/L", "×10³/µL"],
  },
  {
    code: "platelets",
    name: msg({ message: "Platelets", context: "lab marker" }),
    units: ["×10⁹/L", "×10³/µL"],
  },
  { code: "mcv", name: msg({ message: "MCV", context: "lab marker" }), units: ["fL"] },
  {
    code: "ferritin",
    name: msg({ message: "Ferritin", context: "lab marker" }),
    units: ["ng/mL", "µg/L"],
  },
  {
    code: "iron",
    name: msg({ message: "Iron", context: "lab marker" }),
    units: ["µg/dL", "µmol/L"],
  },
  {
    code: "transferrin",
    name: msg({ message: "Transferrin", context: "lab marker" }),
    units: ["mg/dL", "g/L"],
  },
  {
    code: "transferrin_saturation",
    name: msg({ message: "Transferrin saturation", context: "lab marker" }),
    units: ["%"],
  },
  // Thyroid
  { code: "tsh", name: msg({ message: "TSH", context: "lab marker" }), units: ["mIU/L", "µIU/mL"] },
  {
    code: "free_t4",
    name: msg({ message: "Free T4", context: "lab marker" }),
    units: ["ng/dL", "pmol/L"],
  },
  {
    code: "free_t3",
    name: msg({ message: "Free T3", context: "lab marker" }),
    units: ["pg/mL", "pmol/L"],
  },
  // Vitamins
  {
    code: "vitamin_d",
    name: msg({ message: "Vitamin D (25-OH)", context: "lab marker" }),
    units: ["ng/mL", "nmol/L"],
  },
  {
    code: "vitamin_b12",
    name: msg({ message: "Vitamin B12", context: "lab marker" }),
    units: ["pg/mL", "pmol/L"],
  },
  {
    code: "folate",
    name: msg({ message: "Folate", context: "lab marker" }),
    units: ["ng/mL", "nmol/L"],
  },
  // Inflammation
  { code: "hs_crp", name: msg({ message: "hs-CRP", context: "lab marker" }), units: ["mg/L"] },
  {
    code: "crp",
    name: msg({ message: "C-reactive protein (CRP)", context: "lab marker" }),
    units: ["mg/L", "mg/dL"],
  },
  {
    code: "esr",
    name: msg({ message: "ESR", context: "lab marker" }),
    units: ["mm/h"],
  },
  // Other
  {
    code: "testosterone",
    name: msg({ message: "Total testosterone", context: "lab marker" }),
    units: ["ng/dL", "nmol/L", "ng/mL"],
  },
  {
    code: "psa",
    name: msg({ message: "PSA", context: "lab marker" }),
    units: ["ng/mL"],
  },
];

const BY_CODE: ReadonlyMap<string, LabMarkerCatalogEntry> = new Map(
  LAB_MARKER_CATALOG.map((entry) => [entry.code, entry]),
);

function bareCode(code: string): string {
  return code.replace(/^blood_marker_/, "").toLowerCase();
}

/** The catalog entry for a marker code (with or without `blood_marker_`). */
export function labMarkerCatalogEntry(code: string): LabMarkerCatalogEntry | undefined {
  return BY_CODE.get(bareCode(code));
}

/**
 * A marker's name in the member's language: the catalog's translated name
 * for a catalog marker, otherwise the name stored with the marker.
 */
export function labMarkerName(i18n: I18n, marker: { code: string; displayName: string }): string {
  const entry = labMarkerCatalogEntry(marker.code);
  return entry ? i18n._(entry.name) : marker.displayName;
}

/** Longest marker name and unit a member can type for a marker of their own. */
export const CUSTOM_LAB_MARKER_LIMITS = { name: 60, unit: 24 } as const;

/**
 * The code for a marker the member names themselves: lower case, accents
 * dropped, anything else joined by underscores. `null` when nothing usable
 * is left (a name in a non-Latin script, or only punctuation).
 */
export function customLabMarkerCode(name: string): string | null {
  const slug = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60)
    .replace(/_+$/, "");
  return slug.length > 0 ? slug : null;
}

/**
 * The catalog marker a name refers to (#659): its code, or its name in any of
 * `i18ns`, compared as {@link customLabMarkerCode} slugs, so "Vitamin D",
 * "Glicose" and "LDL cholesterol" find `vitamin_d`, `glucose` and `ldl`.
 */
export function catalogLabMarkerFor(
  name: string,
  i18ns: readonly I18n[],
): LabMarkerCatalogEntry | undefined {
  const slug = customLabMarkerCode(name);
  if (!slug) return undefined;
  const byCode = BY_CODE.get(slug);
  if (byCode) return byCode;
  return LAB_MARKER_CATALOG.find((entry) =>
    i18ns.some((i18n) => customLabMarkerCode(i18n._(entry.name)) === slug),
  );
}
