import { formatNumber } from "../format";

type Point = { label: string; value: number };

const W = 640;
const H = 240;
const PAD = { top: 32, right: 24, bottom: 32, left: 24 };

/** One series, labelled on the chart (first, peak, last), no legend. Inline SVG, no library. */
export function LineChart({ points, title }: { points: Point[]; title: string }) {
  if (points.length < 2) return null;
  const max = Math.max(...points.map((p) => p.value), 1);
  const x = (i: number) => PAD.left + (i * (W - PAD.left - PAD.right)) / (points.length - 1);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const peak = points.reduce((best, p, i) => (p.value > (points[best]?.value ?? 0) ? i : best), 0);
  const labelled = new Set([0, peak, points.length - 1]);
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-base font-semibold">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${points.map((p) => `${p.label} ${formatNumber(p.value)}`).join(", ")}`} className="h-auto w-full">
        <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} className="stroke-border" strokeWidth={1} />
        <path d={path} fill="none" className="stroke-chart-1" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={p.label}>
            <circle cx={x(i)} cy={y(p.value)} r={4} className="fill-chart-1" />
            {labelled.has(i) && (
              <text x={x(i)} y={y(p.value) - 12} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} className="fill-foreground font-mono text-sm">
                {formatNumber(p.value)}
              </text>
            )}
            <text x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} className="fill-muted-foreground text-xs">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
