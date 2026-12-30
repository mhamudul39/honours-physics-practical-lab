import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  RAMAN_LASER_NM,
  type RamanBranch,
  type RamanSampleSpec,
} from '../utils/ramanSpectroscopy';

interface RamanSpectroscopySvgProps {
  powerOn: boolean;
  sample: RamanSampleSpec;
  shiftCm1: number;
  scatteredWavelengthNm: number;
  relativeIntensity: number;
  branch: RamanBranch;
  isOnRamanPeak: boolean;
  isOnRayleigh: boolean;
}

export const RamanSpectroscopySvg: React.FC<RamanSpectroscopySvgProps> = ({
  powerOn,
  sample,
  shiftCm1,
  scatteredWavelengthNm,
  relativeIntensity,
  branch,
  isOnRamanPeak,
  isOnRayleigh,
}) => {
  const scatteredBeamColor = !powerOn
    ? '#475569'
    : branch === 'stokes'
      ? '#f59e0b'
      : branch === 'anti-stokes'
        ? '#38bdf8'
        : '#22c55e';

  // Grating rotation subtly reflects scanned Raman shift
  const shiftNorm = Math.max(-1, Math.min(1, shiftCm1 / 900));
  const gratingTiltDeg = -22 + shiftNorm * 10;

  // Mini live CCD bar spectrum indicator (height proportional to relativeIntensity)
  const barHeight = powerOn ? Math.max(4, (relativeIntensity / 100) * 52) : 2;
  const barX = 760 + shiftNorm * 46;

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#070c18] p-2 sm:p-3 overflow-hidden">
      <svg
        viewBox="0 0 920 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="532 nm Laser Raman Spectrometer diagram with sample cell, notch filter, diffraction grating, and CCD detector"
      >
        <defs>
          <pattern id="raman-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.32" />
          </pattern>
          <radialGradient id="raman-laser-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22c55e" stopOpacity={powerOn ? '0.45' : '0'} />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="920" height="420" fill="#070c18" />
        <rect x="0" y="0" width="920" height="420" fill="url(#raman-grid)" />

        {/* Interlocked Laser Safety Enclosure */}
        <rect
          x="18"
          y="16"
          width="884"
          height="388"
          rx="14"
          fill="none"
          stroke={powerOn ? '#22c55e' : '#334155'}
          strokeWidth="2"
          strokeDasharray="8 6"
          opacity="0.82"
        />
        <text
          x="36"
          y="37"
          fill={powerOn ? '#4ade80' : '#94a3b8'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn
            ? 'INTERLOCKED LASER ENCLOSURE CLOSED · 532 nm CLASS 3B LASER ACTIVE (WEAR OD 4+ GLASSES)'
            : 'INTERLOCKED LASER ENCLOSURE · 532 nm LASER OFF (SAFE FOR SAMPLE HANDLING)'}
        </text>
        <circle
          cx="882"
          cy="33"
          r="6.5"
          fill={powerOn ? '#22c55e' : '#334155'}
          stroke="#0f172a"
          strokeWidth="1.5"
        />

        {/* 1. LEFT: 532 nm Nd:YAG Laser Source */}
        <HighlightGroup partKey="laserSource">
          <rect
            x="32"
            y="128"
            width="186"
            height="156"
            rx="12"
            fill="#0f172a"
            stroke={powerOn ? '#22c55e' : '#334155'}
            strokeWidth="2"
          />
          <text x="125" y="156" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="700">
            532 nm Laser Source
          </text>
          <text x="125" y="175" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Nd:YAG · λᵢ = {RAMAN_LASER_NM.toFixed(2)} nm
          </text>

          <rect
            x="48"
            y="190"
            width="154"
            height="34"
            rx="6"
            fill="#070c18"
            stroke={powerOn ? '#4ade80' : '#475569'}
            strokeWidth="1.5"
          />
          <text
            x="125"
            y="212"
            textAnchor="middle"
            fill={powerOn ? '#4ade80' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? 'LASER EMISSION ON' : 'LASER POWER OFF'}
          </text>

          <text x="125" y="246" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Monochromatic Excitation
          </text>
          <text x="125" y="264" textAnchor="middle" fill="#86efac" fontSize="10.5" fontFamily="monospace">
            1/λᵢ = 18797.0 cm⁻¹
          </text>

          {/* Aperture Nozzle */}
          <rect x="218" y="196" width="16" height="22" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
        </HighlightGroup>

        {/* Excitation Laser Beam + Focusing Lens */}
        <line
          x1="234"
          y1="207"
          x2="334"
          y2="207"
          stroke={powerOn ? '#22c55e' : '#334155'}
          strokeWidth={powerOn ? 3.4 : 1.5}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        {/* Focusing Lens */}
        <ellipse cx="272" cy="207" rx="5" ry="22" fill="#0ea5e9" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="272" y="246" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Lens
        </text>
        {powerOn && (
          <polygon points="302,202 315,207 302,212" fill="#22c55e" />
        )}

        {/* 2. CENTER-LEFT: Sample Stage (CCl4 Quartz Cuvette or Si Wafer) */}
        <HighlightGroup partKey="sampleCell">
          <circle cx="368" cy="207" r="48" fill="url(#raman-laser-glow)" />
          <rect
            x="320"
            y="148"
            width="96"
            height="118"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.8"
          />

          {sample.id === 'ccl4' ? (
            <>
              {/* Quartz Cuvette with clear CCl4 liquid */}
              <rect
                x="344"
                y="164"
                width="48"
                height="74"
                rx="4"
                fill="#0ea5e9"
                fillOpacity="0.14"
                stroke="#7dd3fc"
                strokeWidth="1.8"
              />
              <rect x="348" y="182" width="40" height="52" rx="2" fill="#38bdf8" fillOpacity="0.22" />
              {/* Cap */}
              <rect x="349" y="156" width="38" height="8" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
              {/* Scattering focal spot */}
              <circle cx="368" cy="207" r="5" fill={powerOn ? '#86efac' : '#475569'} />
            </>
          ) : (
            <>
              {/* Crystalline Silicon Wafer */}
              <ellipse
                cx="368"
                cy="207"
                rx="30"
                ry="38"
                fill="#334155"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <ellipse
                cx="368"
                cy="207"
                rx="22"
                ry="29"
                fill="#1e293b"
                stroke="#64748b"
                strokeWidth="1"
              />
              <circle cx="368" cy="207" r="5" fill={powerOn ? '#86efac' : '#475569'} />
            </>
          )}

          <text x="368" y="290" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
            {sample.shortName}
          </text>
          <text x="368" y="308" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            {sample.id === 'ccl4' ? 'Quartz Cuvette' : 'Si(1 0 0) Wafer'}
          </text>
          <text x="368" y="326" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontFamily="monospace">
            {sample.bondName}
          </text>
        </HighlightGroup>

        {/* Scattered Light Before Notch Filter (Rayleigh + Stokes + Anti-Stokes) */}
        <line
          x1="416"
          y1="201"
          x2="478"
          y2="201"
          stroke={powerOn ? '#38bdf8' : '#334155'}
          strokeWidth={powerOn ? 1.8 : 1.2}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        <line
          x1="416"
          y1="207"
          x2="478"
          y2="207"
          stroke={powerOn ? '#22c55e' : '#334155'}
          strokeWidth={powerOn ? 2.6 : 1.2}
          strokeDasharray={powerOn ? '5 3' : '4 4'}
        />
        <line
          x1="416"
          y1="213"
          x2="478"
          y2="213"
          stroke={powerOn ? '#f59e0b' : '#334155'}
          strokeWidth={powerOn ? 2.4 : 1.2}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />

        {/* 3. CENTER: 532 nm Holographic Notch Filter */}
        <HighlightGroup partKey="notchFilter">
          <rect
            x="478"
            y="162"
            width="24"
            height="90"
            rx="5"
            fill="#1e1b4b"
            stroke={powerOn ? '#a78bfa' : '#475569'}
            strokeWidth="2"
          />
          <line x1="484" y1="170" x2="496" y2="244" stroke="#c4b5fd" strokeWidth="1.2" opacity="0.65" />
          <text x="490" y="140" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
            532 nm
          </text>
          <text x="490" y="154" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontFamily="monospace">
            Notch Filter
          </text>
          <text x="490" y="272" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Blocks Rayleigh
          </text>
          <text x="490" y="286" textAnchor="middle" fill="#86efac" fontSize="10" fontFamily="monospace">
            (×10⁻⁶ rejection)
          </text>
        </HighlightGroup>

        {/* Filtered Raman Beam to Grating Spectrometer */}
        <line
          x1="502"
          y1="207"
          x2="574"
          y2="207"
          stroke={scatteredBeamColor}
          strokeWidth={powerOn ? (isOnRamanPeak ? 3.2 : 2.1) : 1.4}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        {/* Entrance Slit */}
        <line x1="544" y1="186" x2="544" y2="200" stroke="#cbd5e1" strokeWidth="3.5" />
        <line x1="544" y1="214" x2="544" y2="228" stroke="#cbd5e1" strokeWidth="3.5" />
        <text x="544" y="244" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
          Slit
        </text>

        {/* 4. RIGHT: Grating Spectrometer & CCD Detector */}
        <HighlightGroup partKey="spectrometerCcd">
          <rect
            x="560"
            y="62"
            width="326"
            height="324"
            rx="12"
            fill="#0f172a"
            stroke={powerOn && isOnRamanPeak ? '#f59e0b' : powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text x="723" y="88" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="700">
            Grating Spectrometer &amp; CCD
          </text>
          <text x="723" y="106" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Dispersed Raman Spectrum Readout
          </text>

          {/* Optical Bench Inside Spectrometer: Grating -> Dispersed Rays -> CCD Array */}
          <rect x="576" y="118" width="294" height="114" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.3" />

          {/* Diffraction Grating */}
          <g transform={`translate(612, 188) rotate(${gratingTiltDeg})`}>
            <rect x="-7" y="-26" width="14" height="52" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.6" />
            <line x1="7" y1="-20" x2="7" y2="20" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="3 3" />
          </g>
          <text x="612" y="226" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Grating
          </text>

          {/* Dispersed Fan from Grating to CCD Strip */}
          {powerOn && (
            <>
              <line x1="618" y1="184" x2="714" y2="146" stroke="#38bdf8" strokeWidth="1.5" opacity="0.65" />
              <line x1="618" y1="188" x2="760" y2="146" stroke="#22c55e" strokeWidth="1.3" strokeDasharray="3 3" opacity="0.6" />
              <line x1="618" y1="192" x2="806" y2="146" stroke="#f59e0b" strokeWidth="1.8" opacity="0.8" />
            </>
          )}

          {/* Mini CCD Array Bar Box */}
          <rect x="698" y="128" width="154" height="74" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
          <line x1="760" y1="134" x2="760" y2="196" stroke="#22c55e" strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
          <text x="716" y="142" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
            Anti-S
          </text>
          <text x="760" y="142" textAnchor="middle" fill="#86efac" fontSize="8.5" fontFamily="monospace">
            0
          </text>
          <text x="836" y="142" textAnchor="end" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
            Stokes
          </text>
          {/* Live Active Peak Column on CCD */}
          <rect
            x={barX - 4}
            y={196 - barHeight}
            width="8"
            height={barHeight}
            rx="2"
            fill={scatteredBeamColor}
          />
          <text x="775" y="218" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Cooled CCD Array Sensor
          </text>

          {/* Numeric Readout Panel */}
          <rect x="576" y="242" width="294" height="130" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.3" />

          <text x="592" y="266" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Scattered λₛ:
          </text>
          <text x="854" y="266" textAnchor="end" fill="#e2e8f0" fontSize="12" fontFamily="monospace" fontWeight="700">
            {powerOn ? `${scatteredWavelengthNm.toFixed(2)} nm` : '---'}
          </text>

          <text x="592" y="290" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Raman Shift Δν̃:
          </text>
          <text
            x="854"
            y="290"
            textAnchor="end"
            fill={!powerOn ? '#64748b' : branch === 'stokes' ? '#fbbf24' : branch === 'anti-stokes' ? '#7dd3fc' : '#86efac'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${shiftCm1 >= 0 ? '+' : ''}${shiftCm1.toFixed(1)} cm⁻¹` : '---'}
          </text>

          <text x="592" y="314" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            CCD Intensity:
          </text>
          <text x="854" y="314" textAnchor="end" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
            {powerOn ? `${relativeIntensity.toFixed(1)} %` : '---'}
          </text>

          <text x="592" y="338" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Signal Region:
          </text>
          <text
            x="854"
            y="338"
            textAnchor="end"
            fill={
              !powerOn
                ? '#64748b'
                : isOnRamanPeak
                  ? '#34d399'
                  : isOnRayleigh
                    ? '#86efac'
                    : '#94a3b8'
            }
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn
              ? 'STANDBY (OFF)'
              : isOnRayleigh
                ? 'Rayleigh Ref (0 cm⁻¹)'
                : isOnRamanPeak
                  ? branch === 'stokes'
                    ? 'Stokes Peak Locked'
                    : 'Anti-Stokes Peak Locked'
                  : 'Baseline'}
          </text>

          <text x="723" y="362" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
            Δν̃ = (1/λᵢ − 1/λₛ) · λᵢ = 532.00 nm
          </text>
        </HighlightGroup>
      </svg>
    </div>
  );
};
