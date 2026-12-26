import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  LinearExpansionState,
  METAL_MATERIALS,
} from '../utils/linearExpansion';

interface LinearExpansionSvgProps {
  state: LinearExpansionState;
  highlightedPart?: string | null;
}

export const LinearExpansionSvg: React.FC<LinearExpansionSvgProps> = ({
  state,
  highlightedPart,
}) => {
  const material = METAL_MATERIALS[state.materialId];
  const isMicrometer = state.instrumentMode === 'micrometer';
  const heatRatio = Math.min(1, Math.max(0, state.deltaTC / 75));
  const isHotHazard = state.finalTempC >= 50;

  // Map rod length L0 (40..100 cm) to base pixel span inside the steam jacket
  // Left anchor stop sits firmly at x = 86.
  // Base free end at ΔT = 0 maps cleanly between x = 420 (40 cm) and x = 456 (100 cm)
  const baseRodEndX = 420 + ((state.rodLengthCm - 40) / 60) * 36;
  // Exaggerate real thermal expansion (0..1.8 mm -> 0..22 px) so student sees rod lengthen clearly
  const expansionPx = Math.min(24, state.trueExpansionMm * 13);
  const rodEndX = baseRodEndX + expansionPx;

  // Screw tip position visually moves relative to baseRodEndX:
  // screwReadingMm = 0 aligns at baseRodEndX; backing off (higher mm) moves tip rightward.
  const screwTipX = Math.min(502, baseRodEndX + Math.min(26, state.screwReadingMm * 13));

  // Thermometer mercury level (25°C -> y = 136, 100°C -> y = 76)
  const thermY = 136 - heatRatio * 60;

  // Highlight ring helper for Instrument Guide hover/focus
  const hl = (key: string) => highlightedPart === key;

  // Contact state styling
  const contactColor =
    state.contactStatus === 'contact'
      ? '#10b981'
      : state.contactStatus === 'overtight'
      ? '#ef4444'
      : '#64748b';

  const contactLabel =
    state.contactStatus === 'contact'
      ? 'CONTACT OK'
      : state.contactStatus === 'overtight'
      ? 'OVER-TIGHT'
      : 'GAP OPEN';

  const isPhone = useIsPhone();

  const statusHeadline = !state.isSteadyTemp
    ? 'Temp Rising — Wait'
    : state.isInContact
    ? 'Steady · Screw in Contact'
    : state.contactStatus === 'overtight'
    ? 'Screw Over-Tightened'
    : 'Gap Open — Turn Screw In';

  const statusStroke = !state.isSteadyTemp
    ? '#f59e0b'
    : state.isInContact
    ? '#10b981'
    : state.contactStatus === 'overtight'
    ? '#ef4444'
    : '#475569';

  const guidanceText =
    state.deltaTC <= 0
      ? 'Heat jacket above 25°C first'
      : !state.isSteadyTemp
      ? 'Wait for steady thermometer reading'
      : state.isInContact
      ? 'Contact reached — click Add Reading'
      : 'Align screw until lamp turns green';

  const mobilePanel = (
    <MobileReadoutPanel
      title="Expansion Readout"
      statusText={statusHeadline}
      statusColor={statusStroke}
      items={[
        {
          label: 'Metal Rod',
          value: `${material.name} (${material.symbol})`,
          color: material.barHighlight,
        },
        {
          label: 'Length (L₀)',
          value: `${state.rodLengthCm.toFixed(0)} cm (${(state.rodLengthCm / 100).toFixed(2)} m)`,
          color: '#e2e8f0',
        },
        {
          label: 'Temp Rise',
          value: `+${state.deltaTC.toFixed(0)}°C (T₂=${state.finalTempC.toFixed(0)}°C)`,
          color: state.deltaTC > 0 ? '#fb923c' : '#94a3b8',
        },
        {
          label: 'Instrument',
          value: isMicrometer ? 'Micrometer' : 'Spherometer',
          color: '#cbd5e1',
        },
        {
          label: 'Screw Scale',
          value: `${state.screwReadingMm.toFixed(2)} mm`,
          color: state.isInContact ? '#34d399' : '#fbbf24',
        },
      ]}
      hint={guidanceText}
      hintHighlight={state.isSteadyTemp && state.isInContact && state.deltaTC > 0}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Linear Expansion Steam Jacket Apparatus"
      testIdPrefix="le-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '28 10 588 418' : '28 10 882 418'}
      className="w-full h-auto block select-none bg-[#0b1120]"
      role="img"
      aria-label={`Steam jacket linear expansion apparatus with ${material.name} rod of length ${state.rodLengthCm} cm heated to ${state.finalTempC}°C`}
      data-testid="le-apparatus-svg"
    >
      <defs>
        <pattern
          id="le-grid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="#1e293b"
            strokeWidth="0.6"
            strokeOpacity="0.45"
          />
        </pattern>
        <linearGradient id="le-steam-fill" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor={heatRatio > 0.1 ? '#ef4444' : '#38bdf8'}
            stopOpacity={0.08 + heatRatio * 0.28}
          />
          <stop
            offset="100%"
            stopColor={heatRatio > 0.1 ? '#991b1b' : '#0c4a6e'}
            stopOpacity={0.14 + heatRatio * 0.34}
          />
        </linearGradient>
        <linearGradient id="le-rod-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={material.barHighlight} />
          <stop offset="50%" stopColor={material.barColor} />
          <stop offset="100%" stopColor="#1e293b" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Blueprint Grid Background */}
      <rect x="0" y="0" width="920" height="440" fill="url(#le-grid)" />

      {/* ========================================================= */}
      {/* LEFT / MAIN APPARATUS ZONE (x = 18..612)                  */}
      {/* ========================================================= */}

      {/* Heavy Cast-Iron Optical/Expansion Bench Frame */}
      <rect
        x="48"
        y="286"
        width="536"
        height="14"
        rx="3"
        fill="#1e293b"
        stroke="#475569"
        strokeWidth="1.5"
      />
      {/* Left Fixed Anchor Pillar */}
      <rect
        x="62"
        y="170"
        width="24"
        height="116"
        rx="3"
        fill="#1e293b"
        stroke={hl('metalRod') ? '#fbbf24' : '#64748b'}
        strokeWidth={hl('metalRod') ? 2.2 : 1.5}
      />
      <text
        x="74"
        y="160"
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="11"
        fontFamily="monospace"
      >
        Fixed Stop
      </text>

      {/* Right Instrument Support Pillar */}
      <rect
        x="512"
        y="170"
        width="24"
        height="116"
        rx="3"
        fill="#1e293b"
        stroke={hl('micrometerHead') ? '#fbbf24' : '#64748b'}
        strokeWidth={hl('micrometerHead') ? 2.2 : 1.5}
      />

      {/* Steam Generator / Boiler (Bottom Left) */}
      <g>
        <rect
          x="52"
          y="330"
          width="104"
          height="66"
          rx="6"
          fill="#0f172a"
          stroke={hl('steamBoiler') ? '#fbbf24' : heatRatio > 0 ? '#f97316' : '#475569'}
          strokeWidth={hl('steamBoiler') ? 2.2 : 1.5}
        />
        {/* Water inside boiler */}
        <rect
          x="55"
          y="362"
          width="98"
          height="31"
          rx="3"
          fill={heatRatio > 0 ? '#9a3412' : '#0c4a6e'}
          fillOpacity="0.6"
        />
        {/* Heater bars under boiler */}
        <line
          x1="64"
          y1="402"
          x2="144"
          y2="402"
          stroke={heatRatio > 0 ? '#ef4444' : '#475569'}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <text
          x="104"
          y="352"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontFamily="monospace"
        >
          Steam Boiler
        </text>
        <text
          x="104"
          y="381"
          textAnchor="middle"
          fill={heatRatio > 0 ? '#fed7aa' : '#7dd3fc'}
          fontSize="10.3"
          fontFamily="monospace"
        >
          {heatRatio > 0 ? `Steam · ${state.finalTempC.toFixed(0)}°C` : 'Room · 25°C'}
        </text>
        {/* Steam Inlet Hose from Boiler into Left-Top of Steam Jacket */}
        <path
          d="M 104 330 L 104 312 L 166 312 L 166 254"
          fill="none"
          stroke={heatRatio > 0 ? '#fb923c' : '#64748b'}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M 104 330 L 104 312 L 166 312 L 166 254"
          fill="none"
          stroke={heatRatio > 0 ? '#fed7aa' : '#94a3b8'}
          strokeWidth="1.5"
          strokeDasharray="5 4"
          strokeLinejoin="round"
        />
      </g>

      {/* Condensate Exhaust Drain Tube & Beaker (Bottom Right of Jacket) */}
      <g>
        <path
          d="M 382 254 L 382 344"
          fill="none"
          stroke="#64748b"
          strokeWidth="3.5"
        />
        <rect
          x="362"
          y="344"
          width="44"
          height="52"
          rx="3"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth="1.4"
        />
        <rect
          x="364"
          y="374"
          width="40"
          height="20"
          rx="1.5"
          fill="#38bdf8"
          fillOpacity="0.4"
        />
        <text
          x="384"
          y="412"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="monospace"
        >
          Condensate Drain
        </text>
      </g>

      {/* Insulated Steam Jacket Outer Sleeve */}
      <g>
        <rect
          x="130"
          y="154"
          width="284"
          height="100"
          rx="8"
          fill="url(#le-steam-fill)"
          stroke={hl('steamJacket') ? '#fbbf24' : heatRatio > 0 ? '#f87171' : '#64748b'}
          strokeWidth={hl('steamJacket') ? 2.4 : 1.7}
        />
        {/* End Rubber Stopper Bungs */}
        <rect x="124" y="168" width="12" height="72" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.1" />
        <rect x="408" y="168" width="12" height="72" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.1" />

        {/* Subtle steam vapour lines inside jacket when heated */}
        {heatRatio > 0.05 && (
          <g stroke="#fca5a5" strokeWidth="1.2" strokeOpacity={0.3 + heatRatio * 0.45} fill="none">
            <path d="M 178 184 Q 186 174 178 166" />
            <path d="M 228 184 Q 236 174 228 166" />
            <path d="M 326 184 Q 334 174 326 166" />
            <path d="M 368 184 Q 376 174 368 166" />
            <path d="M 200 242 Q 208 232 200 224" />
            <path d="M 342 242 Q 350 232 342 224" />
          </g>
        )}

        {/* Steam Jacket Label */}
        <rect
          x="196"
          y="260"
          width="152"
          height="22"
          rx="4"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth="1"
        />
        <text
          x="272"
          y="275"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontFamily="monospace"
        >
          Steam Jacket
        </text>
      </g>

      {/* Hot Surface Caution Badge (when T2 >= 50°C) */}
      {isHotHazard && (
        <g>
          <rect
            x="40"
            y="24"
            width="174"
            height="34"
            rx="5"
            fill="#450a0a"
            fillOpacity="0.92"
            stroke="#ef4444"
            strokeWidth="1.2"
          />
          <text
            x="127"
            y="45"
            textAnchor="middle"
            fill="#fecaca"
            fontSize="11.6"
            fontWeight="bold"
            fontFamily="monospace"
          >
            HOT ROD · DO NOT TOUCH
          </text>
        </g>
      )}

      {/* Jacket Thermometer (0–110°C) mounted centrally */}
      <g>
        {/* Top stopper collar */}
        <rect x="266" y="146" width="16" height="10" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />
        {/* Glass stem */}
        <rect
          x="270"
          y="66"
          width="8"
          height="104"
          rx="4"
          fill="#0f172a"
          stroke={hl('thermometer') ? '#fbbf24' : '#cbd5e1'}
          strokeWidth={hl('thermometer') ? 2 : 1.3}
        />
        {/* Mercury column */}
        <line
          x1="274"
          y1={thermY}
          x2="274"
          y2="168"
          stroke="#ef4444"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Bulb inside steam jacket */}
        <circle cx="274" cy="172" r="6" fill="#ef4444" stroke="#e2e8f0" strokeWidth="1.1" />
        {/* Scale ticks */}
        <g stroke="#94a3b8" strokeWidth="0.9">
          <line x1="279" y1="76" x2="285" y2="76" />
          <line x1="279" y1="106" x2="284" y2="106" />
          <line x1="279" y1="136" x2="285" y2="136" />
        </g>
        <text x="289" y="79" fill="#94a3b8" fontSize="10.3" fontFamily="monospace">100°</text>
        <text x="289" y="139" fill="#94a3b8" fontSize="10.3" fontFamily="monospace">25°</text>

        {/* Thermometer Callout Box */}
        <rect
          x="228"
          y="20"
          width="176"
          height="38"
          rx="5"
          fill="#0f172a"
          stroke={state.isSteadyTemp ? '#38bdf8' : '#f59e0b'}
          strokeWidth="1.2"
        />
        <text
          x="316"
          y="36"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontFamily="monospace"
        >
          Thermometer (0–110°C)
        </text>
        <text
          x="316"
          y="51"
          textAnchor="middle"
          fill={state.isSteadyTemp ? '#38bdf8' : '#fbbf24'}
          fontSize="11.6"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {`T₂ = ${state.finalTempC.toFixed(1)}°C (${state.isSteadyTemp ? 'Steady' : 'Heating'})`}
        </text>
      </g>

      {/* Expanding Metal Test Rod */}
      <g>
        <rect
          x="86"
          y="196"
          width={Math.max(120, rodEndX - 86)}
          height="16"
          rx="2"
          fill="url(#le-rod-grad)"
          stroke={hl('metalRod') ? '#fbbf24' : material.barHighlight}
          strokeWidth={hl('metalRod') ? 2.2 : 1.1}
        />
        {/* Original L0 reference dotted vertical marker */}
        <line
          x1={baseRodEndX}
          y1="176"
          x2={baseRodEndX}
          y2="230"
          stroke="#94a3b8"
          strokeWidth="1.1"
          strokeDasharray="3 3"
        />
        {/* Expansion ΔL bracket above free end when ΔT > 0 */}
        {expansionPx > 1 && (
          <g>
            <line
              x1={baseRodEndX}
              y1="184"
              x2={rodEndX}
              y2="184"
              stroke="#38bdf8"
              strokeWidth="2"
            />
            <text
              x={(baseRodEndX + rodEndX) / 2}
              y="174"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="11"
              fontWeight="bold"
              fontFamily="monospace"
            >
              ΔL
            </text>
          </g>
        )}

        {/* Rod Material Label inside jacket above rod */}
        <rect
          x="148"
          y="124"
          width="112"
          height="22"
          rx="4"
          fill="#0f172a"
          stroke={material.barHighlight}
          strokeWidth="1"
        />
        <text
          x="204"
          y="139"
          textAnchor="middle"
          fill={material.barHighlight}
          fontSize="11"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {`${material.name} (${material.symbol})`}
        </text>
      </g>

      {/* Initial Rod Length L0 Dimension Line */}
      <g>
        <line x1="86" y1="316" x2={baseRodEndX} y2="316" stroke="#38bdf8" strokeWidth="1.3" />
        <line x1="86" y1="311" x2="86" y2="321" stroke="#38bdf8" strokeWidth="1.3" />
        <line x1={baseRodEndX} y1="311" x2={baseRodEndX} y2="321" stroke="#38bdf8" strokeWidth="1.3" />
        <rect
          x="204"
          y="305"
          width="136"
          height="22"
          rx="4"
          fill="#0b1120"
          stroke="#1e293b"
          strokeWidth="1"
        />
        <text
          x="272"
          y="320"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="11"
          fontFamily="monospace"
        >
          {`L₀ = ${state.rodLengthCm.toFixed(0)} cm`}
        </text>
      </g>

      {/* Micrometer Screw / Spherometer Measuring Head */}
      <g>
        {/* Spindle tip approaching free end of rod */}
        <rect
          x={screwTipX}
          y="200"
          width={Math.max(12, 540 - screwTipX)}
          height="8"
          rx="1"
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="1"
        />
        {/* Contact spark / glow marker */}
        {state.isInContact && (
          <circle
            cx={rodEndX}
            cy="204"
            r="6"
            fill="#10b981"
            fillOpacity="0.45"
            stroke="#34d399"
            strokeWidth="1.5"
          />
        )}
        {state.contactStatus === 'overtight' && (
          <circle
            cx={rodEndX}
            cy="204"
            r="6"
            fill="#ef4444"
            fillOpacity="0.45"
            stroke="#f87171"
            strokeWidth="1.5"
          />
        )}

        {isMicrometer ? (
          /* Micrometer Barrel & Thimble */
          <g>
            <rect
              x="536"
              y="192"
              width="30"
              height="24"
              rx="2"
              fill="#0f172a"
              stroke={hl('micrometerHead') ? '#fbbf24' : '#94a3b8'}
              strokeWidth={hl('micrometerHead') ? 2 : 1.3}
            />
            <line x1="540" y1="204" x2="562" y2="204" stroke="#64748b" strokeWidth="1" />
            <rect
              x="566"
              y="186"
              width="34"
              height="36"
              rx="3"
              fill="#1e293b"
              stroke={contactColor}
              strokeWidth="1.6"
            />
            <g stroke="#94a3b8" strokeWidth="0.9">
              <line x1="572" y1="193" x2="594" y2="193" />
              <line x1="572" y1="200" x2="594" y2="200" />
              <line x1="572" y1="208" x2="594" y2="208" />
              <line x1="572" y1="215" x2="594" y2="215" />
            </g>
          </g>
        ) : (
          /* Spherometer Circular Disc & Vertical Scale */
          <g>
            <rect
              x="536"
              y="188"
              width="24"
              height="32"
              rx="2"
              fill="#0f172a"
              stroke={hl('micrometerHead') ? '#fbbf24' : '#94a3b8'}
              strokeWidth={hl('micrometerHead') ? 2 : 1.3}
            />
            <ellipse
              cx="574"
              cy="204"
              rx="10"
              ry="32"
              fill="#1e293b"
              stroke={contactColor}
              strokeWidth="1.8"
            />
            <line x1="566" y1="204" x2="582" y2="204" stroke="#e2e8f0" strokeWidth="1.2" />
            <rect x="584" y="198" width="16" height="12" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          </g>
        )}

        {/* Instrument label below right pillar */}
        <rect
          x="456"
          y="314"
          width="148"
          height="36"
          rx="5"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth="1"
        />
        <text
          x="530"
          y="330"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontFamily="monospace"
        >
          {isMicrometer ? 'Micrometer Screw' : 'Spherometer Head'}
        </text>
        <text
          x="530"
          y="344"
          textAnchor="middle"
          fill="#38bdf8"
          fontSize="11"
          fontFamily="monospace"
        >
          {`LC = 0.01 mm · ${state.screwReadingMm.toFixed(2)} mm`}
        </text>
      </g>

      {/* Electrical Contact Indicator Circuit & Lamp (Top Right of Apparatus) */}
      <g>
        {/* Wire from left anchor to lamp */}
        <path
          d="M 74 170 L 74 102 L 486 102"
          fill="none"
          stroke="#475569"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
        {/* Wire from lamp to right micrometer pillar */}
        <path
          d="M 524 122 L 524 170"
          fill="none"
          stroke={contactColor}
          strokeWidth="1.6"
        />
        {/* Lamp Box */}
        <rect
          x="442"
          y="64"
          width="160"
          height="58"
          rx="6"
          fill="#0f172a"
          stroke={hl('contactCircuit') ? '#fbbf24' : contactColor}
          strokeWidth={hl('contactCircuit') ? 2.2 : 1.5}
        />
        <circle
          cx="466"
          cy="93"
          r="11"
          fill={contactColor}
          fillOpacity={state.contactStatus === 'open' ? 0.2 : 0.85}
          stroke={contactColor}
          strokeWidth="1.8"
        />
        <text
          x="538"
          y="88"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.3"
          fontFamily="monospace"
        >
          Contact Lamp
        </text>
        <text
          x="538"
          y="105"
          textAnchor="middle"
          fill={contactColor}
          fontSize="11.6"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {contactLabel}
        </text>
      </g>

      {/* ========================================================= */}
      {/* RIGHT READOUT PANEL (x = 626..900, Desktop only)          */}
      {/* Zero answer leakage — no standard α shown anywhere here   */}
      {/* ========================================================= */}
      {!isPhone && (
      <g>
        <rect
          x="626"
          y="22"
          width="274"
          height="396"
          rx="10"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="1.3"
        />
        <text
          x="763"
          y="48"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="12.4"
          fontWeight="bold"
          letterSpacing="1.4"
          fontFamily="monospace"
        >
          EXPANSION READOUT
        </text>

        {/* Contact & Thermal Equilibrium Status Box */}
        <rect
          x="644"
          y="64"
          width="238"
          height="64"
          rx="7"
          fill="#0b1120"
          stroke={
            !state.isSteadyTemp
              ? '#f59e0b'
              : state.isInContact
              ? '#10b981'
              : state.contactStatus === 'overtight'
              ? '#ef4444'
              : '#475569'
          }
          strokeWidth="1.4"
        />
        <text
          x="763"
          y="88"
          textAnchor="middle"
          fill={
            !state.isSteadyTemp
              ? '#fbbf24'
              : state.isInContact
              ? '#34d399'
              : state.contactStatus === 'overtight'
              ? '#f87171'
              : '#cbd5e1'
          }
          fontSize="12.4"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {!state.isSteadyTemp
            ? 'Temp Rising — Wait'
            : state.isInContact
            ? 'Steady · Screw in Contact'
            : state.contactStatus === 'overtight'
            ? 'Screw Over-Tightened'
            : 'Gap Open — Turn Screw In'}
        </text>
        {/* Visual gap indicator bar */}
        <rect x="668" y="104" width="190" height="7" rx="3.5" fill="#1e293b" />
        <line x1="763" y1="99" x2="763" y2="116" stroke="#34d399" strokeWidth="1.5" />
        <circle
          cx={
            763 +
            Math.max(-85, Math.min(85, state.gapMm * 140))
          }
          cy="107.5"
          r="5"
          fill={contactColor}
        />

        {/* Readout Rows */}
        {[
          {
            label: 'Metal Rod:',
            value: `${material.name} (${material.symbol})`,
            color: material.barHighlight,
            y: 144,
          },
          {
            label: 'Length (L₀):',
            value: `${state.rodLengthCm.toFixed(0)} cm (${(state.rodLengthCm / 100).toFixed(2)} m)`,
            color: '#e2e8f0',
            y: 192,
          },
          {
            label: 'Temp Rise:',
            value: `+${state.deltaTC.toFixed(0)}°C (T₂=${state.finalTempC.toFixed(0)}°C)`,
            color: state.deltaTC > 0 ? '#fb923c' : '#94a3b8',
            y: 240,
          },
          {
            label: 'Instrument:',
            value: isMicrometer ? 'Micrometer' : 'Spherometer',
            color: '#cbd5e1',
            y: 288,
          },
          {
            label: 'Screw Scale:',
            value: `${state.screwReadingMm.toFixed(2)} mm`,
            color: state.isInContact ? '#34d399' : '#fbbf24',
            y: 336,
          },
        ].map((row) => (
          <g key={row.label}>
            <rect
              x="644"
              y={row.y}
              width="238"
              height="38"
              rx="6"
              fill="#111827"
              stroke="#1e293b"
              strokeWidth="1"
            />
            <text
              x="656"
              y={row.y + 23}
              fill="#94a3b8"
              fontSize="11.6"
              fontFamily="monospace"
            >
              {row.label}
            </text>
            <text
              x="870"
              y={row.y + 23}
              textAnchor="end"
              fill={row.color}
              fontSize="11.6"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {row.value}
            </text>
          </g>
        ))}

        {/* Bottom guidance line */}
        <text
          x="763"
          y="400"
          textAnchor="middle"
          fill={state.isSteadyTemp && state.isInContact && state.deltaTC > 0 ? '#34d399' : '#94a3b8'}
          fontSize="11"
          fontFamily="monospace"
        >
          {guidanceText}
        </text>
      </g>
      )}
    </svg>
    </ApparatusDiagramFrame>
  );
};
