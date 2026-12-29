import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  UltrasonicSummary,
  buildStandingWaveCurve,
} from '../utils/ultrasonicLiquid';

interface UltrasonicLiquidGraphProps {
  summary: UltrasonicSummary;
}

export const UltrasonicLiquidGraph: React.FC<UltrasonicLiquidGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 340;
  const pad = { top: 44, right: 28, bottom: 54, left: 72 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0 || !summary.recordedSetup) {
      return {
        xAxis: buildAlignedAxis(0, 2.0, 4, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 100, 5, { clampMinZero: true }),
        curvePoints: [] as Array<{ x: number; y: number }>,
      };
    }

    const xs = pts.map((r) => r.positionMm);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const span = Math.max(0.25, maxX - minX);

    const xAxis = buildAlignedAxis(
      Math.max(0, minX - span * 0.08),
      maxX + span * 0.08,
      5,
      { clampMinZero: true }
    );
    const yAxis = buildAlignedAxis(0, 100, 5, { clampMinZero: true });

    // Standing-wave curve strictly within recorded [minX, maxX] (zero extrapolation!)
    const curvePoints =
      pts.length >= 2
        ? buildStandingWaveCurve(summary.recordedSetup, minX, maxX, 200)
        : [];

    return { xAxis, yAxis, curvePoints };
  }, [summary.sortedReadings, summary.recordedSetup]);

  const toX = (xv: number) =>
    pad.left + ((xv - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (yv: number) =>
    pad.top + plotH - ((yv - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const curvePath = useMemo(() => {
    if (plot.curvePoints.length < 2) return '';
    return plot.curvePoints
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
      .join(' ');
  }, [plot.curvePoints, plot.xAxis, plot.yAxis]);

  // Half-wavelength bracket between the first two consecutive recorded peaks
  const bracket = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length < 2) return null;
    for (let i = 0; i < pts.length - 1; i++) {
      if (pts[i + 1].peakIndex - pts[i].peakIndex === 1) {
        const x1 = toX(pts[i].positionMm);
        const x2 = toX(pts[i + 1].positionMm);
        if (x2 - x1 >= 34) {
          return {
            x1,
            x2,
            midX: (x1 + x2) / 2,
            y: pad.top + 28,
            dx: pts[i + 1].positionMm - pts[i].positionMm,
          };
        }
      }
    }
    return null;
  }, [summary.sortedReadings, plot.xAxis]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Graph: Detector Current I (µA) vs Reflector Position x (mm)
            </h2>
          </div>
          {summary.isUnlocked && summary.slopeHalfLambdaMm !== null && summary.velocityMs !== null && (
            <span className="text-xs font-mono text-emerald-300">
              λ/2 = {summary.slopeHalfLambdaMm.toFixed(4)} mm → v = {summary.velocityMs.toFixed(1)} m/s
            </span>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto max-h-[360px] select-none bg-[#0b1120] rounded-lg border border-slate-800"
            role="img"
            aria-label="Live graph of detector current I in microamperes versus micrometer reflector position x in millimeters"
          >
            {/* Legend */}
            <rect
              x={pad.left}
              y={9}
              width="426"
              height="24"
              rx="6"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1"
            />
            <line
              x1={pad.left + 12}
              y1={21}
              x2={pad.left + 36}
              y2={21}
              stroke="#38bdf8"
              strokeWidth="2.2"
            />
            <text x={pad.left + 44} y={25} fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
              Standing-Wave I(x)
            </text>
            <circle cx={pad.left + 216} cy={21} r="4.5" fill="#fbbf24" />
            <text x={pad.left + 228} y={25} fill="#fde68a" fontSize="10.5" fontFamily="monospace">
              Recorded Maxima (λ/2 apart)
            </text>

            {/* Horizontal grid & Y ticks */}
            {plot.yAxis.ticks.map((tick) => {
              const py = toY(tick);
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={pad.left + plotW}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 8}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid & X ticks */}
            {plot.xAxis.ticks.map((tick) => {
              const px = toX(tick);
              return (
                <g key={`x-${tick}`}>
                  <line
                    x1={px}
                    y1={pad.top}
                    x2={px}
                    y2={pad.top + plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={pad.top + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(plot.xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Plot frame */}
            <rect
              x={pad.left}
              y={pad.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#475569"
              strokeWidth="1.2"
            />

            {/* Axis Titles */}
            <text
              x={pad.left + plotW / 2}
              y={H - 12}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Reflector Position x (mm)
            </text>
            <text
              x={20}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
            >
              Detector Current I (µA)
            </text>

            {/* Standing-wave resonance curve strictly within recorded span */}
            {curvePath && (
              <path
                d={curvePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            )}

            {/* λ/2 spacing bracket between first two adjacent peaks */}
            {bracket && (
              <g>
                <line
                  x1={bracket.x1}
                  y1={bracket.y}
                  x2={bracket.x2}
                  y2={bracket.y}
                  stroke="#34d399"
                  strokeWidth="1.6"
                />
                <line
                  x1={bracket.x1}
                  y1={bracket.y - 4}
                  x2={bracket.x1}
                  y2={bracket.y + 4}
                  stroke="#34d399"
                  strokeWidth="1.6"
                />
                <line
                  x1={bracket.x2}
                  y1={bracket.y - 4}
                  x2={bracket.x2}
                  y2={bracket.y + 4}
                  stroke="#34d399"
                  strokeWidth="1.6"
                />
                <text
                  x={bracket.midX}
                  y={bracket.y - 7}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  λ/2 = {bracket.dx.toFixed(3)} mm
                </text>
              </g>
            )}

            {/* Recorded Maxima Markers */}
            {summary.sortedReadings.map((r) => {
              const cx = toX(r.positionMm);
              const cy = toY(r.currentMicroA);
              return (
                <g key={r.id}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={pad.top + plotH}
                    stroke="#fbbf24"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    strokeOpacity="0.45"
                  />
                  <circle cx={cx} cy={cy} r="5.2" fill="#fbbf24" stroke="#0b1120" strokeWidth="1.5" />
                  <text
                    x={cx}
                    y={Math.max(pad.top + 12, cy - 9)}
                    textAnchor="middle"
                    fill="#fde68a"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    n={r.peakIndex}
                  </text>
                </g>
              );
            })}

            {/* Empty State */}
            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Switch RF Generator ON and record ≥ 3 current maxima to plot I(x) vs x
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
