import React from 'react';
import {
  GLASS_PLATE_REF_MM,
  MERCURY_CONTACT_ANGLE_DEG,
  MICROSCOPE_LEAST_COUNT_MM,
  clamp,
  isDropLargeEnough,
  isMicroscopeAligned,
} from '../utils/quinckeMercury';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';

interface QuinckeMercurySvgProps {
  diameterCm: number;
  trueHeightMm: number;
  microscopeHeightMm: number;
}

export const QuinckeMercurySvg: React.FC<QuinckeMercurySvgProps> = ({
  diameterCm,
  trueHeightMm,
  microscopeHeightMm,
}) => {
  const dropValid = isDropLargeEnough(diameterCm);
  const aligned = isMicroscopeAligned(microscopeHeightMm, trueHeightMm);
  const offsetMm = microscopeHeightMm - trueHeightMm;

  // Stage geometry
  const dropCenterX = 248;
  const plateTopY = 282;

  // Drop visual half-width scales smoothly from 24 px (0.8 cm) to 112 px (6.0 cm)
  const halfW = clamp(12 + diameterCm * 16.6, 24, 112);
  // Drop visual height scales at 25 px/mm (~88 px for 3.51 mm flat drop)
  const pxPerMm = 25;
  const visualHeightPx = clamp(trueHeightMm * pxPerMm, 34, 112);
  const dropTopY = plateTopY - visualHeightPx;

  // For small drops (D < 1.5 cm), top is noticeably domed; for large drops, top is flat!
  const flatHalfW = dropValid ? Math.max(12, halfW - 24) : 0;
  const shoulderOut = Math.min(14, halfW * 0.22);
  const contactInset = Math.min(11, halfW * 0.16);

  const dropPath = dropValid
    ? // Large flat-topped sessile drop with obtuse ~140 deg contact angle tucking underneath
      `M ${dropCenterX - halfW + contactInset} ${plateTopY} ` +
      `C ${dropCenterX - halfW - shoulderOut * 0.45} ${plateTopY - visualHeightPx * 0.14}, ` +
      `${dropCenterX - halfW - shoulderOut * 0.35} ${plateTopY - visualHeightPx * 0.62}, ` +
      `${dropCenterX - flatHalfW - 8} ${dropTopY + 3} ` +
      `Q ${dropCenterX - flatHalfW} ${dropTopY}, ${dropCenterX - flatHalfW + 8} ${dropTopY} ` +
      `L ${dropCenterX + flatHalfW - 8} ${dropTopY} ` +
      `Q ${dropCenterX + flatHalfW} ${dropTopY}, ${dropCenterX + flatHalfW + 8} ${dropTopY + 3} ` +
      `C ${dropCenterX + halfW + shoulderOut * 0.35} ${plateTopY - visualHeightPx * 0.62}, ` +
      `${dropCenterX + halfW + shoulderOut * 0.45} ${plateTopY - visualHeightPx * 0.14}, ` +
      `${dropCenterX + halfW - contactInset} ${plateTopY} Z`
    : // Small curved dome drop (no flat top)
      `M ${dropCenterX - halfW + contactInset} ${plateTopY} ` +
      `C ${dropCenterX - halfW - 4} ${plateTopY - visualHeightPx * 0.35}, ` +
      `${dropCenterX - halfW * 0.65} ${dropTopY}, ` +
      `${dropCenterX} ${dropTopY} ` +
      `C ${dropCenterX + halfW * 0.65} ${dropTopY}, ` +
      `${dropCenterX + halfW + 4} ${plateTopY - visualHeightPx * 0.35}, ` +
      `${dropCenterX + halfW - contactInset} ${plateTopY} Z`;

  // Microscope optical sighting height
  const microscopeSightY = clamp(
    plateTopY - microscopeHeightMm * pxPerMm,
    132,
    plateTopY - 14
  );

  // Magnified eyepiece vertical shift (46 px per mm of misalignment)
  const eyepieceShiftPx = clamp(offsetMm * 46, -64, 64);
  const eyepieceTopY = 148 + eyepieceShiftPx;

  const currentR1Mm = GLASS_PLATE_REF_MM + microscopeHeightMm;

  const alignmentText = !dropValid
    ? '⚠ Drop too small (curved top)'
    : aligned
    ? '✓ Cross-wire aligned on flat top'
    : offsetMm < 0
    ? '↑ Raise microscope to flat top'
    : '↓ Lower microscope to flat top';

  const statusStroke = !dropValid
    ? '#f59e0b'
    : aligned
    ? '#10b981'
    : '#f59e0b';

  const isPhone = useIsPhone();

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
          Microscope Eyepiece View
        </span>
        <span
          className="text-[11px] font-semibold"
          style={{ color: aligned && dropValid ? '#34d399' : '#fbbf24' }}
        >
          {alignmentText}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <svg
          viewBox="64 70 156 156"
          className="w-24 h-24 shrink-0 select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="qmMercuryFillMobile" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="22%" stopColor="#cbd5e1" />
              <stop offset="68%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <clipPath id="qmEyepieceClipMobile">
              <circle cx="142" cy="148" r="73" />
            </clipPath>
          </defs>
          <circle
            cx="142"
            cy="148"
            r="74"
            fill="#0b1120"
            stroke={statusStroke}
            strokeWidth="3"
          />
          <g clipPath="url(#qmEyepieceClipMobile)">
            {dropValid ? (
              <g>
                <rect x="64" y={eyepieceTopY} width="156" height="160" fill="url(#qmMercuryFillMobile)" />
                <line x1="64" y1={eyepieceTopY} x2="220" y2={eyepieceTopY} stroke="#f8fafc" strokeWidth="2.8" />
              </g>
            ) : (
              <g>
                <path
                  d={`M 64 ${eyepieceTopY + 34} Q 142 ${eyepieceTopY - 26} 220 ${eyepieceTopY + 34} L 220 260 L 64 260 Z`}
                  fill="url(#qmMercuryFillMobile)"
                />
                <path
                  d={`M 64 ${eyepieceTopY + 34} Q 142 ${eyepieceTopY - 26} 220 ${eyepieceTopY + 34}`}
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                />
              </g>
            )}
          </g>
          <line x1="68" y1="148" x2="216" y2="148" stroke={aligned && dropValid ? '#10b981' : '#38bdf8'} strokeWidth="1.6" />
          <line x1="142" y1="74" x2="142" y2="222" stroke={aligned && dropValid ? '#10b981' : '#38bdf8'} strokeWidth="1.3" strokeOpacity="0.8" />
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Glass Plate (R₀)</span>
            <span className="text-slate-200 font-semibold">{GLASS_PLATE_REF_MM.toFixed(3)} mm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Drop Top (R₁)</span>
            <span className="text-slate-100 font-semibold">{currentR1Mm.toFixed(3)} mm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1.5 flex items-center justify-between text-sm">
            <span className="text-slate-300 font-semibold">h = R₁ − R₀</span>
            <span className="font-bold" style={{ color: aligned && dropValid ? '#34d399' : '#fbbf24' }}>
              {microscopeHeightMm.toFixed(2)} mm
            </span>
          </div>
          <div className="text-[11px] text-slate-400 px-1">
            LC = {MICROSCOPE_LEAST_COUNT_MM.toFixed(2)} mm · D = {diameterCm.toFixed(1)} cm · θ ≈ {MERCURY_CONTACT_ANGLE_DEG}°
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Surface Tension of Mercury by Quincke's Method Apparatus"
      testIdPrefix="quincke-mercury-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '14 10 582 422' : '14 10 892 422'}
      className="block w-full h-auto select-none"
      data-testid="quincke-mercury-svg"
      role="img"
      aria-label="Surface Tension of Mercury by Quincke's Method Apparatus Setup"
    >
      <defs>
        <linearGradient id="qmMercuryFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="22%" stopColor="#cbd5e1" />
          <stop offset="68%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="qmGlassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="qmLampGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </linearGradient>
        <clipPath id="qmEyepieceClip">
          <circle cx="142" cy="148" r="73" />
        </clipPath>
      </defs>

      {/* Dark Lab Background */}
      <rect width="920" height="450" fill="#0d1526" />

      {/* Subtle blueprint horizontal lines */}
      <g stroke="#162238" strokeWidth="1">
        {[90, 145, 200, 255, 310, 365].map((y) => (
          <line key={y} x1="24" y1={y} x2="588" y2={y} />
        ))}
      </g>

      {/* Top Stage Header */}
      <text x="32" y="32" fill="#cbd5e1" fontSize="13.4" fontWeight="600">
        Quincke&apos;s Sessile Mercury Drop (θ ≈ {MERCURY_CONTACT_ANGLE_DEG}°, ρ = 13,595 kg/m³)
      </text>

      {/* Lab Bench Surface */}
      <rect x="24" y="408" width="564" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />

      {/* Mercury Containment Spill Tray */}
      <HighlightGroup partKey="safetyTray">
        <g>
          <path
            d="M 40 356 L 48 406 L 444 406 L 452 356"
            fill="#111827"
            fillOpacity="0.7"
            stroke="#f59e0b"
            strokeOpacity="0.65"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="48" y="399" width="396" height="7" fill="#1e293b" />
          <text
            x="60"
            y="391"
            fill="#fcd34d"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Mercury Spill Tray (Toxic Vapour — Use Gloves)
          </text>
        </g>
      </HighlightGroup>

      {/* Side Illumination Lamp & Diameter Scale Indicator */}
      <HighlightGroup partKey="lampScale">
        <g>
          {/* Soft light cone toward mercury drop */}
          <polygon points="78,104 205,194 150,250 64,120" fill="url(#qmLampGlow)" />
          {/* Lamp housing */}
          <rect x="38" y="78" width="38" height="24" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" transform="rotate(28 57 90)" />
          <circle cx="72" cy="104" r="5" fill="#fde68a" />
          <text x="28" y="56" fill="#cbd5e1" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
            Side Lamp
          </text>
        </g>
      </HighlightGroup>

      {/* Adjustable Levelling Table & Spirit Level */}
      <HighlightGroup partKey="levellingTable">
        <g>
          {/* Top metal platform */}
          <rect x="86" y="296" width="324" height="14" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
          {/* Three brass levelling legs/screws */}
          <rect x="116" y="310" width="10" height="58" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
          <rect x="243" y="310" width="10" height="58" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
          <rect x="370" y="310" width="10" height="58" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
          {/* Knurled brass adjustment knobs */}
          <rect x="109" y="352" width="24" height="8" rx="2" fill="#b45309" stroke="#fbbf24" strokeWidth="1" />
          <rect x="236" y="352" width="24" height="8" rx="2" fill="#b45309" stroke="#fbbf24" strokeWidth="1" />
          <rect x="363" y="352" width="24" height="8" rx="2" fill="#b45309" stroke="#fbbf24" strokeWidth="1" />
          {/* Compact Spirit Level sitting on left end of platform */}
          <rect x="80" y="268" width="38" height="12" rx="3" fill="#0f172a" stroke="#10b981" strokeWidth="1.2" />
          <ellipse cx="99" cy="274" rx="5.5" ry="3" fill="#34d399" />
          <line x1="93" y1="268" x2="93" y2="280" stroke="#94a3b8" strokeWidth="0.9" />
          <line x1="105" y1="268" x2="105" y2="280" stroke="#94a3b8" strokeWidth="0.9" />
          <rect x="162" y="325" width="172" height="20" rx="4" fill="#0d1526" stroke="#334155" strokeWidth="1" />
          <text
            x="248"
            y="339"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            Levelling Table (Horizontal)
          </text>
        </g>
      </HighlightGroup>

      {/* Clean Optically Flat Glass Plate */}
      <HighlightGroup partKey="glassPlate">
        <g>
          <rect
            x="76"
            y={plateTopY}
            width="344"
            height="14"
            rx="2"
            fill="url(#qmGlassGrad)"
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          {/* Chalk / Lycopodium reference speck R0 on glass surface */}
          <circle cx="124" cy={plateTopY - 1.5} r="2.5" fill="#fde68a" />
          <polyline
            points={`124,${plateTopY - 3} 108,232 88,232`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.1"
            strokeDasharray="3 2"
          />
          <rect x="24" y="218" width="90" height="24" rx="4" fill="#0d1526" stroke="#fbbf24" strokeOpacity="0.55" />
          <text
            x="69"
            y="234"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Plate Ref R₀
          </text>
        </g>
      </HighlightGroup>

      {/* Large Sessile Mercury Drop */}
      <HighlightGroup partKey="mercuryDrop">
        <g>
          {/* Main metallic mercury drop profile */}
          <path
            d={dropPath}
            fill="url(#qmMercuryFill)"
            stroke="#e2e8f0"
            strokeWidth="1.8"
          />
          {/* Specular metallic reflection on flat top */}
          {dropValid && flatHalfW > 14 && (
            <line
              x1={dropCenterX - flatHalfW + 8}
              y1={dropTopY + 5}
              x2={dropCenterX + flatHalfW - 8}
              y2={dropTopY + 5}
              stroke="#ffffff"
              strokeOpacity="0.82"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}

          {/* Drop diameter D dimension line safely above drop */}
          <line
            x1={dropCenterX - halfW}
            y1="112"
            x2={dropCenterX + halfW}
            y2="112"
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />
          <line x1={dropCenterX - halfW} y1="105" x2={dropCenterX - halfW} y2="120" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1={dropCenterX + halfW} y1="105" x2={dropCenterX + halfW} y2="120" stroke="#38bdf8" strokeWidth="1.4" />
          <rect
            x={dropCenterX - 56}
            y="84"
            width="112"
            height="22"
            rx="4"
            fill="#111827"
            stroke={dropValid ? '#38bdf8' : '#f59e0b'}
            strokeOpacity="0.6"
          />
          <text
            x={dropCenterX}
            y="99"
            textAnchor="middle"
            fill={dropValid ? '#7dd3fc' : '#fde68a'}
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            D = {diameterCm.toFixed(1)} cm
          </text>

          {/* Height h bracket beside drop */}
          <line
            x1={dropCenterX + halfW + 16}
            y1={dropTopY}
            x2={dropCenterX + halfW + 16}
            y2={plateTopY}
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <line x1={dropCenterX + halfW + 11} y1={dropTopY} x2={dropCenterX + halfW + 21} y2={dropTopY} stroke="#38bdf8" strokeWidth="1.4" />
          <line x1={dropCenterX + halfW + 11} y1={plateTopY} x2={dropCenterX + halfW + 21} y2={plateTopY} stroke="#38bdf8" strokeWidth="1.4" />
          <rect
            x={dropCenterX + halfW + 23}
            y={(dropTopY + plateTopY) / 2 - 11}
            width="24"
            height="22"
            rx="4"
            fill="#0d1526"
            stroke="#38bdf8"
            strokeOpacity="0.6"
          />
          <text
            x={dropCenterX + halfW + 35}
            y={(dropTopY + plateTopY) / 2 + 4}
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="12.4"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="700"
          >
            h
          </text>

          {/* High-contrast label inside drop */}
          <rect
            x={dropCenterX - (dropValid ? 48 : 44)}
            y={plateTopY - 28}
            width={dropValid ? 96 : 88}
            height="19"
            rx="4"
            fill="#0f172a"
            fillOpacity="0.82"
            stroke="#94a3b8"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          <text
            x={dropCenterX}
            y={plateTopY - 15}
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="700"
          >
            {dropValid ? 'Hg (Flat Top)' : 'Hg (Curved)'}
          </text>
        </g>
      </HighlightGroup>

      {/* Travelling Microscope Column & Moving Optical Axis */}
      <HighlightGroup partKey="travellingMicroscope">
        <g>
          {/* Vertical vernier pillar */}
          <rect x="536" y="72" width="14" height="336" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
          {Array.from({ length: 13 }).map((_, idx) => (
            <line
              key={idx}
              x1="536"
              y1={84 + idx * 24}
              x2={idx % 2 === 0 ? 544 : 541}
              y2={84 + idx * 24}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          ))}
          {/* Moving Microscope Barrel */}
          <g transform={`translate(0, ${microscopeSightY})`}>
            <rect x="528" y="-14" width="30" height="28" rx="3" fill="#475569" stroke={statusStroke} strokeWidth="1.5" />
            <rect x="458" y="-9" width="70" height="18" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
            <rect x="442" y="-5" width="16" height="10" rx="1.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
            <rect x="558" y="-6" width="14" height="12" rx="1.5" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" />
            {/* Horizontal sighting line toward drop flat top */}
            <line
              x1={dropCenterX}
              y1="0"
              x2="442"
              y2="0"
              stroke={statusStroke}
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
          </g>
          <text
            x="512"
            y="62"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11"
            fontWeight="600"
          >
            Travelling Microscope
          </text>
        </g>
      </HighlightGroup>

      {/* Right Side Magnified Eyepiece & Vernier Scale Readout Panel (Desktop only) */}
      {!isPhone && (
      <HighlightGroup partKey="travellingMicroscope">
        <g transform="translate(612, 34)">
          <rect
            x="0"
            y="0"
            width="284"
            height="386"
            rx="12"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text
            x="142"
            y="26"
            textAnchor="middle"
            fill="#f1f5f9"
            fontSize="12.4"
            fontWeight="600"
          >
            Microscope Eyepiece View
          </text>
          <text
            x="142"
            y="44"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            Vernier Least Count = {MICROSCOPE_LEAST_COUNT_MM.toFixed(2)} mm
          </text>

          {/* Circular Eyepiece Field of View */}
          <circle
            cx="142"
            cy="148"
            r="74"
            fill="#0b1120"
            stroke={statusStroke}
            strokeWidth="3"
          />

          <g clipPath="url(#qmEyepieceClip)">
            {/* Magnified Mercury Drop Top Edge inside Eyepiece */}
            {dropValid ? (
              <g>
                <rect
                  x="64"
                  y={eyepieceTopY}
                  width="156"
                  height="160"
                  fill="url(#qmMercuryFill)"
                />
                <line
                  x1="64"
                  y1={eyepieceTopY}
                  x2="220"
                  y2={eyepieceTopY}
                  stroke="#f8fafc"
                  strokeWidth="2.8"
                />
              </g>
            ) : (
              /* Visibly curved dome for small drop */
              <g>
                <path
                  d={`M 64 ${eyepieceTopY + 34} Q 142 ${eyepieceTopY - 26} 220 ${eyepieceTopY + 34} L 220 260 L 64 260 Z`}
                  fill="url(#qmMercuryFill)"
                />
                <path
                  d={`M 64 ${eyepieceTopY + 34} Q 142 ${eyepieceTopY - 26} 220 ${eyepieceTopY + 34}`}
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                />
              </g>
            )}
          </g>

          {/* Fixed Eyepiece Crosshairs */}
          <line
            x1="68"
            y1="148"
            x2="216"
            y2="148"
            stroke={aligned && dropValid ? '#10b981' : '#38bdf8'}
            strokeWidth="1.4"
          />
          <line
            x1="142"
            y1="74"
            x2="142"
            y2="222"
            stroke={aligned && dropValid ? '#10b981' : '#38bdf8'}
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Alignment status message */}
          <text
            x="142"
            y="244"
            textAnchor="middle"
            fill={aligned && dropValid ? '#34d399' : '#fbbf24'}
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            {alignmentText}
          </text>

          {/* Vernier Numeric Readout Box (Zero Answer Leakage — only R₀, R₁, h, D, θ) */}
          <rect
            x="20"
            y="260"
            width="244"
            height="106"
            rx="8"
            fill="#0b1120"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <text
            x="34"
            y="284"
            fill="#94a3b8"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
          >
            Glass Plate (R₀): {GLASS_PLATE_REF_MM.toFixed(3)} mm
          </text>
          <text
            x="34"
            y="306"
            fill="#e2e8f0"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
          >
            Drop Top (R₁): {currentR1Mm.toFixed(3)} mm
          </text>
          <text
            x="34"
            y="334"
            fill={aligned && dropValid ? '#34d399' : '#fbbf24'}
            fontSize="16"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="700"
          >
            h = R₁ − R₀ = {microscopeHeightMm.toFixed(2)} mm
          </text>
          <text
            x="34"
            y="354"
            fill="#64748b"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            D = {diameterCm.toFixed(1)} cm · θ ≈ {MERCURY_CONTACT_ANGLE_DEG}°
          </text>
        </g>
      </HighlightGroup>
      )}
    </svg>
    </ApparatusDiagramFrame>
  );
};
