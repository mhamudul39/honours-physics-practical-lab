import React, { useState } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  LissajousLiveState,
  LissajousSummary,
  computeTangencyMarkers,
  sampleLissajousCurve,
} from '../utils/lissajousFigure';

interface LissajousGraphSectionProps {
  powerOn: boolean;
  live: LissajousLiveState;
  summary: LissajousSummary;
}

type GraphTab = 'fy-vs-fx' | 'live-trace';

export const LissajousGraphSection: React.FC<LissajousGraphSectionProps> = ({
  powerOn,
  live,
  summary,
}) => {
  const [tab, setTab] = useState<GraphTab>('fy-vs-fx');

  const readings = summary.evaluatedReadings;
  const fit = summary.fixedRatioFit;

  // Plot dimensions for f_y vs f_x
  const padL = 66;
  const padR = 24;
  const padT = 22;
  const padB = 54;
  const plotW = 580 - padL - padR; // 490
  const plotH = 304 - padT - padB; // 228

  const xValues = readings.map((r) => r.fxHz);
  const yValues = readings.map((r) => r.fyMeasuredHz);

  const rawMaxX = xValues.length > 0 ? Math.max(...xValues, 400) : 600;
  const rawMaxY = yValues.length > 0 ? Math.max(...yValues, 600) : 800;

  const xAxis = buildAlignedAxis(0, rawMaxX, 5, {
    clampMinZero: true,
    minSpan: 400,
    maxTicks: 6,
  });

  const yAxis = buildAlignedAxis(0, rawMaxY, 5, {
    clampMinZero: true,
    minSpan: 400,
    maxTicks: 6,
  });

  const toPxX = (v: number) => padL + ((v - xAxis.min) / (xAxis.max - xAxis.min || 1)) * plotW;
  const toPxY = (v: number) => padT + plotH - ((v - yAxis.min) / (yAxis.max - yAxis.min || 1)) * plotH;

  // Compute straight-line fit segment through origin for fixed ratio (slope = nx/ny)
  let fitLine: { x1: number; y1: number; x2: number; y2: number; label: string } | null = null;
  if (fit && fit.slope > 0) {
    const xEnd = Math.min(xAxis.max, yAxis.max / fit.slope);
    const yEnd = fit.slope * xEnd;
    fitLine = {
      x1: toPxX(0),
      y1: toPxY(0),
      x2: toPxX(xEnd),
      y2: toPxY(yEnd),
      label: `Slope = ${fit.slope.toFixed(2)} (Fixed ratio ${fit.ratioLabel})`,
    };
  }

  // Live Lissajous parametric plot geometry (square centered inside 580x304)
  const lissCx = 290;
  const lissCy = 148;
  const lissHalf = 104; // represents ±5.0 div
  const lissDivPx = lissHalf / 5;
  const lissAmpPx = Math.min(4.8, live.yMaxDiv) * lissDivPx;
  const lissPts = powerOn
    ? sampleLissajousCurve(live.nx, live.ny, live.phiEffectiveDeg, 360)
    : [];
  const lissPath = lissPts
    .map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${(lissCx + p.x * lissAmpPx).toFixed(1)} ${(
          lissCy -
          p.y * lissAmpPx
        ).toFixed(1)}`
    )
    .join(' ');
  const lissTangencies =
    powerOn && live.isStationary
      ? computeTangencyMarkers(live.nx, live.ny, live.phiEffectiveDeg)
      : { horizontalTop: [], verticalRight: [] };
  const isOneToOne = powerOn && live.isStationary && live.nx === 1 && live.ny === 1;
  const lissY0Px =
    isOneToOne && live.yInterceptDiv !== null ? (live.yInterceptDiv / live.yMaxDiv) * lissAmpPx : 0;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Frequency Ratio &amp; Lissajous Trace
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900/80 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('fy-vs-fx')}
            data-testid="lf-graph-tab-ratio"
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              tab === 'fy-vs-fx'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            f_y vs f_x
          </button>
          <button
            type="button"
            onClick={() => setTab('live-trace')}
            data-testid="lf-graph-tab-trace"
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              tab === 'live-trace'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Live Lissajous Figure
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        {tab === 'fy-vs-fx' ? (
          <>
            <p className="text-xs text-slate-400">
              Plots measured Channel Y frequency f_y = f_x (n_x / n_y) against known frequency f_x. For a fixed tangency ratio n_x : n_y across multiple f_x values, points lie on a straight line through the origin with slope equal to the ratio.
            </p>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 580 304"
                className="w-full max-w-[660px] mx-auto block"
                data-testid="lf-graph-svg"
                role="img"
                aria-label="Graph plotting Channel Y frequency f_y versus known frequency f_x"
              >
                <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

                {/* Y-axis ticks (evenly stepped, never skipped) */}
                {yAxis.ticks.map((tick, idx) => {
                  const py = toPxY(tick);
                  return (
                    <g key={`y-${idx}`}>
                      <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                      <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1.2" />
                      <text
                        x={padL - 9}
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

                {/* X-axis ticks (evenly stepped, never skipped) */}
                {xAxis.ticks.map((tick, idx) => {
                  const px = toPxX(tick);
                  return (
                    <g key={`x-${idx}`}>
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
                        fontSize="11"
                        fontFamily="monospace"
                      >
                        {tick.toFixed(xAxis.decimals)}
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

                {/* Axis Titles */}
                <text
                  x={padL + plotW / 2}
                  y="294"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight="600"
                >
                  Known Frequency f_x (Hz)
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
                  Channel Y Frequency f_y (Hz)
                </text>

                {/* Mean Unknown f_y horizontal reference line (only when unlocked!) */}
                {summary.isUnlocked && summary.meanUnknownFyHz !== null && (
                  <line
                    x1={padL}
                    y1={toPxY(summary.meanUnknownFyHz)}
                    x2={padL + plotW}
                    y2={toPxY(summary.meanUnknownFyHz)}
                    stroke="#34d399"
                    strokeWidth="1.4"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                )}

                {/* Fixed-Ratio Straight Line Through Origin (slope = nx / ny) */}
                {fitLine && (
                  <line
                    x1={fitLine.x1}
                    y1={fitLine.y1}
                    x2={fitLine.x2}
                    y2={fitLine.y2}
                    stroke="#f59e0b"
                    strokeWidth="2.1"
                    strokeDasharray="6 4"
                  />
                )}

                {/* Scatter Points (never join independent points) */}
                {readings.map((r) => {
                  const cx = toPxX(r.fxHz);
                  const cy = toPxY(r.fyMeasuredHz);
                  const isUnknown = r.sourceMode === 'unknown';
                  const nearRight = cx > padL + plotW - 36;
                  const nearTop = cy < padT + 20;
                  const anchorLeft = nearRight || !isUnknown;
                  const labelX = anchorLeft ? cx - 8 : cx + 8;
                  const labelY = nearTop ? cy + 14 : isUnknown ? cy - 7 : cy + 13;
                  return (
                    <g key={r.id}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="5.5"
                        fill={isUnknown ? '#34d399' : '#38bdf8'}
                        stroke="#0f172a"
                        strokeWidth="1.6"
                      />
                      <text
                        x={labelX}
                        y={labelY}
                        textAnchor={anchorLeft ? 'end' : 'start'}
                        fill={isUnknown ? '#6ee7b7' : '#7dd3fc'}
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {r.ratioLabel}
                      </text>
                    </g>
                  );
                })}

                {readings.length === 0 && (
                  <text
                    x={padL + plotW / 2}
                    y={padT + plotH / 2}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="12"
                    fontFamily="monospace"
                  >
                    Record stationary Lissajous readings to plot f_y versus f_x.
                  </text>
                )}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  Unknown Source
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                  Two-Generator Ratio Sweep
                </span>
              </div>
              {fitLine ? (
                <span className="text-amber-300">{fitLine.label}</span>
              ) : (
                <span className="text-slate-500">
                  Record ≥2 f_x values at the same ratio to draw fixed-ratio slope line
                </span>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-slate-400">
              Live parametric Lissajous curve y(t) versus x(t) plotted on calibrated oscilloscope graticule divisions from the current f_x, Channel Y signal, and phase setting.
            </p>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 580 304"
                className="w-full max-w-[660px] mx-auto block"
                data-testid="lf-live-trace-svg"
                role="img"
                aria-label="Live Lissajous parametric trace y versus x on calibrated graticule"
              >
                <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

                {/* Square coordinate frame */}
                <rect
                  x={lissCx - lissHalf}
                  y={lissCy - lissHalf}
                  width={lissHalf * 2}
                  height={lissHalf * 2}
                  fill="#04120e"
                  stroke="#334155"
                  strokeWidth="1.4"
                />

                {/* Even ticks -4, -2, 0, 2, 4 on both X and Y */}
                {[-4, -2, 0, 2, 4].map((d) => {
                  const px = lissCx + d * lissDivPx;
                  const py = lissCy - d * lissDivPx;
                  return (
                    <g key={d}>
                      <line
                        x1={px}
                        y1={lissCy - lissHalf}
                        x2={px}
                        y2={lissCy + lissHalf}
                        stroke={d === 0 ? '#334155' : '#132a24'}
                        strokeWidth={d === 0 ? 1.5 : 1}
                      />
                      <line
                        x1={lissCx - lissHalf}
                        y1={py}
                        x2={lissCx + lissHalf}
                        y2={py}
                        stroke={d === 0 ? '#334155' : '#132a24'}
                        strokeWidth={d === 0 ? 1.5 : 1}
                      />
                      <text
                        x={px}
                        y={lissCy + lissHalf + 16}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {d}
                      </text>
                      <text
                        x={lissCx - lissHalf - 8}
                        y={py + 4}
                        textAnchor="end"
                        fill="#94a3b8"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {d}
                      </text>
                    </g>
                  );
                })}

                <text x={lissCx} y="290" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontWeight="600">
                  Horizontal Deflection X (div)
                </text>
                <text
                  x="138"
                  y={lissCy}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11.5"
                  fontWeight="600"
                  transform={`rotate(-90 138 ${lissCy})`}
                >
                  Vertical Deflection Y (div)
                </text>

                {!powerOn ? (
                  <text
                    x={lissCx}
                    y={lissCy + 4}
                    textAnchor="middle"
                    fill="#f87171"
                    fontSize="12.5"
                    fontFamily="monospace"
                  >
                    Switch ON CRO Power to draw live Lissajous figure
                  </text>
                ) : (
                  <g>
                    <path
                      d={lissPath}
                      fill="none"
                      stroke={live.isStationary ? '#34d399' : '#fbbf24'}
                      strokeWidth="2.3"
                    />
                    {/* Tangency lines & dots when stationary */}
                    {live.isStationary && (
                      <>
                        <line
                          x1={lissCx - lissAmpPx - 6}
                          y1={lissCy - lissAmpPx}
                          x2={lissCx + lissAmpPx + 6}
                          y2={lissCy - lissAmpPx}
                          stroke="#fbbf24"
                          strokeWidth="1.2"
                          strokeDasharray="4 3"
                        />
                        {lissTangencies.horizontalTop.map((pt, i) => (
                          <circle
                            key={`lt-${i}`}
                            cx={lissCx + pt.x * lissAmpPx}
                            cy={lissCy - lissAmpPx}
                            r="4"
                            fill="#fbbf24"
                            stroke="#0f172a"
                            strokeWidth="1"
                          />
                        ))}
                        <line
                          x1={lissCx + lissAmpPx}
                          y1={lissCy - lissAmpPx - 6}
                          x2={lissCx + lissAmpPx}
                          y2={lissCy + lissAmpPx + 6}
                          stroke="#38bdf8"
                          strokeWidth="1.2"
                          strokeDasharray="4 3"
                        />
                        {lissTangencies.verticalRight.map((pt, i) => (
                          <circle
                            key={`lr-${i}`}
                            cx={lissCx + lissAmpPx}
                            cy={lissCy - pt.y * lissAmpPx}
                            r="4"
                            fill="#38bdf8"
                            stroke="#0f172a"
                            strokeWidth="1"
                          />
                        ))}
                      </>
                    )}
                    {/* 1:1 y-intercept caliper */}
                    {isOneToOne && live.yInterceptDiv !== null && (
                      <g>
                        <line
                          x1={lissCx}
                          y1={lissCy}
                          x2={lissCx}
                          y2={lissCy - lissY0Px}
                          stroke="#f43f5e"
                          strokeWidth="2.8"
                        />
                        <circle cx={lissCx} cy={lissCy - lissY0Px} r="4.2" fill="#f43f5e" />
                      </g>
                    )}
                  </g>
                )}

                {/* Right-side summary callout inside SVG */}
                <g fontFamily="monospace" fontSize="11">
                  <text x="414" y="68" fill="#fbbf24" fontWeight="700">
                    LIVE PARAMETERS
                  </text>
                  <text x="414" y="92" fill="#cbd5e1">
                    f_x = {powerOn ? `${live.fxHz.toFixed(0)} Hz` : 'OFF'}
                  </text>
                  <text x="414" y="114" fill="#fbbf24">
                    Top n_x = {powerOn && live.isStationary ? live.nx : '—'}
                  </text>
                  <text x="414" y="136" fill="#38bdf8">
                    Side n_y = {powerOn && live.isStationary ? live.ny : '—'}
                  </text>
                  <text x="414" y="158" fill="#e2e8f0">
                    y_max = {live.yMaxDiv.toFixed(1)} div
                  </text>
                  <text x="414" y="180" fill={isOneToOne ? '#fda4af' : '#64748b'}>
                    y₀ = {isOneToOne && live.yInterceptDiv !== null ? `${live.yInterceptDiv.toFixed(2)} div` : '—'}
                  </text>
                  <text x="414" y="206" fill={powerOn && live.isStationary ? '#34d399' : '#94a3b8'}>
                    {!powerOn ? 'Power OFF' : live.isStationary ? `Ratio ${live.ratioLabel}` : 'Drifting'}
                  </text>
                </g>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
              <span>
                {!powerOn
                  ? 'CRO is powered OFF.'
                  : live.isStationary
                  ? `${live.figureShape} — n_x = ${live.nx}, n_y = ${live.ny}`
                  : 'Pattern drifting — adjust f_x until stationary.'}
              </span>
              <span className="text-slate-500">
                Amber dots = horizontal tangencies (n_x) · Blue dots = vertical tangencies (n_y)
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
