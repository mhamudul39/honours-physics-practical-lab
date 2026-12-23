import React, { useMemo } from 'react';
import {
  CapillaryReading,
  CapillarySummary,
  GRAVITY_MS2,
  roundTo,
} from '../utils/capillaryRise';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface CapillaryGraphSectionProps {
  readings: CapillaryReading[];
  summary: CapillarySummary;
  resultUnlocked: boolean;
}

export const CapillaryGraphSection: React.FC<CapillaryGraphSectionProps> = ({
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

  // Auto-scale X (1/r in mm⁻¹) and Y (height h in cm) cleanly from actual readings
  const { xMax, xTicks, yMax, yTicks } = useMemo(() => {
    const maxDataX = readings.reduce((acc, r) => Math.max(acc, r.invRadiusPerMm), 0);
    const rawXMax = maxDataX > 0 ? Math.max(2, maxDataX * 1.15) : 5.5;
    const xStep = rawXMax > 8 ? 2 : rawXMax > 3 ? 1 : 0.5;
    const niceXMax = roundTo(Math.ceil(rawXMax / xStep) * xStep, 1);
    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + 0.001; x += xStep) {
      nextXTicks.push(roundTo(x, 1));
    }

    const maxDataY = readings.reduce((acc, r) => Math.max(acc, r.heightCm), 0);
    const fitAtMax =
      resultUnlocked && summary.slopeCmMm !== null
        ? (summary.interceptCm ?? 0) + summary.slopeCmMm * niceXMax
        : 0;
    const theorySlopeCmMm = resultUnlocked
      ? ((2 * summary.standardTNm) / (summary.densityKgM3 * GRAVITY_MS2)) * 1e5
      : 0;
    const theoryAtMax = resultUnlocked ? theorySlopeCmMm * niceXMax : 0;

    const rawYMax =
      maxDataY > 0
        ? Math.max(2.0, maxDataY * 1.18, fitAtMax * 1.08, theoryAtMax * 1.08)
        : 8.0;
    const yStep = rawYMax > 12 ? 3 : rawYMax > 5 ? 2 : 1;
    const niceYMax = roundTo(Math.ceil(rawYMax / yStep) * yStep, 1);
    const nextYTicks: number[] = [];
    for (let y = 0; y <= niceYMax + 0.001; y += yStep) {
      nextYTicks.push(roundTo(y, 1));
    }

    return { xMax: niceXMax, xTicks: nextXTicks, yMax: niceYMax, yTicks: nextYTicks };
  }, [readings, summary, resultUnlocked]);

  const xToPx = (invR: number) => padL + (invR / xMax) * plotW;
  const yToPx = (hCm: number) => padT + plotH - (hCm / yMax) * plotH;

  // Student OLS best-fit straight line — revealed ONLY when resultUnlocked
  const studentFitLine = useMemo(() => {
    if (!resultUnlocked || summary.slopeCmMm === null || summary.interceptCm === null) return null;
    const m = summary.slopeCmMm;
    const c = summary.interceptCm;
    const x1 = 0;
    const y1 = Math.max(0, c);
    let x2 = xMax;
    let y2 = m * x2 + c;
    if (y2 > yMax && m > 0) {
      y2 = yMax;
      x2 = Math.min(xMax, (yMax - c) / m);
    }
    return { x1, y1, x2, y2 };
  }, [resultUnlocked, summary.slopeCmMm, summary.interceptCm, xMax, yMax]);

  // Theoretical reference line — revealed ONLY after >= 3 readings at >= 2 distinct radii
  const theoryLine = useMemo(() => {
    if (!resultUnlocked) return null;
    const theorySlopeCmMm =
      ((2 * summary.standardTNm) / (summary.densityKgM3 * GRAVITY_MS2)) * 1e5;
    if (theorySlopeCmMm <= 0) return null;
    let x2 = xMax;
    let y2 = theorySlopeCmMm * x2;
    if (y2 > yMax) {
      y2 = yMax;
      x2 = yMax / theorySlopeCmMm;
    }
    return { x1: 0, y1: 0, x2, y2 };
  }, [resultUnlocked, summary.standardTNm, summary.densityKgM3, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Capillary Rise (h) vs Inverse Radius (1/r)
          </h2>
          {resultUnlocked && summary.slopeCmMm !== null ? (
            <span
              data-testid="capillary-graph-slope"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Slope dh/d(1/r) = {summary.slopeCmMm.toFixed(4)} cm·mm
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Take at least {MIN_READINGS_FOR_RESULT} readings with different tube radii to unlock slope &amp; theory line
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="capillary-graph-svg"
            role="img"
            aria-label="Capillary rise height h versus inverse tube radius 1 over r straight line graph"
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
                  {Number.isInteger(x) ? x.toFixed(0) : x.toFixed(1)}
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
              Inverse Tube Radius 1/r (mm⁻¹)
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
              Capillary Rise h (cm)
            </text>

            {/* Student OLS Best-Fit Straight Line */}
            {studentFitLine && (
              <line
                data-testid="capillary-student-fit-line"
                x1={xToPx(studentFitLine.x1)}
                y1={yToPx(studentFitLine.y1)}
                x2={xToPx(studentFitLine.x2)}
                y2={yToPx(studentFitLine.y2)}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.9"
              />
            )}

            {/* Theoretical Line — revealed ONLY after >= 3 readings with >= 2 distinct radii */}
            {theoryLine && (
              <line
                data-testid="capillary-theory-line"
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
                Add readings for different capillary tube radii to plot h vs 1/r
              </text>
            )}

            {/* Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.invRadiusPerMm)}
                cy={yToPx(r.heightCm)}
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
            Measured Points (1/r, h)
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
              Theoretical ({summary.temperatureC}°C)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
