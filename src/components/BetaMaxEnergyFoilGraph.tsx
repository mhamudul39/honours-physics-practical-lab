import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { BetaFoilSummary } from '../utils/betaMaxEnergyFoil';

interface BetaMaxEnergyFoilGraphProps {
  summary: BetaFoilSummary;
}

function formatTick(val: number, decimals: number): string {
  if (Math.abs(val) < 1e-9) return '0';
  return decimals === 0 ? String(Math.round(val)) : val.toFixed(decimals);
}

export const BetaMaxEnergyFoilGraph: React.FC<BetaMaxEnergyFoilGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 335;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  // Plot active beta points using log10(R_net) and any background-floor points at log10(R_bg)
  const plottedPoints = useMemo(() => {
    const bgLog = summary.log10BgRate;
    return summary.foilReadings
      .map((r) => {
        if (r.isActiveBetaRegion && r.log10NetRate !== null) {
          return {
            id: r.id,
            x: r.thicknessMgCm2,
            y: r.log10NetRate,
            active: true,
          };
        }
        if (bgLog !== null) {
          return {
            id: r.id,
            x: r.thicknessMgCm2,
            y: bgLog,
            active: false,
          };
        }
        if (r.log10TotalRate !== null) {
          return {
            id: r.id,
            x: r.thicknessMgCm2,
            y: r.log10TotalRate,
            active: true,
          };
        }
        return null;
      })
      .filter((p): p is { id: string; x: number; y: number; active: boolean } => p !== null);
  }, [summary.foilReadings, summary.log10BgRate]);

  const chart = useMemo(() => {
    const xs = plottedPoints.map((p) => p.x);
    const ys = plottedPoints.map((p) => p.y);
    if (summary.log10BgRate !== null) {
      ys.push(summary.log10BgRate);
    }

    const maxX = xs.length > 0 ? Math.max(200, Math.max(...xs) * 1.08) : 900;
    const minY = ys.length > 0 ? Math.max(0, Math.min(...ys) - 0.25) : 1.0;
    const maxY = ys.length > 0 ? Math.max(...ys) + 0.3 : 4.0;

    const xAxis = buildAlignedAxis(0, maxX, 5, { clampMinZero: true });
    const yAxis = buildAlignedAxis(minY, maxY, 5);

    const activeXs = summary.activeBetaReadings.map((r) => r.thicknessMgCm2);
    const maxDataX = xs.length > 0 ? Math.max(...xs) : 0;
    const minDataX = xs.length > 0 ? Math.min(...xs) : 0;

    // Strictly bounded OLS fit line (ZERO extrapolation past recorded maxDataX!)
    let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
    let rangeMarkerInsideData: { x: number; y: number } | null = null;

    if (
      activeXs.length >= 3 &&
      summary.fitSlope !== null &&
      summary.fitIntercept !== null
    ) {
      const xStart = Math.min(...activeXs);
      // If measured data spans past R, stop line cleanly at R; otherwise stop at max(activeXs) (zero extrapolation!)
      const xEnd =
        summary.measuredRangeMgCm2 !== null && summary.measuredRangeMgCm2 <= maxDataX
          ? summary.measuredRangeMgCm2
          : Math.max(...activeXs);

      fitLine = {
        x1: xStart,
        y1: summary.fitSlope * xStart + summary.fitIntercept,
        x2: xEnd,
        y2: summary.fitSlope * xEnd + summary.fitIntercept,
      };

      if (
        summary.measuredRangeMgCm2 !== null &&
        summary.log10BgRate !== null &&
        summary.measuredRangeMgCm2 >= minDataX &&
        summary.measuredRangeMgCm2 <= maxDataX
      ) {
        rangeMarkerInsideData = {
          x: summary.measuredRangeMgCm2,
          y: summary.log10BgRate,
        };
      }
    }

    const bgLine =
      summary.log10BgRate !== null && xs.length >= 2
        ? { x1: minDataX, x2: maxDataX, y: summary.log10BgRate }
        : null;

    return {
      xAxis,
      yAxis,
      fitLine,
      bgLine,
      rangeMarkerInsideData,
    };
  }, [plottedPoints, summary]);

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
            Live Semi-Log Beta Absorption Graph: log₁₀(Count Rate) vs Thickness x
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Intersection with log₁₀(R_bg) yields Range R
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Semi-log beta absorption graph plotting log10 of count rate versus aluminium foil thickness in milligrams per square centimeter"
          data-testid="bfoil-graph-svg"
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
                  {formatTick(tick, 2)}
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
                  {formatTick(tick, 0)}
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
            Aluminium Foil Thickness x (mg/cm²)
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
            log₁₀(Count Rate in cpm)
          </text>

          {/* Background Floor Reference Line (bounded within data span) */}
          {chart.bgLine && (
            <g>
              <line
                x1={toX(chart.bgLine.x1)}
                y1={toY(chart.bgLine.y)}
                x2={toX(chart.bgLine.x2)}
                y2={toY(chart.bgLine.y)}
                stroke="#f43f5e"
                strokeWidth="1.6"
                strokeDasharray="6 4"
              />
              <text
                x={toX(chart.bgLine.x1) + 6}
                y={toY(chart.bgLine.y) - 6}
                fill="#fda4af"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                Background log₁₀(R_bg) = {chart.bgLine.y.toFixed(2)}
              </text>
            </g>
          )}

          {/* Strictly Bounded Linear Beta Absorption Fit */}
          {chart.fitLine && (
            <line
              x1={toX(chart.fitLine.x1)}
              y1={toY(chart.fitLine.y1)}
              x2={toX(chart.fitLine.x2)}
              y2={toY(chart.fitLine.y2)}
              stroke="#34d399"
              strokeWidth="2.4"
              data-testid="bfoil-fit-line"
            />
          )}

          {/* Intersection Range Marker R (drawn only when R lies inside recorded data span) */}
          {chart.rangeMarkerInsideData && (
            <g data-testid="bfoil-range-marker">
              <line
                x1={toX(chart.rangeMarkerInsideData.x)}
                y1={toY(chart.rangeMarkerInsideData.y)}
                x2={toX(chart.rangeMarkerInsideData.x)}
                y2={pad.top + plotH}
                stroke="#fbbf24"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <circle
                cx={toX(chart.rangeMarkerInsideData.x)}
                cy={toY(chart.rangeMarkerInsideData.y)}
                r="5.5"
                fill="#fbbf24"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          )}

          {/* Recorded Data Points */}
          {plottedPoints.map((pt) => (
            <circle
              key={pt.id}
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="4.8"
              fill={pt.active ? '#38bdf8' : '#fb7185'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {/* Top-right summary badge (downward absorption curve leaves upper-right completely clear) */}
          {summary.isUnlocked &&
            summary.measuredRangeMgCm2 !== null &&
            summary.measuredEmaxMeV !== null && (
              <g data-testid="bfoil-summary-badge">
                <rect
                  x={W - pad.right - 264}
                  y={pad.top + 8}
                  width="254"
                  height="22"
                  rx="5"
                  fill="#0f172a"
                  stroke="#34d399"
                  strokeWidth="1.2"
                />
                <text
                  x={W - pad.right - 137}
                  y={pad.top + 23}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  R = {summary.measuredRangeMgCm2.toFixed(1)} mg/cm² · E_max = {summary.measuredEmaxMeV.toFixed(3)} MeV
                </text>
              </g>
            )}

          {plottedPoints.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record Background (Source OUT) and ≥3 Al foil thicknesses to plot log₁₀(Rate) vs x
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
