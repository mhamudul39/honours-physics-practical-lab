import React from 'react';
import {
  INV_SQ_OPERATING_HV,
  INV_SQ_SOURCES,
  InvSqLiveState,
} from '../utils/inverseSquareGamma';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface InverseSquareGammaSvgProps {
  live: InvSqLiveState;
  meanBgRateCpm: number | null;
}

export const InverseSquareGammaSvg: React.FC<InverseSquareGammaSvgProps> = ({
  live,
  meanBgRateCpm,
}) => {
  const isPhone = useIsPhone();
  const src = INV_SQ_SOURCES[live.sourceId];
  const activeCounting = live.hvOn && live.counts > 0;

  const badgeText = !live.hvOn
    ? 'EHT POWER OFF'
    : !live.isValidInput
      ? 'OUT OF RANGE'
      : live.sourceIn
        ? `r = ${live.distanceCm.toFixed(1)} cm · ${live.totalRateCpm.toFixed(1)} cpm`
        : `BACKGROUND · ${live.totalRateCpm.toFixed(1)} cpm`;

  const badgeTone: 'slate' | 'rose' | 'emerald' | 'amber' = !live.hvOn
    ? 'slate'
    : !live.isValidInput
      ? 'rose'
      : live.sourceIn
        ? 'emerald'
        : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="INVERSE SQUARE LAW BENCH READOUT"
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'EHT Supply',
          value: live.hvOn ? `${INV_SQ_OPERATING_HV} V ON` : 'OFF',
          tone: live.hvOn ? 'amber' : 'slate',
        },
        {
          label: 'Distance r',
          value: live.sourceIn ? `${live.distanceCm.toFixed(1)} cm` : 'Source OUT',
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

  // Rail spans x = 132 (0 cm, G-M window) to x = 468 (30 cm)
  const railX0 = 132;
  const railSpan = 336;
  const clampedR = Math.max(4, Math.min(30, live.distanceCm));
  const sourceX = railX0 + (clampedR / 30) * railSpan;

  const wireHv = live.hvOn ? '#f59e0b' : '#475569';
  const wireSig = activeCounting ? '#10b981' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="G-M Tube, Sliding Gamma Source Rail, Ruler Scale & Digital Scaler"
      testIdPrefix="invsq"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Inverse square law gamma radiation apparatus showing horizontal Geiger-Muller tube at zero cm, graduated centimeter ruler rail, sliding sealed gamma source stand at distance r, EHT 480 V high voltage supply, and digital scaler counter"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header Title */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.5"
        >
          INVERSE SQUARE LAW BENCH · {live.hvOn ? `EHT ${INV_SQ_OPERATING_HV} V` : 'EHT OFF'}
        </text>

        {/* Horizontal G-M Tube mounted at r = 0 cm */}
        <HighlightGroup partKey="gmTube">
          {/* Holder clamp */}
          <rect x="44" y="114" width="14" height="36" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
          {/* Cylindrical G-M Tube */}
          <rect
            x="38"
            y="66"
            width="90"
            height="48"
            rx="6"
            fill={activeCounting ? '#064e3b' : '#111827'}
            fillOpacity={activeCounting ? 0.55 : 1}
            stroke={live.hvOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2"
          />
          {/* Central anode wire */}
          <line x1="38" y1="90" x2="116" y2="90" stroke={wireHv} strokeWidth="2.2" />
          <circle cx="116" cy="90" r="2.8" fill={wireHv} />
          {/* Mica Window facing right at x = 132 */}
          <rect x="126" y="70" width="6" height="40" rx="2" fill="#38bdf8" fillOpacity="0.6" stroke="#7dd3fc" strokeWidth="1" />
          <text x="82" y="56" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            G-M TUBE
          </text>
          <text x="129" y="56" textAnchor="start" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace">
            Window (0 cm)
          </text>

          {/* Ionization pulses inside tube */}
          {activeCounting && (
            <g>
              <circle cx="80" cy="80" r="2.6" fill="#34d399" />
              <circle cx="102" cy="100" r="2.8" fill="#fbbf24" />
              <circle cx="64" cy="98" r="2.4" fill="#34d399" />
            </g>
          )}
        </HighlightGroup>

        {/* Graduated Centimetre Ruler Bench (0–30 cm) */}
        <HighlightGroup partKey="rulerScale">
          <rect x="28" y="148" width="456" height="22" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
          {[0, 5, 10, 15, 20, 25, 30].map((cm) => {
            const tx = railX0 + (cm / 30) * railSpan;
            return (
              <g key={cm}>
                <line x1={tx} y1="148" x2={tx} y2="156" stroke="#94a3b8" strokeWidth="1.3" />
                <text
                  x={tx}
                  y="166"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="7.6"
                  fontFamily="monospace"
                >
                  {cm}
                </text>
              </g>
            );
          })}
          <text x="48" y="162" textAnchor="start" fill="#64748b" fontSize="7.2" fontFamily="monospace" fontWeight="700">
            RULER (cm)
          </text>
        </HighlightGroup>

        {/* Sliding Gamma Source Stand */}
        <HighlightGroup partKey="sourceStand">
          {live.sourceIn ? (
            <g>
              {/* Distance r dimension indicator */}
              <line
                x1={railX0 + 3}
                y1="134"
                x2={sourceX - 10}
                y2="134"
                stroke="#38bdf8"
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />
              <circle cx={railX0 + 3} cy="134" r="2.2" fill="#38bdf8" />
              <circle cx={sourceX - 10} cy="134" r="2.2" fill="#38bdf8" />
              <text
                x={(railX0 + sourceX - 7) / 2}
                y="129"
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="8.2"
                fontFamily="monospace"
                fontWeight="700"
              >
                r = {live.distanceCm.toFixed(1)} cm
              </text>

              {/* Gamma rays fanning toward G-M window */}
              <line x1={sourceX - 8} y1="90" x2={railX0 + 4} y2="76" stroke="#fbbf24" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1={sourceX - 8} y1="90" x2={railX0 + 4} y2="90" stroke="#fbbf24" strokeOpacity="0.85" strokeWidth="1.4" strokeDasharray="4 3" />
              <line x1={sourceX - 8} y1="90" x2={railX0 + 4} y2="104" stroke="#fbbf24" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4 3" />

              {/* Sliding carriage & vertical post */}
              <rect x={sourceX - 12} y="140" width="24" height="9" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
              <line x1={sourceX} y1="140" x2={sourceX} y2="102" stroke="#94a3b8" strokeWidth="3" />
              {/* Sealed Gamma Point Source Capsule */}
              <rect
                x={sourceX - 9}
                y="76"
                width="18"
                height="28"
                rx="4"
                fill="#78350f"
                stroke="#f59e0b"
                strokeWidth="1.8"
              />
              <circle cx={sourceX} cy="90" r="4" fill="#fbbf24" />
              <text
                x={Math.min(460, Math.max(180, sourceX))}
                y="67"
                textAnchor="middle"
                fill="#fde68a"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="700"
              >
                γ SOURCE
              </text>
            </g>
          ) : (
            <g>
              <rect
                x="254"
                y="76"
                width="160"
                height="36"
                rx="6"
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
              <text x="334" y="92" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace" fontWeight="700">
                SOURCE OUT (REMOVED)
              </text>
              <text x="334" y="105" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace">
                Measuring Background Rate R_bg
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Clean Coaxial Wires routing outside labels */}
        <polyline points="38,90 22,90 22,226 30,226" fill="none" stroke={wireHv} strokeWidth="2" />
        <polyline points="22,182 246,182 246,226 260,226" fill="none" stroke={wireSig} strokeWidth="2" />
        <circle cx="22" cy="182" r="3" fill={wireHv} />

        {/* EHT High Voltage Supply Box (Bottom Left) */}
        <HighlightGroup partKey="hvSupply">
          <rect
            x="30"
            y="194"
            width="202"
            height="68"
            rx="8"
            fill="#111827"
            stroke={wireHv}
            strokeWidth="1.8"
          />
          <text x="131" y="210" textAnchor="middle" fill="#fbbf24" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            EHT SUPPLY (PLATEAU)
          </text>
          <rect x="44" y="218" width="94" height="32" rx="5" fill="#0f172a" stroke="#334155" />
          <text
            x="91"
            y="239"
            textAnchor="middle"
            fill={live.hvOn ? '#fde68a' : '#64748b'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.hvOn ? `${INV_SQ_OPERATING_HV} V` : 'OFF'}
          </text>
          <text x="182" y="230" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            Fixed V_op
          </text>
          <text x="182" y="244" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            {live.hvOn ? 'LOCKED' : 'STANDBY'}
          </text>
        </HighlightGroup>

        {/* Digital Scaler & Stopwatch Box (Bottom Right) */}
        <HighlightGroup partKey="scalerCounter">
          <rect
            x="260"
            y="194"
            width="224"
            height="68"
            rx="8"
            fill="#111827"
            stroke={wireSig}
            strokeWidth="1.8"
          />
          <text x="372" y="210" textAnchor="middle" fill="#34d399" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            DIGITAL SCALER & TIMER
          </text>
          <rect x="272" y="217" width="90" height="35" rx="5" fill="#052e16" fillOpacity="0.6" stroke="#14532d" />
          <text x="317" y="229" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">
            COUNTS (N)
          </text>
          <text
            x="317"
            y="245"
            textAnchor="middle"
            fill={activeCounting ? '#34d399' : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.hvOn ? String(live.counts).padStart(4, '0') : '----'}
          </text>

          <rect x="370" y="217" width="102" height="35" rx="5" fill="#0f172a" stroke="#334155" />
          <text x="421" y="229" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">
            RATE (t = {live.gateTimeS} s)
          </text>
          <text
            x="421"
            y="245"
            textAnchor="middle"
            fill={activeCounting ? '#38bdf8' : '#64748b'}
            fontSize="10.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '—'}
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
              fill={!live.hvOn ? '#1e293b' : badgeTone === 'emerald' ? '#064e3b' : '#451a03'}
              stroke={!live.hvOn ? '#475569' : badgeTone === 'emerald' ? '#10b981' : '#f59e0b'}
              strokeWidth="1.2"
            />
            <text
              x="650"
              y="53"
              textAnchor="middle"
              fill={!live.hvOn ? '#cbd5e1' : badgeTone === 'emerald' ? '#34d399' : '#fcd34d'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.4" fontFamily="monospace">
              {live.hvOn ? `${src.shortName} · Gate ${live.gateTimeS} s` : 'Switch EHT Supply ON'}
            </text>

            {[
              { k: 'Gamma Source:', v: src.shortName, c: '#e2e8f0' },
              {
                k: 'Distance r:',
                v: live.sourceIn ? `${live.distanceCm.toFixed(1)} cm` : 'Source OUT',
                c: live.sourceIn ? '#fbbf24' : '#7dd3fc',
              },
              {
                k: 'Inverse Sq 1/r²:',
                v: live.sourceIn ? `${live.invR2PerCm2.toFixed(5)} cm⁻²` : '—',
                c: '#a78bfa',
              },
              {
                k: `Counts (${live.gateTimeS} s):`,
                v: live.hvOn ? `${live.counts}` : '—',
                c: '#34d399',
              },
              {
                k: 'Bg Rate R_bg:',
                v: meanBgRateCpm !== null ? `${meanBgRateCpm.toFixed(1)} cpm` : 'Not recorded',
                c: '#38bdf8',
              },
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
                  fontSize="10.4"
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
