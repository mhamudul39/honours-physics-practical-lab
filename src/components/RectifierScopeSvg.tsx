import React from 'react';

export interface ScopeSamplePoint {
  timeMs: number;
  inputV: number;
  outputV: number;
}

interface RectifierScopeSvgProps {
  samples: ScopeSamplePoint[];
  powerOn: boolean;
  filterOn: boolean;
  vPeakInput: number;
  vDc: number;
  vRipplePp: number;
  rippleFreqHz: number;
  modeLabel: string;
  testId: string;
}

/**
 * Dual-channel laboratory oscilloscope display showing CH1 (AC Input sine wave)
 * and CH2 (Rectified output waveform with live ripple visualization).
 */
export const RectifierScopeSvg: React.FC<RectifierScopeSvgProps> = ({
  samples,
  powerOn,
  filterOn,
  vPeakInput,
  vDc,
  vRipplePp,
  rippleFreqHz,
  modeLabel,
  testId,
}) => {
  const width = 620;
  const height = 264;
  const pad = { left: 54, right: 20, top: 34, bottom: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Choose clean symmetric Volts/div so 4 vertical divisions cover peak cleanly
  const minPeak = Math.max(vPeakInput, 4.5);
  const voltsPerDiv =
    minPeak <= 8 ? 2 : minPeak <= 16 ? 5 : 10;
  const maxScopeV = voltsPerDiv * 4;
  const maxTimeMs = 40; // 2 complete 50 Hz cycles (5 ms/div across 8 divs)

  const toX = (tMs: number) => pad.left + (tMs / maxTimeMs) * plotW;
  const toY = (volts: number) =>
    pad.top + plotH / 2 - (volts / maxScopeV) * (plotH / 2);

  const inputPath = samples
    .map(
      (s, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(s.timeMs).toFixed(1)} ${toY(s.inputV).toFixed(1)}`
    )
    .join(' ');

  const outputPath = samples
    .map(
      (s, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(s.timeMs).toFixed(1)} ${toY(s.outputV).toFixed(1)}`
    )
    .join(' ');

  const dcY = toY(powerOn ? vDc : 0);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-2.5 sm:p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-slate-200 font-semibold">
          Dual-Trace Oscilloscope ({modeLabel})
        </span>
        <span className="text-slate-400">
          {voltsPerDiv} V/div · 5 ms/div · f_in = 50 Hz · f_ripple = {powerOn ? `${rippleFreqHz} Hz` : '0 Hz'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none rounded-lg"
        role="img"
        aria-label={`Dual-trace oscilloscope showing AC input sine wave and ${modeLabel} output waveform`}
        data-testid={testId}
      >
        <rect width={width} height={height} rx="8" fill="#041512" stroke="#134e4a" strokeWidth="1.2" />

        {/* Graticule Header Strip */}
        <text x="16" y="21" fill="#99f6e4" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
          CH1: AC Input (Amber Dashed)
        </text>
        <text x="230" y="21" fill="#34d399" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
          CH2: Output v_out (Green)
        </text>
        <text
          x={width - 16}
          y="21"
          textAnchor="end"
          fill={powerOn ? '#38bdf8' : '#64748b'}
          fontSize="10.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {powerOn
            ? filterOn
              ? `V_pp ≈ ${vRipplePp.toFixed(2)} V`
              : `V_dc = ${vDc.toFixed(2)} V`
            : 'POWER OFF (0 V)'}
        </text>

        {/* 8 x 8 Graticule Grid — EVERY vertical (5 ms) and horizontal (V/div) tick labelled */}
        {Array.from({ length: 9 }, (_, i) => {
          const tMs = i * 5;
          const x = toX(tMs);
          const isMid = i === 4;
          return (
            <g key={`gx-${i}`}>
              <line
                x1={x}
                y1={pad.top}
                x2={x}
                y2={pad.top + plotH}
                stroke="#115e59"
                strokeOpacity={isMid ? '0.7' : '0.35'}
                strokeWidth={isMid ? '1.3' : '0.9'}
              />
              <text
                x={x}
                y={pad.top + plotH + 15}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                data-testid={`${testId}-x-tick`}
              >
                {tMs}
              </text>
            </g>
          );
        })}
        <text
          x={pad.left + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
        >
          Time (ms)
        </text>
        {Array.from({ length: 9 }, (_, i) => {
          const y = pad.top + (i / 8) * plotH;
          const isZero = i === 4;
          const vLabel = maxScopeV - i * voltsPerDiv;
          return (
            <g key={`gy-${i}`}>
              <line
                x1={pad.left}
                y1={y}
                x2={pad.left + plotW}
                y2={y}
                stroke="#115e59"
                strokeOpacity={isZero ? '0.85' : '0.35'}
                strokeWidth={isZero ? '1.5' : '0.9'}
              />
              <text
                x={pad.left - 8}
                y={y + 3.5}
                textAnchor="end"
                fill={isZero ? '#e2e8f0' : '#94a3b8'}
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                data-testid={`${testId}-y-tick`}
              >
                {vLabel > 0 ? `+${vLabel}` : vLabel}V
              </text>
            </g>
          );
        })}

        {/* CH1 Input AC Sine Wave */}
        {inputPath && (
          <path
            d={inputPath}
            fill="none"
            stroke="#f59e0b"
            strokeOpacity={powerOn ? '0.82' : '0.35'}
            strokeWidth="1.9"
            strokeDasharray="5 4"
            data-testid={`${testId}-input-trace`}
          />
        )}

        {/* Mean DC Level Dotted Guide when Power ON */}
        {powerOn && vDc > 0.05 && (
          <g>
            <line
              x1={pad.left}
              y1={dcY}
              x2={pad.left + plotW}
              y2={dcY}
              stroke="#38bdf8"
              strokeWidth="1.3"
              strokeDasharray="3 3"
            />
            <rect
              x={pad.left + plotW - 96}
              y={Math.max(pad.top + 3, dcY - 19)}
              width="92"
              height="16"
              rx="3"
              fill="#0c1929"
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <text
              x={pad.left + plotW - 50}
              y={Math.max(pad.top + 14, dcY - 8)}
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              V_dc={vDc.toFixed(2)}V
            </text>
          </g>
        )}

        {/* CH2 Rectified Output Trace */}
        {outputPath && (
          <path
            d={outputPath}
            fill="none"
            stroke="#34d399"
            strokeWidth="2.6"
            strokeLinejoin="round"
            data-testid={`${testId}-output-trace`}
          />
        )}

        {/* Power OFF Center Banner */}
        {!powerOn && (
          <g>
            <rect
              x={pad.left + plotW / 2 - 122}
              y={pad.top + plotH / 2 - 16}
              width="244"
              height="32"
              rx="6"
              fill="#0b1120"
              fillOpacity="0.92"
              stroke="#475569"
              strokeWidth="1.2"
            />
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2 + 4}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              AC POWER OFF — FLAT 0 V TRACE
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
