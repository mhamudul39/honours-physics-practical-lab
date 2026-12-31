import React from 'react';
import {
  FLIP_FLOP_SPECS,
  type Bit,
  type FlipFlopType,
} from '../utils/sequentialFlipFlops';

interface SequentialFlipFlopsSvgProps {
  powerOn: boolean;
  ffType: FlipFlopType;
  inA: Bit;
  inB: Bit;
  preN: Bit;
  clrN: Bit;
  qState: Bit;
  forbidden: boolean;
  clockCount: number;
}

export const SequentialFlipFlopsSvg: React.FC<SequentialFlipFlopsSvgProps> = ({
  powerOn,
  ffType,
  inA,
  inB,
  preN,
  clrN,
  qState,
  forbidden,
  clockCount,
}) => {
  const spec = FLIP_FLOP_SPECS[ffType];
  const qBar: Bit = qState === 1 ? 0 : 1;

  const wireColor = (active: boolean) => (!powerOn ? '#334155' : active ? '#10b981' : '#38bdf8');

  return (
    <div
      data-testid="ff-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 410"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Digital IC trainer board wired with ${spec.name}, active-LOW PRE and CLR switches, debounced clock pulser, and Q / Q-bar LEDs`}
      >
        <defs>
          <linearGradient id="ffBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1528" />
            <stop offset="100%" stopColor="#060b16" />
          </linearGradient>
        </defs>

        <rect
          x="8"
          y="8"
          width="864"
          height="394"
          rx="14"
          fill="url(#ffBg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Trainer Status Rail */}
        <rect
          x="22"
          y="20"
          width="836"
          height="36"
          rx="8"
          fill="#0f1c34"
          stroke={powerOn ? (forbidden ? '#f43f5e' : '#10b981') : '#334155'}
          strokeWidth="1.2"
        />
        <circle
          cx="42"
          cy="38"
          r="6"
          fill={powerOn ? (forbidden ? '#f43f5e' : '#10b981') : '#475569'}
        />
        <text
          x="58"
          y="42"
          fill={powerOn ? '#e2e8f0' : '#94a3b8'}
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          DIGITAL IC TRAINER (+5.0 V) · {spec.shortName.toUpperCase()} · {powerOn ? 'POWER ON' : 'POWER OFF'}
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
          {powerOn ? `Trigger: ${spec.edgeLabel} · Pulses: ${clockCount}` : 'STANDBY (0.0 V)'}
        </text>

        {/* Left: Input Switches & Manual Clock Pulser */}
        <g data-part="clockPulser">
          <rect
            x="22"
            y="72"
            width="230"
            height="312"
            rx="10"
            fill="#071022"
            stroke="#1e293b"
            strokeWidth="1.3"
          />
          <text
            x="38"
            y="95"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            INPUTS &amp; CLOCK PULSER
          </text>

          {/* Input A switch box */}
          <rect
            x="40"
            y="116"
            width="194"
            height="46"
            rx="8"
            fill="#0d172c"
            stroke={powerOn && inA === 1 ? '#10b981' : '#334155'}
          />
          <text x="56" y="144" fill="#cbd5e1" fontSize="13" fontFamily="monospace" fontWeight="700">
            Input {spec.inputALabel}
          </text>
          <text
            x="216"
            y="144"
            textAnchor="end"
            fill={powerOn ? (inA === 1 ? '#34d399' : '#94a3b8') : '#64748b'}
            fontSize="14"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `LOGIC ${inA}` : 'OFF'}
          </text>

          {/* Input B switch box (if SR or JK) */}
          {spec.inputBLabel ? (
            <>
              <rect
                x="40"
                y="176"
                width="194"
                height="46"
                rx="8"
                fill="#0d172c"
                stroke={powerOn && inB === 1 ? '#10b981' : '#334155'}
              />
              <text x="56" y="204" fill="#cbd5e1" fontSize="13" fontFamily="monospace" fontWeight="700">
                Input {spec.inputBLabel}
              </text>
              <text
                x="216"
                y="204"
                textAnchor="end"
                fill={powerOn ? (inB === 1 ? '#34d399' : '#94a3b8') : '#64748b'}
                fontSize="14"
                fontFamily="monospace"
                fontWeight="700"
              >
                {powerOn ? `LOGIC ${inB}` : 'OFF'}
              </text>
            </>
          ) : (
            <rect
              x="40"
              y="176"
              width="194"
              height="46"
              rx="8"
              fill="#091121"
              stroke="#1e293b"
              strokeDasharray="4 4"
            />
          )}
          {!spec.inputBLabel && (
            <text
              x="137"
              y="203"
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontFamily="monospace"
            >
              Single-Input Architecture
            </text>
          )}

          {/* Debounced Manual Clock Pulser */}
          <rect
            x="40"
            y="240"
            width="194"
            height="62"
            rx="8"
            fill="#0d172c"
            stroke={powerOn ? '#f59e0b' : '#334155'}
          />
          <text x="50" y="264" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            MANUAL CLOCK (CLK)
          </text>
          <text x="50" y="286" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            {spec.edgeLabel} · #{clockCount}
          </text>

          {/* Async PRE' / CLR' summary */}
          <rect
            x="40"
            y="314"
            width="194"
            height="54"
            rx="8"
            fill="#0d172c"
            stroke={powerOn && (preN === 0 || clrN === 0) ? '#f43f5e' : '#334155'}
          />
          <text x="56" y="336" fill="#94a3b8" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            ASYNC ACTIVE-LOW PINS
          </text>
          <text
            x="56"
            y="356"
            fill={powerOn ? (preN === 0 || clrN === 0 ? '#fda4af' : '#34d399') : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            PRE&apos; = {preN}  ·  CLR&apos; = {clrN}
          </text>
        </g>

        {/* Connecting Wires Left -> IC */}
        <line x1="252" y1="139" x2="336" y2="172" stroke={wireColor(inA === 1)} strokeWidth="2.4" />
        {spec.inputBLabel && (
          <line x1="252" y1="199" x2="336" y2="275" stroke={wireColor(inB === 1)} strokeWidth="2.4" />
        )}
        <line x1="252" y1="271" x2="336" y2="224" stroke={powerOn ? '#f59e0b' : '#334155'} strokeWidth="2.4" />

        {/* Center: Flip-Flop IC Block */}
        <g data-part="flipFlopIC">
          {/* PRE' pin top */}
          <line
            x1="444"
            y1="88"
            x2="444"
            y2="124"
            stroke={powerOn && preN === 0 ? '#f43f5e' : '#38bdf8'}
            strokeWidth="2.4"
          />
          <circle cx="444" cy="128" r="5" fill="#071022" stroke="#38bdf8" strokeWidth="2" />
          <text
            x="444"
            y="81"
            textAnchor="middle"
            fill={powerOn && preN === 0 ? '#fda4af' : '#cbd5e1'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            PRE&apos; ({preN})
          </text>

          {/* CLR' pin bottom */}
          <line
            x1="444"
            y1="316"
            x2="444"
            y2="352"
            stroke={powerOn && clrN === 0 ? '#f43f5e' : '#38bdf8'}
            strokeWidth="2.4"
          />
          <circle cx="444" cy="312" r="5" fill="#071022" stroke="#38bdf8" strokeWidth="2" />
          <text
            x="444"
            y="370"
            textAnchor="middle"
            fill={powerOn && clrN === 0 ? '#fda4af' : '#cbd5e1'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            CLR&apos; ({clrN})
          </text>

          {/* Main IC Body */}
          <rect
            x="336"
            y="134"
            width="216"
            height="172"
            rx="12"
            fill="#111c33"
            stroke={powerOn ? (forbidden ? '#f43f5e' : '#38bdf8') : '#334155'}
            strokeWidth="2.2"
          />
          <text
            x="444"
            y="155"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {spec.shortName}
          </text>
          <text
            x="444"
            y="172"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10.2"
            fontFamily="monospace"
          >
            {spec.icNumber}
          </text>
          <text
            x="444"
            y="189"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9.8"
            fontFamily="monospace"
            fontWeight="600"
          >
            {spec.edgeLabel}
          </text>

          {/* Left Pin Labels */}
          <text x="348" y="177" fill="#e2e8f0" fontSize="13" fontFamily="monospace" fontWeight="700">
            {spec.inputALabel}
          </text>
          {spec.inputBLabel && (
            <text x="348" y="280" fill="#e2e8f0" fontSize="13" fontFamily="monospace" fontWeight="700">
              {spec.inputBLabel}
            </text>
          )}

          {/* Clock Edge Triangle (+ bubble if falling edge) */}
          <polygon points="336,215 352,224 336,233" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
          {spec.edgeType === 'falling' && (
            <circle cx="330" cy="224" r="4.5" fill="#071022" stroke="#fbbf24" strokeWidth="1.8" />
          )}
          <text x="358" y="228" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            CLK
          </text>

          {/* Right Pin Labels */}
          <text x="540" y="180" textAnchor="end" fill="#6ee7b7" fontSize="13" fontFamily="monospace" fontWeight="700">
            Q
          </text>
          <text x="540" y="274" textAnchor="end" fill="#cbd5e1" fontSize="13" fontFamily="monospace" fontWeight="700">
            Q&apos;
          </text>

          {/* State badge inside IC */}
          <rect
            x="384"
            y="246"
            width="120"
            height="30"
            rx="6"
            fill={powerOn && forbidden ? '#4c0519' : '#071022'}
            stroke={powerOn && forbidden ? '#f43f5e' : '#334155'}
          />
          <text
            x="444"
            y="266"
            textAnchor="middle"
            fill={powerOn ? (forbidden ? '#fda4af' : '#34d399') : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn ? 'OFF' : forbidden ? 'FORBIDDEN' : `Q = ${qState}`}
          </text>
        </g>

        {/* Connecting Wires IC -> Output LEDs */}
        <line
          x1="552"
          y1="175"
          x2="636"
          y2="175"
          stroke={powerOn ? (forbidden ? '#f43f5e' : qState === 1 ? '#10b981' : '#475569') : '#334155'}
          strokeWidth="2.8"
        />
        <line
          x1="552"
          y1="269"
          x2="636"
          y2="269"
          stroke={powerOn ? (forbidden ? '#f43f5e' : qBar === 1 ? '#38bdf8' : '#475569') : '#334155'}
          strokeWidth="2.8"
        />

        {/* Right: Output Q & Q' LED Monitor Panel */}
        <g data-part="outputLeds">
          <rect
            x="636"
            y="72"
            width="222"
            height="312"
            rx="10"
            fill="#071022"
            stroke={powerOn && forbidden ? '#f43f5e' : '#1e293b'}
            strokeWidth="1.4"
          />
          <text
            x="654"
            y="95"
            fill="#34d399"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            OUTPUT LOGIC LEDS
          </text>

          {/* Q LED */}
          <circle
            cx="688"
            cy="175"
            r="22"
            fill={
              !powerOn
                ? '#1e293b'
                : forbidden
                  ? '#f43f5e'
                  : qState === 1
                    ? '#10b981'
                    : '#0f172a'
            }
            stroke={
              !powerOn
                ? '#475569'
                : forbidden
                  ? '#fda4af'
                  : qState === 1
                    ? '#6ee7b7'
                    : '#475569'
            }
            strokeWidth="2.5"
          />
          <text x="726" y="170" fill="#e2e8f0" fontSize="14" fontFamily="monospace" fontWeight="700">
            Q Output
          </text>
          <text
            x="726"
            y="190"
            fill={powerOn ? (forbidden ? '#fda4af' : qState === 1 ? '#34d399' : '#94a3b8') : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn ? 'OFF' : forbidden ? 'INVALID' : qState === 1 ? 'HIGH (1)' : 'LOW (0)'}
          </text>

          {/* Q' LED */}
          <circle
            cx="688"
            cy="269"
            r="22"
            fill={
              !powerOn
                ? '#1e293b'
                : forbidden
                  ? '#f43f5e'
                  : qBar === 1
                    ? '#0ea5e9'
                    : '#0f172a'
            }
            stroke={
              !powerOn
                ? '#475569'
                : forbidden
                  ? '#fda4af'
                  : qBar === 1
                    ? '#7dd3fc'
                    : '#475569'
            }
            strokeWidth="2.5"
          />
          <text x="726" y="264" fill="#e2e8f0" fontSize="14" fontFamily="monospace" fontWeight="700">
            Q&apos; Output
          </text>
          <text
            x="726"
            y="284"
            fill={powerOn ? (forbidden ? '#fda4af' : qBar === 1 ? '#38bdf8' : '#94a3b8') : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn ? 'OFF' : forbidden ? 'INVALID' : qBar === 1 ? 'HIGH (1)' : 'LOW (0)'}
          </text>

          <text
            x="747"
            y="344"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="10.5"
            fontFamily="monospace"
          >
            {ffType === 'sr' ? "Q_next = S + R'·Q" : spec.characteristicEq}
          </text>
          <text
            x="747"
            y="364"
            textAnchor="middle"
            fill={ffType === 'sr' ? '#fda4af' : '#94a3b8'}
            fontSize="9.8"
            fontFamily="monospace"
          >
            {ffType === 'sr' ? 'S = R = 1 Forbidden' : spec.edgeLabel}
          </text>
        </g>
      </svg>
    </div>
  );
};
