import React from 'react';
import {
  FE_LCR_FREQ_HZ,
  FE_MAX_TEMP_C,
  FE_MIN_TEMP_C,
  type FerroMeasurement,
  type FerroPelletSetup,
} from '../utils/ferroelectricDielectric';

interface FerroelectricDielectricSvgProps {
  powerOn: boolean;
  setup: FerroPelletSetup;
  measurement: FerroMeasurement;
}

const DIPOLE_POSITIONS = [
  { x: 358, y: 204 },
  { x: 394, y: 204 },
  { x: 430, y: 204 },
  { x: 466, y: 204 },
  { x: 502, y: 204 },
];

export const FerroelectricDielectricSvg: React.FC<FerroelectricDielectricSvgProps> = ({
  powerOn,
  setup,
  measurement,
}) => {
  const heatFrac = Math.max(
    0,
    Math.min(1, (measurement.tempC - FE_MIN_TEMP_C) / (FE_MAX_TEMP_C - FE_MIN_TEMP_C))
  );
  const ovenGlow = powerOn ? 0.14 + heatFrac * 0.58 : 0.04;
  const isFerro = measurement.phaseLabel === 'Ferroelectric';
  const lcrStroke = powerOn ? '#38bdf8' : '#475569';
  const heaterStroke = powerOn ? (heatFrac > 0.5 ? '#f97316' : '#fb923c') : '#475569';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
          Apparatus Diagram — BaTiO₃ Ferroelectric Pellet Oven &amp; 1 kHz LCR Bridge
        </span>
        <span
          className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md border ${
            powerOn
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-800/80 border-slate-700 text-slate-400'
          }`}
        >
          {powerOn
            ? `POWER ON · ${measurement.sweepPhase.toUpperCase()} · ${measurement.tempC.toFixed(0)} °C · ε_r = ${measurement.epsilonR.toFixed(0)}`
            : 'POWER OFF · STANDBY'}
        </span>
      </div>

      <svg
        viewBox="0 0 860 400"
        className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
        role="img"
        aria-label="Ferroelectric dielectric constant apparatus diagram showing silver-electroded barium titanate pellet inside electric heating oven, electric dipole alignment, thermometer, and 1 kHz digital LCR capacitance bridge"
      >
        <defs>
          <radialGradient id="feOvenGlow" cx="50%" cy="55%" r="58%">
            <stop offset="0%" stopColor="#f97316" stopOpacity={ovenGlow} />
            <stop offset="68%" stopColor="#ea580c" stopOpacity={ovenGlow * 0.35} />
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

        {/* LEFT TOP: Oven PID Temperature Controller */}
        <g>
          <rect
            x="22"
            y="42"
            width="212"
            height="146"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#f97316' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="128" y="65" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Oven PID Controller
          </text>
          <text x="128" y="82" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Range: 25 °C – 200 °C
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
            fill={powerOn ? '#fb923c' : '#64748b'}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.tempC.toFixed(1)} °C` : 'OFF'}
          </text>
          <text x="128" y="166" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {powerOn
              ? `${measurement.tempK.toFixed(1)} K · ${measurement.sweepPhase === 'heating' ? 'Heating ↑' : 'Cooling ↓'}`
              : 'Heater Standby'}
          </text>
        </g>

        {/* LEFT BOTTOM: Pellet Geometry Specification */}
        <g>
          <rect
            x="22"
            y="220"
            width="212"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.4"
          />
          <text x="128" y="244" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            BaTiO₃ Pellet Geometry
          </text>
          <text x="40" y="274" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Thickness d:
          </text>
          <text x="216" y="274" textAnchor="end" fill="#e2e8f0" fontSize="12" fontFamily="monospace" fontWeight="700">
            {setup.thicknessMm.toFixed(1)} mm
          </text>
          <text x="40" y="300" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Diameter D:
          </text>
          <text x="216" y="300" textAnchor="end" fill="#e2e8f0" fontSize="12" fontFamily="monospace" fontWeight="700">
            {setup.diameterMm.toFixed(1)} mm
          </text>
          <text x="40" y="326" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Area A:
          </text>
          <text x="216" y="326" textAnchor="end" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
            {measurement.areaMm2.toFixed(1)} mm²
          </text>
          <text x="128" y="352" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Silver Electrodes (Parallel Plate)
          </text>
        </g>

        {/* CENTER: Insulated Heating Oven & BaTiO3 Parallel-Plate Pellet */}
        <g>
          <text x="430" y="54" textAnchor="middle" fill="#e2e8f0" fontSize="13.5" fontWeight="700">
            Dielectric Sample Holder &amp; Heating Oven
          </text>

          <rect
            x="284"
            y="72"
            width="292"
            height="296"
            rx="16"
            fill="#0f172a"
            stroke="#475569"
            strokeWidth="2"
          />
          <rect
            x="304"
            y="92"
            width="252"
            height="256"
            rx="10"
            fill="#0b1324"
            stroke="#334155"
            strokeWidth="1.4"
          />
          <rect
            x="306"
            y="94"
            width="248"
            height="252"
            rx="9"
            fill="url(#feOvenGlow)"
          />

          {/* Side Heater Windings */}
          {[124, 158, 192, 226, 260, 294].map((hy) => (
            <React.Fragment key={`hc-${hy}`}>
              <circle cx="318" cy={hy} r="5.5" fill="none" stroke={heaterStroke} strokeWidth="2.2" />
              <circle cx="542" cy={hy} r="5.5" fill="none" stroke={heaterStroke} strokeWidth="2.2" />
            </React.Fragment>
          ))}

          {/* Spring contact plunger from top */}
          <line x1="430" y1="104" x2="430" y2="164" stroke={lcrStroke} strokeWidth="3.2" />
          <path
            d="M 424 118 L 436 124 L 424 130 L 436 136 L 424 142 L 436 148"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.6"
          />
          <text x="488" y="128" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Spring Contact
          </text>

          {/* Top Silver Electrode */}
          <rect
            x="336"
            y="164"
            width="188"
            height="12"
            rx="2"
            fill="#cbd5e1"
            stroke="#f8fafc"
            strokeWidth="1.2"
          />
          <text x="430" y="156" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="600">
            Top Silver Electrode (Ag)
          </text>

          {/* BaTiO3 Ceramic Ferroelectric Pellet */}
          <rect
            x="336"
            y="176"
            width="188"
            height="56"
            rx="3"
            fill="#1e293b"
            stroke={powerOn ? (isFerro ? '#34d399' : '#f472b6') : '#64748b'}
            strokeWidth="2"
          />

          {/* Microscopic Electric Dipoles inside BaTiO3 */}
          {DIPOLE_POSITIONS.map((pos, idx) => (
            <g key={`dip-${idx}`} transform={`translate(${pos.x}, ${pos.y})`}>
              {isFerro ? (
                <>
                  {/* Aligned spontaneous polarization dipole (Tetragonal) */}
                  <line
                    x1="0"
                    y1="14"
                    x2="0"
                    y2="-12"
                    stroke={powerOn ? '#34d399' : '#64748b'}
                    strokeWidth="2.2"
                  />
                  <polygon
                    points="0,-16 -4.5,-8 4.5,-8"
                    fill={powerOn ? '#34d399' : '#64748b'}
                  />
                </>
              ) : (
                <>
                  {/* Centrosymmetric cubic unit cell (Paraelectric: zero spontaneous dipole) */}
                  <rect
                    x="-9"
                    y="-9"
                    width="18"
                    height="18"
                    rx="2"
                    fill="none"
                    stroke={powerOn ? '#f472b6' : '#64748b'}
                    strokeWidth="1.6"
                  />
                  <circle cx="0" cy="0" r="3" fill={powerOn ? '#f472b6' : '#64748b'} />
                </>
              )}
            </g>
          ))}

          {/* Bottom Silver Electrode */}
          <rect
            x="336"
            y="232"
            width="188"
            height="12"
            rx="2"
            fill="#cbd5e1"
            stroke="#f8fafc"
            strokeWidth="1.2"
          />
          <text x="430" y="262" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="600">
            Bottom Silver Electrode &amp; Ceramic Stage
          </text>

          {/* Bottom lead to LCR meter */}
          <line x1="430" y1="244" x2="430" y2="278" stroke={lcrStroke} strokeWidth="3" />

          {/* Crystal symmetry state caption inside oven */}
          <text
            x="430"
            y="302"
            textAnchor="middle"
            fill={powerOn ? (isFerro ? '#6ee7b7' : '#f9a8d4') : '#94a3b8'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? isFerro
                ? 'Tetragonal Phase: Ferroelectric'
                : 'Cubic Phase: Paraelectric (T > T_c)'
              : 'Specimen: BaTiO₃ Ceramic Pellet'}
          </text>
          <text x="430" y="330" textAnchor="middle" fill="#fb923c" fontSize="10.5" fontFamily="monospace">
            Electric Oven Chamber (Uniform T)
          </text>
        </g>

        {/* WIRING: PID Thermometer -> Oven */}
        <path
          d="M 234 118 L 270 118 L 270 204 L 336 204"
          fill="none"
          stroke="#fb923c"
          strokeWidth="2.2"
        />
        <circle cx="336" cy="204" r="4" fill="#f97316" />

        {/* WIRING: Pellet Electrodes -> Digital LCR Bridge */}
        <path
          d="M 430 104 L 430 82 L 598 82 L 598 106 L 626 106"
          fill="none"
          stroke={lcrStroke}
          strokeWidth="2.3"
        />
        <path
          d="M 430 278 L 598 278 L 598 152 L 626 152"
          fill="none"
          stroke={lcrStroke}
          strokeWidth="2.3"
        />

        {/* RIGHT TOP: 1 kHz Digital LCR Meter */}
        <g>
          <rect
            x="626"
            y="42"
            width="212"
            height="146"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="732" y="65" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Digital LCR Bridge
          </text>
          <text x="732" y="82" textAnchor="middle" fill="#94a3b8" fontSize="11">
            {`Fixed Test Freq: ${(FE_LCR_FREQ_HZ / 1000).toFixed(1)} kHz`}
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
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="19"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.capacitanceNf.toFixed(3)} nF` : 'OFF'}
          </text>
          <text x="732" y="166" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {powerOn ? `(${measurement.capacitancePf.toFixed(1)} pF)` : 'Bridge Standby'}
          </text>
          <circle cx="626" cy="106" r="5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
          <circle cx="626" cy="152" r="5" fill="#0284c7" stroke="#bae6fd" strokeWidth="1" />
        </g>

        {/* RIGHT BOTTOM: Live Dielectric Constant Monitor */}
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
            Dielectric Readout
          </text>
          <text x="644" y="276" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            ε_r(T):
          </text>
          <text
            x="820"
            y="276"
            textAnchor="end"
            fill={powerOn ? '#34d399' : '#64748b'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? measurement.epsilonR.toFixed(0) : '—'}
          </text>
          <text x="644" y="304" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            1 / ε_r:
          </text>
          <text
            x="820"
            y="304"
            textAnchor="end"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${(measurement.invEpsilonR * 1e4).toFixed(2)}×10⁻⁴` : '—'}
          </text>
          <text x="644" y="332" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Phase:
          </text>
          <text
            x="820"
            y="332"
            textAnchor="end"
            fill={powerOn ? (isFerro ? '#34d399' : '#f472b6') : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? measurement.phaseLabel : '—'}
          </text>
          <text x="732" y="355" textAnchor="middle" fill="#64748b" fontSize="10.5" fontFamily="monospace">
            ε_r = C·d / (ε_0·A)
          </text>
        </g>
      </svg>
    </div>
  );
};
