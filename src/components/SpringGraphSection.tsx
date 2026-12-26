import React from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { MIN_SPRING_READINGS, SpringSummary } from '../utils/springConstant';

interface SpringGraphSectionProps {
  summary: SpringSummary;
  springShortLabel: string;
}

export const SpringGraphSection: React.FC<SpringGraphSectionProps> = ({
  summary,
  springShortLabel,
}) => {
  const width = 640;
  const height = 340;
  const padL = 70;
  const padR = 26;
  const padT = 24;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const rows = summary.activeReadings;
  const xVals = rows.map((r) => r.massKg);
  const yVals = rows.map((r) => r.periodSqSec2);

  const xAxis = buildAlignedAxis(0, Math.max(0.3, ...(xVals.length ? xVals : [0.3])), 6, {
    clampMinZero: true,
    minSpan: 0.25,
  });

  const maxY = yVals.length > 0 ? Math.max(...yVals) * 1.15 : 0.6;
  const yAxis = buildAlignedAxis(0, Math.max(maxY, 0.2), 5, {
    clampMinZero: true,
    minSpan: 0.2,
  });

  const toSvgX = (x: number) =>
    padL + ((x - xAxis.min) / Math.max(xAxis.max - xAxis.min, 1e-6)) * plotW;
  const toSvgY = (y: number) =>
    padT + plotH - ((y - yAxis.min) / Math.max(yAxis.max - yAxis.min, 1e-6)) * plotH;

  const fitLine =
    summary.unlocked &&
    summary.slopeSec2PerKg !== null &&
    summary.interceptSec2 !== null &&
    rows.length >= 2
      ? {
          x0: 0,
          y0: summary.interceptSec2,
          x1: rows[0].massKg,
          y1: summary.interceptSec2 + summary.slopeSec2PerKg * rows[0].massKg,
          x2: rows[rows.length - 1].massKg,
          y2: summary.interceptSec2 + summary.slopeSec2PerKg * rows[rows.length - 1].massKg,
        }
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3" data-testid="spring-graph-section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Graph: Squared Period T² vs Added Mass m
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked && summary.slopeSec2PerKg !== null && summary.interceptSec2 !== null
            ? `Slope = 4π²/k = ${summary.slopeSec2PerKg.toFixed(4)} s²/kg · Intercept = ${summary.interceptSec2.toFixed(4)} s²`
            : `${springShortLabel} · Record ≥ ${MIN_SPRING_READINGS} distinct masses`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of squared oscillation period T squared versus added mass m"
        >
          <rect x="0" y="0" width={width} height={height} fill="#0b1220" rx="8" />

          {yAxis.ticks.map((tick) => {
            const py = toSvgY(tick);
            return (
              <g key={`y-${tick}`}>
                <line x1={padL} y1={py} x2={width - padR} y2={py} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {xAxis.ticks.map((tick) => {
            const px = toSvgX(tick);
            return (
              <g key={`x-${tick}`}>
                <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={px}
                  y={padT + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

          <text
            x={padL + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
          >
            Added Mass m (kg)
          </text>
          <text
            x={18}
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            transform={`rotate(-90 18 ${padT + plotH / 2})`}
          >
            T² (s²)
          </text>

          {/* Dashed extrapolation to y-intercept (shows effective mass offset) */}
          {fitLine && fitLine.y0 >= yAxis.min && fitLine.y0 <= yAxis.max && (
            <g>
              <line
                x1={toSvgX(fitLine.x0)}
                y1={toSvgY(fitLine.y0)}
                x2={toSvgX(fitLine.x1)}
                y2={toSvgY(fitLine.y1)}
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
              <circle
                cx={toSvgX(fitLine.x0)}
                cy={toSvgY(fitLine.y0)}
                r="4"
                fill="#38bdf8"
              />
            </g>
          )}

          {/* Best-fit OLS line across measured points */}
          {fitLine && (
            <line
              x1={toSvgX(fitLine.x1)}
              y1={toSvgY(fitLine.y1)}
              x2={toSvgX(fitLine.x2)}
              y2={toSvgY(fitLine.y2)}
              stroke="#34d399"
              strokeWidth="2.4"
            />
          )}

          {/* Measured scatter points */}
          {rows.map((r) => (
            <circle
              key={r.id}
              cx={toSvgX(r.massKg)}
              cy={toSvgY(r.periodSqSec2)}
              r="5"
              fill="#facc15"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {rows.length === 0 && (
            <text
              x={padL + plotW / 2}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Time 20 oscillations for distinct masses to plot T² vs m
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
