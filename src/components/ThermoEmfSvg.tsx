import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  HOT_TEMP_LIMITS_C,
  InstrumentMode,
  POTENTIOMETER_GRADIENT_MV_PER_CM,
  POTENTIOMETER_LENGTH_CM,
  ThermocoupleState,
} from '../utils/thermoEmf';

interface ThermoEmfSvgProps {
  hotTempC: number;
  coldJunctionInIce: boolean;
  instrumentMode: InstrumentMode;
  jockeyPosCm: number;
  state: ThermocoupleState;
}

export const ThermoEmfSvg: React.FC<ThermoEmfSvgProps> = ({
  hotTempC,
  coldJunctionInIce,
  instrumentMode,
  jockeyPosCm,
  state,
}) => {
  const isPotMode = instrumentMode === 'potentiometer';

  // Potentiometer wire spans x = 200 (0 cm) to x = 396 (100 cm)
  const wireX0 = 200;
  const wireX1 = 396;
  const wireSpan = wireX1 - wireX0;
  const jockeyX = wireX0 + (jockeyPosCm / POTENTIOMETER_LENGTH_CM) * wireSpan;
  const clampedJockeyLabelX = Math.min(368, Math.max(228, jockeyX));

  // Heat intensity factor 0..1 across 0..300°C
  const heatFrac = Math.min(1, Math.max(0, hotTempC / HOT_TEMP_LIMITS_C.max));

  const hotBathFill =
    hotTempC <= 15
      ? '#164e63'
      : hotTempC < 100
      ? '#713f12'
      : hotTempC < 200
      ? '#9a3412'
      : '#991b1b';

  const hotBathStroke =
    hotTempC <= 15
      ? '#38bdf8'
      : hotTempC < 100
      ? '#f59e0b'
      : hotTempC < 200
      ? '#fb923c'
      : '#f87171';

  // Mercury thermometer column top y: 0°C -> y = 312, 300°C -> y = 162
  const mercuryTopY = 312 - heatFrac * 150;

  // Meter dial needle angle:
  // - Millivoltmeter: 0 mV -> −52°, 16 mV -> +52°
  // - Galvanometer: −10 div -> −52°, 0 div -> 0°, +10 div -> +52°
  const meterNeedleDeg = isPotMode
    ? state.galvanometerDiv * 5.2
    : -52 + Math.min(1, state.trueEmfMv / 16) * 104;

  // Displayed thermo-emf on panel: direct trueEmfMv in millivoltmeter mode, or pot k·l in potentiometer mode
  const displayedEmfMv = isPotMode ? state.potVoltageMv : state.trueEmfMv;

  // Status card styling and text
  const statusText = !coldJunctionInIce
    ? 'Cold Junction Not in Ice!'
    : isPotMode
    ? state.isPotBalanced
      ? 'Potentiometer Balanced (Null)'
      : state.galvanometerDiv > 0
      ? 'Galvanometer Deflection (+)'
      : 'Galvanometer Deflection (−)'
    : hotTempC <= 0
    ? 'Zero ΔT (Both at 0°C)'
    : 'Ice Ref OK · Direct mV';

  const statusStroke = !coldJunctionInIce
    ? '#ef4444'
    : isPotMode
    ? state.isPotBalanced
      ? '#10b981'
      : '#f59e0b'
    : hotTempC <= 0
    ? '#64748b'
    : '#38bdf8';

  const statusTextColor = !coldJunctionInIce
    ? '#fca5a5'
    : isPotMode
    ? state.isPotBalanced
      ? '#6ee7b7'
      : '#fde68a'
    : hotTempC <= 0
    ? '#cbd5e1'
    : '#7dd3fc';

  // Bar indicator geometry inside status card (x = 664..860, width = 196, mid = 762)
  const barX0 = 664;
  const barW = 196;
  const barMidX = 762;
  const potMarkerX = barMidX + (state.galvanometerDiv / 10) * (barW / 2);
  const mvFillW = Math.min(barW, Math.max(0, (state.trueEmfMv / 16) * barW));

  const hintText = !coldJunctionInIce
    ? 'Put cold junction in melting ice (0°C)'
    : hotTempC <= 0
    ? 'Heat hot junction above 0°C first'
    : isPotMode
    ? state.isPotBalanced
      ? 'Null reached — click Add Reading'
      : state.galvanometerDiv > 0
      ? 'Slide jockey left (smaller l) to null'
      : 'Slide jockey right (larger l) to null'
    : 'Steady reading — click Add Reading';

  const isPhone = useIsPhone();

  return (
    <ApparatusDiagramFrame
      title="Thermocouple Thermo-EMF Apparatus"
      testIdPrefix="thermo-emf-diagram"
      mobilePanel={
        isPhone ? (
          <MobileReadoutPanel
            title="Thermocouple Readout"
            status={{
              text: statusText,
              tone: !coldJunctionInIce
                ? 'rose'
                : isPotMode && state.isPotBalanced
                ? 'emerald'
                : 'sky',
            }}
            items={[
              { label: 'Hot Junction (t)', value: `${hotTempC.toFixed(0)}°C`, tone: 'amber' },
              {
                label: 'Cold Junction',
                value: coldJunctionInIce ? '0.0°C (Ice)' : '25.0°C (Air!)',
                tone: coldJunctionInIce ? 'sky' : 'rose',
              },
              {
                label: 'Instrument',
                value: isPotMode ? 'Potentiometer' : 'Millivoltmeter',
                tone: 'slate',
              },
              {
                label: isPotMode ? 'Jockey (l)' : 'Temp Diff (ΔT)',
                value: isPotMode
                  ? `${jockeyPosCm.toFixed(1)} cm (${
                      state.isPotBalanced
                        ? 'Null'
                        : `${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(1)}`
                    })`
                  : `${(hotTempC - state.coldTempC).toFixed(1)}°C`,
                tone: isPotMode && state.isPotBalanced ? 'emerald' : 'slate',
              },
              {
                label: isPotMode && !state.isPotBalanced ? 'Pot. Voltage (k·l)' : 'Thermo-emf (E)',
                value: `${displayedEmfMv.toFixed(3)} mV`,
                tone: 'amber',
              },
            ]}
            note={hintText}
          />
        ) : undefined
      }
    >
    <svg
      viewBox={isPhone ? '8 4 608 436' : '8 4 902 436'}
      className="w-full h-auto block select-none"
      data-testid="thermo-emf-apparatus-svg"
      role="img"
      aria-label={`Copper-Constantan thermocouple apparatus with cold junction at ${state.coldTempC.toFixed(1)} degrees Celsius, hot junction at ${hotTempC.toFixed(0)} degrees Celsius, ${instrumentMode} mode, thermo-emf ${displayedEmfMv.toFixed(3)} millivolts`}
    >
      <defs>
        <pattern id="te-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.7" />
        </pattern>
        <linearGradient id="te-ice-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c4a6e" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#082f49" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="te-hot-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hotBathFill} stopOpacity="0.68" />
          <stop offset="100%" stopColor={hotBathFill} stopOpacity="0.94" />
        </linearGradient>
      </defs>

      {/* Lab Canvas Background */}
      <rect x="0" y="0" width="920" height="450" fill="#0f172a" />
      <rect x="0" y="0" width="612" height="430" fill="url(#te-grid)" opacity="0.6" />

      {/* ================================================================= */}
      {/* 1. COLD JUNCTION ICE BATH (coldIceBath)                           */}
      {/* ================================================================= */}
      <HighlightGroup partKey="coldIceBath">
        {coldJunctionInIce ? (
          <>
            {/* Melting Ice-Water Slush Fill */}
            <rect
              x="28"
              y="246"
              width="136"
              height="128"
              rx="4"
              fill="url(#te-ice-grad)"
            />
            {/* Crushed Ice Cubes */}
            <g fill="#bae6fd" fillOpacity="0.34" stroke="#7dd3fc" strokeWidth="1">
              <rect x="36" y="256" width="22" height="16" rx="3" transform="rotate(-8 47 264)" />
              <rect x="132" y="258" width="22" height="16" rx="3" transform="rotate(9 143 266)" />
              <rect x="40" y="294" width="20" height="15" rx="3" transform="rotate(7 50 301)" />
              <rect x="134" y="296" width="21" height="15" rx="3" transform="rotate(-7 144 303)" />
              <rect x="42" y="336" width="22" height="16" rx="3" transform="rotate(-5 53 344)" />
              <rect x="128" y="338" width="22" height="16" rx="3" transform="rotate(8 139 346)" />
            </g>
            {/* Outer Glass Beaker Walls */}
            <path
              d="M 22 224 L 26 228 L 26 376 L 166 376 L 166 228 L 170 224"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <line x1="27" y1="246" x2="165" y2="246" stroke="#7dd3fc" strokeWidth="1.5" />
          </>
        ) : (
          <>
            {/* Missing Ice Bath Warning Outline (Room Air) */}
            <rect
              x="26"
              y="228"
              width="140"
              height="148"
              rx="6"
              fill="#450a0a"
              fillOpacity="0.28"
              stroke="#ef4444"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
            <text
              x="96"
              y="264"
              textAnchor="middle"
              fill="#fca5a5"
              fontSize="11"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              ICE BATH REMOVED
            </text>
            <text
              x="96"
              y="356"
              textAnchor="middle"
              fill="#fca5a5"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              Room Air (25.0°C)
            </text>
          </>
        )}

        {/* Protective Closed Glass Sleeve Around Cold Junction */}
        <rect
          x="83"
          y="214"
          width="26"
          height="118"
          rx="11"
          fill="#0f172a"
          fillOpacity="0.72"
          stroke="#cbd5e1"
          strokeWidth="1.3"
        />

        {/* Cold Junction Label Pill */}
        <rect
          x="18"
          y="392"
          width="156"
          height="22"
          rx="5"
          fill="#0b1120"
          stroke={coldJunctionInIce ? '#38bdf8' : '#ef4444'}
          strokeOpacity="0.85"
          strokeWidth="1.2"
        />
        <text
          x="96"
          y="406.5"
          textAnchor="middle"
          fill={coldJunctionInIce ? '#bae6fd' : '#fca5a5'}
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {coldJunctionInIce ? 'Cold Ice Bath (0.0°C)' : 'NO ICE · Room (25°C)'}
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 2. HEATED OIL / SAND BATH (hotBath)                               */}
      {/* ================================================================= */}
      <HighlightGroup partKey="hotBath">
        {/* Rising thermal shimmer waves when heated */}
        {hotTempC >= 80 && (
          <g
            stroke={hotBathStroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            opacity={0.4 + heatFrac * 0.55}
          >
            <path d="M 454 216 Q 458 206 454 196" />
            <path d="M 516 216 Q 520 206 516 196" />
          </g>
        )}

        {/* Oil / Sand Bath Medium Fill */}
        <rect
          x="438"
          y="244"
          width="144"
          height="118"
          rx="4"
          fill="url(#te-hot-grad)"
        />

        {/* Vessel Outer Walls */}
        <path
          d="M 432 224 L 436 228 L 436 364 L 584 364 L 584 228 L 588 224"
          fill="none"
          stroke={hotBathStroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="437" y1="244" x2="583" y2="244" stroke={hotBathStroke} strokeWidth="1.5" />

        {/* Electric Mantle Heater Plate Underneath */}
        <rect
          x="432"
          y="368"
          width="156"
          height="14"
          rx="4"
          fill="#1e293b"
          stroke="#475569"
          strokeWidth="1.2"
        />
        {/* Glowing Heater Coil Bars */}
        {[448, 474, 500, 526, 552].map((hx) => (
          <rect
            key={hx}
            x={hx}
            y="372"
            width="18"
            height="5"
            rx="2"
            fill={hotTempC > 0 ? '#ef4444' : '#334155'}
            opacity={hotTempC > 0 ? 0.35 + heatFrac * 0.65 : 0.7}
          />
        ))}

        {/* Hot Bath Label Pill */}
        <rect
          x="426"
          y="392"
          width="168"
          height="22"
          rx="5"
          fill="#0b1120"
          stroke={hotBathStroke}
          strokeOpacity="0.85"
          strokeWidth="1.2"
        />
        <text
          x="510"
          y="406.5"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Hot Oil Bath ({hotTempC.toFixed(0)}°C)
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 3. HIGH-RANGE THERMOMETER 0–360°C (hotThermometer)                */}
      {/* ================================================================= */}
      <HighlightGroup partKey="hotThermometer">
        {/* Thermometer Stem */}
        <rect
          x="546"
          y="148"
          width="12"
          height="174"
          rx="6"
          fill="#0f172a"
          stroke="#cbd5e1"
          strokeWidth="1.4"
        />
        {/* Bulb inside bath beside hot junction */}
        <circle
          cx="552"
          cy="327"
          r="9"
          fill="#ef4444"
          stroke="#cbd5e1"
          strokeWidth="1.3"
        />
        {/* Live Mercury Column */}
        <line
          x1="552"
          y1="322"
          x2="552"
          y2={mercuryTopY.toFixed(1)}
          stroke="#ef4444"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Scale Ticks (0, 100, 200, 300) */}
        {[
          { label: '0', y: 312 },
          { label: '100', y: 262 },
          { label: '200', y: 212 },
          { label: '300', y: 162 },
        ].map((tick) => (
          <g key={tick.label}>
            <line
              x1="558"
              y1={tick.y}
              x2="564"
              y2={tick.y}
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <text
              x="567"
              y={tick.y + 3}
              fill="#94a3b8"
              fontSize="9.6"
              fontFamily="IBM Plex Mono, monospace"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* Clean Thermometer Callout Badge */}
        <rect
          x="456"
          y="20"
          width="144"
          height="36"
          rx="6"
          fill="#0b1120"
          stroke="#f87171"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <text
          x="528"
          y="35"
          textAnchor="middle"
          fill="#fca5a5"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Thermometer (0–360°C)
        </text>
        <text
          x="528"
          y="48"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          t = {hotTempC.toFixed(0)}°C
        </text>
        <line
          x1="552"
          y1="56"
          x2="552"
          y2="148"
          stroke="#64748b"
          strokeWidth="1.1"
          strokeDasharray="3 3"
        />
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 4. COPPER–CONSTANTAN THERMOCOUPLE LOOP (copperConstantan)         */}
      {/* ================================================================= */}
      <HighlightGroup partKey="copperConstantan">
        {/* Protective Glass Tube Around Hot Junction */}
        <rect
          x="473"
          y="214"
          width="26"
          height="118"
          rx="11"
          fill="#0f172a"
          fillOpacity="0.68"
          stroke="#cbd5e1"
          strokeWidth="1.3"
        />

        {/* Wire Material Legend Box (Top-Left) */}
        <rect
          x="18"
          y="20"
          width="186"
          height="42"
          rx="6"
          fill="#0b1120"
          stroke="#334155"
          strokeWidth="1.2"
        />
        <line x1="30" y1="34" x2="54" y2="34" stroke="#f59e0b" strokeWidth="2.4" />
        <text
          x="62"
          y="37.5"
          fill="#fde68a"
          fontSize="10.3"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Copper Wire (+)
        </text>
        <line
          x1="30"
          y1="50"
          x2="54"
          y2="50"
          stroke="#cbd5e1"
          strokeWidth="2.2"
          strokeDasharray="5 2.5"
        />
        <text
          x="62"
          y="53.5"
          fill="#cbd5e1"
          fontSize="10.3"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Constantan (Cu–Ni)
        </text>

        {/* CONSTANTAN WIRE connecting Cold Junction to Hot Junction */}
        <path
          d="M 101 312 L 101 182 L 481 182 L 481 312"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="2.4"
          strokeDasharray="6 3"
        />
        {/* Clean label pill on Constantan span */}
        <rect
          x="222"
          y="168"
          width="156"
          height="20"
          rx="4"
          fill="#0b1120"
          stroke="#64748b"
          strokeWidth="1"
        />
        <text
          x="300"
          y="181.5"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="10.3"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Constantan Alloy Wire
        </text>

        {/* COPPER LEADS from Cold Junction & Hot Junction up to Measuring Instrument */}
        {!isPotMode ? (
          <>
            {/* Direct Millivoltmeter connection */}
            <path
              d="M 91 312 L 91 84 L 252 84"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.4"
            />
            <path
              d="M 491 312 L 491 84 L 344 84"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.4"
            />
          </>
        ) : (
          <>
            {/* Potentiometer connection: Left Copper lead to wire 0 cm end, Right Copper lead via Galvanometer to Jockey */}
            <path
              d="M 91 312 L 91 84 L 182 84 L 182 326 L 200 326"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.4"
            />
            <path
              d="M 491 312 L 491 84 L 344 84"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.4"
            />
            <path
              d="M 252 84 L 192 84 L 192 276"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.8"
              strokeDasharray="4 2"
            />
          </>
        )}

        {/* Polarity indicators near meter leads */}
        <text
          x="146"
          y="78"
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="10.3"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Cu (−)
        </text>
        <text
          x="418"
          y="78"
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="10.3"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Cu (+)
        </text>

        {/* Cold Junction Bead */}
        <circle
          cx="96"
          cy="312"
          r="6.2"
          fill={coldJunctionInIce ? '#38bdf8' : '#ef4444'}
          stroke="#0f172a"
          strokeWidth="1.6"
        />
        {/* Hot Junction Bead */}
        <circle
          cx="486"
          cy="312"
          r="6.2"
          fill="#fb923c"
          stroke="#0f172a"
          strokeWidth="1.6"
        />
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 5. MILLIVOLTMETER / GALVANOMETER DIAL (measuringMeter)            */}
      {/* ================================================================= */}
      <HighlightGroup partKey="measuringMeter">
        <circle
          cx="298"
          cy="84"
          r="46"
          fill="#0b1120"
          stroke={
            isPotMode
              ? state.isPotBalanced
                ? '#10b981'
                : '#f59e0b'
              : '#38bdf8'
          }
          strokeWidth="2.2"
        />
        <circle
          cx="298"
          cy="84"
          r="39"
          fill="none"
          stroke="#1e293b"
          strokeWidth="1"
        />

        {/* Dial Tick Marks */}
        {[-10, -5, 0, 5, 10].map((tick) => {
          const rad = ((tick * 5.2 - 90) * Math.PI) / 180;
          const x1 = 298 + Math.cos(rad) * 31;
          const y1 = 84 + Math.sin(rad) * 31;
          const x2 = 298 + Math.cos(rad) * 38;
          const y2 = 84 + Math.sin(rad) * 38;
          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={tick === 0 && isPotMode ? '#10b981' : '#64748b'}
              strokeWidth={tick === 0 && isPotMode ? 2 : 1.2}
            />
          );
        })}

        {/* Scale End Markers */}
        <text
          x="266"
          y="74"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9.6"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isPotMode ? '−' : '0'}
        </text>
        <text
          x="298"
          y="56"
          textAnchor="middle"
          fill={isPotMode ? '#10b981' : '#7dd3fc'}
          fontSize="9.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isPotMode ? '0' : '8'}
        </text>
        <text
          x="330"
          y="74"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9.6"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isPotMode ? '+' : '16'}
        </text>

        {/* Live Meter Needle */}
        <g transform={`rotate(${meterNeedleDeg.toFixed(2)} 298 84)`}>
          <line
            x1="298"
            y1="88"
            x2="298"
            y2="54"
            stroke={
              isPotMode
                ? state.isPotBalanced
                  ? '#34d399'
                  : '#f59e0b'
                : '#38bdf8'
            }
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        <circle cx="298" cy="84" r="4" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.2" />

        {/* Dial Center Symbol & Live Value */}
        <text
          x="298"
          y="105"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isPotMode ? 'G' : 'mV'}
        </text>
        <text
          x="298"
          y="118"
          textAnchor="middle"
          fill={
            isPotMode
              ? state.isPotBalanced
                ? '#6ee7b7'
                : '#fde68a'
              : '#7dd3fc'
          }
          fontSize="10.3"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isPotMode
            ? state.isPotBalanced
              ? 'NULL'
              : `${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(1)} div`
            : `${state.trueEmfMv.toFixed(2)} mV`}
        </text>

        {/* Meter Title Pill */}
        <rect
          x="232"
          y="136"
          width="132"
          height="20"
          rx="4"
          fill="#0b1120"
          stroke="#475569"
          strokeWidth="1"
        />
        <text
          x="298"
          y="149.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.3"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isPotMode ? 'Galvanometer (Null)' : 'Millivoltmeter'}
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 6. SLIDE-WIRE POTENTIOMETER (potentiometerWire)                   */}
      {/* ================================================================= */}
      <HighlightGroup partKey="potentiometerWire">
        <g opacity={isPotMode ? 1 : 0.34}>
          {/* Driver Cell + Gradient Card */}
          <rect
            x="204"
            y="224"
            width="192"
            height="34"
            rx="6"
            fill="#0b1120"
            stroke={isPotMode ? '#38bdf8' : '#475569'}
            strokeOpacity="0.75"
            strokeWidth="1.2"
          />
          <text
            x="300"
            y="239"
            textAnchor="middle"
            fill="#bae6fd"
            fontSize="10.3"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            Potentiometer (k = {POTENTIOMETER_GRADIENT_MV_PER_CM.toFixed(2)} mV/cm)
          </text>
          <text
            x="300"
            y="251.5"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.6"
            fontFamily="IBM Plex Mono, monospace"
          >
            {isPotMode ? 'Active · Zero-Current Null' : 'Standby · Direct mV Active'}
          </text>

          {/* Driver Wires down to 0 cm and 100 cm wire terminals */}
          <path
            d="M 204 241 L 200 241 L 200 326 M 396 241 L 400 241 L 400 326 L 396 326"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Jockey Lead from Galvanometer side to Sliding Jockey J */}
          {isPotMode && (
            <path
              d={`M 192 276 L ${jockeyX.toFixed(1)} 276 L ${jockeyX.toFixed(1)} 307`}
              fill="none"
              stroke={state.isPotBalanced ? '#34d399' : '#fbbf24'}
              strokeWidth="1.8"
              strokeDasharray="4 2"
            />
          )}

          {/* Wooden Scale Board */}
          <rect
            x="190"
            y="318"
            width="216"
            height="42"
            rx="4"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.3"
          />

          {/* Calibrated 100 cm Slide Wire */}
          <line
            x1={wireX0}
            y1="326"
            x2={wireX1}
            y2="326"
            stroke="#e2e8f0"
            strokeWidth="2.4"
          />
          <circle cx={wireX0} cy="326" r="3.4" fill="#fbbf24" />
          <circle cx={wireX1} cy="326" r="3.4" fill="#fbbf24" />

          {/* Ticks 0, 25, 50, 75, 100 */}
          {[0, 25, 50, 75, 100].map((cm) => {
            const tx = wireX0 + (cm / 100) * wireSpan;
            return (
              <g key={cm}>
                <line
                  x1={tx}
                  y1="330"
                  x2={tx}
                  y2="338"
                  stroke="#64748b"
                  strokeWidth="1.1"
                />
                <text
                  x={tx}
                  y="351"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9.6"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {cm}
                </text>
              </g>
            );
          })}

          {/* Sliding Jockey J */}
          <polygon
            points={`${jockeyX.toFixed(1)},325 ${(jockeyX - 6.5).toFixed(1)},309 ${(jockeyX + 6.5).toFixed(1)},309`}
            fill={isPotMode && state.isPotBalanced ? '#10b981' : '#f59e0b'}
            stroke="#0f172a"
            strokeWidth="1.1"
          />
          {isPotMode && (
            <g>
              <rect
                x={clampedJockeyLabelX - 38}
                y="286"
                width="76"
                height="16"
                rx="4"
                fill="#0b1120"
                stroke={state.isPotBalanced ? '#10b981' : '#f59e0b'}
                strokeOpacity="0.6"
                strokeWidth="0.9"
              />
              <text
                x={clampedJockeyLabelX}
                y="297"
                textAnchor="middle"
                fill={state.isPotBalanced ? '#6ee7b7' : '#fde68a'}
                fontSize="10.3"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                J ({jockeyPosCm.toFixed(1)} cm)
              </text>
            </g>
          )}

          {/* Potentiometer Bottom Pill */}
          <rect
            x="196"
            y="392"
            width="204"
            height="22"
            rx="5"
            fill="#0b1120"
            stroke="#475569"
            strokeWidth="1"
          />
          <text
            x="298"
            y="406.5"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10.3"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            100 cm Potentiometer Wire
          </text>
        </g>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 7. RIGHT-HAND LIVE THERMOCOUPLE READOUT PANEL (Desktop only)      */}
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
          THERMOCOUPLE READOUT
        </text>

        {/* Live Status & Indicator Card */}
        <rect
          x="642"
          y="64"
          width="240"
          height="64"
          rx="8"
          fill="#111827"
          stroke={statusStroke}
          strokeOpacity="0.8"
          strokeWidth="1.3"
        />
        <text
          x="762"
          y="85"
          textAnchor="middle"
          fill={statusTextColor}
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {statusText}
        </text>

        {isPotMode ? (
          <>
            {/* Centre-Zero Galvanometer Null Track */}
            <rect x={barX0} y="101" width={barW} height="8" rx="4" fill="#1e293b" />
            <line
              x1={barMidX}
              y1="96"
              x2={barMidX}
              y2="114"
              stroke="#10b981"
              strokeWidth="1.8"
            />
            <circle
              cx={potMarkerX}
              cy="105"
              r="5.5"
              fill={state.isPotBalanced ? '#10b981' : '#f59e0b'}
              stroke="#0f172a"
              strokeWidth="1.4"
            />
          </>
        ) : (
          <>
            {/* 0..16 mV Millivoltmeter Scale Bar */}
            <rect x={barX0} y="101" width={barW} height="8" rx="4" fill="#1e293b" />
            <rect
              x={barX0}
              y="101"
              width={mvFillW}
              height="8"
              rx="4"
              fill={coldJunctionInIce ? '#38bdf8' : '#ef4444'}
            />
          </>
        )}

        {/* Structured Readout Rows (ZERO standard Seebeck / coefficient leakage) */}
        <g fontFamily="IBM Plex Mono, monospace">
          <rect
            x="642"
            y="142"
            width="240"
            height="40"
            rx="6"
            fill="#111827"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text x="654" y="166" fill="#94a3b8" fontSize="11.6">
            Hot Junction (t):
          </text>
          <text
            x="870"
            y="166"
            textAnchor="end"
            fill="#fb923c"
            fontSize="12.4"
            fontWeight="700"
          >
            {hotTempC.toFixed(0)}°C
          </text>

          <rect
            x="642"
            y="190"
            width="240"
            height="40"
            rx="6"
            fill="#111827"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text x="654" y="214" fill="#94a3b8" fontSize="11.6">
            Cold Junction:
          </text>
          <text
            x="870"
            y="214"
            textAnchor="end"
            fill={coldJunctionInIce ? '#7dd3fc' : '#fca5a5'}
            fontSize="12.4"
            fontWeight="700"
          >
            {coldJunctionInIce ? '0.0°C (Ice)' : '25.0°C (Air!)'}
          </text>

          <rect
            x="642"
            y="238"
            width="240"
            height="40"
            rx="6"
            fill="#111827"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text x="654" y="262" fill="#94a3b8" fontSize="11.6">
            Instrument:
          </text>
          <text
            x="870"
            y="262"
            textAnchor="end"
            fill="#e2e8f0"
            fontSize="11.6"
            fontWeight="700"
          >
            {isPotMode ? 'Potentiometer' : 'Millivoltmeter'}
          </text>

          <rect
            x="642"
            y="286"
            width="240"
            height="40"
            rx="6"
            fill="#111827"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text x="654" y="310" fill="#94a3b8" fontSize="11.6">
            {isPotMode ? 'Jockey (l):' : 'Temp Diff (ΔT):'}
          </text>
          <text
            x="870"
            y="310"
            textAnchor="end"
            fill={
              isPotMode
                ? state.isPotBalanced
                  ? '#6ee7b7'
                  : '#fde68a'
                : '#e2e8f0'
            }
            fontSize="11.6"
            fontWeight="700"
          >
            {isPotMode
              ? `${jockeyPosCm.toFixed(1)} cm (${
                  state.isPotBalanced
                    ? 'Null'
                    : `${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(1)}`
                })`
              : `${(hotTempC - state.coldTempC).toFixed(1)}°C`}
          </text>

          <rect
            x="642"
            y="334"
            width="240"
            height="40"
            rx="6"
            fill="#111827"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text x="654" y="358" fill="#94a3b8" fontSize="11.6">
            {isPotMode && !state.isPotBalanced ? 'Potentiometer (k·l):' : 'Thermo-emf (E):'}
          </text>
          <text
            x="870"
            y="358"
            textAnchor="end"
            fill={isPotMode && !state.isPotBalanced ? '#94a3b8' : '#fbbf24'}
            fontSize="12.4"
            fontWeight="700"
          >
            {displayedEmfMv.toFixed(3)} mV
          </text>
        </g>

        {/* Bottom Instruction Hint */}
        <text
          x="762"
          y="404"
          textAnchor="middle"
          fill={
            !coldJunctionInIce
              ? '#fca5a5'
              : isPotMode && state.isPotBalanced
              ? '#6ee7b7'
              : '#94a3b8'
          }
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
