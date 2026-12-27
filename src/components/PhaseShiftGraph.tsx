import React, { useMemo } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PsoReading, PsoSummary } from '../utils/phaseShiftOscillator';

interface PhaseShiftGraphProps {
  readings: PsoReading[];
  summary: PsoSummary;
}

export const PhaseShiftGraph: React.FC<PhaseShiftGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 560;
  const height = 310;
  const padL = 66;
  const padR = 24;
  const padT = 22;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.invRcKPerSec - b.invRcKPerSec),
    [readings]
  );

  const xAxis = useMemo(() => {
    if (sorted.length === 0) {
      return buildAlignedAxis(0, 25, 5, { clampMinZero: true });
    }
    const maxX = Math.max(...sorted.map((r) => r.invRcKPerSec));
    return buildAlignedAxis(0, maxX * 1.15, 5, { clampMinZero: true });
  }, [sorted]);

  const yAxis = useMemo(() => {
    if (sorted.length === 0) {
      return buildAlignedAxis(0, 1600, 5, { clampMinZero: true });
    }
    const maxY = Math.max(...sorted.map((r) => r.measuredFreqHz));
    return buildAlignedAxis(0, maxY * 1.15, 5, { clampMinZero: true });
  }, [sorted]);

  const toX = (val: number) =>
    padL + ((val - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (val: number) =>
    padT + plotH - ((val - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const fit = summary.fit;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Measured Frequency f vs 1 / (R C)
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Physical relation: f = [1 / (2π √6)] · [1 / (R C)]
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          Measured oscillation frequency f = 1 / T (Hz) plotted against 1 / (R C) (× 10³ s⁻¹). The best-fit straight line spans strictly across your recorded range (no extrapolation), with slope equal to 1 / (2π √6).
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[640px] mx-auto h-auto block select-none bg-[#0b1120] rounded-lg border border-slate-800/80"
            role="img"
            aria-label="Graph of measured phase-shift oscillator frequency f in Hz versus 1 over R C"
            data-testid="pso-graph-svg"
          >
            {/* Horizontal grid & Y ticks */}
            {yAxis.ticks.map((tick) => {
              const y = toY(tick);
              return (
                <g key={`yt-${tick}`}>
                  <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <line x1={padL - 4} y1={y} x2={padL} y2={y} stroke="#64748b" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid & X ticks */}
            {xAxis.ticks.map((tick) => {
              const x = toX(tick);
              return (
                <g key={`xt-${tick}`}>
                  <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 4} stroke="#64748b" strokeWidth="1" />
                  <text
                    x={x}
                    y={padT + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={height - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
            >
              Inverse Time Constant 1 / (R C) (× 10³ s⁻¹)
            </text>
            <text
              x={16}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
              transform={`rotate(-90 16 ${padT + plotH / 2})`}
            >
              Measured Frequency f (Hz)
            </text>

            {/* Best-fit line strictly within [fit.minX, fit.maxX] — zero extrapolation */}
            {fit && !summary.stageMismatch && (
              <line
                x1={toX(fit.minX)}
                y1={toY(fit.slopeHzPerK * fit.minX + fit.interceptHz)}
                x2={toX(fit.maxX)}
                y2={toY(fit.slopeHzPerK * fit.maxX + fit.interceptHz)}
                stroke="#f59e0b"
                strokeWidth="2.2"
                data-testid="pso-fit-line"
              />
            )}

            {/* Recorded Data Points */}
            {sorted.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.invRcKPerSec)}
                cy={toY(r.measuredFreqHz)}
                r="4.5"
                fill="#34d399"
                stroke="#0b1120"
                strokeWidth="1.4"
              />
            ))}

            {sorted.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Record at least 3 distinct R–C settings to plot f vs 1/(RC)
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              Measured Frequency f = 1/T
            </span>
            {fit && !summary.stageMismatch && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-4 h-0.5 bg-amber-400 inline-block" />
                Best-Fit Line (Recorded Range Only)
              </span>
            )}
          </div>
          {summary.isUnlocked && fit && (
            <span className="text-amber-300" data-testid="pso-graph-slope">
              Slope df / d(1/RC) = {fit.experimentalConst.toFixed(5)}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
