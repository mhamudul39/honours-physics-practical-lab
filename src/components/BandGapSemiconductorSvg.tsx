import React from 'react';
import {
  BG_DIODES,
  BG_TEMP_MAX_C,
  BG_TEMP_MIN_C,
  BandGapLiveState,
} from '../utils/bandGapSemiconductor';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface BandGapSemiconductorSvgProps {
  live: BandGapLiveState;
}

export const BandGapSemiconductorSvg: React.FC<BandGapSemiconductorSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = BG_DIODES[live.diodeId];
  const tempFrac = Math.max(
    0,
    Math.min(1, (live.tempC - BG_TEMP_MIN_C) / Math.max(1, BG_TEMP_MAX_C - BG_TEMP_MIN_C))
  );
  const oilGlow = live.powerOn ? (tempFrac > 0.6 ? '#ea580c' : '#d97706') : '#334155';
  const mercuryH = 22 + tempFrac * 68;
  const wireColor = live.powerOn ? '#38bdf8' : '#475569';
  const badgeText = !live.powerOn
    ? 'POWER OFF'
    : `T = ${live.tempK.toFixed(1)} K · I_s = ${live.currentUa.toFixed(2)} µA`;

  const mobilePanel = (
    <MobileReadoutPanel
      title="BAND GAP BENCH READOUT"
      status={{ text: badgeText, tone: live.powerOn ? 'emerald' : 'slate' }}
      note={live.statusText}
      items={[
        { label: 'Temp T', value: `${live.tempK.toFixed(2)} K (${live.tempC.toFixed(0)} °C)`, tone: 'amber' },
        { label: '1000 / T', value: `${live.invT1000.toFixed(4)} K⁻¹`, tone: 'sky' },
        { label: 'Current I_s', value: live.powerOn ? `${live.currentUa.toFixed(2)} µA` : '—', tone: live.powerOn ? 'emerald' : 'slate' },
        { label: 'ln(I_s)', value: live.powerOn && live.lnCurrent !== null ? live.lnCurrent.toFixed(4) : '—', tone: live.powerOn ? 'emerald' : 'slate' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Oil-Bath Oven, Reverse-Biased Germanium Diode, Thermometer & Microammeter"
      testIdPrefix="bg"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Band gap apparatus showing heated oil bath with immersed reverse-biased germanium diode, thermometer reading kelvin, DC reverse-bias supply, and digital microammeter"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.5"
        >
          SEMICONDUCTOR BAND GAP BENCH ({spec.shortName.toUpperCase()}) · {live.powerOn ? 'HEATING ON' : 'POWER OFF'}
        </text>

        {/* Heated Oil Bath / Electric Oven */}
        <HighlightGroup partKey="oilBath">
          {/* Bench base */}
          <rect x="24" y="246" width="462" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />
          {/* Heater plate */}
          <rect x="64" y="226" width="166" height="20" rx="4" fill="#1e293b" stroke={oilGlow} strokeWidth="1.6" />
          <text x="147" y="239" textAnchor="middle" fill={live.powerOn ? '#fdba74' : '#94a3b8'} fontSize="8.5" fontFamily="monospace" fontWeight="700">
            ELECTRIC HEATER ({live.powerOn ? 'ON' : 'OFF'})
          </text>
          {/* Oil beaker */}
          <rect x="74" y="96" width="146" height="130" rx="8" fill="#0f172a" stroke="#64748b" strokeWidth="1.8" />
          {/* Warm oil fill */}
          <rect
            x="78"
            y="120"
            width="138"
            height="102"
            rx="5"
            fill={live.powerOn ? '#92400e' : '#1e293b'}
            fillOpacity={live.powerOn ? 0.35 + tempFrac * 0.35 : 0.45}
          />
          <line x1="78" y1="120" x2="216" y2="120" stroke={oilGlow} strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="147" y="213" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="600">
            Silicone Oil Bath
          </text>
        </HighlightGroup>

        {/* Thermometer Probe inside oil bath */}
        <HighlightGroup partKey="thermometer">
          <rect x="98" y="60" width="12" height="126" rx="6" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
          <circle cx="104" cy="186" r="9" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.2" />
          <rect
            x="101.5"
            y={180 - mercuryH}
            width="5"
            height={mercuryH}
            rx="2"
            fill="#ef4444"
          />
          <text x="104" y="43" textAnchor="middle" fill="#fca5a5" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            Thermometer
          </text>
          <text x="104" y="55" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            {live.tempC.toFixed(0)}°C / {live.tempK.toFixed(1)}K
          </text>
        </HighlightGroup>

        {/* Reverse-Biased Germanium Diode in protective tube */}
        <HighlightGroup partKey="geDiode">
          {/* Glass test tube around diode */}
          <rect x="150" y="92" width="44" height="106" rx="14" fill="#111827" fillOpacity="0.65" stroke="#94a3b8" strokeWidth="1.2" />
          {/* Diode leads up out of bath */}
          <line x1="164" y1="62" x2="164" y2="136" stroke={wireColor} strokeWidth="1.8" />
          <line x1="180" y1="62" x2="180" y2="172" stroke={wireColor} strokeWidth="1.8" />
          <line x1="164" y1="136" x2="172" y2="136" stroke={wireColor} strokeWidth="1.8" />
          <line x1="172" y1="164" x2="172" y2="172" stroke={wireColor} strokeWidth="1.8" />
          <line x1="172" y1="172" x2="180" y2="172" stroke={wireColor} strokeWidth="1.8" />
          {/* Diode symbol (pointing UP: cathode top connected to +V_R -> reverse bias) */}
          <line x1="162" y1="142" x2="182" y2="142" stroke="#38bdf8" strokeWidth="2.4" />
          <polygon points="172,142 162,162 182,162" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.8" />
          <text x="198" y="148" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            n (−)
          </text>
          <text x="198" y="164" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="700">
            p (+)
          </text>
          <text x="172" y="84" textAnchor="middle" fill="#e2e8f0" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            Ge Diode
          </text>
        </HighlightGroup>

        {/* External circuit wires to DC supply & Microammeter */}
        <line x1="164" y1="62" x2="296" y2="62" stroke={wireColor} strokeWidth="2" />
        <line x1="180" y1="62" x2="180" y2="48" stroke={wireColor} strokeWidth="2" />
        <line x1="180" y1="48" x2="438" y2="48" stroke={wireColor} strokeWidth="2" />
        <line x1="438" y1="48" x2="438" y2="186" stroke={wireColor} strokeWidth="2" />
        <line x1="366" y1="186" x2="438" y2="186" stroke={wireColor} strokeWidth="2" />
        <line x1="296" y1="62" x2="296" y2="92" stroke={wireColor} strokeWidth="2" />
        <line x1="296" y1="150" x2="296" y2="186" stroke={wireColor} strokeWidth="2" />
        <line x1="296" y1="186" x2="310" y2="186" stroke={wireColor} strokeWidth="2" />

        {/* Digital Microammeter */}
        <HighlightGroup partKey="microammeter">
          <rect x="256" y="92" width="124" height="58" rx="8" fill="#111827" stroke={live.powerOn ? '#10b981' : '#475569'} strokeWidth="1.6" />
          <text x="318" y="108" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace" fontWeight="700">
            MICROAMMETER (µA)
          </text>
          <rect x="266" y="114" width="104" height="28" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="318" y="133" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="13" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.currentUa.toFixed(2)} µA` : '0.00 µA'}
          </text>
        </HighlightGroup>

        {/* Reverse-Bias DC Power Supply */}
        <HighlightGroup partKey="biasSupply">
          <rect x="304" y="166" width="112" height="54" rx="8" fill="#111827" stroke={live.powerOn ? '#f59e0b' : '#475569'} strokeWidth="1.6" />
          <text x="360" y="182" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            REVERSE DC SUPPLY
          </text>
          <text x="360" y="199" textAnchor="middle" fill={live.powerOn ? '#f8fafc' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            V_R = {live.reverseBiasV.toFixed(1)} V
          </text>
          <text x="316" y="213" fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="700">
            (+) to n
          </text>
          <text x="404" y="213" textAnchor="end" fill="#94a3b8" fontSize="8" fontFamily="monospace" fontWeight="700">
            (−) to p
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700" letterSpacing="0.8">
              BAND GAP READOUT
            </text>
            <rect
              x="540"
              y="52"
              width="226"
              height="42"
              rx="6"
              fill={live.powerOn ? '#052e16' : '#1e1b2e'}
              stroke={live.powerOn ? '#10b981' : '#f43f5e'}
              strokeWidth="1.3"
            />
            <text x="653" y="70" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#fda4af'} fontSize="11" fontFamily="monospace" fontWeight="700">
              {live.powerOn ? 'HEATER & BIAS ON' : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
              {live.powerOn ? `Reverse Bias V_R = ${live.reverseBiasV.toFixed(1)} V` : 'Switch ON supply below'}
            </text>

            {[
              { k: 'Temperature T:', v: `${live.tempK.toFixed(2)} K`, c: '#fbbf24' },
              { k: 'Bath (°C):', v: `${live.tempC.toFixed(1)} °C`, c: '#cbd5e1' },
              { k: '1000 / T:', v: `${live.invT1000.toFixed(4)} K⁻¹`, c: '#38bdf8' },
              { k: 'Current I_s:', v: live.powerOn ? `${live.currentUa.toFixed(2)} µA` : '—', c: '#34d399' },
              { k: 'ln(I_s):', v: live.powerOn && live.lnCurrent !== null ? live.lnCurrent.toFixed(4) : '—', c: '#a78bfa' },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="544" y="0" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="762" y="0" textAnchor="end" fill={row.c} fontSize="11" fontFamily="monospace" fontWeight="700">
                  {row.v}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
