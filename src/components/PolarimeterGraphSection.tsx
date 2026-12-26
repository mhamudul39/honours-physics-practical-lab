import React from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { MIN_POLARIMETER_SOLUTIONS, PolarimeterSummary } from '../utils/polarimeter';

interface PolarimeterGraphSectionProps {
  summary: PolarimeterSummary;
}

export const PolarimeterGraphSection: React.FC<PolarimeterGraphSectionProps> = ({ summary }) => {
  const width = 640;
  const height = 340;
  const padL = 68;
  const padR = 26;
  const padT = 24;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const rows = summary.blankAngleDeg !== null ? summary.activeRows : [];
  const xVals = rows.map((r) => r.concentrationGml);
  const yVals = rows.map((r) => r.rotationDeg);

  const xAxis = buildAlignedAxis(0, Math.max(0.25, ...(xVals.length ? xVals : [0.25])), 5, {
    clampMinZero: true,
    minSpan: 0.2,
  });

  const maxY = yVals.length > 0 ? Math.max(...yVals) * 1.15 : 35;
  const yAxis = buildAlignedAxis(0, Math.max(maxY, 10), 5, {
    clampMinZero: true,
    minSpan: 10,
  });

  const toSvgX = (x: number) =>
    padL + ((x - xAxis.min) / Math.max(xAxis.max - xAxis.min, 1e-6)) * plotW;
  const toSvgY = (y: number) =>
    padT + plotH - ((y - yAxis.min) / Math.max(yAxis.max - yAxis.min, 1e-6)) * plotH;

  const fitLine =
    summary.unlocked &&
    summary.slopeDegPerGml !== null &&
    summary.interceptDeg !== null &&
    rows.length >= 2
      ? {
          x1: rows[0].concentrationGml,
          y1: summary.interceptDeg + summary.slopeDegPerGml * rows[0].concentrationGml,
          x2: rows[rows.length - 1].concentrationGml,
          y2:
            summary.interceptDeg +
            summary.slopeDegPerGml * rows[rows.length - 1].concentrationGml,
        }
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3" data-testid="polarimeter-graph-section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Graph: Optical Rotation θ vs Concentration c
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked && summary.slopeDegPerGml !== null
            ? `Slope = [α]·l = ${summary.slopeDegPerGml.toFixed(2)} °/(g/mL)`
            : `l = ${summary.tubeLengthDm.toFixed(1)} dm · Blank + ≥ ${MIN_POLARIMETER_SOLUTIONS} concentrations`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of optical rotation theta versus sugar concentration c"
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
            Sugar Solution Concentration c (g/mL)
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
            Optical Rotation θ (°)
          </text>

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

          {rows.map((r) => (
            <circle
              key={r.id}
              cx={toSvgX(r.concentrationGml)}
              cy={toSvgY(r.rotationDeg)}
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
              Record water blank θ₀ and sugar solution rotations to plot θ vs c
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
