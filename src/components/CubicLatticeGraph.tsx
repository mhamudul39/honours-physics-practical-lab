import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { CUBIC_STRUCTURES, CubicSummary } from '../utils/cubicLattice';

interface CubicLatticeGraphProps {
  summary: CubicSummary;
}

export const CubicLatticeGraph: React.FC<CubicLatticeGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 334;
  const pad = { top: 44, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 30, 5),
        yAxis: buildAlignedAxis(0, 15, 4),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.invVolumePerNm3);
    const ys = pts.map((r) => r.densityGcm3);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys, 1);

    const xAxis = buildAlignedAxis(0, maxX * 1.12, 5, { clampMinZero: true });
    const yAxis = buildAlignedAxis(0, maxY * 1.15, 4, { clampMinZero: true });

    const toX = (x: number) =>
      pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (y: number) =>
      pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    const fitLine =
      pts.length >= 2 && summary.fit
        ? {
            x1: toX(minX),
            y1: toY(summary.fit.slopeGnm3PerCm3 * minX + summary.fit.interceptGcm3),
            x2: toX(maxX),
            y2: toY(summary.fit.slopeGnm3PerCm3 * maxX + summary.fit.interceptGcm3),
          }
        : null;

    return { xAxis, yAxis, fitLine };
  }, [summary.sortedReadings, summary.fit, plotW, plotH, pad.left, pad.top]);

  const toX = (x: number) =>
    pad.left + ((x - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const structLabel = summary.recordedSetup
    ? CUBIC_STRUCTURES[summary.recordedSetup.structureId].shortLabel
    : 'Cubic Lattice';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: Crystal Density ρ vs Reciprocal Cell Volume 1/a³ ({structLabel})
            </h2>
          </div>
          {summary.isUnlocked && summary.recoveredZ !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="cl-graph-z">
              Slope → Z = {summary.recoveredZ.toFixed(2)} atoms/cell
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Crystal density rho versus reciprocal unit cell volume 1/a cubed linear graph"
            data-testid="cl-graph-svg"
          >
            {/* Legend above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="465"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <circle cx="18" cy="12" r="3.8" fill="#38bdf8" />
              <text x="28" y="16" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                Recorded (1/a³, ρ)
              </text>
              <line x1="185" y1="12" x2="207" y2="12" stroke="#10b981" strokeWidth="2.4" />
              <text x="213" y="16" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                Best-Fit Line (Slope = Z·M / 602.2)
              </text>
            </g>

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
              Reciprocal Unit-Cell Volume 1/a³ (nm⁻³)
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
              Theoretical Density ρ (g/cm³)
            </text>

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

            {summary.sortedReadings.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.invVolumePerNm3)}
                cy={toY(r.densityGcm3)}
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
                Switch Lattice Analyzer ON and record ≥ 3 atomic radii to plot ρ vs 1/a³
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
