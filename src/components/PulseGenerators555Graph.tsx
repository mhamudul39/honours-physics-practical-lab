import React, { useMemo } from 'react';
import {
  PULSE_555_MODES,
  V_THRESH_HIGH,
  V_THRESH_LOW,
  samplePulse555Waveforms,
  type Pulse555Reading,
  type Pulse555Summary,
} from '../utils/pulseGenerators555';

export interface PulseGenerators555GraphProps {
  readings: Pulse555Reading[];
  summary: Pulse555Summary;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
}

export const PulseGenerators555Graph: React.FC<PulseGenerators555GraphProps> = ({
  readings,
  summary,
  selectedIndex,
  onSelectIndex,
}) => {
  const width = 760;
  const height = 416;
  const pad = { top: 46, right: 86, bottom: 68, left: 68 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const safeIdx = readings.length > 0 ? Math.min(selectedIndex, readings.length - 1) : -1;
  const activeReading = safeIdx >= 0 ? readings[safeIdx] : null;
  const recordedMode = summary.recordedSetup.mode;

  const yTicks = [0, 1, 2, 3, 4, 5, 6];
  const yMax = 6;

  const { samples, totalTimeMs, xTicks, xSubLabels } = useMemo(() => {
    if (!activeReading) {
      return {
        samples: [],
        totalTimeMs: 4,
        xTicks: [0, 1, 2, 3, 4],
        xSubLabels: ['0', '0.5T', 'T', '1.5T', '2T'],
      };
    }
    const wave = samplePulse555Waveforms(activeReading, 44);
    const unit = activeReading.mode === 'astable' ? activeReading.measuredPeriodMs : activeReading.measuredPulseWidthMs;
    return {
      samples: wave.samples,
      totalTimeMs: wave.totalTimeMs,
      xTicks: [0, 0.5 * unit, unit, 1.5 * unit, 2 * unit],
      xSubLabels:
        activeReading.mode === 'astable'
          ? ['0', '0.5T', 'T', '1.5T', '2T']
          : ['0', '0.5T_W', 'T_W', '1.5T_W', '2T_W'],
    };
  }, [activeReading]);

  const insetX = 16;
  const usableW = plotW - insetX * 2;
  const toX = (tMs: number) => pad.left + insetX + (tMs / Math.max(0.001, totalTimeMs)) * usableW;
  const toY = (v: number) => pad.top + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

  const outPolyline = useMemo(
    () => samples.map((s) => `${toX(s.timeMs).toFixed(1)},${toY(s.vout).toFixed(1)}`).join(' '),
    [samples, totalTimeMs]
  );

  const capPolyline = useMemo(
    () => samples.map((s) => `${toX(s.timeMs).toFixed(1)},${toY(s.vcap).toFixed(1)}`).join(' '),
    [samples, totalTimeMs]
  );

  const trigPolyline = useMemo(() => {
    if (!activeReading || activeReading.mode !== 'monostable') return '';
    return samples.map((s) => `${toX(s.timeMs).toFixed(1)},${toY(s.vtrig).toFixed(1)}`).join(' ');
  }, [samples, totalTimeMs, activeReading]);

  const xDecimals = totalTimeMs < 2 ? 2 : 1;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: Output Waveform &amp; Capacitor Timing Diagram
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {activeReading
            ? activeReading.mode === 'astable'
              ? `Reading #${safeIdx + 1} · f = ${activeReading.measuredFreqHz.toFixed(1)} Hz · T = ${activeReading.measuredPeriodMs.toFixed(3)} ms · Duty ${activeReading.measuredDutyPct.toFixed(1)}%`
              : `Reading #${safeIdx + 1} · One-Shot Pulse Width T_W = ${activeReading.measuredPulseWidthMs.toFixed(3)} ms`
            : PULSE_555_MODES[recordedMode].shortLabel}
        </span>
      </div>

      {/* Selector pills for comparing recorded readings */}
      {readings.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select recorded IC 555 timing waveform">
          <span className="text-xs font-mono text-slate-400">Inspect Reading:</span>
          {readings.map((r, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectIndex(idx)}
                data-testid={`p555-graph-select-${idx}`}
                className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                #{idx + 1}{' '}
                {r.mode === 'astable'
                  ? `(${r.measuredFreqHz.toFixed(0)} Hz)`
                  : `(${r.measuredPulseWidthMs.toFixed(2)} ms)`}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="p555-graph-svg"
          role="img"
          aria-label="IC 555 output pin 3 timing waveform and capacitor voltage ramp plotted against time"
        >
          {/* Vertical grid lines */}
          {xTicks.map((t, idx) => (
            <line
              key={`xg-${idx}`}
              x1={toX(t)}
              y1={pad.top}
              x2={toX(t)}
              y2={pad.top + plotH}
              stroke="#1e293b"
              strokeWidth="1"
            />
          ))}

          {/* Horizontal grid lines */}
          {yTicks.map((v) => (
            <line
              key={`yg-${v}`}
              x1={pad.left}
              y1={toY(v)}
              x2={pad.left + plotW}
              y2={toY(v)}
              stroke="#1e293b"
              strokeWidth="1"
            />
          ))}

          {/* Comparator thresholds (1/3 Vcc & 2/3 Vcc) with right-margin labels outside plot */}
          <line
            x1={pad.left}
            y1={toY(V_THRESH_HIGH)}
            x2={pad.left + plotW}
            y2={toY(V_THRESH_HIGH)}
            stroke="#a78bfa"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <text
            x={pad.left + plotW + 8}
            y={toY(V_THRESH_HIGH) + 4}
            fill="#c4b5fd"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            2/3 Vcc
          </text>

          <line
            x1={pad.left}
            y1={toY(V_THRESH_LOW)}
            x2={pad.left + plotW}
            y2={toY(V_THRESH_LOW)}
            stroke="#a78bfa"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <text
            x={pad.left + plotW + 8}
            y={toY(V_THRESH_LOW) + 4}
            fill="#c4b5fd"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            1/3 Vcc
          </text>

          {/* Axes */}
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />

          {/* Y axis ticks (0..6 V, zero skipped ticks) */}
          {yTicks.map((v) => (
            <text
              key={`yt-${v}`}
              x={pad.left - 10}
              y={toY(v) + 4}
              textAnchor="end"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
            >
              {v} V
            </text>
          ))}

          {/* X axis ticks (uniform decimals, zero skipped ticks) */}
          {xTicks.map((t, idx) => (
            <g key={`xt-${idx}`}>
              <text
                x={toX(t)}
                y={pad.top + plotH + 20}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {t.toFixed(xDecimals)}
              </text>
              <text
                x={toX(t)}
                y={pad.top + plotH + 34}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9.5"
                fontFamily="monospace"
              >
                {xSubLabels[idx]}
              </text>
            </g>
          ))}

          {/* Monostable Trigger trace (cyan dotted) */}
          {trigPolyline && (
            <polyline
              points={trigPolyline}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.8"
              strokeDasharray="3 3"
              data-testid="p555-trig-wave"
            />
          )}

          {/* Capacitor Voltage V_C(t) (amber dashed) */}
          {activeReading && capPolyline && (
            <polyline
              points={capPolyline}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.3"
              strokeDasharray="6 3"
              data-testid="p555-cap-wave"
            />
          )}

          {/* Output Waveform V_out(t) Pin 3 (emerald solid) */}
          {activeReading && outPolyline && (
            <polyline
              points={outPolyline}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              data-testid="p555-out-wave"
            />
          )}

          {/* Legend in top header area */}
          {activeReading && (
            <g data-testid="p555-legend">
              <line x1={pad.left} y1="18" x2={pad.left + 24} y2="18" stroke="#10b981" strokeWidth="3" />
              <text x={pad.left + 30} y="22" fill="#6ee7b7" fontSize="11" fontFamily="monospace">
                Pin 3 V_out(t)
              </text>

              <line x1={pad.left + 150} y1="18" x2={pad.left + 174} y2="18" stroke="#fbbf24" strokeWidth="2.3" strokeDasharray="5 3" />
              <text x={pad.left + 180} y="22" fill="#fde68a" fontSize="11" fontFamily="monospace">
                Capacitor V_C(t)
              </text>

              {activeReading.mode === 'monostable' && (
                <>
                  <line x1={pad.left + 314} y1="18" x2={pad.left + 338} y2="18" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 3" />
                  <text x={pad.left + 344} y="22" fill="#bae6fd" fontSize="11" fontFamily="monospace">
                    Pin 2 Trigger
                  </text>
                </>
              )}

              <text
                x={pad.left + plotW}
                y="22"
                textAnchor="end"
                fill="#cbd5e1"
                fontSize="10.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {activeReading.mode === 'astable'
                  ? `t_H=${activeReading.measuredPulseWidthMs.toFixed(2)}ms · t_L=${activeReading.tLowMs.toFixed(2)}ms`
                  : `T_W=${activeReading.measuredPulseWidthMs.toFixed(3)}ms`}
              </text>
            </g>
          )}

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {activeReading?.mode === 'monostable'
              ? 'Time t (ms) — One-Shot Window [0, 2T_W]'
              : 'Time t (ms) — Two Complete Cycles [0, 2T]'}
          </text>
          <text
            x={18}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
          >
            Voltage (V)
          </text>

          {/* Empty state */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2 - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="13"
              fontFamily="monospace"
            >
              Switch +5 V Power ON and record ≥ 3 distinct RC timings to plot Output Waveforms
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
