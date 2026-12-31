import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  THIN_FILM_SAMPLES,
  type FringeExtremumType,
  type ThinFilmSampleId,
} from '../utils/thinFilmInterference';

interface ThinFilmInterferenceSvgProps {
  powerOn: boolean;
  baselineZeroed: boolean;
  sampleId: ThinFilmSampleId;
  wavelengthNm: number;
  transmittancePercent: number;
  extremumType: FringeExtremumType | null;
}

/** Converts wavelength (400–900 nm) to a clean visible-light hex color for the beam */
function wavelengthToColor(nm: number): string {
  if (nm < 440) return '#8b5cf6'; // violet
  if (nm < 485) return '#3b82f6'; // blue
  if (nm < 515) return '#06b6d4'; // cyan
  if (nm < 565) return '#22c55e'; // green
  if (nm < 595) return '#eab308'; // yellow
  if (nm < 630) return '#f97316'; // orange
  if (nm < 720) return '#ef4444'; // red
  return '#dc2626'; // deep red / near-IR
}

export const ThinFilmInterferenceSvg: React.FC<ThinFilmInterferenceSvgProps> = ({
  powerOn,
  baselineZeroed,
  sampleId,
  wavelengthNm,
  transmittancePercent,
  extremumType,
}) => {
  const sample = THIN_FILM_SAMPLES[sampleId];
  const beamColor = powerOn ? wavelengthToColor(wavelengthNm) : '#475569';
  const beamActive = powerOn && baselineZeroed;
  const transmittedOpacity = beamActive
    ? Math.max(0.35, Math.min(1, transmittancePercent / 100))
    : 0.2;

  const statusText = !powerOn
    ? 'POWER OFF'
    : !baselineZeroed
      ? 'ZERO BLANK GLASS'
      : extremumType === 'max'
        ? 'FRINGE MAXIMUM'
        : extremumType === 'min'
          ? 'FRINGE MINIMUM'
          : 'SCANNING';

  const statusFill = !powerOn
    ? '#64748b'
    : !baselineZeroed
      ? '#f59e0b'
      : extremumType === 'max'
        ? '#10b981'
        : extremumType === 'min'
          ? '#f59e0b'
          : '#38bdf8';

  return (
    <div className="w-full rounded-2xl bg-slate-950 border border-slate-800 p-3 sm:p-4 shadow-inner">
      <svg
        viewBox="0 0 880 340"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="UV-Visible thin film interference spectrophotometer diagram showing monochromator, thin film on glass slide with top and bottom reflected rays, and photodiode detector"
      >
        <defs>
          <linearGradient id="tfBenchBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="tfFilmLayer" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={sampleId === 'zno' ? '#38bdf8' : '#a78bfa'} stopOpacity="0.85" />
            <stop offset="100%" stopColor={sampleId === 'zno' ? '#0284c7' : '#7c3aed'} stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="tfGlassLayer" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Optical bench background */}
        <rect x="0" y="0" width="880" height="340" rx="14" fill="url(#tfBenchBg)" />
        {/* Subtle bench rail */}
        <rect x="28" y="294" width="824" height="12" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />

        {/* Header title inside diagram */}
        <text x="28" y="26" fill="#cbd5e1" fontSize="13" fontWeight="700" letterSpacing="0.04em">
          UV-VISIBLE INTERFERENCE SPECTROPHOTOMETER (400–900 nm)
        </text>
        <g transform="translate(690, 11)">
          <rect x="0" y="0" width="164" height="22" rx="6" fill="#0f172a" stroke={statusFill} strokeWidth="1.2" />
          <circle cx="14" cy="11" r="4" fill={statusFill} />
          <text x="26" y="15" fill={statusFill} fontSize="10.5" fontWeight="700">
            {statusText}
          </text>
        </g>

        {/* ==================== 1. MONOCHROMATOR & LAMP ==================== */}
        <HighlightGroup partKey="monochromator">
          {/* Lamp housing */}
          <rect x="34" y="152" width="86" height="92" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="1.6" />
          <circle
            cx="77"
            cy="198"
            r="22"
            fill={powerOn ? '#fef08a' : '#334155'}
            fillOpacity={powerOn ? 0.25 : 0.4}
            stroke={powerOn ? '#facc15' : '#64748b'}
            strokeWidth="2"
          />
          <circle cx="77" cy="198" r="10" fill={powerOn ? '#fde047' : '#475569'} />
          <text x="77" y="170" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
            Halogen Lamp
          </text>
          <text x="77" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">
            {powerOn ? 'ON' : 'OFF'}
          </text>
          {/* Lamp stand */}
          <rect x="69" y="244" width="16" height="50" fill="#334155" />

          {/* White light beam to monochromator */}
          {powerOn && (
            <>
              <line x1="120" y1="198" x2="156" y2="198" stroke="#fef08a" strokeOpacity="0.28" strokeWidth="11" />
              <line x1="120" y1="198" x2="156" y2="198" stroke="#fef9c3" strokeWidth="3.5" />
            </>
          )}

          {/* Grating Monochromator box */}
          <rect x="156" y="140" width="128" height="114" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
          <text x="220" y="159" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
            Monochromator
          </text>
          {/* Diffraction grating tilted plate */}
          <line x1="205" y1="176" x2="235" y2="218" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <line x1="210" y1="174" x2="240" y2="216" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Digital wavelength readout */}
          <rect x="172" y="224" width="96" height="22" rx="4" fill="#020617" stroke="#334155" strokeWidth="1" />
          <text x="220" y="239" textAnchor="middle" fill={powerOn ? '#38bdf8' : '#64748b'} fontSize="11.5" fontWeight="700">
            {powerOn ? `λ = ${wavelengthNm.toFixed(1)} nm` : 'λ = --- nm'}
          </text>
          {/* Stand */}
          <rect x="212" y="254" width="16" height="40" fill="#334155" />
        </HighlightGroup>

        {/* Incident Monochromatic Beam (Monochromator -> Thin Film Slide) */}
        {powerOn && (
          <>
            <line x1="284" y1="198" x2="438" y2="198" stroke={beamColor} strokeOpacity="0.26" strokeWidth="12" />
            <line x1="284" y1="198" x2="438" y2="198" stroke={beamColor} strokeWidth="3.5" />
            <polygon points="390,192 404,198 390,204" fill={beamColor} />
          </>
        )}
        <text x="360" y="182" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="600">
          Incident Beam (I₀)
        </text>

        {/* ==================== 2. THIN FILM STAGE + MAGNIFIED INTERFERENCE INSET ==================== */}
        <HighlightGroup partKey="filmStage">
          {/* Magnified interference cross-section callout (top center) */}
          <rect x="306" y="42" width="290" height="94" rx="9" fill="#0c192c" stroke="#334155" strokeWidth="1.4" />
          <text x="318" y="59" fill="#e2e8f0" fontSize="10.5" fontWeight="700">
            Magnified Film Interference (Path Diff = 2 n d)
          </text>

          {/* Layers inside inset: Air | Thin Film (n, d) | Glass (n = 1.52) */}
          <rect x="320" y="68" width="90" height="58" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
          <rect x="410" y="68" width="66" height="58" fill="url(#tfFilmLayer)" stroke="#38bdf8" strokeWidth="1" />
          <rect x="476" y="68" width="108" height="58" fill="url(#tfGlassLayer)" stroke="#94a3b8" strokeWidth="0.8" />

          <text x="365" y="121" textAnchor="middle" fill="#94a3b8" fontSize="9.5">Air (n = 1)</text>
          <text x="443" y="121" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700">
            {sample.formula} (d)
          </text>
          <text x="530" y="121" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">Glass (1.52)</text>

          {/* Ray path inside magnified diagram: incident -> Ray 1 top reflection & Ray 2 bottom reflection */}
          <line x1="330" y1="80" x2="410" y2="90" stroke={beamColor} strokeWidth="2.2" />
          {/* Ray 1 reflected at air-film top surface */}
          <line x1="410" y1="90" x2="334" y2="100" stroke={beamColor} strokeWidth="1.8" strokeDasharray="4 2" />
          <text x="334" y="109" fill="#fde047" fontSize="8.5" fontWeight="700">Ray 1</text>
          {/* Ray 2 refracted into film, reflected at film-glass interface, emerging parallel */}
          <polyline
            points="410,90 476,97 410,104 358,110"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.8"
          />
          <text x="378" y="82" fill="#e2e8f0" fontSize="8.5">Inc.</text>
          <text x="484" y="96" fill="#cbd5e1" fontSize="8.5" fontWeight="600">Transmitted</text>
          <line x1="476" y1="97" x2="574" y2="103" stroke={beamColor} strokeWidth="2.2" />

          {/* Connector dashed lines from inset down to real slide */}
          <line x1="444" y1="136" x2="444" y2="152" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 3" />

          {/* Physical Slide Holder in Main Beam Path */}
          <rect x="434" y="148" width="44" height="104" rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.6" />
          {/* Thin film coating (left face) */}
          <rect x="441" y="156" width="8" height="88" rx="1.5" fill="url(#tfFilmLayer)" />
          {/* Glass substrate (right side) */}
          <rect x="449" y="156" width="22" height="88" rx="1.5" fill="url(#tfGlassLayer)" stroke="#94a3b8" strokeWidth="0.9" />
          {/* Holder clamp & stand */}
          <rect x="448" y="252" width="16" height="42" fill="#334155" />

          {/* Labels below slide */}
          <text x="456" y="324" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
            {sample.shortName}
          </text>

          {/* Blank glass reference badge */}
          <g transform="translate(384, 258)">
            <rect
              x="0"
              y="0"
              width="144"
              height="24"
              rx="6"
              fill="#0f172a"
              stroke={baselineZeroed ? '#10b981' : '#f59e0b'}
              strokeWidth="1.2"
            />
            <text
              x="72"
              y="15.5"
              textAnchor="middle"
              fill={baselineZeroed ? '#34d399' : '#fbbf24'}
              fontSize="10"
              fontWeight="700"
            >
              {baselineZeroed ? '✓ Blank Glass Zeroed' : 'Blank Glass Not Zeroed'}
            </text>
          </g>
        </HighlightGroup>

        {/* Transmitted Beam (Slide -> Detector) */}
        {powerOn && (
          <>
            <line
              x1="478"
              y1="198"
              x2="652"
              y2="198"
              stroke={beamColor}
              strokeOpacity={transmittedOpacity * 0.3}
              strokeWidth="12"
            />
            <line
              x1="478"
              y1="198"
              x2="652"
              y2="198"
              stroke={beamColor}
              strokeOpacity={transmittedOpacity}
              strokeWidth="3.5"
            />
            <polygon
              points="564,192 578,198 564,204"
              fill={beamColor}
              fillOpacity={transmittedOpacity}
            />
          </>
        )}
        <text x="565" y="182" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="600">
          Transmitted Beam (I)
        </text>

        {/* ==================== 3. PHOTODIODE DETECTOR & METER ==================== */}
        <HighlightGroup partKey="detector">
          <rect x="652" y="138" width="194" height="120" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
          {/* Entrance sensor aperture */}
          <rect x="646" y="180" width="10" height="36" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          <text x="752" y="158" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
            Photodiode Detector
          </text>

          {/* Digital %T Display */}
          <rect x="668" y="168" width="164" height="44" rx="6" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="750"
            y="196"
            textAnchor="middle"
            fill={beamActive ? '#34d399' : '#64748b'}
            fontSize="20"
            fontWeight="800"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {beamActive ? `${transmittancePercent.toFixed(1)} %T` : powerOn ? 'ZERO FIRST' : 'OFF'}
          </text>

          {/* Sub-readout: fringe peak / trough hint */}
          <text x="750" y="232" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="600">
            {beamActive
              ? extremumType === 'max'
                ? 'Constructive Peak (2 n d = m λ)'
                : extremumType === 'min'
                  ? 'Destructive Trough'
                  : 'Sweep λ to peak or trough'
              : 'Normal Incidence (θ = 0°)'}
          </text>
          <text x="750" y="248" textAnchor="middle" fill="#64748b" fontSize="9.5">
            Substrate: {sample.substrate}
          </text>
          {/* Stand */}
          <rect x="742" y="258" width="16" height="36" fill="#334155" />
        </HighlightGroup>
      </svg>
    </div>
  );
};
