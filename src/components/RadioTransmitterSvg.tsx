import React, { useMemo } from 'react';
import { TransmitterLiveState } from '../utils/radioTransmitter';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface RadioTransmitterSvgProps {
  live: TransmitterLiveState;
}

export const RadioTransmitterSvg: React.FC<RadioTransmitterSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();

  // Live AM modulated carrier + upper/lower envelope paths inside oscilloscope
  const { carrierPath, upperEnvPath, lowerEnvPath, maxY, minY } = useMemo(() => {
    const x0 = 330;
    const w = 152;
    const cy = 126;
    const baseAmp = 24; // unmodulated carrier half-height (px)

    if (!live.powerOn || !live.isValidInput) {
      return {
        carrierPath: `M ${x0} ${cy} L ${x0 + w} ${cy}`,
        upperEnvPath: '',
        lowerEnvPath: '',
        maxY: cy,
        minY: cy,
      };
    }

    const mVisual = Math.min(1.15, live.modIndex);
    const carrierPts: string[] = [];
    const upperPts: string[] = [];
    const lowerPts: string[] = [];
    const envCycles = 1.5;
    const carrierCycles = 19;
    const steps = 160;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + t * w;
      // Start at crest so A_max & A_min are clearly visible
      const rawEnv = 1 + mVisual * Math.cos(t * 2 * Math.PI * envCycles);
      const env = Math.max(0, rawEnv) * baseAmp;
      const clampedEnv = Math.min(48, env);
      const yUpper = cy - clampedEnv;
      const yLower = cy + clampedEnv;
      const yCarrier = cy - clampedEnv * Math.sin(t * 2 * Math.PI * carrierCycles);

      carrierPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yCarrier.toFixed(1)}`);
      upperPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yUpper.toFixed(1)}`);
      lowerPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yLower.toFixed(1)}`);
    }

    const peakEnv = Math.min(48, (1 + mVisual) * baseAmp);
    const troughEnv = Math.min(48, Math.max(0, 1 - mVisual) * baseAmp);

    return {
      carrierPath: carrierPts.join(' '),
      upperEnvPath: upperPts.join(' '),
      lowerEnvPath: lowerPts.join(' '),
      maxY: cy - peakEnv,
      minY: cy - troughEnv,
    };
  }, [live.powerOn, live.isValidInput, live.modIndex]);

  const badgeText = !live.powerOn
    ? 'POWER OFF'
    : !live.isValidInput
      ? 'INVALID INPUT'
      : live.overModulated
        ? 'OVER-MODULATED (m ≥ 1)'
        : `AM ACTIVE · m = ${live.modIndex.toFixed(2)}`;

  const badgeTone: 'slate' | 'rose' | 'emerald' = !live.powerOn
    ? 'slate'
    : !live.isValidInput || live.overModulated
      ? 'rose'
      : 'emerald';

  const mobilePanel = (
    <MobileReadoutPanel
      title="AM TRANSMITTER ENVELOPE READOUT"
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={[
        {
          label: 'Carrier f_c',
          value: live.powerOn && live.isValidInput ? `${live.carrierFreqKhz.toFixed(1)} kHz` : '—',
          tone: 'sky',
        },
        {
          label: 'Audio V_m / f_m',
          value: live.isValidInput
            ? `${live.modAmpV.toFixed(2)} V · ${live.modFreqKhz.toFixed(1)} kHz`
            : '—',
          tone: 'amber',
        },
        {
          label: 'Envelope A_max / A_min',
          value:
            live.powerOn && live.isValidInput
              ? `${live.aMaxV.toFixed(2)} / ${live.aMinV.toFixed(2)} V`
              : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Mod Index m',
          value:
            live.powerOn && live.isValidInput
              ? `${live.modIndex.toFixed(3)} (${live.modDepthPct.toFixed(1)}%)`
              : '—',
          tone: live.overModulated ? 'rose' : live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireRf = live.powerOn ? '#f59e0b' : '#475569';
  const wireAf = live.powerOn ? '#38bdf8' : '#475569';
  const wireOut = live.powerOn ? (live.overModulated ? '#fb7185' : '#10b981') : '#475569';

  return (
    <ApparatusDiagramFrame
      title="AM Transistor Radio Transmitter Schematic & Modulated Envelope Scope"
      testIdPrefix="tx"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="AM transistor radio transmitter schematic showing RF carrier oscillator, audio modulator, collector-modulated stage, transmitting antenna, and receiving oscilloscope displaying the AM modulated waveform with A_max and A_min"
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
          AM TRANSISTOR RADIO TRANSMITTER ·{' '}
          {live.powerOn && live.isValidInput ? `f_c = ${live.carrierFreqKhz.toFixed(1)} kHz` : 'POWER OFF'}
        </text>

        {/* RF Carrier Oscillator */}
        <HighlightGroup partKey="rfOscillator">
          <rect
            x="16"
            y="48"
            width="92"
            height="68"
            rx="8"
            fill="#111827"
            stroke={wireRf}
            strokeWidth="1.6"
          />
          <text x="62" y="67" textAnchor="middle" fill="#fbbf24" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            RF OSC
          </text>
          <text x="62" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace">
            LC Carrier
          </text>
          <text x="62" y="99" textAnchor="middle" fill="#fde68a" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.carrierFreqKhz.toFixed(0)} kHz` : 'OFF'}
          </text>
          {/* Output wire into Modulator */}
          <line x1="108" y1="82" x2="146" y2="82" stroke={wireRf} strokeWidth="1.8" />
        </HighlightGroup>

        {/* Audio Modulator (Mic / AF Gen) */}
        <HighlightGroup partKey="audioModulator">
          <rect
            x="16"
            y="148"
            width="92"
            height="72"
            rx="8"
            fill="#111827"
            stroke={wireAf}
            strokeWidth="1.6"
          />
          <text x="62" y="167" textAnchor="middle" fill="#38bdf8" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            AF MOD
          </text>
          <text x="62" y="180" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace">
            Mic / Gen
          </text>
          <text x="62" y="196" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            V_m={live.isValidInput ? `${live.modAmpV.toFixed(2)}V` : '—'}
          </text>
          <text x="62" y="210" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            f_m={live.isValidInput ? `${live.modFreqKhz.toFixed(1)}kHz` : '—'}
          </text>
          {/* Feed up into collector modulator */}
          <polyline
            points="108,184 184,184 184,158"
            fill="none"
            stroke={wireAf}
            strokeWidth="1.8"
          />
        </HighlightGroup>

        {/* Collector-Modulated RF Amplifier + +12 V DC */}
        <HighlightGroup partKey="modStage">
          {/* +12 V DC supply rail */}
          <rect
            x="148"
            y="34"
            width="72"
            height="18"
            rx="4"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.4"
          />
          <text
            x="184"
            y="46"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#94a3b8'}
            fontSize="8.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            +12 V DC
          </text>
          <line x1="184" y1="52" x2="184" y2="68" stroke={wireAf} strokeWidth="1.5" />

          {/* Modulator stage block */}
          <rect
            x="146"
            y="68"
            width="76"
            height="90"
            rx="9"
            fill="#111827"
            stroke={wireOut}
            strokeWidth="2"
          />
          <text x="184" y="92" textAnchor="middle" fill="#e2e8f0" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            AM MOD
          </text>
          <text x="184" y="106" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            Collector
          </text>
          <text x="184" y="119" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            RF Stage
          </text>
          {/* Multiplier symbol inside */}
          <circle cx="184" cy="140" r="11" fill="#0f172a" stroke={wireOut} strokeWidth="1.4" />
          <line x1="178" y1="134" x2="190" y2="146" stroke={wireOut} strokeWidth="1.5" />
          <line x1="190" y1="134" x2="178" y2="146" stroke={wireOut} strokeWidth="1.5" />

          {/* Ground symbol under modulator */}
          <line x1="184" y1="184" x2="184" y2="220" stroke="#64748b" strokeWidth="1.6" />
          <line x1="172" y1="220" x2="196" y2="220" stroke="#64748b" strokeWidth="2" />
          <line x1="177" y1="225" x2="191" y2="225" stroke="#64748b" strokeWidth="1.6" />
          <text x="184" y="238" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
            GND
          </text>
        </HighlightGroup>

        {/* Transmitting Whip Antenna & Radiated AM Waves */}
        <HighlightGroup partKey="txAntenna">
          <line x1="222" y1="112" x2="262" y2="112" stroke={wireOut} strokeWidth="2" />
          {/* Mast */}
          <line x1="262" y1="54" x2="262" y2="144" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="250" y1="54" x2="274" y2="54" stroke="#e2e8f0" strokeWidth="1.8" />
          <line x1="250" y1="54" x2="262" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="274" y1="54" x2="262" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
          <text x="262" y="46" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            TX ANT
          </text>

          {/* Radiated AM wave arcs */}
          <path
            d="M 278 92 Q 288 112 278 132"
            fill="none"
            stroke={live.powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.6"
            strokeDasharray="3 2"
          />
          <path
            d="M 288 82 Q 302 112 288 142"
            fill="none"
            stroke={live.powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <path
            d="M 298 74 Q 314 112 298 150"
            fill="none"
            stroke={live.powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <text x="284" y="168" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            AM RF
          </text>
          <text x="284" y="179" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            WAVE
          </text>
        </HighlightGroup>

        {/* Receiving Oscilloscope — Live AM Envelope */}
        <HighlightGroup partKey="rxScope">
          <rect
            x="318"
            y="38"
            width="178"
            height="206"
            rx="10"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text x="407" y="55" textAnchor="middle" fill="#e2e8f0" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            AM ENVELOPE SCOPE
          </text>

          {/* Screen */}
          <rect x="326" y="64" width="162" height="124" rx="6" fill="#060b14" stroke="#1e293b" strokeWidth="1.2" />
          <line x1="326" y1="126" x2="488" y2="126" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="366" y1="64" x2="366" y2="188" stroke="#1e293b" strokeWidth="0.9" />
          <line x1="407" y1="64" x2="407" y2="188" stroke="#1e293b" strokeWidth="0.9" />
          <line x1="448" y1="64" x2="448" y2="188" stroke="#1e293b" strokeWidth="0.9" />

          {/* Modulated RF Carrier Fill */}
          <path d={carrierPath} fill="none" stroke={wireOut} strokeWidth="1.4" opacity="0.85" />
          {/* Envelope Curves */}
          {live.powerOn && live.isValidInput && (
            <>
              <path d={upperEnvPath} fill="none" stroke="#fbbf24" strokeWidth="1.8" />
              <path d={lowerEnvPath} fill="none" stroke="#fbbf24" strokeWidth="1.8" />
              {/* A_max & A_min reference ticks */}
              <line x1="330" y1={maxY} x2="352" y2={maxY} stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="2 2" />
              <text x="355" y={Math.max(74, maxY + 3)} fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
                A_max
              </text>
              <line x1="380" y1={minY} x2="402" y2={minY} stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="2 2" />
              <text x="405" y={Math.min(122, minY + 3)} fill="#fde68a" fontSize="7.4" fontFamily="monospace" fontWeight="700">
                A_min
              </text>
            </>
          )}

          {/* Bottom live readings under scope screen */}
          <text x="407" y="206" textAnchor="middle" fill="#34d399" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.isValidInput
              ? `A_max=${live.aMaxV.toFixed(2)}V  A_min=${live.aMinV.toFixed(2)}V`
              : 'A_max = —   A_min = —'}
          </text>
          <text x="407" y="221" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace">
            {live.powerOn && live.isValidInput
              ? `m = ${live.modIndex.toFixed(3)} (${live.modDepthPct.toFixed(1)}%)`
              : 'Switch +12 V DC ON'}
          </text>
          <text x="407" y="235" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            {live.powerOn && live.isValidInput
              ? `SB: ${live.lsbKhz.toFixed(1)} / ${live.usbKhz.toFixed(1)} kHz`
              : 'Sidebands: —'}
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
                  : live.overModulated
                    ? '#4c0519'
                    : '#064e3b'
              }
              stroke={
                !live.powerOn
                  ? '#475569'
                  : live.overModulated
                    ? '#fb7185'
                    : '#10b981'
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
                  : live.overModulated
                    ? '#fda4af'
                    : '#34d399'
              }
              fontSize="11.2"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">
              {live.powerOn ? 'AM Carrier + Sidebands Radiating' : 'Switch +12 V DC ON to Transmit'}
            </text>

            {[
              {
                k: 'Carrier Freq f_c:',
                v: live.powerOn && live.isValidInput ? `${live.carrierFreqKhz.toFixed(1)} kHz` : '—',
                c: '#38bdf8',
              },
              {
                k: 'Audio f_m / V_m:',
                v: live.isValidInput ? `${live.modFreqKhz.toFixed(1)} kHz · ${live.modAmpV.toFixed(2)} V` : '—',
                c: '#fbbf24',
              },
              {
                k: 'A_max / A_min:',
                v:
                  live.powerOn && live.isValidInput
                    ? `${live.aMaxV.toFixed(2)} / ${live.aMinV.toFixed(2)} V`
                    : '—',
                c: '#34d399',
              },
              {
                k: 'Mod Index m:',
                v:
                  live.powerOn && live.isValidInput
                    ? `${live.modIndex.toFixed(3)} (${live.modDepthPct.toFixed(1)}%)`
                    : '—',
                c: live.overModulated ? '#fb7185' : '#e2e8f0',
              },
              {
                k: 'Sidebands:',
                v:
                  live.powerOn && live.isValidInput
                    ? `${live.lsbKhz.toFixed(1)} / ${live.usbKhz.toFixed(1)} kHz`
                    : '—',
                c: '#7dd3fc',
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
                  fontSize="11.2"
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
