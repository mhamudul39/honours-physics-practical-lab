import React, { useMemo } from 'react';
import {
  WH_SAMPLES,
  generateWhPatternCurve,
  type WhExperimentSummary,
  type WhRecordedReading,
  type WhSampleId,
} from '../utils/williamsonHall';

interface WilliamsonHallGraphProps {
  sampleId: WhSampleId;
  readings: readonly WhRecordedReading[];
  summary: WhExperimentSummary;
}

const W = 760;
const H = 315;
const PAD = { left: 74, right: 30, top: 34, bottom: 54 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

export const WilliamsonHallGraph: React.FC<WilliamsonHallGraphProps> = ({
  sampleId,
  readings,
  summary,
}) => {
  const activeSampleId = readings.length > 0 ? summary.recordedSampleId : sampleId;
  const spec = WH_SAMPLES[activeSampleId];

  const patternCurve = useMemo(() => generateWhPatternCurve(activeSampleId), [activeSampleId]);
  const maxIntensity = useMemo(
    () => Math.max(4500, ...patternCurve.map((p) => p.intensityCps)) * 1.15,
    [patternCurve]
  );

  // --- Chart 1: XRD Pattern (Intensity vs 2θ) ---
  const xTwoTheta = (deg: number) =>
    PAD.left + ((deg - spec.scanMinDeg) / (spec.scanMaxDeg - spec.scanMinDeg)) * PLOT_W;
  const yInt = (cps: number) =>
    PAD.top + PLOT_H - (Math.min(maxIntensity, Math.max(0, cps)) / maxIntensity) * PLOT_H;

  const patternPolyline = patternCurve
    .map((p) => `${xTwoTheta(p.twoThetaDeg).toFixed(1)},${yInt(p.intensityCps).toFixed(1)}`)
    .join(' ');

  const xrdTicksX: number[] = [];
  for (let d = spec.scanMinDeg; d <= spec.scanMaxDeg; d += 10) xrdTicksX.push(d);
  const xrdTicksY = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((maxIntensity * f) / 500) * 500);

  // --- Chart 2: Williamson-Hall Plot: β cos θ (× 10⁻³ rad) vs 4 sin θ ---
  const sortedWh = useMemo(
    () => [...readings].sort((a, b) => a.xFourSinTheta - b.xFourSinTheta),
    [readings]
  );

  const xMinWh = 0;
  const xMaxWh = 2.6;
  const yMaxMilliRad = useMemo(() => {
    const peakMrad =
      readings.length > 0
        ? Math.max(...readings.map((r) => r.yBetaCosThetaRad * 1000))
        : 14;
    const raw = Math.max(12, peakMrad * 1.25);
    return Math.ceil(raw / 2) * 2;
  }, [readings]);

  const xWh = (fourSin: number) => PAD.left + ((fourSin - xMinWh) / (xMaxWh - xMinWh)) * PLOT_W;
  const yWh = (mrad: number) =>
    PAD.top + PLOT_H - (Math.min(yMaxMilliRad, Math.max(0, mrad)) / yMaxMilliRad) * PLOT_H;

  const whTicksX = [0, 0.5, 1.0, 1.5, 2.0, 2.5];
  const whTicksY = [0, 0.25, 0.5, 0.75, 1].map((f) => Number((yMaxMilliRad * f).toFixed(1)));

  const fitLine = useMemo(() => {
    if (!summary.ready || !summary.fit) return null;
    const { slopeStrain, interceptRad, maxX } = summary.fit;
    const endX = Math.min(xMaxWh - 0.05, Math.max(maxX + 0.12, 2.2));
    const y0Mrad = interceptRad * 1000;
    const yEndMrad = (slopeStrain * endX + interceptRad) * 1000;
    return {
      x0: xWh(0),
      y0: yWh(y0Mrad),
      xEnd: xWh(endX),
      yEnd: yWh(yEndMrad),
      slopeStrain,
      interceptRad,
      y0Mrad,
    };
  }, [summary, yMaxMilliRad]);

  return (
    <div className="space-y-5">
      {/* Graph 1: XRD Intensity Pattern */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              1. Powder XRD Intensity Pattern — {spec.shortName} (Cu Kα, λ = 0.15406 nm)
            </h3>
            <p className="text-xs text-slate-400">
              Recorded diffraction peaks are marked with Miller indices (hkl) for Williamson-Hall line-broadening analysis.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {readings.length} {readings.length === 1 ? 'peak' : 'peaks'} marked
          </span>
        </div>

        <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Powder X-ray diffraction intensity pattern versus 2-theta with recorded Bragg peaks marked"
          >
            {xrdTicksY.map((val) => {
              const py = yInt(val);
              return (
                <g key={`xy-${val}`}>
                  <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                  <text x={PAD.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                    {val}
                  </text>
                </g>
              );
            })}
            {xrdTicksX.map((deg) => {
              const px = xTwoTheta(deg);
              return (
                <g key={`xx-${deg}`}>
                  <line x1={px} y1={PAD.top} x2={px} y2={H - PAD.bottom} stroke="#1e293b" strokeWidth="1" />
                  <text x={px} y={H - PAD.bottom + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {deg}°
                  </text>
                </g>
              );
            })}

            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />

            <text x={PAD.left + PLOT_W / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">
              Diffraction Angle, 2θ (degrees)
            </text>
            <text
              x={18}
              y={PAD.top + PLOT_H / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.5"
              fontWeight="bold"
              transform={`rotate(-90, 18, ${PAD.top + PLOT_H / 2})`}
            >
              Intensity (counts/s)
            </text>

            {/* Full XRD trace */}
            <polyline fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeOpacity="0.8" points={patternPolyline} />

            {/* Recorded Peak Markers with staggered non-overlapping (hkl) labels */}
            {readings.map((r, idx) => {
              const px = xTwoTheta(r.twoThetaDeg);
              const py = yInt(r.intensityCps);
              const labelY = Math.max(PAD.top + 12, py - (idx % 2 === 0 ? 14 : 26));
              return (
                <g key={r.id}>
                  <circle cx={px} cy={py} r="5" fill="#f59e0b" stroke="#070c18" strokeWidth="1.5" />
                  <text
                    x={px}
                    y={labelY}
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {r.hkl}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Graph 2: Williamson-Hall Plot */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              2. Williamson-Hall Plot — β cos θ vs 4 sin θ
            </h3>
            <p className="text-xs text-slate-400">
              Fitted straight line β cos θ = Kλ / D + 4 ε sin θ separates lattice strain (slope ε) from crystallite size (y-intercept Kλ / D).
            </p>
          </div>
          {fitLine && (
            <span
              data-testid="wh-graph-fit-badge"
              className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-semibold"
            >
              Slope ε = {(fitLine.slopeStrain * 1000).toFixed(2)}×10⁻³ · Intercept = {fitLine.y0Mrad.toFixed(2)}×10⁻³ rad
            </span>
          )}
        </div>

        <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Williamson-Hall plot of beta cos theta in milliradians versus 4 sin theta showing linear regression line with slope and y-intercept"
          >
            {whTicksY.map((val) => {
              const py = yWh(val);
              return (
                <g key={`wy-${val}`}>
                  <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                  <text x={PAD.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}
            {whTicksX.map((val) => {
              const px = xWh(val);
              return (
                <g key={`wx-${val}`}>
                  <line x1={px} y1={PAD.top} x2={px} y2={H - PAD.bottom} stroke="#1e293b" strokeWidth="1" />
                  <text x={px} y={H - PAD.bottom + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}

            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />

            <text x={PAD.left + PLOT_W / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">
              4 sin θ (dimensionless)
            </text>
            <text
              x={20}
              y={PAD.top + PLOT_H / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.5"
              fontWeight="bold"
              transform={`rotate(-90, 20, ${PAD.top + PLOT_H / 2})`}
            >
              β cos θ (× 10⁻³ rad)
            </text>

            {/* Fitted Williamson-Hall Straight Line + Intercept & Slope Callout */}
            {fitLine && (
              <g>
                <line
                  x1={fitLine.x0}
                  y1={fitLine.y0}
                  x2={fitLine.xEnd}
                  y2={fitLine.yEnd}
                  stroke="#10b981"
                  strokeWidth="2.6"
                />
                {/* Y-Intercept Highlight Dot */}
                <circle cx={fitLine.x0} cy={fitLine.y0} r="7.5" fill="none" stroke="#34d399" strokeWidth="1.6" strokeDasharray="3 2" />
                <circle cx={fitLine.x0} cy={fitLine.y0} r="4" fill="#10b981" stroke="#070c18" strokeWidth="1.4" />

                {/* Clean Fit Equation Box in Top-Left of Plot */}
                <rect
                  x={PAD.left + 16}
                  y={PAD.top + 10}
                  width="268"
                  height="50"
                  rx="7"
                  fill="#064e3b"
                  fillOpacity="0.88"
                  stroke="#34d399"
                  strokeWidth="1.2"
                />
                <text x={PAD.left + 28} y={PAD.top + 30} fill="#d1fae5" fontSize="11.5" fontFamily="monospace" fontWeight="bold">
                  Slope ε = {(fitLine.slopeStrain * 1000).toFixed(2)}×10⁻³ ({(fitLine.slopeStrain * 100).toFixed(3)}%)
                </text>
                <text x={PAD.left + 28} y={PAD.top + 49} fill="#a7f3d0" fontSize="11" fontFamily="monospace">
                  y-Intercept Kλ/D = {fitLine.y0Mrad.toFixed(2)}×10⁻³ rad
                </text>
              </g>
            )}

            {/* Recorded Data Points */}
            {sortedWh.map((r) => (
              <circle
                key={r.id}
                cx={xWh(r.xFourSinTheta)}
                cy={yWh(r.yBetaCosThetaRad * 1000)}
                r="5.2"
                fill="#f59e0b"
                stroke="#070c18"
                strokeWidth="1.5"
              />
            ))}

            {readings.length === 0 && (
              <text x={PAD.left + PLOT_W / 2} y={PAD.top + PLOT_H / 2} textAnchor="middle" fill="#64748b" fontSize="13">
                Record at least 5 Bragg peaks across low and high 2θ to construct the Williamson-Hall plot.
              </text>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
