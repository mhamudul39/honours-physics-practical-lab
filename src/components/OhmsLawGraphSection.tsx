import React, { useMemo } from 'react';
import {
  MIN_READINGS_FOR_OHMS_LAW,
  OhmReading,
  OhmSummary,
  formatResistanceOhm,
} from '../utils/ohmsLaw';
import { buildAlignedAxis } from '../utils/graphAxis';

interface OhmsLawGraphSectionProps {
  readings: OhmReading[];
  summary: OhmSummary;
  resultUnlocked: boolean;
}

export const OhmsLawGraphSection: React.FC<OhmsLawGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const width = 660;
  const height = 340;
  const pad = { left: 68, right: 28, top: 26, bottom: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Equal-step axes starting cleanly at (0, 0) so the straight line through the origin is unmistakable
  const { xAxis, yAxis } = useMemo(() => {
    if (readings.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 1.0, 5, { clampMinZero: true, fixedStep: 0.2 }),
        yAxis: buildAlignedAxis(0, 6.0, 6, { clampMinZero: true, fixedStep: 1.0 }),
      };
    }

    const maxObsI = Math.max(...readings.map((r) => r.currentA));
    const maxObsV = Math.max(...readings.map((r) => r.voltageV));

    const xAligned = buildAlignedAxis(0, Math.max(0.2, maxObsI * 1.15), 5, {
      clampMinZero: true,
      minSpan: 0.2,
    });

    let yTopCandidate = Math.max(1.0, maxObsV * 1.15);
    if (resultUnlocked && summary.slopeROhm !== null) {
      // Ensure fitted line at maxObsI stays comfortably inside plot bounds
      yTopCandidate = Math.max(yTopCandidate, summary.slopeROhm * maxObsI * 1.12);
    }

    const yAligned = buildAlignedAxis(0, yTopCandidate, 5, {
      clampMinZero: true,
      minSpan: 1.0,
    });

    return { xAxis: xAligned, yAxis: yAligned };
  }, [readings, resultUnlocked, summary.slopeROhm]);

  const xMax = xAxis.max;
  const yMax = yAxis.max;

  const toSvgX = (iVal: number) =>
    pad.left + (Math.max(0, Math.min(xMax, iVal)) / Math.max(1e-6, xMax)) * plotW;
  const toSvgY = (vVal: number) =>
    pad.top + plotH - (Math.max(0, Math.min(yMax, vVal)) / Math.max(1e-6, yMax)) * plotH;

  // Fitted line through origin (0, 0) clipped cleanly to the plot box
  const fitLineEnd = useMemo(() => {
    if (!resultUnlocked || summary.slopeROhm === null || summary.slopeROhm <= 0) {
      return null;
    }
    const iAtTop = yMax / summary.slopeROhm;
    const endI = Math.min(xMax, iAtTop);
    const endV = summary.slopeROhm * endI;
    return { i: endI, v: endV };
  }, [resultUnlocked, summary.slopeROhm, xMax, yMax]);

  // Slope triangle coordinates on the fitted line (between 35% and 75% of endI)
  const slopeTriangle = useMemo(() => {
    if (!fitLineEnd || summary.slopeROhm === null) return null;
    const i1 = fitLineEnd.i * 0.35;
    const i2 = fitLineEnd.i * 0.75;
    const v1 = summary.slopeROhm * i1;
    const v2 = summary.slopeROhm * i2;
    return {
      x1: toSvgX(i1),
      y1: toSvgY(v1),
      x2: toSvgX(i2),
      y2: toSvgY(v2),
      dI: i2 - i1,
      dV: v2 - v1,
    };
  }, [fitLineEnd, summary.slopeROhm, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — Potential Difference V vs Current I
        </h2>
        {resultUnlocked && summary.slopeROhm !== null ? (
          <span
            data-testid="ohm-slope-badge"
            className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 rounded-md"
          >
            Slope R = ΔV / ΔI = {formatResistanceOhm(summary.slopeROhm)}
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Straight line through origin unlocks at {MIN_READINGS_FOR_OHMS_LAW} distinct readings
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Ohm's law V versus I graph showing potential difference V in volts on the y-axis against current I in amperes on the x-axis"
          data-testid="ohms-law-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Horizontal grid lines & Y-axis ticks */}
          {yAxis.ticks.map((vTick) => {
            const py = toSvgY(vTick);
            return (
              <g key={`y-${vTick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke={vTick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={vTick === 0 ? 1.5 : 1}
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {vTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines & X-axis ticks */}
          {xAxis.ticks.map((iTick) => {
            const px = toSvgX(iTick);
            return (
              <g key={`x-${iTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke={iTick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={iTick === 0 ? 1.5 : 1}
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {iTick.toFixed(xAxis.decimals)}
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

          {/* Straight-line fit through origin (0, 0) — unlocked ONLY at >= 3 distinct readings */}
          {fitLineEnd && (
            <g data-testid="ohm-fit-line">
              <line
                x1={toSvgX(0)}
                y1={toSvgY(0)}
                x2={toSvgX(fitLineEnd.i)}
                y2={toSvgY(fitLineEnd.v)}
                stroke="#34d399"
                strokeWidth="2.4"
              />
              {slopeTriangle && (
                <g opacity="0.85">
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
                    ΔI = {slopeTriangle.dI.toFixed(2)} A
                  </text>
                  <text
                    x={slopeTriangle.x2 + 6}
                    y={(slopeTriangle.y1 + slopeTriangle.y2) / 2 + 3}
                    fill="#7dd3fc"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    ΔV = {slopeTriangle.dV.toFixed(2)} V
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Origin marker */}
          <circle
            cx={toSvgX(0)}
            cy={toSvgY(0)}
            r="3.2"
            fill="#64748b"
          />

          {/* Recorded student (I, V) data points */}
          {readings.map((r) => {
            const cx = toSvgX(r.currentA);
            const cy = toSvgY(r.voltageV);
            return (
              <g key={r.id} data-testid="ohm-graph-point">
                <circle cx={cx} cy={cy} r="7" fill="#f59e0b" fillOpacity="0.2" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill="#fbbf24"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                >
                  <title>{`#${r.index}: I = ${r.currentA.toFixed(3)} A, V = ${r.voltageV.toFixed(2)} V`}</title>
                </circle>
              </g>
            );
          })}

          {/* Empty state guidance text inside plot */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12.5"
              fontFamily="DM Sans, sans-serif"
            >
              Adjust the rheostat and add readings to plot V versus I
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
            Current I (A)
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
            data-testid="ohm-y-axis-label"
          >
            Potential Difference V (V)
          </text>
        </svg>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
            Recorded Readings (I, V)
          </span>
          {resultUnlocked && summary.slopeROhm !== null && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-emerald-400 inline-block" aria-hidden="true" />
              Best-Fit Line through Origin: V = {summary.slopeROhm.toFixed(2)} · I
              {summary.rSquared !== null ? ` (R² = ${summary.rSquared.toFixed(4)})` : ''}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
