import React, { useMemo } from 'react';
import {
  MILLIKAN_DROPS,
  MIN_DROPS_FOR_MILLIKAN,
  MillikanReading,
  MillikanSummary,
} from '../utils/millikanOilDrop';
import { buildAlignedAxis } from '../utils/graphAxis';

interface MillikanGraphSectionProps {
  readings: MillikanReading[];
  summary: MillikanSummary;
  resultUnlocked: boolean;
}

export const MillikanGraphSection: React.FC<MillikanGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const width = 660;
  const height = 352;
  const pad = { left: 74, right: 44, top: 26, bottom: 58 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Equal-step non-skipping X-axis (drop number 0..N, step 1) & auto-scaled equal-step Y-axis (charge q in 10^-19 C)
  const { xAxis, yAxis } = useMemo(() => {
    const maxDropIdx = Math.max(6, readings.length + 1);
    const xAligned = buildAlignedAxis(0, maxDropIdx, maxDropIdx, {
      clampMinZero: true,
      fixedStep: 1,
    });

    if (readings.length === 0) {
      return {
        xAxis: xAligned,
        yAxis: buildAlignedAxis(0, 10, 5, {
          clampMinZero: true,
          fixedStep: 2,
        }),
      };
    }

    const maxQ = Math.max(...readings.map((r) => r.chargeE19));
    const yAligned = buildAlignedAxis(0, Math.max(6, maxQ * 1.18), 5, {
      clampMinZero: true,
      minSpan: 2,
    });

    return { xAxis: xAligned, yAxis: yAligned };
  }, [readings]);

  const toSvgX = (dropNum: number) =>
    pad.left +
    ((dropNum - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;

  const toSvgY = (qE19: number) =>
    pad.top +
    plotH -
    ((qE19 - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  // Quantization horizontal guide lines (n * e_step) — strictly unlocked only at >= 5 distinct drops!
  const stepLines = useMemo(() => {
    if (!resultUnlocked || summary.elementaryChargeFromStepE19 === null) {
      return [];
    }
    const eStep = summary.elementaryChargeFromStepE19;
    const maxMultiple = Math.min(8, Math.floor(yAxis.max / eStep));
    const lines: Array<{ n: number; qE19: number }> = [];
    for (let n = 1; n <= maxMultiple; n++) {
      lines.push({ n, qE19: n * eStep });
    }
    return lines;
  }, [resultUnlocked, summary.elementaryChargeFromStepE19, yAxis.max]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — Oil Drop Charge q vs Drop Number (Quantization Steps)
        </h2>
        {resultUnlocked && summary.elementaryChargeFromStepE19 !== null ? (
          <span
            data-testid="millikan-step-badge"
            className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 rounded-md"
          >
            Smallest Step e = {summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Quantization step lines &amp; e unlock at {MIN_DROPS_FOR_MILLIKAN} distinct drops
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of measured oil drop charge q in units of 10^-19 C on the y-axis against drop number on the x-axis showing discrete quantization steps"
          data-testid="millikan-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Horizontal grid lines & equal-step Y-axis ticks */}
          {yAxis.ticks.map((yTick) => {
            const py = toSvgY(yTick);
            return (
              <g key={`y-${yTick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {yTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines & equal-step X-axis ticks */}
          {xAxis.ticks.map((xTick) => {
            const px = toSvgX(xTick);
            const matchingReading = readings.find((r) => r.index === xTick);
            return (
              <g key={`x-${xTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke={xTick === 0 ? '#475569' : '#1e293b'}
                  strokeWidth={xTick === 0 ? 1.5 : 1}
                />
                <text
                  x={px}
                  y={pad.top + plotH + 17}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {xTick.toFixed(0)}
                </text>
                {matchingReading && (
                  <text
                    x={px}
                    y={pad.top + plotH + 31}
                    textAnchor="middle"
                    fill="#7dd3fc"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {MILLIKAN_DROPS[matchingReading.dropId].shortLabel.replace('Drop ', 'D')}
                  </text>
                )}
              </g>
            );
          })}

          {/* Axes frame */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />

          {/* Discrete Quantization Step Lines (n·e) — strictly unlocked at >= 5 distinct drops */}
          {stepLines.length > 0 && (
            <g data-testid="millikan-quantization-steps">
              {stepLines.map((lvl) => {
                const py = toSvgY(lvl.qE19);
                return (
                  <g key={`step-${lvl.n}`}>
                    <line
                      x1={pad.left}
                      y1={py}
                      x2={pad.left + plotW}
                      y2={py}
                      stroke="#34d399"
                      strokeOpacity="0.6"
                      strokeWidth="1.4"
                      strokeDasharray="6 4"
                    />
                    <text
                      x={pad.left + plotW + 6}
                      y={py + 3.5}
                      fill="#6ee7b7"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                    >
                      {lvl.n}e
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Vertical stems from x-axis to each drop charge point (highlights discrete step heights) */}
          {readings.map((r) => {
            const cx = toSvgX(r.index);
            const cy = toSvgY(r.chargeE19);
            const dotColor = MILLIKAN_DROPS[r.dropId].dotHex;
            return (
              <g key={r.id} data-testid="millikan-graph-point">
                <line
                  x1={cx}
                  y1={pad.top + plotH}
                  x2={cx}
                  y2={cy}
                  stroke={dotColor}
                  strokeOpacity="0.35"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                <circle cx={cx} cy={cy} r="7.5" fill={dotColor} fillOpacity="0.24" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.8"
                  fill={dotColor}
                  stroke="#0b1120"
                  strokeWidth="1.4"
                >
                  <title>{`#${r.index} (${MILLIKAN_DROPS[r.dropId].label}): V = ${r.balanceVoltageV.toFixed(1)} V, q = ${r.chargeE19.toFixed(2)} × 10⁻¹⁹ C`}</title>
                </circle>
                <text
                  x={cx}
                  y={Math.max(pad.top + 12, cy - 11)}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  {r.chargeE19.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Empty state prompt inside plot */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12.5"
              fontFamily="DM Sans, sans-serif"
            >
              Measure fall time and balancing voltage for 5+ oil drops to observe charge quantization
            </text>
          )}

          {/* X-axis title */}
          <text
            x={pad.left + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            Oil Drop Number (#)
          </text>

          {/* Y-axis title */}
          <text
            x="18"
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
            data-testid="millikan-y-axis-label"
          >
            Measured Charge q (×10⁻¹⁹ C)
          </text>
        </svg>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
            Measured Oil Drop Charge q (×10⁻¹⁹ C)
          </span>
          {resultUnlocked && summary.elementaryChargeFromStepE19 !== null && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400 inline-block" aria-hidden="true" />
              Quantization Step Levels (n·e, step = {summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
