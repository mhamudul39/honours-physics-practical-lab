import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { OpAmpAmpSummary } from '../utils/opAmpAmplifier';

interface OpAmpAmplifierGraphProps {
  summary: OpAmpAmpSummary;
}

export const OpAmpAmplifierGraph: React.FC<OpAmpAmplifierGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 324;
  const pad = { top: 34, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 10, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 12, 6, { clampMinZero: true }),
      };
    }
    const xs = pts.map((r) => r.ratio);
    const ys = pts.map((r) => r.measuredGainMag);
    const rawMinX = Math.min(...xs);
    const rawMaxX = Math.max(...xs);
    const rawMinY = Math.min(...ys);
    const rawMaxY = Math.max(...ys);

    return {
      xAxis: buildAlignedAxis(rawMinX, Math.max(rawMaxX, rawMinX + 1), 5, {
        clampMinZero: true,
      }),
      yAxis: buildAlignedAxis(rawMinY, Math.max(rawMaxY, rawMinY + 1), 5, {
        clampMinZero: true,
      }),
    };
  }, [summary.sortedReadings]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  // Bounded OLS fit segment strictly within each mode's recorded [minRatio, maxRatio]
  const invFit = useMemo(() => {
    const rows = summary.invertingReadings;
    const stats = summary.invertingStats;
    if (!stats || stats.slope === null || stats.intercept === null || rows.length < 2) {
      return null;
    }
    const x1 = Math.min(...rows.map((r) => r.ratio));
    const x2 = Math.max(...rows.map((r) => r.ratio));
    const y1 = stats.slope * x1 + stats.intercept;
    const y2 = stats.slope * x2 + stats.intercept;
    return {
      x1: toX(x1),
      y1: Math.max(pad.top, Math.min(pad.top + plotH, toY(y1))),
      x2: toX(x2),
      y2: Math.max(pad.top, Math.min(pad.top + plotH, toY(y2))),
    };
  }, [summary.invertingReadings, summary.invertingStats, xAxis, yAxis]);

  const nonInvFit = useMemo(() => {
    const rows = summary.nonInvertingReadings;
    const stats = summary.nonInvertingStats;
    if (!stats || stats.slope === null || stats.intercept === null || rows.length < 2) {
      return null;
    }
    const x1 = Math.min(...rows.map((r) => r.ratio));
    const x2 = Math.max(...rows.map((r) => r.ratio));
    const y1 = stats.slope * x1 + stats.intercept;
    const y2 = stats.slope * x2 + stats.intercept;
    return {
      x1: toX(x1),
      y1: Math.max(pad.top, Math.min(pad.top + plotH, toY(y1))),
      x2: toX(x2),
      y2: Math.max(pad.top, Math.min(pad.top + plotH, toY(y2))),
    };
  }, [summary.nonInvertingReadings, summary.nonInvertingStats, xAxis, yAxis]);

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Voltage Gain Graph — Measured Gain Magnitude |A_v| vs Ratio R_f / R₁
          </h2>
        </div>
        {summary.isUnlocked && summary.meanErrorPct !== null && (
          <span className="text-xs font-mono text-emerald-300">
            Mean Gain Error = {summary.meanErrorPct.toFixed(2)}%
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Live graph of measured op-amp voltage gain magnitude versus resistor ratio R_f over R_1 for inverting and non-inverting modes"
          data-testid="opamp-amp-graph-svg"
        >
          {/* X Grid & Ticks */}
          {xAxis.ticks.map((t) => {
            const px = toX(t);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {t.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Y Grid & Ticks */}
          {yAxis.ticks.map((t) => {
            const py = toY(t);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={W - pad.right}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {t.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Bounded OLS Fit Lines */}
          {invFit && (
            <line
              x1={invFit.x1}
              y1={invFit.y1}
              x2={invFit.x2}
              y2={invFit.y2}
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="5 4"
              data-testid="opamp-amp-fit-inv"
            />
          )}
          {nonInvFit && (
            <line
              x1={nonInvFit.x1}
              y1={nonInvFit.y1}
              x2={nonInvFit.x2}
              y2={nonInvFit.y2}
              stroke="#34d399"
              strokeWidth="2"
              strokeDasharray="5 4"
              data-testid="opamp-amp-fit-noninv"
            />
          )}

          {/* Inverting Data Points (Sky Blue Circles) */}
          {summary.invertingReadings.map((r, idx) => (
            <circle
              key={r.id}
              cx={toX(r.ratio)}
              cy={toY(r.measuredGainMag)}
              r="5"
              fill="#38bdf8"
              stroke="#0b1120"
              strokeWidth="1.5"
              data-testid={`opamp-amp-inv-pt-${idx}`}
            />
          ))}

          {/* Non-Inverting Data Points (Emerald Squares) */}
          {summary.nonInvertingReadings.map((r, idx) => {
            const cx = toX(r.ratio);
            const cy = toY(r.measuredGainMag);
            return (
              <rect
                key={r.id}
                x={cx - 4.5}
                y={cy - 4.5}
                width="9"
                height="9"
                rx="1.5"
                fill="#10b981"
                stroke="#0b1120"
                strokeWidth="1.4"
                data-testid={`opamp-amp-noninv-pt-${idx}`}
              />
            );
          })}

          {/* Legend */}
          {summary.sortedReadings.length > 0 && (
            <g transform={`translate(${pad.left + 12}, ${pad.top + 8})`}>
              <rect x="0" y="0" width="330" height="22" rx="4" fill="#0f172a" fillOpacity="0.9" stroke="#334155" strokeWidth="1" />
              <circle cx="14" cy="11" r="4" fill="#38bdf8" />
              <text x="24" y="14.5" fill="#bae6fd" fontSize="9.3" fontFamily="monospace">
                Inverting (180°, R_f/R₁)
              </text>
              <rect x="174" y="7" width="8" height="8" rx="1" fill="#10b981" />
              <text x="188" y="14.5" fill="#a7f3d0" fontSize="9.3" fontFamily="monospace">
                Non-Inv (0°, 1+R_f/R₁)
              </text>
            </g>
          )}

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 8}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            Resistor Ratio R_f / R₁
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
            Measured Gain |A_v|
          </text>

          {summary.sortedReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Switch ±15 V Power ON & record ≥3 gain readings to plot |A_v| vs R_f / R₁
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
