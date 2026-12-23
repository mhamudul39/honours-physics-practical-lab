import React, { useMemo } from 'react';
import {
  PlatinumReading,
  PlatinumSummary,
  STANDARD_PLATINUM_ALPHA,
  calculatePlatinumResistance,
  roundTo,
} from '../utils/platinumThermometer';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface PlatinumThermometerGraphSectionProps {
  readings: PlatinumReading[];
  summary: PlatinumSummary;
  resultUnlocked: boolean;
}

export const PlatinumThermometerGraphSection: React.FC<
  PlatinumThermometerGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const GW = 560;
  const GH = 276;
  const padL = 62;
  const padR = 26;
  const padT = 20;
  const padB = 46;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const knownReadings = useMemo(
    () =>
      readings.filter(
        (r): r is PlatinumReading & { knownTempC: number } =>
          r.bathMode === 'known' && r.knownTempC !== null
      ),
    [readings]
  );

  const { xMax, xTicks, yMin, yMax, yTicks } = useMemo(() => {
    const maxDataT = knownReadings.reduce((acc, r) => Math.max(acc, r.knownTempC), 0);
    const maxUnkT = resultUnlocked && summary.unknownTempC !== null ? summary.unknownTempC : 0;
    const rawXMax = Math.max(100, maxDataT, maxUnkT);
    const niceXMax = rawXMax > 100 ? Math.ceil(rawXMax / 20) * 20 : 100;
    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + 0.001; x += 20) {
      nextXTicks.push(roundTo(x, 0));
    }

    const rVals = readings.map((r) => r.measuredResistanceOhm);
    if (resultUnlocked && summary.effectiveR0 !== null) {
      rVals.push(
        calculatePlatinumResistance(0, summary.effectiveR0, STANDARD_PLATINUM_ALPHA),
        calculatePlatinumResistance(niceXMax, summary.effectiveR0, STANDARD_PLATINUM_ALPHA)
      );
    }
    const minDataR = rVals.length > 0 ? Math.min(...rVals) : 9.5;
    const maxDataR = rVals.length > 0 ? Math.max(...rVals) : 14.5;

    const niceYMin = Math.floor((minDataR - 0.5) * 2) / 2;
    const niceYMax = Math.ceil((maxDataR + 0.5) * 2) / 2;
    const span = Math.max(2, niceYMax - niceYMin);
    const step = span > 6 ? 2 : 1;
    const alignedYMin = Math.floor(niceYMin / step) * step;
    const alignedYMax = Math.ceil(niceYMax / step) * step;

    const nextYTicks: number[] = [];
    for (let y = alignedYMin; y <= alignedYMax + 0.001; y += step) {
      nextYTicks.push(roundTo(y, 1));
    }

    return {
      xMax: niceXMax,
      xTicks: nextXTicks,
      yMin: alignedYMin,
      yMax: alignedYMax,
      yTicks: nextYTicks,
    };
  }, [knownReadings, readings, summary.unknownTempC, summary.effectiveR0, resultUnlocked]);

  const xToPx = (tC: number) => padL + (tC / xMax) * plotW;
  const yToPx = (rOhm: number) =>
    padT + plotH - ((rOhm - yMin) / Math.max(0.1, yMax - yMin)) * plotH;

  const fitLine = useMemo(() => {
    if (!resultUnlocked || summary.slopeOhmPerC === null || summary.interceptR0 === null) {
      return null;
    }
    const rStart = summary.interceptR0;
    const rEnd = summary.interceptR0 + summary.slopeOhmPerC * xMax;
    return {
      x1: xToPx(0),
      y1: yToPx(rStart),
      x2: xToPx(xMax),
      y2: yToPx(rEnd),
    };
  }, [resultUnlocked, summary.slopeOhmPerC, summary.interceptR0, xMax, yMin, yMax]);

  // Theoretical reference line — revealed ONLY when resultUnlocked (zero leakage before)
  const theoryLine = useMemo(() => {
    if (!resultUnlocked || summary.effectiveR0 === null) return null;
    const rStart = calculatePlatinumResistance(
      0,
      summary.effectiveR0,
      STANDARD_PLATINUM_ALPHA
    );
    const rEnd = calculatePlatinumResistance(
      xMax,
      summary.effectiveR0,
      STANDARD_PLATINUM_ALPHA
    );
    return {
      x1: xToPx(0),
      y1: yToPx(rStart),
      x2: xToPx(xMax),
      y2: yToPx(rEnd),
    };
  }, [resultUnlocked, summary.effectiveR0, xMax, yMin, yMax]);

  const unknownPoint = useMemo(() => {
    if (!resultUnlocked || summary.measuredUnknownR === null || summary.unknownTempC === null) {
      return null;
    }
    if (summary.unknownTempC < 0 || summary.unknownTempC > xMax) return null;
    return {
      tC: summary.unknownTempC,
      rOhm: summary.measuredUnknownR,
      px: xToPx(summary.unknownTempC),
      py: yToPx(summary.measuredUnknownR),
    };
  }, [resultUnlocked, summary.measuredUnknownR, summary.unknownTempC, xMax, yMin, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Platinum Resistance (R) vs Temperature (t)
          </h2>
          {resultUnlocked && summary.slopeOhmPerC !== null ? (
            <span
              data-testid="prt-graph-slope"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Slope dR/dt = {summary.slopeOhmPerC.toFixed(5)} Ω/°C
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Record at least {MIN_READINGS_FOR_RESULT} distinct bath readings (≥ 2 known temperatures) to unlock slope &amp; theory line
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="prt-graph-svg"
            role="img"
            aria-label="Platinum coil resistance R in ohms versus bath temperature t in degrees Celsius straight-line graph"
          >
            {/* Horizontal grid & Y ticks */}
            {yTicks.map((y) => (
              <g key={y}>
                <line
                  x1={padL}
                  y1={yToPx(y)}
                  x2={GW - padR}
                  y2={yToPx(y)}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={yToPx(y) + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {y.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Vertical grid & X ticks */}
            {xTicks.map((x) => (
              <g key={x}>
                <line
                  x1={xToPx(x)}
                  y1={padT}
                  x2={xToPx(x)}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={xToPx(x)}
                  y={padT + plotH + 17}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {x.toFixed(0)}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line
              x1={padL}
              y1={padT}
              x2={padL}
              y2={padT + plotH}
              stroke="#475569"
              strokeWidth="1.4"
            />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={GW - padR}
              y2={padT + plotH}
              stroke="#475569"
              strokeWidth="1.4"
            />

            {/* Axis Labels */}
            <text
              x={padL + plotW / 2}
              y={GH - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              Bath Temperature t (°C)
            </text>
            <text
              x={16}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
              transform={`rotate(-90 16 ${padT + plotH / 2})`}
            >
              Platinum Resistance R (Ω)
            </text>

            {/* Student Best-Fit Straight Line */}
            {fitLine && (
              <line
                data-testid="prt-student-fit-line"
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.92"
              />
            )}

            {/* Theoretical Pure Platinum Line — revealed ONLY when resultUnlocked */}
            {theoryLine && (
              <line
                data-testid="prt-theory-line"
                x1={theoryLine.x1}
                y1={theoryLine.y1}
                x2={theoryLine.x2}
                y2={theoryLine.y2}
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
            )}

            {/* Unknown Bath Projection Lines & Point */}
            {unknownPoint && (
              <g data-testid="prt-unknown-point">
                <line
                  x1={padL}
                  y1={unknownPoint.py}
                  x2={unknownPoint.px}
                  y2={unknownPoint.py}
                  stroke="#34d399"
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                />
                <line
                  x1={unknownPoint.px}
                  y1={unknownPoint.py}
                  x2={unknownPoint.px}
                  y2={padT + plotH}
                  stroke="#34d399"
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                />
                <polygon
                  points={`${unknownPoint.px},${unknownPoint.py - 6.5} ${unknownPoint.px + 6.5},${unknownPoint.py} ${unknownPoint.px},${unknownPoint.py + 6.5} ${unknownPoint.px - 6.5},${unknownPoint.py}`}
                  fill="#10b981"
                  stroke="#0b1120"
                  strokeWidth="1.6"
                />
                <text
                  x={unknownPoint.px + 9}
                  y={unknownPoint.py - 7}
                  fill="#6ee7b7"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  t = {unknownPoint.tC.toFixed(1)}°C
                </text>
              </g>
            )}

            {/* Empty prompt */}
            {knownReadings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.8"
              >
                Balance the bridge at known bath temperatures (e.g., 0°C, 50°C, 100°C) to plot R vs t
              </text>
            )}

            {/* Measured Known-Temperature Points */}
            {knownReadings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.knownTempC)}
                cy={yToPx(r.measuredResistanceOhm)}
                r="5.2"
                fill="#f59e0b"
                stroke="#0b1120"
                strokeWidth="1.8"
              />
            ))}
          </svg>
        </div>

        {/* Clean Unboxed Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" aria-hidden="true" />
            Known Bath Points (t, R)
          </span>
          {fitLine && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400" aria-hidden="true" />
              Best-Fit Line (slope dR/dt)
            </span>
          )}
          {unknownPoint && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rotate-45 bg-emerald-400" aria-hidden="true" />
              Unknown Bath (t = {unknownPoint.tC.toFixed(1)}°C)
            </span>
          )}
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Standard Platinum Line (α₀ = {STANDARD_PLATINUM_ALPHA} °C⁻¹)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
