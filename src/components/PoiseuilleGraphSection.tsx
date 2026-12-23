import React, { useMemo } from 'react';
import {
  PoiseuilleReading,
  PoiseuilleSummary,
  calculateFlowRateMlPerS,
  roundTo,
} from '../utils/poiseuilleViscosity';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface PoiseuilleGraphSectionProps {
  readings: PoiseuilleReading[];
  summary: PoiseuilleSummary;
  resultUnlocked: boolean;
}

function pickNiceStep(rawMax: number, targetTicks: number): number {
  const rough = rawMax / targetTicks;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1e-6))));
  const norm = rough / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return nice * mag;
}

export const PoiseuilleGraphSection: React.FC<PoiseuilleGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const GW = 560;
  const GH = 270;
  const padL = 62;
  const padR = 24;
  const padT = 20;
  const padB = 44;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const theorySlopeMlPerSCm = useMemo(() => {
    if (!resultUnlocked) return null;
    // Q(1 cm) gives exact theoretical slope d(V/t)/dh in mL/(s·cm)
    return calculateFlowRateMlPerS(1, summary.config, summary.standardEtaPaS);
  }, [resultUnlocked, summary.config, summary.standardEtaPaS]);

  const { xMax, xTicks, yMax, yTicks, yDecimals } = useMemo(() => {
    const maxDataX = readings.reduce((acc, r) => Math.max(acc, r.headCm), 0);
    const rawXMax = readings.length > 0 ? Math.max(20, maxDataX * 1.15) : 50;
    const xStep = pickNiceStep(rawXMax, 5);
    const niceXMax = Math.ceil(rawXMax / xStep) * xStep;
    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + xStep * 0.001; x += xStep) {
      nextXTicks.push(roundTo(x, 1));
    }

    const maxDataY = readings.reduce((acc, r) => Math.max(acc, r.flowRateMlPerS), 0);
    const fitAtMax =
      resultUnlocked && summary.slopeMlPerSCm !== null
        ? (summary.interceptMlPerS ?? 0) + summary.slopeMlPerSCm * niceXMax
        : 0;
    const theoryAtMax =
      theorySlopeMlPerSCm !== null ? theorySlopeMlPerSCm * niceXMax : 0;

    const rawYMax =
      readings.length > 0
        ? Math.max(0.05, maxDataY * 1.2, fitAtMax * 1.06, theoryAtMax * 1.06)
        : 0.5;
    const yStep = pickNiceStep(rawYMax, 5);
    const niceYMax = Math.ceil(rawYMax / yStep) * yStep;
    const nextYTicks: number[] = [];
    for (let y = 0; y <= niceYMax + yStep * 0.01; y += yStep) {
      nextYTicks.push(roundTo(y, 4));
    }

    const decimals = yStep < 0.1 ? 3 : yStep < 1 ? 2 : 1;

    return {
      xMax: niceXMax,
      xTicks: nextXTicks,
      yMax: niceYMax,
      yTicks: nextYTicks,
      yDecimals: decimals,
    };
  }, [readings, resultUnlocked, summary.slopeMlPerSCm, summary.interceptMlPerS, theorySlopeMlPerSCm]);

  const xToPx = (hCm: number) => padL + (hCm / xMax) * plotW;
  const yToPx = (qMlPerS: number) => padT + plotH - (qMlPerS / yMax) * plotH;

  const studentFitLine = useMemo(() => {
    if (!resultUnlocked || summary.slopeMlPerSCm === null || summary.interceptMlPerS === null) {
      return null;
    }
    const m = summary.slopeMlPerSCm;
    const c = summary.interceptMlPerS;
    const x1 = 0;
    const y1 = Math.max(0, c);
    let x2 = xMax;
    let y2 = m * x2 + c;
    if (y2 > yMax && m > 0) {
      y2 = yMax;
      x2 = Math.min(xMax, (yMax - c) / m);
    }
    return { x1, y1, x2, y2 };
  }, [resultUnlocked, summary.slopeMlPerSCm, summary.interceptMlPerS, xMax, yMax]);

  const theoryLine = useMemo(() => {
    if (!resultUnlocked || theorySlopeMlPerSCm === null || theorySlopeMlPerSCm <= 0) {
      return null;
    }
    let x2 = xMax;
    let y2 = theorySlopeMlPerSCm * x2;
    if (y2 > yMax) {
      y2 = yMax;
      x2 = yMax / theorySlopeMlPerSCm;
    }
    return { x1: 0, y1: 0, x2, y2 };
  }, [resultUnlocked, theorySlopeMlPerSCm, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Flow Rate (V/t) vs Pressure Head (h)
          </h2>
          {resultUnlocked && summary.slopeMlPerSCm !== null ? (
            <span
              data-testid="poiseuille-graph-slope"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Slope d(V/t)/dh = {summary.slopeMlPerSCm.toFixed(4)} mL/(s·cm)
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Take at least {MIN_READINGS_FOR_RESULT} readings at different pressure heads h to unlock slope &amp; theory line
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="poiseuille-graph-svg"
            role="img"
            aria-label="Volumetric flow rate V over t in millilitres per second versus pressure head h in centimetres straight line graph"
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
                  {y.toFixed(yDecimals)}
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
              Constant Pressure Head h (cm)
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
              Flow Rate V/t (mL/s)
            </text>

            {/* Student OLS Best-Fit Straight Line */}
            {studentFitLine && (
              <line
                data-testid="poiseuille-student-fit-line"
                x1={xToPx(studentFitLine.x1)}
                y1={yToPx(studentFitLine.y1)}
                x2={xToPx(studentFitLine.x2)}
                y2={yToPx(studentFitLine.y2)}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.9"
              />
            )}

            {/* Theoretical Line — revealed ONLY when resultUnlocked */}
            {theoryLine && (
              <line
                data-testid="poiseuille-theory-line"
                x1={xToPx(theoryLine.x1)}
                y1={yToPx(theoryLine.y1)}
                x2={xToPx(theoryLine.x2)}
                y2={yToPx(theoryLine.y2)}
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
                Collect water at different head heights h to plot V/t vs h
              </text>
            )}

            {/* Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.headCm)}
                cy={yToPx(r.flowRateMlPerS)}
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
            Measured Points (h, V/t)
          </span>
          {studentFitLine && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400" aria-hidden="true" />
              Student Best-Fit Line
            </span>
          )}
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Theoretical ({summary.config.temperatureC}°C)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
