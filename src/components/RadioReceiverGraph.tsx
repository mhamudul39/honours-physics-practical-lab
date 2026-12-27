import React, { useMemo } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { ReceiverReading, ReceiverSummary } from '../utils/radioReceiver';

interface RadioReceiverGraphProps {
  readings: ReceiverReading[];
  summary: ReceiverSummary;
}

export const RadioReceiverGraph: React.FC<RadioReceiverGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 560;
  const height = 310;
  const padL = 64;
  const padR = 24;
  const padT = 24;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.signalFreqKhz - b.signalFreqKhz),
    [readings]
  );

  const xAxis = useMemo(() => {
    if (sorted.length === 0) {
      return buildAlignedAxis(940, 1080, 5);
    }
    const minF = sorted[0].signalFreqKhz;
    const maxF = sorted[sorted.length - 1].signalFreqKhz;
    const span = Math.max(20, maxF - minF);
    return buildAlignedAxis(minF - span * 0.1, maxF + span * 0.1, 5);
  }, [sorted]);

  const yAxis = useMemo(() => {
    if (sorted.length === 0) {
      return buildAlignedAxis(0, 900, 5, { clampMinZero: true });
    }
    const maxV = Math.max(...sorted.map((r) => r.audioOutputMv));
    return buildAlignedAxis(0, maxV * 1.12, 5, { clampMinZero: true });
  }, [sorted]);

  const toX = (val: number) =>
    padL + ((val - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (val: number) =>
    padT + plotH - ((val - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  // Connect strictly recorded points only (zero extrapolation past data)
  const curvePath = useMemo(() => {
    if (sorted.length < 2) return '';
    return sorted
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.signalFreqKhz).toFixed(1)} ${toY(r.audioOutputMv).toFixed(1)}`)
      .join(' ');
  }, [sorted, xAxis, yAxis]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Receiver Selectivity Curve: Output Voltage V_out vs Frequency f
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Physical relation: Q = f₀ / (f₂ − f₁) at 0.707 V_max
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          Demodulated audio output voltage V_out (mV) plotted against test station frequency f (kHz). The curve connects strictly across your recorded readings (no extrapolation). Peak f₀ and −3 dB bandwidth markers (f₁, f₂) appear once both skirts drop below 70.7% of peak.
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[640px] mx-auto h-auto block select-none bg-[#0b1120] rounded-lg border border-slate-800/80"
            role="img"
            aria-label="AM radio receiver selectivity graph plotting audio output voltage in millivolts versus test station frequency in kilohertz"
            data-testid="rx-graph-svg"
          >
            {/* Horizontal grid & Y ticks */}
            {yAxis.ticks.map((tick) => {
              const y = toY(tick);
              return (
                <g key={`yt-${tick}`}>
                  <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <line x1={padL - 4} y1={y} x2={padL} y2={y} stroke="#64748b" strokeWidth="1" />
                  <text x={padL - 8} y={y + 3.5} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid & X ticks */}
            {xAxis.ticks.map((tick) => {
              const x = toX(tick);
              return (
                <g key={`xt-${tick}`}>
                  <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 4} stroke="#64748b" strokeWidth="1" />
                  <text x={x} y={padT + plotH + 17} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={height - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
            >
              Test Station Frequency f (kHz)
            </text>
            <text
              x={16}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
              transform={`rotate(-90 16 ${padT + plotH / 2})`}
            >
              Audio Output Voltage V_out (mV)
            </text>

            {/* Peak & -3 dB Bandwidth Markers (only once unlocked) */}
            {summary.isUnlocked &&
              summary.measuredF0Khz !== null &&
              summary.peakVoltageMv !== null &&
              summary.cutoffVoltageMv !== null &&
              summary.lowerCutoffKhz !== null &&
              summary.upperCutoffKhz !== null &&
              summary.bandwidthKhz !== null && (
                <g data-testid="rx-cutoff-markers">
                  {/* Peak vertical drop line */}
                  <line
                    x1={toX(summary.measuredF0Khz)}
                    y1={toY(summary.peakVoltageMv)}
                    x2={toX(summary.measuredF0Khz)}
                    y2={padT + plotH}
                    stroke="#34d399"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  {/* -3 dB horizontal span between f1 and f2 */}
                  <line
                    x1={toX(summary.lowerCutoffKhz)}
                    y1={toY(summary.cutoffVoltageMv)}
                    x2={toX(summary.upperCutoffKhz)}
                    y2={toY(summary.cutoffVoltageMv)}
                    stroke="#f59e0b"
                    strokeWidth="1.8"
                    strokeDasharray="5 3"
                  />
                  <line
                    x1={toX(summary.lowerCutoffKhz)}
                    y1={toY(summary.cutoffVoltageMv)}
                    x2={toX(summary.lowerCutoffKhz)}
                    y2={padT + plotH}
                    stroke="#f59e0b"
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={toX(summary.upperCutoffKhz)}
                    y1={toY(summary.cutoffVoltageMv)}
                    x2={toX(summary.upperCutoffKhz)}
                    y2={padT + plotH}
                    stroke="#f59e0b"
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={toX(summary.lowerCutoffKhz)} cy={toY(summary.cutoffVoltageMv)} r="4" fill="#f59e0b" stroke="#0b1120" strokeWidth="1.2" />
                  <circle cx={toX(summary.upperCutoffKhz)} cy={toY(summary.cutoffVoltageMv)} r="4" fill="#f59e0b" stroke="#0b1120" strokeWidth="1.2" />
                </g>
              )}

            {/* Recorded selectivity curve (no extrapolation) */}
            {curvePath && (
              <path
                d={curvePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                data-testid="rx-selectivity-curve"
              />
            )}

            {/* Recorded Data Points */}
            {sorted.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.signalFreqKhz)}
                cy={toY(r.audioOutputMv)}
                r="4.3"
                fill={
                  summary.isUnlocked && summary.measuredF0Khz === r.signalFreqKhz
                    ? '#34d399'
                    : '#38bdf8'
                }
                stroke="#0b1120"
                strokeWidth="1.4"
              />
            ))}

            {/* Non-overlapping BW Callout Badge */}
            {summary.isUnlocked &&
              summary.measuredF0Khz !== null &&
              summary.cutoffVoltageMv !== null &&
              summary.bandwidthKhz !== null && (
                <g
                  transform={`translate(${Math.min(width - padR - 62, Math.max(padL + 62, toX(summary.measuredF0Khz) + 86))}, ${Math.max(padT + 18, toY(summary.cutoffVoltageMv) - 10)})`}
                >
                  <rect
                    x="-56"
                    y="-11"
                    width="112"
                    height="20"
                    rx="4"
                    fill="#0b1120"
                    fillOpacity="0.95"
                    stroke="#f59e0b"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    BW = {summary.bandwidthKhz.toFixed(1)} kHz
                  </text>
                </g>
              )}

            {sorted.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Record readings below, at, and above resonance to plot selectivity
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              Measured V_out (mV)
            </span>
            {summary.isUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-4 h-0.5 bg-amber-400 inline-block" />
                −3 dB Bandwidth (f₁, f₂)
              </span>
            )}
          </div>
          {summary.isUnlocked && summary.lowerCutoffKhz !== null && summary.upperCutoffKhz !== null && (
            <span className="text-amber-300" data-testid="rx-graph-bw">
              f₀ = {summary.measuredF0Khz?.toFixed(1)} kHz · f₁ = {summary.lowerCutoffKhz.toFixed(1)} · f₂ = {summary.upperCutoffKhz.toFixed(1)} kHz
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
