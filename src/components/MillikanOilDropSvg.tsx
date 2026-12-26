import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';
import {
  MILLIKAN_CONSTANTS,
  MILLIKAN_DROPS,
  MillikanChamberState,
  MillikanFallMeasurement,
  clamp,
} from '../utils/millikanOilDrop';

interface MillikanOilDropSvgProps {
  state: MillikanChamberState;
  fallMeasurement: MillikanFallMeasurement | null;
}

export const MillikanOilDropSvg: React.FC<MillikanOilDropSvgProps> = ({
  state,
  fallMeasurement,
}) => {
  const activeDrop = MILLIKAN_DROPS[state.dropId];
  const hasFallTime =
    fallMeasurement !== null && fallMeasurement.dropId === state.dropId;

  const statusText = !state.fieldOn
    ? 'FIELD OFF — GRAVITY FALL'
    : state.isBalanced
    ? 'DROP BALANCED (v = 0)'
    : state.motionState === 'falling'
    ? 'FALLING — INCREASE V'
    : 'RISING — DECREASE V';

  const statusStroke = !state.fieldOn
    ? '#f59e0b'
    : state.isBalanced
    ? '#10b981'
    : '#38bdf8';

  const statusDot = !state.fieldOn
    ? '#fbbf24'
    : state.isBalanced
    ? '#34d399'
    : '#38bdf8';

  const statusFill = !state.fieldOn
    ? '#fde68a'
    : state.isBalanced
    ? '#a7f3d0'
    : '#bae6fd';

  // Position of drop inside main chamber & eyepiece reticle based on live motion state
  const chamberCenterY = 266;
  const chamberDropY = !state.fieldOn
    ? chamberCenterY + 18
    : state.isBalanced
    ? chamberCenterY
    : state.motionState === 'falling'
    ? chamberCenterY + 14
    : chamberCenterY - 14;

  const reticleCenterY = 236;
  const reticleDropY = !state.fieldOn
    ? reticleCenterY + 22
    : state.isBalanced
    ? reticleCenterY
    : state.motionState === 'falling'
    ? reticleCenterY + 16
    : reticleCenterY - 16;

  // Relative upward electric force arrow length (never leaks true V_bal numerically)
  const feArrowLen = state.fieldOn
    ? clamp(Math.round((state.plateVoltageV / Math.max(1, state.trueBalanceVoltageV)) * 28), 4, 42)
    : 0;
  const mgArrowLen = 28;

  const wireColor = state.fieldOn ? '#38bdf8' : '#475569';

  const isPhone = useIsPhone();

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
          Microscope Reticule ({activeDrop.label})
        </span>
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold"
          style={{ color: statusFill }}
          data-testid="millikan-svg-status-mobile"
        >
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: statusDot }} />
          {statusText}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <svg
          viewBox="666 132 208 208"
          className="w-24 h-24 shrink-0 select-none"
          aria-hidden="true"
        >
          <circle cx="770" cy="236" r="98" fill="#060a13" stroke={state.isBalanced ? '#10b981' : '#38bdf8'} strokeWidth="3" />
          <line x1="686" y1="186" x2="854" y2="186" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="678" y1="236" x2="862" y2="236" stroke="#10b981" strokeOpacity="0.6" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="686" y1="286" x2="854" y2="286" stroke="#f59e0b" strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="770" y1="146" x2="770" y2="326" stroke="#334155" strokeWidth="1.2" />
          <circle cx="770" cy={reticleDropY} r="9" fill={activeDrop.dotHex} stroke="#ffffff" strokeWidth="1.8" />
          {!state.isBalanced && (
            <path
              d={
                state.motionState === 'falling'
                  ? `M 796 ${reticleDropY - 10} L 796 ${reticleDropY + 10} M 790 ${reticleDropY + 4} L 796 ${reticleDropY + 11} L 802 ${reticleDropY + 4}`
                  : `M 796 ${reticleDropY + 10} L 796 ${reticleDropY - 10} M 790 ${reticleDropY - 4} L 796 ${reticleDropY - 11} L 802 ${reticleDropY - 4}`
              }
              fill="none"
              stroke={state.motionState === 'falling' ? '#fbbf24' : '#38bdf8'}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Net Velocity</span>
            <span
              className="font-bold"
              style={{
                color: state.isBalanced
                  ? '#34d399'
                  : state.motionState === 'falling'
                  ? '#fde68a'
                  : '#7dd3fc',
              }}
            >
              v = {state.netVelocityMmS > 0 ? '+' : ''}
              {state.netVelocityMmS.toFixed(3)} mm/s
            </span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Fall Time / r</span>
            <span className="font-semibold" style={{ color: hasFallTime ? '#a7f3d0' : '#94a3b8' }}>
              {hasFallTime && fallMeasurement
                ? `${fallMeasurement.fallTimeS.toFixed(2)} s · ${fallMeasurement.radiusUm.toFixed(3)} μm`
                : 'Not measured yet'}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 px-1">
            Reticle span s = {MILLIKAN_CONSTANTS.fallDistanceMm.toFixed(2)} mm · d = {MILLIKAN_CONSTANTS.plateSeparationMm.toFixed(1)} mm
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Millikan Oil Drop Apparatus"
      testIdPrefix="millikan-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '14 38 614 432' : '14 4 892 476'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Millikan Oil Drop Experiment apparatus showing oil atomizer, parallel brass condenser plates separated by 5.0 mm, high-voltage DC supply, side illuminator with heat filter, draft shield, and magnified eyepiece reticle view"
        data-testid="millikan-oil-drop-svg"
      >
        <defs>
          <linearGradient id="modBgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#0b1120" />
          </linearGradient>
          <linearGradient id="modBrassPlate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="modLightBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0.03" />
          </linearGradient>
          <radialGradient id="modDropGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="45%" stopColor={activeDrop.dotHex} stopOpacity="0.95" />
            <stop offset="100%" stopColor={activeDrop.dotHex} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Bench backdrop */}
        <rect width="920" height="484" fill="url(#modBgGrad)" rx="8" />

        {/* Header banner & status pill (Desktop only) */}
        {!isPhone && (
        <>
        <text
          x="24"
          y="26"
          fill="#94a3b8"
          fontSize="11.6"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          MILLIKAN OIL DROP CHAMBER — PARALLEL PLATES &amp; MICROSCOPIC RETICULE
        </text>

        {/* Live Status Pill */}
        <g>
          <rect
            x="660"
            y="10"
            width="236"
            height="24"
            rx="6"
            fill="#0b1120"
            stroke={statusStroke}
            strokeWidth="1.2"
          />
          <circle cx="675" cy="22" r="4" fill={statusDot} />
          <text
            x="686"
            y="25.5"
            fill={statusFill}
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            data-testid="millikan-svg-status"
          >
            {statusText}
          </text>
        </g>
        </>
        )}

        {/* ================= CONNECTING LEADS (HV SUPPLY -> PARALLEL PLATES) ================= */}
        <g fill="none" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 218 122 L 260 122 L 260 212 L 320 212" stroke={state.fieldOn ? '#f59e0b' : '#475569'} />
          <path d="M 218 164 L 244 164 L 244 320 L 320 320" stroke={wireColor} />
        </g>

        {/* ================= 1. HIGH-VOLTAGE DC SUPPLY (TOP-LEFT) ================= */}
        <HighlightGroup partKey="hvSupply">
          <g data-testid="millikan-part-hv-supply">
            <rect
              x="24"
              y="62"
              width="194"
              height="156"
              rx="10"
              fill="#111827"
              stroke={state.fieldOn ? '#38bdf8' : '#475569'}
              strokeWidth="1.5"
            />
            <text
              x="121"
              y="84"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              High-Voltage DC Supply
            </text>

            {/* Digital voltmeter readout */}
            <rect x="40" y="96" width="162" height="44" rx="6" fill="#0b1120" stroke="#1e293b" />
            <text
              x="121"
              y="123"
              textAnchor="middle"
              fill={state.fieldOn ? '#38bdf8' : '#64748b'}
              fontSize="19"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="millikan-svg-voltage"
            >
              {state.fieldOn ? `${state.plateVoltageV.toFixed(1)} V` : '0.0 V'}
            </text>

            {/* Field ON/OFF indicator badge */}
            <rect
              x="48"
              y="150"
              width="146"
              height="24"
              rx="5"
              fill={state.fieldOn ? '#0c4a6e' : '#1e293b'}
              stroke={state.fieldOn ? '#38bdf8' : '#475569'}
              strokeWidth="1"
            />
            <text
              x="121"
              y="165.5"
              textAnchor="middle"
              fill={state.fieldOn ? '#bae6fd' : '#cbd5e1'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {state.fieldOn ? 'FIELD SWITCH: ON' : 'FIELD SWITCH: OFF'}
            </text>

            <text
              x="121"
              y="197"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              E = V / d  (d = {MILLIKAN_CONSTANTS.plateSeparationMm.toFixed(1)} mm)
            </text>

            {/* + / - output terminals */}
            <circle cx="218" cy="122" r="4.5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
            <text x="206" y="126" textAnchor="end" fill="#fde68a" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>
            <circle cx="218" cy="164" r="4.5" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />
            <text x="206" y="168" textAnchor="end" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>
          </g>
        </HighlightGroup>

        {/* ================= 2. SIDE ILLUMINATOR & HEAT FILTER (BOTTOM-LEFT) ================= */}
        <HighlightGroup partKey="lightSource">
          <g data-testid="millikan-part-light-source">
            {/* Cool light beam entering side chamber window */}
            <polygon
              points="214,274 328,238 328,294 214,296"
              fill="url(#modLightBeam)"
            />
            <rect
              x="24"
              y="246"
              width="190"
              height="108"
              rx="10"
              fill="#111827"
              stroke="#d97706"
              strokeWidth="1.4"
            />
            <text
              x="119"
              y="268"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11.6"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Side Lamp &amp; Heat Filter
            </text>

            {/* Lamp housing + lens + heat-absorbing water cell */}
            <rect x="44" y="282" width="54" height="32" rx="5" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
            <circle cx="71" cy="298" r="9" fill="#fbbf24" fillOpacity="0.85" />
            <rect x="112" y="278" width="26" height="40" rx="3" fill="#0ea5e9" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.2" />
            <text x="125" y="301" textAnchor="middle" fill="#bae6fd" fontSize="9.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              IR
            </text>
            <path d="M 152 280 Q 164 298 152 316 Q 146 298 152 280 Z" fill="#38bdf8" fillOpacity="0.3" stroke="#7dd3fc" strokeWidth="1.2" />
            <line x1="164" y1="298" x2="206" y2="288" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="3 2" />

            <text
              x="119"
              y="338"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              Blocks IR heat · no convection
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 3. WEAK IONIZER & DRAFT SHIELD (BOTTOM-LEFT + CHAMBER SHELL) ================= */}
        <HighlightGroup partKey="ionizer">
          <g data-testid="millikan-part-ionizer">
            {/* Outer Draft-Shield Chamber Enclosure */}
            <rect
              x="284"
              y="134"
              width="332"
              height="318"
              rx="14"
              fill="#111827"
              stroke="#475569"
              strokeWidth="2"
            />
            {/* Inner viewing cavity */}
            <rect
              x="304"
              y="152"
              width="292"
              height="244"
              rx="8"
              fill="#080d18"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {/* Bottom draft-shield label & weak ionizing port */}
            <rect
              x="316"
              y="406"
              width="268"
              height="34"
              rx="6"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1.1"
            />
            <text
              x="450"
              y="426.5"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Sealed Draft Shield · Ionizing Port (n·e)
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 4. OIL ATOMIZER (TOP CENTER) ================= */}
        <HighlightGroup partKey="atomizer">
          <g data-testid="millikan-part-atomizer">
            {/* Atomizer nozzle tube */}
            <path
              d="M 426 86 L 474 86 L 474 134 L 460 134 L 460 112 L 426 112 Z"
              fill="#1e293b"
              stroke="#94a3b8"
              strokeWidth="1.4"
            />
            {/* Squeeze rubber bulb */}
            <ellipse
              cx="388"
              cy="99"
              rx="38"
              ry="20"
              fill="#7c2d12"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
            <text
              x="388"
              y="102.5"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Atomizer
            </text>
            {/* Oil reservoir bottle */}
            <rect x="484" y="88" width="54" height="36" rx="5" fill="#1e293b" stroke="#d97706" strokeWidth="1.3" />
            <rect x="488" y="104" width="46" height="16" rx="2" fill="#f59e0b" fillOpacity="0.45" />
            <text x="511" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              Oil
            </text>
            <text
              x="450"
              y="62"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11.6"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Oil Atomizer &amp; Spray Chamber
            </text>
            {/* Fine mist droplets entering upper chamber */}
            {[
              { x: 432, y: 168 },
              { x: 446, y: 174 },
              { x: 462, y: 166 },
              { x: 450, y: 186 },
              { x: 438, y: 192 },
            ].map((p, idx) => (
              <circle key={idx} cx={p.x} cy={p.y} r="2" fill="#fbbf24" fillOpacity="0.7" />
            ))}
          </g>
        </HighlightGroup>

        {/* ================= 5. PARALLEL BRASS PLATES & ACTIVE DROP (CENTER) ================= */}
        <HighlightGroup partKey="parallelPlates">
          <g data-testid="millikan-part-parallel-plates">
            {/* Insulating ebonite spacer posts */}
            <rect x="328" y="220" width="16" height="92" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
            <rect x="556" y="220" width="16" height="92" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />

            {/* Upper (+) Brass Plate with central pinhole */}
            <rect x="320" y="204" width="122" height="16" rx="3" fill="url(#modBrassPlate)" stroke="#fef3c7" strokeWidth="1.1" />
            <rect x="458" y="204" width="122" height="16" rx="3" fill="url(#modBrassPlate)" stroke="#fef3c7" strokeWidth="1.1" />
            <text x="334" y="196" fill="#fde68a" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Upper Plate (+)
            </text>
            <text x="564" y="196" textAnchor="end" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              Pinhole
            </text>

            {/* Lower (-) Brass Plate */}
            <rect x="320" y="312" width="260" height="16" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <text x="334" y="344" fill="#cbd5e1" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Lower Plate (−)
            </text>
            <text x="576" y="344" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              Gap d = {MILLIKAN_CONSTANTS.plateSeparationMm.toFixed(1)} mm
            </text>

            {/* Uniform Electric Field Lines when Field ON */}
            {state.fieldOn &&
              [370, 410, 490, 530].map((fx) => (
                <g key={fx} opacity="0.45">
                  <line
                    x1={fx}
                    y1="224"
                    x2={fx}
                    y2="306"
                    stroke="#38bdf8"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <polygon points={`${fx},308 ${fx - 3.5},301 ${fx + 3.5},301`} fill="#38bdf8" />
                </g>
              ))}

            {/* Active Oil Drop inside gap with force vectors */}
            <g data-testid="millikan-chamber-drop">
              {/* Upward Electric Force Vector Fe = qV/d (when Field ON) */}
              {state.fieldOn && feArrowLen > 0 && (
                <g>
                  <line
                    x1="450"
                    y1={chamberDropY - 8}
                    x2="450"
                    y2={chamberDropY - 8 - feArrowLen}
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                  />
                  <polygon
                    points={`450,${chamberDropY - 12 - feArrowLen} 445.5,${chamberDropY - 5 - feArrowLen} 454.5,${chamberDropY - 5 - feArrowLen}`}
                    fill="#38bdf8"
                  />
                  <text
                    x="462"
                    y={chamberDropY - 8 - feArrowLen / 2 + 3}
                    fill="#7dd3fc"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    qV/d
                  </text>
                </g>
              )}

              {/* Downward Effective Weight Vector mg */}
              <g>
                <line
                  x1="450"
                  y1={chamberDropY + 8}
                  x2="450"
                  y2={chamberDropY + 8 + mgArrowLen}
                  stroke="#f59e0b"
                  strokeWidth="2.2"
                />
                <polygon
                  points={`450,${chamberDropY + 12 + mgArrowLen} 445.5,${chamberDropY + 5 + mgArrowLen} 454.5,${chamberDropY + 5 + mgArrowLen}`}
                  fill="#f59e0b"
                />
                <text
                  x="462"
                  y={chamberDropY + 10 + mgArrowLen / 2 + 3}
                  fill="#fde68a"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  mg
                </text>
              </g>

              {/* Glowing oil drop sphere */}
              <circle cx="450" cy={chamberDropY} r="11" fill="url(#modDropGlow)" />
              <circle
                cx="450"
                cy={chamberDropY}
                r="5.5"
                fill={activeDrop.dotHex}
                stroke="#ffffff"
                strokeWidth="1.2"
              />
            </g>

            {/* Formula reminder bar inside lower chamber */}
            <text
              x="450"
              y="382"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {state.fieldOn
                ? 'At balance (v = 0): qV/d = mg  ⇒  q = mgd / V'
                : 'Field OFF: 6πηrv_f = mg  ⇒  r from Stokes law'}
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 6. VIEWING MICROSCOPE & CALIBRATED RETICULE (RIGHT, Desktop) ================= */}
        {!isPhone && (
        <HighlightGroup partKey="microscope">
          <g data-testid="millikan-part-microscope">
            {/* Optical sightline connector from chamber to microscope */}
            <line x1="596" y1="266" x2="644" y2="236" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 3" />

            <rect
              x="644"
              y="62"
              width="252"
              height="390"
              rx="12"
              fill="#111827"
              stroke={state.isBalanced ? '#10b981' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <text
              x="770"
              y="86"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Viewing Microscope Reticule
            </text>
            <text
              x="770"
              y="104"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Active: {activeDrop.label} · Span s = {MILLIKAN_CONSTANTS.fallDistanceMm.toFixed(2)} mm
            </text>

            {/* Circular dark-field eyepiece viewport */}
            <circle
              cx="770"
              cy="236"
              r="98"
              fill="#060a13"
              stroke="#334155"
              strokeWidth="2.5"
            />
            {/* Calibrated horizontal eyepiece crosshairs (0.00 to 0.50 mm) */}
            <line x1="686" y1="186" x2="854" y2="186" stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="1.2" />
            <line x1="696" y1="211" x2="844" y2="211" stroke="#334155" strokeWidth="0.9" strokeDasharray="3 3" />
            <line x1="678" y1="236" x2="862" y2="236" stroke="#10b981" strokeOpacity="0.55" strokeWidth="1.1" strokeDasharray="4 3" />
            <line x1="696" y1="261" x2="844" y2="261" stroke="#334155" strokeWidth="0.9" strokeDasharray="3 3" />
            <line x1="686" y1="286" x2="854" y2="286" stroke="#f59e0b" strokeOpacity="0.65" strokeWidth="1.2" />
            {/* Vertical center scale line */}
            <line x1="770" y1="146" x2="770" y2="326" stroke="#334155" strokeWidth="0.9" />

            {/* Reticule scale labels */}
            <text x="692" y="182" fill="#7dd3fc" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              0.00 mm
            </text>
            <text x="692" y="298" fill="#fde68a" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              0.50 mm
            </text>

            {/* Magnified bright star-like oil drop */}
            <circle cx="770" cy={reticleDropY} r="14" fill="url(#modDropGlow)" />
            <circle
              cx="770"
              cy={reticleDropY}
              r="5.5"
              fill={activeDrop.dotHex}
              stroke="#ffffff"
              strokeWidth="1.2"
              data-testid="millikan-reticle-drop"
            />

            {/* Velocity direction chevron beside magnified drop */}
            {!state.isBalanced && (
              <path
                d={
                  state.motionState === 'falling'
                    ? `M 792 ${reticleDropY - 8} L 792 ${reticleDropY + 8} M 787 ${reticleDropY + 3} L 792 ${reticleDropY + 9} L 797 ${reticleDropY + 3}`
                    : `M 792 ${reticleDropY + 8} L 792 ${reticleDropY - 8} M 787 ${reticleDropY - 3} L 792 ${reticleDropY - 9} L 797 ${reticleDropY - 3}`
                }
                fill="none"
                stroke={state.motionState === 'falling' ? '#fbbf24' : '#38bdf8'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Live Velocity & Stopwatch Readout Cards inside Microscope Panel */}
            <rect x="664" y="352" width="212" height="36" rx="6" fill="#0b1120" stroke="#1e293b" />
            <text
              x="770"
              y="374"
              textAnchor="middle"
              fill={
                state.isBalanced
                  ? '#34d399'
                  : state.motionState === 'falling'
                  ? '#fde68a'
                  : '#7dd3fc'
              }
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="millikan-svg-velocity"
            >
              v = {state.netVelocityMmS > 0 ? '+' : ''}
              {state.netVelocityMmS.toFixed(3)} mm/s
            </text>

            <rect x="664" y="398" width="212" height="36" rx="6" fill="#0b1120" stroke={hasFallTime ? '#10b981' : '#334155'} />
            <text
              x="770"
              y="420"
              textAnchor="middle"
              fill={hasFallTime ? '#a7f3d0' : '#94a3b8'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              data-testid="millikan-svg-falltime"
            >
              {hasFallTime && fallMeasurement
                ? `t_f = ${fallMeasurement.fallTimeS.toFixed(2)} s · r = ${fallMeasurement.radiusUm.toFixed(3)} μm`
                : 't_f: not measured yet'}
            </text>
          </g>
        </HighlightGroup>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
