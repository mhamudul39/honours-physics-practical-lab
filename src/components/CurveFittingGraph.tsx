import React, { useMemo } from 'react';
import { Activity, TrendingUp } from 'lucide-react';
import {
  CURVE_FIT_PRESETS,
  CurveFitSummary,
  DEGREE_SHORT_LABELS,
  evaluatePolynomial,
} from '../utils/curveFitting';
import { buildAlignedAxis } from '../utils/graphAxis';

interface CurveFittingGraphProps {
  summary: CurveFitSummary;
}

export const CurveFittingGraph: React.FC<CurveFittingGraphProps> = ({ summary }) => {
  const activePreset = summary.recordedSetup
    ? CURVE_FIT_PRESETS[summary.recordedSetup.presetId]
    : CURVE_FIT_PRESETS.hookesLinear;

  // ============================================================================
  // Graph 1: Data Points (x_i, y_i) & Fitted Curve y_hat(x) bounded to [x_min, x_max]
  // ============================================================================
  const W1 = 620;
  const H1 = 310;
  const pad1 = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW1 = W1 - pad1.left - pad1.right;
  const plotH1 = H1 - pad1.top - pad1.bottom;

  const fitPlot = useMemo(() => {
    const pts = summary.sortedReadings;
    const fit = summary.fit;
    if (pts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 6, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 14, 5, { clampMinZero: true }),
        curvePath: '',
      };
    }

    const xs = pts.map((r) => r.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);

    const curveSamples: { x: number; y: number }[] = [];
    if (fit && maxX > minX) {
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const xv = minX + (i / steps) * (maxX - minX);
        const yv = evaluatePolynomial(fit.coefficients, xv);
        if (Number.isFinite(yv)) {
          curveSamples.push({ x: xv, y: yv });
        }
      }
    }

    const ys = [...pts.map((r) => r.y), ...curveSamples.map((p) => p.y)];
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const ySpan = Math.max(0.5, maxY - minY);

    const xAxis = buildAlignedAxis(minX, Math.max(maxX, minX + 0.5), 5);
    const yAxis =
      minY >= 0
        ? buildAlignedAxis(0, maxY + ySpan * 0.12, 5, { clampMinZero: true })
        : buildAlignedAxis(minY - ySpan * 0.12, maxY + ySpan * 0.12, 5);

    const toX = (xv: number) =>
      pad1.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW1;
    const toY = (yv: number) =>
      pad1.top + plotH1 - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH1;

    const curvePath =
      curveSamples.length >= 2
        ? curveSamples
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
            .join(' ')
        : '';

    return { xAxis, yAxis, curvePath };
  }, [summary.sortedReadings, summary.fit, plotW1, plotH1, pad1.left, pad1.top]);

  const toX1 = (xv: number) =>
    pad1.left +
    ((xv - fitPlot.xAxis.min) / Math.max(1e-9, fitPlot.xAxis.max - fitPlot.xAxis.min)) * plotW1;
  const toY1 = (yv: number) =>
    pad1.top +
    plotH1 -
    ((yv - fitPlot.yAxis.min) / Math.max(1e-9, fitPlot.yAxis.max - fitPlot.yAxis.min)) * plotH1;

  // ============================================================================
  // Graph 2: Residuals r_i = y_i - y_hat_i vs x_i
  // ============================================================================
  const W2 = 620;
  const H2 = 286;
  const pad2 = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW2 = W2 - pad2.left - pad2.right;
  const plotH2 = H2 - pad2.top - pad2.bottom;

  const resPlot = useMemo(() => {
    const fittedPts = summary.fit?.fittedPoints ?? [];
    if (fittedPts.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 6, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(-1, 1, 4),
        fittedPts: [],
      };
    }

    const xs = fittedPts.map((p) => p.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxAbsR = Math.max(...fittedPts.map((p) => Math.abs(p.residual)), 0.05);
    const bound = maxAbsR * 1.25;

    const xAxis = buildAlignedAxis(minX, Math.max(maxX, minX + 0.5), 5);
    const yAxis = buildAlignedAxis(-bound, bound, 4);

    return { xAxis, yAxis, fittedPts };
  }, [summary.fit]);

  const toX2 = (xv: number) =>
    pad2.left +
    ((xv - resPlot.xAxis.min) / Math.max(1e-9, resPlot.xAxis.max - resPlot.xAxis.min)) * plotW2;
  const toY2 = (rv: number) =>
    pad2.top +
    plotH2 -
    ((rv - resPlot.yAxis.min) / Math.max(1e-9, resPlot.yAxis.max - resPlot.yAxis.min)) * plotH2;

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      {/* Graph 1: Experimental Data & Least-Squares Fitted Curve */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Experimental Data &amp; Least-Squares Fitted Curve ŷ(x)
            </h2>
          </div>
          {summary.fit && (
            <span className="text-xs font-mono text-emerald-300">
              {DEGREE_SHORT_LABELS[summary.fit.degree]} · R² = {summary.fit.rSquared.toFixed(5)}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W1} ${H1}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Scatter plot of recorded (x, y) experimental data points and least-squares fitted polynomial curve bounded to the recorded x range"
            data-testid="curvefit-scatter-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad1.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="440"
                height="22"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <circle cx="14" cy="11" r="4.2" fill="#fbbf24" />
              <text x="24" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                Data Points (xᵢ, yᵢ)
              </text>
              <line x1="168" y1="11" x2="192" y2="11" stroke="#10b981" strokeWidth="2.4" />
              <text x="198" y="14.5" fill="#a7f3d0" fontSize="9.2" fontFamily="monospace">
                Fitted Curve ŷ(x)
              </text>
              <line
                x1="322"
                y1="11"
                x2="342"
                y2="11"
                stroke="#f43f5e"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <text x="348" y="14.5" fill="#fda4af" fontSize="9.2" fontFamily="monospace">
                Residual rᵢ
              </text>
            </g>

            {/* X Grid & Ticks */}
            {fitPlot.xAxis.ticks.map((xv) => {
              const px = toX1(xv);
              return (
                <g key={`cx-${xv}`}>
                  <line
                    x1={px}
                    y1={pad1.top}
                    x2={px}
                    y2={pad1.top + plotH1}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={px}
                    y={pad1.top + plotH1 + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.8"
                    fontFamily="monospace"
                  >
                    {xv.toFixed(fitPlot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {fitPlot.yAxis.ticks.map((yv) => {
              const py = toY1(yv);
              return (
                <g key={`cy-${yv}`}>
                  <line
                    x1={pad1.left}
                    y1={py}
                    x2={W1 - pad1.right}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad1.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {yv.toFixed(fitPlot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={pad1.left}
              y1={pad1.top}
              x2={pad1.left}
              y2={pad1.top + plotH1}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={pad1.left}
              y1={pad1.top + plotH1}
              x2={W1 - pad1.right}
              y2={pad1.top + plotH1}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Residual vertical drop lines */}
            {summary.fit?.fittedPoints.map((p, idx) => (
              <line
                key={`drop-${idx}`}
                x1={toX1(p.x)}
                y1={toY1(p.y)}
                x2={toX1(p.x)}
                y2={toY1(p.yHat)}
                stroke="#f43f5e"
                strokeWidth="1.4"
                strokeDasharray="3 2"
                opacity="0.85"
              />
            ))}

            {/* Bounded Fitted Polynomial Curve */}
            {fitPlot.curvePath && (
              <path
                d={fitPlot.curvePath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.4"
                data-testid="curvefit-fitted-curve"
              />
            )}

            {/* Recorded Data Points */}
            {summary.sortedReadings.map((r, idx) => (
              <circle
                key={r.id}
                cx={toX1(r.x)}
                cy={toY1(r.y)}
                r="5.2"
                fill="#fbbf24"
                stroke="#0b1120"
                strokeWidth="1.5"
                data-testid={`curvefit-pt-${idx}`}
              />
            ))}

            {/* Axis Labels */}
            <text
              x={pad1.left + plotW1 / 2}
              y={H1 - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
            >
              {activePreset.xLabel}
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
              {activePreset.yLabel}
            </text>

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad1.left + plotW1 / 2}
                y={pad1.top + plotH1 / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Switch Workbench ON &amp; record ≥3 (x, y) points to fit &amp; plot the curve
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* Graph 2: Residual Plot r_i = y_i - y_hat_i vs x_i */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Residual Diagnostic Plot: rᵢ = yᵢ − ŷᵢ vs xᵢ
            </h2>
          </div>
          {summary.fit && (
            <span className="text-xs font-mono text-amber-300">
              RMSE = {summary.fit.rmse.toFixed(4)} · Max |rᵢ| = {summary.fit.maxAbsResidual.toFixed(4)}
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W2} ${H2}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Residual plot showing vertical deviations y minus y-hat versus x around the zero baseline"
            data-testid="curvefit-residual-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad2.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="380"
                height="22"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <circle cx="14" cy="11" r="4" fill="#38bdf8" />
              <text x="24" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                Residual rᵢ = yᵢ − ŷᵢ
              </text>
              <line
                x1="192"
                y1="11"
                x2="216"
                y2="11"
                stroke="#fbbf24"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
              <text x="222" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                Zero Residual Baseline
              </text>
            </g>

            {/* X Grid & Ticks */}
            {resPlot.xAxis.ticks.map((xv) => {
              const px = toX2(xv);
              return (
                <g key={`rx-${xv}`}>
                  <line
                    x1={px}
                    y1={pad2.top}
                    x2={px}
                    y2={pad2.top + plotH2}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={px}
                    y={pad2.top + plotH2 + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.8"
                    fontFamily="monospace"
                  >
                    {xv.toFixed(resPlot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {resPlot.yAxis.ticks.map((rv) => {
              const py = toY2(rv);
              return (
                <g key={`ry-${rv}`}>
                  <line
                    x1={pad2.left}
                    y1={py}
                    x2={W2 - pad2.right}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad2.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {rv.toFixed(resPlot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Zero baseline */}
            {resPlot.yAxis.min <= 0 && resPlot.yAxis.max >= 0 && (
              <line
                x1={pad2.left}
                y1={toY2(0)}
                x2={W2 - pad2.right}
                y2={toY2(0)}
                stroke="#fbbf24"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
            )}

            {/* Axes */}
            <line
              x1={pad2.left}
              y1={pad2.top}
              x2={pad2.left}
              y2={pad2.top + plotH2}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={pad2.left}
              y1={pad2.top + plotH2}
              x2={W2 - pad2.right}
              y2={pad2.top + plotH2}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Residual Stems & Markers */}
            {resPlot.fittedPts.map((p, idx) => {
              const px = toX2(p.x);
              const py = toY2(p.residual);
              const py0 = toY2(0);
              return (
                <g key={`res-pt-${idx}`}>
                  <line x1={px} y1={py0} x2={px} y2={py} stroke="#38bdf8" strokeWidth="1.8" />
                  <circle
                    cx={px}
                    cy={py}
                    r="4.8"
                    fill="#38bdf8"
                    stroke="#0b1120"
                    strokeWidth="1.3"
                    data-testid={`curvefit-res-pt-${idx}`}
                  />
                </g>
              );
            })}

            {/* Axis Labels */}
            <text
              x={pad2.left + plotW2 / 2}
              y={H2 - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
            >
              {activePreset.xLabel}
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
              Residual rᵢ = yᵢ − ŷᵢ
            </text>

            {resPlot.fittedPts.length === 0 && (
              <text
                x={pad2.left + plotW2 / 2}
                y={pad2.top + plotH2 / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Record ≥{summary.minRequired} distinct points to inspect residuals rᵢ = yᵢ − ŷᵢ
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
