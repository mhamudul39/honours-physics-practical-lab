import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { BandGapSummary } from '../utils/bandGapSemiconductor';
import { buildAlignedAxis } from '../utils/graphAxis';

interface BandGapSemiconductorGraphProps {
  summary: BandGapSummary;
}

export const BandGapSemiconductorGraph: React.FC<BandGapSemiconductorGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 325;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis, fitLine } = useMemo(() => {
    const xs = summary.sortedReadings.map((r) => r.invT1000);
    const ys = summary.sortedReadings.map((r) => r.lnCurrent);

    const minX = xs.length > 0 ? Math.min(...xs) - 0.06 : 2.75;
    const maxX = xs.length > 0 ? Math.max(...xs) + 0.06 : 3.35;
    const minY = ys.length > 0 ? Math.min(...ys) - 0.35 : 1.5;
    const maxY = ys.length > 0 ? Math.max(...ys) + 0.35 : 5.5;

    const builtX = buildAlignedAxis(minX, maxX, 5);
    const builtY = buildAlignedAxis(minY, maxY, 5);

    let line: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (
      xs.length >= 3 &&
      summary.slopePer1000InvT !== null &&
      summary.interceptLn !== null
    ) {
      const minXData = Math.min(...xs);
      const maxXData = Math.max(...xs);
      line = {
        x1: minXData,
        y1: summary.slopePer1000InvT * minXData + summary.interceptLn,
        x2: maxXData,
        y2: summary.slopePer1000InvT * maxXData + summary.interceptLn,
      };
    }

    return { xAxis: builtX, yAxis: builtY, fitLine: line };
  }, [summary]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Arrhenius Graph — ln(I_s) vs 1000 / T
          </h2>
        </div>
        {summary.linearR2 !== null && (
          <span className="text-xs font-mono text-emerald-300">
            Linear fit R² = {summary.linearR2.toFixed(4)}
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Arrhenius graph plotting natural logarithm of reverse saturation current ln(I_s) against 1000 divided by absolute temperature in inverse kelvin"
          data-testid="bg-graph-svg"
        >
          {/* Y gridlines & ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line x1={pad.left} y1={py} x2={W - pad.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={pad.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* X gridlines & ticks */}
          {xAxis.ticks.map((tick) => {
            const px = toX(tick);
            return (
              <g key={`x-${tick}`}>
                <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            1000 / T (K⁻¹)
          </text>
          <text
            x={18}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
          >
            ln(I_s)  (I_s in µA)
          </text>

          {/* Bounded linear fit (no extrapolation past data) */}
          {fitLine && (
            <line
              x1={toX(fitLine.x1)}
              y1={toY(fitLine.y1)}
              x2={toX(fitLine.x2)}
              y2={toY(fitLine.y2)}
              stroke="#f59e0b"
              strokeWidth="2.4"
              data-testid="bg-fit-line"
            />
          )}

          {/* Data Points */}
          {summary.sortedReadings.map((r) => (
            <circle
              key={r.id}
              cx={toX(r.invT1000)}
              cy={toY(r.lnCurrent)}
              r="5.5"
              fill="#38bdf8"
              stroke="#f8fafc"
              strokeWidth="1.5"
            />
          ))}

          {/* Slope & E_g Badge in upper-right clear region (line slopes downward left-to-right) */}
          {summary.isUnlocked && fitLine && summary.slopePer1000InvT !== null && summary.measuredEgEv !== null && (
            <g data-testid="bg-slope-badge">
              <rect
                x={W - pad.right - 294}
                y={pad.top + 8}
                width="286"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={W - pad.right - 151}
                y={pad.top + 23}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.6"
                fontFamily="monospace"
                fontWeight="700"
              >
                Slope = {summary.slopePer1000InvT.toFixed(3)}×10³ K · E_g = {summary.measuredEgEv.toFixed(3)} eV
              </text>
            </g>
          )}

          {summary.sortedReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record I_s at ≥3 distinct temperatures to plot ln(I_s) vs 1000/T
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
