import React, { useMemo } from 'react';
import { LineChart } from 'lucide-react';
import { AfReading, AfSummary, formatAfFrequency } from '../utils/afAmplifier';
import { buildAlignedAxis } from '../utils/graphAxis';

interface AfAmplifierGraphProps {
  readings: AfReading[];
  summary: AfSummary;
}

const DECADE_LABELS: Record<number, string> = {
  1: '10 Hz',
  2: '100 Hz',
  3: '1 kHz',
  4: '10 kHz',
  5: '100 kHz',
  6: '1 MHz',
};

export const AfAmplifierGraph: React.FC<AfAmplifierGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 560;
  const height = 310;
  const padL = 62;
  const padR = 24;
  const padT = 24;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz),
    [readings]
  );

  // Decade-aligned log10(f) X axis containing all recorded points
  const { minExp, maxExp, xTicks } = useMemo(() => {
    if (sorted.length === 0) {
      return { minExp: 1, maxExp: 6, xTicks: [1, 2, 3, 4, 5, 6] };
    }
    const minLog = Math.log10(sorted[0].frequencyHz);
    const maxLog = Math.log10(sorted[sorted.length - 1].frequencyHz);
    let lo = Math.max(1, Math.floor(minLog));
    let hi = Math.min(6, Math.ceil(maxLog));
    if (hi <= lo) {
      hi = Math.min(6, lo + 1);
    }
    const ticks: number[] = [];
    for (let e = lo; e <= hi; e++) {
      ticks.push(e);
    }
    return { minExp: lo, maxExp: hi, xTicks: ticks };
  }, [sorted]);

  // Auto-scaled Gain (dB) Y axis with strictly equal non-skipping ticks
  const yAxis = useMemo(() => {
    if (sorted.length === 0) {
      return buildAlignedAxis(0, 40, 5, { clampMinZero: true });
    }
    const minG = Math.min(...sorted.map((r) => r.gainDb));
    const maxG = Math.max(...sorted.map((r) => r.gainDb));
    const lowBound = Math.max(0, Math.floor((minG - 3) / 5) * 5);
    const highBound = Math.max(lowBound + 10, maxG + 3);
    return buildAlignedAxis(lowBound, highBound, 5, { clampMinZero: true });
  }, [sorted]);

  const toX = (freqHz: number) => {
    const exp = Math.log10(Math.max(10, freqHz));
    return padL + ((exp - minExp) / Math.max(1, maxExp - minExp)) * plotW;
  };

  const toY = (gainDb: number) =>
    padT + plotH - ((gainDb - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  // Connect strictly recorded points only (zero extrapolation past min/max f)
  const curvePath = useMemo(() => {
    if (sorted.length < 2) return '';
    return sorted
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.frequencyHz).toFixed(1)} ${toY(r.gainDb).toFixed(1)}`)
      .join(' ');
  }, [sorted, minExp, maxExp, yAxis]);

  const minRecordedX = sorted.length > 0 ? toX(sorted[0].frequencyHz) : padL;
  const maxRecordedX = sorted.length > 0 ? toX(sorted[sorted.length - 1].frequencyHz) : padL + plotW;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — Frequency Response: Gain (dB) vs log f
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Physical relation: Gain (dB) = 20 log₁₀(V_out / V_in)
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          Voltage gain in decibels plotted against logarithmic frequency f. The response curve connects strictly across your recorded frequencies (no extrapolation). Midband gain and −3 dB cutoff markers (f_L, f_H) appear once both roll-off knees are measured.
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[640px] mx-auto h-auto block select-none bg-[#0b1120] rounded-lg border border-slate-800/80"
            role="img"
            aria-label="Semi-logarithmic frequency response graph showing amplifier gain in decibels versus log frequency"
            data-testid="af-graph-svg"
          >
            {/* Horizontal grid & Y ticks */}
            {yAxis.ticks.map((tick) => {
              const y = toY(tick);
              return (
                <g key={`yt-${tick}`}>
                  <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <line x1={padL - 4} y1={y} x2={padL} y2={y} stroke="#64748b" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Vertical decade grid & X ticks */}
            {xTicks.map((exp) => {
              const x = padL + ((exp - minExp) / Math.max(1, maxExp - minExp)) * plotW;
              return (
                <g key={`xt-${exp}`}>
                  <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 4} stroke="#64748b" strokeWidth="1" />
                  <text
                    x={x}
                    y={padT + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {DECADE_LABELS[exp] ?? `10^${exp}`}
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
              Input Frequency f (log scale)
            </text>
            <text
              x={18}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              Voltage Gain (dB)
            </text>

            {/* Midband & -3 dB Cutoff Markers (only when unlocked, strictly inside recorded range) */}
            {summary.isUnlocked &&
              summary.midbandGainDb !== null &&
              summary.cutoffLevelDb !== null &&
              summary.lowerCutoffHz !== null &&
              summary.upperCutoffHz !== null && (
                <g data-testid="af-cutoff-markers">
                  {/* Midband level line across recorded span */}
                  <line
                    x1={minRecordedX}
                    y1={toY(summary.midbandGainDb)}
                    x2={maxRecordedX}
                    y2={toY(summary.midbandGainDb)}
                    stroke="#34d399"
                    strokeWidth="1.1"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                  {/* -3 dB level line between f_L and f_H */}
                  <line
                    x1={toX(summary.lowerCutoffHz)}
                    y1={toY(summary.cutoffLevelDb)}
                    x2={toX(summary.upperCutoffHz)}
                    y2={toY(summary.cutoffLevelDb)}
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="5 3"
                  />
                  {/* Vertical drop lines for f_L and f_H */}
                  <line
                    x1={toX(summary.lowerCutoffHz)}
                    y1={toY(summary.cutoffLevelDb)}
                    x2={toX(summary.lowerCutoffHz)}
                    y2={padT + plotH}
                    stroke="#f59e0b"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={toX(summary.upperCutoffHz)}
                    y1={toY(summary.cutoffLevelDb)}
                    x2={toX(summary.upperCutoffHz)}
                    y2={padT + plotH}
                    stroke="#f59e0b"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={toX(summary.lowerCutoffHz)}
                    cy={toY(summary.cutoffLevelDb)}
                    r="4"
                    fill="#f59e0b"
                    stroke="#0b1120"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx={toX(summary.upperCutoffHz)}
                    cy={toY(summary.cutoffLevelDb)}
                    r="4"
                    fill="#f59e0b"
                    stroke="#0b1120"
                    strokeWidth="1.2"
                  />
                  <text
                    x={(toX(summary.lowerCutoffHz) + toX(summary.upperCutoffHz)) / 2}
                    y={toY(summary.cutoffLevelDb) + 14}
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    −3 dB BW = {formatAfFrequency(summary.bandwidthHz ?? 0)}
                  </text>
                </g>
              )}

            {/* Measured frequency response curve (strictly between recorded points) */}
            {curvePath && (
              <path
                d={curvePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                data-testid="af-response-curve"
              />
            )}

            {/* Recorded Data Points */}
            {sorted.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.frequencyHz)}
                cy={toY(r.gainDb)}
                r="4.2"
                fill="#38bdf8"
                stroke="#0b1120"
                strokeWidth="1.4"
              />
            ))}

            {sorted.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Record readings across low, midband, and high frequencies to plot response
              </text>
            )}
          </svg>
        </div>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              Measured Gain (dB)
            </span>
            {summary.isUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-4 h-0.5 bg-amber-400 inline-block" />
                −3 dB Cutoff Points (f_L, f_H)
              </span>
            )}
          </div>
          {summary.isUnlocked && summary.lowerCutoffHz !== null && summary.upperCutoffHz !== null && (
            <span className="text-amber-300" data-testid="af-graph-bw">
              f_L = {formatAfFrequency(summary.lowerCutoffHz)} · f_H = {formatAfFrequency(summary.upperCutoffHz)}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
