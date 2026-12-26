import React, { useEffect, useRef } from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  SPRING_OSCILLATION_COUNT,
  SpringSampleId,
  computeStaticExtensionCm,
  computeTruePeriodSec,
  getSpringSample,
} from '../utils/springConstant';

interface SpringApparatusSvgProps {
  springId: SpringSampleId;
  massG: number;
  oscillating: boolean;
  isTiming: boolean;
  elapsedSec: number;
  oscillationCount: number;
  timed20Sec: number | null;
}

function buildHelixPath(topY: number, bottomY: number, cx: number, coils = 12, amp = 14): string {
  const usableTop = topY + 10;
  const usableBottom = bottomY - 10;
  const span = Math.max(24, usableBottom - usableTop);
  const step = span / coils;
  const parts: string[] = [`M ${cx} ${topY} L ${cx} ${usableTop}`];
  for (let i = 0; i < coils; i++) {
    const yMid1 = usableTop + step * (i + 0.25);
    const yMid2 = usableTop + step * (i + 0.75);
    const yEnd = usableTop + step * (i + 1);
    parts.push(`L ${cx + amp} ${yMid1.toFixed(1)} L ${cx - amp} ${yMid2.toFixed(1)} L ${cx} ${yEnd.toFixed(1)}`);
  }
  parts.push(`L ${cx} ${bottomY.toFixed(1)}`);
  return parts.join(' ');
}

export const SpringApparatusSvg: React.FC<SpringApparatusSvgProps> = ({
  springId,
  massG,
  oscillating,
  isTiming,
  elapsedSec,
  oscillationCount,
  timed20Sec,
}) => {
  const isPhone = useIsPhone();
  const springPathRef = useRef<SVGPathElement | null>(null);
  const hangerGroupRef = useRef<SVGGElement | null>(null);
  const pointerLineRef = useRef<SVGLineElement | null>(null);

  const spec = getSpringSample(springId);
  const extensionCm = computeStaticExtensionCm(springId, massG);
  const periodSec = computeTruePeriodSec(springId, massG);

  // Base geometry: clamp at y = 52, unstretched bottom at y = 112, 1 cm extension -> 5.2 px
  const clampY = 52;
  const eqBottomY = Math.min(226, 118 + extensionCm * 5.2);
  const massDiscCount = Math.max(1, Math.min(6, Math.round(massG / 50)));

  // Smooth 60fps SHM via direct SVG DOM mutation (no React state re-renders!)
  useEffect(() => {
    const applyOffset = (dy: number) => {
      const bottomY = eqBottomY + dy;
      if (springPathRef.current) {
        springPathRef.current.setAttribute('d', buildHelixPath(clampY, bottomY, 210));
      }
      if (hangerGroupRef.current) {
        hangerGroupRef.current.setAttribute('transform', `translate(0, ${bottomY.toFixed(1)})`);
      }
      if (pointerLineRef.current) {
        const ptrY = bottomY + 12;
        pointerLineRef.current.setAttribute('y1', ptrY.toFixed(1));
        pointerLineRef.current.setAttribute('y2', ptrY.toFixed(1));
      }
    };

    if (!oscillating) {
      applyOffset(0);
      return;
    }

    let rafId = 0;
    const startMs = performance.now();
    const omega = (2 * Math.PI) / Math.max(0.25, periodSec);
    const ampPx = 18;

    const tick = (now: number) => {
      const tSec = (now - startMs) / 1000;
      const dy = ampPx * Math.cos(omega * tSec);
      applyOffset(dy);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [oscillating, eqBottomY, periodSec]);

  const stopwatchDisplay = isTiming
    ? `${elapsedSec.toFixed(2)} s`
    : timed20Sec !== null
    ? `${timed20Sec.toFixed(2)} s`
    : '0.00 s';

  const periodDisplay =
    timed20Sec !== null ? `${(timed20Sec / SPRING_OSCILLATION_COUNT).toFixed(4)} s` : '—';

  const mobilePanel = (
    <MobileReadoutPanel
      title="Stopwatch & Equilibrium Scale Readout"
      status={{
        text: isTiming ? `TIMING ${oscillationCount}/20` : oscillating ? 'OSCILLATING' : 'AT REST',
        tone: isTiming ? 'amber' : oscillating ? 'emerald' : 'slate',
      }}
      items={[
        { label: 'Stopwatch (20 osc)', value: stopwatchDisplay, tone: 'amber' },
        {
          label: 'Oscillations',
          value: isTiming
            ? `${oscillationCount}/${SPRING_OSCILLATION_COUNT}`
            : timed20Sec !== null
            ? `${SPRING_OSCILLATION_COUNT}/${SPRING_OSCILLATION_COUNT} ✓`
            : `0/${SPRING_OSCILLATION_COUNT}`,
          tone: 'sky',
        },
        { label: 'Added Mass m', value: `${massG} g`, tone: 'slate' },
        { label: 'Period T = t₂₀/20', value: periodDisplay, tone: 'emerald' },
      ]}
    />
  );

  const viewBox = isPhone ? '24 4 352 318' : '0 0 760 340';

  return (
    <ApparatusDiagramFrame
      title="Vertical Helical Spring & Stopwatch Rig"
      testIdPrefix="spring-constant"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={viewBox}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Vertical spring oscillation apparatus diagram"
      >
        <rect
          x={isPhone ? 24 : 0}
          y={isPhone ? 4 : 0}
          width={isPhone ? 352 : 760}
          height={isPhone ? 318 : 340}
          fill="#0b1220"
        />

        {/* 1. Retort Stand & Clamp */}
        <HighlightGroup partKey="retortStand">
          {/* Heavy base */}
          <rect x="44" y="294" width="240" height="16" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
          {/* Vertical steel rod */}
          <rect x="86" y="34" width="12" height="260" rx="2" fill="#475569" stroke="#64748b" strokeWidth="1.2" />
          {/* Horizontal clamp arm */}
          <rect x="82" y="42" width="152" height="12" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Bosshead screw */}
          <circle cx="92" cy="48" r="7" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.2" />
          <text x="92" y="24" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Retort Stand
          </text>
        </HighlightGroup>

        {/* 2. Helical Spring */}
        <HighlightGroup partKey="helicalSpring">
          <path
            ref={springPathRef}
            d={buildHelixPath(clampY, eqBottomY, 210)}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <text x="147" y="106" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="600">
            {spec.shortLabel}
          </text>
          <text x="147" y="121" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
            Helical Spring
          </text>
        </HighlightGroup>

        {/* 3. Weight Hanger, Slotted Masses & Pointer */}
        <HighlightGroup partKey="slottedMasses">
          <line
            ref={pointerLineRef}
            x1="230"
            y1={eqBottomY + 12}
            x2="306"
            y2={eqBottomY + 12}
            stroke="#f43f5e"
            strokeWidth="2"
            strokeDasharray="4 2"
          />
          <g ref={hangerGroupRef} transform={`translate(0, ${eqBottomY})`}>
            {/* Hook */}
            <circle cx="210" cy="4" r="4" fill="none" stroke="#cbd5e1" strokeWidth="1.8" />
            {/* Hanger stem */}
            <rect x="207" y="8" width="6" height="44" fill="#94a3b8" />
            {/* Slotted mass discs */}
            {Array.from({ length: massDiscCount }, (_, idx) => (
              <rect
                key={idx}
                x="184"
                y={14 + idx * 6.5}
                width="52"
                height="5.5"
                rx="1.5"
                fill={idx % 2 === 0 ? '#f59e0b' : '#d97706'}
                stroke="#fef3c7"
                strokeWidth="0.7"
              />
            ))}
            {/* Bottom hanger pan */}
            <rect x="180" y="52" width="60" height="5" rx="2" fill="#cbd5e1" />
            {/* Pointer needle */}
            <polygon points="236,12 248,9 248,15" fill="#f43f5e" />
            <text
              x="210"
              y="72"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              m = {massG} g
            </text>
          </g>
        </HighlightGroup>

        {/* 4. Vertical Millimeter Scale */}
        <HighlightGroup partKey="verticalScale">
          <rect x="314" y="64" width="32" height="226" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.6" />
          {Array.from({ length: 15 }, (_, i) => {
            const y = 78 + i * 14;
            const isMajor = i % 2 === 0;
            return (
              <g key={i}>
                <line
                  x1="314"
                  y1={y}
                  x2={isMajor ? 328 : 322}
                  y2={y}
                  stroke="#94a3b8"
                  strokeWidth={isMajor ? 1.5 : 1}
                />
                {isMajor && (
                  <text
                    x="332"
                    y={y + 4}
                    fill="#cbd5e1"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {i * 2}
                  </text>
                )}
              </g>
            );
          })}
          <text x="330" y="54" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Scale (cm)
          </text>
        </HighlightGroup>

        {/* 5. Stopwatch (full readout card on desktop; mobile shows Stopwatch in MobileReadoutPanel below) */}
        {!isPhone && (
          <HighlightGroup partKey="stopwatch">
            <g>
              <rect
                x="472"
                y="26"
                width="266"
                height="284"
                rx="12"
                fill="#111827"
                stroke="#334155"
                strokeWidth="1.6"
              />
              <text
                x="605"
                y="52"
                textAnchor="middle"
                fill="#fbbf24"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="700"
              >
                DIGITAL STOPWATCH (20 OSC)
              </text>

              {/* Stopwatch dial box */}
              <rect
                x="500"
                y="70"
                width="210"
                height="78"
                rx="10"
                fill="#020617"
                stroke={isTiming ? '#34d399' : '#475569'}
                strokeWidth="2"
              />
              <text
                x="605"
                y="112"
                textAnchor="middle"
                fill="#fbbf24"
                fontSize="28"
                fontFamily="monospace"
                fontWeight="700"
              >
                {stopwatchDisplay}
              </text>
              <text
                x="605"
                y="136"
                textAnchor="middle"
                fill="#38bdf8"
                fontSize="12"
                fontFamily="monospace"
              >
                Count:{' '}
                {isTiming
                  ? `${oscillationCount} / ${SPRING_OSCILLATION_COUNT}`
                  : timed20Sec !== null
                  ? `${SPRING_OSCILLATION_COUNT} / ${SPRING_OSCILLATION_COUNT} Complete`
                  : `0 / ${SPRING_OSCILLATION_COUNT} (Ready)`}
              </text>

              <g fontFamily="monospace" fontSize="12">
                <text x="502" y="182" fill="#94a3b8">Selected Spring:</text>
                <text x="710" y="182" textAnchor="end" fill="#e2e8f0" fontWeight="600">
                  {spec.shortLabel}
                </text>

                <text x="502" y="206" fill="#94a3b8">Added Mass m:</text>
                <text x="710" y="206" textAnchor="end" fill="#fbbf24" fontWeight="700">
                  {massG} g ({(massG / 1000).toFixed(3)} kg)
                </text>

                <text x="502" y="230" fill="#94a3b8">Static Extension:</text>
                <text x="710" y="230" textAnchor="end" fill="#7dd3fc">
                  {extensionCm.toFixed(2)} cm
                </text>

                <text x="502" y="254" fill="#94a3b8">Period T = t₂₀/20:</text>
                <text x="710" y="254" textAnchor="end" fill="#34d399" fontWeight="700">
                  {periodDisplay}
                </text>

                <text x="502" y="278" fill="#94a3b8">Motion Status:</text>
                <text
                  x="710"
                  y="278"
                  textAnchor="end"
                  fill={oscillating ? '#4ade80' : '#94a3b8'}
                  fontWeight="600"
                >
                  {oscillating ? 'Oscillating (SHM)' : 'At Equilibrium'}
                </text>
              </g>
            </g>
          </HighlightGroup>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
