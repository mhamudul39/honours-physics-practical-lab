import React from 'react';
import {
  FLIP_FLOP_SPECS,
  type FlipFlopTimingSample,
  type FlipFlopType,
} from '../utils/sequentialFlipFlops';

interface SequentialFlipFlopsGraphProps {
  ffType: FlipFlopType;
  samples: FlipFlopTimingSample[];
}

export const SequentialFlipFlopsGraph: React.FC<SequentialFlipFlopsGraphProps> = ({
  ffType,
  samples,
}) => {
  const spec = FLIP_FLOP_SPECS[ffType];
  const visible = samples.slice(-8);

  // Plot geometry (viewBox 0 0 760 340)
  const padL = 94;
  const padR = 26;
  const plotW = 760 - padL - padR; // 640
  const nSlots = Math.max(4, visible.length);
  const slotW = plotW / nSlots;

  const tracks = spec.inputBLabel
    ? [
        { id: 'clk', label: 'CLK', color: '#fbbf24', yHi: 44, yLo: 78 },
        { id: 'inA', label: spec.inputALabel, color: '#38bdf8', yHi: 108, yLo: 142 },
        { id: 'inB', label: spec.inputBLabel, color: '#a78bfa', yHi: 172, yLo: 206 },
        { id: 'q', label: 'Q (Out)', color: '#10b981', yHi: 236, yLo: 274 },
      ]
    : [
        { id: 'clk', label: 'CLK', color: '#fbbf24', yHi: 52, yLo: 94 },
        { id: 'inA', label: spec.inputALabel, color: '#38bdf8', yHi: 134, yLo: 176 },
        { id: 'q', label: 'Q (Out)', color: '#10b981', yHi: 218, yLo: 266 },
      ];

  const buildClockPath = (yHi: number, yLo: number) => {
    if (visible.length === 0) return '';
    const pts: string[] = [];
    visible.forEach((s, idx) => {
      const x0 = padL + idx * slotW;
      const xMid = x0 + slotW * 0.5;
      const x1 = x0 + slotW;
      if (s.asyncOverride) {
        pts.push(`${idx === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${yLo}`);
        pts.push(`L ${x1.toFixed(1)} ${yLo}`);
      } else if (spec.edgeType === 'rising') {
        // Rising edge at xMid
        pts.push(`${idx === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${yLo}`);
        pts.push(`L ${xMid.toFixed(1)} ${yLo}`);
        pts.push(`L ${xMid.toFixed(1)} ${yHi}`);
        pts.push(`L ${(x0 + slotW * 0.85).toFixed(1)} ${yHi}`);
        pts.push(`L ${(x0 + slotW * 0.85).toFixed(1)} ${yLo}`);
        pts.push(`L ${x1.toFixed(1)} ${yLo}`);
      } else {
        // Falling edge at xMid
        pts.push(`${idx === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${yLo}`);
        pts.push(`L ${(x0 + slotW * 0.15).toFixed(1)} ${yLo}`);
        pts.push(`L ${(x0 + slotW * 0.15).toFixed(1)} ${yHi}`);
        pts.push(`L ${xMid.toFixed(1)} ${yHi}`);
        pts.push(`L ${xMid.toFixed(1)} ${yLo}`);
        pts.push(`L ${x1.toFixed(1)} ${yLo}`);
      }
    });
    return pts.join(' ');
  };

  const buildLevelPath = (
    values: Array<number | null>,
    yHi: number,
    yLo: number,
    shiftAtEdge: boolean
  ) => {
    if (visible.length === 0) return '';
    const pts: string[] = [];
    let prevY: number | null = null;
    visible.forEach((s, idx) => {
      const x0 = padL + idx * slotW;
      const xEdge = x0 + (s.asyncOverride ? slotW * 0.2 : slotW * 0.5);
      const x1 = x0 + slotW;
      if (shiftAtEdge) {
        const yBefore = s.qBefore === 1 ? yHi : yLo;
        const yAfter = s.qAfter === null ? (yHi + yLo) / 2 : s.qAfter === 1 ? yHi : yLo;
        if (idx === 0) {
          pts.push(`M ${x0.toFixed(1)} ${yBefore}`);
        } else if (prevY !== null && prevY !== yBefore) {
          pts.push(`L ${x0.toFixed(1)} ${yBefore}`);
        }
        pts.push(`L ${xEdge.toFixed(1)} ${yBefore}`);
        pts.push(`L ${xEdge.toFixed(1)} ${yAfter}`);
        pts.push(`L ${x1.toFixed(1)} ${yAfter}`);
        prevY = yAfter;
      } else {
        const v = values[idx];
        const y = v === 1 ? yHi : yLo;
        if (idx === 0) {
          pts.push(`M ${x0.toFixed(1)} ${y}`);
        } else if (prevY !== null && prevY !== y) {
          pts.push(`L ${x0.toFixed(1)} ${y}`);
        }
        pts.push(`L ${x1.toFixed(1)} ${y}`);
        prevY = y;
      }
    });
    return pts.join(' ');
  };

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Digital Timing Diagram (CLK, Inputs &amp; Q)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Output Q updates strictly at active {spec.edgeLabel.toLowerCase()} clock transitions (vertical dashed guides) or active-LOW PRE&apos;/CLR&apos; overrides
          </p>
        </div>

        <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
          {spec.shortName} · {spec.edgeLabel}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox="0 0 760 340"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Digital timing waveform showing CLK, ${spec.inputALabel}${
            spec.inputBLabel ? `, ${spec.inputBLabel}` : ''
          }, and Q versus clock cycle`}
          data-testid="ff-graph-svg"
        >
          <rect x="0" y="0" width="760" height="340" rx="10" fill="#070d1a" />

          {/* Track horizontal guides & labels */}
          {tracks.map((tr) => (
            <g key={tr.id}>
              <rect
                x={padL}
                y={tr.yHi - 6}
                width={plotW}
                height={tr.yLo - tr.yHi + 12}
                fill="#0b1326"
                stroke="#1e293b"
              />
              <text
                x={padL - 12}
                y={(tr.yHi + tr.yLo) / 2 + 4}
                textAnchor="end"
                fill={tr.color}
                fontSize="12"
                fontFamily="monospace"
                fontWeight="700"
              >
                {tr.label}
              </text>
              <text x={padL - 58} y={tr.yHi + 3} fill="#64748b" fontSize="9.5" fontFamily="monospace">
                1
              </text>
              <text x={padL - 58} y={tr.yLo + 3} fill="#64748b" fontSize="9.5" fontFamily="monospace">
                0
              </text>
            </g>
          ))}

          {/* Active clock edge vertical dashed markers & X cycle labels */}
          {visible.map((s, idx) => {
            const xEdge = padL + idx * slotW + (s.asyncOverride ? slotW * 0.2 : slotW * 0.5);
            return (
              <g key={`edge-${s.step}-${idx}`}>
                <line
                  x1={xEdge}
                  y1="32"
                  x2={xEdge}
                  y2="290"
                  stroke={s.forbidden ? '#f43f5e' : s.asyncOverride ? '#f472b6' : '#f59e0b'}
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                  opacity="0.7"
                />
                <text
                  x={padL + idx * slotW + slotW / 2}
                  y="306"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="monospace"
                >
                  {s.asyncOverride ? `A${s.step}` : `C${s.step}`}
                </text>
              </g>
            );
          })}

          {visible.length > 0 ? (
            <>
              {tracks.map((tr) => {
                if (tr.id === 'clk') {
                  return (
                    <path
                      key={tr.id}
                      d={buildClockPath(tr.yHi, tr.yLo)}
                      fill="none"
                      stroke={tr.color}
                      strokeWidth="2.4"
                    />
                  );
                }
                if (tr.id === 'inA') {
                  return (
                    <path
                      key={tr.id}
                      d={buildLevelPath(
                        visible.map((s) => s.inA),
                        tr.yHi,
                        tr.yLo,
                        false
                      )}
                      fill="none"
                      stroke={tr.color}
                      strokeWidth="2.2"
                    />
                  );
                }
                if (tr.id === 'inB') {
                  return (
                    <path
                      key={tr.id}
                      d={buildLevelPath(
                        visible.map((s) => s.inB),
                        tr.yHi,
                        tr.yLo,
                        false
                      )}
                      fill="none"
                      stroke={tr.color}
                      strokeWidth="2.2"
                    />
                  );
                }
                return (
                  <path
                    key={tr.id}
                    d={buildLevelPath([], tr.yHi, tr.yLo, true)}
                    fill="none"
                    stroke={tr.color}
                    strokeWidth="2.8"
                  />
                );
              })}
            </>
          ) : (
            <text
              x={padL + plotW / 2}
              y="165"
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Switch +5 V Power ON and apply clock edges to plot live timing waveforms
            </text>
          )}

          <text
            x={padL + plotW / 2}
            y="328"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            Clock Cycle Index (C = Synchronous Clock Edge, A = Async PRE&apos;/CLR&apos;)
          </text>
        </svg>
      </div>
    </section>
  );
};
