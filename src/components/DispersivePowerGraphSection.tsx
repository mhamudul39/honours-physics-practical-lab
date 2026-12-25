import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  DispersionReading,
  DispersionSummary,
  MIN_DISPERSION_COLOURS,
  sampleCauchyCurve,
} from '../utils/prismOptics';

interface DispersivePowerGraphSectionProps {
  readings: DispersionReading[];
  summary: DispersionSummary;
}

export const DispersivePowerGraphSection: React.FC<DispersivePowerGraphSectionProps> = ({
  readings,
  summary,
}) => {
  const W = 680;
  const H = 350;
  const PAD = { top: 28, right: 26, bottom: 54, left: 74 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.wavelengthNm - b.wavelengthNm),
    [readings]
  );

  const xAxis = useMemo(() => buildAlignedAxis(400, 700, 6), []);
  const yAxis = useMemo(() => {
    const vals = sorted.map((r) => r.measuredMu);
    const minVal = vals.length > 0 ? Math.min(1.63, ...vals) : 1.63;
    const maxVal = vals.length > 0 ? Math.max(1.7, ...vals) : 1.7;
    return buildAlignedAxis(minVal, maxVal, 5);
  }, [sorted]);

  const toX = (nm: number) =>
    PAD.left + ((nm - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (mu: number) =>
    PAD.top + plotH - ((mu - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const cauchyCurve = useMemo(() => {
    if (!summary.unlocked) return '';
    return sampleCauchyCurve(420, 680, 60)
      .filter((p) => p.mu >= yAxis.min && p.mu <= yAxis.max)
      .map((p) => `${toX(p.wavelengthNm).toFixed(1)},${toY(p.mu).toFixed(1)}`)
      .join(' ');
  }, [summary.unlocked, yAxis]);

  const chordPoints = sorted
    .map((r) => `${toX(r.wavelengthNm).toFixed(1)},${toY(r.measuredMu).toFixed(1)}`)
    .join(' ');

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Dispersion Graph: Refractive Index μ vs Wavelength λ (nm)
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked
            ? `Cauchy Dispersion Curve unlocked (${summary.distinctColourCount} spectral lines)`
            : `Record Red, Yellow & Violet (≥ ${MIN_DISPERSION_COLOURS} colours) to unlock dispersion curve`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Normal dispersion graph plotting refractive index mu versus spectral wavelength lambda in nanometers"
          data-testid="disp-graph-svg"
        >
          <rect width={W} height={H} rx="8" fill="#0b1120" />

          {xAxis.ticks.map((tick) => {
            const x = toX(tick);
            return (
              <g key={`dx-${tick}`}>
                <line x1={x} y1={PAD.top} x2={x} y2={PAD.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={x}
                  y={PAD.top + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="disp-x-tick"
                >
                  {Number(tick.toFixed(0))}
                </text>
              </g>
            );
          })}

          {yAxis.ticks.map((tick) => {
            const y = toY(tick);
            return (
              <g key={`dy-${tick}`}>
                <line x1={PAD.left} y1={y} x2={PAD.left + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="disp-y-tick"
                >
                  {tick.toFixed(3)}
                </text>
              </g>
            );
          })}

          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left + plotW} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />

          <text
            x={PAD.left + plotW / 2}
            y={H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Wavelength λ (nm)
          </text>
          <text
            x={18}
            y={PAD.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
            data-testid="disp-y-axis-label"
          >
            Refractive Index μ
          </text>

          {/* Smooth Cauchy Normal Dispersion Curve ONLY after unlock */}
          {summary.unlocked && cauchyCurve && (
            <polyline
              points={cauchyCurve}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              data-testid="disp-cauchy-curve"
            />
          )}

          {!summary.unlocked && sorted.length >= 2 && (
            <polyline
              points={chordPoints}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5 3"
              strokeOpacity="0.85"
            />
          )}

          {sorted.map((r) => (
            <g key={`dp-${r.id}`}>
              <circle
                cx={toX(r.wavelengthNm)}
                cy={toY(r.measuredMu)}
                r="6"
                fill={r.hexColor}
                stroke="#0b1120"
                strokeWidth="1.8"
                data-testid="disp-graph-point"
              />
              <text
                x={toX(r.wavelengthNm)}
                y={toY(r.measuredMu) - 11}
                textAnchor="middle"
                fill={r.hexColor}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                {r.measuredMu.toFixed(3)}
              </text>
            </g>
          ))}

          {readings.length === 0 && (
            <text
              x={PAD.left + plotW / 2}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch Lamp ON &amp; measure minimum deviation for Red, Yellow &amp; Violet lines
            </text>
          )}
        </svg>
        <p className="text-xs text-slate-400">
          Normal Cauchy dispersion: shorter wavelengths (Violet, 436 nm) experience a higher refractive index μ than longer wavelengths (Red, 656 nm).
        </p>
      </div>
    </section>
  );
};
