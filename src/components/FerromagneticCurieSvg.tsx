import React from 'react';
import {
  CURIE_MATERIALS,
  PRIMARY_CURRENT_MA,
  PRIMARY_FREQ_HZ,
  type CurieMeasurement,
} from '../utils/ferromagneticCurie';

interface FerromagneticCurieSvgProps {
  powerOn: boolean;
  measurement: CurieMeasurement;
}

const DOMAIN_SEEDS = [
  { x: 355, y: 204, disorderDeg: 142 },
  { x: 387, y: 204, disorderDeg: -118 },
  { x: 419, y: 204, disorderDeg: 64 },
  { x: 451, y: 204, disorderDeg: -158 },
  { x: 483, y: 204, disorderDeg: 108 },
  { x: 355, y: 224, disorderDeg: -68 },
  { x: 387, y: 224, disorderDeg: 152 },
  { x: 419, y: 224, disorderDeg: -132 },
  { x: 451, y: 224, disorderDeg: 48 },
  { x: 483, y: 224, disorderDeg: -88 },
];

export const FerromagneticCurieSvg: React.FC<FerromagneticCurieSvgProps> = ({
  powerOn,
  measurement,
}) => {
  const spec = CURIE_MATERIALS[measurement.materialId];
  const heatFrac = Math.max(
    0,
    Math.min(1, (measurement.tempC - spec.minTempC) / (spec.maxTempC - spec.minTempC))
  );
  const furnaceGlow = powerOn ? 0.14 + heatFrac * 0.62 : 0.04;
  const order = measurement.magneticOrderFraction; // 1 = ferromagnetic, 0 = paramagnetic
  const isFerro = order >= 0.5;
  const primaryStroke = powerOn ? '#38bdf8' : '#475569';
  const secondaryStroke = powerOn ? '#fbbf24' : '#475569';
  const heaterStroke = powerOn ? (heatFrac > 0.5 ? '#f97316' : '#fb923c') : '#475569';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
          Apparatus Diagram — Tube Furnace &amp; Mutual-Inductance Coils
        </span>
        <span
          className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md border ${
            powerOn
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-800/80 border-slate-700 text-slate-400'
          }`}
        >
          {powerOn
            ? `POWER ON · ${spec.shortName} · ${measurement.sweepPhase.toUpperCase()} · ${measurement.tempC.toFixed(0)} °C`
            : 'POWER OFF · STANDBY'}
        </span>
      </div>

      <svg
        viewBox="0 0 860 400"
        className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
        role="img"
        aria-label="Ferromagnetic Curie temperature apparatus diagram showing electric tube furnace, coaxial primary and secondary coils, ferromagnetic specimen rod with domain arrows, 1 kHz AC supply, secondary AC millivoltmeter, and thermocouple temperature controller"
      >
        <defs>
          <radialGradient id="curieFurnaceGlow" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="#f97316" stopOpacity={furnaceGlow} />
            <stop offset="68%" stopColor="#ea580c" stopOpacity={furnaceGlow * 0.35} />
            <stop offset="100%" stopColor="#070d1a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle lab background grid */}
        <g stroke="#1e293b" strokeWidth="0.6" opacity="0.35">
          {[80, 160, 240, 320].map((y) => (
            <line key={`hy-${y}`} x1="16" y1={y} x2="844" y2={y} />
          ))}
          {[140, 280, 420, 560, 700].map((x) => (
            <line key={`vx-${x}`} x1={x} y1="16" x2={x} y2="384" />
          ))}
        </g>

        {/* LEFT TOP: 1 kHz AC Primary Current Source */}
        <g>
          <rect
            x="22"
            y="42"
            width="212"
            height="146"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="128" y="65" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            AC Primary Oscillator
          </text>
          <text x="128" y="82" textAnchor="middle" fill="#94a3b8" fontSize="11">
            {`Constant I_p · ${(PRIMARY_FREQ_HZ / 1000).toFixed(1)} kHz`}
          </text>
          <rect
            x="42"
            y="94"
            width="172"
            height="44"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="128"
            y="123"
            textAnchor="middle"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="19"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${PRIMARY_CURRENT_MA} mA AC` : 'OFF'}
          </text>
          <text x="128" y="164" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Excites Primary Coil N_1
          </text>
          <circle cx="234" cy="108" r="5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
          <circle cx="234" cy="154" r="5" fill="#0284c7" stroke="#bae6fd" strokeWidth="1" />
        </g>

        {/* LEFT BOTTOM: Furnace & Thermocouple Controller */}
        <g>
          <rect
            x="22"
            y="220"
            width="212"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#f97316' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="128" y="244" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Thermocouple Meter
          </text>
          <text x="128" y="260" textAnchor="middle" fill="#94a3b8" fontSize="11">
            K-Type Junction at Core
          </text>
          <rect
            x="42"
            y="272"
            width="172"
            height="46"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="128"
            y="302"
            textAnchor="middle"
            fill={powerOn ? '#fb923c' : '#64748b'}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.tempC.toFixed(1)} °C` : 'OFF'}
          </text>
          <text x="128" y="346" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {powerOn
              ? `${measurement.tempK.toFixed(1)} K · ${measurement.sweepPhase === 'heating' ? 'Heating ↑' : 'Cooling ↓'}`
              : 'Furnace Standby'}
          </text>
        </g>

        {/* CENTER: Electric Tube Furnace & Coaxial Primary/Secondary Coils */}
        <g>
          <text x="424" y="62" textAnchor="middle" fill="#e2e8f0" fontSize="13.5" fontWeight="700">
            Electric Tube Furnace &amp; Coaxial Pickup Coils
          </text>

          {/* Outer ceramic furnace shell */}
          <rect
            x="278"
            y="78"
            width="292"
            height="288"
            rx="16"
            fill="#0f172a"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* Inner heated cavity */}
          <rect
            x="298"
            y="98"
            width="252"
            height="248"
            rx="10"
            fill="#0b1324"
            stroke="#334155"
            strokeWidth="1.4"
          />
          <rect
            x="300"
            y="100"
            width="248"
            height="244"
            rx="9"
            fill="url(#curieFurnaceGlow)"
          />

          {/* Top & bottom heater coil windings */}
          {[324, 356, 388, 420, 452, 484, 516].map((hx) => (
            <React.Fragment key={`ht-${hx}`}>
              <circle cx={hx} cy="116" r="6" fill="none" stroke={heaterStroke} strokeWidth="2.3" />
              <circle cx={hx} cy="328" r="6" fill="none" stroke={heaterStroke} strokeWidth="2.3" />
            </React.Fragment>
          ))}
          <text x="424" y="138" textAnchor="middle" fill="#fb923c" fontSize="10.5" fontFamily="monospace">
            Furnace Nichrome Heating Windings
          </text>

          {/* Coaxial Primary Coil (outer blue turns) */}
          <g fill="none" stroke={primaryStroke} strokeWidth="2.6">
            {[336, 352, 368, 384, 400, 416, 432, 448, 464, 480, 496].map((cx) => (
              <rect key={`pri-${cx}`} x={cx} y="160" width="9" height="108" rx="4.5" opacity="0.85" />
            ))}
          </g>
          <text x="420" y="154" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="600">
            Primary Coil (N_1)
          </text>

          {/* Secondary Pickup Coil (inner amber turns) */}
          <g fill="none" stroke={secondaryStroke} strokeWidth="2.3">
            {[362, 378, 394, 410, 426, 442, 458, 474].map((cx) => (
              <rect key={`sec-${cx}`} x={cx} y="174" width="8" height="80" rx="4" opacity="0.92" />
            ))}
          </g>
          <text x="424" y="284" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="600">
            Secondary Pickup Coil (N_2)
          </text>

          {/* Ferromagnetic Specimen Rod */}
          <rect
            x="332"
            y="190"
            width="180"
            height="48"
            rx="6"
            fill="#1e293b"
            stroke={powerOn ? (isFerro ? '#34d399' : '#f472b6') : '#64748b'}
            strokeWidth="2"
          />

          {/* Magnetic Domain Spin Arrows inside specimen rod */}
          {DOMAIN_SEEDS.map((d, idx) => {
            const angle = powerOn ? (1 - order) * d.disorderDeg : 0;
            const arrowColor = !powerOn
              ? '#64748b'
              : isFerro
                ? '#34d399'
                : '#f472b6';
            return (
              <g key={`dom-${idx}`} transform={`translate(${d.x}, ${d.y}) rotate(${angle})`}>
                <line x1="-9" y1="0" x2="8" y2="0" stroke={arrowColor} strokeWidth="2" />
                <polygon points="9,0 3,-3.5 3,3.5" fill={arrowColor} />
              </g>
            );
          })}

          {/* Specimen state caption */}
          <text
            x="424"
            y="306"
            textAnchor="middle"
            fill={powerOn ? (isFerro ? '#6ee7b7' : '#f9a8d4') : '#94a3b8'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? isFerro
                ? `${spec.shortName}: Ferromagnetic (Aligned)`
                : `${spec.shortName}: Paramagnetic (Disordered)`
              : `Core: ${spec.shortName}`}
          </text>

          {/* Thermocouple probe reaching rod from bottom-left */}
          <path
            d="M 234 298 L 284 298 L 284 214 L 332 214"
            fill="none"
            stroke="#fb923c"
            strokeWidth="2.4"
          />
          <circle cx="332" cy="214" r="4.5" fill="#f97316" stroke="#ffedd5" strokeWidth="1" />
        </g>

        {/* WIRING: Primary AC Source -> Primary Coil */}
        <path
          d="M 234 108 L 264 108 L 264 166 L 336 166"
          fill="none"
          stroke={primaryStroke}
          strokeWidth="2.3"
        />
        <path
          d="M 234 154 L 254 154 L 254 262 L 336 262"
          fill="none"
          stroke={primaryStroke}
          strokeWidth="2.3"
        />

        {/* WIRING: Secondary Coil -> AC Millivoltmeter */}
        <path
          d="M 482 180 L 594 180 L 594 108 L 626 108"
          fill="none"
          stroke={secondaryStroke}
          strokeWidth="2.3"
        />
        <path
          d="M 482 248 L 604 248 L 604 154 L 626 154"
          fill="none"
          stroke={secondaryStroke}
          strokeWidth="2.3"
        />

        {/* RIGHT TOP: Secondary AC Millivoltmeter */}
        <g>
          <rect
            x="626"
            y="42"
            width="212"
            height="146"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="732" y="65" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            AC Millivoltmeter
          </text>
          <text x="732" y="82" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Secondary Induced EMF E
          </text>
          <rect
            x="646"
            y="94"
            width="172"
            height="44"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="732"
            y="123"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.inducedEmfMv.toFixed(2)} mV` : 'OFF'}
          </text>
          <text x="732" y="164" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Proportional to μ_r(T)
          </text>
          <circle cx="626" cy="108" r="5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1" />
          <circle cx="626" cy="154" r="5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
        </g>

        {/* RIGHT BOTTOM: Magnetic State & Permeability Indicator */}
        <g>
          <rect
            x="626"
            y="220"
            width="212"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.4"
          />
          <text x="732" y="244" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Magnetic Phase Monitor
          </text>
          <text x="644" y="276" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Phase:
          </text>
          <text
            x="820"
            y="276"
            textAnchor="end"
            fill={powerOn ? (isFerro ? '#34d399' : '#f472b6') : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? (isFerro ? 'Ferromagnetic' : 'Paramagnetic') : '—'}
          </text>
          <text x="644" y="304" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            E / E_base:
          </text>
          <text
            x="820"
            y="304"
            textAnchor="end"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.relativePermeabilityProxy.toFixed(2)}×` : '—'}
          </text>
          <text x="644" y="332" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Domain Order:
          </text>
          <text
            x="820"
            y="332"
            textAnchor="end"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${Math.round(order * 100)}%` : '—'}
          </text>
          {/* Order bar */}
          <rect x="644" y="344" width="176" height="9" rx="4.5" fill="#020617" stroke="#1e293b" />
          <rect
            x="644"
            y="344"
            width={powerOn ? Math.max(4, 176 * order) : 0}
            height="9"
            rx="4.5"
            fill={isFerro ? '#10b981' : '#ec4899'}
          />
        </g>
      </svg>
    </div>
  );
};
