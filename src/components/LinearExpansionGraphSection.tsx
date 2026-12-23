import React from 'react';
import {
  LinearExpansionReading,
  LinearExpansionSummary,
  METAL_MATERIALS,
  MIN_READINGS_FOR_EXPANSION,
  calculateTrueExpansionMm,
  formatAlphaPerC,
} from '../utils/linearExpansion';

interface LinearExpansionGraphSectionProps {
  readings: LinearExpansionReading[];
  summary: LinearExpansionSummary;
  resultUnlocked: boolean;
}

export const LinearExpansionGraphSection: React.FC<
  LinearExpansionGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const width = 760;
  const height = 390;
  const pad = { top: 28, right: 34, bottom: 56, left: 74 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Auto-scale X axis (ΔT in °C) tightly to recorded data with uniform non-skipped ticks
  const maxDataX = readings.reduce((m, r) => Math.max(m, r.deltaTC), 0);
  const rawXMax = maxDataX > 0 ? Math.max(20, maxDataX * 1.15) : 80;
  const xStep = rawXMax > 60 ? 20 : rawXMax > 30 ? 10 : 5;
  const xMax = Math.ceil(rawXMax / xStep) * xStep;
  const xTicks: number[] = [];
  for (let x = 0; x <= xMax + 0.001; x += xStep) {
    xTicks.push(Math.round(x));
  }

  // Auto-scale Y axis (ΔL in mm) strictly from measured readings before unlock
  const maxDataY = readings.reduce(
    (m, r) => Math.max(m, r.measuredExpansionMm),
    0
  );
  let yCandidate = maxDataY > 0 ? Math.max(0.2, maxDataY * 1.2) : 0.8;
  if (resultUnlocked && summary.materialId && summary.rodLengthCm) {
    const stdEndY = calculateTrueExpansionMm(
      summary.materialId,
      summary.rodLengthCm,
      xMax
    );
    yCandidate = Math.max(yCandidate, stdEndY * 1.1);
  }
  const yStep =
    yCandidate <= 0.4
      ? 0.1
      : yCandidate <= 1.0
      ? 0.2
      : yCandidate <= 2.0
      ? 0.4
      : 0.5;
  const yMax = Math.round(Math.ceil(yCandidate / yStep) * yStep * 100) / 100;
  const yTicks: number[] = [];
  for (let y = 0; y <= yMax + 0.0001; y += yStep) {
    yTicks.push(Math.round(y * 100) / 100);
  }

  const toSvgX = (dT: number) => pad.left + (dT / xMax) * plotW;
  const toSvgY = (dL: number) => pad.top + plotH - (dL / yMax) * plotH;

  // Best-fit line endpoints (only drawn when unlocked)
  const fitLine =
    resultUnlocked &&
    summary.slopeMmPerC !== null &&
    summary.interceptMm !== null
      ? {
          x1: 0,
          y1: Math.max(0, summary.interceptMm),
          x2: xMax,
          y2: Math.min(yMax, summary.slopeMmPerC * xMax + summary.interceptMm),
        }
      : null;

  // Standard reference line (ONLY shown after resultUnlocked -> zero answer leakage)
  const stdLine =
    resultUnlocked && summary.materialId && summary.rodLengthCm
      ? {
          x1: 0,
          y1: 0,
          x2: xMax,
          y2: Math.min(
            yMax,
            calculateTrueExpansionMm(summary.materialId, summary.rodLengthCm, xMax)
          ),
        }
      : null;

  // Clean slope triangle between 30% and 70% of xMax when unlocked
  const triX1 = xMax * 0.3;
  const triX2 = xMax * 0.7;
  const triY1 =
    fitLine && summary.slopeMmPerC !== null && summary.interceptMm !== null
      ? summary.slopeMmPerC * triX1 + summary.interceptMm
      : 0;
  const triY2 =
    fitLine && summary.slopeMmPerC !== null && summary.interceptMm !== null
      ? summary.slopeMmPerC * triX2 + summary.interceptMm
      : 0;

  const activeMaterial = summary.materialId
    ? METAL_MATERIALS[summary.materialId]
    : null;

  return (
    <section
      id="graph"
      className="scroll-mt-24 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Graph: Linear Expansion (ΔL) vs Temperature Rise (ΔT)
        </h2>
        {resultUnlocked && summary.slopeMmPerC !== null ? (
          <span
            data-testid="le-slope-badge"
            className="text-xs font-mono text-emerald-300"
          >
            Slope m = {summary.slopeMmPerC.toFixed(5)} mm/°C · R² ={' '}
            {(summary.rSquared ?? 1).toFixed(4)}
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            Record at least {MIN_READINGS_FOR_EXPANSION} different steady ΔT
            readings to plot the best-fit slope
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block rounded-lg border border-slate-800 bg-[#0b1120]"
          role="img"
          aria-label="Graph of linear expansion delta L in mm versus temperature rise delta T in degrees Celsius"
          data-testid="le-graph-svg"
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
                  {val.toFixed(2)}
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

          {/* Axis Titles */}
          <text
            x={pad.left + plotW / 2}
            y={height - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="monospace"
          >
            Temperature Rise ΔT (°C)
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
            Linear Expansion ΔL (mm)
          </text>

          {/* Standard Reference Line (ONLY after unlock) */}
          {stdLine && (
            <line
              data-testid="le-standard-line"
              x1={toSvgX(stdLine.x1)}
              y1={toSvgY(stdLine.y1)}
              x2={toSvgX(stdLine.x2)}
              y2={toSvgY(stdLine.y2)}
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="6 5"
              strokeOpacity="0.85"
            />
          )}

          {/* Student Best-Fit Straight Line (ONLY after unlock) */}
          {fitLine && (
            <line
              data-testid="le-bestfit-line"
              x1={toSvgX(fitLine.x1)}
              y1={toSvgY(fitLine.y1)}
              x2={toSvgX(fitLine.x2)}
              y2={toSvgY(fitLine.y2)}
              stroke="#f59e0b"
              strokeWidth="2.6"
            />
          )}

          {/* Slope Triangle Overlay (ONLY after unlock) */}
          {fitLine && summary.slopeMmPerC !== null && (
            <g data-testid="le-slope-triangle">
              <line
                x1={toSvgX(triX1)}
                y1={toSvgY(triY1)}
                x2={toSvgX(triX2)}
                y2={toSvgY(triY1)}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <line
                x1={toSvgX(triX2)}
                y1={toSvgY(triY1)}
                x2={toSvgX(triX2)}
                y2={toSvgY(triY2)}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <rect
                x={toSvgX((triX1 + triX2) / 2) - 42}
                y={toSvgY(triY1) + 6}
                width="84"
                height="20"
                rx="4"
                fill="#0b1120"
                stroke="#10b981"
                strokeWidth="1"
              />
              <text
                x={toSvgX((triX1 + triX2) / 2)}
                y={toSvgY(triY1) + 20}
                textAnchor="middle"
                fill="#34d399"
                fontSize="10.5"
                fontFamily="monospace"
              >
                {`ΔT = ${(triX2 - triX1).toFixed(0)}°C`}
              </text>
              <rect
                x={Math.min(pad.left + plotW - 116, toSvgX(triX2) + 8)}
                y={toSvgY((triY1 + triY2) / 2) - 10}
                width="108"
                height="20"
                rx="4"
                fill="#0b1120"
                stroke="#10b981"
                strokeWidth="1"
              />
              <text
                x={Math.min(pad.left + plotW - 62, toSvgX(triX2) + 62)}
                y={toSvgY((triY1 + triY2) / 2) + 4}
                textAnchor="middle"
                fill="#34d399"
                fontSize="10.5"
                fontFamily="monospace"
              >
                {`ΔL = ${(triY2 - triY1).toFixed(3)} mm`}
              </text>
            </g>
          )}

          {/* Measured Student Data Points */}
          {readings.map((r) => (
            <circle
              key={r.id}
              cx={toSvgX(r.deltaTC)}
              cy={toSvgY(r.measuredExpansionMm)}
              r="5.5"
              fill="#f59e0b"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
          ))}

          {/* Empty state overlay inside plot */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              No readings plotted yet — record steady (ΔT, ΔL) points above
            </text>
          )}
        </svg>
      </div>

      {/* Legend (zero answer leakage before unlock) */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500" />
          Measured Points (ΔT, ΔL)
        </span>
        {resultUnlocked && summary.slopeMmPerC !== null && (
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="inline-block w-4 h-0.5 bg-amber-500" />
            Best-Fit Line (m = {summary.slopeMmPerC.toFixed(5)} mm/°C)
          </span>
        )}
        {resultUnlocked && activeMaterial && (
          <span className="inline-flex items-center gap-1.5 text-sky-300">
            <span className="inline-block w-4 border-t-2 border-dashed border-sky-400" />
            Standard {activeMaterial.name} (
            {formatAlphaPerC(activeMaterial.standardAlphaPerC)})
          </span>
        )}
      </div>
    </section>
  );
};
