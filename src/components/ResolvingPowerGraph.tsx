import React, { useState } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { GratingSummary } from '../utils/resolvingPowerGrating';

interface ResolvingPowerGraphProps {
  summary: GratingSummary;
}

type GratingGraphTab = 'sin-theta-vs-m' | 'doublet-split-vs-m';

/**
 * Evenly stepped integer ticks for diffraction order m that keep all recorded orders
 * strictly inside the plot bounds [min, max] with zero skipped ticks.
 */
function buildOrderAxis(orders: number[]): { min: number; max: number; ticks: number[] } {
  if (orders.length === 0) {
    return { min: 0, max: 4, ticks: [0, 1, 2, 3, 4] };
  }
  const minOrd = Math.min(...orders);
  const maxOrd = Math.max(...orders);
  const min = Math.max(0, minOrd - 1);
  const max = Math.max(min + 3, maxOrd + 1);
  const ticks: number[] = [];
  for (let m = min; m <= max; m += 1) {
    ticks.push(m);
  }
  return { min, max, ticks };
}

export const ResolvingPowerGraph: React.FC<ResolvingPowerGraphProps> = ({ summary }) => {
  const [tab, setTab] = useState<GratingGraphTab>('sin-theta-vs-m');
  const readings = summary.evaluatedReadings;

  const padL = 72;
  const padR = 26;
  const padT = 22;
  const padB = 54;
  const plotW = 580 - padL - padR; // 482
  const plotH = 304 - padT - padB; // 228

  const xAxis = buildOrderAxis(readings.map((r) => r.order));
  const toPxX = (m: number) =>
    padL + ((m - xAxis.min) / (xAxis.max - xAxis.min || 1)) * plotW;

  // Tab 1 Y-axis: sin(theta) with generous padding so every point lies strictly inside axes
  const sinVals =
    readings.length > 0
      ? readings.flatMap((r) => [r.sinThetaD2, r.sinThetaD1])
      : [0.2, 0.9];
  const minSinRaw = Math.min(...sinVals);
  const maxSinRaw = Math.max(...sinVals);
  const sinSpan = Math.max(0.25, maxSinRaw - minSinRaw);
  const ySinAxis = buildAlignedAxis(
    Math.max(0, minSinRaw - sinSpan * 0.16),
    Math.min(1.05, maxSinRaw + sinSpan * 0.16),
    5,
    { clampMinZero: true, minSpan: 0.3, maxTicks: 6 }
  );
  const toPxYSin = (val: number) =>
    padT + plotH - ((val - ySinAxis.min) / (ySinAxis.max - ySinAxis.min || 1)) * plotH;

  // Tab 2 Y-axis: Δ(sin θ) × 10^4 vs order m (shows tiny sodium doublet separation cleanly!)
  const deltaVals =
    readings.length > 0 ? readings.map((r) => r.deltaSinTheta * 1e4) : [0, 10];
  const maxDeltaRaw = Math.max(...deltaVals, 4);
  const yDeltaAxis = buildAlignedAxis(0, maxDeltaRaw * 1.22, 5, {
    clampMinZero: true,
    minSpan: 4,
    maxTicks: 6,
  });
  const toPxYDelta = (val: number) =>
    padT + plotH - ((val - yDeltaAxis.min) / (yDeltaAxis.max - yDeltaAxis.min || 1)) * plotH;

  // CRITICAL: NO extrapolation past recorded data — line starts strictly at fit.minOrder and ends at fit.maxOrder!
  const fitD2Segment =
    summary.fitD2 && !summary.hasSetupMismatch
      ? {
          x1: toPxX(summary.fitD2.minOrder),
          y1: toPxYSin(summary.fitD2.intercept + summary.fitD2.slope * summary.fitD2.minOrder),
          x2: toPxX(summary.fitD2.maxOrder),
          y2: toPxYSin(summary.fitD2.intercept + summary.fitD2.slope * summary.fitD2.maxOrder),
        }
      : null;

  const fitD1Segment =
    summary.fitD1 && !summary.hasSetupMismatch
      ? {
          x1: toPxX(summary.fitD1.minOrder),
          y1: toPxYSin(summary.fitD1.intercept + summary.fitD1.slope * summary.fitD1.minOrder),
          x2: toPxX(summary.fitD1.maxOrder),
          y2: toPxYSin(summary.fitD1.intercept + summary.fitD1.slope * summary.fitD1.maxOrder),
        }
      : null;

  const fitDeltaSegment =
    summary.fitDeltaSin && !summary.hasSetupMismatch
      ? {
          x1: toPxX(summary.fitDeltaSin.minOrder),
          y1: toPxYDelta(
            (summary.fitDeltaSin.intercept + summary.fitDeltaSin.slope * summary.fitDeltaSin.minOrder) *
              1e4
          ),
          x2: toPxX(summary.fitDeltaSin.maxOrder),
          y2: toPxYDelta(
            (summary.fitDeltaSin.intercept + summary.fitDeltaSin.slope * summary.fitDeltaSin.maxOrder) *
              1e4
          ),
        }
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            {tab === 'sin-theta-vs-m'
              ? 'Live Graph — sin θ vs Diffraction Order m'
              : 'Live Graph — Doublet Separation Δ(sin θ) vs Order m'}
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900/80 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('sin-theta-vs-m')}
            data-testid="rpg-graph-tab-sin"
            className={`px-3 py-1.5 rounded-md cursor-pointer ${
              tab === 'sin-theta-vs-m'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            sin θ vs m (Slope = λ/(a+b))
          </button>
          <button
            type="button"
            onClick={() => setTab('doublet-split-vs-m')}
            data-testid="rpg-graph-tab-split"
            className={`px-3 py-1.5 rounded-md cursor-pointer ${
              tab === 'doublet-split-vs-m'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Δ(sin θ) vs m
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        {tab === 'sin-theta-vs-m' ? (
          <>
            <p className="text-xs text-slate-400">
              Sine of diffraction angle (sin θ) plotted against integer order m for both sodium doublet lines (D₂ and D₁). Each straight-line fit spans only the recorded order range with slope = λ / (a + b) = N · λ.
            </p>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 580 304"
                className="w-full max-w-[660px] mx-auto block"
                data-testid="rpg-graph-sin-svg"
                role="img"
                aria-label="Graph of sine of diffraction angle versus diffraction order for both sodium doublet lines"
              >
                <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

                {/* Y-axis ticks (evenly stepped, never skipped) */}
                {ySinAxis.ticks.map((tick, idx) => {
                  const py = toPxYSin(tick);
                  return (
                    <g key={`ys-${idx}`}>
                      <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                      <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1.2" />
                      <text
                        x={padL - 8}
                        y={py + 4}
                        textAnchor="end"
                        fill="#94a3b8"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {tick.toFixed(Math.max(2, ySinAxis.decimals))}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis ticks (integer orders, evenly stepped, never skipped) */}
                {xAxis.ticks.map((tick, idx) => {
                  const px = toPxX(tick);
                  return (
                    <g key={`xs-${idx}`}>
                      <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                      <line
                        x1={px}
                        y1={padT + plotH}
                        x2={px}
                        y2={padT + plotH + 5}
                        stroke="#64748b"
                        strokeWidth="1.2"
                      />
                      <text
                        x={px}
                        y={padT + plotH + 19}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={padL + plotW}
                  y2={padT + plotH}
                  stroke="#64748b"
                  strokeWidth="1.6"
                />

                {/* Fitted straight lines strictly bounded [minOrder, maxOrder] (no extrapolation!) */}
                {fitD2Segment && (
                  <line
                    x1={fitD2Segment.x1}
                    y1={fitD2Segment.y1}
                    x2={fitD2Segment.x2}
                    y2={fitD2Segment.y2}
                    stroke="#fbbf24"
                    strokeWidth="2.4"
                    opacity="0.85"
                  />
                )}
                {fitD1Segment && (
                  <line
                    x1={fitD1Segment.x1}
                    y1={fitD1Segment.y1}
                    x2={fitD1Segment.x2}
                    y2={fitD1Segment.y2}
                    stroke="#38bdf8"
                    strokeWidth="1.8"
                    strokeDasharray="5 3"
                    opacity="0.95"
                  />
                )}

                {/* Scatter points for D2 (filled gold) and D1 (hollow sky ring so close doublet points remain distinct) */}
                {readings.map((r) => (
                  <g key={r.id}>
                    <circle
                      cx={toPxX(r.order)}
                      cy={toPxYSin(r.sinThetaD2)}
                      r="5"
                      fill="#fbbf24"
                      stroke="#0f172a"
                      strokeWidth="1.3"
                    />
                    <circle
                      cx={toPxX(r.order)}
                      cy={toPxYSin(r.sinThetaD1)}
                      r="7.5"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.6"
                    />
                  </g>
                ))}

                {/* Axis Titles */}
                <text
                  x={padL + plotW / 2}
                  y="293"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight="600"
                >
                  Diffraction Order m (integer)
                </text>
                <text
                  x="18"
                  y={padT + plotH / 2}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight="600"
                  transform={`rotate(-90 18 ${padT + plotH / 2})`}
                >
                  sin θ (dimensionless)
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
                    Record diffraction orders to plot sin θ versus m
                  </text>
                )}
              </svg>
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-slate-400">
              Doublet separation Δ(sin θ) = sin θ_D1 − sin θ_D2 (× 10⁻⁴) plotted against order m. The slope equals Δλ / (a + b) = N · Δλ, confirming linear growth of spectral separation with order m.
            </p>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 580 304"
                className="w-full max-w-[660px] mx-auto block"
                data-testid="rpg-graph-split-svg"
                role="img"
                aria-label="Graph of sodium doublet sine separation versus diffraction order"
              >
                <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

                {/* Y-axis ticks */}
                {yDeltaAxis.ticks.map((tick, idx) => {
                  const py = toPxYDelta(tick);
                  return (
                    <g key={`yd-${idx}`}>
                      <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                      <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1.2" />
                      <text
                        x={padL - 8}
                        y={py + 4}
                        textAnchor="end"
                        fill="#94a3b8"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {tick.toFixed(Math.max(1, yDeltaAxis.decimals))}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis ticks */}
                {xAxis.ticks.map((tick, idx) => {
                  const px = toPxX(tick);
                  return (
                    <g key={`xd-${idx}`}>
                      <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                      <line
                        x1={px}
                        y1={padT + plotH}
                        x2={px}
                        y2={padT + plotH + 5}
                        stroke="#64748b"
                        strokeWidth="1.2"
                      />
                      <text
                        x={px}
                        y={padT + plotH + 19}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={padL + plotW}
                  y2={padT + plotH}
                  stroke="#64748b"
                  strokeWidth="1.6"
                />

                {/* Fitted line strictly bounded [minOrder, maxOrder] */}
                {fitDeltaSegment && (
                  <line
                    x1={fitDeltaSegment.x1}
                    y1={fitDeltaSegment.y1}
                    x2={fitDeltaSegment.x2}
                    y2={fitDeltaSegment.y2}
                    stroke="#34d399"
                    strokeWidth="2.1"
                  />
                )}

                {readings.map((r) => (
                  <circle
                    key={`d-${r.id}`}
                    cx={toPxX(r.order)}
                    cy={toPxYDelta(r.deltaSinTheta * 1e4)}
                    r="5.5"
                    fill="#34d399"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                ))}

                <text
                  x={padL + plotW / 2}
                  y="293"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight="600"
                >
                  Diffraction Order m (integer)
                </text>
                <text
                  x="18"
                  y={padT + plotH / 2}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight="600"
                  transform={`rotate(-90 18 ${padT + plotH / 2})`}
                >
                  Δ(sin θ) × 10⁻⁴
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
                    Record diffraction orders to plot doublet separation Δ(sin θ)
                  </text>
                )}
              </svg>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          {tab === 'sin-theta-vs-m' ? (
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                Line D₂ ({summary.totalReadings})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-sky-400 inline-block" />
                Line D₁ ({summary.totalReadings})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                Doublet Split Δ(sin θ) × 10⁻⁴ ({summary.totalReadings})
              </span>
            </div>
          )}
          {summary.isUnlocked && summary.fitD2 && summary.fitD1 && summary.fitDeltaSin ? (
            <span className="text-amber-300" data-testid="rpg-graph-slope-readout">
              {tab === 'sin-theta-vs-m'
                ? `Slope D₂ = ${summary.fitD2.slope.toFixed(5)} · Slope D₁ = ${summary.fitD1.slope.toFixed(5)}`
                : `Slope Δ(sin θ)/m = ${(summary.fitDeltaSin.slope * 1e4).toFixed(2)} × 10⁻⁴ / order`}
            </span>
          ) : (
            <span className="text-slate-500">
              {summary.hasSetupMismatch
                ? 'Restore recorded setup or clear readings to display fitted slopes'
                : `Record at least ${summary.minReadingsRequired} distinct orders to display fitted slopes`}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
