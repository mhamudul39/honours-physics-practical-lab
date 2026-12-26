import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  YOUNGS_CENTRAL_ZERO_MM,
  YOUNGS_LIGHT_SOURCES,
  YOUNGS_MAX_SCREEN_DIST_CM,
  YOUNGS_MIN_SCREEN_DIST_CM,
  YoungsLiveState,
  computeInterferenceIntensity,
} from '../utils/youngsDoubleSlit';

interface YoungsDoubleSlitSvgProps {
  live: YoungsLiveState;
}

const FRINGE_SAMPLES = 92;
const VIEWPORT_X = 24;
const VIEWPORT_Y = 172;
const VIEWPORT_W = 462;
const VIEWPORT_H = 74;
/** Eyepiece field of view spans ±3.6 mm around the current micrometer cross-wire reading */
const FOV_HALF_MM = 3.6;

export const YoungsDoubleSlitSvg: React.FC<YoungsDoubleSlitSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const sourceSpec = YOUNGS_LIGHT_SOURCES[live.sourceId];

  // Map slit-to-eyepiece distance D (60..150 cm) onto bench x coordinate (346..462)
  const distNorm =
    (live.screenDistCm - YOUNGS_MIN_SCREEN_DIST_CM) /
    (YOUNGS_MAX_SCREEN_DIST_CM - YOUNGS_MIN_SCREEN_DIST_CM || 1);
  const clampedDistNorm = Math.max(0, Math.min(1, distNorm));
  const doubleSlitX = 204;
  const eyepieceX = 346 + clampedDistNorm * 116;
  const midBenchX = (doubleSlitX + eyepieceX) / 2;

  const orderSign = live.nearestOrder > 0 ? `+${live.nearestOrder}` : `${live.nearestOrder}`;
  const intensityPct = Math.round(live.intensityAtCrosswire * 100);

  // Compute integer bright fringe markers visible inside the current eyepiece viewport
  const visibleOrders: { order: number; px: number }[] = [];
  if (live.powerOn && live.trueBetaMm > 0) {
    const minVisibleMm = live.micrometerMm - FOV_HALF_MM + 0.15;
    const maxVisibleMm = live.micrometerMm + FOV_HALF_MM - 0.15;
    const minOrder = Math.ceil((minVisibleMm - YOUNGS_CENTRAL_ZERO_MM) / live.trueBetaMm);
    const maxOrder = Math.floor((maxVisibleMm - YOUNGS_CENTRAL_ZERO_MM) / live.trueBetaMm);
    for (let n = minOrder; n <= maxOrder; n++) {
      if (Math.abs(n) > 8) continue;
      const posMm = YOUNGS_CENTRAL_ZERO_MM + n * live.trueBetaMm;
      const px = VIEWPORT_X + ((posMm - (live.micrometerMm - FOV_HALF_MM)) / (2 * FOV_HALF_MM)) * VIEWPORT_W;
      if (px >= VIEWPORT_X + 14 && px <= VIEWPORT_X + VIEWPORT_W - 14) {
        visibleOrders.push({ order: n, px });
      }
    }
  }

  const badgeTone: 'emerald' | 'amber' | 'rose' = !live.powerOn
    ? 'rose'
    : live.isCenteredOnBrightFringe
    ? 'emerald'
    : 'amber';

  const statusText = !live.powerOn
    ? 'POWER OFF'
    : live.isCenteredOnBrightFringe
    ? `BRIGHT n = ${orderSign}`
    : 'ALIGN CROSS-WIRE';

  const mobilePanel = (
    <MobileReadoutPanel
      title="INTERFERENCE EYEPIECE READOUT"
      status={{ text: statusText, tone: badgeTone }}
      note={
        !live.powerOn
          ? 'Switch ON the monochromatic light source first.'
          : live.isCenteredOnBrightFringe
          ? `Cross-wire centered on bright fringe n = ${orderSign} at x = ${live.micrometerMm.toFixed(2)} mm. Ready to record.`
          : 'Turn the micrometer screw until the vertical cross-wire aligns with a bright fringe center.'
      }
      hintHighlight={live.powerOn && live.isCenteredOnBrightFringe}
      items={[
        {
          label: 'Micrometer x',
          value: live.powerOn ? `${live.micrometerMm.toFixed(2)} mm` : 'OFF',
          tone: live.powerOn ? 'emerald' : 'rose',
        },
        {
          label: 'Fringe Order',
          value: !live.powerOn
            ? '—'
            : live.isCenteredOnBrightFringe
            ? `n = ${orderSign}`
            : 'Off Peak',
          tone: live.isCenteredOnBrightFringe ? 'emerald' : 'amber',
        },
        {
          label: 'Slit Sep. d',
          value: `${live.slitSepMm.toFixed(2)} mm`,
          tone: 'amber',
        },
        {
          label: 'Screen Dist D',
          value: `${live.screenDistCm.toFixed(1)} cm`,
          tone: 'sky',
        },
        {
          label: 'Light Source',
          value: sourceSpec.shortLabel,
          tone: 'slate',
        },
        {
          label: 'Cross-Wire I',
          value: live.powerOn ? `${intensityPct}%` : 'OFF',
          tone: live.isCenteredOnBrightFringe ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const stripW = VIEWPORT_W / FRINGE_SAMPLES;

  return (
    <ApparatusDiagramFrame
      title="Young's Double Slit Optical Bench & Eyepiece"
      testIdPrefix="yds"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 288' : '0 0 800 296'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Young's double slit apparatus showing monochromatic source, single slit, double slit, optical bench, and live interference fringes in micrometer eyepiece"
      >
        <defs>
          <clipPath id="yds-eyepiece-clip">
            <rect
              x={VIEWPORT_X}
              y={VIEWPORT_Y}
              width={VIEWPORT_W}
              height={VIEWPORT_H}
              rx="6"
            />
          </clipPath>
        </defs>

        {/* Background */}
        <rect
          x="0"
          y="0"
          width={isPhone ? 510 : 800}
          height={isPhone ? 288 : 296}
          rx="10"
          fill="#0b1120"
        />

        {/* ========== TOP HALF: OPTICAL BENCH SIDE VIEW ========== */}

        {/* Coherent light cone when lamp is ON */}
        {live.powerOn && (
          <g aria-hidden="true">
            {/* Lamp to single slit cone */}
            <polygon
              points={`64,62 112,52 112,84 64,74`}
              fill={sourceSpec.colorHex}
              opacity="0.22"
            />
            {/* Single slit to double slit wavefront fan */}
            <polygon
              points={`116,65 ${doubleSlitX - 2},46 ${doubleSlitX - 2},90 116,71`}
              fill={sourceSpec.colorHex}
              opacity="0.16"
            />
            {[20, 40, 62].map((r) => (
              <path
                key={`sw-${r}`}
                d={`M ${(116 + r * 0.85).toFixed(1)} ${(68 - r * 0.32).toFixed(1)} Q ${(116 + r + 5).toFixed(1)} 68 ${(116 + r * 0.85).toFixed(1)} ${(68 + r * 0.32).toFixed(1)}`}
                fill="none"
                stroke={sourceSpec.colorHex}
                strokeWidth="1.4"
                opacity="0.55"
              />
            ))}
            {/* Overlapping double-slit interference region toward eyepiece */}
            <polygon
              points={`${doubleSlitX + 3},54 ${eyepieceX - 8},38 ${eyepieceX - 8},98 ${doubleSlitX + 3},82`}
              fill={sourceSpec.colorHex}
              opacity="0.12"
            />
            {/* Upper S1 & lower S2 overlapping arcs */}
            {[24, 48, 72, 96, 120].map((r) => {
              if (doubleSlitX + r > eyepieceX - 12) return null;
              const spread = Math.min(24, 8 + r * 0.16);
              return (
                <g key={`dw-${r}`} opacity="0.45">
                  <path
                    d={`M ${(doubleSlitX + r * 0.9).toFixed(1)} ${(60 - spread).toFixed(1)} Q ${(doubleSlitX + r + 5).toFixed(1)} 60 ${(doubleSlitX + r * 0.9).toFixed(1)} ${(60 + spread).toFixed(1)}`}
                    fill="none"
                    stroke={sourceSpec.colorHex}
                    strokeWidth="1.2"
                  />
                  <path
                    d={`M ${(doubleSlitX + r * 0.9).toFixed(1)} ${(76 - spread).toFixed(1)} Q ${(doubleSlitX + r + 5).toFixed(1)} 76 ${(doubleSlitX + r * 0.9).toFixed(1)} ${(76 + spread).toFixed(1)}`}
                    fill="none"
                    stroke={sourceSpec.colorHex}
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* Optical Bench Rail & Distance D Scale */}
        <HighlightGroup partKey="opticalBench">
          {/* Bench feet */}
          <rect x="28" y="132" width="16" height="14" rx="2" fill="#334155" />
          <rect x="466" y="132" width="16" height="14" rx="2" fill="#334155" />
          {/* Main rail */}
          <rect
            x="16"
            y="116"
            width="478"
            height="18"
            rx="4"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.4"
          />
          {/* Bench ticks */}
          {Array.from({ length: 15 }, (_, i) => {
            const tx = 36 + i * 31;
            return (
              <line
                key={`bt-${i}`}
                x1={tx}
                y1="116"
                x2={tx}
                y2={i % 2 === 0 ? 125 : 121}
                stroke="#64748b"
                strokeWidth="1.1"
              />
            );
          })}
          {/* Distance D dimension arrow between Double Slit and Eyepiece */}
          <line
            x1={doubleSlitX + 4}
            y1="106"
            x2={eyepieceX - 4}
            y2="106"
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          <polygon
            points={`${doubleSlitX + 2},106 ${doubleSlitX + 9},103 ${doubleSlitX + 9},109`}
            fill="#38bdf8"
          />
          <polygon
            points={`${eyepieceX - 2},106 ${eyepieceX - 9},103 ${eyepieceX - 9},109`}
            fill="#38bdf8"
          />
          <rect
            x={midBenchX - 42}
            y="95"
            width="84"
            height="16"
            rx="4"
            fill="#0b1120"
            stroke="#0284c7"
            strokeWidth="0.9"
          />
          <text
            x={midBenchX}
            y="106.5"
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            D = {live.screenDistCm.toFixed(0)} cm
          </text>
        </HighlightGroup>

        {/* Monochromatic Light Source */}
        <HighlightGroup partKey="lightSource">
          <rect
            x="22"
            y="44"
            width="42"
            height="48"
            rx="6"
            fill="#111827"
            stroke={live.powerOn ? sourceSpec.colorHex : '#475569'}
            strokeWidth="1.8"
          />
          {/* Lamp emitter window */}
          <rect
            x="58"
            y="56"
            width="8"
            height="24"
            rx="2"
            fill={live.powerOn ? sourceSpec.colorHex : '#334155'}
          />
          <circle
            cx="41"
            cy="68"
            r="9"
            fill={live.powerOn ? sourceSpec.colorHex : '#1e293b'}
            opacity={live.powerOn ? '0.9' : '1'}
            stroke="#475569"
            strokeWidth="1.2"
          />
          {/* Upright post */}
          <rect x="39" y="92" width="6" height="24" fill="#475569" />
          <text
            x="43"
            y="22"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Source
          </text>
          <text
            x="43"
            y="34"
            textAnchor="middle"
            fill={live.powerOn ? sourceSpec.colorHex : '#f87171'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* Narrow Single Slit S */}
        <HighlightGroup partKey="singleSlit">
          {/* Upper & lower opaque plates */}
          <rect x="111" y="42" width="6" height="22" rx="1" fill="#64748b" />
          <rect x="111" y="72" width="6" height="22" rx="1" fill="#64748b" />
          {/* Slit glow */}
          <rect
            x="112"
            y="64"
            width="4"
            height="8"
            fill={live.powerOn ? sourceSpec.colorHex : '#0f172a'}
          />
          <rect x="112" y="94" width="4" height="22" fill="#475569" />
          <text
            x="114"
            y="22"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Single Slit
          </text>
          <text
            x="114"
            y="34"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            S
          </text>
        </HighlightGroup>

        {/* Double Slit S1, S2 */}
        <HighlightGroup partKey="doubleSlit">
          {/* Top, middle, bottom plates creating S1 & S2 */}
          <rect x={doubleSlitX - 3} y="42" width="6" height="15" rx="1" fill="#94a3b8" />
          <rect x={doubleSlitX - 3} y="63" width="6" height="10" rx="1" fill="#94a3b8" />
          <rect x={doubleSlitX - 3} y="79" width="6" height="15" rx="1" fill="#94a3b8" />
          {/* Two coherent slit apertures */}
          <rect
            x={doubleSlitX - 2}
            y="57"
            width="4"
            height="6"
            fill={live.powerOn ? sourceSpec.colorHex : '#0f172a'}
          />
          <rect
            x={doubleSlitX - 2}
            y="73"
            width="4"
            height="6"
            fill={live.powerOn ? sourceSpec.colorHex : '#0f172a'}
          />
          <rect x={doubleSlitX - 2} y="94" width="4" height="22" fill="#475569" />
          <text
            x={doubleSlitX}
            y="22"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Double Slit
          </text>
          <text
            x={doubleSlitX}
            y="34"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            d = {live.slitSepMm.toFixed(2)} mm
          </text>
        </HighlightGroup>

        {/* Travelling Microscope Eyepiece / Screen */}
        <HighlightGroup partKey="eyepiece">
          {/* Screen / focal plane plate */}
          <rect
            x={eyepieceX - 7}
            y="40"
            width="10"
            height="56"
            rx="2"
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          {/* Eyepiece barrel */}
          <rect
            x={eyepieceX + 3}
            y="56"
            width="24"
            height="24"
            rx="3"
            fill="#111827"
            stroke="#64748b"
            strokeWidth="1.4"
          />
          {/* Micrometer drum knob */}
          <rect
            x={eyepieceX + 9}
            y="47"
            width="12"
            height="9"
            rx="2"
            fill="#334155"
            stroke="#fbbf24"
            strokeWidth="1.1"
          />
          {/* Upright post */}
          <rect x={eyepieceX - 4} y="96" width="6" height="20" fill="#475569" />
          <text
            x={eyepieceX + 4}
            y="22"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Eyepiece
          </text>
          <text
            x={eyepieceX + 4}
            y="34"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            Micrometer
          </text>
        </HighlightGroup>

        {/* ========== BOTTOM HALF: LIVE EYEPIECE FRINGE RETICLE ========== */}
        <text
          x="255"
          y="163"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          {live.powerOn
            ? `EYEPIECE VIEW · MICROMETER x = ${live.micrometerMm.toFixed(2)} mm`
            : 'EYEPIECE VIEW · LIGHT SOURCE POWER OFF'}
        </text>

        {/* Eyepiece viewport frame */}
        <rect
          x={VIEWPORT_X}
          y={VIEWPORT_Y}
          width={VIEWPORT_W}
          height={VIEWPORT_H}
          rx="6"
          fill="#020617"
          stroke={
            !live.powerOn
              ? '#334155'
              : live.isCenteredOnBrightFringe
              ? '#34d399'
              : '#475569'
          }
          strokeWidth="1.8"
        />

        {/* Interference fringe pattern clipped cleanly inside eyepiece viewport */}
        <g clipPath="url(#yds-eyepiece-clip)">
          {live.powerOn ? (
            <>
              {Array.from({ length: FRINGE_SAMPLES }, (_, idx) => {
                const frac = (idx + 0.5) / FRINGE_SAMPLES;
                const sampleMm = live.micrometerMm - FOV_HALF_MM + frac * (2 * FOV_HALF_MM);
                const intensity = computeInterferenceIntensity(sampleMm, live.trueBetaMm);
                if (intensity < 0.02) return null;
                return (
                  <rect
                    key={`fs-${idx}`}
                    x={VIEWPORT_X + idx * stripW}
                    y={VIEWPORT_Y}
                    width={stripW + 0.6}
                    height={VIEWPORT_H}
                    fill={sourceSpec.colorHex}
                    opacity={(intensity * 0.92).toFixed(3)}
                  />
                );
              })}

              {/* Subtle fringe order labels near bottom of eyepiece reticle */}
              {visibleOrders.map(({ order, px }) => (
                <g key={`ord-${order}`}>
                  <line
                    x1={px}
                    y1={VIEWPORT_Y + VIEWPORT_H - 14}
                    x2={px}
                    y2={VIEWPORT_Y + VIEWPORT_H}
                    stroke="#020617"
                    strokeWidth="2.2"
                    opacity="0.7"
                  />
                  <rect
                    x={px - 11}
                    y={VIEWPORT_Y + VIEWPORT_H - 16}
                    width="22"
                    height="13"
                    rx="3"
                    fill="#020617"
                    opacity="0.78"
                  />
                  <text
                    x={px}
                    y={VIEWPORT_Y + VIEWPORT_H - 6.5}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {order > 0 ? `+${order}` : `${order}`}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <text
              x="255"
              y={VIEWPORT_Y + VIEWPORT_H / 2 + 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              DARK FIELD — SWITCH ON LIGHT SOURCE
            </text>
          )}

          {/* Stationary Eyepiece Vertical Cross-Wire at Exact Center (x = 255) */}
          <line
            x1="255"
            y1={VIEWPORT_Y}
            x2="255"
            y2={VIEWPORT_Y + VIEWPORT_H}
            stroke="#f43f5e"
            strokeWidth="1.6"
            strokeDasharray="4 2"
          />
          <line
            x1="241"
            y1={VIEWPORT_Y + VIEWPORT_H / 2}
            x2="269"
            y2={VIEWPORT_Y + VIEWPORT_H / 2}
            stroke="#f43f5e"
            strokeWidth="1.2"
            opacity="0.8"
          />
          <circle
            cx="255"
            cy={VIEWPORT_Y + VIEWPORT_H / 2}
            r="4"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.2"
          />
        </g>

        {/* Alignment Status Caption (centered inside 0..510 so never clips) */}
        <text
          x="255"
          y="269"
          textAnchor="middle"
          fill={
            !live.powerOn
              ? '#f87171'
              : live.isCenteredOnBrightFringe
              ? '#34d399'
              : '#fbbf24'
          }
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          {!live.powerOn
            ? 'Switch ON monochromatic source to observe interference fringes'
            : live.isCenteredOnBrightFringe
            ? `Bright Fringe Centered (Order n = ${orderSign}) · Ready to Record`
            : 'Cross-wire off bright peak — fine-tune micrometer screw'}
        </text>

        {/* ========== DESKTOP RIGHT READOUT CARD (hidden on phone) ========== */}
        {!isPhone && (
          <g>
            <rect
              x="520"
              y="14"
              width="266"
              height="268"
              rx="10"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <text
              x="653"
              y="36"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="0.8"
            >
              INTERFERENCE READOUT
            </text>

            {/* Status badge box */}
            <rect
              x="536"
              y="46"
              width="234"
              height="52"
              rx="7"
              fill="#020617"
              stroke={
                !live.powerOn
                  ? '#991b1b'
                  : live.isCenteredOnBrightFringe
                  ? '#10b981'
                  : '#f59e0b'
              }
              strokeWidth="1.5"
            />
            <text
              x="653"
              y="69"
              textAnchor="middle"
              fill={
                !live.powerOn
                  ? '#f87171'
                  : live.isCenteredOnBrightFringe
                  ? '#34d399'
                  : '#fbbf24'
              }
              fontSize="14.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {statusText}
            </text>
            <text
              x="653"
              y="88"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.5"
              fontFamily="monospace"
            >
              {live.powerOn
                ? `Cross-wire Intensity: ${intensityPct}%`
                : 'Monochromatic lamp is OFF'}
            </text>

            {/* Key-value telemetry rows (NO wavelength / fringe-width leakage!) */}
            {[
              {
                label: 'Light Source:',
                value: sourceSpec.shortLabel,
                color: sourceSpec.colorHex,
              },
              {
                label: 'Micrometer x:',
                value: live.powerOn ? `${live.micrometerMm.toFixed(2)} mm` : 'OFF',
                color: live.powerOn ? '#f8fafc' : '#f87171',
              },
              {
                label: 'Fringe Order:',
                value: !live.powerOn
                  ? '—'
                  : live.isCenteredOnBrightFringe
                  ? `n = ${orderSign}`
                  : 'Off Peak',
                color: live.isCenteredOnBrightFringe ? '#34d399' : '#fbbf24',
              },
              {
                label: 'Slit Sep. d:',
                value: `${live.slitSepMm.toFixed(2)} mm`,
                color: '#fbbf24',
              },
              {
                label: 'Screen Dist D:',
                value: `${live.screenDistCm.toFixed(1)} cm`,
                color: '#38bdf8',
              },
            ].map((row, i) => {
              const ry = 128 + i * 29;
              return (
                <g key={row.label}>
                  <text
                    x="540"
                    y={ry}
                    fill="#94a3b8"
                    fontSize="11.5"
                    fontFamily="monospace"
                  >
                    {row.label}
                  </text>
                  <text
                    x="766"
                    y={ry}
                    textAnchor="end"
                    fill={row.color}
                    fontSize="12.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {row.value}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
