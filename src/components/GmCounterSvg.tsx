import React from 'react';
import { GM_TUBES, GmLiveState } from '../utils/gmCounterPlateau';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface GmCounterSvgProps {
  live: GmLiveState;
  meanBgRateCpm: number | null;
}

export const GmCounterSvg: React.FC<GmCounterSvgProps> = ({ live, meanBgRateCpm }) => {
  const isPhone = useIsPhone();
  const tube = GM_TUBES[live.tubeId];
  const activeCounting = live.hvOn && live.counts > 0;

  const badgeText = !live.hvOn
    ? 'EHT POWER OFF'
    : !live.isValidInput
      ? 'OUT OF RANGE'
      : live.counts === 0
        ? 'ZERO COUNTS (BELOW THRESHOLD)'
        : `${live.sourceIn ? 'SOURCE IN' : 'BACKGROUND'} · ${live.totalRateCpm.toFixed(1)} cpm`;

  const badgeTone: 'slate' | 'rose' | 'emerald' | 'amber' = !live.hvOn
    ? 'slate'
    : !live.isValidInput
      ? 'rose'
      : live.region === 'Continuous Discharge'
        ? 'rose'
        : live.counts > 0
          ? 'emerald'
          : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="G-M COUNTER & SCALER READOUT"
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'Applied EHT',
          value: live.hvOn ? `${live.voltageV} V` : 'OFF',
          tone: live.hvOn ? 'amber' : 'slate',
        },
        {
          label: 'Source State',
          value: live.sourceIn ? 'Source IN' : 'Source OUT (Bg)',
          tone: live.sourceIn ? 'emerald' : 'sky',
        },
        {
          label: `Counts (${live.gateTimeS}s)`,
          value: live.hvOn ? `${live.counts}` : '—',
          tone: activeCounting ? 'emerald' : 'slate',
        },
        {
          label: 'Total Rate',
          value: live.hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '—',
          tone: activeCounting ? 'sky' : 'slate',
        },
      ]}
    />
  );

  const wireHv = live.hvOn ? '#f59e0b' : '#475569';
  const wireSig = activeCounting ? '#10b981' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="Geiger–Müller Tube, EHT Supply & Digital Scaler Bench"
      testIdPrefix="gm"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Geiger-Muller counter apparatus diagram showing shielded stand, cylindrical G-M tube with central anode wire and mica window, radioactive source shelf, EHT high voltage supply, and digital scaler counter with stopwatch"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header Title */}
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
          GEIGER–MÜLLER COUNTER BENCH · {live.hvOn ? `EHT ${live.voltageV} V` : 'EHT OFF'}
        </text>

        {/* Shielded Stand & Geometry Frame */}
        <HighlightGroup partKey="shieldStand">
          {/* Outer lead-lined vertical chamber frame */}
          <rect
            x="30"
            y="42"
            width="168"
            height="206"
            rx="8"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="2"
          />
          <text x="38" y="56" textAnchor="start" fill="#94a3b8" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            SHIELDED STAND
          </text>
          {/* Shelf brackets */}
          <line x1="42" y1="218" x2="186" y2="218" stroke="#64748b" strokeWidth="2.4" />
          <text x="114" y="236" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
            Fixed Source Shelf
          </text>
        </HighlightGroup>

        {/* G-M Tube */}
        <HighlightGroup partKey="gmTube">
          {/* Tube Cylindrical Cathode Body */}
          <rect
            x="76"
            y="68"
            width="76"
            height="92"
            rx="6"
            fill={activeCounting ? '#064e3b' : '#111827'}
            fillOpacity={activeCounting ? 0.55 : 1}
            stroke={live.hvOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2"
          />
          {/* Central Anode Wire (+HV) */}
          <line x1="114" y1="68" x2="114" y2="146" stroke={wireHv} strokeWidth="2.4" />
          <circle cx="114" cy="146" r="3" fill={wireHv} />

          {/* Mica End Window */}
          <rect x="82" y="156" width="64" height="6" rx="2" fill="#38bdf8" fillOpacity="0.5" stroke="#7dd3fc" strokeWidth="1" />
          <text x="114" y="174" textAnchor="middle" fill="#7dd3fc" fontSize="7.6" fontFamily="monospace">
            Mica Window
          </text>

          {/* Gas Ionization Avalanche indicators when actively counting */}
          {activeCounting && (
            <g>
              <circle cx="96" cy="112" r="3.2" fill="#34d399" />
              <circle cx="132" cy="100" r="2.8" fill="#fbbf24" />
              <circle cx="128" cy="130" r="3.4" fill="#34d399" />
              <line x1="96" y1="112" x2="114" y2="110" stroke="#34d399" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="132" y1="100" x2="114" y2="104" stroke="#fbbf24" strokeWidth="1" strokeDasharray="2 2" />
            </g>
          )}

          {/* Tube Labels */}
          <text x="68" y="102" textAnchor="end" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            G-M
          </text>
          <text x="68" y="114" textAnchor="end" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            Tube
          </text>
          <text x="158" y="96" fill="#fbbf24" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            +Anode
          </text>
          <text x="158" y="128" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
            Cathode
          </text>
        </HighlightGroup>

        {/* Radioactive Source Holder (Source IN vs Source OUT) */}
        <HighlightGroup partKey="sourceHolder">
          {live.sourceIn ? (
            <g>
              {/* Source disc */}
              <rect
                x="88"
                y="204"
                width="52"
                height="13"
                rx="3"
                fill="#78350f"
                stroke="#f59e0b"
                strokeWidth="1.6"
              />
              <text x="114" y="213.5" textAnchor="middle" fill="#fde68a" fontSize="7.4" fontFamily="monospace" fontWeight="700">
                SOURCE IN
              </text>
              {/* Radiation arrows up toward mica window */}
              <line x1="100" y1="202" x2="104" y2="180" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="3 2" />
              <line x1="114" y1="202" x2="114" y2="178" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
              <line x1="128" y1="202" x2="124" y2="180" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="3 2" />
            </g>
          ) : (
            <g>
              <rect
                x="82"
                y="204"
                width="64"
                height="13"
                rx="3"
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <text x="114" y="213.5" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace" fontWeight="700">
                SOURCE OUT
              </text>
              <text x="114" y="194" textAnchor="middle" fill="#7dd3fc" fontSize="7.2" fontFamily="monospace">
                (Background Only)
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Coaxial HV & Pulse Connection from G-M Tube to EHT + Scaler */}
        <polyline points="114,68 114,48 242,48 242,84 268,84" fill="none" stroke={wireHv} strokeWidth="2" />
        <polyline points="242,84 242,174 268,174" fill="none" stroke={wireSig} strokeWidth="2" />
        <circle cx="242" cy="84" r="3.5" fill={wireHv} />
        <text x="234" y="76" textAnchor="end" fill="#fbbf24" fontSize="7.6" fontFamily="monospace">
          HV Coax
        </text>
        <text x="234" y="168" textAnchor="end" fill="#34d399" fontSize="7.6" fontFamily="monospace">
          Pulses
        </text>

        {/* EHT High Voltage Supply Box */}
        <HighlightGroup partKey="hvSupply">
          <rect
            x="268"
            y="50"
            width="216"
            height="72"
            rx="9"
            fill="#111827"
            stroke={wireHv}
            strokeWidth="1.8"
          />
          <text x="376" y="68" textAnchor="middle" fill="#fbbf24" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            EHT HIGH VOLTAGE SUPPLY
          </text>
          <rect x="284" y="76" width="104" height="34" rx="5" fill="#0f172a" stroke="#334155" />
          <text x="336" y="98" textAnchor="middle" fill={live.hvOn ? '#fde68a' : '#64748b'} fontSize="14" fontFamily="monospace" fontWeight="700">
            {live.hvOn ? `${live.voltageV} V` : 'OFF'}
          </text>
          <text x="432" y="90" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
            Range
          </text>
          <text x="432" y="104" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            250–700 V
          </text>
        </HighlightGroup>

        {/* Digital Scaler Counter & Stopwatch Unit */}
        <HighlightGroup partKey="scalerCounter">
          <rect
            x="268"
            y="140"
            width="216"
            height="108"
            rx="9"
            fill="#111827"
            stroke={wireSig}
            strokeWidth="1.8"
          />
          <text x="376" y="158" textAnchor="middle" fill="#34d399" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            DIGITAL SCALER & STOPWATCH
          </text>

          {/* LED Counter Display */}
          <rect x="282" y="167" width="112" height="38" rx="5" fill="#052e16" fillOpacity="0.6" stroke="#14532d" />
          <text x="338" y="182" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            COUNTS (N)
          </text>
          <text x="338" y="198" textAnchor="middle" fill={activeCounting ? '#34d399' : '#64748b'} fontSize="13.5" fontFamily="monospace" fontWeight="700">
            {live.hvOn ? String(live.counts).padStart(4, '0') : '----'}
          </text>

          {/* Stopwatch Gate Box */}
          <rect x="402" y="167" width="70" height="38" rx="5" fill="#0f172a" stroke="#334155" />
          <text x="437" y="182" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            TIMER (t)
          </text>
          <text x="437" y="198" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
            {live.gateTimeS} s
          </text>

          {/* Count rate bottom row */}
          <text x="284" y="226" fill="#94a3b8" fontSize="8.4" fontFamily="monospace">
            Total Rate:
          </text>
          <text x="472" y="226" textAnchor="end" fill="#34d399" fontSize="9.6" fontFamily="monospace" fontWeight="700">
            {live.hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '—'}
          </text>
          <text x="284" y="240" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            Bg Rate R_bg:
          </text>
          <text x="472" y="240" textAnchor="end" fill="#7dd3fc" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            {meanBgRateCpm !== null ? `${meanBgRateCpm.toFixed(1)} cpm` : 'Not recorded'}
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
                !live.hvOn
                  ? '#1e293b'
                  : badgeTone === 'rose'
                    ? '#4c0519'
                    : badgeTone === 'emerald'
                      ? '#064e3b'
                      : '#451a03'
              }
              stroke={
                !live.hvOn
                  ? '#475569'
                  : badgeTone === 'rose'
                    ? '#f43f5e'
                    : badgeTone === 'emerald'
                      ? '#10b981'
                      : '#f59e0b'
              }
              strokeWidth="1.2"
            />
            <text
              x="650"
              y="53"
              textAnchor="middle"
              fill={
                !live.hvOn
                  ? '#cbd5e1'
                  : badgeTone === 'rose'
                    ? '#fda4af'
                    : badgeTone === 'emerald'
                      ? '#34d399'
                      : '#fcd34d'
              }
              fontSize="10.2"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              {live.hvOn ? `${tube.shortName} · Gate ${live.gateTimeS} s` : 'Switch EHT Supply ON'}
            </text>

            {[
              { k: 'Detector Setup:', v: tube.shortName, c: '#e2e8f0' },
              { k: 'Source Position:', v: live.sourceIn ? 'Source IN' : 'Source OUT (Bg)', c: live.sourceIn ? '#fbbf24' : '#7dd3fc' },
              { k: 'Applied Voltage:', v: live.hvOn ? `${live.voltageV} V` : 'OFF', c: '#fbbf24' },
              { k: `Counts (${live.gateTimeS} s):`, v: live.hvOn ? `${live.counts}` : '—', c: '#34d399' },
              { k: 'Count Rate:', v: live.hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '—', c: '#38bdf8' },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${idx * 30})`}>
                <text x="538" y="106" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="762"
                  y="106"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="10.8"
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
