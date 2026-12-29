import React, { useMemo, useState } from 'react';
import type { Timer555Reading, Timer555Summary } from '../utils/ic555Timer';

interface Ic555TimerGraphProps {
  readings: Timer555Reading[];
  summary: Timer555Summary;
}

function formatMsTick(ms: number): string {
  if (ms === 0) return '0';
  if (ms >= 100) return ms.toFixed(0);
  if (ms >= 10) return ms.toFixed(1);
  if (ms >= 1) return ms.toFixed(2);
  return ms.toFixed(3);
}

export const Ic555TimerGraph: React.FC<Ic555TimerGraphProps> = ({ readings, summary }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const activeIndex = useMemo(() => {
    if (readings.length === 0) return -1;
    if (selectedIdx !== null && selectedIdx >= 0 && selectedIdx < readings.length) {
      return selectedIdx;
    }
    return readings.length - 1;
  }, [readings.length, selectedIdx]);

  const activeReading = activeIndex >= 0 ? readings[activeIndex] : null;

  // Plot geometry (viewBox 0 0 760 320)
  const padL = 66;
  const padR = 68;
  const padT = 38;
  const padB = 56;
  const plotW = 760 - padL - padR; // 626
  const plotH = 320 - padT - padB; // 226

  const waveformData = useMemo(() => {
    if (!activeReading) return null;

    const vMax = activeReading.vcc;
    const vUpper = (2 / 3) * vMax;
    const vLower = (1 / 3) * vMax;
    const vHigh = activeReading.vHigh;
    const vLow = 0.1;

    const yOf = (v: number) => padT + plotH - (Math.max(0, Math.min(vMax, v)) / vMax) * plotH;
    const yTicks = [
      { v: 0, label: '0.0 V', highlight: false },
      { v: vLower, label: `${vLower.toFixed(1)} V`, highlight: true, tag: '1/3 V_CC' },
      { v: vUpper, label: `${vUpper.toFixed(1)} V`, highlight: true, tag: '2/3 V_CC' },
      { v: vMax, label: `${vMax.toFixed(1)} V`, highlight: false },
    ];

    if (activeReading.mode === 'astable') {
      const T = activeReading.periodMs;
      const tH = activeReading.tHighMs;
      const tL = activeReading.tLowMs;
      const tMax = 2 * T; // Strictly 2 measured periods, no extrapolation
      const xOf = (t: number) => padL + (t / tMax) * plotW;

      const xTicks = [0, 0.5 * T, T, 1.5 * T, 2 * T].map((t) => ({
        t,
        x: xOf(t),
        label: `${formatMsTick(t)}`,
      }));

      const outPts: string[] = [];
      const capPts: string[] = [];
      const steps = 20;

      for (let c = 0; c < 2; c++) {
        const t0 = c * T;
        const tFall = t0 + tH;
        const tEnd = t0 + T;

        if (c === 0) {
          outPts.push(`M ${xOf(t0).toFixed(1)} ${yOf(vHigh).toFixed(1)}`);
          capPts.push(`M ${xOf(t0).toFixed(1)} ${yOf(vLower).toFixed(1)}`);
        } else {
          outPts.push(`L ${xOf(t0).toFixed(1)} ${yOf(vHigh).toFixed(1)}`);
        }
        outPts.push(
          `L ${xOf(tFall).toFixed(1)} ${yOf(vHigh).toFixed(1)}`,
          `L ${xOf(tFall).toFixed(1)} ${yOf(vLow).toFixed(1)}`,
          `L ${xOf(tEnd).toFixed(1)} ${yOf(vLow).toFixed(1)}`
        );

        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const t = t0 + u * tH;
          const v = vMax * (1 - (2 / 3) * Math.pow(0.5, u));
          capPts.push(`L ${xOf(t).toFixed(1)} ${yOf(v).toFixed(1)}`);
        }
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const t = tFall + u * tL;
          const v = vMax * (2 / 3) * Math.pow(0.5, u);
          capPts.push(`L ${xOf(t).toFixed(1)} ${yOf(v).toFixed(1)}`);
        }
      }

      return {
        mode: 'astable' as const,
        outPath: outPts.join(' '),
        capPath: capPts.join(' '),
        yTicks: yTicks.map((yt) => ({ ...yt, y: yOf(yt.v) })),
        xTicks,
        // Timing marks coordinates for Cycle 1 (0 -> tH -> T)
        x0: xOf(0),
        xFall: xOf(tH),
        xEnd1: xOf(T),
        yHigh: yOf(vHigh),
        yLow: yOf(vLow),
        tH,
        tL,
        T,
      };
    }

    // Monostable One-Shot Waveform (trigger at 0.2 T_W, HIGH from 0.2 to 1.2 T_W, ends at 1.5 T_W)
    const tW = activeReading.tHighMs;
    const tStart = 0.2 * tW;
    const tStop = 1.2 * tW;
    const tMax = 1.5 * tW;
    const xOf = (t: number) => padL + (t / tMax) * plotW;

    const xTicks = [0, 0.5 * tW, 1.0 * tW, 1.5 * tW].map((t) => ({
      t,
      x: xOf(t),
      label: `${formatMsTick(t)}`,
    }));

    const outPath = [
      `M ${xOf(0).toFixed(1)} ${yOf(vLow).toFixed(1)}`,
      `L ${xOf(tStart).toFixed(1)} ${yOf(vLow).toFixed(1)}`,
      `L ${xOf(tStart).toFixed(1)} ${yOf(vHigh).toFixed(1)}`,
      `L ${xOf(tStop).toFixed(1)} ${yOf(vHigh).toFixed(1)}`,
      `L ${xOf(tStop).toFixed(1)} ${yOf(vLow).toFixed(1)}`,
      `L ${xOf(tMax).toFixed(1)} ${yOf(vLow).toFixed(1)}`,
    ].join(' ');

    const capPts: string[] = [
      `M ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)}`,
      `L ${xOf(tStart).toFixed(1)} ${yOf(0).toFixed(1)}`,
    ];
    const steps = 28;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const t = tStart + u * tW;
      const v = vMax * (1 - Math.pow(3, -u));
      capPts.push(`L ${xOf(t).toFixed(1)} ${yOf(v).toFixed(1)}`);
    }
    capPts.push(
      `L ${xOf(tStop + 0.015 * tW).toFixed(1)} ${yOf(0).toFixed(1)}`,
      `L ${xOf(tMax).toFixed(1)} ${yOf(0).toFixed(1)}`
    );

    return {
      mode: 'monostable' as const,
      outPath,
      capPath: capPts.join(' '),
      yTicks: yTicks.map((yt) => ({ ...yt, y: yOf(yt.v) })),
      xTicks,
      x0: xOf(tStart),
      xFall: xOf(tStop),
      xEnd1: xOf(tStop),
      yHigh: yOf(vHigh),
      yLow: yOf(vLow),
      tH: tW,
      tL: 0,
      T: tW,
    };
  }, [activeReading, plotH, plotW]);

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Output Waveform with Timing Marks
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Measured Pin 3 output V_out(t) and capacitor voltage V_C(t) with auto-scaled timing marks (T_H, T_L, T)
          </p>
        </div>

        {activeReading && (
          <div className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
            Trial #{activeIndex + 1} ·{' '}
            {activeReading.mode === 'astable'
              ? `f = ${activeReading.freqMeasuredHz.toFixed(2)} Hz · D = ${activeReading.dutyMeasuredPct.toFixed(2)}%`
              : `T_W = ${activeReading.tHighMs.toFixed(3)} ms`}
          </div>
        )}
      </div>

      {/* Recorded Trial Selector when >= 2 trials exist */}
      {readings.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          <span className="text-slate-400 mr-1">Inspect Recorded Waveform:</span>
          {readings.map((r, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-2.5 py-1 rounded-md border transition cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200 font-bold'
                    : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                #{idx + 1} ({r.raKohm}kΩ{r.mode === 'astable' ? `/${r.rbKohm}kΩ` : ''})
              </button>
            );
          })}
        </div>
      )}

      {/* Waveform SVG */}
      <div className="rounded-xl border border-slate-800 bg-[#060c18] p-2 sm:p-3 overflow-hidden">
        <svg
          data-testid="ic555-live-graph-svg"
          viewBox="0 0 760 320"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="IC-555 Output Waveform with Timing Marks"
        >
          {/* Plot background */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="#07101f"
            stroke="#334155"
            strokeWidth="1.1"
          />

          {waveformData && activeReading ? (
            <>
              {/* Horizontal Grid + Voltage Y-Axis Ticks (Zero Skipped Ticks) */}
              {waveformData.yTicks.map((yt) => (
                <g key={yt.label}>
                  <line
                    x1={padL}
                    y1={yt.y}
                    x2={padL + plotW}
                    y2={yt.y}
                    stroke={yt.highlight ? '#f59e0b' : '#1e293b'}
                    strokeOpacity={yt.highlight ? 0.35 : 0.8}
                    strokeDasharray={yt.highlight ? '5 4' : undefined}
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={yt.y + 4}
                    textAnchor="end"
                    fill={yt.highlight ? '#fbbf24' : '#94a3b8'}
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight={yt.highlight ? '700' : '400'}
                  >
                    {yt.label}
                  </text>
                  {yt.tag && (
                    <text
                      x={padL + plotW + 6}
                      y={yt.y + 3.5}
                      textAnchor="start"
                      fill="#fbbf24"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {yt.tag}
                    </text>
                  )}
                </g>
              ))}

              {/* Vertical Grid + Time X-Axis Ticks (Zero Skipped Ticks) */}
              {waveformData.xTicks.map((xt) => (
                <g key={xt.label}>
                  <line
                    x1={xt.x}
                    y1={padT}
                    x2={xt.x}
                    y2={padT + plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={xt.x}
                    y={padT + plotH + 18}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {xt.label}
                  </text>
                </g>
              ))}

              {/* Timing Mark Vertical Drop Guides */}
              <line
                x1={waveformData.xFall}
                y1={padT}
                x2={waveformData.xFall}
                y2={padT + plotH}
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeDasharray="3 3"
              />
              {waveformData.mode === 'astable' && (
                <line
                  x1={waveformData.xEnd1}
                  y1={padT}
                  x2={waveformData.xEnd1}
                  y2={padT + plotH}
                  stroke="#34d399"
                  strokeOpacity="0.45"
                  strokeDasharray="3 3"
                />
              )}

              {/* Capacitor Voltage Trace V_C(t) */}
              <path
                d={waveformData.capPath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
              />

              {/* Output Voltage Trace V_out(t) */}
              <path
                d={waveformData.outPath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.8"
              />

              {/* Explicit Timing Marks Dimension Callouts inside Top Strip */}
              {waveformData.mode === 'astable' ? (
                <>
                  {/* T_H timing mark */}
                  <line
                    x1={waveformData.x0 + 2}
                    y1={padT - 12}
                    x2={waveformData.xFall - 2}
                    y2={padT - 12}
                    stroke="#34d399"
                    strokeWidth="1.6"
                  />
                  <text
                    x={(waveformData.x0 + waveformData.xFall) / 2}
                    y={padT - 18}
                    textAnchor="middle"
                    fill="#34d399"
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    T_H = {formatMsTick(waveformData.tH)} ms
                  </text>

                  {/* T_L timing mark */}
                  <line
                    x1={waveformData.xFall + 2}
                    y1={padT - 12}
                    x2={waveformData.xEnd1 - 2}
                    y2={padT - 12}
                    stroke="#38bdf8"
                    strokeWidth="1.6"
                  />
                  <text
                    x={(waveformData.xFall + waveformData.xEnd1) / 2}
                    y={padT - 18}
                    textAnchor="middle"
                    fill="#38bdf8"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    T_L={formatMsTick(waveformData.tL)}ms
                  </text>

                  {/* Full Period T mark on Cycle 2 */}
                  <line
                    x1={waveformData.xEnd1 + 8}
                    y1={padT - 12}
                    x2={padL + plotW - 4}
                    y2={padT - 12}
                    stroke="#e2e8f0"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                  />
                  <text
                    x={(waveformData.xEnd1 + 8 + padL + plotW) / 2}
                    y={padT - 18}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    Period T = {formatMsTick(waveformData.T)} ms
                  </text>
                </>
              ) : (
                <>
                  {/* Monostable Pulse Width T_W mark */}
                  <line
                    x1={waveformData.x0 + 2}
                    y1={padT - 12}
                    x2={waveformData.xFall - 2}
                    y2={padT - 12}
                    stroke="#34d399"
                    strokeWidth="1.8"
                  />
                  <text
                    x={(waveformData.x0 + waveformData.xFall) / 2}
                    y={padT - 17}
                    textAnchor="middle"
                    fill="#34d399"
                    fontSize="11.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    One-Shot Pulse Width T_W = {formatMsTick(waveformData.tH)} ms
                  </text>
                </>
              )}
            </>
          ) : (
            <g>
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2 - 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="13.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                No waveform recorded yet
              </text>
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2 + 14}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Switch Power ON and record a trial to plot V_out(t) and V_C(t) with timing marks
              </text>
            </g>
          )}

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y="306"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            Time t (ms)
          </text>
          <text
            x="18"
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 18 ${padT + plotH / 2})`}
          >
            Voltage (V)
          </text>
        </svg>

        {/* Legend Row */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0.5 bg-emerald-400 inline-block" />
              Pin 3 Output V_out(t)
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400 inline-block" />
              Capacitor Voltage V_C(t)
            </span>
          </div>
          {summary.count > 0 && (
            <span className="text-sky-300">
              {summary.recordedSetup.mode === 'astable'
                ? `Mean Freq Error: ${summary.meanFreqErrorPct.toFixed(2)}% · Mean Duty Error: ${summary.meanDutyErrorPct.toFixed(2)}%`
                : `Mean Pulse-Width Error: ${summary.meanPulseWidthErrorPct.toFixed(2)}%`}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
