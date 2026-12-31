import React, { useMemo } from 'react';
import {
  TAUC_LAMBDA_MAX_NM,
  TAUC_LAMBDA_MIN_NM,
  TAUC_SCALE_DIVISOR,
  type TaucExperimentSummary,
  type TaucRecordedReading,
} from '../utils/taucBandGap';

interface TaucBandGapGraphProps {
  readings: readonly TaucRecordedReading[];
  summary: TaucExperimentSummary;
}

const W = 760;
const H = 320;
const PAD = { left: 72, right: 28, top: 34, bottom: 54 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

export const TaucBandGapGraph: React.FC<TaucBandGapGraphProps> = ({
  readings,
  summary,
}) => {
  const sortedByLambda = useMemo(
    () => [...readings].sort((a, b) => a.wavelengthNm - b.wavelengthNm),
    [readings]
  );

  const sortedByEnergy = useMemo(
    () => [...readings].sort((a, b) => a.photonEnergyEv - b.photonEnergyEv),
    [readings]
  );

  const linearIdSet = useMemo(
    () => new Set(summary.fit?.linearPointIds ?? []),
    [summary.fit]
  );

  // --- Chart 1: Absorbance A vs Wavelength λ (nm) ---
  const absMax = useMemo(() => {
    const peakA = readings.length > 0 ? Math.max(...readings.map((r) => r.absorbance)) : 1.5;
    const raw = Math.max(1.2, peakA * 1.18);
    return Math.ceil(raw * 4) / 4; // clean 0.25 step ceiling
  }, [readings]);

  const xLambda = (nm: number) =>
    PAD.left + ((nm - TAUC_LAMBDA_MIN_NM) / (TAUC_LAMBDA_MAX_NM - TAUC_LAMBDA_MIN_NM)) * PLOT_W;
  const yAbs = (a: number) => PAD.top + PLOT_H - (Math.min(absMax, Math.max(0, a)) / absMax) * PLOT_H;

  const absTicksX = [300, 400, 500, 600, 700, 800];
  const absTicksY = [0, 0.25, 0.5, 0.75, 1].map((f) => Number((absMax * f).toFixed(2)));

  const absPolyline = sortedByLambda
    .map((r) => `${xLambda(r.wavelengthNm).toFixed(1)},${yAbs(r.absorbance).toFixed(1)}`)
    .join(' ');

  // --- Chart 2: Tauc Plot (α hν)² vs Photon Energy hν (eV) ---
  const eMin = 1.5;
  const eMax = 4.5;
  const taucMaxScaled = useMemo(() => {
    const peakScaled =
      readings.length > 0
        ? Math.max(...readings.map((r) => r.taucY / TAUC_SCALE_DIVISOR))
        : 10;
    const raw = Math.max(6, peakScaled * 1.2);
    return Math.ceil(raw / 2) * 2;
  }, [readings]);

  const xEnergy = (ev: number) => PAD.left + ((ev - eMin) / (eMax - eMin)) * PLOT_W;
  const yTauc = (yScaled: number) =>
    PAD.top + PLOT_H - (Math.min(taucMaxScaled, Math.max(0, yScaled)) / taucMaxScaled) * PLOT_H;

  const energyTicksX = [1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5];
  const taucTicksY = [0, 0.25, 0.5, 0.75, 1].map((f) => Number((taucMaxScaled * f).toFixed(1)));

  const taucCurvePath = sortedByEnergy
    .map((r) => `${xEnergy(r.photonEnergyEv).toFixed(1)},${yTauc(r.taucY / TAUC_SCALE_DIVISOR).toFixed(1)}`)
    .join(' ');

  // Compute fitted line coordinates ONLY when unlocked (summary.ready && summary.fit)
  const fitLineCoords = useMemo(() => {
    if (!summary.ready || !summary.fit) return null;
    const { slope, intercept, bandGapEv, minFitEnergyEv, maxFitEnergyEv } = summary.fit;
    const yAtMinFit = (slope * minFitEnergyEv + intercept) / TAUC_SCALE_DIVISOR;
    const yAtMaxFit = (slope * maxFitEnergyEv + intercept) / TAUC_SCALE_DIVISOR;
    return {
      // Extrapolated dashed segment from Eg (y = 0) up to start of linear region
      egX: xEnergy(bandGapEv),
      egY: yTauc(0),
      startFitX: xEnergy(minFitEnergyEv),
      startFitY: yTauc(Math.max(0, yAtMinFit)),
      // Solid fitted line across linear region
      endFitX: xEnergy(maxFitEnergyEv),
      endFitY: yTauc(Math.min(taucMaxScaled, Math.max(0, yAtMaxFit))),
      bandGapEv,
    };
  }, [summary, taucMaxScaled]);

  return (
    <div className="space-y-5">
      {/* Graph 1: UV-Visible Absorption Spectrum */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              1. UV-Visible Absorption Spectrum — Absorbance (A) vs Wavelength (λ)
            </h3>
            <p className="text-xs text-slate-400">
              Shows the transparent visible window and sharp UV fundamental absorption edge across 300–800 nm.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {readings.length} {readings.length === 1 ? 'point' : 'points'} plotted
          </span>
        </div>

        <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="UV-Visible absorption spectrum plotting Absorbance versus Wavelength from 300 to 800 nm"
          >
            {/* Shaded UV Absorption Edge Band (300–420 nm) */}
            <rect
              x={xLambda(300)}
              y={PAD.top}
              width={xLambda(420) - xLambda(300)}
              height={PLOT_H}
              fill="#a855f7"
              fillOpacity="0.08"
            />
            <text
              x={(xLambda(300) + xLambda(420)) / 2}
              y={PAD.top + 16}
              textAnchor="middle"
              fill="#c084fc"
              fontSize="10.5"
              fontFamily="monospace"
            >
              UV Absorption Edge
            </text>
            <text
              x={(xLambda(450) + xLambda(780)) / 2}
              y={PAD.top + 16}
              textAnchor="middle"
              fill="#64748b"
              fontSize="10.5"
              fontFamily="monospace"
            >
              Visible Transparent Region →
            </text>

            {/* Gridlines & Ticks */}
            {absTicksY.map((val) => {
              const py = yAbs(val);
              return (
                <g key={`ay-${val}`}>
                  <line
                    x1={PAD.left}
                    y1={py}
                    x2={W - PAD.right}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="11.5"
                    fontFamily="monospace"
                  >
                    {val.toFixed(2)}
                  </text>
                </g>
              );
            })}
            {absTicksX.map((nm) => {
              const px = xLambda(nm);
              return (
                <g key={`ax-${nm}`}>
                  <line
                    x1={px}
                    y1={PAD.top}
                    x2={px}
                    y2={H - PAD.bottom}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={H - PAD.bottom + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11.5"
                    fontFamily="monospace"
                  >
                    {nm}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={PAD.left}
              y1={PAD.top}
              x2={PAD.left}
              y2={H - PAD.bottom}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={PAD.left}
              y1={H - PAD.bottom}
              x2={W - PAD.right}
              y2={H - PAD.bottom}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Axis Labels */}
            <text
              x={PAD.left + PLOT_W / 2}
              y={H - 12}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13"
              fontWeight="bold"
            >
              Wavelength, λ (nm)
            </text>
            <text
              x={20}
              y={PAD.top + PLOT_H / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13"
              fontWeight="bold"
              transform={`rotate(-90, 20, ${PAD.top + PLOT_H / 2})`}
            >
              Absorbance, A (AU)
            </text>

            {/* Measured Curve & Points */}
            {sortedByLambda.length >= 2 && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.4"
                strokeLinejoin="round"
                points={absPolyline}
              />
            )}
            {sortedByLambda.map((r) => (
              <circle
                key={r.id}
                cx={xLambda(r.wavelengthNm)}
                cy={yAbs(r.absorbance)}
                r="4.5"
                fill="#0ea5e9"
                stroke="#070c18"
                strokeWidth="1.5"
              />
            ))}

            {readings.length === 0 && (
              <text
                x={PAD.left + PLOT_W / 2}
                y={PAD.top + PLOT_H / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="13"
              >
                Record absorbance readings across 300–800 nm to plot the absorption edge.
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* Graph 2: Tauc Plot (α hν)² vs Photon Energy hν (eV) */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              2. Direct-Allowed Tauc Plot — (α hν)² vs Photon Energy (hν)
            </h3>
            <p className="text-xs text-slate-400">
              Straight line fitted strictly to the linear region above the edge and extrapolated to (α hν)² = 0 to find Eg.
            </p>
          </div>
          {fitLineCoords && (
            <span
              data-testid="tauc-graph-eg-badge"
              className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-semibold"
            >
              Intercept Eg = {fitLineCoords.bandGapEv.toFixed(2)} eV
            </span>
          )}
        </div>

        <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Tauc plot of (alpha h nu) squared versus photon energy in eV showing linear fit extrapolated to the band gap intercept Eg on the energy axis"
          >
            {/* Gridlines & Ticks */}
            {taucTicksY.map((val) => {
              const py = yTauc(val);
              return (
                <g key={`ty-${val}`}>
                  <line
                    x1={PAD.left}
                    y1={py}
                    x2={W - PAD.right}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="11.5"
                    fontFamily="monospace"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}
            {energyTicksX.map((ev) => {
              const px = xEnergy(ev);
              return (
                <g key={`tx-${ev}`}>
                  <line
                    x1={px}
                    y1={PAD.top}
                    x2={px}
                    y2={H - PAD.bottom}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={H - PAD.bottom + 18}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11.5"
                    fontFamily="monospace"
                  >
                    {ev.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={PAD.left}
              y1={PAD.top}
              x2={PAD.left}
              y2={H - PAD.bottom}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={PAD.left}
              y1={H - PAD.bottom}
              x2={W - PAD.right}
              y2={H - PAD.bottom}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Axis Labels */}
            <text
              x={PAD.left + PLOT_W / 2}
              y={H - 12}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13"
              fontWeight="bold"
            >
              Photon Energy, hν (eV)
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
              (α hν)² (× 10¹⁰ cm⁻² eV²)
            </text>

            {/* Connecting experimental curve */}
            {sortedByEnergy.length >= 2 && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeOpacity="0.6"
                points={taucCurvePath}
              />
            )}

            {/* Fitted Line on Linear Region + Extrapolation to (α hν)² = 0 */}
            {fitLineCoords && (
              <g>
                {/* Dashed extrapolation down to Energy axis */}
                <line
                  x1={fitLineCoords.egX}
                  y1={fitLineCoords.egY}
                  x2={fitLineCoords.startFitX}
                  y2={fitLineCoords.startFitY}
                  stroke="#10b981"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
                {/* Solid fitted straight line across the linear region */}
                <line
                  x1={fitLineCoords.startFitX}
                  y1={fitLineCoords.startFitY}
                  x2={fitLineCoords.endFitX}
                  y2={fitLineCoords.endFitY}
                  stroke="#f59e0b"
                  strokeWidth="2.8"
                />
                {/* Vertical drop tick & prominent Eg intercept dot on energy axis */}
                <circle
                  cx={fitLineCoords.egX}
                  cy={fitLineCoords.egY}
                  r="8"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="1.8"
                  strokeDasharray="3 2"
                />
                <circle
                  cx={fitLineCoords.egX}
                  cy={fitLineCoords.egY}
                  r="4.5"
                  fill="#10b981"
                  stroke="#070c18"
                  strokeWidth="1.5"
                />
                {/* Eg callout box placed cleanly to the left of the extrapolated line */}
                <rect
                  x={Math.max(PAD.left + 8, fitLineCoords.egX - 134)}
                  y={fitLineCoords.egY - 46}
                  width="116"
                  height="26"
                  rx="6"
                  fill="#064e3b"
                  fillOpacity="0.92"
                  stroke="#34d399"
                  strokeWidth="1.2"
                />
                <text
                  x={Math.max(PAD.left + 8, fitLineCoords.egX - 134) + 58}
                  y={fitLineCoords.egY - 29}
                  textAnchor="middle"
                  fill="#d1fae5"
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  Eg = {fitLineCoords.bandGapEv.toFixed(2)} eV
                </text>
                <line
                  x1={Math.max(PAD.left + 8, fitLineCoords.egX - 134) + 116}
                  y1={fitLineCoords.egY - 25}
                  x2={fitLineCoords.egX - 5}
                  y2={fitLineCoords.egY - 4}
                  stroke="#34d399"
                  strokeWidth="1.2"
                />
              </g>
            )}

            {/* Data points: Tail/transparent vs Linear region */}
            {sortedByEnergy.map((r) => {
              const isLinear = summary.ready && linearIdSet.has(r.id);
              return (
                <circle
                  key={r.id}
                  cx={xEnergy(r.photonEnergyEv)}
                  cy={yTauc(r.taucY / TAUC_SCALE_DIVISOR)}
                  r={isLinear ? 5 : 4}
                  fill={isLinear ? '#f59e0b' : '#38bdf8'}
                  stroke="#070c18"
                  strokeWidth="1.4"
                />
              );
            })}

            {readings.length === 0 && (
              <text
                x={PAD.left + PLOT_W / 2}
                y={PAD.top + PLOT_H / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="13"
              >
                Tauc plot (α hν)² vs hν updates live as you record wavelengths.
              </text>
            )}
          </svg>
        </div>

        {/* Graph Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            <span>Transparent / Urbach Tail (not fitted)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            <span>Linear Region Fitted Points</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-2 border-dashed border-emerald-400 inline-block" />
            <span className="text-emerald-300">Extrapolation to Eg at (α hν)² = 0</span>
          </span>
        </div>
      </div>
    </div>
  );
};
