import React, { useMemo } from 'react';
import {
  FLOW_RATE_LIMITS_GS,
  SearleCopperReading,
  SearleCopperSummary,
  WATER_SPECIFIC_HEAT,
  calculateSteadyState,
  roundTo,
} from '../utils/searleCopper';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface SearleCopperGraphSectionProps {
  readings: SearleCopperReading[];
  summary: SearleCopperSummary;
  resultUnlocked: boolean;
}

export const SearleCopperGraphSection: React.FC<SearleCopperGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const GW = 560;
  const GH = 270;
  const padL = 58;
  const padR = 24;
  const padT = 20;
  const padB = 44;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const { xMax, xTicks, yMax, yTicks } = useMemo(() => {
    const maxDataX = readings.reduce((acc, r) => Math.max(acc, r.flowRateGs), 0);
    const rawXMax = Math.max(4.5, maxDataX > 0 ? maxDataX * 1.12 : 4.5);
    const niceXMax = Math.ceil(rawXMax * 2) / 2;
    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + 0.001; x += 0.5) {
      if (Math.abs(x * 2 - Math.round(x * 2)) < 0.01 && (niceXMax <= 5 ? Math.round(x * 10) % 10 === 0 : true)) {
        nextXTicks.push(roundTo(x, 1));
      }
    }
    if (nextXTicks.length < 4) {
      nextXTicks.length = 0;
      for (let x = 0; x <= niceXMax + 0.001; x += 1) {
        nextXTicks.push(roundTo(x, 1));
      }
    }

    const maxDataY = readings.reduce((acc, r) => Math.max(acc, r.waterDeltaThetaC), 0);
    const theoryAtMin = resultUnlocked
      ? calculateSteadyState(summary.diameterCm, FLOW_RATE_LIMITS_GS.min).waterDeltaThetaC
      : 0;
    const fitAtMin =
      summary.fittedHeatRateW !== null
        ? summary.fittedHeatRateW / ((FLOW_RATE_LIMITS_GS.min / 1000) * WATER_SPECIFIC_HEAT)
        : 0;

    const rawYMax = Math.max(25, maxDataY * 1.18, theoryAtMin * 1.1, fitAtMin * 1.1);
    const yStep = rawYMax > 36 ? 10 : 5;
    const niceYMax = Math.ceil(rawYMax / yStep) * yStep;
    const nextYTicks: number[] = [];
    for (let y = 0; y <= niceYMax + 0.001; y += yStep) {
      nextYTicks.push(roundTo(y, 0));
    }

    return { xMax: niceXMax, xTicks: nextXTicks, yMax: niceYMax, yTicks: nextYTicks };
  }, [readings, summary.diameterCm, summary.fittedHeatRateW, resultUnlocked]);

  const xToPx = (flowGs: number) => padL + (flowGs / xMax) * plotW;
  const yToPx = (dThetaC: number) => padT + plotH - (dThetaC / yMax) * plotH;

  // Student inverse-proportionality fit curve: Δθ = Q_fit / ((m/t)_kg · s)
  const studentFitPath = useMemo(() => {
    if (summary.fittedHeatRateW === null) return null;
    const pts: string[] = [];
    const steps = 40;
    const fMin = 0.85;
    const fMax = xMax;
    for (let i = 0; i <= steps; i++) {
      const flow = fMin + (i / steps) * (fMax - fMin);
      const dT = summary.fittedHeatRateW / ((flow / 1000) * WATER_SPECIFIC_HEAT);
      if (dT > yMax) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${xToPx(flow).toFixed(1)} ${yToPx(dT).toFixed(1)}`);
    }
    return pts.length >= 2 ? pts.join(' ') : null;
  }, [summary.fittedHeatRateW, xMax, yMax]);

  // Theoretical reference curve — revealed ONLY when resultUnlocked
  const theoryPath = useMemo(() => {
    if (!resultUnlocked) return null;
    const pts: string[] = [];
    const steps = 40;
    const fMin = 0.85;
    const fMax = xMax;
    for (let i = 0; i <= steps; i++) {
      const flow = fMin + (i / steps) * (fMax - fMin);
      const dT = calculateSteadyState(summary.diameterCm, flow).waterDeltaThetaC;
      if (dT > yMax) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${xToPx(flow).toFixed(1)} ${yToPx(dT).toFixed(1)}`);
    }
    return pts.length >= 2 ? pts.join(' ') : null;
  }, [resultUnlocked, summary.diameterCm, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Water Temperature Rise (θ₂ − θ₁) vs Flow Rate (m/t)
          </h2>
          {summary.meanHeatRateW !== null ? (
            <span
              data-testid="searle-graph-heatrate"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Mean Heat Flow Q̇ = {summary.meanHeatRateW.toFixed(1)} W
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Record at least {MIN_READINGS_FOR_RESULT} steady readings at different flow rates to unlock theory curve
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="searle-graph-svg"
            role="img"
            aria-label="Water temperature rise theta2 minus theta1 in degrees Celsius versus cooling water flow rate m over t in grams per second"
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
                  {y.toFixed(0)}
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
                  {x.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.4" />
            <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.4" />

            {/* Axis Labels */}
            <text
              x={padL + plotW / 2}
              y={GH - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              Cooling Water Flow Rate m/t (g/s)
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
              Water Temp Rise θ₂ − θ₁ (°C)
            </text>

            {/* Student Inverse-Fit Curve */}
            {studentFitPath && (
              <path
                data-testid="searle-student-fit-curve"
                d={studentFitPath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.9"
              />
            )}

            {/* Theoretical Reference Curve — revealed ONLY when resultUnlocked */}
            {theoryPath && (
              <path
                data-testid="searle-theory-curve"
                d={theoryPath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
            )}

            {/* Empty prompt */}
            {readings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
              >
                Reach steady state and collect water at different flow rates to plot Δθ vs m/t
              </text>
            )}

            {/* Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.flowRateGs)}
                cy={yToPx(r.waterDeltaThetaC)}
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
            Measured Points (m/t, θ₂ − θ₁)
          </span>
          {studentFitPath && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400" aria-hidden="true" />
              Inverse Fit (Δθ ∝ 1 / flow)
            </span>
          )}
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Theoretical Copper Curve (d = {summary.diameterCm.toFixed(1)} cm)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
