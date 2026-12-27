import React, { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { InvSqSummary } from '../utils/inverseSquareGamma';
import { buildAlignedAxis } from '../utils/graphAxis';

interface InverseSquareGammaGraphProps {
  summary: InvSqSummary;
}

type GraphTab = 'linear' | 'loglog';

function formatTick(val: number, decimals: number): string {
  if (Math.abs(val) < 1e-9) return '0';
  return decimals === 0 ? String(Math.round(val)) : val.toFixed(decimals);
}

export const InverseSquareGammaGraph: React.FC<InverseSquareGammaGraphProps> = ({ summary }) => {
  const [tab, setTab] = useState<GraphTab>('linear');

  const W = 620;
  const H = 325;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const validPoints = useMemo(
    () => summary.sourceReadings.filter((r) => r.netRateCpm > 0 && r.logNetRate !== null),
    [summary.sourceReadings]
  );

  // Axis & fit computation for active tab
  const chart = useMemo(() => {
    if (tab === 'linear') {
      const xs = validPoints.map((r) => r.invR2PerCm2);
      const ys = validPoints.map((r) => r.netRateCpm);
      const maxX = xs.length > 0 ? Math.max(...xs) * 1.08 : 0.045;
      const maxY = ys.length > 0 ? Math.max(100, ...ys) * 1.12 : 2000;
      const xAxis = buildAlignedAxis(0, maxX, 5, { clampMinZero: true });
      const yAxis = buildAlignedAxis(0, maxY, 5, { clampMinZero: true });

      let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
      if (
        xs.length >= 3 &&
        summary.linearSlopeK !== null &&
        summary.linearIntercept !== null
      ) {
        const minXData = Math.min(...xs);
        const maxXData = Math.max(...xs);
        fitLine = {
          x1: minXData,
          y1: summary.linearSlopeK * minXData + summary.linearIntercept,
          x2: maxXData,
          y2: summary.linearSlopeK * maxXData + summary.linearIntercept,
        };
      }

      return {
        xAxis,
        yAxis,
        xDecimals: 3,
        yDecimals: 0,
        xLabel: 'Inverse Squared Distance 1 / r² (cm⁻²)',
        yLabel: 'Net Count Rate R_net (cpm)',
        points: validPoints.map((r) => ({ id: r.id, x: r.invR2PerCm2, y: r.netRateCpm })),
        fitLine,
      };
    }

    // Log-Log tab: log10(R_net) vs log10(r)
    const xs = validPoints.map((r) => r.logR);
    const ys = validPoints.map((r) => r.logNetRate!);
    const minX = xs.length > 0 ? Math.min(...xs) - 0.06 : 0.6;
    const maxX = xs.length > 0 ? Math.max(...xs) + 0.06 : 1.5;
    const minY = ys.length > 0 ? Math.min(...ys) - 0.12 : 1.6;
    const maxY = ys.length > 0 ? Math.max(...ys) + 0.14 : 3.4;
    const xAxis = buildAlignedAxis(minX, maxX, 5);
    const yAxis = buildAlignedAxis(minY, maxY, 5);

    let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (
      xs.length >= 3 &&
      summary.logLogSlope !== null &&
      summary.logLogIntercept !== null
    ) {
      const minXData = Math.min(...xs);
      const maxXData = Math.max(...xs);
      fitLine = {
        x1: minXData,
        y1: summary.logLogSlope * minXData + summary.logLogIntercept,
        x2: maxXData,
        y2: summary.logLogSlope * maxXData + summary.logLogIntercept,
      };
    }

    return {
      xAxis,
      yAxis,
      xDecimals: 2,
      yDecimals: 2,
      xLabel: 'log₁₀(Distance r in cm)',
      yLabel: 'log₁₀(Net Count Rate R_net)',
      points: validPoints.map((r) => ({ id: r.id, x: r.logR, y: r.logNetRate! })),
      fitLine,
    };
  }, [tab, validPoints, summary]);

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
            Live Inverse Square Verification Graph
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('linear')}
            data-testid="invsq-tab-linear"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'linear'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            R_net vs 1/r²
          </button>
          <button
            type="button"
            onClick={() => setTab('loglog')}
            data-testid="invsq-tab-loglog"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'loglog'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            log₁₀(R_net) vs log₁₀(r)
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            tab === 'linear'
              ? 'Linear graph plotting net gamma count rate R_net versus inverse squared distance 1 over r squared with best-fit line'
              : 'Log-log graph plotting log10 of net gamma count rate versus log10 of distance r with theoretical slope minus two'
          }
          data-testid="invsq-graph-svg"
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
                  {formatTick(tick, chart.yDecimals)}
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
                  {formatTick(tick, chart.xDecimals)}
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
            {chart.xLabel}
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
            {chart.yLabel}
          </text>

          {/* Strictly bounded OLS Fit Line (zero extrapolation past data) */}
          {chart.fitLine && (
            <line
              x1={toX(chart.fitLine.x1)}
              y1={toY(chart.fitLine.y1)}
              x2={toX(chart.fitLine.x2)}
              y2={toY(chart.fitLine.y2)}
              stroke={tab === 'linear' ? '#f59e0b' : '#34d399'}
              strokeWidth="2.4"
              data-testid="invsq-fit-line"
            />
          )}

          {/* Recorded Data Points */}
          {chart.points.map((pt) => (
            <circle
              key={pt.id}
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="4.8"
              fill={tab === 'linear' ? '#38bdf8' : '#a78bfa'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {/* Fit Summary Badge in clear region (top-left for +slope linear, top-right for -slope log-log) */}
          {chart.fitLine && tab === 'linear' && summary.linearSlopeK !== null && summary.linearR2 !== null && (
            <g data-testid="invsq-linear-badge">
              <rect
                x={pad.left + 10}
                y={pad.top + 8}
                width="246"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 133}
                y={pad.top + 23}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                Slope K = {summary.linearSlopeK.toFixed(0)} cpm·cm² · R² = {summary.linearR2.toFixed(4)}
              </text>
            </g>
          )}

          {chart.fitLine && tab === 'loglog' && summary.logLogSlope !== null && (
            <g data-testid="invsq-loglog-badge">
              <rect
                x={W - pad.right - 224}
                y={pad.top + 8}
                width="214"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#34d399"
                strokeWidth="1.2"
              />
              <text
                x={W - pad.right - 117}
                y={pad.top + 23}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                Log–Log Slope = {summary.logLogSlope.toFixed(3)} (Theory −2.00)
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
              Record Background (Source OUT) and Source IN counts at ≥3 distances r
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
