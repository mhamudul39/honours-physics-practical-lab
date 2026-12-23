import React from 'react';
import {
  CALORIMETER_METALS,
  MIN_READINGS_FOR_SPECIFIC_HEAT,
  SpecificHeatReading,
  SpecificHeatSummary,
  calculateEquilibriumTempC,
  formatSpecificHeatSI,
} from '../utils/specificHeatCalorimeter';

interface SpecificHeatGraphSectionProps {
  readings: SpecificHeatReading[];
  summary: SpecificHeatSummary;
  resultUnlocked: boolean;
}

export const SpecificHeatGraphSection: React.FC<
  SpecificHeatGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const width = 760;
  const height = 390;
  const pad = { top: 28, right: 34, bottom: 56, left: 74 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Auto-scale X axis (metal mass m_m in g)
  const maxDataX = readings.reduce((m, r) => Math.max(m, r.metalMassG), 0);
  const xMax = Math.max(200, Math.ceil((maxDataX + 20) / 40) * 40);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * xMax));

  // Auto-scale Y axis (final equilibrium temperature θ in °C)
  const baseT1 = summary.initialWaterTempC ?? 25;
  const minObsT = readings.reduce(
    (m, r) => Math.min(m, r.initialWaterTempC, r.finalTempC),
    baseT1
  );
  const maxObsT = readings.reduce(
    (m, r) => Math.max(m, r.finalTempC),
    baseT1 + 10
  );

  let yCandidateMax = maxObsT + 2;
  if (
    resultUnlocked &&
    summary.hasUniformBath &&
    summary.metalId &&
    summary.waterMassG !== null &&
    summary.waterEquivalentG !== null &&
    summary.initialWaterTempC !== null &&
    summary.hotMetalTempC !== null
  ) {
    const stdEnd = calculateEquilibriumTempC(
      CALORIMETER_METALS[summary.metalId].standardSpecificHeatJPerKgK,
      xMax,
      summary.waterMassG,
      summary.waterEquivalentG,
      summary.initialWaterTempC,
      summary.hotMetalTempC
    );
    yCandidateMax = Math.max(yCandidateMax, stdEnd + 1.5);
  }

  const yMin = Math.max(0, Math.floor((minObsT - 1) / 2) * 2);
  const ySpanRaw = Math.max(8, yCandidateMax - yMin);
  const yStep = ySpanRaw <= 10 ? 2 : ySpanRaw <= 20 ? 4 : 5;
  const yMax = yMin + Math.ceil(ySpanRaw / yStep) * yStep;
  const yTickCount = 5;
  const yTicks = Array.from(
    { length: yTickCount + 1 },
    (_, i) => yMin + (i / yTickCount) * (yMax - yMin)
  );

  const toSvgX = (massG: number) => pad.left + (massG / xMax) * plotW;
  const toSvgY = (tempC: number) =>
    pad.top + plotH - ((tempC - yMin) / (yMax - yMin)) * plotH;

  const buildCurvePath = (sVal: number): string => {
    if (
      summary.waterMassG === null ||
      summary.waterEquivalentG === null ||
      summary.initialWaterTempC === null ||
      summary.hotMetalTempC === null
    ) {
      return '';
    }
    const pts: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const m = (i / steps) * xMax;
      const th = calculateEquilibriumTempC(
        sVal,
        m,
        summary.waterMassG,
        summary.waterEquivalentG,
        summary.initialWaterTempC,
        summary.hotMetalTempC
      );
      pts.push(
        `${i === 0 ? 'M' : 'L'} ${toSvgX(m).toFixed(1)} ${toSvgY(th).toFixed(1)}`
      );
    }
    return pts.join(' ');
  };

  const canDrawCurves =
    resultUnlocked &&
    summary.hasUniformBath &&
    summary.meanSpecificHeatJPerKgK !== null &&
    summary.metalId !== null;

  const expCurvePath = canDrawCurves
    ? buildCurvePath(summary.meanSpecificHeatJPerKgK!)
    : '';
  const stdCurvePath = canDrawCurves
    ? buildCurvePath(
        CALORIMETER_METALS[summary.metalId!].standardSpecificHeatJPerKgK
      )
    : '';

  const activeMetal = summary.metalId
    ? CALORIMETER_METALS[summary.metalId]
    : null;

  return (
    <section
      id="graph"
      className="scroll-mt-24 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Graph: Final Equilibrium Temperature (θ) vs Metal Mass (m_m)
        </h2>
        {resultUnlocked && summary.meanSpecificHeatJPerKgK !== null ? (
          <span
            data-testid="sh-graph-badge"
            className="text-xs font-mono text-emerald-300"
          >
            Mean s = {formatSpecificHeatSI(summary.meanSpecificHeatJPerKgK)}
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            Record at least {MIN_READINGS_FOR_SPECIFIC_HEAT} different metal
            masses to fit the θ vs m_m mixing curve
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block rounded-lg border border-slate-800 bg-[#0b1120]"
          role="img"
          aria-label="Graph of final equilibrium temperature theta in degrees Celsius versus metal mass in grams"
          data-testid="sh-graph-svg"
        >
          {/* Plot background */}
          <rect
            x={pad.left}
            y={pad.top}
            width={plotW}
            height={plotH}
            fill="#0f172a"
            fillOpacity="0.65"
          />

          {/* Horizontal Gridlines & Y Ticks */}
          {yTicks.map((val, idx) => {
            const y = toSvgY(val);
            return (
              <g key={`y-${idx}`}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + plotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="monospace"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Vertical Gridlines & X Ticks */}
          {xTicks.map((val, idx) => {
            const x = toSvgX(val);
            return (
              <g key={`x-${idx}`}>
                <line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={pad.top + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={pad.top + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="monospace"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Primary Axes */}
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

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="monospace"
          >
            Mass of Hot Metal Pieces m_m (g)
          </text>
          <text
            x={20}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="monospace"
            transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
          >
            Final Equilibrium Temp θ (°C)
          </text>

          {/* Baseline Initial Water Temp θ₁ reference */}
          {summary.initialWaterTempC !== null && (
            <g>
              <line
                x1={pad.left}
                y1={toSvgY(summary.initialWaterTempC)}
                x2={pad.left + plotW}
                y2={toSvgY(summary.initialWaterTempC)}
                stroke="#475569"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <text
                x={pad.left + plotW - 6}
                y={toSvgY(summary.initialWaterTempC) - 6}
                textAnchor="end"
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                {`Initial θ₁ = ${summary.initialWaterTempC.toFixed(1)}°C`}
              </text>
            </g>
          )}

          {/* Standard Mixing Curve (ONLY shown after unlock -> zero leakage) */}
          {stdCurvePath && (
            <path
              data-testid="sh-standard-curve"
              d={stdCurvePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="6 5"
              strokeOpacity="0.85"
            />
          )}

          {/* Experimental Fitted Curve (ONLY shown after unlock) */}
          {expCurvePath && (
            <path
              data-testid="sh-exp-curve"
              d={expCurvePath}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.6"
            />
          )}

          {/* Measured Student Points */}
          {readings.map((r) => (
            <circle
              key={r.id}
              cx={toSvgX(r.metalMassG)}
              cy={toSvgY(r.finalTempC)}
              r="5.5"
              fill="#f59e0b"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
          ))}

          {/* Empty state message */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              No readings plotted yet — drop hot metal pieces and record (m_m, θ) above
            </text>
          )}
        </svg>
      </div>

      {/* Legend (zero answer leakage before unlock) */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500" />
          Measured Points (m_m, θ)
        </span>
        {canDrawCurves && summary.meanSpecificHeatJPerKgK !== null && (
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="inline-block w-4 h-0.5 bg-amber-500" />
            Experimental Curve (s = {summary.meanSpecificHeatJPerKgK.toFixed(1)} J/(kg·K))
          </span>
        )}
        {canDrawCurves && activeMetal && (
          <span className="inline-flex items-center gap-1.5 text-sky-300">
            <span className="inline-block w-4 border-t-2 border-dashed border-sky-400" />
            Standard {activeMetal.name} ({activeMetal.standardSpecificHeatJPerKgK} J/(kg·K))
          </span>
        )}
      </div>
    </section>
  );
};
