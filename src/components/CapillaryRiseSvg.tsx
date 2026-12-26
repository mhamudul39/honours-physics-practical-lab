import React from 'react';
import {
  MICROSCOPE_LEAST_COUNT_CM,
  POINTER_REF_CM,
  clamp,
  getWaterDensityKgM3,
  isMicroscopeAligned,
} from '../utils/capillaryRise';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';

interface CapillaryRiseSvgProps {
  radiusMm: number;
  temperatureC: number;
  trueHeightCm: number;
  microscopeHeightCm: number;
}

export const CapillaryRiseSvg: React.FC<CapillaryRiseSvgProps> = ({
  radiusMm,
  temperatureC,
  trueHeightCm,
  microscopeHeightCm,
}) => {
  const densityKgM3 = getWaterDensityKgM3(temperatureC);
  const aligned = isMicroscopeAligned(microscopeHeightCm, trueHeightCm);
  const offsetCm = microscopeHeightCm - trueHeightCm; // + means microscope is too high

  // Left apparatus coordinates
  const tubeCenterX = 312;
  const waterSurfaceY = 296;
  const beakerLeft = 224;
  const beakerWidth = 188;
  const beakerTop = 262;
  const beakerBottom = 392;

  // Inner bore visual width scales smoothly with radius r (0.20..0.65 mm -> 6..18 px)
  const boreWidthPx = clamp(3.5 + radiusMm * 22, 6, 18);
  const wallThicknessPx = 3.2;
  const halfBore = boreWidthPx / 2;

  // Map physical capillary rise h (cm) cleanly to visual pixels (23 px per cm)
  const pxPerCm = 23;
  const visualRisePx = clamp(trueHeightCm * pxPerCm, 18, 196);
  const meniscusY = waterSurfaceY - visualRisePx;

  // Map microscope vertical vernier position to visual pixels
  const microscopeSightY = clamp(
    waterSurfaceY - microscopeHeightCm * pxPerCm,
    82,
    waterSurfaceY - 10
  );

  // Thermometer mercury level (10°C -> low, 40°C -> high)
  const tempFraction = clamp((temperatureC - 10) / 30, 0, 1);
  const mercuryTopY = 352 - tempFraction * 56;

  // Eyepiece meniscus vertical shift (magnified 42 px per cm of misalignment)
  // If microscope is aimed higher than the meniscus (offsetCm > 0), the meniscus appears below center
  const eyepieceShiftPx = clamp(offsetCm * 44, -64, 64);
  const eyepieceMeniscusY = 148 + eyepieceShiftPx;

  const currentR1Cm = POINTER_REF_CM + microscopeHeightCm;
  const alignmentText = aligned
    ? '✓ Cross-wire aligned on meniscus'
    : offsetCm < 0
    ? '↑ Raise microscope to reach meniscus'
    : '↓ Lower microscope to reach meniscus';

  const isPhone = useIsPhone();

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
          Microscope Eyepiece View
        </span>
        <span className="text-[11px] font-semibold" style={{ color: aligned ? '#34d399' : '#fbbf24' }}>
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
            <clipPath id="stEyepieceClipMobile">
              <circle cx="142" cy="148" r="73" />
            </clipPath>
          </defs>
          <circle
            cx="142"
            cy="148"
            r="74"
            fill="#0b1120"
            stroke={aligned ? '#10b981' : '#475569'}
            strokeWidth="3"
          />
          <g clipPath="url(#stEyepieceClipMobile)">
            <rect x="108" y="64" width="68" height="170" fill="#0f172a" />
            <line x1="108" y1="64" x2="108" y2="234" stroke="#94a3b8" strokeWidth="3" />
            <line x1="176" y1="64" x2="176" y2="234" stroke="#94a3b8" strokeWidth="3" />
            <path
              d={`M 109.5 ${eyepieceMeniscusY - 18} Q 142 ${eyepieceMeniscusY + 18} 174.5 ${eyepieceMeniscusY - 18} L 174.5 245 L 109.5 245 Z`}
              fill="#0284c7"
              fillOpacity="0.58"
            />
            <path
              d={`M 109.5 ${eyepieceMeniscusY - 18} Q 142 ${eyepieceMeniscusY + 18} 174.5 ${eyepieceMeniscusY - 18}`}
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="2.8"
            />
            <circle cx="142" cy={eyepieceMeniscusY} r="3.5" fill="#fbbf24" />
          </g>
          <line x1="68" y1="148" x2="216" y2="148" stroke={aligned ? '#10b981' : '#38bdf8'} strokeWidth="1.6" />
          <line x1="142" y1="74" x2="142" y2="222" stroke={aligned ? '#10b981' : '#38bdf8'} strokeWidth="1.3" strokeOpacity="0.8" />
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Pointer (R₀)</span>
            <span className="text-slate-200 font-semibold">{POINTER_REF_CM.toFixed(3)} cm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Microscope (R₁)</span>
            <span className="text-slate-100 font-semibold">{currentR1Cm.toFixed(3)} cm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1.5 flex items-center justify-between text-sm">
            <span className="text-slate-300 font-semibold">h = R₁ − R₀</span>
            <span className="font-bold" style={{ color: aligned ? '#34d399' : '#fbbf24' }}>
              {microscopeHeightCm.toFixed(2)} cm
            </span>
          </div>
          <div className="text-[11px] text-slate-400 px-1">
            LC = {MICROSCOPE_LEAST_COUNT_CM.toFixed(3)} cm · 1/r = {(1 / radiusMm).toFixed(2)} mm⁻¹
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Surface Tension by Capillary Rise Apparatus"
      testIdPrefix="capillary-rise-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '14 10 582 422' : '14 10 892 422'}
      className="block w-full h-auto select-none"
      data-testid="capillary-rise-svg"
      role="img"
      aria-label="Surface Tension of Water by Capillary Rise Apparatus Setup"
    >
      <defs>
        <linearGradient id="stWaterBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="stCapWater" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="stStandSteel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <clipPath id="stEyepieceClip">
          <circle cx="142" cy="148" r="73" />
        </clipPath>
      </defs>

      {/* Dark Lab Background */}
      <rect width="920" height="450" fill="#0d1526" />

      {/* Subtle blueprint horizontal reference grid */}
      <g stroke="#162238" strokeWidth="1">
        {[90, 145, 200, 255, 310, 365].map((y) => (
          <line key={y} x1="24" y1={y} x2="588" y2={y} />
        ))}
      </g>

      {/* Top Stage Header */}
      <text x="32" y="32" fill="#cbd5e1" fontSize="13.4" fontWeight="600">
        Capillary Rise Apparatus (Clean Water in Glass, θ ≈ 0°)
      </text>

      {/* Lab Bench Platform */}
      <rect x="26" y="408" width="560" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />

      {/* Vertical Clamp Stand */}
      <HighlightGroup partKey="clampStand">
        <g>
          {/* Heavy retort base */}
          <rect x="52" y="394" width="136" height="14" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
          {/* Vertical steel pillar */}
          <rect x="92" y="54" width="11" height="340" rx="2" fill="url(#stStandSteel)" />
          {/* Bosshead clamp block */}
          <rect x="86" y="72" width="24" height="22" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Horizontal clamp arm extending to pointer & capillary tube */}
          <rect x="110" y="79" width="212" height="8" rx="2" fill="#64748b" stroke="#94a3b8" strokeWidth="1" />
          {/* Rubber-lined jaw gripping capillary tube */}
          <rect
            x={tubeCenterX - halfBore - wallThicknessPx - 6}
            y="74"
            width={boreWidthPx + wallThicknessPx * 2 + 12}
            height="18"
            rx="3"
            fill="#1e293b"
            stroke="#f59e0b"
            strokeWidth="1.3"
          />
          <text
            x="112"
            y="386"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            Clamp Stand
          </text>
        </g>
      </HighlightGroup>

      {/* Wooden Beaker Stand Block */}
      <rect x="214" y="392" width="208" height="16" rx="2" fill="#451a03" stroke="#92400e" strokeWidth="1" />

      {/* Beaker with Pure Water */}
      <HighlightGroup partKey="beakerWater">
        <g>
          {/* Water body inside beaker */}
          <rect
            x={beakerLeft + 3}
            y={waterSurfaceY}
            width={beakerWidth - 6}
            height={beakerBottom - waterSurfaceY - 2}
            fill="url(#stWaterBody)"
          />
          {/* Free water surface highlight */}
          <line
            x1={beakerLeft + 2}
            y1={waterSurfaceY}
            x2={beakerLeft + beakerWidth - 2}
            y2={waterSurfaceY}
            stroke="#38bdf8"
            strokeWidth="2"
          />
          {/* Glass beaker walls (open top) */}
          <path
            d={`M ${beakerLeft - 4} ${beakerTop} L ${beakerLeft} ${beakerTop + 5} L ${beakerLeft} ${beakerBottom} L ${beakerLeft + beakerWidth} ${beakerBottom} L ${beakerLeft + beakerWidth} ${beakerTop + 5} L ${beakerLeft + beakerWidth + 4} ${beakerTop}`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Subtle glass reflection */}
          <line
            x1={beakerLeft + 9}
            y1={beakerTop + 14}
            x2={beakerLeft + 9}
            y2={beakerBottom - 10}
            stroke="#e0f2fe"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
          <text
            x={beakerLeft + 62}
            y={beakerBottom - 12}
            textAnchor="middle"
            fill="#bae6fd"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            Distilled Water
          </text>
        </g>
      </HighlightGroup>

      {/* Bent Pointer Needle touching water surface */}
      <HighlightGroup partKey="pointerPin">
        <g>
          {/* Mounting collar on clamp arm */}
          <rect x="255" y="75" width="14" height="16" rx="2" fill="#475569" stroke="#fbbf24" strokeWidth="1" />
          {/* Vertical brass needle dropping straight to free water surface */}
          <line x1="262" y1="91" x2="262" y2={waterSurfaceY - 4} stroke="#fbbf24" strokeWidth="2.2" />
          {/* Sharp needle tip kissing water surface */}
          <polygon
            points={`259,${waterSurfaceY - 8} 265,${waterSurfaceY - 8} 262,${waterSurfaceY}`}
            fill="#fde68a"
          />
          {/* Tiny inverted reflection on water surface */}
          <polygon
            points={`260,${waterSurfaceY + 5} 264,${waterSurfaceY + 5} 262,${waterSurfaceY + 1}`}
            fill="#fbbf24"
            fillOpacity="0.45"
          />
          {/* Clean non-overlapping callout on left side */}
          <polyline
            points={`262,${waterSurfaceY - 4} 214,${waterSurfaceY - 4} 204,${waterSurfaceY - 4}`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.1"
            strokeDasharray="3 2"
          />
          <rect x="116" y={waterSurfaceY - 16} width="88" height="24" rx="4" fill="#0d1526" stroke="#fbbf24" strokeOpacity="0.5" />
          <text
            x="160"
            y={waterSurfaceY}
            textAnchor="middle"
            fill="#fde68a"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Pointer R₀
          </text>
        </g>
      </HighlightGroup>

      {/* Glass Capillary Tube + Water Column + Concave Meniscus */}
      <HighlightGroup partKey="capillaryTube">
        <g>
          {/* Outer glass walls */}
          <rect
            x={tubeCenterX - halfBore - wallThicknessPx}
            y="58"
            width={boreWidthPx + wallThicknessPx * 2}
            height="306"
            rx="1.5"
            fill="#0b1120"
            fillOpacity="0.88"
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />
          {/* Inner bore cavity */}
          <rect
            x={tubeCenterX - halfBore}
            y="59"
            width={boreWidthPx}
            height="304"
            fill="#0f172a"
          />
          {/* Raised water column inside capillary bore with concave meniscus */}
          <path
            d={`M ${tubeCenterX - halfBore} ${meniscusY - 4} Q ${tubeCenterX} ${meniscusY + 4} ${tubeCenterX + halfBore} ${meniscusY - 4} L ${tubeCenterX + halfBore} 363 L ${tubeCenterX - halfBore} 363 Z`}
            fill="url(#stCapWater)"
          />
          {/* Crisp bright concave meniscus curve */}
          <path
            d={`M ${tubeCenterX - halfBore} ${meniscusY - 4} Q ${tubeCenterX} ${meniscusY + 4} ${tubeCenterX + halfBore} ${meniscusY - 4}`}
            fill="none"
            stroke="#f0f9ff"
            strokeWidth="1.6"
          />

          {/* Vertical rise h dimension indicator beside tube (without leaking T) */}
          <line
            x1={tubeCenterX + halfBore + 18}
            y1={meniscusY}
            x2={tubeCenterX + halfBore + 18}
            y2={waterSurfaceY}
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <line
            x1={tubeCenterX + halfBore + 13}
            y1={meniscusY}
            x2={tubeCenterX + halfBore + 23}
            y2={meniscusY}
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          <line
            x1={tubeCenterX + halfBore + 13}
            y1={waterSurfaceY}
            x2={tubeCenterX + halfBore + 23}
            y2={waterSurfaceY}
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          <rect
            x={tubeCenterX + halfBore + 27}
            y={(meniscusY + waterSurfaceY) / 2 - 11}
            width="24"
            height="22"
            rx="4"
            fill="#0d1526"
            stroke="#38bdf8"
            strokeOpacity="0.55"
          />
          <text
            x={tubeCenterX + halfBore + 39}
            y={(meniscusY + waterSurfaceY) / 2 + 4}
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="12.4"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="700"
          >
            h
          </text>

          {/* Clean radius tag above tube top */}
          <rect x={tubeCenterX - 50} y="42" width="100" height="20" rx="4" fill="#111827" stroke="#38bdf8" strokeOpacity="0.45" />
          <text
            x={tubeCenterX}
            y="55"
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            r = {radiusMm.toFixed(2)} mm
          </text>
        </g>
      </HighlightGroup>

      {/* Thermometer inside right side of beaker */}
      <HighlightGroup partKey="thermometer">
        <g>
          {/* Glass stem */}
          <rect x="382" y="232" width="8" height="130" rx="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Bulb */}
          <circle cx="386" cy="364" r="7" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
          {/* Red alcohol/mercury column */}
          <rect
            x="384.2"
            y={mercuryTopY}
            width="3.6"
            height={364 - mercuryTopY}
            fill="#ef4444"
          />
          {/* Non-overlapping temperature & density readout box between beaker and microscope pillar */}
          <rect x="420" y="330" width="108" height="48" rx="6" fill="#111827" stroke="#334155" strokeWidth="1.2" />
          <text
            x="429"
            y="349"
            fill="#fca5a5"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Temp: {temperatureC}°C
          </text>
          <text
            x="429"
            y="367"
            fill="#94a3b8"
            fontSize="10.3"
            fontFamily="IBM Plex Mono, monospace"
          >
            ρ={densityKgM3.toFixed(1)} kg/m³
          </text>
        </g>
      </HighlightGroup>

      {/* Travelling Microscope Column & Optical Sighting Line */}
      <HighlightGroup partKey="travellingMicroscope">
        <g>
          {/* Vertical vernier pillar on right side of apparatus */}
          <rect x="536" y="72" width="14" height="336" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
          {/* Scale ticks along pillar */}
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
          {/* Moving Microscope Carriage + Barrel */}
          <g transform={`translate(0, ${microscopeSightY})`}>
            {/* Vernier carriage block */}
            <rect x="528" y="-14" width="30" height="28" rx="3" fill="#475569" stroke={aligned ? '#10b981' : '#f59e0b'} strokeWidth="1.5" />
            {/* Horizontal optical tube */}
            <rect x="458" y="-9" width="70" height="18" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
            {/* Objective lens nozzle */}
            <rect x="442" y="-5" width="16" height="10" rx="1.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
            {/* Eyepiece */}
            <rect x="558" y="-6" width="14" height="12" rx="1.5" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" />
            {/* Horizontal optical axis dashed line toward capillary tube */}
            <line
              x1={tubeCenterX + halfBore + 4}
              y1="0"
              x2="442"
              y2="0"
              stroke={aligned ? '#10b981' : '#f59e0b'}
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
            Vernier Least Count = {MICROSCOPE_LEAST_COUNT_CM.toFixed(3)} cm
          </text>

          {/* Circular Eyepiece Field of View */}
          <circle
            cx="142"
            cy="148"
            r="74"
            fill="#0b1120"
            stroke={aligned ? '#10b981' : '#475569'}
            strokeWidth="3"
          />

          <g clipPath="url(#stEyepieceClip)">
            {/* Magnified glass capillary bore walls inside eyepiece */}
            <rect x="108" y="64" width="68" height="170" fill="#0f172a" />
            <line x1="108" y1="64" x2="108" y2="234" stroke="#94a3b8" strokeWidth="3" />
            <line x1="176" y1="64" x2="176" y2="234" stroke="#94a3b8" strokeWidth="3" />

            {/* Magnified water column & concave meniscus (shifted by misalignment) */}
            <path
              d={`M 109.5 ${eyepieceMeniscusY - 18} Q 142 ${eyepieceMeniscusY + 18} 174.5 ${eyepieceMeniscusY - 18} L 174.5 245 L 109.5 245 Z`}
              fill="#0284c7"
              fillOpacity="0.58"
            />
            <path
              d={`M 109.5 ${eyepieceMeniscusY - 18} Q 142 ${eyepieceMeniscusY + 18} 174.5 ${eyepieceMeniscusY - 18}`}
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="2.6"
            />
            {/* Lowest tangent vertex dot on meniscus */}
            <circle cx="142" cy={eyepieceMeniscusY} r="3" fill="#fbbf24" />
          </g>

          {/* Fixed Eyepiece Crosshairs */}
          <line
            x1="68"
            y1="148"
            x2="216"
            y2="148"
            stroke={aligned ? '#10b981' : '#38bdf8'}
            strokeWidth="1.4"
          />
          <line
            x1="142"
            y1="74"
            x2="142"
            y2="222"
            stroke={aligned ? '#10b981' : '#38bdf8'}
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Alignment status message */}
          <text
            x="142"
            y="244"
            textAnchor="middle"
            fill={aligned ? '#34d399' : '#fbbf24'}
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            {alignmentText}
          </text>

          {/* Vernier Numeric Readout Box (Zero Answer Leakage — only R₀, R₁, h) */}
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
            Pointer Ref (R₀): {POINTER_REF_CM.toFixed(3)} cm
          </text>
          <text
            x="34"
            y="306"
            fill="#e2e8f0"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
          >
            Microscope (R₁): {currentR1Cm.toFixed(3)} cm
          </text>
          <text
            x="34"
            y="334"
            fill={aligned ? '#34d399' : '#fbbf24'}
            fontSize="16"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="700"
          >
            h = R₁ − R₀ = {microscopeHeightCm.toFixed(2)} cm
          </text>
          <text
            x="34"
            y="354"
            fill="#64748b"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            1/r = {(1 / radiusMm).toFixed(2)} mm⁻¹ · θ ≈ 0°
          </text>
        </g>
      </HighlightGroup>
      )}
    </svg>
    </ApparatusDiagramFrame>
  );
};
