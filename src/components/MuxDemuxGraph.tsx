import React from 'react';
import { Activity } from 'lucide-react';
import { MuxSummary } from '../utils/muxDemux';

interface MuxDemuxGraphProps {
  summary: MuxSummary;
}

const SELECT_CODES: Array<'00' | '01' | '10' | '11'> = ['00', '01', '10', '11'];

export const MuxDemuxGraph: React.FC<MuxDemuxGraphProps> = ({ summary }) => {
  const isDemux = summary.recordedMode === 'demux';
  const W = 620;
  const H = 310;
  const pad = { top: 34, right: 28, bottom: 52, left: 90 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  // Map select index 0..3 evenly across plot width with clean margins
  const toX = (selIdx: number) => pad.left + ((selIdx + 0.5) / 4) * plotW;

  // For MUX: Y level (0 or 1); for DEMUX: 4 channel lanes Y0..Y3
  const demuxLanes = [
    { key: 'y0' as const, label: 'Y0 (00)', color: '#38bdf8' },
    { key: 'y1' as const, label: 'Y1 (01)', color: '#34d399' },
    { key: 'y2' as const, label: 'Y2 (10)', color: '#fbbf24' },
    { key: 'y3' as const, label: 'Y3 (11)', color: '#c084fc' },
  ];

  const laneH = plotH / 4;
  const muxY = (bit: 0 | 1) => (bit === 1 ? pad.top + 36 : pad.top + plotH - 36);

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            {isDemux
              ? 'Live Output Distribution Plot — Outputs Y₀–Y₃ vs Select Address S₁S₀'
              : 'Live Truth-Table Routing Plot — Output Y vs Select Address S₁S₀'}
          </h2>
        </div>
        {summary.sortedReadings.length > 0 && (
          <span className="text-xs font-mono text-emerald-300">
            {summary.distinctSelectCount}/4 select addresses verified
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Combinational channel routing plot comparing observed logic outputs against binary select code S1 S0"
          data-testid="mux-graph-svg"
        >
          {/* Vertical Select Address Gridlines (00, 01, 10, 11) */}
          {SELECT_CODES.map((code, idx) => {
            const px = toX(idx);
            return (
              <g key={code}>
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
                  fill="#cbd5e1"
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {code}
                </text>
                <text
                  x={px}
                  y={pad.top + plotH + 31}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {isDemux ? `Ch Y${idx}` : `I${idx} → Y`}
                </text>
              </g>
            );
          })}

          {!isDemux ? (
            <>
              {/* Horizontal HIGH (1) & LOW (0) Reference Lines */}
              {[1, 0].map((bit) => {
                const py = muxY(bit as 0 | 1);
                return (
                  <g key={`lvl-${bit}`}>
                    <line
                      x1={pad.left}
                      y1={py}
                      x2={W - pad.right}
                      y2={py}
                      stroke="#1e293b"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={pad.left - 12}
                      y={py + 4}
                      textAnchor="end"
                      fill={bit === 1 ? '#34d399' : '#94a3b8'}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {bit === 1 ? 'HIGH (1)' : 'LOW (0)'}
                    </text>
                  </g>
                );
              })}

              {/* Step Connector Strictly Across Recorded Select Points (Latest per Select Code) */}
              {(() => {
                const bySel = new Map<number, (typeof summary.sortedReadings)[number]>();
                for (const r of summary.sortedReadings) {
                  bySel.set(r.selectIndex, r);
                }
                const ordered = Array.from(bySel.values()).sort((a, b) => a.selectIndex - b.selectIndex);
                if (ordered.length < 2) return null;
                let d = `M ${toX(ordered[0].selectIndex).toFixed(1)} ${muxY(ordered[0].outputY).toFixed(1)}`;
                for (let i = 1; i < ordered.length; i++) {
                  const prevY = muxY(ordered[i - 1].outputY);
                  const currX = toX(ordered[i].selectIndex);
                  const currY = muxY(ordered[i].outputY);
                  d += ` L ${currX.toFixed(1)} ${prevY.toFixed(1)} L ${currX.toFixed(1)} ${currY.toFixed(1)}`;
                }
                return (
                  <path
                    d={d}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                    data-testid="mux-step-path"
                  />
                );
              })()}

              {/* Recorded MUX Observations */}
              {(() => {
                const counts = new Map<number, number>();
                for (const row of summary.sortedReadings) {
                  counts.set(row.selectIndex, (counts.get(row.selectIndex) ?? 0) + 1);
                }
                return summary.sortedReadings.map((r, idx) => {
                  const hasMultiple = (counts.get(r.selectIndex) ?? 0) > 1;
                  const cx = toX(r.selectIndex) + (hasMultiple ? (r.routedInput === 1 ? -8 : 8) : 0);
                  const cy = muxY(r.outputY);
                  return (
                    <g key={r.id}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="6"
                        fill={r.outputY === 1 ? '#10b981' : '#38bdf8'}
                        stroke="#0b1120"
                        strokeWidth="1.5"
                        data-testid={`mux-point-${idx}`}
                      />
                      <text
                        x={cx}
                        y={cy - 11}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="9.5"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        I{r.selectIndex}={r.routedInput}
                      </text>
                    </g>
                  );
                });
              })()}
            </>
          ) : (
            /* DEMUX 4-Channel Activation Grid */
            demuxLanes.map((lane, laneIdx) => {
              const yTop = pad.top + laneIdx * laneH;
              const yLow = yTop + laneH - 10;
              const yHigh = yTop + 14;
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
                    x={pad.left - 12}
                    y={yTop + laneH / 2 + 4}
                    textAnchor="end"
                    fill={lane.color}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {lane.label}
                  </text>
                  {summary.sortedReadings.map((r) => {
                    const bit = r[lane.key];
                    const cx = toX(r.selectIndex);
                    const cy = bit === 1 ? yHigh : yLow;
                    return (
                      <circle
                        key={`${lane.key}-${r.id}`}
                        cx={cx}
                        cy={cy}
                        r={bit === 1 ? 5.5 : 3.5}
                        fill={bit === 1 ? lane.color : '#334155'}
                        stroke="#0b1120"
                        strokeWidth="1.2"
                        data-testid={`demux-point-${lane.key}`}
                      />
                    );
                  })}
                </g>
              );
            })
          )}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Axis Titles */}
          <text
            x={pad.left + plotW / 2}
            y={H - 5}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="600"
          >
            Binary Select Address (S₁S₀)
          </text>
          <text
            x={16}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="600"
            transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
          >
            {isDemux ? 'DEMUX Output Channel' : 'Output Logic Level (Y)'}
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
              Switch Power ON, set S₁S₀ & record ≥3 select addresses to plot routing
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
