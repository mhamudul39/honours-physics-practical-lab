import React, { useEffect, useRef } from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  MELDE_GRAVITY,
  MELDE_MAX_LENGTH_CM,
  MELDE_MIN_LENGTH_CM,
  MeldeMode,
  MeldeResonanceState,
} from '../utils/meldesExperiment';

interface MeldeApparatusSvgProps {
  powerOn: boolean;
  mode: MeldeMode;
  massG: number;
  lengthCm: number;
  muKgPerM: number | null;
  resonance: MeldeResonanceState;
}

function buildStandingWavePath(
  xStart: number,
  xEnd: number,
  yMid: number,
  loops: number,
  ampPx: number,
  phaseCos: number
): string {
  const steps = Math.max(48, loops * 16);
  const dx = (xEnd - xStart) / steps;
  const parts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + i * dx;
    const y = yMid + ampPx * phaseCos * Math.sin(Math.PI * loops * t);
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(' ');
}

export const MeldeApparatusSvg: React.FC<MeldeApparatusSvgProps> = ({
  powerOn,
  mode,
  massG,
  lengthCm,
  muKgPerM,
  resonance,
}) => {
  const isPhone = useIsPhone();
  const waveUpperRef = useRef<SVGPathElement | null>(null);
  const waveLowerRef = useRef<SVGPathElement | null>(null);
  const prongVibrationRef = useRef<SVGGElement | null>(null);

  // Pulley fixed at x = 444, fork shifts left/right so thread length visually matches l (30..135 cm)
  const pulleyX = 444;
  const threadY = 128;
  const frac = (lengthCm - MELDE_MIN_LENGTH_CM) / (MELDE_MAX_LENGTH_CM - MELDE_MIN_LENGTH_CM);
  const spanPx = 148 + Math.max(0, Math.min(1, frac)) * 164; // 148..312 px
  const forkTipX = pulleyX - spanPx;

  const loops = resonance.nearestLoops;
  const maxAmpPx = powerOn ? 4 + 22 * resonance.amplitudeFactor : 0;

  // Smooth 60fps standing wave & fork prong animation via direct DOM ref updates (zero React re-renders!)
  useEffect(() => {
    const updateWave = (phase: number) => {
      const c = Math.cos(phase);
      if (waveUpperRef.current) {
        waveUpperRef.current.setAttribute(
          'd',
          buildStandingWavePath(forkTipX, pulleyX, threadY, loops, maxAmpPx, c)
        );
      }
      if (waveLowerRef.current) {
        waveLowerRef.current.setAttribute(
          'd',
          buildStandingWavePath(forkTipX, pulleyX, threadY, loops, maxAmpPx, -c)
        );
      }
      if (prongVibrationRef.current) {
        if (!powerOn) {
          prongVibrationRef.current.setAttribute('transform', 'translate(0, 0)');
        } else {
          const jitter = 2.2 * Math.sin(phase * 1.8);
          const tx = mode === 'longitudinal' ? jitter : 0;
          const ty = mode === 'transverse' ? jitter : 0;
          prongVibrationRef.current.setAttribute(
            'transform',
            `translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`
          );
        }
      }
    };

    if (!powerOn) {
      updateWave(0);
      return;
    }

    let rafId = 0;
    const startMs = performance.now();
    const tick = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      // Visually comfortable oscillation frequency (~6 Hz visual wave envelope)
      updateWave(elapsedSec * 2 * Math.PI * 4.5);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [powerOn, forkTipX, pulleyX, threadY, loops, maxAmpPx, mode]);

  const tensionN = (massG / 1000) * MELDE_GRAVITY;
  const resonancePercent = powerOn ? Math.round(resonance.amplitudeFactor * 100) : 0;

  // Compute visible node markers when power is ON and near resonance
  const nodePositions =
    powerOn && resonance.isResonant
      ? Array.from({ length: loops + 1 }, (_, i) => forkTipX + (spanPx * i) / loops)
      : [];

  const mobilePanel = (
    <MobileReadoutPanel
      title="Melde Bench Live Readout"
      status={{
        text: !powerOn
          ? 'POWER OFF'
          : resonance.isResonant
          ? `SHARP: ${loops} LOOPS`
          : 'TUNE LENGTH l',
        tone: !powerOn ? 'rose' : resonance.isResonant ? 'emerald' : 'amber',
      }}
      items={[
        {
          label: 'Mode',
          value: mode === 'transverse' ? 'Transverse' : 'Longitudinal',
          tone: 'sky',
        },
        { label: 'Length l', value: `${lengthCm.toFixed(1)} cm`, tone: 'amber' },
        { label: 'Total Mass m', value: `${massG.toFixed(0)} g (${tensionN.toFixed(3)} N)`, tone: 'slate' },
        {
          label: 'Loops / Clarity',
          value: powerOn ? `p = ${loops} (${resonancePercent}%)` : '—',
          tone: resonance.isResonant ? 'emerald' : 'amber',
        },
      ]}
      note={
        !powerOn
          ? 'Switch ON Electromagnet Power to vibrate the tuning fork.'
          : resonance.isResonant
          ? `Crisp ${loops}-loop standing wave locked at l = ${lengthCm.toFixed(1)} cm. Ready to record.`
          : 'Slide vibrating length l gently until standing-wave loops peak sharply.'
      }
      hintHighlight={powerOn && resonance.isResonant}
    />
  );

  // Tight full-width phone viewBox showing ONLY the physical bench (readouts sit below in MobileReadoutPanel)
  const viewBox = isPhone ? '16 14 494 276' : '0 0 800 300';

  return (
    <ApparatusDiagramFrame
      title="Melde's Electrically Maintained Tuning Fork Apparatus"
      testIdPrefix="melde"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={viewBox}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Melde's Experiment apparatus diagram"
      >
        <rect
          x={isPhone ? 16 : 0}
          y={isPhone ? 14 : 0}
          width={isPhone ? 494 : 800}
          height={isPhone ? 276 : 300}
          fill="#0b1220"
        />

        {/* Lab bench top */}
        <rect x="24" y="186" width="446" height="16" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.6" />
        {/* Table edge drop on right for hanging pan */}
        <rect x="444" y="202" width="16" height="82" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />

        {/* 1. Horizontal Metre Scale */}
        <HighlightGroup partKey="metreScale">
          <rect x="116" y="170" width="336" height="14" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          {Array.from({ length: 13 }, (_, idx) => {
            const x = 132 + idx * 26;
            const isMajor = idx % 2 === 0;
            return (
              <g key={idx}>
                <line
                  x1={x}
                  y1="170"
                  x2={x}
                  y2={isMajor ? 179 : 175}
                  stroke="#94a3b8"
                  strokeWidth={isMajor ? 1.4 : 1}
                />
              </g>
            );
          })}
          {/* Dimension bracket showing l */}
          <line x1={forkTipX} y1="162" x2={pulleyX} y2="162" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 2" />
          <line x1={forkTipX} y1="156" x2={forkTipX} y2="168" stroke="#fbbf24" strokeWidth="1.6" />
          <line x1={pulleyX} y1="156" x2={pulleyX} y2="168" stroke="#fbbf24" strokeWidth="1.6" />
          <text
            x={(forkTipX + pulleyX) / 2}
            y="222"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            Metre Scale · l = {lengthCm.toFixed(1)} cm
          </text>
        </HighlightGroup>

        {/* 2. Electrically Maintained Tuning Fork (rotates visually for Transverse vs Longitudinal) */}
        <HighlightGroup partKey="tuningFork">
          {/* Movable wooden fork base */}
          <rect
            x={forkTipX - 96}
            y="168"
            width="92"
            height="18"
            rx="3"
            fill="#334155"
            stroke="#64748b"
            strokeWidth="1.4"
          />
          {/* Fork stem & prongs */}
          <g ref={prongVibrationRef}>
            {mode === 'transverse' ? (
              <g>
                {/* Horizontal U-fork pointing right; prongs vibrate up & down (perpendicular to thread) */}
                <rect x={forkTipX - 88} y="122" width="24" height="12" rx="2" fill="#94a3b8" />
                <path
                  d={`M ${forkTipX - 64} 112 L ${forkTipX} 112 L ${forkTipX} 119 L ${forkTipX - 54} 119 L ${forkTipX - 54} 137 L ${forkTipX} 137 L ${forkTipX} 144 L ${forkTipX - 64} 144 Z`}
                  fill="#cbd5e1"
                  stroke="#475569"
                  strokeWidth="1.3"
                />
                {/* Prong tie hook */}
                <circle cx={forkTipX} cy={threadY} r="3.5" fill="#fbbf24" />
                {/* Vertical vibration arrows */}
                {powerOn && (
                  <g stroke="#34d399" strokeWidth="1.6" fill="none">
                    <line x1={forkTipX - 6} y1="92" x2={forkTipX - 6} y2="106" />
                    <polyline points={`${forkTipX - 10},96 ${forkTipX - 6},92 ${forkTipX - 2},96`} />
                    <line x1={forkTipX - 6} y1="150" x2={forkTipX - 6} y2="162" />
                    <polyline points={`${forkTipX - 10},158 ${forkTipX - 6},162 ${forkTipX - 2},158`} />
                  </g>
                )}
              </g>
            ) : (
              <g>
                {/* Vertical U-fork; prongs vibrate left & right (parallel to thread) */}
                <rect x={forkTipX - 42} y="146" width="12" height="22" rx="2" fill="#94a3b8" />
                <path
                  d={`M ${forkTipX - 54} 96 L ${forkTipX - 46} 96 L ${forkTipX - 46} 140 L ${forkTipX - 26} 140 L ${forkTipX - 26} 96 L ${forkTipX - 18} 96 L ${forkTipX - 18} 148 L ${forkTipX - 54} 148 Z`}
                  fill="#cbd5e1"
                  stroke="#475569"
                  strokeWidth="1.3"
                />
                {/* Thread tie rod from right prong tip to forkTipX */}
                <line x1={forkTipX - 18} y1={threadY} x2={forkTipX} y2={threadY} stroke="#cbd5e1" strokeWidth="2.4" />
                <circle cx={forkTipX} cy={threadY} r="3.5" fill="#fbbf24" />
                {/* Horizontal vibration arrows */}
                {powerOn && (
                  <g stroke="#38bdf8" strokeWidth="1.6" fill="none">
                    <line x1={forkTipX - 50} y1="84" x2={forkTipX - 18} y2="84" />
                    <polyline points={`${forkTipX - 46},80 ${forkTipX - 50},84 ${forkTipX - 46},88`} />
                    <polyline points={`${forkTipX - 22},80 ${forkTipX - 18},84 ${forkTipX - 22},88`} />
                  </g>
                )}
              </g>
            )}
          </g>
          <text
            x={Math.max(72, forkTipX - 48)}
            y="40"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontWeight="600"
          >
            Tuning Fork
          </text>
          <text
            x={Math.max(72, forkTipX - 48)}
            y="55"
            textAnchor="middle"
            fill={mode === 'transverse' ? '#34d399' : '#38bdf8'}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            ({mode === 'transverse' ? 'Transverse ↕' : 'Longitudinal ↔'})
          </text>
        </HighlightGroup>

        {/* 3. Electromagnet Coil & Power Supply */}
        <HighlightGroup partKey="electromagnet">
          {/* Coil between prongs */}
          <rect
            x={forkTipX - 44}
            y="122"
            width="24"
            height="12"
            rx="2"
            fill={powerOn ? '#f59e0b' : '#475569'}
            stroke={powerOn ? '#fde68a' : '#64748b'}
            strokeWidth="1.3"
          />
          {/* DC Power Box below bench */}
          <rect
            x="32"
            y="214"
            width="104"
            height="58"
            rx="6"
            fill="#111827"
            stroke={powerOn ? '#34d399' : '#64748b'}
            strokeWidth="1.6"
          />
          <circle cx="50" cy="236" r="5" fill={powerOn ? '#22c55e' : '#ef4444'} />
          <text x="62" y="240" fill="#e2e8f0" fontSize="11" fontWeight="600">
            DC Supply
          </text>
          <text
            x="84"
            y="258"
            textAnchor="middle"
            fill={powerOn ? '#4ade80' : '#f87171'}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? 'COIL ON' : 'POWER OFF'}
          </text>
          {/* Connecting wires */}
          <path
            d={`M 84 214 L 84 196 L ${forkTipX - 32} 196 L ${forkTipX - 32} 134`}
            fill="none"
            stroke={powerOn ? '#f59e0b' : '#475569'}
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
        </HighlightGroup>

        {/* 4. Stretched Thread with Live Standing-Wave Loops */}
        <HighlightGroup partKey="thread">
          {/* Center rest axis */}
          <line
            x1={forkTipX}
            y1={threadY}
            x2={pulleyX}
            y2={threadY}
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Static faint envelope when resonant */}
          {powerOn && resonance.amplitudeFactor > 0.35 && (
            <>
              <path
                d={buildStandingWavePath(forkTipX, pulleyX, threadY, loops, maxAmpPx, 1)}
                fill="none"
                stroke={resonance.isResonant ? '#38bdf8' : '#94a3b8'}
                strokeWidth="1.2"
                opacity="0.32"
              />
              <path
                d={buildStandingWavePath(forkTipX, pulleyX, threadY, loops, maxAmpPx, -1)}
                fill="none"
                stroke={resonance.isResonant ? '#38bdf8' : '#94a3b8'}
                strokeWidth="1.2"
                opacity="0.32"
              />
            </>
          )}
          {/* Animated live thread paths */}
          <path
            ref={waveUpperRef}
            d={`M ${forkTipX} ${threadY} L ${pulleyX} ${threadY}`}
            fill="none"
            stroke={powerOn ? (resonance.isResonant ? '#38bdf8' : '#94a3b8') : '#cbd5e1'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {powerOn && (
            <path
              ref={waveLowerRef}
              d={`M ${forkTipX} ${threadY} L ${pulleyX} ${threadY}`}
              fill="none"
              stroke={resonance.isResonant ? '#7dd3fc' : '#64748b'}
              strokeWidth="1.6"
              opacity="0.7"
              strokeLinecap="round"
            />
          )}
          {/* Crisp node dots when sharp resonance achieved */}
          {nodePositions.map((nx, idx) => (
            <circle
              key={idx}
              cx={nx}
              cy={threadY}
              r="3.2"
              fill="#f43f5e"
              stroke="#0f172a"
              strokeWidth="1"
            />
          ))}
          <text
            x={(forkTipX + pulleyX) / 2}
            y="84"
            textAnchor="middle"
            fill={powerOn && resonance.isResonant ? '#7dd3fc' : '#cbd5e1'}
            fontSize="12"
            fontWeight="600"
          >
            {powerOn
              ? resonance.isResonant
                ? `Thread · ${loops} Sharp Loops`
                : 'Thread (Off Resonance)'
              : 'Uniform Thread'}
          </text>
        </HighlightGroup>

        {/* 5. Frictionless Pulley */}
        <HighlightGroup partKey="pulley">
          <rect x="440" y="148" width="12" height="38" fill="#475569" />
          <circle cx={pulleyX + 10} cy={threadY + 14} r="15" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.4" />
          <circle cx={pulleyX + 10} cy={threadY + 14} r="4" fill="#cbd5e1" />
          {/* Thread curving over pulley and descending to pan */}
          <path
            d={`M ${pulleyX} ${threadY} Q ${pulleyX + 24} ${threadY - 2} ${pulleyX + 25} ${threadY + 14} L ${pulleyX + 25} 214`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <text x={pulleyX + 12} y="102" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Pulley
          </text>
        </HighlightGroup>

        {/* 6. Scale Pan & Slotted Masses */}
        <HighlightGroup partKey="scalePan">
          {/* Pan strings */}
          <line x1={pulleyX + 25} y1="214" x2={pulleyX + 7} y2="246" stroke="#94a3b8" strokeWidth="1.4" />
          <line x1={pulleyX + 25} y1="214" x2={pulleyX + 43} y2="246" stroke="#94a3b8" strokeWidth="1.4" />
          {/* Slotted weights sitting on pan */}
          {Array.from({ length: Math.max(1, Math.min(5, Math.round(massG / 20))) }, (_, idx) => (
            <rect
              key={idx}
              x={pulleyX + 11}
              y={240 - idx * 5.5}
              width="28"
              height="4.8"
              rx="1.2"
              fill={idx % 2 === 0 ? '#f59e0b' : '#d97706'}
              stroke="#fef3c7"
              strokeWidth="0.6"
            />
          ))}
          {/* Brass pan base */}
          <path
            d={`M ${pulleyX + 3} 246 L ${pulleyX + 47} 246 L ${pulleyX + 41} 254 L ${pulleyX + 9} 254 Z`}
            fill="#cbd5e1"
            stroke="#64748b"
            strokeWidth="1.2"
          />
          <text
            x={pulleyX + 25}
            y="272"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            m = {massG.toFixed(0)} g
          </text>
        </HighlightGroup>

        {/* Desktop-only integrated Live Telemetry Panel */}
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
              MELDE BENCH STATUS
            </text>

            <rect
              x="544"
              y="60"
              width="216"
              height="40"
              rx="8"
              fill="#020617"
              stroke={!powerOn ? '#ef4444' : resonance.isResonant ? '#34d399' : '#f59e0b'}
              strokeWidth="1.8"
            />
            <text
              x="652"
              y="85"
              textAnchor="middle"
              fill={!powerOn ? '#f87171' : resonance.isResonant ? '#34d399' : '#fbbf24'}
              fontSize="13"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!powerOn
                ? 'ELECTROMAGNET OFF'
                : resonance.isResonant
                ? `SHARP RESONANCE (${loops} LOOPS)`
                : `TUNING · CLARITY ${resonancePercent}%`}
            </text>

            <g fontFamily="monospace" fontSize="12">
              <text x="546" y="130" fill="#94a3b8">Arrangement:</text>
              <text x="758" y="130" textAnchor="end" fill="#7dd3fc" fontWeight="600">
                {mode === 'transverse' ? 'Transverse' : 'Longitudinal'}
              </text>

              <text x="546" y="156" fill="#94a3b8">Total Mass m:</text>
              <text x="758" y="156" textAnchor="end" fill="#fde68a" fontWeight="700">
                {massG.toFixed(0)} g ({(massG / 1000).toFixed(3)} kg)
              </text>

              <text x="546" y="182" fill="#94a3b8">Tension T = mg:</text>
              <text x="758" y="182" textAnchor="end" fill="#e2e8f0">
                {tensionN.toFixed(3)} N
              </text>

              <text x="546" y="208" fill="#94a3b8">Thread Length l:</text>
              <text x="758" y="208" textAnchor="end" fill="#fbbf24" fontWeight="700">
                {lengthCm.toFixed(1)} cm
              </text>

              <text x="546" y="234" fill="#94a3b8">Thread Density μ:</text>
              <text x="758" y="234" textAnchor="end" fill="#cbd5e1">
                {muKgPerM !== null ? `${muKgPerM.toFixed(5)} kg/m` : 'Invalid'}
              </text>

              <text x="546" y="260" fill="#94a3b8">Visible Loops p:</text>
              <text x="758" y="260" textAnchor="end" fill="#34d399" fontWeight="700">
                {powerOn ? `${loops}` : '—'}
              </text>
            </g>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
