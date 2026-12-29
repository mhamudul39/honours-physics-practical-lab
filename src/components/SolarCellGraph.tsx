import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { SOLAR_CELLS, SolarSummary } from '../utils/solarCell';

interface SolarCellGraphProps {
  summary: SolarSummary;
}

export const SolarCellGraph: React.FC<SolarCellGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 340;
  const pad = { top: 44, right: 74, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 0.7, 5),
        yIAxis: buildAlignedAxis(0, 450, 4),
        yPAxis: buildAlignedAxis(0, 220, 4),
      };
    }

    const maxV = Math.max(...pts.map((r) => r.voltageV), 0.1);
    const maxI = Math.max(...pts.map((r) => r.currentMa), 20);
    const maxP = Math.max(...pts.map((r) => r.powerMw), 10);

    return {
      xAxis: buildAlignedAxis(0, maxV * 1.12, 5),
      yIAxis: buildAlignedAxis(0, maxI * 1.15, 4),
      yPAxis: buildAlignedAxis(0, maxP * 1.15, 4),
    };
  }, [summary.sortedReadings]);

  const toX = (v: number) =>
    pad.left + ((v - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toYI = (i: number) =>
    pad.top + plotH - ((i - plot.yIAxis.min) / Math.max(1e-9, plot.yIAxis.max - plot.yIAxis.min)) * plotH;
  const toYP = (p: number) =>
    pad.top + plotH - ((p - plot.yPAxis.min) / Math.max(1e-9, plot.yPAxis.max - plot.yPAxis.min)) * plotH;

  const ivPath = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length < 2) return '';
    return pts
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.voltageV).toFixed(1)} ${toYI(r.currentMa).toFixed(1)}`)
      .join(' ');
  }, [summary.sortedReadings, plot]);

  const pvPath = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length < 2) return '';
    return pts
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.voltageV).toFixed(1)} ${toYP(r.powerMw).toFixed(1)}`)
      .join(' ');
  }, [summary.sortedReadings, plot]);

  const cellLabel = summary.recordedSetup
    ? SOLAR_CELLS[summary.recordedSetup.cellId].shortLabel
    : 'Silicon Cell';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: Solar Cell I–V &amp; P–V Characteristic Curves ({cellLabel})
            </h2>
          </div>
          {summary.isUnlocked && summary.pMaxMw !== null && (
            <span className="text-xs font-mono text-amber-300" data-testid="sc-graph-pmax">
              P_max = {summary.pMaxMw.toFixed(2)} mW at V_mp = {summary.vmpV!.toFixed(3)} V
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Solar cell I-V current versus voltage and P-V power versus voltage characteristic curves"
            data-testid="sc-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="472"
                height="24"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <line x1="12" y1="12" x2="30" y2="12" stroke="#10b981" strokeWidth="2.5" />
              <circle cx="21" cy="12" r="3" fill="#10b981" />
              <text x="36" y="16" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                I–V Curve (mA, Left)
              </text>

              <line x1="205" y1="12" x2="223" y2="12" stroke="#f59e0b" strokeWidth="2.5" />
              <circle cx="214" cy="12" r="3" fill="#f59e0b" />
              <text x="229" y="16" fill="#fde68a" fontSize="10" fontFamily="monospace">
                P–V Curve (mW, Right)
              </text>
            </g>

            {/* Horizontal grid lines & Left Y ticks (Current I) */}
            {plot.yIAxis.ticks.map((tick) => {
              const py = toYI(tick);
              return (
                <g key={`yi-${tick}`}>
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
                    fill="#34d399"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.yIAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Right Y ticks (Power P) */}
            {plot.yPAxis.ticks.map((tick) => {
              const py = toYP(tick);
              return (
                <g key={`yp-${tick}`}>
                  <line
                    x1={pad.left + plotW}
                    y1={py}
                    x2={pad.left + plotW + 4}
                    y2={py}
                    stroke="#f59e0b"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left + plotW + 8}
                    y={py + 4}
                    textAnchor="start"
                    fill="#fbbf24"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.yPAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid lines & X ticks (Voltage V) */}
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

            {/* Plot Axes Frame */}
            <rect
              x={pad.left}
              y={pad.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#475569"
              strokeWidth="1.2"
            />

            {/* Axis Titles */}
            <text
              x={pad.left + plotW / 2}
              y={H - 10}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Terminal Voltage V (V)
            </text>
            <text
              x="16"
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#34d399"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
            >
              Current I (mA)
            </text>
            <text
              x={W - 14}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(90 ${W - 14} ${pad.top + plotH / 2})`}
            >
              Output Power P (mW)
            </text>

            {/* Bounded I-V and P-V polylines (strictly over recorded points) */}
            {ivPath && (
              <path
                d={ivPath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            )}
            {pvPath && (
              <path
                d={pvPath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            )}

            {/* Maximum Power Point drop line when unlocked */}
            {summary.isUnlocked && summary.vmpV !== null && summary.pMaxMw !== null && (
              <g>
                <line
                  x1={toX(summary.vmpV)}
                  y1={toYP(summary.pMaxMw)}
                  x2={toX(summary.vmpV)}
                  y2={pad.top + plotH}
                  stroke="#fbbf24"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={toX(summary.vmpV)}
                  cy={toYP(summary.pMaxMw)}
                  r="6"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="1.8"
                />
              </g>
            )}

            {/* Data point markers */}
            {summary.sortedReadings.map((r) => (
              <g key={r.id}>
                <circle
                  cx={toX(r.voltageV)}
                  cy={toYI(r.currentMa)}
                  r="4"
                  fill="#10b981"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                />
                <circle
                  cx={toX(r.voltageV)}
                  cy={toYP(r.powerMw)}
                  r="3.8"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                />
              </g>
            ))}

            {/* Empty State */}
            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch Lamp ON and record load resistance readings to plot I–V &amp; P–V curves
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
