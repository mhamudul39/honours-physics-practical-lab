import React from 'react';
import {
  SHIFT_MODE_SPECS,
  type ShiftModeId,
  type ShiftPulseState,
} from '../utils/shiftRegisters';

interface ShiftRegistersGraphProps {
  mode: ShiftModeId;
  powerOn: boolean;
  sequence: ShiftPulseState[];
  currentPulse: number;
}

export const ShiftRegistersGraph: React.FC<ShiftRegistersGraphProps> = ({
  mode,
  powerOn,
  sequence,
  currentPulse,
}) => {
  const spec = SHIFT_MODE_SPECS[mode];
  const visible = sequence.slice(0, Math.max(2, currentPulse + 1));
  const totalSlots = sequence.length;

  // 1. Timing Diagram Geometry (viewBox 0 0 760 330)
  const tPadL = 88;
  const tPadR = 24;
  const tPlotW = 760 - tPadL - tPadR; // 648
  const slotW = tPlotW / Math.max(2, totalSlots);

  const tracks = [
    { id: 'clk', label: 'CLK', color: '#fbbf24', yHi: 26, yLo: 52 },
    {
      id: 'din',
      label: mode === 'ring' || mode === 'johnson' ? 'Feedback' : 'Serial In',
      color: '#f472b6',
      yHi: 68,
      yLo: 94,
    },
    { id: 'q0', label: 'Q_0', color: '#38bdf8', yHi: 112, yLo: 140, bitIdx: 0 },
    { id: 'q1', label: 'Q_1', color: '#10b981', yHi: 156, yLo: 184, bitIdx: 1 },
    { id: 'q2', label: 'Q_2', color: '#a78bfa', yHi: 200, yLo: 228, bitIdx: 2 },
    { id: 'q3', label: 'Q_3 (Out)', color: '#fb923c', yHi: 244, yLo: 272, bitIdx: 3 },
  ];

  const buildClockWave = (yHi: number, yLo: number) => {
    const pts: string[] = [];
    for (let i = 0; i < visible.length; i++) {
      const x0 = tPadL + i * slotW;
      const xMid = x0 + slotW * 0.5;
      const x1 = x0 + slotW;
      if (i === 0) {
        pts.push(`M ${x0.toFixed(1)} ${yLo} L ${x1.toFixed(1)} ${yLo}`);
      } else {
        pts.push(`L ${x0.toFixed(1)} ${yLo}`);
        pts.push(`L ${x0.toFixed(1)} ${yHi}`);
        pts.push(`L ${xMid.toFixed(1)} ${yHi}`);
        pts.push(`L ${xMid.toFixed(1)} ${yLo}`);
        pts.push(`L ${x1.toFixed(1)} ${yLo}`);
      }
    }
    return pts.join(' ');
  };

  const buildBitWave = (values: number[], yHi: number, yLo: number) => {
    const pts: string[] = [];
    let prevY: number | null = null;
    values.forEach((v, i) => {
      const x0 = tPadL + i * slotW;
      const x1 = x0 + slotW;
      const y = v === 1 ? yHi : yLo;
      if (i === 0) {
        pts.push(`M ${x0.toFixed(1)} ${y}`);
      } else if (prevY !== null && prevY !== y) {
        pts.push(`L ${x0.toFixed(1)} ${prevY}`);
        pts.push(`L ${x0.toFixed(1)} ${y}`);
      }
      pts.push(`L ${x1.toFixed(1)} ${y}`);
      prevY = y;
    });
    return pts.join(' ');
  };

  // 2. Step Graph: Register Decimal Value (0..15) vs Clock Pulse Number
  const sPadL = 68;
  const sPadR = 28;
  const sPadT = 32;
  const sPadB = 52;
  const sPlotW = 760 - sPadL - sPadR;
  const sPlotH = 280 - sPadT - sPadB;
  const maxPulse = Math.max(2, sequence.length - 1);
  const sxOf = (p: number) => sPadL + (p / maxPulse) * sPlotW;
  const syOf = (val: number) => sPadT + sPlotH - (val / 16) * sPlotH;

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graphs: Shift Timing Diagram &amp; Register Value Step Plot
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Outputs Q_0 – Q_3 shift strictly on active clock edges for {spec.name}
          </p>
        </div>

        <div className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
          {spec.shortName} · Pulse 0 → {currentPulse}
        </div>
      </div>

      {/* Graph 1: Timing Diagram */}
      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden space-y-1.5">
        <div className="text-xs font-mono text-sky-300 px-1 font-bold">
          1. Digital Timing Waveforms (CLK, Serial Input / Feedback, and Q_0 .. Q_3)
        </div>
        <svg
          viewBox="0 0 760 330"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Timing diagram showing CLK, serial input, and Q_0 through Q_3 for ${spec.name}`}
          data-testid="sr-timing-svg"
        >
          <rect x="0" y="0" width="760" height="330" rx="10" fill="#070d1a" />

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

          {sequence.map((s, i) => {
            const x = tPadL + i * slotW;
            return (
              <g key={`p-${s.pulse}`}>
                <line
                  x1={x}
                  y1="20"
                  x2={x}
                  y2="282"
                  stroke={i === currentPulse ? '#10b981' : '#1e293b'}
                  strokeDasharray="3 3"
                  strokeWidth={i === currentPulse ? 1.5 : 1}
                />
                <text
                  x={x + slotW / 2}
                  y="298"
                  textAnchor="middle"
                  fill={i === currentPulse ? '#6ee7b7' : '#94a3b8'}
                  fontSize="10.5"
                  fontFamily="monospace"
                >
                  P{s.pulse}
                </text>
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
              <path
                d={buildBitWave(
                  visible.map((s) => s.serialIn),
                  tracks[1].yHi,
                  tracks[1].yLo
                )}
                fill="none"
                stroke="#f472b6"
                strokeWidth="2.1"
              />
              {tracks.slice(2).map((tr) => {
                const bitIdx = (tr as { bitIdx: number }).bitIdx;
                return (
                  <path
                    key={tr.id}
                    d={buildBitWave(
                      visible.map((s) => s.qBits[bitIdx]),
                      tr.yHi,
                      tr.yLo
                    )}
                    fill="none"
                    stroke={tr.color}
                    strokeWidth="2.3"
                  />
                );
              })}
            </>
          ) : (
            <text
              x={tPadL + tPlotW / 2}
              y="155"
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Switch +5 V Power ON and apply clock pulses to view shift timing waveforms
            </text>
          )}

          <text
            x={tPadL + tPlotW / 2}
            y="320"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Clock Pulse Number (P0 = Initial State, P1..P{maxPulse} = Active Clock Edges)
          </text>
        </svg>
      </div>

      {/* Graph 2: Step Graph of Register Contents vs Clock Pulse */}
      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden space-y-1.5">
        <div className="text-xs font-mono text-emerald-300 px-1 font-bold">
          2. Register Contents (Decimal &amp; Binary Word) vs Clock Pulse Number
        </div>
        <svg
          viewBox="0 0 760 280"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Step plot of register contents in decimal and binary versus clock pulse number for ${spec.name}`}
          data-testid="sr-step-svg"
        >
          <rect x="0" y="0" width="760" height="280" rx="10" fill="#070d1a" />
          <rect
            x={sPadL}
            y={sPadT}
            width={sPlotW}
            height={sPlotH}
            fill="#0b1326"
            stroke="#334155"
            strokeWidth="1.2"
          />

          {[0, 4, 8, 12, 16].map((v) => {
            const y = syOf(v);
            return (
              <g key={`sy-${v}`}>
                <line
                  x1={sPadL}
                  y1={y}
                  x2={sPadL + sPlotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={sPadL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {v}
                </text>
              </g>
            );
          })}

          {sequence.map((s) => {
            const x = sxOf(s.pulse);
            return (
              <g key={`sx-${s.pulse}`}>
                <line
                  x1={x}
                  y1={sPadT}
                  x2={x}
                  y2={sPadT + sPlotH}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={x}
                  y={sPadT + sPlotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {s.pulse}
                </text>
              </g>
            );
          })}

          {powerOn && visible.length >= 1 && (
            <>
              <path
                d={visible
                  .map((s, i) => {
                    const x = sxOf(s.pulse);
                    const y = syOf(s.decimalValue);
                    if (i === 0) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
                    const prevY = syOf(visible[i - 1].decimalValue);
                    return `L ${x.toFixed(1)} ${prevY.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.6"
              />
              {visible.map((s) => {
                const x = sxOf(s.pulse);
                const y = syOf(s.decimalValue);
                return (
                  <g key={`dot-${s.pulse}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r={s.pulse === currentPulse ? 6 : 4}
                      fill={s.pulse === currentPulse ? '#fbbf24' : '#38bdf8'}
                      stroke="#070d1a"
                      strokeWidth="1.5"
                    />
                    <text
                      x={Math.min(sPadL + sPlotW - 22, Math.max(sPadL + 22, x))}
                      y={y > sPadT + 22 ? y - 10 : y + 16}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="9.5"
                      fontFamily="monospace"
                    >
                      {s.binaryDisplay}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          <text
            x={sPadL + sPlotW / 2}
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
            y={sPadT + sPlotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 18 ${sPadT + sPlotH / 2})`}
          >
            Register Value (decimal)
          </text>
        </svg>
      </div>
    </section>
  );
};
