import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type { BarPairSpec, PhaseSampleSpec } from '../utils/heatFlowPhase';

interface HeatFlowSvgProps {
  powerOn: boolean;
  barPair: BarPairSpec;
  heaterPowerW: number;
  selectedPosCm: number;
  barTempC: number;
  phaseSample: PhaseSampleSpec;
  timeSec: number;
  curveTempC: number;
  phaseState: 'solid' | 'melting-plateau' | 'liquid';
}

export const HeatFlowSvg: React.FC<HeatFlowSvgProps> = ({
  powerOn,
  barPair,
  heaterPowerW,
  selectedPosCm,
  barTempC,
  phaseSample,
  timeSec,
  curveTempC,
  phaseState,
}) => {
  // Composite bar visual coordinates: x = 186 to 506 (320 px = 20 cm -> 16 px/cm)
  const barX0 = 186;
  const pxPerCm = 16;
  const probeX = barX0 + selectedPosCm * pxPerCm;

  const phaseBadge = !powerOn
    ? 'HEATER OFF'
    : phaseState === 'melting-plateau'
      ? 'MELTING PLATEAU'
      : phaseState === 'liquid'
        ? 'LIQUID HEATING'
        : 'SOLID HEATING';

  const phaseColor = !powerOn
    ? '#64748b'
    : phaseState === 'melting-plateau'
      ? '#34d399'
      : phaseState === 'liquid'
        ? '#f97316'
        : '#38bdf8';

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#070c18] p-2 sm:p-4 overflow-hidden">
      <svg
        viewBox="0 0 920 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Thermal analysis apparatus diagram showing Part A composite metal bar with heater, wattmeter, six thermocouples, and cooling jacket, alongside Part B melting-curve sample tube and thermometer"
      >
        <defs>
          <pattern id="hf-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.45" />
          </pattern>
          <linearGradient id="cu-rod" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="al-rod" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="920" height="420" fill="#070c18" rx="10" />
        <rect x="0" y="0" width="920" height="420" fill="url(#hf-grid)" rx="10" />

        {/* Outer Safety Border */}
        <rect
          x="16"
          y="16"
          width="888"
          height="388"
          rx="14"
          fill="none"
          stroke={powerOn ? '#f97316' : '#334155'}
          strokeWidth="1.6"
          strokeDasharray="8 6"
        />
        <text
          x="34"
          y="39"
          fill={powerOn ? '#fb923c' : '#94a3b8'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {powerOn
            ? 'CAUTION: HOT SURFACES ACTIVE (70–120 °C) · WEAR THERMAL GLOVES · COOLING WATER FLOWING'
            : 'THERMAL CONDUCTION & PHASE ANALYSIS BENCH · HEATERS OFF (SAFE TO HANDLE)'}
        </text>
        <circle cx="880" cy="34" r="6" fill={powerOn ? '#f97316' : '#475569'} />

        {/* PART A BOX: Composite Bar Conduction */}
        <rect
          x="32"
          y="58"
          width="572"
          height="324"
          rx="12"
          fill="#0d1424"
          stroke="#1e293b"
          strokeWidth="1.5"
        />
        <text x="50" y="84" fill="#f8fafc" fontSize="14" fontWeight="bold">
          Part A · Composite Bar Fourier Conduction ({barPair.shortName})
        </text>
        <text x="50" y="102" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
          Series Rods (L₁ = 10 cm, L₂ = 10 cm, d = 2.50 cm) · Steady-State Heat Flow H
        </text>

        {/* 1. Electric Heater & Wattmeter */}
        <HighlightGroup partKey="heaterUnit">
          <g>
            <rect
              x="48"
              y="148"
              width="136"
              height="104"
              rx="8"
              fill="#0f172a"
              stroke={powerOn ? '#f97316' : '#475569'}
              strokeWidth="2"
            />
            <text x="116" y="172" textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontWeight="bold">
              Heater Block
            </text>
            <rect x="64" y="182" width="104" height="32" rx="5" fill="#070c18" stroke="#334155" strokeWidth="1" />
            <text
              x="116"
              y="203"
              textAnchor="middle"
              fill={powerOn ? '#fb923c' : '#64748b'}
              fontSize="13"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? `${heaterPowerW.toFixed(1)} W` : '0.0 W'}
            </text>
            <text x="116" y="236" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              Digital Wattmeter
            </text>
          </g>
        </HighlightGroup>

        {/* 2. Composite Bar + 6 Thermocouples + Cooling Jacket */}
        <HighlightGroup partKey="compositeBar">
          <g>
            {/* Insulation outline around composite bar */}
            <rect
              x={barX0 - 4}
              y="164"
              width="328"
              height="72"
              rx="6"
              fill="none"
              stroke="#475569"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            {/* Rod 1 (0–10 cm) */}
            <rect
              x={barX0}
              y="176"
              width="160"
              height="48"
              fill={barPair.id === 'cu-al' ? 'url(#cu-rod)' : 'url(#al-rod)'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Rod 2 (10–20 cm) */}
            <rect
              x={barX0 + 160}
              y="176"
              width="160"
              height="48"
              fill={barPair.id === 'cu-al' ? 'url(#al-rod)' : 'url(#cu-rod)'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Interface seam at x = 10 cm */}
            <line x1={barX0 + 160} y1="172" x2={barX0 + 160} y2="228" stroke="#f8fafc" strokeWidth="2" />

            {/* Rod labels */}
            <text x={barX0 + 80} y="204" textAnchor="middle" fill="#070c18" fontSize="11.5" fontWeight="bold">
              Rod 1: {barPair.knownMetal.split(' ')[0]}
            </text>
            <text x={barX0 + 240} y="204" textAnchor="middle" fill="#070c18" fontSize="11.5" fontWeight="bold">
              Rod 2: {barPair.unknownMetal.split(' ')[0]}
            </text>

            {/* 6 Thermocouple probes */}
            {barPair.thermocouplePositionsCm.map((pos, i) => {
              const tx = barX0 + pos * pxPerCm;
              const isSelected = Math.abs(pos - selectedPosCm) < 0.1;
              return (
                <g key={pos}>
                  <line
                    x1={tx}
                    y1="142"
                    x2={tx}
                    y2="176"
                    stroke={isSelected ? '#34d399' : '#94a3b8'}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <circle
                    cx={tx}
                    cy="176"
                    r={isSelected ? 5.5 : 3.5}
                    fill={isSelected ? '#34d399' : '#fbbf24'}
                    stroke="#070c18"
                    strokeWidth="1.2"
                  />
                  <text
                    x={tx}
                    y="134"
                    textAnchor="middle"
                    fill={isSelected ? '#34d399' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    T{i + 1}
                  </text>
                </g>
              );
            })}

            {/* Active Probe Callout */}
            <rect x={barX0 + 20} y="264" width="280" height="58" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.2" />
            <text x={barX0 + 34} y="286" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Selected Probe (x = {selectedPosCm} cm):
            </text>
            <text
              x={barX0 + 286}
              y="286"
              textAnchor="end"
              fill={powerOn ? '#34d399' : '#64748b'}
              fontSize="13"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {powerOn ? `${barTempC.toFixed(2)} °C` : 'OFF'}
            </text>
            <text x={barX0 + 160} y="309" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
              {selectedPosCm < 10 ? `Rod 1 (${barPair.knownMetal})` : `Rod 2 (${barPair.unknownMetal})`} · Junction at x = 10 cm
            </text>

            {/* Cooling Water Jacket at Cold End */}
            <rect
              x="510"
              y="148"
              width="78"
              height="104"
              rx="8"
              fill="#0c4a6e"
              fillOpacity="0.4"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            <text x="549" y="182" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">
              Cooling
            </text>
            <text x="549" y="198" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">
              Water
            </text>
            <text x="549" y="216" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              ≈ 22 °C
            </text>

            {/* Heat Flow Direction Arrow */}
            <line x1={barX0 + 30} y1="248" x2={barX0 + 290} y2="248" stroke={powerOn ? '#fb923c' : '#334155'} strokeWidth="2" />
            <text x={barX0 + 160} y="244" textAnchor="middle" fill={powerOn ? '#fb923c' : '#64748b'} fontSize="10.5" fontFamily="monospace" fontWeight="bold">
              Heat Current H → → →
            </text>

            {/* Selected probe marker triangle */}
            <polygon
              points={`${probeX},167 ${probeX - 4},159 ${probeX + 4},159`}
              fill="#34d399"
            />
          </g>
        </HighlightGroup>

        {/* PART B BOX: Phase Transition Thermal Analysis */}
        <HighlightGroup partKey="phaseCell">
          <g>
            <rect
              x="622"
              y="58"
              width="266"
              height="324"
              rx="12"
              fill="#0d1424"
              stroke={powerOn ? phaseColor : '#334155'}
              strokeWidth="2"
            />
            <text x="755" y="84" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="bold">
              Part B · Phase Transition Cell
            </text>
            <text x="755" y="102" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              {phaseSample.shortName} Heating Curve
            </text>

            {/* Heating Crucible & Sample Tube */}
            <rect x="712" y="122" width="86" height="96" rx="10" fill="#070c18" stroke="#64748b" strokeWidth="1.6" />
            {/* Sample fill color changes with phase */}
            <rect
              x="718"
              y="156"
              width="74"
              height="56"
              rx="6"
              fill={
                phaseState === 'liquid'
                  ? '#f97316'
                  : phaseState === 'melting-plateau'
                    ? '#34d399'
                    : '#38bdf8'
              }
              fillOpacity="0.38"
            />
            {/* Thermometer stem */}
            <line x1="755" y1="110" x2="755" y2="188" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="755" cy="190" r="6" fill="#ef4444" />
            {/* Heater coil underneath */}
            <rect
              x="706"
              y="222"
              width="98"
              height="14"
              rx="4"
              fill={powerOn ? '#ea580c' : '#1e293b'}
              stroke="#fb923c"
              strokeWidth="1"
            />

            {/* Digital Readout Box */}
            <rect x="640" y="250" width="230" height="118" rx="8" fill="#070c18" stroke="#1e293b" strokeWidth="1.2" />

            <text x="654" y="274" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Elapsed Time t:
            </text>
            <text x="856" y="274" textAnchor="end" fill={powerOn ? '#fbbf24' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="bold">
              {powerOn ? `${timeSec} s` : '---'}
            </text>

            <text x="654" y="302" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              Sample Temp T:
            </text>
            <text x="856" y="302" textAnchor="end" fill={powerOn ? '#38bdf8' : '#64748b'} fontSize="13" fontFamily="monospace" fontWeight="bold">
              {powerOn ? `${curveTempC.toFixed(2)} °C` : '---'}
            </text>

            <line x1="654" y1="318" x2="856" y2="318" stroke="#1e293b" strokeWidth="1" />

            <text x="755" y="344" textAnchor="middle" fill={phaseColor} fontSize="11.5" fontFamily="monospace" fontWeight="bold">
              {phaseBadge}
            </text>
            <text x="755" y="361" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="monospace">
              Record every 30 s across plateau
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </div>
  );
};
