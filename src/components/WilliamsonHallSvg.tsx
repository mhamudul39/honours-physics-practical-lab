import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { WH_LAMBDA_NM, type WhLiveMeasurement, type WhSampleSpec } from '../utils/williamsonHall';

interface WilliamsonHallSvgProps {
  powerOn: boolean;
  standardCalibrated: boolean;
  sample: WhSampleSpec;
  measurement: WhLiveMeasurement;
}

export const WilliamsonHallSvg: React.FC<WilliamsonHallSvgProps> = ({
  powerOn,
  standardCalibrated,
  sample,
  measurement,
}) => {
  const twoTheta = measurement.twoThetaDeg;
  const theta = twoTheta / 2;
  // Goniometer center
  const cx = 360;
  const cy = 220;
  const armR = 148;
  // Incident beam enters from left at angle +theta below horizontal (sample stays horizontal visually, or source/detector tilt symmetrically)
  const rad = (theta * Math.PI) / 180;
  const detX = cx + armR * Math.cos(rad);
  const detY = cy - armR * Math.sin(rad);
  const srcX = cx - armR * Math.cos(rad);
  const srcY = cy - armR * Math.sin(rad);

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#070c18] p-2 sm:p-4 overflow-hidden">
      <svg
        viewBox="0 0 920 410"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Powder X-ray diffractometer apparatus diagram with Cu K-alpha tube, goniometer sample stage with nanopowder and LaB6 standard, and scanning 2-theta X-ray detector readout"
      >
        <defs>
          <pattern id="wh-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.45" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="920" height="410" fill="#070c18" rx="10" />
        <rect x="0" y="0" width="920" height="410" fill="url(#wh-grid)" rx="10" />

        {/* Interlocked X-Ray Radiation Shielding Enclosure */}
        <rect
          x="16"
          y="16"
          width="888"
          height="378"
          rx="14"
          fill="none"
          stroke={powerOn ? '#f59e0b' : '#334155'}
          strokeWidth="1.6"
          strokeDasharray="8 6"
        />
        <text
          x="34"
          y="39"
          fill={powerOn ? '#fbbf24' : '#94a3b8'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {powerOn
            ? `INTERLOCKED X-RAY SHIELD CLOSED · Cu Kα TUBE ENERGIZED (λ = ${WH_LAMBDA_NM} nm)`
            : 'POWDER X-RAY DIFFRACTOMETER ENCLOSURE · X-RAY TUBE OFF (SAFE)'}
        </text>
        <circle cx="880" cy="34" r="6" fill={powerOn ? '#f59e0b' : '#475569'} />

        {/* Goniometer Circle Track */}
        <circle
          cx={cx}
          cy={cy}
          r={armR}
          fill="none"
          stroke="#1e293b"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <line x1={cx - armR - 14} y1={cy} x2={cx + armR + 14} y2={cy} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

        {/* 1. Cu Kα X-Ray Source */}
        <HighlightGroup partKey="xrayTube">
          <g>
            {/* Beam from X-ray tube to sample */}
            {powerOn && (
              <line
                x1={srcX}
                y1={srcY}
                x2={cx}
                y2={cy}
                stroke="#38bdf8"
                strokeWidth="7"
                strokeOpacity="0.2"
              />
            )}
            <line
              x1={srcX}
              y1={srcY}
              x2={cx}
              y2={cy}
              stroke={powerOn ? '#38bdf8' : '#334155'}
              strokeWidth={powerOn ? 2.6 : 1.5}
              strokeDasharray={powerOn ? undefined : '4 4'}
            />
            <g transform={`translate(${srcX}, ${srcY}) rotate(${theta})`}>
              <rect
                x="-64"
                y="-20"
                width="64"
                height="40"
                rx="6"
                fill="#0f172a"
                stroke={powerOn ? '#38bdf8' : '#475569'}
                strokeWidth="2"
              />
              <text x="-32" y="-3" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="bold">
                Cu Kα
              </text>
              <text x="-32" y="11" textAnchor="middle" fill={powerOn ? '#38bdf8' : '#64748b'} fontSize="9.5" fontFamily="monospace">
                {powerOn ? '40 kV' : 'OFF'}
              </text>
            </g>
            <text x="92" y="96" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Incident X-Ray (θ = {theta.toFixed(2)}°)
            </text>
          </g>
        </HighlightGroup>

        {/* 2. Sample Stage + LaB6 Standard Badge */}
        <HighlightGroup partKey="sampleStage">
          <g>
            <rect
              x={cx - 46}
              y={cy}
              width="92"
              height="16"
              rx="3"
              fill="#1e293b"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            {/* Nanopowder layer */}
            <rect
              x={cx - 32}
              y={cy - 5}
              width="64"
              height="5"
              rx="1.5"
              fill={sample.id === 'zno' ? '#38bdf8' : '#a78bfa'}
            />
            <text x={cx} y={cy + 36} textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">
              {sample.shortName} Nanopowder
            </text>
            <text x={cx} y={cy + 53} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              {sample.crystalStructure}
            </text>

            {/* Standard Calibration Box */}
            <rect
              x={cx - 102}
              y={cy + 68}
              width="204"
              height="38"
              rx="7"
              fill="#0f172a"
              stroke={standardCalibrated ? '#34d399' : '#475569'}
              strokeWidth="1.4"
            />
            <text
              x={cx}
              y={cy + 85}
              textAnchor="middle"
              fill={standardCalibrated ? '#34d399' : '#fbbf24'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {standardCalibrated
                ? `LaB₆ Standard: βinst = ${sample.instrumentalFwhmDeg.toFixed(2)}°`
                : 'LaB₆ Standard Not Calibrated'}
            </text>
            <text x={cx} y={cy + 99} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              Corrected β = βobs − βinst
            </text>
          </g>
        </HighlightGroup>

        {/* 3. Diffracted Beam & Detector + Live Panel */}
        <HighlightGroup partKey="detector">
          <g>
            {/* Diffracted beam to detector */}
            {powerOn && (
              <line
                x1={cx}
                y1={cy}
                x2={detX}
                y2={detY}
                stroke={measurement.isOnPeak ? '#34d399' : '#fbbf24'}
                strokeWidth={measurement.isOnPeak ? 8 : 5}
                strokeOpacity="0.22"
              />
            )}
            <line
              x1={cx}
              y1={cy}
              x2={detX}
              y2={detY}
              stroke={powerOn ? (measurement.isOnPeak ? '#34d399' : '#fbbf24') : '#334155'}
              strokeWidth={powerOn ? 2.6 : 1.5}
              strokeDasharray={powerOn ? undefined : '4 4'}
            />

            {/* Detector Head */}
            <g transform={`translate(${detX}, ${detY}) rotate(${-theta})`}>
              <rect
                x="0"
                y="-18"
                width="60"
                height="36"
                rx="6"
                fill="#0f172a"
                stroke={powerOn ? (measurement.isOnPeak ? '#34d399' : '#fbbf24') : '#475569'}
                strokeWidth="2"
              />
              <text x="30" y="-2" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="bold">
                Detector
              </text>
              <text x="30" y="11" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                2θ Arm
              </text>
            </g>

            {/* Right Digital Readout Panel */}
            <rect
              x="622"
              y="64"
              width="266"
              height="302"
              rx="12"
              fill="#0f172a"
              stroke={powerOn ? '#38bdf8' : '#334155'}
              strokeWidth="2"
            />
            <text x="755" y="92" textAnchor="middle" fill="#f8fafc" fontSize="14.5" fontWeight="bold">
              XRD Line-Profile Readout
            </text>
            <text x="755" y="110" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Williamson-Hall Broadening Monitor
            </text>

            <rect x="640" y="124" width="230" height="224" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.2" />

            <text x="654" y="150" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Angle 2θ:
            </text>
            <text x="856" y="150" textAnchor="end" fill={powerOn ? '#f8fafc' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="bold">
              {powerOn ? `${twoTheta.toFixed(2)}°` : '---'}
            </text>

            <text x="654" y="178" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Intensity:
            </text>
            <text x="856" y="178" textAnchor="end" fill={powerOn ? '#38bdf8' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="bold">
              {powerOn ? `${measurement.intensityCps} cps` : '---'}
            </text>

            <text x="654" y="206" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Obs. FWHM βobs:
            </text>
            <text x="856" y="206" textAnchor="end" fill={powerOn && measurement.isOnPeak ? '#fbbf24' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="bold">
              {powerOn && measurement.isOnPeak ? `${measurement.observedFwhmDeg.toFixed(3)}°` : '---'}
            </text>

            <text x="654" y="234" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Corr. FWHM β:
            </text>
            <text x="856" y="234" textAnchor="end" fill={powerOn && measurement.isOnPeak && standardCalibrated ? '#34d399' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="bold">
              {powerOn && measurement.isOnPeak && standardCalibrated ? `${measurement.correctedFwhmDeg.toFixed(3)}°` : '---'}
            </text>

            <line x1="654" y1="252" x2="856" y2="252" stroke="#1e293b" strokeWidth="1" />

            <text x="654" y="276" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Bragg Peak:
            </text>
            <text
              x="856"
              y="276"
              textAnchor="end"
              fill={powerOn && measurement.isOnPeak ? '#34d399' : '#94a3b8'}
              fontSize="12"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {!powerOn
                ? 'STANDBY'
                : measurement.matchedPeak
                  ? `${measurement.matchedPeak.hkl} LOCKED`
                  : 'BACKGROUND'}
            </text>

            <text x="755" y="310" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
              β cos θ = Kλ/D + 4 ε sin θ
            </text>
            <text x="755" y="332" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
              K = 0.9 · λ = 0.15406 nm
            </text>
          </g>
        </HighlightGroup>

        <text x="34" y="378" fill="#64748b" fontSize="11" fontFamily="monospace">
          Bragg–Brentano θ–2θ Goniometer · Size Broadening (1/cos θ) + Strain Broadening (4 ε tan θ)
        </text>
      </svg>
    </div>
  );
};
