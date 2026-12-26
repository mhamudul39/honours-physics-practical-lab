import React from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { MIN_NEWTON_RING_READINGS, NewtonRingReading } from '../utils/newtonsRings';

interface NewtonsRingsGraphSectionProps {
  readings: NewtonRingReading[];
  slopeCm2PerRing: number | null;
  interceptCm2: number | null;
  unlocked: boolean;
  subtitleLabel: string;
}

export const NewtonsRingsGraphSection: React.FC<NewtonsRingsGraphSectionProps> = ({
  readings,
  slopeCm2PerRing,
  interceptCm2,
  unlocked,
  subtitleLabel,
}) => {
  const width = 640;
  const height = 340;
  const padL = 74;
  const padR = 26;
  const padT = 24;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const sorted = [...readings].sort((a, b) => a.ringNumber - b.ringNumber);
  const xVals = sorted.map((r) => r.ringNumber);
  const yVals = sorted.map((r) => r.diameterSqCm2);

  const xAxis = buildAlignedAxis(
    xVals.length > 0 ? Math.min(0, ...xVals) : 0,
    xVals.length > 0 ? Math.max(...xVals, 10) : 12,
    6,
    { clampMinZero: true, fixedStep: 2 }
  );

  const maxYData = yVals.length > 0 ? Math.max(...yVals) : 0.3;
  const yAxis = buildAlignedAxis(0, Math.max(maxYData * 1.12, 0.05), 5, {
    clampMinZero: true,
    minSpan: 0.05,
  });

  const toSvgX = (x: number) =>
    padL + ((x - xAxis.min) / Math.max(xAxis.max - xAxis.min, 1e-6)) * plotW;
  const toSvgY = (y: number) =>
    padT + plotH - ((y - yAxis.min) / Math.max(yAxis.max - yAxis.min, 1e-6)) * plotH;

  const fitLine =
    unlocked && slopeCm2PerRing !== null && interceptCm2 !== null && sorted.length >= 2
      ? {
          x1: sorted[0].ringNumber,
          y1: interceptCm2 + slopeCm2PerRing * sorted[0].ringNumber,
          x2: sorted[sorted.length - 1].ringNumber,
          y2: interceptCm2 + slopeCm2PerRing * sorted[sorted.length - 1].ringNumber,
        }
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3" data-testid="newton-graph-section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Graph: Squared Diameter D_n² vs Ring Number n
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {unlocked && slopeCm2PerRing !== null
            ? `Slope = 4λR = ${slopeCm2PerRing.toFixed(5)} cm²/ring`
            : `${subtitleLabel} · Record ≥ ${MIN_NEWTON_RING_READINGS} distinct rings`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of squared dark ring diameter D_n squared versus ring number n"
        >
          <rect x="0" y="0" width={width} height={height} fill="#0b1220" rx="8" />

          {/* Grid & Y ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toSvgY(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={padL}
                  y1={py}
                  x2={width - padR}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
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

          {/* Grid & X ticks */}
          {xAxis.ticks.map((tick) => {
            const px = toSvgX(tick);
            return (
              <g key={`x-${tick}`}>
                <line
                  x1={px}
                  y1={padT}
                  x2={px}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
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

          {/* Axes */}
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={padT + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={width - padR}
            y2={padT + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
          >
            Dark Ring Order (n)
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
            D_n² (cm²)
          </text>

          {/* Best-fit OLS line */}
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
          {sorted.map((r) => (
            <g key={r.id}>
              <circle
                cx={toSvgX(r.ringNumber)}
                cy={toSvgY(r.diameterSqCm2)}
                r="5"
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          ))}

          {/* Empty state notice */}
          {sorted.length === 0 && (
            <text
              x={padL + plotW / 2}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Measure dark ring diameters D_n to plot D_n² vs n
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
