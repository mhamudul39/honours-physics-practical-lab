import React from 'react';
import type { GeFourProbeMeasurement, GeFourProbeSetup } from '../utils/fourProbeGermanium';

interface FourProbeGermaniumSvgProps {
  powerOn: boolean;
  setup: GeFourProbeSetup;
  measurement: GeFourProbeMeasurement;
}

export const FourProbeGermaniumSvg: React.FC<FourProbeGermaniumSvgProps> = ({
  powerOn,
  setup,
  measurement,
}) => {
  const heatRatio = Math.max(0, Math.min(1, (measurement.tempC - 25) / 125));
  const heaterGlow = powerOn ? 0.14 + heatRatio * 0.65 : 0.04;
  const waferGlow = powerOn ? 0.08 + heatRatio * 0.48 : 0.0;
  const currentStroke = powerOn ? '#38bdf8' : '#475569';
  const voltageStroke = powerOn ? '#fbbf24' : '#475569';
  const heaterColor = powerOn
    ? heatRatio > 0.55
      ? '#f97316'
      : '#fb923c'
    : '#475569';

  // Probe positions inside the oven chamber
  const probeXs = [368, 412, 456, 500];

  // Mercury / RTD column height inside thermometer
  const thermHeight = 16 + heatRatio * 96;
  const thermY = 258 - thermHeight;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
          Apparatus Diagram — Four-Probe Germanium Heating Chamber
        </span>
        <span
          className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md border ${
            powerOn
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-800/80 border-slate-700 text-slate-400'
          }`}
        >
          {powerOn
            ? `POWER ON · T = ${measurement.tempC.toFixed(1)} °C · I = ${setup.currentMa.toFixed(1)} mA`
            : 'POWER OFF · STANDBY'}
        </span>
      </div>

      <svg
        viewBox="0 0 860 400"
        className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
        role="img"
        aria-label="Four-probe Germanium resistivity and band gap apparatus diagram showing electric oven, thermometer, Germanium wafer on mica base, four collinear probes, constant current supply, and digital millivoltmeter"
      >
        <defs>
          <radialGradient id="geOvenHeat" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#f97316" stopOpacity={heaterGlow} />
            <stop offset="65%" stopColor="#ea580c" stopOpacity={heaterGlow * 0.35} />
            <stop offset="100%" stopColor="#070d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="geWaferGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Subtle lab grid */}
        <g stroke="#1e293b" strokeWidth="0.6" opacity="0.35">
          {[80, 160, 240, 320].map((y) => (
            <line key={`hy-${y}`} x1="16" y1={y} x2="844" y2={y} />
          ))}
          {[140, 280, 420, 560, 700].map((x) => (
            <line key={`vx-${x}`} x1={x} y1="16" x2={x} y2="384" />
          ))}
        </g>

        {/* LEFT UNIT: Constant-Current Supply (Outer Probes 1 & 4) */}
        <g>
          <rect
            x="24"
            y="46"
            width="210"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="129" y="69" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Constant-Current Supply
          </text>
          <text x="129" y="86" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Outer Probes 1 &amp; 4
          </text>
          <rect
            x="44"
            y="98"
            width="170"
            height="46"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="129"
            y="128"
            textAnchor="middle"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${setup.currentMa.toFixed(2)} mA` : 'OFF'}
          </text>
          <circle cx="52" cy="172" r="5" fill={powerOn ? '#10b981' : '#334155'} />
          <text x="64" y="176" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            I_const (DC)
          </text>
          {/* Output terminals */}
          <circle cx="234" cy="108" r="5" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
          <text x="214" y="112" textAnchor="end" fill="#fca5a5" fontSize="11" fontWeight="700">
            +I
          </text>
          <circle cx="234" cy="162" r="5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
          <text x="214" y="166" textAnchor="end" fill="#bae6fd" fontSize="11" fontWeight="700">
            −I
          </text>
        </g>

        {/* BOTTOM-LEFT: PID Oven Temperature Controller */}
        <g>
          <rect
            x="24"
            y="224"
            width="210"
            height="146"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#f97316' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="129" y="248" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Oven PID Controller
          </text>
          <text x="129" y="264" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Range: 25 °C – 150 °C
          </text>
          <rect
            x="44"
            y="276"
            width="170"
            height="46"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="129"
            y="306"
            textAnchor="middle"
            fill={powerOn ? '#fb923c' : '#64748b'}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.tempC.toFixed(1)} °C` : 'OFF'}
          </text>
          <text x="129" y="348" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {powerOn ? `T = ${measurement.tempK.toFixed(2)} K` : 'Heater Standby'}
          </text>
          {/* Heater leads to oven */}
          <path
            d="M 234 316 L 288 316 L 288 334 L 314 334"
            fill="none"
            stroke={heaterColor}
            strokeWidth="2.2"
            strokeDasharray={powerOn ? undefined : '5 4'}
          />
        </g>

        {/* CENTER: Electric Oven & Four-Probe Assembly */}
        <g>
          {/* Outer oven shell */}
          <rect
            x="294"
            y="88"
            width="284"
            height="282"
            rx="16"
            fill="#0f172a"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* Inner insulated chamber */}
          <rect
            x="312"
            y="108"
            width="248"
            height="242"
            rx="10"
            fill="#0b1324"
            stroke="#334155"
            strokeWidth="1.4"
          />
          {/* Thermal glow inside oven */}
          <rect
            x="314"
            y="110"
            width="244"
            height="238"
            rx="9"
            fill="url(#geOvenHeat)"
          />

          {/* Top label */}
          <text x="436" y="74" textAnchor="middle" fill="#e2e8f0" fontSize="13.5" fontWeight="700">
            Cylindrical Heating Oven &amp; Four-Probe Head
          </text>

          {/* Heating coils left & right walls */}
          {[140, 172, 204, 236, 268, 300].map((cy) => (
            <React.Fragment key={`coil-${cy}`}>
              <circle
                cx="324"
                cy={cy}
                r="6"
                fill="none"
                stroke={heaterColor}
                strokeWidth="2.4"
              />
              <circle
                cx="548"
                cy={cy}
                r="6"
                fill="none"
                stroke={heaterColor}
                strokeWidth="2.4"
              />
            </React.Fragment>
          ))}
          <text x="436" y="340" textAnchor="middle" fill="#fb923c" fontSize="11" fontFamily="monospace">
            Heater Coils (Uniform Thermal Chamber)
          </text>

          {/* Probe head ceramic insulating block */}
          <rect
            x="348"
            y="128"
            width="176"
            height="28"
            rx="5"
            fill="#1e293b"
            stroke="#64748b"
            strokeWidth="1.3"
          />
          <text x="436" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
            Spring-Loaded Probe Head
          </text>

          {/* 4 Collinear spring probes */}
          {probeXs.map((px, idx) => {
            const isOuter = idx === 0 || idx === 3;
            const probeColor = isOuter ? currentStroke : voltageStroke;
            return (
              <g key={`probe-${idx}`}>
                {/* Probe shaft */}
                <line
                  x1={px}
                  y1="156"
                  x2={px}
                  y2="246"
                  stroke={probeColor}
                  strokeWidth="3"
                />
                {/* Tiny spring zigzag */}
                <path
                  d={`M ${px - 4} 174 L ${px + 4} 180 L ${px - 4} 186 L ${px + 4} 192 L ${px - 4} 198`}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                />
                {/* Tungsten tip touching wafer */}
                <polygon
                  points={`${px - 3},245 ${px + 3},245 ${px},255`}
                  fill="#e2e8f0"
                />
                {/* Probe number badge */}
                <text
                  x={px}
                  y="224"
                  textAnchor="middle"
                  fill={isOuter ? '#7dd3fc' : '#fde68a'}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {`P${idx + 1}`}
                </text>
              </g>
            );
          })}

          {/* Probe spacing dimension arrows (s) */}
          <g stroke="#94a3b8" strokeWidth="1.1">
            <line x1="368" y1="234" x2="412" y2="234" />
            <line x1="412" y1="234" x2="456" y2="234" />
            <line x1="456" y1="234" x2="500" y2="234" />
          </g>
          <text x="390" y="246" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            s
          </text>
          <text x="434" y="246" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            s
          </text>
          <text x="478" y="246" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            s
          </text>

          {/* Germanium Crystal Wafer */}
          <rect
            x="346"
            y="255"
            width="180"
            height="18"
            rx="2"
            fill="url(#geWaferGrad)"
            stroke="#94a3b8"
            strokeWidth="1.4"
          />
          {powerOn && (
            <rect
              x="347"
              y="256"
              width="178"
              height="16"
              rx="1.5"
              fill="#f97316"
              opacity={waferGlow}
            />
          )}
          <text x="436" y="268" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
            Ge Crystal (W = {setup.thicknessCm.toFixed(2)} cm)
          </text>

          {/* Insulating Mica Sheet */}
          <rect
            x="340"
            y="273"
            width="192"
            height="10"
            rx="1.5"
            fill="#1e3a5f"
            stroke="#60a5fa"
            strokeWidth="1"
          />
          <text x="436" y="298" textAnchor="middle" fill="#93c5fd" fontSize="10.5">
            Insulating Mica Base (Non-Conducting)
          </text>

          {/* Geometry summary chip inside chamber */}
          <text x="436" y="317" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            {`s = ${setup.probeSpacingCm.toFixed(2)} cm · G_7(W/s) = ${measurement.g7Factor.toFixed(3)}`}
          </text>

          {/* Thermometer / RTD sensor on right side of oven */}
          <g>
            <rect
              x="518"
              y="138"
              width="14"
              height="122"
              rx="7"
              fill="#020617"
              stroke="#94a3b8"
              strokeWidth="1.3"
            />
            <rect
              x="521.5"
              y={thermY}
              width="7"
              height={thermHeight}
              rx="3"
              fill={powerOn ? '#ef4444' : '#475569'}
            />
            <circle
              cx="525"
              cy="264"
              r="9"
              fill={powerOn ? '#ef4444' : '#475569'}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            <text x="525" y="130" textAnchor="middle" fill="#fca5a5" fontSize="10.5" fontWeight="600">
              RTD
            </text>
          </g>
        </g>

        {/* WIRING: Outer Probes 1 & 4 to Constant-Current Supply */}
        <path
          d="M 234 108 L 270 108 L 270 40 L 368 40 L 368 128"
          fill="none"
          stroke={currentStroke}
          strokeWidth="2.4"
        />
        <path
          d="M 234 162 L 260 162 L 260 28 L 500 28 L 500 128"
          fill="none"
          stroke={currentStroke}
          strokeWidth="2.4"
        />

        {/* WIRING: Inner Probes 2 & 3 to Digital Millivoltmeter */}
        <path
          d="M 412 128 L 412 52 L 600 52 L 600 108 L 626 108"
          fill="none"
          stroke={voltageStroke}
          strokeWidth="2.4"
        />
        <path
          d="M 456 128 L 456 64 L 590 64 L 590 162 L 626 162"
          fill="none"
          stroke={voltageStroke}
          strokeWidth="2.4"
        />

        {/* RIGHT UNIT: Digital Millivoltmeter (Inner Probes 2 & 3) */}
        <g>
          <rect
            x="626"
            y="46"
            width="210"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="731" y="69" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Digital Millivoltmeter
          </text>
          <text x="731" y="86" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Inner Probes 2 &amp; 3 (High-Z)
          </text>
          <rect
            x="646"
            y="98"
            width="170"
            height="46"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="731"
            y="128"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.voltageMv.toFixed(2)} mV` : 'OFF'}
          </text>
          <text x="731" y="175" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Zero probe-contact current
          </text>
          <circle cx="626" cy="108" r="5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1" />
          <circle cx="626" cy="162" r="5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
        </g>

        {/* BOTTOM-RIGHT: Live Derived Resistivity & Conductivity Readout */}
        <g>
          <rect
            x="626"
            y="224"
            width="210"
            height="146"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.4"
          />
          <text x="731" y="248" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
            Germanium Conduction
          </text>
          <text x="644" y="278" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            ρ(T):
          </text>
          <text
            x="818"
            y="278"
            textAnchor="end"
            fill={powerOn ? '#34d399' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.rhoOhmCm.toFixed(2)} Ω·cm` : '—'}
          </text>
          <text x="644" y="304" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            σ(T):
          </text>
          <text
            x="818"
            y="304"
            textAnchor="end"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.sigmaSPerCm.toFixed(4)} S/cm` : '—'}
          </text>
          <text x="644" y="330" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            ln(σ):
          </text>
          <text
            x="818"
            y="330"
            textAnchor="end"
            fill={powerOn ? '#f472b6' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? measurement.lnSigma.toFixed(3) : '—'}
          </text>
          <text x="644" y="354" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            1000/T:
          </text>
          <text
            x="818"
            y="354"
            textAnchor="end"
            fill={powerOn ? '#fb923c' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.invTemp1000.toFixed(3)} K⁻¹` : '—'}
          </text>
        </g>
      </svg>
    </div>
  );
};
