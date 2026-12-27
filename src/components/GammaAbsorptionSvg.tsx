import React from 'react';
import {
  GABS_MATERIALS,
  GABS_OPERATING_HV,
  GabsLiveState,
} from '../utils/gammaAbsorption';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface GammaAbsorptionSvgProps {
  live: GabsLiveState;
  meanBgRateCpm: number | null;
}

export const GammaAbsorptionSvg: React.FC<GammaAbsorptionSvgProps> = ({
  live,
  meanBgRateCpm,
}) => {
  const isPhone = useIsPhone();
  const mat = GABS_MATERIALS[live.materialId];
  const activeCounting = live.hvOn && live.counts > 0;

  const badgeText = !live.hvOn
    ? 'EHT POWER OFF'
    : !live.isValidInput
      ? 'OUT OF RANGE'
      : live.sourceIn
        ? `x = ${live.thicknessCm.toFixed(2)} cm ${mat.shortName.split(' ')[0]} · ${live.totalRateCpm.toFixed(1)} cpm`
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
      title="GAMMA ABSORPTION BENCH READOUT"
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'EHT Supply',
          value: live.hvOn ? `${GABS_OPERATING_HV} V ON` : 'OFF',
          tone: live.hvOn ? 'amber' : 'slate',
        },
        {
          label: 'Absorber x',
          value: live.sourceIn ? `${live.thicknessCm.toFixed(2)} cm` : 'Source OUT',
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

  // Stack geometry inside middle slot (max visual height = 34px)
  const frac = Math.max(0, Math.min(1, live.thicknessCm / mat.maxThicknessCm));
  const stackHeight = live.thicknessCm > 0 ? Math.max(5, Math.round(frac * 32)) : 0;
  const numPlates = live.thicknessCm > 0 ? Math.max(1, Math.min(6, Math.round(frac * 6))) : 0;
  const transmittedOpacity = Math.max(0.22, Math.exp(-mat.muPerCm * live.thicknessCm));

  const wireHv = live.hvOn ? '#f59e0b' : '#475569';
  const wireSig = activeCounting ? '#10b981' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="Collimated G-M Stand, Metallic Absorber Plate Stack & Digital Scaler"
      testIdPrefix="gabs"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Gamma ray absorption apparatus showing vertical collimated Geiger-Muller tube, central slotted rack holding metallic absorber plates of thickness x, fixed gamma source shelf below, EHT 480 V supply, and digital scaler counter"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header */}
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
          GAMMA ABSORPTION BENCH · {mat.shortName.toUpperCase()} · {live.hvOn ? `${GABS_OPERATING_HV} V` : 'EHT OFF'}
        </text>

        {/* Vertical Collimator Frame */}
        <rect x="28" y="38" width="182" height="222" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <text x="36" y="51" textAnchor="start" fill="#94a3b8" fontSize="7.2" fontFamily="monospace" fontWeight="700">
          COLLIMATED STAND
        </text>

        {/* G-M Tube (Top) */}
        <HighlightGroup partKey="gmTube">
          <rect
            x="82"
            y="58"
            width="74"
            height="60"
            rx="6"
            fill={activeCounting ? '#064e3b' : '#111827'}
            fillOpacity={activeCounting ? 0.55 : 1}
            stroke={live.hvOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2"
          />
          <line x1="119" y1="58" x2="119" y2="108" stroke={wireHv} strokeWidth="2.2" />
          <circle cx="119" cy="108" r="2.6" fill={wireHv} />
          {/* Mica Window */}
          <rect x="88" y="114" width="62" height="5" rx="2" fill="#38bdf8" fillOpacity="0.6" stroke="#7dd3fc" strokeWidth="1" />
          <text x="76" y="86" textAnchor="end" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            G-M
          </text>
          <text x="76" y="97" textAnchor="end" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            Tube
          </text>
          {activeCounting && (
            <g>
              <circle cx="101" cy="84" r="2.6" fill="#34d399" />
              <circle cx="137" cy="78" r="2.6" fill="#fbbf24" />
            </g>
          )}
        </HighlightGroup>

        {/* Metallic Absorber Plate Holder & Stack (Middle) */}
        <HighlightGroup partKey="absorberStack">
          {/* Rack ledges */}
          <line x1="56" y1="184" x2="182" y2="184" stroke="#64748b" strokeWidth="2.2" />
          <rect x="52" y="144" width="8" height="44" rx="2" fill="#334155" />
          <rect x="178" y="144" width="8" height="44" rx="2" fill="#334155" />

          {live.thicknessCm > 0 ? (
            <g>
              {Array.from({ length: numPlates }).map((_, idx) => {
                const ph = stackHeight / numPlates;
                const py = 183 - (idx + 1) * ph;
                return (
                  <rect
                    key={idx}
                    x="66"
                    y={py}
                    width="106"
                    height={Math.max(3, ph - 0.8)}
                    rx="1.5"
                    fill={mat.plateColor}
                    stroke={mat.plateStroke}
                    strokeWidth="1"
                  />
                );
              })}
              <text
                x="119"
                y="196"
                textAnchor="middle"
                fill="#fde68a"
                fontSize="7.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                {mat.shortName.split(' ')[0]} · x = {live.thicknessCm.toFixed(2)} cm
              </text>
            </g>
          ) : (
            <text
              x="119"
              y="174"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="7.4"
              fontFamily="monospace"
            >
              No Absorber (x = 0 cm)
            </text>
          )}
        </HighlightGroup>

        {/* Gamma Beam Arrows (Incident below absorber, Attenuated above absorber) */}
        {live.sourceIn && (
          <g>
            {/* Incident unattenuated rays below absorber */}
            <line x1="107" y1="224" x2="107" y2="186" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
            <line x1="119" y1="224" x2="119" y2="186" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="131" y1="224" x2="131" y2="186" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
            {/* Attenuated transmitted rays above absorber */}
            <line
              x1="107"
              y1={182 - stackHeight}
              x2="107"
              y2="122"
              stroke="#34d399"
              strokeOpacity={transmittedOpacity}
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
            <line
              x1="119"
              y1={182 - stackHeight}
              x2="119"
              y2="122"
              stroke="#34d399"
              strokeOpacity={transmittedOpacity}
              strokeWidth="1.7"
              strokeDasharray="3 2"
            />
            <line
              x1="131"
              y1={182 - stackHeight}
              x2="131"
              y2="122"
              stroke="#34d399"
              strokeOpacity={transmittedOpacity}
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
          </g>
        )}

        {/* Fixed Gamma Source Shelf (Bottom) */}
        <HighlightGroup partKey="sourceShelf">
          <line x1="46" y1="242" x2="192" y2="242" stroke="#64748b" strokeWidth="2.4" />
          {live.sourceIn ? (
            <g>
              <rect x="88" y="226" width="62" height="15" rx="3" fill="#78350f" stroke="#f59e0b" strokeWidth="1.6" />
              <text x="119" y="236.5" textAnchor="middle" fill="#fde68a" fontSize="7.4" fontFamily="monospace" fontWeight="700">
                γ SOURCE IN
              </text>
            </g>
          ) : (
            <g>
              <rect
                x="84"
                y="226"
                width="70"
                height="15"
                rx="3"
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <text x="119" y="236.5" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace" fontWeight="700">
                SOURCE OUT
              </text>
            </g>
          )}
          <text x="119" y="254" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">
            Fixed Source Distance
          </text>
        </HighlightGroup>

        {/* Coaxial HV & Pulse Cables */}
        <polyline points="119,58 119,44 246,44 246,84 268,84" fill="none" stroke={wireHv} strokeWidth="2" />
        <polyline points="246,84 246,184 268,184" fill="none" stroke={wireSig} strokeWidth="2" />
        <circle cx="246" cy="84" r="3.2" fill={wireHv} />
        <text x="240" y="76" textAnchor="end" fill="#fbbf24" fontSize="7.4" fontFamily="monospace">
          HV Coax
        </text>
        <text x="240" y="176" textAnchor="end" fill="#34d399" fontSize="7.4" fontFamily="monospace">
          Pulses
        </text>

        {/* EHT Supply (Top Right) */}
        <HighlightGroup partKey="hvSupply">
          <rect x="268" y="48" width="216" height="74" rx="9" fill="#111827" stroke={wireHv} strokeWidth="1.8" />
          <text x="376" y="66" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="700">
            EHT SUPPLY (PLATEAU)
          </text>
          <rect x="284" y="74" width="104" height="36" rx="5" fill="#0f172a" stroke="#334155" />
          <text
            x="336"
            y="97"
            textAnchor="middle"
            fill={live.hvOn ? '#fde68a' : '#64748b'}
            fontSize="14"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.hvOn ? `${GABS_OPERATING_HV} V` : 'OFF'}
          </text>
          <text x="434" y="89" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            Fixed V_op
          </text>
          <text x="434" y="103" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            {live.hvOn ? 'ACTIVE' : 'STANDBY'}
          </text>
        </HighlightGroup>

        {/* Digital Scaler & Stopwatch (Bottom Right) */}
        <HighlightGroup partKey="scalerCounter">
          <rect x="268" y="142" width="216" height="114" rx="9" fill="#111827" stroke={wireSig} strokeWidth="1.8" />
          <text x="376" y="160" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="700">
            DIGITAL SCALER & TIMER
          </text>

          <rect x="282" y="170" width="112" height="40" rx="5" fill="#052e16" fillOpacity="0.6" stroke="#14532d" />
          <text x="338" y="184" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            COUNTS (N)
          </text>
          <text
            x="338"
            y="202"
            textAnchor="middle"
            fill={activeCounting ? '#34d399' : '#64748b'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.hvOn ? String(live.counts).padStart(4, '0') : '----'}
          </text>

          <rect x="402" y="170" width="70" height="40" rx="5" fill="#0f172a" stroke="#334155" />
          <text x="437" y="184" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            TIMER (t)
          </text>
          <text x="437" y="202" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
            {live.gateTimeS} s
          </text>

          <text x="284" y="232" fill="#94a3b8" fontSize="8.2" fontFamily="monospace">
            Total Rate:
          </text>
          <text x="472" y="232" textAnchor="end" fill="#34d399" fontSize="9.4" fontFamily="monospace" fontWeight="700">
            {live.hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '—'}
          </text>
          <text x="284" y="246" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            Bg Rate R_bg:
          </text>
          <text x="472" y="246" textAnchor="end" fill="#7dd3fc" fontSize="8.6" fontFamily="monospace" fontWeight="700">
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
              fill={!live.hvOn ? '#1e293b' : badgeTone === 'emerald' ? '#064e3b' : '#451a03'}
              stroke={!live.hvOn ? '#475569' : badgeTone === 'emerald' ? '#10b981' : '#f59e0b'}
              strokeWidth="1.2"
            />
            <text
              x="650"
              y="53"
              textAnchor="middle"
              fill={!live.hvOn ? '#cbd5e1' : badgeTone === 'emerald' ? '#34d399' : '#fcd34d'}
              fontSize="9.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.4" fontFamily="monospace">
              {live.hvOn ? `${mat.shortName} · Gate ${live.gateTimeS} s` : 'Switch EHT Supply ON'}
            </text>

            {[
              { k: 'Absorber Metal:', v: mat.shortName, c: '#e2e8f0' },
              {
                k: 'Thickness x:',
                v: live.sourceIn ? `${live.thicknessCm.toFixed(2)} cm` : 'Source OUT',
                c: live.sourceIn ? '#fbbf24' : '#7dd3fc',
              },
              { k: 'Applied EHT:', v: live.hvOn ? `${GABS_OPERATING_HV} V` : 'OFF', c: '#fbbf24' },
              { k: `Counts (${live.gateTimeS} s):`, v: live.hvOn ? `${live.counts}` : '—', c: '#34d399' },
              {
                k: 'Total Rate:',
                v: live.hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '—',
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
