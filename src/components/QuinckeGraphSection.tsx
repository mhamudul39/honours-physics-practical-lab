import React, { useMemo } from 'react';
import {
  MERCURY_CONTACT_ANGLE_DEG,
  MERCURY_STANDARD_T_NM,
  QuinckeReading,
  QuinckeSummary,
  calculateAsymptoticHeightMm,
  roundTo,
} from '../utils/quinckeMercury';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface QuinckeGraphSectionProps {
  readings: QuinckeReading[];
  summary: QuinckeSummary;
  resultUnlocked: boolean;
}

export const QuinckeGraphSection: React.FC<QuinckeGraphSectionProps> = ({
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

  const theoryHInfSq = useMemo(() => {
    const hInf = calculateAsymptoticHeightMm(
      MERCURY_STANDARD_T_NM,
      MERCURY_CONTACT_ANGLE_DEG
    );
    return hInf * hInf;
  }, []);

  // Auto-scale X (Drop Diameter D in cm) and Y (h² in mm²) cleanly
  const { xMax, xTicks, yMax, yTicks } = useMemo(() => {
    const maxDataX = readings.reduce((acc, r) => Math.max(acc, r.diameterCm), 0);
    const rawXMax = Math.max(6.5, maxDataX > 0 ? maxDataX * 1.12 : 6.5);
    const niceXMax = Math.ceil(rawXMax);
    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + 0.001; x += 1) {
      nextXTicks.push(roundTo(x, 1));
    }

    const maxDataY = readings.reduce((acc, r) => Math.max(acc, r.heightSqMm2), 0);
    const theoryRef = resultUnlocked ? theoryHInfSq : 0;
    const rawYMax = Math.max(15, maxDataY * 1.25, theoryRef * 1.25);
    const yStep = rawYMax > 20 ? 5 : 4;
    const niceYMax = Math.ceil(rawYMax / yStep) * yStep;
    const nextYTicks: number[] = [];
    for (let y = 0; y <= niceYMax + 0.001; y += yStep) {
      nextYTicks.push(roundTo(y, 1));
    }

    return { xMax: niceXMax, xTicks: nextXTicks, yMax: niceYMax, yTicks: nextYTicks };
  }, [readings, resultUnlocked, theoryHInfSq]);

  const xToPx = (dCm: number) => padL + (dCm / xMax) * plotW;
  const yToPx = (h2: number) => padT + plotH - (h2 / yMax) * plotH;

  // Connect sorted student points cleanly to visualize the flat-top plateau
  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.diameterCm - b.diameterCm),
    [readings]
  );

  const studentPolyline = useMemo(() => {
    if (sortedReadings.length < 2) return null;
    return sortedReadings
      .map((r) => `${xToPx(r.diameterCm).toFixed(1)},${yToPx(r.heightSqMm2).toFixed(1)}`)
      .join(' ');
  }, [sortedReadings, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Squared Height (h²) vs Drop Size (Diameter D)
          </h2>
          {resultUnlocked && summary.meanHeightSqMm2 !== null ? (
            <span
              data-testid="quincke-graph-mean-h2"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Mean h² = {summary.meanHeightSqMm2.toFixed(3)} mm²
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Take at least {MIN_READINGS_FOR_RESULT} readings with different drop sizes to unlock mean &amp; plateau
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="quincke-graph-svg"
            role="img"
            aria-label="Squared mercury drop height h squared versus drop diameter D graph"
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
              Mercury Drop Diameter D (cm)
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
              Squared Height h² (mm²)
            </text>

            {/* Student Mean h² Horizontal Level — revealed ONLY when resultUnlocked */}
            {resultUnlocked && summary.meanHeightSqMm2 !== null && (
              <line
                data-testid="quincke-student-mean-line"
                x1={padL}
                y1={yToPx(summary.meanHeightSqMm2)}
                x2={GW - padR}
                y2={yToPx(summary.meanHeightSqMm2)}
                stroke="#f59e0b"
                strokeWidth="1.8"
                strokeOpacity="0.65"
                strokeDasharray="4 4"
              />
            )}

            {/* Theoretical Flat-Drop Plateau — revealed ONLY after >= 3 readings with >= 2 distinct diameters */}
            {resultUnlocked && (
              <line
                data-testid="quincke-theory-line"
                x1={padL}
                y1={yToPx(theoryHInfSq)}
                x2={GW - padR}
                y2={yToPx(theoryHInfSq)}
                stroke="#38bdf8"
                strokeWidth="1.9"
                strokeDasharray="6 4"
              />
            )}

            {/* Student connecting trend line */}
            {studentPolyline && (
              <polyline
                points={studentPolyline}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.9"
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
                Add readings for different large drop diameters D to plot h² vs D
              </text>
            )}

            {/* Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.diameterCm)}
                cy={yToPx(r.heightSqMm2)}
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
            Measured Points (D, h²)
          </span>
          {resultUnlocked && summary.meanHeightSqMm2 !== null && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-amber-400" aria-hidden="true" />
              Student Mean h²
            </span>
          )}
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Theoretical Plateau (θ = {MERCURY_CONTACT_ANGLE_DEG}°)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
