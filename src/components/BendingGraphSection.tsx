import React, { useMemo } from 'react';
import {
  BEAM_MATERIALS,
  BeamConfig,
  BendingReading,
  BendingSummary,
  GRAVITY_MS2,
  calculateDepressionMm,
  roundTo,
} from '../utils/youngsModulusBending';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';

interface BendingGraphSectionProps {
  readings: BendingReading[];
  summary: BendingSummary;
  config: BeamConfig;
  resultUnlocked: boolean;
}

export const BendingGraphSection: React.FC<BendingGraphSectionProps> = ({
  readings,
  summary,
  config,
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

  const activeConfig: BeamConfig =
    readings.length > 0
      ? {
          material: readings[0].material,
          lengthCm: readings[0].lengthCm,
          breadthCm: readings[0].breadthCm,
          thicknessCm: readings[0].thicknessCm,
        }
      : config;

  const activeMaterial = BEAM_MATERIALS[activeConfig.material];

  // Auto-scale X (Load W in N) and Y (Depression δ in mm) cleanly from actual readings
  const { wMax, wTicks, dMax, dTicks } = useMemo(() => {
    const maxDataW = readings.reduce((acc, r) => Math.max(acc, r.weightN), 0);
    const defaultWMax = activeMaterial.maxLoadKg * GRAVITY_MS2 * 0.7;
    const rawWMax = maxDataW > 0 ? Math.max(6, maxDataW * 1.18) : Math.max(10, defaultWMax);
    const wStep = rawWMax > 35 ? 10 : rawWMax > 15 ? 5 : 2;
    const niceWMax = Math.ceil(rawWMax / wStep) * wStep;
    const xTicks: number[] = [];
    for (let w = 0; w <= niceWMax + 0.001; w += wStep) {
      xTicks.push(roundTo(w, 1));
    }

    const maxDataD = readings.reduce((acc, r) => Math.max(acc, r.depressionMm), 0);
    const fitAtMax =
      resultUnlocked && summary.slopeMmPerN !== null
        ? (summary.interceptMm ?? 0) + summary.slopeMmPerN * niceWMax
        : 0;
    const theoryAtMax = resultUnlocked
      ? calculateDepressionMm(
          niceWMax / GRAVITY_MS2,
          activeConfig.lengthCm,
          activeConfig.breadthCm,
          activeConfig.thicknessCm,
          activeMaterial.trueYPa
        )
      : 0;

    const rawDMax =
      maxDataD > 0
        ? Math.max(0.5, maxDataD * 1.2, fitAtMax * 1.08, theoryAtMax * 1.08)
        : 2.0;
    const dStep =
      rawDMax > 14
        ? 4
        : rawDMax > 8
        ? 2
        : rawDMax > 3
        ? 1
        : rawDMax > 1.2
        ? 0.5
        : 0.2;
    const niceDMax = roundTo(Math.ceil(rawDMax / dStep) * dStep, 2);
    const yTicks: number[] = [];
    for (let d = 0; d <= niceDMax + 0.0001; d += dStep) {
      yTicks.push(roundTo(d, 2));
    }

    return { wMax: niceWMax, wTicks: xTicks, dMax: niceDMax, dTicks: yTicks };
  }, [readings, summary.slopeMmPerN, summary.interceptMm, resultUnlocked, activeConfig, activeMaterial]);

  const xToPx = (w: number) => padL + (w / wMax) * plotW;
  const yToPx = (d: number) => padT + plotH - (d / dMax) * plotH;

  // Compute clamped start/end points for the student OLS fit line — revealed ONLY when resultUnlocked
  const studentFitLine = useMemo(() => {
    if (!resultUnlocked || summary.slopeMmPerN === null || summary.interceptMm === null) return null;
    const m = summary.slopeMmPerN;
    const c = summary.interceptMm;
    const x1 = 0;
    const y1 = Math.max(0, c);
    let x2 = wMax;
    let y2 = m * x2 + c;
    if (y2 > dMax && m > 0) {
      y2 = dMax;
      x2 = Math.min(wMax, (dMax - c) / m);
    }
    return { x1, y1, x2, y2 };
  }, [resultUnlocked, summary.slopeMmPerN, summary.interceptMm, wMax, dMax]);

  // Theoretical line — revealed ONLY after >= 3 valid readings at >= 2 distinct loads
  const theoryLine = useMemo(() => {
    if (!resultUnlocked) return null;
    const dAtWMax = calculateDepressionMm(
      wMax / GRAVITY_MS2,
      activeConfig.lengthCm,
      activeConfig.breadthCm,
      activeConfig.thicknessCm,
      activeMaterial.trueYPa
    );
    if (dAtWMax <= 0) return null;
    let x2 = wMax;
    let y2 = dAtWMax;
    if (y2 > dMax) {
      x2 = wMax * (dMax / y2);
      y2 = dMax;
    }
    return { x1: 0, y1: 0, x2, y2 };
  }, [resultUnlocked, wMax, dMax, activeConfig, activeMaterial]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Central Depression (δ) vs Load (W)
          </h2>
          {resultUnlocked && summary.slopeMmPerN !== null ? (
            <span
              data-testid="bending-graph-slope"
              className="text-xs font-mono text-amber-300 tabular-nums"
            >
              Slope (dδ/dW) = {summary.slopeMmPerN.toFixed(4)} mm/N
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Take at least {MIN_READINGS_FOR_RESULT} readings at different loads to unlock slope &amp; theory line
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="bending-graph-svg"
            role="img"
            aria-label="Central depression delta versus load W straight line graph"
          >
            {/* Horizontal grid & Y ticks */}
            {dTicks.map((d) => (
              <g key={d}>
                <line
                  x1={padL}
                  y1={yToPx(d)}
                  x2={GW - padR}
                  y2={yToPx(d)}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={yToPx(d) + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {d.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Vertical grid & X ticks */}
            {wTicks.map((w) => (
              <g key={w}>
                <line
                  x1={xToPx(w)}
                  y1={padT}
                  x2={xToPx(w)}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={xToPx(w)}
                  y={padT + plotH + 17}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {w.toFixed(0)}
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
              Central Load W = M·g (N)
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
              Depression δ (mm)
            </text>

            {/* Student OLS Best-Fit Straight Line */}
            {studentFitLine && (
              <line
                data-testid="bending-student-fit-line"
                x1={xToPx(studentFitLine.x1)}
                y1={yToPx(studentFitLine.y1)}
                x2={xToPx(studentFitLine.x2)}
                y2={yToPx(studentFitLine.y2)}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.9"
              />
            )}

            {/* Theoretical Line — revealed ONLY after >= 3 readings at >= 2 distinct loads */}
            {theoryLine && (
              <line
                data-testid="bending-theory-line"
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
                Add readings at different loads W to plot the δ vs W straight line
              </text>
            )}

            {/* Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.weightN)}
                cy={yToPx(r.depressionMm)}
                r="5.2"
                fill={r.cycle === 'unloading' ? '#38bdf8' : '#f59e0b'}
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
            Loading Points
          </span>
          {summary.hasUnloadingReadings && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" aria-hidden="true" />
              Unloading Points
            </span>
          )}
          {studentFitLine && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400" aria-hidden="true" />
              Student Best-Fit Line
            </span>
          )}
          {resultUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Theoretical ({activeMaterial.name})
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
