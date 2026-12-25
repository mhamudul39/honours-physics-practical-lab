import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ZoomableDiagramFrame } from './ZoomableDiagramFrame';
import {
  FILTER_CAPACITOR_UF,
  HalfWaveCircuitState,
  LOAD_RESISTOR_OHM,
} from '../utils/halfWaveRectifier';

interface HalfWaveRectifierSvgProps {
  circuitState: HalfWaveCircuitState;
}

/**
 * High-legibility Half-Wave Rectifier schematic with compact 680x360 viewBox
 * and large bold labels engineered to remain effortlessly readable on 390px
 * phones without zooming, plus tap-to-enlarge lightbox.
 */
export const HalfWaveRectifierSvg: React.FC<HalfWaveRectifierSvgProps> = ({
  circuitState,
}) => {
  const { powerOn, filterOn, inputVrms, vDc, rippleFactor } = circuitState;

  const liveColor = powerOn ? '#34d399' : '#64748b';
  const acColor = powerOn ? '#fbbf24' : '#64748b';
  const capColor = powerOn && filterOn ? '#38bdf8' : '#64748b';

  return (
    <ZoomableDiagramFrame
      title="Half-Wave Rectifier Circuit"
      testIdPrefix="hw-diagram"
    >
      <svg
        viewBox="0 0 680 360"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Half-Wave Rectifier circuit diagram with AC step-down transformer, AC power switch, silicon diode D1, switchable 100 microfarad filter capacitor, 1 kilohm load resistor, and oscilloscope/DC voltmeter across load"
        data-testid="hw-circuit-svg"
      >
        <rect width="680" height="360" rx="10" fill="#0b1120" />

        {/* Top Status Strip — crisp, bold, readable on phones */}
        <text
          x="14"
          y="30"
          fill="#e2e8f0"
          fontSize="15"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          HALF-WAVE (50 Hz)
        </text>
        <rect
          x="382"
          y="8"
          width="284"
          height="30"
          rx="6"
          fill="#111827"
          stroke={powerOn ? (filterOn ? '#38bdf8' : '#10b981') : '#64748b'}
          strokeWidth="1.6"
        />
        <circle
          cx="399"
          cy="23"
          r="5"
          fill={powerOn ? (filterOn ? '#38bdf8' : '#34d399') : '#94a3b8'}
        />
        <text
          x="412"
          y="28"
          fill={powerOn ? (filterOn ? '#bae6fd' : '#6ee7b7') : '#e2e8f0'}
          fontSize="14"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {!powerOn
            ? 'AC POWER OFF (0.00 V)'
            : filterOn
            ? 'POWER ON · FILTER C ON'
            : 'POWER ON · FILTER OFF'}
        </text>

        {/* ==================== MAIN CIRCUIT WIRES ==================== */}
        <line x1="150" y1="104" x2="178" y2="104" stroke={acColor} strokeWidth="3.2" />
        <line x1="252" y1="104" x2="278" y2="104" stroke={acColor} strokeWidth="3.2" />
        <line x1="364" y1="104" x2="606" y2="104" stroke={liveColor} strokeWidth="3.2" />

        {/* Bottom common return rail */}
        <line x1="150" y1="292" x2="606" y2="292" stroke="#64748b" strokeWidth="3.2" />

        {/* Filter Capacitor Parallel Branch */}
        <line x1="418" y1="104" x2="418" y2="144" stroke={capColor} strokeWidth="3" />
        <line x1="418" y1="262" x2="418" y2="292" stroke="#64748b" strokeWidth="3" />

        {/* Load Resistor Vertical Branch */}
        <line x1="518" y1="104" x2="518" y2="148" stroke={liveColor} strokeWidth="3" />
        <line x1="518" y1="258" x2="518" y2="292" stroke="#64748b" strokeWidth="3" />

        {/* Scope & Meter Parallel Probes across Load */}
        <line
          x1="606"
          y1="104"
          x2="606"
          y2="144"
          stroke="#38bdf8"
          strokeWidth="2.6"
          strokeDasharray="6 4"
        />
        <line
          x1="606"
          y1="262"
          x2="606"
          y2="292"
          stroke="#38bdf8"
          strokeWidth="2.6"
          strokeDasharray="6 4"
        />

        {/* Junction Dots */}
        <circle cx="418" cy="104" r="5" fill={liveColor} />
        <circle cx="418" cy="292" r="5" fill="#94a3b8" />
        <circle cx="518" cy="104" r="5" fill={liveColor} />
        <circle cx="518" cy="292" r="5" fill="#94a3b8" />

        {/* ==================== 1. AC SOURCE & TRANSFORMER ==================== */}
        <HighlightGroup partKey="acSource">
          <g data-testid="hw-part-ac-source">
            <rect
              x="14"
              y="62"
              width="136"
              height="248"
              rx="10"
              fill="#111827"
              stroke={powerOn ? '#f59e0b' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="82"
              y="88"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="15.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              AC Supply
            </text>
            <text
              x="82"
              y="108"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Transformer
            </text>

            {/* AC Sine Circle + Transformer Coils */}
            <circle
              cx="50"
              cy="192"
              r="24"
              fill="#050b14"
              stroke={acColor}
              strokeWidth="2.4"
            />
            <path
              d="M 36 192 Q 43 175 50 192 Q 57 209 64 192"
              fill="none"
              stroke={acColor}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <line x1="86" y1="146" x2="86" y2="238" stroke="#94a3b8" strokeWidth="2.5" />
            <line x1="94" y1="146" x2="94" y2="238" stroke="#94a3b8" strokeWidth="2.5" />
            <path
              d="M 108 146 C 125 146 125 169 108 169 C 125 169 125 192 108 192 C 125 192 125 215 108 215 C 125 215 125 238 108 238"
              fill="none"
              stroke={acColor}
              strokeWidth="2.8"
            />
            <line x1="108" y1="146" x2="150" y2="104" stroke={acColor} strokeWidth="2.4" />
            <line x1="108" y1="238" x2="150" y2="292" stroke="#64748b" strokeWidth="2.4" />

            {/* Live Input Readout Badge */}
            <rect
              x="24"
              y="260"
              width="116"
              height="38"
              rx="6"
              fill="#050b14"
              stroke="#1e293b"
              strokeWidth="1.4"
            />
            <text
              x="82"
              y="285"
              textAnchor="middle"
              fill={powerOn ? '#fde68a' : '#cbd5e1'}
              fontSize="15.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `${inputVrms.toFixed(1)} V RMS` : 'OFF (0 V)'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 2. AC POWER SWITCH ==================== */}
        <HighlightGroup partKey="powerSwitch">
          <g data-testid="hw-part-switch">
            <rect
              x="170"
              y="60"
              width="86"
              height="90"
              rx="9"
              fill="#111827"
              stroke={powerOn ? '#10b981' : '#64748b'}
              strokeWidth="1.8"
            />
            <text
              x="213"
              y="82"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#e2e8f0'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Key S1
            </text>
            <circle cx="188" cy="104" r="4.8" fill="#cbd5e1" />
            <circle cx="238" cy="104" r="4.8" fill="#cbd5e1" />
            {powerOn ? (
              <line x1="188" y1="104" x2="238" y2="104" stroke="#34d399" strokeWidth="3.8" />
            ) : (
              <line x1="188" y1="104" x2="233" y2="87" stroke="#f87171" strokeWidth="3.4" />
            )}
            <text
              x="213"
              y="138"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#fca5a5'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? 'ON' : 'OFF'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 3. SILICON DIODE D1 ==================== */}
        <HighlightGroup partKey="diode">
          <g data-testid="hw-part-diode">
            <rect
              x="270"
              y="56"
              width="98"
              height="98"
              rx="9"
              fill="#111827"
              stroke={powerOn ? '#f59e0b' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="319"
              y="78"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Diode D1
            </text>
            <polygon
              points="298,87 334,104 298,121"
              fill={powerOn ? '#f59e0b' : '#334155'}
              fillOpacity="0.35"
              stroke={powerOn ? '#fbbf24' : '#94a3b8'}
              strokeWidth="2.8"
            />
            <line x1="334" y1="86" x2="334" y2="122" stroke="#f8fafc" strokeWidth="3.6" />
            <text
              x="319"
              y="144"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              Si 1N4007
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 4. FILTER CAPACITOR C ==================== */}
        <HighlightGroup partKey="filterCapacitor">
          <g data-testid="hw-part-capacitor">
            <rect
              x="370"
              y="144"
              width="96"
              height="118"
              rx="9"
              fill="#111827"
              stroke={filterOn ? '#38bdf8' : '#475569'}
              strokeWidth="1.8"
              strokeDasharray={filterOn ? undefined : '5 3'}
            />
            <text
              x="418"
              y="167"
              textAnchor="middle"
              fill={filterOn ? '#bae6fd' : '#cbd5e1'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Filter C
            </text>

            {/* Filter Switch */}
            <circle cx="418" cy="178" r="3.4" fill="#94a3b8" />
            <circle cx="418" cy="194" r="3.4" fill="#94a3b8" />
            {filterOn ? (
              <line x1="418" y1="178" x2="418" y2="194" stroke="#38bdf8" strokeWidth="3" />
            ) : (
              <line x1="418" y1="178" x2="432" y2="192" stroke="#f87171" strokeWidth="2.6" />
            )}

            {/* Capacitor Plates */}
            <line x1="418" y1="194" x2="418" y2="208" stroke={capColor} strokeWidth="2.6" />
            <line x1="396" y1="208" x2="440" y2="208" stroke={capColor} strokeWidth="3.6" />
            <line x1="396" y1="220" x2="440" y2="220" stroke={capColor} strokeWidth="3.6" />
            <line x1="418" y1="220" x2="418" y2="232" stroke="#64748b" strokeWidth="2.6" />
            <text
              x="418"
              y="251"
              textAnchor="middle"
              fill={filterOn ? '#7dd3fc' : '#cbd5e1'}
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {FILTER_CAPACITOR_UF} μF
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 5. LOAD RESISTOR R_L ==================== */}
        <HighlightGroup partKey="loadResistor">
          <g data-testid="hw-part-load">
            <rect
              x="474"
              y="148"
              width="88"
              height="110"
              rx="9"
              fill="#111827"
              stroke={powerOn ? '#10b981' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="518"
              y="170"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Load R_L
            </text>
            <path
              d="M 518 178 L 518 184 L 506 190 L 530 198 L 506 206 L 530 214 L 506 222 L 518 228 L 518 234"
              fill="none"
              stroke={liveColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <text
              x="518"
              y="250"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {(LOAD_RESISTOR_OHM / 1000).toFixed(1)} kΩ
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 6. OSCILLOSCOPE & DC VOLTMETER ==================== */}
        <HighlightGroup partKey="oscilloscope">
          <g data-testid="hw-part-scope">
            <rect
              x="570"
              y="144"
              width="98"
              height="118"
              rx="10"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text
              x="619"
              y="168"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              CRO / DMM
            </text>
            <rect
              x="578"
              y="178"
              width="82"
              height="42"
              rx="6"
              fill="#050b14"
              stroke="#1e293b"
              strokeWidth="1.3"
            />
            <text
              x="619"
              y="205"
              textAnchor="middle"
              fill={powerOn ? '#34d399' : '#cbd5e1'}
              fontSize="16"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="hw-svg-vdc-readout"
            >
              {powerOn ? `${vDc.toFixed(2)} V` : '0.00 V'}
            </text>
            <text
              x="619"
              y="246"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="13.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              {powerOn ? `γ = ${rippleFactor.toFixed(2)}` : 'DC Output'}
            </text>
          </g>
        </HighlightGroup>

        {/* Bottom Note Strip — bold and legible on phone */}
        <rect
          x="14"
          y="322"
          width="652"
          height="28"
          rx="6"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="1.2"
        />
        <text
          x="340"
          y="341"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="13.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
        >
          {powerOn
            ? filterOn
              ? 'Filter C ON: Capacitor smooths half-wave pulses & lowers ripple'
              : 'Filter C OFF: Diode D1 passes positive half-cycles only (50 Hz)'
            : 'Circuit starts with AC Power OFF — switch Key S1 ON to test'}
        </text>
      </svg>
    </ZoomableDiagramFrame>
  );
};
