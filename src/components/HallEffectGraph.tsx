import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { HallSummary } from '../utils/hallEffect';
import { buildAlignedAxis } from '../utils/graphAxis';

interface HallEffectGraphProps {
  summary: HallSummary;
}

export const HallEffectGraph: React.FC<HallEffectGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 325;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis, fitLine } = useMemo(() => {
    const xs = summary.sortedReadings.map((r) => r.magneticFieldT);
    const ys = summary.sortedReadings.map((r) => r.hallVoltageMv);

    const minX = 0;
    const maxX = xs.length > 0 ? Math.max(0.6, Math.max(...xs) * 1.1) : 0.65;
    const rawMinY = ys.length > 0 ? Math.min(0, ...ys) : -20;
    const rawMaxY = ys.length > 0 ? Math.max(0, ...ys) : 20;
    const spanY = Math.max(4, rawMaxY - rawMinY);
    const minY = rawMinY < 0 ? rawMinY - spanY * 0.12 : 0;
    const maxY = rawMaxY > 0 ? rawMaxY + spanY * 0.12 : 0;

    const builtX = buildAlignedAxis(minX, maxX, 5, { clampMinZero: true });
    const builtY = buildAlignedAxis(minY, maxY, 5);

    let line: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (
      xs.length >= 3 &&
      summary.slopeMvPerT !== null &&
      summary.interceptMv !== null
    ) {
      const minXData = Math.min(...xs);
      const maxXData = Math.max(...xs);
      line = {
        x1: minXData,
        y1: summary.slopeMvPerT * minXData + summary.interceptMv,
        x2: maxXData,
        y2: summary.slopeMvPerT * maxXData + summary.interceptMv,
      };
    }

    return { xAxis: builtX, yAxis: builtY, fitLine: line };
  }, [summary]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  const isNegativeSlope = (summary.slopeMvPerT ?? 0) < 0;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Hall Voltage Graph — V_H (mV) vs Magnetic Field B (T)
          </h2>
        </div>
        {summary.linearR2 !== null && (
          <span className="text-xs font-mono text-emerald-300">
            Linear fit R² = {summary.linearR2.toFixed(4)}
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Hall effect graph plotting signed Hall voltage V_H in millivolts versus magnetic field B in tesla"
          data-testid="hall-graph-svg"
        >
          {/* Y gridlines & ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toY(tick);
            const isZero = Math.abs(tick) < 1e-6;
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={W - pad.right}
                  y2={py}
                  stroke={isZero ? '#475569' : '#1e293b'}
                  strokeWidth={isZero ? '1.3' : '1'}
                />
                <text
                  x={pad.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* X gridlines & ticks */}
          {xAxis.ticks.map((tick) => {
            const px = toX(tick);
            return (
              <g key={`x-${tick}`}>
                <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            Magnetic Field B (T)
          </text>
          <text
            x={18}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
          >
            Hall Voltage V_H (mV)
          </text>

          {/* Bounded linear fit (no extrapolation past data) */}
          {fitLine && (
            <line
              x1={toX(fitLine.x1)}
              y1={toY(fitLine.y1)}
              x2={toX(fitLine.x2)}
              y2={toY(fitLine.y2)}
              stroke="#f59e0b"
              strokeWidth="2.4"
              data-testid="hall-fit-line"
            />
          )}

          {/* Measured Data Points */}
          {summary.sortedReadings.map((r) => (
            <circle
              key={r.id}
              cx={toX(r.magneticFieldT)}
              cy={toY(r.hallVoltageMv)}
              r="5.5"
              fill={r.hallVoltageMv < 0 ? '#38bdf8' : '#34d399'}
              stroke="#f8fafc"
              strokeWidth="1.5"
            />
          ))}

          {/* Slope & R_H Badge placed in clear corner */}
          {fitLine && summary.slopeMvPerT !== null && summary.measuredRh1e3 !== null && (
            <g data-testid="hall-slope-badge">
              <rect
                x={isNegativeSlope ? pad.left + 10 : pad.left + 10}
                y={isNegativeSlope ? pad.top + plotH - 30 : pad.top + 8}
                width="274"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 147}
                y={(isNegativeSlope ? pad.top + plotH - 30 : pad.top + 8) + 15}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                Slope = {summary.slopeMvPerT.toFixed(2)} mV/T · R_H = {summary.measuredRh1e3 >= 0 ? '+' : ''}{summary.measuredRh1e3.toFixed(3)}×10⁻³
              </text>
            </g>
          )}

          {summary.sortedReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record Hall voltage V_H across ≥3 magnetic fields B to plot V_H vs B
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
