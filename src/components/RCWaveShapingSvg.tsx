import React, { useMemo } from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  OP_AMP_RAIL_V,
  OP_AMP_STAGES,
  RC_WAVE_MODES,
  sampleRCWaveforms,
  type OpAmpStageMode,
  type RCWaveMeasurement,
  type RCWaveMode,
} from '../utils/rcWaveShaping';

export interface RCWaveShapingSvgProps {
  powerOn: boolean;
  mode: RCWaveMode;
  opAmpStage: OpAmpStageMode;
  frequencyHz: number;
  resistanceKOhm: number;
  capacitanceNF: number;
  inputAmpV: number;
  measurement: RCWaveMeasurement | null;
}

export const RCWaveShapingSvg: React.FC<RCWaveShapingSvgProps> = ({
  powerOn,
  mode,
  opAmpStage,
  frequencyHz,
  resistanceKOhm,
  capacitanceNF,
  inputAmpV,
  measurement,
}) => {
  const modeSpec = RC_WAVE_MODES[mode];
  const stageSpec = OP_AMP_STAGES[opAmpStage];

  // Live CRO screen waveform paths (flat 0 V trace when Power is OFF)
  const croX = 556;
  const croY = 104;
  const croW = 228;
  const croH = 166;
  const croMidY = croY + croH / 2;

  const { vinPath, voutPath, vScale } = useMemo(() => {
    if (!powerOn || !measurement) {
      const flat = `M ${croX + 8} ${croMidY} L ${croX + croW - 8} ${croMidY}`;
      return { vinPath: flat, voutPath: flat, vScale: 5 };
    }
    const samples = sampleRCWaveforms(measurement, 96);
    const maxV = Math.max(
      measurement.inputAmpV,
      measurement.measuredOutAmpV,
      2
    );
    const niceScale = maxV <= 2.5 ? 3 : maxV <= 5 ? 6 : maxV <= 8.5 ? 10 : OP_AMP_RAIL_V + 1;
    const totalT = 2 * measurement.periodMs;
    const innerX = croX + 8;
    const innerW = croW - 16;
    const halfH = croH / 2 - 14;

    const toX = (t: number) => innerX + (t / totalT) * innerW;
    const toY = (v: number) => croMidY - (v / niceScale) * halfH;

    const inPts = samples.map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(s.timeMs).toFixed(1)} ${toY(s.vin).toFixed(1)}`).join(' ');
    const outPts = samples.map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(s.timeMs).toFixed(1)} ${toY(s.vout).toFixed(1)}`).join(' ');
    return { vinPath: inPts, voutPath: outPts, vScale: niceScale };
  }, [powerOn, measurement, croMidY]);

  const isDiff = mode === 'rc-differentiator';
  const tauMs = (resistanceKOhm * capacitanceNF) / 1000;
  const periodMs = 1000 / Math.max(1, frequencyHz);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-2.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800/80">
        <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tracking-wide">
          RC WAVE SHAPING &amp; IC 741 OP-AMP BENCH SCHEMATIC
        </span>
        <span className="text-xs font-mono text-slate-400">
          {modeSpec.shortLabel} · {stageSpec.shortLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 820 388"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="RC wave shaping and IC 741 operational amplifier circuit bench with function generator and dual-trace oscilloscope"
        data-testid="rcws-apparatus-svg"
      >
        <defs>
          <marker id="rcws-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={powerOn ? '#34d399' : '#64748b'} />
          </marker>
        </defs>

        {/* Outer Bench Frame */}
        <rect x="8" y="8" width="804" height="372" rx="14" fill="#0d1526" stroke="#1e293b" strokeWidth="1.5" />

        {/* Top Power Status Bar */}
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
            DUAL ±12 V OP-AMP SUPPLY &amp; SIGNAL DRIVE: {powerOn ? 'POWER ON' : 'POWER OFF'}
          </text>
          <text
            x="780"
            y="46"
            textAnchor="end"
            fill={powerOn ? (measurement?.saturated ? '#fbbf24' : '#34d399') : '#94a3b8'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? measurement?.saturated
                ? 'RAIL CLIPPING (±12 V)'
                : 'CH1 & CH2 LIVE'
              : 'SWITCH POWER ON'}
          </text>
        </HighlightGroup>

        {/* 1. FUNCTION GENERATOR */}
        <HighlightGroup partKey="functionGen">
          <rect
            x="24"
            y="78"
            width="160"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="104" y="102" textAnchor="middle" fill="#38bdf8" fontSize="12.5" fontFamily="monospace" fontWeight="700">
            FUNCTION GEN
          </text>
          <text x="104" y="118" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Square Wave Input
          </text>

          {/* Mini square wave preview */}
          <rect x="38" y="128" width="132" height="52" rx="6" fill="#09101f" stroke="#1e293b" strokeWidth="1" />
          <path
            d={
              powerOn
                ? 'M 48 166 L 48 142 L 76 142 L 76 166 L 104 166 L 104 142 L 132 142 L 132 166 L 160 166'
                : 'M 48 154 L 160 154'
            }
            fill="none"
            stroke={powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="2.2"
          />

          {/* Live Function Gen settings */}
          <rect x="38" y="190" width="132" height="26" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="46" y="207" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">f =</text>
          <text x="162" y="207" textAnchor="end" fill="#e0f2fe" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {frequencyHz} Hz
          </text>

          <rect x="38" y="222" width="132" height="26" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="46" y="239" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">V_in =</text>
          <text x="162" y="239" textAnchor="end" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            ±{inputAmpV.toFixed(1)} V
          </text>

          <rect x="38" y="254" width="132" height="26" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="46" y="271" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">T =</text>
          <text x="162" y="271" textAnchor="end" fill="#cbd5e1" fontSize="11" fontFamily="monospace" fontWeight="700">
            {periodMs.toFixed(2)} ms
          </text>
        </HighlightGroup>

        {/* Connection wire: Function Gen -> RC Network */}
        <line
          x1="184"
          y1="158"
          x2="206"
          y2="158"
          stroke={powerOn ? '#38bdf8' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#rcws-arrow)"
        />

        {/* 2. RC WAVE-SHAPING NETWORK */}
        <HighlightGroup partKey="rcNetwork">
          <rect
            x="210"
            y="78"
            width="162"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="291" y="102" textAnchor="middle" fill="#fbbf24" fontSize="12.5" fontFamily="monospace" fontWeight="700">
            {isDiff ? 'C–R DIFFERENTIATOR' : 'R–C INTEGRATOR'}
          </text>
          <text x="291" y="118" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            {isDiff ? 'High-Pass (Series C)' : 'Low-Pass (Series R)'}
          </text>

          {/* Circuit Schematic Box */}
          <rect x="222" y="128" width="138" height="114" rx="6" fill="#09101f" stroke="#1e293b" strokeWidth="1" />

          {/* Input wire entering series element */}
          <line x1="226" y1="158" x2="250" y2="158" stroke="#94a3b8" strokeWidth="2" />

          {isDiff ? (
            <>
              {/* Series Capacitor C */}
              <line x1="250" y1="145" x2="250" y2="171" stroke="#38bdf8" strokeWidth="2.8" />
              <line x1="260" y1="145" x2="260" y2="171" stroke="#38bdf8" strokeWidth="2.8" />
              <text x="255" y="140" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontFamily="monospace" fontWeight="700">
                C
              </text>
              {/* Node wire across to output */}
              <line x1="260" y1="158" x2="354" y2="158" stroke="#94a3b8" strokeWidth="2" />
              {/* Shunt Resistor R to ground */}
              <circle cx="304" cy="158" r="3.5" fill="#fbbf24" />
              <line x1="304" y1="158" x2="304" y2="173" stroke="#94a3b8" strokeWidth="2" />
              <rect x="294" y="173" width="20" height="36" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
              <text x="323" y="195" fill="#fde68a" fontSize="10.5" fontFamily="monospace" fontWeight="700">
                R
              </text>
              <line x1="304" y1="209" x2="304" y2="224" stroke="#94a3b8" strokeWidth="2" />
            </>
          ) : (
            <>
              {/* Series Resistor R */}
              <rect x="250" y="149" width="38" height="18" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
              <text x="269" y="143" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontFamily="monospace" fontWeight="700">
                R
              </text>
              {/* Node wire across to output */}
              <line x1="288" y1="158" x2="354" y2="158" stroke="#94a3b8" strokeWidth="2" />
              {/* Shunt Capacitor C to ground */}
              <circle cx="314" cy="158" r="3.5" fill="#38bdf8" />
              <line x1="314" y1="158" x2="314" y2="184" stroke="#94a3b8" strokeWidth="2" />
              <line x1="301" y1="184" x2="327" y2="184" stroke="#38bdf8" strokeWidth="2.8" />
              <line x1="301" y1="194" x2="327" y2="194" stroke="#38bdf8" strokeWidth="2.8" />
              <text x="333" y="193" fill="#7dd3fc" fontSize="10.5" fontFamily="monospace" fontWeight="700">
                C
              </text>
              <line x1="314" y1="194" x2="314" y2="224" stroke="#94a3b8" strokeWidth="2" />
            </>
          )}

          {/* Ground symbol */}
          <line x1={isDiff ? 293 : 303} y1="224" x2={isDiff ? 315 : 325} y2="224" stroke="#94a3b8" strokeWidth="2" />
          <line x1={isDiff ? 297 : 307} y1="229" x2={isDiff ? 311 : 321} y2="229" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1={isDiff ? 301 : 311} y1="234" x2={isDiff ? 307 : 317} y2="234" stroke="#94a3b8" strokeWidth="1.6" />

          {/* R, C, τ summary box */}
          <rect x="222" y="250" width="138" height="32" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="291" y="263" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            R={resistanceKOhm}kΩ · C={capacitanceNF}nF
          </text>
          <text x="291" y="277" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            τ = RC = {tauMs.toFixed(3)} ms
          </text>
        </HighlightGroup>

        {/* Connection wire: RC Network -> Op-Amp */}
        <line
          x1="372"
          y1="158"
          x2="394"
          y2="158"
          stroke={powerOn ? '#34d399' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#rcws-arrow)"
        />

        {/* 3. IC 741 OP-AMP STAGE */}
        <HighlightGroup partKey="opAmp">
          <rect
            x="398"
            y="78"
            width="124"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#a78bfa' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="460" y="102" textAnchor="middle" fill="#c4b5fd" fontSize="12.5" fontFamily="monospace" fontWeight="700">
            IC 741 OP-AMP
          </text>
          <text x="460" y="118" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {opAmpStage === 'buffer' ? 'Unity Buffer (0°)' : 'Inverting (180°)'}
          </text>

          {/* +12 V / -12 V rail annotations */}
          <text x="460" y="138" textAnchor="middle" fill={powerOn ? '#34d399' : '#64748b'} fontSize="10" fontFamily="monospace" fontWeight="700">
            +12 V (Pin 7)
          </text>
          <line x1="460" y1="142" x2="460" y2="156" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.6" />

          {/* Op-Amp Triangle */}
          <polygon
            points="426,148 426,216 494,182"
            fill="#161f38"
            stroke={powerOn ? '#a78bfa' : '#64748b'}
            strokeWidth="2"
          />
          <text x="434" y="169" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="700">
            {opAmpStage === 'buffer' ? '+' : '−'}
          </text>
          <text x="434" y="203" fill="#fbbf24" fontSize="13" fontFamily="monospace" fontWeight="700">
            {opAmpStage === 'buffer' ? '−' : '+'}
          </text>
          <text x="456" y="186" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace" fontWeight="700">
            741
          </text>

          {/* Feedback line */}
          <path
            d="M 494 182 L 508 182 L 508 232 L 414 232 L 414 198 L 426 198"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray={opAmpStage === 'inverting' ? '4 2' : undefined}
          />
          <text x="460" y="246" textAnchor="middle" fill={powerOn ? '#f472b6' : '#64748b'} fontSize="10" fontFamily="monospace" fontWeight="700">
            −12 V (Pin 4)
          </text>

          <rect x="408" y="254" width="104" height="28" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="460" y="272" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            {opAmpStage === 'buffer' ? 'A_v = +1 (0°)' : 'A_v = −1 (180°)'}
          </text>
        </HighlightGroup>

        {/* Connection wire: Op-Amp -> Oscilloscope */}
        <line
          x1="522"
          y1="182"
          x2="544"
          y2="182"
          stroke={powerOn ? '#34d399' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#rcws-arrow)"
        />

        {/* 4. DUAL-TRACE OSCILLOSCOPE */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x="546"
            y="78"
            width="250"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="671" y="97" textAnchor="middle" fill="#34d399" fontSize="12" fontFamily="monospace" fontWeight="700">
            DUAL-TRACE OSCILLOSCOPE
          </text>

          {/* CRT Screen */}
          <rect x={croX} y={croY} width={croW} height={croH} rx="6" fill="#060d18" stroke="#1e293b" strokeWidth="1.4" />
          {/* Graticule grid */}
          {[1, 2, 3].map((i) => (
            <line
              key={`ch-${i}`}
              x1={croX}
              y1={croY + (croH * i) / 4}
              x2={croX + croW}
              y2={croY + (croH * i) / 4}
              stroke={i === 2 ? '#334155' : '#162235'}
              strokeWidth={i === 2 ? '1.1' : '0.8'}
            />
          ))}
          {[1, 2, 3, 4, 5].map((i) => (
            <line
              key={`cv-${i}`}
              x1={croX + (croW * i) / 6}
              y1={croY}
              x2={croX + (croW * i) / 6}
              y2={croY + croH}
              stroke="#162235"
              strokeWidth="0.8"
            />
          ))}

          {/* CH1 Input Square Wave (Cyan dashed) */}
          <path
            d={vinPath}
            fill="none"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.8"
            strokeDasharray={powerOn ? '5 3' : undefined}
            opacity={powerOn ? '0.9' : '0.5'}
          />
          {/* CH2 Shaped Output Waveform (Emerald solid) */}
          <path
            d={voutPath}
            fill="none"
            stroke={powerOn ? '#10b981' : '#475569'}
            strokeWidth="2.5"
          />

          {/* CRO Screen Top Mini Legend */}
          <text x={croX + 8} y={croY + 14} fill="#38bdf8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            CH1 V_in
          </text>
          <text x={croX + 74} y={croY + 14} fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            CH2 V_out
          </text>
          <text x={croX + croW - 8} y={croY + 14} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            ±{vScale}V · 2T
          </text>

          {/* CRO Status footer */}
          <text x={croX + 8} y={croY + croH + 16} fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {powerOn && measurement
              ? `V_out = ${measurement.measuredOutAmpV.toFixed(3)} V peak`
              : 'Traces at 0.00 V (Standby)'}
          </text>
        </HighlightGroup>

        {/* Bottom Formula & Shaping Condition Banner */}
        <rect x="24" y="306" width="772" height="60" rx="8" fill="#111c33" stroke="#1e293b" strokeWidth="1.2" />
        <text x="40" y="328" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
          WAVE-SHAPING RELATION · {isDiff ? 'C–R DIFFERENTIATOR' : 'R–C INTEGRATOR'}
        </text>
        <text x="40" y="350" fill="#cbd5e1" fontSize="12" fontFamily="monospace">
          τ = RC  |  T = 1/f  |  {modeSpec.outputEquation}  |  Condition: {modeSpec.idealCondition}
        </text>
      </svg>
    </div>
  );
};
