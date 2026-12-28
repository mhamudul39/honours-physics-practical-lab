import React, { useMemo } from 'react';
import { Activity, TrendingDown } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  InterpolationNode,
  NumDiffInterpLiveState,
  NumDiffInterpSummary,
  evaluateLagrange,
} from '../utils/numDiffInterp';

interface NumDiffInterpGraphProps {
  live: NumDiffInterpLiveState;
  summary: NumDiffInterpSummary;
  nodes: InterpolationNode[];
}

export const NumDiffInterpGraph: React.FC<NumDiffInterpGraphProps> = ({
  live,
  summary,
  nodes,
}) => {
  // ============================================================================
  // Graph 1: Derivative Truncation Error |D(h) - f'(x)| vs Step Size h
  // ============================================================================
  const W1 = 620;
  const H1 = 308;
  const pad1 = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW1 = W1 - pad1.left - pad1.right;
  const plotH1 = H1 - pad1.top - pad1.bottom;

  const { hAxis, errAxis, fwdPath, cenPath } = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      return {
        hAxis: buildAlignedAxis(0, 0.5, 5, { clampMinZero: true }),
        errAxis: buildAlignedAxis(0, 0.2, 5, { clampMinZero: true }),
        fwdPath: '',
        cenPath: '',
      };
    }

    const hs = pts.map((r) => r.stepH);
    const errs = pts.flatMap((r) => [r.forwardAbsError, r.centralAbsError]);
    const maxH = Math.max(...hs, 0.05);
    const maxE = Math.max(...errs, 0.001);

    const xAx = buildAlignedAxis(0, maxH * 1.08, 5, { clampMinZero: true });
    const yAx = buildAlignedAxis(0, maxE * 1.15, 5, { clampMinZero: true });

    const toX = (h: number) =>
      pad1.left + ((h - xAx.min) / Math.max(1e-9, xAx.max - xAx.min)) * plotW1;
    const toY = (e: number) =>
      pad1.top + plotH1 - ((e - yAx.min) / Math.max(1e-9, yAx.max - yAx.min)) * plotH1;

    const fPath =
      pts.length >= 2
        ? pts
            .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.stepH).toFixed(1)} ${toY(r.forwardAbsError).toFixed(1)}`)
            .join(' ')
        : '';
    const cPath =
      pts.length >= 2
        ? pts
            .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.stepH).toFixed(1)} ${toY(r.centralAbsError).toFixed(1)}`)
            .join(' ')
        : '';

    return { hAxis: xAx, errAxis: yAx, fwdPath: fPath, cenPath: cPath };
  }, [summary.sortedReadings, plotW1, plotH1, pad1.left, pad1.top]);

  const toHx = (h: number) =>
    pad1.left + ((h - hAxis.min) / Math.max(1e-9, hAxis.max - hAxis.min)) * plotW1;
  const toEy = (e: number) =>
    pad1.top + plotH1 - ((e - errAxis.min) / Math.max(1e-9, errAxis.max - errAxis.min)) * plotH1;

  // ============================================================================
  // Graph 2: Lagrange Interpolated Curve P_n(x) Through Tabulated Data Points
  // Strictly bounded to [min x_i, max x_i] — zero extrapolation!
  // ============================================================================
  const W2 = 620;
  const H2 = 308;
  const pad2 = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW2 = W2 - pad2.left - pad2.right;
  const plotH2 = H2 - pad2.top - pad2.bottom;

  const lagrangePlot = useMemo(() => {
    const sorted = [...nodes].sort((a, b) => a.x - b.x);
    if (sorted.length < 2) {
      return {
        valid: false,
        xAx: buildAlignedAxis(0, 2, 4, { clampMinZero: true }),
        yAx: buildAlignedAxis(0, 2, 4, { clampMinZero: true }),
        curvePath: '',
        sortedNodes: [] as InterpolationNode[],
        evalPoint: null as { x: number; y: number } | null,
      };
    }

    const xMin = sorted[0].x;
    const xMax = sorted[sorted.length - 1].x;
    const samples: Array<{ x: number; y: number }> = [];
    const N = 80;
    for (let i = 0; i <= N; i++) {
      const xv = xMin + (i / N) * (xMax - xMin);
      const res = evaluateLagrange(sorted, xv);
      if (!res) {
        return {
          valid: false,
          xAx: buildAlignedAxis(0, 2, 4, { clampMinZero: true }),
          yAx: buildAlignedAxis(0, 2, 4, { clampMinZero: true }),
          curvePath: '',
          sortedNodes: [],
          evalPoint: null,
        };
      }
      samples.push({ x: xv, y: res.value });
    }

    const allY = [...samples.map((s) => s.y), ...sorted.map((n) => n.y)];
    const minY = Math.min(...allY);
    const maxY = Math.max(...allY);
    const ySpan = Math.max(0.2, maxY - minY);

    const xAx = buildAlignedAxis(xMin, xMax, 5);
    const yAx = buildAlignedAxis(minY - ySpan * 0.08, maxY + ySpan * 0.08, 5);

    const toLx = (xv: number) =>
      pad2.left + ((xv - xAx.min) / Math.max(1e-9, xAx.max - xAx.min)) * plotW2;
    const toLy = (yv: number) =>
      pad2.top + plotH2 - ((yv - yAx.min) / Math.max(1e-9, yAx.max - yAx.min)) * plotH2;

    const curvePath = samples
      .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${toLx(s.x).toFixed(1)} ${toLy(s.y).toFixed(1)}`)
      .join(' ');

    // Active evaluated point only when Workbench Power is ON or readings exist, strictly inside [xMin, xMax]
    const evalX = summary.recordedXPoint ?? live.xPoint;
    const evalY =
      summary.latestInterpValue !== null
        ? summary.latestInterpValue
        : live.powerOn
          ? live.lagrangeValue
          : null;
    const inBounds = evalX >= xMin - 1e-6 && evalX <= xMax + 1e-6;
    const evalPoint = evalY !== null && inBounds ? { x: evalX, y: evalY } : null;

    return {
      valid: true,
      xAx,
      yAx,
      curvePath,
      sortedNodes: sorted,
      evalPoint,
    };
  }, [nodes, live.powerOn, live.xPoint, live.lagrangeValue, summary.recordedXPoint, summary.latestInterpValue, plotW2, plotH2, pad2.left, pad2.top]);

  const toLx = (xv: number) =>
    pad2.left +
    ((xv - lagrangePlot.xAx.min) / Math.max(1e-9, lagrangePlot.xAx.max - lagrangePlot.xAx.min)) *
      plotW2;
  const toLy = (yv: number) =>
    pad2.top +
    plotH2 -
    ((yv - lagrangePlot.yAx.min) / Math.max(1e-9, lagrangePlot.yAx.max - lagrangePlot.yAx.min)) *
      plotH2;

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      {/* Graph 1: Truncation Error vs Step Size h */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Finite-Difference Truncation Error |D(h) − f′(x)| vs Step Size h
            </h2>
          </div>
          {summary.bestCentralReading && (
            <span className="text-xs font-mono text-emerald-300">
              Best Central |Err| = {summary.bestCentralReading.centralAbsError.toFixed(6)} at h ={' '}
              {summary.bestCentralReading.stepH}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W1} ${H1}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Live graph of numerical differentiation truncation error versus step size h comparing Forward O(h) and Central O(h^2) convergence"
            data-testid="numdiff-error-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad1.left}, 8)`}>
              <rect x="0" y="0" width="388" height="22" rx="4" fill="#0f172a" fillOpacity="0.95" stroke="#334155" strokeWidth="1" />
              <circle cx="14" cy="11" r="4" fill="#38bdf8" />
              <text x="24" y="14.5" fill="#bae6fd" fontSize="9.3" fontFamily="monospace">
                Forward |D_f − f′| · O(h)
              </text>
              <rect x="200" y="7" width="8" height="8" rx="1" fill="#10b981" />
              <text x="214" y="14.5" fill="#a7f3d0" fontSize="9.3" fontFamily="monospace">
                Central |D_c − f′| · O(h²)
              </text>
            </g>

            {/* X Grid & Ticks */}
            {hAxis.ticks.map((h) => {
              const px = toHx(h);
              return (
                <g key={`hx-${h}`}>
                  <line x1={px} y1={pad1.top} x2={px} y2={pad1.top + plotH1} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={px} y={pad1.top + plotH1 + 18} textAnchor="middle" fill="#94a3b8" fontSize="10.8" fontFamily="monospace">
                    {h.toFixed(hAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {errAxis.ticks.map((e) => {
              const py = toEy(e);
              return (
                <g key={`ey-${e}`}>
                  <line x1={pad1.left} y1={py} x2={W1 - pad1.right} y2={py} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={pad1.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                    {e.toFixed(errAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad1.left} y1={pad1.top} x2={pad1.left} y2={pad1.top + plotH1} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad1.left} y1={pad1.top + plotH1} x2={W1 - pad1.right} y2={pad1.top + plotH1} stroke="#64748b" strokeWidth="1.5" />

            {/* Bounded Polylines (zero extrapolation) */}
            {fwdPath && (
              <path d={fwdPath} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />
            )}
            {cenPath && (
              <path d={cenPath} fill="none" stroke="#10b981" strokeWidth="2.3" />
            )}

            {/* Data Points */}
            {summary.sortedReadings.map((r, idx) => (
              <g key={r.id}>
                <circle
                  cx={toHx(r.stepH)}
                  cy={toEy(r.forwardAbsError)}
                  r="4.8"
                  fill="#38bdf8"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                  data-testid={`numdiff-fwd-pt-${idx}`}
                />
                <rect
                  x={toHx(r.stepH) - 4.4}
                  y={toEy(r.centralAbsError) - 4.4}
                  width="8.8"
                  height="8.8"
                  rx="1.4"
                  fill="#10b981"
                  stroke="#0b1120"
                  strokeWidth="1.3"
                  data-testid={`numdiff-cen-pt-${idx}`}
                />
              </g>
            ))}

            {/* Axis Labels */}
            <text x={pad1.left + plotW1 / 2} y={H1 - 8} textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="600">
              Step Size h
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
              Absolute Error |D(h) − f′(x)|
            </text>

            {summary.sortedReadings.length === 0 && (
              <text x={pad1.left + plotW1 / 2} y={pad1.top + plotH1 / 2} textAnchor="middle" fill="#64748b" fontSize="11.5" fontFamily="monospace">
                Switch Workbench ON & record ≥3 step sizes h to plot O(h) vs O(h²) error
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* Graph 2: Lagrange Interpolated Curve Through Tabulated Data Points */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Lagrange Interpolated Curve P_n(x) Through Tabulated Points (x_i, y_i)
            </h2>
          </div>
          {lagrangePlot.evalPoint && (
            <span className="text-xs font-mono text-amber-300">
              P({lagrangePlot.evalPoint.x.toFixed(2)}) = {lagrangePlot.evalPoint.y.toFixed(5)}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W2} ${H2}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Lagrange interpolating polynomial curve passing strictly through the tabulated data points from minimum x_i to maximum x_i"
            data-testid="numdiff-lagrange-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad2.left}, 8)`}>
              <rect x="0" y="0" width="440" height="22" rx="4" fill="#0f172a" fillOpacity="0.95" stroke="#334155" strokeWidth="1" />
              <line x1="8" y1="11" x2="26" y2="11" stroke="#fbbf24" strokeWidth="2.3" />
              <text x="31" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                Lagrange P_n(x)
              </text>
              <circle cx="152" cy="11" r="4" fill="#38bdf8" />
              <text x="162" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                Tabulated (x_i, y_i)
              </text>
              <circle cx="302" cy="11" r="4.5" fill="#10b981" stroke="#f8fafc" strokeWidth="1" />
              <text x="312" y="14.5" fill="#a7f3d0" fontSize="9.2" fontFamily="monospace">
                Evaluated (x, P(x))
              </text>
            </g>

            {/* X Grid & Ticks */}
            {lagrangePlot.xAx.ticks.map((xv) => {
              const px = toLx(xv);
              return (
                <g key={`lx-${xv}`}>
                  <line x1={px} y1={pad2.top} x2={px} y2={pad2.top + plotH2} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={px} y={pad2.top + plotH2 + 18} textAnchor="middle" fill="#94a3b8" fontSize="10.8" fontFamily="monospace">
                    {xv.toFixed(lagrangePlot.xAx.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {lagrangePlot.yAx.ticks.map((yv) => {
              const py = toLy(yv);
              return (
                <g key={`ly-${yv}`}>
                  <line x1={pad2.left} y1={py} x2={W2 - pad2.right} y2={py} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={pad2.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                    {yv.toFixed(lagrangePlot.yAx.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={pad2.left} y1={pad2.top} x2={pad2.left} y2={pad2.top + plotH2} stroke="#64748b" strokeWidth="1.5" />
            <line x1={pad2.left} y1={pad2.top + plotH2} x2={W2 - pad2.right} y2={pad2.top + plotH2} stroke="#64748b" strokeWidth="1.5" />

            {/* Bounded Lagrange Curve strictly inside [min x_i, max x_i] */}
            {lagrangePlot.valid && lagrangePlot.curvePath && (
              <path
                d={lagrangePlot.curvePath}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.4"
                data-testid="numdiff-lagrange-curve"
              />
            )}

            {/* Tabulated Nodes */}
            {lagrangePlot.sortedNodes.map((n, idx) => (
              <circle
                key={`node-${idx}-${n.x}`}
                cx={toLx(n.x)}
                cy={toLy(n.y)}
                r="5"
                fill="#38bdf8"
                stroke="#0b1120"
                strokeWidth="1.5"
                data-testid={`numdiff-node-pt-${idx}`}
              />
            ))}

            {/* Evaluated Interpolated Point */}
            {lagrangePlot.evalPoint && (
              <g>
                <line
                  x1={toLx(lagrangePlot.evalPoint.x)}
                  y1={pad2.top + plotH2}
                  x2={toLx(lagrangePlot.evalPoint.x)}
                  y2={toLy(lagrangePlot.evalPoint.y)}
                  stroke="#10b981"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={toLx(lagrangePlot.evalPoint.x)}
                  cy={toLy(lagrangePlot.evalPoint.y)}
                  r="5.6"
                  fill="#10b981"
                  stroke="#f8fafc"
                  strokeWidth="1.5"
                  data-testid="numdiff-eval-pt"
                />
              </g>
            )}

            {/* Axis Labels */}
            <text x={pad2.left + plotW2 / 2} y={H2 - 8} textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="600">
              Abscissa x (Strictly Within Tabulated [x_min, x_max])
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
              Interpolated Value P_n(x)
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
};
