import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  SolenoidSummary,
  buildTheoreticalAxialCurve,
} from '../utils/solenoidHall';

interface SolenoidHallGraphProps {
  summary: SolenoidSummary;
}

export const SolenoidHallGraph: React.FC<SolenoidHallGraphProps> = ({ summary }) => {
  const W = 580;
  const H = 318;
  const pad = { top: 42, right: 24, bottom: 52, left: 68 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  // Graph 1: B vs x (Axial Profile)
  const axialPlot = useMemo(() => {
    const pts = summary.sortedAxial;
    if (pts.length === 0 || !summary.recordedCoil || summary.recordedAxialCurrentA === null) {
      return {
        xAxis: buildAlignedAxis(-20, 20, 4),
        yAxis: buildAlignedAxis(0, 6, 4, { clampMinZero: true }),
        curvePoints: [] as Array<{ x: number; y: number }>,
      };
    }

    const xs = pts.map((r) => r.positionCm);
    const ys = pts.map((r) => r.fieldMt);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxAbsX = Math.max(5, ...xs.map((v) => Math.abs(v)));
    const maxY = Math.max(...ys, 1.0);

    // Keep axial x-axis strictly symmetric around solenoid centre x = 0
    let symHalf: number;
    let symTicks: number[];
    if (maxAbsX <= 5) {
      symHalf = 6;
      symTicks = [-6, -3, 0, 3, 6];
    } else if (maxAbsX <= 10) {
      symHalf = 10;
      symTicks = [-10, -5, 0, 5, 10];
    } else if (maxAbsX <= 15) {
      symHalf = 15;
      symTicks = [-15, -10, -5, 0, 5, 10, 15];
    } else if (maxAbsX <= 20) {
      symHalf = 20;
      symTicks = [-20, -10, 0, 10, 20];
    } else {
      symHalf = Math.ceil(maxAbsX / 10) * 10;
      symTicks = [-symHalf, -symHalf / 2, 0, symHalf / 2, symHalf];
    }
    const xAxis = {
      min: -symHalf,
      max: symHalf,
      step: symTicks[1] - symTicks[0],
      ticks: symTicks,
      decimals: 0,
    };
    const yAxis = buildAlignedAxis(0, maxY * 1.15, 4, { clampMinZero: true });

    // Finite-solenoid curve strictly within recorded [minX, maxX] (no extrapolation!)
    const curvePoints =
      pts.length >= 2
        ? buildTheoreticalAxialCurve(summary.recordedCoil, summary.recordedAxialCurrentA, minX, maxX, 120)
        : [];

    return { xAxis, yAxis, curvePoints };
  }, [summary.sortedAxial, summary.recordedCoil, summary.recordedAxialCurrentA]);

  const toAxialX = (xv: number) =>
    pad.left + ((xv - axialPlot.xAxis.min) / Math.max(1e-9, axialPlot.xAxis.max - axialPlot.xAxis.min)) * plotW;
  const toAxialY = (yv: number) =>
    pad.top + plotH - ((yv - axialPlot.yAxis.min) / Math.max(1e-9, axialPlot.yAxis.max - axialPlot.yAxis.min)) * plotH;

  const axialCurvePath = useMemo(() => {
    if (axialPlot.curvePoints.length < 2) return '';
    return axialPlot.curvePoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toAxialX(p.x).toFixed(1)} ${toAxialY(p.y).toFixed(1)}`)
      .join(' ');
  }, [axialPlot]);

  // Graph 2: B vs I (Centre Current Sweep)
  const currentPlot = useMemo(() => {
    const pts = summary.sortedCurrent;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 5, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 12, 4, { clampMinZero: true }),
        fitLine: null as { x1: number; y1: number; x2: number; y2: number } | null,
      };
    }

    const xs = pts.map((r) => r.currentA);
    const ys = pts.map((r) => r.fieldMt);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys, 1.0);

    const xAxis = buildAlignedAxis(0, Math.max(maxX * 1.1, 2), 5, { clampMinZero: true });
    const yAxis = buildAlignedAxis(0, maxY * 1.15, 4, { clampMinZero: true });

    const toIX = (xv: number) =>
      pad.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toIY = (yv: number) =>
      pad.top + plotH - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    // OLS fit strictly within recorded [minX, maxX]
    const fitLine =
      pts.length >= 2 && summary.currentFit
        ? {
            x1: toIX(minX),
            y1: toIY(summary.currentFit.slope * minX + summary.currentFit.intercept),
            x2: toIX(maxX),
            y2: toIY(summary.currentFit.slope * maxX + summary.currentFit.intercept),
          }
        : null;

    return { xAxis, yAxis, fitLine };
  }, [summary.sortedCurrent, summary.currentFit, plotW, plotH, pad.left, pad.top]);

  const toCurrentX = (xv: number) =>
    pad.left + ((xv - currentPlot.xAxis.min) / Math.max(1e-9, currentPlot.xAxis.max - currentPlot.xAxis.min)) * plotW;
  const toCurrentY = (yv: number) =>
    pad.top + plotH - ((yv - currentPlot.yAxis.min) / Math.max(1e-9, currentPlot.yAxis.max - currentPlot.yAxis.min)) * plotH;

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Live Graphs: Axial Profile (B vs x) &amp; Centre Sweep (B vs I)
            </h2>
          </div>
          {summary.currentFit && (
            <span className="text-xs font-mono text-emerald-300">
              B vs I Slope = {summary.currentFit.slope.toFixed(4)} mT/A (R² ={' '}
              {summary.currentFit.rSquared.toFixed(5)})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* ================= GRAPH 1: B vs x AXIAL PROFILE ================= */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-sky-300 font-bold">1. Axial Field Profile: B (mT) vs x (cm)</span>
              {summary.recordedAxialCurrentA !== null && (
                <span className="text-slate-400">I = {summary.recordedAxialCurrentA.toFixed(2)} A</span>
              )}
            </div>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto select-none bg-[#0b1120] rounded-lg border border-slate-800"
              role="img"
              aria-label="Live graph of axial magnetic field B in millitesla versus Hall probe position x in centimeters"
            >
              {/* Legend */}
              <rect x={pad.left} y={8} width="356" height="24" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
              <circle cx={pad.left + 15} cy={20} r="4.5" fill="#fbbf24" />
              <text x={pad.left + 26} y={24} fill="#fde68a" fontSize="10" fontFamily="monospace">
                Hall Probe B(x)
              </text>
              <line x1={pad.left + 158} y1={20} x2={pad.left + 182} y2={20} stroke="#38bdf8" strokeWidth="2.2" />
              <text x={pad.left + 190} y={24} fill="#7dd3fc" fontSize="10" fontFamily="monospace">
                Finite Solenoid Theory
              </text>

              {/* Horizontal Grid & Y Ticks */}
              {axialPlot.yAxis.ticks.map((tick) => {
                const py = toAxialY(tick);
                return (
                  <g key={`ay-${tick}`}>
                    <line x1={pad.left} y1={py} x2={pad.left + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                    <text x={pad.left - 8} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                      {tick.toFixed(axialPlot.yAxis.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Grid & X Ticks */}
              {axialPlot.xAxis.ticks.map((tick) => {
                const px = toAxialX(tick);
                const isCentre = tick === 0;
                return (
                  <g key={`ax-${tick}`}>
                    <line
                      x1={px}
                      y1={pad.top}
                      x2={px}
                      y2={pad.top + plotH}
                      stroke={isCentre ? '#475569' : '#1e293b'}
                      strokeWidth={isCentre ? '1.3' : '1'}
                      strokeDasharray={isCentre ? '4 3' : undefined}
                    />
                    <text
                      x={px}
                      y={pad.top + plotH + 17}
                      textAnchor="middle"
                      fill={isCentre ? '#e2e8f0' : '#94a3b8'}
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight={isCentre ? '700' : '400'}
                    >
                      {tick.toFixed(axialPlot.xAxis.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Plot Frame */}
              <rect x={pad.left} y={pad.top} width={plotW} height={plotH} fill="none" stroke="#475569" strokeWidth="1.2" />

              {/* Axis Titles */}
              <text x={pad.left + plotW / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
                Position from Centre x (cm)
              </text>
              <text
                x={19}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
                transform={`rotate(-90 19 ${pad.top + plotH / 2})`}
              >
                Magnetic Field B (mT)
              </text>

              {/* Theoretical finite solenoid curve strictly within recorded [minX, maxX] */}
              {axialCurvePath && (
                <path d={axialCurvePath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
              )}

              {/* Recorded Axial Points */}
              {summary.sortedAxial.map((r) => (
                <circle
                  key={r.id}
                  cx={toAxialX(r.positionCm)}
                  cy={toAxialY(r.fieldMt)}
                  r="4.8"
                  fill="#fbbf24"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                />
              ))}

              {summary.sortedAxial.length === 0 && (
                <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="11.5" fontFamily="monospace">
                  Record axial readings (B vs x) to plot profile
                </text>
              )}
            </svg>
          </div>

          {/* ================= GRAPH 2: B vs I CENTRE SWEEP ================= */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-300 font-bold">2. Centre Field Linearity: B (mT) vs I (A)</span>
              <span className="text-slate-400">at x = 0.0 cm</span>
            </div>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto select-none bg-[#0b1120] rounded-lg border border-slate-800"
              role="img"
              aria-label="Live graph of solenoid centre magnetic field B in millitesla versus current I in amperes"
            >
              {/* Legend */}
              <rect x={pad.left} y={8} width="356" height="24" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
              <circle cx={pad.left + 15} cy={20} r="4.5" fill="#34d399" />
              <text x={pad.left + 26} y={24} fill="#a7f3d0" fontSize="10" fontFamily="monospace">
                Centre Field (x = 0)
              </text>
              <line x1={pad.left + 178} y1={20} x2={pad.left + 202} y2={20} stroke="#10b981" strokeWidth="2.4" />
              <text x={pad.left + 210} y={24} fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                Best-Fit Line (B ∝ I)
              </text>

              {/* Horizontal Grid & Y Ticks */}
              {currentPlot.yAxis.ticks.map((tick) => {
                const py = toCurrentY(tick);
                return (
                  <g key={`cy-${tick}`}>
                    <line x1={pad.left} y1={py} x2={pad.left + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
                    <text x={pad.left - 8} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                      {tick.toFixed(currentPlot.yAxis.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Grid & X Ticks */}
              {currentPlot.xAxis.ticks.map((tick) => {
                const px = toCurrentX(tick);
                return (
                  <g key={`cx-${tick}`}>
                    <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} stroke="#1e293b" strokeWidth="1" />
                    <text x={px} y={pad.top + plotH + 17} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                      {tick.toFixed(currentPlot.xAxis.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Plot Frame */}
              <rect x={pad.left} y={pad.top} width={plotW} height={plotH} fill="none" stroke="#475569" strokeWidth="1.2" />

              {/* Axis Titles */}
              <text x={pad.left + plotW / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
                Solenoid Current I (A)
              </text>
              <text
                x={19}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
                transform={`rotate(-90 19 ${pad.top + plotH / 2})`}
              >
                Centre Field B (mT)
              </text>

              {/* Linear Best-Fit Line strictly within recorded [minI, maxI] */}
              {currentPlot.fitLine && (
                <line
                  x1={currentPlot.fitLine.x1}
                  y1={currentPlot.fitLine.y1}
                  x2={currentPlot.fitLine.x2}
                  y2={currentPlot.fitLine.y2}
                  stroke="#10b981"
                  strokeWidth="2.4"
                />
              )}

              {/* Recorded Current Sweep Points */}
              {summary.sortedCurrent.map((r) => (
                <circle
                  key={r.id}
                  cx={toCurrentX(r.currentA)}
                  cy={toCurrentY(r.fieldMt)}
                  r="4.8"
                  fill="#34d399"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                />
              ))}

              {summary.sortedCurrent.length === 0 && (
                <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="11.5" fontFamily="monospace">
                  Record centre readings (B vs I at x = 0) to plot line
                </text>
              )}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
