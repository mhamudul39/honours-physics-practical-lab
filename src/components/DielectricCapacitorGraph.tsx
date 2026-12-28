import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  DIELECTRIC_MATERIALS,
  DielectricSummary,
} from '../utils/dielectricCapacitor';

interface DielectricCapacitorGraphProps {
  summary: DielectricSummary;
}

export const DielectricCapacitorGraph: React.FC<DielectricCapacitorGraphProps> = ({
  summary,
}) => {
  const W = 620;
  const H = 334;
  const pad = { top: 44, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 1000, 5),
        yAxis: buildAlignedAxis(0, 400, 4),
        airLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
        slabLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.invDPerM);
    const ys = pts.flatMap((r) => [r.c0Pf, r.cPf]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys, 10);

    const spanX = Math.max(100, maxX - minX);
    const xMinBound = Math.max(0, minX - spanX * 0.12);
    const xMaxBound = maxX + spanX * 0.1;

    const xAxis = buildAlignedAxis(xMinBound, xMaxBound, 5);
    const yAxis = buildAlignedAxis(0, maxY * 1.12, 4);

    const toX = (xv: number) =>
      pad.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (yv: number) =>
      pad.top + plotH - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    // Strictly bounded to recorded 1/d range [minX, maxX] — zero extrapolation past data
    const airLine =
      pts.length >= 2 && summary.airFit
        ? {
            x1: toX(minX),
            y1: toY(summary.airFit.slopePfM * minX + summary.airFit.interceptPf),
            x2: toX(maxX),
            y2: toY(summary.airFit.slopePfM * maxX + summary.airFit.interceptPf),
          }
        : null;

    const slabLine =
      pts.length >= 2 && summary.dielectricFit
        ? {
            x1: toX(minX),
            y1: toY(summary.dielectricFit.slopePfM * minX + summary.dielectricFit.interceptPf),
            x2: toX(maxX),
            y2: toY(summary.dielectricFit.slopePfM * maxX + summary.dielectricFit.interceptPf),
          }
        : null;

    return { xAxis, yAxis, airLine, slabLine };
  }, [summary.sortedReadings, summary.airFit, summary.dielectricFit, plotW, plotH, pad.left, pad.top]);

  const toX = (xv: number) =>
    pad.left + ((xv - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (yv: number) =>
    pad.top + plotH - ((yv - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const materialLabel = summary.recordedSetup
    ? DIELECTRIC_MATERIALS[summary.recordedSetup.materialId].shortLabel
    : 'Dielectric Slab';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: Capacitance C vs 1/d — With &amp; Without Dielectric ({materialLabel})
            </h2>
          </div>
          {summary.slopeRatioK !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="dc-graph-slope">
              Slope Ratio K = m / m₀ = {summary.slopeRatioK.toFixed(3)}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Capacitance C versus reciprocal plate separation 1/d graph showing air gap C0 and dielectric-filled C linear curves"
            data-testid="dc-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="480"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <line x1="12" y1="12" x2="32" y2="12" stroke="#10b981" strokeWidth="2.3" />
              <circle cx="22" cy="12" r="3.6" fill="#10b981" />
              <text x="38" y="15.5" fill="#6ee7b7" fontSize="8.8" fontFamily="monospace">
                With Dielectric C ({materialLabel})
              </text>

              <line x1="252" y1="12" x2="272" y2="12" stroke="#38bdf8" strokeWidth="2.3" />
              <circle cx="262" cy="12" r="3.6" fill="#38bdf8" />
              <text x="278" y="15.5" fill="#bae6fd" fontSize="8.8" fontFamily="monospace">
                Without Dielectric C₀ (Air)
              </text>
            </g>

            {/* Horizontal Gridlines + Y-axis ticks (zero skipped ticks) */}
            {plot.yAxis.ticks.map((tick) => {
              const py = toY(tick);
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={W - pad.right}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad.left - 8}
                    y={py + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {Number.isInteger(tick) ? tick.toFixed(0) : tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Vertical Gridlines + X-axis ticks (zero skipped ticks) */}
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
                    strokeDasharray="3 3"
                  />
                  <text
                    x={px}
                    y={pad.top + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {Number.isInteger(tick) ? tick.toFixed(0) : tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Axes Borders */}
            <line
              x1={pad.left}
              y1={pad.top}
              x2={pad.left}
              y2={pad.top + plotH}
              stroke="#64748b"
              strokeWidth="1.4"
            />
            <line
              x1={pad.left}
              y1={pad.top + plotH}
              x2={W - pad.right}
              y2={pad.top + plotH}
              stroke="#64748b"
              strokeWidth="1.4"
            />

            {/* Axis Titles */}
            <text
              x={pad.left + plotW / 2}
              y={H - 10}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              Reciprocal Plate Separation 1/d (m⁻¹)
            </text>
            <text
              x="19"
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(-90 19 ${pad.top + plotH / 2})`}
            >
              Capacitance C &amp; C₀ (pF)
            </text>

            {/* Empty State Message */}
            {summary.sortedReadings.length === 0 ? (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11"
                fontFamily="monospace"
              >
                Record paired (C₀, C) readings at ≥ 3 separations d to plot C vs 1/d
              </text>
            ) : (
              <g>
                {/* Bounded Linear Fit Lines (strictly between min and max recorded 1/d) */}
                {plot.slabLine && (
                  <line
                    x1={plot.slabLine.x1}
                    y1={plot.slabLine.y1}
                    x2={plot.slabLine.x2}
                    y2={plot.slabLine.y2}
                    stroke="#10b981"
                    strokeWidth="2.3"
                  />
                )}
                {plot.airLine && (
                  <line
                    x1={plot.airLine.x1}
                    y1={plot.airLine.y1}
                    x2={plot.airLine.x2}
                    y2={plot.airLine.y2}
                    stroke="#38bdf8"
                    strokeWidth="2.3"
                  />
                )}

                {/* Recorded Data Points */}
                {summary.sortedReadings.map((r) => {
                  const px = toX(r.invDPerM);
                  const pySlab = toY(r.cPf);
                  const pyAir = toY(r.c0Pf);
                  return (
                    <g key={r.id}>
                      <circle
                        cx={px}
                        cy={pySlab}
                        r="4.8"
                        fill="#10b981"
                        stroke="#020617"
                        strokeWidth="1.4"
                      >
                        <title>{`With Dielectric: 1/d = ${r.invDPerM.toFixed(1)} m⁻¹ (d = ${r.dMm.toFixed(2)} mm), C = ${r.cPf.toFixed(2)} pF`}</title>
                      </circle>
                      <circle
                        cx={px}
                        cy={pyAir}
                        r="4.5"
                        fill="#38bdf8"
                        stroke="#020617"
                        strokeWidth="1.4"
                      >
                        <title>{`Air Gap: 1/d = ${r.invDPerM.toFixed(1)} m⁻¹ (d = ${r.dMm.toFixed(2)} mm), C₀ = ${r.c0Pf.toFixed(2)} pF`}</title>
                      </circle>
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
