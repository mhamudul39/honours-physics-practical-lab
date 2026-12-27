import React, { useMemo } from 'react';
import { ReceiverLiveState } from '../utils/radioReceiver';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface RadioReceiverSvgProps {
  live: ReceiverLiveState;
}

export const RadioReceiverSvg: React.FC<RadioReceiverSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();

  // Build demodulated 1 kHz audio sine waveform inside oscilloscope screen
  const audioWavePath = useMemo(() => {
    const x0 = 368;
    const w = 114;
    const cy = 128;
    if (!live.powerOn || !live.isValidInput) {
      return `M ${x0} ${cy} L ${x0 + w} ${cy}`;
    }
    const amp = 4 + live.signalStrength * 28;
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const x = x0 + t * w;
      const y = cy - Math.sin(t * 2 * Math.PI * 2.5) * amp;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [live.powerOn, live.isValidInput, live.signalStrength]);

  const badgeText = !live.powerOn
    ? 'POWER OFF'
    : !live.isValidInput
      ? 'INVALID INPUT'
      : live.signalStrength >= 0.9
        ? `TUNED PEAK · ${live.audioOutputMv.toFixed(0)} mV`
        : `AUDIO · ${live.audioOutputMv.toFixed(1)} mV`;

  const badgeTone: 'slate' | 'rose' | 'emerald' | 'amber' = !live.powerOn
    ? 'slate'
    : !live.isValidInput
      ? 'rose'
      : live.signalStrength >= 0.9
        ? 'emerald'
        : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="AM RADIO RECEIVER READOUT"
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'Tuning C (Dial)',
          value: live.isValidInput
            ? `${live.tuningCapPf.toFixed(0)} pF (${live.dialPositionPct.toFixed(0)}%)`
            : '—',
          tone: 'amber',
        },
        {
          label: 'Station Freq f',
          value: live.isValidInput ? `${live.signalFreqKhz.toFixed(1)} kHz` : '—',
          tone: 'sky',
        },
        {
          label: 'Coil L',
          value: `${live.inductanceUh} μH`,
          tone: 'slate',
        },
        {
          label: 'Audio V_out',
          value: live.powerOn && live.isValidInput ? `${live.audioOutputMv.toFixed(1)} mV` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireRf = live.powerOn ? '#f59e0b' : '#475569';
  const wireAudio = live.powerOn ? '#10b981' : '#475569';
  const wireV = live.powerOn ? '#38bdf8' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="AM Transistor Radio Receiver Schematic & Audio Output Scope"
      testIdPrefix="rx"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="AM transistor radio receiver with test RF signal generator, ferrite antenna and variable LC tuning tank, germanium diode detector, AF transistor amplifier, speaker, and oscilloscope readout"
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
          letterSpacing="0.6"
        >
          AM TRANSISTOR RADIO RECEIVER · {live.powerOn ? `STATION ${live.signalFreqKhz.toFixed(1)} kHz` : 'POWER OFF'}
        </text>

        {/* RF Test Signal Generator (Test Station) */}
        <HighlightGroup partKey="rfGenerator">
          <rect
            x="16"
            y="84"
            width="66"
            height="68"
            rx="7"
            fill="#111827"
            stroke={wireRf}
            strokeWidth="1.6"
          />
          <text x="49" y="102" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            RF TEST
          </text>
          <text x="49" y="114" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace">
            AM GEN
          </text>
          <text x="49" y="130" textAnchor="middle" fill="#38bdf8" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            {live.isValidInput ? `${live.signalFreqKhz.toFixed(0)}kHz` : '—'}
          </text>
          <text x="49" y="143" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            1kHz AM
          </text>
          {/* Radiating RF arcs toward antenna */}
          <path
            d="M 86 106 Q 94 118 86 130"
            fill="none"
            stroke={live.powerOn ? '#f59e0b' : '#334155'}
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
          <path
            d="M 92 100 Q 102 118 92 136"
            fill="none"
            stroke={live.powerOn ? '#f59e0b' : '#334155'}
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        </HighlightGroup>

        {/* Rod Antenna & Parallel Tuned LC Tank (L + Variable C) */}
        <HighlightGroup partKey="tunedTank">
          {/* Antenna Mast */}
          <line x1="112" y1="42" x2="112" y2="96" stroke="#e2e8f0" strokeWidth="1.8" />
          <line x1="102" y1="42" x2="122" y2="42" stroke="#e2e8f0" strokeWidth="1.6" />
          <line x1="102" y1="42" x2="112" y2="54" stroke="#e2e8f0" strokeWidth="1.4" />
          <line x1="122" y1="42" x2="112" y2="54" stroke="#e2e8f0" strokeWidth="1.4" />
          <text x="112" y="37" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
            ANT
          </text>

          {/* Tank top & bottom rails */}
          <line x1="112" y1="96" x2="176" y2="96" stroke={wireRf} strokeWidth="1.8" />
          <line x1="112" y1="208" x2="176" y2="208" stroke="#64748b" strokeWidth="1.8" />

          {/* Ferrite Coil L */}
          <line x1="124" y1="96" x2="124" y2="120" stroke={wireRf} strokeWidth="1.6" />
          <path
            d="M 124 120 C 134 120 134 132 124 132 C 134 132 134 144 124 144 C 134 144 134 156 124 156 C 134 156 134 168 124 168"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <line x1="124" y1="168" x2="124" y2="208" stroke="#64748b" strokeWidth="1.6" />
          <line x1="117" y1="120" x2="117" y2="168" stroke="#94a3b8" strokeWidth="2.2" />
          <text x="108" y="148" textAnchor="end" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            L
          </text>

          {/* Variable Tuning Capacitor C */}
          <line x1="162" y1="96" x2="162" y2="138" stroke={wireRf} strokeWidth="1.6" />
          <line x1="150" y1="138" x2="174" y2="138" stroke="#38bdf8" strokeWidth="2.4" />
          <line x1="150" y1="148" x2="174" y2="148" stroke="#38bdf8" strokeWidth="2.4" />
          <line x1="162" y1="148" x2="162" y2="208" stroke="#64748b" strokeWidth="1.6" />
          {/* Variable capacitor diagonal arrow */}
          <line x1="148" y1="158" x2="176" y2="128" stroke="#f59e0b" strokeWidth="1.5" />
          <polygon points="178,126 171,128 175,133" fill="#f59e0b" />
          <text x="142" y="226" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            C={live.isValidInput ? `${live.tuningCapPf.toFixed(0)}pF` : '—'}
          </text>
        </HighlightGroup>

        {/* Germanium Diode Envelope Detector (D, C_d, R_d) */}
        <HighlightGroup partKey="diodeDetector">
          <line x1="176" y1="96" x2="196" y2="96" stroke={wireRf} strokeWidth="1.8" />
          {/* Diode triangle + cathode bar */}
          <polygon points="196,87 196,105 212,96" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.8" />
          <line x1="212" y1="87" x2="212" y2="105" stroke="#f59e0b" strokeWidth="2.2" />
          <text x="204" y="80" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            D (Ge)
          </text>
          <line x1="212" y1="96" x2="262" y2="96" stroke={wireAudio} strokeWidth="1.8" />

          {/* Shunt Detector Filter C_d & R_d */}
          <line x1="232" y1="96" x2="232" y2="136" stroke="#94a3b8" strokeWidth="1.4" />
          <line x1="224" y1="136" x2="240" y2="136" stroke="#38bdf8" strokeWidth="2" />
          <line x1="224" y1="144" x2="240" y2="144" stroke="#38bdf8" strokeWidth="2" />
          <line x1="232" y1="144" x2="232" y2="208" stroke="#64748b" strokeWidth="1.4" />
          <text x="220" y="143" textAnchor="end" fill="#7dd3fc" fontSize="7.8" fontFamily="monospace">
            C_d
          </text>

          <line x1="252" y1="96" x2="252" y2="124" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="246" y="124" width="12" height="32" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="252" y1="156" x2="252" y2="208" stroke="#64748b" strokeWidth="1.4" />
          <text x="252" y="170" textAnchor="middle" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace">
            R_d
          </text>
        </HighlightGroup>

        {/* Audio Transistor Amplifier Stage +9 V DC */}
        <HighlightGroup partKey="afStage">
          {/* +9 V DC rail box */}
          <rect
            x="270"
            y="34"
            width="64"
            height="18"
            rx="4"
            fill="#111827"
            stroke={wireV}
            strokeWidth="1.4"
          />
          <text
            x="302"
            y="46"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#94a3b8'}
            fontSize="8.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            +9 V DC
          </text>
          <line x1="302" y1="52" x2="302" y2="74" stroke={wireV} strokeWidth="1.5" />

          {/* Audio Amp Triangle / Transistor Block */}
          <polygon
            points="272,76 272,138 332,107"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="2"
          />
          <text x="295" y="105" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            AF
          </text>
          <text x="295" y="116" textAnchor="middle" fill="#34d399" fontSize="7.8" fontFamily="monospace">
            AMP
          </text>
          <line x1="262" y1="96" x2="272" y2="96" stroke={wireAudio} strokeWidth="1.8" />
          <line x1="302" y1="124" x2="302" y2="208" stroke="#64748b" strokeWidth="1.5" />

          {/* Output wire to Oscilloscope / Speaker */}
          <line x1="332" y1="107" x2="354" y2="107" stroke={wireAudio} strokeWidth="2.2" />

          {/* Common Ground Bus */}
          <line x1="112" y1="208" x2="334" y2="208" stroke="#64748b" strokeWidth="2" />
          <line x1="224" y1="208" x2="224" y2="220" stroke="#64748b" strokeWidth="2" />
          <line x1="212" y1="220" x2="236" y2="220" stroke="#64748b" strokeWidth="2" />
          <line x1="217" y1="225" x2="231" y2="225" stroke="#64748b" strokeWidth="1.6" />
          <text x="224" y="238" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            GND
          </text>
        </HighlightGroup>

        {/* Audio Output Oscilloscope + Speaker Cone */}
        <HighlightGroup partKey="speakerScope">
          <rect
            x="354"
            y="42"
            width="142"
            height="196"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text x="425" y="59" textAnchor="middle" fill="#e2e8f0" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            AUDIO SCOPE / SPK
          </text>
          <rect x="364" y="68" width="122" height="118" rx="6" fill="#060b14" stroke="#1e293b" strokeWidth="1.2" />
          <line x1="364" y1="128" x2="486" y2="128" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="395" y1="68" x2="395" y2="186" stroke="#1e293b" strokeWidth="0.9" />
          <line x1="425" y1="68" x2="425" y2="186" stroke="#1e293b" strokeWidth="0.9" />
          <line x1="455" y1="68" x2="455" y2="186" stroke="#1e293b" strokeWidth="0.9" />

          {/* Audio Sine Waveform */}
          <path d={audioWavePath} fill="none" stroke={wireAudio} strokeWidth="2.1" />

          {/* Signal Strength Meter Bar */}
          <rect x="366" y="194" width="118" height="8" rx="3" fill="#1e293b" />
          <rect
            x="366"
            y="194"
            width={Math.max(0, live.signalStrength * 118)}
            height="8"
            rx="3"
            fill={live.signalStrength >= 0.9 ? '#10b981' : '#f59e0b'}
          />
          <text x="425" y="218" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.isValidInput ? `V_out = ${live.audioOutputMv.toFixed(1)} mV` : 'V_out = 0.0 mV'}
          </text>
          <text x="425" y="231" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            Dial {live.dialPositionPct.toFixed(0)}% · L = {live.inductanceUh} μH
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
                  : live.signalStrength >= 0.9
                    ? '#064e3b'
                    : '#451a03'
              }
              stroke={
                !live.powerOn
                  ? '#475569'
                  : live.signalStrength >= 0.9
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
                !live.powerOn
                  ? '#cbd5e1'
                  : live.signalStrength >= 0.9
                    ? '#34d399'
                    : '#fcd34d'
              }
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="monospace">
              {live.powerOn ? 'AM Diode Detector + AF Amp Active' : 'Switch +9 V DC ON to Tune'}
            </text>

            {[
              { k: 'Tank Coil L:', v: `${live.inductanceUh} μH`, c: '#e2e8f0' },
              {
                k: 'Tuning Cap C:',
                v: live.isValidInput ? `${live.tuningCapPf.toFixed(1)} pF` : '—',
                c: '#fbbf24',
              },
              {
                k: 'Dial Position:',
                v: `${live.dialPositionPct.toFixed(1)} %`,
                c: '#94a3b8',
              },
              {
                k: 'Station Freq f:',
                v: live.isValidInput ? `${live.signalFreqKhz.toFixed(1)} kHz` : '—',
                c: '#38bdf8',
              },
              {
                k: 'Audio V_out:',
                v: live.powerOn && live.isValidInput ? `${live.audioOutputMv.toFixed(1)} mV` : '—',
                c: '#34d399',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${idx * 30})`}>
                <text x="538" y="106" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="762"
                  y="106"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="11.5"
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
