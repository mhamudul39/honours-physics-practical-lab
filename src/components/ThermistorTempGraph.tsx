import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { THERMISTOR_TYPES, ThermistorSummary } from '../utils/thermistorTemp';

interface ThermistorTempGraphProps {
  summary: ThermistorSummary;
}

export const ThermistorTempGraph: React.FC<ThermistorTempGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 334;
  const pad = { top: 44, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(2.7, 3.4, 5),
        yAxis: buildAlignedAxis(6.0, 10.0, 4),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.invT1000);
    const ys = pts.map((r) => r.lnR);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const spanX = Math.max(0.15, maxX - minX);
    const spanY = Math.max(0.5, maxY - minY);

    const xAxis = buildAlignedAxis(minX - spanX * 0.12, maxX + spanX * 0.12, 5);
    const yAxis = buildAlignedAxis(minY - spanY * 0.12, maxY + spanY * 0.12, 4);

    const toX = (x: number) =>
      pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (y: number) =>
      pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    // Strictly bounded to recorded [minX, maxX] — zero extrapolation
    const fitLine =
      pts.length >= 2 && summary.fit
        ? {
            x1: toX(minX),
            y1: toY(summary.fit.slopePer1000K * minX + summary.fit.intercept),
            x2: toX(maxX),
            y2: toY(summary.fit.slopePer1000K * maxX + summary.fit.intercept),
          }
        : null;

    return { xAxis, yAxis, fitLine };
  }, [summary.sortedReadings, summary.fit, plotW, plotH, pad.left, pad.top]);

  const toX = (x: number) =>
    pad.left + ((x - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const specLabel = summary.recordedThermistorId
    ? THERMISTOR_TYPES[summary.recordedThermistorId].shortLabel
    : 'NTC Thermistor';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: ln(R) vs 1000/T — Linear Determination of B ({specLabel})
            </h2>
          </div>
          {summary.isUnlocked && summary.measuredBetaK !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="th-graph-beta">
              Slope × 1000 → B = {summary.measuredBetaK.toFixed(1)} K
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Natural logarithm of thermistor resistance ln(R) versus 1000/T linear graph"
            data-testid="th-graph-svg"
          >
            {/* Legend above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="440"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <circle cx="18" cy="12" r="3.8" fill="#38bdf8" />
              <text x="28" y="16" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                Recorded (1000/T, ln R)
              </text>
              <line x1="210" y1="12" x2="232" y2="12" stroke="#10b981" strokeWidth="2.4" />
              <text x="238" y="16" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                Best-Fit Line (Slope = B/1000)
              </text>
            </g>

            {/* Horizontal gridlines & Y ticks */}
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

            {/* Vertical gridlines & X ticks */}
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
              y={H - 10}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Reciprocal Temperature 1000 / T (K⁻¹)
            </text>
            <text
              x="16"
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
            >
              ln(R) [R in Ω]
            </text>

            {/* Bounded Best-Fit Line */}
            {plot.fitLine && (
              <line
                x1={plot.fitLine.x1}
                y1={plot.fitLine.y1}
                x2={plot.fitLine.x2}
                y2={plot.fitLine.y2}
                stroke="#10b981"
                strokeWidth="2.4"
              />
            )}

            {/* Recorded Data Points */}
            {summary.sortedReadings.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.invT1000)}
                cy={toY(r.lnR)}
                r="4.5"
                fill="#38bdf8"
                stroke="#0b1120"
                strokeWidth="1.5"
              />
            ))}

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch Heater &amp; Ohmmeter ON and record ≥ 3 temperatures to plot ln(R) vs 1000/T
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
