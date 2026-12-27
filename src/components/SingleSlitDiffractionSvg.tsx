import React, { useMemo } from 'react';
import {
  SINGLE_SLIT_SCREEN_HALF_MM,
  SINGLE_SLIT_SOURCES,
  SingleSlitLiveState,
  computeSingleSlitIntensity,
} from '../utils/singleSlitDiffraction';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface SingleSlitDiffractionSvgProps {
  live: SingleSlitLiveState;
}

const PATTERN_SAMPLES = 160;

export const SingleSlitDiffractionSvg: React.FC<SingleSlitDiffractionSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const sourceSpec = SINGLE_SLIT_SOURCES[live.sourceId];

  // Visual horizontal spacing for D (0.50..2.00 m) along the optical bench
  const slitX = 168;
  const screenX = 290 + ((live.screenDistanceM - 0.5) / 1.5) * 165;
  const beamY = 92;
  const slitGapPx = Math.max(3, Math.min(11, 3 + ((live.slitWidthMm - 0.1) / 0.5) * 8));

  // Eyepiece pattern strip coordinates
  const vpX = 24;
  const vpY = 186;
  const vpW = 462;
  const vpH = 62;
  const stripW = vpW / PATTERN_SAMPLES;

  // Sample Fraunhofer intensity across screen (-22 mm .. +22 mm)
  const samples = useMemo(() => {
    const arr: Array<{ xMm: number; intensity: number; boost: number }> = [];
    for (let i = 0; i < PATTERN_SAMPLES; i++) {
      const frac = (i + 0.5) / PATTERN_SAMPLES;
      const xMm = -SINGLE_SLIT_SCREEN_HALF_MM + frac * (2 * SINGLE_SLIT_SCREEN_HALF_MM);
      const raw = live.powerOn
        ? computeSingleSlitIntensity(xMm, live.sourceId, live.slitWidthMm, live.screenDistanceM)
        : 0;
      // Gentle gamma boost so secondary maxima (4.7%, 1.6%) remain clearly visible alongside central peak
      const boost = live.powerOn ? Math.pow(raw, 0.42) : 0;
      arr.push({ xMm, intensity: raw, boost });
    }
    return arr;
  }, [live.powerOn, live.sourceId, live.slitWidthMm, live.screenDistanceM]);

  // Intensity curve polyline overlay inside viewport
  const intensityPath = useMemo(() => {
    if (!live.powerOn) return '';
    return samples
      .map((s, i) => {
        const px = vpX + (i + 0.5) * stripW;
        const py = vpY + vpH - 4 - s.boost * (vpH - 12);
        return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');
  }, [live.powerOn, samples, stripW]);

  const posToPx = (xMm: number) =>
    vpX + ((xMm + SINGLE_SLIT_SCREEN_HALF_MM) / (2 * SINGLE_SLIT_SCREEN_HALF_MM)) * vpW;
  const crosshairPx = posToPx(live.eyepiecePosMm);

  const aligned = live.alignedMinimumOrder;
  const statusText = !live.powerOn
    ? 'SOURCE OFF'
    : aligned !== null
    ? `DARK MINIMUM m = ${aligned}`
    : 'SCAN PATTERN';

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : aligned !== null
    ? 'emerald'
    : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="SINGLE-SLIT DIFFRACTION READOUT"
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON the monochromatic light source first.'
          : aligned !== null
          ? `Crosshair aligned on dark minimum m = ${aligned} (symmetric pair ±${live.alignedXMeanMm?.toFixed(2)} mm). Ready to record.`
          : 'Move the micrometer eyepiece onto a dark minimum (I ≈ 0) to record.'
      }
      hintHighlight={live.powerOn && aligned !== null}
      items={[
        {
          label: 'Eyepiece x',
          value: `${live.eyepiecePosMm >= 0 ? '+' : ''}${live.eyepiecePosMm.toFixed(2)} mm`,
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'Relative I / I₀',
          value: live.powerOn ? `${(live.intensityAtCrosshair * 100).toFixed(1)}%` : '—',
          tone: aligned !== null ? 'emerald' : 'amber',
        },
        {
          label: 'Slit Width a',
          value: `${live.slitWidthMm.toFixed(2)} mm`,
          tone: 'amber',
        },
        {
          label: 'Screen Distance D',
          value: `${live.screenDistanceM.toFixed(2)} m`,
          tone: 'sky',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Single-Slit Fraunhofer Diffraction Bench & Eyepiece Pattern"
      testIdPrefix="ssd"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Optical bench with monochromatic source, adjustable single slit, diffraction screen, and live Fraunhofer intensity profile"
      >
        <defs>
          <radialGradient id="ssd-source-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={sourceSpec.hex} stopOpacity="0.95" />
            <stop offset="100%" stopColor={sourceSpec.glowHex} stopOpacity="0" />
          </radialGradient>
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

        {/* ========== TOP SECTION: OPTICAL BENCH ========== */}

        {/* Optical Bench Rail & Distance D Arrow */}
        <HighlightGroup partKey="opticalBench">
          <rect
            x="20"
            y="134"
            width="470"
            height="10"
            rx="3"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.2"
          />
          {Array.from({ length: 19 }, (_, i) => (
            <line
              key={`tick-${i}`}
              x1={32 + i * 24}
              y1="134"
              x2={32 + i * 24}
              y2="139"
              stroke="#64748b"
              strokeWidth="1"
            />
          ))}
          {/* Dimension line for D between slit and screen */}
          <line
            x1={slitX}
            y1="154"
            x2={screenX}
            y2="154"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <line x1={slitX} y1="149" x2={slitX} y2="159" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1={screenX} y1="149" x2={screenX} y2="159" stroke="#38bdf8" strokeWidth="1.2" />
          <text
            x={(slitX + screenX) / 2}
            y="165"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            D = {live.screenDistanceM.toFixed(2)} m
          </text>
        </HighlightGroup>

        {/* Optical Beam & Diffracted Fan (visible when source is ON) */}
        {live.powerOn && (
          <g>
            {/* Collimated beam from source to single slit */}
            <rect
              x="76"
              y={beamY - 9}
              width={slitX - 76}
              height="18"
              fill={sourceSpec.hex}
              opacity="0.22"
            />
            <line
              x1="76"
              y1={beamY}
              x2={slitX}
              y2={beamY}
              stroke={sourceSpec.hex}
              strokeWidth="2.2"
              opacity="0.85"
            />
            {/* Diffracted fan from single slit to screen */}
            <polygon
              points={`${slitX + 3},${beamY - slitGapPx / 2} ${screenX - 4},${beamY - 46} ${screenX - 4},${beamY + 46} ${slitX + 3},${beamY + slitGapPx / 2}`}
              fill={sourceSpec.hex}
              opacity="0.16"
            />
            {/* Central axis */}
            <line
              x1={slitX + 3}
              y1={beamY}
              x2={screenX - 4}
              y2={beamY}
              stroke={sourceSpec.hex}
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.6"
            />
          </g>
        )}

        {/* Monochromatic Light Source */}
        <HighlightGroup partKey="lightSource">
          <rect
            x="24"
            y={beamY - 20}
            width="52"
            height="40"
            rx="6"
            fill="#111827"
            stroke={live.powerOn ? sourceSpec.hex : '#475569'}
            strokeWidth="1.7"
          />
          {live.powerOn && (
            <circle cx="62" cy={beamY} r="13" fill="url(#ssd-source-glow)" />
          )}
          <circle
            cx="62"
            cy={beamY}
            r="5.5"
            fill={live.powerOn ? sourceSpec.hex : '#1e293b'}
            stroke="#64748b"
            strokeWidth="1"
          />
          <rect x="46" y={beamY + 20} width="8" height="22" fill="#334155" />
          <text
            x="50"
            y="42"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Light Source
          </text>
          <text
            x="50"
            y="55"
            textAnchor="middle"
            fill={live.powerOn ? sourceSpec.hex : '#64748b'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* Adjustable Single Slit (width a) */}
        <HighlightGroup partKey="singleSlit">
          {/* Upper & lower opaque slit jaws */}
          <rect
            x={slitX - 4}
            y={beamY - 38}
            width="8"
            height={38 - slitGapPx / 2}
            rx="1.5"
            fill="#64748b"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
          <rect
            x={slitX - 4}
            y={beamY + slitGapPx / 2}
            width="8"
            height={38 - slitGapPx / 2}
            rx="1.5"
            fill="#64748b"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
          <rect x={slitX - 3} y={beamY + 38} width="6" height="4" fill="#334155" />
          <text
            x={slitX}
            y="26"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Single Slit
          </text>
          <text
            x={slitX}
            y="39"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            a = {live.slitWidthMm.toFixed(2)} mm
          </text>
        </HighlightGroup>

        {/* Diffraction Screen */}
        <HighlightGroup partKey="diffractionScreen">
          <rect
            x={screenX - 4}
            y={beamY - 48}
            width="10"
            height="92"
            rx="2"
            fill="#111827"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          {/* Mini vertical diffraction fringe hint on screen face */}
          {live.powerOn && (
            <>
              <rect
                x={screenX - 3}
                y={beamY - 9}
                width="3"
                height="18"
                fill={sourceSpec.hex}
                opacity="0.95"
              />
              <rect
                x={screenX - 3}
                y={beamY - 22}
                width="3"
                height="8"
                fill={sourceSpec.hex}
                opacity="0.45"
              />
              <rect
                x={screenX - 3}
                y={beamY + 14}
                width="3"
                height="8"
                fill={sourceSpec.hex}
                opacity="0.45"
              />
            </>
          )}
          <text
            x={screenX}
            y="26"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Screen &
          </text>
          <text
            x={screenX}
            y="38"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            Eyepiece
          </text>
        </HighlightGroup>

        {/* ========== BOTTOM SECTION: LIVE FRAUNHOFER PATTERN & EYEPIECE CROSSWIRE ========== */}
        <HighlightGroup partKey="micrometerEyepiece">
          <text
            x="255"
            y="177"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!live.powerOn
              ? 'MICROMETER EYEPIECE FIELD · LIGHT SOURCE OFF'
              : aligned !== null
              ? `EYEPIECE FIELD · DARK MINIMUM ORDER m = ${aligned} (x = ${live.eyepiecePosMm >= 0 ? '+' : ''}${live.eyepiecePosMm.toFixed(2)} mm)`
              : `EYEPIECE FIELD · x = ${live.eyepiecePosMm >= 0 ? '+' : ''}${live.eyepiecePosMm.toFixed(2)} mm (I / I₀ = ${(live.intensityAtCrosshair * 100).toFixed(1)}%)`}
          </text>

          <rect
            x={vpX}
            y={vpY}
            width={vpW}
            height={vpH}
            rx="6"
            fill="#020617"
            stroke={aligned !== null && live.powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.5"
          />

          {/* Fraunhofer bright & dark diffraction bands */}
          {live.powerOn &&
            samples.map((s, i) => (
              <rect
                key={`band-${i}`}
                x={vpX + i * stripW}
                y={vpY + 2}
                width={stripW + 0.5}
                height={vpH - 4}
                fill={sourceSpec.hex}
                fillOpacity={Math.min(0.95, s.boost * 0.92)}
              />
            ))}

          {/* Intensity profile envelope */}
          {live.powerOn && intensityPath && (
            <path
              d={intensityPath}
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.2"
              strokeOpacity="0.65"
            />
          )}

          {/* Subtle dark-minimum tick guides on both sides */}
          {live.powerOn &&
            live.minimaPositionsMm
              .filter((item) => item.inScreen)
              .map((item) => {
                const lx = posToPx(-item.xMm);
                const rx = posToPx(item.xMm);
                const active = aligned === item.order;
                return (
                  <g key={`min-mark-${item.order}`}>
                    <line
                      x1={lx}
                      y1={vpY + vpH - 10}
                      x2={lx}
                      y2={vpY + vpH}
                      stroke={active ? '#34d399' : '#94a3b8'}
                      strokeWidth={active ? '1.8' : '1'}
                    />
                    <line
                      x1={rx}
                      y1={vpY + vpH - 10}
                      x2={rx}
                      y2={vpY + vpH}
                      stroke={active ? '#34d399' : '#94a3b8'}
                      strokeWidth={active ? '1.8' : '1'}
                    />
                    <text
                      x={rx}
                      y={vpY + 12}
                      textAnchor="middle"
                      fill={active ? '#34d399' : '#cbd5e1'}
                      fontSize="8.5"
                      fontFamily="monospace"
                      fontWeight={active ? '700' : '500'}
                    >
                      +{item.order}
                    </text>
                    <text
                      x={lx}
                      y={vpY + 12}
                      textAnchor="middle"
                      fill={active ? '#34d399' : '#cbd5e1'}
                      fontSize="8.5"
                      fontFamily="monospace"
                      fontWeight={active ? '700' : '500'}
                    >
                      −{item.order}
                    </text>
                  </g>
                );
              })}

          {/* Central x = 0 mark */}
          <line
            x1={posToPx(0)}
            y1={vpY}
            x2={posToPx(0)}
            y2={vpY + vpH}
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeDasharray="2 3"
            strokeOpacity="0.45"
          />

          {/* Movable Micrometer Crosswire */}
          <line
            x1={crosshairPx}
            y1={vpY}
            x2={crosshairPx}
            y2={vpY + vpH}
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <polygon
            points={`${crosshairPx},${vpY} ${crosshairPx - 4.5},${vpY - 4.5} ${crosshairPx + 4.5},${vpY - 4.5}`}
            fill="#38bdf8"
          />

          {/* Scale labels below viewport */}
          {[-20, -10, 0, 10, 20].map((mm) => (
            <text
              key={`sc-${mm}`}
              x={posToPx(mm)}
              y={vpY + vpH + 13}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9"
              fontFamily="monospace"
            >
              {mm > 0 ? `+${mm}` : mm} mm
            </text>
          ))}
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
              DIFFRACTION READOUT
            </text>

            {/* Status Box */}
            <rect
              x="540"
              y="48"
              width="226"
              height="44"
              rx="7"
              fill={
                !live.powerOn
                  ? '#1f1220'
                  : aligned !== null
                  ? '#062c24'
                  : '#1e1b10'
              }
              stroke={
                !live.powerOn
                  ? '#f43f5e'
                  : aligned !== null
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
                  : aligned !== null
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
                ? aligned !== null
                  ? 'Symmetric dark minimum ready'
                  : 'Align crosswire on dark minimum'
                : 'Switch ON source below'}
            </text>

            {/* Live values */}
            {[
              {
                label: 'Eyepiece x:',
                value: `${live.eyepiecePosMm >= 0 ? '+' : ''}${live.eyepiecePosMm.toFixed(2)} mm`,
                color: '#38bdf8',
              },
              {
                label: 'Intensity I/I₀:',
                value: live.powerOn
                  ? `${(live.intensityAtCrosshair * 100).toFixed(1)}%`
                  : '—',
                color: aligned !== null ? '#34d399' : '#fbbf24',
              },
              {
                label: 'Slit Width a:',
                value: `${live.slitWidthMm.toFixed(2)} mm`,
                color: '#fbbf24',
              },
              {
                label: 'Distance D:',
                value: `${live.screenDistanceM.toFixed(2)} m`,
                color: '#38bdf8',
              },
              {
                label: 'Aligned Order:',
                value: live.powerOn && aligned !== null ? `m = ±${aligned}` : '—',
                color: '#e2e8f0',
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
