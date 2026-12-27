import React from 'react';
import { FET_DEVICES, FetLiveState } from '../utils/fetMosfet';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface FetMosfetSvgProps {
  live: FetLiveState;
}

export const FetMosfetSvg: React.FC<FetMosfetSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const device = FET_DEVICES[live.deviceId];
  const isJfet = device.kind === 'jfet';

  const badgeText = !live.powerOn
    ? 'POWER OFF'
    : !live.isValidInput
      ? 'INVALID BIAS'
      : `${live.region.toUpperCase()} · I_D = ${live.idMa.toFixed(2)} mA`;

  const badgeTone: 'slate' | 'rose' | 'emerald' | 'amber' = !live.powerOn
    ? 'slate'
    : !live.isValidInput
      ? 'rose'
      : live.region === 'Saturation'
        ? 'emerald'
        : live.region === 'Ohmic'
          ? 'amber'
          : 'slate';

  const mobilePanel = (
    <MobileReadoutPanel
      title={`${device.shortName.toUpperCase()} BIAS READOUT`}
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'Sweep Mode',
          value: live.mode === 'drain' ? 'Drain (I_D vs V_DS)' : 'Transfer (I_D vs V_GS)',
          tone: 'sky',
        },
        {
          label: 'Gate V_GS',
          value: live.isValidInput ? `${live.vgsV.toFixed(2)} V` : '—',
          tone: 'amber',
        },
        {
          label: 'Drain V_DS',
          value: live.isValidInput ? `${live.vdsV.toFixed(2)} V` : '—',
          tone: 'sky',
        },
        {
          label: 'Drain Current I_D',
          value: live.powerOn && live.isValidInput ? `${live.idMa.toFixed(2)} mA` : '—',
          tone: live.powerOn && live.idMa > 0 ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireGate = live.powerOn ? '#f59e0b' : '#475569';
  const wireDrain = live.powerOn ? (live.idMa > 0 ? '#10b981' : '#38bdf8') : '#475569';

  return (
    <ApparatusDiagramFrame
      title={`${device.shortName} Characteristics Circuit & Live Bias Meters`}
      testIdPrefix="fet"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="FET and MOSFET characteristics test circuit showing gate supply V_GG, V_GS voltmeter, transistor symbol, drain milliammeter I_D, drain voltmeter V_DS, and variable drain supply V_DD"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Title */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.6"
        >
          {isJfet ? 'N-CHANNEL JFET' : 'N-CHANNEL ENHANCEMENT MOSFET'} TEST CIRCUIT ·{' '}
          {live.powerOn ? live.region.toUpperCase() : 'POWER OFF'}
        </text>

        {/* Gate Bias Supply V_GG & V_GS Voltmeter */}
        <HighlightGroup partKey="gateSupply">
          {/* V_GG Variable Supply Box */}
          <rect
            x="22"
            y="108"
            width="66"
            height="64"
            rx="7"
            fill="#111827"
            stroke={wireGate}
            strokeWidth="1.6"
          />
          <text x="55" y="128" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="700">
            V_GG
          </text>
          <text x="55" y="142" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace">
            {isJfet ? '−5..0 V' : '0..+5 V'}
          </text>
          <text x="55" y="158" textAnchor="middle" fill="#fde68a" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.vgsV.toFixed(2)}V` : 'OFF'}
          </text>

          {/* Gate loop wires */}
          <polyline points="55,108 55,134" fill="none" stroke="none" />
          <polyline points="88,128 198,128" fill="none" stroke={wireGate} strokeWidth="1.8" />
          <polyline points="55,172 55,222 252,222" fill="none" stroke="#64748b" strokeWidth="1.8" />

          {/* V_GS Voltmeter in parallel */}
          <line x1="138" y1="128" x2="138" y2="152" stroke={wireGate} strokeWidth="1.4" />
          <circle cx="138" cy="174" r="22" fill="#0f172a" stroke={wireGate} strokeWidth="1.8" />
          <text x="138" y="171" textAnchor="middle" fill="#fbbf24" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            V_GS
          </text>
          <text x="138" y="184" textAnchor="middle" fill="#e2e8f0" fontSize="7.8" fontFamily="monospace">
            {live.powerOn ? `${live.vgsV.toFixed(1)}V` : '—'}
          </text>
          <line x1="138" y1="196" x2="138" y2="222" stroke="#64748b" strokeWidth="1.4" />
        </HighlightGroup>

        {/* Central FET / MOSFET Transistor Symbol */}
        <HighlightGroup partKey="fetDevice">
          <circle
            cx="248"
            cy="140"
            r="44"
            fill="#0f172a"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="2"
          />

          {isJfet ? (
            <>
              {/* N-Ch JFET Symbol: solid channel bar + gate arrow pointing IN */}
              <line x1="234" y1="112" x2="234" y2="168" stroke="#e2e8f0" strokeWidth="3" />
              <line x1="198" y1="128" x2="228" y2="128" stroke={wireGate} strokeWidth="2" />
              <polygon points="233,128 224,123 224,133" fill={wireGate} />
              {/* Drain & Source leads */}
              <polyline points="234,118 252,118 252,66" fill="none" stroke={wireDrain} strokeWidth="2" />
              <polyline points="234,162 252,162 252,222" fill="none" stroke="#94a3b8" strokeWidth="2" />
            </>
          ) : (
            <>
              {/* N-Ch Enhancement MOSFET Symbol: insulated gate plate + 3 broken channel bars */}
              <line x1="198" y1="128" x2="224" y2="128" stroke={wireGate} strokeWidth="2" />
              <line x1="224" y1="112" x2="224" y2="168" stroke="#fbbf24" strokeWidth="2.4" />
              {/* Broken channel segments */}
              <line x1="234" y1="112" x2="234" y2="125" stroke="#e2e8f0" strokeWidth="2.8" />
              <line x1="234" y1="133" x2="234" y2="147" stroke="#e2e8f0" strokeWidth="2.8" />
              <line x1="234" y1="155" x2="234" y2="168" stroke="#e2e8f0" strokeWidth="2.8" />
              {/* Substrate arrow pointing IN toward channel */}
              <line x1="238" y1="140" x2="252" y2="140" stroke="#94a3b8" strokeWidth="1.6" />
              <polygon points="235,140 243,136 243,144" fill="#38bdf8" />
              {/* Drain & Source leads */}
              <polyline points="234,118 252,118 252,66" fill="none" stroke={wireDrain} strokeWidth="2" />
              <polyline points="234,162 252,162 252,222" fill="none" stroke="#94a3b8" strokeWidth="2" />
              <line x1="252" y1="140" x2="252" y2="162" stroke="#94a3b8" strokeWidth="1.6" />
            </>
          )}

          {/* Terminal Labels G, D, S */}
          <text x="198" y="121" textAnchor="end" fill="#fbbf24" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            G
          </text>
          <text x="262" y="90" fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            D
          </text>
          <text x="262" y="196" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            S
          </text>
          <text x="206" y="198" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            {isJfet ? 'JFET' : 'MOSFET'}
          </text>

          {/* Ground symbol under Source */}
          <line x1="252" y1="222" x2="252" y2="236" stroke="#64748b" strokeWidth="2" />
          <line x1="239" y1="236" x2="265" y2="236" stroke="#64748b" strokeWidth="2" />
          <line x1="244" y1="241" x2="260" y2="241" stroke="#64748b" strokeWidth="1.6" />
          <text x="252" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
            GND (S)
          </text>
        </HighlightGroup>

        {/* Drain Milliammeter I_D (in series on top rail) */}
        <HighlightGroup partKey="drainAmmeter">
          <line x1="252" y1="66" x2="314" y2="66" stroke={wireDrain} strokeWidth="2" />
          <circle cx="338" cy="66" r="24" fill="#0f172a" stroke={wireDrain} strokeWidth="2" />
          <text x="338" y="63" textAnchor="middle" fill="#34d399" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            mA
          </text>
          <text x="338" y="76" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.idMa.toFixed(1)}` : '—'}
          </text>
          <text x="338" y="36" textAnchor="middle" fill="#34d399" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            I_D (mA)
          </text>
          <line x1="362" y1="66" x2="452" y2="66" stroke={wireDrain} strokeWidth="2" />
        </HighlightGroup>

        {/* Drain Voltmeter V_DS & Variable Drain Supply V_DD */}
        <HighlightGroup partKey="drainSupply">
          {/* V_DS Voltmeter across Drain-Source */}
          <line x1="338" y1="106" x2="338" y2="122" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="288" y1="66" x2="288" y2="106" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="288" y1="106" x2="338" y2="106" stroke="#38bdf8" strokeWidth="1.4" />
          <circle cx="338" cy="144" r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="338" y="141" textAnchor="middle" fill="#38bdf8" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            V_DS
          </text>
          <text x="338" y="154" textAnchor="middle" fill="#e2e8f0" fontSize="7.8" fontFamily="monospace">
            {live.powerOn ? `${live.vdsV.toFixed(1)}V` : '—'}
          </text>
          <line x1="338" y1="166" x2="338" y2="222" stroke="#64748b" strokeWidth="1.4" />

          {/* Variable V_DD Supply Box */}
          <line x1="452" y1="66" x2="452" y2="108" stroke={wireDrain} strokeWidth="2" />
          <rect
            x="418"
            y="108"
            width="68"
            height="68"
            rx="7"
            fill="#111827"
            stroke={wireDrain}
            strokeWidth="1.8"
          />
          <text x="452" y="128" textAnchor="middle" fill="#38bdf8" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            V_DD
          </text>
          <text x="452" y="142" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace">
            0..15 V
          </text>
          <text x="452" y="159" textAnchor="middle" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.vdsV.toFixed(1)}V` : 'OFF'}
          </text>
          <polyline points="452,176 452,222 252,222" fill="none" stroke="#64748b" strokeWidth="1.8" />
        </HighlightGroup>

        {/* Active Sweep Mode Indicator Pill (inside diagram bottom) */}
        <HighlightGroup partKey="sweepMode">
          <rect
            x="22"
            y="246"
            width="186"
            height="20"
            rx="5"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.1"
          />
          <text x="115" y="259" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            MODE: {live.mode === 'drain' ? 'DRAIN (I_D vs V_DS)' : 'TRANSFER (I_D vs V_GS)'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="518" y="20" width="264" height="244" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <rect
              x="534"
              y="34"
              width="232"
              height="44"
              rx="8"
              fill={
                !live.powerOn
                  ? '#1e293b'
                  : live.region === 'Saturation'
                    ? '#064e3b'
                    : live.region === 'Ohmic'
                      ? '#451a03'
                      : '#1e293b'
              }
              stroke={
                !live.powerOn
                  ? '#475569'
                  : live.region === 'Saturation'
                    ? '#10b981'
                    : live.region === 'Ohmic'
                      ? '#f59e0b'
                      : '#64748b'
              }
              strokeWidth="1.2"
            />
            <text
              x="650"
              y="53"
              textAnchor="middle"
              fill={
                !live.powerOn
                  ? '#cbd5e1'
                  : live.region === 'Saturation'
                    ? '#34d399'
                    : live.region === 'Ohmic'
                      ? '#fcd34d'
                      : '#e2e8f0'
              }
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">
              {live.powerOn ? `${device.shortName} · ${live.region} Region` : 'Switch DC Supplies ON to Bias'}
            </text>

            {[
              {
                k: 'Active Device:',
                v: device.shortName,
                c: '#e2e8f0',
              },
              {
                k: 'Sweep Mode:',
                v: live.mode === 'drain' ? 'Drain Curve' : 'Transfer Curve',
                c: '#7dd3fc',
              },
              {
                k: 'Gate Voltage V_GS:',
                v: live.isValidInput ? `${live.vgsV.toFixed(2)} V` : '—',
                c: '#fbbf24',
              },
              {
                k: 'Drain Voltage V_DS:',
                v: live.isValidInput ? `${live.vdsV.toFixed(2)} V` : '—',
                c: '#38bdf8',
              },
              {
                k: 'Drain Current I_D:',
                v: live.powerOn && live.isValidInput ? `${live.idMa.toFixed(2)} mA` : '—',
                c: '#34d399',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${idx * 30})`}>
                <text x="538" y="106" fill="#94a3b8" fontSize="10.2" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="762"
                  y="106"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="11.4"
                  fontFamily="monospace"
                  fontWeight="700"
                >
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
