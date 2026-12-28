import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { ThomsonSummary } from '../utils/thomsonEm';

interface ThomsonEmGraphProps {
  summary: ThomsonSummary;
}

export const ThomsonEmGraph: React.FC<ThomsonEmGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 330;
  const pad = { top: 38, right: 28, bottom: 52, left: 78 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    const xs = summary.sortedReadings.map((r) => r.bSquaredMt2);
    const ys = summary.sortedReadings.map((r) => r.invRSquaredM2);

    const maxX = xs.length > 0 ? Math.max(2, Math.max(...xs) * 1.12) : 5;
    const maxY = ys.length > 0 ? Math.max(400, Math.max(...ys) * 1.15) : 2500;

    return {
      xAxis: buildAlignedAxis(0, maxX, 5, { clampMinZero: true }),
      yAxis: buildAlignedAxis(0, maxY, 5, { clampMinZero: true }),
    };
  }, [summary.sortedReadings]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  const fitLine = useMemo(() => {
    if (
      summary.slopeM2PerMt2 === null ||
      summary.interceptM2 === null ||
      summary.xMinMt2 === null ||
      summary.xMaxMt2 === null ||
      summary.sortedReadings.length < 2
    ) {
      return null;
    }
    const x1 = summary.xMinMt2;
    const x2 = summary.xMaxMt2;
    const y1 = summary.slopeM2PerMt2 * x1 + summary.interceptM2;
    const y2 = summary.slopeM2PerMt2 * x2 + summary.interceptM2;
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
            Live Linear Graph — 1/r² (m⁻²) vs B² (mT²)
          </h2>
        </div>
        {summary.slopeM2PerMt2 !== null && (
          <span className="text-xs font-mono text-emerald-300">
            Slope S = {summary.slopeM2PerMt2.toFixed(2)} m⁻²/mT² · R² = {summary.rSquared?.toFixed(4)}
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Linear graph of inverse squared beam radius 1/r² in m⁻² versus squared Helmholtz magnetic field B² in mT²"
          data-testid="em-graph-svg"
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
                  {tick.toFixed(0)}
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
                  {Number.isInteger(tick) ? tick.toFixed(0) : tick.toFixed(1)}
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
            Magnetic Field Squared B² (mT²)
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
            Inverse Radius Squared 1/r² (m⁻²)
          </text>

          {/* Best-fit OLS line strictly bounded by recorded data range */}
          {fitLine && (
            <line
              x1={fitLine.x1}
              y1={fitLine.y1}
              x2={fitLine.x2}
              y2={fitLine.y2}
              stroke="#34d399"
              strokeWidth="2.2"
              strokeDasharray="6 3"
              data-testid="em-fit-line"
            />
          )}

          {/* Recorded Data Points */}
          {summary.sortedReadings.map((r) => (
            <circle
              key={r.id}
              cx={toX(r.bSquaredMt2)}
              cy={toY(r.invRSquaredM2)}
              r="5.5"
              fill="#38bdf8"
              stroke="#f8fafc"
              strokeWidth="1.5"
              data-testid="em-data-point"
            />
          ))}

          {/* Slope badge */}
          {summary.slopeM2PerMt2 !== null && summary.emFromSlope1e11 !== null && (
            <g data-testid="em-slope-badge">
              <rect
                x={pad.left + 10}
                y={pad.top + 6}
                width="290"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#34d399"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 155}
                y={pad.top + 21}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="9.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                Slope S = {summary.slopeM2PerMt2.toFixed(2)} m⁻²/mT² (e/m = {summary.emFromSlope1e11.toFixed(3)}×10¹¹)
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
              Record ≥3 distinct coil currents to plot 1/r² vs B²
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
