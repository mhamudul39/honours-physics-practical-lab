import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ZoomableDiagramFrame } from './ZoomableDiagramFrame';
import {
  SAFE_MAX_IC_MA,
  SAFE_MAX_VCE_V,
  TransistorCircuitState,
} from '../utils/transistorCe';

interface TransistorCeSvgProps {
  circuitState: TransistorCircuitState;
}

/**
 * High-legibility Common-Emitter (CE) NPN Transistor apparatus diagram.
 * Compact 700x380 viewBox with bold typography sized for effortless phone-width
 * legibility without zoom, wrapped in ZoomableDiagramFrame (tap to enlarge).
 */
export const TransistorCeSvg: React.FC<TransistorCeSvgProps> = ({
  circuitState,
}) => {
  const { powerOn, vbeV, ibUa, vceV, icMa, region, overLimit } = circuitState;

  const baseWire = !powerOn ? '#64748b' : overLimit ? '#f87171' : '#38bdf8';
  const collWire = !powerOn ? '#64748b' : overLimit ? '#f87171' : '#34d399';
  const gndWire = '#94a3b8';

  const statusText = !powerOn
    ? 'DC POWER OFF (0.00 V)'
    : overLimit
    ? 'SAFETY RATING EXCEEDED!'
    : `ACTIVE · β ≈ ${circuitState.instantBeta?.toFixed(0) ?? '—'}`;

  const statusColor = !powerOn
    ? '#e2e8f0'
    : overLimit
    ? '#fca5a5'
    : region === 'active'
    ? '#6ee7b7'
    : '#fde68a';

  const statusStroke = !powerOn
    ? '#64748b'
    : overLimit
    ? '#ef4444'
    : region === 'active'
    ? '#10b981'
    : '#f59e0b';

  const regionBanner = !powerOn
    ? 'DC Power starts OFF — switch Key S1 ON to energize V_BB & V_CC'
    : overLimit
    ? `WARNING: Keep V_CE ≤ ${SAFE_MAX_VCE_V} V and I_C ≤ ${SAFE_MAX_IC_MA} mA to protect NPN transistor`
    : region === 'cutoff'
    ? 'Cutoff Region (I_B = 0 μA): Collector current is near zero leakage'
    : region === 'saturation'
    ? 'Saturation Knee (V_CE < 0.5 V): I_C rises sharply with V_CE'
    : `Active Region: I_C ≈ β·I_B (${icMa.toFixed(2)} mA at I_B = ${ibUa.toFixed(0)} μA, V_CE = ${vceV.toFixed(1)} V)`;

  return (
    <ZoomableDiagramFrame
      title="NPN Transistor Common-Emitter (CE) Circuit"
      testIdPrefix="ce-diagram"
    >
      <svg
        viewBox="0 0 700 380"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Common-Emitter NPN transistor test circuit with dual DC power switch S1, base supply V_BB, base microammeter I_B, base-emitter voltmeter V_BE, silicon NPN transistor with grounded emitter, collector milliammeter I_C, collector-emitter voltmeter V_CE, and collector supply V_CC"
        data-testid="ce-circuit-svg"
      >
        <rect width="700" height="380" rx="10" fill="#0b1120" />

        {/* Top Title & Status Strip */}
        <text
          x="14"
          y="30"
          fill="#e2e8f0"
          fontSize="14.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          NPN TRANSISTOR · CE CONFIG
        </text>
        <rect
          x="412"
          y="8"
          width="274"
          height="30"
          rx="6"
          fill="#111827"
          stroke={statusStroke}
          strokeWidth="1.6"
        />
        <circle
          cx="429"
          cy="23"
          r="5"
          fill={
            !powerOn
              ? '#94a3b8'
              : overLimit
              ? '#ef4444'
              : region === 'active'
              ? '#34d399'
              : '#fbbf24'
          }
        />
        <text
          x="442"
          y="28"
          fill={statusColor}
          fontSize="14"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {region === 'cutoff' && powerOn && !overLimit
            ? 'POWER ON · CUTOFF'
            : region === 'saturation' && powerOn && !overLimit
            ? 'POWER ON · SATURATION'
            : statusText}
        </text>

        {/* ==================== MAIN CIRCUIT WIRES ==================== */}
        {/* Base loop top wire: V_BB -> μA meter -> Base (B) */}
        <line x1="126" y1="138" x2="152" y2="138" stroke={baseWire} strokeWidth="3.2" />
        <line x1="252" y1="138" x2="316" y2="138" stroke={baseWire} strokeWidth="3.2" />

        {/* Collector loop top wire: Collector (C) -> mA meter -> V_CC */}
        <path
          d="M 358 106 L 358 84 L 448 84"
          fill="none"
          stroke={collWire}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <line x1="548" y1="84" x2="574" y2="84" stroke={collWire} strokeWidth="3.2" />
        <line x1="574" y1="84" x2="574" y2="112" stroke={collWire} strokeWidth="3.2" />

        {/* Common Emitter Ground Bus (Bottom Rail) */}
        <line x1="70" y1="306" x2="630" y2="306" stroke={gndWire} strokeWidth="3.2" />
        {/* Emitter vertical drop to common ground rail */}
        <line x1="358" y1="170" x2="358" y2="306" stroke={gndWire} strokeWidth="3.2" />
        <circle cx="358" cy="306" r="5" fill="#e2e8f0" />
        {/* Ground symbol under Emitter node */}
        <line x1="344" y1="316" x2="372" y2="316" stroke="#e2e8f0" strokeWidth="2.4" />
        <line x1="350" y1="322" x2="366" y2="322" stroke="#e2e8f0" strokeWidth="2" />
        <line x1="355" y1="328" x2="361" y2="328" stroke="#e2e8f0" strokeWidth="1.8" />

        {/* Base supply return to ground */}
        <line x1="70" y1="262" x2="70" y2="306" stroke={gndWire} strokeWidth="3" />
        {/* Collector supply return to ground */}
        <line x1="630" y1="262" x2="630" y2="306" stroke={gndWire} strokeWidth="3" />

        {/* V_BE voltmeter dashed parallel tap */}
        <line x1="278" y1="138" x2="278" y2="210" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="5 4" />
        <line x1="278" y1="276" x2="278" y2="306" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="5 4" />
        <circle cx="278" cy="138" r="4.5" fill={baseWire} />
        <circle cx="278" cy="306" r="4.5" fill="#94a3b8" />

        {/* V_CE voltmeter dashed parallel tap */}
        <line x1="422" y1="84" x2="422" y2="210" stroke="#34d399" strokeWidth="2.4" strokeDasharray="5 4" />
        <line x1="422" y1="276" x2="422" y2="306" stroke="#34d399" strokeWidth="2.4" strokeDasharray="5 4" />
        <circle cx="422" cy="84" r="4.5" fill={collWire} />
        <circle cx="422" cy="306" r="4.5" fill="#94a3b8" />

        {/* ==================== 1. BASE SUPPLY V_BB & R_B ==================== */}
        <HighlightGroup partKey="baseSupply">
          <g data-testid="ce-part-base-supply">
            <rect
              x="14"
              y="108"
              width="112"
              height="154"
              rx="10"
              fill="#111827"
              stroke={powerOn ? '#38bdf8' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="70"
              y="132"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Base V_BB
            </text>
            <text
              x="70"
              y="151"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              + Rheostat
            </text>
            {/* DC Battery symbol */}
            <line x1="44" y1="176" x2="96" y2="176" stroke={baseWire} strokeWidth="3.6" />
            <line x1="56" y1="190" x2="84" y2="190" stroke="#94a3b8" strokeWidth="3.6" />
            <text x="104" y="180" fill="#bae6fd" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>
            <text x="104" y="196" fill="#94a3b8" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>

            {/* V_BE readout badge */}
            <rect x="24" y="210" width="92" height="38" rx="6" fill="#050b14" stroke="#1e293b" strokeWidth="1.3" />
            <text
              x="70"
              y="235"
              textAnchor="middle"
              fill={powerOn ? '#7dd3fc' : '#cbd5e1'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `${vbeV.toFixed(2)} V` : '0.00 V'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 2. DUAL POWER SWITCH S1 ==================== */}
        <HighlightGroup partKey="powerSwitch">
          <g data-testid="ce-part-switch">
            <rect
              x="14"
              y="50"
              width="112"
              height="48"
              rx="8"
              fill="#111827"
              stroke={powerOn ? '#10b981' : '#64748b'}
              strokeWidth="1.8"
            />
            <text
              x="70"
              y="69"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#e2e8f0'}
              fontSize="13.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Key S1: {powerOn ? 'ON' : 'OFF'}
            </text>
            <circle cx="38" cy="84" r="4" fill="#cbd5e1" />
            <circle cx="102" cy="84" r="4" fill="#cbd5e1" />
            {powerOn ? (
              <line x1="38" y1="84" x2="102" y2="84" stroke="#34d399" strokeWidth="3.4" />
            ) : (
              <line x1="38" y1="84" x2="94" y2="73" stroke="#f87171" strokeWidth="3.2" />
            )}
          </g>
        </HighlightGroup>

        {/* ==================== 3. BASE MICROAMMETER (I_B) & V_BE METER ==================== */}
        <HighlightGroup partKey="baseMeter">
          <g data-testid="ce-part-base-meter">
            <rect
              x="152"
              y="102"
              width="100"
              height="74"
              rx="9"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text
              x="202"
              y="124"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              μA (I_B)
            </text>
            <rect x="160" y="132" width="84" height="34" rx="6" fill="#050b14" stroke="#1e293b" strokeWidth="1.2" />
            <text
              x="202"
              y="155"
              textAnchor="middle"
              fill={powerOn ? '#7dd3fc' : '#cbd5e1'}
              fontSize="15.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ce-svg-ib-readout"
            >
              {powerOn ? `${ibUa.toFixed(0)} μA` : '0 μA'}
            </text>

            {/* V_BE Voltmeter Box */}
            <rect
              x="230"
              y="210"
              width="96"
              height="66"
              rx="8"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            <text
              x="278"
              y="231"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="14"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              V_BE
            </text>
            <text
              x="278"
              y="258"
              textAnchor="middle"
              fill={powerOn ? '#7dd3fc' : '#cbd5e1'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `${vbeV.toFixed(2)} V` : '0.00 V'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 4. NPN TRANSISTOR (CE SYMBOL) ==================== */}
        <HighlightGroup partKey="npnTransistor">
          <g data-testid="ce-part-transistor">
            {/* Circular Transistor Housing */}
            <circle
              cx="350"
              cy="138"
              r="42"
              fill="#111827"
              stroke={overLimit ? '#ef4444' : powerOn ? '#fbbf24' : '#64748b'}
              strokeWidth="2.4"
            />
            {/* Base vertical bar */}
            <line x1="336" y1="116" x2="336" y2="160" stroke="#f8fafc" strokeWidth="4.2" />
            {/* Base lead */}
            <line x1="316" y1="138" x2="336" y2="138" stroke={baseWire} strokeWidth="3" />
            {/* Collector slant up to C */}
            <line x1="336" y1="126" x2="358" y2="106" stroke={collWire} strokeWidth="3.2" />
            {/* Emitter slant down to E with NPN outward arrow */}
            <line x1="336" y1="150" x2="358" y2="170" stroke="#f8fafc" strokeWidth="3.2" />
            <polygon points="356,168 345,165 352,157" fill="#fbbf24" />

            {/* Terminal Labels B, C, E — big & unmistakable */}
            <text x="297" y="131" textAnchor="middle" fill="#fde68a" fontSize="15" fontFamily="IBM Plex Mono, monospace" fontWeight="700">B</text>
            <text x="372" y="102" textAnchor="start" fill="#6ee7b7" fontSize="15" fontFamily="IBM Plex Mono, monospace" fontWeight="700">C</text>
            <text x="372" y="182" textAnchor="start" fill="#e2e8f0" fontSize="15" fontFamily="IBM Plex Mono, monospace" fontWeight="700">E</text>

            {/* Transistor Label Badge */}
            <rect x="304" y="50" width="92" height="24" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="1.1" />
            <text x="350" y="67" textAnchor="middle" fill="#fde68a" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Si NPN
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 5. COLLECTOR MILLIAMMETER (I_C) & V_CE METER ==================== */}
        <HighlightGroup partKey="collectorMeter">
          <g data-testid="ce-part-collector-meter">
            <rect
              x="448"
              y="50"
              width="100"
              height="74"
              rx="9"
              fill="#111827"
              stroke={overLimit ? '#ef4444' : '#34d399'}
              strokeWidth="1.8"
            />
            <text
              x="498"
              y="72"
              textAnchor="middle"
              fill={overLimit ? '#fca5a5' : '#6ee7b7'}
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              mA (I_C)
            </text>
            <rect x="456" y="80" width="84" height="34" rx="6" fill="#050b14" stroke="#1e293b" strokeWidth="1.2" />
            <text
              x="498"
              y="103"
              textAnchor="middle"
              fill={overLimit ? '#fca5a5' : powerOn ? '#34d399' : '#cbd5e1'}
              fontSize="15.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ce-svg-ic-readout"
            >
              {powerOn ? `${icMa.toFixed(2)} mA` : '0.00 mA'}
            </text>

            {/* V_CE Voltmeter Box */}
            <rect
              x="374"
              y="210"
              width="96"
              height="66"
              rx="8"
              fill="#111827"
              stroke={overLimit ? '#ef4444' : '#34d399'}
              strokeWidth="1.6"
            />
            <text
              x="422"
              y="231"
              textAnchor="middle"
              fill={overLimit ? '#fca5a5' : '#6ee7b7'}
              fontSize="14"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              V_CE
            </text>
            <text
              x="422"
              y="258"
              textAnchor="middle"
              fill={overLimit ? '#fca5a5' : powerOn ? '#34d399' : '#cbd5e1'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `${vceV.toFixed(1)} V` : '0.0 V'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 6. COLLECTOR SUPPLY V_CC ==================== */}
        <HighlightGroup partKey="collectorSupply">
          <g data-testid="ce-part-collector-supply">
            <rect
              x="574"
              y="108"
              width="112"
              height="154"
              rx="10"
              fill="#111827"
              stroke={overLimit ? '#ef4444' : powerOn ? '#10b981' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="630"
              y="132"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Supply V_CC
            </text>
            <text
              x="630"
              y="151"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              0–12 V Safe
            </text>
            {/* DC Battery Symbol */}
            <line x1="604" y1="176" x2="656" y2="176" stroke={collWire} strokeWidth="3.6" />
            <line x1="616" y1="190" x2="644" y2="190" stroke="#94a3b8" strokeWidth="3.6" />
            <text x="588" y="180" fill="#6ee7b7" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>
            <text x="588" y="196" fill="#94a3b8" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>

            {/* Max Rating Readout */}
            <rect x="584" y="210" width="92" height="38" rx="6" fill="#050b14" stroke="#1e293b" strokeWidth="1.3" />
            <text
              x="630"
              y="235"
              textAnchor="middle"
              fill={overLimit ? '#fca5a5' : powerOn ? '#6ee7b7' : '#cbd5e1'}
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `${vceV.toFixed(1)} V DC` : 'OFF (0 V)'}
            </text>
          </g>
        </HighlightGroup>

        {/* Bottom Status Note Strip */}
        <rect
          x="14"
          y="340"
          width="672"
          height="28"
          rx="6"
          fill={overLimit ? '#2a1215' : '#0f172a'}
          stroke={overLimit ? '#ef4444' : '#334155'}
          strokeWidth="1.2"
        />
        <text
          x="350"
          y="359"
          textAnchor="middle"
          fill={overLimit ? '#fecaca' : '#e2e8f0'}
          fontSize="13.2"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
        >
          {regionBanner}
        </text>
      </svg>
    </ZoomableDiagramFrame>
  );
};
