/**
 * The lab unit converters (#618): one entry per marker, holding everything a
 * converter page states that is not prose: its units and conversion lines,
 * the values its tables list, the sources of its factor and of the units
 * labs use, and the day the factors were last checked against them. The
 * pages' words, in English and pt-PT, are `src/i18n/<locale>/lab-units.ts`,
 * keyed by the same ids.
 *
 * Every factor is the one its sources state, or follows from the molar mass
 * PubChem gives; `labUnits.test.ts` checks the values the sources print, and
 * the round trips.
 */
import {
  applyLine,
  baseUnit,
  type DerivedSpec,
  factorUnit,
  type Line,
  type UnitSpec,
} from "./labUnitMath";
import type { Locale } from "./site";

export const LAB_MARKER_IDS = [
  "glucose",
  "cholesterol",
  "triglycerides",
  "hba1c",
  "vitamin-d",
  "vitamin-d-dose",
  "vitamin-b12",
  "ferritin",
  "creatinine",
  "uric-acid",
  "testosterone",
  "estradiol",
] as const;
export type LabMarkerId = (typeof LAB_MARKER_IDS)[number];

/** Where a factor or a unit comes from: a guideline, a reference lab or a chemical database. */
export type LabSource = {
  title: string;
  publisher: string;
  url: string;
  /** The language the source is written in, so a page can say when it differs. */
  lang: Locale;
};

/** A column of a table: one of the marker's units, by index, or one of its derived values. */
export type LabColumn = number | { derived: number };

/** A table of common values: the values in one unit, converted into the other columns. */
export type LabTable = { from: number; to: readonly LabColumn[]; values: readonly number[] };

export type LabMarker = {
  id: LabMarkerId;
  /** The URL segment: `/tools/lab-units/<slug>`, and the same under `/pt`. */
  slug: string;
  /** A blood test result, or a supplement dose (vitamin D in IU and µg). */
  kind: "blood" | "dose";
  /** The units, the first being the base; labels in the page's language. */
  units: (locale: Locale) => UnitSpec[];
  derived?: (locale: Locale) => DerivedSpec[];
  /** The value the calculator starts with, in the first unit. */
  example: number;
  tables: readonly LabTable[];
  /** At least two for a blood marker: the factor's source and the units labs use. */
  sources: readonly LabSource[];
  /** `YYYY-MM-DD`: when the factors were last checked against the sources. */
  checked: string;
};

/** The day the factors below were checked against their sources. */
export const FACTORS_CHECKED = "2026-12-19";

/** A unit label as the page's language writes it: IU is "UI" in Portuguese. */
const iu = (locale: Locale) => (locale === "pt" ? "UI" : "IU");

// The factors, as their sources state them.

/** mg/dL per mmol/L: glucose, C6H12O6, 180.16 g/mol (PubChem); Labcorp rounds to 18.02. */
export const GLUCOSE_MG_DL_PER_MMOL_L = 18.016;
/** mg/dL per mmol/L: cholesterol, C27H46O, 386.7 g/mol; Merck's × 0.02586 the other way. */
export const CHOLESTEROL_MG_DL_PER_MMOL_L = 38.67;
/** mmol/L per mg/dL: triglycerides (NIDDK, Labcorp, Merck); triolein is 885.4 g/mol. */
export const TRIGLYCERIDES_MMOL_L_PER_MG_DL = 0.0113;
/** nmol/L per ng/mL: total 25-hydroxyvitamin D (CDC NHANES: 2.4959; Merck: 2.496). */
export const VITAMIN_D_NMOL_L_PER_NG_ML = 2.496;
/** The same for 25-hydroxyvitamin D2 alone (CDC NHANES), for the page's note. */
export const VITAMIN_D2_NMOL_L_PER_NG_ML = 2.4233;
/** IU per µg of vitamin D (NHS; FDA). */
export const VITAMIN_D_IU_PER_UG = 40;
/** pmol/L per pg/mL: cyanocobalamin, 1355.4 g/mol (Labcorp: 738 per ng/mL; Merck: 0.7373). */
export const B12_PMOL_L_PER_PG_ML = 0.738;
/** pmol/L per ng/mL of ferritin (Merck), for the page's note: labs report ng/mL or µg/L. */
export const FERRITIN_PMOL_L_PER_NG_ML = 2.247;
/** µmol/L per mg/dL: creatinine, 113.12 g/mol (NIDDK; KDIGO). */
export const CREATININE_UMOL_L_PER_MG_DL = 88.4;
/** µmol/L per mg/dL: uric acid, 168.11 g/mol (PubChem); Merck rounds to 59.5. */
export const URIC_ACID_UMOL_L_PER_MG_DL = 59.48;
/** ng/dL per nmol/L: testosterone, 288.4 g/mol (PubChem); × 0.0347 the other way (Labcorp). */
export const TESTOSTERONE_NG_DL_PER_NMOL_L = 28.84;
/** pmol/L per pg/mL: estradiol, 272.4 g/mol (PubChem; Merck: 3.671). */
export const ESTRADIOL_PMOL_L_PER_PG_ML = 3.671;

/** The IFCC–NGSP master equation, both ways (NGSP). */
export const HBA1C_IFCC_FROM_NGSP: Line = { scale: 10.93, offset: -23.5 };
export const HBA1C_NGSP_FROM_IFCC: Line = { scale: 0.09148, offset: 2.152 };
/** ADAG: estimated average glucose from HbA1c in % (Nathan et al. 2008), in mg/dL and mmol/L. */
export const EAG_MG_DL_FROM_A1C: Line = { scale: 28.7, offset: -46.7 };
export const EAG_MMOL_L_FROM_A1C: Line = { scale: 1.5944, offset: -2.594 };

const source = (title: string, publisher: string, url: string, lang: Locale = "en") => ({
  title,
  publisher,
  url,
  lang,
});

const pubchem = (cid: number, name: string) =>
  source(
    name,
    "PubChem, US National Library of Medicine",
    `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`,
  );

const LABCORP = source(
  "SI unit conversion table for lab results",
  "Labcorp",
  "https://www.labcorp.com/resource/si-unit-conversion-table",
);
const MERCK = source(
  "SI unit to conventional unit conversions: chemistry and endocrine tests",
  "Merck Manual, Professional Version",
  "https://www.merckmanuals.com/medical-calculators/SI_Chem_SI-en.htm",
);
const NIDDK_CONVERSIONS = source(
  "Diabetes in America, 3rd edition: Appendix 1, Conversions",
  "NIDDK",
  "https://www.niddk.nih.gov/-/media/Files/Strategic-Plans/Diabetes-in-America-3rd-Edition/DIA_Conversions.pdf",
);
/** The national catalogue of lab tests, with the unit each one is reported in. */
const CPAL = source(
  "Catálogo Português de Análises de Laboratório (CPAL), versão 1.2",
  "Ministério da Saúde",
  "https://www.ctc.min-saude.pt/wp-content/uploads/2018/06/CPAL_v1.2_Convencionados_20180529.pdf",
  "pt",
);
const DGS_DIABETES = source(
  "Norma 002/2011: diabetes mellitus",
  "Direção-Geral da Saúde",
  "https://germanodesousa.com/media/filer_public/cf/c4/cfc47787-cce2-4bf4-b97e-92fc9d616713/germano-de-sousa-norma-dgs-diagnostico-e-classificacao-da-diabetes-mellitus.pdf",
  "pt",
);
const DGS_LIPIDS = source(
  "Norma 066/2011: prescrição de exames laboratoriais para avaliação de dislipidemias",
  "Direção-Geral da Saúde",
  "https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf",
  "pt",
);
const DGS_VITAMIN_D = source(
  "Norma 004/2019: vitamina D",
  "Direção-Geral da Saúde",
  "https://www.dgs.pt/directrizes-da-dgs/normas-e-circulares-normativas/norma-n-0042019-de-14082019-pdf.aspx",
  "pt",
);
const ouh = (test: string, title: string) =>
  source(
    title,
    "Oxford University Hospitals NHS Foundation Trust",
    `https://www.ouh.nhs.uk/biochemistry/tests/tests-catalogue/${test}/`,
  );
const cuh = (page: string, title: string) =>
  source(
    title,
    "Cambridge University Hospitals NHS Foundation Trust",
    `https://www.cuh.nhs.uk/our-services/pathology/pathology-tests/pathology-tests-a-to-z/biochemistry-tests/${page}/`,
  );

export const LAB_MARKERS: readonly LabMarker[] = [
  {
    id: "glucose",
    slug: "glucose",
    kind: "blood",
    units: () => [baseUnit("mg/dL", 0), factorUnit("mmol/L", 1 / GLUCOSE_MG_DL_PER_MMOL_L, 1)],
    example: 100,
    tables: [
      { from: 0, to: [1], values: [70, 80, 90, 100, 110, 126, 140, 160, 180, 200, 250, 300] },
      { from: 1, to: [0], values: [3.9, 4.5, 5, 5.5, 6, 7, 8, 9, 10, 11.1, 13.9, 16.7] },
    ],
    sources: [
      pubchem(5793, "D-Glucose (C6H12O6)"),
      LABCORP,
      NIDDK_CONVERSIONS,
      DGS_DIABETES,
      CPAL,
      cuh("blood-test-d-k", "Biochemistry tests D–K: glucose"),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "cholesterol",
    slug: "cholesterol",
    kind: "blood",
    units: () => [baseUnit("mg/dL", 0), factorUnit("mmol/L", 1 / CHOLESTEROL_MG_DL_PER_MMOL_L, 2)],
    example: 130,
    tables: [
      { from: 0, to: [1], values: [40, 50, 60, 70, 100, 130, 160, 190, 200, 240, 280] },
      { from: 1, to: [0], values: [1, 1.2, 1.5, 1.8, 2.6, 3, 3.4, 4.1, 5, 5.2, 6.2, 7] },
    ],
    sources: [
      pubchem(5997, "Cholesterol (C27H46O)"),
      MERCK,
      NIDDK_CONVERSIONS,
      DGS_LIPIDS,
      CPAL,
      source(
        "Cholesterol levels",
        "NHS",
        "https://www.nhs.uk/conditions/high-cholesterol/cholesterol-levels/",
      ),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "triglycerides",
    slug: "triglycerides",
    kind: "blood",
    units: () => [baseUnit("mg/dL", 0), factorUnit("mmol/L", TRIGLYCERIDES_MMOL_L_PER_MG_DL, 2)],
    example: 150,
    tables: [
      { from: 0, to: [1], values: [50, 75, 100, 150, 175, 200, 250, 300, 400, 500, 1000] },
      { from: 1, to: [0], values: [0.5, 1, 1.5, 1.7, 2, 2.3, 3, 4, 5, 5.6, 10] },
    ],
    sources: [
      NIDDK_CONVERSIONS,
      LABCORP,
      MERCK,
      pubchem(5497163, "Triolein (C57H104O6)"),
      DGS_LIPIDS,
      CPAL,
      cuh("blood-test-r-z", "Biochemistry tests R–Z: triglycerides"),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "hba1c",
    slug: "hba1c",
    kind: "blood",
    units: () => [
      baseUnit("%", 1),
      {
        label: "mmol/mol",
        fromBase: HBA1C_IFCC_FROM_NGSP,
        toBase: HBA1C_NGSP_FROM_IFCC,
        decimals: 0,
      },
    ],
    derived: () => [
      { label: "mg/dL", fromBase: EAG_MG_DL_FROM_A1C, decimals: 0 },
      { label: "mmol/L", fromBase: EAG_MMOL_L_FROM_A1C, decimals: 1 },
    ],
    example: 7,
    tables: [
      { from: 0, to: [1], values: [5, 5.5, 5.7, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10, 11, 12] },
      { from: 1, to: [0], values: [31, 37, 39, 42, 48, 53, 58, 64, 69, 75, 86, 97, 108] },
      {
        from: 0,
        to: [{ derived: 0 }, { derived: 1 }],
        values: [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10, 11, 12],
      },
    ],
    sources: [
      source("IFCC standardization of HbA1c", "NGSP", "https://ngsp.org/ifccngsp.asp"),
      source(
        "Translating the A1C assay into estimated average glucose values (Nathan et al., Diabetes Care, 2008)",
        "PubMed Central",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC2742903/",
      ),
      source(
        "eAG/A1C conversion calculator",
        "American Diabetes Association",
        "https://professional.diabetes.org/glucose_calc",
      ),
      source("HbA1c and eAG", "NGSP", "https://ngsp.org/A1ceAG.asp"),
      source(
        "Norma 033/2011: prescrição e determinação da hemoglobina glicada A1c",
        "Direção-Geral da Saúde",
        "https://mail.ordemdosmedicos.pt/files/pdfs/ccvL-Hemoglobina_glicada_33_2011.pdf",
        "pt",
      ),
      source(
        "What is HbA1c?",
        "Diabetes UK",
        "https://www.diabetes.org.uk/about-diabetes/looking-after-diabetes/hba1c",
      ),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "vitamin-d",
    slug: "vitamin-d",
    kind: "blood",
    units: () => [baseUnit("ng/mL", 1), factorUnit("nmol/L", VITAMIN_D_NMOL_L_PER_NG_ML, 1)],
    example: 30,
    tables: [
      { from: 0, to: [1], values: [10, 12, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100, 150] },
      { from: 1, to: [0], values: [25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 375] },
    ],
    sources: [
      source(
        "Analytical note for 25-hydroxyvitamin D data analysis",
        "CDC, National Health and Nutrition Examination Survey",
        "https://wwwn.cdc.gov/Nchs/Nhanes/VitaminD/AnalyticalNote.aspx",
      ),
      MERCK,
      source(
        "25-hydroxy vitamin D test",
        "MedlinePlus, US National Library of Medicine",
        "https://medlineplus.gov/ency/article/003569.htm",
      ),
      DGS_VITAMIN_D,
      CPAL,
      source(
        "25-hydroxyvitamin D",
        "Gloucestershire Hospitals NHS Foundation Trust",
        "https://www.gloshospitals.nhs.uk/our-services/services-we-offer/pathology/tests-and-investigations/25-hydroxyvitamin-d/",
      ),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "vitamin-d-dose",
    slug: "vitamin-d-iu",
    kind: "dose",
    units: (locale) => [baseUnit("µg", 2, 0), factorUnit(iu(locale), VITAMIN_D_IU_PER_UG, 0)],
    example: 25,
    tables: [
      { from: 1, to: [0], values: [200, 400, 600, 800, 1000, 2000, 4000, 5000, 10000, 50000] },
      { from: 0, to: [1], values: [5, 10, 15, 20, 25, 50, 100, 125, 250, 1250] },
    ],
    sources: [
      source("Vitamin D", "NHS", "https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/"),
      source(
        "Converting units of measure for folate, niacin, and vitamins A, D, and E on the Nutrition and Supplement Facts labels: guidance for industry",
        "US Food and Drug Administration",
        "https://www.fda.gov/media/129863/download",
      ),
      DGS_VITAMIN_D,
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "vitamin-b12",
    slug: "vitamin-b12",
    kind: "blood",
    units: () => [baseUnit("pg/mL", 0), factorUnit("pmol/L", B12_PMOL_L_PER_PG_ML, 0)],
    example: 300,
    tables: [
      { from: 0, to: [1], values: [150, 200, 250, 300, 400, 500, 600, 800, 900, 1000, 1500, 2000] },
      { from: 1, to: [0], values: [100, 150, 200, 250, 300, 400, 500, 600, 700, 1000] },
    ],
    sources: [
      LABCORP,
      MERCK,
      pubchem(5311498, "Cyanocobalamin (vitamin B12)"),
      source(
        "Vitamin B12 level",
        "MedlinePlus, US National Library of Medicine",
        "https://medlineplus.gov/ency/article/003705.htm",
      ),
      CPAL,
      ouh("vitamin-b12", "Vitamin B12"),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "ferritin",
    slug: "ferritin",
    kind: "blood",
    units: () => [baseUnit("ng/mL", 0), factorUnit("µg/L", 1, 0)],
    example: 50,
    tables: [{ from: 0, to: [1], values: [10, 15, 20, 30, 50, 100, 150, 200, 300, 500, 1000] }],
    sources: [LABCORP, MERCK, CPAL, ouh("ferritin", "Ferritin")],
    checked: FACTORS_CHECKED,
  },
  {
    id: "creatinine",
    slug: "creatinine",
    kind: "blood",
    units: () => [baseUnit("mg/dL", 2), factorUnit("µmol/L", CREATININE_UMOL_L_PER_MG_DL, 0)],
    example: 1,
    tables: [
      { from: 0, to: [1], values: [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5, 2, 3] },
      { from: 1, to: [0], values: [45, 53, 60, 70, 80, 90, 100, 110, 120, 150, 200, 300] },
    ],
    sources: [
      source(
        "eGFR equations for adults",
        "NIDDK",
        "https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults",
      ),
      source(
        "KDIGO clinical practice guideline for acute kidney injury, section 2: AKI definition",
        "Kidney International Supplements (PubMed Central)",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4089595/",
      ),
      pubchem(588, "Creatinine (C4H7N3O)"),
      CPAL,
      ouh("creatinine", "Creatinine"),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "uric-acid",
    slug: "uric-acid",
    kind: "blood",
    units: () => [baseUnit("mg/dL", 1), factorUnit("µmol/L", URIC_ACID_UMOL_L_PER_MG_DL, 0)],
    example: 6,
    tables: [
      { from: 0, to: [1], values: [2, 3, 4, 5, 6, 6.8, 7, 8, 9, 10] },
      { from: 1, to: [0], values: [150, 200, 250, 300, 360, 400, 420, 480, 500, 600] },
    ],
    sources: [
      pubchem(1175, "Uric acid (C5H4N4O3)"),
      MERCK,
      CPAL,
      ouh("uric-acid", "Uric acid (urate)"),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "testosterone",
    slug: "testosterone",
    kind: "blood",
    units: () => [
      baseUnit("ng/dL", 0),
      factorUnit("nmol/L", 1 / TESTOSTERONE_NG_DL_PER_NMOL_L, 1),
      factorUnit("ng/mL", 0.01, 2),
    ],
    example: 500,
    tables: [
      { from: 0, to: [1, 2], values: [15, 30, 50, 100, 200, 300, 400, 500, 600, 800, 1000] },
      { from: 1, to: [0, 2], values: [0.5, 1, 2, 5, 8, 10, 12, 15, 20, 25, 30, 35] },
      { from: 2, to: [0, 1], values: [0.1, 0.5, 1, 2, 3, 3.5, 4, 5, 6, 8, 10] },
    ],
    sources: [
      LABCORP,
      MERCK,
      pubchem(6013, "Testosterone (C19H28O2)"),
      source(
        "Testosterone",
        "MedlinePlus, US National Library of Medicine",
        "https://medlineplus.gov/ency/article/003707.htm",
      ),
      CPAL,
      ouh("testosterone", "Testosterone"),
    ],
    checked: FACTORS_CHECKED,
  },
  {
    id: "estradiol",
    slug: "estradiol",
    kind: "blood",
    units: () => [baseUnit("pg/mL", 0), factorUnit("pmol/L", ESTRADIOL_PMOL_L_PER_PG_ML, 0)],
    example: 100,
    tables: [
      { from: 0, to: [1], values: [10, 20, 30, 40, 50, 100, 150, 200, 300, 400, 500] },
      { from: 1, to: [0], values: [40, 70, 100, 150, 200, 300, 400, 500, 1000, 1500, 2000] },
    ],
    sources: [
      MERCK,
      LABCORP,
      pubchem(5757, "Estradiol (C18H24O2)"),
      CPAL,
      ouh("oestradiol", "Oestradiol"),
    ],
    checked: FACTORS_CHECKED,
  },
];

export function labMarker(id: LabMarkerId): LabMarker {
  const marker = LAB_MARKERS.find((candidate) => candidate.id === id);
  if (!marker) throw new Error(`no lab marker ${id}`);
  return marker;
}

/** A table as a page shows it: its columns (the `from` unit first) and a row of values per entry. */
export type LabTableView = {
  columns: readonly { label: string; decimals: number; minDecimals?: number }[];
  rows: readonly (readonly number[])[];
};

/** The columns and unrounded values of one of `marker`'s tables, in `locale`. */
export function labTable(marker: LabMarker, table: LabTable, locale: Locale): LabTableView {
  const units = marker.units(locale);
  const derived = marker.derived?.(locale) ?? [];
  const from = units[table.from];
  if (!from) throw new Error(`${marker.id}: no unit ${table.from}`);
  const targets = table.to.map((column) => {
    const target = typeof column === "number" ? units[column] : derived[column.derived];
    if (!target) throw new Error(`${marker.id}: no column ${JSON.stringify(column)}`);
    return target;
  });
  return {
    columns: [from, ...targets],
    rows: table.values.map((value) => {
      const base = applyLine(from.toBase, value);
      return [value, ...targets.map((target) => applyLine(target.fromBase, base))];
    }),
  };
}

/** The hub: `/tools/lab-units`. */
export const LAB_UNITS_PATH = "/tools/lab-units";

export function labUnitsHubPath(locale: Locale): string {
  return locale === "pt" ? `/pt${LAB_UNITS_PATH}` : LAB_UNITS_PATH;
}

/** A marker's page in `locale`: `/tools/lab-units/vitamin-d`, `/pt/tools/lab-units/vitamin-d`. */
export function labUnitPath(marker: LabMarker, locale: Locale): string {
  return `${labUnitsHubPath(locale)}/${marker.slug}`;
}

/** The files every converter page is built from, besides its page file (for its date). */
export const LAB_UNIT_FILES = [
  "src/lib/labUnits.ts",
  "src/lib/labUnitMath.ts",
  "src/components/LabUnitConverter.tsx",
] as const;
