/**
 * A small SVG chart for the export viewer: bars for daily totals, a line for
 * readings. Geometry is set with SVG attributes and colour with classes, never
 * `style` attributes, which the site's CSP does not allow.
 */
import type { Granularity, Point } from "../../export-viewer/view";

const WIDTH = 640;
const HEIGHT = 220;
const PAD = { top: 12, right: 12, bottom: 26, left: 48 };

type Props = {
  title: string;
  points: readonly Point[];
  kind: "bar" | "line";
  tone: "steps" | "sleep" | "heart" | "weight";
  granularity: Granularity;
  format: (value: number) => string;
  /** Start the value axis at zero (totals) or near the data (readings). */
  fromZero: boolean;
};

const PERIOD: Record<Granularity, string> = {
  day: "per day",
  week: "weekly average",
  month: "monthly average",
};

function niceDate(date: string, granularity: Granularity): string {
  const value = new Date(`${date}T00:00:00Z`);
  return value.toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: granularity === "month" ? undefined : "numeric",
    month: "short",
    year: granularity === "day" ? undefined : "numeric",
  });
}

export function Chart({ title, points, kind, tone, granularity, format, fromZero }: Props) {
  if (points.length === 0) {
    return (
      <figure className={`viewer-chart viewer-tone-${tone}`}>
        <figcaption>{title}</figcaption>
        <p className="viewer-empty">No data in this range.</p>
      </figure>
    );
  }
  const values = points.map((point) => point.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  let low = fromZero ? 0 : min - (max - min) * 0.15;
  let high = max + (max - low) * 0.08;
  if (high === low) {
    high = low + 1;
    low = fromZero ? 0 : low - 1;
  }
  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const step = innerWidth / points.length;
  const x = (index: number) => PAD.left + step * index + step / 2;
  const y = (value: number) => PAD.top + innerHeight - ((value - low) / (high - low)) * innerHeight;
  const label = `${title}, ${PERIOD[granularity]}, ${niceDate(points[0]!.start, granularity)} to ${niceDate(points.at(-1)!.start, granularity)}: average ${format(average)}, lowest ${format(min)}, highest ${format(max)}.`;
  const barWidth = Math.max(1, step * 0.72);
  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`,
    )
    .join(" ");

  return (
    <figure className={`viewer-chart viewer-tone-${tone}`}>
      <figcaption>
        {title} <span>{PERIOD[granularity]}</span>
      </figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
        <line className="axis" x1={PAD.left} x2={WIDTH - PAD.right} y1={y(low)} y2={y(low)} />
        <line className="grid" x1={PAD.left} x2={WIDTH - PAD.right} y1={y(high)} y2={y(high)} />
        <text className="tick" x={PAD.left - 6} y={y(high) + 4} textAnchor="end">
          {format(high)}
        </text>
        <text className="tick" x={PAD.left - 6} y={y(low) + 4} textAnchor="end">
          {format(low)}
        </text>
        <text className="tick" x={PAD.left} y={HEIGHT - 6}>
          {niceDate(points[0]!.start, granularity)}
        </text>
        <text className="tick" x={WIDTH - PAD.right} y={HEIGHT - 6} textAnchor="end">
          {niceDate(points.at(-1)!.start, granularity)}
        </text>
        {kind === "bar" ? (
          points.map((point, index) => (
            <rect
              key={point.start}
              className="mark"
              x={x(index) - barWidth / 2}
              y={y(point.value)}
              width={barWidth}
              height={Math.max(0, y(low) - y(point.value))}
              rx={Math.min(3, barWidth / 3)}
            >
              <title>{`${niceDate(point.start, granularity)}: ${format(point.value)}`}</title>
            </rect>
          ))
        ) : (
          <>
            <path className="line" d={line} />
            {points.length <= 120 &&
              points.map((point, index) => (
                <circle key={point.start} className="mark" cx={x(index)} cy={y(point.value)} r={3}>
                  <title>{`${niceDate(point.start, granularity)}: ${format(point.value)}`}</title>
                </circle>
              ))}
          </>
        )}
      </svg>
    </figure>
  );
}
