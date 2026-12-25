import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  AMP_NOMINAL_FH_HZ,
  AMP_NOMINAL_FL_HZ,
  AMP_NOMINAL_MIDBAND_GAIN,
  AmplifierReading,
  AmplifierSummary,
  MIN_AMP_FREQUENCIES,
  formatFrequency,
  sampleAmplifierCurve,
} from '../utils/transistorAmplifier';

interface TransistorAmplifierGraphSectionProps {
  readings: AmplifierReading[];
  summary: AmplifierSummary;
}

const DECADE_TICKS = [
  { log: 1, label: '10 Hz' },
  { log: 2, label: '100 Hz' },
  { log: 3, label: '1 kHz' },
  { log: 4, label: '10 kHz' },
  { log: 5, label: '100 kHz' },
  { log: 6, label: '1 MHz' },
];

export const TransistorAmplifierGraphSection: React.FC<
  TransistorAmplifierGraphSectionProps
> = ({ readings, summary }) => {
  const W = 680;
  const H = 360;
  const PAD = { top: 28, right: 26, bottom: 56, left: 68 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz),
    [readings]
  );

  const yAxis = useMemo(() => {
    const vals = sorted.map((r) => r.gainAv);
    const maxVal = Math.max(90, ...vals, summary.midbandGainAv ?? 0);
    return buildAlignedAxis(0, maxVal, 5, { clampMinZero: true });
  }, [sorted, summary.midbandGainAv]);

  const toX = (logF: number) => PAD.left + ((logF - 1) / (6 - 1)) * plotW;
  const toY = (gain: number) =>
    PAD.top + plotH - ((gain - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const fittedCurve = useMemo(() => {
    if (!summary.unlocked || !summary.midbandGainAv) return [];
    const fL = summary.lowerCutoffHz ?? AMP_NOMINAL_FL_HZ;
    const fH = summary.upperCutoffHz ?? AMP_NOMINAL_FH_HZ;
    return sampleAmplifierCurve(summary.midbandGainAv, fL, fH, 90);
  }, [summary]);

  const curvePoints = fittedCurve
    .map((p) => `${toX(p.logFreq).toFixed(1)},${toY(p.gainAv).toFixed(1)}`)
    .join(' ');

  const chordPoints = sorted
    .map((r) => `${toX(Math.log10(r.frequencyHz)).toFixed(1)},${toY(r.gainAv).toFixed(1)}`)
    .join(' ');

  const cutoffY =
    summary.unlocked && summary.cutoffLevelAv !== null ? toY(summary.cutoffLevelAv) : null;
  const flX =
    summary.unlocked && summary.lowerCutoffHz !== null
      ? toX(Math.log10(Math.max(10, summary.lowerCutoffHz)))
      : null;
  const fhX =
    summary.unlocked && summary.upperCutoffHz !== null
      ? toX(Math.log10(Math.min(1_000_000, summary.upperCutoffHz)))
      : null;

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Frequency Response Graph (Gain A_v vs Frequency)
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked
            ? `Bandwidth unlocked (${summary.distinctFrequencyCount} frequencies)`
            : `Record ${Math.max(0, MIN_AMP_FREQUENCIES - summary.distinctFrequencyCount)} more distinct frequencies to unlock −3 dB curve`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Frequency response graph plotting voltage gain A_v versus frequency on a logarithmic scale with -3 dB bandwidth"
          data-testid="amp-graph-svg"
        >
          <rect width={W} height={H} rx="8" fill="#0b1120" />

          {/* Vertical Decade Gridlines & Non-Skipping Decade Ticks */}
          {DECADE_TICKS.map((t) => {
            const x = toX(t.log);
            return (
              <g key={`x-${t.log}`}>
                <line x1={x} y1={PAD.top} x2={x} y2={PAD.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={x}
                  y={PAD.top + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="amp-x-tick"
                  data-log-value={t.log}
                >
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* Horizontal Equal-Step Y Gridlines */}
          {yAxis.ticks.map((tick) => {
            const y = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line x1={PAD.left} y1={y} x2={PAD.left + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="amp-y-tick"
                >
                  {tick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left + plotW} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />

          {/* Axis Labels */}
          <text
            x={PAD.left + plotW / 2}
            y={H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Frequency f (Logarithmic Scale)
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
            data-testid="amp-y-axis-label"
          >
            Voltage Gain A_v = V_out / V_in
          </text>

          {/* -3 dB Bandwidth Shading & Cutoff Markers (ONLY after >= 5 distinct frequencies) */}
          {summary.unlocked && cutoffY !== null && flX !== null && fhX !== null && (
            <g data-testid="amp-bandwidth-overlay">
              <rect
                x={flX}
                y={cutoffY}
                width={Math.max(4, fhX - flX)}
                height={PAD.top + plotH - cutoffY}
                fill="#10b981"
                fillOpacity="0.09"
              />
              <line
                x1={PAD.left}
                y1={cutoffY}
                x2={PAD.left + plotW}
                y2={cutoffY}
                stroke="#f59e0b"
                strokeWidth="1.6"
                strokeDasharray="6 4"
              />
              <text
                x={PAD.left + 8}
                y={cutoffY - 6}
                fill="#fbbf24"
                fontSize="11.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                −3 dB level ({summary.cutoffLevelAv?.toFixed(1)})
              </text>

              {/* f_L vertical drop */}
              <line x1={flX} y1={cutoffY} x2={flX} y2={PAD.top + plotH} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx={flX} cy={cutoffY} r="4.5" fill="#fbbf24" stroke="#0b1120" strokeWidth="1.4" />
              <text x={flX + 6} y={PAD.top + plotH - 10} fill="#fde68a" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                f_L={formatFrequency(summary.lowerCutoffHz!)}
              </text>

              {/* f_H vertical drop */}
              <line x1={fhX} y1={cutoffY} x2={fhX} y2={PAD.top + plotH} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx={fhX} cy={cutoffY} r="4.5" fill="#fbbf24" stroke="#0b1120" strokeWidth="1.4" />
              <text x={fhX - 6} y={PAD.top + plotH - 10} textAnchor="end" fill="#fde68a" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                f_H={formatFrequency(summary.upperCutoffHz!)}
              </text>

              {/* Bandwidth span arrow */}
              <line x1={flX} y1={cutoffY + 18} x2={fhX} y2={cutoffY + 18} stroke="#34d399" strokeWidth="1.6" />
              <text
                x={(flX + fhX) / 2}
                y={cutoffY + 34}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="11.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                BW ≈ {formatFrequency(summary.bandwidthHz ?? 0)}
              </text>
            </g>
          )}

          {/* Smooth Frequency Response Curve ONLY after unlock */}
          {summary.unlocked && curvePoints && (
            <polyline
              points={curvePoints}
              fill="none"
              stroke="#34d399"
              strokeWidth="2.4"
              data-testid="amp-response-curve"
            />
          )}

          {/* Dashed connecting line only before unlock */}
          {!summary.unlocked && sorted.length >= 2 && (
            <polyline
              points={chordPoints}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="5 3"
              strokeOpacity="0.85"
            />
          )}

          {/* Recorded Data Points */}
          {sorted.map((r) => (
            <circle
              key={`pt-${r.id}`}
              cx={toX(Math.log10(r.frequencyHz))}
              cy={toY(r.gainAv)}
              r="5"
              fill="#38bdf8"
              stroke="#0b1120"
              strokeWidth="1.6"
              data-testid="amp-graph-point"
            />
          ))}

          {readings.length === 0 && (
            <text
              x={PAD.left + plotW / 2}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch DC Power ON &amp; record gain across ≥ {MIN_AMP_FREQUENCIES} frequencies
            </text>
          )}
        </svg>
        <p className="text-xs text-slate-400">
          Nominal midband gain A_mid = {AMP_NOMINAL_MIDBAND_GAIN.toFixed(0)} · Record low-frequency (≤ 120 Hz), midband (1–10 kHz), and high-frequency (≥ 120 kHz) points to map the full −3 dB bandwidth.
        </p>
      </div>
    </section>
  );
};
