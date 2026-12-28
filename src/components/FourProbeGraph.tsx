import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { FourProbeSummary, WAFER_SAMPLES } from '../utils/fourProbe';

interface FourProbeGraphProps {
  summary: FourProbeSummary;
}

export const FourProbeGraph: React.FC<FourProbeGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 316;
  const pad = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 20, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 400, 5, { clampMinZero: true }),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.currentMa);
    const ys = pts.map((r) => r.voltageMv);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys, 10);

    const xAxis = buildAlignedAxis(0, Math.max(maxX * 1.08, maxX + 1), 5, {
      clampMinZero: true,
    });
    const yAxis = buildAlignedAxis(0, maxY * 1.12, 5, {
      clampMinZero: true,
    });

    // Straight-line fit strictly bounded inside [minX, maxX] (zero extrapolation past data)
    let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (
      pts.length >= 2 &&
      summary.slopeOhm !== null &&
      summary.interceptMv !== null &&
      maxX > minX
    ) {
      fitLine = {
        x1: minX,
        y1: summary.slopeOhm * minX + summary.interceptMv,
        x2: maxX,
        y2: summary.slopeOhm * maxX + summary.interceptMv,
      };
    }

    return { xAxis, yAxis, fitLine };
  }, [summary.sortedReadings, summary.slopeOhm, summary.interceptMv]);

  const toX = (xv: number) =>
    pad.left + ((xv - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (yv: number) =>
    pad.top + plotH - ((yv - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const sampleLabel = summary.recordedSetup
    ? WAFER_SAMPLES[summary.recordedSetup.sampleId].shortLabel
    : 'Wafer';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Voltage vs Current Graph: V vs I ({sampleLabel})
            </h2>
          </div>
          {summary.slopeOhm !== null && summary.rSquared !== null && (
            <span className="text-xs font-mono text-emerald-300" data-testid="fp-graph-slope">
              Slope dV/dI = {summary.slopeOhm.toFixed(4)} Ω (R² = {summary.rSquared.toFixed(5)})
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Inner-probe voltage V versus outer-probe current I straight-line graph for four-probe resistivity measurement"
            data-testid="fp-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="392"
                height="22"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <line x1="12" y1="11" x2="34" y2="11" stroke="#38bdf8" strokeWidth="2.2" />
              <text x="40" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                Linear Fit (Slope = dV/dI)
              </text>
              <circle cx="226" cy="11" r="4.2" fill="#fbbf24" />
              <text x="236" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                Recorded (I, V) Readings
              </text>
            </g>

            {/* X Grid & Ticks */}
            {plot.xAxis.ticks.map((xv) => {
              const px = toX(xv);
              return (
                <g key={`fx-${xv}`}>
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
                    fontSize="10.8"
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
                <g key={`fy-${yv}`}>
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
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {yv.toFixed(plot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={pad.left}
              y1={pad.top}
              x2={pad.left}
              y2={pad.top + plotH}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={pad.left}
              y1={pad.top + plotH}
              x2={W - pad.right}
              y2={pad.top + plotH}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Best-fit Straight Line (strictly within recorded current range) */}
            {plot.fitLine && (
              <line
                x1={toX(plot.fitLine.x1)}
                y1={toY(plot.fitLine.y1)}
                x2={toX(plot.fitLine.x2)}
                y2={toY(plot.fitLine.y2)}
                stroke="#38bdf8"
                strokeWidth="2.3"
                data-testid="fp-fit-line"
              />
            )}

            {/* Recorded Data Points */}
            {summary.sortedReadings.map((r, idx) => {
              const px = toX(r.currentMa);
              const py = toY(r.voltageMv);
              return (
                <g key={r.id}>
                  <circle
                    cx={px}
                    cy={py}
                    r="5.2"
                    fill="#fbbf24"
                    stroke="#0b1120"
                    strokeWidth="1.5"
                    data-testid={`fp-pt-${idx}`}
                  />
                </g>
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
              Outer-Probe Current I (mA)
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
              Inner-Probe Voltage V (mV)
            </text>

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Switch Current Supply ON &amp; record ≥3 (I, V) pairs to plot V vs I
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
