import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  BiprismSourceSpec,
  BiprismSummary,
  MIN_BIPRISM_FRINGE_READINGS,
} from '../utils/biprismWavelength';

interface BiprismGraphSectionProps {
  source: BiprismSourceSpec;
  summary: BiprismSummary;
}

export const BiprismGraphSection: React.FC<BiprismGraphSectionProps> = ({
  source,
  summary,
}) => {
  const W = 680;
  const H = 350;
  const PAD = { top: 28, right: 26, bottom: 54, left: 68 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const pts = summary.activeReadings;

  const xAxis = useMemo(() => {
    const xs = pts.map((p) => p.fringeNumber);
    const minX = xs.length > 0 ? Math.min(0, ...xs) : 0;
    const maxX = xs.length > 0 ? Math.max(10, ...xs) : 10;
    return buildAlignedAxis(minX, maxX, 5);
  }, [pts]);

  const yAxis = useMemo(() => {
    const ys = pts.map((p) => p.positionMm);
    const minY = ys.length > 0 ? Math.min(...ys) - 0.3 : 11.5;
    const maxY = ys.length > 0 ? Math.max(...ys) + 0.3 : 14.5;
    return buildAlignedAxis(minY, maxY, 5);
  }, [pts]);

  const toX = (n: number) =>
    PAD.left + ((n - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (mm: number) =>
    PAD.top + plotH - ((mm - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const showFit =
    summary.distinctFringes >= MIN_BIPRISM_FRINGE_READINGS &&
    summary.slopeBetaMm !== null &&
    summary.interceptMm !== null;

  const fitLineCoords = useMemo(() => {
    if (!showFit || summary.slopeBetaMm === null || summary.interceptMm === null) return null;
    const x1 = xAxis.min;
    const x2 = xAxis.max;
    const y1 = summary.interceptMm + summary.slopeBetaMm * x1;
    const y2 = summary.interceptMm + summary.slopeBetaMm * x2;
    return {
      x1: toX(x1),
      y1: Math.min(PAD.top + plotH, Math.max(PAD.top, toY(y1))),
      x2: toX(x2),
      y2: Math.min(PAD.top + plotH, Math.max(PAD.top, toY(y2))),
    };
  }, [showFit, summary.slopeBetaMm, summary.interceptMm, xAxis, yAxis]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Graph: Fringe Position x_n (mm) vs Fringe Number n
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {showFit && summary.slopeBetaMm !== null
            ? `OLS Slope β = ${summary.slopeBetaMm.toFixed(4)} mm/fringe`
            : `Record ≥ ${MIN_BIPRISM_FRINGE_READINGS} distinct fringes to fit slope β`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Graph of micrometer fringe position in millimetres versus fringe number n with linear fit slope equal to fringe width beta"
          data-testid="biprism-graph-svg"
        >
          <rect width={W} height={H} rx="8" fill="#0b1120" />

          {xAxis.ticks.map((tick) => {
            const x = toX(tick);
            return (
              <g key={`bx-${tick}`}>
                <line x1={x} y1={PAD.top} x2={x} y2={PAD.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={x}
                  y={PAD.top + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="biprism-x-tick"
                >
                  {Number(tick.toFixed(1))}
                </text>
              </g>
            );
          })}

          {yAxis.ticks.map((tick) => {
            const y = toY(tick);
            return (
              <g key={`by-${tick}`}>
                <line x1={PAD.left} y1={y} x2={PAD.left + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="biprism-y-tick"
                >
                  {Number(tick.toFixed(2))}
                </text>
              </g>
            );
          })}

          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left + plotW} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />

          <text
            x={PAD.left + plotW / 2}
            y={H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Fringe Number n
          </text>
          <text
            x={18}
            y={PAD.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
          >
            Fringe Position x_n (mm)
          </text>

          {fitLineCoords && (
            <line
              x1={fitLineCoords.x1}
              y1={fitLineCoords.y1}
              x2={fitLineCoords.x2}
              y2={fitLineCoords.y2}
              stroke="#34d399"
              strokeWidth="2.4"
              data-testid="biprism-fit-line"
            />
          )}

          {pts.map((r) => (
            <circle
              key={`pt-${r.id}`}
              cx={toX(r.fringeNumber)}
              cy={toY(r.positionMm)}
              r="5.5"
              fill={source.hexColor}
              stroke="#0b1120"
              strokeWidth="1.6"
              data-testid="biprism-graph-point"
            />
          ))}

          {pts.length === 0 && (
            <text
              x={PAD.left + plotW / 2}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch lamp ON and record ≥ {MIN_BIPRISM_FRINGE_READINGS} distinct fringe positions
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
