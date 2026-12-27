import React from 'react';
import { PE_CATHODES, PeLiveState } from '../utils/photoelectricEffect';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface PhotoelectricEffectSvgProps {
  live: PeLiveState;
}

export const PhotoelectricEffectSvg: React.FC<PhotoelectricEffectSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const cathode = PE_CATHODES[live.cathodeId];
  const isCutoff = live.powerOn && live.cutoffState === 'exact-cutoff';
  const isFlowing = live.powerOn && live.photocurrentUa > 0;

  const badgeText = !live.powerOn
    ? 'POWER OFF'
    : live.cutoffState === 'exact-cutoff'
      ? `CUTOFF · V₀ = ${live.retardingVoltageV.toFixed(2)} V`
      : live.cutoffState === 'over-retarded'
        ? 'OVER-RETARDED (0.00 µA)'
        : `${live.filter.wavelengthNm} nm · I = ${live.photocurrentUa.toFixed(2)} µA`;

  const badgeTone: 'slate' | 'rose' | 'emerald' | 'amber' = !live.powerOn
    ? 'slate'
    : live.cutoffState === 'exact-cutoff'
      ? 'emerald'
      : live.cutoffState === 'over-retarded'
        ? 'rose'
        : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="PHOTOELECTRIC BENCH READOUT"
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'Filter λ / f',
          value: `${live.filter.wavelengthNm} nm · ${live.filter.frequency1e14Hz.toFixed(2)}`,
          tone: 'sky',
        },
        {
          label: 'Retarding V',
          value: live.powerOn ? `${live.retardingVoltageV.toFixed(2)} V` : 'OFF',
          tone: live.powerOn ? 'amber' : 'slate',
        },
        {
          label: 'Photocurrent I',
          value: live.powerOn ? `${live.photocurrentUa.toFixed(2)} µA` : '—',
          tone: isCutoff ? 'emerald' : isFlowing ? 'sky' : 'slate',
        },
        {
          label: 'Lamp Iris',
          value: live.powerOn ? `${live.intensityPct}%` : 'OFF',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireV = live.powerOn ? '#f59e0b' : '#475569';
  const wireI = isFlowing ? '#38bdf8' : isCutoff ? '#10b981' : '#475569';
  const beamColor = live.filter.beamColor;
  const beamOpacity = live.powerOn ? (live.intensityPct >= 90 ? 0.8 : 0.45) : 0;

  return (
    <ApparatusDiagramFrame
      title="Mercury Lamp, Monochromatic Filter, Vacuum Quartz Photocell & Retarding Circuit"
      testIdPrefix="pe"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Photoelectric effect apparatus showing mercury vapor lamp, monochromatic wavelength filter, evacuated quartz photocell with cathode and collector anode, variable DC retarding voltage supply, and digital microammeter"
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
          PHOTOELECTRIC BENCH · {live.filter.wavelengthNm} nm ({live.filter.frequency1e14Hz.toFixed(2)}×10¹⁴ Hz)
        </text>

        {/* Mercury-Vapor Light Source */}
        <HighlightGroup partKey="lightSource">
          <rect
            x="24"
            y="64"
            width="84"
            height="68"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.8"
          />
          <circle
            cx="66"
            cy="96"
            r="16"
            fill={live.powerOn ? '#fef08a' : '#1e293b'}
            fillOpacity={live.powerOn ? 0.9 : 1}
            stroke={live.powerOn ? '#f59e0b' : '#475569'}
            strokeWidth="1.5"
          />
          <text x="66" y="56" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            Hg LAMP
          </text>
          <text x="66" y="145" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            Iris: {live.powerOn ? `${live.intensityPct}%` : 'OFF'}
          </text>
        </HighlightGroup>

        {/* White multi-line beam from lamp to filter */}
        {live.powerOn && (
          <polygon
            points="108,86 142,84 142,108 108,106"
            fill="#e2e8f0"
            fillOpacity={live.intensityPct >= 90 ? 0.35 : 0.2}
          />
        )}

        {/* Monochromatic Optical Filter */}
        <HighlightGroup partKey="opticalFilter">
          <rect
            x="142"
            y="66"
            width="18"
            height="64"
            rx="4"
            fill={beamColor}
            fillOpacity={live.powerOn ? 0.85 : 0.35}
            stroke="#e2e8f0"
            strokeWidth="1.4"
          />
          <text x="151" y="56" textAnchor="middle" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            FILTER
          </text>
          <text x="151" y="145" textAnchor="middle" fill={beamColor} fontSize="8" fontFamily="monospace" fontWeight="700">
            {live.filter.wavelengthNm} nm
          </text>
        </HighlightGroup>

        {/* Monochromatic Beam entering Quartz Photocell onto Cathode */}
        {live.powerOn && (
          <g>
            <polygon
              points="160,86 382,74 382,118 160,106"
              fill={beamColor}
              fillOpacity={beamOpacity * 0.34}
            />
            <line
              x1="160"
              y1="96"
              x2="380"
              y2="96"
              stroke={beamColor}
              strokeOpacity={beamOpacity}
              strokeWidth="2"
              strokeDasharray="6 3"
            />
          </g>
        )}

        {/* Vacuum Quartz Photocell Tube */}
        <HighlightGroup partKey="photocellTube">
          {/* Quartz envelope */}
          <rect
            x="220"
            y="48"
            width="244"
            height="100"
            rx="46"
            fill="#0f172a"
            fillOpacity="0.6"
            stroke="#64748b"
            strokeWidth="2"
          />
          {/* Quartz entrance window highlight */}
          <line x1="220" y1="78" x2="220" y2="114" stroke="#7dd3fc" strokeWidth="3.5" />
          <text x="342" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            VACUUM QUARTZ PHOTOCELL
          </text>

          {/* Collector Anode (A, negative retarding bias) */}
          <line x1="280" y1="78" x2="280" y2="114" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="280" cy="96" r="5" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <text x="280" y="69" textAnchor="middle" fill="#fde68a" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            Anode (−)
          </text>

          {/* Curved Emitter Cathode (C, photosensitive surface) */}
          <path
            d="M 384,68 Q 408,96 384,124"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <text x="412" y="68" textAnchor="start" fill="#7dd3fc" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            Cathode
          </text>
          <text x="412" y="79" textAnchor="start" fill="#94a3b8" fontSize="7" fontFamily="monospace">
            (Emitter)
          </text>

          {/* Photoelectrons moving Cathode -> Anode when current flows */}
          {isFlowing && (
            <g>
              <circle cx="358" cy="84" r="3" fill="#38bdf8" />
              <circle cx="332" cy="96" r="3.2" fill="#34d399" />
              <circle cx="306" cy="108" r="3" fill="#38bdf8" />
              <line x1="364" y1="84" x2="348" y2="84" stroke="#38bdf8" strokeWidth="1.2" />
              <line x1="338" y1="96" x2="320" y2="96" stroke="#34d399" strokeWidth="1.3" />
              <line x1="312" y1="108" x2="294" y2="108" stroke="#38bdf8" strokeWidth="1.2" />
              <text x="334" y="138" textAnchor="middle" fill="#34d399" fontSize="7.4" fontFamily="monospace" fontWeight="700">
                e⁻ Photoelectrons → Anode
              </text>
            </g>
          )}

          {/* Repelled electrons at cutoff / over-retarded */}
          {live.powerOn && !isFlowing && (
            <g>
              <circle cx="364" cy="88" r="2.8" fill="#fbbf24" />
              <circle cx="360" cy="105" r="2.8" fill="#fbbf24" />
              <text x="334" y="138" textAnchor="middle" fill={isCutoff ? '#34d399' : '#fda4af'} fontSize="7.4" fontFamily="monospace" fontWeight="700">
                {isCutoff ? 'STOPPED AT CUTOFF (I = 0.00 µA)' : 'OVER-RETARDED (e⁻ REPELLED)'}
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Clean Electrical Circuit Wires below Photocell */}
        {/* Collector Anode (280,114) down to Microammeter & Retarding Supply */}
        <polyline points="280,114 280,168 134,168 134,192" fill="none" stroke={wireV} strokeWidth="2" />
        {/* Emitter Cathode (392,120) down to Microammeter */}
        <polyline points="392,120 392,192" fill="none" stroke={wireI} strokeWidth="2" />
        {/* Bottom return connecting DC Supply and Microammeter */}
        <line x1="234" y1="228" x2="262" y2="228" stroke={wireI} strokeWidth="2" />

        {/* Retarding DC Supply & Voltmeter Box (Bottom Left) */}
        <HighlightGroup partKey="retardingSupply">
          <rect
            x="28"
            y="192"
            width="206"
            height="70"
            rx="8"
            fill="#111827"
            stroke={wireV}
            strokeWidth="1.8"
          />
          <text x="131" y="208" textAnchor="middle" fill="#fbbf24" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            RETARDING DC & VOLTMETER
          </text>
          <rect x="42" y="216" width="106" height="36" rx="5" fill="#0f172a" stroke="#334155" />
          <text
            x="95"
            y="239"
            textAnchor="middle"
            fill={live.powerOn ? '#fde68a' : '#64748b'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? `${live.retardingVoltageV.toFixed(2)} V` : 'OFF'}
          </text>
          <text x="188" y="230" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            Reverse
          </text>
          <text x="188" y="243" textAnchor="middle" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            0–2.00 V
          </text>
        </HighlightGroup>

        {/* Digital Microammeter Box (Bottom Right) */}
        <HighlightGroup partKey="microammeter">
          <rect
            x="262"
            y="192"
            width="222"
            height="70"
            rx="8"
            fill="#111827"
            stroke={wireI}
            strokeWidth="1.8"
          />
          <text x="373" y="208" textAnchor="middle" fill="#38bdf8" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            DIGITAL MICROAMMETER (µA)
          </text>
          <rect x="276" y="216" width="124" height="36" rx="5" fill="#052e16" fillOpacity="0.45" stroke="#1e3a5f" />
          <text
            x="338"
            y="239"
            textAnchor="middle"
            fill={isCutoff ? '#34d399' : isFlowing ? '#38bdf8' : '#64748b'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? `${live.photocurrentUa.toFixed(2)} µA` : '----'}
          </text>
          <text x="442" y="230" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            Status
          </text>
          <text
            x="442"
            y="243"
            textAnchor="middle"
            fill={isCutoff ? '#34d399' : isFlowing ? '#38bdf8' : '#94a3b8'}
            fontSize="7.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!live.powerOn ? 'OFF' : isCutoff ? 'NULL V₀' : isFlowing ? 'FLOWING' : 'ZERO'}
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
                  : badgeTone === 'emerald'
                    ? '#064e3b'
                    : badgeTone === 'rose'
                      ? '#4c0519'
                      : '#451a03'
              }
              stroke={
                !live.powerOn
                  ? '#475569'
                  : badgeTone === 'emerald'
                    ? '#10b981'
                    : badgeTone === 'rose'
                      ? '#f43f5e'
                      : '#f59e0b'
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
                  : badgeTone === 'emerald'
                    ? '#34d399'
                    : badgeTone === 'rose'
                      ? '#fda4af'
                      : '#fcd34d'
              }
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.4" fontFamily="monospace">
              {live.powerOn ? `${cathode.shortName} · Iris ${live.intensityPct}%` : 'Switch Lamp & Supply ON'}
            </text>

            {[
              { k: 'Photocell Tube:', v: cathode.shortName, c: '#e2e8f0' },
              { k: 'Wavelength λ:', v: `${live.filter.wavelengthNm} nm`, c: beamColor },
              { k: 'Frequency f:', v: `${live.filter.frequency1e14Hz.toFixed(3)}×10¹⁴ Hz`, c: '#a78bfa' },
              { k: 'Retarding V:', v: live.powerOn ? `${live.retardingVoltageV.toFixed(2)} V` : 'OFF', c: '#fbbf24' },
              {
                k: 'Photocurrent I:',
                v: live.powerOn ? `${live.photocurrentUa.toFixed(2)} µA` : '—',
                c: isCutoff ? '#34d399' : '#38bdf8',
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
