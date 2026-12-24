import React, { useMemo } from 'react';
import {
  MIN_READINGS_FOR_POB,
  PobReading,
  PobSummary,
} from '../utils/postOfficeBox';
import { buildAlignedAxis } from '../utils/graphAxis';

interface PostOfficeBoxGraphSectionProps {
  readings: PobReading[];
  summary: PobSummary;
  resultUnlocked: boolean;
}

export const PostOfficeBoxGraphSection: React.FC<
  PostOfficeBoxGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const width = 660;
  const height = 344;
  const pad = { left: 72, right: 28, top: 26, bottom: 58 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Equal-step X-axis (setting index 0..N, step 1) and auto-scaled equal-step Y-axis (X in Ω)
  const { xAxis, yAxis } = useMemo(() => {
    const maxIndex = Math.max(4, readings.length + 1);
    const xAligned = buildAlignedAxis(0, maxIndex, maxIndex, {
      clampMinZero: true,
      fixedStep: 1,
    });

    if (readings.length === 0) {
      return {
        xAxis: xAligned,
        yAxis: buildAlignedAxis(0, 100, 5, {
          clampMinZero: true,
          fixedStep: 20,
        }),
      };
    }

    const xs = readings.map((r) => r.measuredXOhm);
    const minVal = Math.min(...xs);
    const maxVal = Math.max(...xs);
    const span = Math.max(1.0, maxVal - minVal);
    const margin = Math.max(0.5, span * 0.45);
    const yMinRaw = Math.max(0, minVal - margin);
    const yMaxRaw = maxVal + margin;

    const yAligned = buildAlignedAxis(yMinRaw, yMaxRaw, 5, {
      clampMinZero: true,
      minSpan: 1.0,
    });

    return { xAxis: xAligned, yAxis: yAligned };
  }, [readings]);

  const toSvgX = (idxVal: number) =>
    pad.left +
    ((idxVal - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;

  const toSvgY = (xOhm: number) =>
    pad.top +
    plotH -
    ((xOhm - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — Measured Resistance X per Ratio Setting
        </h2>
        {resultUnlocked && summary.meanXOhm !== null ? (
          <span
            data-testid="pob-mean-badge"
            className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 rounded-md"
          >
            Mean X = {summary.meanXOhm.toFixed(2)} Ω
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Mean X reference line unlocks at {MIN_READINGS_FOR_POB} distinct ratio settings
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of measured unknown resistance X in ohms on the y-axis for each Post Office Box ratio setting on the x-axis with mean resistance line"
          data-testid="post-office-box-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Horizontal grid lines & equal-step Y-axis ticks */}
          {yAxis.ticks.map((yTick) => {
            const py = toSvgY(yTick);
            return (
              <g key={`y-${yTick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {yTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines & equal-step X-axis ticks */}
          {xAxis.ticks.map((xTick) => {
            const px = toSvgX(xTick);
            const matchingReading = readings.find((r) => r.index === xTick);
            return (
              <g key={`x-${xTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke={xTick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={xTick === 0 ? 1.5 : 1}
                />
                <text
                  x={px}
                  y={pad.top + plotH + 17}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {xTick.toFixed(0)}
                </text>
                {matchingReading && (
                  <text
                    x={px}
                    y={pad.top + plotH + 31}
                    textAnchor="middle"
                    fill="#7dd3fc"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {matchingReading.ratioLabel}
                  </text>
                )}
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

          {/* Horizontal Mean Line — unlocked ONLY at >= 3 distinct ratio settings */}
          {resultUnlocked && summary.meanXOhm !== null && (() => {
            const meanY = toSvgY(summary.meanXOhm);
            const lastReading = readings[readings.length - 1];
            const placeBelow =
              !lastReading || lastReading.measuredXOhm >= summary.meanXOhm;
            const rawBoxY = placeBelow ? meanY + 7 : meanY - 27;
            const boxY = Math.min(
              pad.top + plotH - 24,
              Math.max(pad.top + 4, rawBoxY)
            );
            return (
              <g data-testid="pob-mean-line">
                <line
                  x1={pad.left}
                  y1={meanY}
                  x2={pad.left + plotW}
                  y2={meanY}
                  stroke="#34d399"
                  strokeWidth="2.3"
                  strokeDasharray="7 4"
                />
                <rect
                  x={pad.left + plotW - 152}
                  y={boxY}
                  width="146"
                  height="20"
                  rx="4"
                  fill="#064e3b"
                  stroke="#34d399"
                  strokeWidth="1"
                />
                <text
                  x={pad.left + plotW - 79}
                  y={boxY + 13.5}
                  textAnchor="middle"
                  fill="#a7f3d0"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  Mean X = {summary.meanXOhm.toFixed(2)} Ω
                </text>
              </g>
            );
          })()}

          {/* Subtle connecting polyline between recorded ratio readings */}
          {readings.length >= 2 && (
            <polyline
              points={readings
                .map((r) => `${toSvgX(r.index)},${toSvgY(r.measuredXOhm)}`)
                .join(' ')}
              fill="none"
              stroke="#f59e0b"
              strokeOpacity="0.45"
              strokeWidth="1.8"
            />
          )}

          {/* Recorded student X values per setting */}
          {readings.map((r) => {
            const cx = toSvgX(r.index);
            const cy = toSvgY(r.measuredXOhm);
            return (
              <g key={r.id} data-testid="pob-graph-point">
                <circle cx={cx} cy={cy} r="7.5" fill="#f59e0b" fillOpacity="0.22" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.8"
                  fill="#fbbf24"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                >
                  <title>{`#${r.index} (${r.ratioLabel}): R = ${r.rheostatROhm} Ω, X = ${r.measuredXOhm.toFixed(2)} Ω`}</title>
                </circle>
                <text
                  x={cx}
                  y={cy - 11}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  {r.measuredXOhm.toFixed(2)} Ω
                </text>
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
              Balance the Post Office Box across ratio settings to plot X values
            </text>
          )}

          {/* X-axis title */}
          <text
            x={pad.left + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            Observation Setting # (Ratio P:Q)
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
            data-testid="pob-y-axis-label"
          >
            Measured Resistance X (Ω)
          </text>
        </svg>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
            Measured Unknown Resistance X (Ω) per Ratio Setting
          </span>
          {resultUnlocked && summary.meanXOhm !== null && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400 inline-block" aria-hidden="true" />
              Mean Resistance Line: X_mean = {summary.meanXOhm.toFixed(2)} Ω
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
