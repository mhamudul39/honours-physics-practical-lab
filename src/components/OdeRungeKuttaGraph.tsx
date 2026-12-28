import React, { useMemo } from 'react';
import { Activity, TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { OdeSummary } from '../utils/odeRungeKutta';

interface OdeRungeKuttaGraphProps {
  summary: OdeSummary;
}

export const OdeRungeKuttaGraph: React.FC<OdeRungeKuttaGraphProps> = ({ summary }) => {
  // ============================================================================
  // Graph 1: Solution Curves y vs x (Euler, RK4, Exact) — strictly bounded to recorded x
  // ============================================================================
  const W1 = 620;
  const H1 = 310;
  const pad1 = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW1 = W1 - pad1.left - pad1.right;
  const plotH1 = H1 - pad1.top - pad1.bottom;

  const solPlot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 2, 4, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 8, 4, { clampMinZero: true }),
        eulerPath: '',
        rk4Path: '',
        exactPath: '',
      };
    }

    const xs = pts.map((r) => r.x);
    const ys = pts.flatMap((r) =>
      r.exactY !== null ? [r.eulerY, r.rk4Y, r.exactY] : [r.eulerY, r.rk4Y]
    );
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const ySpan = Math.max(0.5, maxY - minY);

    const xAxis = buildAlignedAxis(minX, Math.max(maxX, minX + 0.4), 5);
    const yAxis =
      minY >= 0
        ? buildAlignedAxis(0, maxY + ySpan * 0.12, 5, { clampMinZero: true })
        : buildAlignedAxis(minY - ySpan * 0.12, maxY + ySpan * 0.12, 5);

    const toX = (xv: number) =>
      pad1.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW1;
    const toY = (yv: number) =>
      pad1.top + plotH1 - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH1;

    const eulerPath =
      pts.length >= 2
        ? pts.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.x).toFixed(1)} ${toY(r.eulerY).toFixed(1)}`).join(' ')
        : '';
    const rk4Path =
      pts.length >= 2
        ? pts.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.x).toFixed(1)} ${toY(r.rk4Y).toFixed(1)}`).join(' ')
        : '';
    const exactPts = pts.filter((r) => r.exactY !== null);
    const exactPath =
      exactPts.length >= 2
        ? exactPts.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.x).toFixed(1)} ${toY(r.exactY!).toFixed(1)}`).join(' ')
        : '';

    return { xAxis, yAxis, eulerPath, rk4Path, exactPath };
  }, [summary.sortedReadings, plotW1, plotH1, pad1.left, pad1.top]);

  const toX1 = (xv: number) =>
    pad1.left +
    ((xv - solPlot.xAxis.min) / Math.max(1e-9, solPlot.xAxis.max - solPlot.xAxis.min)) * plotW1;
  const toY1 = (yv: number) =>
    pad1.top +
    plotH1 -
    ((yv - solPlot.yAxis.min) / Math.max(1e-9, solPlot.yAxis.max - solPlot.yAxis.min)) * plotH1;

  // ============================================================================
  // Graph 2: Absolute Global Error |y_num - y_exact| vs x
  // ============================================================================
  const W2 = 620;
  const H2 = 296;
  const pad2 = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW2 = W2 - pad2.left - pad2.right;
  const plotH2 = H2 - pad2.top - pad2.bottom;

  const errPlot = useMemo(() => {
    const pts = summary.sortedReadings.filter(
      (r) => r.eulerAbsError !== null && r.rk4AbsError !== null
    );
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 2, 4, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 1.2, 4, { clampMinZero: true }),
        eulerPath: '',
        rk4Path: '',
        pts: [],
      };
    }

    const xs = pts.map((r) => r.x);
    const errs = pts.flatMap((r) => [r.eulerAbsError!, r.rk4AbsError!]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxE = Math.max(...errs, 0.01);

    const xAxis = buildAlignedAxis(minX, Math.max(maxX, minX + 0.4), 5);
    const yAxis = buildAlignedAxis(0, maxE * 1.15, 5, { clampMinZero: true });

    const toX = (xv: number) =>
      pad2.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW2;
    const toY = (ev: number) =>
      pad2.top + plotH2 - ((ev - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH2;

    const eulerPath =
      pts.length >= 2
        ? pts.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.x).toFixed(1)} ${toY(r.eulerAbsError!).toFixed(1)}`).join(' ')
        : '';
    const rk4Path =
      pts.length >= 2
        ? pts.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.x).toFixed(1)} ${toY(r.rk4AbsError!).toFixed(1)}`).join(' ')
        : '';

    return { xAxis, yAxis, eulerPath, rk4Path, pts };
  }, [summary.sortedReadings, plotW2, plotH2, pad2.left, pad2.top]);

  const toX2 = (xv: number) =>
    pad2.left +
    ((xv - errPlot.xAxis.min) / Math.max(1e-9, errPlot.xAxis.max - errPlot.xAxis.min)) * plotW2;
  const toY2 = (ev: number) =>
    pad2.top +
    plotH2 -
    ((ev - errPlot.yAxis.min) / Math.max(1e-9, errPlot.yAxis.max - errPlot.yAxis.min)) * plotH2;

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      {/* Graph 1: y vs x Solution Curves */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              ODE Solution Curves y(x) vs x — Euler, RK4 & Exact
            </h2>
          </div>
          {summary.finalPoint && (
            <span className="text-xs font-mono text-emerald-300">
              At x = {summary.finalPoint.x.toFixed(2)}: RK4 = {summary.finalPoint.rk4Y.toFixed(5)} vs Euler ={' '}
              {summary.finalPoint.eulerY.toFixed(5)}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W1} ${H1}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="ODE solution curves y versus x comparing Euler method, 4th-order Runge-Kutta, and Exact analytical solution"
            data-testid="ode-solution-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad1.left}, 8)`}>
              <rect x="0" y="0" width="444" height="22" rx="4" fill="#0f172a" fillOpacity="0.95" stroke="#334155" strokeWidth="1" />
              <circle cx="14" cy="11" r="4" fill="#38bdf8" />
              <text x="24" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                Euler y (O(h))
              </text>
              <rect x="148" y="7" width="8" height="8" rx="1" fill="#10b981" />
              <text x="162" y="14.5" fill="#a7f3d0" fontSize="9.2" fontFamily="monospace">
                RK4 y (O(h⁴))
              </text>
              <line x1="286" y1="11" x2="306" y2="11" stroke="#fbbf24" strokeWidth="2.4" strokeDasharray="3 2" />
              <text x="312" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                Exact / Reference y
              </text>
            </g>

            {/* X Grid & Ticks */}
            {solPlot.xAxis.ticks.map((xv) => {
              const px = toX1(xv);
              return (
                <g key={`sx-${xv}`}>
                  <line x1={px} y1={pad1.top} x2={px} y2={pad1.top + plotH1} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={px} y={pad1.top + plotH1 + 18} textAnchor="middle" fill="#94a3b8" fontSize="10.8" fontFamily="monospace">
                    {xv.toFixed(solPlot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {solPlot.yAxis.ticks.map((yv) => {
              const py = toY1(yv);
              return (
                <g key={`sy-${yv}`}>
                  <line x1={pad1.left} y1={py} x2={W1 - pad1.right} y2={py} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={pad1.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                    {yv.toFixed(solPlot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad1.left} y1={pad1.top} x2={pad1.left} y2={pad1.top + plotH1} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad1.left} y1={pad1.top + plotH1} x2={W1 - pad1.right} y2={pad1.top + plotH1} stroke="#64748b" strokeWidth="1.5" />

            {/* Bounded Curves (strictly within recorded x range) */}
            {solPlot.exactPath && (
              <path d={solPlot.exactPath} fill="none" stroke="#fbbf24" strokeWidth="2.8" strokeDasharray="3 3" />
            )}
            {solPlot.eulerPath && (
              <path d={solPlot.eulerPath} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 3" />
            )}
            {solPlot.rk4Path && (
              <path d={solPlot.rk4Path} fill="none" stroke="#10b981" strokeWidth="2.2" />
            )}

            {/* Recorded Data Markers */}
            {summary.sortedReadings.map((r, idx) => (
              <g key={r.id}>
                <circle cx={toX1(r.x)} cy={toY1(r.eulerY)} r="4.6" fill="#38bdf8" stroke="#0b1120" strokeWidth="1.3" data-testid={`ode-euler-pt-${idx}`} />
                <rect x={toX1(r.x) - 4.2} y={toY1(r.rk4Y) - 4.2} width="8.4" height="8.4" rx="1.4" fill="#10b981" stroke="#0b1120" strokeWidth="1.2" data-testid={`ode-rk4-pt-${idx}`} />
              </g>
            ))}

            {/* Axis Labels */}
            <text x={pad1.left + plotW1 / 2} y={H1 - 8} textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="600">
              Independent Variable x
            </text>
            <text
              x={18}
              y={pad1.top + plotH1 / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad1.top + plotH1 / 2})`}
            >
              Solution y(x)
            </text>

            {summary.sortedReadings.length === 0 && (
              <text x={pad1.left + plotW1 / 2} y={pad1.top + plotH1 / 2} textAnchor="middle" fill="#64748b" fontSize="11.5" fontFamily="monospace">
                Switch Workbench ON & record ≥3 x steps to plot Euler, RK4 & Exact curves
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* Graph 2: Absolute Global Error |y_num - y_exact| vs x */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Accumulated Absolute Error |y_num − y_exact| vs x
            </h2>
          </div>
          {summary.rk4ImprovementFactor !== null && (
            <span className="text-xs font-mono text-amber-300">
              RK4 is ~{summary.rk4ImprovementFactor}× more accurate than Euler
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W2} ${H2}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Accumulated absolute error of Euler method versus 4th-order Runge-Kutta across recorded x points"
            data-testid="ode-error-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad2.left}, 8)`}>
              <rect x="0" y="0" width="376" height="22" rx="4" fill="#0f172a" fillOpacity="0.95" stroke="#334155" strokeWidth="1" />
              <circle cx="14" cy="11" r="4" fill="#38bdf8" />
              <text x="24" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                Euler |y_E − y_exact|
              </text>
              <rect x="196" y="7" width="8" height="8" rx="1" fill="#10b981" />
              <text x="210" y="14.5" fill="#a7f3d0" fontSize="9.2" fontFamily="monospace">
                RK4 |y_RK4 − y_exact|
              </text>
            </g>

            {/* X Grid & Ticks */}
            {errPlot.xAxis.ticks.map((xv) => {
              const px = toX2(xv);
              return (
                <g key={`ex-${xv}`}>
                  <line x1={px} y1={pad2.top} x2={px} y2={pad2.top + plotH2} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={px} y={pad2.top + plotH2 + 18} textAnchor="middle" fill="#94a3b8" fontSize="10.8" fontFamily="monospace">
                    {xv.toFixed(errPlot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {errPlot.yAxis.ticks.map((ev) => {
              const py = toY2(ev);
              return (
                <g key={`ey-${ev}`}>
                  <line x1={pad2.left} y1={py} x2={W2 - pad2.right} y2={py} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={pad2.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                    {ev.toFixed(errPlot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad2.left} y1={pad2.top} x2={pad2.left} y2={pad2.top + plotH2} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad2.left} y1={pad2.top + plotH2} x2={W2 - pad2.right} y2={pad2.top + plotH2} stroke="#64748b" strokeWidth="1.5" />

            {errPlot.eulerPath && (
              <path d={errPlot.eulerPath} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />
            )}
            {errPlot.rk4Path && (
              <path d={errPlot.rk4Path} fill="none" stroke="#10b981" strokeWidth="2.2" />
            )}

            {errPlot.pts.map((r, idx) => (
              <g key={`err-${r.id}`}>
                <circle cx={toX2(r.x)} cy={toY2(r.eulerAbsError!)} r="4.5" fill="#38bdf8" stroke="#0b1120" strokeWidth="1.3" data-testid={`ode-err-euler-${idx}`} />
                <rect x={toX2(r.x) - 4} y={toY2(r.rk4AbsError!) - 4} width="8" height="8" rx="1.2" fill="#10b981" stroke="#0b1120" strokeWidth="1.2" data-testid={`ode-err-rk4-${idx}`} />
              </g>
            ))}

            <text x={pad2.left + plotW2 / 2} y={H2 - 8} textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="600">
              Independent Variable x
            </text>
            <text
              x={18}
              y={pad2.top + plotH2 / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad2.top + plotH2 / 2})`}
            >
              Absolute Error |y − y_exact|
            </text>

            {errPlot.pts.length === 0 && (
              <text x={pad2.left + plotW2 / 2} y={pad2.top + plotH2 / 2} textAnchor="middle" fill="#64748b" fontSize="11.5" fontFamily="monospace">
                Record stepped points to compare Euler O(h) vs RK4 O(h⁴) error growth
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
