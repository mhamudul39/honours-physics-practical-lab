import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { LASER_SOURCES, LaserGratingSummary } from '../utils/laserGrating';

interface LaserGratingGraphProps {
  summary: LaserGratingSummary;
}

export const LaserGratingGraph: React.FC<LaserGratingGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 334;
  const pad = { top: 44, right: 28, bottom: 54, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 4, 4, { fixedStep: 1, clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 0.8, 4, { clampMinZero: true }),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.order);
    const ys = pts.map((r) => r.sinTheta);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys, 0.2);

    const xAxis = buildAlignedAxis(0, Math.max(maxX + 1, 4), Math.max(maxX + 1, 4), {
      fixedStep: 1,
      clampMinZero: true,
    });
    const yAxis = buildAlignedAxis(0, Math.min(1.0, maxY * 1.15), 4, { clampMinZero: true });

    const toX = (xv: number) =>
      pad.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (yv: number) =>
      pad.top + plotH - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    // Strictly bounded to recorded [minX, maxX] — zero extrapolation past recorded orders
    const fitLine =
      pts.length >= 2 && summary.fit
        ? {
            x1: toX(minX),
            y1: toY(summary.fit.slope * minX + summary.fit.intercept),
            x2: toX(maxX),
            y2: toY(summary.fit.slope * maxX + summary.fit.intercept),
          }
        : null;

    return { xAxis, yAxis, fitLine };
  }, [summary.sortedReadings, summary.fit, plotW, plotH, pad.left, pad.top]);

  const toX = (xv: number) =>
    pad.left + ((xv - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (yv: number) =>
    pad.top + plotH - ((yv - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const dotColor = summary.recordedSetup
    ? LASER_SOURCES[summary.recordedSetup.laserId].beamHex
    : '#38bdf8';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: sin(θ) vs Diffraction Order m (Slope = λ / d)
            </h2>
          </div>
          {summary.isUnlocked && summary.fit && summary.wavelengthSlopeNm !== null && (
            <span className="text-xs font-mono text-emerald-300">
              Slope = {summary.fit.slope.toFixed(5)} → λ = {summary.wavelengthSlopeNm.toFixed(1)} nm
            </span>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto max-h-[360px] select-none bg-[#0b1120] rounded-lg border border-slate-800"
            role="img"
            aria-label="Live graph of sin theta versus diffraction order m"
          >
            {/* Legend */}
            <rect
              x={pad.left}
              y={9}
              width="386"
              height="24"
              rx="6"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1"
            />
            <circle cx={pad.left + 16} cy={21} r="4.5" fill={dotColor} />
            <text x={pad.left + 28} y={25} fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
              Recorded (m, sin θ)
            </text>
            <line
              x1={pad.left + 186}
              y1={21}
              x2={pad.left + 210}
              y2={21}
              stroke="#10b981"
              strokeWidth="2.4"
            />
            <text x={pad.left + 218} y={25} fill="#6ee7b7" fontSize="10.5" fontFamily="monospace">
              Best-Fit Line (λ / d)
            </text>

            {/* Horizontal grid & Y ticks */}
            {plot.yAxis.ticks.map((tick) => {
              const py = toY(tick);
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={pad.left + plotW}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 8}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid & X ticks */}
            {plot.xAxis.ticks.map((tick) => {
              const px = toX(tick);
              return (
                <g key={`x-${tick}`}>
                  <line
                    x1={px}
                    y1={pad.top}
                    x2={px}
                    y2={pad.top + plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={pad.top + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Plot frame */}
            <rect
              x={pad.left}
              y={pad.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#475569"
              strokeWidth="1.2"
            />

            {/* Axis Titles */}
            <text
              x={pad.left + plotW / 2}
              y={H - 12}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Diffraction Order m
            </text>
            <text
              x={20}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
            >
              sin(θ)
            </text>

            {/* Best-fit line strictly within recorded range */}
            {plot.fitLine && (
              <line
                x1={plot.fitLine.x1}
                y1={plot.fitLine.y1}
                x2={plot.fitLine.x2}
                y2={plot.fitLine.y2}
                stroke="#10b981"
                strokeWidth="2.5"
              />
            )}

            {/* Recorded points */}
            {summary.sortedReadings.map((r) => {
              const cx = toX(r.order);
              const cy = toY(r.sinTheta);
              return (
                <g key={r.id}>
                  <circle cx={cx} cy={cy} r="5.2" fill={dotColor} stroke="#0b1120" strokeWidth="1.5" />
                  <text
                    x={cx}
                    y={cy - 10}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    m={r.order}
                  </text>
                </g>
              );
            })}

            {/* Empty State */}
            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch Laser ON and record ≥ 3 diffraction orders to plot sin(θ) vs m
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
