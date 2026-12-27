import React, { useMemo } from 'react';
import {
  MICHELSON_D_MAX_UM,
  MICHELSON_SOURCES,
  MichelsonLiveState,
} from '../utils/michelsonInterferometer';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface MichelsonInterferometerSvgProps {
  live: MichelsonLiveState;
}

const RING_SAMPLES = 44;

export const MichelsonInterferometerSvg: React.FC<MichelsonInterferometerSvgProps> = ({
  live,
}) => {
  const isPhone = useIsPhone();
  const sourceSpec = MICHELSON_SOURCES[live.sourceId];

  // Optical centre at beam splitter (218, 126)
  const bsX = 218;
  const bsY = 126;

  // Movable Mirror M1 moves smoothly upward as displacement d increases (0..50 um -> 0..22 px)
  const mirrorShiftPx = (live.displacementUm / MICHELSON_D_MAX_UM) * 20;
  const m1Y = 58 - mirrorShiftPx;

  // Fixed Mirror M2 on right arm
  const m2X = 336;

  // Circular Haidinger fringe viewport on right of optics (still inside 510 width!)
  const ringCx = 430;
  const ringCy = 148;
  const ringMaxR = 58;

  // Sample concentric radial Haidinger rings: I(r) = cos^2(pi * (exactFringeShift - k * r^2))
  const rings = useMemo(() => {
    const arr: Array<{ r: number; opacity: number }> = [];
    for (let i = RING_SAMPLES; i >= 1; i--) {
      const frac = i / RING_SAMPLES;
      const r = frac * ringMaxR;
      const phase = live.exactFringeShift - 4.5 * frac * frac;
      const intensity = live.powerOn ? Math.pow(Math.cos(Math.PI * phase), 2) : 0;
      arr.push({ r, opacity: intensity * 0.92 });
    }
    return arr;
  }, [live.powerOn, live.exactFringeShift]);

  const statusText = !live.powerOn
    ? 'SOURCE OFF'
    : live.isFringeAligned
    ? `FRINGE N = ${live.nearestFringeN}`
    : 'FINE-TUNE M₁';

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : live.isFringeAligned
    ? 'emerald'
    : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="MICHELSON INTERFEROMETER READOUT"
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON the monochromatic light source first.'
          : live.isFringeAligned
          ? `Bright fringe centred on reference mark after N = ${live.nearestFringeN} fringes (d = ${live.displacementUm.toFixed(2)} μm). Ready to record.`
          : 'Advance movable mirror M₁ (N ≥ 10) until a bright ring sits cleanly on the crosswire.'
      }
      hintHighlight={live.powerOn && live.isFringeAligned}
      items={[
        {
          label: 'Mirror Travel d',
          value: `${live.displacementUm.toFixed(2)} μm`,
          tone: 'sky',
        },
        {
          label: 'Fringes Counted N',
          value: live.powerOn ? `${live.nearestFringeN}` : '—',
          tone: live.isFringeAligned ? 'emerald' : 'amber',
        },
        {
          label: 'Centre I / I₀',
          value: live.powerOn ? `${(live.centralIntensity * 100).toFixed(0)}%` : '—',
          tone: live.isFringeAligned ? 'emerald' : 'slate',
        },
        {
          label: 'Micrometer Zero',
          value: '0.00 μm',
          tone: 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Michelson Interferometer Optical Layout & Haidinger Fringes"
      testIdPrefix="mi"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Michelson interferometer with monochromatic light source, 45 degree beam splitter, compensating plate, fixed mirror M2, movable mirror M1 with micrometer screw, and circular Haidinger fringe screen"
      >
        <defs>
          <radialGradient id="mi-source-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={sourceSpec.hex} stopOpacity="0.95" />
            <stop offset="100%" stopColor={sourceSpec.glowHex} stopOpacity="0" />
          </radialGradient>
          <clipPath id="mi-fringe-clip">
            <circle cx={ringCx} cy={ringCy} r={ringMaxR} />
          </clipPath>
        </defs>

        {/* Background */}
        <rect
          x="0"
          y="0"
          width={isPhone ? 510 : 800}
          height={isPhone ? 278 : 284}
          rx="12"
          fill="#0b1120"
        />

        {/* Optical Rays (visible when light source is ON) */}
        {live.powerOn && (
          <g>
            {/* Incident beam: Source -> Beam Splitter */}
            <line
              x1="78"
              y1={bsY}
              x2={bsX}
              y2={bsY}
              stroke={sourceSpec.hex}
              strokeWidth="4"
              opacity="0.3"
            />
            <line
              x1="78"
              y1={bsY}
              x2={bsX}
              y2={bsY}
              stroke={sourceSpec.hex}
              strokeWidth="1.8"
              opacity="0.9"
            />
            {/* Arm 1: Beam Splitter <-> Movable Mirror M1 */}
            <line
              x1={bsX}
              y1={bsY}
              x2={bsX}
              y2={m1Y + 7}
              stroke={sourceSpec.hex}
              strokeWidth="3.5"
              opacity="0.28"
            />
            <line
              x1={bsX - 2}
              y1={bsY}
              x2={bsX - 2}
              y2={m1Y + 7}
              stroke={sourceSpec.hex}
              strokeWidth="1.4"
              opacity="0.85"
            />
            <line
              x1={bsX + 2}
              y1={m1Y + 7}
              x2={bsX + 2}
              y2={bsY}
              stroke={sourceSpec.hex}
              strokeWidth="1.4"
              strokeDasharray="3 2"
              opacity="0.75"
            />
            {/* Arm 2: Beam Splitter <-> Compensating Plate <-> Fixed Mirror M2 */}
            <line
              x1={bsX}
              y1={bsY}
              x2={m2X - 4}
              y2={bsY}
              stroke={sourceSpec.hex}
              strokeWidth="3.5"
              opacity="0.28"
            />
            <line
              x1={bsX}
              y1={bsY - 2}
              x2={m2X - 4}
              y2={bsY - 2}
              stroke={sourceSpec.hex}
              strokeWidth="1.4"
              opacity="0.85"
            />
            <line
              x1={m2X - 4}
              y1={bsY + 2}
              x2={bsX}
              y2={bsY + 2}
              stroke={sourceSpec.hex}
              strokeWidth="1.4"
              strokeDasharray="3 2"
              opacity="0.75"
            />
            {/* Recombined beam: Beam Splitter -> Detector / Viewing Screen */}
            <line
              x1={bsX}
              y1={bsY}
              x2={bsX}
              y2="232"
              stroke={sourceSpec.hex}
              strokeWidth="4.5"
              opacity="0.32"
            />
            <line
              x1={bsX}
              y1={bsY}
              x2={bsX}
              y2="232"
              stroke={sourceSpec.hex}
              strokeWidth="1.8"
              opacity="0.92"
            />
          </g>
        )}

        {/* Monochromatic Light Source */}
        <HighlightGroup partKey="lightSource">
          <rect
            x="22"
            y={bsY - 20}
            width="54"
            height="40"
            rx="6"
            fill="#111827"
            stroke={live.powerOn ? sourceSpec.hex : '#475569'}
            strokeWidth="1.7"
          />
          {live.powerOn && (
            <circle cx="62" cy={bsY} r="13" fill="url(#mi-source-glow)" />
          )}
          <circle
            cx="62"
            cy={bsY}
            r="5.5"
            fill={live.powerOn ? sourceSpec.hex : '#1e293b'}
            stroke="#64748b"
            strokeWidth="1"
          />
          <text
            x="49"
            y={bsY - 30}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Light Source
          </text>
          <text
            x="49"
            y={bsY + 34}
            textAnchor="middle"
            fill={live.powerOn ? sourceSpec.hex : '#64748b'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* 45° Beam Splitter (BS) & Compensating Plate (CP) */}
        <HighlightGroup partKey="beamSplitter">
          {/* Half-silvered beam splitter at 45 deg */}
          <g transform={`translate(${bsX}, ${bsY}) rotate(-45)`}>
            <rect
              x="-24"
              y="-3.5"
              width="48"
              height="7"
              rx="1.5"
              fill="#38bdf8"
              fillOpacity="0.28"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <line x1="-22" y1="0" x2="22" y2="0" stroke="#e0f2fe" strokeWidth="1" />
          </g>
          {/* Compensating plate parallel to BS */}
          <g transform={`translate(${bsX + 46}, ${bsY}) rotate(-45)`}>
            <rect
              x="-20"
              y="-2.8"
              width="40"
              height="5.6"
              rx="1"
              fill="#94a3b8"
              fillOpacity="0.22"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
          </g>
          <text
            x={bsX - 30}
            y={bsY + 34}
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            BS (45°)
          </text>
          <text
            x={bsX + 52}
            y={bsY + 34}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            CP
          </text>
        </HighlightGroup>

        {/* Movable Mirror M1 & Precision Micrometer Screw */}
        <HighlightGroup partKey="movableMirror">
          {/* Guide rail */}
          <rect
            x={bsX - 36}
            y="18"
            width="4"
            height="48"
            rx="1.5"
            fill="#334155"
          />
          <rect
            x={bsX + 32}
            y="18"
            width="4"
            height="48"
            rx="1.5"
            fill="#334155"
          />
          {/* Micrometer spindle shaft */}
          <rect
            x={bsX - 3}
            y="12"
            width="6"
            height={Math.max(8, m1Y - 12)}
            fill="#64748b"
          />
          {/* Micrometer drum at top */}
          <rect
            x={bsX - 16}
            y="6"
            width="32"
            height="10"
            rx="2"
            fill="#1e293b"
            stroke="#fbbf24"
            strokeWidth="1.2"
          />
          {/* Movable front-silvered mirror plate M1 */}
          <rect
            x={bsX - 28}
            y={m1Y}
            width="56"
            height="7"
            rx="1.5"
            fill="#cbd5e1"
            stroke="#fbbf24"
            strokeWidth="1.4"
          />
          <line
            x1={bsX - 26}
            y1={m1Y + 7}
            x2={bsX + 26}
            y2={m1Y + 7}
            stroke="#38bdf8"
            strokeWidth="1.6"
          />
          <text
            x="114"
            y="26"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Movable Mirror M₁
          </text>
          <text
            x="114"
            y="40"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            d = {live.displacementUm.toFixed(2)} μm
          </text>
        </HighlightGroup>

        {/* Fixed Mirror M2 */}
        <HighlightGroup partKey="fixedMirror">
          <rect
            x={m2X}
            y={bsY - 28}
            width="8"
            height="56"
            rx="1.5"
            fill="#cbd5e1"
            stroke="#94a3b8"
            strokeWidth="1.4"
          />
          <line
            x1={m2X}
            y1={bsY - 26}
            x2={m2X}
            y2={bsY + 26}
            stroke="#38bdf8"
            strokeWidth="1.6"
          />
          {/* Rear tilt adjustment screws */}
          <line x1={m2X + 8} y1={bsY - 14} x2={m2X + 16} y2={bsY - 14} stroke="#64748b" strokeWidth="2.2" />
          <line x1={m2X + 8} y1={bsY + 14} x2={m2X + 16} y2={bsY + 14} stroke="#64748b" strokeWidth="2.2" />
          <text
            x={m2X + 4}
            y={bsY - 36}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Fixed M₂
          </text>
        </HighlightGroup>

        {/* Detector / Viewing Eyepiece & Live Circular Haidinger Fringes */}
        <HighlightGroup partKey="viewingScreen">
          {/* Detector bar below BS */}
          <rect
            x={bsX - 28}
            y="234"
            width="56"
            height="12"
            rx="3"
            fill="#111827"
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          <text
            x={bsX}
            y="262"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Viewing Eyepiece / Screen
          </text>

          {/* Dashed leader arrow connecting detector to enlarged Haidinger fringe viewport */}
          <path
            d={`M ${bsX + 28} 240 L ${ringCx} 240 L ${ringCx} ${ringCy + ringMaxR + 6}`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* Circular Haidinger Fringes Viewport */}
          <text
            x={ringCx}
            y="72"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            CIRCULAR FRINGES
          </text>
          <text
            x={ringCx}
            y="84"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#64748b'}
            fontSize="9.5"
            fontFamily="monospace"
          >
            {live.powerOn ? `Counted N = ${live.nearestFringeN}` : 'Lamp OFF'}
          </text>

          <circle
            cx={ringCx}
            cy={ringCy}
            r={ringMaxR}
            fill="#020617"
            stroke={live.powerOn && live.isFringeAligned ? '#10b981' : '#334155'}
            strokeWidth="1.8"
          />

          <g clipPath="url(#mi-fringe-clip)">
            {live.powerOn &&
              rings.map((ring, idx) => (
                <circle
                  key={`hr-${idx}`}
                  cx={ringCx}
                  cy={ringCy}
                  r={Math.max(0.8, ring.r - ringMaxR / (2 * RING_SAMPLES))}
                  fill="none"
                  stroke={sourceSpec.hex}
                  strokeWidth={ringMaxR / RING_SAMPLES + 0.45}
                  strokeOpacity={ring.opacity}
                />
              ))}
          </g>

          {/* Reference Crosswire over fringe bullseye */}
          <line
            x1={ringCx - ringMaxR + 4}
            y1={ringCy}
            x2={ringCx + ringMaxR - 4}
            y2={ringCy}
            stroke="#38bdf8"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.85"
          />
          <line
            x1={ringCx}
            y1={ringCy - ringMaxR + 4}
            x2={ringCx}
            y2={ringCy + ringMaxR - 4}
            stroke="#38bdf8"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.85"
          />
          <circle cx={ringCx} cy={ringCy} r="2.2" fill="#ffffff" opacity="0.9" />

          <text
            x={ringCx}
            y={ringCy + ringMaxR + 16}
            textAnchor="middle"
            fill={live.isFringeAligned ? '#34d399' : '#94a3b8'}
            fontSize="9"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!live.powerOn
              ? 'Switch ON source'
              : live.isFringeAligned
              ? 'Bright Fringe on Mark'
              : 'Align Bright Ring'}
          </text>
        </HighlightGroup>

        {/* ========== DESKTOP RIGHT-HAND READOUT PANEL ========== */}
        {!isPhone && (
          <g>
            <rect
              x="524"
              y="16"
              width="258"
              height="252"
              rx="10"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.4"
            />
            <text
              x="653"
              y="38"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="1"
            >
              INTERFEROMETER READOUT
            </text>

            <rect
              x="540"
              y="48"
              width="226"
              height="44"
              rx="7"
              fill={
                !live.powerOn
                  ? '#1f1220'
                  : live.isFringeAligned
                  ? '#062c24'
                  : '#1e1b10'
              }
              stroke={
                !live.powerOn
                  ? '#f43f5e'
                  : live.isFringeAligned
                  ? '#10b981'
                  : '#f59e0b'
              }
              strokeWidth="1.3"
            />
            <text
              x="653"
              y="68"
              textAnchor="middle"
              fill={
                !live.powerOn
                  ? '#fda4af'
                  : live.isFringeAligned
                  ? '#34d399'
                  : '#fcd34d'
              }
              fontSize="12.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {statusText}
            </text>
            <text
              x="653"
              y="84"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              {live.powerOn
                ? live.isFringeAligned
                  ? 'Bright fringe centred · Ready'
                  : 'Advance M₁ onto bright ring'
                : 'Switch ON source below'}
            </text>

            {[
              {
                label: 'Mirror Travel d:',
                value: `${live.displacementUm.toFixed(2)} μm`,
                color: '#38bdf8',
              },
              {
                label: 'Fringes Counted N:',
                value: live.powerOn ? `${live.nearestFringeN}` : '—',
                color: live.isFringeAligned ? '#34d399' : '#fbbf24',
              },
              {
                label: 'Centre Intensity:',
                value: live.powerOn ? `${(live.centralIntensity * 100).toFixed(0)}%` : '—',
                color: '#e2e8f0',
              },
              {
                label: 'Path Change 2d:',
                value: `${(2 * live.displacementUm).toFixed(2)} μm`,
                color: '#fbbf24',
              },
              {
                label: 'Screw Drive:',
                value: 'Forward (1-way)',
                color: '#94a3b8',
              },
            ].map((row, idx) => (
              <g key={row.label} transform={`translate(0, ${116 + idx * 28})`}>
                <text
                  x="544"
                  y="0"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {row.label}
                </text>
                <text
                  x="762"
                  y="0"
                  textAnchor="end"
                  fill={row.color}
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {row.value}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
