import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { CsrSummary } from '../utils/counterShiftRegister';

interface CounterShiftRegisterGraphProps {
  summary: CsrSummary;
}

export const CounterShiftRegisterGraph: React.FC<CounterShiftRegisterGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 330;
  const pad = { top: 34, right: 26, bottom: 48, left: 96 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { minClk, maxClk, ticks } = useMemo(() => {
    const clks = summary.sortedReadings.map((r) => r.clockPulse);
    if (clks.length === 0) {
      return { minClk: 0, maxClk: 8, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
    }
    const minC = Math.min(...clks);
    const maxC = Math.max(minC + 2, Math.max(...clks));
    const span = maxC - minC;
    const step = span <= 10 ? 1 : span <= 20 ? 2 : 4;
    const tickList: number[] = [];
    for (let t = minC; t <= maxC; t += step) {
      tickList.push(t);
    }
    if (tickList[tickList.length - 1] !== maxC) {
      tickList.push(maxC);
    }
    return { minClk: minC, maxClk: maxC, ticks: tickList };
  }, [summary.sortedReadings]);

  const toX = (clk: number) =>
    pad.left + ((clk - minClk) / Math.max(1, maxClk - minClk)) * plotW;

  // 4 digital timing lanes: Q0 (top), Q1, Q2, Q3 (bottom)
  const lanes = [
    { key: 'q0' as const, label: 'Q0 (LSB)', color: '#38bdf8' },
    { key: 'q1' as const, label: 'Q1', color: '#34d399' },
    { key: 'q2' as const, label: 'Q2', color: '#fbbf24' },
    { key: 'q3' as const, label: 'Q3 (MSB)', color: '#c084fc' },
  ];

  const laneH = plotH / lanes.length;

  const buildStepPath = (key: 'q0' | 'q1' | 'q2' | 'q3', laneIdx: number) => {
    if (summary.sortedReadings.length === 0) return '';
    const yLow = pad.top + (laneIdx + 1) * laneH - 12;
    const yHigh = pad.top + laneIdx * laneH + 14;
    const pts = summary.sortedReadings;
    let d = `M ${toX(pts[0].clockPulse).toFixed(1)} ${(pts[0][key] === 1 ? yHigh : yLow).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prevY = pts[i - 1][key] === 1 ? yHigh : yLow;
      const currX = toX(pts[i].clockPulse);
      const currY = pts[i][key] === 1 ? yHigh : yLow;
      // Hold previous level until next clock edge, then step vertically
      d += ` L ${currX.toFixed(1)} ${prevY.toFixed(1)} L ${currX.toFixed(1)} ${currY.toFixed(1)}`;
    }
    return d;
  };

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Digital Timing Diagram — Outputs Q₀, Q₁, Q₂, Q₃ vs Clock Pulse
          </h2>
        </div>
        {summary.sortedReadings.length > 0 && (
          <span className="text-xs font-mono text-emerald-300">
            {summary.sortedReadings.length} clocked state{summary.sortedReadings.length === 1 ? '' : 's'} plotted
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Digital timing diagram showing logic levels 0 and 1 for outputs Q0, Q1, Q2, and Q3 against clock pulse number"
          data-testid="csr-graph-svg"
        >
          {/* Vertical clock gridlines & integer ticks */}
          {ticks.map((tick) => {
            const px = toX(tick);
            return (
              <g key={`clk-${tick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Horizontal lane dividers, labels & 1/0 ticks */}
          {lanes.map((lane, idx) => {
            const yTop = pad.top + idx * laneH;
            const yLow = yTop + laneH - 12;
            const yHigh = yTop + 14;
            const pathD = buildStepPath(lane.key, idx);
            return (
              <g key={lane.key}>
                <line
                  x1={pad.left}
                  y1={yLow}
                  x2={W - pad.right}
                  y2={yLow}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 18}
                  y={yTop + laneH / 2 + 4}
                  textAnchor="end"
                  fill={lane.color}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {lane.label}
                </text>
                <text x={pad.left - 5} y={yHigh + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                  1
                </text>
                <text x={pad.left - 5} y={yLow + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                  0
                </text>

                {/* Step waveform strictly bounded by recorded clock pulses */}
                {summary.sortedReadings.length >= 2 && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={lane.color}
                    strokeWidth="2.2"
                    data-testid={`csr-wave-${lane.key}`}
                  />
                )}

                {/* Sampled state markers */}
                {summary.sortedReadings.map((r) => (
                  <circle
                    key={`${lane.key}-${r.id}`}
                    cx={toX(r.clockPulse)}
                    cy={r[lane.key] === 1 ? yHigh : yLow}
                    r="3.8"
                    fill={lane.color}
                    stroke="#0b1120"
                    strokeWidth="1.2"
                    data-testid={`csr-point-${lane.key}`}
                  />
                ))}
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 8}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            Clock Pulse Number (CLK)
          </text>
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="600"
            transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
          >
            Logic Output Level (0 / 1)
          </text>

          {summary.sortedReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Switch Power ON, pulse Clock & record ≥3 states to plot timing waveforms
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
