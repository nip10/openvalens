/**
 * The health export viewer island (`/tools/health-export-viewer`, #596). The
 * chosen file goes to a Web Worker (`export-viewer/worker.ts`), which reads it
 * on this device and posts back one row per day; nothing is sent anywhere,
 * and the page's CSP allows no connections at all. Everything is forgotten
 * when the tab closes.
 */
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";

import type { ExportSummary, Progress } from "../export-viewer/model";
import {
  chartPoints,
  granularityFor,
  inRange,
  presetRange,
  summarize,
  toCsv,
  type Range,
} from "../export-viewer/view";
import type { WorkerRequest, WorkerResponse } from "../export-viewer/worker";
import { Chart } from "./viewer/Chart";

type State =
  | { status: "idle" }
  | { status: "reading"; name: string; progress?: Progress }
  | { status: "done"; name: string; summary: ExportSummary; seconds: number }
  | { status: "error"; message: string };

const PRESETS = [
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "1 year" },
  { days: 0, label: "All" },
] as const;

const integer = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

function hoursMinutes(minutes: number): string {
  const rounded = Math.round(minutes);
  return `${Math.floor(rounded / 60)} h ${String(rounded % 60).padStart(2, "0")} min`;
}

function megabytes(bytes: number): string {
  return bytes >= 1e9
    ? `${oneDecimal.format(bytes / 1e9)} GB`
    : `${integer.format(bytes / 1e6)} MB`;
}

const PHASE: Record<Progress["phase"], string> = {
  reading: "Reading",
  unpacking: "Unpacking",
  database: "Opening the database",
};

function downloadCsv(summary: ExportSummary, range: Range) {
  const csv = toCsv(inRange(summary.days, range));
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `health-export-daily-${range.from}-to-${range.to}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function HealthExportViewer() {
  const worker = useRef<Worker | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>({ status: "idle" });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const instance = new Worker(new URL("../export-viewer/worker.ts", import.meta.url), {
      type: "module",
      name: "health-export-reader",
    });
    instance.addEventListener("message", (event: MessageEvent<WorkerResponse>) => {
      const message = event.data;
      if (message.type === "ready") setReady(true);
      else if (message.type === "progress") {
        setState((current) =>
          current.status === "reading" ? { ...current, progress: message.progress } : current,
        );
      } else if (message.type === "result") {
        setState((current) => ({
          status: "done",
          name: current.status === "reading" ? current.name : "",
          summary: message.summary,
          seconds: message.seconds,
        }));
      } else {
        setState({ status: "error", message: message.message });
      }
    });
    instance.addEventListener("error", () =>
      setState({
        status: "error",
        message: "The viewer stopped unexpectedly. Reload the page and try again.",
      }),
    );
    worker.current = instance;
    return () => instance.terminate();
  }, []);

  const open = (file: File | undefined) => {
    if (!file || !worker.current) return;
    setState({ status: "reading", name: file.name });
    worker.current.postMessage({ type: "open", file } satisfies WorkerRequest);
  };

  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDragging(false);
    open(event.dataTransfer.files[0]);
  };

  return (
    <div className="viewer" data-ready={ready ? "true" : "false"} data-status={state.status}>
      {state.status !== "done" && (
        <label
          className={`viewer-drop${dragging ? " is-dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <input
            type="file"
            className="viewer-input"
            accept=".zip,.xml,.db,application/zip,text/xml,application/xml"
            disabled={state.status === "reading"}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              open(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <span className="viewer-drop-title">Choose your export file</span>
          <span className="viewer-drop-hint">
            <code>export.zip</code> or <code>export.xml</code> from Apple Health, or the Health
            Connect ZIP. Or drop it here.
          </span>
        </label>
      )}

      <div aria-live="polite">
        {state.status === "reading" && (
          <div className="viewer-progress">
            <p>
              {state.progress ? PHASE[state.progress.phase] : "Starting"}{" "}
              <strong>{state.name}</strong>
              {state.progress && state.progress.phase !== "database"
                ? ` · ${megabytes(state.progress.done)} of ${megabytes(state.progress.total)}`
                : ""}
            </p>
            <progress
              max={state.progress?.total ?? 1}
              value={state.progress?.phase === "database" ? undefined : (state.progress?.done ?? 0)}
            />
          </div>
        )}
      </div>
      {state.status === "error" && (
        <p className="viewer-error" role="alert">
          {state.message}
        </p>
      )}
      {state.status === "done" && (
        <Results
          name={state.name}
          summary={state.summary}
          seconds={state.seconds}
          onReset={() => setState({ status: "idle" })}
        />
      )}
    </div>
  );
}

function Results({
  name,
  summary,
  seconds,
  onReset,
}: {
  name: string;
  summary: ExportSummary;
  seconds: number;
  onReset: () => void;
}) {
  const [range, setRange] = useState<Range>(() => presetRange(summary, 365));
  const first = summary.days[0]?.date;
  const last = summary.days.at(-1)?.date;
  const rows = useMemo(() => inRange(summary.days, range), [summary, range]);
  const stats = useMemo(() => summarize(summary, range), [summary, range]);
  const granularity = granularityFor(range);

  if (!first || !last) {
    return (
      <div className="viewer-results">
        <p className="viewer-error" role="alert">
          {name} has no steps, heart rate, sleep, weight or workouts in it.
        </p>
        <button type="button" className="button" onClick={onReset}>
          Open another file
        </button>
      </div>
    );
  }

  const source = summary.format === "apple-health" ? "Apple Health" : "Health Connect";
  const setFrom = (value: string) => value && setRange((current) => ({ ...current, from: value }));
  const setTo = (value: string) => value && setRange((current) => ({ ...current, to: value }));

  return (
    <div className="viewer-results">
      <div className="viewer-file">
        <p>
          <strong>{name}</strong> · {source} · {integer.format(summary.records)} records from{" "}
          {first} to {last}, read in{" "}
          {seconds < 1 ? "under a second" : `${oneDecimal.format(seconds)} s`} on this device.
        </p>
        <button type="button" className="button" onClick={onReset}>
          Open another file
        </button>
      </div>

      <fieldset className="viewer-range">
        <legend>Dates</legend>
        <div className="viewer-presets">
          {PRESETS.map((preset) => {
            const presetValue = presetRange(summary, preset.days);
            const active = presetValue.from === range.from && presetValue.to === range.to;
            return (
              <button
                key={preset.label}
                type="button"
                className="viewer-chip"
                aria-pressed={active}
                onClick={() => setRange(presetValue)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <label>
          From
          <input
            type="date"
            min={first}
            max={range.to}
            value={range.from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            min={range.from}
            max={last}
            value={range.to}
            onChange={(event) => setTo(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="button primary"
          onClick={() => downloadCsv(summary, range)}
        >
          Download CSV
        </button>
      </fieldset>

      <ul className="viewer-cards">
        <Card tone="steps" label="Steps a day" value={stats.averageSteps} format={integer.format} />
        <Card
          tone="sleep"
          label="Sleep a night"
          value={stats.averageSleepMinutes}
          format={hoursMinutes}
        />
        <Card
          tone="heart"
          label="Resting heart rate"
          value={stats.averageRestingHeartRate}
          format={(value) => `${oneDecimal.format(value)} bpm`}
        />
        <Card
          tone="weight"
          label="Latest weight"
          value={stats.latestWeightKg}
          format={(value) => `${oneDecimal.format(value)} kg`}
          note={
            stats.weightChangeKg === undefined
              ? undefined
              : Math.abs(stats.weightChangeKg) < 0.05
                ? "No change in range"
                : `${stats.weightChangeKg > 0 ? "+" : "−"}${oneDecimal.format(Math.abs(stats.weightChangeKg))} kg in range`
          }
        />
        <Card
          tone="plain"
          label="Workouts"
          value={stats.workouts || undefined}
          format={integer.format}
          note={stats.workouts ? hoursMinutes(stats.workoutMinutes) : undefined}
        />
      </ul>

      <div className="viewer-charts">
        <Chart
          title="Steps"
          kind="bar"
          tone="steps"
          granularity={granularity}
          points={chartPoints(rows, "steps", granularity)}
          format={integer.format}
          fromZero
        />
        <Chart
          title="Sleep"
          kind="bar"
          tone="sleep"
          granularity={granularity}
          points={chartPoints(rows, "sleepMinutes", granularity)}
          format={(minutes) => `${oneDecimal.format(minutes / 60)} h`}
          fromZero
        />
        <Chart
          title="Resting heart rate"
          kind="line"
          tone="heart"
          granularity={granularity}
          points={chartPoints(rows, "restingHeartRate", granularity)}
          format={(value) => `${integer.format(value)} bpm`}
          fromZero={false}
        />
        <Chart
          title="Weight"
          kind="line"
          tone="weight"
          granularity={granularity}
          points={chartPoints(rows, "weightKg", granularity)}
          format={(value) => `${oneDecimal.format(value)} kg`}
          fromZero={false}
        />
      </div>

      {stats.workoutTypes.length > 0 && (
        <div className="table-scroll viewer-workouts">
          <table>
            <caption>Workouts by type</caption>
            <thead>
              <tr>
                <th scope="col">Type</th>
                <th scope="col">Count</th>
                <th scope="col">Total time</th>
              </tr>
            </thead>
            <tbody>
              {stats.workoutTypes.map((type) => (
                <tr key={type.type}>
                  <td>{type.type}</td>
                  <td>{integer.format(type.count)}</td>
                  <td>{hoursMinutes(type.minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <details className="viewer-sources">
        <summary>
          {summary.sources.length} {summary.sources.length === 1 ? "source" : "sources"} in this
          file
        </summary>
        <p>{summary.sources.join(", ")}</p>
        {summary.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </details>
    </div>
  );
}

function Card({
  tone,
  label,
  value,
  format,
  note,
}: {
  tone: string;
  label: string;
  value: number | undefined;
  format: (value: number) => string;
  note?: string;
}) {
  return (
    <li className={`viewer-card viewer-tone-${tone}`}>
      <span className="viewer-card-label">{label}</span>
      <strong>{value === undefined ? "–" : format(value)}</strong>
      {note && <span className="viewer-card-note">{note}</span>}
    </li>
  );
}
