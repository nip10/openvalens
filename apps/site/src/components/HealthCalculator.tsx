/**
 * The health calculator island (`/tools/<calculator>`, #630): the inputs of
 * one calculator, and its result as you type. The page around it states the
 * formula, a worked example and tables, so the page works without JavaScript;
 * until the island runs, the inputs show the worked example and are disabled.
 * Nothing is sent anywhere.
 *
 * Which calculator it is comes as an id, the words as `text` (plain strings);
 * the arithmetic is `lib/calculatorMath.ts`, the number handling
 * `lib/labUnitMath.ts`.
 */
import { useEffect, useId, useState, type ReactNode } from "react";

import type { IslandText } from "../i18n/calculators";
import {
  CHOLESTEROL_MG_PER_MMOL,
  cholesterolRatio,
  ckdEpi2021,
  CREATININE_UMOL_PER_MG,
  type CreatinineUnit,
  creatinineToMg,
  EGFR_MIN_AGE,
  EXAMPLES,
  GLUCOSE_MG_PER_MMOL,
  type GlucoseUnit,
  heartRateZones,
  HR_ZONE_BOUNDS,
  homaIr,
  hoursMinutes,
  INSULIN_PMOL_PER_UIU,
  type InsulinUnit,
  kdigoCategory,
  ldlEstimates,
  type LdlEstimate,
  type LipidUnit,
  maxHrFox,
  maxHrTanaka,
  nonHdl,
  remnant,
  type Sex,
  sleepDebt,
  tgHdlRatio,
  TRIGLYCERIDES_MMOL_PER_MG,
} from "../lib/calculatorMath";
import type { CalculatorId } from "../lib/calculators";
import { formatValue, parseValue } from "../lib/labUnitMath";

type Props = {
  calculator: CalculatorId;
  /** The `Intl` locale numbers are written in (`en-GB`, `pt-PT`). */
  intl: string;
  text: IslandText;
};

/** Shared by every calculator: the locale, the words, and whether the island has run. */
type Ctx = { intl: string; text: IslandText; ready: boolean; id: string };

/** A number as typed, or undefined; zero and below count as not a number. */
function positive(text: string, intl: string): number | undefined {
  const value = parseValue(text, intl);
  return value !== undefined && value > 0 ? value : undefined;
}

/** The text a box starts with or is converted to. */
const shown = (value: number, decimals: number, intl: string) =>
  formatValue(value, decimals, intl, false);

function Field({
  ctx,
  name,
  label,
  unit,
  value,
  onChange,
  required = true,
}: {
  ctx: Ctx;
  name: string;
  label: string;
  unit?: string;
  value: string;
  onChange: (text: string) => void;
  required?: boolean;
}) {
  const inputId = `${ctx.id}-${name}`;
  const invalid = value.trim() !== "" && positive(value, ctx.intl) === undefined;
  return (
    <div className="unit-field">
      <label htmlFor={inputId}>
        {label}
        {!required && <span className="calc-optional"> ({ctx.text.optional})</span>}
      </label>
      <div className="unit-input">
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          disabled={!ctx.ready}
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
        />
        {unit && (
          <span className="unit-label" aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function Choice<T extends string>({
  ctx,
  name,
  legend,
  options,
  value,
  onChange,
}: {
  ctx: Ctx;
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="calc-choice">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={`${ctx.id}-${name}`}
            value={option.value}
            checked={value === option.value}
            disabled={!ctx.ready}
            onChange={() => onChange(option.value)}
          />{" "}
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

type Row = { label: string; value?: string; unit?: string; note?: string };

function Results({ rows, children }: { rows: readonly Row[]; children?: ReactNode }) {
  return (
    <div className="calc-results" aria-live="polite">
      <dl>
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>
              <strong>{row.value ?? "–"}</strong>
              {row.value !== undefined && row.unit ? ` ${row.unit}` : ""}
              {row.note && <span className="calc-note"> {row.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </div>
  );
}

/** Whether every required box holds a number; if one holds something else, the error line. */
function Invalid({ ctx, texts }: { ctx: Ctx; texts: readonly string[] }) {
  const bad = texts.some((text) => text.trim() !== "" && positive(text, ctx.intl) === undefined);
  return bad ? (
    <p className="unit-error" role="alert">
      {ctx.text.invalid}
    </p>
  ) : null;
}

// HOMA-IR.

function HomaIr({ ctx }: { ctx: Ctx }) {
  const { intl, text } = ctx;
  const [glucoseUnit, setGlucoseUnit] = useState<GlucoseUnit>("mg/dL");
  const [insulinUnit, setInsulinUnit] = useState<InsulinUnit>("µIU/mL");
  const [glucose, setGlucose] = useState(shown(EXAMPLES.glucose["mg/dL"], 0, intl));
  const [insulin, setInsulin] = useState(shown(EXAMPLES.insulin["µIU/mL"], 0, intl));

  function switchGlucose(unit: GlucoseUnit) {
    const value = positive(glucose, intl);
    if (value !== undefined && unit !== glucoseUnit) {
      setGlucose(
        unit === "mmol/L"
          ? shown(value / GLUCOSE_MG_PER_MMOL, 1, intl)
          : shown(value * GLUCOSE_MG_PER_MMOL, 0, intl),
      );
    }
    setGlucoseUnit(unit);
  }
  function switchInsulin(unit: InsulinUnit) {
    const value = positive(insulin, intl);
    if (value !== undefined && unit !== insulinUnit) {
      setInsulin(
        unit === "pmol/L"
          ? shown(value * INSULIN_PMOL_PER_UIU, 0, intl)
          : shown(value / INSULIN_PMOL_PER_UIU, 1, intl),
      );
    }
    setInsulinUnit(unit);
  }

  const g = positive(glucose, intl);
  const i = positive(insulin, intl);
  const result =
    g !== undefined && i !== undefined ? homaIr(g, glucoseUnit, i, insulinUnit) : undefined;
  return (
    <>
      <div className="calc-choices">
        <Choice
          ctx={ctx}
          name="glucose-unit"
          legend={`${text.glucose}: ${text.units}`}
          options={[
            { value: "mg/dL", label: "mg/dL" },
            { value: "mmol/L", label: "mmol/L" },
          ]}
          value={glucoseUnit}
          onChange={switchGlucose}
        />
        <Choice
          ctx={ctx}
          name="insulin-unit"
          legend={`${text.insulin}: ${text.units}`}
          options={[
            { value: "µIU/mL", label: "µIU/mL" },
            { value: "pmol/L", label: "pmol/L" },
          ]}
          value={insulinUnit}
          onChange={switchInsulin}
        />
      </div>
      <div className="unit-fields">
        <Field
          ctx={ctx}
          name="glucose"
          label={text.glucose}
          unit={glucoseUnit}
          value={glucose}
          onChange={setGlucose}
        />
        <Field
          ctx={ctx}
          name="insulin"
          label={text.insulin}
          unit={insulinUnit}
          value={insulin}
          onChange={setInsulin}
        />
      </div>
      <Invalid ctx={ctx} texts={[glucose, insulin]} />
      <Results
        rows={[
          {
            label: text.homaIr,
            value: result === undefined ? undefined : formatValue(result, 2, intl),
          },
        ]}
      />
    </>
  );
}

// The lipid calculators share their inputs and the unit switch.

type LipidField = "total" | "hdl" | "ldl" | "triglycerides";

const LIPID_FIELDS: Record<
  Extract<CalculatorId, "ldl" | "non-hdl" | "remnant" | "cholesterol-ratio" | "tg-hdl">,
  readonly LipidField[]
> = {
  ldl: ["total", "hdl", "triglycerides"],
  "non-hdl": ["total", "hdl"],
  remnant: ["total", "hdl", "ldl"],
  "cholesterol-ratio": ["total", "hdl"],
  "tg-hdl": ["triglycerides", "hdl"],
};

/** A lipid value in mg/dL as mmol/L, and back, with the decimals each unit is shown with. */
function convertLipid(field: LipidField, value: number, to: LipidUnit, intl: string): string {
  if (field === "triglycerides") {
    return to === "mmol/L"
      ? shown(value * TRIGLYCERIDES_MMOL_PER_MG, 2, intl)
      : shown(value / TRIGLYCERIDES_MMOL_PER_MG, 0, intl);
  }
  return to === "mmol/L"
    ? shown(value / CHOLESTEROL_MG_PER_MMOL, 2, intl)
    : shown(value * CHOLESTEROL_MG_PER_MMOL, 0, intl);
}

function Lipids({ ctx, calculator }: { ctx: Ctx; calculator: keyof typeof LIPID_FIELDS }) {
  const { intl, text } = ctx;
  const fields = LIPID_FIELDS[calculator];
  const [unit, setUnit] = useState<LipidUnit>("mg/dL");
  const [texts, setTexts] = useState<Record<LipidField, string>>(() => ({
    total: shown(EXAMPLES.total["mg/dL"], 0, intl),
    hdl: shown(EXAMPLES.hdl["mg/dL"], 0, intl),
    ldl: shown(EXAMPLES.ldl["mg/dL"], 0, intl),
    triglycerides: shown(EXAMPLES.triglycerides["mg/dL"], 0, intl),
  }));

  function switchUnit(next: LipidUnit) {
    if (next === unit) return;
    setTexts((current) => {
      const converted = { ...current };
      for (const field of fields) {
        const value = positive(current[field], intl);
        if (value !== undefined) converted[field] = convertLipid(field, value, next, intl);
      }
      return converted;
    });
    setUnit(next);
  }

  const values = Object.fromEntries(
    fields.map((field) => [field, positive(texts[field], intl)]),
  ) as Partial<Record<LipidField, number>>;
  const complete = fields.every((field) => values[field] !== undefined);
  const decimals = unit === "mg/dL" ? 0 : 2;
  const amount = (value: number | undefined): string | undefined =>
    value === undefined || !complete ? undefined : formatValue(value, decimals, intl);
  const estimate = (value: LdlEstimate): Pick<Row, "value" | "note"> =>
    "value" in value && value.value !== undefined
      ? { value: formatValue(value.value, decimals, intl) }
      : { note: value.problem === "tg-limit" ? text.tgLimit : text.negative };

  const { total = 0, hdl = 0, ldl = 0, triglycerides = 0 } = values;
  let rows: Row[] = [];
  if (calculator === "ldl") {
    const result = complete ? ldlEstimates(total, hdl, triglycerides, unit) : undefined;
    rows = result
      ? [
          { label: text.friedewald, unit, ...estimate(result.friedewald) },
          { label: text.martinHopkins, unit, ...estimate(result.martinHopkins) },
          { label: text.sampson, unit, ...estimate(result.sampson) },
          { label: text.nonHdl, unit, value: amount(result.nonHdl) },
        ]
      : [text.friedewald, text.martinHopkins, text.sampson, text.nonHdl].map((label) => ({
          label,
        }));
  } else if (calculator === "non-hdl") {
    const result = nonHdl(total, hdl);
    rows = [{ label: text.nonHdl, unit, value: result > 0 ? amount(result) : undefined }];
  } else if (calculator === "remnant") {
    const result = remnant(total, hdl, ldl);
    rows = [
      result > 0 || !complete
        ? { label: text.remnant, unit, value: amount(result) }
        : { label: text.remnant, note: text.negative },
    ];
  } else if (calculator === "cholesterol-ratio") {
    rows = [
      {
        label: text.ratio,
        value: complete ? formatValue(cholesterolRatio(total, hdl), 1, intl) : undefined,
      },
    ];
  } else {
    const result = complete ? tgHdlRatio(triglycerides, hdl, unit) : undefined;
    rows = [
      { label: text.tgHdlMg, value: result && formatValue(result.mg, 2, intl) },
      { label: text.tgHdlMmol, value: result && formatValue(result.mmol, 2, intl) },
    ];
  }

  return (
    <>
      <div className="calc-choices">
        <Choice
          ctx={ctx}
          name="unit"
          legend={text.units}
          options={[
            { value: "mg/dL", label: "mg/dL" },
            { value: "mmol/L", label: "mmol/L" },
          ]}
          value={unit}
          onChange={switchUnit}
        />
      </div>
      <div className="unit-fields">
        {fields.map((field) => (
          <Field
            key={field}
            ctx={ctx}
            name={field}
            label={text[field]}
            unit={unit}
            value={texts[field]}
            onChange={(next) => setTexts((current) => ({ ...current, [field]: next }))}
          />
        ))}
      </div>
      <Invalid ctx={ctx} texts={fields.map((field) => texts[field])} />
      <Results rows={rows} />
    </>
  );
}

// eGFR.

function Egfr({ ctx }: { ctx: Ctx }) {
  const { intl, text } = ctx;
  const [unit, setUnit] = useState<CreatinineUnit>("mg/dL");
  const [creatinine, setCreatinine] = useState(shown(EXAMPLES.creatinine["mg/dL"], 2, intl));
  const [age, setAge] = useState(shown(EXAMPLES.egfrAge, 0, intl));
  const [sex, setSex] = useState<Sex>(EXAMPLES.egfrSex);

  function switchUnit(next: CreatinineUnit) {
    const value = positive(creatinine, intl);
    if (value !== undefined && next !== unit) {
      setCreatinine(
        next === "µmol/L"
          ? shown(value * CREATININE_UMOL_PER_MG, 0, intl)
          : shown(value / CREATININE_UMOL_PER_MG, 2, intl),
      );
    }
    setUnit(next);
  }

  const scr = positive(creatinine, intl);
  const years = positive(age, intl);
  const adult = years === undefined || years >= EGFR_MIN_AGE;
  const egfr =
    scr !== undefined && years !== undefined && adult
      ? ckdEpi2021(creatinineToMg(scr, unit), years, sex)
      : undefined;
  const category = egfr === undefined ? undefined : kdigoCategory(egfr);
  return (
    <>
      <div className="calc-choices">
        <Choice
          ctx={ctx}
          name="unit"
          legend={`${text.creatinine}: ${text.units}`}
          options={[
            { value: "mg/dL", label: "mg/dL" },
            { value: "µmol/L", label: "µmol/L" },
          ]}
          value={unit}
          onChange={switchUnit}
        />
        <Choice
          ctx={ctx}
          name="sex"
          legend={text.sex}
          options={[
            { value: "female", label: text.female },
            { value: "male", label: text.male },
          ]}
          value={sex}
          onChange={setSex}
        />
      </div>
      <div className="unit-fields">
        <Field
          ctx={ctx}
          name="creatinine"
          label={text.creatinine}
          unit={unit}
          value={creatinine}
          onChange={setCreatinine}
        />
        <Field ctx={ctx} name="age" label={text.age} value={age} onChange={setAge} />
      </div>
      <Invalid ctx={ctx} texts={[creatinine, age]} />
      {!adult && (
        <p className="unit-error" role="alert">
          {text.adultsOnly}
        </p>
      )}
      <Results
        rows={[
          {
            label: text.egfr,
            value: egfr === undefined ? undefined : formatValue(egfr, 0, intl),
            unit: `mL/min/${formatValue(1.73, 2, intl)} m²`,
          },
          {
            label: text.kdigo,
            value: category,
            note: category && `(${text.kdigoNames[category]})`,
          },
        ]}
      />
    </>
  );
}

// Heart-rate zones.

function HeartRate({ ctx }: { ctx: Ctx }) {
  const { intl, text } = ctx;
  const [age, setAge] = useState(shown(EXAMPLES.hrAge, 0, intl));
  const [resting, setResting] = useState(shown(EXAMPLES.restingHr, 0, intl));
  const [measured, setMeasured] = useState("");
  const [formula, setFormula] = useState<"tanaka" | "fox">("tanaka");

  const years = positive(age, intl);
  const rest = positive(resting, intl);
  const own = positive(measured, intl);
  const fox = years === undefined ? undefined : maxHrFox(years);
  const tanaka = years === undefined ? undefined : maxHrTanaka(years);
  const max = own ?? (formula === "tanaka" ? tanaka : fox);
  const zones =
    max === undefined || (rest !== undefined && rest >= max)
      ? undefined
      : heartRateZones(max, rest);
  const bpm = (value: number) => formatValue(value, 0, intl);
  return (
    <>
      <div className="unit-fields">
        <Field ctx={ctx} name="age" label={text.age} value={age} onChange={setAge} />
        <Field
          ctx={ctx}
          name="resting"
          label={text.restingHr}
          unit={text.bpm}
          value={resting}
          onChange={setResting}
          required={false}
        />
        <Field
          ctx={ctx}
          name="max"
          label={text.measuredMax}
          unit={text.bpm}
          value={measured}
          onChange={setMeasured}
          required={false}
        />
      </div>
      <div className="calc-choices">
        <Choice
          ctx={ctx}
          name="formula"
          legend={text.maxFormula}
          options={[
            { value: "tanaka", label: text.maxTanaka },
            { value: "fox", label: text.maxFox },
          ]}
          value={formula}
          onChange={setFormula}
        />
      </div>
      <Invalid ctx={ctx} texts={[age, resting, measured]} />
      <Results
        rows={[
          {
            label: text.maxTanaka,
            value: tanaka === undefined ? undefined : bpm(tanaka),
            unit: text.bpm,
          },
          { label: text.maxFox, value: fox === undefined ? undefined : bpm(fox), unit: text.bpm },
        ]}
      >
        <div className="calc-zones">
          <p className="unit-derived-heading">{text.zonesHeading}</p>
          <table>
            <thead>
              <tr>
                <th scope="col">{text.zone}</th>
                <th scope="col">%</th>
                <th scope="col">{text.bpm}</th>
              </tr>
            </thead>
            <tbody>
              {text.zones.map((name, index) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>
                    {formatValue(HR_ZONE_BOUNDS[index]! * 100, 0, intl)}–
                    {formatValue(HR_ZONE_BOUNDS[index + 1]! * 100, 0, intl)}
                  </td>
                  <td>{zones ? `${bpm(zones[index]!.from)}–${bpm(zones[index]!.to)}` : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="unit-hint">{rest === undefined ? text.percentNote : text.reserveNote}</p>
        </div>
      </Results>
    </>
  );
}

// Sleep debt.

/** Hours as typed: `7.5`, `7,5`, `7:30` or `7h30`. */
function parseHours(value: string, intl: string): number | undefined {
  const clock = /^\s*(\d{1,2})\s*[:h]\s*(\d{1,2})\s*$/i.exec(value);
  if (clock) {
    const minutes = Number(clock[2]);
    return minutes < 60 ? Number(clock[1]) + minutes / 60 : undefined;
  }
  const hours = parseValue(value, intl);
  return hours !== undefined && hours >= 0 && hours <= 24 ? hours : undefined;
}

function SleepDebt({ ctx }: { ctx: Ctx }) {
  const { intl, text } = ctx;
  const [target, setTarget] = useState(shown(EXAMPLES.sleepTarget, 1, intl));
  const [nights, setNights] = useState(() =>
    EXAMPLES.sleepWeek.map((hours) => shown(hours, 1, intl)),
  );

  const aim = parseHours(target, intl);
  const slept = nights.map((night) => parseHours(night, intl));
  const counted = slept.filter((hours): hours is number => hours !== undefined);
  const result =
    aim !== undefined && aim > 0 && counted.length > 0 ? sleepDebt(aim, counted) : undefined;
  const duration = (hours: number) => {
    const { hours: h, minutes } = hoursMinutes(hours);
    return `${h} ${text.hours} ${String(minutes).padStart(2, "0")} ${text.minutes}`;
  };
  const bad = [target, ...nights].some(
    (night) => night.trim() !== "" && parseHours(night, intl) === undefined,
  );
  return (
    <>
      <div className="unit-fields">
        <Field
          ctx={ctx}
          name="target"
          label={text.target}
          unit={text.hours}
          value={target}
          onChange={setTarget}
        />
      </div>
      <div className="unit-fields calc-nights">
        {text.nights.map((night, index) => (
          <Field
            key={night}
            ctx={ctx}
            name={`night-${index}`}
            label={night}
            unit={text.hours}
            value={nights[index] ?? ""}
            required={false}
            onChange={(next) =>
              setNights((current) => current.map((old, i) => (i === index ? next : old)))
            }
          />
        ))}
      </div>
      {bad && (
        <p className="unit-error" role="alert">
          {text.invalid}
        </p>
      )}
      <Results
        rows={[
          result && result.total < 0
            ? { label: text.surplus, value: duration(-result.total) }
            : { label: text.debt, value: result && duration(result.total) },
          { label: text.average, value: result && duration(result.average) },
          { label: text.nightsCounted, value: result && String(counted.length) },
        ]}
      />
    </>
  );
}

export default function HealthCalculator({ calculator, intl, text }: Props) {
  const id = useId();
  const [ready, setReady] = useState(false);
  // Until the island runs, the boxes are disabled: they show the worked example.
  useEffect(() => setReady(true), []);
  const ctx: Ctx = { intl, text, ready, id };
  return (
    <div className="unit-converter calc" role="group" aria-describedby={`${id}-hint`}>
      {calculator === "homa-ir" ? (
        <HomaIr ctx={ctx} />
      ) : calculator === "egfr" ? (
        <Egfr ctx={ctx} />
      ) : calculator === "heart-rate-zones" ? (
        <HeartRate ctx={ctx} />
      ) : calculator === "sleep-debt" ? (
        <SleepDebt ctx={ctx} />
      ) : (
        <Lipids ctx={ctx} calculator={calculator} />
      )}
      <p className="unit-hint" id={`${id}-hint`}>
        {text.hint}
      </p>
    </div>
  );
}
