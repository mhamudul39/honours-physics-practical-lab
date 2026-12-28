import React, { useMemo } from 'react';
import { PsoLiveState } from '../utils/phaseShiftOscillator';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface PhaseShiftOscillatorSvgProps {
  live: PsoLiveState;
}

export const PhaseShiftOscillatorSvg: React.FC<PhaseShiftOscillatorSvgProps> = ({
  live,
}) => {
  const isPhone = useIsPhone();

  // Oscilloscope box inside x <= 510 for crisp full-width phone view
  const scopeX = 354;
  const scopeY = 72;
  const scopeW = 140;
  const scopeH = 116;
  const scopeMidY = scopeY + scopeH / 2;

  // Build sinusoidal output waveform with period T markers
  const { wavePath, tStartX, tEndX } = useMemo(() => {
    if (!live.powerOn || !live.isValidInput || live.measuredFreqHz <= 0) {
      return { wavePath: '', tStartX: scopeX + 20, tEndX: scopeX + 80 };
    }
    const samples = 80;
    // Show ~2.2 to 3.4 clean sine cycles depending on frequency so period T cursor is always readable
    const logFrac = Math.min(
      1,
      Math.max(0, (Math.log10(Math.max(10, live.measuredFreqHz)) - 1.5) / 3)
    );
    const cycles = 2.0 + logFrac * 1.4;
    const amp = 34;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const x = scopeX + 8 + frac * (scopeW - 16);
      const y = scopeMidY - amp * Math.sin(frac * cycles * 2 * Math.PI);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const cycleWidth = (scopeW - 16) / cycles;
    const startX = scopeX + 8 + cycleWidth * 0.25;
    const endX = startX + cycleWidth;
    return { wavePath: pts.join(' '), tStartX: startX, tEndX: endX };
  }, [live.powerOn, live.isValidInput, live.measuredFreqHz, scopeMidY]);

  const statusText = !live.powerOn
    ? 'POWER OFF'
    : !live.isValidInput
    ? 'INVALID R / C'
    : `f = ${live.measuredFreqHz.toFixed(1)} Hz`;

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : !live.isValidInput
    ? 'amber'
    : 'emerald';

  const mobilePanel = (
    <MobileReadoutPanel
      title="PHASE SHIFT OSCILLATOR READOUT"
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON the DC supply to start self-sustaining RC sinusoidal oscillations.'
          : !live.isValidInput
          ? 'Enter valid R (1–100 kΩ) and C (1–100 nF) values.'
          : `Stable sine wave: Period T = ${live.periodMs.toFixed(live.periodMs >= 10 ? 2 : 3)} ms → f = 1/T = ${live.measuredFreqHz.toFixed(1)} Hz.`
      }
      hintHighlight={live.powerOn && live.isValidInput}
      items={[
        { label: 'Resistor R', value: live.isValidInput ? `${live.rKohm.toFixed(1)} kΩ` : '—', tone: 'amber' },
        { label: 'Capacitor C', value: live.isValidInput ? `${live.cNf.toFixed(1)} nF` : '—', tone: 'sky' },
        {
          label: 'Period T',
          value: live.powerOn && live.isValidInput ? `${live.periodMs.toFixed(live.periodMs >= 10 ? 2 : 3)} ms` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Measured f',
          value: live.powerOn && live.isValidInput ? `${live.measuredFreqHz.toFixed(1)} Hz` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireSig = live.powerOn ? '#10b981' : '#475569';
  const wireFb = live.powerOn ? '#f59e0b' : '#475569';
  const wireV = live.powerOn ? '#38bdf8' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="RC Phase-Shift Oscillator Schematic & Live Oscilloscope Output"
      testIdPrefix="pso"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="RC phase shift oscillator with inverting amplifier stage, three cascaded RC feedback sections, DC power supply, and oscilloscope displaying output sine wave period T"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header */}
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
          RC PHASE-SHIFT OSCILLATOR ({live.stageId === 'opamp-741' ? 'OP-AMP 741' : 'NPN CE'}) · {live.powerOn ? 'OSCILLATING' : 'POWER OFF'}
        </text>

        {/* DC Supply rail & GND bus */}
        <HighlightGroup partKey="dcSupply">
          <rect
            x="166"
            y="29"
            width="92"
            height="17"
            rx="4"
            fill="#111827"
            stroke={wireV}
            strokeWidth="1.4"
          />
          <text
            x="212"
            y="40.5"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#94a3b8'}
            fontSize="8.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.stageId === 'opamp-741' ? '±12 V DC' : '+12 V DC'}
          </text>
          <line x1="212" y1="46" x2="212" y2="56" stroke={wireV} strokeWidth="1.4" strokeDasharray="2 2" />
          {live.stageId === 'opamp-741' && (
            <line x1="212" y1="73" x2="212" y2="91" stroke={wireV} strokeWidth="1.4" strokeDasharray="2 2" />
          )}

          {/* Ground bus at bottom */}
          <line x1="48" y1="244" x2="328" y2="244" stroke="#64748b" strokeWidth="2" />
          <line x1="188" y1="244" x2="188" y2="254" stroke="#64748b" strokeWidth="2" />
          <line x1="176" y1="254" x2="200" y2="254" stroke="#64748b" strokeWidth="2" />
          <line x1="181" y1="259" x2="195" y2="259" stroke="#64748b" strokeWidth="1.6" />
          <text x="188" y="272" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            GND
          </text>
        </HighlightGroup>

        {/* Inverting Amplifier Stage (180° phase inversion) */}
        <HighlightGroup partKey="amplifierStage">
          {live.stageId === 'opamp-741' ? (
            <g data-testid="pso-opamp-stage">
              {/* Feedback resistor R_f over amplifier */}
              <line x1="142" y1="98" x2="142" y2="65" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="142" y1="65" x2="184" y2="65" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="184" y="56" width="56" height="17" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.3" />
              <text x="212" y="67.5" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                R_f (≥29R)
              </text>
              <line x1="240" y1="65" x2="296" y2="65" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="296" y1="65" x2="296" y2="110" stroke={wireSig} strokeWidth="1.8" />

              {/* Input resistor R_in */}
              <rect x="86" y="90" width="40" height="16" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
              <text x="106" y="101" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
                R_in
              </text>
              <line x1="126" y1="98" x2="174" y2="98" stroke={wireFb} strokeWidth="1.8" />

              {/* Op-Amp / Inverting Stage Triangle */}
              <polygon
                points="174,80 174,140 256,110"
                fill="#111827"
                stroke={live.powerOn ? '#10b981' : '#64748b'}
                strokeWidth="2"
              />
              <text x="184" y="100" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
                −
              </text>
              <text x="184" y="124" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
                +
              </text>
              <text x="208" y="112" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                180°
              </text>
              {/* Non-inverting input grounded */}
              <line x1="158" y1="120" x2="174" y2="120" stroke="#64748b" strokeWidth="1.6" />
              <line x1="158" y1="120" x2="158" y2="146" stroke="#64748b" strokeWidth="1.6" />
              <line x1="150" y1="146" x2="166" y2="146" stroke="#64748b" strokeWidth="1.6" />

              {/* Amplifier Output wire to Oscilloscope & Feedback Ladder */}
              <line x1="256" y1="110" x2="354" y2="110" stroke={wireSig} strokeWidth="2.2" />
              <circle cx="296" cy="110" r="3" fill={wireSig} />
              <text x="320" y="102" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="700">
                V_out
              </text>
            </g>
          ) : (
            <g data-testid="pso-npn-transistor">
              {/* +12 V DC rail over base divider and collector resistor */}
              <line x1="138" y1="52" x2="256" y2="52" stroke={wireV} strokeWidth="1.8" />
              <circle cx="212" cy="52" r="2.5" fill={wireV} />

              {/* Base bias divider R1 (top) and R2 (bottom) */}
              <line x1="138" y1="52" x2="138" y2="58" stroke={wireV} strokeWidth="1.5" />
              <rect x="132" y="58" width="12" height="20" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="127" y="71" textAnchor="end" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
                R_1
              </text>
              <line x1="138" y1="78" x2="138" y2="104" stroke={wireFb} strokeWidth="1.6" />
              <rect x="132" y="104" width="12" height="19" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="127" y="117" textAnchor="end" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
                R_2
              </text>
              <line x1="138" y1="123" x2="138" y2="134" stroke="#64748b" strokeWidth="1.5" />
              <line x1="131" y1="134" x2="145" y2="134" stroke="#64748b" strokeWidth="1.5" />

              {/* Feedback return wire from RC ladder into Base (B) */}
              <line x1="86" y1="98" x2="184" y2="98" stroke={wireFb} strokeWidth="1.8" />
              <circle cx="138" cy="98" r="2.5" fill={wireFb} />

              {/* Collector resistor R_C from +12 V rail to Collector (C) */}
              <line x1="256" y1="52" x2="256" y2="60" stroke={wireV} strokeWidth="1.6" />
              <rect x="249" y="60" width="14" height="24" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.3" />
              <text x="268" y="75" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                R_C
              </text>
              <line x1="256" y1="84" x2="256" y2="110" stroke={wireSig} strokeWidth="1.8" />

              {/* NPN Common-Emitter Transistor Q1 symbol */}
              <circle
                cx="202"
                cy="98"
                r="19"
                fill="#111827"
                stroke={live.powerOn ? '#10b981' : '#64748b'}
                strokeWidth="2"
              />
              {/* Base bar */}
              <line x1="194" y1="87" x2="194" y2="109" stroke="#e2e8f0" strokeWidth="2.6" />
              {/* Base lead from feedback line */}
              <line x1="184" y1="98" x2="194" y2="98" stroke={wireFb} strokeWidth="1.8" />
              {/* Collector diagonal up-right to Collector node */}
              <line x1="194" y1="92" x2="215" y2="85" stroke="#e2e8f0" strokeWidth="2" />
              <line x1="215" y1="85" x2="256" y2="85" stroke={wireSig} strokeWidth="1.8" />
              <line x1="256" y1="85" x2="256" y2="110" stroke={wireSig} strokeWidth="1.8" />
              {/* Emitter diagonal down-right with outward NPN arrow */}
              <line x1="194" y1="104" x2="215" y2="112" stroke="#e2e8f0" strokeWidth="2" />
              <polygon points="214,112 206,105 204,112" fill="#10b981" />

              {/* Emitter resistor R_E to ground (cleanly above RC caption) */}
              <line x1="215" y1="112" x2="215" y2="119" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="209" y="119" width="12" height="14" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="215" y1="133" x2="215" y2="139" stroke="#64748b" strokeWidth="1.5" />
              <line x1="208" y1="139" x2="222" y2="139" stroke="#64748b" strokeWidth="1.5" />
              <text x="226" y="129" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                R_E
              </text>

              {/* Terminal & device labels */}
              <text x="176" y="109" textAnchor="end" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                B
              </text>
              <text x="234" y="81" textAnchor="middle" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                C
              </text>
              <text x="202" y="130" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="700">
                E
              </text>
              <text x="195" y="71" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace" fontWeight="700">
                Q1 NPN CE (180°)
              </text>

              {/* Collector Output wire to Oscilloscope & Feedback Ladder */}
              <line x1="256" y1="110" x2="354" y2="110" stroke={wireSig} strokeWidth="2.2" />
              <circle cx="296" cy="110" r="3" fill={wireSig} />
              <text x="320" y="102" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="700">
                V_out
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Three-Section RC Phase-Shift Feedback Ladder (180° total: 3 × 60°) */}
        <HighlightGroup partKey="rcNetwork">
          {/* Drop from V_out down to RC ladder */}
          <line x1="296" y1="110" x2="296" y2="180" stroke={wireFb} strokeWidth="1.8" />
          {/* Feedback return from ladder left end back to R_in */}
          <line x1="48" y1="180" x2="48" y2="98" stroke={wireFb} strokeWidth="1.8" />
          <line x1="48" y1="98" x2="86" y2="98" stroke={wireFb} strokeWidth="1.8" />

          {/* Section 1, 2, 3 capacitors along horizontal feedback line (right to left) */}
          {[
            { cx: 256, rx: 224, label: 'C' },
            { cx: 184, rx: 152, label: 'C' },
            { cx: 112, rx: 80, label: 'C' },
          ].map((sec, i) => (
            <g key={`rc-${i}`}>
              {/* Horizontal wire into capacitor */}
              <line x1={sec.cx + 40} y1="180" x2={sec.cx + 4} y2="180" stroke={wireFb} strokeWidth="1.8" />
              {/* Capacitor plates */}
              <line x1={sec.cx + 4} y1="168" x2={sec.cx + 4} y2="192" stroke="#38bdf8" strokeWidth="2.2" />
              <line x1={sec.cx - 4} y1="168" x2={sec.cx - 4} y2="192" stroke="#38bdf8" strokeWidth="2.2" />
              <text x={sec.cx} y="162" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                {sec.label}
              </text>
              {/* Wire from capacitor to shunt resistor node */}
              <line x1={sec.cx - 4} y1="180" x2={sec.rx} y2="180" stroke={wireFb} strokeWidth="1.8" />
              {/* Shunt Resistor R down to GND */}
              <line x1={sec.rx} y1="180" x2={sec.rx} y2="196" stroke="#94a3b8" strokeWidth="1.5" />
              <rect
                x={sec.rx - 7}
                y="196"
                width="14"
                height="30"
                rx="2"
                fill="#1e293b"
                stroke="#f59e0b"
                strokeWidth="1.3"
              />
              <text
                x={sec.rx - 11}
                y="214"
                textAnchor="end"
                fill="#fde68a"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                R
              </text>
              <line x1={sec.rx} y1="226" x2={sec.rx} y2="244" stroke="#64748b" strokeWidth="1.5" />
            </g>
          ))}
          {/* Connect last node to left vertical return */}
          <line x1="80" y1="180" x2="48" y2="180" stroke={wireFb} strokeWidth="1.8" />

          {/* RC summary caption strictly between vertical wires (x=48..296) */}
          <text
            x="172"
            y="151"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="8.0"
            fontFamily="monospace"
            fontWeight="700"
          >
            3-Section RC (180°) · R={live.isValidInput ? live.rKohm.toFixed(1) : '—'}kΩ, C={live.isValidInput ? live.cNf.toFixed(1) : '—'}nF
          </text>
        </HighlightGroup>

        {/* Oscilloscope Output Display */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x={scopeX - 6}
            y="50"
            width={scopeW + 12}
            height="174"
            rx="8"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text
            x={scopeX + scopeW / 2}
            y="65"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            OSCILLOSCOPE (T)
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
          {/* Grid */}
          {[1, 2, 3].map((k) => (
            <line
              key={`pgx-${k}`}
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
          {live.powerOn && live.isValidInput ? (
            <>
              <path d={wavePath} fill="none" stroke="#10b981" strokeWidth="2.1" />
              {/* Period T measurement cursor */}
              <line x1={tStartX} y1={scopeY + 12} x2={tStartX} y2={scopeY + scopeH - 8} stroke="#fbbf24" strokeWidth="1" strokeDasharray="2 2" />
              <line x1={tEndX} y1={scopeY + 12} x2={tEndX} y2={scopeY + scopeH - 8} stroke="#fbbf24" strokeWidth="1" strokeDasharray="2 2" />
              <line x1={tStartX} y1={scopeY + 16} x2={tEndX} y2={scopeY + 16} stroke="#fbbf24" strokeWidth="1.3" />
              <text
                x={(tStartX + tEndX) / 2}
                y={scopeY + 12}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                T
              </text>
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
              {live.powerOn ? 'CHECK R / C' : 'DC POWER OFF'}
            </text>
          )}
          <text x={scopeX + 4} y="204" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            T = {live.powerOn && live.isValidInput ? `${live.periodMs.toFixed(live.periodMs >= 10 ? 2 : 3)} ms` : '—'}
          </text>
          <text x={scopeX + 4} y="216" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            f = {live.powerOn && live.isValidInput ? `${live.measuredFreqHz.toFixed(1)} Hz` : '—'}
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
              OSCILLATOR READOUT
            </text>

            <rect
              x="540"
              y="48"
              width="226"
              height="44"
              rx="7"
              fill={!live.powerOn ? '#1f1220' : live.isValidInput ? '#062c24' : '#1e1b10'}
              stroke={!live.powerOn ? '#f43f5e' : live.isValidInput ? '#10b981' : '#f59e0b'}
              strokeWidth="1.3"
            />
            <text
              x="653"
              y="68"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.isValidInput ? '#34d399' : '#fcd34d'}
              fontSize="12.5"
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
              {live.powerOn
                ? live.isValidInput
                  ? `Sine wave ${live.vppVolts.toFixed(1)} Vpp · Ready`
                  : 'Enter valid R and C'
                : 'Switch ON DC power below'}
            </text>

            {[
              { label: 'Resistor R:', value: live.isValidInput ? `${live.rKohm.toFixed(1)} kΩ` : '—', color: '#fbbf24' },
              { label: 'Capacitor C:', value: live.isValidInput ? `${live.cNf.toFixed(1)} nF` : '—', color: '#38bdf8' },
              {
                label: '1 / (R·C):',
                value: live.isValidInput ? `${live.invRcKPerSec.toFixed(2)}×10³ s⁻¹` : '—',
                color: '#e2e8f0',
              },
              {
                label: 'Period T:',
                value: live.powerOn && live.isValidInput ? `${live.periodMs.toFixed(live.periodMs >= 10 ? 2 : 3)} ms` : '—',
                color: '#38bdf8',
              },
              {
                label: 'Measured f:',
                value: live.powerOn && live.isValidInput ? `${live.measuredFreqHz.toFixed(1)} Hz` : '—',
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
