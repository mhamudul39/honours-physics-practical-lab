import React, { useMemo } from 'react';
import {
  FTIR_FINGERPRINT_BOUNDARY_CM1,
  FTIR_MAX_CM1,
  FTIR_MIN_CM1,
  FTIR_SAMPLES,
  generateFtirCurve,
  type FtirRecordedPeak,
  type FtirSampleId,
  type FtirSummary,
} from '../utils/ftirSpectroscopy';

interface FtirSpectroscopyGraphProps {
  sampleId: FtirSampleId;
  readings: readonly FtirRecordedPeak[];
  summary: FtirSummary;
}

const W = 780;
const H = 340;
const PAD = { left: 72, right: 30, top: 36, bottom: 58 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

export const FtirSpectroscopyGraph: React.FC<FtirSpectroscopyGraphProps> = ({
  sampleId,
  readings,
  summary,
}) => {
  const activeSampleId = readings.length > 0 ? summary.recordedSampleId : sampleId;
  const spec = FTIR_SAMPLES[activeSampleId];
  const curve = useMemo(() => generateFtirCurve(activeSampleId), [activeSampleId]);

  // Real FTIR Convention: Wavenumber DECREASES from 4000 cm⁻¹ (left) to 400 cm⁻¹ (right)
  const xWn = (wn: number) =>
    PAD.left + ((FTIR_MAX_CM1 - wn) / (FTIR_MAX_CM1 - FTIR_MIN_CM1)) * PLOT_W;
  const yPct = (t: number) =>
    PAD.top + PLOT_H - (Math.min(105, Math.max(0, t)) / 105) * PLOT_H;

  const curvePoints = curve
    .map((p) => `${xWn(p.wavenumberCm1).toFixed(1)},${yPct(p.transmittancePct).toFixed(1)}`)
    .join(' ');

  const xTicks = [4000, 3500, 3000, 2500, 2000, 1500, 1000, 400];
  const yTicks = [0, 25, 50, 75, 100];
  const sortedPeaks = useMemo(
    () => [...readings].sort((a, b) => b.wavenumberCm1 - a.wavenumberCm1),
    [readings]
  );

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-100">
            FTIR Transmittance Spectrum — %T vs Wavenumber ν̃ (4000 → 400 cm⁻¹)
          </h3>
          <p className="text-xs text-slate-400">
            Standard FTIR convention (wavenumber decreasing left to right): Functional Group Region (&gt; 1500 cm⁻¹) and Fingerprint Region (&lt; 1500 cm⁻¹).
          </p>
        </div>
        {summary.ready && summary.forcePeak && (
          <span
            data-testid="ftir-graph-peak-badge"
            className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-semibold"
          >
            Force-Constant Band: C=O at {summary.forcePeak.wavenumberCm1} cm⁻¹ ★
          </span>
        )}
      </div>

      <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="FTIR transmittance spectrum plotting percent transmittance against decreasing wavenumber from 4000 to 400 inverse centimeters with labelled functional group absorption dips"
        >
          {/* Shaded Fingerprint Region (< 1500 cm⁻¹) */}
          <rect
            x={xWn(FTIR_FINGERPRINT_BOUNDARY_CM1)}
            y={PAD.top}
            width={xWn(FTIR_MIN_CM1) - xWn(FTIR_FINGERPRINT_BOUNDARY_CM1)}
            height={PLOT_H}
            fill="#a855f7"
            fillOpacity="0.08"
          />
          <line
            x1={xWn(FTIR_FINGERPRINT_BOUNDARY_CM1)}
            y1={PAD.top}
            x2={xWn(FTIR_FINGERPRINT_BOUNDARY_CM1)}
            y2={H - PAD.bottom}
            stroke="#c084fc"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />

          <text
            x={(xWn(4000) + xWn(1500)) / 2}
            y={PAD.top - 10}
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11"
            fontFamily="monospace"
          >
            ← Functional Group Region (4000 – 1500 cm⁻¹)
          </text>
          <text
            x={(xWn(1500) + xWn(400)) / 2}
            y={PAD.top - 10}
            textAnchor="middle"
            fill="#c084fc"
            fontSize="11"
            fontFamily="monospace"
          >
            Fingerprint (&lt; 1500) →
          </text>

          {/* Gridlines & Ticks */}
          {yTicks.map((t) => {
            const py = yPct(t);
            return (
              <g key={`fy-${t}`}>
                <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                <text x={PAD.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                  {t}
                </text>
              </g>
            );
          })}
          {xTicks.map((wn) => {
            const px = xWn(wn);
            return (
              <g key={`fx-${wn}`}>
                <line x1={px} y1={PAD.top} x2={px} y2={H - PAD.bottom} stroke="#1e293b" strokeWidth="1" />
                <text x={px} y={H - PAD.bottom + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                  {wn}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />
          <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />

          <text x={PAD.left + PLOT_W / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">
            Wavenumber, ν̃ (cm⁻¹) — Decreasing Left to Right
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
            Transmittance (%T)
          </text>

          {/* Continuous FTIR Transmittance Trace */}
          <polyline fill="none" stroke="#38bdf8" strokeWidth="2.1" strokeLinejoin="round" points={curvePoints} />

          {/* Recorded Absorption Dip Markers & Functional Group Labels */}
          {sortedPeaks.map((p, idx) => {
            const px = xWn(p.wavenumberCm1);
            const py = yPct(p.transmittancePct);
            const isForce = p.isForceConstantPeak;
            // Place labels cleanly below dip if headroom permits, otherwise slightly above-right without overlap
            const belowY = Math.min(H - PAD.bottom - 6, py + (idx % 2 === 0 ? 18 : 28));
            const useAbove = py > H - PAD.bottom - 30;
            const labelY = useAbove ? py - 14 : belowY;
            return (
              <g key={p.id}>
                {isForce && (
                  <>
                    <line
                      x1={px}
                      y1={PAD.top}
                      x2={px}
                      y2={H - PAD.bottom}
                      stroke="#10b981"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                      opacity="0.7"
                    />
                    <circle cx={px} cy={py} r="9" fill="none" stroke="#34d399" strokeWidth="1.8" strokeDasharray="3 2" />
                  </>
                )}
                <circle
                  cx={px}
                  cy={py}
                  r="4.8"
                  fill={isForce ? '#10b981' : '#f59e0b'}
                  stroke="#070c18"
                  strokeWidth="1.5"
                />
                <text
                  x={px}
                  y={labelY}
                  textAnchor="middle"
                  fill={isForce ? '#6ee7b7' : '#fcd34d'}
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {p.shortLabel} ({p.wavenumberCm1}){isForce ? ' ★' : ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
          <span>Identified Functional Group Dips ({spec.shortName})</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
          <span className="text-emerald-300">★ C=O Stretch Peak Used for Force Constant k</span>
        </span>
      </div>
    </div>
  );
};
