import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { CU_K_ALPHA_ANGSTROM, type XrdCubicSampleSpec } from '../utils/xrdIndexingCubic';

interface XrdIndexingCubicSvgProps {
  powerOn: boolean;
  sample: XrdCubicSampleSpec;
  twoThetaDeg: number;
  thetaDeg: number;
  relativeIntensity: number;
  dSpacingAngstrom: number;
  isOnPeak: boolean;
}

export const XrdIndexingCubicSvg: React.FC<XrdIndexingCubicSvgProps> = ({
  powerOn,
  sample,
  twoThetaDeg,
  thetaDeg,
  relativeIntensity,
  dSpacingAngstrom,
  isOnPeak,
}) => {
  // Goniometer geometry centered at (460, 225)
  const cx = 460;
  const cy = 225;
  const radius = 148;

  // Incident beam enters horizontally from left (-180 deg) toward sample center
  const tubeTipX = cx - radius - 34;
  const tubeTipY = cy;

  // Sample tilts by -thetaDeg so incident beam makes angle theta with surface
  // Diffracted beam leaves at angle (twoThetaDeg) above the transmitted direct line (+x axis)
  const detAngleRad = (twoThetaDeg * Math.PI) / 180;
  const detX = cx + Math.cos(detAngleRad) * radius;
  const detY = cy - Math.sin(detAngleRad) * radius;

  // Beam glow strength based on detected intensity when power is ON
  const intensityFrac = powerOn ? Math.min(1, relativeIntensity / 100) : 0;
  const beamColor = !powerOn
    ? '#475569'
    : isOnPeak
      ? '#38bdf8'
      : '#f59e0b';

  // Arc path for 2theta angle between direct transmitted line (+x) and diffracted beam
  const arcR = 64;
  const arcEndX = cx + Math.cos(detAngleRad) * arcR;
  const arcEndY = cy - Math.sin(detAngleRad) * arcR;
  const largeArc = twoThetaDeg > 180 ? 1 : 0;
  const twoThetaArcPath = `M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`;

  // Label position along bisector of 2theta arc
  const midRad = (twoThetaDeg * 0.5 * Math.PI) / 180;
  const arcLabelX = cx + Math.cos(midRad) * (arcR + 24);
  const arcLabelY = cy - Math.sin(midRad) * (arcR + 24);

  const degreeTicks = [0, 30, 60, 90, 120];

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#080e1c] p-2 sm:p-4">
      <svg
        viewBox="0 0 920 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Powder X-ray diffractometer showing Cu K-alpha tube, interlocked safety enclosure, theta-2theta goniometer with powder specimen, and scintillation detector"
      >
        <defs>
          <pattern id="xrd-idx-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e293b" strokeWidth="0.7" opacity="0.4" />
          </pattern>
          <radialGradient id="xrd-idx-peak-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35 * intensityFrac} />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="920" height="420" rx="12" fill="#070c18" />
        <rect x="0" y="0" width="920" height="420" rx="12" fill="url(#xrd-idx-grid)" />

        {/* Safety Shield Cabinet Outline */}
        <rect
          x="18"
          y="16"
          width="884"
          height="388"
          rx="14"
          fill="none"
          stroke={powerOn ? '#f59e0b' : '#334155'}
          strokeWidth="1.5"
          strokeDasharray="7 5"
          opacity="0.75"
        />
        <text
          x="36"
          y="38"
          fill={powerOn ? '#fbbf24' : '#94a3b8'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn
            ? 'INTERLOCKED LEAD-GLASS ENCLOSURE · X-RAY BEAM ACTIVE (40 kV, 30 mA)'
            : 'INTERLOCKED LEAD-GLASS ENCLOSURE · X-RAY GENERATOR POWER OFF (STANDBY)'}
        </text>
        <circle cx="882" cy="34" r="6" fill={powerOn ? '#f59e0b' : '#475569'} />

        {/* LEFT: Cu K-alpha X-Ray Tube */}
        <HighlightGroup partKey="xrayTube">
          <rect
            x="32"
            y="148"
            width="210"
            height="154"
            rx="12"
            fill="#0f172a"
            stroke={powerOn ? '#f59e0b' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="137"
            y="174"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="14"
            fontWeight="700"
          >
            Cu Kα X-Ray Tube
          </text>
          <text
            x="137"
            y="194"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11.5"
            fontFamily="monospace"
          >
            Ni Kβ Filter · λ = {CU_K_ALPHA_ANGSTROM} Å
          </text>

          {/* Tube Housing Graphic */}
          <rect
            x="52"
            y="208"
            width="138"
            height="34"
            rx="6"
            fill="#070c18"
            stroke={powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.5"
          />
          <text
            x="121"
            y="230"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? 'SHUTTER OPEN' : 'POWER OFF'}
          </text>

          {/* Collimator / Divergence Slit */}
          <rect x="196" y="212" width="46" height="26" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
          <line x1="256" y1="205" x2="256" y2="219" stroke="#cbd5e1" strokeWidth="4" />
          <line x1="256" y1="231" x2="256" y2="245" stroke="#cbd5e1" strokeWidth="4" />
          <text
            x="256"
            y="264"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10.5"
            fontFamily="monospace"
          >
            Slit
          </text>

          <text
            x="137"
            y="286"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11"
            fontFamily="monospace"
          >
            Monochromatic Cu Kα
          </text>
        </HighlightGroup>

        {/* CENTER: Theta-2Theta Goniometer & Powder Specimen */}
        <HighlightGroup partKey="goniometer">
          {/* Outer Goniometer Circle */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="url(#xrd-idx-peak-glow)"
            stroke="#334155"
            strokeWidth="2.5"
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius - 12}
            fill="none"
            stroke="#1e293b"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Graduated 2theta Scale Ticks */}
          {degreeTicks.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = cx + Math.cos(rad) * (radius - 8);
            const y1 = cy - Math.sin(rad) * (radius - 8);
            const x2 = cx + Math.cos(rad) * (radius + 6);
            const y2 = cy - Math.sin(rad) * (radius + 6);
            const lx = cx + Math.cos(rad) * (radius - 26);
            const ly = cy - Math.sin(rad) * (radius - 26);
            return (
              <g key={deg}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="1.6" />
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {deg}°
                </text>
              </g>
            );
          })}

          {/* Direct Transmitted Reference Line (0 deg) */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + radius}
            y2={cy}
            stroke="#475569"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />

          {/* Incident X-Ray Beam */}
          <line
            x1={tubeTipX}
            y1={tubeTipY}
            x2={cx}
            y2={cy}
            stroke={powerOn ? '#f59e0b' : '#334155'}
            strokeWidth={powerOn ? 3.2 : 1.5}
            strokeDasharray={powerOn ? undefined : '4 4'}
          />
          {powerOn && (
            <polygon
              points={`${cx - 56},${cy - 5} ${cx - 42},${cy} ${cx - 56},${cy + 5}`}
              fill="#f59e0b"
            />
          )}

          {/* Diffracted X-Ray Beam to Detector */}
          <line
            x1={cx}
            y1={cy}
            x2={detX}
            y2={detY}
            stroke={beamColor}
            strokeWidth={powerOn ? 2 + 2.5 * intensityFrac : 1.4}
            strokeDasharray={powerOn ? undefined : '4 4'}
            opacity={powerOn ? 0.55 + 0.45 * intensityFrac : 0.4}
          />

          {/* 2theta Angle Arc */}
          <path
            d={twoThetaArcPath}
            fill="none"
            stroke={powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="1.8"
          />
          <rect
            x={arcLabelX - 48}
            y={arcLabelY - 10}
            width="96"
            height="19"
            rx="5"
            fill="#070c18"
            fillOpacity="0.88"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text
            x={arcLabelX}
            y={arcLabelY + 4}
            textAnchor="middle"
            fill={powerOn ? '#7dd3fc' : '#94a3b8'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            2θ = {twoThetaDeg.toFixed(2)}°
          </text>

          {/* Tilted Powder Sample Holder at Center (rotates by -thetaDeg) */}
          <g transform={`translate(${cx}, ${cy}) rotate(${-thetaDeg})`}>
            <rect
              x="-34"
              y="-6"
              width="68"
              height="12"
              rx="3"
              fill="#334155"
              stroke="#94a3b8"
              strokeWidth="1.6"
            />
            <rect
              x="-24"
              y="-4"
              width="48"
              height="6"
              rx="1.5"
              fill={powerOn && isOnPeak ? '#38bdf8' : '#cbd5e1'}
            />
          </g>
          <circle cx={cx} cy={cy} r="3.5" fill="#f8fafc" />

          {/* Sample Stage Label */}
          <text
            x={cx}
            y={cy + 48}
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="13"
            fontWeight="700"
          >
            {sample.shortName} Powder
          </text>
          <text
            x={cx}
            y={cy + 66}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11.5"
            fontFamily="monospace"
          >
            θ–2θ Goniometer · θ = {thetaDeg.toFixed(2)}°
          </text>
        </HighlightGroup>

        {/* RIGHT: Moving Detector Arm & Live Digital Readout */}
        <HighlightGroup partKey="detector">
          {/* Moving Detector Box mounted at (detX, detY) */}
          <g transform={`translate(${detX}, ${detY}) rotate(${-twoThetaDeg})`}>
            <rect
              x="-8"
              y="-14"
              width="34"
              height="28"
              rx="5"
              fill="#0f172a"
              stroke={powerOn && isOnPeak ? '#38bdf8' : '#10b981'}
              strokeWidth="2.2"
            />
            <line x1="-8" y1="-8" x2="-8" y2="8" stroke="#cbd5e1" strokeWidth="3" />
            <circle cx="14" cy="0" r="4" fill={powerOn && isOnPeak ? '#38bdf8' : '#10b981'} />
          </g>

          {/* Digital Counter Panel */}
          <rect
            x="686"
            y="84"
            width="202"
            height="128"
            rx="12"
            fill="#0f172a"
            stroke={powerOn && isOnPeak ? '#38bdf8' : '#10b981'}
            strokeWidth="2"
          />
          <text
            x="787"
            y="108"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="13.5"
            fontWeight="700"
          >
            Scintillation Detector
          </text>
          <text
            x="787"
            y="126"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="monospace"
          >
            Relative Intensity I(2θ)
          </text>
          <rect x="704" y="136" width="166" height="42" rx="7" fill="#070c18" stroke="#1e293b" />
          <text
            x="787"
            y="164"
            textAnchor="middle"
            fill={!powerOn ? '#64748b' : isOnPeak ? '#38bdf8' : '#10b981'}
            fontSize="22"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${relativeIntensity.toFixed(1)} %` : '--- %'}
          </text>
          <text
            x="787"
            y="198"
            textAnchor="middle"
            fill={powerOn && isOnPeak ? '#38bdf8' : '#94a3b8'}
            fontSize="11"
            fontFamily="monospace"
          >
            {!powerOn
              ? 'Detector Standby'
              : isOnPeak
                ? 'Bragg Peak Detected!'
                : 'Background Baseline'}
          </text>

          {/* Bragg Spacing Live Card */}
          <rect
            x="686"
            y="230"
            width="202"
            height="126"
            rx="12"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.8"
          />
          <text
            x="787"
            y="254"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="13"
            fontWeight="700"
          >
            Bragg Law Readout
          </text>
          <text x="704" y="280" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            2θ / θ:
          </text>
          <text x="870" y="280" textAnchor="end" fill="#e2e8f0" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {twoThetaDeg.toFixed(2)}° / {thetaDeg.toFixed(2)}°
          </text>
          <text x="704" y="304" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            sin² θ:
          </text>
          <text x="870" y="304" textAnchor="end" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {powerOn ? (Math.sin((thetaDeg * Math.PI) / 180) ** 2).toFixed(4) : '---'}
          </text>
          <text x="704" y="328" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            d-spacing:
          </text>
          <text x="870" y="328" textAnchor="end" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {powerOn ? `${dSpacingAngstrom.toFixed(4)} Å` : '---'}
          </text>
          <text x="787" y="348" textAnchor="middle" fill="#64748b" fontSize="10.5" fontFamily="monospace">
            d = λ / (2 sin θ)
          </text>
        </HighlightGroup>
      </svg>
    </div>
  );
};
