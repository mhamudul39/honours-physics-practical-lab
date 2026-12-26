import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  BRIDGE_CURRENT_MA,
  BRIDGE_WIRE_MID_CM,
  BRIDGE_WIRE_RHO_OHM_PER_CM,
  BathMode,
  BridgeState,
  formatBathLabel,
} from '../utils/platinumThermometer';

interface PlatinumThermometerSvgProps {
  bathMode: BathMode;
  knownTempC: number;
  boxResistanceOhm: number;
  jockeyPosCm: number;
  bridge: BridgeState;
}

export const PlatinumThermometerSvg: React.FC<PlatinumThermometerSvgProps> = ({
  bathMode,
  knownTempC,
  boxResistanceOhm,
  jockeyPosCm,
  bridge,
}) => {
  // Bridge wire spans x = 68 (0 cm) to x = 372 (100 cm); midpoint 50 cm is at x = 220
  const wireX0 = 68;
  const wireX1 = 372;
  const wireSpan = wireX1 - wireX0;
  const jockeyX = wireX0 + (jockeyPosCm / 100) * wireSpan;

  // Galvanometer needle angle: −10 div -> −52°, 0 div -> 0° (straight up), +10 div -> +52°
  const needleAngleDeg = bridge.galvanometerDiv * 5.2;

  const isIce = bathMode === 'known' && Math.abs(knownTempC) < 0.5;
  const isSteam = bathMode === 'known' && Math.abs(knownTempC - 100) < 0.5;
  const isUnknown = bathMode === 'unknown';

  const bathFill = isUnknown
    ? '#312e81'
    : isIce
    ? '#0c4a6e'
    : isSteam
    ? '#7f1d1d'
    : knownTempC >= 60
    ? '#7c2d12'
    : '#0f4c5c';

  const bathStroke = isUnknown
    ? '#818cf8'
    : isIce
    ? '#38bdf8'
    : isSteam
    ? '#f87171'
    : knownTempC >= 60
    ? '#fb923c'
    : '#22d3ee';

  const bathBadgeText = isUnknown
    ? 'Unknown Bath (?°C)'
    : formatBathLabel(bathMode, knownTempC);

  const shiftCm = jockeyPosCm - BRIDGE_WIRE_MID_CM;

  const statusText = !bridge.isNullInRange
    ? 'Null Out of Wire Range'
    : bridge.isBalanced
    ? 'Bridge Balanced (Null)'
    : bridge.galvanometerDiv > 0
    ? 'Deflection Right (+)'
    : 'Deflection Left (−)';

  const statusStroke = !bridge.isNullInRange
    ? '#ef4444'
    : bridge.isBalanced
    ? '#10b981'
    : '#f59e0b';

  const statusTextColor = !bridge.isNullInRange
    ? '#fca5a5'
    : bridge.isBalanced
    ? '#6ee7b7'
    : '#fde68a';

  // Deflection meter bar position inside status card (x = 658..866, mid = 762)
  const meterMidX = 762;
  const meterHalfW = 98;
  const markerX = meterMidX + (bridge.galvanometerDiv / 10) * meterHalfW;

  const hintText = !bridge.isNullInRange
    ? 'Change R_box to bring null onto wire'
    : bridge.isBalanced
    ? 'Balanced — click Add Reading below'
    : bridge.galvanometerDiv > 0
    ? 'Slide jockey left (smaller l) to null'
    : 'Slide jockey right (larger l) to null';

  const isPhone = useIsPhone();

  const mobilePanel = (
    <MobileReadoutPanel
      title="Bridge Balance & Readout"
      statusText={statusText}
      statusColor={statusStroke}
      items={[
        {
          label: 'Bath Mode',
          value: isUnknown ? 'Unknown (?°C)' : `${knownTempC.toFixed(1)}°C`,
          color: isUnknown ? '#a5b4fc' : '#7dd3fc',
        },
        {
          label: 'Resistance Box (R)',
          value: `${boxResistanceOhm.toFixed(1)} Ω`,
          color: '#fbbf24',
        },
        {
          label: 'Jockey (l)',
          value: `${jockeyPosCm.toFixed(2)} cm (${shiftCm >= 0 ? '+' : ''}${shiftCm.toFixed(1)})`,
          color: '#e2e8f0',
        },
        {
          label: 'Galvanometer',
          value: bridge.isBalanced
            ? '0.00 div (Null)'
            : `${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(2)} div`,
          color: bridge.isBalanced ? '#6ee7b7' : '#fca5a5',
        },
        {
          label: 'Bridge Rₜ',
          value: `${bridge.bridgeResistanceOhm.toFixed(3)} Ω`,
          color: bridge.isBalanced ? '#fbbf24' : '#94a3b8',
        },
      ]}
      hint={hintText}
      hintHighlight={bridge.isBalanced}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Platinum Resistance Thermometer Bridge"
      testIdPrefix="platinum-thermometer-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '8 4 608 436' : '8 4 902 436'}
      className="w-full h-auto block select-none"
      data-testid="platinum-thermometer-apparatus-svg"
      role="img"
      aria-label={`Callendar and Griffiths bridge with Platinum Resistance Thermometer in ${bathBadgeText}, resistance box ${boxResistanceOhm.toFixed(1)} ohms, jockey at ${jockeyPosCm.toFixed(2)} cm, galvanometer ${bridge.galvanometerDiv.toFixed(2)} divisions`}
    >
      <defs>
        <pattern id="prt-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.7" />
        </pattern>
        <linearGradient id="prt-bath-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bathFill} stopOpacity="0.65" />
          <stop offset="100%" stopColor={bathFill} stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Lab Canvas Background */}
      <rect x="0" y="0" width="920" height="450" fill="#0f172a" />
      <rect x="0" y="0" width="612" height="430" fill="url(#prt-grid)" opacity="0.6" />

      {/* ================================================================= */}
      {/* 1. EQUAL RATIO ARMS (P = Q) & LOW-CURRENT SUPPLY (ratioArms)      */}
      {/* ================================================================= */}
      <HighlightGroup partKey="ratioArms">
        {/* Top supply loop */}
        <path
          d="M 68 88 L 68 38 L 116 38 M 324 38 L 372 38 L 372 88"
          fill="none"
          stroke="#64748b"
          strokeWidth="1.8"
        />
        {/* Low-Current Supply + Tapping Key Card */}
        <rect
          x="116"
          y="20"
          width="208"
          height="36"
          rx="6"
          fill="#0b1120"
          stroke="#38bdf8"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        {/* Simple battery symbol on left of card */}
        <line x1="130" y1="30" x2="130" y2="46" stroke="#38bdf8" strokeWidth="2.2" />
        <line x1="136" y1="34" x2="136" y2="42" stroke="#94a3b8" strokeWidth="2.2" />
        <text
          x="228"
          y="36"
          textAnchor="middle"
          fill="#bae6fd"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Low-Current Cell ({BRIDGE_CURRENT_MA.toFixed(0)} mA)
        </text>
        <text
          x="228"
          y="49"
          textAnchor="middle"
          fill="#64748b"
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          Key K · Avoids Self-Heating
        </text>

        {/* Main top bridge rail connecting Left -> P -> B -> Q -> Right */}
        <line x1="68" y1="88" x2="372" y2="88" stroke="#94a3b8" strokeWidth="2" />

        {/* Ratio Arm P = 10 Ω */}
        <rect
          x="94"
          y="74"
          width="90"
          height="28"
          rx="5"
          fill="#111827"
          stroke="#94a3b8"
          strokeWidth="1.4"
        />
        <text
          x="139"
          y="92"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          P = 10 Ω
        </text>

        {/* Ratio Arm Q = 10 Ω */}
        <rect
          x="256"
          y="74"
          width="90"
          height="28"
          rx="5"
          fill="#111827"
          stroke="#94a3b8"
          strokeWidth="1.4"
        />
        <text
          x="301"
          y="92"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Q = 10 Ω
        </text>

        {/* Bridge Junction Nodes */}
        <circle cx="68" cy="88" r="3.8" fill="#cbd5e1" />
        <circle cx="220" cy="88" r="4.2" fill="#38bdf8" />
        <circle cx="372" cy="88" r="3.8" fill="#cbd5e1" />
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 2. RESISTANCE BOX (R_box) & DUMMY COMPENSATING LEADS              */}
      {/* ================================================================= */}
      <HighlightGroup partKey="resistanceBox">
        {/* Left bridge arm wire from top-left node down through R_box & Dummy Leads to 0 cm end */}
        <line x1="68" y1="88" x2="68" y2="128" stroke="#94a3b8" strokeWidth="2" />
        <line x1="68" y1="194" x2="68" y2="216" stroke="#94a3b8" strokeWidth="2" />
        <line x1="68" y1="264" x2="68" y2="342" stroke="#94a3b8" strokeWidth="2" />

        {/* Resistance Box Block */}
        <rect
          x="18"
          y="128"
          width="116"
          height="66"
          rx="6"
          fill="#111827"
          stroke="#f59e0b"
          strokeOpacity="0.85"
          strokeWidth="1.5"
        />
        {/* Brass plug dots */}
        {[34, 52, 70, 88, 106].map((px) => (
          <circle key={px} cx={px} cy="140" r="2.6" fill="#d97706" />
        ))}
        <text
          x="76"
          y="160"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Resistance Box
        </text>
        <text
          x="76"
          y="180"
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="12.4"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          R = {boxResistanceOhm.toFixed(1)} Ω
        </text>

        {/* Compensating Dummy Leads Loop Box (in series with R_box) */}
        <rect
          x="18"
          y="216"
          width="116"
          height="48"
          rx="6"
          fill="#0b1120"
          stroke="#38bdf8"
          strokeOpacity="0.6"
          strokeWidth="1.2"
          strokeDasharray="4 2"
        />
        <text
          x="76"
          y="237"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Dummy Leads (C,C)
        </text>
        <text
          x="76"
          y="252"
          textAnchor="middle"
          fill="#64748b"
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          Cancels Lead r_L
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 3. CENTRE-ZERO GALVANOMETER (galvanometer)                        */}
      {/* ================================================================= */}
      <HighlightGroup partKey="galvanometer">
        {/* Vertical wire from junction B to top of Galvanometer */}
        <line x1="220" y1="92" x2="220" y2="146" stroke="#38bdf8" strokeWidth="2" />

        {/* Galvanometer Circular Dial */}
        <circle
          cx="220"
          cy="192"
          r="46"
          fill="#0b1120"
          stroke={bridge.isBalanced ? '#10b981' : '#94a3b8'}
          strokeWidth={bridge.isBalanced ? 2.4 : 1.8}
        />
        <circle
          cx="220"
          cy="192"
          r="39"
          fill="none"
          stroke="#1e293b"
          strokeWidth="1"
        />

        {/* Tick marks along top dial arc (-10 to +10) */}
        {[-10, -5, 0, 5, 10].map((tick) => {
          const rad = ((tick * 5.2 - 90) * Math.PI) / 180;
          const x1 = 220 + Math.cos(rad) * 31;
          const y1 = 192 + Math.sin(rad) * 31;
          const x2 = 220 + Math.cos(rad) * 38;
          const y2 = 192 + Math.sin(rad) * 38;
          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={tick === 0 ? '#10b981' : '#64748b'}
              strokeWidth={tick === 0 ? 2 : 1.2}
            />
          );
        })}

        {/* Scale labels */}
        <text x="188" y="182" textAnchor="middle" fill="#64748b" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
          −
        </text>
        <text x="220" y="164" textAnchor="middle" fill="#10b981" fontSize="10.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          0
        </text>
        <text x="252" y="182" textAnchor="middle" fill="#64748b" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
          +
        </text>

        {/* Live Galvanometer Needle */}
        <g transform={`rotate(${needleAngleDeg.toFixed(2)} 220 192)`}>
          <line
            x1="220"
            y1="196"
            x2="220"
            y2="162"
            stroke={bridge.isBalanced ? '#34d399' : '#f59e0b'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        <circle cx="220" cy="192" r="4.2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.2" />

        <text
          x="220"
          y="214"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          G
        </text>
        <text
          x="220"
          y="227"
          textAnchor="middle"
          fill={bridge.isBalanced ? '#6ee7b7' : '#94a3b8'}
          fontSize="9.6"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {bridge.isBalanced ? 'NULL' : `${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(1)} div`}
        </text>

        {/* Galvanometer Label Pill below dial */}
        <rect x="164" y="248" width="112" height="20" rx="4" fill="#0b1120" stroke="#475569" strokeWidth="1" />
        <text
          x="220"
          y="261.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.3"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Galvanometer
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 4. 100 cm CALLENDAR-GRIFFITHS SLIDE WIRE & JOCKEY (slideWire)     */}
      {/* ================================================================= */}
      <HighlightGroup partKey="slideWire">
        {/* Clean orthogonal wire from Galvanometer bottom to Sliding Jockey J */}
        <path
          d={`M 220 268 L 220 296 L ${jockeyX.toFixed(1)} 296 L ${jockeyX.toFixed(1)} 324`}
          fill="none"
          stroke={bridge.isBalanced ? '#34d399' : '#fbbf24'}
          strokeWidth="1.8"
          strokeDasharray="4 2"
        />

        {/* Wooden Metre Scale Base */}
        <rect
          x="54"
          y="336"
          width="332"
          height="42"
          rx="4"
          fill="#1e293b"
          stroke="#475569"
          strokeWidth="1.3"
        />

        {/* Taut Calibrated Slide Wire (0 to 100 cm) */}
        <line
          x1={wireX0}
          y1="344"
          x2={wireX1}
          y2="344"
          stroke="#e2e8f0"
          strokeWidth="2.4"
        />
        <circle cx={wireX0} cy="344" r="3.5" fill="#fbbf24" />
        <circle cx={wireX1} cy="344" r="3.5" fill="#fbbf24" />

        {/* Scale Ticks & Labels */}
        {[0, 20, 40, 50, 60, 80, 100].map((cm) => {
          const tx = wireX0 + (cm / 100) * wireSpan;
          const isMid = cm === 50;
          return (
            <g key={cm}>
              <line
                x1={tx}
                y1="348"
                x2={tx}
                y2={isMid ? '359' : '356'}
                stroke={isMid ? '#38bdf8' : '#64748b'}
                strokeWidth={isMid ? 1.6 : 1.1}
              />
              <text
                x={tx}
                y="371"
                textAnchor="middle"
                fill={isMid ? '#7dd3fc' : '#94a3b8'}
                fontSize="10.3"
                fontWeight={isMid ? '700' : '500'}
                fontFamily="IBM Plex Mono, monospace"
              >
                {cm}
              </text>
            </g>
          );
        })}

        {/* Sliding Jockey Triangle (J) */}
        <polygon
          points={`${jockeyX.toFixed(1)},343 ${(jockeyX - 7).toFixed(1)},326 ${(jockeyX + 7).toFixed(1)},326`}
          fill={bridge.isBalanced ? '#10b981' : '#f59e0b'}
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        <text
          x={Math.min(336, Math.max(106, jockeyX))}
          y="319"
          textAnchor="middle"
          fill={bridge.isBalanced ? '#6ee7b7' : '#fde68a'}
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          J ({jockeyPosCm.toFixed(1)} cm)
        </text>

        {/* Bridge Wire Label Pill cleanly below board */}
        <rect x="64" y="392" width="312" height="22" rx="5" fill="#0b1120" stroke="#475569" strokeWidth="1" />
        <text
          x="220"
          y="406.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          100 cm Slide Wire (ρ = {BRIDGE_WIRE_RHO_OHM_PER_CM.toFixed(2)} Ω/cm)
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 5. CONSTANT-TEMPERATURE BATH (tempBath)                           */}
      {/* ================================================================= */}
      <HighlightGroup partKey="tempBath">
        {/* Steam wisps above vessel only when Steam Point (100°C) is active */}
        {isSteam && (
          <g stroke="#fca5a5" strokeWidth="1.8" strokeLinecap="round" fill="none">
            <path d="M 454 186 Q 458 176 454 166" />
            <path d="M 566 186 Q 570 176 566 166" />
          </g>
        )}

        {/* Bath Liquid / Steam / Ice Medium Fill */}
        <rect
          x="436"
          y="214"
          width="150"
          height="162"
          rx="4"
          fill="url(#prt-bath-grad)"
        />

        {/* Crushed Ice Cubes inside bath at 0°C */}
        {isIce && (
          <g fill="#bae6fd" fillOpacity="0.32" stroke="#7dd3fc" strokeWidth="1">
            <rect x="446" y="226" width="22" height="18" rx="3" transform="rotate(-8 457 235)" />
            <rect x="546" y="228" width="24" height="18" rx="3" transform="rotate(9 558 237)" />
            <rect x="450" y="274" width="20" height="16" rx="3" transform="rotate(6 460 282)" />
            <rect x="550" y="280" width="22" height="17" rx="3" transform="rotate(-6 561 288)" />
            <rect x="448" y="330" width="24" height="18" rx="3" transform="rotate(-5 460 339)" />
            <rect x="548" y="332" width="22" height="16" rx="3" transform="rotate(8 559 340)" />
          </g>
        )}

        {/* Unknown Bath mystery watermark badge inside bath corners */}
        {isUnknown && (
          <g fill="#c7d2fe" fontFamily="IBM Plex Mono, monospace" fontWeight="700" fontSize="15" opacity="0.85">
            <text x="460" y="256" textAnchor="middle">?</text>
            <text x="562" y="256" textAnchor="middle">?</text>
            <text x="460" y="346" textAnchor="middle">?</text>
            <text x="562" y="346" textAnchor="middle">?</text>
          </g>
        )}

        {/* Outer Beaker / Hypsometer Vessel Walls */}
        <path
          d="M 430 194 L 434 198 L 434 378 L 588 378 L 588 198 L 592 194"
          fill="none"
          stroke={bathStroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Bath surface line */}
        <line x1="435" y1="214" x2="587" y2="214" stroke={bathStroke} strokeWidth="1.6" />

        {/* Bath Label Pill cleanly below vessel */}
        <rect
          x="426"
          y="392"
          width="170"
          height="22"
          rx="5"
          fill="#0b1120"
          stroke={bathStroke}
          strokeOpacity="0.8"
          strokeWidth="1.1"
        />
        <text
          x="511"
          y="406.5"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {bathBadgeText}
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 6. PLATINUM RESISTANCE THERMOMETER TUBE & COIL (platinumTube)     */}
      {/* ================================================================= */}
      <HighlightGroup partKey="platinumTube">
        {/* Connecting Bridge Leads (P, P) from top-right node & 100 cm wire end to Pt tube cap */}
        <path
          d="M 372 88 L 494 88 L 494 110"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2"
        />
        <path
          d="M 372 344 L 404 344 L 404 114 L 478 114"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2"
        />

        {/* Thermometer Binding Head (Cap with P terminals) */}
        <rect
          x="478"
          y="102"
          width="66"
          height="26"
          rx="4"
          fill="#1e293b"
          stroke="#cbd5e1"
          strokeWidth="1.3"
        />
        <text
          x="511"
          y="119"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Pt Tube
        </text>

        {/* Glass/Porcelain Protective Thermometer Stem */}
        <rect
          x="491"
          y="128"
          width="40"
          height="226"
          rx="14"
          fill="#0f172a"
          fillOpacity="0.88"
          stroke="#cbd5e1"
          strokeWidth="1.7"
        />

        {/* Internal Platinum Leads descending to mica cross */}
        <line x1="504" y1="128" x2="504" y2="274" stroke="#94a3b8" strokeWidth="1.6" />
        <line x1="518" y1="128" x2="518" y2="274" stroke="#94a3b8" strokeWidth="1.6" />

        {/* Mica Cross Support & Non-Inductive Platinum Wire Coil */}
        <rect
          x="507"
          y="272"
          width="8"
          height="68"
          rx="2"
          fill="#334155"
          stroke="#64748b"
          strokeWidth="1"
        />
        <path
          d="M 504 274 Q 524 280 500 288 Q 524 296 500 304 Q 524 312 500 320 Q 524 328 504 336 L 518 336 L 518 274"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Clean Pt Coil Label Box above top cap */}
        <rect x="444" y="24" width="134" height="32" rx="6" fill="#0b1120" stroke="#fbbf24" strokeOpacity="0.7" strokeWidth="1.2" />
        <text
          x="511"
          y="39"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Platinum Coil (Rₜ)
        </text>
        <text
          x="511"
          y="51"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          Wound on Mica Cross
        </text>
        <line x1="511" y1="56" x2="511" y2="102" stroke="#64748b" strokeWidth="1.1" strokeDasharray="3 3" />
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 7. RIGHT-HAND BRIDGE BALANCE & READOUT PANEL (Desktop only)       */}
      {/* ================================================================= */}
      {!isPhone && (
      <g>
        <rect
          x="624"
          y="24"
          width="276"
          height="402"
          rx="12"
          fill="#0b1120"
          stroke="#334155"
          strokeWidth="1.5"
        />

        <text
          x="762"
          y="50"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11.6"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          BRIDGE BALANCE &amp; READOUT
        </text>

        {/* Live Galvanometer Null Meter Card */}
        <rect
          x="642"
          y="64"
          width="240"
          height="64"
          rx="8"
          fill="#111827"
          stroke={statusStroke}
          strokeOpacity="0.75"
          strokeWidth="1.3"
        />
        <text
          x="762"
          y="85"
          textAnchor="middle"
          fill={statusTextColor}
          fontSize="12.4"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {statusText}
        </text>
        {/* Centre-zero deflection track */}
        <rect x="664" y="101" width="196" height="8" rx="4" fill="#1e293b" />
        <line x1={meterMidX} y1="96" x2={meterMidX} y2="114" stroke="#10b981" strokeWidth="1.8" />
        <circle
          cx={markerX}
          cy="105"
          r="5.5"
          fill={bridge.isBalanced ? '#10b981' : '#f59e0b'}
          stroke="#0f172a"
          strokeWidth="1.4"
        />

        {/* Structured Readout Rows (ZERO true α / unknown temp leakage) */}
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="642" y="142" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="166" fill="#94a3b8" fontSize="11.6">
            Bath Mode:
          </text>
          <text x="870" y="166" textAnchor="end" fill={isUnknown ? '#a5b4fc' : '#7dd3fc'} fontSize="12.4" fontWeight="700">
            {isUnknown ? 'Unknown (?°C)' : `${knownTempC.toFixed(1)}°C`}
          </text>

          <rect x="642" y="190" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="214" fill="#94a3b8" fontSize="11.6">
            Resistance Box (R):
          </text>
          <text x="870" y="214" textAnchor="end" fill="#fbbf24" fontSize="12.4" fontWeight="700">
            {boxResistanceOhm.toFixed(1)} Ω
          </text>

          <rect x="642" y="238" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="262" fill="#94a3b8" fontSize="11.6">
            Jockey (l):
          </text>
          <text x="870" y="262" textAnchor="end" fill="#e2e8f0" fontSize="11.6" fontWeight="700">
            {jockeyPosCm.toFixed(2)} cm ({shiftCm >= 0 ? '+' : ''}{shiftCm.toFixed(1)})
          </text>

          <rect x="642" y="286" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="310" fill="#94a3b8" fontSize="11.6">
            Galvanometer:
          </text>
          <text
            x="870"
            y="310"
            textAnchor="end"
            fill={bridge.isBalanced ? '#6ee7b7' : '#fca5a5'}
            fontSize="12.4"
            fontWeight="700"
          >
            {bridge.isBalanced
              ? '0.00 div (Null)'
              : `${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(2)} div`}
          </text>

          <rect x="642" y="334" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="358" fill="#94a3b8" fontSize="11.6">
            Bridge Rₜ:
          </text>
          <text
            x="870"
            y="358"
            textAnchor="end"
            fill={bridge.isBalanced ? '#fbbf24' : '#94a3b8'}
            fontSize="12.4"
            fontWeight="700"
          >
            {bridge.bridgeResistanceOhm.toFixed(3)} Ω
          </text>
        </g>

        {/* Bottom Instruction Hint */}
        <text
          x="762"
          y="404"
          textAnchor="middle"
          fill={bridge.isBalanced ? '#6ee7b7' : '#94a3b8'}
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          {hintText}
        </text>
      </g>
      )}
    </svg>
    </ApparatusDiagramFrame>
  );
};
