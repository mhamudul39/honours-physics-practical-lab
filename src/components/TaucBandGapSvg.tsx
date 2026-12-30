import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type { TaucMaterialSpec } from '../utils/taucBandGap';

interface TaucBandGapSvgProps {
  powerOn: boolean;
  baselineZeroed: boolean;
  material: TaucMaterialSpec;
  thicknessNm: number;
  wavelengthNm: number;
  photonEnergyEv: number;
  absorbance: number;
  transmittancePercent: number;
  region: 'transparent' | 'urbach-tail' | 'linear-edge';
}

/** Map wavelength (300–800 nm) to a clean visible/UV optical beam color */
function wavelengthToBeamColor(nm: number): string {
  if (nm < 380) return '#a855f7'; // Near-UV representation (violet-purple)
  if (nm < 440) return '#818cf8'; // Violet-indigo
  if (nm < 490) return '#38bdf8'; // Blue
  if (nm < 520) return '#2dd4bf'; // Cyan-green
  if (nm < 565) return '#4ade80'; // Green
  if (nm < 595) return '#facc15'; // Yellow
  if (nm < 630) return '#fb923c'; // Orange
  return '#f87171'; // Red / near-IR
}

export const TaucBandGapSvg: React.FC<TaucBandGapSvgProps> = ({
  powerOn,
  baselineZeroed,
  material,
  thicknessNm,
  wavelengthNm,
  photonEnergyEv,
  absorbance,
  transmittancePercent,
  region,
}) => {
  const beamColor = wavelengthToBeamColor(wavelengthNm);
  const transmittedOpacity = powerOn
    ? Math.max(0.18, Math.min(1, transmittancePercent / 100))
    : 0;
  // Grating visual angle rotates gently with wavelength across 300–800 nm
  const gratingAngle = -26 + ((wavelengthNm - 300) / 500) * 20;
  const activeLampLabel = wavelengthNm <= 360 ? 'D₂ UV Lamp Active' : 'W-Halogen Vis Lamp';

  const statusText = !powerOn
    ? 'STANDBY (OFF)'
    : !baselineZeroed
      ? 'ZERO BLANK NEEDED'
      : region === 'linear-edge'
        ? 'UV LINEAR EDGE'
        : region === 'urbach-tail'
          ? 'ABSORPTION TAIL'
          : 'TRANSPARENT WINDOW';

  const statusColor = !powerOn
    ? '#64748b'
    : !baselineZeroed
      ? '#fbbf24'
      : region === 'linear-edge'
        ? '#34d399'
        : region === 'urbach-tail'
          ? '#fbbf24'
          : '#38bdf8';

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#070c18] p-2 sm:p-4 overflow-hidden">
      <svg
        viewBox="0 0 920 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="UV-Visible spectrophotometer apparatus diagram with dual deuterium and tungsten-halogen lamps, grating monochromator, blank glass reference and semiconductor thin-film sample stage, and photodiode absorbance detector"
      >
        <defs>
          <pattern id="tauc-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#1e293b"
              strokeWidth="0.6"
              opacity="0.45"
            />
          </pattern>
          <filter id="tauc-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="tauc-film-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={material.id === 'zno' ? '#38bdf8' : '#a78bfa'} stopOpacity="0.65" />
            <stop offset="100%" stopColor={material.id === 'zno' ? '#0284c7' : '#7c3aed'} stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* Background Grid */}
        <rect x="0" y="0" width="920" height="420" fill="#070c18" rx="10" />
        <rect x="0" y="0" width="920" height="420" fill="url(#tauc-grid)" rx="10" />

        {/* Outer Light-Tight Spectrophotometer Enclosure */}
        <rect
          x="16"
          y="16"
          width="888"
          height="388"
          rx="14"
          fill="none"
          stroke={powerOn ? '#38bdf8' : '#334155'}
          strokeWidth="1.6"
          strokeDasharray="8 6"
        />
        <text
          x="34"
          y="39"
          fill={powerOn ? '#38bdf8' : '#94a3b8'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {powerOn
            ? `DOUBLE-BEAM UV-VISIBLE SPECTROPHOTOMETER · LID CLOSED · ${activeLampLabel.toUpperCase()}`
            : 'UV-VISIBLE SPECTROPHOTOMETER ENCLOSURE · POWER OFF (STANDBY)'}
        </text>
        <circle
          cx="880"
          cy="34"
          r="6"
          fill={powerOn ? (baselineZeroed ? '#34d399' : '#f59e0b') : '#475569'}
        />

        {/* 1. UV-Vis Dual Lamp Source */}
        <HighlightGroup partKey="uvVisSource">
          <g>
            <rect
              x="32"
              y="98"
              width="162"
              height="196"
              rx="10"
              fill="#0f172a"
              stroke={powerOn ? '#fbbf24' : '#334155'}
              strokeWidth="2"
            />
            <text
              x="113"
              y="124"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="14"
              fontWeight="bold"
            >
              UV-Vis Source
            </text>
            <text
              x="113"
              y="142"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="monospace"
            >
              300 – 800 nm
            </text>

            {/* Deuterium UV Bulb */}
            <rect
              x="48"
              y="156"
              width="130"
              height="44"
              rx="6"
              fill="#070c18"
              stroke={powerOn && wavelengthNm <= 360 ? '#a855f7' : '#334155'}
              strokeWidth="1.5"
            />
            <circle
              cx="68"
              cy="178"
              r="8"
              fill={powerOn && wavelengthNm <= 360 ? '#c084fc' : '#1e293b'}
              filter={powerOn && wavelengthNm <= 360 ? 'url(#tauc-glow)' : undefined}
            />
            <text
              x="120"
              y="174"
              textAnchor="middle"
              fill={powerOn && wavelengthNm <= 360 ? '#e9d5ff' : '#94a3b8'}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
            >
              D₂ UV Lamp
            </text>
            <text
              x="120"
              y="189"
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
              fontFamily="monospace"
            >
              300–360 nm
            </text>

            {/* Tungsten-Halogen Visible Bulb */}
            <rect
              x="48"
              y="210"
              width="130"
              height="44"
              rx="6"
              fill="#070c18"
              stroke={powerOn && wavelengthNm > 360 ? '#f59e0b' : '#334155'}
              strokeWidth="1.5"
            />
            <circle
              cx="68"
              cy="232"
              r="8"
              fill={powerOn && wavelengthNm > 360 ? '#fde047' : '#1e293b'}
              filter={powerOn && wavelengthNm > 360 ? 'url(#tauc-glow)' : undefined}
            />
            <text
              x="120"
              y="228"
              textAnchor="middle"
              fill={powerOn && wavelengthNm > 360 ? '#fef08a' : '#94a3b8'}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
            >
              W-Halogen
            </text>
            <text
              x="120"
              y="243"
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
              fontFamily="monospace"
            >
              360–800 nm
            </text>

            <text
              x="113"
              y="279"
              textAnchor="middle"
              fill={powerOn ? '#34d399' : '#64748b'}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? 'LAMPS STABILIZED' : 'LAMPS OFF'}
            </text>
          </g>
        </HighlightGroup>

        {/* Broadband White Beam from Source to Monochromator */}
        {powerOn && (
          <line
            x1="194"
            y1="196"
            x2="252"
            y2="196"
            stroke="#f8fafc"
            strokeWidth="8"
            strokeOpacity="0.18"
          />
        )}
        <line
          x1="194"
          y1="196"
          x2="252"
          y2="196"
          stroke={powerOn ? '#e2e8f0' : '#334155'}
          strokeWidth={powerOn ? 3.2 : 1.5}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />

        {/* 2. Grating Monochromator */}
        <HighlightGroup partKey="monochromator">
          <g>
            <rect
              x="252"
              y="108"
              width="148"
              height="176"
              rx="10"
              fill="#0f172a"
              stroke={powerOn ? '#38bdf8' : '#334155'}
              strokeWidth="1.8"
            />
            <text
              x="326"
              y="132"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="13.5"
              fontWeight="bold"
            >
              Monochromator
            </text>
            <text
              x="326"
              y="148"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.5"
              fontFamily="monospace"
            >
              Diffraction Grating
            </text>

            {/* Entrance slit */}
            <rect x="260" y="168" width="4" height="20" fill="#cbd5e1" rx="1" />
            <rect x="260" y="204" width="4" height="20" fill="#cbd5e1" rx="1" />

            {/* Rotating Diffraction Grating */}
            <g transform={`translate(326, 196) rotate(${gratingAngle})`}>
              <rect
                x="-8"
                y="-30"
                width="16"
                height="60"
                rx="3"
                fill="#1e293b"
                stroke="#38bdf8"
                strokeWidth="1.8"
              />
              {[-20, -12, -4, 4, 12, 20].map((dy) => (
                <line
                  key={dy}
                  x1="-7"
                  y1={dy}
                  x2="7"
                  y2={dy}
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
              ))}
            </g>

            {/* Internal beam to grating and dispersed beam to exit slit */}
            {powerOn && (
              <>
                <line x1="264" y1="196" x2="318" y2="196" stroke="#f8fafc" strokeWidth="2.4" />
                <line x1="334" y1="196" x2="392" y2="196" stroke={beamColor} strokeWidth="3" />
              </>
            )}

            {/* Exit slit */}
            <rect x="388" y="168" width="4" height="20" fill="#cbd5e1" rx="1" />
            <rect x="388" y="204" width="4" height="20" fill="#cbd5e1" rx="1" />

            <text
              x="326"
              y="265"
              textAnchor="middle"
              fill={powerOn ? beamColor : '#64748b'}
              fontSize="12"
              fontFamily="monospace"
              fontWeight="bold"
            >
              λ = {wavelengthNm.toFixed(1)} nm
            </text>
          </g>
        </HighlightGroup>

        {/* Monochromatic Beam to Sample Stage */}
        {powerOn && (
          <line
            x1="400"
            y1="196"
            x2="454"
            y2="196"
            stroke={beamColor}
            strokeWidth="8"
            strokeOpacity="0.22"
          />
        )}
        <line
          x1="400"
          y1="196"
          x2="454"
          y2="196"
          stroke={powerOn ? beamColor : '#334155'}
          strokeWidth={powerOn ? 3.2 : 1.5}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        <text
          x="427"
          y="182"
          textAnchor="middle"
          fill={powerOn ? beamColor : '#64748b'}
          fontSize="11"
          fontFamily="monospace"
          fontWeight="bold"
        >
          I₀
        </text>

        {/* 3. Sample & Reference Stage */}
        <HighlightGroup partKey="sampleStage">
          <g>
            <rect
              x="454"
              y="88"
              width="168"
              height="226"
              rx="10"
              fill="#0f172a"
              stroke={baselineZeroed ? '#34d399' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="538"
              y="112"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="13.5"
              fontWeight="bold"
            >
              Sample Stage
            </text>

            {/* Blank Glass Reference Slide (top reference channel) */}
            <rect
              x="484"
              y="124"
              width="108"
              height="36"
              rx="5"
              fill="#070c18"
              stroke={baselineZeroed ? '#34d399' : '#64748b'}
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <rect
              x="532"
              y="130"
              width="8"
              height="24"
              rx="1.5"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="1"
            />
            <text
              x="491"
              y="146"
              fill={baselineZeroed ? '#34d399' : '#94a3b8'}
              fontSize="9.5"
              fontFamily="monospace"
            >
              Blank
            </text>
            <text
              x="547"
              y="146"
              fill={baselineZeroed ? '#34d399' : '#fbbf24'}
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {baselineZeroed ? 'ZEROED' : 'REF'}
            </text>

            {/* Active Semiconductor Thin Film on Glass Slide */}
            <g transform="translate(524, 168)">
              {/* Thin film layer */}
              <rect
                x="0"
                y="0"
                width="9"
                height="62"
                rx="1.5"
                fill="url(#tauc-film-grad)"
                stroke={material.id === 'zno' ? '#38bdf8' : '#a78bfa'}
                strokeWidth="1.5"
              />
              {/* Glass substrate backing */}
              <rect
                x="9"
                y="0"
                width="16"
                height="62"
                rx="1.5"
                fill="#cbd5e1"
                fillOpacity="0.22"
                stroke="#94a3b8"
                strokeWidth="1.2"
              />
            </g>

            {/* Beam passing into film */}
            {powerOn && (
              <line
                x1="454"
                y1="196"
                x2="524"
                y2="196"
                stroke={beamColor}
                strokeWidth="3.2"
              />
            )}
            {/* Attenuated beam leaving film */}
            {powerOn && (
              <line
                x1="549"
                y1="196"
                x2="622"
                y2="196"
                stroke={beamColor}
                strokeWidth={Math.max(1.8, 3.2 * transmittedOpacity)}
                opacity={Math.max(0.35, transmittedOpacity)}
              />
            )}

            <text
              x="538"
              y="252"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="13"
              fontWeight="bold"
            >
              {material.shortName} Film on Glass
            </text>
            <text
              x="538"
              y="270"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="10.5"
              fontFamily="monospace"
            >
              t = {thicknessNm} nm ({(thicknessNm / 100).toFixed(1)}×10⁻⁵ cm)
            </text>
            <text
              x="538"
              y="292"
              textAnchor="middle"
              fill={baselineZeroed ? '#34d399' : '#94a3b8'}
              fontSize="10.5"
              fontFamily="monospace"
            >
              {baselineZeroed ? 'Blank Baseline Zeroed' : 'Run Blank Auto-Zero'}
            </text>
          </g>
        </HighlightGroup>

        {/* Transmitted Beam to Detector */}
        <line
          x1="622"
          y1="196"
          x2="660"
          y2="196"
          stroke={powerOn ? beamColor : '#334155'}
          strokeWidth={powerOn ? Math.max(1.8, 3.4 * transmittedOpacity) : 1.5}
          opacity={powerOn ? Math.max(0.35, transmittedOpacity) : 1}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        <text
          x="641"
          y="182"
          textAnchor="middle"
          fill={powerOn ? beamColor : '#64748b'}
          fontSize="11"
          fontFamily="monospace"
          fontWeight="bold"
        >
          I
        </text>

        {/* 4. Photodiode Detector & Digital Readout */}
        <HighlightGroup partKey="photodetector">
          <g>
            <rect
              x="660"
              y="66"
              width="230"
              height="312"
              rx="12"
              fill="#0f172a"
              stroke={powerOn ? '#f59e0b' : '#334155'}
              strokeWidth="2"
            />
            <text
              x="775"
              y="92"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="14.5"
              fontWeight="bold"
            >
              Photodiode & Readout
            </text>
            <text
              x="775"
              y="110"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="monospace"
            >
              A = log₁₀(I₀ / I) · Si Detector
            </text>

            {/* Detector sensor bar */}
            <rect
              x="678"
              y="124"
              width="194"
              height="52"
              rx="8"
              fill="#070c18"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            <text
              x="690"
              y="142"
              fill="#94a3b8"
              fontSize="10.5"
              fontFamily="monospace"
            >
              Transmittance T:
            </text>
            <text
              x="860"
              y="142"
              textAnchor="end"
              fill={powerOn ? '#38bdf8' : '#64748b'}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? `${transmittancePercent.toFixed(1)} %` : '---'}
            </text>
            {/* Transmission bar */}
            <rect x="690" y="152" width="170" height="12" rx="4" fill="#1e293b" />
            {powerOn && (
              <rect
                x="690"
                y="152"
                width={Math.max(4, (transmittancePercent / 100) * 170)}
                height="12"
                rx="4"
                fill={beamColor}
              />
            )}

            {/* Live Numeric Display */}
            <rect
              x="678"
              y="188"
              width="194"
              height="174"
              rx="8"
              fill="#070c18"
              stroke="#1e293b"
              strokeWidth="1.2"
            />

            <text x="690" y="213" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Wavelength λ:
            </text>
            <text
              x="860"
              y="213"
              textAnchor="end"
              fill={powerOn ? '#f8fafc' : '#64748b'}
              fontSize="12.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? `${wavelengthNm.toFixed(1)} nm` : '---'}
            </text>

            <text x="690" y="241" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Photon hν:
            </text>
            <text
              x="860"
              y="241"
              textAnchor="end"
              fill={powerOn ? '#fbbf24' : '#64748b'}
              fontSize="12.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? `${photonEnergyEv.toFixed(3)} eV` : '---'}
            </text>

            <text x="690" y="269" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Absorbance A:
            </text>
            <text
              x="860"
              y="269"
              textAnchor="end"
              fill={powerOn ? '#38bdf8' : '#64748b'}
              fontSize="13.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? `${absorbance.toFixed(3)} AU` : '---'}
            </text>

            <line x1="690" y1="286" x2="860" y2="286" stroke="#1e293b" strokeWidth="1" />

            <text x="690" y="309" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Spectrum Zone:
            </text>
            <text
              x="775"
              y="330"
              textAnchor="middle"
              fill={statusColor}
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {statusText}
            </text>

            <text
              x="775"
              y="352"
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
              fontFamily="monospace"
            >
              E = 1240/λ · α = 2.303 A/t
            </text>
          </g>
        </HighlightGroup>

        {/* Bottom Legend Note */}
        <text
          x="34"
          y="388"
          fill="#64748b"
          fontSize="11"
          fontFamily="monospace"
        >
          Path: D₂/W-Halogen Lamp → Grating Monochromator (λ) → Blank Ref / Thin Film (t) → Si Photodiode
        </text>
      </svg>
    </div>
  );
};
