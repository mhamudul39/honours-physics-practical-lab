import React, { useMemo } from 'react';
import { Activity, Waves } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  OPAMP_INTDIFF_MODES,
  OPAMP_WAVEFORMS,
  OpAmpIntDiffLiveState,
  OpAmpIntDiffSummary,
  sampleIntDiffWaveforms,
} from '../utils/opAmpIntDiff';

interface OpAmpIntDiffGraphProps {
  live: OpAmpIntDiffLiveState;
  summary: OpAmpIntDiffSummary;
}

export const OpAmpIntDiffGraph: React.FC<OpAmpIntDiffGraphProps> = ({ live, summary }) => {
  // 1. Live Dual-Channel Input & Output Waveforms Together (2 cycles)
  const W1 = 620;
  const H1 = 286;
  const pad1 = { top: 42, right: 24, bottom: 48, left: 74 };
  const plotW1 = W1 - pad1.left - pad1.right;
  const plotH1 = H1 - pad1.top - pad1.bottom;

  const { waveXAxis, waveYAxis, vinWavePath, voutWavePath } = useMemo(() => {
    const xAx = buildAlignedAxis(0, 2, 4, { clampMinZero: true, fixedStep: 0.5 });
    const peakV = live.powerOn
      ? Math.max(live.vInPeak, live.vOutPeak, 1.0)
      : Math.max(live.vInPeak, 1.0);
    // Build symmetric positive axis step and mirror across 0 so 0 V sits cleanly in center
    const posAx = buildAlignedAxis(0, peakV * 1.12, 3, { clampMinZero: true });
    const halfMax = posAx.max;
    const yStep = posAx.step;
    const yTicks: number[] = [];
    for (let v = -halfMax; v <= halfMax + yStep * 0.01; v += yStep) {
      yTicks.push(Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(posAx.decimals)));
    }
    const yAx = {
      min: -halfMax,
      max: halfMax,
      step: yStep,
      ticks: yTicks,
      decimals: posAx.decimals,
    };

    const toX = (c: number) => pad1.left + (c / 2) * plotW1;
    const toY = (v: number) =>
      pad1.top + plotH1 - ((v - yAx.min) / Math.max(1e-9, yAx.max - yAx.min)) * plotH1;

    const samples = sampleIntDiffWaveforms(live, 2, 96);
    const inPts: string[] = [];
    const outPts: string[] = [];
    for (let i = 0; i < samples.length; i++) {
      const px = toX(samples[i].cyclePos);
      const pyIn = Math.max(pad1.top, Math.min(pad1.top + plotH1, toY(samples[i].vIn)));
      const pyOut = Math.max(pad1.top, Math.min(pad1.top + plotH1, toY(samples[i].vOut)));
      inPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${pyIn.toFixed(1)}`);
      outPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${pyOut.toFixed(1)}`);
    }

    return {
      waveXAxis: xAx,
      waveYAxis: yAx,
      vinWavePath: inPts.join(' '),
      voutWavePath: outPts.join(' '),
    };
  }, [live, plotW1, plotH1, pad1.left, pad1.top]);

  // 2. Recorded Output Amplitude V_out (V) vs Input Frequency f (Hz)
  const W2 = 620;
  const H2 = 310;
  const pad2 = { top: 34, right: 26, bottom: 52, left: 74 };
  const plotW2 = W2 - pad2.left - pad2.right;
  const plotH2 = H2 - pad2.top - pad2.bottom;

  const { freqXAxis, ampYAxis } = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        freqXAxis: buildAlignedAxis(0, 5000, 5, { clampMinZero: true }),
        ampYAxis: buildAlignedAxis(0, 6, 6, { clampMinZero: true }),
      };
    }
    const fs = pts.map((r) => r.freqHz);
    const vs = pts.map((r) => r.vOutPeak);
    const minF = Math.min(...fs);
    const maxF = Math.max(...fs);
    const minV = Math.min(...vs);
    const maxV = Math.max(...vs);

    return {
      freqXAxis: buildAlignedAxis(minF, Math.max(maxF, minF + 500), 5, {
        clampMinZero: true,
      }),
      ampYAxis: buildAlignedAxis(minV, Math.max(maxV, minV + 0.5), 5, {
        clampMinZero: true,
      }),
    };
  }, [summary.sortedReadings]);

  const toFx = (f: number) =>
    pad2.left + ((f - freqXAxis.min) / Math.max(1e-9, freqXAxis.max - freqXAxis.min)) * plotW2;
  const toVy = (v: number) =>
    pad2.top + plotH2 - ((v - ampYAxis.min) / Math.max(1e-9, ampYAxis.max - ampYAxis.min)) * plotH2;

  // Group connecting paths strictly by (mode, waveform) sorted by frequency (no extrapolation!)
  const seriesPaths = useMemo(() => {
    const groups = new Map<string, { color: string; pts: Array<{ f: number; v: number }> }>();
    for (const r of summary.sortedReadings) {
      const key = `${r.mode}-${r.waveform}`;
      if (!groups.has(key)) {
        groups.set(key, {
          color: r.mode === 'integrator' ? '#38bdf8' : '#10b981',
          pts: [],
        });
      }
      groups.get(key)!.pts.push({ f: r.freqHz, v: r.vOutPeak });
    }
    const out: Array<{ key: string; color: string; d: string }> = [];
    for (const [key, g] of groups.entries()) {
      if (g.pts.length < 2) continue;
      const sorted = [...g.pts].sort((a, b) => a.f - b.f);
      const d = sorted
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toFx(p.f).toFixed(1)} ${toVy(p.v).toFixed(1)}`)
        .join(' ');
      out.push({ key, color: g.color, d });
    }
    return out;
  }, [summary.sortedReadings, freqXAxis, ampYAxis]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      {/* Graph 1: Dual-Channel Input & Output Waveforms Together */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Waves className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Live Input & Output Waveforms Together — {OPAMP_INTDIFF_MODES[live.mode].shortName} (
              {OPAMP_WAVEFORMS[live.waveform].shortName} Input)
            </h2>
          </div>
          <span className="text-xs font-mono text-amber-300">
            {live.powerOn ? `${live.phaseNote} · f = ${live.freqHz} Hz` : 'Power OFF'}
          </span>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W1} ${H1}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Dual-channel time-domain waveform overlay showing input V_in and output V_out together over two complete cycles"
            data-testid="opamp-intdiff-wave-svg"
          >
            {/* X Grid & Ticks (Cycles t/T) */}
            {waveXAxis.ticks.map((t) => {
              const px = pad1.left + (t / 2) * plotW1;
              return (
                <g key={`wx-${t}`}>
                  <line
                    x1={px}
                    y1={pad1.top}
                    x2={px}
                    y2={pad1.top + plotH1}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={px}
                    y={pad1.top + plotH1 + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {t.toFixed(1)}T
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks (Voltage V) */}
            {waveYAxis.ticks.map((v) => {
              const py =
                pad1.top +
                plotH1 -
                ((v - waveYAxis.min) / Math.max(1e-9, waveYAxis.max - waveYAxis.min)) * plotH1;
              return (
                <g key={`wy-${v}`}>
                  <line
                    x1={pad1.left}
                    y1={py}
                    x2={W1 - pad1.right}
                    y2={py}
                    stroke={v === 0 ? '#475569' : '#1e293b'}
                    strokeWidth={v === 0 ? '1.3' : '1'}
                    strokeDasharray={v === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={pad1.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {v > 0 ? `+${v.toFixed(waveYAxis.decimals)}` : v.toFixed(waveYAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad1.left} y1={pad1.top} x2={pad1.left} y2={pad1.top + plotH1} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad1.left} y1={pad1.top + plotH1} x2={W1 - pad1.right} y2={pad1.top + plotH1} stroke="#64748b" strokeWidth="1.5" />

            {/* Input Waveform CH1 */}
            <path
              d={vinWavePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="6 3"
              opacity={live.powerOn ? 0.95 : 0.4}
              data-testid="opamp-intdiff-vin-wave"
            />
            {/* Output Waveform CH2 */}
            <path
              d={voutWavePath}
              fill="none"
              stroke={live.isSaturated ? '#f43f5e' : '#fbbf24'}
              strokeWidth="2.4"
              opacity={live.powerOn ? 1 : 0.35}
              data-testid="opamp-intdiff-vout-wave"
            />

            {/* Legend cleanly above plot area */}
            <g transform={`translate(${pad1.left}, 8)`}>
              <rect x="0" y="0" width="368" height="22" rx="4" fill="#0f172a" fillOpacity="0.92" stroke="#334155" strokeWidth="1" />
              <line x1="8" y1="11" x2="26" y2="11" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 2" />
              <text x="31" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                V_in ({OPAMP_WAVEFORMS[live.waveform].shortName})
              </text>
              <line x1="158" y1="11" x2="176" y2="11" stroke={live.isSaturated ? '#f43f5e' : '#fbbf24'} strokeWidth="2.4" />
              <text x="181" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                V_out ({live.powerOn ? live.outputShape : 'Power OFF'})
              </text>
            </g>

            {/* Axis Labels */}
            <text
              x={pad1.left + plotW1 / 2}
              y={H1 - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
            >
              Normalized Time (t / T, 2 Full Cycles at f = {live.freqHz} Hz)
            </text>
            <text
              x={18}
              y={pad1.top + plotH1 / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad1.top + plotH1 / 2})`}
            >
              Voltage (V)
            </text>
          </svg>
        </div>
      </div>

      {/* Graph 2: Recorded Output Amplitude V_out vs Frequency f */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Live Frequency Response — Measured Output Peak V_out (V) vs Input Frequency f (Hz)
            </h2>
          </div>
          {summary.isUnlocked && summary.meanErrorPct !== null && (
            <span className="text-xs font-mono text-emerald-300">
              Mean Error = {summary.meanErrorPct.toFixed(2)}%
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W2} ${H2}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Live frequency response graph plotting recorded peak output voltage V_out against input frequency f for Integrator and Differentiator modes"
            data-testid="opamp-intdiff-graph-svg"
          >
            {/* X Grid & Ticks */}
            {freqXAxis.ticks.map((f) => {
              const px = toFx(f);
              return (
                <g key={`fx-${f}`}>
                  <line
                    x1={px}
                    y1={pad2.top}
                    x2={px}
                    y2={pad2.top + plotH2}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={px}
                    y={pad2.top + plotH2 + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {f.toFixed(freqXAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {ampYAxis.ticks.map((v) => {
              const py = toVy(v);
              return (
                <g key={`vy-${v}`}>
                  <line
                    x1={pad2.left}
                    y1={py}
                    x2={W2 - pad2.right}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad2.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {v.toFixed(ampYAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad2.left} y1={pad2.top} x2={pad2.left} y2={pad2.top + plotH2} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad2.left} y1={pad2.top + plotH2} x2={W2 - pad2.right} y2={pad2.top + plotH2} stroke="#64748b" strokeWidth="1.5" />

            {/* Bounded Series Lines */}
            {seriesPaths.map((sp) => (
              <path
                key={sp.key}
                d={sp.d}
                fill="none"
                stroke={sp.color}
                strokeWidth="2"
                strokeDasharray="5 3"
              />
            ))}

            {/* Integrator Recorded Points (Sky Blue Circles) */}
            {summary.integratorReadings.map((r, idx) => (
              <circle
                key={r.id}
                cx={toFx(r.freqHz)}
                cy={toVy(r.vOutPeak)}
                r="5"
                fill="#38bdf8"
                stroke="#0b1120"
                strokeWidth="1.5"
                data-testid={`opamp-int-pt-${idx}`}
              />
            ))}

            {/* Differentiator Recorded Points (Emerald Squares) */}
            {summary.differentiatorReadings.map((r, idx) => {
              const cx = toFx(r.freqHz);
              const cy = toVy(r.vOutPeak);
              return (
                <rect
                  key={r.id}
                  x={cx - 4.5}
                  y={cy - 4.5}
                  width="9"
                  height="9"
                  rx="1.5"
                  fill="#10b981"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                  data-testid={`opamp-diff-pt-${idx}`}
                />
              );
            })}

            {/* Legend */}
            {summary.sortedReadings.length > 0 && (
              <g transform={`translate(${pad2.left + 12}, ${pad2.top + 8})`}>
                <rect x="0" y="0" width="322" height="22" rx="4" fill="#0f172a" fillOpacity="0.9" stroke="#334155" strokeWidth="1" />
                <circle cx="14" cy="11" r="4" fill="#38bdf8" />
                <text x="24" y="14.5" fill="#bae6fd" fontSize="9.3" fontFamily="monospace">
                  Integrator (∝ 1/f)
                </text>
                <rect x="166" y="7" width="8" height="8" rx="1" fill="#10b981" />
                <text x="180" y="14.5" fill="#a7f3d0" fontSize="9.3" fontFamily="monospace">
                  Differentiator (∝ f)
                </text>
              </g>
            )}

            {/* Axis Labels */}
            <text
              x={pad2.left + plotW2 / 2}
              y={H2 - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="600"
            >
              Input Frequency f (Hz)
            </text>
            <text
              x={18}
              y={pad2.top + plotH2 / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad2.top + plotH2 / 2})`}
            >
              Output Peak V_out (V)
            </text>

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad2.left + plotW2 / 2}
                y={pad2.top + plotH2 / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch ±15 V Power ON & record ≥3 frequency readings to plot V_out vs f
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
