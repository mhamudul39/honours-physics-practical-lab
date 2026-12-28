import React, { useMemo } from 'react';
import { AfLiveState, formatAfFrequency } from '../utils/afAmplifier';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface AfAmplifierSvgProps {
  live: AfLiveState;
}

export const AfAmplifierSvg: React.FC<AfAmplifierSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();

  // Oscilloscope screen bounds (inside x <= 510 so full-width on phone!)
  const scopeX = 356;
  const scopeY = 74;
  const scopeW = 138;
  const scopeH = 114;
  const scopeMidY = scopeY + scopeH / 2;

  // Build normalized dual-trace sine waveforms (Ch1: V_in yellow, Ch2: 180° inverted V_out emerald)
  const { vinPath, voutPath } = useMemo(() => {
    if (!live.powerOn) return { vinPath: '', voutPath: '' };
    const samples = 72;
    // Visual cycles gently scale with log frequency (1.5 to 4 cycles)
    const logFrac = (Math.log10(live.frequencyHz) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20));
    const cycles = 1.6 + logFrac * 2.4;
    const vinAmp = 12 + ((live.vinMv - 10) / 30) * 6; // 12..18 px
    // Normalize V_out visual amplitude against realistic 2000 mV full scale
    const voutAmp = Math.min(44, Math.max(4, (live.voutMv / 1400) * 40));

    const inPts: string[] = [];
    const outPts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const x = scopeX + 6 + frac * (scopeW - 12);
      const phase = frac * cycles * 2 * Math.PI;
      const yIn = scopeMidY - vinAmp * Math.sin(phase);
      // CE stage inverts output by 180 deg (+sin instead of -sin)
      const yOut = scopeMidY + voutAmp * Math.sin(phase);
      inPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yIn.toFixed(1)}`);
      outPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yOut.toFixed(1)}`);
    }
    return { vinPath: inPts.join(' '), voutPath: outPts.join(' ') };
  }, [live.powerOn, live.frequencyHz, live.vinMv, live.voutMv, scopeMidY]);

  const statusText = !live.powerOn
    ? 'POWER OFF'
    : live.bandHint === 'midband'
    ? `MIDBAND · ${live.gainDb.toFixed(1)} dB`
    : live.bandHint === 'low-rolloff'
    ? `LOW ROLL-OFF · ${live.gainDb.toFixed(1)} dB`
    : `HIGH ROLL-OFF · ${live.gainDb.toFixed(1)} dB`;

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : live.bandHint === 'midband'
    ? 'emerald'
    : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="AF AMPLIFIER READOUT"
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON the +12 V DC supply to bias the CE amplifier and view waveforms.'
          : `Input ${live.vinMv.toFixed(1)} mV at ${formatAfFrequency(live.frequencyHz)} → Output ${live.voutMv.toFixed(1)} mV (180° inverted, A_v = ${live.voltageGain.toFixed(2)}).`
      }
      hintHighlight={live.powerOn}
      items={[
        { label: 'Frequency f', value: formatAfFrequency(live.frequencyHz), tone: 'sky' },
        { label: 'Input V_in', value: `${live.vinMv.toFixed(1)} mV`, tone: 'amber' },
        {
          label: 'Output V_out',
          value: live.powerOn ? `${live.voutMv.toFixed(1)} mV` : '0.0 mV',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Gain (dB)',
          value: live.powerOn ? `${live.gainDb.toFixed(2)} dB` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireV = live.powerOn ? '#38bdf8' : '#475569';
  const wireSig = live.powerOn ? '#f59e0b' : '#475569';
  const wireOut = live.powerOn ? '#10b981' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="Common-Emitter Audio Frequency (AF) Amplifier Schematic & Oscilloscope"
      testIdPrefix="af"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Common-emitter AF amplifier with function generator, coupling capacitors C1 and C2, voltage divider bias, NPN transistor, +12V DC supply, and dual-channel oscilloscope"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header title */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.7"
        >
          COMMON-EMITTER AF AMPLIFIER · {live.powerOn ? formatAfFrequency(live.frequencyHz) : 'DC POWER OFF'}
        </text>

        {/* Ground bus & +12V rail */}
        <HighlightGroup partKey="dcSupply">
          <line x1="140" y1="44" x2="296" y2="44" stroke={wireV} strokeWidth="2.2" />
          <rect
            x="212"
            y="31"
            width="64"
            height="19"
            rx="4"
            fill="#111827"
            stroke={wireV}
            strokeWidth="1.4"
          />
          <text
            x="244"
            y="43.5"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#94a3b8'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            +12 V DC
          </text>
          {/* Ground bus */}
          <line x1="48" y1="238" x2="342" y2="238" stroke="#64748b" strokeWidth="2" />
          <line x1="196" y1="238" x2="196" y2="249" stroke="#64748b" strokeWidth="2" />
          <line x1="184" y1="249" x2="208" y2="249" stroke="#64748b" strokeWidth="2" />
          <line x1="189" y1="254" x2="203" y2="254" stroke="#64748b" strokeWidth="1.6" />
          <line x1="193" y1="259" x2="199" y2="259" stroke="#64748b" strokeWidth="1.3" />
          <text
            x="196"
            y="271"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="8.5"
            fontFamily="monospace"
          >
            GND
          </text>
        </HighlightGroup>

        {/* Function Generator */}
        <HighlightGroup partKey="functionGenerator">
          <rect
            x="18"
            y="112"
            width="64"
            height="54"
            rx="6"
            fill="#111827"
            stroke={wireSig}
            strokeWidth="1.6"
          />
          <text
            x="50"
            y="131"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            AF GEN
          </text>
          <text
            x="50"
            y="144"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="8.5"
            fontFamily="monospace"
          >
            {live.vinMv.toFixed(0)} mV
          </text>
          <text
            x="50"
            y="157"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="8"
            fontFamily="monospace"
          >
            Sine V_in
          </text>
          {/* Generator return to GND */}
          <line x1="48" y1="166" x2="48" y2="238" stroke="#64748b" strokeWidth="1.8" />
          {/* Signal wire to C1 */}
          <line x1="82" y1="138" x2="108" y2="138" stroke={wireSig} strokeWidth="2" />
        </HighlightGroup>

        {/* Coupling capacitors C1, C2 and bypass C_E */}
        <HighlightGroup partKey="couplingCaps">
          {/* C1 */}
          <line x1="108" y1="126" x2="108" y2="150" stroke="#fbbf24" strokeWidth="2.2" />
          <line x1="115" y1="126" x2="115" y2="150" stroke="#fbbf24" strokeWidth="2.2" />
          <text x="111" y="120" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace" fontWeight="700">
            C_1
          </text>
          <line x1="115" y1="138" x2="196" y2="138" stroke={wireSig} strokeWidth="2" />

          {/* C2 output coupling */}
          <line x1="252" y1="110" x2="300" y2="110" stroke={wireOut} strokeWidth="2" />
          <line x1="300" y1="98" x2="300" y2="122" stroke="#34d399" strokeWidth="2.2" />
          <line x1="307" y1="98" x2="307" y2="122" stroke="#34d399" strokeWidth="2.2" />
          <text x="303" y="136" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace" fontWeight="700" data-testid="af-label-c2">
            C_2
          </text>
          <line x1="307" y1="110" x2="356" y2="110" stroke={wireOut} strokeWidth="2" />

          {/* Bypass capacitor C_E in parallel with R_E */}
          <line x1="252" y1="176" x2="294" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="294" y1="176" x2="294" y2="199" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="284" y1="199" x2="304" y2="199" stroke="#38bdf8" strokeWidth="2.2" />
          <line x1="284" y1="206" x2="304" y2="206" stroke="#38bdf8" strokeWidth="2.2" />
          <line x1="294" y1="206" x2="294" y2="238" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="310" y="206" fill="#7dd3fc" fontSize="9" fontFamily="monospace" fontWeight="700">
            C_E
          </text>
        </HighlightGroup>

        {/* Bias network + NPN CE Transistor */}
        <HighlightGroup partKey="transistorStage">
          {/* R1 (top divider) */}
          <line x1="154" y1="44" x2="154" y2="70" stroke={wireV} strokeWidth="1.8" />
          <rect x="146" y="70" width="16" height="36" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
          <text x="140" y="92" textAnchor="end" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
            R_1
          </text>
          <line x1="154" y1="106" x2="154" y2="138" stroke={wireSig} strokeWidth="1.8" />

          {/* R2 (bottom divider) */}
          <line x1="154" y1="138" x2="154" y2="168" stroke="#94a3b8" strokeWidth="1.8" />
          <rect x="146" y="168" width="16" height="36" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
          <text x="140" y="190" textAnchor="end" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
            R_2
          </text>
          <line x1="154" y1="204" x2="154" y2="238" stroke="#64748b" strokeWidth="1.8" />

          {/* R_C collector resistor */}
          <line x1="252" y1="44" x2="252" y2="62" stroke={wireV} strokeWidth="1.8" />
          <rect x="244" y="62" width="16" height="34" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.3" />
          <text x="238" y="83" textAnchor="end" fill="#7dd3fc" fontSize="9" fontFamily="monospace" fontWeight="700" data-testid="af-label-rc">
            R_C
          </text>
          <line x1="252" y1="96" x2="252" y2="122" stroke={wireOut} strokeWidth="1.8" />

          {/* NPN Transistor circle */}
          <circle
            cx="232"
            cy="138"
            r="24"
            fill="#0f172a"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="1.8"
          />
          <line x1="224" y1="125" x2="224" y2="151" stroke="#e2e8f0" strokeWidth="2.8" />
          <line x1="196" y1="138" x2="224" y2="138" stroke={wireSig} strokeWidth="2" />
          <line x1="224" y1="131" x2="252" y2="120" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="224" y1="145" x2="252" y2="156" stroke="#e2e8f0" strokeWidth="2" />
          <polygon points="249,155 240,147 237,154" fill="#10b981" />
          <text x="200" y="131" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            B
          </text>
          <text x="258" y="124" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            C
          </text>
          <text x="258" y="160" fill="#38bdf8" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            E
          </text>
          <text x="202" y="176" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            NPN CE
          </text>

          {/* Emitter resistor R_E */}
          <line x1="252" y1="156" x2="252" y2="184" stroke="#94a3b8" strokeWidth="1.8" />
          <rect x="244" y="184" width="16" height="34" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
          <text x="239" y="205" textAnchor="end" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
            R_E
          </text>
          <line x1="252" y1="218" x2="252" y2="238" stroke="#64748b" strokeWidth="1.8" />
        </HighlightGroup>

        {/* Dual-Channel Oscilloscope */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x={scopeX - 6}
            y="50"
            width={scopeW + 12}
            height="172"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? '#334155' : '#1e293b'}
            strokeWidth="1.5"
          />
          <text
            x={scopeX + scopeW / 2}
            y="66"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            OSCILLOSCOPE (CRO)
          </text>
          <rect
            x={scopeX}
            y={scopeY}
            width={scopeW}
            height={scopeH}
            rx="5"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {/* Graticule grid */}
          {[1, 2, 3].map((k) => (
            <line
              key={`gx-${k}`}
              x1={scopeX + (scopeW * k) / 4}
              y1={scopeY}
              x2={scopeX + (scopeW * k) / 4}
              y2={scopeY + scopeH}
              stroke="#1e293b"
              strokeWidth="0.8"
            />
          ))}
          <line
            x1={scopeX}
            y1={scopeMidY}
            x2={scopeX + scopeW}
            y2={scopeMidY}
            stroke="#334155"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          {/* Waveforms */}
          {live.powerOn ? (
            <>
              <path d={vinPath} fill="none" stroke="#fbbf24" strokeWidth="1.4" opacity="0.85" />
              <path d={voutPath} fill="none" stroke="#10b981" strokeWidth="2" />
            </>
          ) : (
            <text
              x={scopeX + scopeW / 2}
              y={scopeMidY + 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="9"
              fontFamily="monospace"
            >
              NO SIGNAL (OFF)
            </text>
          )}
          {/* Legend under scope screen */}
          <text x={scopeX + 4} y="204" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            CH1 V_in: {live.vinMv.toFixed(0)}mV
          </text>
          <text x={scopeX + 4} y="216" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            CH2 V_out: {live.powerOn ? `${live.voutMv.toFixed(1)}mV` : '0.0mV'}
          </text>
        </HighlightGroup>

        {/* ========== DESKTOP RIGHT-HAND READOUT PANEL ========== */}
        {!isPhone && (
          <g>
            <rect
              x="524"
              y="16"
              width="258"
              height="252"
              rx="10"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.4"
            />
            <text
              x="653"
              y="38"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="1"
            >
              AMPLIFIER READOUT
            </text>

            <rect
              x="540"
              y="48"
              width="226"
              height="44"
              rx="7"
              fill={
                !live.powerOn
                  ? '#1f1220'
                  : live.bandHint === 'midband'
                  ? '#062c24'
                  : '#1e1b10'
              }
              stroke={
                !live.powerOn
                  ? '#f43f5e'
                  : live.bandHint === 'midband'
                  ? '#10b981'
                  : '#f59e0b'
              }
              strokeWidth="1.3"
            />
            <text
              x="653"
              y="68"
              textAnchor="middle"
              fill={
                !live.powerOn
                  ? '#fda4af'
                  : live.bandHint === 'midband'
                  ? '#34d399'
                  : '#fcd34d'
              }
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              {statusText}
            </text>
            <text
              x="653"
              y="84"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              {live.powerOn ? '180° inverted · Linear active' : 'Switch ON +12 V DC below'}
            </text>

            {[
              { label: 'Frequency f:', value: formatAfFrequency(live.frequencyHz), color: '#38bdf8' },
              { label: 'Input V_in:', value: `${live.vinMv.toFixed(1)} mV`, color: '#fbbf24' },
              {
                label: 'Output V_out:',
                value: live.powerOn ? `${live.voutMv.toFixed(1)} mV` : '0.0 mV',
                color: live.powerOn ? '#34d399' : '#64748b',
              },
              {
                label: 'Gain A_v:',
                value: live.powerOn ? `${live.voltageGain.toFixed(2)}` : '—',
                color: '#e2e8f0',
              },
              {
                label: 'Gain (dB):',
                value: live.powerOn ? `${live.gainDb.toFixed(2)} dB` : '—',
                color: live.powerOn ? '#34d399' : '#64748b',
              },
            ].map((row, idx) => (
              <g key={row.label} transform={`translate(0, ${116 + idx * 28})`}>
                <text x="544" y="0" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                  {row.label}
                </text>
                <text
                  x="764"
                  y="0"
                  textAnchor="end"
                  fill={row.color}
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {row.value}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
