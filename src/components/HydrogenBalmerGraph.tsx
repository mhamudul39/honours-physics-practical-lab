import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { BALMER_LINES, BalmerSummary } from '../utils/hydrogenBalmer';

interface HydrogenBalmerGraphProps {
  summary: BalmerSummary;
}

export const HydrogenBalmerGraph: React.FC<HydrogenBalmerGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 334;
  const pad = { top: 44, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0.12, 0.24, 4),
        yAxis: buildAlignedAxis(1.4, 2.6, 4),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.balmerFactor);
    const ys = pts.map((r) => r.invLambdaPerUm);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const spanX = Math.max(0.03, maxX - minX);
    const spanY = Math.max(0.3, maxY - minY);

    const xAxis = buildAlignedAxis(Math.max(0, minX - spanX * 0.14), maxX + spanX * 0.14, 5);
    const yAxis = buildAlignedAxis(Math.max(0, minY - spanY * 0.14), maxY + spanY * 0.14, 4);

    const toX = (x: number) =>
      pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (y: number) =>
      pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    const fitLine =
      pts.length >= 2 && summary.fit
        ? {
            x1: toX(minX),
            y1: toY(summary.fit.slopePerUm * minX + summary.fit.interceptPerUm),
            x2: toX(maxX),
            y2: toY(summary.fit.slopePerUm * maxX + summary.fit.interceptPerUm),
          }
        : null;

    return { xAxis, yAxis, fitLine };
  }, [summary.sortedReadings, summary.fit, plotW, plotH, pad.left, pad.top]);

  const toX = (x: number) =>
    pad.left + ((x - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: Balmer Linear Plot — Wavenumber 1/λ vs (1/4 − 1/n²)
            </h2>
          </div>
          {summary.isUnlocked && summary.measuredRydbergPerM !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="hb-graph-rydberg">
              Slope R_H = {(summary.measuredRydbergPerM / 1e7).toFixed(5)} × 10⁷ m⁻¹
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Hydrogen Balmer series plot of wavenumber 1/lambda versus 1/4 minus 1/n squared giving Rydberg constant slope"
            data-testid="hb-graph-svg"
          >
            {/* Legend above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="450"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <circle cx="18" cy="12" r="4" fill="#ef4444" />
              <circle cx="30" cy="12" r="4" fill="#06b6d4" />
              <circle cx="42" cy="12" r="4" fill="#6366f1" />
              <text x="54" y="16" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                Balmer Spectral Lines
              </text>
              <line x1="215" y1="12" x2="237" y2="12" stroke="#10b981" strokeWidth="2.4" />
              <text x="243" y="16" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                Best-Fit Line (Slope = R_H)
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
              Quantum Transition Factor (1/4 − 1/n²)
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
              Wavenumber 1/λ (µm⁻¹ = 10⁶ m⁻¹)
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

            {summary.sortedReadings.map((r) => {
              const lineSpec = BALMER_LINES.find((l) => l.id === r.lineId);
              const px = toX(r.balmerFactor);
              const py = toY(r.invLambdaPerUm);
              return (
                <g key={r.id}>
                  <circle
                    cx={px}
                    cy={py}
                    r="5.2"
                    fill={lineSpec?.colorHex ?? '#38bdf8'}
                    stroke="#0b1120"
                    strokeWidth="1.5"
                  />
                  <text
                    x={px}
                    y={py - 9}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {r.symbol}
                  </text>
                </g>
              );
            })}

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch H₂ Tube ON and align ≥ 3 Balmer lines to plot 1/λ vs (1/4 − 1/n²)
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
