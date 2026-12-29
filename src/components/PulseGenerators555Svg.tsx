import React, { useMemo } from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  PULSE_555_MODES,
  VCC_555,
  V_THRESH_HIGH,
  V_THRESH_LOW,
  samplePulse555Waveforms,
  type Pulse555Measurement,
  type Pulse555Mode,
} from '../utils/pulseGenerators555';

export interface PulseGenerators555SvgProps {
  powerOn: boolean;
  mode: Pulse555Mode;
  triggered: boolean;
  raKOhm: number;
  rbKOhm: number;
  cMicroF: number;
  measurement: Pulse555Measurement | null;
}

export const PulseGenerators555Svg: React.FC<PulseGenerators555SvgProps> = ({
  powerOn,
  mode,
  triggered,
  raKOhm,
  rbKOhm,
  cMicroF,
  measurement,
}) => {
  const isAstable = mode === 'astable';
  const modeSpec = PULSE_555_MODES[mode];

  const croX = 556;
  const croY = 104;
  const croW = 228;
  const croH = 166;
  const croBottom = croY + croH - 14;
  const croTop = croY + 22;
  const croSpanY = croBottom - croTop;

  const { outPath, capPath, threshLowY, threshHighY } = useMemo(() => {
    const toY = (v: number) => croBottom - (Math.max(0, Math.min(6, v)) / 6) * croSpanY;
    const tLowY = toY(V_THRESH_LOW);
    const tHighY = toY(V_THRESH_HIGH);

    if (!powerOn || !measurement) {
      const flat = `M ${croX + 8} ${croBottom} L ${croX + croW - 8} ${croBottom}`;
      return { outPath: flat, capPath: flat, threshLowY: tLowY, threshHighY: tHighY };
    }

    const { totalTimeMs, samples } = samplePulse555Waveforms(measurement, 32);
    const innerX = croX + 8;
    const innerW = croW - 16;
    const toX = (t: number) => innerX + (t / Math.max(0.001, totalTimeMs)) * innerW;

    const outPts = samples
      .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(s.timeMs).toFixed(1)} ${toY(s.vout).toFixed(1)}`)
      .join(' ');
    const capPts = samples
      .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(s.timeMs).toFixed(1)} ${toY(s.vcap).toFixed(1)}`)
      .join(' ');

    return { outPath: outPts, capPath: capPts, threshLowY: tLowY, threshHighY: tHighY };
  }, [powerOn, measurement, croBottom, croSpanY]);

  const statusText = !powerOn
    ? 'SWITCH +5 V ON'
    : isAstable
    ? 'OSCILLATING (CH1 & CH2)'
    : triggered
    ? 'PULSE TRIGGERED OK'
    : 'ARMED — FIRE PIN 2 TRIGGER';

  const statusColor = !powerOn
    ? '#94a3b8'
    : isAstable || triggered
    ? '#34d399'
    : '#fbbf24';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-1.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-1 sm:px-0 pb-2 mb-2 border-b border-slate-800/80">
        <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tracking-wide">
          IC 555 MULTIVIBRATOR PULSE GENERATOR BENCH
        </span>
        <span className="text-xs font-mono text-slate-400">
          {modeSpec.shortLabel} · V_CC = +{VCC_555.toFixed(1)} V
        </span>
      </div>

      <svg
        viewBox="0 0 820 390"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="IC 555 astable and monostable pulse generator schematic with resistors, capacitor, Pin 2 trigger switch, and dual-trace oscilloscope"
        data-testid="p555-apparatus-svg"
      >
        <defs>
          <marker id="p555-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={powerOn ? '#34d399' : '#64748b'} />
          </marker>
        </defs>

        {/* Outer Frame */}
        <rect x="8" y="8" width="804" height="374" rx="14" fill="#0d1526" stroke="#1e293b" strokeWidth="1.5" />

        {/* Top Power Supply Bar */}
        <HighlightGroup partKey="powerSwitch">
          <rect
            x="24"
            y="22"
            width="772"
            height="40"
            rx="8"
            fill="#111c33"
            stroke={powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.3"
          />
          <circle cx="46" cy="42" r="6" fill={powerOn ? '#10b981' : '#64748b'} />
          <text x="62" y="46" fill={powerOn ? '#e2e8f0' : '#94a3b8'} fontSize="13" fontFamily="monospace" fontWeight="700">
            REGULATED +5.0 V DC SUPPLY (PIN 8 &amp; PIN 4): {powerOn ? 'POWER ON' : 'POWER OFF'}
          </text>
          <text
            x="780"
            y="46"
            textAnchor="end"
            fill={statusColor}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {statusText}
          </text>
        </HighlightGroup>

        {/* 1. RC TIMING NETWORK */}
        <HighlightGroup partKey="rcTiming">
          <rect
            x="24"
            y="78"
            width="174"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="111" y="100" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="700">
            RC TIMING NETWORK
          </text>
          <text x="111" y="115" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {isAstable ? 'R_A + R_B Charge, R_B Dis.' : 'Single-Shot R_A · C'}
          </text>

          {/* Vertical ladder schematic */}
          <rect x="36" y="124" width="150" height="122" rx="6" fill="#09101f" stroke="#1e293b" />
          {/* +5V rail */}
          <text x="82" y="137" textAnchor="middle" fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            +5V
          </text>
          <line x1="82" y1="140" x2="82" y2="148" stroke="#94a3b8" strokeWidth="1.8" />

          {/* R_A block */}
          <rect x="72" y="148" width="20" height="26" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.6" />
          <text x="98" y="164" fill="#fde68a" fontSize="10" fontFamily="monospace" fontWeight="700">
            R_A={raKOhm}kΩ
          </text>

          {isAstable ? (
            <>
              {/* Pin 7 node between R_A and R_B */}
              <line x1="82" y1="174" x2="82" y2="184" stroke="#94a3b8" strokeWidth="1.8" />
              <circle cx="82" cy="179" r="3" fill="#38bdf8" />
              <text x="64" y="182" textAnchor="end" fill="#7dd3fc" fontSize="9" fontFamily="monospace">P7</text>

              {/* R_B block */}
              <rect x="72" y="184" width="20" height="24" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
              <text x="98" y="200" fill="#bae6fd" fontSize="10" fontFamily="monospace" fontWeight="700">
                R_B={rbKOhm}kΩ
              </text>
              <line x1="82" y1="208" x2="82" y2="219" stroke="#94a3b8" strokeWidth="1.8" />
            </>
          ) : (
            <>
              {/* Pin 7/6 common node */}
              <line x1="82" y1="174" x2="82" y2="219" stroke="#94a3b8" strokeWidth="1.8" />
              <circle cx="82" cy="196" r="3" fill="#38bdf8" />
              <text x="98" y="200" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace">
                Pin 6 &amp; 7 tied
              </text>
            </>
          )}

          {/* Timing Capacitor C to GND */}
          <line x1="70" y1="219" x2="94" y2="219" stroke="#34d399" strokeWidth="2.4" />
          <line x1="70" y1="226" x2="94" y2="226" stroke="#34d399" strokeWidth="2.4" />
          <text x="98" y="226" fill="#6ee7b7" fontSize="10" fontFamily="monospace" fontWeight="700">
            C={cMicroF}µF
          </text>
          <line x1="82" y1="226" x2="82" y2="236" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="72" y1="236" x2="92" y2="236" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="76" y1="240" x2="88" y2="240" stroke="#94a3b8" strokeWidth="1.5" />

          {/* Summary badge */}
          <rect x="36" y="253" width="150" height="30" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="111" y="272" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            {isAstable
              ? `R_A+2R_B = ${(raKOhm + 2 * rbKOhm).toFixed(1)} kΩ`
              : `R·C = ${(raKOhm * cMicroF).toFixed(2)} ms`}
          </text>
        </HighlightGroup>

        {/* Wire: RC Network -> IC 555 */}
        <line
          x1="198"
          y1="168"
          x2="218"
          y2="168"
          stroke={powerOn ? '#fbbf24' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#p555-arrow)"
        />

        {/* 2. IC 555 TIMER DIP */}
        <HighlightGroup partKey="ic555">
          <rect
            x="222"
            y="78"
            width="168"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#a78bfa' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="306" y="100" textAnchor="middle" fill="#c4b5fd" fontSize="12.5" fontFamily="monospace" fontWeight="700">
            IC 555 TIMER
          </text>
          <text x="306" y="115" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {isAstable ? 'Astable Mode' : 'Monostable Mode'}
          </text>

          {/* IC 555 Body */}
          <rect x="262" y="128" width="88" height="114" rx="6" fill="#182238" stroke="#a78bfa" strokeWidth="1.8" />
          <path d="M 299 128 A 7 7 0 0 0 313 128" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="306" y="176" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontFamily="monospace" fontWeight="700">
            NE555
          </text>
          <text x="306" y="194" textAnchor="middle" fill="#a78bfa" fontSize="9" fontFamily="monospace">
            1/3 · 2/3 V_CC
          </text>
          <text x="306" y="212" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="monospace">
            1.67V / 3.33V
          </text>

          {/* Pin Stubs */}
          {[146, 172, 198, 224].map((py) => (
            <React.Fragment key={`pin-${py}`}>
              <line x1="258" y1={py} x2="262" y2={py} stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="350" y1={py} x2="354" y2={py} stroke="#94a3b8" strokeWidth="1.5" />
            </React.Fragment>
          ))}

          {/* Left Pins (1, 2, 3, 4) */}
          <text x="255" y="149" textAnchor="end" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">1 GND</text>
          <text x="255" y="175" textAnchor="end" fill="#38bdf8" fontSize="8.5" fontFamily="monospace" fontWeight="700">2 TRG</text>
          <text x="255" y="201" textAnchor="end" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">3 OUT</text>
          <text x="255" y="227" textAnchor="end" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">4 RST</text>

          {/* Right Pins (8, 7, 6, 5) */}
          <text x="357" y="149" textAnchor="start" fill="#34d399" fontSize="8.5" fontFamily="monospace">8 +5V</text>
          <text x="357" y="175" textAnchor="start" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">7 DIS</text>
          <text x="357" y="201" textAnchor="start" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">6 THR</text>
          <text x="357" y="227" textAnchor="start" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">5 CV</text>

          <rect x="236" y="253" width="140" height="30" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="306" y="272" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontFamily="monospace" fontWeight="700">
            {isAstable ? 'Pin 2 ↔ Pin 6 Tied' : 'Pin 2 Ext. Trigger'}
          </text>
        </HighlightGroup>

        {/* 3. PIN 2 TRIGGER UNIT */}
        <HighlightGroup partKey="triggerUnit">
          <rect
            x="402"
            y="78"
            width="124"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={!isAstable && powerOn ? (triggered ? '#10b981' : '#fbbf24') : '#334155'}
            strokeWidth="1.6"
          />
          <text x="464" y="100" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            PIN 2 TRIGGER
          </text>
          <text x="464" y="115" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            {isAstable ? 'Self-Trigger Loop' : 'Negative Edge <1.67V'}
          </text>

          {/* Trigger pulse mini preview */}
          <rect x="414" y="128" width="100" height="68" rx="6" fill="#09101f" stroke="#1e293b" />
          {isAstable ? (
            <>
              <path
                d={powerOn ? 'M 424 176 L 444 146 L 458 176 L 478 146 L 492 176 L 504 156' : 'M 424 166 L 504 166'}
                fill="none"
                stroke={powerOn ? '#fbbf24' : '#475569'}
                strokeWidth="2"
              />
              <text x="464" y="190" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                Auto-Retriggers
              </text>
            </>
          ) : (
            <>
              <path
                d={
                  powerOn && triggered
                    ? 'M 424 144 L 446 144 L 446 176 L 460 176 L 460 144 L 504 144'
                    : 'M 424 144 L 504 144'
                }
                fill="none"
                stroke={powerOn && triggered ? '#38bdf8' : '#64748b'}
                strokeWidth="2.2"
              />
              <text x="464" y="190" textAnchor="middle" fill={triggered ? '#34d399' : '#fbbf24'} fontSize="8.5" fontFamily="monospace" fontWeight="700">
                {!powerOn ? 'Power OFF' : triggered ? 'Edge Applied ✓' : 'Idle (+5 V)'}
              </text>
            </>
          )}

          <rect x="414" y="208" width="100" height="74" rx="6" fill="#111c33" stroke="#1e293b" />
          <text x="464" y="228" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Pin 3 Output
          </text>
          <text x="464" y="248" textAnchor="middle" fill={powerOn && measurement ? '#34d399' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="700">
            {powerOn && measurement
              ? isAstable
                ? `${measurement.measuredFreqHz.toFixed(1)} Hz`
                : `${measurement.measuredPulseWidthMs.toFixed(2)} ms`
              : '0.00 V'}
          </text>
          <text x="464" y="268" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
            {powerOn && measurement
              ? isAstable
                ? `Duty ${measurement.measuredDutyPct.toFixed(1)}%`
                : 'One-Shot HIGH'
              : 'Standby'}
          </text>
        </HighlightGroup>

        {/* Wire: IC555/Trigger -> Oscilloscope */}
        <line
          x1="526"
          y1="182"
          x2="544"
          y2="182"
          stroke={powerOn && measurement ? '#34d399' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#p555-arrow)"
        />

        {/* 4. DUAL-TRACE TIMING OSCILLOSCOPE */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x="546"
            y="78"
            width="250"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn && measurement ? '#10b981' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="671" y="97" textAnchor="middle" fill="#34d399" fontSize="12" fontFamily="monospace" fontWeight="700">
            TIMING OSCILLOSCOPE
          </text>

          <rect x={croX} y={croY} width={croW} height={croH} rx="6" fill="#060d18" stroke="#1e293b" strokeWidth="1.4" />

          {/* Grid lines */}
          {[1, 2, 3].map((i) => (
            <line
              key={`ph-${i}`}
              x1={croX}
              y1={croY + (croH * i) / 4}
              x2={croX + croW}
              y2={croY + (croH * i) / 4}
              stroke="#162235"
              strokeWidth="0.8"
            />
          ))}
          {[1, 2, 3, 4, 5].map((i) => (
            <line
              key={`pv-${i}`}
              x1={croX + (croW * i) / 6}
              y1={croY}
              x2={croX + (croW * i) / 6}
              y2={croY + croH}
              stroke="#162235"
              strokeWidth="0.8"
            />
          ))}

          {/* Threshold reference guides (1/3 Vcc & 2/3 Vcc) */}
          <line x1={croX + 6} y1={threshHighY} x2={croX + croW - 6} y2={threshHighY} stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1={croX + 6} y1={threshLowY} x2={croX + croW - 6} y2={threshLowY} stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />

          {/* CH2 Capacitor Voltage V_C(t) */}
          <path
            d={capPath}
            fill="none"
            stroke={powerOn && measurement ? '#fbbf24' : '#334155'}
            strokeWidth="1.9"
            strokeDasharray={powerOn && measurement ? '4 2' : undefined}
          />
          {/* CH1 Output Pin 3 V_out(t) */}
          <path
            d={outPath}
            fill="none"
            stroke={powerOn && measurement ? '#10b981' : '#475569'}
            strokeWidth="2.5"
          />

          {/* CRO Mini Legend */}
          <text x={croX + 8} y={croY + 14} fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            CH1 V_out
          </text>
          <text x={croX + 80} y={croY + 14} fill="#fbbf24" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            CH2 V_C
          </text>
          <text x={croX + croW - 8} y={croY + 14} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            0–6V · {isAstable ? '2T' : '2T_W'}
          </text>

          <text x={croX + 8} y={croY + croH + 16} fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {powerOn && measurement
              ? isAstable
                ? `T = ${measurement.measuredPeriodMs.toFixed(3)} ms · f = ${measurement.measuredFreqHz.toFixed(1)} Hz`
                : `Pulse Width T_W = ${measurement.measuredPulseWidthMs.toFixed(3)} ms`
              : !powerOn
              ? 'Traces at 0.00 V (Power OFF)'
              : 'Idle 0.00 V (Press Pin 2 Trigger)'}
          </text>
        </HighlightGroup>

        {/* Bottom Formula Banner */}
        <rect x="24" y="308" width="772" height="60" rx="8" fill="#111c33" stroke="#1e293b" strokeWidth="1.2" />
        <text x="40" y="330" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
          IC 555 TIMING FORMULA · {isAstable ? 'ASTABLE MULTIVIBRATOR' : 'MONOSTABLE ONE-SHOT'}
        </text>
        <text x="40" y="352" fill="#cbd5e1" fontSize="12" fontFamily="monospace">
          {modeSpec.formulaLabel}
        </text>
      </svg>
    </div>
  );
};
