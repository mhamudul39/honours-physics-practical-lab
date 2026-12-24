import React, { useMemo } from 'react';
import {
  MIN_READINGS_FOR_SPECIFIC_RESISTANCE,
  SpecificResistanceReading,
  SpecificResistanceSummary,
} from '../utils/specificResistance';
import { buildAlignedAxis } from '../utils/graphAxis';

interface SpecificResistanceGraphSectionProps {
  readings: SpecificResistanceReading[];
  summary: SpecificResistanceSummary;
  resultUnlocked: boolean;
}

export const SpecificResistanceGraphSection: React.FC<
  SpecificResistanceGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const width = 660;
  const height = 340;
  const pad = { left: 72, right: 28, top: 26, bottom: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Equal-step axes starting cleanly at (0, 0) — tick labels never skip
  const { xAxis, yAxis } = useMemo(() => {
    if (readings.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 1.4, 7, { clampMinZero: true, fixedStep: 0.2 }),
        yAxis: buildAlignedAxis(0, 5.0, 5, { clampMinZero: true, fixedStep: 1.0 }),
      };
    }

    const maxObsL = Math.max(...readings.map((r) => r.lengthM));
    const maxObsR = Math.max(...readings.map((r) => r.resistanceOhm));

    const xAligned = buildAlignedAxis(0, Math.max(1.2, maxObsL * 1.15), 6, {
      clampMinZero: true,
      minSpan: 0.4,
    });

    let yTopCandidate = Math.max(0.5, maxObsR * 1.18);
    if (resultUnlocked && summary.slopeRPerM !== null) {
      yTopCandidate = Math.max(yTopCandidate, summary.slopeRPerM * maxObsL * 1.15);
    }

    const yAligned = buildAlignedAxis(0, yTopCandidate, 5, {
      clampMinZero: true,
      minSpan: 0.4,
    });

    return { xAxis: xAligned, yAxis: yAligned };
  }, [readings, resultUnlocked, summary.slopeRPerM]);

  const xMax = xAxis.max;
  const yMax = yAxis.max;

  const toSvgX = (lVal: number) =>
    pad.left + (Math.max(0, Math.min(xMax, lVal)) / Math.max(1e-6, xMax)) * plotW;
  const toSvgY = (rVal: number) =>
    pad.top + plotH - (Math.max(0, Math.min(yMax, rVal)) / Math.max(1e-6, yMax)) * plotH;

  // Fitted line R = m · L through origin (0, 0), clipped cleanly to plot box
  const fitLineEnd = useMemo(() => {
    if (!resultUnlocked || summary.slopeRPerM === null || summary.slopeRPerM <= 0) {
      return null;
    }
    const lAtTop = yMax / summary.slopeRPerM;
    const endL = Math.min(xMax, lAtTop);
    const endR = summary.slopeRPerM * endL;
    return { l: endL, r: endR };
  }, [resultUnlocked, summary.slopeRPerM, xMax, yMax]);

  // Slope triangle coordinates on the fitted line (35% to 75% of endL)
  const slopeTriangle = useMemo(() => {
    if (!fitLineEnd || summary.slopeRPerM === null) return null;
    const l1 = fitLineEnd.l * 0.35;
    const l2 = fitLineEnd.l * 0.75;
    const r1 = summary.slopeRPerM * l1;
    const r2 = summary.slopeRPerM * l2;
    return {
      x1: toSvgX(l1),
      y1: toSvgY(r1),
      x2: toSvgX(l2),
      y2: toSvgY(r2),
      dL: l2 - l1,
      dR: r2 - r1,
    };
  }, [fitLineEnd, summary.slopeRPerM, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — Wire Resistance R vs Wire Length L
        </h2>
        {resultUnlocked && summary.slopeRPerM !== null ? (
          <span
            data-testid="sr-slope-badge"
            className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 rounded-md"
          >
            Slope m = ΔR / ΔL = {summary.slopeRPerM.toFixed(3)} Ω/m
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Straight-line fit &amp; slope m unlock at {MIN_READINGS_FOR_SPECIFIC_RESISTANCE} distinct wire lengths
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of wire resistance R in ohms on the y-axis against wire length L in meters on the x-axis"
          data-testid="specific-resistance-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Horizontal grid lines & Y-axis ticks */}
          {yAxis.ticks.map((rTick) => {
            const py = toSvgY(rTick);
            return (
              <g key={`y-${rTick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke={rTick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={rTick === 0 ? 1.5 : 1}
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {rTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines & X-axis ticks */}
          {xAxis.ticks.map((lTick) => {
            const px = toSvgX(lTick);
            return (
              <g key={`x-${lTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke={lTick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={lTick === 0 ? 1.5 : 1}
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {lTick.toFixed(xAxis.decimals)}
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

          {/* Zero-intercept straight-line fit R = m · L — unlocked ONLY at >= 3 distinct lengths */}
          {fitLineEnd && (
            <g data-testid="sr-fit-line">
              <line
                x1={toSvgX(0)}
                y1={toSvgY(0)}
                x2={toSvgX(fitLineEnd.l)}
                y2={toSvgY(fitLineEnd.r)}
                stroke="#34d399"
                strokeWidth="2.4"
              />
              {slopeTriangle && (
                <g opacity="0.88">
                  <line
                    x1={slopeTriangle.x1}
                    y1={slopeTriangle.y1}
                    x2={slopeTriangle.x2}
                    y2={slopeTriangle.y1}
                    stroke="#38bdf8"
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={slopeTriangle.x2}
                    y1={slopeTriangle.y1}
                    x2={slopeTriangle.x2}
                    y2={slopeTriangle.y2}
                    stroke="#38bdf8"
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={(slopeTriangle.x1 + slopeTriangle.x2) / 2}
                    y={slopeTriangle.y1 + 14}
                    textAnchor="middle"
                    fill="#7dd3fc"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    ΔL = {slopeTriangle.dL.toFixed(2)} m
                  </text>
                  <text
                    x={Math.min(pad.left + plotW - 4, slopeTriangle.x2 + 6)}
                    y={(slopeTriangle.y1 + slopeTriangle.y2) / 2 + 3}
                    fill="#7dd3fc"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    ΔR = {slopeTriangle.dR.toFixed(2)} Ω
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Origin marker */}
          <circle cx={toSvgX(0)} cy={toSvgY(0)} r="3.2" fill="#64748b" />

          {/* Recorded student (L, R) data points */}
          {readings.map((r) => {
            const cx = toSvgX(r.lengthM);
            const cy = toSvgY(r.resistanceOhm);
            return (
              <g key={r.id} data-testid="sr-graph-point">
                <circle cx={cx} cy={cy} r="7" fill="#f59e0b" fillOpacity="0.2" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill="#fbbf24"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                >
                  <title>{`#${r.index}: L = ${r.lengthM.toFixed(2)} m, R = ${r.resistanceOhm.toFixed(3)} Ω`}</title>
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
              Measure diameter d, balance the bridge, and add readings to plot R versus L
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
            Wire Length L (m)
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
            data-testid="sr-y-axis-label"
          >
            Wire Resistance R (Ω)
          </text>
        </svg>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
            Measured Resistance Points (L, R)
          </span>
          {resultUnlocked && summary.slopeRPerM !== null && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-emerald-400 inline-block" aria-hidden="true" />
              Best-Fit Line through Origin: R = {summary.slopeRPerM.toFixed(3)} · L
              {summary.rSquared !== null ? ` (R² = ${summary.rSquared.toFixed(4)})` : ''}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
