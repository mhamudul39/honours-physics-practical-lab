import React, { useMemo } from 'react';
import {
  KirchhoffReading,
  KirchhoffSummary,
  MIN_READINGS_FOR_KIRCHHOFF,
} from '../utils/kirchhoffsLaws';
import { buildAlignedAxis } from '../utils/graphAxis';

interface KirchhoffsLawsGraphSectionProps {
  readings: KirchhoffReading[];
  summary: KirchhoffSummary;
  resultUnlocked: boolean;
}

export const KirchhoffsLawsGraphSection: React.FC<
  KirchhoffsLawsGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const width = 660;
  const height = 350;
  const pad = { left: 70, right: 28, top: 26, bottom: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Use the SAME equal-step aligned axis [0, max] for BOTH X (I2 + I3) and Y (I1)
  // so ticks never skip and y = x is an exact diagonal from (0, 0) to (max, max).
  const axis = useMemo(() => {
    if (readings.length === 0) {
      return buildAlignedAxis(0, 0.6, 6, { clampMinZero: true, fixedStep: 0.1 });
    }
    const maxCurrent = Math.max(
      ...readings.map((r) => Math.max(r.i1A, r.i2PlusI3A))
    );
    return buildAlignedAxis(0, Math.max(0.2, maxCurrent * 1.15), 5, {
      clampMinZero: true,
      minSpan: 0.2,
    });
  }, [readings]);

  const axisMax = axis.max;

  const toSvgX = (val: number) =>
    pad.left +
    (Math.max(0, Math.min(axisMax, val)) / Math.max(1e-6, axisMax)) * plotW;
  const toSvgY = (val: number) =>
    pad.top +
    plotH -
    (Math.max(0, Math.min(axisMax, val)) / Math.max(1e-6, axisMax)) * plotH;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — Junction Current I₁ vs (I₂ + I₃)
        </h2>
        {resultUnlocked && summary.meanKclPercentDiff !== null ? (
          <span
            data-testid="kl-kcl-badge"
            className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 rounded-md"
          >
            Mean KCL % Diff = {summary.meanKclPercentDiff.toFixed(2)}% (Points on y = x)
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Reference y = x line unlocks at {MIN_READINGS_FOR_KIRCHHOFF} distinct circuit settings
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Kirchhoff's Current Law graph plotting branch current I1 in amperes on the y-axis against I2 plus I3 in amperes on the x-axis"
          data-testid="kirchhoff-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Horizontal grid lines & Y-axis ticks */}
          {axis.ticks.map((tick) => {
            const py = toSvgY(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke={tick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={tick === 0 ? 1.5 : 1}
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {tick.toFixed(axis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines & X-axis ticks */}
          {axis.ticks.map((tick) => {
            const px = toSvgX(tick);
            return (
              <g key={`x-${tick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke={tick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={tick === 0 ? 1.5 : 1}
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {tick.toFixed(axis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes border */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />

          {/* Reference y = x line (I1 = I2 + I3) — unlocked ONLY at >= 3 distinct settings */}
          {resultUnlocked && (
            <g data-testid="kl-y-eq-x-line">
              <line
                x1={toSvgX(0)}
                y1={toSvgY(0)}
                x2={toSvgX(axisMax)}
                y2={toSvgY(axisMax)}
                stroke="#34d399"
                strokeWidth="2.4"
                strokeDasharray="6 4"
              />
              <rect
                x={toSvgX(axisMax * 0.68) - 71}
                y={toSvgY(axisMax * 0.68) - 34}
                width="142"
                height="22"
                rx="5"
                fill="#06291e"
                stroke="#10b981"
                strokeWidth="1"
              />
              <text
                x={toSvgX(axisMax * 0.68)}
                y={toSvgY(axisMax * 0.68) - 19}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                y = x (I₁ = I₂ + I₃)
              </text>
            </g>
          )}

          {/* Origin marker */}
          <circle cx={toSvgX(0)} cy={toSvgY(0)} r="3.2" fill="#64748b" />

          {/* Recorded student points (I2 + I3, I1) */}
          {readings.map((r) => {
            const cx = toSvgX(r.i2PlusI3A);
            const cy = toSvgY(r.i1A);
            return (
              <g key={r.id} data-testid="kl-graph-point">
                <circle cx={cx} cy={cy} r="7.5" fill="#f59e0b" fillOpacity="0.22" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.8"
                  fill="#fbbf24"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                >
                  <title>{`#${r.index}: I₂+I₃ = ${r.i2PlusI3A.toFixed(3)} A, I₁ = ${r.i1A.toFixed(3)} A`}</title>
                </circle>
              </g>
            );
          })}

          {/* Empty state guidance inside plot */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12.5"
              fontFamily="DM Sans, sans-serif"
            >
              Choose battery &amp; resistor settings and add readings to plot I₁ versus (I₂ + I₃)
            </text>
          )}

          {/* X-axis title */}
          <text
            x={pad.left + plotW / 2}
            y={height - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            Sum of Leaving Currents I₂ + I₃ (A)
          </text>

          {/* Y-axis title */}
          <text
            x="18"
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
            data-testid="kl-y-axis-label"
          >
            Entering Current I₁ (A)
          </text>
        </svg>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"
              aria-hidden="true"
            />
            Measured Readings (I₂ + I₃, I₁)
          </span>
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span
                className="w-4 h-0 border-t-2 border-dashed border-emerald-400 inline-block"
                aria-hidden="true"
              />
              Theoretical KCL Line: y = x (I₁ = I₂ + I₃)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
