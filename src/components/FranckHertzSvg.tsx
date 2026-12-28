import React from 'react';
import { FH_TUBES, FhLiveState } from '../utils/franckHertz';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface FranckHertzSvgProps {
  live: FhLiveState;
}

export const FranckHertzSvg: React.FC<FranckHertzSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = FH_TUBES[live.tubeId];
  const wireA = live.powerOn ? '#f59e0b' : '#475569';
  const wireI = live.powerOn ? '#38bdf8' : '#475569';
  const glowBands = live.powerOn
    ? Math.min(spec.peakCount, Math.max(0, Math.floor((live.acceleratingVoltageV - spec.contactPotentialV) / spec.acceptedExcitationV)))
    : 0;

  const badgeTone: 'slate' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'slate'
    : live.feature === 'peak'
      ? 'emerald'
      : live.feature === 'dip'
        ? 'amber'
        : 'sky';

  const mobilePanel = (
    <MobileReadoutPanel
      title="FRANCK-HERTZ READOUT"
      status={{
        text: live.powerOn ? `V = ${live.acceleratingVoltageV.toFixed(1)} V · ${live.trendLabel}` : 'POWER OFF',
        tone: badgeTone,
      }}
      note={live.statusText}
      items={[
        { label: 'Accel. V', value: `${live.acceleratingVoltageV.toFixed(1)} V`, tone: 'amber' },
        { label: 'Current I', value: live.powerOn ? `${live.collectorCurrentNa.toFixed(2)} nA` : '—', tone: live.powerOn ? 'emerald' : 'slate' },
        { label: 'Oven Temp', value: spec.ovenTempLabel, tone: 'sky' },
        { label: 'Retarding V_r', value: `${spec.retardingPotentialV.toFixed(1)} V`, tone: 'slate' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Franck-Hertz Tube Inside Oven, Accelerating Supply, Retarding Stage & Picoammeter"
      testIdPrefix="fh"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Franck-Hertz apparatus showing gas-filled tube inside heated oven with cathode, perforated accelerating grid, collector plate, variable accelerating DC supply, retarding potential, and digital picoammeter"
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
          FRANCK-HERTZ BENCH ({spec.shortName.toUpperCase()}) · {live.powerOn ? live.trendLabel.toUpperCase() : 'POWER OFF'}
        </text>

        {/* Heated Oven & Franck-Hertz Glass Tube */}
        <HighlightGroup partKey="fhTube">
          {/* Oven enclosure */}
          <rect x="34" y="42" width="296" height="122" rx="10" fill="#111827" stroke={live.powerOn ? '#ea580c' : '#475569'} strokeWidth="1.6" strokeDasharray="6 3" />
          <text x="182" y="56" textAnchor="middle" fill="#fdba74" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            TEMPERATURE-CONTROLLED OVEN ({spec.ovenTempLabel})
          </text>

          {/* Glass vacuum/gas tube */}
          <rect x="52" y="66" width="260" height="84" rx="34" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />

          {/* Luminous excitation bands inside drift space when inelastic collisions occur */}
          {Array.from({ length: glowBands }).map((_, idx) => {
            const gx = 104 + idx * (120 / Math.max(1, spec.peakCount));
            return (
              <rect
                key={`band-${idx}`}
                x={gx}
                y="76"
                width="10"
                height="64"
                rx="4"
                fill={spec.glowColor}
                fillOpacity="0.32"
              />
            );
          })}

          {/* Heated Cathode (K) */}
          <path d="M 80 94 Q 72 108 80 122" fill="none" stroke={live.powerOn ? '#fb923c' : '#64748b'} strokeWidth="3" strokeLinecap="round" />
          <line x1="88" y1="86" x2="88" y2="130" stroke="#e2e8f0" strokeWidth="2.4" />
          <text x="84" y="144" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="monospace" fontWeight="700">
            Cathode K
          </text>

          {/* Perforated Accelerating Grid (G) */}
          <line x1="234" y1="82" x2="234" y2="134" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="5 4" />
          <text x="234" y="144" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            Grid G
          </text>

          {/* Collector Plate (P) */}
          <rect x="278" y="86" width="6" height="44" rx="2" fill="#34d399" />
          <text x="282" y="144" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontFamily="monospace" fontWeight="700">
            Plate P
          </text>

          {/* Electron beam arrow */}
          {live.powerOn && (
            <g opacity="0.8">
              <line x1="94" y1="108" x2="270" y2="108" stroke={spec.glowColor} strokeWidth="1.5" strokeDasharray="4 3" />
              <polygon points="274,108 265,104 265,112" fill={spec.glowColor} />
            </g>
          )}
        </HighlightGroup>

        {/* Accelerating Voltage Supply V (bottom-left) */}
        <HighlightGroup partKey="accelSupply">
          <line x1="88" y1="130" x2="88" y2="206" stroke={wireA} strokeWidth="1.8" />
          <line x1="234" y1="134" x2="234" y2="206" stroke={wireA} strokeWidth="1.8" />
          <rect x="70" y="206" width="182" height="52" rx="8" fill="#111827" stroke={live.powerOn ? '#f59e0b' : '#475569'} strokeWidth="1.6" />
          <text x="161" y="222" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            ACCELERATING SUPPLY (V)
          </text>
          <text x="161" y="242" textAnchor="middle" fill={live.powerOn ? '#f8fafc' : '#64748b'} fontSize="13" fontFamily="monospace" fontWeight="700">
            V = {live.acceleratingVoltageV.toFixed(1)} V
          </text>
          <text x="80" y="253" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">(−) K</text>
          <text x="242" y="253" textAnchor="end" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace">(+) G</text>
        </HighlightGroup>

        {/* Retarding Stage V_r */}
        <HighlightGroup partKey="retardingStage">
          <line x1="234" y1="184" x2="296" y2="184" stroke="#a78bfa" strokeWidth="1.6" />
          <rect x="296" y="170" width="84" height="28" rx="5" fill="#111827" stroke="#a78bfa" strokeWidth="1.3" />
          <text x="338" y="182" textAnchor="middle" fill="#c4b5fd" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            Retarding V_r
          </text>
          <text x="338" y="193" textAnchor="middle" fill="#e2e8f0" fontSize="8.2" fontFamily="monospace">
            {spec.retardingPotentialV.toFixed(1)} V
          </text>
          <line x1="380" y1="184" x2="416" y2="184" stroke={wireI} strokeWidth="1.8" />
          <line x1="416" y1="158" x2="416" y2="184" stroke={wireI} strokeWidth="1.8" />
        </HighlightGroup>

        {/* Picoammeter / Collector Current Readout */}
        <HighlightGroup partKey="picoammeter">
          <line x1="284" y1="108" x2="352" y2="108" stroke={wireI} strokeWidth="1.8" />
          <rect x="352" y="76" width="142" height="82" rx="8" fill="#111827" stroke={live.powerOn ? '#10b981' : '#475569'} strokeWidth="1.7" />
          <text x="423" y="94" textAnchor="middle" fill="#94a3b8" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            PICOAMMETER (I_c)
          </text>
          <rect x="364" y="102" width="118" height="30" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="423" y="122" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="13.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.collectorCurrentNa.toFixed(2)} nA` : '0.00 nA'}
          </text>
          <text x="423" y="148" textAnchor="middle" fill={live.feature === 'peak' ? '#34d399' : live.feature === 'dip' ? '#fbbf24' : '#94a3b8'} fontSize="8" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? live.trendLabel : 'Standby'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700" letterSpacing="0.8">
              FRANCK-HERTZ READOUT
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
              {live.powerOn ? live.trendLabel.toUpperCase() : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
              {live.powerOn ? spec.shortName : 'Switch ON tube supply below'}
            </text>

            {[
              { k: 'Accel. Voltage:', v: `${live.acceleratingVoltageV.toFixed(1)} V`, c: '#fbbf24' },
              { k: 'Collector I_c:', v: live.powerOn ? `${live.collectorCurrentNa.toFixed(2)} nA` : '—', c: '#34d399' },
              { k: 'Retarding V_r:', v: `${spec.retardingPotentialV.toFixed(1)} V`, c: '#a78bfa' },
              { k: 'Oven Temp:', v: spec.ovenTempLabel, c: '#38bdf8' },
              { k: 'Meter State:', v: live.powerOn ? live.trendLabel : 'OFF', c: '#e2e8f0' },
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
