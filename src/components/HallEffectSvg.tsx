import React from 'react';
import { HALL_SLABS, HallLiveState } from '../utils/hallEffect';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface HallEffectSvgProps {
  live: HallLiveState;
}

export const HallEffectSvg: React.FC<HallEffectSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = HALL_SLABS[live.slabId];
  const wireI = live.powerOn ? '#38bdf8' : '#475569';
  const wireH = live.powerOn ? (live.hallVoltageMv < 0 ? '#f59e0b' : '#10b981') : '#475569';
  const vhText = live.powerOn
    ? `${live.hallVoltageMv >= 0 ? '+' : ''}${live.hallVoltageMv.toFixed(2)} mV`
    : '0.00 mV';

  const mobilePanel = (
    <MobileReadoutPanel
      title="HALL EFFECT BENCH READOUT"
      status={{
        text: live.powerOn ? `B = ${live.magneticFieldT.toFixed(2)} T · V_H = ${vhText}` : 'POWER OFF',
        tone: live.powerOn ? 'emerald' : 'slate',
      }}
      note={live.statusText}
      items={[
        { label: 'Field B', value: `${live.magneticFieldT.toFixed(2)} T`, tone: 'sky' },
        { label: 'Current I', value: `${live.probeCurrentMa.toFixed(1)} mA`, tone: 'amber' },
        { label: 'Thickness t', value: `${live.thicknessMm.toFixed(2)} mm`, tone: 'slate' },
        { label: 'Hall V_H', value: live.powerOn ? vhText : '—', tone: live.powerOn ? 'emerald' : 'slate' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Electromagnet Poles, Semiconductor Hall Slab, Constant Current Supply & Signed Hall Voltmeter"
      testIdPrefix="hall"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Hall effect apparatus showing electromagnet north and south poles producing transverse magnetic field B through a thin semiconductor slab carrying current I, with digital Hall millivoltmeter measuring transverse voltage V_H"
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
          HALL EFFECT APPARATUS ({spec.shortName.toUpperCase()}) · {live.powerOn ? `B = ${live.magneticFieldT.toFixed(2)} T` : 'POWER OFF'}
        </text>

        {/* Electromagnet N & S Poles */}
        <HighlightGroup partKey="electromagnet">
          {/* North Pole (top) */}
          <rect x="132" y="38" width="144" height="32" rx="5" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.6" />
          <text x="204" y="58" textAnchor="middle" fill="#fecaca" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            NORTH POLE (N)
          </text>

          {/* South Pole (bottom) */}
          <rect x="132" y="182" width="144" height="32" rx="5" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1.6" />
          <text x="204" y="202" textAnchor="middle" fill="#bfdbfe" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            SOUTH POLE (S)
          </text>

          {/* Vertical B-field arrows (N -> S) */}
          {[156, 188, 220, 252].map((bx) => (
            <g key={bx} opacity={live.powerOn ? 0.85 : 0.25}>
              <line x1={bx} y1="72" x2={bx} y2="176" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 3" />
              <polygon points={`${bx},180 ${bx - 3.5},172 ${bx + 3.5},172`} fill="#38bdf8" />
            </g>
          ))}
          <text x="122" y="102" textAnchor="end" fill="#7dd3fc" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            B = {live.magneticFieldT.toFixed(2)} T
          </text>
          <text x="122" y="114" textAnchor="end" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
            (Gaussmeter)
          </text>
        </HighlightGroup>

        {/* Semiconductor Slab between poles */}
        <HighlightGroup partKey="semiconductorSlab">
          <rect x="150" y="114" width="108" height="30" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="204" y="132" textAnchor="middle" fill="#fde68a" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            Slab (t=0.50mm)
          </text>
          {/* Current direction arrow along slab */}
          <line x1="112" y1="129" x2="150" y2="129" stroke={wireI} strokeWidth="2.2" />
          <line x1="258" y1="129" x2="296" y2="129" stroke={wireI} strokeWidth="2.2" />
          <polygon points="145,129 136,125 136,133" fill={wireI} />
          <text x="128" y="144" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            I →
          </text>
          {/* Transverse Hall contacts (top & bottom of slab) */}
          <circle cx="204" cy="114" r="3" fill={wireH} />
          <circle cx="204" cy="144" r="3" fill={wireH} />
        </HighlightGroup>

        {/* Constant Current Supply + Milliammeter (bottom-left) */}
        <HighlightGroup partKey="currentSupply">
          <line x1="66" y1="129" x2="112" y2="129" stroke={wireI} strokeWidth="1.8" />
          <line x1="66" y1="129" x2="66" y2="226" stroke={wireI} strokeWidth="1.8" />
          <line x1="296" y1="129" x2="296" y2="246" stroke={wireI} strokeWidth="1.8" />
          <line x1="176" y1="246" x2="296" y2="246" stroke={wireI} strokeWidth="1.8" />
          <rect x="26" y="226" width="150" height="40" rx="7" fill="#111827" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
          <text x="101" y="241" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            CONSTANT CURRENT (I)
          </text>
          <text x="101" y="257" textAnchor="middle" fill={live.powerOn ? '#f8fafc' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.probeCurrentMa.toFixed(1)} mA` : '0.0 mA'}
          </text>
        </HighlightGroup>

        {/* Signed Hall Millivoltmeter (right side of schematic) */}
        <HighlightGroup partKey="hallVoltmeter">
          <line x1="204" y1="114" x2="204" y2="96" stroke={wireH} strokeWidth="1.8" />
          <line x1="204" y1="96" x2="344" y2="96" stroke={wireH} strokeWidth="1.8" />
          <line x1="204" y1="144" x2="204" y2="162" stroke={wireH} strokeWidth="1.8" />
          <line x1="204" y1="162" x2="344" y2="162" stroke={wireH} strokeWidth="1.8" />

          <rect x="344" y="84" width="144" height="90" rx="8" fill="#111827" stroke={live.powerOn ? wireH : '#475569'} strokeWidth="1.7" />
          <text x="416" y="102" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            HALL VOLTMETER (V_H)
          </text>
          <rect x="356" y="110" width="120" height="32" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="416" y="131" textAnchor="middle" fill={live.powerOn ? wireH : '#64748b'} fontSize="13.5" fontFamily="monospace" fontWeight="700">
            {vhText}
          </text>
          <text x="416" y="162" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            {live.powerOn
              ? live.hallVoltageMv < 0
                ? 'Polarity: Negative (−)'
                : 'Polarity: Positive (+)'
              : 'High-Z Digital mV'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700" letterSpacing="0.8">
              HALL PROBE READOUT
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
              {live.powerOn ? 'FIELD & CURRENT ON' : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
              {live.powerOn ? `${spec.shortName} · t = 0.50 mm` : 'Switch ON supplies below'}
            </text>

            {[
              { k: 'Magnetic B:', v: `${live.magneticFieldT.toFixed(2)} T`, c: '#38bdf8' },
              { k: 'Probe I:', v: `${live.probeCurrentMa.toFixed(1)} mA`, c: '#fbbf24' },
              { k: 'Thickness t:', v: `${live.thicknessMm.toFixed(2)} mm`, c: '#cbd5e1' },
              { k: 'Hall V_H:', v: live.powerOn ? vhText : '—', c: live.hallVoltageMv < 0 ? '#fbbf24' : '#34d399' },
              { k: 'Sign of V_H:', v: live.powerOn ? (live.hallVoltageMv < 0 ? 'Negative (−)' : 'Positive (+)') : '—', c: '#a78bfa' },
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
