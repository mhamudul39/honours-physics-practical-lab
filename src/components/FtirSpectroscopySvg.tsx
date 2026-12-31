import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type { FtirLiveReading, FtirSampleSpec } from '../utils/ftirSpectroscopy';

interface FtirSpectroscopySvgProps {
  powerOn: boolean;
  backgroundScanned: boolean;
  sample: FtirSampleSpec;
  measurement: FtirLiveReading;
}

export const FtirSpectroscopySvg: React.FC<FtirSpectroscopySvgProps> = ({
  powerOn,
  backgroundScanned,
  sample,
  measurement,
}) => {
  const irOpacity = powerOn ? Math.max(0.22, measurement.transmittancePct / 100) : 0;
  // Moving mirror visual displacement subtly linked to wavenumber
  const mirrorShift = ((measurement.wavenumberCm1 - 400) / 3600) * 14;

  const statusText = !powerOn
    ? 'STANDBY (OFF)'
    : !backgroundScanned
      ? 'RUN BACKGROUND'
      : measurement.isOnBand
        ? 'ABSORPTION DIP'
        : 'BASELINE (~95% T)';

  const statusColor = !powerOn
    ? '#64748b'
    : !backgroundScanned
      ? '#fbbf24'
      : measurement.isOnBand
        ? '#34d399'
        : '#38bdf8';

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#070c18] p-2 sm:p-4 overflow-hidden">
      <svg
        viewBox="0 0 920 410"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="FTIR spectrometer apparatus diagram showing Globar mid-infrared source, Michelson interferometer, KBr pellet or NaCl salt plate sample holder, and DTGS pyroelectric detector readout"
      >
        <defs>
          <pattern id="ftir-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.45" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="920" height="410" fill="#070c18" rx="10" />
        <rect x="0" y="0" width="920" height="410" fill="url(#ftir-grid)" rx="10" />

        {/* Outer Enclosure */}
        <rect
          x="16"
          y="16"
          width="888"
          height="378"
          rx="14"
          fill="none"
          stroke={powerOn ? '#f97316' : '#334155'}
          strokeWidth="1.6"
          strokeDasharray="8 6"
        />
        <text
          x="34"
          y="39"
          fill={powerOn ? '#fb923c' : '#94a3b8'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {powerOn
            ? 'DESICCATED FTIR OPTICAL BENCH · MID-IR GLOBAR ACTIVE (4000 – 400 cm⁻¹)'
            : 'FTIR SPECTROMETER BENCH · POWER OFF (STANDBY)'}
        </text>
        <circle cx="880" cy="34" r="6" fill={powerOn ? (backgroundScanned ? '#34d399' : '#fbbf24') : '#475569'} />

        {/* 1. Globar Source & Michelson Interferometer */}
        <HighlightGroup partKey="interferometer">
          <g>
            <rect
              x="32"
              y="78"
              width="346"
              height="276"
              rx="12"
              fill="#0f172a"
              stroke={powerOn ? '#f97316' : '#334155'}
              strokeWidth="1.8"
            />
            <text x="205" y="104" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="bold">
              Globar Source & Michelson Interferometer
            </text>
            <text x="205" y="122" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Broadband Mid-IR → KBr Beamsplitter → Interferogram
            </text>

            {/* Globar Source */}
            <rect
              x="52"
              y="186"
              width="66"
              height="52"
              rx="8"
              fill="#070c18"
              stroke={powerOn ? '#fb923c' : '#475569'}
              strokeWidth="1.8"
            />
            <circle cx="85" cy="212" r="12" fill={powerOn ? '#f97316' : '#1e293b'} />
            <text x="85" y="256" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
              SiC Globar
            </text>

            {/* Fixed Mirror (top) */}
            <rect x="196" y="138" width="54" height="10" rx="2" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1" />
            <text x="223" y="162" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              Fixed Mirror
            </text>

            {/* Moving Mirror (right of beamsplitter) */}
            <rect
              x={318 + mirrorShift}
              y="184"
              width="10"
              height="56"
              rx="2"
              fill="#38bdf8"
              stroke="#bae6fd"
              strokeWidth="1"
            />
            <text x="326" y="256" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              Moving Mirror
            </text>

            {/* IR Beams inside Interferometer */}
            {powerOn && (
              <>
                <line x1="118" y1="212" x2="223" y2="212" stroke="#f97316" strokeWidth="3" />
                <line x1="223" y1="212" x2="223" y2="148" stroke="#fb923c" strokeWidth="2.4" />
                <line x1="223" y1="212" x2={318 + mirrorShift} y2="212" stroke="#fb923c" strokeWidth="2.4" />
                <line x1="223" y1="212" x2="223" y2="306" stroke="#f97316" strokeWidth="3" />
                <line x1="223" y1="306" x2="378" y2="306" stroke="#f97316" strokeWidth="3" />
              </>
            )}

            {/* KBr Beamsplitter at 45° */}
            <line x1="201" y1="190" x2="245" y2="234" stroke="#38bdf8" strokeWidth="4" strokeOpacity="0.85" />
            <text x="158" y="274" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              KBr Beamsplitter
            </text>

            {/* Folding Mirror at bottom */}
            <line x1="207" y1="292" x2="239" y2="320" stroke="#cbd5e1" strokeWidth="3.5" />
            <text x="205" y="340" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              Modulated IR Beam Out →
            </text>
          </g>
        </HighlightGroup>

        {/* Modulated IR Beam to Sample Stage */}
        {powerOn && (
          <line x1="378" y1="306" x2="432" y2="306" stroke="#f97316" strokeWidth="8" strokeOpacity="0.2" />
        )}
        <line
          x1="378"
          y1="306"
          x2="432"
          y2="306"
          stroke={powerOn ? '#f97316' : '#334155'}
          strokeWidth={powerOn ? 3.2 : 1.5}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        <text x="405" y="292" textAnchor="middle" fill={powerOn ? '#fb923c' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="bold">
          I₀
        </text>

        {/* 2. Sample Stage (KBr Pellet or NaCl Salt Plates) */}
        <HighlightGroup partKey="sampleCell">
          <g>
            <rect
              x="432"
              y="108"
              width="174"
              height="246"
              rx="12"
              fill="#0f172a"
              stroke={backgroundScanned ? '#34d399' : '#475569'}
              strokeWidth="1.8"
            />
            <text x="519" y="134" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="bold">
              Sample Chamber
            </text>

            {/* Background Status Pill */}
            <rect
              x="450"
              y="148"
              width="138"
              height="30"
              rx="6"
              fill="#070c18"
              stroke={backgroundScanned ? '#34d399' : '#fbbf24'}
              strokeWidth="1.2"
            />
            <text
              x="519"
              y="167"
              textAnchor="middle"
              fill={backgroundScanned ? '#34d399' : '#fbbf24'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {backgroundScanned ? 'BG SCAN ZEROED' : 'BG SCAN NEEDED'}
            </text>

            {/* Visual Pellet or Salt Plate Pair */}
            {sample.id === 'kbr-pellet' ? (
              <g>
                <circle
                  cx="519"
                  cy="242"
                  r="30"
                  fill="#cbd5e1"
                  fillOpacity="0.2"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <circle cx="519" cy="242" r="20" fill="#e2e8f0" fillOpacity="0.18" />
                <text x="519" y="246" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
                  KBr Disc
                </text>
              </g>
            ) : (
              <g>
                <rect x="498" y="206" width="12" height="72" rx="2" fill="#94a3b8" fillOpacity="0.28" stroke="#cbd5e1" strokeWidth="1.2" />
                <rect x="510" y="210" width="8" height="64" fill="#38bdf8" fillOpacity="0.45" />
                <rect x="518" y="206" width="12" height="72" rx="2" fill="#94a3b8" fillOpacity="0.28" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="519" y="294" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">
                  NaCl Salt Plates
                </text>
              </g>
            )}

            {/* Beam crossing sample at y = 306 */}
            {powerOn && (
              <>
                <line x1="432" y1="306" x2="514" y2="306" stroke="#f97316" strokeWidth="3" />
                <line
                  x1="514"
                  y1="306"
                  x2="606"
                  y2="306"
                  stroke="#f97316"
                  strokeWidth={Math.max(1.8, 3.2 * irOpacity)}
                  opacity={Math.max(0.35, irOpacity)}
                />
              </>
            )}

            <text x="519" y="330" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="bold">
              {sample.shortName}
            </text>
            <text x="519" y="346" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              IR-Transparent Halide Window
            </text>
          </g>
        </HighlightGroup>

        {/* Transmitted IR Beam to DTGS Detector */}
        <line
          x1="606"
          y1="306"
          x2="648"
          y2="306"
          stroke={powerOn ? '#f97316' : '#334155'}
          strokeWidth={powerOn ? Math.max(1.8, 3.2 * irOpacity) : 1.5}
          opacity={powerOn ? Math.max(0.35, irOpacity) : 1}
          strokeDasharray={powerOn ? undefined : '4 4'}
        />
        <text x="627" y="292" textAnchor="middle" fill={powerOn ? '#fb923c' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="bold">
          I
        </text>

        {/* 3. DTGS Detector & Readout */}
        <HighlightGroup partKey="detector">
          <g>
            <rect
              x="648"
              y="66"
              width="240"
              height="302"
              rx="12"
              fill="#0f172a"
              stroke={powerOn ? '#38bdf8' : '#334155'}
              strokeWidth="2"
            />
            <text x="768" y="92" textAnchor="middle" fill="#f8fafc" fontSize="14.5" fontWeight="bold">
              DTGS Detector & FFT
            </text>
            <text x="768" y="110" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Transmittance %T = (I / I₀) × 100
            </text>

            {/* Transmittance bar */}
            <rect x="666" y="124" width="204" height="50" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.2" />
            <text x="678" y="142" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Transmittance %T:
            </text>
            <text x="858" y="142" textAnchor="end" fill={powerOn ? '#38bdf8' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="bold">
              {powerOn ? `${measurement.transmittancePct.toFixed(1)} %` : '---'}
            </text>
            <rect x="678" y="152" width="180" height="11" rx="4" fill="#1e293b" />
            {powerOn && (
              <rect
                x="678"
                y="152"
                width={Math.max(4, (measurement.transmittancePct / 100) * 180)}
                height="11"
                rx="4"
                fill={measurement.isOnBand ? '#10b981' : '#38bdf8'}
              />
            )}

            {/* Live Values */}
            <rect x="666" y="186" width="204" height="166" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.2" />

            <text x="678" y="212" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Wavenumber ν̃:
            </text>
            <text x="858" y="212" textAnchor="end" fill={powerOn ? '#fbbf24' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="bold">
              {powerOn ? `${measurement.wavenumberCm1} cm⁻¹` : '---'}
            </text>

            <text x="678" y="240" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              IR Region:
            </text>
            <text x="858" y="240" textAnchor="end" fill={powerOn ? '#e2e8f0' : '#64748b'} fontSize="10.5" fontFamily="monospace" fontWeight="bold">
              {powerOn ? (measurement.wavenumberCm1 >= 1500 ? 'Functional Grp' : 'Fingerprint') : '---'}
            </text>

            <line x1="678" y1="258" x2="858" y2="258" stroke="#1e293b" strokeWidth="1" />

            <text x="768" y="284" textAnchor="middle" fill={statusColor} fontSize="11.5" fontFamily="monospace" fontWeight="bold">
              {statusText}
            </text>
            <text x="768" y="310" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              ν = c · ν̃ · k = 4π² μ ν²
            </text>
            <text x="768" y="332" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="monospace">
              4000–1500 Func. | 1500–400 Finger.
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </div>
  );
};
