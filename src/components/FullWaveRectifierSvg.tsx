import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import {
  FW_FILTER_CAPACITOR_UF,
  FW_LOAD_RESISTOR_OHM,
  FullWaveCircuitState,
} from '../utils/fullWaveRectifier';

interface FullWaveRectifierSvgProps {
  circuitState: FullWaveCircuitState;
}

/**
 * High-legibility Full-Wave Rectifier schematic dynamically switching between
 * Centre-Tapped (2-Diode) and 4-Diode Bridge topologies. Compact 700x380 viewBox
 * with large bold labels engineered for effortless phone readability without zoom.
 */
export const FullWaveRectifierSvg: React.FC<FullWaveRectifierSvgProps> = ({
  circuitState,
}) => {
  const { topology, powerOn, filterOn, inputVrms, vDc, rippleFactor } =
    circuitState;

  const isBridge = topology === 'bridge';
  const liveColor = powerOn ? '#34d399' : '#64748b';
  const acColor = powerOn ? '#fbbf24' : '#64748b';
  const capColor = powerOn && filterOn ? '#38bdf8' : '#64748b';

  return (
    <ApparatusDiagramFrame
      title={`Full-Wave Rectifier (${isBridge ? 'Bridge' : 'Centre-Tapped'})`}
      testIdPrefix="fw-diagram"
    >
      <svg
        viewBox="6 4 688 372"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Full-Wave ${isBridge ? '4-Diode Bridge' : '2-Diode Centre-Tapped'} Rectifier circuit diagram with AC transformer, power switch S1, rectifier diodes, switchable 100 microfarad filter capacitor, 1 kilohm load resistor, and oscilloscope/DC voltmeter`}
        data-testid="fw-circuit-svg"
      >
        <rect width="700" height="380" rx="10" fill="#0b1120" />

        {/* Top Status Strip */}
        <text
          x="14"
          y="30"
          fill="#e2e8f0"
          fontSize="14.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {isBridge
            ? 'BRIDGE RECTIFIER (4D · 100 Hz)'
            : 'CENTRE-TAP RECTIFIER (2D · 100 Hz)'}
        </text>
        <rect
          x="402"
          y="8"
          width="284"
          height="30"
          rx="6"
          fill="#111827"
          stroke={powerOn ? (filterOn ? '#38bdf8' : '#10b981') : '#64748b'}
          strokeWidth="1.6"
        />
        <circle
          cx="419"
          cy="23"
          r="5"
          fill={powerOn ? (filterOn ? '#38bdf8' : '#34d399') : '#94a3b8'}
        />
        <text
          x="432"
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

        {/* ==================== 1. AC TRANSFORMER SUPPLY ==================== */}
        <HighlightGroup partKey="acSource">
          <g data-testid="fw-part-ac-source">
            <rect
              x="14"
              y="58"
              width="132"
              height="272"
              rx="10"
              fill="#111827"
              stroke={powerOn ? '#f59e0b' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="80"
              y="84"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="15.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              AC Supply
            </text>
            <text
              x="80"
              y="104"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              {isBridge ? 'Transformer' : 'Centre-Tap'}
            </text>

            {/* Sine source circle */}
            <circle cx="48" cy="190" r="22" fill="#050b14" stroke={acColor} strokeWidth="2.4" />
            <path
              d="M 35 190 Q 41.5 174 48 190 Q 54.5 206 61 190"
              fill="none"
              stroke={acColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Iron Core Bars */}
            <line x1="81" y1="136" x2="81" y2="244" stroke="#94a3b8" strokeWidth="2.4" />
            <line x1="89" y1="136" x2="89" y2="244" stroke="#94a3b8" strokeWidth="2.4" />

            {/* Secondary Winding */}
            <path
              d="M 103 136 C 119 136 119 163 103 163 C 119 163 119 190 103 190 C 119 190 119 217 103 217 C 119 217 119 244 103 244"
              fill="none"
              stroke={acColor}
              strokeWidth="2.8"
            />

            {/* Secondary Leads */}
            <line x1="103" y1="136" x2="146" y2="108" stroke={acColor} strokeWidth="2.6" />
            {!isBridge && (
              <>
                <circle cx="103" cy="190" r="4" fill="#cbd5e1" />
                <line x1="103" y1="190" x2="146" y2="190" stroke="#94a3b8" strokeWidth="2.6" />
                <text
                  x="128"
                  y="183"
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="13"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  CT
                </text>
              </>
            )}
            <line x1="103" y1="244" x2="146" y2="276" stroke={acColor} strokeWidth="2.6" />

            {/* Live Input Badge */}
            <rect
              x="22"
              y="280"
              width="116"
              height="38"
              rx="6"
              fill="#050b14"
              stroke="#1e293b"
              strokeWidth="1.3"
            />
            <text
              x="80"
              y="305"
              textAnchor="middle"
              fill={powerOn ? '#fde68a' : '#cbd5e1'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `${inputVrms.toFixed(1)} V RMS` : 'OFF (0 V)'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 2. AC POWER SWITCH S1 ==================== */}
        <HighlightGroup partKey="powerSwitch">
          <g data-testid="fw-part-switch">
            <rect
              x="160"
              y="66"
              width="76"
              height="80"
              rx="8"
              fill="#111827"
              stroke={powerOn ? '#10b981' : '#64748b'}
              strokeWidth="1.8"
            />
            <text
              x="198"
              y="88"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#e2e8f0'}
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Key S1
            </text>
            <line x1="146" y1="108" x2="176" y2="108" stroke={acColor} strokeWidth="3" />
            <circle cx="176" cy="108" r="4.5" fill="#cbd5e1" />
            <circle cx="220" cy="108" r="4.5" fill="#cbd5e1" />
            {powerOn ? (
              <line x1="176" y1="108" x2="220" y2="108" stroke="#34d399" strokeWidth="3.6" />
            ) : (
              <line x1="176" y1="108" x2="215" y2="92" stroke="#f87171" strokeWidth="3.2" />
            )}
            <text
              x="198"
              y="138"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#fca5a5'}
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? 'ON' : 'OFF'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 3. RECTIFIER STAGE (CENTRE-TAPPED OR BRIDGE) ==================== */}
        <HighlightGroup partKey="rectifierDiodes">
          {!isBridge ? (
            <g data-testid="fw-diagram-ct">
              <line x1="220" y1="108" x2="262" y2="108" stroke={acColor} strokeWidth="3" />
              <line x1="146" y1="276" x2="262" y2="276" stroke={acColor} strokeWidth="3" />

              {/* Diode Box wrapping D1 & D2 */}
              <rect
                x="252"
                y="62"
                width="124"
                height="258"
                rx="10"
                fill="#111827"
                stroke={powerOn ? '#f59e0b' : '#475569'}
                strokeWidth="1.8"
              />
              <text
                x="314"
                y="86"
                textAnchor="middle"
                fill="#fde68a"
                fontSize="15"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                D1 &amp; D2 (2D)
              </text>

              {/* Top Diode D1 */}
              <polygon
                points="280,93 314,108 280,123"
                fill={powerOn ? '#f59e0b' : '#334155'}
                fillOpacity="0.35"
                stroke={powerOn ? '#fbbf24' : '#94a3b8'}
                strokeWidth="2.6"
              />
              <line x1="314" y1="92" x2="314" y2="124" stroke="#f8fafc" strokeWidth="3.4" />
              <text x="298" y="146" textAnchor="middle" fill="#fde68a" fontSize="14.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                D1
              </text>

              {/* Bottom Diode D2 */}
              <polygon
                points="280,260 314,276 280,292"
                fill={powerOn ? '#f59e0b' : '#334155'}
                fillOpacity="0.35"
                stroke={powerOn ? '#fbbf24' : '#94a3b8'}
                strokeWidth="2.6"
              />
              <line x1="314" y1="259" x2="314" y2="293" stroke="#f8fafc" strokeWidth="3.4" />
              <text x="298" y="250" textAnchor="middle" fill="#fde68a" fontSize="14.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                D2
              </text>

              {/* Joined Cathodes -> Positive DC Output Bus */}
              <path
                d="M 314 108 L 358 108 L 358 276 L 314 276"
                fill="none"
                stroke={liveColor}
                strokeWidth="3"
              />
              <circle cx="358" cy="108" r="5" fill={liveColor} />
              <line x1="358" y1="108" x2="626" y2="108" stroke={liveColor} strokeWidth="3.2" />

              {/* Centre-Tap Ground Return Bus */}
              <path
                d="M 146 190 L 228 190 L 228 310 L 626 310"
                fill="none"
                stroke="#64748b"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <text
                x="314"
                y="200"
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="13.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                0.7 V Drop
              </text>
            </g>
          ) : (
            <g data-testid="fw-diagram-bridge">
              {/* Bridge Enclosure */}
              <rect
                x="244"
                y="62"
                width="140"
                height="258"
                rx="10"
                fill="#111827"
                stroke={powerOn ? '#f59e0b' : '#475569'}
                strokeWidth="1.8"
              />
              <text
                x="314"
                y="84"
                textAnchor="middle"
                fill="#fde68a"
                fontSize="15"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                4-Diode Bridge
              </text>

              {/* AC feeds into Top (314, 124) and Bottom (314, 260) vertices */}
              <path d="M 220 108 L 314 108 L 314 124" fill="none" stroke={acColor} strokeWidth="2.8" />
              <path d="M 146 276 L 314 276 L 314 260" fill="none" stroke={acColor} strokeWidth="2.8" />

              {/* Diamond Bridge Wires */}
              <polygon
                points="314,124 368,192 314,260 260,192"
                fill="none"
                stroke={powerOn ? '#fbbf24' : '#64748b'}
                strokeWidth="2.6"
              />

              {/* 4 High-Contrast Bridge Diode Badges */}
              <circle cx="342" cy="158" r="13.5" fill="#0f172a" stroke={powerOn ? '#fbbf24' : '#94a3b8'} strokeWidth="2" />
              <text x="342" y="163" textAnchor="middle" fill="#fde68a" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">D1</text>

              <circle cx="342" cy="226" r="13.5" fill="#0f172a" stroke={powerOn ? '#fbbf24' : '#94a3b8'} strokeWidth="2" />
              <text x="342" y="231" textAnchor="middle" fill="#fde68a" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">D2</text>

              <circle cx="286" cy="158" r="13.5" fill="#0f172a" stroke={powerOn ? '#38bdf8' : '#94a3b8'} strokeWidth="2" />
              <text x="286" y="163" textAnchor="middle" fill="#bae6fd" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">D3</text>

              <circle cx="286" cy="226" r="13.5" fill="#0f172a" stroke={powerOn ? '#38bdf8' : '#94a3b8'} strokeWidth="2" />
              <text x="286" y="231" textAnchor="middle" fill="#bae6fd" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">D4</text>

              {/* Bridge DC + (Right vertex -> Top output rail) */}
              <circle cx="368" cy="192" r="5" fill={liveColor} />
              <path d="M 368 192 L 394 192 L 394 108 L 626 108" fill="none" stroke={liveColor} strokeWidth="3.2" strokeLinejoin="round" />
              <text x="374" y="182" fill="#6ee7b7" fontSize="15" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>

              {/* Bridge DC - (Left vertex -> Bottom output rail) */}
              <circle cx="260" cy="192" r="5" fill="#94a3b8" />
              <path d="M 260 192 L 236 192 L 236 310 L 626 310" fill="none" stroke="#64748b" strokeWidth="3" strokeLinejoin="round" />
              <text x="247" y="182" fill="#e2e8f0" fontSize="15" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>

              <text
                x="314"
                y="306"
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="13.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                2 × 0.7 V Drop
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* ==================== 4. FILTER CAPACITOR C (100 μF) ==================== */}
        <HighlightGroup partKey="filterCapacitor">
          <g data-testid="fw-part-capacitor">
            <line x1="444" y1="108" x2="444" y2="148" stroke={capColor} strokeWidth="3" />
            <line x1="444" y1="268" x2="444" y2="310" stroke="#64748b" strokeWidth="3" />
            <circle cx="444" cy="108" r="5" fill={liveColor} />
            <circle cx="444" cy="310" r="5" fill="#94a3b8" />

            <rect
              x="398"
              y="148"
              width="92"
              height="120"
              rx="9"
              fill="#111827"
              stroke={filterOn ? '#38bdf8' : '#475569'}
              strokeWidth="1.8"
              strokeDasharray={filterOn ? undefined : '5 3'}
            />
            <text
              x="444"
              y="172"
              textAnchor="middle"
              fill={filterOn ? '#bae6fd' : '#cbd5e1'}
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Filter C
            </text>
            <circle cx="444" cy="184" r="3.4" fill="#94a3b8" />
            <circle cx="444" cy="200" r="3.4" fill="#94a3b8" />
            {filterOn ? (
              <line x1="444" y1="184" x2="444" y2="200" stroke="#38bdf8" strokeWidth="3" />
            ) : (
              <line x1="444" y1="184" x2="458" y2="198" stroke="#f87171" strokeWidth="2.6" />
            )}
            <line x1="444" y1="200" x2="444" y2="215" stroke={capColor} strokeWidth="2.6" />
            <line x1="422" y1="215" x2="466" y2="215" stroke={capColor} strokeWidth="3.6" />
            <line x1="422" y1="227" x2="466" y2="227" stroke={capColor} strokeWidth="3.6" />
            <line x1="444" y1="227" x2="444" y2="240" stroke="#64748b" strokeWidth="2.6" />
            <text
              x="444"
              y="258"
              textAnchor="middle"
              fill={filterOn ? '#7dd3fc' : '#cbd5e1'}
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {FW_FILTER_CAPACITOR_UF} μF
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 5. LOAD RESISTOR R_L ==================== */}
        <HighlightGroup partKey="loadResistor">
          <g data-testid="fw-part-load">
            <line x1="540" y1="108" x2="540" y2="152" stroke={liveColor} strokeWidth="3" />
            <line x1="540" y1="264" x2="540" y2="310" stroke="#64748b" strokeWidth="3" />
            <circle cx="540" cy="108" r="5" fill={liveColor} />
            <circle cx="540" cy="310" r="5" fill="#94a3b8" />

            <rect
              x="498"
              y="152"
              width="84"
              height="112"
              rx="9"
              fill="#111827"
              stroke={powerOn ? '#10b981' : '#475569'}
              strokeWidth="1.8"
            />
            <text
              x="540"
              y="175"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Load R_L
            </text>
            <path
              d="M 540 183 L 540 189 L 528 195 L 552 203 L 528 211 L 552 219 L 528 227 L 540 233 L 540 239"
              fill="none"
              stroke={liveColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <text
              x="540"
              y="256"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="15"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {(FW_LOAD_RESISTOR_OHM / 1000).toFixed(1)} kΩ
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 6. OSCILLOSCOPE & DC VOLTMETER ==================== */}
        <HighlightGroup partKey="oscilloscope">
          <g data-testid="fw-part-scope">
            <line x1="626" y1="108" x2="626" y2="148" stroke="#38bdf8" strokeWidth="2.6" strokeDasharray="6 4" />
            <line x1="626" y1="268" x2="626" y2="310" stroke="#38bdf8" strokeWidth="2.6" strokeDasharray="6 4" />

            <rect
              x="590"
              y="148"
              width="98"
              height="120"
              rx="10"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text
              x="639"
              y="172"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="14.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              CRO / DMM
            </text>
            <rect
              x="598"
              y="182"
              width="82"
              height="42"
              rx="6"
              fill="#050b14"
              stroke="#1e293b"
              strokeWidth="1.3"
            />
            <text
              x="639"
              y="209"
              textAnchor="middle"
              fill={powerOn ? '#34d399' : '#cbd5e1'}
              fontSize="16"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="fw-svg-vdc-readout"
            >
              {powerOn ? `${vDc.toFixed(2)} V` : '0.00 V'}
            </text>
            <text
              x="639"
              y="251"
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

        {/* Bottom Status Note */}
        <rect
          x="14"
          y="340"
          width="672"
          height="28"
          rx="6"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="1.2"
        />
        <text
          x="350"
          y="359"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="13.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
        >
          {powerOn
            ? isBridge
              ? 'Bridge: D1+D4 & D2+D3 conduct alternately (2 diode drops)'
              : 'Centre-Tap: D1 & D2 conduct alternately (1 diode drop)'
            : 'Circuit starts with AC Power OFF — switch Key S1 ON to test'}
        </text>
      </svg>
    </ApparatusDiagramFrame>
  );
};
