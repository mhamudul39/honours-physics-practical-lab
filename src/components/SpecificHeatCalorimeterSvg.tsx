import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  CALORIMETER_METALS,
  CalorimeterState,
} from '../utils/specificHeatCalorimeter';

interface SpecificHeatCalorimeterSvgProps {
  state: CalorimeterState;
  highlightedPart?: string | null;
}

export const SpecificHeatCalorimeterSvg: React.FC<
  SpecificHeatCalorimeterSvgProps
> = ({ state, highlightedPart }) => {
  const metal = CALORIMETER_METALS[state.metalId];
  const hl = (key: string) => highlightedPart === key;

  const heaterRatio = Math.min(1, Math.max(0, (state.hotMetalTempC - 25) / 75));
  const heaterThermY = 166 - heaterRatio * 56;

  // Calorimeter thermometer range 15°C..65°C mapped cleanly
  const calRatio = Math.min(
    1,
    Math.max(0, (state.liveCalorimeterTempC - 15) / 50)
  );
  const calThermY = 236 - calRatio * 96;

  // Number of visible metal pieces scales smoothly with m_m (0..6 pieces)
  const pieceCount =
    state.metalMassG <= 0
      ? 0
      : Math.min(6, Math.max(2, Math.round(state.metalMassG / 35)));

  // Water height rises slightly when metal pieces are submerged
  const waterTopY = state.isDropped && pieceCount > 0 ? 236 : 246;
  const waterHeight = 348 - waterTopY;

  const isReadyToRecord =
    state.isDropped &&
    state.isStirred &&
    state.metalMassG > 0 &&
    state.hotMetalTempC > state.initialWaterTempC + 0.5;

  const statusColor = isReadyToRecord
    ? '#10b981'
    : state.isDropped && !state.isStirred
    ? '#f59e0b'
    : '#38bdf8';

  const statusHeadline = isReadyToRecord
    ? 'Equilibrium Reached (θ Ready)'
    : state.isDropped && !state.isStirred
    ? 'Not Stirred — Stir Gently'
    : 'Metal in Heater — Drop Now';

  const isPhone = useIsPhone();

  const guidanceText = !state.isDropped
    ? 'Click Drop Metal into Calorimeter'
    : !state.isStirred
    ? 'Click Stir Water to reach equilibrium'
    : 'Equilibrium reached — click Add Reading';

  const mobilePanel = (
    <MobileReadoutPanel
      title="Calorimetry Readout"
      statusText={statusHeadline}
      statusColor={statusColor}
      items={[
        {
          label: 'Solid Metal',
          value: `${metal.name} (${metal.symbol})`,
          color: metal.pieceHighlight,
        },
        {
          label: 'Metal Mass',
          value: `${state.metalMassG.toFixed(0)} g (θ₂=${state.hotMetalTempC.toFixed(0)}°C)`,
          color: '#fb923c',
        },
        {
          label: 'Water + W',
          value: `${state.waterMassG.toFixed(0)} g + ${state.waterEquivalentG.toFixed(0)} g`,
          color: '#7dd3fc',
        },
        {
          label: 'Initial θ₁',
          value: `${state.initialWaterTempC.toFixed(1)}°C`,
          color: '#cbd5e1',
        },
        {
          label: 'Mixture θ',
          value: state.isDropped
            ? `${state.liveCalorimeterTempC.toFixed(2)}°C`
            : `${state.initialWaterTempC.toFixed(2)}°C (cold)`,
          color: isReadyToRecord ? '#34d399' : '#fbbf24',
        },
        {
          label: 'Water Rise Δθ',
          value: state.isDropped ? `+${state.waterTempRiseC.toFixed(2)}°C` : '—',
          color: '#38bdf8',
        },
      ]}
      hint={guidanceText}
      hintHighlight={isReadyToRecord}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Calorimeter Method of Mixtures Apparatus"
      testIdPrefix="sh-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '24 12 596 418' : '26 12 884 418'}
      className="w-full h-auto block select-none bg-[#0b1120]"
      role="img"
      aria-label={`Calorimeter method of mixtures apparatus with ${metal.name} solid (${state.metalMassG} g) and ${state.waterMassG} g water`}
      data-testid="sh-apparatus-svg"
    >
      <defs>
        <pattern
          id="sh-grid"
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
        <linearGradient id="sh-steam-jacket" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor="#ef4444"
            stopOpacity={0.1 + heaterRatio * 0.28}
          />
          <stop
            offset="100%"
            stopColor="#991b1b"
            stopOpacity={0.14 + heaterRatio * 0.34}
          />
        </linearGradient>
        <linearGradient id="sh-water-grad" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor={state.isDropped ? '#38bdf8' : '#0ea5e9'}
            stopOpacity="0.52"
          />
          <stop
            offset="100%"
            stopColor={state.isDropped ? '#0284c7' : '#0369a1'}
            stopOpacity="0.72"
          />
        </linearGradient>
      </defs>

      {/* Blueprint Grid Background */}
      <rect x="0" y="0" width="920" height="440" fill="url(#sh-grid)" />

      {/* ========================================================= */}
      {/* LEFT ZONE: REGNAULT STEAM HEATER (x = 34..242)            */}
      {/* ========================================================= */}
      <g>
        {/* Top Heater Thermometer Callout */}
        <rect
          x="36"
          y="22"
          width="196"
          height="40"
          rx="5"
          fill="#0f172a"
          stroke={heaterRatio > 0.2 ? '#f97316' : '#475569'}
          strokeWidth="1.2"
        />
        <text
          x="134"
          y="38"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontFamily="monospace"
        >
          Steam Heater Temp (θ₂)
        </text>
        <text
          x="134"
          y="54"
          textAnchor="middle"
          fill={heaterRatio > 0.2 ? '#fb923c' : '#94a3b8'}
          fontSize="11.6"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {`θ₂ = ${state.hotMetalTempC.toFixed(1)}°C`}
        </text>

        {/* Outer Steam Jacket Cylinder */}
        <rect
          x="64"
          y="134"
          width="140"
          height="174"
          rx="8"
          fill="url(#sh-steam-jacket)"
          stroke={hl('steamHeater') ? '#fbbf24' : heaterRatio > 0.1 ? '#f87171' : '#64748b'}
          strokeWidth={hl('steamHeater') ? 2.4 : 1.6}
        />
        {/* Inner Dry Specimen Tube */}
        <rect
          x="108"
          y="134"
          width="52"
          height="174"
          rx="3"
          fill="#0f172a"
          stroke="#94a3b8"
          strokeWidth="1.2"
        />
        {/* Steam wisps in outer walls */}
        {heaterRatio > 0.1 && (
          <g stroke="#fca5a5" strokeWidth="1.2" strokeOpacity="0.6" fill="none">
            <path d="M 84 190 Q 90 178 84 166" />
            <path d="M 84 260 Q 90 248 84 236" />
            <path d="M 184 190 Q 190 178 184 166" />
            <path d="M 184 260 Q 190 248 184 236" />
          </g>
        )}

        {/* Heater Thermometer */}
        <rect
          x="130"
          y="88"
          width="8"
          height="112"
          rx="4"
          fill="#0f172a"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        <line
          x1="134"
          y1={heaterThermY}
          x2="134"
          y2="196"
          stroke="#ef4444"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="134" cy="200" r="5" fill="#ef4444" stroke="#e2e8f0" strokeWidth="1" />

        {/* Metal Pieces Inside Dry Heater Tube (before drop) */}
        {!state.isDropped && pieceCount > 0 && (
          <g>
            {Array.from({ length: pieceCount }).map((_, i) => {
              const col = i % 2;
              const row = Math.floor(i / 2);
              return (
                <circle
                  key={`heater-p-${i}`}
                  cx={124 + col * 20}
                  cy={284 - row * 19}
                  r="7.5"
                  fill={metal.pieceColor}
                  stroke={hl('metalPieces') ? '#fbbf24' : metal.pieceHighlight}
                  strokeWidth={hl('metalPieces') ? 2 : 1.2}
                />
              );
            })}
          </g>
        )}

        {/* Empty tube note once transferred */}
        {state.isDropped && (
          <text
            x="134"
            y="262"
            textAnchor="middle"
            fill="#64748b"
            fontSize="10.3"
            fontFamily="monospace"
          >
            Empty
          </text>
        )}

        {/* Bottom Heater Burner Stand */}
        <rect
          x="74"
          y="314"
          width="120"
          height="14"
          rx="3"
          fill="#1e293b"
          stroke="#475569"
          strokeWidth="1.2"
        />
        <line
          x1="88"
          y1="336"
          x2="180"
          y2="336"
          stroke={heaterRatio > 0.1 ? '#ef4444' : '#475569'}
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Label below Steam Heater */}
        <rect
          x="44"
          y="356"
          width="180"
          height="42"
          rx="5"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth="1"
        />
        <text
          x="134"
          y="374"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontFamily="monospace"
        >
          Regnault Steam Heater
        </text>
        <text
          x="134"
          y="390"
          textAnchor="middle"
          fill={metal.pieceHighlight}
          fontSize="11"
          fontFamily="monospace"
        >
          {`${metal.name} · m_m = ${state.metalMassG.toFixed(0)} g`}
        </text>
      </g>

      {/* Curved Transfer Path Arrow (Heater -> Calorimeter) */}
      <g>
        <path
          d="M 212 162 Q 268 112 332 152"
          fill="none"
          stroke={state.isDropped ? '#10b981' : '#f97316'}
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <polygon
          points="336,155 326,154 331,146"
          fill={state.isDropped ? '#10b981' : '#f97316'}
        />
        <rect
          x="218"
          y="100"
          width="110"
          height="22"
          rx="4"
          fill="#0b1120"
          stroke={state.isDropped ? '#10b981' : '#f97316'}
          strokeWidth="1"
        />
        <text
          x="273"
          y="115"
          textAnchor="middle"
          fill={state.isDropped ? '#34d399' : '#fed7aa'}
          fontSize="10.3"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {state.isDropped ? 'Transferred' : 'Drop Quickly'}
        </text>
      </g>

      {/* ========================================================= */}
      {/* CENTRE ZONE: INSULATED COPPER CALORIMETER (x = 320..596)  */}
      {/* ========================================================= */}
      <g>
        {/* Top Calorimeter Thermometer Callout */}
        <rect
          x="336"
          y="22"
          width="244"
          height="40"
          rx="5"
          fill="#0f172a"
          stroke={isReadyToRecord ? '#10b981' : '#38bdf8'}
          strokeWidth="1.2"
        />
        <text
          x="458"
          y="38"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontFamily="monospace"
        >
          Calorimeter Thermometer (0.1°C)
        </text>
        <text
          x="458"
          y="54"
          textAnchor="middle"
          fill={isReadyToRecord ? '#34d399' : '#38bdf8'}
          fontSize="11.6"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {state.isDropped
            ? `Mixture θ = ${state.liveCalorimeterTempC.toFixed(2)}°C`
            : `Initial θ₁ = ${state.initialWaterTempC.toFixed(1)}°C`}
        </text>

        {/* Outer Wooden Insulating Box */}
        <rect
          x="338"
          y="168"
          width="240"
          height="204"
          rx="8"
          fill="#1e293b"
          stroke={hl('woodenEnclosure') ? '#fbbf24' : '#64748b'}
          strokeWidth={hl('woodenEnclosure') ? 2.4 : 1.6}
        />
        {/* Cotton Wool Insulating Lining */}
        <rect
          x="348"
          y="178"
          width="220"
          height="184"
          rx="5"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        {/* Slotted Insulating Wooden Lid */}
        <rect
          x="332"
          y="156"
          width="252"
          height="14"
          rx="3"
          fill="#334155"
          stroke="#64748b"
          strokeWidth="1.3"
        />
        {/* Cork Base Pads */}
        <rect x="386" y="352" width="24" height="10" rx="2" fill="#78350f" />
        <rect x="506" y="352" width="24" height="10" rx="2" fill="#78350f" />

        {/* Inner Polished Copper Calorimeter Vessel */}
        <rect
          x="374"
          y="194"
          width="168"
          height="158"
          rx="5"
          fill="#0b1120"
          stroke={hl('calorimeterVessel') ? '#fbbf24' : '#d97706'}
          strokeWidth={hl('calorimeterVessel') ? 2.6 : 2.2}
        />

        {/* Distilled Water Inside Calorimeter */}
        <rect
          x="377"
          y={waterTopY}
          width="162"
          height={waterHeight}
          rx="3"
          fill="url(#sh-water-grad)"
        />
        <line
          x1="377"
          y1={waterTopY}
          x2="539"
          y2={waterTopY}
          stroke="#7dd3fc"
          strokeWidth="1.6"
        />

        {/* Submerged Hot Metal Pieces (after drop) */}
        {state.isDropped && pieceCount > 0 && (
          <g>
            {Array.from({ length: pieceCount }).map((_, i) => {
              const spacing = 128 / Math.max(1, pieceCount);
              return (
                <circle
                  key={`cal-p-${i}`}
                  cx={398 + i * spacing + spacing / 2 - 8}
                  cy={338 - (i % 2) * 8}
                  r="8"
                  fill={metal.pieceColor}
                  stroke={hl('metalPieces') ? '#fbbf24' : metal.pieceHighlight}
                  strokeWidth={hl('metalPieces') ? 2 : 1.3}
                />
              );
            })}
            {/* Heat transfer ripples when stirred */}
            {state.isStirred && (
              <g stroke="#bae6fd" strokeWidth="1.2" strokeOpacity="0.6" fill="none">
                <path d="M 412 310 Q 420 298 412 286" />
                <path d="M 458 310 Q 466 298 458 286" />
                <path d="M 504 310 Q 512 298 504 286" />
              </g>
            )}
          </g>
        )}

        {/* Calorimeter Precision Thermometer (0.1°C) */}
        <g>
          <rect
            x="418"
            y="88"
            width="10"
            height="198"
            rx="5"
            fill="#0f172a"
            stroke={hl('calorimeterThermometer') ? '#fbbf24' : '#e2e8f0'}
            strokeWidth={hl('calorimeterThermometer') ? 2.2 : 1.3}
          />
          <line
            x1="423"
            y1={calThermY}
            x2="423"
            y2="282"
            stroke="#ef4444"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle
            cx="423"
            cy="286"
            r="6.5"
            fill="#ef4444"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />
          {/* Thermometer ticks */}
          <g stroke="#94a3b8" strokeWidth="0.9">
            <line x1="429" y1="140" x2="436" y2="140" />
            <line x1="429" y1="188" x2="435" y2="188" />
            <line x1="429" y1="236" x2="436" y2="236" />
          </g>
        </g>

        {/* Copper Stirrer Rod & Submerged Loop */}
        <g>
          {/* Handle above lid */}
          <rect
            x="490"
            y="102"
            width="20"
            height="12"
            rx="3"
            fill="#d97706"
            stroke="#fde68a"
            strokeWidth="1"
          />
          <line
            x1="500"
            y1="114"
            x2="500"
            y2="296"
            stroke={hl('stirrerBalance') ? '#fbbf24' : '#f59e0b'}
            strokeWidth={hl('stirrerBalance') ? 3 : 2.2}
          />
          {/* Bottom horizontal stirring ring */}
          <ellipse
            cx="482"
            cy="296"
            rx="24"
            ry="5"
            fill="none"
            stroke={hl('stirrerBalance') ? '#fbbf24' : '#f59e0b'}
            strokeWidth="2.2"
          />
          <text
            x="546"
            y="112"
            textAnchor="middle"
            fill={state.isDropped && state.isStirred ? '#34d399' : '#94a3b8'}
            fontSize="10.3"
            fontFamily="monospace"
          >
            {state.isDropped && state.isStirred ? 'Stirred' : 'Stirrer'}
          </text>
        </g>

        {/* Bottom Calorimeter Label */}
        <rect
          x="338"
          y="384"
          width="240"
          height="36"
          rx="5"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth="1"
        />
        <text
          x="458"
          y="400"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontFamily="monospace"
        >
          Insulated Copper Calorimeter
        </text>
        <text
          x="458"
          y="414"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="10.3"
          fontFamily="monospace"
        >
          {`Water m_w = ${state.waterMassG.toFixed(0)} g · W = ${state.waterEquivalentG.toFixed(0)} g`}
        </text>
      </g>

      {/* ========================================================= */}
      {/* RIGHT READOUT PANEL (x = 626..900, Desktop only)          */}
      {/* Zero answer leakage — no standard s₀ shown anywhere here  */}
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
          CALORIMETRY READOUT
        </text>

        {/* Status Card */}
        <rect
          x="644"
          y="64"
          width="238"
          height="58"
          rx="7"
          fill="#0b1120"
          stroke={statusColor}
          strokeWidth="1.4"
        />
        <text
          x="763"
          y="88"
          textAnchor="middle"
          fill={statusColor}
          fontSize="11.6"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {statusHeadline}
        </text>
        <text
          x="763"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="monospace"
        >
          {state.isDropped
            ? `Δθ_water = +${state.waterTempRiseC.toFixed(2)}°C`
            : 'Transfer quickly & stir gently'}
        </text>

        {/* Readout Rows with generous gap between label and value */}
        {[
          {
            label: 'Solid Metal:',
            value: `${metal.name} (${metal.symbol})`,
            color: metal.pieceHighlight,
            y: 138,
          },
          {
            label: 'Metal Mass:',
            value: `${state.metalMassG.toFixed(0)} g (θ₂=${state.hotMetalTempC.toFixed(0)}°C)`,
            color: '#fb923c',
            y: 186,
          },
          {
            label: 'Water + W:',
            value: `${state.waterMassG.toFixed(0)} g + ${state.waterEquivalentG.toFixed(0)} g`,
            color: '#7dd3fc',
            y: 234,
          },
          {
            label: 'Initial θ₁:',
            value: `${state.initialWaterTempC.toFixed(1)}°C`,
            color: '#cbd5e1',
            y: 282,
          },
          {
            label: 'Mixture θ:',
            value: state.isDropped
              ? `${state.liveCalorimeterTempC.toFixed(2)}°C`
              : `${state.initialWaterTempC.toFixed(2)}°C (cold)`,
            color: isReadyToRecord ? '#34d399' : '#fbbf24',
            y: 330,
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

        {/* Bottom Guidance */}
        <text
          x="763"
          y="398"
          textAnchor="middle"
          fill={isReadyToRecord ? '#34d399' : '#94a3b8'}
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
