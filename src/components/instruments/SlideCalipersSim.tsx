import React from 'react';
import { HighlightGroup } from '../ExperimentShell';
import { ApparatusDiagramFrame } from '../ApparatusDiagramFrame';
import {
  CALIPERS_OBJECTS,
  CalipersObjectId,
  CalipersReadingBreakdown,
  ZeroErrorMode,
} from '../../utils/measuringInstruments';

interface SlideCalipersSimProps {
  objectId: CalipersObjectId;
  practiceMode: boolean;
  revealPractice?: boolean;
  trueObjectSizeCm: number;
  jawPositionCm: number;
  reading: CalipersReadingBreakdown;
  zeroErrorMode: ZeroErrorMode;
}

const PX_PER_MM = 11.2; // 1 cm = 112 px, 6 cm = 672 px
const SCALE_X0 = 118;
const SCALE_Y = 128;

export const SlideCalipersSim: React.FC<SlideCalipersSimProps> = ({
  objectId,
  practiceMode,
  revealPractice = false,
  trueObjectSizeCm,
  jawPositionCm,
  reading,
  zeroErrorMode,
}) => {
  const hideAnswers = practiceMode && !revealPractice;
  // Position of vernier zero line on main scale (exact pixel math matching reading.observedCm = MSR + VC*VSR)
  const exactObservedCm = reading.observedCm;
  const jawOffsetPx = exactObservedCm * 10 * PX_PER_MM;
  const vernierZeroX = SCALE_X0 + jawOffsetPx;
  const vsdStepPx = 0.9 * PX_PER_MM; // 10 VSD = 9 MSD exact physics

  // Physical gap between fixed jaw inner face (SCALE_X0) and moving jaw inner face
  const jawInnerFixedX = SCALE_X0;
  const physicalGapCm = Math.max(0, reading.correctedCm);
  const clampedWidthPx = physicalGapCm * 10 * PX_PER_MM;
  const movingJawInnerX = jawInnerFixedX + clampedWidthPx;
  const objCenterX = jawInnerFixedX + clampedWidthPx / 2;

  // Zero-error zoom inset offset in px
  const zeroShiftPx = reading.zeroErrorDiv * 4.5;

  const activeObj = CALIPERS_OBJECTS.find((o) => o.id === objectId) ?? CALIPERS_OBJECTS[0];
  const coincX = vernierZeroX + reading.vsrDiv * vsdStepPx;
  const msrMarkX = SCALE_X0 + reading.msrCm * 10 * PX_PER_MM;

  return (
    <ApparatusDiagramFrame
      title="Slide Calipers Vernier"
      testIdPrefix="calipers-diagram"
    >
      <svg
        viewBox="10 8 900 302"
        className="block w-full h-auto select-none"
        role="img"
        aria-label="Slide Calipers Vernier simulation"
      >
        <defs>
          <linearGradient id="sc-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="45%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="sc-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="sc-obj" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <radialGradient id="sc-ball" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="45%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>
        </defs>

        {/* Subtle workshop grid */}
        <rect x="0" y="0" width="920" height="340" fill="#0b1120" />
        <line x1="20" y1="296" x2="900" y2="296" stroke="#1e293b" strokeWidth="1" />

        {/* Fixed jaw + main scale beam */}
        <HighlightGroup partKey="main-scale">
          {/* Upper inner-measuring jaw */}
          <path d={`M ${SCALE_X0 - 26} ${SCALE_Y - 58} L ${SCALE_X0 - 2} ${SCALE_Y - 58} L ${SCALE_X0} ${SCALE_Y - 22} L ${SCALE_X0 - 26} ${SCALE_Y - 22} Z`} fill="url(#sc-steel)" stroke="#334155" strokeWidth="1.2" />
          {/* Main steel beam */}
          <rect x={SCALE_X0 - 26} y={SCALE_Y - 22} width="772" height="58" rx="4" fill="url(#sc-steel)" stroke="#334155" strokeWidth="1.4" />
          {/* Main scale bottom tick marks (0 to 6 cm, every mm) */}
          {Array.from({ length: 61 }).map((_, mm) => {
            const x = SCALE_X0 + mm * PX_PER_MM;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            const tickH = isCm ? 20 : isHalf ? 14 : 9;
            return (
              <g key={mm}>
                <line
                  x1={x}
                  y1={SCALE_Y + 36}
                  x2={x}
                  y2={SCALE_Y + 36 - tickH}
                  stroke="#0f172a"
                  strokeWidth={isCm ? 1.7 : 1}
                />
                {isCm && (
                  <text
                    x={x}
                    y={SCALE_Y + 11}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="13.4"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {mm / 10}
                  </text>
                )}
              </g>
            );
          })}
          <text x={SCALE_X0 + 695} y={SCALE_Y + 11} fill="#0f172a" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            cm
          </text>
        </HighlightGroup>

        {/* Fixed outer jaw */}
        <HighlightGroup partKey="jaws">
          <path
            d={`M ${SCALE_X0 - 26} ${SCALE_Y + 36} L ${SCALE_X0} ${SCALE_Y + 36} L ${SCALE_X0} ${SCALE_Y + 132} L ${SCALE_X0 - 12} ${SCALE_Y + 132} L ${SCALE_X0 - 26} ${SCALE_Y + 94} Z`}
            fill="url(#sc-steel)"
            stroke="#334155"
            strokeWidth="1.4"
          />

          {/* Object clamped tightly between fixed jaw (SCALE_X0) and moving jaw (movingJawInnerX) */}
          {clampedWidthPx >= 4 && (
            <g>
              {objectId === 'coin' && (
                <rect
                  x={jawInnerFixedX}
                  y={SCALE_Y + 80}
                  width={clampedWidthPx}
                  height={32}
                  rx={Math.min(16, clampedWidthPx / 2)}
                  fill="url(#sc-obj)"
                  stroke="#fef3c7"
                  strokeWidth="1.4"
                />
              )}
              {objectId === 'ball' && (
                <ellipse
                  cx={objCenterX}
                  cy={SCALE_Y + 96}
                  rx={clampedWidthPx / 2}
                  ry={Math.min(34, clampedWidthPx / 2)}
                  fill="url(#sc-ball)"
                  stroke="#e0f2fe"
                  strokeWidth="1.4"
                />
              )}
              {objectId === 'cylinder' && (
                <rect
                  x={jawInnerFixedX}
                  y={SCALE_Y + 72}
                  width={clampedWidthPx}
                  height={48}
                  rx="8"
                  fill="#10b981"
                  stroke="#d1fae5"
                  strokeWidth="1.4"
                />
              )}
              {objectId === 'block' && (
                <rect
                  x={jawInnerFixedX}
                  y={SCALE_Y + 74}
                  width={clampedWidthPx}
                  height={44}
                  rx="2"
                  fill="url(#sc-obj)"
                  stroke="#fef3c7"
                  strokeWidth="1.4"
                />
              )}
              {/* Contact point highlights on both jaws */}
              <line x1={jawInnerFixedX} y1={SCALE_Y + 82} x2={jawInnerFixedX} y2={SCALE_Y + 110} stroke="#34d399" strokeWidth="2.4" />
              <line x1={movingJawInnerX} y1={SCALE_Y + 82} x2={movingJawInnerX} y2={SCALE_Y + 110} stroke="#34d399" strokeWidth="2.4" />
              <text
                x={objCenterX}
                y={SCALE_Y + 152}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="11.6"
                fontFamily="IBM Plex Mono, monospace"
              >
                {practiceMode ? 'Practice Object (?)' : activeObj.englishName}
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Moving Vernier carriage + outer jaw */}
        <HighlightGroup partKey="vernier-scale">
          {/* Upper inner moving jaw */}
          <path
            d={`M ${movingJawInnerX} ${SCALE_Y - 58} L ${movingJawInnerX + 24} ${SCALE_Y - 58} L ${movingJawInnerX + 24} ${SCALE_Y - 22} L ${movingJawInnerX} ${SCALE_Y - 22} Z`}
            fill="url(#sc-steel)"
            stroke="#334155"
            strokeWidth="1.2"
          />
          {/* Moving outer jaw (inner face flush with clamped object at movingJawInnerX) */}
          <path
            d={`M ${movingJawInnerX} ${SCALE_Y + 36} L ${movingJawInnerX + 26} ${SCALE_Y + 36} L ${movingJawInnerX + 26} ${SCALE_Y + 94} L ${movingJawInnerX + 12} ${SCALE_Y + 132} L ${movingJawInnerX} ${SCALE_Y + 132} Z`}
            fill="url(#sc-steel)"
            stroke="#334155"
            strokeWidth="1.4"
          />
          {/* Vernier plate (zero tick aligned at vernierZeroX = SCALE_X0 + observedCm) */}
          <rect
            x={vernierZeroX - 6}
            y={SCALE_Y + 36}
            width={118}
            height={36}
            rx="3"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="1.3"
          />
          {/* Vernier division ticks (10 divisions = 9 MSD) */}
          {Array.from({ length: 11 }).map((_, idx) => {
            const x = vernierZeroX + idx * vsdStepPx;
            const isMatch = !hideAnswers && idx === reading.vsrDiv;
            return (
              <g key={idx}>
                <line
                  x1={x}
                  y1={SCALE_Y + 36}
                  x2={x}
                  y2={SCALE_Y + (idx % 5 === 0 ? 54 : 49)}
                  stroke={isMatch ? '#ef4444' : '#0f172a'}
                  strokeWidth={isMatch ? 2.4 : 1.1}
                />
                {(idx === 0 || idx === 5 || idx === 10 || isMatch) && (
                  <text
                    x={x}
                    y={SCALE_Y + 66}
                    textAnchor="middle"
                    fill={isMatch ? '#dc2626' : '#0f172a'}
                    fontSize={isMatch ? '11.5' : '10'}
                    fontWeight={isMatch ? '700' : '600'}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {idx}
                  </text>
                )}
              </g>
            );
          })}

          {/* MSR & Coincidence vertical highlight guide lines (hidden in Practice Mode until checked) */}
          {!hideAnswers && (
            <>
              <line
                x1={msrMarkX}
                y1={SCALE_Y + 18}
                x2={msrMarkX}
                y2={SCALE_Y + 38}
                stroke="#fbbf24"
                strokeWidth="2.2"
              />
              <line
                x1={coincX}
                y1={SCALE_Y + 18}
                x2={coincX}
                y2={SCALE_Y + 58}
                stroke="#ef4444"
                strokeWidth="1.8"
                strokeDasharray="3 2"
              />
              <circle cx={coincX} cy={SCALE_Y + 36} r="3.5" fill="#ef4444" />
            </>
          )}
        </HighlightGroup>

        {/* Lock screw on top of vernier carriage */}
        <HighlightGroup partKey="lock-screw">
          <rect x={vernierZeroX + 46} y={SCALE_Y - 34} width="18" height="12" rx="2" fill="url(#sc-brass)" stroke="#78350f" strokeWidth="1" />
          <line x1={vernierZeroX + 55} y1={SCALE_Y - 22} x2={vernierZeroX + 55} y2={SCALE_Y - 12} stroke="#92400e" strokeWidth="3" />
        </HighlightGroup>

        {/* Live Vernier coincidence callout pill (hidden in Practice Mode until checked) */}
        <g>
          <rect x="24" y="18" width="335" height="36" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.2" />
          {hideAnswers ? (
            <text x="38" y="40" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
              Practice Mode · Read MSR & VSR · VC: 0.01 cm
            </text>
          ) : (
            <text x="38" y="40" fill="#94a3b8" fontSize="12.4" fontFamily="IBM Plex Mono, monospace">
              MSR: <tspan fill="#fbbf24" fontWeight="700">{reading.msrCm.toFixed(1)} cm</tspan>
              {'  ·  '}
              VSR: <tspan fill="#f87171" fontWeight="700">{reading.vsrDiv}</tspan>
              {'  ·  '}
              VC: <tspan fill="#38bdf8" fontWeight="700">0.01 cm</tspan>
            </text>
          )}
        </g>

        {/* Zero Error Zoom Inset */}
        <HighlightGroup partKey="zero-error">
          <g transform="translate(672, 16)">
            <rect x="0" y="0" width="224" height="72" rx="8" fill="#111827" stroke={zeroErrorMode === 'none' ? '#334155' : '#f59e0b'} strokeWidth="1.3" />
            <text x="112" y="18" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
              ZERO ERROR CHECK (Closed)
            </text>
            {/* Reference main scale 0 */}
            <line x1="94" y1="26" x2="94" y2="42" stroke="#38bdf8" strokeWidth="2" />
            <text x="94" y="34" dx="-10" textAnchor="end" fill="#38bdf8" fontSize="11" fontFamily="IBM Plex Mono, monospace">M0</text>
            <line x1="22" y1="42" x2="202" y2="42" stroke="#475569" strokeWidth="1.5" />
            {/* Vernier 0 shifted */}
            <line x1={94 + zeroShiftPx} y1="42" x2={94 + zeroShiftPx} y2="58" stroke={zeroErrorMode === 'none' ? '#34d399' : '#fbbf24'} strokeWidth="2.2" />
            <text x={94 + zeroShiftPx} y="54" dx="8" fill={zeroErrorMode === 'none' ? '#34d399' : '#fbbf24'} fontSize="11" fontFamily="IBM Plex Mono, monospace">V0</text>
            <text x="112" y="66" textAnchor="middle" fill={zeroErrorMode === 'none' ? '#34d399' : '#fbbf24'} fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {zeroErrorMode === 'none'
                ? '0.00 cm (No error)'
                : `${reading.zeroErrorCm > 0 ? '+' : ''}${reading.zeroErrorCm.toFixed(2)} cm (${reading.zeroErrorDiv > 0 ? '+' : ''}${reading.zeroErrorDiv} div)`}
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </ApparatusDiagramFrame>
  );
};
