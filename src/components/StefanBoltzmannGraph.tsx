import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { SbSummary } from '../utils/stefanBoltzmann';

interface StefanBoltzmannGraphProps {
  summary: SbSummary;
}

export const StefanBoltzmannGraph: React.FC<StefanBoltzmannGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 330;
  const pad = { top: 38, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    const xs = summary.sortedReadings.map((r) => r.log10T);
    const ys = summary.sortedReadings.map((r) => r.log10P);

    const minX = xs.length > 0 ? Math.min(...xs) - 0.03 : 2.95;
    const maxX = xs.length > 0 ? Math.max(...xs) + 0.03 : 3.4;
    const minY = ys.length > 0 ? Math.min(...ys) - 0.15 : 0.2;
    const maxY = ys.length > 0 ? Math.max(...ys) + 0.18 : 2.0;

    return {
      xAxis: buildAlignedAxis(minX, maxX, 5),
      yAxis: buildAlignedAxis(minY, maxY, 5),
    };
  }, [summary.sortedReadings]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  const fitLine = useMemo(() => {
    if (
      summary.slopeExponentN === null ||
      summary.interceptLogP === null ||
      summary.xMinLogT === null ||
      summary.xMaxLogT === null ||
      summary.sortedReadings.length < 2
    ) {
      return null;
    }
    const x1 = summary.xMinLogT;
    const x2 = summary.xMaxLogT;
    const y1 = summary.slopeExponentN * x1 + summary.interceptLogP;
    const y2 = summary.slopeExponentN * x2 + summary.interceptLogP;
    return { x1: toX(x1), y1: toY(y1), x2: toX(x2), y2: toY(y2) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary, xAxis, yAxis]);

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Log-Log Graph — log₁₀(P) vs log₁₀(T)
          </h2>
        </div>
        {summary.slopeExponentN !== null && (
          <span className="text-xs font-mono text-emerald-300">
            Slope n = {summary.slopeExponentN.toFixed(3)} · R² = {summary.rSquared?.toFixed(4)}
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Log-log graph plotting log10 of radiated power P in watts against log10 of absolute temperature T in kelvin"
          data-testid="sb-graph-svg"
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
            log₁₀(T / K)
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
            log₁₀(P / W)
          </text>

          {/* Best-fit OLS line strictly bounded by recorded data range */}
          {fitLine && (
            <line
              x1={fitLine.x1}
              y1={fitLine.y1}
              x2={fitLine.x2}
              y2={fitLine.y2}
              stroke="#f59e0b"
              strokeWidth="2.2"
              strokeDasharray="6 3"
              data-testid="sb-fit-line"
            />
          )}

          {/* Recorded Data Points */}
          {summary.sortedReadings.map((r) => (
            <circle
              key={r.id}
              cx={toX(r.log10T)}
              cy={toY(r.log10P)}
              r="5.5"
              fill="#38bdf8"
              stroke="#f8fafc"
              strokeWidth="1.5"
              data-testid="sb-data-point"
            />
          ))}

          {/* Slope badge */}
          {summary.slopeExponentN !== null && (
            <g data-testid="sb-slope-badge">
              <rect
                x={pad.left + 10}
                y={pad.top + 6}
                width="216"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 118}
                y={pad.top + 21}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                Slope n = {summary.slopeExponentN.toFixed(3)} (P ∝ Tⁿ)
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
              Record ≥3 distinct temperatures to plot log₁₀(P) vs log₁₀(T)
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
