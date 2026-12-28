import React from 'react';
import {
  SB_AMBIENT_TEMP_K,
  SB_EMITTERS,
  SbLiveState,
} from '../utils/stefanBoltzmann';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface StefanBoltzmannSvgProps {
  live: SbLiveState;
}

export const StefanBoltzmannSvg: React.FC<StefanBoltzmannSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = SB_EMITTERS[live.emitterId];
  const wireHot = live.powerOn ? '#f59e0b' : '#475569';
  const wireMeter = live.powerOn ? '#38bdf8' : '#475569';
  const glowIntensity = live.powerOn
    ? Math.min(1, Math.max(0.25, (live.temperatureK - 900) / 1300))
    : 0;

  const mobilePanel = (
    <MobileReadoutPanel
      title="STEFAN-BOLTZMANN READOUT"
      status={{
        text: live.powerOn ? `T = ${live.temperatureK} K · ${live.glowLabel}` : 'POWER OFF',
        tone: live.powerOn ? 'amber' : 'slate',
      }}
      note={live.statusText}
      items={[
        { label: 'Temp T', value: live.powerOn ? `${live.temperatureK} K` : '300 K', tone: live.powerOn ? 'amber' : 'slate' },
        { label: 'Voltage V', value: live.powerOn ? `${live.voltageV.toFixed(2)} V` : '—', tone: live.powerOn ? 'sky' : 'slate' },
        { label: 'Current I', value: live.powerOn ? `${live.currentA.toFixed(3)} A` : '—', tone: live.powerOn ? 'sky' : 'slate' },
        { label: 'Power P', value: live.powerOn ? `${live.powerW.toFixed(3)} W` : '—', tone: live.powerOn ? 'emerald' : 'slate' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Evacuated Blackbody Chamber, Glowing Emitter, Optical Pyrometer, Voltmeter & Ammeter"
      testIdPrefix="sb"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Stefan-Boltzmann law apparatus showing evacuated radiation chamber with glowing thermal emitter, optical pyrometer measuring absolute temperature T in kelvin, DC heater supply, voltmeter, and ammeter"
      >
        <defs>
          <radialGradient id="sb-emitter-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={live.glowColor} stopOpacity={0.85 * glowIntensity} />
            <stop offset="55%" stopColor={live.glowColor} stopOpacity={0.32 * glowIntensity} />
            <stop offset="100%" stopColor="#0b1120" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.5"
        >
          STEFAN-BOLTZMANN BENCH ({spec.shortName.toUpperCase()}) · {live.powerOn ? `${live.temperatureK} K` : 'POWER OFF'}
        </text>

        {/* Evacuated Blackbody Radiation Chamber */}
        <HighlightGroup partKey="radiationChamber">
          {/* Outer blackened enclosure */}
          <rect x="138" y="42" width="212" height="142" rx="14" fill="#060c1a" stroke="#64748b" strokeWidth="2.2" />
          <rect x="148" y="52" width="192" height="122" rx="10" fill="#020617" stroke="#334155" strokeWidth="1.2" strokeDasharray="5 3" />
          <text x="244" y="65" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            EVACUATED CHAMBER (T₀ = {SB_AMBIENT_TEMP_K} K)
          </text>

          {/* Radiant halo when ON */}
          {live.powerOn && (
            <circle cx="244" cy="116" r="48" fill="url(#sb-emitter-glow)" />
          )}

          {/* Support leads */}
          <line x1="176" y1="116" x2="212" y2="116" stroke={wireHot} strokeWidth="2.2" />
          <line x1="276" y1="116" x2="312" y2="116" stroke={wireHot} strokeWidth="2.2" />

          {/* Glowing Emitter: Disc or Filament coil */}
          {live.emitterId === 'emitter-a' ? (
            <circle
              cx="244"
              cy="116"
              r="22"
              fill={live.powerOn ? live.glowColor : '#1e293b'}
              stroke={live.powerOn ? '#fef3c7' : '#64748b'}
              strokeWidth="2"
              data-testid="sb-emitter-core"
            />
          ) : (
            <path
              d="M 212 116 L 220 100 L 228 132 L 236 100 L 244 132 L 252 100 L 260 132 L 268 100 L 276 116"
              fill="none"
              stroke={live.powerOn ? live.glowColor : '#64748b'}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              data-testid="sb-emitter-core"
            />
          )}

          {/* Outward radiation rays when ON */}
          {live.powerOn &&
            [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 244 + Math.cos(rad) * 28;
              const y1 = 116 + Math.sin(rad) * 28;
              const x2 = 244 + Math.cos(rad) * 40;
              const y2 = 116 + Math.sin(rad) * 40;
              return (
                <line
                  key={`ray-${deg}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={live.glowColor}
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                  opacity="0.75"
                />
              );
            })}

          <text x="244" y="166" textAnchor="middle" fill={live.powerOn ? '#fde68a' : '#94a3b8'} fontSize="8" fontFamily="monospace" fontWeight="700">
            A = {spec.areaCm2.toFixed(2)} cm² · ε = {spec.emissivity.toFixed(2)}
          </text>
        </HighlightGroup>

        {/* Left: Optical Pyrometer */}
        <HighlightGroup partKey="pyrometer">
          <line x1="126" y1="116" x2="148" y2="116" stroke={live.powerOn ? live.glowColor : '#475569'} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="18" y="76" width="108" height="80" rx="8" fill="#111827" stroke={live.powerOn ? '#f59e0b' : '#475569'} strokeWidth="1.6" />
          <text x="72" y="93" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="700">
            OPTICAL PYROMETER
          </text>
          <rect x="28" y="101" width="88" height="24" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="72" y="117" textAnchor="middle" fill={live.powerOn ? '#fde68a' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.temperatureK} K` : '300 K'}
          </text>
          <text x="72" y="143" textAnchor="middle" fill={live.powerOn ? '#fdba74' : '#64748b'} fontSize="7.6" fontFamily="monospace">
            {live.powerOn ? live.glowLabel : 'Ambient'}
          </text>
        </HighlightGroup>

        {/* Right: Digital Voltmeter & Ammeter */}
        <HighlightGroup partKey="viMeters">
          <line x1="350" y1="96" x2="372" y2="96" stroke={wireMeter} strokeWidth="1.8" />
          <line x1="350" y1="146" x2="372" y2="146" stroke={wireMeter} strokeWidth="1.8" />

          {/* Voltmeter */}
          <rect x="372" y="64" width="124" height="54" rx="8" fill="#111827" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
          <text x="434" y="79" textAnchor="middle" fill="#7dd3fc" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            VOLTMETER (V)
          </text>
          <rect x="384" y="86" width="100" height="22" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="434" y="101" textAnchor="middle" fill={live.powerOn ? '#38bdf8' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.voltageV.toFixed(2)} V` : '0.00 V'}
          </text>

          {/* Ammeter */}
          <rect x="372" y="126" width="124" height="54" rx="8" fill="#111827" stroke={live.powerOn ? '#10b981' : '#475569'} strokeWidth="1.5" />
          <text x="434" y="141" textAnchor="middle" fill="#6ee7b7" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            AMMETER (I)
          </text>
          <rect x="384" y="148" width="100" height="22" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="434" y="163" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.currentA.toFixed(3)} A` : '0.000 A'}
          </text>
        </HighlightGroup>

        {/* Bottom: Variable DC Heater Supply & Power Balance Strip */}
        <HighlightGroup partKey="heaterSupply">
          <line x1="176" y1="184" x2="176" y2="212" stroke={wireHot} strokeWidth="1.8" />
          <line x1="312" y1="184" x2="312" y2="212" stroke={wireHot} strokeWidth="1.8" />
          <rect x="52" y="212" width="406" height="50" rx="8" fill="#111827" stroke={live.powerOn ? '#f59e0b' : '#475569'} strokeWidth="1.5" />
          <text x="255" y="229" textAnchor="middle" fill="#fbbf24" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            VARIABLE DC HEATER SUPPLY · STEADY-STATE RADIATED POWER P = V · I
          </text>
          <text x="255" y="249" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
            {live.powerOn
              ? `P = ${live.powerW.toFixed(3)} W   |   log₁₀(T) = ${live.log10T.toFixed(4)}   |   log₁₀(P) = ${live.log10P.toFixed(4)}`
              : 'SUPPLY OFF — Switch Power ON below to heat radiator'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10.8" fontFamily="monospace" fontWeight="700" letterSpacing="0.6">
              STEFAN-BOLTZMANN READOUT
            </text>
            <rect
              x="540"
              y="52"
              width="226"
              height="42"
              rx="6"
              fill={live.powerOn ? '#1c1917' : '#1e1b2e'}
              stroke={live.powerOn ? '#f59e0b' : '#f43f5e'}
              strokeWidth="1.3"
            />
            <text x="653" y="70" textAnchor="middle" fill={live.powerOn ? '#fde68a' : '#fda4af'} fontSize="11" fontFamily="monospace" fontWeight="700">
              {live.powerOn ? live.glowLabel.toUpperCase() : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
              {live.powerOn ? spec.shortName : 'Switch ON DC heater below'}
            </text>

            {[
              { k: 'Temperature T:', v: live.powerOn ? `${live.temperatureK} K` : '300 K', c: '#fbbf24' },
              { k: 'Voltage V:', v: live.powerOn ? `${live.voltageV.toFixed(2)} V` : '—', c: '#38bdf8' },
              { k: 'Current I:', v: live.powerOn ? `${live.currentA.toFixed(3)} A` : '—', c: '#7dd3fc' },
              { k: 'Power P = V·I:', v: live.powerOn ? `${live.powerW.toFixed(3)} W` : '—', c: '#34d399' },
              { k: 'log₁₀(P):', v: live.powerOn ? `${live.log10P.toFixed(4)}` : '—', c: '#fde68a' },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="544" y="0" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="762" y="0" textAnchor="end" fill={row.c} fontSize="10.8" fontFamily="monospace" fontWeight="700">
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
