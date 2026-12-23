import React, { useMemo } from 'react';
import {
  SEEBECK_REF_TEMP_C,
  STANDARD_SEEBECK_AT_100_UV_PER_C,
  STANDARD_SEEBECK_A_MV_PER_C,
  STANDARD_SEEBECK_B_MV_PER_C2,
  ThermoEmfReading,
  ThermoEmfSummary,
  calculateThermoEmfMv,
  roundTo,
} from '../utils/thermoEmf';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface ThermoEmfGraphSectionProps {
  readings: ThermoEmfReading[];
  summary: ThermoEmfSummary;
  resultUnlocked: boolean;
}

export const ThermoEmfGraphSection: React.FC<ThermoEmfGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const GW = 560;
  const GH = 276;
  const padL = 62;
  const padR = 26;
  const padT = 20;
  const padB = 46;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const { xMax, xTicks, yMax, yTicks } = useMemo(() => {
    const maxDataT = readings.reduce((acc, r) => Math.max(acc, r.hotTempC), 0);
    const niceXMax =
      readings.length > 0
        ? Math.max(150, Math.ceil((maxDataT * 1.15) / 50) * 50)
        : 300;
    const xStep = niceXMax > 250 ? 50 : 25;
    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + 0.001; x += xStep) {
      nextXTicks.push(roundTo(x, 0));
    }

    const eVals = readings.map((r) => r.measuredEmfMv);
    if (resultUnlocked && summary.fittedAMvPerC !== null && summary.fittedBMvPerC2 !== null) {
      eVals.push(
        calculateThermoEmfMv(niceXMax, summary.fittedAMvPerC, summary.fittedBMvPerC2)
      );
    }
    if (resultUnlocked) {
      eVals.push(
        calculateThermoEmfMv(
          niceXMax,
          STANDARD_SEEBECK_A_MV_PER_C,
          STANDARD_SEEBECK_B_MV_PER_C2
        )
      );
    }

    const rawYMax = eVals.length > 0 ? Math.max(...eVals, 2) : 16;
    const step = rawYMax > 12 ? 4 : rawYMax > 6 ? 2 : 1;
    const niceYMax = Math.max(step * 3, Math.ceil((rawYMax * 1.12) / step) * step);
    const nextYTicks: number[] = [];
    for (let y = 0; y <= niceYMax + 0.001; y += step) {
      nextYTicks.push(roundTo(y, 1));
    }

    return {
      xMax: niceXMax,
      xTicks: nextXTicks,
      yMax: niceYMax,
      yTicks: nextYTicks,
    };
  }, [readings, summary.fittedAMvPerC, summary.fittedBMvPerC2, resultUnlocked]);

  const xToPx = (tC: number) => padL + (tC / xMax) * plotW;
  const yToPx = (eMv: number) =>
    padT + plotH - (Math.max(0, eMv) / Math.max(0.1, yMax)) * plotH;

  // Student quadratic best-fit curve E = a·t + b·t² (revealed ONLY when unlocked)
  const fitCurvePath = useMemo(() => {
    if (!resultUnlocked || summary.fittedAMvPerC === null || summary.fittedBMvPerC2 === null) {
      return null;
    }
    const pts: string[] = [];
    const samples = 48;
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * xMax;
      const e = Math.max(
        0,
        calculateThermoEmfMv(t, summary.fittedAMvPerC, summary.fittedBMvPerC2)
      );
      if (e > yMax * 1.05) break;
      pts.push(
        `${i === 0 ? 'M' : 'L'} ${xToPx(t).toFixed(1)} ${yToPx(e).toFixed(1)}`
      );
    }
    return pts.length > 1 ? pts.join(' ') : null;
  }, [resultUnlocked, summary.fittedAMvPerC, summary.fittedBMvPerC2, xMax, yMax]);

  // Tangent slope segment at t = 100°C showing Seebeck coefficient S = dE/dt (revealed ONLY when unlocked)
  const tangentSegment = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.fittedAMvPerC === null ||
      summary.fittedBMvPerC2 === null ||
      summary.seebeckAt100UvPerC === null
    ) {
      return null;
    }
    const t0 = SEEBECK_REF_TEMP_C;
    const e0 = calculateThermoEmfMv(
      t0,
      summary.fittedAMvPerC,
      summary.fittedBMvPerC2
    );
    const slopeMvPerC = summary.seebeckAt100UvPerC / 1000;
    const t1 = Math.max(20, t0 - 55);
    const t2 = Math.min(xMax - 10, t0 + 55);
    const e1 = Math.max(0, e0 + slopeMvPerC * (t1 - t0));
    const e2 = Math.min(yMax, e0 + slopeMvPerC * (t2 - t0));

    return {
      x1: xToPx(t1),
      y1: yToPx(e1),
      x2: xToPx(t2),
      y2: yToPx(e2),
      cx: xToPx(t0),
      cy: yToPx(e0),
      seebeckUvPerC: summary.seebeckAt100UvPerC,
    };
  }, [
    resultUnlocked,
    summary.fittedAMvPerC,
    summary.fittedBMvPerC2,
    summary.seebeckAt100UvPerC,
    xMax,
    yMax,
  ]);

  // Standard Copper–Constantan reference curve — revealed ONLY when resultUnlocked
  const standardCurvePath = useMemo(() => {
    if (!resultUnlocked) return null;
    const pts: string[] = [];
    const samples = 48;
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * xMax;
      const e = calculateThermoEmfMv(
        t,
        STANDARD_SEEBECK_A_MV_PER_C,
        STANDARD_SEEBECK_B_MV_PER_C2
      );
      if (e > yMax * 1.05) break;
      pts.push(
        `${i === 0 ? 'M' : 'L'} ${xToPx(t).toFixed(1)} ${yToPx(e).toFixed(1)}`
      );
    }
    return pts.length > 1 ? pts.join(' ') : null;
  }, [resultUnlocked, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Thermo-emf (E) vs Hot Junction Temperature (t)
          </h2>
          {resultUnlocked && summary.seebeckAt100UvPerC !== null ? (
            <span
              data-testid="te-graph-slope"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Slope dE/dt at 100°C = {summary.seebeckAt100UvPerC.toFixed(2)} μV/°C
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Record at least {MIN_READINGS_FOR_RESULT} readings at different temperatures to unlock fit &amp; standard curve
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="te-graph-svg"
            role="img"
            aria-label="Copper-Constantan thermo-emf E in millivolts versus hot junction temperature t in degrees Celsius curve"
          >
            {/* Horizontal Grid & Y Ticks */}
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

            {/* Vertical Grid & X Ticks */}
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
              Hot Junction Temperature t (°C) · Cold = 0°C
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
              Thermo-emf E (mV)
            </text>

            {/* Student Fitted Curve E = a·t + b·t² */}
            {fitCurvePath && (
              <path
                data-testid="te-student-fit-curve"
                d={fitCurvePath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.92"
              />
            )}

            {/* Standard Copper–Constantan Reference Curve (ONLY when unlocked) */}
            {standardCurvePath && (
              <path
                data-testid="te-standard-curve"
                d={standardCurvePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
            )}

            {/* Tangent Slope Indicator at t = 100°C */}
            {tangentSegment && (
              <g data-testid="te-tangent-slope">
                <line
                  x1={tangentSegment.x1}
                  y1={tangentSegment.y1}
                  x2={tangentSegment.x2}
                  y2={tangentSegment.y2}
                  stroke="#34d399"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                />
                <polygon
                  points={`${tangentSegment.cx},${tangentSegment.cy - 5.5} ${tangentSegment.cx + 5.5},${tangentSegment.cy} ${tangentSegment.cx},${tangentSegment.cy + 5.5} ${tangentSegment.cx - 5.5},${tangentSegment.cy}`}
                  fill="#10b981"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                />
                <rect
                  x={Math.max(padL + 8, tangentSegment.cx - 86)}
                  y={Math.max(padT + 8, tangentSegment.cy - 44)}
                  width="148"
                  height="20"
                  rx="4"
                  fill="#0b1120"
                  fillOpacity="0.92"
                  stroke="#10b981"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <text
                  x={Math.max(padL + 8, tangentSegment.cx - 86) + 74}
                  y={Math.max(padT + 8, tangentSegment.cy - 44) + 13.5}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="9.6"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  S(100°C) = {tangentSegment.seebeckUvPerC.toFixed(1)} μV/°C
                </text>
              </g>
            )}

            {/* Empty Prompt */}
            {readings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.6"
              >
                Heat the hot junction (50°C–300°C) with cold junction at 0°C to plot E vs t
              </text>
            )}

            {/* Measured Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.hotTempC)}
                cy={yToPx(r.measuredEmfMv)}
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
            Measured Points (t, E)
          </span>
          {fitCurvePath && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400" aria-hidden="true" />
              Quadratic Fit (E = a·t + b·t²)
            </span>
          )}
          {tangentSegment && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400" aria-hidden="true" />
              Tangent Slope S = dE/dt at 100°C
            </span>
          )}
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Standard Cu–Constantan (S₀ = {STANDARD_SEEBECK_AT_100_UV_PER_C.toFixed(1)} μV/°C)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
