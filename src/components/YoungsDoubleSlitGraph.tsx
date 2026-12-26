import React from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  YOUNGS_CENTRAL_ZERO_MM,
  YOUNGS_LIGHT_SOURCES,
  YoungsLightSourceId,
  YoungsSummary,
} from '../utils/youngsDoubleSlit';

interface YoungsDoubleSlitGraphProps {
  sourceId: YoungsLightSourceId;
  summary: YoungsSummary;
}

/**
 * Builds strictly evenly-stepped integer ticks for Fringe Order n (never skipping any tick).
 */
function buildIntegerOrderTicks(orders: number[]): { min: number; max: number; ticks: number[] } {
  if (orders.length === 0) {
    return { min: -2, max: 4, ticks: [-2, -1, 0, 1, 2, 3, 4] };
  }
  const rawMin = Math.min(...orders, 0);
  const rawMax = Math.max(...orders, 3);
  const min = Math.floor(rawMin);
  const max = Math.ceil(rawMax);
  const span = Math.max(3, max - min);
  const step = span <= 7 ? 1 : 2;
  const alignedMin = Math.floor(min / step) * step;
  const alignedMax = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = alignedMin; v <= alignedMax; v += step) {
    ticks.push(v);
  }
  return { min: alignedMin, max: alignedMax, ticks };
}

export const YoungsDoubleSlitGraph: React.FC<YoungsDoubleSlitGraphProps> = ({
  sourceId,
  summary,
}) => {
  const readings = summary.evaluatedReadings;
  const sourceSpec = YOUNGS_LIGHT_SOURCES[sourceId];

  const padL = 70;
  const padR = 26;
  const padT = 22;
  const padB = 54;
  const plotW = 580 - padL - padR; // 484
  const plotH = 304 - padT - padB; // 228

  const xAxis = buildIntegerOrderTicks(readings.map((r) => r.fringeOrder));
  const toPxX = (n: number) =>
    padL + ((n - xAxis.min) / (xAxis.max - xAxis.min || 1)) * plotW;

  const yValues =
    readings.length > 0
      ? readings.map((r) => r.positionMm)
      : [YOUNGS_CENTRAL_ZERO_MM - 2, YOUNGS_CENTRAL_ZERO_MM + 4];
  const minYRaw = Math.min(...yValues);
  const maxYRaw = Math.max(...yValues);
  const ySpan = Math.max(2.0, maxYRaw - minYRaw);
  const yAxis = buildAlignedAxis(
    Math.max(0, minYRaw - ySpan * 0.16),
    maxYRaw + ySpan * 0.16,
    5,
    { minSpan: 2.0, maxTicks: 6 }
  );
  const toPxY = (mm: number) =>
    padT + plotH - ((mm - yAxis.min) / (yAxis.max - yAxis.min || 1)) * plotH;

  // Clip OLS straight line x = x0 + β·n cleanly within plot bounds
  let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
  if (summary.slopeFit) {
    const { slopeBetaMm, interceptMm } = summary.slopeFit;
    let nStart = xAxis.min;
    let nEnd = xAxis.max;
    let yStart = interceptMm + slopeBetaMm * nStart;
    let yEnd = interceptMm + slopeBetaMm * nEnd;

    if (yStart < yAxis.min) {
      yStart = yAxis.min;
      nStart = (yStart - interceptMm) / slopeBetaMm;
    } else if (yStart > yAxis.max) {
      yStart = yAxis.max;
      nStart = (yStart - interceptMm) / slopeBetaMm;
    }

    if (yEnd > yAxis.max) {
      yEnd = yAxis.max;
      nEnd = (yEnd - interceptMm) / slopeBetaMm;
    } else if (yEnd < yAxis.min) {
      yEnd = yAxis.min;
      nEnd = (yEnd - interceptMm) / slopeBetaMm;
    }

    if (nEnd > nStart) {
      fitLine = {
        x1: toPxX(nStart),
        y1: toPxY(yStart),
        x2: toPxX(nEnd),
        y2: toPxY(yEnd),
      };
    }
  }

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Fringe Position x_n vs Fringe Order n
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          x_n = x₀ + β · n &nbsp;⇒&nbsp; Slope = Fringe Width β
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          Bright fringe micrometer position x_n (mm) plotted against integer fringe order n. Because consecutive interference fringes are equally spaced, the points form a straight line whose slope equals fringe width β (mm/fringe).
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 580 304"
            className="w-full max-w-[660px] mx-auto block"
            data-testid="yds-graph-svg"
            role="img"
            aria-label="Graph of bright fringe position in millimeters versus integer fringe order showing a linear slope equal to fringe width beta"
          >
            <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

            {/* Y-axis ticks (evenly stepped, never skipped) */}
            {yAxis.ticks.map((tick, idx) => {
              const py = toPxY(tick);
              return (
                <g key={`yy-${idx}`}>
                  <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                  <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1.2" />
                  <text
                    x={padL - 8}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(Math.max(1, yAxis.decimals))}
                  </text>
                </g>
              );
            })}

            {/* X-axis integer order ticks (evenly stepped, never skipped) */}
            {xAxis.ticks.map((tick, idx) => {
              const px = toPxX(tick);
              const label = tick > 0 ? `+${tick}` : `${tick}`;
              return (
                <g key={`yx-${idx}`}>
                  <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <line
                    x1={px}
                    y1={padT + plotH}
                    x2={px}
                    y2={padT + plotH + 5}
                    stroke="#64748b"
                    strokeWidth="1.2"
                  />
                  <text
                    x={px}
                    y={padT + plotH + 19}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={padL + plotW}
              y2={padT + plotH}
              stroke="#64748b"
              strokeWidth="1.6"
            />

            {/* OLS Best-Fit Straight Line */}
            {fitLine && (
              <line
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke={sourceSpec.colorHex}
                strokeWidth="2.1"
                opacity="0.9"
              />
            )}

            {/* Recorded Bright Fringe Scatter Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={toPxX(r.fringeOrder)}
                cy={toPxY(r.positionMm)}
                r="5.5"
                fill={sourceSpec.colorHex}
                stroke="#0f172a"
                strokeWidth="1.6"
              />
            ))}

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y="293"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontWeight="600"
            >
              Fringe Order n (integer)
            </text>
            <text
              x="18"
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontWeight="600"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              Fringe Position x_n (mm)
            </text>

            {readings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Record bright fringe positions to plot x_n versus n
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: sourceSpec.colorHex }}
              />
              Recorded Bright Fringes ({summary.totalReadings})
            </span>
          </div>
          {summary.isUnlocked && summary.slopeFit ? (
            <span className="text-amber-300" data-testid="yds-graph-slope-readout">
              Slope β = {summary.slopeFit.slopeBetaMm.toFixed(4)} mm/fringe · R² ={' '}
              {summary.slopeFit.rSquared.toFixed(5)}
            </span>
          ) : (
            <span className="text-slate-500">
              Record at least {summary.minReadingsRequired} distinct bright fringes to display fitted slope β
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
