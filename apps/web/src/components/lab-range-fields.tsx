import { Trans, useLingui } from "@lingui/react/macro";
import {
  LAB_RANGE_TEXT_MAX,
  type LabRangeError,
  type LabRangeFields,
} from "@openvalens/api/presenters/lab-range-input";
import { Input } from "@openvalens/ui/components/input";
import { Label } from "@openvalens/ui/components/label";
import type { ChangeEvent, ReactNode } from "react";

/**
 * The reference range printed on the member's report (#640): a low and a high
 * side by side in the marker's unit, then the range as printed for a report
 * that writes it as text ("< 5.0"). All optional.
 */
export function LabRangeInputs({
  id,
  value,
  onChange,
  unit,
  error,
  label,
}: {
  id: string;
  value: LabRangeFields;
  onChange: (value: LabRangeFields) => void;
  unit: string | null;
  /** Shown once the member has typed something wrong. */
  error: LabRangeError | null;
  label?: ReactNode;
}) {
  const { t } = useLingui();
  const set = (key: keyof LabRangeFields) => (event: ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [key]: event.target.value });
  return (
    <fieldset className="grid gap-2" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 text-sm font-medium">
        {label ?? <Trans>Reference range (optional)</Trans>}
      </legend>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2">
        <div className="grid gap-1">
          <Label htmlFor={`${id}-low`} className="text-xs text-ink-3">
            <Trans context="reference range">Low</Trans>
          </Label>
          <Input
            id={`${id}-low`}
            inputMode="decimal"
            value={value.low}
            aria-invalid={error === "low" || error === "order" ? true : undefined}
            onChange={set("low")}
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor={`${id}-high`} className="text-xs text-ink-3">
            <Trans context="reference range">High</Trans>
          </Label>
          <Input
            id={`${id}-high`}
            inputMode="decimal"
            value={value.high}
            aria-invalid={error === "high" || error === "order" ? true : undefined}
            onChange={set("high")}
          />
        </div>
        <span className="num min-w-0 pb-2 text-sm text-ink-3">
          {unit ? (
            <>
              <span className="sr-only">
                <Trans>Unit</Trans>:{" "}
              </span>
              {unit}
            </>
          ) : null}
        </span>
      </div>
      <Input
        id={`${id}-text`}
        aria-label={t`Range as printed`}
        placeholder={t`Or as printed, e.g. < 5.0`}
        maxLength={LAB_RANGE_TEXT_MAX}
        value={value.text}
        aria-invalid={error === "text" ? true : undefined}
        onChange={set("text")}
      />
      {error ? (
        <span id={`${id}-error`} className="text-sm text-destructive">
          <LabRangeErrorText error={error} />
        </span>
      ) : null}
    </fieldset>
  );
}

function LabRangeErrorText({ error }: { error: LabRangeError }) {
  if (error === "order") return <Trans>The low is above the high.</Trans>;
  if (error === "text") return <Trans>The range is too long.</Trans>;
  return <Trans>Low and high must be numbers.</Trans>;
}
