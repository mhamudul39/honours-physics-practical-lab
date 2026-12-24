import React, { useMemo } from 'react';
import {
  InstrumentationReading,
  InstrumentationSummary,
  MIN_SETTINGS_FOR_RESULT,
} from '../utils/electronicsInstrumentation';
import { buildAlignedAxis } from '../utils/graphAxis';

interface ElectronicsGraphSectionProps {
  readings: InstrumentationReading[];
  summary: InstrumentationSummary;
  resultUnlocked: boolean;
}

export const ElectronicsGraphSection: React.FC<ElectronicsGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const width = 660;
  const height = 352;
  const pad = { left: 78, right: 32, top: 26, bottom: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Equal-step non-skipping X & Y axes auto-scaled to recorded frequencies
  const { xAxis, yAxis } = useMemo(() => {
    if (readings.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 2000, 5, { clampMinZero: true, fixedStep: 400 }),
        yAxis: buildAlignedAxis(0, 2000, 5, { clampMinZero: true, fixedStep: 400 }),
      };
    }

    const maxSetF = Math.max(...readings.map((r) => r.setFrequencyHz));
    const maxMeasF = Math.max(...readings.map((r) => r.measuredFrequencyHz));
    const upperBound = Math.max(400, Math.max(maxSetF, maxMeasF) * 1.12);

    const xAligned = buildAlignedAxis(0, upperBound, 5, {
      clampMinZero: true,
      minSpan: 200,
    });
    const yAligned = buildAlignedAxis(0, upperBound, 5, {
      clampMinZero: true,
      minSpan: 200,
    });

    return { xAxis: xAligned, yAxis: yAligned };
  }, [readings]);

  const toSvgX = (fHz: number) =>
    pad.left +
    ((fHz - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;

  const toSvgY = (fHz: number) =>
    pad.top +
    plotH -
    ((fHz - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  // Best-fit line endpoints — strictly unlocked at >= 3 distinct frequency settings!
  const fitLine = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.calibrationSlope === null ||
      summary.calibrationInterceptHz === null
    ) {
      return null;
    }
    const x0 = xAxis.min;
    const x1 = xAxis.max;
    const y0 = Math.max(yAxis.min, Math.min(yAxis.max, summary.calibrationSlope * x0 + summary.calibrationInterceptHz));
    const y1 = Math.max(yAxis.min, Math.min(yAxis.max, summary.calibrationSlope * x1 + summary.calibrationInterceptHz));
    return {
      x1: toSvgX(x0),
      y1: toSvgY(y0),
      x2: toSvgX(x1),
      y2: toSvgY(y1),
    };
  }, [
    resultUnlocked,
    summary.calibrationSlope,
    summary.calibrationInterceptHz,
    xAxis.min,
    xAxis.max,
    yAxis.min,
    yAxis.max,
  ]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — Measured Frequency f_meas vs Set Frequency f_set
        </h2>
        {resultUnlocked && summary.calibrationSlope !== null ? (
          <span
            data-testid="ei-slope-badge"
            className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 rounded-md"
          >
            Slope = {summary.calibrationSlope.toFixed(4)} · R² = {(summary.rSquared ?? 1).toFixed(4)}
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Best-fit calibration line &amp; slope unlock at {MIN_SETTINGS_FOR_RESULT} distinct frequencies
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of oscilloscope measured frequency f_meas in Hz on the y-axis against function generator set frequency f_set in Hz on the x-axis"
          data-testid="ei-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Equal-step Horizontal Grid & Y-axis Ticks */}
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

          {/* Equal-step Vertical Grid & X-axis Ticks */}
          {xAxis.ticks.map((xTick) => {
            const px = toSvgX(xTick);
            return (
              <g key={`x-${xTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {xTick.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes Frame */}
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

          {/* Best-fit Straight Line — strictly unlocked at >= 3 distinct frequencies */}
          {fitLine && (
            <g data-testid="ei-best-fit-line">
              <line
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke="#34d399"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
            </g>
          )}

          {/* Measured Data Points */}
          {readings.map((r) => {
            const cx = toSvgX(r.setFrequencyHz);
            const cy = toSvgY(r.measuredFrequencyHz);
            return (
              <g key={r.id} data-testid="ei-graph-point">
                <circle cx={cx} cy={cy} r="7.5" fill="#f59e0b" fillOpacity="0.24" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.8"
                  fill="#fbbf24"
                  stroke="#0b1120"
                  strokeWidth="1.4"
                >
                  <title>{`#${r.index}: Set f = ${r.setFrequencyHz.toFixed(0)} Hz, Measured f = ${r.measuredFrequencyHz.toFixed(1)} Hz`}</title>
                </circle>
                <text
                  x={cx}
                  y={Math.max(pad.top + 12, cy - 11)}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  {r.measuredFrequencyHz.toFixed(0)}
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
              Read oscilloscope divisions and record 3+ distinct frequencies to plot f_meas vs f_set
            </text>
          )}

          {/* X-axis Title */}
          <text
            x={pad.left + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            Set Frequency f_set (Hz)
          </text>

          {/* Y-axis Title */}
          <text
            x="18"
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
            data-testid="ei-y-axis-label"
          >
            Measured Frequency f_meas (Hz)
          </text>
        </svg>

        {/* Legend Bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
            Oscilloscope Measured Frequency f_meas = 1 / T (Hz)
          </span>
          {resultUnlocked && summary.calibrationSlope !== null && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400 inline-block" aria-hidden="true" />
              Best-Fit Line (Slope = {summary.calibrationSlope.toFixed(4)})
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
