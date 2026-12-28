import React, { useMemo } from 'react';
import { BarChart3, Grid3X3 } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  GaussSummary,
  getVariableNames,
} from '../utils/gaussElimination';

interface GaussEliminationGraphProps {
  summary: GaussSummary;
}

function fmtNum(v: number): string {
  const c = Math.abs(v) < 1e-9 ? 0 : v;
  if (Math.abs(c - Math.round(c)) < 1e-4) return String(Math.round(c));
  return c.toFixed(3);
}

export const GaussEliminationGraph: React.FC<GaussEliminationGraphProps> = ({ summary }) => {
  // ============================================================================
  // Chart: Direct Substitution Verification — Computed (Ax)_i vs Target b_i
  // ============================================================================
  const W = 620;
  const H = 304;
  const pad = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const verificationData = useMemo(() => {
    const n = summary.recordedSize ?? 3;
    const ax = summary.axValues;
    const b = summary.initialVectorB;
    const res = summary.residuals;

    if (!ax || !b || !res) {
      return {
        hasData: false,
        yAxis: buildAlignedAxis(0, 12, 6, { clampMinZero: true }),
        rows: [] as Array<{ idx: number; axVal: number; bVal: number; err: number }>,
      };
    }

    const rows = b.map((bVal, idx) => ({
      idx,
      axVal: ax[idx] ?? 0,
      bVal,
      err: res[idx] ?? 0,
    }));

    const allVals = [...rows.flatMap((r) => [r.axVal, r.bVal]), 0];
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const span = Math.max(2, maxV - minV);
    const yAxis =
      minV >= 0
        ? buildAlignedAxis(0, maxV + span * 0.14, 5, { clampMinZero: true })
        : buildAlignedAxis(minV - span * 0.14, maxV + span * 0.14, 5);

    return { hasData: true, yAxis, rows, n };
  }, [summary.recordedSize, summary.axValues, summary.initialVectorB, summary.residuals]);

  const toY = (v: number) =>
    pad.top +
    plotH -
    ((v - verificationData.yAxis.min) /
      Math.max(1e-9, verificationData.yAxis.max - verificationData.yAxis.min)) *
      plotH;

  const zeroY = toY(0);

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      {/* Display 1: Step-by-Step Augmented Matrix Progression */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Step-by-Step Augmented Matrix Progression [A^(k) | b^(k)]
            </h2>
          </div>
          {summary.recordedSize && (
            <span className="text-xs font-mono text-sky-300">
              {summary.sortedReadings.length} of {summary.recordedSize} stages recorded
            </span>
          )}
        </div>

        {summary.sortedReadings.length === 0 ? (
          <div
            className="rounded-lg border border-slate-800 bg-[#0b1120] p-6 text-center text-xs sm:text-sm font-mono text-slate-500"
            data-testid="gauss-matrix-progression-empty"
          >
            Switch the Solver Workbench ON and record Stages 1 through Back Substitution to view the full augmented matrix reduction [A | b] → [U | c].
          </div>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            data-testid="gauss-matrix-progression"
          >
            {summary.sortedReadings.map((r) => {
              const n = r.size;
              const vars = getVariableNames(n);
              return (
                <div
                  key={r.id}
                  className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 space-y-2 font-mono"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span className="text-amber-300 font-bold">{r.stageLabel}</span>
                    <span className="text-sky-300">{r.pivotInfo}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-center text-xs border-collapse">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-800">
                          {vars.map((vn) => (
                            <th key={vn} className="py-1 px-1.5 font-semibold">
                              {vn}
                            </th>
                          ))}
                          <th className="py-1 px-1.5 border-l border-amber-500/40 text-sky-300 font-semibold">
                            b
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {r.augmentedSnapshot.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((val, cIdx) => {
                              const isB = cIdx === n;
                              const isZeroBelow = !isB && rIdx > cIdx && Math.abs(val) < 1e-9;
                              const isDiag = !isB && rIdx === cIdx;
                              return (
                                <td
                                  key={cIdx}
                                  className={`py-1 px-1.5 ${
                                    isB
                                      ? 'border-l border-amber-500/40 text-sky-200 font-semibold'
                                      : isDiag
                                        ? 'text-amber-200 font-bold'
                                        : isZeroBelow
                                          ? 'text-emerald-400 font-bold'
                                          : 'text-slate-200'
                                  }`}
                                >
                                  {fmtNum(val)}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {r.kind === 'back-substitution' && r.solution
                      ? `Solution: ${r.solution.map((v, i) => `${vars[i]} = ${v.toFixed(4)}`).join(', ')}`
                      : `Multipliers: ${r.multipliersText}`}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Display 2: Equation Substitution Verification Bar Chart ((Ax)_i vs b_i) */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Direct Substitution Verification — Computed (Ax)_i vs Target b_i
            </h2>
          </div>
          {summary.maxResidual !== null && (
            <span className="text-xs font-mono text-emerald-300">
              Max Residual ‖Ax − b‖∞ = {summary.maxResidual.toExponential(2)}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Bar chart verifying direct substitution of the computed solution vector x by comparing (Ax)_i against right-hand side b_i for each equation"
            data-testid="gauss-verification-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect x="0" y="0" width="356" height="22" rx="4" fill="#0f172a" fillOpacity="0.95" stroke="#334155" strokeWidth="1" />
              <rect x="10" y="6" width="12" height="10" rx="2" fill="#38bdf8" />
              <text x="28" y="14.5" fill="#bae6fd" fontSize="9.3" fontFamily="monospace">
                Target Constant b_i
              </text>
              <rect x="176" y="6" width="12" height="10" rx="2" fill="#10b981" />
              <text x="194" y="14.5" fill="#a7f3d0" fontSize="9.3" fontFamily="monospace">
                Substituted (Ax)_i
              </text>
            </g>

            {/* Y Grid & Ticks */}
            {verificationData.yAxis.ticks.map((v) => {
              const py = toY(v);
              return (
                <g key={`gy-${v}`}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={W - pad.right}
                    y2={py}
                    stroke={Math.abs(v) < 1e-9 ? '#475569' : '#1e293b'}
                    strokeWidth={Math.abs(v) < 1e-9 ? '1.3' : '1'}
                    strokeDasharray={Math.abs(v) < 1e-9 ? undefined : '3 3'}
                  />
                  <text x={pad.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10.8" fontFamily="monospace">
                    {v.toFixed(verificationData.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

            {/* Grouped Bars for each Equation */}
            {verificationData.hasData &&
              verificationData.rows.map((row, idx) => {
                const count = verificationData.rows.length;
                const slotW = plotW / count;
                const cx = pad.left + slotW * (idx + 0.5);
                const barW = Math.min(34, slotW * 0.28);

                const bTop = Math.min(zeroY, toY(row.bVal));
                const bH = Math.max(2, Math.abs(toY(row.bVal) - zeroY));

                const axTop = Math.min(zeroY, toY(row.axVal));
                const axH = Math.max(2, Math.abs(toY(row.axVal) - zeroY));

                return (
                  <g key={`eq-bar-${idx}`} data-testid={`gauss-verify-bar-${idx}`}>
                    <rect
                      x={cx - barW - 2}
                      y={bTop}
                      width={barW}
                      height={bH}
                      rx="3"
                      fill="#38bdf8"
                      opacity="0.88"
                    />
                    <rect
                      x={cx + 2}
                      y={axTop}
                      width={barW}
                      height={axH}
                      rx="3"
                      fill="#10b981"
                      opacity="0.92"
                    />
                    <text
                      x={cx}
                      y={pad.top + plotH + 18}
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontSize="10.5"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      Eq {idx + 1} (|r|={row.err.toFixed(4)})
                    </text>
                  </g>
                );
              })}

            {/* Axis Labels */}
            <text x={pad.left + plotW / 2} y={H - 8} textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="600">
              Linear System Equations (Direct Substitution Check)
            </text>
            <text
              x={18}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
            >
              RHS Value: (Ax)_i & b_i
            </text>

            {!verificationData.hasData && (
              <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="11.5" fontFamily="monospace">
                Record the Back Substitution stage to verify (Ax)_i = b_i and residuals
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
