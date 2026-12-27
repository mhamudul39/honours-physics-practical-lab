import React from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  MichelsonReading,
  MichelsonSummary,
} from '../utils/michelsonInterferometer';

interface MichelsonGraphProps {
  readings: MichelsonReading[];
  summary: MichelsonSummary;
}

export const MichelsonGraph: React.FC<MichelsonGraphProps> = ({ readings, summary }) => {
  const width = 580;
  const height = 300;
  const padL = 70;
  const padR = 24;
  const padT = 22;
  const padB = 52;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const ns = readings.map((r) => r.fringeCountN);
  const ds = readings.map((r) => r.displacementUm);

  // Strictly padded evenly stepped axes so every point sits strictly inside
  const xAxis =
    ns.length > 0
      ? (() => {
          const lo = Math.min(...ns);
          const hi = Math.max(...ns);
          const span = Math.max(20, hi - lo);
          return buildAlignedAxis(Math.max(0, lo - span * 0.18), hi + span * 0.18, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0, 120, 6, { clampMinZero: true, maxTicks: 7 });

  const yAxis =
    ds.length > 0
      ? (() => {
          const lo = Math.min(...ds);
          const hi = Math.max(...ds);
          const span = Math.max(6, hi - lo);
          return buildAlignedAxis(Math.max(0, lo - span * 0.18), hi + span * 0.18, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0, 40, 5, { clampMinZero: true, maxTicks: 7 });

  const toPxX = (n: number) => padL + ((n - xAxis.min) / (xAxis.max - xAxis.min)) * plotW;
  const toPxY = (dUm: number) =>
    padT + plotH - ((dUm - yAxis.min) / (yAxis.max - yAxis.min)) * plotH;

  // Strictly bounded OLS fit line [minN, maxN] (NO extrapolation past data)
  const fitLine =
    summary.fit && readings.length >= 2
      ? {
          x1: toPxX(summary.fit.minN),
          y1: toPxY(summary.fit.interceptUm + summary.fit.slopeUmPerFringe * summary.fit.minN),
          x2: toPxX(summary.fit.maxN),
          y2: toPxY(summary.fit.interceptUm + summary.fit.slopeUmPerFringe * summary.fit.maxN),
        }
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Mirror Displacement d vs Fringes Counted N
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Physical relation: d = (λ / 2) · N
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          Movable mirror displacement d (μm) plotted against number of fringes N counted across the reference crosswire. The best-fit straight line spans strictly across your recorded range with slope dd / dN = λ / 2.
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[660px] mx-auto block"
            data-testid="mi-graph-svg"
            role="img"
            aria-label="Graph of mirror displacement d in micrometres versus fringes counted N"
          >
            <rect x="0" y="0" width={width} height={height} rx="8" fill="#0b1120" />

            {/* Y-axis grid & ticks */}
            {yAxis.ticks.map((t) => {
              const py = toPxY(t);
              return (
                <g key={`yt-${t}`}>
                  <line
                    x1={padL}
                    y1={py}
                    x2={padL + plotW}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <line
                    x1={padL - 5}
                    y1={py}
                    x2={padL}
                    y2={py}
                    stroke="#64748b"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 9}
                    y={py + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {Number(t.toFixed(2)).toString()}
                  </text>
                </g>
              );
            })}

            {/* X-axis grid & ticks */}
            {xAxis.ticks.map((t) => {
              const px = toPxX(t);
              return (
                <g key={`xt-${t}`}>
                  <line
                    x1={px}
                    y1={padT}
                    x2={px}
                    y2={padT + plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <line
                    x1={px}
                    y1={padT + plotH}
                    x2={px}
                    y2={padT + plotH + 5}
                    stroke="#64748b"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={padT + plotH + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {Number(t.toFixed(1)).toString()}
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
              strokeWidth="1.4"
            />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={padL + plotW}
              y2={padT + plotH}
              stroke="#64748b"
              strokeWidth="1.4"
            />

            {/* Strictly bounded OLS fit line */}
            {fitLine && (
              <line
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke="#f59e0b"
                strokeWidth="2.2"
                data-testid="mi-fit-line"
              />
            )}

            {/* Data points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={toPxX(r.fringeCountN)}
                cy={toPxY(r.displacementUm)}
                r="5"
                fill="#34d399"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            ))}

            {/* Axis Labels */}
            <text
              x={padL + plotW / 2}
              y={height - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.5"
              fontFamily="sans-serif"
              fontWeight="600"
            >
              Fringes Counted N (dimensionless)
            </text>
            <text
              x="18"
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.5"
              fontFamily="sans-serif"
              fontWeight="600"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              Mirror Displacement d (μm)
            </text>

            {readings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Record mirror displacements (N, d) to plot d vs N
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
            Recorded Displacements ({summary.totalReadings})
          </span>
          {summary.isUnlocked && summary.fit ? (
            <span className="text-amber-300" data-testid="mi-graph-slope">
              Slope dd / dN = {summary.fit.slopeUmPerFringe.toFixed(4)} μm/fringe (R² ={' '}
              {summary.fit.rSquared.toFixed(5)})
            </span>
          ) : (
            <span className="text-slate-500">
              {summary.hasSetupMismatch
                ? 'Restore recorded source or clear readings to display fitted slope'
                : `Record at least ${summary.minReadingsRequired} distinct displacements to display fitted slope`}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
