import React from 'react';
import {
  COUNTER_SPECS,
  countToBits,
  formatBinary,
  getStageDivisionLabel,
  type CounterMeasurement,
  type CounterTypeId,
} from '../utils/digitalCounters';

interface DigitalCountersSvgProps {
  powerOn: boolean;
  counterId: CounterTypeId;
  clockFreqKHz: number;
  currentCount: number;
  pulsesApplied: number;
  measurement: CounterMeasurement | null;
}

export const DigitalCountersSvg: React.FC<DigitalCountersSvgProps> = ({
  powerOn,
  counterId,
  clockFreqKHz,
  currentCount,
  pulsesApplied,
  measurement,
}) => {
  const spec = COUNTER_SPECS[counterId];
  const bits = countToBits(currentCount); // [Q0, Q1, Q2, Q3]
  const isSync = spec.architecture === 'synchronous';
  const activeStages = Array.from({ length: spec.flipFlops }, (_, i) => i);

  return (
    <div
      data-testid="cnt-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 415"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Digital counter trainer board wired as ${spec.name} with clock source, ${spec.flipFlops} flip-flop stages, Q_3 to Q_0 binary LEDs, and decimal display`}
      >
        <defs>
          <linearGradient id="cntBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1528" />
            <stop offset="100%" stopColor="#060b16" />
          </linearGradient>
        </defs>

        <rect
          x="8"
          y="8"
          width="864"
          height="399"
          rx="14"
          fill="url(#cntBg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Trainer Rail */}
        <rect
          x="22"
          y="20"
          width="836"
          height="36"
          rx="8"
          fill="#0f1c34"
          stroke={powerOn ? '#10b981' : '#334155'}
          strokeWidth="1.2"
        />
        <circle cx="42" cy="38" r="6" fill={powerOn ? '#10b981' : '#475569'} />
        <text
          x="58"
          y="42"
          fill={powerOn ? '#e2e8f0' : '#94a3b8'}
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          COUNTER TRAINER (+5.0 V) · {spec.shortName.toUpperCase()} · {powerOn ? 'POWER ON' : 'POWER OFF'}
        </text>
        <text
          x="842"
          y="42"
          textAnchor="end"
          fill={powerOn ? '#38bdf8' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn
            ? `Mod-${spec.modulus} · ${isSync ? 'COMMON CLOCK (SYNC)' : 'RIPPLE CASCADE (ASYNC)'}`
            : 'STANDBY (0.0 V)'}
        </text>

        {/* Left: Clock Generator */}
        <g data-part="clockSource">
          <rect
            x="22"
            y="72"
            width="162"
            height="226"
            rx="10"
            fill="#071022"
            stroke={powerOn ? '#f59e0b' : '#1e293b'}
            strokeWidth="1.4"
          />
          <text x="36" y="96" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            CLOCK GENERATOR
          </text>
          {/* Square wave icon */}
          <path
            d="M 42 150 L 56 150 L 56 126 L 76 126 L 76 150 L 96 150 L 96 126 L 116 126 L 116 150 L 136 150 L 136 126 L 156 126 L 156 150"
            fill="none"
            stroke={powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="2.2"
          />
          <text x="36" y="184" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Reference f_clock
          </text>
          <text
            x="36"
            y="206"
            fill={powerOn ? '#fde68a' : '#64748b'}
            fontSize="16"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${clockFreqKHz} kHz` : 'OFF'}
          </text>
          <text x="36" y="236" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Pulses Applied
          </text>
          <text
            x="36"
            y="256"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="14"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${pulsesApplied}` : '0'}
          </text>
        </g>

        {/* Center: Cascaded Counter Flip-Flop Stages */}
        <g data-part="counterStages">
          <rect
            x="198"
            y="72"
            width="454"
            height="226"
            rx="10"
            fill="#071022"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <text x="214" y="96" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {spec.icLabel.toUpperCase()} · {spec.flipFlops} FLIP-FLOP STAGES
          </text>

          {/* Common synchronous clock bus OR external clock feed to FF0 */}
          {isSync ? (
            <>
              <line
                x1="184"
                y1="252"
                x2="620"
                y2="252"
                stroke={powerOn ? '#f59e0b' : '#334155'}
                strokeWidth="2.4"
              />
              <text x="214" y="269" fill="#fbbf24" fontSize="10" fontFamily="monospace">
                COMMON SYNCHRONOUS CLOCK BUS (ALL STAGES SWITCH TOGETHER · 1 × t_pd)
              </text>
            </>
          ) : (
            <>
              <line
                x1="184"
                y1="176"
                x2="224"
                y2="176"
                stroke={powerOn ? '#f59e0b' : '#334155'}
                strokeWidth="2.4"
              />
              <text x="214" y="269" fill="#38bdf8" fontSize="10" fontFamily="monospace">
                RIPPLE CASCADE: Q_i CLOCKS STAGE i+1 (CUMULATIVE DELAY = {spec.flipFlops} × t_pd)
              </text>
            </>
          )}

          {activeStages.map((stageIdx) => {
            const boxW = 86;
            const gap = 22;
            const bx = 224 + stageIdx * (boxW + gap);
            const by = 122;
            const bitVal = bits[stageIdx];
            const lit = powerOn && bitVal === 1;
            return (
              <g key={stageIdx}>
                {/* Stage box */}
                <rect
                  x={bx}
                  y={by}
                  width={boxW}
                  height={102}
                  rx="8"
                  fill="#111c33"
                  stroke={lit ? '#10b981' : '#334155'}
                  strokeWidth="1.8"
                />
                <text
                  x={bx + boxW / 2}
                  y={by + 24}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="monospace"
                >
                  {`FF ${stageIdx}`}
                </text>
                <text
                  x={bx + boxW / 2}
                  y={by + 54}
                  textAnchor="middle"
                  fill={lit ? '#34d399' : '#64748b'}
                  fontSize="18"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {`Q_${stageIdx}=${powerOn ? bitVal : '-'}`}
                </text>
                <text
                  x={bx + boxW / 2}
                  y={by + 78}
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {getStageDivisionLabel(spec, stageIdx)}
                </text>

                {/* Synchronous tap up from common bus */}
                {isSync && (
                  <line
                    x1={bx + boxW / 2}
                    y1="252"
                    x2={bx + boxW / 2}
                    y2={by + 102}
                    stroke={powerOn ? '#f59e0b' : '#334155'}
                    strokeWidth="2"
                  />
                )}

                {/* Ripple arrow to next stage */}
                {!isSync && stageIdx < activeStages.length - 1 && (
                  <line
                    x1={bx + boxW}
                    y1={by + 54}
                    x2={bx + boxW + gap}
                    y2={by + 54}
                    stroke={powerOn ? '#38bdf8' : '#334155'}
                    strokeWidth="2.2"
                  />
                )}
              </g>
            );
          })}

          <text x="214" y="286" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Reset Logic: {spec.resetCode}
          </text>
        </g>

        {/* Right: 7-Segment Decimal Display & Binary LEDs */}
        <g data-part="outputDisplay">
          <rect
            x="666"
            y="72"
            width="192"
            height="226"
            rx="10"
            fill="#071022"
            stroke={powerOn ? '#10b981' : '#1e293b'}
            strokeWidth="1.4"
          />
          <text x="682" y="96" fill="#34d399" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            COUNT DISPLAY
          </text>

          {/* Decimal Display Box */}
          <rect
            x="694"
            y="112"
            width="136"
            height="78"
            rx="8"
            fill="#030712"
            stroke="#334155"
            strokeWidth="1.6"
          />
          <text
            x="762"
            y="165"
            textAnchor="middle"
            fill={powerOn ? '#10b981' : '#334155'}
            fontSize="42"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? String(currentCount).padStart(2, '0') : '--'}
          </text>

          {/* Binary LEDs (MSB -> LSB) */}
          <text x="762" y="212" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Binary ({spec.flipFlops}-bit): {powerOn ? formatBinary(currentCount, spec.flipFlops) : '----'}
          </text>
          {[3, 2, 1, 0].map((bitIdx, pos) => {
            const cx = 696 + pos * 44;
            const active = bitIdx < spec.flipFlops;
            const lit = powerOn && active && bits[bitIdx] === 1;
            return (
              <g key={bitIdx}>
                <circle
                  cx={cx}
                  cy="242"
                  r="12"
                  fill={!active ? '#0b1220' : lit ? '#10b981' : '#0f172a'}
                  stroke={!active ? '#1e293b' : lit ? '#6ee7b7' : '#475569'}
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y="272"
                  textAnchor="middle"
                  fill={active ? '#cbd5e1' : '#475569'}
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {`Q_${bitIdx}`}
                </text>
              </g>
            );
          })}
        </g>

        {/* Bottom Frequency-Division & Delay Strip */}
        <rect
          x="22"
          y="312"
          width="836"
          height="78"
          rx="10"
          fill="#0b1528"
          stroke="#1e293b"
          strokeWidth="1.2"
        />
        <text x="38" y="336" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
          FREQUENCY COUNTER &amp; PROPAGATION DELAY ANALYZER
        </text>
        <text
          x="38"
          y="360"
          fill={powerOn && measurement ? '#e2e8f0' : '#64748b'}
          fontSize="12"
          fontFamily="monospace"
        >
          {powerOn && measurement
            ? `f_out = f_clock / ${spec.modulus} = ${measurement.fOutTheoryKHz.toFixed(
                3
              )} kHz (Measured: ${measurement.fOutMeasuredKHz.toFixed(3)} kHz)  |  t_total = ${measurement.totalDelayNs.toFixed(
                1
              )} ns  |  f_max = ${measurement.fMaxMHz.toFixed(2)} MHz`
            : 'Switch +5 V Power ON to energise the counter stages and frequency divider readout.'}
        </text>
        <text x="38" y="379" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
          Range: 0 to {spec.maxCount} (Modulus N = {spec.modulus}, requires n = {spec.flipFlops} FFs since 2^{spec.flipFlops} = {1 << spec.flipFlops} ≥ {spec.modulus})
        </text>
      </svg>
    </div>
  );
};
