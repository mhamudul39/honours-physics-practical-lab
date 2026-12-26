import React, { useState } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { DopplerSummary } from '../utils/dopplerUltrasonic';

interface DopplerGraphSectionProps {
  f0Hz: number;
  summary: DopplerSummary;
}

type DopplerGraphTab = 'freq-vs-speed' | 'inv-freq-vs-speed';

export const DopplerGraphSection: React.FC<DopplerGraphSectionProps> = ({
  f0Hz,
  summary,
}) => {
  const [tab, setTab] = useState<DopplerGraphTab>('freq-vs-speed');

  const readings = summary.evaluatedReadings;
  const approaching = readings.filter((r) => r.direction === 'approaching');
  const receding = readings.filter((r) => r.direction === 'receding');

  const padL = 72;
  const padR = 26;
  const padT = 22;
  const padB = 54;
  const plotW = 580 - padL - padR; // 482
  const plotH = 306 - padT - padB; // 230

  // Shared X-axis: Cart speed v_s (m/s), starting cleanly at 0
  const maxSpeed = readings.length > 0 ? Math.max(...readings.map((r) => r.cartSpeedMs), 2.0) : 2.5;
  const xAxis = buildAlignedAxis(0, maxSpeed, 5, {
    clampMinZero: true,
    minSpan: 1.5,
    maxTicks: 6,
  });
  const toPxX = (v: number) => padL + ((v - xAxis.min) / (xAxis.max - xAxis.min || 1)) * plotW;

  // Tab 1 Y-axis: Observed frequency f' (Hz)
  const freqValues = [f0Hz, ...readings.map((r) => r.observedFreqHz)];
  const minFreqRaw = Math.min(...freqValues);
  const maxFreqRaw = Math.max(...freqValues);
  const freqSpan = Math.max(250, maxFreqRaw - minFreqRaw);
  const yFreqAxis = buildAlignedAxis(
    Math.max(0, minFreqRaw - freqSpan * 0.18),
    maxFreqRaw + freqSpan * 0.18,
    5,
    { minSpan: 300, maxTicks: 6 }
  );
  const toPxYFreq = (v: number) =>
    padT + plotH - ((v - yFreqAxis.min) / (yFreqAxis.max - yFreqAxis.min || 1)) * plotH;

  // Tab 2 Y-axis: Reciprocal frequency 1/f' (µs)
  const restPeriodUs = 1e6 / f0Hz;
  const invValues = [restPeriodUs, ...readings.map((r) => r.invFreqUs)];
  const minInvRaw = Math.min(...invValues);
  const maxInvRaw = Math.max(...invValues);
  const invSpan = Math.max(0.16, maxInvRaw - minInvRaw);
  const yInvAxis = buildAlignedAxis(
    Math.max(0, minInvRaw - invSpan * 0.18),
    maxInvRaw + invSpan * 0.18,
    5,
    { minSpan: 0.2, maxTicks: 6 }
  );
  const toPxYInv = (v: number) =>
    padT + plotH - ((v - yInvAxis.min) / (yInvAxis.max - yInvAxis.min || 1)) * plotH;

  // Helper to clip a linear branch segment inside [xAxis.min, xAxis.max] and [yInvAxis.min, yInvAxis.max]
  const buildInvLineSegment = (slope: number, intercept: number) => {
    const x1 = 0;
    const y1 = intercept;
    let x2 = xAxis.max;
    let y2 = intercept + slope * x2;
    if (y2 < yInvAxis.min && slope < 0) {
      y2 = yInvAxis.min;
      x2 = (y2 - intercept) / slope;
    } else if (y2 > yInvAxis.max && slope > 0) {
      y2 = yInvAxis.max;
      x2 = (y2 - intercept) / slope;
    }
    return {
      x1: toPxX(x1),
      y1: toPxYInv(y1),
      x2: toPxX(x2),
      y2: toPxYInv(y2),
    };
  };

  // Smooth fitted Doppler curves for Tab 1 (only drawn from student's own fitted speed of sound when >= 2 points in branch!)
  const buildFreqBranchCurve = (
    dir: 'approaching' | 'receding',
    branchSpeedSound: number | null
  ): string | null => {
    if (!branchSpeedSound || branchSpeedSound <= 50) return null;
    const pts: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const vs = (i / steps) * xAxis.max;
      const denom = dir === 'approaching' ? branchSpeedSound - vs : branchSpeedSound + vs;
      if (denom <= 0) continue;
      const fVal = (f0Hz * branchSpeedSound) / denom;
      if (fVal < yFreqAxis.min || fVal > yFreqAxis.max) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toPxX(vs).toFixed(1)} ${toPxYFreq(fVal).toFixed(1)}`);
    }
    return pts.length > 1 ? pts.join(' ') : null;
  };

  const appFreqCurve =
    summary.approachingFit ? buildFreqBranchCurve('approaching', summary.approachingFit.speedOfSoundMs) : null;
  const recFreqCurve =
    summary.recedingFit ? buildFreqBranchCurve('receding', summary.recedingFit.speedOfSoundMs) : null;

  const appInvLine = summary.approachingFit
    ? buildInvLineSegment(summary.approachingFit.slopeUsPerMs, summary.approachingFit.interceptUs)
    : null;
  const recInvLine = summary.recedingFit
    ? buildInvLineSegment(summary.recedingFit.slopeUsPerMs, summary.recedingFit.interceptUs)
    : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Doppler Shift &amp; Linearized 1/f&apos; Slope
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900/80 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('freq-vs-speed')}
            data-testid="du-graph-tab-freq"
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              tab === 'freq-vs-speed'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            f&apos; vs v_s
          </button>
          <button
            type="button"
            onClick={() => setTab('inv-freq-vs-speed')}
            data-testid="du-graph-tab-inv"
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              tab === 'inv-freq-vs-speed'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            1/f&apos; vs v_s (Slope → v)
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        {tab === 'freq-vs-speed' ? (
          <>
            <p className="text-xs text-slate-400">
              Observed frequency f&apos; (Hz) plotted against cart speed v_s (m/s). Approaching motion shifts f&apos; above rest frequency f₀, while receding motion shifts f&apos; below f₀.
            </p>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 580 306"
                className="w-full max-w-[660px] mx-auto block"
                data-testid="du-graph-freq-svg"
                role="img"
                aria-label="Graph of observed ultrasonic frequency f prime versus cart speed for approaching and receding motion"
              >
                <rect x="0" y="0" width="580" height="306" rx="8" fill="#0b1120" />

                {/* Y-axis ticks (evenly stepped, never skipped) */}
                {yFreqAxis.ticks.map((tick, idx) => {
                  const py = toPxYFreq(tick);
                  return (
                    <g key={`yf-${idx}`}>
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
                        {tick.toFixed(yFreqAxis.decimals)}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis ticks (evenly stepped, never skipped) */}
                {xAxis.ticks.map((tick, idx) => {
                  const px = toPxX(tick);
                  return (
                    <g key={`xf-${idx}`}>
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

                {/* Rest frequency f0 horizontal dashed line */}
                {f0Hz >= yFreqAxis.min && f0Hz <= yFreqAxis.max && (
                  <g>
                    <line
                      x1={padL}
                      y1={toPxYFreq(f0Hz)}
                      x2={padL + plotW}
                      y2={toPxYFreq(f0Hz)}
                      stroke="#f59e0b"
                      strokeWidth="1.4"
                      strokeDasharray="5 4"
                      opacity="0.8"
                    />
                    <text
                      x={padL + plotW - 6}
                      y={toPxYFreq(f0Hz) - 5}
                      textAnchor="end"
                      fill="#fbbf24"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      f₀ = {f0Hz.toFixed(0)} Hz
                    </text>
                  </g>
                )}

                {/* Fitted curves from student's own branch data */}
                {appFreqCurve && (
                  <path d={appFreqCurve} fill="none" stroke="#34d399" strokeWidth="2" opacity="0.85" />
                )}
                {recFreqCurve && (
                  <path d={recFreqCurve} fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.85" />
                )}

                {/* Scatter points */}
                {approaching.map((r) => (
                  <circle
                    key={r.id}
                    cx={toPxX(r.cartSpeedMs)}
                    cy={toPxYFreq(r.observedFreqHz)}
                    r="5.5"
                    fill="#34d399"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                ))}
                {receding.map((r) => (
                  <circle
                    key={r.id}
                    cx={toPxX(r.cartSpeedMs)}
                    cy={toPxYFreq(r.observedFreqHz)}
                    r="5.5"
                    fill="#38bdf8"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                ))}

                {/* Axis Titles */}
                <text x={padL + plotW / 2} y="295" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
                  Cart Speed v_s (m/s)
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
                  Observed Frequency f&apos; (Hz)
                </text>

                {readings.length === 0 && (
                  <text
                    x={padL + plotW / 2}
                    y={padT + plotH / 2 - 12}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="12"
                    fontFamily="monospace"
                  >
                    Record Doppler readings to plot f&apos; versus v_s
                  </text>
                )}
              </svg>
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-slate-400">
              Linearized plot of reciprocal frequency 1/f&apos; (µs) versus cart speed v_s (m/s). Approaching gives a downward straight line with slope −1/(f₀·v) and receding gives an upward straight line with slope +1/(f₀·v).
            </p>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 580 306"
                className="w-full max-w-[660px] mx-auto block"
                data-testid="du-graph-inv-svg"
                role="img"
                aria-label="Linearized graph of 1 over f prime in microseconds versus cart speed showing straight lines whose slope gives speed of sound"
              >
                <rect x="0" y="0" width="580" height="306" rx="8" fill="#0b1120" />

                {/* Y-axis ticks (evenly stepped, never skipped) */}
                {yInvAxis.ticks.map((tick, idx) => {
                  const py = toPxYInv(tick);
                  return (
                    <g key={`yi-${idx}`}>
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
                        {tick.toFixed(Math.max(2, yInvAxis.decimals))}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis ticks */}
                {xAxis.ticks.map((tick, idx) => {
                  const px = toPxX(tick);
                  return (
                    <g key={`xi-${idx}`}>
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

                {/* Rest period 1/f0 dashed reference line */}
                {restPeriodUs >= yInvAxis.min && restPeriodUs <= yInvAxis.max && (
                  <g>
                    <line
                      x1={padL}
                      y1={toPxYInv(restPeriodUs)}
                      x2={padL + plotW}
                      y2={toPxYInv(restPeriodUs)}
                      stroke="#f59e0b"
                      strokeWidth="1.4"
                      strokeDasharray="5 4"
                      opacity="0.8"
                    />
                    <text
                      x={padL + plotW - 6}
                      y={toPxYInv(restPeriodUs) - 5}
                      textAnchor="end"
                      fill="#fbbf24"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      1/f₀ = {restPeriodUs.toFixed(2)} µs
                    </text>
                  </g>
                )}

                {/* OLS Straight Lines for Approaching & Receding */}
                {appInvLine && (
                  <line
                    x1={appInvLine.x1}
                    y1={appInvLine.y1}
                    x2={appInvLine.x2}
                    y2={appInvLine.y2}
                    stroke="#34d399"
                    strokeWidth="2.1"
                  />
                )}
                {recInvLine && (
                  <line
                    x1={recInvLine.x1}
                    y1={recInvLine.y1}
                    x2={recInvLine.x2}
                    y2={recInvLine.y2}
                    stroke="#38bdf8"
                    strokeWidth="2.1"
                  />
                )}

                {/* Scatter points */}
                {approaching.map((r) => (
                  <circle
                    key={r.id}
                    cx={toPxX(r.cartSpeedMs)}
                    cy={toPxYInv(r.invFreqUs)}
                    r="5.5"
                    fill="#34d399"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                ))}
                {receding.map((r) => (
                  <circle
                    key={r.id}
                    cx={toPxX(r.cartSpeedMs)}
                    cy={toPxYInv(r.invFreqUs)}
                    r="5.5"
                    fill="#38bdf8"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                ))}

                {/* Axis Titles */}
                <text x={padL + plotW / 2} y="295" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
                  Cart Speed v_s (m/s)
                </text>
                <text
                  x="16"
                  y={padT + plotH / 2}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight="600"
                  transform={`rotate(-90 16 ${padT + plotH / 2})`}
                >
                  Reciprocal Frequency 1/f&apos; (µs)
                </text>

                {readings.length === 0 && (
                  <text
                    x={padL + plotW / 2}
                    y={padT + plotH / 2 - 12}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="12"
                    fontFamily="monospace"
                  >
                    Record Doppler readings to fit 1/f&apos; versus v_s straight lines
                  </text>
                )}
              </svg>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              Approaching ({summary.approachingCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              Receding ({summary.recedingCount})
            </span>
          </div>
          {summary.isUnlocked && summary.combinedSlopeUsPerMs !== null && summary.slopeSoundSpeedMs !== null ? (
            <span className="text-amber-300">
              |Slope| = {summary.combinedSlopeUsPerMs.toFixed(5)} µs/(m/s) ⇒ v = {summary.slopeSoundSpeedMs.toFixed(1)} m/s
            </span>
          ) : (
            <span className="text-slate-500">
              Record ≥2 points per branch to draw straight-line fits
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
