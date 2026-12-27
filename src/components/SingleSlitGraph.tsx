import React from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  SingleSlitReading,
  SingleSlitSummary,
} from '../utils/singleSlitDiffraction';

interface SingleSlitGraphProps {
  readings: SingleSlitReading[];
  summary: SingleSlitSummary;
}

export const SingleSlitGraph: React.FC<SingleSlitGraphProps> = ({ readings, summary }) => {
  const width = 580;
  const height = 300;
  const padL = 70;
  const padR = 24;
  const padT = 22;
  const padB = 52;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const orders = readings.map((r) => r.order);
  const xsMm = readings.map((r) => r.xMeanMm);

  // Integer order x-axis with strictly padded bounds so every point lies strictly inside
  const minOrd = orders.length > 0 ? Math.min(...orders) : 1;
  const maxOrd = orders.length > 0 ? Math.max(...orders) : 5;
  const xMin = Math.max(0, minOrd - 1);
  const xMax = Math.max(xMin + 2, maxOrd + 1);
  const xTicks: number[] = [];
  for (let m = xMin; m <= xMax; m += 1) {
    xTicks.push(m);
  }

  // Auto-scaled aligned y-axis with strictly padded bounds
  const yAxis =
    xsMm.length > 0
      ? (() => {
          const lo = Math.min(...xsMm);
          const hi = Math.max(...xsMm);
          const span = Math.max(1.5, hi - lo);
          return buildAlignedAxis(Math.max(0, lo - span * 0.18), hi + span * 0.18, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0, 15, 5, { clampMinZero: true, maxTicks: 7 });

  const toPxX = (m: number) => padL + ((m - xMin) / (xMax - xMin)) * plotW;
  const toPxY = (xMm: number) =>
    padT + plotH - ((xMm - yAxis.min) / (yAxis.max - yAxis.min)) * plotH;

  // Fitted straight line strictly bounded to [minOrder, maxOrder] (NO extrapolation past data)
  const fitLine =
    summary.fit && readings.length >= 2
      ? {
          x1: toPxX(summary.fit.minOrder),
          y1: toPxY(summary.fit.interceptMm + summary.fit.slopeMmPerOrder * summary.fit.minOrder),
          x2: toPxX(summary.fit.maxOrder),
          y2: toPxY(summary.fit.interceptMm + summary.fit.slopeMmPerOrder * summary.fit.maxOrder),
        }
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Dark Minimum Position x_m vs Order m
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Physical relation: x_m = (λ · D / a) · m
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          Symmetric half-distance of dark minima x_m = (x_R − x_L) / 2 plotted against integer diffraction minimum order m. The best-fit straight line spans strictly across the recorded order range with slope = λ · D / a.
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[660px] mx-auto block"
            data-testid="ssd-graph-svg"
            role="img"
            aria-label="Graph of single-slit dark minimum distance x_m in millimetres versus diffraction order m"
          >
            <rect x="0" y="0" width={width} height={height} rx="8" fill="#0b1120" />

            {/* Horizontal grid & y-axis ticks */}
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

            {/* Vertical grid & integer x-axis ticks */}
            {xTicks.map((m) => {
              const px = toPxX(m);
              return (
                <g key={`xt-${m}`}>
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
                    {m}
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
                data-testid="ssd-fit-line"
              />
            )}

            {/* Data points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={toPxX(r.order)}
                cy={toPxY(r.xMeanMm)}
                r="5"
                fill="#38bdf8"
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
              Dark Minimum Order m (integer)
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
              Mean Half-Distance x_m (mm)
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
                Record dark minima orders (m = 1, 2, 3...) to plot x_m vs m
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            Recorded Dark Minima ({summary.totalReadings})
          </span>
          {summary.isUnlocked && summary.fit ? (
            <span className="text-amber-300" data-testid="ssd-graph-slope">
              Slope dx_m / dm = {summary.fit.slopeMmPerOrder.toFixed(3)} mm/order (R² ={' '}
              {summary.fit.rSquared.toFixed(5)})
            </span>
          ) : (
            <span className="text-slate-500">
              {summary.hasSetupMismatch
                ? 'Restore recorded setup or clear readings to display fitted slope'
                : `Record at least ${summary.minReadingsRequired} distinct orders to display fitted slope`}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
