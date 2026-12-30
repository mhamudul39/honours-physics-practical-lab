import React from 'react';
import {
  SHIFT_MODE_SPECS,
  computeTransferTimeUs,
  type ShiftModeId,
  type ShiftPulseState,
} from '../utils/shiftRegisters';

interface ShiftRegistersSvgProps {
  powerOn: boolean;
  mode: ShiftModeId;
  dataWord: string;
  clockFreqKHz: number;
  currentState: ShiftPulseState;
}

export const ShiftRegistersSvg: React.FC<ShiftRegistersSvgProps> = ({
  powerOn,
  mode,
  dataWord,
  clockFreqKHz,
  currentState,
}) => {
  const spec = SHIFT_MODE_SPECS[mode];
  const isParallelIn = mode === 'piso' || mode === 'pipo';
  const isFeedback = mode === 'ring' || mode === 'johnson';
  const transferUs = computeTransferTimeUs(currentState.pulse, clockFreqKHz);

  return (
    <div
      data-testid="sr-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`4-bit Shift Register IC trainer board in ${spec.name} mode showing four D flip-flops, serial/parallel paths, feedback loop, and Q_0 to Q_3 LEDs`}
      >
        <defs>
          <linearGradient id="srBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1528" />
            <stop offset="100%" stopColor="#060b16" />
          </linearGradient>
        </defs>

        <rect
          x="8"
          y="8"
          width="864"
          height="404"
          rx="14"
          fill="url(#srBg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Status Header */}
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
          SHIFT REGISTER TRAINER (+5.0 V) · {spec.shortName.toUpperCase()} · {powerOn ? 'POWER ON' : 'POWER OFF'}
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
            ? `Word: ${dataWord} · Pulse ${currentState.pulse} · f_clock = ${clockFreqKHz} kHz`
            : 'STANDBY (0.0 V)'}
        </text>

        {/* Left: Input Switches & Clock */}
        <g data-part="inputBank">
          <rect
            x="22"
            y="72"
            width="168"
            height="234"
            rx="10"
            fill="#071022"
            stroke={powerOn ? '#38bdf8' : '#1e293b'}
            strokeWidth="1.4"
          />
          <text x="36" y="95" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
            DATA &amp; CLOCK INPUT
          </text>

          <rect x="36" y="108" width="140" height="52" rx="8" fill="#0d172c" stroke="#334155" />
          <text x="48" y="128" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {isFeedback ? 'Feedback Bit' : isParallelIn ? 'Parallel Word' : 'Serial Input Bit'}
          </text>
          <text
            x="48"
            y="149"
            fill={powerOn ? '#34d399' : '#64748b'}
            fontSize="15"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? isParallelIn
                ? dataWord
                : `D_in = ${currentState.serialIn}`
              : 'OFF'}
          </text>

          <rect x="36" y="172" width="140" height="56" rx="8" fill="#0d172c" stroke="#334155" />
          <text x="48" y="192" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            CLOCK PULSER
          </text>
          <text x="48" y="213" fill={powerOn ? '#fde68a' : '#64748b'} fontSize="12" fontFamily="monospace">
            {powerOn ? `${clockFreqKHz} kHz · P${currentState.pulse}` : 'IDLE'}
          </text>

          <text x="36" y="254" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Transfer Time:
          </text>
          <text
            x="36"
            y="274"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${transferUs.toFixed(1)} µs` : '—'}
          </text>
        </g>

        {/* Center: 4-Stage Shift Register IC Chain */}
        <g data-part="registerChain">
          <rect
            x="204"
            y="72"
            width="472"
            height="234"
            rx="10"
            fill="#071022"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <text x="220" y="95" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
            {spec.icLabel.toUpperCase()}
          </text>

          {/* Serial entry wire from left into FF 0 */}
          {!isFeedback && (
            <line
              x1="190"
              y1="176"
              x2="232"
              y2="176"
              stroke={powerOn ? '#10b981' : '#334155'}
              strokeWidth="2.4"
            />
          )}

          {/* Ring / Johnson Feedback Loop along top */}
          {isFeedback && (
            <>
              <path
                d="M 640 176 L 656 176 L 656 112 L 218 112 L 218 176 L 232 176"
                fill="none"
                stroke={powerOn ? (mode === 'johnson' ? '#f472b6' : '#fbbf24') : '#334155'}
                strokeWidth="2.2"
                strokeDasharray={mode === 'johnson' ? '6 3' : undefined}
              />
              {mode === 'johnson' && (
                <circle
                  cx="440"
                  cy="112"
                  r="7"
                  fill="#071022"
                  stroke={powerOn ? '#f472b6' : '#475569'}
                  strokeWidth="2"
                />
              )}
              <text
                x="440"
                y="102"
                textAnchor="middle"
                fill={mode === 'johnson' ? '#f472b6' : '#fbbf24'}
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                {mode === 'johnson' ? "TWISTED FEEDBACK Q'_3 → D_0 (2n = 8)" : 'RING FEEDBACK Q_3 → D_0 (n = 4)'}
              </text>
            </>
          )}

          {/* Common Synchronous Clock Bus */}
          <line
            x1="190"
            y1="262"
            x2="630"
            y2="262"
            stroke={powerOn ? '#f59e0b' : '#334155'}
            strokeWidth="2.2"
          />
          <text x="220" y="282" fill="#fbbf24" fontSize="10" fontFamily="monospace">
            COMMON SYNCHRONOUS CLOCK LINE (ALL 4 STAGES SHIFT ON ACTIVE EDGE)
          </text>

          {[0, 1, 2, 3].map((stageIdx) => {
            const boxW = 86;
            const gap = 22;
            const bx = 232 + stageIdx * (boxW + gap);
            const by = 132;
            const bitVal = currentState.qBits[stageIdx];
            const lit = powerOn && bitVal === 1;
            const parallelBit = dataWord[stageIdx] ?? '0';

            return (
              <g key={stageIdx}>
                {/* Parallel load tap arrow from top when PISO/PIPO */}
                {isParallelIn && (
                  <>
                    <line
                      x1={bx + boxW / 2}
                      y1="104"
                      x2={bx + boxW / 2}
                      y2={by}
                      stroke={powerOn ? '#38bdf8' : '#334155'}
                      strokeWidth="2"
                    />
                    <text
                      x={bx + boxW / 2}
                      y="101"
                      textAnchor="middle"
                      fill="#7dd3fc"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {`D_${stageIdx}=${parallelBit}`}
                    </text>
                  </>
                )}

                <rect
                  x={bx}
                  y={by}
                  width={boxW}
                  height={98}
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
                  y={by + 58}
                  textAnchor="middle"
                  fill={lit ? '#34d399' : '#64748b'}
                  fontSize="20"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {`Q_${stageIdx}=${powerOn ? bitVal : '-'}`}
                </text>
                <text
                  x={bx + boxW / 2}
                  y={by + 82}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  D-FF
                </text>

                {/* Clock tap up */}
                <line
                  x1={bx + boxW / 2}
                  y1="262"
                  x2={bx + boxW / 2}
                  y2={by + 98}
                  stroke={powerOn ? '#f59e0b' : '#334155'}
                  strokeWidth="2"
                />

                {/* Shift wire to next stage */}
                {stageIdx < 3 && (
                  <line
                    x1={bx + boxW}
                    y1={by + 48}
                    x2={bx + boxW + gap}
                    y2={by + 48}
                    stroke={powerOn ? '#38bdf8' : '#334155'}
                    strokeWidth="2.4"
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Right: Output LEDs & Register Readout */}
        <g data-part="outputLeds">
          <rect
            x="690"
            y="72"
            width="168"
            height="234"
            rx="10"
            fill="#071022"
            stroke={powerOn ? '#10b981' : '#1e293b'}
            strokeWidth="1.4"
          />
          <text x="706" y="95" fill="#34d399" fontSize="11" fontFamily="monospace" fontWeight="700">
            OUTPUT LEDS
          </text>

          {/* 4 Parallel LEDs */}
          {[0, 1, 2, 3].map((idx) => {
            const cx = 716 + idx * 38;
            const lit = powerOn && currentState.qBits[idx] === 1;
            return (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy="134"
                  r="12"
                  fill={lit ? '#10b981' : '#0f172a'}
                  stroke={lit ? '#6ee7b7' : '#475569'}
                  strokeWidth="2"
                />
                <text x={cx} y="162" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                  {`Q_${idx}`}
                </text>
              </g>
            );
          })}

          <rect x="706" y="178" width="136" height="52" rx="8" fill="#030712" stroke="#334155" />
          <text x="774" y="198" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            REGISTER WORD
          </text>
          <text
            x="774"
            y="220"
            textAnchor="middle"
            fill={powerOn ? '#10b981' : '#475569'}
            fontSize="18"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? currentState.binaryDisplay : '----'}
          </text>

          <text x="706" y="254" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Serial Out (Q_3):{' '}
            <tspan fill={powerOn ? '#fbbf24' : '#64748b'} fontWeight="700">
              {powerOn ? currentState.serialOut : '-'}
            </tspan>
          </text>
          <text x="706" y="276" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Decimal Value:{' '}
            <tspan fill={powerOn ? '#38bdf8' : '#64748b'} fontWeight="700">
              {powerOn ? currentState.decimalValue : '-'}
            </tspan>
          </text>
        </g>

        {/* Bottom Mode Operation Banner */}
        <rect
          x="22"
          y="320"
          width="836"
          height="76"
          rx="10"
          fill="#0b1528"
          stroke="#1e293b"
          strokeWidth="1.2"
        />
        <text x="38" y="344" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
          ACTIVE SHIFT OPERATION &amp; LATENCY SUMMARY
        </text>
        <text x="38" y="366" fill={powerOn ? '#e2e8f0' : '#64748b'} fontSize="12" fontFamily="monospace">
          {powerOn
            ? `Pulse #${currentState.pulse}: ${currentState.operationNote}`
            : 'Switch +5 V DC Power ON to energise the shift register stages and apply clock pulses.'}
        </text>
        <text x="38" y="385" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
          {spec.stateCountFormula}
        </text>
      </svg>
    </div>
  );
};
