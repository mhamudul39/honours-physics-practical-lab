import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  COMB_CIRCUITS,
  type CombCircuitType,
  type CombEvaluation,
  type CombInputs,
} from '../utils/combinationalLogic';

export interface CombinationalLogicSvgProps {
  powerOn: boolean;
  circuit: CombCircuitType;
  inputs: CombInputs;
  evaluation: CombEvaluation | null;
}

export const CombinationalLogicSvg: React.FC<CombinationalLogicSvgProps> = ({
  powerOn,
  circuit,
  inputs,
  evaluation,
}) => {
  const spec = COMB_CIRCUITS[circuit];

  const inputRows: Array<{ label: string; bit: 0 | 1 }> =
    circuit === 'full-adder'
      ? [
          { label: 'IN A', bit: inputs.a },
          { label: 'IN B', bit: inputs.b },
          { label: 'C_in', bit: inputs.cIn },
        ]
      : circuit === 'full-subtractor'
      ? [
          { label: 'IN A', bit: inputs.a },
          { label: 'IN B', bit: inputs.b },
          { label: 'B_in', bit: inputs.cIn },
        ]
      : circuit === 'mux-4to1'
      ? [
          { label: 'SEL S1', bit: inputs.s1 },
          { label: 'SEL S0', bit: inputs.s0 },
          { label: `D0..D3`, bit: ([inputs.d0, inputs.d1, inputs.d2, inputs.d3][inputs.s1 * 2 + inputs.s0] as 0 | 1) },
        ]
      : [
          { label: 'REQ I3', bit: inputs.i3 },
          { label: 'REQ I2', bit: inputs.i2 },
          { label: 'REQ I1', bit: inputs.i1 },
          { label: 'REQ I0', bit: inputs.i0 },
        ];

  const muxCh = inputs.s1 * 2 + inputs.s0;
  const statusText = !powerOn ? 'SWITCH +5 V ON' : `${spec.shortName.toUpperCase()} ACTIVE`;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-1.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-1 sm:px-0 pb-2 mb-2 border-b border-slate-800/80">
        <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tracking-wide">
          COMBINATIONAL LOGIC IC TRAINER BENCH
        </span>
        <span className="text-xs font-mono text-slate-400">
          {spec.shortName} · {spec.icLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 820 390"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Combinational logic trainer diagram for ${spec.name} with input switches, TTL IC gate schematic, and output LED indicators`}
        data-testid="comb-apparatus-svg"
      >
        <defs>
          <marker
            id="comb-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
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
            DIGITAL LOGIC TRAINER +5.0 V SUPPLY (VCC / GND): {powerOn ? 'POWER ON' : 'POWER OFF'}
          </text>
          <text
            x="780"
            y="46"
            textAnchor="end"
            fill={powerOn ? '#34d399' : '#94a3b8'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {statusText}
          </text>
        </HighlightGroup>

        {/* 1. INPUT SWITCHES BANK */}
        <HighlightGroup partKey="inputSwitches">
          <rect
            x="24"
            y="78"
            width="178"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="113" y="100" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
            INPUT SWITCHES
          </text>
          <text x="113" y="115" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            TTL Logic 0 (0V) / 1 (+5V)
          </text>

          <rect x="36" y="126" width="154" height="118" rx="6" fill="#09101f" stroke="#1e293b" />
          {inputRows.map((row, idx) => {
            const stepY = inputRows.length === 4 ? 26 : 34;
            const y = (inputRows.length === 4 ? 146 : 154) + idx * stepY;
            const isHigh = row.bit === 1;
            return (
              <g key={row.label}>
                <text x="48" y={y + 4} fill="#cbd5e1" fontSize="10.5" fontFamily="monospace" fontWeight="700">
                  {row.label}
                </text>
                <rect
                  x="114"
                  y={y - 9}
                  width="64"
                  height="18"
                  rx="9"
                  fill={isHigh ? (powerOn ? '#064e3b' : '#1e293b') : '#111c33'}
                  stroke={isHigh ? (powerOn ? '#10b981' : '#64748b') : '#334155'}
                  strokeWidth="1.2"
                />
                <circle
                  cx={isHigh ? 166 : 126}
                  cy={y}
                  r="6"
                  fill={isHigh ? (powerOn ? '#34d399' : '#94a3b8') : '#475569'}
                />
                <text
                  x={isHigh ? 136 : 154}
                  y={y + 3.5}
                  textAnchor="middle"
                  fill={isHigh ? (powerOn ? '#a7f3d0' : '#cbd5e1') : '#64748b'}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {row.bit}
                </text>
              </g>
            );
          })}

          <rect x="36" y="253" width="154" height="28" rx="5" fill="#111c33" stroke="#1e293b" />
          <text x="113" y="271" textAnchor="middle" fill="#bae6fd" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            {circuit === 'mux-4to1'
              ? `D=[${inputs.d0}${inputs.d1}${inputs.d2}${inputs.d3}] · Ch D${muxCh}`
              : circuit === 'encoder-4to2'
              ? `I3..I0 = ${inputs.i3}${inputs.i2}${inputs.i1}${inputs.i0}`
              : `${circuit === 'full-adder' ? 'A B C_in' : 'A B B_in'} = ${inputs.a}${inputs.b}${inputs.cIn}`}
          </text>
        </HighlightGroup>

        {/* Wire: Inputs -> IC Block */}
        <line
          x1="202"
          y1="184"
          x2="224"
          y2="184"
          stroke={powerOn ? '#38bdf8' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#comb-arrow)"
        />

        {/* 2. DYNAMIC COMBINATIONAL IC DIAGRAM */}
        <HighlightGroup partKey="icDiagram">
          <HighlightGroup partKey="circuitSelector">
            <rect
              x="228"
              y="78"
              width="344"
              height="214"
              rx="10"
              fill="#0f172a"
              stroke={powerOn ? '#a78bfa' : '#334155'}
              strokeWidth="1.6"
            />
            <text x="400" y="100" textAnchor="middle" fill="#c4b5fd" fontSize="12.5" fontFamily="monospace" fontWeight="700">
              {spec.shortName.toUpperCase()} · IC SCHEMATIC
            </text>
            <text x="400" y="115" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              {spec.icLabel}
            </text>

            {/* Inner schematic bay */}
            <rect x="242" y="125" width="316" height="122" rx="7" fill="#060d18" stroke="#1e293b" />

            {(circuit === 'full-adder' || circuit === 'full-subtractor') && (
              <g>
                {/* Stage 1 XOR (7486) */}
                <path
                  d="M 284 142 Q 292 156 284 170 L 306 170 Q 324 163 330 156 Q 324 149 306 142 Z"
                  fill="#111c33"
                  stroke={powerOn ? '#38bdf8' : '#475569'}
                  strokeWidth="1.6"
                />
                <path d="M 278 142 Q 286 156 278 170" fill="none" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
                <text x="303" y="160" textAnchor="middle" fill="#bae6fd" fontSize="8.5" fontFamily="monospace" fontWeight="700">XOR1</text>

                {/* Input lines A, B */}
                <line x1="254" y1="149" x2="282" y2="149" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
                <line x1="254" y1="163" x2="282" y2="163" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
                <text x="252" y="146" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">A</text>
                <text x="252" y="174" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">B</text>

                {/* Stage 2 XOR (7486) -> Sum / Diff */}
                <line x1="330" y1="156" x2="394" y2="156" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.5" />
                <path
                  d="M 398 145 Q 406 159 398 173 L 420 173 Q 438 166 444 159 Q 438 152 420 145 Z"
                  fill="#111c33"
                  stroke={powerOn ? '#10b981' : '#475569'}
                  strokeWidth="1.6"
                />
                <path d="M 392 145 Q 400 159 392 173" fill="none" stroke={powerOn ? '#10b981' : '#475569'} strokeWidth="1.5" />
                <text x="417" y="163" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace" fontWeight="700">XOR2</text>

                {/* C_in / B_in wire */}
                <path d="M 254 226 L 374 226 L 374 166 L 396 166" fill="none" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.5" />
                <text x="252" y="221" fill="#fde68a" fontSize="8.5" fontFamily="monospace">
                  {circuit === 'full-adder' ? 'C_in' : 'B_in'}
                </text>

                {/* Sum / Diff output wire */}
                <line x1="444" y1="159" x2="544" y2="159" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.8" />
                <text x="542" y="152" textAnchor="end" fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                  {circuit === 'full-adder' ? 'SUM S' : 'DIFF D'}
                </text>

                {/* Lower Carry / Borrow Majority Gate Block */}
                <rect
                  x="398"
                  y="194"
                  width="92"
                  height="38"
                  rx="6"
                  fill="#111c33"
                  stroke={powerOn ? '#fbbf24' : '#475569'}
                  strokeWidth="1.5"
                />
                <text x="444" y="210" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                  {circuit === 'full-adder' ? 'AND + OR' : 'NOT+AND+OR'}
                </text>
                <text x="444" y="223" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                  {circuit === 'full-adder' ? 'Majority C_out' : 'Borrow B_out'}
                </text>
                <line x1="374" y1="213" x2="398" y2="213" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.5" />
                <line x1="490" y1="213" x2="544" y2="213" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.8" />
                <text x="542" y="206" textAnchor="end" fill="#fbbf24" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                  {circuit === 'full-adder' ? 'C_out' : 'B_out'}
                </text>
              </g>
            )}

            {circuit === 'mux-4to1' && (
              <g>
                {/* 4-to-1 MUX Trapezoid */}
                <polygon
                  points="344,136 456,154 456,216 344,234"
                  fill="#111c33"
                  stroke={powerOn ? '#a78bfa' : '#475569'}
                  strokeWidth="1.8"
                />
                <text x="396" y="180" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace" fontWeight="700">
                  4:1 MUX
                </text>
                <text x="396" y="196" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontFamily="monospace">
                  IC 74153
                </text>

                {/* 4 Data Channels D0..D3 */}
                {[inputs.d0, inputs.d1, inputs.d2, inputs.d3].map((bit, ch) => {
                  const cy = 148 + ch * 24;
                  const active = ch === muxCh;
                  return (
                    <g key={`mux-ch-${ch}`}>
                      <line
                        x1="274"
                        y1={cy}
                        x2="344"
                        y2={cy}
                        stroke={active && powerOn ? '#10b981' : '#475569'}
                        strokeWidth={active && powerOn ? '2.4' : '1.3'}
                      />
                      <text
                        x="268"
                        y={cy + 3.5}
                        textAnchor="end"
                        fill={active && powerOn ? '#34d399' : '#94a3b8'}
                        fontSize="9.5"
                        fontFamily="monospace"
                        fontWeight={active ? '700' : '400'}
                      >
                        D{ch}={bit}
                      </text>
                    </g>
                  );
                })}

                {/* Select lines S1, S0 at bottom */}
                <line x1="382" y1="228" x2="382" y2="244" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.6" />
                <line x1="416" y1="222" x2="416" y2="244" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.6" />
                <text x="372" y="242" textAnchor="end" fill="#7dd3fc" fontSize="9" fontFamily="monospace" fontWeight="700">
                  S1={inputs.s1}
                </text>
                <text x="424" y="242" textAnchor="start" fill="#7dd3fc" fontSize="9" fontFamily="monospace" fontWeight="700">
                  S0={inputs.s0}
                </text>

                {/* Output Y */}
                <line x1="456" y1="185" x2="544" y2="185" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="2.2" />
                <text x="542" y="177" textAnchor="end" fill="#34d399" fontSize="10" fontFamily="monospace" fontWeight="700">
                  OUT Y (D{muxCh})
                </text>
              </g>
            )}

            {circuit === 'encoder-4to2' && (
              <g>
                {/* 4-to-2 Priority Encoder IC Block */}
                <rect
                  x="336"
                  y="138"
                  width="126"
                  height="96"
                  rx="6"
                  fill="#111c33"
                  stroke={powerOn ? '#a78bfa' : '#475569'}
                  strokeWidth="1.8"
                />
                <text x="399" y="176" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontFamily="monospace" fontWeight="700">
                  4:2 ENCODER
                </text>
                <text x="399" y="193" textAnchor="middle" fill="#c4b5fd" fontSize="8.8" fontFamily="monospace">
                  I3 &gt; I2 &gt; I1 &gt; I0
                </text>
                <text x="399" y="210" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                  Priority Logic
                </text>

                {/* 4 Priority Inputs */}
                {[
                  { lbl: 'I3', bit: inputs.i3 },
                  { lbl: 'I2', bit: inputs.i2 },
                  { lbl: 'I1', bit: inputs.i1 },
                  { lbl: 'I0', bit: inputs.i0 },
                ].map((inp, idx) => {
                  const cy = 152 + idx * 22;
                  return (
                    <g key={inp.lbl}>
                      <line
                        x1="274"
                        y1={cy}
                        x2="336"
                        y2={cy}
                        stroke={inp.bit === 1 && powerOn ? '#10b981' : '#475569'}
                        strokeWidth={inp.bit === 1 && powerOn ? '2.2' : '1.3'}
                      />
                      <text
                        x="268"
                        y={cy + 3.5}
                        textAnchor="end"
                        fill={inp.bit === 1 && powerOn ? '#34d399' : '#94a3b8'}
                        fontSize="9.5"
                        fontFamily="monospace"
                        fontWeight={inp.bit === 1 ? '700' : '400'}
                      >
                        {inp.lbl}={inp.bit}
                      </text>
                    </g>
                  );
                })}

                {/* 3 Outputs Y1, Y0, Valid V */}
                {[
                  { lbl: 'Y1', y: 158, col: '#34d399' },
                  { lbl: 'Y0', y: 186, col: '#38bdf8' },
                  { lbl: 'V', y: 214, col: '#fbbf24' },
                ].map((out) => (
                  <g key={out.lbl}>
                    <line x1="462" y1={out.y} x2="544" y2={out.y} stroke={powerOn ? out.col : '#475569'} strokeWidth="1.8" />
                    <text x="542" y={out.y - 5} textAnchor="end" fill={powerOn ? out.col : '#64748b'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
                      {out.lbl}
                    </text>
                  </g>
                ))}
              </g>
            )}

            <rect x="242" y="254" width="316" height="27" rx="5" fill="#111c33" stroke="#1e293b" />
            <text x="400" y="271" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
              {powerOn && evaluation ? evaluation.booleanTrace : 'Power OFF — Switch +5.0 V ON to energize IC gates'}
            </text>
          </HighlightGroup>
        </HighlightGroup>

        {/* Wire: IC -> Output LEDs */}
        <line
          x1="572"
          y1="184"
          x2="594"
          y2="184"
          stroke={powerOn && evaluation ? '#34d399' : '#64748b'}
          strokeWidth="2.2"
          markerEnd="url(#comb-arrow)"
        />

        {/* 3. OUTPUT LED INDICATOR BANK */}
        <HighlightGroup partKey="outputLeds">
          <rect
            x="598"
            y="78"
            width="198"
            height="214"
            rx="10"
            fill="#0f172a"
            stroke={powerOn && evaluation ? '#10b981' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="697" y="100" textAnchor="middle" fill="#34d399" fontSize="12" fontFamily="monospace" fontWeight="700">
            OUTPUT LED BANK
          </text>
          <text x="697" y="115" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            {powerOn ? 'Lit = 1 (HIGH) · Dark = 0' : 'LEDs Dark (Power OFF)'}
          </text>

          <rect x="610" y="126" width="174" height="118" rx="6" fill="#060d18" stroke="#1e293b" />
          {(powerOn && evaluation
            ? evaluation.outputs
            : circuit === 'encoder-4to2'
            ? [
                { key: 'Y1', label: 'Code Y1', value: 0 },
                { key: 'Y0', label: 'Code Y0', value: 0 },
                { key: 'V', label: 'Valid V', value: 0 },
              ]
            : circuit === 'mux-4to1'
            ? [
                { key: 'Y', label: 'MUX Output Y', value: 0 },
                { key: 'Ybar', label: "Complement Y'", value: 0 },
              ]
            : circuit === 'full-subtractor'
            ? [
                { key: 'D', label: 'Diff D', value: 0 },
                { key: 'Bout', label: 'Borrow B_out', value: 0 },
              ]
            : [
                { key: 'S', label: 'Sum S', value: 0 },
                { key: 'Cout', label: 'Carry C_out', value: 0 },
              ]
          ).map((out, idx, arr) => {
            const stepY = arr.length === 3 ? 34 : 46;
            const cy = (arr.length === 3 ? 151 : 162) + idx * stepY;
            const lit = powerOn && evaluation !== null && out.value === 1;
            return (
              <g key={out.key}>
                <circle
                  cx="636"
                  cy={cy}
                  r="10"
                  fill={lit ? '#10b981' : '#111c33'}
                  stroke={lit ? '#6ee7b7' : '#334155'}
                  strokeWidth="1.8"
                />
                <text x="656" y={cy - 1} fill="#e2e8f0" fontSize="10" fontFamily="monospace" fontWeight="700">
                  {out.label}
                </text>
                <text
                  x="656"
                  y={cy + 12}
                  fill={powerOn && evaluation ? (lit ? '#34d399' : '#94a3b8') : '#475569'}
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  {powerOn && evaluation ? (lit ? 'HIGH (1)' : 'LOW (0)') : 'OFF (—)'}
                </text>
              </g>
            );
          })}

          <rect x="610" y="253" width="174" height="28" rx="5" fill="#111c33" stroke="#1e293b" />
          <text
            x="697"
            y="271"
            textAnchor="middle"
            fill={powerOn && evaluation ? '#34d399' : '#64748b'}
            fontSize="9.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn && evaluation ? evaluation.outputLabel : 'Outputs: —'}
          </text>
        </HighlightGroup>

        {/* Bottom Formula Banner */}
        <rect x="24" y="308" width="772" height="60" rx="8" fill="#111c33" stroke="#1e293b" strokeWidth="1.2" />
        <text x="40" y="330" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
          BOOLEAN LOGIC EQUATIONS · {spec.shortName.toUpperCase()}
        </text>
        <text x="40" y="352" fill="#cbd5e1" fontSize="12" fontFamily="monospace">
          {spec.formulaLabel}
        </text>
      </svg>
    </div>
  );
};
