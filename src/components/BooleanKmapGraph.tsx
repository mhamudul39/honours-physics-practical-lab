import React from 'react';
import {
  KMAP_COL_LABELS,
  KMAP_GRID_MINTERMS,
  KMAP_ROW_LABELS,
  type KmapReading,
  type KmapSummary,
} from '../utils/booleanKmap';

export interface BooleanKmapGraphProps {
  readings: KmapReading[];
  summary: KmapSummary;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
}

const GROUP_PALETTE = [
  { stroke: '#10b981', fill: '#10b981', badgeBg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300', dot: '#10b981' },
  { stroke: '#38bdf8', fill: '#38bdf8', badgeBg: 'bg-sky-500/15 border-sky-500/40 text-sky-300', dot: '#38bdf8' },
  { stroke: '#fbbf24', fill: '#fbbf24', badgeBg: 'bg-amber-500/15 border-amber-500/40 text-amber-300', dot: '#fbbf24' },
  { stroke: '#a78bfa', fill: '#a78bfa', badgeBg: 'bg-violet-500/15 border-violet-500/40 text-violet-300', dot: '#a78bfa' },
  { stroke: '#f472b6', fill: '#f472b6', badgeBg: 'bg-pink-500/15 border-pink-500/40 text-pink-300', dot: '#f472b6' },
  { stroke: '#22d3ee', fill: '#22d3ee', badgeBg: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300', dot: '#22d3ee' },
];

function sizeName(size: number): string {
  if (size === 16) return 'Full Map (16)';
  if (size === 8) return 'Octet (8)';
  if (size === 4) return 'Quad (4)';
  if (size === 2) return 'Pair (2)';
  return 'Isolated (1)';
}

export const BooleanKmapGraph: React.FC<BooleanKmapGraphProps> = ({
  readings,
  summary,
  selectedIndex,
  onSelectIndex,
}) => {
  const safeIdx = readings.length > 0 ? Math.min(selectedIndex, readings.length - 1) : 0;
  const activeReading = readings[safeIdx];

  if (!activeReading) {
    return (
      <section
        id="graph"
        className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Karnaugh Map Grid with Highlighted Groups
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Gray-Code Axes (00, 01, 11, 10)
          </span>
        </div>
        <div className="rounded-lg border border-dashed border-slate-700/80 bg-[#080d18] p-8 text-center">
          <p className="text-sm text-slate-400">
            Switch +5.0 V Power ON, select minterms in the truth table, and record a Boolean
            minimization reading to display the highlighted Gray-code Karnaugh map grid.
          </p>
        </div>
      </section>
    );
  }

  const numVars = activeReading.numVars;
  const rowLabels = KMAP_ROW_LABELS[numVars];
  const colLabels = KMAP_COL_LABELS[numVars];
  const grid = KMAP_GRID_MINTERMS[numVars];
  const mintermSet = new Set(activeReading.minterms);

  const svgW = 700;
  const svgH = numVars === 3 ? 334 : 438;
  const gridX = 156;
  const gridY = 94;
  const cellW = 108;
  const cellH = numVars === 3 ? 88 : 70;
  const gridW = cellW * 4;
  const gridH = cellH * rowLabels.length;

  // Track badge slots per top-right cell so overlapping prime implicant badges never collide
  const badgeCellCounts = new Map<string, number>();

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Karnaugh Map Grid with Highlighted Groups
          </h2>
          <p className="text-xs text-slate-400">
            Gray-code coordinates with colour-coded power-of-two prime implicant loops (no skipped ticks)
          </p>
        </div>
        <span className="text-xs font-mono text-emerald-300">
          Reading #{safeIdx + 1} · {activeReading.numVars}-Var · F = {activeReading.minimizedSop}
        </span>
      </div>

      {/* Reading selector tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono text-slate-400">Inspect Reading:</span>
        {readings.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            data-testid={`kmap-graph-select-${idx}`}
            onClick={() => onSelectIndex(idx)}
            className={`px-2.5 py-1 rounded-md text-xs font-mono border transition cursor-pointer ${
              idx === safeIdx
                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 font-bold'
                : 'bg-[#080d18] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            #{idx + 1} ({r.minimizedSop.length > 14 ? `${r.minimizedSop.slice(0, 12)}…` : r.minimizedSop})
          </button>
        ))}
      </div>

      {/* Highlighted Gray-Code Karnaugh Map SVG */}
      <div className="rounded-lg border border-slate-800/90 bg-[#080d18] p-2 sm:p-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[680px] mx-auto h-auto block select-none"
          role="img"
          aria-label={`Highlighted ${numVars}-variable Karnaugh map for ${activeReading.mintermsLabel} showing minimized SOP F = ${activeReading.minimizedSop}`}
          data-testid="kmap-live-graph-svg"
        >
          {/* Top Axis Title */}
          <text
            x={gridX + gridW / 2}
            y={28}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="14"
            fontFamily="monospace"
            fontWeight="700"
          >
            {numVars === 3 ? 'Columns BC (Gray Code)' : 'Columns CD (Gray Code)'}
          </text>

          {/* Left Axis Title */}
          <text
            x={32}
            y={gridY + gridH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="14"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 32 ${gridY + gridH / 2})`}
          >
            {numVars === 3 ? 'Row A' : 'Rows AB (Gray Code)'}
          </text>

          {/* Diagonal Header Split (generous clearance from row/col Gray-code ticks) */}
          <line x1={gridX - 66} y1={gridY - 44} x2={gridX} y2={gridY} stroke="#475569" strokeWidth="1.4" />
          <text x={gridX - 10} y={gridY - 28} textAnchor="end" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {numVars === 3 ? 'BC' : 'CD'}
          </text>
          <text x={gridX - 58} y={gridY - 8} textAnchor="start" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {numVars === 3 ? 'A' : 'AB'}
          </text>

          {/* Column Gray-Code Tick Labels (every column labelled, zero skipped ticks) */}
          {colLabels.map((lbl, c) => (
            <g key={`col-lbl-${lbl}`}>
              <text
                x={gridX + c * cellW + cellW / 2}
                y={gridY - 14}
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="14"
                fontFamily="monospace"
                fontWeight="700"
              >
                {lbl}
              </text>
              <line
                x1={gridX + c * cellW + cellW / 2}
                y1={gridY - 6}
                x2={gridX + c * cellW + cellW / 2}
                y2={gridY}
                stroke="#475569"
                strokeWidth="1.4"
              />
            </g>
          ))}

          {/* Row Gray-Code Tick Labels (every row labelled, zero skipped ticks) */}
          {rowLabels.map((lbl, r) => (
            <g key={`row-lbl-${lbl}`}>
              <text
                x={gridX - 16}
                y={gridY + r * cellH + cellH / 2 + 5}
                textAnchor="end"
                fill="#fde68a"
                fontSize="14"
                fontFamily="monospace"
                fontWeight="700"
              >
                {lbl}
              </text>
              <line
                x1={gridX - 7}
                y1={gridY + r * cellH + cellH / 2}
                x2={gridX}
                y2={gridY + r * cellH + cellH / 2}
                stroke="#475569"
                strokeWidth="1.4"
              />
            </g>
          ))}

          {/* Grid Cells */}
          {grid.map((rowArr, r) =>
            rowArr.map((m, c) => {
              const x = gridX + c * cellW;
              const y = gridY + r * cellH;
              const isOne = mintermSet.has(m);
              return (
                <g key={`gcell-${m}`}>
                  <rect
                    x={x}
                    y={y}
                    width={cellW}
                    height={cellH}
                    fill={isOne ? '#0e1f2d' : '#0a1120'}
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                  {/* Minterm index tucked cleanly inside cell/group inset */}
                  <text
                    x={x + 14}
                    y={y + 20}
                    fill="#94a3b8"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    m{m}
                  </text>
                  {/* Cell binary value */}
                  <text
                    x={x + cellW / 2}
                    y={y + cellH / 2 + 9}
                    textAnchor="middle"
                    fill={isOne ? '#34d399' : '#475569'}
                    fontSize="24"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {isOne ? '1' : '0'}
                  </text>
                </g>
              );
            })
          )}

          {/* Highlighted Prime Implicant Group Overlays */}
          {activeReading.groups.map((grp, gIdx) => {
            const palette = GROUP_PALETTE[gIdx % GROUP_PALETTE.length];
            const inset = 4.5 + (gIdx % 4) * 2.5;
            const isWrapped = grp.wrapsCol || grp.wrapsRow;
            return (
              <g key={`overlay-${grp.id}`}>
                {grp.boxes.map((box, bIdx) => {
                  const bx = gridX + box.c0 * cellW + inset;
                  const by = gridY + box.r0 * cellH + inset;
                  const bw = (box.c1 - box.c0 + 1) * cellW - inset * 2;
                  const bh = (box.r1 - box.r0 + 1) * cellH - inset * 2;
                  let badgeX = bx + bw - 26;
                  let badgeY = by + 4;
                  if (bIdx === 0) {
                    const key = `${box.r0}-${box.c1}`;
                    const slot = badgeCellCounts.get(key) ?? 0;
                    badgeCellCounts.set(key, slot + 1);
                    if (slot === 1) {
                      // Place second badge sharing the same corner at bottom-right
                      badgeY = by + bh - 20;
                    } else if (slot >= 2) {
                      // Place additional badges along top-right shifted left cleanly
                      badgeX = Math.max(bx + 28, bx + bw - 26 - (slot - 1) * 25);
                    }
                  }
                  return (
                    <g key={`box-${grp.id}-${bIdx}`}>
                      <rect
                        x={bx}
                        y={by}
                        width={bw}
                        height={bh}
                        rx="9"
                        fill={palette.fill}
                        fillOpacity="0.14"
                        stroke={palette.stroke}
                        strokeWidth="2.3"
                        strokeDasharray={isWrapped ? '7 4' : undefined}
                      />
                      {bIdx === 0 && (
                        <g>
                          <rect
                            x={badgeX}
                            y={badgeY}
                            width="22"
                            height="16"
                            rx="4"
                            fill="#080d18"
                            fillOpacity="0.94"
                            stroke={palette.stroke}
                            strokeWidth="1.2"
                          />
                          <text
                            x={badgeX + 11}
                            y={badgeY + 11.5}
                            textAnchor="middle"
                            fill={palette.stroke}
                            fontSize="9.8"
                            fontFamily="monospace"
                            fontWeight="700"
                          >
                            {grp.id}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Outer Crisp Border */}
          <rect
            x={gridX}
            y={gridY}
            width={gridW}
            height={gridH}
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
          />

          {/* Bottom Summary Caption centered safely inside SVG viewBox */}
          <text
            x={svgW / 2}
            y={gridY + gridH + 28}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="monospace"
          >
            Dashed loops = wrap-around adjacency · Verified {activeReading.verifiedRows}/{activeReading.totalRows} rows ({activeReading.verificationErrorPct.toFixed(2)}% error)
          </text>
        </svg>
      </div>

      {/* Prime Implicant Group Breakdown Legend */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-slate-300 font-semibold">
            Highlighted Prime Implicant Groups ({activeReading.groups.length}):
          </span>
          <span className="text-amber-300">
            Literals: {activeReading.canonicalLiterals} → {activeReading.minimizedLiterals} (
            {activeReading.literalReductionPct.toFixed(2)}% reduction)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {activeReading.groups.map((grp, idx) => {
            const palette = GROUP_PALETTE[idx % GROUP_PALETTE.length];
            return (
              <div
                key={`legend-${grp.id}`}
                className={`rounded-lg border px-3 py-2 text-xs font-mono flex flex-col gap-1 ${palette.badgeBg}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">
                    {grp.id}: {grp.term}
                  </span>
                  <span className="opacity-85">
                    {sizeName(grp.size)}
                    {grp.wrapsCol || grp.wrapsRow ? ' · Wrap' : ''}
                  </span>
                </div>
                <div className="text-[11px] opacity-85">
                  Cells: m({grp.minterms.join(', ')}) · {grp.isEssential ? 'Essential PI' : 'Cover PI'}
                </div>
              </div>
            );
          })}
        </div>
        {summary.count > 1 && (
          <p className="text-xs font-mono text-slate-400 pt-1">
            Dataset mean literal reduction across {summary.count} recorded Boolean functions:{' '}
            <strong className="text-emerald-300">{summary.meanLiteralReductionPct.toFixed(2)}%</strong>{' '}
            · Total verified truth-table rows:{' '}
            <strong className="text-cyan-300">
              {summary.totalVerifiedRows}/{summary.totalCheckedRows}
            </strong>
          </p>
        )}
      </div>
    </section>
  );
};
