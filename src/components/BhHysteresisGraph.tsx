import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { BhSummary, CORE_MATERIALS } from '../utils/bhHysteresis';

interface BhHysteresisGraphProps {
  summary: BhSummary;
}

export const BhHysteresisGraph: React.FC<BhHysteresisGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 330;
  const pad = { top: 44, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(-800, 800, 4),
        yAxis: buildAlignedAxis(-1.5, 1.5, 4),
        polygonPath: '',
      };
    }

    const hs = pts.map((r) => r.hAm);
    const bs = pts.map((r) => r.bTesla);
    const minH = Math.min(...hs, 0);
    const maxH = Math.max(...hs, 0);
    const minB = Math.min(...bs, 0);
    const maxB = Math.max(...bs, 0);

    const spanH = Math.max(20, maxH - minH);
    const spanB = Math.max(0.2, maxB - minB);

    const xAxis = buildAlignedAxis(minH - spanH * 0.08, maxH + spanH * 0.08, 4);
    const yAxis = buildAlignedAxis(minB - spanB * 0.1, maxB + spanB * 0.1, 4);

    const toX = (xv: number) =>
      pad.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (yv: number) =>
      pad.top + plotH - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    // Plot strictly the student's recorded (H, B) points in cycle order (zero extrapolation)
    const polygonPath =
      pts.length >= 2
        ? pts
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.hAm).toFixed(1)} ${toY(p.bTesla).toFixed(1)}`)
            .join(' ') + (pts.length >= 3 ? ' Z' : '')
        : '';

    return { xAxis, yAxis, polygonPath };
  }, [summary.sortedReadings, plotW, plotH, pad.left, pad.top]);

  const toX = (xv: number) =>
    pad.left + ((xv - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (yv: number) =>
    pad.top + plotH - ((yv - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const coreLabel = summary.recordedSetup
    ? CORE_MATERIALS[summary.recordedSetup.coreId].shortLabel
    : 'Ferromagnetic Core';

  const zeroX = toX(0);
  const zeroY = toY(0);
  const showZeroX = plot.xAxis.min <= 0 && plot.xAxis.max >= 0;
  const showZeroY = plot.yAxis.min <= 0 && plot.yAxis.max >= 0;

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              B–H Hysteresis Loop: Flux Density B vs Field H ({coreLabel})
            </h2>
          </div>
          {summary.energyLossJm3 !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="bh-graph-area">
              Loop Area W_h = {summary.energyLossJm3.toFixed(1)} J/m³ per cycle
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="B versus H magnetic hysteresis loop graph plotting recorded flux density against magnetizing field"
            data-testid="bh-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="462"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <line x1="10" y1="12" x2="30" y2="12" stroke="#10b981" strokeWidth="2.2" />
              <text x="36" y="15.5" fill="#6ee7b7" fontSize="8.8" fontFamily="monospace">
                B–H Loop (Area = W_h)
              </text>
              <circle cx="192" cy="12" r="4" fill="#fbbf24" />
              <text x="201" y="15.5" fill="#fde68a" fontSize="8.8" fontFamily="monospace">
                Upper Branch ↓
              </text>
              <circle cx="328" cy="12" r="4" fill="#38bdf8" />
              <text x="337" y="15.5" fill="#bae6fd" fontSize="8.8" fontFamily="monospace">
                Lower Branch ↑
              </text>
            </g>

            {/* X Grid & Ticks */}
            {plot.xAxis.ticks.map((xv) => {
              const px = toX(xv);
              return (
                <g key={`bx-${xv}`}>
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
                    y={pad.top + plotH + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.4"
                    fontFamily="monospace"
                  >
                    {xv.toFixed(plot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {plot.yAxis.ticks.map((yv) => {
              const py = toY(yv);
              return (
                <g key={`by-${yv}`}>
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
                    x={pad.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.4"
                    fontFamily="monospace"
                  >
                    {yv.toFixed(plot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Frame Axes */}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.4" />
            <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.4" />

            {/* Highlighted Origin Axes (H = 0 and B = 0) */}
            {showZeroX && (
              <line
                x1={zeroX}
                y1={pad.top}
                x2={zeroX}
                y2={pad.top + plotH}
                stroke="#475569"
                strokeWidth="1.3"
              />
            )}
            {showZeroY && (
              <line
                x1={pad.left}
                y1={zeroY}
                x2={W - pad.right}
                y2={zeroY}
                stroke="#475569"
                strokeWidth="1.3"
              />
            )}

            {/* Recorded B-H Hysteresis Loop Polygon */}
            {plot.polygonPath && (
              <path
                d={plot.polygonPath}
                fill={summary.sortedReadings.length >= 3 ? '#10b981' : 'none'}
                fillOpacity="0.16"
                stroke="#10b981"
                strokeWidth="2.2"
                strokeLinejoin="round"
                data-testid="bh-loop-polygon"
              />
            )}

            {/* Recorded Points */}
            {summary.sortedReadings.map((r, idx) => {
              const px = toX(r.hAm);
              const py = toY(r.bTesla);
              return (
                <circle
                  key={r.id}
                  cx={px}
                  cy={py}
                  r="4.8"
                  fill={r.branch === 'upper' ? '#fbbf24' : '#38bdf8'}
                  stroke="#0b1120"
                  strokeWidth="1.4"
                  data-testid={`bh-pt-${idx}`}
                />
              );
            })}

            {/* Axis Labels */}
            <text
              x={pad.left + plotW / 2}
              y={H - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
            >
              Magnetizing Field H (A/m)
            </text>
            <text
              x={18}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
            >
              Magnetic Flux Density B (T)
            </text>

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.2"
                fontFamily="monospace"
              >
                Switch AC Power ON &amp; record ≥3 points around the loop to plot B vs H
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
