import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';
import {
  POB_COILS,
  POB_RHEOSTAT_PLUGS,
  PobBridgeState,
  PobRatioOhm,
  clamp,
} from '../utils/postOfficeBox';

interface PostOfficeBoxSvgProps {
  state: PobBridgeState;
  removedPlugIds: string[];
}

const P_PLUGS: PobRatioOhm[] = [1000, 100, 10];
const Q_PLUGS: PobRatioOhm[] = [10, 100, 1000];

/**
 * Computes pointer tip for center-zero galvanometer dial.
 * -30 div -> -148 deg (left), 0 div -> -90 deg (up), +30 div -> -32 deg (right).
 */
function galvNeedleTip(
  cx: number,
  cy: number,
  radius: number,
  galvDiv: number
): { x: number; y: number } {
  const frac = clamp(galvDiv / 30, -1, 1);
  const angleDeg = -90 + frac * 58;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export const PostOfficeBoxSvg: React.FC<PostOfficeBoxSvgProps> = ({
  state,
  removedPlugIds,
}) => {
  const activeCoil = POB_COILS[state.coilId];
  const removedSet = new Set(removedPlugIds);
  const bothKeysClosed = state.batteryKeyClosed && state.galvKeyClosed;

  const statusText = !state.batteryKeyClosed
    ? 'KEY K₁ OPEN (NO POWER)'
    : !state.galvKeyClosed
    ? 'KEY K₂ OPEN (GALV OFF)'
    : state.outOfBoxRange
    ? 'RATIO OUT OF BOX RANGE'
    : state.isBalanced
    ? 'NULL BALANCED (G = 0)'
    : 'BRIDGE UNBALANCED';

  const statusStroke = !bothKeysClosed
    ? '#f59e0b'
    : state.outOfBoxRange
    ? '#f43f5e'
    : state.isBalanced
    ? '#10b981'
    : '#38bdf8';

  const statusDot = !bothKeysClosed
    ? '#fbbf24'
    : state.outOfBoxRange
    ? '#fb7185'
    : state.isBalanced
    ? '#34d399'
    : '#38bdf8';

  const statusFill = !bothKeysClosed
    ? '#fde68a'
    : state.outOfBoxRange
    ? '#fda4af'
    : state.isBalanced
    ? '#a7f3d0'
    : '#bae6fd';

  const wirePower = state.batteryKeyClosed ? '#f59e0b' : '#475569';
  const wireGalv = !bothKeysClosed
    ? '#475569'
    : state.isBalanced
    ? '#34d399'
    : '#38bdf8';

  const galvCx = 767;
  const galvCy = 266;
  const galvTip = galvNeedleTip(galvCx, galvCy, 29, state.galvanometerDiv);

  const row1Plugs = POB_RHEOSTAT_PLUGS.slice(0, 8);
  const row2Plugs = POB_RHEOSTAT_PLUGS.slice(8, 16);

  const isPhone = useIsPhone();
  const mobileGalvTip = galvNeedleTip(72, 60, 34, state.galvanometerDiv);

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
          Galvanometer, Coil X &amp; Cell
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: statusFill }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: statusDot }} />
          {statusText}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <svg viewBox="16 14 112 64" className="w-28 h-16 shrink-0 select-none" aria-hidden="true">
          <path d="M 24 64 A 48 48 0 0 1 120 64 Z" fill="#060a13" stroke="#334155" strokeWidth="1.5" />
          {[-30, -15, 0, 15, 30].map((div) => {
            const p1 = galvNeedleTip(72, 60, 44, div);
            const p2 = galvNeedleTip(72, 60, 36, div);
            return (
              <line
                key={div}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={div === 0 ? '#34d399' : '#94a3b8'}
                strokeWidth={div === 0 ? '2.4' : '1.4'}
              />
            );
          })}
          <line
            x1="72"
            y1="60"
            x2={mobileGalvTip.x}
            y2={mobileGalvTip.y}
            stroke={state.isBalanced ? '#34d399' : '#f43f5e'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="72" cy="60" r="4" fill="#e2e8f0" />
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Galvanometer (G)</span>
            <span
              className="font-bold"
              style={{
                color: !bothKeysClosed ? '#94a3b8' : state.isBalanced ? '#34d399' : '#38bdf8',
              }}
            >
              {state.galvanometerDiv > 0 ? '+' : ''}
              {state.galvanometerDiv.toFixed(1)} div
            </span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Unknown Coil</span>
            <span className="font-semibold text-slate-100">{activeCoil.shortLabel} (C–D)</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">DC Cell (2.0 V)</span>
            <span style={{ color: state.batteryKeyClosed ? '#fde68a' : '#94a3b8' }} className="font-semibold">
              {state.batteryKeyClosed ? 'Energized (K₁ IN)' : 'Open (K₁ OFF)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Post Office Box Wheatstone Bridge"
      testIdPrefix="pob-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '14 38 624 436' : '14 4 892 470'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Post Office Box Wheatstone bridge apparatus showing ratio arms P and Q, rheostat arm R brass plugs, tapping keys K1 and K2, external unknown coil X, centre-zero galvanometer G, and 2 V DC cell"
        data-testid="post-office-box-svg"
      >
        <defs>
          <linearGradient id="pobBenchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#0b1120" />
          </linearGradient>
          <linearGradient id="pobWoodGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a1f18" />
            <stop offset="100%" stopColor="#1b1410" />
          </linearGradient>
          <linearGradient id="pobBrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>

        {/* Lab bench background */}
        <rect width="920" height="484" fill="url(#pobBenchGrad)" rx="8" />

        {/* Header title, status pill, and right-channel wires (Desktop only) */}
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
          POST OFFICE BOX — WHEATSTONE BRIDGE IN A BOX
        </text>

        {/* Top-right live status pill */}
        <g>
          <rect
            x="668"
            y="10"
            width="228"
            height="24"
            rx="6"
            fill="#0b1120"
            stroke={statusStroke}
            strokeWidth="1.2"
          />
          <circle cx="683" cy="22" r="4" fill={statusDot} />
          <text
            x="694"
            y="25.5"
            fill={statusFill}
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            data-testid="pob-svg-status"
          >
            {statusText}
          </text>
        </g>

        {/* ================= EXTERNAL CONNECTING WIRES (RIGHT CHANNEL, ZERO TEXT OVERLAP) ================= */}
        <g
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Unknown Coil X leads from box right edge (C & D) */}
          <path d="M 606 112 L 646 112" stroke={activeCoil.wireHex} />
          <path d="M 606 146 L 646 146" stroke={activeCoil.wireHex} />
          {/* Galvanometer leads from box B/K2 side */}
          <path d="M 606 242 L 646 242" stroke={wireGalv} />
          <path d="M 606 290 L 646 290" stroke={wireGalv} />
          {/* External DC Battery leads from box A/K1 side */}
          <path d="M 606 392 L 646 392" stroke={wirePower} />
          <path d="M 606 426 L 646 426" stroke={wirePower} />
        </g>
        </>
        )}

        {/* ================= MAIN WOODEN POST OFFICE BOX ================= */}
        <rect
          x="26"
          y="48"
          width="580"
          height="418"
          rx="12"
          fill="url(#pobWoodGrad)"
          stroke="#78350f"
          strokeWidth="2"
        />
        {/* Ebonite top deck inside wooden box */}
        <rect
          x="40"
          y="62"
          width="552"
          height="390"
          rx="8"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="1.4"
        />

        {/* Brass binding terminals on right edge (C, D, G+, G-, +, -) */}
        {[
          { y: 112, label: 'C', color: '#fde68a' },
          { y: 146, label: 'D', color: '#fde68a' },
          { y: 242, label: 'B', color: '#bae6fd' },
          { y: 290, label: 'K₂', color: '#bae6fd' },
          { y: 392, label: 'A', color: '#fca5a5' },
          { y: 426, label: 'K₁', color: '#cbd5e1' },
        ].map((t) => (
          <g key={t.label}>
            <circle
              cx="606"
              cy={t.y}
              r="5.5"
              fill="url(#pobBrass)"
              stroke="#fef3c7"
              strokeWidth="1.1"
            />
            <text
              x="626"
              y={t.y - 6}
              textAnchor="middle"
              fill={t.color}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {t.label}
            </text>
          </g>
        ))}

        {/* ================= 1. RATIO ARMS P & Q (TOP ROW) ================= */}
        <HighlightGroup partKey="ratioArms">
          <g data-testid="pob-part-ratio-arms">
            <rect
              x="54"
              y="76"
              width="524"
              height="94"
              rx="8"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.3"
            />
            {/* Arm P Header & Plugs */}
            <text
              x="184"
              y="95"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="pob-svg-p-label"
            >
              Ratio Arm P (A–B) = {state.ratioPOhm} Ω
            </text>
            {/* Brass bus bar under Arm P */}
            <rect x="74" y="108" width="220" height="34" rx="5" fill="#1e293b" stroke="#92400e" strokeWidth="1.2" />
            {P_PLUGS.map((ohm, idx) => {
              const cx = 114 + idx * 70;
              const isRemoved = state.ratioPOhm === ohm;
              return (
                <g key={`p-${ohm}`}>
                  <circle
                    cx={cx}
                    cy="125"
                    r="11.5"
                    fill={isRemoved ? '#0b1120' : 'url(#pobBrass)'}
                    stroke={isRemoved ? '#fbbf24' : '#78350f'}
                    strokeWidth={isRemoved ? '2.2' : '1.4'}
                    strokeDasharray={isRemoved ? '3 2' : undefined}
                  />
                  {!isRemoved && <circle cx={cx} cy="125" r="4.5" fill="#0f172a" />}
                  <text
                    x={cx}
                    y="158"
                    textAnchor="middle"
                    fill={isRemoved ? '#fbbf24' : '#94a3b8'}
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={isRemoved ? '700' : '500'}
                  >
                    {ohm} Ω{isRemoved ? ' (OUT)' : ''}
                  </text>
                </g>
              );
            })}

            {/* Center junction divider B */}
            <line x1="316" y1="84" x2="316" y2="162" stroke="#334155" strokeWidth="1.2" strokeDasharray="3 3" />

            {/* Arm Q Header & Plugs */}
            <text
              x="448"
              y="95"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="pob-svg-q-label"
            >
              Ratio Arm Q (B–C) = {state.ratioQOhm} Ω
            </text>
            {/* Brass bus bar under Arm Q */}
            <rect x="338" y="108" width="220" height="34" rx="5" fill="#1e293b" stroke="#0369a1" strokeWidth="1.2" />
            {Q_PLUGS.map((ohm, idx) => {
              const cx = 378 + idx * 70;
              const isRemoved = state.ratioQOhm === ohm;
              return (
                <g key={`q-${ohm}`}>
                  <circle
                    cx={cx}
                    cy="125"
                    r="11.5"
                    fill={isRemoved ? '#0b1120' : 'url(#pobBrass)'}
                    stroke={isRemoved ? '#38bdf8' : '#78350f'}
                    strokeWidth={isRemoved ? '2.2' : '1.4'}
                    strokeDasharray={isRemoved ? '3 2' : undefined}
                  />
                  {!isRemoved && <circle cx={cx} cy="125" r="4.5" fill="#0f172a" />}
                  <text
                    x={cx}
                    y="158"
                    textAnchor="middle"
                    fill={isRemoved ? '#38bdf8' : '#94a3b8'}
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={isRemoved ? '700' : '500'}
                  >
                    {ohm} Ω{isRemoved ? ' (OUT)' : ''}
                  </text>
                </g>
              );
            })}
          </g>
        </HighlightGroup>

        {/* ================= 2. RHEOSTAT ARM R (16 STANDARD PLUGS, 2 ROWS) ================= */}
        <HighlightGroup partKey="rheostatArm">
          <g data-testid="pob-part-rheostat-arm">
            <rect
              x="54"
              y="182"
              width="524"
              height="172"
              rx="8"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.3"
            />
            <text
              x="70"
              y="202"
              fill="#e2e8f0"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="pob-svg-r-label"
            >
              Rheostat Arm R (A–D) = {state.rheostatROhm.toLocaleString()} Ω
            </text>
            <text
              x="564"
              y="202"
              textAnchor="end"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              Gold = IN · Open Ring = PULLED OUT
            </text>

            {/* Row 1 Brass Bar (1, 2, 2, 5, 10, 20, 20, 50 Ω) */}
            <rect x="68" y="216" width="496" height="34" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="1.1" />
            {row1Plugs.map((plug, idx) => {
              const cx = 99 + idx * 62;
              const isOut = removedSet.has(plug.id);
              return (
                <g key={plug.id}>
                  <circle
                    cx={cx}
                    cy="233"
                    r="10"
                    fill={isOut ? '#0b1120' : 'url(#pobBrass)'}
                    stroke={isOut ? '#fbbf24' : '#78350f'}
                    strokeWidth={isOut ? '2' : '1.2'}
                    strokeDasharray={isOut ? '3 2' : undefined}
                  />
                  {!isOut && <circle cx={cx} cy="233" r="3.8" fill="#0f172a" />}
                  <text
                    x={cx}
                    y="265"
                    textAnchor="middle"
                    fill={isOut ? '#fde68a' : '#94a3b8'}
                    fontSize="10.3"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={isOut ? '700' : '500'}
                  >
                    {plug.ohm}
                  </text>
                </g>
              );
            })}

            {/* Row 2 Brass Bar (100, 200, 200, 500, 1000, 2000, 2000, 5000 Ω) */}
            <rect x="68" y="282" width="496" height="34" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="1.1" />
            {row2Plugs.map((plug, idx) => {
              const cx = 99 + idx * 62;
              const isOut = removedSet.has(plug.id);
              return (
                <g key={plug.id}>
                  <circle
                    cx={cx}
                    cy="299"
                    r="10"
                    fill={isOut ? '#0b1120' : 'url(#pobBrass)'}
                    stroke={isOut ? '#fbbf24' : '#78350f'}
                    strokeWidth={isOut ? '2' : '1.2'}
                    strokeDasharray={isOut ? '3 2' : undefined}
                  />
                  {!isOut && <circle cx={cx} cy="299" r="3.8" fill="#0f172a" />}
                  <text
                    x={cx}
                    y="331"
                    textAnchor="middle"
                    fill={isOut ? '#fde68a' : '#94a3b8'}
                    fontSize="10.3"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={isOut ? '700' : '500'}
                  >
                    {plug.ohm}
                  </text>
                </g>
              );
            })}

            {/* Bottom note */}
            <text
              x="316"
              y="347"
              textAnchor="middle"
              fill="#64748b"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              Infinity plug (∞) seated tightly · Balance condition: P / Q = R / X
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 3. BUILT-IN TAPPING KEYS K1 & K2 ================= */}
        <HighlightGroup partKey="tappingKeys">
          <g data-testid="pob-part-tapping-keys">
            <rect
              x="54"
              y="366"
              width="524"
              height="74"
              rx="8"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.3"
            />

            {/* Battery Key K1 (left) */}
            <g>
              <rect
                x="74"
                y="380"
                width="226"
                height="46"
                rx="6"
                fill="#0b1120"
                stroke={state.batteryKeyClosed ? '#10b981' : '#f59e0b'}
                strokeWidth="1.4"
              />
              {/* Brass spring blade */}
              <line
                x1="92"
                y1="406"
                x2="146"
                y2={state.batteryKeyClosed ? 406 : 395}
                stroke="#fbbf24"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="146" cy="409" r="3.5" fill="#94a3b8" />
              <rect
                x="139"
                y={state.batteryKeyClosed ? 394 : 383}
                width="14"
                height="9"
                rx="2"
                fill="#1e293b"
                stroke="#cbd5e1"
                strokeWidth="1.1"
              />
              <text
                x="166"
                y="399"
                fill="#e2e8f0"
                fontSize="11.6"
                fontFamily="DM Sans, sans-serif"
                fontWeight="700"
              >
                Battery Key K₁
              </text>
              <text
                x="166"
                y="415"
                fill={state.batteryKeyClosed ? '#34d399' : '#fbbf24'}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {state.batteryKeyClosed ? 'PRESSED (1st)' : 'OPEN'}
              </text>
            </g>

            {/* Galvanometer Key K2 (right) */}
            <g>
              <rect
                x="332"
                y="380"
                width="226"
                height="46"
                rx="6"
                fill="#0b1120"
                stroke={state.galvKeyClosed ? '#38bdf8' : '#f59e0b'}
                strokeWidth="1.4"
              />
              {/* Brass spring blade */}
              <line
                x1="350"
                y1="406"
                x2="404"
                y2={state.galvKeyClosed ? 406 : 395}
                stroke="#38bdf8"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="404" cy="409" r="3.5" fill="#94a3b8" />
              <rect
                x="397"
                y={state.galvKeyClosed ? 394 : 383}
                width="14"
                height="9"
                rx="2"
                fill="#1e293b"
                stroke="#cbd5e1"
                strokeWidth="1.1"
              />
              <text
                x="424"
                y="399"
                fill="#e2e8f0"
                fontSize="11.6"
                fontFamily="DM Sans, sans-serif"
                fontWeight="700"
              >
                Galv. Key K₂
              </text>
              <text
                x="424"
                y="415"
                fill={state.galvKeyClosed ? '#38bdf8' : '#fbbf24'}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {state.galvKeyClosed ? 'PRESSED (2nd)' : 'OPEN'}
              </text>
            </g>
          </g>
        </HighlightGroup>

        {/* ================= 4-6. RIGHT EXTERNAL COMPONENTS (Desktop only) ================= */}
        {!isPhone && (
        <>
        <HighlightGroup partKey="unknownCoil">
          <g data-testid="pob-part-unknown-coil">
            <rect
              x="646"
              y="54"
              width="250"
              height="120"
              rx="10"
              fill="#111827"
              stroke={activeCoil.wireHex}
              strokeWidth="1.6"
            />
            <text
              x="771"
              y="76"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
              data-testid="pob-svg-coil-label"
            >
              Unknown Resistance ({activeCoil.shortLabel})
            </text>

            {/* Resistance coil windings across terminals C & D */}
            <circle cx="670" cy="116" r="5" fill="url(#pobBrass)" stroke="#fef3c7" strokeWidth="1" />
            <circle cx="872" cy="116" r="5" fill="url(#pobBrass)" stroke="#fef3c7" strokeWidth="1" />
            <path
              d="M 675 116 L 696 116 L 704 98 L 718 134 L 732 98 L 746 134 L 760 98 L 774 134 L 788 98 L 802 134 L 816 98 L 830 134 L 840 116 L 867 116"
              fill="none"
              stroke={activeCoil.wireHex}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Non-leaking tag (NEVER shows true X₀!) */}
            <rect
              x="695"
              y="144"
              width="152"
              height="20"
              rx="4"
              fill="#0b1120"
              stroke="#334155"
            />
            <text
              x="771"
              y="157.5"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Unknown X = R · Q / P
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 5. CENTRE-ZERO GALVANOMETER (MIDDLE-RIGHT) ================= */}
        <HighlightGroup partKey="galvanometer">
          <g data-testid="pob-part-galvanometer">
            <rect
              x="646"
              y="190"
              width="250"
              height="144"
              rx="10"
              fill="#111827"
              stroke={state.isBalanced ? '#10b981' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <text
              x="771"
              y="212"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Centre-Zero Galvanometer (G)
            </text>

            {/* Semicircular dial */}
            <path
              d="M 719 270 A 48 48 0 0 1 815 270 Z"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {[-30, -15, 0, 15, 30].map((div) => {
              const p1 = galvNeedleTip(galvCx, galvCy, 43, div);
              const p2 = galvNeedleTip(galvCx, galvCy, 36, div);
              return (
                <line
                  key={div}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={div === 0 ? '#34d399' : '#94a3b8'}
                  strokeWidth={div === 0 ? '2.2' : '1.2'}
                />
              );
            })}
            <text x="724" y="266" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              −30
            </text>
            <text
              x={galvCx}
              y="233"
              textAnchor="middle"
              fill="#34d399"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              0
            </text>
            <text x="810" y="266" textAnchor="end" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              +30
            </text>

            {/* Animated needle */}
            <line
              x1={galvCx}
              y1={galvCy}
              x2={galvTip.x}
              y2={galvTip.y}
              stroke={state.isBalanced ? '#34d399' : '#f43f5e'}
              strokeWidth="2.5"
              strokeLinecap="round"
              data-testid="pob-galv-needle"
            />
            <circle cx={galvCx} cy={galvCy} r="4" fill="#e2e8f0" />

            {/* Digital readout */}
            <rect x="706" y="298" width="122" height="24" rx="4" fill="#0b1120" stroke="#1e293b" />
            <text
              x={galvCx}
              y="314"
              textAnchor="middle"
              fill={
                !bothKeysClosed
                  ? '#94a3b8'
                  : state.isBalanced
                  ? '#34d399'
                  : '#38bdf8'
              }
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="pob-svg-galv-readout"
            >
              G = {state.galvanometerDiv > 0 ? '+' : ''}
              {state.galvanometerDiv.toFixed(1)} div
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 6. EXTERNAL DC BATTERY (BOTTOM-RIGHT) ================= */}
        <HighlightGroup partKey="dcBattery">
          <g data-testid="pob-part-dc-battery">
            <rect
              x="646"
              y="350"
              width="250"
              height="116"
              rx="10"
              fill="#111827"
              stroke={state.batteryKeyClosed ? '#f59e0b' : '#475569'}
              strokeWidth="1.6"
            />
            <text
              x="771"
              y="374"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              DC Cell (2.0 V Supply)
            </text>

            {/* Cell plates schematic */}
            <line x1="704" y1="408" x2="736" y2="408" stroke={wirePower} strokeWidth="2.4" />
            <line x1="736" y1="392" x2="736" y2="424" stroke="#ef4444" strokeWidth="2.8" />
            <line x1="750" y1="398" x2="750" y2="418" stroke="#94a3b8" strokeWidth="3.4" />
            <line x1="772" y1="392" x2="772" y2="424" stroke="#ef4444" strokeWidth="2.8" />
            <line x1="786" y1="398" x2="786" y2="418" stroke="#94a3b8" strokeWidth="3.4" />
            <line x1="786" y1="408" x2="836" y2="408" stroke={wirePower} strokeWidth="2.4" />

            <text x="692" y="412" fill="#fca5a5" fontSize="13.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              +
            </text>
            <text x="844" y="413" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              −
            </text>

            <text
              x="771"
              y="448"
              textAnchor="middle"
              fill={state.batteryKeyClosed ? '#fde68a' : '#94a3b8'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {state.batteryKeyClosed
                ? 'Bridge Energized via K₁'
                : 'Open K₁ between readings'}
            </text>
          </g>
        </HighlightGroup>
        </>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
