import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  TransmitterReading,
  TransmitterSummary,
  computeModIndexFromEnvelope,
} from '../utils/radioTransmitter';

interface RadioTransmitterGraphProps {
  readings: TransmitterReading[];
  summary: TransmitterSummary;
}

export const RadioTransmitterGraph: React.FC<RadioTransmitterGraphProps> = ({
  readings,
  summary,
}) => {
  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.modAmpV - b.modAmpV),
    [readings]
  );

  const W = 620;
  const H = 310;
  const pad = { top: 24, right: 28, bottom: 52, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    const xs = sorted.map((r) => r.modAmpV);
    const ys = sorted.map((r) => computeModIndexFromEnvelope(r.aMaxV, r.aMinV));
    const minX = xs.length > 0 ? Math.min(0, ...xs) : 0;
    const maxX = xs.length > 0 ? Math.max(...xs) : 2.5;
    const minY = 0;
    const maxY = ys.length > 0 ? Math.max(1.0, ...ys) : 1.0;

    return {
      xAxis: buildAlignedAxis(minX, maxX, 5, { clampMinZero: true }),
      yAxis: buildAlignedAxis(minY, maxY, 5, { clampMinZero: true }),
    };
  }, [sorted]);

  const toX = (v: number) =>
    pad.left + ((v - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (m: number) =>
    pad.top + plotH - ((m - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  // Strictly bounded OLS fit segment [fitMinVm, fitMaxVm] (zero extrapolation)
  const fitLine = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.olsSlopePerV === null ||
      summary.olsIntercept === null ||
      summary.fitMinVm === null ||
      summary.fitMaxVm === null
    ) {
      return null;
    }
    const x1 = summary.fitMinVm;
    const x2 = summary.fitMaxVm;
    const y1 = Math.max(yAxis.min, Math.min(yAxis.max, summary.olsSlopePerV * x1 + summary.olsIntercept));
    const y2 = Math.max(yAxis.min, Math.min(yAxis.max, summary.olsSlopePerV * x2 + summary.olsIntercept));
    return { x1: toX(x1), y1: toY(y1), x2: toX(x2), y2: toY(y2) };
  }, [summary, xAxis, yAxis]);

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Modulation Index m vs Modulating Amplitude V_m
          </h2>
        </div>
        {summary.isUnlocked && summary.olsSlopePerV !== null && (
          <span
            className="text-xs font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-1 rounded-md"
            data-testid="tx-graph-slope"
          >
            Slope k_m = {summary.olsSlopePerV.toFixed(3)} V⁻¹
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Graph of AM modulation index m versus audio modulating signal amplitude V_m in volts"
          data-testid="tx-graph-svg"
        >
          {/* Gridlines & Y ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={W - pad.right}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Gridlines & X ticks */}
          {xAxis.ticks.map((tick) => {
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
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={W - pad.right}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* 100% Modulation Limit Reference Line (m = 1.0) */}
          {1.0 >= yAxis.min && 1.0 <= yAxis.max && (
            <g>
              <line
                x1={pad.left}
                y1={toY(1.0)}
                x2={W - pad.right}
                y2={toY(1.0)}
                stroke="#f59e0b"
                strokeWidth="1.2"
                strokeDasharray="5 4"
                opacity="0.7"
              />
              <text
                x={W - pad.right - 4}
                y={toY(1.0) - 5}
                textAnchor="end"
                fill="#fcd34d"
                fontSize="9.5"
                fontFamily="monospace"
              >
                m = 1.00 (100% AM limit)
              </text>
            </g>
          )}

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
            Modulating Signal Amplitude V_m (V)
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
            Modulation Index m
          </text>

          {/* Strictly bounded OLS fit line */}
          {fitLine && (
            <line
              x1={fitLine.x1}
              y1={fitLine.y1}
              x2={fitLine.x2}
              y2={fitLine.y2}
              stroke="#10b981"
              strokeWidth="2.4"
              data-testid="tx-ols-fit"
            />
          )}

          {/* Recorded Data Points */}
          {sorted.map((r) => {
            const m = computeModIndexFromEnvelope(r.aMaxV, r.aMinV);
            return (
              <circle
                key={r.id}
                cx={toX(r.modAmpV)}
                cy={toY(m)}
                r="5"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            );
          })}

          {sorted.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record envelope readings across V_m to plot m vs V_m
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
