import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  KMAP_COL_LABELS,
  KMAP_GRID_MINTERMS,
  KMAP_ROW_LABELS,
  KMAP_VAR_NAMES,
  formatMintermSum,
  type KmapEvaluation,
  type KmapNumVars,
} from '../utils/booleanKmap';

export interface BooleanKmapSvgProps {
  powerOn: boolean;
  numVars: KmapNumVars;
  minterms: number[];
  evaluation: KmapEvaluation | null;
}

const MINI_GROUP_COLORS = ['#10b981', '#38bdf8', '#fbbf24', '#a78bfa', '#f472b6', '#22d3ee'];

export const BooleanKmapSvg: React.FC<BooleanKmapSvgProps> = ({
  powerOn,
  numVars,
  minterms,
  evaluation,
}) => {
  const varNames = KMAP_VAR_NAMES[numVars];
  const rowLabels = KMAP_ROW_LABELS[numVars];
  const colLabels = KMAP_COL_LABELS[numVars];
  const grid = KMAP_GRID_MINTERMS[numVars];
  const mintermSet = new Set(minterms);
  const totalRows = 1 << numVars;

  // Mini K-map grid coordinates inside module 3 (x=400..586, y=78..292)
  const gx = 434;
  const gy = numVars === 3 ? 150 : 136;
  const cellW = 34;
  const cellH = numVars === 3 ? 42 : 28;

  const statusText = !powerOn
    ? 'SWITCH +5 V ON'
    : minterms.length === 0
    ? 'SELECT MINTERMS'
    : evaluation && evaluation.mismatchedRows === 0
    ? `VERIFIED ${evaluation.verifiedRows}/${evaluation.totalRows} ROWS`
    : 'ANALYZING';

  const statusColor = !powerOn
    ? '#94a3b8'
    : minterms.length === 0
    ? '#fbbf24'
    : '#34d399';

  const shortMintermText =
    minterms.length === 0
      ? 'Σm(none)'
      : minterms.length <= 7
      ? formatMintermSum(minterms)
      : `Σm(${minterms.slice(0, 5).join(',')},…+${minterms.length - 5})`;

  const shortSop =
    powerOn && evaluation
      ? evaluation.minimizedSop.length > 22
        ? `${evaluation.minimizedSop.slice(0, 20)}…`
        : evaluation.minimizedSop
      : '—';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-1.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-1 sm:px-0 pb-2 mb-2 border-b border-slate-800/80">
        <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tracking-wide">
          DIGITAL LOGIC TRAINER &amp; KARNAUGH MAP BENCH
        </span>
        <span className="text-xs font-mono text-slate-400">
          {numVars}-Variable F({varNames.join(',')}) · {totalRows} States
        </span>
      </div>

      <svg
        viewBox="0 0 820 390"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Digital logic trainer schematic showing variable input selector, truth table panel, Gray-code Karnaugh map grid, and minimized SOP gate verifier"
        data-testid="kmap-apparatus-svg"
      >
        <defs>
          <marker
            id="kmap-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={powerOn ? '#34d399' : '#64748b'} />
          </marker>
        </defs>

        {/* Outer Bench Frame */}
        <rect x="8" y="8" width="804" height="374" rx="14" fill="#0d1526" stroke="#1e293b" strokeWidth="1.5" />

        {/* Top +5V Power Supply Bar */}
        <HighlightGroup partKey="powerSwitch">
          <rect
            x="24"
            y="22"
            width="772"
            height="40"
            rx="8"
            fill="#111c33"
            stroke={powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.3"
          />
          <circle cx="46" cy="42" r="6" fill={powerOn ? '#10b981' : '#64748b'} />
          <text x="62" y="46" fill={powerOn ? '#e2e8f0' : '#94a3b8'} fontSize="13" fontFamily="monospace" fontWeight="700">
            DIGITAL LOGIC TRAINER +5.0 V SUPPLY (VCC / GND): {powerOn ? 'POWER ON' : 'POWER OFF'}
          </text>
          <text
            x="780"
            y="46"
            textAnchor="end"
            fill={statusColor}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {statusText}
          </text>
        </HighlightGroup>

        {/* 1. VARIABLE SELECTOR & INPUT SWITCHES */}
        <HighlightGroup partKey="varSelector">
          <rect
            x="24"
            y="78"
            width="160"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="104" y="100" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
            VARIABLE INPUTS
          </text>
          <text x="104" y="115" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {numVars}-Var Mode ({totalRows} rows)
          </text>

          {/* Variable LED switches */}
          <rect x="36" y="126" width="136" height="114" rx="6" fill="#09101f" stroke="#1e293b" />
          {['A', 'B', 'C', 'D'].map((v, idx) => {
            const active = idx < numVars;
            const y = 148 + idx * 24;
            return (
              <g key={v}>
                <circle
                  cx="56"
                  cy={y - 3}
                  r="5.5"
                  fill={active && powerOn ? '#10b981' : '#1e293b'}
                  stroke={active ? (powerOn ? '#34d399' : '#64748b') : '#334155'}
                  strokeWidth="1.2"
                />
                <text
                  x="72"
                  y={y + 1}
                  fill={active ? '#e2e8f0' : '#475569'}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  SW {v}
                </text>
                <text
                  x="160"
                  y={y + 1}
                  textAnchor="end"
                  fill={active ? (powerOn ? '#38bdf8' : '#64748b') : '#334155'}
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  {active ? (idx === 0 ? 'MSB' : idx === numVars - 1 ? 'LSB' : 'BIT') : 'UNUSED'}
                </text>
              </g>
            );
          })}

          <rect x="36" y="251" width="136" height="30" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="104" y="270" textAnchor="middle" fill="#bae6fd" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            F({varNames.join(', ')}) · 2^{numVars}
          </text>
        </HighlightGroup>

        {/* Connector 1 -> 2 */}
        <line
          x1="184"
          y1="184"
          x2="202"
          y2="184"
          stroke={powerOn ? '#38bdf8' : '#64748b'}
          strokeWidth="2.1"
          markerEnd="url(#kmap-arrow)"
        />

        {/* 2. TRUTH TABLE INPUT MODULE */}
        <HighlightGroup partKey="truthTable">
          <rect
            x="206"
            y="78"
            width="170"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="291" y="100" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="700">
            TRUTH TABLE
          </text>
          <text x="291" y="115" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {minterms.length} Active Minterms
          </text>

          {/* Compact truth-table LED matrix */}
          <rect x="218" y="126" width="146" height="114" rx="6" fill="#09101f" stroke="#1e293b" />
          {Array.from({ length: totalRows }, (_, m) => {
            const cols = 4;
            const rIdx = Math.floor(m / cols);
            const cIdx = m % cols;
            const bx = 226 + cIdx * 34;
            const by = numVars === 3 ? 148 + rIdx * 40 : 134 + rIdx * 26;
            const bh = numVars === 3 ? 30 : 21;
            const isOne = mintermSet.has(m);
            return (
              <g key={`tt-${m}`}>
                <rect
                  x={bx}
                  y={by}
                  width="28"
                  height={bh}
                  rx="4"
                  fill={isOne ? (powerOn ? '#064e3b' : '#1e293b') : '#0f172a'}
                  stroke={isOne ? (powerOn ? '#10b981' : '#64748b') : '#1e293b'}
                  strokeWidth="1.1"
                />
                <text
                  x={bx + 14}
                  y={by + (numVars === 3 ? 13 : 10)}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  m{m}
                </text>
                <text
                  x={bx + 14}
                  y={by + (numVars === 3 ? 25 : 18.5)}
                  textAnchor="middle"
                  fill={isOne ? (powerOn ? '#34d399' : '#cbd5e1') : '#475569'}
                  fontSize={numVars === 3 ? '10' : '8.8'}
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {isOne ? '1' : '0'}
                </text>
              </g>
            );
          })}

          <rect x="218" y="251" width="146" height="30" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="291" y="270" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            {shortMintermText}
          </text>
        </HighlightGroup>

        {/* Connector 2 -> 3 */}
        <line
          x1="376"
          y1="184"
          x2="394"
          y2="184"
          stroke={powerOn ? '#fbbf24' : '#64748b'}
          strokeWidth="2.1"
          markerEnd="url(#kmap-arrow)"
        />

        {/* 3. GRAY-CODE K-MAP GRID MODULE */}
        <HighlightGroup partKey="kmapBoard">
          <rect
            x="398"
            y="78"
            width="186"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#a78bfa' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="491" y="100" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontFamily="monospace" fontWeight="700">
            GRAY-CODE K-MAP
          </text>
          <text x="491" y="114" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            {numVars === 3 ? 'A \\ BC (00,01,11,10)' : 'AB \\ CD (00,01,11,10)'}
          </text>

          {/* Column Gray Headers */}
          {colLabels.map((cl, c) => (
            <text
              key={`mc-${cl}`}
              x={gx + c * cellW + cellW / 2}
              y={gy - 6}
              textAnchor="middle"
              fill="#a78bfa"
              fontSize="8.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {cl}
            </text>
          ))}

          {/* Row Gray Headers */}
          {rowLabels.map((rl, r) => (
            <text
              key={`mr-${rl}`}
              x={gx - 6}
              y={gy + r * cellH + cellH / 2 + 3}
              textAnchor="end"
              fill="#a78bfa"
              fontSize="8.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {rl}
            </text>
          ))}

          {/* K-map Cells */}
          {grid.map((rowArr, r) =>
            rowArr.map((m, c) => {
              const cx = gx + c * cellW;
              const cy = gy + r * cellH;
              const isOne = mintermSet.has(m);
              return (
                <g key={`kcell-${m}`}>
                  <rect
                    x={cx}
                    y={cy}
                    width={cellW}
                    height={cellH}
                    fill={isOne && powerOn ? '#0c2330' : '#09101f'}
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <text
                    x={cx + cellW / 2}
                    y={cy + cellH / 2 + 4}
                    textAnchor="middle"
                    fill={powerOn ? (isOne ? '#34d399' : '#475569') : '#334155'}
                    fontSize={numVars === 3 ? '12.5' : '11'}
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {powerOn ? (isOne ? '1' : '0') : '·'}
                  </text>
                </g>
              );
            })
          )}

          {/* Mini Group Highlights (ONLY when Power is ON — zero answer leakage!) */}
          {powerOn &&
            evaluation &&
            evaluation.groups.map((grp, gIdx) => {
              const color = MINI_GROUP_COLORS[gIdx % MINI_GROUP_COLORS.length];
              const inset = 2 + (gIdx % 3) * 1.6;
              return grp.boxes.map((box, bIdx) => (
                <rect
                  key={`mg-${grp.id}-${bIdx}`}
                  x={gx + box.c0 * cellW + inset}
                  y={gy + box.r0 * cellH + inset}
                  width={(box.c1 - box.c0 + 1) * cellW - inset * 2}
                  height={(box.r1 - box.r0 + 1) * cellH - inset * 2}
                  rx="4"
                  fill={color}
                  fillOpacity="0.14"
                  stroke={color}
                  strokeWidth="1.6"
                  strokeDasharray={grp.wrapsCol || grp.wrapsRow ? '3 2' : undefined}
                />
              ));
            })}

          <rect x="410" y="253" width="162" height="28" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="491" y="271" textAnchor="middle" fill="#c4b5fd" fontSize="9.8" fontFamily="monospace" fontWeight="700">
            {powerOn && evaluation
              ? `${evaluation.groups.length} Prime Implicant(s)`
              : 'Power OFF · Standby'}
          </text>
        </HighlightGroup>

        {/* Connector 3 -> 4 */}
        <line
          x1="584"
          y1="184"
          x2="602"
          y2="184"
          stroke={powerOn && evaluation ? '#34d399' : '#64748b'}
          strokeWidth="2.1"
          markerEnd="url(#kmap-arrow)"
        />

        {/* 4. MINIMIZED SOP GATE VERIFIER */}
        <HighlightGroup partKey="gateVerifier">
          <rect
            x="606"
            y="78"
            width="190"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn && evaluation ? '#10b981' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="701" y="100" textAnchor="middle" fill="#34d399" fontSize="12" fontFamily="monospace" fontWeight="700">
            SOP GATE VERIFIER
          </text>
          <text x="701" y="115" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            AND-OR Hardware Check
          </text>

          {/* Mini AND -> OR gate diagram */}
          <rect x="618" y="126" width="166" height="72" rx="6" fill="#060d18" stroke="#1e293b" />
          {/* Two AND blocks */}
          <path
            d="M 632 138 L 650 138 A 9 9 0 0 1 650 156 L 632 156 Z"
            fill="#111c33"
            stroke={powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.5"
          />
          <path
            d="M 632 166 L 650 166 A 9 9 0 0 1 650 184 L 632 184 Z"
            fill="#111c33"
            stroke={powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.5"
          />
          {/* Wires to OR gate */}
          <path d="M 659 147 L 682 147 L 682 157 L 698 157" fill="none" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.4" />
          <path d="M 659 175 L 682 175 L 682 167 L 698 167" fill="none" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.4" />
          {/* OR gate */}
          <path
            d="M 694 148 Q 703 162 694 176 L 714 176 Q 730 169 736 162 Q 730 155 714 148 Z"
            fill="#111c33"
            stroke={powerOn ? '#10b981' : '#475569'}
            strokeWidth="1.6"
          />
          <line x1="736" y1="162" x2="758" y2="162" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.8" />
          <circle
            cx="766"
            cy="162"
            r="6.5"
            fill={powerOn && evaluation && evaluation.mismatchedRows === 0 ? '#10b981' : '#1e293b'}
            stroke={powerOn ? '#34d399' : '#475569'}
            strokeWidth="1.4"
          />
          <text x="766" y="184" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            LED F
          </text>

          {/* Minimized SOP & Verification Readout Box */}
          <rect x="618" y="206" width="166" height="75" rx="6" fill="#111c33" stroke="#1e293b" />
          <text x="701" y="224" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
            Minimized SOP
          </text>
          <text
            x="701"
            y="244"
            textAnchor="middle"
            fill={powerOn && evaluation ? '#34d399' : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn && evaluation ? `F = ${shortSop}` : 'F = —'}
          </text>
          <text x="701" y="266" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace">
            {powerOn && evaluation
              ? `Match ${evaluation.verifiedRows}/${evaluation.totalRows} · −${evaluation.literalReductionPct.toFixed(1)}% Lits`
              : 'Power OFF · Unverified'}
          </text>
        </HighlightGroup>

        {/* Bottom Rule / Formula Banner */}
        <rect x="24" y="308" width="772" height="60" rx="8" fill="#111c33" stroke="#1e293b" strokeWidth="1.2" />
        <text x="40" y="330" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
          KARNAUGH MAP MINIMIZATION LAW · POWERS OF TWO (2^k) &amp; PRIME IMPLICANTS
        </text>
        <text x="40" y="352" fill="#cbd5e1" fontSize="12" fontFamily="monospace">
          Adjacency: XY + XY&apos; = X | Group 2^k cells (1, 2, 4, 8, 16) → eliminates k literals | Verify all 2^{numVars} rows
        </text>
      </svg>
    </div>
  );
};
