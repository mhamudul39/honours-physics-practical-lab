import React, { useMemo } from 'react';
import {
  OP_AMP_STAGES,
  RC_WAVE_MODES,
  sampleRCWaveforms,
  type RCWaveReading,
  type RCWaveSummary,
} from '../utils/rcWaveShaping';

export interface RCWaveShapingGraphProps {
  readings: RCWaveReading[];
  summary: RCWaveSummary;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
}

function niceVoltageMax(maxV: number): { max: number; ticks: number[] } {
  const hi = Math.max(1, maxV * 1.15);
  const candidates = [1, 2, 4, 6, 8, 10, 12, 14];
  const chosen = candidates.find((c) => c >= hi) ?? Math.ceil(hi / 2) * 2;
  const step = chosen / 2;
  return {
    max: chosen,
    ticks: [-chosen, -step, 0, step, chosen],
  };
}

export const RCWaveShapingGraph: React.FC<RCWaveShapingGraphProps> = ({
  readings,
  summary,
  selectedIndex,
  onSelectIndex,
}) => {
  const width = 760;
  const height = 414;
  const pad = { top: 46, right: 32, bottom: 68, left: 74 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const safeIdx = readings.length > 0 ? Math.min(selectedIndex, readings.length - 1) : -1;
  const activeReading = safeIdx >= 0 ? readings[safeIdx] : null;

  const { samples, yScale, totalTimeMs, xTicks } = useMemo(() => {
    if (!activeReading) {
      return {
        samples: [],
        yScale: niceVoltageMax(6),
        totalTimeMs: 2,
        xTicks: [0, 0.5, 1.0, 1.5, 2.0],
      };
    }
    const pts = sampleRCWaveforms(activeReading, 140);
    const peakV = Math.max(
      activeReading.inputAmpV,
      activeReading.measuredOutAmpV,
      activeReading.theoreticalOutAmpV,
      1
    );
    const totalT = 2 * activeReading.periodMs;
    return {
      samples: pts,
      yScale: niceVoltageMax(peakV),
      totalTimeMs: totalT,
      xTicks: [0, 0.5, 1.0, 1.5, 2.0].map((m) => m * activeReading.periodMs),
    };
  }, [activeReading]);

  const insetX = 16;
  const usableW = plotW - insetX * 2;
  const toX = (tMs: number) => pad.left + insetX + (tMs / Math.max(0.001, totalTimeMs)) * usableW;
  const toY = (v: number) =>
    pad.top + plotH / 2 - (v / yScale.max) * (plotH / 2);

  const vinPolyline = useMemo(
    () =>
      samples
        .map((s) => `${toX(s.timeMs).toFixed(1)},${toY(s.vin).toFixed(1)}`)
        .join(' '),
    [samples, totalTimeMs, yScale.max]
  );

  const voutPolyline = useMemo(
    () =>
      samples
        .map((s) => `${toX(s.timeMs).toFixed(1)},${toY(s.vout).toFixed(1)}`)
        .join(' '),
    [samples, totalTimeMs, yScale.max]
  );

  const modeSpec = RC_WAVE_MODES[summary.recordedSetup.mode];
  const stageSpec = OP_AMP_STAGES[summary.recordedSetup.opAmpStage];

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: Input Square Wave &amp; Shaped Output Waveform
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {activeReading
            ? `Reading #${safeIdx + 1} · τ/T = ${activeReading.tauOverT.toFixed(3)} · ${activeReading.regimeLabel}`
            : `${modeSpec.shortLabel} · ${stageSpec.shortLabel}`}
        </span>
      </div>

      {/* Selector pills to inspect any recorded reading's waveforms */}
      {readings.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select recorded reading waveform">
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
                data-testid={`rcws-graph-select-${idx}`}
                className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                #{idx + 1} (τ/T={r.tauOverT.toFixed(2)})
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="rcws-graph-svg"
          role="img"
          aria-label="Input square wave and RC op-amp shaped output waveform plotted over two complete periods"
        >
          {/* Vertical grid lines (0, 0.5T, T, 1.5T, 2T) */}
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
          {yScale.ticks.map((v) => (
            <line
              key={`yg-${v}`}
              x1={pad.left}
              y1={toY(v)}
              x2={pad.left + plotW}
              y2={toY(v)}
              stroke={v === 0 ? '#475569' : '#1e293b'}
              strokeWidth={v === 0 ? '1.3' : '1'}
              strokeDasharray={v === 0 ? '4 4' : undefined}
            />
          ))}

          {/* Axes frame */}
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

          {/* Y axis voltage ticks (zero skipped ticks) */}
          {yScale.ticks.map((v) => (
            <text
              key={`yt-${v}`}
              x={pad.left - 10}
              y={toY(v) + 4}
              textAnchor="end"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
            >
              {v > 0 ? `+${v}` : `${v}`}
            </text>
          ))}

          {/* X axis time ticks in ms (0 to 2T, zero skipped ticks) */}
          {xTicks.map((t, idx) => {
            const xDecimals = totalTimeMs < 2 ? 2 : 1;
            return (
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
                  {['0', '0.5T', 'T', '1.5T', '2T'][idx]}
                </text>
              </g>
            );
          })}

          {/* Input Square Wave V_in(t) */}
          {activeReading && vinPolyline && (
            <polyline
              points={vinPolyline}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.1"
              strokeDasharray="6 4"
              data-testid="rcws-vin-wave"
            />
          )}

          {/* Shaped Output Waveform V_out(t) */}
          {activeReading && voutPolyline && (
            <polyline
              points={voutPolyline}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              data-testid="rcws-vout-wave"
            />
          )}

          {/* Top legend outside plot area (never overlaps waveform traces) */}
          {activeReading && (
            <g data-testid="rcws-legend">
              <line
                x1={pad.left}
                y1="18"
                x2={pad.left + 26}
                y2="18"
                stroke="#38bdf8"
                strokeWidth="2.2"
                strokeDasharray="5 3"
              />
              <text x={pad.left + 32} y="22" fill="#bae6fd" fontSize="11" fontFamily="monospace">
                V_in Square (±{activeReading.inputAmpV.toFixed(1)} V)
              </text>

              <line
                x1={pad.left + 214}
                y1="18"
                x2={pad.left + 240}
                y2="18"
                stroke="#10b981"
                strokeWidth="3"
              />
              <text x={pad.left + 246} y="22" fill="#6ee7b7" fontSize="11" fontFamily="monospace">
                V_out Shaped (±{activeReading.measuredOutAmpV.toFixed(2)} V)
              </text>

              <text
                x={pad.left + plotW}
                y="22"
                textAnchor="end"
                fill="#fde68a"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                τ={activeReading.tauMs.toFixed(3)}ms · T={activeReading.periodMs.toFixed(2)}ms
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
            Time t (ms) — Two Complete Cycles [0, 2T]
          </text>
          <text
            x={20}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
          >
            Voltage (V)
          </text>

          {/* Empty state before any reading is recorded */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2 - 12}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="13"
              fontFamily="monospace"
            >
              Switch Power ON and record ≥ 3 distinct readings to plot Input &amp; Output Waveforms
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
