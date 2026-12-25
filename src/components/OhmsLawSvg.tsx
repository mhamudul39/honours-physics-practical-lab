import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import {
  BATTERY_EMF_V,
  OHM_RESISTORS,
  OhmCircuitState,
  clamp,
} from '../utils/ohmsLaw';

interface OhmsLawSvgProps {
  state: OhmCircuitState;
}

/**
 * Computes pointer endpoint on an analog semicircular meter dial.
 * Sweep spans from -145 deg (left, zero) to -35 deg (right, full scale).
 */
function meterNeedleTip(
  cx: number,
  cy: number,
  radius: number,
  fraction: number
): { x: number; y: number } {
  const f = clamp(fraction, 0, 1);
  const angleDeg = -145 + f * 110;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export const OhmsLawSvg: React.FC<OhmsLawSvgProps> = ({ state }) => {
  const activeResistor = OHM_RESISTORS[state.resistorId];
  const isFlowing = state.keyClosed && state.currentA > 0.001;

  // Ammeter full-scale: 1.2 A (covers up to Coil A at R_h = 0 -> 1.14 A cleanly)
  const ammeterFrac = clamp(state.currentA / 1.2, 0, 1);
  const ammeterCx = 310;
  const ammeterCy = 104;
  const ammeterTip = meterNeedleTip(ammeterCx, ammeterCy, 34, ammeterFrac);

  // Voltmeter full-scale: 6.0 V
  const voltmeterFrac = clamp(state.voltageV / 6.0, 0, 1);
  const voltmeterCx = 665;
  const voltmeterCy = 228;
  const voltmeterTip = meterNeedleTip(voltmeterCx, voltmeterCy, 32, voltmeterFrac);

  // Rheostat wiper X position along winding [486 .. 694]
  const rheoLeftX = 486;
  const rheoRightX = 694;
  const wiperX = rheoLeftX + state.wiperFraction * (rheoRightX - rheoLeftX);

  const wireMain = isFlowing ? '#f59e0b' : '#475569';
  const wireVolt = isFlowing ? '#34d399' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="Ohm's Law Circuit Apparatus"
      testIdPrefix="ohms-law-diagram"
    >
      <svg
        viewBox="18 4 894 434"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Ohm's law interactive DC circuit apparatus showing 6 V battery, one-way plug key, variable sliding rheostat, series ammeter, selectable test resistor coil, and parallel voltmeter"
        data-testid="ohms-law-svg"
      >
        <defs>
          <linearGradient id="ohmBenchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#0b1120" />
          </linearGradient>
          <linearGradient id="ohmRheoBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="ohmBrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <radialGradient id="ohmHeatGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Lab bench background */}
        <rect width="920" height="450" fill="url(#ohmBenchGrad)" rx="8" />
        {/* Subtle bench horizon line */}
        <g stroke="#1e293b" strokeWidth="1" opacity="0.55">
          <line x1="28" y1="428" x2="892" y2="428" />
        </g>

        {/* Status badge top-right */}
        <g>
          <rect
            x="682"
            y="10"
            width="222"
            height="24"
            rx="6"
            fill="#0b1120"
            stroke={isFlowing ? (state.isHighCurrentHeating ? '#f97316' : '#10b981') : '#475569'}
            strokeWidth="1.2"
          />
          <circle
            cx="697"
            cy="22"
            r="4"
            fill={isFlowing ? (state.isHighCurrentHeating ? '#f97316' : '#34d399') : '#64748b'}
          />
          <text
            x="708"
            y="25.5"
            fill={isFlowing ? (state.isHighCurrentHeating ? '#fdba74' : '#a7f3d0') : '#94a3b8'}
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            data-testid="ohm-svg-status"
          >
            {!isFlowing
              ? 'CIRCUIT OPEN (I = 0 A)'
              : state.isHighCurrentHeating
              ? 'HIGH CURRENT — WARMING'
              : 'CIRCUIT CLOSED (STEADY)'}
          </text>
        </g>

        {/* ================= MAIN SERIES CIRCUIT WIRES ================= */}
        <g fill="none" stroke={wireMain} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {/* Battery (+) up to top rail and into Ammeter (+) */}
          <path d="M 102 184 L 102 96 L 236 96" />
          {/* Ammeter (−) to Resistor left terminal */}
          <path d="M 384 96 L 552 96" />
          {/* Resistor right terminal to right rail down to Rheostat upper sliding rod */}
          <path d="M 778 96 L 836 96 L 836 322 L 732 322" />
          {/* Rheostat lower fixed left terminal to Plug Key right terminal */}
          <path d="M 464 360 L 348 360" />
          {/* Plug Key left terminal back to Battery (−) */}
          <path d="M 244 360 L 102 360 L 102 284" />
        </g>

        {/* Parallel Voltmeter leads across Test Resistor terminals */}
        <g fill="none" stroke={wireVolt} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <path d="M 552 96 L 552 224 L 594 224" />
          <path d="M 778 96 L 778 224 L 736 224" />
          {/* Junction dots at resistor terminals */}
          <circle cx="552" cy="96" r="4.5" fill={wireVolt} stroke="#0b1120" strokeWidth="1.5" />
          <circle cx="778" cy="96" r="4.5" fill={wireVolt} stroke="#0b1120" strokeWidth="1.5" />
        </g>

        {/* Conventional current direction arrows when circuit is closed */}
        {isFlowing && (
          <g fill="#fbbf24" data-testid="ohm-current-arrows">
            {/* Top-left rail arrow (rightward) */}
            <polygon points="172,91 184,96 172,101" />
            {/* Between Ammeter and Resistor (rightward) */}
            <polygon points="468,91 480,96 468,101" />
            {/* Right vertical rail (downward) */}
            <polygon points="831,206 836,218 841,206" />
            {/* Bottom rail toward Plug Key (leftward) */}
            <polygon points="406,355 394,360 406,365" />
            <text
              x="178"
              y="84"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              I →
            </text>
          </g>
        )}

        {/* ================= 1. DC BATTERY SUPPLY (LEFT) ================= */}
        <HighlightGroup partKey="dcBattery">
          <g data-testid="ohm-part-battery">
            <rect
              x="44"
              y="184"
              width="116"
              height="100"
              rx="10"
              fill="#111827"
              stroke="#64748b"
              strokeWidth="1.8"
            />
            <rect
              x="54"
              y="194"
              width="96"
              height="34"
              rx="5"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1.2"
            />
            <text
              x="102"
              y="216"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {BATTERY_EMF_V.toFixed(1)} V DC
            </text>
            {/* Schematic cell plates inside */}
            <line x1="74" y1="246" x2="74" y2="268" stroke="#ef4444" strokeWidth="2.6" />
            <line x1="84" y1="251" x2="84" y2="263" stroke="#94a3b8" strokeWidth="3.2" />
            <line x1="98" y1="246" x2="98" y2="268" stroke="#ef4444" strokeWidth="2.6" />
            <line x1="108" y1="251" x2="108" y2="263" stroke="#94a3b8" strokeWidth="3.2" />
            <line x1="122" y1="246" x2="122" y2="268" stroke="#ef4444" strokeWidth="2.6" />
            <line x1="132" y1="251" x2="132" y2="263" stroke="#94a3b8" strokeWidth="3.2" />

            {/* Terminals + and - */}
            <circle cx="102" cy="184" r="6" fill="#ef4444" stroke="#fecaca" strokeWidth="1.4" />
            <text x="116" y="177" fill="#fca5a5" fontSize="13.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              +
            </text>
            <circle cx="102" cy="284" r="6" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="116" y="298" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              −
            </text>

            {/* Label cleanly below the bottom wire rail (no wire crossing) */}
            <text
              x="102"
              y="392"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              DC Battery
            </text>
            <text
              x="102"
              y="408"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              (E = {BATTERY_EMF_V.toFixed(1)} V)
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 2. SERIES AMMETER (TOP-LEFT) ================= */}
        <HighlightGroup partKey="ammeter">
          <g data-testid="ohm-part-ammeter">
            <rect
              x="236"
              y="46"
              width="148"
              height="104"
              rx="10"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            {/* Semicircular dial window */}
            <path
              d="M 264 106 A 46 46 0 0 1 356 106 Z"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {/* Scale ticks (0, 0.4, 0.8, 1.2 A) */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
              const p1 = meterNeedleTip(ammeterCx, ammeterCy, 41, frac);
              const p2 = meterNeedleTip(ammeterCx, ammeterCy, 35, frac);
              return (
                <line
                  key={idx}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                />
              );
            })}
            <text x="272" y="102" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              0
            </text>
            <text x="310" y="69" textAnchor="middle" fill="#38bdf8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              A
            </text>
            <text x="348" y="102" textAnchor="end" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              1.2
            </text>
            {/* Moving needle */}
            <line
              x1={ammeterCx}
              y1={ammeterCy}
              x2={ammeterTip.x}
              y2={ammeterTip.y}
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx={ammeterCx} cy={ammeterCy} r="4" fill="#e2e8f0" />
            {/* Digital readout inside meter housing */}
            <rect x="260" y="114" width="100" height="24" rx="4" fill="#0b1120" stroke="#1e293b" />
            <text
              x="310"
              y="130"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ohm-svg-ammeter-readout"
            >
              I = {state.currentA.toFixed(3)} A
            </text>
            {/* Terminals */}
            <circle cx="236" cy="96" r="5" fill="#ef4444" stroke="#fecaca" strokeWidth="1.2" />
            <text x="245" y="88" fill="#fca5a5" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              +
            </text>
            <circle cx="384" cy="96" r="5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.4" />
            <text x="374" y="88" textAnchor="end" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              −
            </text>
            {/* Label */}
            <text
              x="310"
              y="34"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Ammeter (In Series)
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 3. TEST RESISTOR COIL (TOP-RIGHT) ================= */}
        <HighlightGroup partKey="testResistor">
          <g data-testid="ohm-part-resistor">
            {/* Thermal warning glow when current is high */}
            {state.isHighCurrentHeating && (
              <ellipse
                cx="665"
                cy="96"
                rx="96"
                ry="38"
                fill="url(#ohmHeatGlow)"
                data-testid="ohm-svg-heat-glow"
              />
            )}
            {/* Wooden mounting board */}
            <rect
              x="566"
              y="70"
              width="198"
              height="52"
              rx="8"
              fill="#1e293b"
              stroke={state.isHighCurrentHeating ? '#f97316' : '#64748b'}
              strokeWidth="1.7"
            />
            {/* Binding posts */}
            <circle cx="584" cy="96" r="6" fill="url(#ohmBrass)" stroke="#fef3c7" strokeWidth="1.1" />
            <circle cx="746" cy="96" r="6" fill="url(#ohmBrass)" stroke="#fef3c7" strokeWidth="1.1" />
            {/* Resistance wire leads & zigzag coil */}
            <path
              d="M 590 96 L 608 96 L 615 80 L 627 112 L 639 80 L 651 112 L 663 80 L 675 112 L 687 80 L 699 112 L 711 80 L 720 96 L 740 96"
              fill="none"
              stroke={state.isHighCurrentHeating ? '#fb923c' : '#f59e0b'}
              strokeWidth="2.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {/* Colour-band indicator tag (does NOT leak ohm number!) */}
            <rect x="631" y="126" width="68" height="18" rx="4" fill="#0b1120" stroke="#334155" />
            <rect x="639" y="131" width="6" height="8" rx="1" fill={activeResistor.bandColors[0]} />
            <rect x="649" y="131" width="6" height="8" rx="1" fill={activeResistor.bandColors[1]} />
            <rect x="659" y="131" width="6" height="8" rx="1" fill={activeResistor.bandColors[2]} />
            <text
              x="672"
              y="138.5"
              fill="#e2e8f0"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              R
            </text>
            {/* Label above resistor (no true ohm value leaked) */}
            <text
              x="665"
              y="56"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
              data-testid="ohm-svg-resistor-label"
            >
              Test Resistor ({activeResistor.shortLabel})
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 4. PARALLEL VOLTMETER (MIDDLE-RIGHT) ================= */}
        <HighlightGroup partKey="voltmeter">
          <g data-testid="ohm-part-voltmeter">
            <rect
              x="594"
              y="174"
              width="142"
              height="100"
              rx="10"
              fill="#111827"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            {/* Semicircular dial */}
            <path
              d="M 621 230 A 44 44 0 0 1 709 230 Z"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
              const p1 = meterNeedleTip(voltmeterCx, voltmeterCy, 39, frac);
              const p2 = meterNeedleTip(voltmeterCx, voltmeterCy, 33, frac);
              return (
                <line
                  key={idx}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                />
              );
            })}
            <text x="629" y="226" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              0
            </text>
            <text x="665" y="195" textAnchor="middle" fill="#34d399" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              V
            </text>
            <text x="701" y="226" textAnchor="end" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              6.0
            </text>
            {/* Moving needle */}
            <line
              x1={voltmeterCx}
              y1={voltmeterCy}
              x2={voltmeterTip.x}
              y2={voltmeterTip.y}
              stroke="#34d399"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx={voltmeterCx} cy={voltmeterCy} r="4" fill="#e2e8f0" />
            {/* Digital readout */}
            <rect x="615" y="238" width="100" height="24" rx="4" fill="#0b1120" stroke="#1e293b" />
            <text
              x="665"
              y="254"
              textAnchor="middle"
              fill="#34d399"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ohm-svg-voltmeter-readout"
            >
              V = {state.voltageV.toFixed(2)} V
            </text>
            {/* Terminals */}
            <circle cx="594" cy="224" r="5" fill="#ef4444" stroke="#fecaca" strokeWidth="1.2" />
            <text x="603" y="216" fill="#fca5a5" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              +
            </text>
            <circle cx="736" cy="224" r="5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.4" />
            <text x="726" y="216" textAnchor="end" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              −
            </text>
            {/* Label */}
            <text
              x="665"
              y="292"
              textAnchor="middle"
              fill="#a7f3d0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Voltmeter (In Parallel)
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 5. ONE-WAY PLUG KEY (BOTTOM-LEFT) ================= */}
        <HighlightGroup partKey="plugKey">
          <g data-testid="ohm-part-key">
            {/* Ebonite base */}
            <rect
              x="232"
              y="344"
              width="128"
              height="34"
              rx="6"
              fill="#1e293b"
              stroke={state.keyClosed ? '#10b981' : '#f59e0b'}
              strokeWidth="1.6"
            />
            {/* Two brass contact blocks */}
            <rect x="246" y="350" width="42" height="20" rx="3" fill="url(#ohmBrass)" />
            <rect x="304" y="350" width="42" height="20" rx="3" fill="url(#ohmBrass)" />
            {/* Plug: inserted when closed, lifted cleanly above when open */}
            <g transform={state.keyClosed ? 'translate(0, 0)' : 'translate(0, -24)'}>
              <rect x="288" y="350" width="16" height="19" rx="2" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
              <rect x="283" y="336" width="26" height="14" rx="4" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.3" />
            </g>
            {/* Label */}
            <text
              x="296"
              y="398"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Plug Key K ({state.keyClosed ? 'Closed' : 'Open'})
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 6. SLIDING RHEOSTAT (BOTTOM-RIGHT) ================= */}
        <HighlightGroup partKey="rheostat">
          <g data-testid="ohm-part-rheostat">
            {/* Support legs */}
            <rect x="466" y="350" width="14" height="44" rx="3" fill="#334155" stroke="#64748b" />
            <rect x="702" y="350" width="14" height="44" rx="3" fill="#334155" stroke="#64748b" />
            {/* Lower fixed terminal (left) */}
            <circle cx="464" cy="360" r="5.5" fill="url(#ohmBrass)" stroke="#fef3c7" strokeWidth="1.1" />
            {/* Ceramic wound coil barrel */}
            <rect
              x="480"
              y="344"
              width="222"
              height="34"
              rx="6"
              fill="url(#ohmRheoBody)"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            {/* Resistance coil windings */}
            {Array.from({ length: 24 }, (_, idx) => {
              const wx = 489 + idx * 8.9;
              const isActiveTurn = wx <= wiperX;
              return (
                <line
                  key={idx}
                  x1={wx}
                  y1="346"
                  x2={wx}
                  y2="376"
                  stroke={isActiveTurn ? '#f59e0b' : '#475569'}
                  strokeWidth="2.1"
                  opacity={isActiveTurn ? 0.95 : 0.6}
                />
              );
            })}
            {/* Upper metallic slide rod */}
            <line x1="472" y1="322" x2="732" y2="322" stroke="#cbd5e1" strokeWidth="4.5" strokeLinecap="round" />
            {/* Upper rod terminal (right) */}
            <circle cx="732" cy="322" r="5.5" fill="url(#ohmBrass)" stroke="#fef3c7" strokeWidth="1.1" />

            {/* Moving sliding wiper block */}
            <g data-testid="ohm-rheostat-wiper">
              <rect
                x={wiperX - 14}
                y="311"
                width="28"
                height="22"
                rx="4"
                fill="#0f172a"
                stroke="#fbbf24"
                strokeWidth="1.8"
              />
              {/* Wiper brush down to coil */}
              <path
                d={`M ${wiperX} 333 L ${wiperX} 344`}
                stroke="#fbbf24"
                strokeWidth="3"
              />
              <polygon
                points={`${wiperX - 5},341 ${wiperX + 5},341 ${wiperX},347`}
                fill="#fbbf24"
              />
            </g>

            {/* Label */}
            <text
              x="591"
              y="404"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Sliding Rheostat (R_h = {state.rheostatOhm.toFixed(0)} Ω)
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </ApparatusDiagramFrame>
  );
};
