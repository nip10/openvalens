/**
 * The templates' sheets (#622): for each template, the spreadsheet's columns
 * and example rows and the printable sheet's layout, in English and pt-PT.
 * One definition feeds the downloads (`spreadsheet.ts`, written at build time
 * by the `[name].csv.ts` and `[name].xlsx.ts` routes), the printable sheet on
 * the page (`TemplateSheet.astro`) and the tests, so the columns a page shows
 * and the columns a file has can't drift apart.
 *
 * The prose of each page is Markdown: English in `docs/help/templates`
 * (it syncs to the wiki), pt-PT in `src/content/pt/templates`. Every template
 * here has both. The doctor visit summary is a printable page written in
 * Markdown only, in English, and is not here.
 *
 * Pure: no Astro or Vite APIs, so the tests can use it.
 */
import {
  type CellType,
  CSV_CONTENT_TYPE,
  CSV_ENGLISH,
  CSV_PORTUGUESE,
  type Sheet,
  toCsv,
  toXlsx,
  type Validation,
  XLSX_CONTENT_TYPE,
} from "./spreadsheet";
import type { Locale } from "./site";

/** A string in each language. */
export type Localized = Readonly<Record<Locale, string>>;

export type TemplateColumn = {
  label: Localized;
  type: CellType;
  /** Width in the XLSX, in characters. */
  width: number;
  validation?: { kind: "whole"; min: number; max: number } | { kind: "list"; options: Localized[] };
};

/** An example value: a date (`YYYY-MM-DD`), a time (`HH:MM`), a number, text in each language, or empty. */
export type ExampleCell = string | number | Localized | null;

/** A column of the printable sheet: its heading and its width class (`l` takes what is left). */
export type PrintColumn = { label: Localized; size: "xs" | "s" | "m" | "l" };

/**
 * A block of rows: with a label in a first column that spans them (a meal, a
 * day), and optional labels for each row (morning, evening) in a second.
 */
export type PrintGroup = { label?: Localized; rows: number; rowLabels?: readonly Localized[] };

export type PrintTable = {
  caption?: Localized;
  columns: readonly PrintColumn[];
  /** Whether the first column holds the groups' labels. */
  grouped?: boolean;
  /** Whether the next column holds each row's label. */
  rowLabelled?: boolean;
  groups: readonly PrintGroup[];
};

export type Printable = {
  title: Localized;
  /** Lines to fill in at the top: "Date", "Name". */
  fields: readonly Localized[];
  tables: readonly PrintTable[];
  /** Ruled lines under the tables: a label and how many lines. */
  lines?: readonly { label: Localized; count: number }[];
  /** A short reminder printed at the foot of the sheet. */
  tip?: Localized;
  /** The height of a row: `s` 7 mm, `m` 9 mm, `l` 11 mm on paper. */
  rowHeight: "s" | "m" | "l";
};

export type TemplateSpec = {
  /** The page's slug, the same in both languages: `/templates/<slug>`, `/pt/templates/<slug>`. */
  slug: string;
  name: Localized;
  /** The download's file name without its extension, per language. */
  file: Localized;
  /** The XLSX tab name. */
  sheetName: Localized;
  columns: readonly TemplateColumn[];
  examples: readonly (readonly ExampleCell[])[];
  printable: Printable;
};

const t = (en: string, pt: string): Localized => ({ en, pt });

/** The note in the example row's last column. */
const EXAMPLE_NOTE = t(
  "Example row: delete it and add your own.",
  "Linha de exemplo: apague-a e acrescente as suas.",
);
const EXAMPLE_ROWS_NOTE = t(
  "Example rows: delete them and add your own.",
  "Linhas de exemplo: apague-as e acrescente as suas.",
);

const NOTES = t("Notes", "Notas");
const DATE = t("Date", "Data");
const TIME = t("Time", "Hora");

const MEALS = [
  t("Breakfast", "Pequeno-almoço"),
  t("Morning snack", "Meio da manhã"),
  t("Lunch", "Almoço"),
  t("Afternoon snack", "Lanche"),
  t("Dinner", "Jantar"),
  t("Evening snack", "Ceia"),
] as const;

const FOOD_DIARY: TemplateSpec = {
  slug: "food-diary",
  name: t("Food diary", "Diário alimentar"),
  file: t("food-diary", "diario-alimentar"),
  sheetName: t("Food diary", "Diário alimentar"),
  columns: [
    { label: DATE, type: "date", width: 12 },
    { label: TIME, type: "time", width: 8 },
    {
      label: t("Meal", "Refeição"),
      type: "text",
      width: 16,
      validation: { kind: "list", options: [...MEALS] },
    },
    { label: t("Food and drink", "Alimentos e bebidas"), type: "text", width: 40 },
    { label: t("Amount", "Quantidade"), type: "text", width: 24 },
    {
      label: t("Hunger before (1-10)", "Fome antes (1-10)"),
      type: "number",
      width: 12,
      validation: { kind: "whole", min: 1, max: 10 },
    },
    {
      label: t("Fullness after (1-10)", "Saciedade depois (1-10)"),
      type: "number",
      width: 12,
      validation: { kind: "whole", min: 1, max: 10 },
    },
    { label: NOTES, type: "text", width: 40 },
  ],
  examples: [
    [
      "2026-01-15",
      "08:00",
      MEALS[0],
      t(
        "Porridge made with milk, a banana, black coffee",
        "Pão de mistura com queijo, café com leite",
      ),
      t(
        "1 bowl (about 250 g), 1 medium banana, 1 mug",
        "2 fatias de pão, 1 fatia de queijo, 1 chávena",
      ),
      3,
      7,
      t(
        "At home. Example row: delete it and add your own.",
        "Em casa. Linha de exemplo: apague-a e acrescente as suas.",
      ),
    ],
  ],
  printable: {
    title: t("Food diary", "Diário alimentar"),
    fields: [DATE, t("Day of the week", "Dia da semana")],
    tables: [
      {
        grouped: true,
        columns: [
          { label: t("Meal", "Refeição"), size: "s" },
          { label: TIME, size: "xs" },
          { label: t("Food and drink", "Alimentos e bebidas"), size: "l" },
          { label: t("Amount", "Quantidade"), size: "m" },
          { label: t("Hunger before (1–10)", "Fome antes (1–10)"), size: "xs" },
          { label: t("Fullness after (1–10)", "Saciedade depois (1–10)"), size: "xs" },
          { label: NOTES, size: "m" },
        ],
        groups: [
          { label: MEALS[0], rows: 3 },
          { label: MEALS[1], rows: 2 },
          { label: MEALS[2], rows: 4 },
          { label: MEALS[3], rows: 2 },
          { label: MEALS[4], rows: 4 },
          { label: MEALS[5], rows: 2 },
        ],
      },
    ],
    lines: [
      {
        label: t("Water and other drinks during the day", "Água e outras bebidas ao longo do dia"),
        count: 1,
      },
      {
        label: t(
          "Notes for the day (sleep, activity, how you felt)",
          "Notas do dia (sono, atividade, como se sentiu)",
        ),
        count: 2,
      },
    ],
    tip: t(
      "Write things down as you go, with amounts. Household measures are fine: a slice, a cup, a tablespoon. Hunger and fullness are optional: 1 is very hungry or not full at all, 10 is not hungry at all or very full.",
      "Escreva à medida que come, com as quantidades. Medidas caseiras servem: uma fatia, uma chávena, uma colher de sopa. A fome e a saciedade são opcionais: 1 é muita fome ou nada saciado, 10 é nenhuma fome ou muito saciado.",
    ),
    rowHeight: "m",
  },
};

const FOOD_AND_SYMPTOM_DIARY: TemplateSpec = {
  slug: "food-and-symptom-diary",
  name: t("Food and symptom diary", "Diário alimentar e de sintomas"),
  file: t("food-and-symptom-diary", "diario-alimentar-e-sintomas"),
  sheetName: t("Food and symptoms", "Alimentação e sintomas"),
  columns: [
    { label: DATE, type: "date", width: 12 },
    { label: TIME, type: "time", width: 8 },
    { label: t("Food and drink", "Alimentos e bebidas"), type: "text", width: 36 },
    { label: t("Amount", "Quantidade"), type: "text", width: 20 },
    { label: t("Symptom", "Sintoma"), type: "text", width: 24 },
    {
      label: t("Severity (0-10)", "Intensidade (0-10)"),
      type: "number",
      width: 12,
      validation: { kind: "whole", min: 0, max: 10 },
    },
    { label: t("How long", "Duração"), type: "text", width: 14 },
    { label: NOTES, type: "text", width: 40 },
  ],
  examples: [
    [
      "2026-01-15",
      "13:00",
      t("Pasta with tomato sauce, water", "Massa com molho de tomate, água"),
      t("1 plate, 2 glasses", "1 prato, 2 copos"),
      null,
      null,
      null,
      t("Lunch at work", "Almoço no trabalho"),
    ],
    [
      "2026-01-15",
      "15:30",
      null,
      null,
      t("Bloating", "Inchaço abdominal"),
      4,
      t("About 1 hour", "Cerca de 1 hora"),
      EXAMPLE_ROWS_NOTE,
    ],
  ],
  printable: {
    title: t("Food and symptom diary", "Diário alimentar e de sintomas"),
    fields: [DATE, t("Day of the week", "Dia da semana")],
    tables: [
      {
        caption: t("Food and drink", "Alimentos e bebidas"),
        columns: [
          { label: TIME, size: "xs" },
          { label: t("Food and drink", "Alimentos e bebidas"), size: "l" },
          { label: t("Amount", "Quantidade"), size: "m" },
          { label: t("Where, how it was made", "Onde, como foi preparado"), size: "m" },
        ],
        groups: [{ rows: 11 }],
      },
      {
        caption: t("Symptoms", "Sintomas"),
        columns: [
          { label: TIME, size: "xs" },
          { label: t("Symptom", "Sintoma"), size: "l" },
          { label: t("Severity (0–10)", "Intensidade (0–10)"), size: "xs" },
          { label: t("How long", "Duração"), size: "s" },
          { label: NOTES, size: "m" },
        ],
        groups: [{ rows: 6 }],
      },
    ],
    lines: [
      {
        label: t(
          "Also today: sleep, stress, activity, medicines, period",
          "Também hoje: sono, stress, atividade, medicamentos, período menstrual",
        ),
        count: 2,
      },
    ],
    tip: t(
      "Write each meal and each symptom when it happens. Severity: 0 is none, 10 is the worst you can imagine. Bring the sheets to your doctor or dietitian.",
      "Registe cada refeição e cada sintoma quando acontecem. Intensidade: 0 é nenhuma, 10 é a pior que consegue imaginar. Leve as folhas ao seu médico ou nutricionista.",
    ),
    rowHeight: "m",
  },
};

const ARMS = [t("Left", "Esquerdo"), t("Right", "Direito")];
const POSITIONS = [t("Sitting", "Sentado"), t("Standing", "De pé"), t("Lying down", "Deitado")];
const READINGS = [
  t("Morning 1", "Manhã 1"),
  t("Morning 2", "Manhã 2"),
  t("Evening 1", "Noite 1"),
  t("Evening 2", "Noite 2"),
];

const BLOOD_PRESSURE_LOG: TemplateSpec = {
  slug: "blood-pressure-log",
  name: t("Blood pressure log", "Registo da tensão arterial"),
  file: t("blood-pressure-log", "registo-tensao-arterial"),
  sheetName: t("Blood pressure", "Tensão arterial"),
  columns: [
    { label: DATE, type: "date", width: 12 },
    { label: TIME, type: "time", width: 8 },
    { label: t("Systolic (mmHg)", "Sistólica (mmHg)"), type: "number", width: 14 },
    { label: t("Diastolic (mmHg)", "Diastólica (mmHg)"), type: "number", width: 14 },
    { label: t("Pulse (bpm)", "Pulsação (bpm)"), type: "number", width: 12 },
    {
      label: t("Arm", "Braço"),
      type: "text",
      width: 10,
      validation: { kind: "list", options: ARMS },
    },
    {
      label: t("Position", "Posição"),
      type: "text",
      width: 12,
      validation: { kind: "list", options: POSITIONS },
    },
    { label: NOTES, type: "text", width: 40 },
  ],
  examples: [
    [
      "2026-01-15",
      "07:30",
      128,
      82,
      68,
      ARMS[0]!,
      POSITIONS[0]!,
      t("Before breakfast", "Antes do pequeno-almoço"),
    ],
    ["2026-01-15", "07:32", 126, 80, 67, ARMS[0]!, POSITIONS[0]!, EXAMPLE_ROWS_NOTE],
  ],
  printable: {
    title: t("Blood pressure log", "Registo da tensão arterial"),
    fields: [t("Name", "Nome"), t("Device", "Aparelho"), t("Arm used", "Braço usado")],
    tables: [
      {
        grouped: true,
        rowLabelled: true,
        columns: [
          { label: t("Day and date", "Dia e data"), size: "s" },
          { label: t("Reading", "Medição"), size: "s" },
          { label: TIME, size: "xs" },
          { label: t("Systolic", "Sistólica"), size: "xs" },
          { label: t("Diastolic", "Diastólica"), size: "xs" },
          { label: t("Pulse", "Pulsação"), size: "xs" },
          { label: t("Arm (L/R)", "Braço (E/D)"), size: "xs" },
          { label: t("Position", "Posição"), size: "s" },
          { label: NOTES, size: "l" },
        ],
        groups: Array.from({ length: 7 }, (_, day) => ({
          label: t(`Day ${day + 1}`, `Dia ${day + 1}`),
          rows: READINGS.length,
          rowLabels: READINGS,
        })),
      },
    ],
    tip: t(
      "Before each session: no caffeine, smoking or exercise for 30 minutes. Sit with your back supported and legs uncrossed, rest 5 minutes, arm on a table at heart level, cuff on bare skin. Take 2 readings 1 to 2 minutes apart and write both down.",
      "Antes de cada medição: sem café, tabaco nem exercício nos 30 minutos anteriores. Sente-se com as costas apoiadas e as pernas descruzadas, descanse 5 minutos, com o braço numa mesa à altura do coração e a braçadeira sobre a pele. Faça 2 medições com 1 a 2 minutos de intervalo e registe as duas.",
    ),
    rowHeight: "s",
  },
};

const BLOOD_TEST_TRACKER: TemplateSpec = {
  slug: "blood-test-tracker",
  name: t("Blood test tracker", "Registo de análises"),
  file: t("blood-test-tracker", "registo-de-analises"),
  sheetName: t("Blood tests", "Análises"),
  // The English headers are the ones the CSV has had since #590; the page documents them.
  columns: [
    { label: t("date", "Data"), type: "date", width: 12 },
    { label: t("marker", "Análise"), type: "text", width: 28 },
    { label: t("value", "Valor"), type: "number", width: 10 },
    { label: t("unit", "Unidade"), type: "text", width: 12 },
    { label: t("reference_low", "Referência mínima"), type: "number", width: 18 },
    { label: t("reference_high", "Referência máxima"), type: "number", width: 18 },
    { label: t("lab", "Laboratório"), type: "text", width: 20 },
    { label: t("notes", "Notas"), type: "text", width: 40 },
  ],
  examples: [
    [
      "2026-01-15",
      t("Example: Haemoglobin", "Exemplo: Hemoglobina"),
      14.2,
      "g/dL",
      13,
      17,
      t("Example Lab", "Laboratório Exemplo"),
      EXAMPLE_NOTE,
    ],
  ],
  printable: {
    title: t("Blood test results", "Resultados de análises"),
    fields: [t("Name", "Nome")],
    tables: [
      {
        columns: [
          { label: DATE, size: "s" },
          { label: t("Test (marker)", "Análise"), size: "l" },
          { label: t("Result", "Resultado"), size: "s" },
          { label: t("Unit", "Unidade"), size: "s" },
          { label: t("Lab's range", "Valores de referência"), size: "s" },
          { label: t("Lab", "Laboratório"), size: "s" },
          { label: NOTES, size: "m" },
        ],
        groups: [{ rows: 20 }],
      },
    ],
    tip: t(
      "Copy the result, the unit and the reference range exactly as your lab printed them. One test per row.",
      "Copie o resultado, a unidade e os valores de referência tal como o laboratório os imprimiu. Uma análise por linha.",
    ),
    rowHeight: "m",
  },
};

const BODY_MEASUREMENT_TRACKER: TemplateSpec = {
  slug: "body-measurement-tracker",
  name: t("Body measurement tracker", "Registo de medidas corporais"),
  file: t("body-measurement-tracker", "registo-medidas-corporais"),
  sheetName: t("Body measurements", "Medidas corporais"),
  columns: [
    { label: DATE, type: "date", width: 12 },
    { label: t("Weight (kg or lb)", "Peso (kg)"), type: "number", width: 14 },
    { label: t("Waist (cm or in)", "Cintura (cm)"), type: "number", width: 14 },
    { label: t("Hips (cm or in)", "Anca (cm)"), type: "number", width: 14 },
    { label: t("Chest (cm or in)", "Peito (cm)"), type: "number", width: 14 },
    { label: t("Arm (cm or in)", "Braço (cm)"), type: "number", width: 14 },
    { label: t("Thigh (cm or in)", "Coxa (cm)"), type: "number", width: 14 },
    { label: t("Body fat (%)", "Massa gorda (%)"), type: "number", width: 12 },
    { label: NOTES, type: "text", width: 40 },
  ],
  examples: [
    [
      "2026-01-15",
      72.4,
      84,
      98,
      96,
      31,
      55,
      24.5,
      t(
        "Morning, right arm and thigh. Example row: delete it and add your own.",
        "De manhã, braço e coxa direitos. Linha de exemplo: apague-a e acrescente as suas.",
      ),
    ],
  ],
  printable: {
    title: t("Body measurements", "Medidas corporais"),
    fields: [t("Name", "Nome"), t("Units (kg or lb, cm or in)", "Unidades (kg, cm)")],
    tables: [
      {
        columns: [
          { label: DATE, size: "s" },
          { label: t("Weight", "Peso"), size: "xs" },
          { label: t("Waist", "Cintura"), size: "xs" },
          { label: t("Hips", "Anca"), size: "xs" },
          { label: t("Chest", "Peito"), size: "xs" },
          { label: t("Arm", "Braço"), size: "xs" },
          { label: t("Thigh", "Coxa"), size: "xs" },
          { label: t("Body fat %", "Massa gorda %"), size: "xs" },
          { label: NOTES, size: "l" },
        ],
        groups: [{ rows: 14 }],
      },
    ],
    tip: t(
      "Waist: halfway between your lowest rib and the top of your hip bone, after breathing out. Hips: around the widest part of your buttocks. Tape snug but not digging in. Same time of day, same side of the body, every time.",
      "Cintura: a meio caminho entre a última costela e o topo do osso da anca, depois de expirar. Anca: à volta da parte mais larga das nádegas. Fita justa, sem apertar. Sempre à mesma hora do dia e do mesmo lado do corpo.",
    ),
    rowHeight: "l",
  },
};

const CHECK = t("Check", "Rastreio ou consulta");
const RECOMMENDED_FOR = t("Recommended for", "Para quem");
const LAST_DONE = t("Last done", "Última vez");
const NEXT_DUE = t("Next due", "Próxima");

/**
 * The preventive-care checklist (#631). No list of checks is printed on it:
 * schedules differ by country and by personal history, so the reader copies
 * each item from their country's official list or from their doctor. The
 * example rows quote one programme each, with the source and its date.
 */
const PREVENTIVE_CARE_CHECKLIST: TemplateSpec = {
  slug: "preventive-care-checklist",
  name: t("Preventive care checklist", "Lista de cuidados preventivos"),
  file: t("preventive-care-checklist", "lista-cuidados-preventivos"),
  sheetName: t("Preventive care", "Cuidados preventivos"),
  columns: [
    { label: CHECK, type: "text", width: 32 },
    { label: RECOMMENDED_FOR, type: "text", width: 40 },
    { label: LAST_DONE, type: "date", width: 12 },
    { label: NEXT_DUE, type: "date", width: 12 },
    { label: NOTES, type: "text", width: 40 },
  ],
  examples: [
    [
      t("Bowel screening (FIT home kit)", "Rastreio do cancro do cólon e reto (FIT)"),
      t(
        "England: ages 50 to 74, a kit every 2 years (NHS, December 2026)",
        "Dos 50 aos 74 anos, de 2 em 2 anos (DGS, Norma 011/2025)",
      ),
      "2025-03-10",
      "2027-03-10",
      t(
        "Kit came by post. Example row: delete it and add your own.",
        "O kit chegou pelo correio. Linha de exemplo: apague-a e acrescente as suas.",
      ),
    ],
    [
      t("Blood pressure check", "Medição da tensão arterial"),
      t("US: adults 18 and over (USPSTF, 2021)", "Combinado com o médico de família"),
      "2026-01-15",
      null,
      EXAMPLE_ROWS_NOTE,
    ],
  ],
  printable: {
    title: t("Preventive care checklist", "Lista de cuidados preventivos"),
    fields: [t("Name", "Nome"), t("Date of birth", "Data de nascimento"), t("Country", "País")],
    tables: [
      {
        columns: [
          { label: CHECK, size: "l" },
          { label: RECOMMENDED_FOR, size: "m" },
          { label: LAST_DONE, size: "s" },
          { label: NEXT_DUE, size: "s" },
          { label: NOTES, size: "m" },
        ],
        groups: [{ rows: 15 }],
      },
    ],
    lines: [
      {
        label: t(
          "Family history to mention to your doctor",
          "Antecedentes familiares a referir ao médico",
        ),
        count: 2,
      },
    ],
    tip: t(
      "Schedules depend on your country and on your personal and family history. Copy each item from your country's official list (USPSTF in the US, the NHS in the UK, the DGS in Portugal) or from your doctor, with who it is for and how often.",
      "Os calendários dependem do país e da sua história pessoal e familiar. Copie cada linha da lista oficial do seu país (em Portugal, as normas da DGS) ou do que o seu médico de família indicar, com para quem é e de quanto em quanto tempo.",
    ),
    rowHeight: "l",
  },
};

/** Every template with a spreadsheet and a printable sheet, in the order the hub lists them. */
export const TEMPLATE_SPECS: readonly TemplateSpec[] = [
  FOOD_DIARY,
  FOOD_AND_SYMPTOM_DIARY,
  BLOOD_PRESSURE_LOG,
  BLOOD_TEST_TRACKER,
  BODY_MEASUREMENT_TRACKER,
  PREVENTIVE_CARE_CHECKLIST,
];

export function templateSpec(slug: string): TemplateSpec | undefined {
  return TEMPLATE_SPECS.find((spec) => spec.slug === slug);
}

/** Where a template's pages live in `locale`: `/templates` or `/pt/templates`. */
export function templatesRoute(locale: Locale): string {
  return locale === "pt" ? "/pt/templates" : "/templates";
}

export type DownloadFormat = "xlsx" | "csv";
export const DOWNLOAD_FORMATS: readonly DownloadFormat[] = ["xlsx", "csv"];

export const DOWNLOAD_CONTENT_TYPES: Readonly<Record<DownloadFormat, string>> = {
  xlsx: XLSX_CONTENT_TYPE,
  csv: CSV_CONTENT_TYPE,
};

export type Download = {
  format: DownloadFormat;
  /** The site path: `/templates/food-diary.xlsx`. */
  path: string;
  filename: string;
  contentType: string;
};

/** A template's downloads in `locale`, the XLSX first. */
export function templateDownloads(spec: TemplateSpec, locale: Locale): Download[] {
  return DOWNLOAD_FORMATS.map((format) => {
    const filename = `${spec.file[locale]}.${format}`;
    return {
      format,
      path: `${templatesRoute(locale)}/${filename}`,
      filename,
      contentType: DOWNLOAD_CONTENT_TYPES[format],
    };
  });
}

function localize(cell: ExampleCell, locale: Locale): string | number | null {
  return cell !== null && typeof cell === "object" ? cell[locale] : cell;
}

function sheetValidation(
  validation: TemplateColumn["validation"],
  locale: Locale,
): Validation | undefined {
  if (!validation || validation.kind === "whole") return validation;
  return { kind: "list", options: validation.options.map((option) => option[locale]) };
}

/** The template's spreadsheet in `locale`: its header row and example rows. */
export function templateSheet(spec: TemplateSpec, locale: Locale): Sheet {
  return {
    name: spec.sheetName[locale],
    columns: spec.columns.map((column) => ({
      header: column.label[locale],
      type: column.type,
      width: column.width,
      validation: sheetValidation(column.validation, locale),
    })),
    rows: spec.examples.map((row) => row.map((cell) => localize(cell, locale))),
  };
}

/** The bytes of a template's download. */
export function downloadBody(
  spec: TemplateSpec,
  locale: Locale,
  format: DownloadFormat,
): Uint8Array {
  const sheet = templateSheet(spec, locale);
  if (format === "xlsx") return toXlsx(sheet);
  return new TextEncoder().encode(toCsv(sheet, locale === "pt" ? CSV_PORTUGUESE : CSV_ENGLISH));
}

/**
 * The static paths of a download route (`src/pages[/pt]/templates/[name].<format>.ts`):
 * one file per template, named by its file name in `locale`.
 */
export function downloadPaths(locale: Locale) {
  return TEMPLATE_SPECS.map((spec) => ({ params: { name: spec.file[locale] }, props: { spec } }));
}

/** A download route's response. */
export function downloadResponse(spec: TemplateSpec, locale: Locale, format: DownloadFormat) {
  // A copy backed by a plain ArrayBuffer, which is what `BodyInit` accepts.
  return new Response(new Uint8Array(downloadBody(spec, locale, format)), {
    headers: { "Content-Type": DOWNLOAD_CONTENT_TYPES[format] },
  });
}
