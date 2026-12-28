import React from 'react';
import {
  GaussLiveState,
  getVariableNames,
} from '../utils/gaussElimination';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface GaussEliminationSvgProps {
  live: GaussLiveState;
}

function fmtCell(v: number): string {
  if (!Number.isFinite(v)) return '0';
  const cleaned = Math.abs(v) < 1e-9 ? 0 : v;
  if (Math.abs(cleaned - Math.round(cleaned)) < 1e-4) {
    return String(Math.round(cleaned));
  }
  return cleaned.toFixed(2);
}

export const GaussEliminationSvg: React.FC<GaussEliminationSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const vars = getVariableNames(live.size);
  const step = live.currentStageStep;
  const mat = live.displayedAugmented;

  const solPreview =
    live.powerOn && live.solution
      ? live.solution.map((v, i) => `${vars[i]}=${fmtCell(v)}`).join(' · ')
      : null;

  const mobilePanel = (
    <MobileReadoutPanel
      title="GAUSS ELIMINATION SOLVER READOUT"
      status={{
        text: !live.powerOn
          ? 'SOLVER OFF'
          : live.singular
            ? 'SINGULAR MATRIX'
            : step?.kind === 'back-substitution' && solPreview
              ? solPreview
              : step?.label ?? 'READY',
        tone: !live.powerOn ? 'slate' : live.singular ? 'rose' : 'emerald',
      }}
      note={live.statusText}
      items={[
        { label: 'System Size', value: `${live.size}×${live.size} Linear System`, tone: 'sky' },
        {
          label: 'Active Stage',
          value: live.powerOn && step ? step.label : 'Standby (OFF)',
          tone: 'amber',
        },
        {
          label: 'Pivot / Swap',
          value:
            live.powerOn && step && step.pivotValue !== null
              ? step.swapped
                ? `R${step.pivotRowTo}↔R${step.pivotRowFrom} (${step.pivotValue.toFixed(2)})`
                : `Row ${step.pivotRowTo} (${step.pivotValue.toFixed(2)})`
              : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Max Residual ‖Ax−b‖∞',
          value:
            live.powerOn && live.maxResidual !== null
              ? live.maxResidual.toExponential(2)
              : '—',
          tone: live.powerOn && live.maxResidual !== null ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  // Matrix layout geometry inside center screen x = 148..336, y = 58..154
  const n = live.size;
  const cols = n + 1;
  const cellW = n === 3 ? 40 : 33;
  const cellH = n === 3 ? 25 : 20;
  const gridW = cols * cellW + 8; // +8 gap for augmented bar
  const gridStartX = 242 - gridW / 2;
  const gridStartY = 66 + (n === 3 ? 6 : 2);
  const dividerX = gridStartX + n * cellW + 4;

  const pivotColIdx =
    live.powerOn && step && step.columnIndex !== null ? step.columnIndex - 1 : -1;

  return (
    <ApparatusDiagramFrame
      title="Gauss Elimination with Partial Pivoting & Back-Substitution Matrix Workbench"
      testIdPrefix="gauss"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Gauss elimination solver workbench showing input augmented matrix, partial pivoting comparator, upper-triangular elimination display, and back-substitution residual verifier"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.6"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.4"
        >
          GAUSS SOLVER · {live.size}×{live.size} SYSTEM · STAGE {live.activeStage}/{live.size} ·{' '}
          {!live.powerOn ? 'POWER OFF' : live.singular ? 'SINGULAR' : 'ACTIVE'}
        </text>

        {/* Left Top: Input System Register */}
        <HighlightGroup partKey="matrixInput">
          <rect
            x="14"
            y="38"
            width="116"
            height="72"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="72" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            MATRIX [A | b]
          </text>
          <text x="72" y="72" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace" fontWeight="700">
            {live.size}×{live.size} System
          </text>
          <text x="72" y="88" textAnchor="middle" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
            Vars: {vars.join(', ')}
          </text>
          <text x="72" y="101" textAnchor="middle" fill="#fbbf24" fontSize="7.1" fontFamily="monospace">
            A x = b Input
          </text>
        </HighlightGroup>

        {/* Left Bottom: Partial Pivoting Comparator */}
        <HighlightGroup partKey="pivotUnit">
          <rect
            x="14"
            y="118"
            width="116"
            height="76"
            rx="8"
            fill="#111827"
            stroke={live.powerOn && step?.swapped ? '#fbbf24' : live.powerOn ? '#34d399' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="72" y="134" textAnchor="middle" fill="#fde68a" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            PARTIAL PIVOTING
          </text>
          <text x="72" y="152" textAnchor="middle" fill={live.powerOn ? '#f8fafc' : '#64748b'} fontSize="8.8" fontFamily="monospace" fontWeight="700">
            {!live.powerOn
              ? 'STANDBY'
              : live.singular
                ? 'ZERO PIVOT'
                : step?.kind === 'back-substitution'
                  ? 'UPPER [U | c]'
                  : step?.swapped
                    ? `SWAP R${step.pivotRowTo} ↔ R${step.pivotRowFrom}`
                    : `PIVOT ROW ${step?.pivotRowTo ?? 1}`}
          </text>
          <text x="72" y="168" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace">
            {live.powerOn && step?.pivotValue !== null && step?.pivotValue !== undefined
              ? `a_kk = ${step.pivotValue.toFixed(2)}`
              : 'max |a_rk| check'}
          </text>
          <text x="72" y="183" textAnchor="middle" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            Keeps |m_ik| ≤ 1
          </text>
        </HighlightGroup>

        {/* Connectors */}
        <line x1="130" y1="92" x2="144" y2="92" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="2" />
        <line x1="340" y1="112" x2="352" y2="112" stroke={live.powerOn ? '#34d399' : '#475569'} strokeWidth="2" />

        {/* Center: Forward Elimination Processor & Live Augmented Matrix */}
        <HighlightGroup partKey="eliminationCore">
          <rect
            x="144"
            y="38"
            width="196"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? (live.singular ? '#f43f5e' : '#34d399') : '#475569'}
            strokeWidth="1.7"
          />
          <text x="242" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.7" fontFamily="monospace" fontWeight="700">
            {live.powerOn && step
              ? step.kind === 'back-substitution'
                ? 'UPPER TRIANGULAR [U | c]'
                : `REDUCED MATRIX [A^(${step.stageIndex}) | b^(${step.stageIndex})]`
              : 'INITIAL AUGMENTED [A | b]'}
          </text>

          {/* Matrix Screen */}
          <rect x="152" y="60" width="180" height="98" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />

          {/* Matrix brackets */}
          <path
            d={`M ${gridStartX - 3} ${gridStartY - 2} L ${gridStartX - 7} ${gridStartY - 2} L ${gridStartX - 7} ${gridStartY + n * cellH + 2} L ${gridStartX - 3} ${gridStartY + n * cellH + 2}`}
            fill="none"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <path
            d={`M ${gridStartX + gridW + 3} ${gridStartY - 2} L ${gridStartX + gridW + 7} ${gridStartY - 2} L ${gridStartX + gridW + 7} ${gridStartY + n * cellH + 2} L ${gridStartX + gridW + 3} ${gridStartY + n * cellH + 2}`}
            fill="none"
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Vertical augmented divider */}
          <line
            x1={dividerX}
            y1={gridStartY}
            x2={dividerX}
            y2={gridStartY + n * cellH}
            stroke="#fbbf24"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />

          {/* Matrix cells */}
          {mat.slice(0, n).map((row, r) => (
            <g key={`m-row-${r}`}>
              {live.powerOn && pivotColIdx === r && (
                <rect
                  x={gridStartX - 1}
                  y={gridStartY + r * cellH + 1}
                  width={gridW + 2}
                  height={cellH - 2}
                  rx="2"
                  fill="#f59e0b"
                  fillOpacity="0.14"
                />
              )}
              {row.slice(0, cols).map((val, c) => {
                const isBCol = c === n;
                const cx = gridStartX + c * cellW + (isBCol ? 8 : 0) + cellW / 2;
                const cy = gridStartY + r * cellH + cellH / 2 + 3.2;
                const isPivotCell = live.powerOn && r === c && (pivotColIdx === r || step?.kind === 'back-substitution');
                const isElimZero =
                  live.powerOn && !isBCol && r > c && Math.abs(val) < 1e-9 && (step?.kind === 'back-substitution' || c <= pivotColIdx);

                return (
                  <g key={`cell-${r}-${c}`}>
                    {isPivotCell && (
                      <rect
                        x={cx - cellW / 2 + 2}
                        y={gridStartY + r * cellH + 2}
                        width={cellW - 4}
                        height={cellH - 4}
                        rx="2"
                        fill="#78350f"
                        stroke="#fbbf24"
                        strokeWidth="0.9"
                      />
                    )}
                    <text
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      fill={
                        isPivotCell
                          ? '#fef08a'
                          : isElimZero
                            ? '#34d399'
                            : isBCol
                              ? '#7dd3fc'
                              : '#e2e8f0'
                      }
                      fontSize={n === 3 ? '9.2' : '7.9'}
                      fontFamily="monospace"
                      fontWeight={isPivotCell || isElimZero ? '700' : '500'}
                    >
                      {fmtCell(val)}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}

          {/* Multipliers footer */}
          <text x="156" y="173" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
            {live.powerOn && step
              ? step.kind === 'back-substitution'
                ? 'Back Sub: x_i = (c_i − Σ U_ij x_j)/U_ii'
                : `Multipliers: ${step.multipliers.map((m) => `m${m.row}${step.columnIndex}=${m.factor.toFixed(2)}`).join(' ')}`
              : 'Power OFF — showing unreduced [A | b]'}
          </text>
          <text x="156" y="186" fill="#34d399" fontSize="7.1" fontFamily="monospace">
            {live.powerOn ? 'Green zeros = eliminated lower triangle' : 'Switch Workbench ON to reduce'}
          </text>
        </HighlightGroup>

        {/* Right: Back-Substitution & Residual Verifier */}
        <HighlightGroup partKey="backSubUnit">
          <rect
            x="352"
            y="38"
            width="146"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn && live.solution ? '#10b981' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="425" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            SOLUTION & RESIDUAL
          </text>

          <rect x="362" y="61" width="126" height="84" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.1" />

          {live.powerOn && live.solution ? (
            live.solution.map((v, i) => (
              <g key={`sol-${i}`} transform={`translate(0, ${78 + i * (n === 3 ? 21 : 17)})`}>
                <text x="372" y="0" fill="#7dd3fc" fontSize="9.2" fontFamily="monospace" fontWeight="700">
                  {vars[i]} =
                </text>
                <text
                  x="478"
                  y="0"
                  textAnchor="end"
                  fill="#34d399"
                  fontSize="9.8"
                  fontFamily="monospace"
                  fontWeight="700"
                  data-testid={`gauss-svg-sol-${i}`}
                >
                  {v.toFixed(4)}
                </text>
              </g>
            ))
          ) : (
            <g>
              <text x="425" y="98" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace" fontWeight="700">
                {!live.powerOn ? '—' : live.singular ? 'SINGULAR' : 'ELIMINATING…'}
              </text>
              <text x="425" y="115" textAnchor="middle" fill="#475569" fontSize="7.2" fontFamily="monospace">
                {!live.powerOn ? 'Power OFF' : 'Run Back Sub stage'}
              </text>
            </g>
          )}

          <text x="364" y="162" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
            Max |Ax − b|:
          </text>
          <text x="486" y="162" textAnchor="end" fill="#fbbf24" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.maxResidual !== null ? live.maxResidual.toExponential(1) : '—'}
          </text>
          <text x="425" y="182" textAnchor="middle" fill={live.powerOn && live.solution ? '#34d399' : '#64748b'} fontSize="7.4" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.solution ? 'SUBSTITUTION VERIFIED' : 'AWAITING BACK SUB'}
          </text>
        </HighlightGroup>

        {/* Bottom Left: Workbench Power Supply */}
        <HighlightGroup partKey="workbenchPower">
          <rect
            x="14"
            y="208"
            width="232"
            height="54"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.5"
          />
          <text
            x="130"
            y="224"
            textAnchor="middle"
            fill={live.powerOn ? '#6ee7b7' : '#fda4af'}
            fontSize="8.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            GAUSS SOLVER WORKBENCH POWER
          </text>
          <text
            x="130"
            y="241"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#f43f5e'}
            fontSize="11.6"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'SOLVER ONLINE' : 'POWER OFF'}
          </text>
          <text x="130" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Partial Pivoting Enabled · O(n³) Elimination
          </text>
        </HighlightGroup>

        {/* Bottom Right: Stage Pipeline Card */}
        <rect
          x="260"
          y="208"
          width="238"
          height="54"
          rx="8"
          fill="#111827"
          stroke="#334155"
          strokeWidth="1.5"
        />
        <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
          ELIMINATION PIPELINE ({live.size} STAGES)
        </text>
        <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontFamily="monospace" fontWeight="700">
          {live.size === 3
            ? 'Col 1 → Col 2 → Back Sub'
            : 'Col 1 → Col 2 → Col 3 → Back Sub'}
        </text>
        <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
          Active: Stage {live.activeStage} of {live.size}
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              MATRIX SOLVER READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : live.singular ? '#3f121e' : '#052e16'}
              stroke={!live.powerOn ? '#f43f5e' : live.singular ? '#f43f5e' : '#10b981'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.singular ? '#fda4af' : '#34d399'}
              fontSize="10.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'POWER OFF'
                : live.singular
                  ? 'SINGULAR MATRIX'
                  : `STAGE ${live.activeStage} / ${live.size}`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
              {live.powerOn && step
                ? step.label
                : 'Switch Workbench ON to eliminate'}
            </text>

            {[
              { k: 'Matrix Size:', v: `${live.size}×${live.size} Augmented`, c: '#38bdf8' },
              {
                k: 'Pivot Element:',
                v:
                  live.powerOn && step?.pivotValue !== null && step?.pivotValue !== undefined
                    ? step.pivotValue.toFixed(3)
                    : '—',
                c: '#fbbf24',
              },
              {
                k: 'Row Swap:',
                v:
                  live.powerOn && step
                    ? step.swapped
                      ? `R${step.pivotRowTo} ↔ R${step.pivotRowFrom}`
                      : 'None'
                    : '—',
                c: '#fde68a',
              },
              {
                k: 'Solution x:',
                v: solPreview ?? '—',
                c: '#34d399',
              },
              {
                k: 'Max |Ax − b|:',
                v:
                  live.powerOn && live.maxResidual !== null
                    ? live.maxResidual.toExponential(2)
                    : '—',
                c: '#a7f3d0',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="9.8" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="766" y="0" textAnchor="end" fill={row.c} fontSize="9.4" fontFamily="monospace" fontWeight="700">
                  {row.v}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
