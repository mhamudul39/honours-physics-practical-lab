import React from 'react';
import {
  COUNTER_SPECS,
  countToBits,
  formatBinary,
  getStageDivisionLabel,
  type CounterTypeId,
} from '../utils/digitalCounters';

interface DigitalCountersGraphProps {
  counterId: CounterTypeId;
  powerOn: boolean;
  clockFreqKHz: number;
  currentCount: number;
}

export const DigitalCountersGraph: React.FC<DigitalCountersGraphProps> = ({
  counterId,
  powerOn,
  clockFreqKHz,
  currentCount,
}) => {
  const spec = COUNTER_SPECS[counterId];
  const N = spec.modulus;
  // Show 0 .. N (inclusive of wrap-around back to 0 at pulse N)
  const totalSlots = N + 1;

  // 1. Timing Diagram Geometry (viewBox 0 0 760 310)
  const tPadL = 82;
  const tPadR = 24;
  const tPlotW = 760 - tPadL - tPadR; // 654
  const slotW = tPlotW / totalSlots;
  const isAsync = spec.architecture === 'asynchronous';

  const bitTrackCount = spec.flipFlops;
  const tracks = [
    { id: 'clk', label: 'CLK', color: '#fbbf24', yHi: 30, yLo: 58 },
    ...Array.from({ length: bitTrackCount }, (_, bitIdx) => {
      const top = 74 + bitIdx * 48;
      const colors = ['#38bdf8', '#10b981', '#a78bfa', '#f472b6'];
      return {
        id: `q${bitIdx}`,
        label: `Q_${bitIdx} (${getStageDivisionLabel(spec, bitIdx)})`,
        color: colors[bitIdx % colors.length],
        yHi: top,
        yLo: top + 30,
        bitIdx,
      };
    }),
  ];

  const buildClockWave = (yHi: number, yLo: number) => {
    const pts: string[] = [];
    for (let p = 0; p < totalSlots; p++) {
      const x0 = tPadL + p * slotW;
      const xMid = x0 + slotW * 0.5;
      const x1 = x0 + slotW;
      pts.push(`${p === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${yHi}`);
      pts.push(`L ${xMid.toFixed(1)} ${yHi}`);
      pts.push(`L ${xMid.toFixed(1)} ${yLo}`);
      pts.push(`L ${x1.toFixed(1)} ${yLo}`);
    }
    return pts.join(' ');
  };

  const buildBitWave = (bitIdx: number, yHi: number, yLo: number) => {
    const pts: string[] = [];
    // Small visual ripple skew for asynchronous stages to teach cumulative delay
    const skewPx = isAsync ? Math.min(slotW * 0.12, (bitIdx + 1) * 1.8) : 0;
    let prevY: number | null = null;
    for (let p = 0; p < totalSlots; p++) {
      const stateVal = p % N;
      const bit = countToBits(stateVal)[bitIdx];
      const y = bit === 1 ? yHi : yLo;
      const xStart = Math.min(tPadL + tPlotW, tPadL + p * slotW + (p === 0 ? 0 : skewPx));
      const xEnd = Math.min(tPadL + tPlotW, tPadL + (p + 1) * slotW + skewPx);
      if (p === 0) {
        pts.push(`M ${xStart.toFixed(1)} ${y}`);
      } else if (prevY !== null && prevY !== y) {
        pts.push(`L ${xStart.toFixed(1)} ${prevY}`);
        pts.push(`L ${xStart.toFixed(1)} ${y}`);
      }
      pts.push(`L ${xEnd.toFixed(1)} ${y}`);
      prevY = y;
    }
    return pts.join(' ');
  };

  // 2. Count vs Clock Pulse Geometry (viewBox 0 0 760 280)
  const cPadL = 68;
  const cPadR = 26;
  const cPadT = 28;
  const cPadB = 52;
  const cPlotW = 760 - cPadL - cPadR; // 666
  const cPlotH = 280 - cPadT - cPadB; // 200
  const yMax = Math.max(spec.maxCount + 1, spec.modulus === 6 ? 6 : spec.modulus === 10 ? 10 : 16);

  const cxOf = (p: number) => cPadL + (p / N) * cPlotW;
  const cyOf = (val: number) => cPadT + cPlotH - (val / yMax) * cPlotH;

  const yTicks = [0, 1, 2, 3, 4].map((i) => {
    const v = Math.round((yMax * i) / 4);
    return { val: v, label: String(v) };
  });

  const xTickStep = N <= 6 ? 1 : N <= 12 ? 2 : 4;
  const xTicks: number[] = [];
  for (let p = 0; p <= N; p += xTickStep) xTicks.push(p);
  if (xTicks[xTicks.length - 1] !== N) xTicks.push(N);

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graphs: Digital Timing Waveforms &amp; Count vs Clock Pulse
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Frequency division (f_out = f_clock / {N} = {(clockFreqKHz / N).toFixed(2)} kHz) and
            state-count wrap-around ({spec.maxCount} → 0) for {spec.shortName}
          </p>
        </div>

        <div className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
          Mod-{N} · {isAsync ? `Ripple (${spec.totalDelayNs} ns)` : `Sync (${spec.totalDelayNs} ns)`}
        </div>
      </div>

      {/* Graph 1: Digital Timing Diagram */}
      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden space-y-1.5">
        <div className="text-xs font-mono text-sky-300 px-1 font-bold">
          {`1. Timing Waveforms: CLK and Binary Outputs Q_0 .. Q_${spec.flipFlops - 1} (One Full Mod-${N} Cycle + Wrap-Around)`}
        </div>
        <svg
          viewBox="0 0 760 310"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Timing diagram of CLK and Q_0 through Q_${spec.flipFlops - 1} for ${spec.shortName}`}
          data-testid="cnt-timing-svg"
        >
          <rect x="0" y="0" width="760" height="310" rx="10" fill="#070d1a" />

          {tracks.map((tr) => (
            <g key={tr.id}>
              <rect
                x={tPadL}
                y={tr.yHi - 4}
                width={tPlotW}
                height={tr.yLo - tr.yHi + 8}
                fill="#0b1326"
                stroke="#1e293b"
              />
              <text
                x={tPadL - 10}
                y={(tr.yHi + tr.yLo) / 2 + 4}
                textAnchor="end"
                fill={tr.color}
                fontSize="10.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {tr.label}
              </text>
            </g>
          ))}

          {/* Vertical clock boundary lines */}
          {Array.from({ length: totalSlots + 1 }, (_, p) => {
            const x = tPadL + p * slotW;
            const isWrap = p === N;
            return (
              <g key={`vl-${p}`}>
                <line
                  x1={x}
                  y1="24"
                  x2={x}
                  y2="266"
                  stroke={isWrap ? '#f43f5e' : '#1e293b'}
                  strokeDasharray={isWrap ? '4 2' : '2 3'}
                  strokeWidth={isWrap ? 1.5 : 1}
                />
                {p < totalSlots && (p % xTickStep === 0 || p === N) && (
                  <text
                    x={x + slotW / 2}
                    y="282"
                    textAnchor="middle"
                    fill={isWrap ? '#fda4af' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {p}
                  </text>
                )}
              </g>
            );
          })}

          {powerOn ? (
            <>
              <path
                d={buildClockWave(tracks[0].yHi, tracks[0].yLo)}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
              />
              {tracks.slice(1).map((tr) => (
                <path
                  key={tr.id}
                  d={buildBitWave((tr as { bitIdx: number }).bitIdx, tr.yHi, tr.yLo)}
                  fill="none"
                  stroke={tr.color}
                  strokeWidth="2.3"
                />
              ))}
            </>
          ) : (
            <text
              x={tPadL + tPlotW / 2}
              y="150"
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Switch +5 V Power ON to view live counter timing waveforms
            </text>
          )}

          <text
            x={tPadL + tPlotW / 2}
            y="302"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Clock Pulse Number (Red dashed line at Pulse {N} = Wrap-Around to {formatBinary(0, spec.flipFlops)})
          </text>
        </svg>
      </div>

      {/* Graph 2: Count Value vs Clock Pulse */}
      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden space-y-1.5">
        <div className="text-xs font-mono text-emerald-300 px-1 font-bold">
          2. Decimal Count Value vs Clock Pulse (0 → {spec.maxCount} → 0 Wrap-Around)
        </div>
        <svg
          viewBox="0 0 760 280"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Count Value versus Clock Pulse graph for ${spec.shortName} from 0 to ${spec.maxCount} and wrapping to 0`}
          data-testid="cnt-count-svg"
        >
          <rect x="0" y="0" width="760" height="280" rx="10" fill="#070d1a" />
          <rect
            x={cPadL}
            y={cPadT}
            width={cPlotW}
            height={cPlotH}
            fill="#0b1326"
            stroke="#334155"
            strokeWidth="1.2"
          />

          {/* Y Ticks */}
          {yTicks.map((tk, i) => {
            const y = cyOf(tk.val);
            return (
              <g key={`cy-${i}`}>
                <line
                  x1={cPadL}
                  y1={y}
                  x2={cPadL + cPlotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={cPadL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tk.label}
                </text>
              </g>
            );
          })}

          {/* X Ticks */}
          {xTicks.map((p) => {
            const x = cxOf(p);
            return (
              <g key={`cx-${p}`}>
                <line
                  x1={x}
                  y1={cPadT}
                  x2={x}
                  y2={cPadT + cPlotH}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={x}
                  y={cPadT + cPlotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {p}
                </text>
              </g>
            );
          })}

          {/* Step staircase path + highlighted active count dot */}
          {powerOn && (
            <>
              <path
                d={Array.from({ length: N + 1 }, (_, p) => {
                  const val = p % N;
                  const x = cxOf(p);
                  const y = cyOf(val);
                  if (p === 0) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
                  const prevY = cyOf((p - 1) % N);
                  return `L ${x.toFixed(1)} ${prevY.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.6"
              />
              {Array.from({ length: N + 1 }, (_, p) => {
                const val = p % N;
                const isCurrent = p === currentCount;
                return (
                  <circle
                    key={`pt-${p}`}
                    cx={cxOf(p)}
                    cy={cyOf(val)}
                    r={isCurrent ? 6.5 : 3.8}
                    fill={p === N ? '#f43f5e' : isCurrent ? '#fbbf24' : '#38bdf8'}
                    stroke="#070d1a"
                    strokeWidth="1.5"
                  />
                );
              })}
            </>
          )}

          {/* Axis Labels */}
          <text
            x={cPadL + cPlotW / 2}
            y="270"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            Clock Pulse Number (pulses)
          </text>
          <text
            x="18"
            y={cPadT + cPlotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 18 ${cPadT + cPlotH / 2})`}
          >
            Decimal Count Value
          </text>
        </svg>
      </div>
    </section>
  );
};
