import React from 'react';
import { HighlightGroup } from '../ExperimentShell';
import { ApparatusDiagramFrame } from '../ApparatusDiagramFrame';
import {
  SCREW_OBJECTS,
  ScrewGaugeBreakdown,
  ScrewObjectId,
  ZeroErrorMode,
} from '../../utils/measuringInstruments';

interface ScrewGaugeSimProps {
  objectId: ScrewObjectId;
  practiceMode: boolean;
  revealPractice?: boolean;
  trueThicknessMm: number;
  positionMm: number;
  reading: ScrewGaugeBreakdown;
  zeroErrorMode: ZeroErrorMode;
}

const SLEEVE_X0 = 398;
const PX_PER_MM = 32; // 1 mm = 32 px, 5 mm = 160 px
const DATUM_Y = 162;

export const ScrewGaugeSim: React.FC<ScrewGaugeSimProps> = ({
  objectId,
  practiceMode,
  revealPractice = false,
  trueThicknessMm,
  positionMm,
  reading,
  zeroErrorMode,
}) => {
  const hideAnswers = practiceMode && !revealPractice;
  const physicalMm = Math.max(0, reading.correctedMm);
  const gapPx = Math.max(0, physicalMm * 22); // physical anvil-spindle opening matching corrected reading
  const thimbleEdgeX = SLEEVE_X0 + positionMm * PX_PER_MM;

  const activeObj = SCREW_OBJECTS.find((o) => o.id === objectId) ?? SCREW_OBJECTS[0];

  // Thimble visible divisions centered on exact thimbleDiv aligned with DATUM_Y
  const visibleOffsets = [-10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const zeroShiftPx = reading.zeroErrorDiv * 3.8;

  return (
    <ApparatusDiagramFrame
      title="Screw Gauge Micrometer"
      testIdPrefix="screw-gauge-diagram"
    >
      <svg
        viewBox="12 8 896 312"
        className="block w-full h-auto select-none"
        role="img"
        aria-label="Screw Gauge Micrometer simulation"
      >
        <defs>
          <linearGradient id="sg-frame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="sg-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <linearGradient id="sg-drum" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="25%" stopColor="#f1f5f9" />
            <stop offset="75%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="920" height="330" fill="#0b1120" />

        {/* U-shaped steel frame */}
        <path
          d="M 108 148 L 108 242 Q 108 286 196 286 L 266 286 Q 348 286 348 214 L 348 148 L 320 148 L 320 212 Q 320 256 260 256 L 200 256 Q 138 256 138 228 L 138 148 Z"
          fill="url(#sg-frame)"
          stroke="#64748b"
          strokeWidth="1.5"
        />

        {/* Anvil & Spindle with object */}
        <HighlightGroup partKey="anvil-spindle">
          {/* Fixed anvil */}
          <rect x="136" y={DATUM_Y - 12} width="32" height="24" rx="2" fill="url(#sg-steel)" stroke="#334155" strokeWidth="1.2" />
          {/* Moving spindle */}
          <rect
            x={168 + gapPx}
            y={DATUM_Y - 10}
            width={Math.max(40, 230 - gapPx)}
            height="20"
            rx="1"
            fill="url(#sg-steel)"
            stroke="#334155"
            strokeWidth="1.2"
          />

          {/* Object clamped strictly flush between anvil (168) and spindle (168 + gapPx) */}
          {gapPx >= 2 && (
            <g>
              <rect
                x="168"
                y={DATUM_Y - (objectId === 'metal-sheet' || objectId === 'glass-slide' ? 28 : 16)}
                width={gapPx}
                height={objectId === 'metal-sheet' || objectId === 'glass-slide' ? 56 : 32}
                rx={objectId === 'thin-wire' || objectId === 'copper-wire' ? Math.min(6, gapPx / 2) : 2}
                fill={objectId === 'glass-slide' ? '#38bdf8' : objectId === 'copper-wire' ? '#f97316' : '#f59e0b'}
                fillOpacity={objectId === 'glass-slide' ? 0.65 : 1}
                stroke="#fef3c7"
                strokeWidth="1.2"
              />
              <line x1="168" y1={DATUM_Y - 12} x2="168" y2={DATUM_Y + 12} stroke="#34d399" strokeWidth="2.2" />
              <line x1={168 + gapPx} y1={DATUM_Y - 12} x2={168 + gapPx} y2={DATUM_Y + 12} stroke="#34d399" strokeWidth="2.2" />
              <text x={168 + gapPx / 2} y={DATUM_Y + 46} textAnchor="middle" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
                {practiceMode ? 'Object (?)' : `${activeObj.englishName}`}
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Sleeve (Main Linear Scale) */}
        <HighlightGroup partKey="sleeve-scale">
          <rect x="348" y={DATUM_Y - 28} width="230" height="56" rx="3" fill="url(#sg-drum)" stroke="#334155" strokeWidth="1.4" />
          {/* Reference datum line */}
          <line x1="354" y1={DATUM_Y} x2="578" y2={DATUM_Y} stroke="#0f172a" strokeWidth="1.8" />

          {/* 0 to 5 mm ticks (upper) and 0.5 mm ticks (lower) */}
          {Array.from({ length: 11 }).map((_, idx) => {
            const valMm = idx * 0.5;
            const x = SLEEVE_X0 + valMm * PX_PER_MM;
            const isInt = idx % 2 === 0;
            return (
              <g key={idx}>
                {isInt ? (
                  <>
                    <line x1={x} y1={DATUM_Y} x2={x} y2={DATUM_Y - 14} stroke="#0f172a" strokeWidth="1.6" />
                    <text x={x} y={DATUM_Y - 17} textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {valMm}
                    </text>
                  </>
                ) : (
                  <line x1={x} y1={DATUM_Y} x2={x} y2={DATUM_Y + 13} stroke="#0f172a" strokeWidth="1.4" />
                )}
              </g>
            );
          })}
          <text x="366" y={DATUM_Y - 12} fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            mm
          </text>
        </HighlightGroup>

        {/* Rotating Thimble drum */}
        <HighlightGroup partKey="thimble-scale">
          <polygon
            points={`${thimbleEdgeX},${DATUM_Y - 30} ${thimbleEdgeX + 26},${DATUM_Y - 56} ${thimbleEdgeX + 128},${DATUM_Y - 56} ${thimbleEdgeX + 128},${DATUM_Y + 56} ${thimbleEdgeX + 26},${DATUM_Y + 56} ${thimbleEdgeX},${DATUM_Y + 30}`}
            fill="url(#sg-drum)"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Thimble vertical tick marks centered strictly on reading.thimbleDiv */}
          {visibleOffsets.map((offset) => {
            const div = (reading.thimbleDiv + offset + 50) % 50;
            const y = DATUM_Y - offset * 5.2;
            const isCenter = !hideAnswers && offset === 0;
            const isMajor = div % 5 === 0;
            return (
              <g key={offset}>
                <line
                  x1={thimbleEdgeX + 2}
                  y1={y}
                  x2={thimbleEdgeX + (isCenter ? 24 : isMajor ? 18 : 11)}
                  y2={y}
                  stroke={isCenter ? '#ef4444' : '#0f172a'}
                  strokeWidth={isCenter ? 2.2 : 1.1}
                />
                {(isMajor || isCenter) && (
                  <text
                    x={thimbleEdgeX + 28}
                    y={y + 3.5}
                    fill={isCenter ? '#dc2626' : '#0f172a'}
                    fontSize={isCenter ? '11.5' : '9.5'}
                    fontWeight={isCenter ? '700' : '600'}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {div}
                  </text>
                )}
              </g>
            );
          })}
          {/* Knurled grip */}
          {Array.from({ length: 7 }).map((_, i) => (
            <line
              key={i}
              x1={thimbleEdgeX + 76 + i * 7}
              y1={DATUM_Y - 52}
              x2={thimbleEdgeX + 76 + i * 7}
              y2={DATUM_Y + 52}
              stroke="#64748b"
              strokeWidth="1"
              strokeOpacity="0.6"
            />
          ))}
        </HighlightGroup>

        {/* Ratchet knob */}
        <HighlightGroup partKey="ratchet">
          <rect
            x={thimbleEdgeX + 128}
            y={DATUM_Y - 22}
            width="42"
            height="44"
            rx="5"
            fill="#d97706"
            stroke="#78350f"
            strokeWidth="1.4"
          />
          <text x={thimbleEdgeX + 149} y={DATUM_Y + 4} textAnchor="middle" fill="#fef3c7" fontSize="10.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            R
          </text>
        </HighlightGroup>

        {/* Live scale summary badge (hidden in Practice Mode until checked) */}
        <g>
          <rect x="24" y="18" width="380" height="36" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.2" />
          {hideAnswers ? (
            <text x="38" y="40" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
              Practice Mode · Read sleeve & thimble · LC: 0.01 mm
            </text>
          ) : (
            <text x="38" y="40" fill="#94a3b8" fontSize="12.4" fontFamily="IBM Plex Mono, monospace">
              Sleeve: <tspan fill="#fbbf24" fontWeight="700">{reading.sleeveReadingMm.toFixed(1)} mm</tspan>
              {'  ·  '}
              Thimble: <tspan fill="#f87171" fontWeight="700">{reading.thimbleDiv}</tspan>
              {'  ·  '}
              LC: <tspan fill="#38bdf8" fontWeight="700">0.01 mm</tspan>
            </text>
          )}
        </g>

        {/* Zero Error Zoom Inset */}
        <HighlightGroup partKey="zero-error">
          <g transform="translate(684, 16)">
            <rect x="0" y="0" width="212" height="74" rx="8" fill="#111827" stroke={zeroErrorMode === 'none' ? '#334155' : '#f59e0b'} strokeWidth="1.3" />
            <text x="12" y="18" fill="#cbd5e1" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
              ZERO ERROR CHECK (Closed)
            </text>
            <line x1="28" y1="42" x2="120" y2="42" stroke="#38bdf8" strokeWidth="2" />
            <line x1="120" y1="26" x2="120" y2="56" stroke="#475569" strokeWidth="1.5" />
            <line x1="120" y1={42 + zeroShiftPx} x2="152" y2={42 + zeroShiftPx} stroke={zeroErrorMode === 'none' ? '#34d399' : '#fbbf24'} strokeWidth="2.2" />
            <text x="158" y={46 + zeroShiftPx} fill={zeroErrorMode === 'none' ? '#34d399' : '#fbbf24'} fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              0
            </text>
            <text x="12" y="67" fill={zeroErrorMode === 'none' ? '#34d399' : '#fbbf24'} fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {zeroErrorMode === 'none'
                ? '0.00 mm (No error)'
                : `${reading.zeroErrorMm > 0 ? '+' : ''}${reading.zeroErrorMm.toFixed(2)} mm (${reading.zeroErrorDiv > 0 ? '+' : ''}${reading.zeroErrorDiv} div)`}
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </ApparatusDiagramFrame>
  );
};
