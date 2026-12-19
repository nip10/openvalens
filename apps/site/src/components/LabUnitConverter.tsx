/**
 * The lab unit calculator island (`/tools/lab-units/<marker>`, #618): one box
 * per unit, and typing in any box converts into the others as you type. The
 * page around it states the formula and a table of common values, so the page
 * works without JavaScript; until the island runs, the boxes show the page's
 * worked example and are disabled. Nothing is sent anywhere.
 *
 * The units and their lines come from `lib/labUnits.ts` as props (plain
 * numbers); the arithmetic is `lib/labUnitMath.ts`.
 */
import { useEffect, useId, useState } from "react";

import {
  applyLine,
  convert,
  type DerivedSpec,
  formatValue,
  parseValue,
  type UnitSpec,
} from "../lib/labUnitMath";

type Props = {
  /** The `Intl` locale numbers are written in (`en-GB`, `pt-PT`). */
  intl: string;
  units: readonly UnitSpec[];
  /** Each box's accessible name, such as "Vitamin D (25-OH) in ng/mL". */
  inputLabels: readonly string[];
  /** Values shown from the result and never typed: HbA1c's estimated average glucose. */
  derived?: readonly DerivedSpec[];
  derivedHeading?: string;
  /** The value the boxes start with, in the first unit. */
  initial: number;
  hint: string;
  invalid: string;
};

function filled(units: readonly UnitSpec[], from: number, value: number, intl: string): string[] {
  return units.map((unit) =>
    formatValue(convert(value, units[from]!, unit), unit.decimals, intl, false, unit.minDecimals),
  );
}

export default function LabUnitConverter({
  intl,
  units,
  inputLabels,
  derived = [],
  derivedHeading,
  initial,
  hint,
  invalid,
}: Props) {
  const id = useId();
  const [ready, setReady] = useState(false);
  const [texts, setTexts] = useState(() => filled(units, 0, initial, intl));
  const [base, setBase] = useState<number | undefined>(() => applyLine(units[0]!.toBase, initial));
  const [error, setError] = useState<number | undefined>();

  // Until the island runs, the boxes are disabled: they show the worked example.
  useEffect(() => setReady(true), []);

  function onInput(index: number, text: string) {
    const value = parseValue(text, intl);
    if (value === undefined || value < 0) {
      setTexts(units.map((_, i) => (i === index ? text : "")));
      setBase(undefined);
      setError(text.trim() ? index : undefined);
      return;
    }
    const unit = units[index]!;
    setTexts(filled(units, index, value, intl).map((other, i) => (i === index ? text : other)));
    setBase(applyLine(unit.toBase, value));
    setError(undefined);
  }

  const hintId = `${id}-hint`;
  return (
    <div className="unit-converter" role="group" aria-describedby={hintId}>
      <div className="unit-fields">
        {units.map((unit, index) => (
          <div className="unit-field" key={unit.label}>
            <label htmlFor={`${id}-${index}`}>{inputLabels[index]}</label>
            <div className="unit-input">
              <input
                id={`${id}-${index}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                value={texts[index]}
                disabled={!ready}
                aria-invalid={error === index}
                aria-describedby={error === index ? `${id}-error` : undefined}
                onChange={(event) => onInput(index, event.target.value)}
              />
              <span className="unit-label" aria-hidden="true">
                {unit.label}
              </span>
            </div>
          </div>
        ))}
      </div>
      {error !== undefined && (
        <p className="unit-error" id={`${id}-error`} role="alert">
          {invalid}
        </p>
      )}
      {derived.length > 0 && (
        <div className="unit-derived" aria-live="polite">
          <p className="unit-derived-heading">{derivedHeading}</p>
          <ul>
            {derived.map((item) => {
              const value = base === undefined ? undefined : applyLine(item.fromBase, base);
              return (
                <li key={item.label}>
                  <strong>
                    {value === undefined || value < 0
                      ? "–"
                      : formatValue(value, item.decimals, intl)}
                  </strong>{" "}
                  {item.label}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <p className="unit-hint" id={hintId}>
        {hint}
      </p>
    </div>
  );
}
