import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { BeerLambertSummary, SOLUTIONS } from '../utils/beerLambert';

interface BeerLambertGraphProps {
  summary: BeerLambertSummary;
}

export const BeerLambertGraph: React.FC<BeerLambertGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 334;
  const pad = { top: 44, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 0.4, 4),
        yAxis: buildAlignedAxis(0, 1.0, 4),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.concMm);
    const ys = pts.map((r) => r.absorbance);
    if (summary.measuredUnknownConcMm !== null && summary.unknownAbsorbance !== null) {
      xs.push(summary.measuredUnknownConcMm);
      ys.push(summary.unknownAbsorbance);
    }

    const minX = Math.min(...pts.map((r) => r.concMm));
    const maxX = Math.max(...pts.map((r) => r.concMm));
    const xAxis = buildAlignedAxis(0, Math.max(...xs) * 1.15, 5);
    const yAxis = buildAlignedAxis(0, Math.max(...ys, 0.1) * 1.15, 4);

    const toX = (x: number) =>
      pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (y: number) =>
      pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    // Bounded strictly to recorded standard concentration span [minX, maxX]
    const fitLine =
      pts.length >= 2 && summary.fit
        ? {
            x1: toX(minX),
            y1: toY(summary.fit.slopePerMm * minX + summary.fit.intercept),
            x2: toX(maxX),
            y2: toY(summary.fit.slopePerMm * maxX + summary.fit.intercept),
          }
        : null;

    return { xAxis, yAxis, fitLine };
  }, [
    summary.sortedReadings,
    summary.fit,
    summary.measuredUnknownConcMm,
    summary.unknownAbsorbance,
    plotW,
    plotH,
    pad.left,
    pad.top,
  ]);

  const toX = (x: number) =>
    pad.left + ((x - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const solLabel = summary.recordedSetup
    ? SOLUTIONS[summary.recordedSetup.solutionId].shortLabel
    : 'Solution';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: Beer-Lambert Calibration Curve — Absorbance A vs Concentration c ({solLabel})
            </h2>
          </div>
          {summary.isUnlocked && summary.measuredEpsilon !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="bl-graph-eps">
              ε = {summary.measuredEpsilon.toFixed(1)} L·mol⁻¹·cm⁻¹
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Beer-Lambert calibration curve plotting absorbance A versus standard concentration c in mM"
            data-testid="bl-graph-svg"
          >
            {/* Legend above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="495"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <circle cx="16" cy="12" r="3.8" fill="#38bdf8" />
              <text x="26" y="16" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                Standards
              </text>
              <line x1="112" y1="12" x2="132" y2="12" stroke="#10b981" strokeWidth="2.4" />
              <text x="138" y="16" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                Linear Fit (Slope = ε·l/1000)
              </text>
              <circle cx="348" cy="12" r="4.2" fill="#f59e0b" />
              <text x="358" y="16" fill="#fde68a" fontSize="10" fontFamily="monospace">
                Unknown (c_x, A_x)
              </text>
            </g>

            {/* Y Gridlines & Ticks */}
            {plot.yAxis.ticks.map((tick) => {
              const py = toY(tick);
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={pad.left + plotW}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 8}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* X Gridlines & Ticks */}
            {plot.xAxis.ticks.map((tick) => {
              const px = toX(tick);
              return (
                <g key={`x-${tick}`}>
                  <line
                    x1={px}
                    y1={pad.top}
                    x2={px}
                    y2={pad.top + plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={pad.top + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            <rect
              x={pad.left}
              y={pad.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#475569"
              strokeWidth="1.2"
            />

            <text
              x={pad.left + plotW / 2}
              y={H - 10}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Concentration c (mM = mmol/L)
            </text>
            <text
              x="16"
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
            >
              Absorbance A = −log₁₀(T)
            </text>

            {/* Bounded Linear Fit */}
            {plot.fitLine && (
              <line
                x1={plot.fitLine.x1}
                y1={plot.fitLine.y1}
                x2={plot.fitLine.x2}
                y2={plot.fitLine.y2}
                stroke="#10b981"
                strokeWidth="2.4"
              />
            )}

            {/* Unknown Drop Lines & Marker */}
            {summary.isUnlocked &&
              summary.measuredUnknownConcMm !== null &&
              summary.unknownAbsorbance !== null && (
                <g>
                  <line
                    x1={pad.left}
                    y1={toY(summary.unknownAbsorbance)}
                    x2={toX(summary.measuredUnknownConcMm)}
                    y2={toY(summary.unknownAbsorbance)}
                    stroke="#f59e0b"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={toX(summary.measuredUnknownConcMm)}
                    y1={toY(summary.unknownAbsorbance)}
                    x2={toX(summary.measuredUnknownConcMm)}
                    y2={pad.top + plotH}
                    stroke="#f59e0b"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={toX(summary.measuredUnknownConcMm)}
                    cy={toY(summary.unknownAbsorbance)}
                    r="5.5"
                    fill="#f59e0b"
                    stroke="#0b1120"
                    strokeWidth="1.6"
                  />
                </g>
              )}

            {/* Standard Data Points */}
            {summary.sortedReadings.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.concMm)}
                cy={toY(r.absorbance)}
                r="4.5"
                fill="#38bdf8"
                stroke="#0b1120"
                strokeWidth="1.5"
              />
            ))}

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch Spectrophotometer ON and record ≥ 3 standard concentrations to plot A vs c
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
