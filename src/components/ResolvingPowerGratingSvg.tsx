import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  GratingLiveState,
  computeEyepieceDoubletIntensity,
  computeGratingOrderPhysics,
  degToRad,
} from '../utils/resolvingPowerGrating';

interface ResolvingPowerGratingSvgProps {
  live: GratingLiveState;
}

const EYEPIECE_SAMPLES = 92;
const VP_X = 24;
const VP_Y = 198;
const VP_W = 462;
const VP_H = 64;

export const ResolvingPowerGratingSvg: React.FC<ResolvingPowerGratingSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();

  // Top-down spectrometer geometry inside x = 0..510, y = 0..176
  const cx = 224;
  const cy = 122;
  const tableR = 42;
  const armOuterR = 104;

  const angleRad = degToRad(live.telescopeAngleDeg);
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);

  // Telescope barrel endpoints along -angleRad (upper-right quadrant so angles 0..75 deg stay inside y=18..164)
  const teleStartX = cx + (tableR + 8) * cosA;
  const teleStartY = cy - (tableR + 8) * sinA;
  const teleEndX = cx + armOuterR * cosA;
  const teleEndY = cy - armOuterR * sinA;

  // Observable diffraction order beams
  const orderRays: { m: number; centerDeg: number; ex: number; ey: number; lx: number; ly: number }[] = [];
  if (live.powerOn) {
    for (let m = 1; m <= Math.min(5, live.maxObservableOrder); m++) {
      const info = computeGratingOrderPhysics(m, live.linesPerCm, live.widthCm);
      if (!info.observable || info.thetaCenterDeg === null) continue;
      const r = degToRad(info.thetaCenterDeg);
      const sinR = Math.sin(r);
      const cosR = Math.cos(r);
      const maxRByTop = sinR > 0.08 ? (cy - 15) / sinR : 142;
      const rayR = Math.min(106, Math.max(76, maxRByTop - 10));
      const labelR = Math.min(136, maxRByTop);
      const nearTelescope = Math.abs(info.thetaCenterDeg - live.telescopeAngleDeg) < 9;
      let lx = cx + labelR * cosR;
      let ly = cy - labelR * sinR;
      if (nearTelescope && labelR < 130) {
        lx += 24;
        ly = Math.max(18, ly + 4);
      }
      orderRays.push({
        m,
        centerDeg: info.thetaCenterDeg,
        ex: cx + rayR * cosR,
        ey: cy - rayR * sinR,
        lx,
        ly,
      });
    }
  }

  // Angle arc from 0 deg to current telescopeAngleDeg
  const arcR = 64;
  const arcEndX = cx + arcR * cosA;
  const arcEndY = cy - arcR * sinA;
  const showArc = live.telescopeAngleDeg >= 3;

  // Illuminated aperture height on grating plate scaled cleanly with W (0.05..1.00 cm)
  const apertureH = Math.max(8, Math.min(48, 8 + ((live.widthCm - 0.05) / 0.95) * 40));

  const aligned = live.alignedOrder;
  const statusText = !live.powerOn
    ? 'LAMP OFF'
    : aligned
    ? aligned.isResolved
      ? `ORDER m = ${aligned.order} · RESOLVED`
      : `ORDER m = ${aligned.order} · MERGED`
    : 'SWEEP TELESCOPE';

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : aligned
    ? aligned.isResolved
      ? 'emerald'
      : 'amber'
    : 'sky';

  const mobilePanel = (
    <MobileReadoutPanel
      title="SPECTROMETER & GRATING READOUT"
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON the sodium vapour lamp first.'
          : aligned
          ? aligned.isResolved
            ? `Order m = ${aligned.order} aligned: sodium doublet resolved into distinct D₂ and D₁ lines. Ready to record.`
            : `Order m = ${aligned.order} aligned: lines merged (increase W or move to higher order to resolve).`
          : 'Rotate the spectrometer telescope onto an observable order (m = 1, 2, 3...).'
      }
      hintHighlight={live.powerOn && aligned !== null}
      items={[
        {
          label: 'Telescope θ',
          value: `${live.telescopeAngleDeg.toFixed(3)}°`,
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'Line D₂ Angle',
          value:
            live.powerOn && aligned && aligned.thetaD2Deg !== null
              ? `${aligned.thetaD2Deg.toFixed(3)}°`
              : '—',
          tone: aligned ? 'amber' : 'slate',
        },
        {
          label: 'Line D₁ Angle',
          value:
            live.powerOn && aligned && aligned.thetaD1Deg !== null
              ? `${aligned.thetaD1Deg.toFixed(3)}°`
              : '—',
          tone: aligned ? 'emerald' : 'slate',
        },
        {
          label: 'Grating N',
          value: `${live.linesPerCm} /cm`,
          tone: 'amber',
        },
        {
          label: 'Aperture W',
          value: `${live.widthCm.toFixed(2)} cm`,
          tone: 'sky',
        },
        {
          label: 'Illuminated N_t',
          value: `${live.totalLines} lines`,
          tone: 'slate',
        },
      ]}
    />
  );

  const stripW = VP_W / EYEPIECE_SAMPLES;

  return (
    <ApparatusDiagramFrame
      title="Plane Diffraction Grating Optical Spectrometer"
      testIdPrefix="rpg"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 292' : '0 0 800 298'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Optical spectrometer with sodium vapour lamp, collimator, plane diffraction grating, rotating telescope, and live doublet eyepiece spectrum"
      >
        <defs>
          <clipPath id="rpg-eyepiece-clip">
            <rect x={VP_X} y={VP_Y} width={VP_W} height={VP_H} rx="6" />
          </clipPath>
        </defs>

        {/* Background */}
        <rect
          x="0"
          y="0"
          width={isPhone ? 510 : 800}
          height={isPhone ? 292 : 298}
          rx="10"
          fill="#0b1120"
        />

        {/* ========== TOP SECTION: SPECTROMETER TOP-DOWN VIEW ========== */}

        {/* Incident collimated beam when lamp ON */}
        {live.powerOn && (
          <g aria-hidden="true">
            <polygon
              points={`58,117 74,119 74,125 58,127`}
              fill="#facc15"
              opacity="0.35"
            />
            <rect
              x="74"
              y={cy - apertureH / 2}
              width={cx - 74}
              height={apertureH}
              fill="#facc15"
              opacity="0.16"
            />
            {/* Undeviated m = 0 direct ray */}
            <line
              x1={cx}
              y1={cy}
              x2="452"
              y2={cy}
              stroke="#facc15"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.45"
            />
            <text
              x="460"
              y={cy + 3.5}
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              m=0
            </text>

            {/* Observable diffracted spectral order rays */}
            {orderRays.map((ray) => {
              const isCurrent = aligned?.order === ray.m;
              return (
                <g key={`ray-${ray.m}`}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={ray.ex}
                    y2={ray.ey}
                    stroke="#facc15"
                    strokeWidth={isCurrent ? '2.2' : '1.3'}
                    opacity={isCurrent ? '0.95' : '0.45'}
                  />
                  <text
                    x={ray.lx}
                    y={ray.ly + 3}
                    textAnchor="middle"
                    fill={isCurrent ? '#fde047' : '#94a3b8'}
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight={isCurrent ? '700' : '500'}
                  >
                    m={ray.m}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Spectrometer Circular Graduated Table */}
        <HighlightGroup partKey="spectrometerTable">
          <circle
            cx={cx}
            cy={cy}
            r={tableR}
            fill="#111827"
            stroke="#475569"
            strokeWidth="1.6"
          />
          <circle
            cx={cx}
            cy={cy}
            r={tableR - 7}
            fill="none"
            stroke="#334155"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Graduated perimeter ticks */}
          {Array.from({ length: 24 }, (_, idx) => {
            const a = (idx * 15 * Math.PI) / 180;
            return (
              <line
                key={`st-${idx}`}
                x1={cx + (tableR - 4) * Math.cos(a)}
                y1={cy + (tableR - 4) * Math.sin(a)}
                x2={cx + tableR * Math.cos(a)}
                y2={cy + tableR * Math.sin(a)}
                stroke="#64748b"
                strokeWidth="1"
              />
            );
          })}
          {/* Reference 0-degree horizontal line */}
          <line
            x1={cx + tableR}
            y1={cy}
            x2={cx + arcR + 14}
            y2={cy}
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {showArc && (
            <path
              d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
          )}
          <text
            x={cx}
            y="176"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="600"
          >
            Spectrometer Table
          </text>
        </HighlightGroup>

        {/* Sodium Vapour Lamp */}
        <HighlightGroup partKey="sodiumLamp">
          <rect
            x="16"
            y="102"
            width="40"
            height="40"
            rx="6"
            fill="#111827"
            stroke={live.powerOn ? '#facc15' : '#475569'}
            strokeWidth="1.7"
          />
          <circle
            cx="36"
            cy={cy}
            r="9"
            fill={live.powerOn ? '#facc15' : '#1e293b'}
            stroke="#475569"
            strokeWidth="1.2"
          />
          <rect
            x="52"
            y="113"
            width="6"
            height="18"
            rx="1.5"
            fill={live.powerOn ? '#fde047' : '#334155'}
          />
          <text
            x="36"
            y="84"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Na Lamp
          </text>
          <text
            x="36"
            y="95"
            textAnchor="middle"
            fill={live.powerOn ? '#facc15' : '#f87171'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* Collimator & Narrow Slit */}
        <HighlightGroup partKey="collimator">
          {/* Slit plate */}
          <rect x="72" y="109" width="4" height="26" rx="1" fill="#94a3b8" />
          {/* Collimator barrel */}
          <rect
            x="76"
            y="112"
            width="86"
            height="20"
            rx="3"
            fill="#1e293b"
            stroke="#64748b"
            strokeWidth="1.4"
          />
          {/* Collimating lens */}
          <ellipse
            cx="162"
            cy={cy}
            rx="3.5"
            ry="11"
            fill="#38bdf8"
            fillOpacity="0.35"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <text
            x="119"
            y="98"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Collimator
          </text>
          <text
            x="119"
            y="148"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="monospace"
          >
            Parallel Beam
          </text>
        </HighlightGroup>

        {/* Plane Diffraction Grating & Aperture W */}
        <HighlightGroup partKey="diffractionGrating">
          {/* Grating glass holder plate */}
          <rect
            x={cx - 4}
            y={cy - 30}
            width="8"
            height="60"
            rx="2"
            fill="#1e293b"
            stroke="#94a3b8"
            strokeWidth="1.4"
          />
          {/* Illuminated aperture opening W */}
          <rect
            x={cx - 2.5}
            y={cy - apertureH / 2}
            width="5"
            height={apertureH}
            fill={live.powerOn ? '#fde047' : '#38bdf8'}
            opacity={live.powerOn ? '0.85' : '0.45'}
          />
          {/* Label cleanly positioned top-left of circle so it never touches high-angle rays */}
          <text
            x="154"
            y="22"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Plane Grating
          </text>
          <text
            x="154"
            y="34"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            N={live.linesPerCm}/cm · W={live.widthCm.toFixed(2)}cm
          </text>
          <line
            x1="184"
            y1="40"
            x2={cx - 5}
            y2={cy - 28}
            stroke="#64748b"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        </HighlightGroup>

        {/* Pivoting Spectrometer Telescope */}
        <HighlightGroup partKey="telescope">
          <g
            transform={`translate(${cx}, ${cy}) rotate(${-live.telescopeAngleDeg})`}
          >
            {/* Objective lens */}
            <ellipse
              cx={tableR + 10}
              cy="0"
              rx="3"
              ry="10"
              fill="#38bdf8"
              fillOpacity="0.4"
              stroke="#38bdf8"
              strokeWidth="1.2"
            />
            {/* Telescope body */}
            <rect
              x={tableR + 11}
              y="-9"
              width="48"
              height="18"
              rx="3"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            {/* Eyepiece */}
            <rect
              x={tableR + 59}
              y="-6"
              width="14"
              height="12"
              rx="2"
              fill="#1e293b"
              stroke="#94a3b8"
              strokeWidth="1.2"
            />
          </g>
          {/* Pivot anchor line subtle helper */}
          <line
            x1={teleStartX}
            y1={teleStartY}
            x2={teleEndX}
            y2={teleEndY}
            stroke="transparent"
          />
          {/* Telescope callout cleanly in top-right corner */}
          <rect
            x="384"
            y="14"
            width="112"
            height="36"
            rx="6"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <text
            x="440"
            y="28"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Telescope
          </text>
          <text
            x="440"
            y="42"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            θ = {live.telescopeAngleDeg.toFixed(3)}°
          </text>
        </HighlightGroup>

        {/* ========== BOTTOM SECTION: LIVE TELESCOPE EYEPIECE SPECTRUM ========== */}
        <text
          x="255"
          y="191"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {!live.powerOn
            ? 'TELESCOPE EYEPIECE · SODIUM LAMP OFF'
            : aligned
            ? `TELESCOPE EYEPIECE · ORDER m = ${aligned.order} (${aligned.isResolved ? 'DOUBLET RESOLVED' : 'UNRESOLVED BAND'})`
            : `TELESCOPE EYEPIECE · θ = ${live.telescopeAngleDeg.toFixed(3)}° (NO SPECTRAL ORDER)`}
        </text>

        <rect
          x={VP_X}
          y={VP_Y}
          width={VP_W}
          height={VP_H}
          rx="6"
          fill="#020617"
          stroke={
            !live.powerOn
              ? '#334155'
              : aligned
              ? aligned.isResolved
                ? '#34d399'
                : '#f59e0b'
              : '#475569'
          }
          strokeWidth="1.7"
        />

        <g clipPath="url(#rpg-eyepiece-clip)">
          {live.powerOn && aligned ? (
            <>
              {Array.from({ length: EYEPIECE_SAMPLES }, (_, idx) => {
                const frac = (idx + 0.5) / EYEPIECE_SAMPLES;
                // Span ±3.2 Rayleigh half-widths across viewport around cross-wire center
                const relU = (frac - 0.5) * 6.4;
                const intensity = computeEyepieceDoubletIntensity(relU, aligned.resolvingPower);
                if (intensity < 0.025) return null;
                return (
                  <rect
                    key={`sp-${idx}`}
                    x={VP_X + idx * stripW}
                    y={VP_Y}
                    width={stripW + 0.6}
                    height={VP_H}
                    fill="#facc15"
                    opacity={(intensity * 0.95).toFixed(3)}
                  />
                );
              })}

              {/* Line labels D2 (shorter λ, smaller θ) and D1 (longer λ, larger θ) ONLY when resolved */}
              {aligned.isResolved ? (
                <>
                  <rect x="172" y={VP_Y + VP_H - 17} width="32" height="14" rx="3" fill="#020617" opacity="0.82" />
                  <text
                    x="188"
                    y={VP_Y + VP_H - 7}
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    D₂
                  </text>
                  <rect x="306" y={VP_Y + VP_H - 17} width="32" height="14" rx="3" fill="#020617" opacity="0.82" />
                  <text
                    x="322"
                    y={VP_Y + VP_H - 7}
                    textAnchor="middle"
                    fill="#38bdf8"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    D₁
                  </text>
                </>
              ) : (
                <>
                  <rect x="190" y={VP_Y + VP_H - 17} width="130" height="14" rx="3" fill="#020617" opacity="0.82" />
                  <text
                    x="255"
                    y={VP_Y + VP_H - 7}
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    D₁ + D₂ MERGED
                  </text>
                </>
              )}
            </>
          ) : (
            <text
              x="255"
              y={VP_Y + VP_H / 2 + 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'DARK FIELD — SWITCH ON SODIUM LAMP'
                : 'NO SPECTRAL LINE — ROTATE TELESCOPE TO ORDER m = 1, 2, 3...'}
            </text>
          )}

          {/* Stationary Cross-Wire */}
          <line
            x1="255"
            y1={VP_Y}
            x2="255"
            y2={VP_Y + VP_H}
            stroke="#f43f5e"
            strokeWidth="1.5"
            strokeDasharray="4 2"
          />
          <line
            x1="242"
            y1={VP_Y + VP_H / 2}
            x2="268"
            y2={VP_Y + VP_H / 2}
            stroke="#f43f5e"
            strokeWidth="1.1"
            opacity="0.75"
          />
        </g>

        {/* Bottom Status Caption (centered inside 0..510 so never clips) */}
        <text
          x="255"
          y="279"
          textAnchor="middle"
          fill={
            !live.powerOn
              ? '#f87171'
              : aligned
              ? aligned.isResolved
                ? '#34d399'
                : '#fbbf24'
              : '#94a3b8'
          }
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {!live.powerOn
            ? 'Switch ON sodium lamp to observe diffraction orders'
            : aligned
            ? aligned.isResolved
              ? `Order m = ${aligned.order} · Doublet Resolved (D₂ & D₁ split) · Ready to Record`
              : `Order m = ${aligned.order} · Unresolved (increase W or order m to split)`
            : 'Swing telescope to align cross-wire on order m = 1, 2, 3...'}
        </text>

        {/* ========== DESKTOP RIGHT READOUT CARD (hidden on phone) ========== */}
        {!isPhone && (
          <g>
            <rect
              x="520"
              y="14"
              width="266"
              height="270"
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
              SPECTROMETER READOUT
            </text>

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
                  : aligned
                  ? aligned.isResolved
                    ? '#10b981'
                    : '#f59e0b'
                  : '#334155'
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
                  : aligned
                  ? aligned.isResolved
                    ? '#34d399'
                    : '#fbbf24'
                  : '#94a3b8'
              }
              fontSize="13.5"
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
              fontSize="10"
              fontFamily="monospace"
            >
              {live.powerOn
                ? aligned
                  ? `Observable orders: 1 to ${live.maxObservableOrder}`
                  : `Sweep 0°–75° (${live.maxObservableOrder} orders)`
                : 'Sodium vapour lamp is OFF'}
            </text>

            {[
              {
                label: 'Telescope θ:',
                value: `${live.telescopeAngleDeg.toFixed(3)}°`,
                color: live.powerOn ? '#38bdf8' : '#64748b',
              },
              {
                label: 'Line D₂ (θ₂):',
                value:
                  live.powerOn && aligned && aligned.thetaD2Deg !== null
                    ? `${aligned.thetaD2Deg.toFixed(3)}°`
                    : '—',
                color: '#fbbf24',
              },
              {
                label: 'Line D₁ (θ₁):',
                value:
                  live.powerOn && aligned && aligned.thetaD1Deg !== null
                    ? `${aligned.thetaD1Deg.toFixed(3)}°`
                    : '—',
                color: '#34d399',
              },
              {
                label: 'Grating N:',
                value: `${live.linesPerCm} /cm`,
                color: '#f8fafc',
              },
              {
                label: 'Aperture W:',
                value: `${live.widthCm.toFixed(2)} cm`,
                color: '#38bdf8',
              },
              {
                label: 'Illuminated N_t:',
                value: `${live.totalLines} lines`,
                color: '#cbd5e1',
              },
            ].map((row, i) => {
              const ry = 124 + i * 26;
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
                    fontSize="12"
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
