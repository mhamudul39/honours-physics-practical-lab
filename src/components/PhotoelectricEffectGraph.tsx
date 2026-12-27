import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { PeSummary } from '../utils/photoelectricEffect';
import { buildAlignedAxis } from '../utils/graphAxis';

interface PhotoelectricEffectGraphProps {
  summary: PeSummary;
}

export const PhotoelectricEffectGraph: React.FC<PhotoelectricEffectGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 325;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis, fitLine } = useMemo(() => {
    const xs = summary.sortedReadings.map((r) => r.frequency1e14Hz);
    const ys = summary.sortedReadings.map((r) => r.stoppingVoltageV);

    const minX = xs.length > 0 ? Math.min(...xs) - 0.35 : 4.8;
    const maxX = xs.length > 0 ? Math.max(...xs) + 0.35 : 8.6;
    const maxY = ys.length > 0 ? Math.max(0.4, Math.max(...ys) * 1.15) : 1.7;

    const builtX = buildAlignedAxis(minX, maxX, 5);
    const builtY = buildAlignedAxis(0, maxY, 5, { clampMinZero: true });

    let line: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (
      xs.length >= 3 &&
      summary.slopeVPer1e14Hz !== null &&
      summary.interceptV !== null
    ) {
      const minXData = Math.min(...xs);
      const maxXData = Math.max(...xs);
      line = {
        x1: minXData,
        y1: summary.slopeVPer1e14Hz * minXData + summary.interceptV,
        x2: maxXData,
        y2: summary.slopeVPer1e14Hz * maxXData + summary.interceptV,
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
            Live Stopping Potential Graph — V₀ vs Incident Light Frequency f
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
          aria-label="Photoelectric effect graph plotting stopping potential V0 in volts versus incident light frequency in units of ten to the fourteen hertz with linear fit slope h over e"
          data-testid="pe-graph-svg"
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
            Incident Light Frequency f (× 10¹⁴ Hz)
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
            Stopping Potential V₀ (V)
          </text>

          {/* Strictly bounded OLS Fit Line (zero extrapolation past measured frequencies) */}
          {fitLine && (
            <line
              x1={toX(fitLine.x1)}
              y1={toY(fitLine.y1)}
              x2={toX(fitLine.x2)}
              y2={toY(fitLine.y2)}
              stroke="#f59e0b"
              strokeWidth="2.4"
              data-testid="pe-fit-line"
            />
          )}

          {/* Spectral Data Points colored by actual filter wavelength */}
          {summary.sortedReadings.map((r) => (
            <g key={r.id}>
              <circle
                cx={toX(r.frequency1e14Hz)}
                cy={toY(r.stoppingVoltageV)}
                r="5.5"
                fill={r.beamColor}
                stroke="#f8fafc"
                strokeWidth="1.5"
              />
            </g>
          ))}

          {/* Slope h/e Badge in clear upper-left region (positive-sloped line runs lower-left to upper-right) */}
          {fitLine &&
            summary.slopeVPer1e14Hz !== null &&
            summary.measuredPlanckH1e34 !== null && (
              <g data-testid="pe-slope-badge">
                <rect
                  x={pad.left + 10}
                  y={pad.top + 8}
                  width="274"
                  height="22"
                  rx="5"
                  fill="#0f172a"
                  stroke="#f59e0b"
                  strokeWidth="1.2"
                />
                <text
                  x={pad.left + 147}
                  y={pad.top + 23}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="9.8"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  Slope h/e = {(summary.slopeVPer1e14Hz * 10).toFixed(3)}×10⁻¹⁵ V·s · h = {summary.measuredPlanckH1e34.toFixed(3)}×10⁻³⁴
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
              Record exact stopping potential V₀ across ≥3 spectral filters to plot V₀ vs f
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
