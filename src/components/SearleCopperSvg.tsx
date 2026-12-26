import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  DIAMETER_LIMITS_CM,
  MIN_COLLECTION_TIME_S,
} from '../utils/searleCopper';

interface SearleCopperSvgProps {
  diameterCm: number;
  lengthCm: number;
  flowRateGs: number;
  t1C: number;
  t2C: number;
  theta1C: number;
  theta2C: number;
  heatingProgress: number;
  isHeating: boolean;
  isSteadyState: boolean;
  isCollecting: boolean;
  timeS: number;
  massG: number;
}

export const SearleCopperSvg: React.FC<SearleCopperSvgProps> = ({
  diameterCm,
  lengthCm,
  flowRateGs,
  t1C,
  t2C,
  theta1C,
  theta2C,
  heatingProgress,
  isHeating,
  isSteadyState,
  isCollecting,
  timeS,
  massG,
}) => {
  const yBarCenter = 236;
  const dFrac =
    (diameterCm - DIAMETER_LIMITS_CM.min) /
    (DIAMETER_LIMITS_CM.max - DIAMETER_LIMITS_CM.min);
  const barH = 26 + dFrac * 16; // 26..42 px
  const yBarTop = yBarCenter - barH / 2;
  const yBarBottom = yBarCenter + barH / 2;

  // Thermometer stem mercury levels (20°C..100°C mapped to 12..82 px)
  const tempToStem = (temp: number) =>
    12 + Math.min(1, Math.max(0, (temp - 15) / 88)) * 74;

  const t1Fill = tempToStem(t1C);
  const t2Fill = tempToStem(t2C);

  // Beaker fill scaling (up to 250 g or 500 g cleanly)
  const beakerCapG = massG <= 220 ? 250 : 500;
  const beakerFillFrac = Math.min(1, Math.max(0, massG / beakerCapG));
  const beakerTop = 324;
  const beakerBottom = 398;
  const beakerWaterH = beakerFillFrac * (beakerBottom - beakerTop - 10);
  const yBeakerWater = beakerBottom - 2 - beakerWaterH;

  const barDropC = Math.max(0, t1C - t2C);
  const waterRiseC = Math.max(0, theta2C - theta1C);
  const heatPct = Math.round(heatingProgress * 100);
  const steamActive = isHeating || isSteadyState || heatingProgress > 0.02;

  const readyToRecord =
    isSteadyState && !isCollecting && timeS >= MIN_COLLECTION_TIME_S && massG > 1;

  const statusText = isSteadyState
    ? 'Steady State Reached'
    : isHeating
    ? `Heating... ${heatPct}%`
    : heatingProgress > 0
    ? `Stabilizing (${heatPct}%)`
    : 'Cold — Start Steam';

  const statusStroke = isSteadyState
    ? '#10b981'
    : isHeating || heatingProgress > 0
    ? '#f59e0b'
    : '#475569';

  const statusTextColor = isSteadyState
    ? '#6ee7b7'
    : isHeating || heatingProgress > 0
    ? '#fde68a'
    : '#94a3b8';

  const isPhone = useIsPhone();

  const hintText = !isSteadyState
    ? 'Heat with steam until steady state'
    : isCollecting
    ? 'Collecting water... click Stop'
    : readyToRecord
    ? 'Ready — click Add Reading below'
    : `Collect water for at least ${MIN_COLLECTION_TIME_S} s`;

  const mobilePanel = (
    <MobileReadoutPanel
      title="Thermal State & Readout"
      statusText={statusText}
      statusColor={statusStroke}
      items={[
        {
          label: 'Bar Drop (T₁ − T₂)',
          value: `${barDropC.toFixed(2)}°C`,
          color: '#fca5a5',
        },
        {
          label: 'Water Rise (θ₂ − θ₁)',
          value: `${waterRiseC.toFixed(2)}°C`,
          color: '#fde68a',
        },
        {
          label: 'Water Flow Rate',
          value: `${flowRateGs.toFixed(2)} g/s`,
          color: '#38bdf8',
        },
        {
          label: 'Collected Mass (m)',
          value: `${massG.toFixed(1)} g`,
          color: '#38bdf8',
        },
        {
          label: 'Time (t)',
          value: `${timeS.toFixed(1)} s`,
          color: '#fbbf24',
        },
      ]}
      hint={hintText}
      hintHighlight={readyToRecord}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Searle's Thermal Conductivity Apparatus"
      testIdPrefix="searle-copper-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '8 4 608 436' : '8 4 902 436'}
      className="w-full h-auto block select-none"
      data-testid="searle-copper-apparatus-svg"
      role="img"
      aria-label={`Searle's thermal conductivity apparatus: lagged copper bar diameter ${diameterCm.toFixed(1)} cm, spacing L = ${lengthCm} cm, steam chamber at left, bar thermometers T1 = ${t1C.toFixed(1)}°C and T2 = ${t2C.toFixed(1)}°C, cooling water coil with inlet ${theta1C.toFixed(1)}°C and outlet ${theta2C.toFixed(1)}°C`}
    >
      <defs>
        <pattern id="sc-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.7" />
        </pattern>
        {/* Cross-hatched felt/wool thermal lagging pattern */}
        <pattern id="sc-lagging" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#1e293b" />
          <path
            d="M 0 12 L 12 0 M -3 3 L 3 -3 M 9 15 L 15 9"
            stroke="#475569"
            strokeWidth="1.2"
            opacity="0.75"
          />
          <path
            d="M 0 0 L 12 12"
            stroke="#334155"
            strokeWidth="0.9"
            opacity="0.55"
          />
        </pattern>
        {/* Copper bar metallic thermal gradient */}
        <linearGradient id="sc-copper-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={steamActive ? '#ef4444' : '#b45309'} />
          <stop offset="35%" stopColor={steamActive ? '#ea580c' : '#c2410c'} />
          <stop offset="72%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id="sc-water-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#0369a1" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Lab Canvas Background */}
      <rect x="0" y="0" width="920" height="450" fill="#0f172a" />
      <rect x="0" y="0" width="612" height="420" fill="url(#sc-grid)" opacity="0.6" />

      {/* Lab Bench Surface */}
      <rect x="14" y="418" width="596" height="8" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />

      {/* ================================================================= */}
      {/* 1. INSULATING LAGGING & WOODEN BOX (partKey="laggingBox")         */}
      {/* ================================================================= */}
      <HighlightGroup partKey="laggingBox">
        {/* Outer wooden box enclosing felt/wool thermal lagging */}
        <rect
          x="138"
          y="150"
          width="278"
          height="172"
          rx="6"
          fill="url(#sc-lagging)"
          stroke="#b45309"
          strokeOpacity="0.8"
          strokeWidth="3.5"
        />
        {/* Inner cutaway frame showing thick wool/felt insulation walls */}
        <rect
          x="146"
          y="158"
          width="262"
          height="156"
          rx="3"
          fill="none"
          stroke="#64748b"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        {/* Wooden box support feet */}
        <rect x="164" y="322" width="16" height="96" fill="#334155" stroke="#475569" strokeWidth="1" />
        <rect x="376" y="322" width="16" height="96" fill="#334155" stroke="#475569" strokeWidth="1" />

        {/* Prominent Lagging Label Pill cleanly positioned below box between legs */}
        <line x1="278" y1="322" x2="278" y2="334" stroke="#64748b" strokeWidth="1.2" />
        <rect x="188" y="334" width="180" height="22" rx="5" fill="#0b1120" fillOpacity="0.96" stroke="#64748b" strokeWidth="1.1" />
        <text
          x="278"
          y="348.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Felt / Wool Lagging
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 2. STEAM BOILER & CHAMBER (partKey="steamChamber")                */}
      {/* ================================================================= */}
      <HighlightGroup partKey="steamChamber">
        {/* Steam inlet pipe from boiler */}
        <rect x="82" y="114" width="14" height="58" rx="2" fill="#475569" stroke="#64748b" strokeWidth="1.2" />
        {steamActive && (
          <g stroke="#fca5a5" strokeWidth="1.8" strokeLinecap="round" fill="none">
            <path d="M 85 106 Q 89 96 85 88" />
            <path d="M 93 108 Q 97 98 93 90" />
            <line x1="89" y1="118" x2="89" y2="168" stroke="#f87171" strokeWidth="2.5" strokeDasharray="5 4" />
          </g>
        )}

        {/* Steam jacket / chamber body */}
        <rect
          x="44"
          y="168"
          width="90"
          height="136"
          rx="6"
          fill={steamActive ? '#7f1d1d' : '#1e293b'}
          fillOpacity={steamActive ? 0.62 : 0.9}
          stroke={steamActive ? '#f87171' : '#64748b'}
          strokeWidth="2"
        />
        {/* Steam chamber label inside upper chest */}
        <text
          x="89"
          y="194"
          textAnchor="middle"
          fill={steamActive ? '#fecaca' : '#94a3b8'}
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          STEAM
        </text>
        <text
          x="89"
          y="208"
          textAnchor="middle"
          fill={steamActive ? '#fca5a5' : '#64748b'}
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          {steamActive ? '100°C' : 'OFF'}
        </text>

        {/* Condensate exhaust pipe & drain cup */}
        <rect x="84" y="304" width="10" height="42" fill="#475569" stroke="#64748b" strokeWidth="1" />
        <rect x="66" y="394" width="46" height="24" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        {steamActive && (
          <line x1="89" y1="346" x2="89" y2="394" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4" />
        )}

        {/* Steam Chamber Pill */}
        <rect x="24" y="356" width="130" height="22" rx="5" fill="#0b1120" stroke="#475569" strokeWidth="1" />
        <text
          x="89"
          y="370.5"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Steam Chamber
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 3. CYLINDRICAL COPPER BAR (partKey="copperBar")                   */}
      {/* ================================================================= */}
      <HighlightGroup partKey="copperBar">
        {/* Main horizontal copper bar passing through steam chamber, lagging, and cooling coil */}
        <rect
          x="96"
          y={yBarTop}
          width="368"
          height={barH}
          rx="3"
          fill="url(#sc-copper-grad)"
          stroke="#fde68a"
          strokeOpacity="0.7"
          strokeWidth="1.4"
        />
        {/* Metallic cylindrical sheen line */}
        <line
          x1="100"
          y1={yBarTop + 5}
          x2="460"
          y2={yBarTop + 5}
          stroke="#fef3c7"
          strokeOpacity="0.4"
          strokeWidth="2"
        />

        {/* Axial heat flow arrows inside bar when heated */}
        {steamActive && (
          <g fill="#fef3c7" opacity="0.8">
            <polygon points="184,236 174,231 174,241" />
            <polygon points="282,236 272,231 272,241" />
            <polygon points="384,236 374,231 374,241" />
          </g>
        )}

        {/* Well separation L dimension bracket cleanly below bar inside lagging cutaway */}
        <line x1="222" y1={yBarBottom + 8} x2="222" y2={yBarBottom + 24} stroke="#fbbf24" strokeWidth="1.2" />
        <line x1="332" y1={yBarBottom + 8} x2="332" y2={yBarBottom + 24} stroke="#fbbf24" strokeWidth="1.2" />
        <line x1="222" y1={yBarBottom + 18} x2="332" y2={yBarBottom + 18} stroke="#fbbf24" strokeWidth="1.6" />
        <rect x="242" y={yBarBottom + 24} width="70" height="19" rx="4" fill="#0b1120" stroke="#fbbf24" strokeWidth="1" />
        <text
          x="277"
          y={yBarBottom + 37}
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          L = {lengthCm} cm
        </text>

        {/* Copper Bar diameter pill below lagging label */}
        <rect x="188" y="370" width="180" height="22" rx="5" fill="#0b1120" stroke="#ea580c" strokeOpacity="0.8" strokeWidth="1.1" />
        <text
          x="278"
          y="384.5"
          textAnchor="middle"
          fill="#fdba74"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Copper Bar: d = {diameterCm.toFixed(1)} cm
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 4. BAR THERMOMETERS T1 & T2 (partKey="barThermometers")           */}
      {/* ================================================================= */}
      <HighlightGroup partKey="barThermometers">
        {/* Drilled thermometer wells in copper bar */}
        <rect x="217" y={yBarTop} width="10" height="15" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
        <rect x="327" y={yBarTop} width="10" height="15" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />

        {/* T1 thermometer (hot side) */}
        <rect x="218" y="72" width="8" height={yBarTop - 60} rx="4" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
        <rect x="220.4" y={yBarTop + 8 - t1Fill} width="3.2" height={t1Fill} rx="1.5" fill="#ef4444" />
        <circle cx="222" cy={yBarTop + 10} r="4.2" fill="#ef4444" stroke="#fecaca" strokeWidth="0.9" />

        {/* T2 thermometer (cold side) */}
        <rect x="328" y="72" width="8" height={yBarTop - 60} rx="4" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
        <rect x="330.4" y={yBarTop + 8 - t2Fill} width="3.2" height={t2Fill} rx="1.5" fill="#f59e0b" />
        <circle cx="332" cy={yBarTop + 10} r="4.2" fill="#f59e0b" stroke="#fde68a" strokeWidth="0.9" />

        {/* Clean non-overlapping T1 & T2 readout cards above lagging box */}
        <rect x="150" y="26" width="116" height="32" rx="6" fill="#0b1120" stroke="#ef4444" strokeOpacity="0.7" strokeWidth="1.2" />
        <text x="208" y="46" textAnchor="middle" fill="#fca5a5" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          T₁ = {t1C.toFixed(1)}°C
        </text>

        <rect x="284" y="26" width="116" height="32" rx="6" fill="#0b1120" stroke="#f59e0b" strokeOpacity="0.7" strokeWidth="1.2" />
        <text x="342" y="46" textAnchor="middle" fill="#fde68a" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          T₂ = {t2C.toFixed(1)}°C
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 5. COOLING WATER COIL & θ1, θ2 (partKey="coolingCoil")            */}
      {/* ================================================================= */}
      <HighlightGroup partKey="coolingCoil">
        {/* Cold water inlet pipe entering top of coil */}
        <path
          d="M 454 96 L 454 202"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="454"
          y1="100"
          x2="454"
          y2="198"
          stroke="#bae6fd"
          strokeWidth="1.8"
          strokeDasharray="5 4"
        />

        {/* Spiral copper cooling coil wound around cold end of bar */}
        {[428, 439, 450, 461].map((cx) => (
          <rect
            key={cx}
            x={cx}
            y={yBarTop - 9}
            width="7"
            height={barH + 18}
            rx="3.5"
            fill="#0284c7"
            stroke="#7dd3fc"
            strokeWidth="1.3"
          />
        ))}

        {/* Warmed water outlet pipe curving down toward collection beaker */}
        <path
          d={`M 466 ${yBarBottom + 5} L 548 ${yBarBottom + 5} Q 558 ${yBarBottom + 5} 558 ${yBarBottom + 18} L 558 308`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Inlet θ1 readout card (top right, clear of T2) */}
        <rect x="418" y="26" width="122" height="32" rx="6" fill="#0b1120" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.2" />
        <text x="479" y="46" textAnchor="middle" fill="#7dd3fc" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          θ₁ = {theta1C.toFixed(1)}°C
        </text>
        <text x="479" y="72" textAnchor="middle" fill="#64748b" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
          Water Inlet
        </text>

        {/* Outlet θ2 readout card (cleanly above outlet pipe) */}
        <rect x="480" y="182" width="122" height="32" rx="6" fill="#0b1120" stroke="#fbbf24" strokeOpacity="0.7" strokeWidth="1.2" />
        <text x="541" y="202" textAnchor="middle" fill="#fde68a" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          θ₂ = {theta2C.toFixed(1)}°C
        </text>
        <text x="541" y="226" textAnchor="middle" fill="#64748b" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
          Water Outlet
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 6. COLLECTION BEAKER & BALANCE (partKey="collectionBeaker")        */}
      {/* ================================================================= */}
      <HighlightGroup partKey="collectionBeaker">
        {/* Flowing outlet stream when collecting */}
        {isCollecting && (
          <line
            x1="558"
            y1="308"
            x2="558"
            y2={yBeakerWater}
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeDasharray="6 3"
          />
        )}

        {/* Water fill inside beaker */}
        {beakerWaterH > 0.5 && (
          <rect
            x="528"
            y={yBeakerWater}
            width="60"
            height={beakerWaterH}
            fill="url(#sc-water-grad)"
          />
        )}
        {beakerWaterH > 1 && (
          <line x1="528" y1={yBeakerWater} x2="588" y2={yBeakerWater} stroke="#e0f2fe" strokeWidth="1.4" />
        )}

        {/* Beaker glass walls */}
        <path
          d={`M 523 ${beakerTop} L 526 ${beakerTop + 4} L 526 ${beakerBottom} L 590 ${beakerBottom} L 590 ${beakerTop + 4} L 593 ${beakerTop}`}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Digital balance platform under beaker */}
        <rect x="514" y="400" width="88" height="18" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
        <text
          x="558"
          y="412.5"
          textAnchor="middle"
          fill="#38bdf8"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {massG.toFixed(1)} g
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 7. RIGHT-HAND THERMAL STATE & COLLECTION READOUT PANEL (Desktop) */}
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
          THERMAL STATE &amp; READOUT
        </text>

        {/* Steady-State Status Card & Progress Bar */}
        <rect
          x="642"
          y="64"
          width="240"
          height="64"
          rx="8"
          fill="#111827"
          stroke={statusStroke}
          strokeOpacity="0.7"
          strokeWidth="1.3"
        />
        <text
          x="762"
          y="86"
          textAnchor="middle"
          fill={statusTextColor}
          fontSize="12.4"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {statusText}
        </text>
        <rect x="658" y="100" width="208" height="10" rx="5" fill="#1e293b" />
        <rect
          x="658"
          y="100"
          width={Math.max(0, 208 * heatingProgress)}
          height="10"
          rx="5"
          fill={isSteadyState ? '#10b981' : '#f59e0b'}
        />

        {/* Structured Readout Rows (ZERO K₀ leakage) */}
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="642" y="142" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="166" fill="#94a3b8" fontSize="11.6">
            Bar Drop (T₁ − T₂):
          </text>
          <text x="870" y="166" textAnchor="end" fill="#fca5a5" fontSize="12.4" fontWeight="700">
            {barDropC.toFixed(2)}°C
          </text>

          <rect x="642" y="190" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="214" fill="#94a3b8" fontSize="11.6">
            Water Rise (θ₂ − θ₁):
          </text>
          <text x="870" y="214" textAnchor="end" fill="#fde68a" fontSize="12.4" fontWeight="700">
            {waterRiseC.toFixed(2)}°C
          </text>

          <rect x="642" y="238" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="262" fill="#94a3b8" fontSize="11.6">
            Water Flow Rate:
          </text>
          <text x="870" y="262" textAnchor="end" fill="#38bdf8" fontSize="12.4" fontWeight="700">
            {flowRateGs.toFixed(2)} g/s
          </text>

          <rect x="642" y="286" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="310" fill="#94a3b8" fontSize="11.6">
            Collected Mass (m):
          </text>
          <text x="870" y="310" textAnchor="end" fill="#38bdf8" fontSize="12.4" fontWeight="700">
            {massG.toFixed(1)} g
          </text>

          <rect x="642" y="334" width="240" height="40" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="654" y="358" fill="#94a3b8" fontSize="11.6">
            Time (t):
          </text>
          <text x="870" y="358" textAnchor="end" fill="#fbbf24" fontSize="12.4" fontWeight="700">
            {timeS.toFixed(1)} s
          </text>
        </g>

        {/* Bottom Instruction Hint */}
        <text
          x="762"
          y="404"
          textAnchor="middle"
          fill={readyToRecord ? '#6ee7b7' : '#94a3b8'}
          fontSize="11"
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
