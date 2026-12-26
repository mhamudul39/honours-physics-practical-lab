import React, { useEffect, useRef } from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  SW_GRAVITY,
  SW_MAX_LENGTH_CM,
  SW_MIN_LENGTH_CM,
  StandingWaveResonanceState,
} from '../utils/standingWavesHarmonics';

interface StandingWavesSvgProps {
  powerOn: boolean;
  lengthCm: number;
  massKg: number;
  harmonicN: number;
  drivingFreqHz: number;
  resonance: StandingWaveResonanceState;
}

function buildHarmonicPath(
  xStart: number,
  xEnd: number,
  yMid: number,
  harmonicN: number,
  ampPx: number,
  phaseCos: number
): string {
  const steps = Math.max(48, harmonicN * 18);
  const dx = (xEnd - xStart) / steps;
  const parts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + i * dx;
    const y = yMid + ampPx * phaseCos * Math.sin(Math.PI * harmonicN * t);
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(' ');
}

export const StandingWavesSvg: React.FC<StandingWavesSvgProps> = ({
  powerOn,
  lengthCm,
  massKg,
  harmonicN,
  drivingFreqHz,
  resonance,
}) => {
  const isPhone = useIsPhone();
  const waveUpperRef = useRef<SVGPathElement | null>(null);
  const waveLowerRef = useRef<SVGPathElement | null>(null);

  // Left bridge fixed at x = 80; right bridge shifts dynamically with L (35..90 cm)
  const leftBridgeX = 80;
  const stringY = 122;
  const frac = (lengthCm - SW_MIN_LENGTH_CM) / (SW_MAX_LENGTH_CM - SW_MIN_LENGTH_CM);
  const spanPx = 152 + Math.max(0, Math.min(1, frac)) * 184; // 152..336 px
  const rightBridgeX = leftBridgeX + spanPx;
  const pulleyX = 448;

  const pluckX = leftBridgeX + spanPx / (2 * harmonicN);
  const maxAmpPx = powerOn ? 3 + 25 * resonance.amplitudeFactor : 0;

  // Smooth 60fps harmonic standing-wave animation via direct SVG path ref mutation
  useEffect(() => {
    const renderPhase = (phase: number) => {
      const c = Math.cos(phase);
      if (waveUpperRef.current) {
        waveUpperRef.current.setAttribute(
          'd',
          buildHarmonicPath(leftBridgeX, rightBridgeX, stringY, harmonicN, maxAmpPx, c)
        );
      }
      if (waveLowerRef.current) {
        waveLowerRef.current.setAttribute(
          'd',
          buildHarmonicPath(leftBridgeX, rightBridgeX, stringY, harmonicN, maxAmpPx, -c)
        );
      }
    };

    if (!powerOn) {
      renderPhase(0);
      return;
    }

    let rafId = 0;
    const startMs = performance.now();
    // Visual oscillation speed gently increases with harmonic n so higher harmonics look livelier
    const visualHz = 3.2 + harmonicN * 0.7;
    const tick = (now: number) => {
      const tSec = (now - startMs) / 1000;
      renderPhase(tSec * 2 * Math.PI * visualHz);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [powerOn, leftBridgeX, rightBridgeX, stringY, harmonicN, maxAmpPx]);

  const tensionN = massKg * SW_GRAVITY;
  const resPercent = powerOn ? Math.round(resonance.amplitudeFactor * 100) : 0;

  const nodePositions =
    powerOn && resonance.isResonant
      ? Array.from({ length: harmonicN + 1 }, (_, i) => leftBridgeX + (spanPx * i) / harmonicN)
      : [];

  const mobilePanel = (
    <MobileReadoutPanel
      title="Sonometer Driver & Harmonic Readout"
      status={{
        text: !powerOn
          ? 'DRIVER OFF'
          : resonance.isResonant
          ? `RESONANCE n = ${harmonicN}`
          : `AMPLITUDE ${resPercent}%`,
        tone: !powerOn ? 'rose' : resonance.isResonant ? 'emerald' : 'amber',
      }}
      items={[
        { label: 'Driver Freq f', value: `${drivingFreqHz.toFixed(1)} Hz`, tone: 'amber' },
        { label: 'Harmonic n', value: `n = ${harmonicN} (${harmonicN} loops)`, tone: 'sky' },
        { label: 'Length L', value: `${lengthCm.toFixed(1)} cm`, tone: 'slate' },
        { label: 'Tension T', value: `${tensionN.toFixed(2)} N (${massKg.toFixed(1)} kg)`, tone: 'emerald' },
      ]}
      note={
        !powerOn
          ? 'Switch ON the Frequency Driver to excite standing waves on the string.'
          : resonance.isResonant
          ? `Peak resonance locked for n = ${harmonicN} at f = ${drivingFreqHz.toFixed(1)} Hz. Ready to record.`
          : `Sweep frequency until n = ${harmonicN} loops reach maximum resonance amplitude.`
      }
      hintHighlight={powerOn && resonance.isResonant}
    />
  );

  // Full-width single-scene phone viewBox (readout card sits below)
  const viewBox = isPhone ? '16 14 494 276' : '0 0 800 300';

  return (
    <ApparatusDiagramFrame
      title="Sonometer Standing Waves & Harmonic Driver Apparatus"
      testIdPrefix="standing-waves"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={viewBox}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Standing Waves and Harmonics sonometer apparatus diagram"
      >
        <rect
          x={isPhone ? 16 : 0}
          y={isPhone ? 14 : 0}
          width={isPhone ? 494 : 800}
          height={isPhone ? 276 : 300}
          fill="#0b1220"
        />

        {/* Sonometer Hollow Wooden Sound Box */}
        <rect x="34" y="156" width="420" height="60" rx="5" fill="#452c1a" stroke="#92400e" strokeWidth="1.8" />
        {/* Resonance sound holes */}
        <circle cx="146" cy="184" r="9.5" fill="#0f172a" stroke="#78350f" strokeWidth="1.5" />
        <circle cx="338" cy="184" r="9.5" fill="#0f172a" stroke="#78350f" strokeWidth="1.5" />
        {/* Mounted metre scale strip on top face */}
        <rect x="64" y="158" width="366" height="12" rx="1.5" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
        {Array.from({ length: 13 }, (_, idx) => {
          const x = 80 + idx * 28;
          return (
            <line
              key={idx}
              x1={x}
              y1="158"
              x2={x}
              y2={idx % 2 === 0 ? 166 : 163}
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
          );
        })}

        {/* Peg anchor on left end */}
        <rect x="44" y="114" width="12" height="42" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
        <circle cx="50" cy="122" r="4" fill="#cbd5e1" />

        {/* 1. Movable Knife-Edge Bridges */}
        <HighlightGroup partKey="bridges">
          {/* Left fixed bridge */}
          <polygon
            points={`${leftBridgeX - 11},156 ${leftBridgeX},123 ${leftBridgeX + 11},156`}
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="1.5"
          />
          {/* Right movable bridge */}
          <polygon
            points={`${rightBridgeX - 11},156 ${rightBridgeX},123 ${rightBridgeX + 11},156`}
            fill="#fbbf24"
            stroke="#78350f"
            strokeWidth="1.5"
          />
          {/* Length L bracket cleanly inside lower sound-box face (zero overlap with Freq Driver) */}
          <line x1={leftBridgeX} y1="199" x2={rightBridgeX} y2="199" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="4 2" />
          <line x1={leftBridgeX} y1="194" x2={leftBridgeX} y2="204" stroke="#fbbf24" strokeWidth="1.6" />
          <line x1={rightBridgeX} y1="194" x2={rightBridgeX} y2="204" stroke="#fbbf24" strokeWidth="1.6" />
          <rect
            x={Math.max(158, (leftBridgeX + rightBridgeX) / 2 - 76)}
            y="224"
            width="152"
            height="22"
            rx="5"
            fill="#0f172a"
            stroke="#f59e0b"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <text
            x={Math.max(234, (leftBridgeX + rightBridgeX) / 2)}
            y="239"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Length L = {lengthCm.toFixed(1)} cm
          </text>
          <text x={leftBridgeX} y="102" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
            Bridge A
          </text>
          <text x={rightBridgeX} y="102" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="600">
            Bridge B
          </text>
        </HighlightGroup>

        {/* 2. Stretched String & Standing-Wave Harmonics */}
        <HighlightGroup partKey="stretchedString">
          {/* Non-vibrating end spans */}
          <line x1="50" y1={stringY} x2={leftBridgeX} y2={stringY} stroke="#cbd5e1" strokeWidth="2" />
          <line x1={rightBridgeX} y1={stringY} x2={pulleyX} y2={stringY} stroke="#cbd5e1" strokeWidth="2" />

          {/* Equilibrium dashed axis */}
          <line
            x1={leftBridgeX}
            y1={stringY}
            x2={rightBridgeX}
            y2={stringY}
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Faint envelope when vibrating */}
          {powerOn && resonance.amplitudeFactor > 0.3 && (
            <>
              <path
                d={buildHarmonicPath(leftBridgeX, rightBridgeX, stringY, harmonicN, maxAmpPx, 1)}
                fill="none"
                stroke={resonance.isResonant ? '#38bdf8' : '#94a3b8'}
                strokeWidth="1.2"
                opacity="0.34"
              />
              <path
                d={buildHarmonicPath(leftBridgeX, rightBridgeX, stringY, harmonicN, maxAmpPx, -1)}
                fill="none"
                stroke={resonance.isResonant ? '#38bdf8' : '#94a3b8'}
                strokeWidth="1.2"
                opacity="0.34"
              />
            </>
          )}

          {/* Animated standing-wave string */}
          <path
            ref={waveUpperRef}
            d={`M ${leftBridgeX} ${stringY} L ${rightBridgeX} ${stringY}`}
            fill="none"
            stroke={powerOn ? (resonance.isResonant ? '#38bdf8' : '#94a3b8') : '#e2e8f0'}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {powerOn && (
            <path
              ref={waveLowerRef}
              d={`M ${leftBridgeX} ${stringY} L ${rightBridgeX} ${stringY}`}
              fill="none"
              stroke={resonance.isResonant ? '#7dd3fc' : '#64748b'}
              strokeWidth="1.6"
              opacity="0.72"
              strokeLinecap="round"
            />
          )}

          {/* Stationary nodes */}
          {nodePositions.map((nx, idx) => (
            <circle
              key={idx}
              cx={nx}
              cy={stringY}
              r="3.4"
              fill="#f43f5e"
              stroke="#0f172a"
              strokeWidth="1"
            />
          ))}

          <text
            x={(leftBridgeX + rightBridgeX) / 2}
            y="42"
            textAnchor="middle"
            fill={powerOn && resonance.isResonant ? '#7dd3fc' : '#e2e8f0'}
            fontSize="12"
            fontWeight="600"
          >
            {powerOn
              ? resonance.isResonant
                ? `Harmonic n = ${harmonicN} · ${harmonicN} ${harmonicN === 1 ? 'Loop' : 'Loops'}, ${harmonicN + 1} Nodes`
                : `Stretched String (Tune to n = ${harmonicN})`
              : 'Stretched Sonometer String'}
          </text>
        </HighlightGroup>

        {/* 3. Plucking / Antinode Excitation Point */}
        <HighlightGroup partKey="pluckPoint">
          <line
            x1={pluckX}
            y1="66"
            x2={pluckX}
            y2="92"
            stroke="#34d399"
            strokeWidth="1.8"
          />
          <polygon
            points={`${pluckX},96 ${pluckX - 4.5},88 ${pluckX + 4.5},88`}
            fill="#34d399"
          />
          <text
            x={Math.max(96, Math.min(370, pluckX))}
            y="60"
            textAnchor="middle"
            fill="#34d399"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            Pluck / Driver (L/{2 * harmonicN})
          </text>
        </HighlightGroup>

        {/* 4. Frequency Driver Box */}
        <HighlightGroup partKey="frequencyDriver">
          <rect
            x="34"
            y="224"
            width="116"
            height="54"
            rx="6"
            fill="#111827"
            stroke={powerOn ? '#34d399' : '#64748b'}
            strokeWidth="1.6"
          />
          <circle cx="50" cy="244" r="4.5" fill={powerOn ? '#22c55e' : '#ef4444'} />
          <text x="61" y="248" fill="#e2e8f0" fontSize="11" fontWeight="600">
            Freq Driver
          </text>
          <text
            x="92"
            y="267"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#f87171'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${drivingFreqHz.toFixed(1)} Hz` : 'POWER OFF'}
          </text>
        </HighlightGroup>

        {/* 5. Pulley & Hanging Mass M */}
        <HighlightGroup partKey="hangingMass">
          {/* Pulley wheel */}
          <circle cx={pulleyX + 10} cy={stringY + 14} r="15" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.4" />
          <circle cx={pulleyX + 10} cy={stringY + 14} r="4" fill="#cbd5e1" />
          {/* Wire over pulley to mass hanger */}
          <path
            d={`M ${pulleyX} ${stringY} Q ${pulleyX + 24} ${stringY - 2} ${pulleyX + 25} ${stringY + 14} L ${pulleyX + 25} 202`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          {/* Hanger stem & slotted kg discs */}
          <rect x={pulleyX + 23} y="202" width="4" height="44" fill="#94a3b8" />
          {Array.from({ length: Math.max(1, Math.min(5, Math.round(massKg))) }, (_, idx) => (
            <rect
              key={idx}
              x={pulleyX + 8}
              y={238 - idx * 6.5}
              width="34"
              height="5.5"
              rx="1.4"
              fill={idx % 2 === 0 ? '#f59e0b' : '#d97706'}
              stroke="#fef3c7"
              strokeWidth="0.7"
            />
          ))}
          <rect x={pulleyX + 5} y="245" width="40" height="5" rx="2" fill="#cbd5e1" />
          <text
            x={pulleyX + 25}
            y="268"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            M = {massKg.toFixed(1)} kg
          </text>
          <text x={pulleyX + 12} y="96" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontWeight="600">
            Pulley
          </text>
        </HighlightGroup>

        {/* Desktop-only integrated Digital Frequency & Resonance Panel */}
        {!isPhone && (
          <g>
            <rect
              x="524"
              y="22"
              width="256"
              height="256"
              rx="12"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <text
              x="652"
              y="46"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              FREQUENCY COUNTER & RESONANCE
            </text>

            {/* Digital Frequency Box */}
            <rect
              x="546"
              y="60"
              width="212"
              height="60"
              rx="8"
              fill="#020617"
              stroke={!powerOn ? '#ef4444' : resonance.isResonant ? '#34d399' : '#475569'}
              strokeWidth="2"
            />
            <text
              x="652"
              y="92"
              textAnchor="middle"
              fill={!powerOn ? '#f87171' : '#fbbf24'}
              fontSize="22"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn ? `${drivingFreqHz.toFixed(1)} Hz` : 'DRIVER OFF'}
            </text>
            <text
              x="652"
              y="112"
              textAnchor="middle"
              fill={!powerOn ? '#94a3b8' : resonance.isResonant ? '#34d399' : '#38bdf8'}
              fontSize="11"
              fontFamily="monospace"
            >
              {!powerOn
                ? 'Switch ON to excite string'
                : resonance.isResonant
                ? `RESONANCE LOCKED (n = ${harmonicN})`
                : `Amplitude: ${resPercent}% (Tune f)`}
            </text>

            <g fontFamily="monospace" fontSize="12">
              <text x="546" y="148" fill="#94a3b8">Harmonic Mode:</text>
              <text x="758" y="148" textAnchor="end" fill="#7dd3fc" fontWeight="700">
                n = {harmonicN} ({harmonicN} {harmonicN === 1 ? 'loop' : 'loops'})
              </text>

              <text x="546" y="174" fill="#94a3b8">Length L:</text>
              <text x="758" y="174" textAnchor="end" fill="#fde68a" fontWeight="700">
                {lengthCm.toFixed(1)} cm ({(lengthCm / 100).toFixed(3)} m)
              </text>

              <text x="546" y="200" fill="#94a3b8">Hanging Mass M:</text>
              <text x="758" y="200" textAnchor="end" fill="#e2e8f0">
                {massKg.toFixed(1)} kg
              </text>

              <text x="546" y="226" fill="#94a3b8">Tension T = M g:</text>
              <text x="758" y="226" textAnchor="end" fill="#34d399" fontWeight="700">
                {tensionN.toFixed(2)} N
              </text>

              <text x="546" y="252" fill="#94a3b8">Pluck Antinode:</text>
              <text x="758" y="252" textAnchor="end" fill="#cbd5e1">
                {resonance.pluckPointCm.toFixed(1)} cm from A
              </text>
            </g>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
