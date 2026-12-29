import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { GmBetaSummary } from '../utils/gmEfficiencyBeta';

interface GmEfficiencyBetaGraphProps {
  summary: GmBetaSummary;
}

function formatTick(val: number, decimals: number): string {
  if (Math.abs(val) < 1e-9) return '0';
  return decimals === 0 ? String(Math.round(val)) : val.toFixed(decimals);
}

export const GmEfficiencyBetaGraph: React.FC<GmEfficiencyBetaGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 330;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const validPoints = useMemo(
    () => summary.sourceReadings.filter((r) => r.netRateCps > 0),
    [summary.sourceReadings]
  );

  const chart = useMemo(() => {
    const xs = validPoints.map((r) => r.invD2PerCm2);
    const ys = validPoints.map((r) => r.netRateCps);
    const maxX = xs.length > 0 ? Math.max(0.01, Math.max(...xs) * 1.1) : 0.07;
    const maxY = ys.length > 0 ? Math.max(50, Math.max(...ys) * 1.14) : 450;

    const xAxis = buildAlignedAxis(0, maxX, 5, { clampMinZero: true });
    const yAxis = buildAlignedAxis(0, maxY, 5, { clampMinZero: true });

    let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (
      xs.length >= 3 &&
      summary.fitSlope !== null &&
      summary.fitIntercept !== null
    ) {
      const minXData = Math.min(...xs);
      const maxXData = Math.max(...xs);
      fitLine = {
        x1: minXData,
        y1: summary.fitSlope * minXData + summary.fitIntercept,
        x2: maxXData,
        y2: summary.fitSlope * maxXData + summary.fitIntercept,
      };
    }

    return {
      xAxis,
      yAxis,
      points: validPoints.map((r) => ({
        id: r.id,
        x: r.invD2PerCm2,
        y: r.netRateCps,
        d: r.distanceCm,
      })),
      fitLine,
    };
  }, [validPoints, summary.fitSlope, summary.fitIntercept]);

  const toX = (x: number) =>
    pad.left + ((x - chart.xAxis.min) / Math.max(1e-9, chart.xAxis.max - chart.xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - chart.yAxis.min) / Math.max(1e-9, chart.yAxis.max - chart.yAxis.min)) * plotH;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph: Net Count Rate R_net vs 1 / d²
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Linear slope m ≈ ε_int · S · a² / 4
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Live graph plotting net beta count rate R_net in counts per second versus inverse squared distance 1 over d squared in inverse square centimeters"
          data-testid="gmb-graph-svg"
        >
          {/* Y gridlines & ticks */}
          {chart.yAxis.ticks.map((tick) => {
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
                  {formatTick(tick, 0)}
                </text>
              </g>
            );
          })}

          {/* X gridlines & ticks */}
          {chart.xAxis.ticks.map((tick) => {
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
                  {formatTick(tick, 3)}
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
            Inverse Squared Distance 1 / d² (cm⁻²)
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
            Net Count Rate R_net (cps)
          </text>

          {/* Strictly bounded OLS Fit Line (no extrapolation past measured points) */}
          {chart.fitLine && (
            <line
              x1={toX(chart.fitLine.x1)}
              y1={toY(chart.fitLine.y1)}
              x2={toX(chart.fitLine.x2)}
              y2={toY(chart.fitLine.y2)}
              stroke="#f59e0b"
              strokeWidth="2.4"
              data-testid="gmb-fit-line"
            />
          )}

          {/* Recorded Data Points */}
          {chart.points.map((pt) => (
            <circle
              key={pt.id}
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="4.8"
              fill="#38bdf8"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {/* Fit Summary Badge in clear upper-left region (line rises bottom-left -> top-right) */}
          {chart.fitLine && summary.fitSlope !== null && summary.fitR2 !== null && (
            <g data-testid="gmb-fit-badge">
              <rect
                x={pad.left + 10}
                y={pad.top + 8}
                width="266"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 143}
                y={pad.top + 23}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                Slope m = {summary.fitSlope.toFixed(1)} cps·cm² · R² = {summary.fitR2.toFixed(4)}
              </text>
            </g>
          )}

          {chart.points.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record Background (Source OUT) and Source IN counts at ≥3 distances d
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
