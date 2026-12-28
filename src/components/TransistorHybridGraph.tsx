import React, { useState } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  HybridHParamSummary,
  HybridReading,
} from '../utils/transistorHybridParams';

interface TransistorHybridGraphProps {
  readings: HybridReading[];
  summary: HybridHParamSummary;
}

const FAMILY_COLORS = ['#fbbf24', '#34d399', '#38bdf8', '#c084fc', '#fb7185'] as const;

export const TransistorHybridGraph: React.FC<TransistorHybridGraphProps> = ({
  readings,
  summary,
}) => {
  const [tab, setTab] = useState<'output' | 'input'>('output');

  const width = 580;
  const height = 304;
  const padL = 68;
  const padR = 24;
  const padT = 22;
  const padB = 52;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const outputRows = readings.filter((r) => r.mode === 'output');
  const inputRows = readings.filter((r) => r.mode === 'input');

  // Group output rows by fixed I_B (sorted by V_CE, connecting strictly recorded points)
  const outputGroups = React.useMemo(() => {
    const map = new Map<number, HybridReading[]>();
    for (const r of outputRows) {
      const k = Math.round(r.ibUa * 10) / 10;
      const arr = map.get(k) ?? [];
      arr.push(r);
      map.set(k, arr);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([ibUa, rows], idx) => ({
        key: ibUa,
        label: `I_B = ${ibUa.toFixed(0)} μA`,
        color: FAMILY_COLORS[idx % FAMILY_COLORS.length],
        rows: [...rows].sort((a, b) => a.vceV - b.vceV),
      }));
  }, [outputRows]);

  // Group input rows by fixed V_CE (sorted by V_BE, connecting strictly recorded points)
  const inputGroups = React.useMemo(() => {
    const map = new Map<number, HybridReading[]>();
    for (const r of inputRows) {
      const k = Math.round(r.vceV * 10) / 10;
      const arr = map.get(k) ?? [];
      arr.push(r);
      map.set(k, arr);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([vceV, rows], idx) => ({
        key: vceV,
        label: `V_CE = ${vceV.toFixed(1)} V`,
        color: FAMILY_COLORS[idx % FAMILY_COLORS.length],
        rows: [...rows].sort((a, b) => a.vbeV - b.vbeV),
      }));
  }, [inputRows]);

  // Output axes starting cleanly from 0 so low-I_B points (e.g. I_B = 20 μA) are always visible inside the plot
  const outXAxis =
    outputRows.length > 0
      ? (() => {
          const hi = Math.max(10, ...outputRows.map((r) => r.vceV));
          return buildAlignedAxis(0, hi * 1.08, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0, 10, 5, { clampMinZero: true, maxTicks: 6 });

  const outYAxis =
    outputRows.length > 0
      ? (() => {
          const hi = Math.max(2, ...outputRows.map((r) => r.icMa));
          return buildAlignedAxis(0, hi * 1.15, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0, 10, 5, { clampMinZero: true, maxTicks: 6 });

  // Input axes (strictly padded so every point sits strictly inside)
  const inXAxis =
    inputRows.length > 0
      ? (() => {
          const xs = inputRows.map((r) => r.vbeV);
          const lo = Math.min(...xs);
          const hi = Math.max(...xs);
          const span = Math.max(0.06, hi - lo);
          return buildAlignedAxis(Math.max(0, lo - span * 0.2), hi + span * 0.2, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0.4, 0.8, 4, { clampMinZero: false, maxTicks: 6 });

  const inYAxis =
    inputRows.length > 0
      ? (() => {
          const hi = Math.max(20, ...inputRows.map((r) => r.ibUa));
          return buildAlignedAxis(0, hi * 1.15, 5, {
            clampMinZero: true,
            maxTicks: 7,
          });
        })()
      : buildAlignedAxis(0, 80, 4, { clampMinZero: true, maxTicks: 6 });

  const mapX = (val: number, axis: { min: number; max: number }) =>
    padL + ((val - axis.min) / (axis.max - axis.min)) * plotW;
  const mapY = (val: number, axis: { min: number; max: number }) =>
    padT + plotH - ((val - axis.min) / (axis.max - axis.min)) * plotH;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            {tab === 'output'
              ? 'Live Graph — CE Output Characteristics (I_C vs V_CE)'
              : 'Live Graph — CE Input Characteristics (I_B vs V_BE)'}
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900/80 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('output')}
            data-testid="hparam-graph-tab-output"
            className={`px-3 py-1.5 rounded-md cursor-pointer ${
              tab === 'output'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Output: I_C vs V_CE ({outputRows.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('input')}
            data-testid="hparam-graph-tab-input"
            className={`px-3 py-1.5 rounded-md cursor-pointer ${
              tab === 'input'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Input: I_B vs V_BE ({inputRows.length})
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        {tab === 'output' ? (
          <>
            <p className="text-xs text-slate-400">
              Collector current I_C (mA) versus collector-emitter voltage V_CE (V) for fixed base currents I_B. Curves connect strictly across recorded points (no extrapolation): vertical spacing gives h_fe and active slope gives h_oe.
            </p>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full max-w-[660px] mx-auto block"
                data-testid="hparam-graph-output-svg"
                role="img"
                aria-label="Common-emitter output characteristics graph of collector current versus collector-emitter voltage"
              >
                <rect x="0" y="0" width={width} height={height} rx="8" fill="#0b1120" />
                {outYAxis.ticks.map((t) => {
                  const py = mapY(t, outYAxis);
                  return (
                    <g key={`oy-${t}`}>
                      <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                      <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1" />
                      <text x={padL - 9} y={py + 3.5} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                        {Number(t.toFixed(2)).toString()}
                      </text>
                    </g>
                  );
                })}
                {outXAxis.ticks.map((t) => {
                  const px = mapX(t, outXAxis);
                  return (
                    <g key={`ox-${t}`}>
                      <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                      <line x1={px} y1={padT + plotH} x2={px} y2={padT + plotH + 5} stroke="#64748b" strokeWidth="1" />
                      <text x={px} y={padT + plotH + 18} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                        {Number(t.toFixed(2)).toString()}
                      </text>
                    </g>
                  );
                })}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />
                <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />

                {outputGroups.map((grp) => {
                  const lastRow = grp.rows[grp.rows.length - 1];
                  const lx = mapX(lastRow.vceV, outXAxis);
                  const ly = mapY(lastRow.icMa, outYAxis);
                  const labelRight = lx + 56 < padL + plotW;
                  return (
                    <g key={`og-${grp.key}`} data-testid={`hparam-out-group-${Math.round(grp.key)}`}>
                      {grp.rows.length >= 2 && (
                        <polyline
                          fill="none"
                          stroke={grp.color}
                          strokeWidth="2.2"
                          points={grp.rows
                            .map((r) => `${mapX(r.vceV, outXAxis).toFixed(1)},${mapY(r.icMa, outYAxis).toFixed(1)}`)
                            .join(' ')}
                        />
                      )}
                      {grp.rows.map((r) => {
                        const px = mapX(r.vceV, outXAxis);
                        const py = mapY(r.icMa, outYAxis);
                        return (
                          <g key={r.id} data-testid={`hparam-out-point-${Math.round(r.ibUa)}`}>
                            <circle cx={px} cy={py} r="8" fill={grp.color} fillOpacity="0.22" />
                            <circle
                              cx={px}
                              cy={py}
                              r="5"
                              fill={grp.color}
                              stroke="#0f172a"
                              strokeWidth="1.5"
                            >
                              <title>{`I_B = ${r.ibUa.toFixed(1)} μA, V_CE = ${r.vceV.toFixed(1)} V → I_C = ${r.icMa.toFixed(2)} mA`}</title>
                            </circle>
                          </g>
                        );
                      })}
                      <text
                        x={labelRight ? lx + 10 : lx - 10}
                        y={Math.max(padT + 12, ly - 6)}
                        textAnchor={labelRight ? 'start' : 'end'}
                        fill={grp.color}
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {grp.key.toFixed(0)} μA
                      </text>
                    </g>
                  );
                })}

                <text x={padL + plotW / 2} y={height - 10} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="sans-serif" fontWeight="600">
                  Collector-Emitter Voltage V_CE (V)
                </text>
                <text x="18" y={padT + plotH / 2} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="sans-serif" fontWeight="600" transform={`rotate(-90 18 ${padT + plotH / 2})`}>
                  Collector Current I_C (mA)
                </text>

                {outputRows.length === 0 && (
                  <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="12" fontFamily="monospace">
                    Record Output readings (I_B, V_CE, I_C) to plot output curves
                  </text>
                )}
              </svg>
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-slate-400">
              Base current I_B (μA) versus base-emitter voltage V_BE (V) at fixed collector-emitter voltage V_CE. The inverse slope in the conduction region gives input impedance h_ie = ΔV_BE / ΔI_B (Ω).
            </p>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full max-w-[660px] mx-auto block"
                data-testid="hparam-graph-input-svg"
                role="img"
                aria-label="Common-emitter input characteristics graph of base current versus base-emitter voltage"
              >
                <rect x="0" y="0" width={width} height={height} rx="8" fill="#0b1120" />
                {inYAxis.ticks.map((t) => {
                  const py = mapY(t, inYAxis);
                  return (
                    <g key={`iy-${t}`}>
                      <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                      <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1" />
                      <text x={padL - 9} y={py + 3.5} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                        {Number(t.toFixed(1)).toString()}
                      </text>
                    </g>
                  );
                })}
                {inXAxis.ticks.map((t) => {
                  const px = mapX(t, inXAxis);
                  return (
                    <g key={`ix-${t}`}>
                      <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                      <line x1={px} y1={padT + plotH} x2={px} y2={padT + plotH + 5} stroke="#64748b" strokeWidth="1" />
                      <text x={px} y={padT + plotH + 18} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                        {Number(t.toFixed(3)).toString()}
                      </text>
                    </g>
                  );
                })}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />
                <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />

                {inputGroups.map((grp) => (
                  <g key={`ig-${grp.key}`}>
                    {grp.rows.length >= 2 && (
                      <polyline
                        fill="none"
                        stroke={grp.color}
                        strokeWidth="2.2"
                        points={grp.rows
                          .map((r) => `${mapX(r.vbeV, inXAxis).toFixed(1)},${mapY(r.ibUa, inYAxis).toFixed(1)}`)
                          .join(' ')}
                      />
                    )}
                    {grp.rows.map((r) => (
                      <circle
                        key={r.id}
                        cx={mapX(r.vbeV, inXAxis)}
                        cy={mapY(r.ibUa, inYAxis)}
                        r="4.8"
                        fill={grp.color}
                        stroke="#0f172a"
                        strokeWidth="1.4"
                      />
                    ))}
                  </g>
                ))}

                <text x={padL + plotW / 2} y={height - 10} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="sans-serif" fontWeight="600">
                  Base-Emitter Voltage V_BE (V)
                </text>
                <text x="18" y={padT + plotH / 2} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="sans-serif" fontWeight="600" transform={`rotate(-90 18 ${padT + plotH / 2})`}>
                  Base Current I_B (μA)
                </text>

                {inputRows.length === 0 && (
                  <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="12" fontFamily="monospace">
                    Switch to Input mode and record (V_BE, I_B) points at fixed V_CE
                  </text>
                )}
              </svg>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            {(tab === 'output' ? outputGroups : inputGroups).map((grp) => (
              <span key={grp.label} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: grp.color }}
                />
                {grp.label} ({grp.rows.length})
              </span>
            ))}
            {(tab === 'output' ? outputGroups : inputGroups).length === 0 && (
              <span>No curve families plotted yet</span>
            )}
          </div>
          {summary.isUnlocked &&
          summary.hfe !== null &&
          summary.hieOhm !== null &&
          summary.hoeMicroS !== null ? (
            <span className="text-amber-300" data-testid="hparam-graph-summary">
              {tab === 'output'
                ? `h_fe = ${summary.hfe.toFixed(1)} · h_oe = ${summary.hoeMicroS.toFixed(1)} μS`
                : `h_ie = ${summary.hieOhm.toFixed(0)} Ω`}
            </span>
          ) : (
            <span className="text-slate-500">
              Record both output & input active curves to extract h-parameters
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
