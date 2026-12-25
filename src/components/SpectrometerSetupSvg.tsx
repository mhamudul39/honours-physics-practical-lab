import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ZoomableDiagramFrame } from './ZoomableDiagramFrame';
import {
  SpectrometerAlignmentState,
  SpectrometerChallenge,
} from '../utils/spectrometerSetup';

interface SpectrometerSetupSvgProps {
  alignment: SpectrometerAlignmentState;
  challenge: SpectrometerChallenge;
}

/**
 * Compact 700x380 Labelled Optical Spectrometer diagram showing:
 * - Top view of Lamp, Collimator, Prism Table (with spirit bubble), and Telescope
 * - Live Eyepiece Crosswire View showing slit sharpness
 * - Magnified Main Scale + 30-Division Vernier Scale (true angle NEVER printed as text!)
 */
export const SpectrometerSetupSvg: React.FC<SpectrometerSetupSvgProps> = ({
  alignment,
  challenge,
}) => {
  const { lampOn, blurPx, opticalAligned, tableLevelled, levelX, levelY } = alignment;

  // Telescope rotation around prism table center (210, 148)
  const telAngleRad = (((challenge.trueAngleDeg % 140) - 70) * 0.45 * Math.PI) / 180;
  const cx = 210;
  const cy = 148;
  const telX2 = cx + Math.cos(telAngleRad) * 124;
  const telY2 = cy + Math.sin(telAngleRad) * 124;

  // Magnified Vernier Scale window (bottom strip of 700x380 SVG)
  // Shows a 18-degree span centered around challenge.trueAngleDeg, zoomed cleanly:
  // Actually 1 deg = 30 px -> 30' (0.5 deg) = 15 px, so 29 main scale div = 435 px!
  // Let's use 1 main-scale half-degree (0.5 deg) = 13.5 px => 29 MSD = 391.5 px, 30 VSD = 391.5 px (1 VSD = 13.05 px).
  const vsBoxX = 24;
  const vsBoxY = 252;
  const vsBoxW = 652;
  const vsBoxH = 114;

  const pxPerHalfDeg = 13.5;
  const pxPerDeg = pxPerHalfDeg * 2; // 27 px per degree
  const vernierZeroX = 185; // fixed readable X position for Vernier 0 mark
  const pxPerVernierDiv = (29 * pxPerHalfDeg) / 30; // 13.05 px

  // Map any angle (deg) on the main scale to X pixel
  const msAngleToX = (angDeg: number) =>
    vernierZeroX + (angDeg - challenge.trueAngleDeg) * pxPerDeg;

  // Generate main scale ticks covering the visible box width
  const minHalfStep = Math.floor((challenge.trueAngleDeg - 6) * 2);
  const maxHalfStep = Math.ceil((challenge.trueAngleDeg + 18) * 2);
  const msTicks: Array<{ deg: number; x: number; isWhole: boolean }> = [];
  for (let h = minHalfStep; h <= maxHalfStep; h++) {
    const deg = h / 2;
    const x = msAngleToX(deg);
    if (x >= vsBoxX + 16 && x <= vsBoxX + vsBoxW - 16) {
      msTicks.push({ deg, x, isWhole: h % 2 === 0 });
    }
  }

  return (
    <ZoomableDiagramFrame
      title="Optical Spectrometer Parts, Eyepiece Focus, Spirit Level & Vernier Scale"
      testIdPrefix="spec-diagram"
    >
      <svg
        viewBox="0 0 700 380"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Labelled optical spectrometer with collimator, prism table, telescope, eyepiece view, spirit level, and magnified vernier scale"
        data-testid="spec-circuit-svg"
      >
        <defs>
          <filter id="slit-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={blurPx} />
          </filter>
        </defs>

        <rect width="700" height="380" rx="12" fill="#0b1120" />

        {/* Header */}
        <text x="18" y="28" fill="#f8fafc" fontSize="15.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
          OPTICAL SPECTROMETER
        </text>
        <rect
          x="398"
          y="8"
          width="284"
          height="28"
          rx="7"
          fill={lampOn ? '#052e16' : '#1e293b'}
          stroke={lampOn ? (opticalAligned && tableLevelled ? '#10b981' : '#f59e0b') : '#475569'}
          strokeWidth="1.5"
        />
        <circle
          cx="416"
          cy="22"
          r="4.5"
          fill={lampOn ? (opticalAligned && tableLevelled ? '#34d399' : '#fbbf24') : '#94a3b8'}
        />
        <text
          x="428"
          y="27"
          fill={lampOn ? (opticalAligned && tableLevelled ? '#6ee7b7' : '#fde68a') : '#cbd5e1'}
          fontSize="12.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {!lampOn
            ? 'LAMP OFF — SWITCH ON'
            : opticalAligned && tableLevelled
            ? 'ALIGNED & LEVELLED · READY'
            : !opticalAligned
            ? 'ADJUST FOCUS FOR SHARP SLIT'
            : 'LEVEL PRISM TABLE BUBBLE'}
        </text>

        {/* 1. Light Source + Collimator */}
        <HighlightGroup partKey="collimator">
          <g data-testid="spec-part-collimator">
            {/* Spectral Lamp */}
            <circle
              cx="38"
              cy={cy}
              r="18"
              fill={lampOn ? '#f59e0b' : '#1e293b'}
              fillOpacity={lampOn ? 0.35 : 1}
              stroke={lampOn ? '#fbbf24' : '#64748b'}
              strokeWidth="2"
            />
            <circle cx="38" cy={cy} r="7" fill={lampOn ? '#fef08a' : '#475569'} />
            <text x="38" y={cy + 34} textAnchor="middle" fill="#fde68a" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Lamp
            </text>

            {/* Collimator Tube */}
            <rect x="66" y={cy - 16} width="90" height="32" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            {/* Slit & Collimator Lens */}
            <line x1="74" y1={cy - 14} x2="74" y2={cy - 4} stroke="#cbd5e1" strokeWidth="3" />
            <line x1="74" y1={cy + 4} x2="74" y2={cy + 14} stroke="#cbd5e1" strokeWidth="3" />
            <ellipse cx="148" cy={cy} rx="4" ry="13" fill="#38bdf8" fillOpacity="0.65" />
            {/* Parallel Light Beam */}
            {lampOn && (
              <>
                <line x1="56" y1={cy} x2="156" y2={cy} stroke="#fde047" strokeWidth="2" strokeOpacity="0.7" />
                <line x1="156" y1={cy - 7} x2={cx} y2={cy - 7} stroke="#fde047" strokeWidth="1.6" strokeOpacity="0.8" />
                <line x1="156" y1={cy} x2={cx} y2={cy} stroke="#fde047" strokeWidth="1.8" strokeOpacity="0.9" />
                <line x1="156" y1={cy + 7} x2={cx} y2={cy + 7} stroke="#fde047" strokeWidth="1.6" strokeOpacity="0.8" />
              </>
            )}
            <text x="111" y={cy - 24} textAnchor="middle" fill="#7dd3fc" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Collimator
            </text>
          </g>
        </HighlightGroup>

        {/* 2. Prism Table & Circular Main Scale */}
        <HighlightGroup partKey="prismTable">
          <g data-testid="spec-part-prism-table">
            <circle cx={cx} cy={cy} r="44" fill="#0f172a" stroke="#64748b" strokeWidth="2.2" />
            <circle cx={cx} cy={cy} r="32" fill="#1e293b" stroke={tableLevelled ? '#10b981' : '#f59e0b'} strokeWidth="2" />
            {/* 3 Levelling Screw Knobs */}
            <circle cx={cx} cy={cy - 24} r="4" fill="#cbd5e1" />
            <circle cx={cx - 21} cy={cy + 14} r="4" fill="#cbd5e1" />
            <circle cx={cx + 21} cy={cy + 14} r="4" fill="#cbd5e1" />
            <text x={cx} y={cy + 62} textAnchor="middle" fill="#e2e8f0" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Prism Table
            </text>
          </g>
        </HighlightGroup>

        {/* 3. Telescope */}
        <HighlightGroup partKey="telescope">
          <g data-testid="spec-part-telescope">
            {lampOn && (
              <line x1={cx} y1={cy} x2={telX2} y2={telY2} stroke="#fde047" strokeWidth="2" strokeOpacity="0.7" />
            )}
            <g transform={`translate(${cx} ${cy}) rotate(${(telAngleRad * 180) / Math.PI})`}>
              <rect x="46" y="-15" width="90" height="30" rx="4" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
              <ellipse cx="52" cy="0" rx="4" ry="12" fill="#34d399" fillOpacity="0.65" />
              <rect x="136" y="-10" width="20" height="20" rx="3" fill="#0f172a" stroke="#6ee7b7" strokeWidth="1.8" />
            </g>
            <text x="322" y="96" textAnchor="middle" fill="#6ee7b7" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Telescope
            </text>
          </g>
        </HighlightGroup>

        {/* 4. Live Eyepiece Crosswire View + Spirit Level Inset (Right Side) */}
        <g data-testid="spec-eyepiece-inset">
          <rect x="424" y="48" width="124" height="148" rx="9" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
          <text x="486" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
            EYEPIECE VIEW
          </text>
          <circle cx="486" cy="126" r="44" fill="#020617" stroke={opticalAligned && lampOn ? '#10b981' : '#475569'} strokeWidth="2" />
          {/* Slit image (blurred when out of focus) */}
          {lampOn && (
            <rect
              x="483"
              y="88"
              width="6"
              height="76"
              rx="2"
              fill="#fde047"
              filter={blurPx > 0.2 ? 'url(#slit-blur)' : undefined}
            />
          )}
          {/* Crosswires */}
          <line x1="444" y1="126" x2="528" y2="126" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="486" y1="84" x2="486" y2="168" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
          <text x="486" y="187" textAnchor="middle" fill={opticalAligned ? '#6ee7b7' : '#fbbf24'} fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
            Focus: {alignment.focusSharpnessPct}%
          </text>
        </g>

        {/* Spirit Level Inset */}
        <g data-testid="spec-level-inset">
          <rect x="558" y="48" width="124" height="148" rx="9" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
          <text x="620" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
            SPIRIT LEVEL
          </text>
          <circle cx="620" cy="126" r="42" fill="#052e16" stroke={tableLevelled ? '#10b981' : '#f59e0b'} strokeWidth="2" />
          <circle cx="620" cy="126" r="11" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
          {/* Spirit Bubble */}
          <circle
            cx={620 + levelX * 2.6}
            cy={126 + levelY * 2.6}
            r="8.5"
            fill={tableLevelled ? '#34d399' : '#fbbf24'}
            stroke="#f8fafc"
            strokeWidth="1.4"
          />
          <text x="620" y="187" textAnchor="middle" fill={tableLevelled ? '#6ee7b7' : '#fbbf24'} fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
            {tableLevelled ? 'LEVELLED ✓' : `Tilt (${levelX}, ${levelY})`}
          </text>
        </g>

        {/* 5. Magnified Main Scale + 30-Division Vernier Scale (VC = 1') */}
        <HighlightGroup partKey="vernierScale">
          <g data-testid="spec-part-vernier">
            <rect
              x={vsBoxX}
              y={vsBoxY}
              width={vsBoxW}
              height={vsBoxH}
              rx="8"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text
              x={vsBoxX + 12}
              y={vsBoxY + 18}
              fill="#7dd3fc"
              fontSize="12.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              MAGNIFIED VERNIER WINDOW · 1 MSD = 30&apos; (0.5°) · 30 VSD = 29 MSD · VC = 1&apos;
            </text>

            {/* Main Scale Bar */}
            <line
              x1={vsBoxX + 14}
              y1={vsBoxY + 58}
              x2={vsBoxX + vsBoxW - 14}
              y2={vsBoxY + 58}
              stroke="#cbd5e1"
              strokeWidth="1.6"
            />
            {msTicks.map((t) => {
              const isLabeled = t.isWhole && Math.round(t.deg) % 2 === 0;
              return (
                <g key={`ms-${t.deg}`}>
                  <line
                    x1={t.x}
                    y1={vsBoxY + (t.isWhole ? 40 : 48)}
                    x2={t.x}
                    y2={vsBoxY + 58}
                    stroke={t.isWhole ? '#f8fafc' : '#94a3b8'}
                    strokeWidth={t.isWhole ? '1.8' : '1.2'}
                  />
                  {isLabeled && (
                    <text
                      x={t.x}
                      y={vsBoxY + 35}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="11.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                    >
                      {Math.round(t.deg)}°
                    </text>
                  )}
                </g>
              );
            })}

            {/* Vernier Scale Bar (0 .. 30) */}
            <line
              x1={vernierZeroX - 8}
              y1={vsBoxY + 62}
              x2={vernierZeroX + 30 * pxPerVernierDiv + 8}
              y2={vsBoxY + 62}
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            {Array.from({ length: 31 }, (_, v) => {
              const x = vernierZeroX + v * pxPerVernierDiv;
              const isMajor = v % 5 === 0;
              const isCoincide = v === challenge.vsrDiv;
              return (
                <g key={`vs-${v}`}>
                  <line
                    x1={x}
                    y1={vsBoxY + 62}
                    x2={x}
                    y2={vsBoxY + (isMajor ? 82 : 74)}
                    stroke={isCoincide ? '#34d399' : isMajor ? '#38bdf8' : '#7dd3fc'}
                    strokeWidth={isCoincide ? '2.4' : isMajor ? '1.8' : '1.2'}
                  />
                  {isMajor && (
                    <text
                      x={x}
                      y={vsBoxY + 96}
                      textAnchor="middle"
                      fill={isCoincide ? '#6ee7b7' : '#bae6fd'}
                      fontSize="11.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                    >
                      {v}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Vernier 0 pointer arrow */}
            <polygon
              points={`${vernierZeroX},${vsBoxY + 60} ${vernierZeroX - 4},${vsBoxY + 68} ${vernierZeroX + 4},${vsBoxY + 68}`}
              fill="#fbbf24"
            />
            <text
              x={vsBoxX + 14}
              y={vsBoxY + 108}
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Read MSR left of yellow 0 mark + coinciding vernier mark (green tick) × 1&apos;
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </ZoomableDiagramFrame>
  );
};
