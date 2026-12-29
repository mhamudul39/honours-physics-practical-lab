import React from 'react';
import {
  MATH_FUNCS,
  evaluateMathFunction,
  type IoReading,
  type IoSummary,
} from '../utils/ioLibraryFunctions';

export interface IoLibraryFunctionsGraphProps {
  readings: IoReading[];
  summary: IoSummary;
}

function niceAxisBounds(minVal: number, maxVal: number, forceZeroMin = false): {
  min: number;
  max: number;
  step: number;
  ticks: number[];
} {
  let lo = forceZeroMin ? Math.min(0, minVal) : minVal;
  let hi = maxVal;
  if (Math.abs(hi - lo) < 1e-9) {
    lo = lo - 1;
    hi = hi + 1;
  }
  const rawSpan = hi - lo;
  const rawStep = rawSpan / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;

  const niceMin = Math.floor(lo / step) * step;
  const niceMax = Math.ceil(hi / step) * step;

  const ticks: number[] = [];
  const count = Math.round((niceMax - niceMin) / step);
  for (let i = 0; i <= count; i++) {
    const val = niceMin + i * step;
    ticks.push(Math.abs(val) < 1e-12 ? 0 : Number(val.toFixed(6)));
  }

  return { min: niceMin, max: niceMax, step, ticks };
}

function formatTick(v: number, step: number): string {
  if (Math.abs(v) < 1e-9) return '0';
  if (step >= 1) return String(Math.round(v * 10) / 10);
  if (step >= 0.1) return v.toFixed(1);
  return v.toFixed(2);
}

export const IoLibraryFunctionsGraph: React.FC<IoLibraryFunctionsGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 760;
  const height = 400;
  const pad = { top: 34, right: 34, bottom: 64, left: 76 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const spec = MATH_FUNCS[summary.recordedSetup.fnId];
  const sorted = summary.sortedReadings;

  const xs = sorted.map((r) => r.primaryInput);
  const ys = sorted.map((r) => r.displayedNumericValue);

  const defaultXBounds = niceAxisBounds(0, spec.presets[spec.presets.length - 1] || 10, true);
  const defaultYBounds =
    spec.id === 'sin'
      ? niceAxisBounds(-1, 1, false)
      : spec.id === 'log'
        ? niceAxisBounds(0, 3, true)
        : niceAxisBounds(0, 10, true);

  const xBounds =
    xs.length > 0
      ? niceAxisBounds(Math.min(...xs), Math.max(...xs), spec.id !== 'log')
      : defaultXBounds;
  const yBounds =
    ys.length > 0
      ? niceAxisBounds(Math.min(...ys), Math.max(...ys), spec.id !== 'sin' && Math.min(...ys) >= 0)
      : defaultYBounds;

  const toX = (x: number) => pad.left + ((x - xBounds.min) / (xBounds.max - xBounds.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yBounds.min) / (yBounds.max - yBounds.min)) * plotH;

  // Strictly bounded smooth curve between min and max recorded input (NO extrapolation past data)
  let curvePoints = '';
  if (sorted.length >= 2) {
    const xStart = sorted[0].primaryInput;
    const xEnd = sorted[sorted.length - 1].primaryInput;
    const samples = 60;
    const coords: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const xi = xStart + ((xEnd - xStart) * i) / samples;
      const yi = evaluateMathFunction(spec.id, xi, summary.recordedSetup.secondaryB);
      if (yi !== null && Number.isFinite(yi)) {
        const clampedY = Math.max(yBounds.min, Math.min(yBounds.max, yi));
        coords.push(`${toX(xi).toFixed(1)},${toY(clampedY).toFixed(1)}`);
      }
    }
    curvePoints = coords.join(' ');
  }

  const xLabel = spec.inputUnit
    ? `${spec.inputLabel} (${spec.inputUnit})`
    : spec.inputLabel;
  const yLabel = spec.outputUnit
    ? `${spec.outputLabel} (${spec.outputUnit})`
    : spec.outputLabel;

  // Place badge in upper-left or upper-right opposite where the curve rises
  const badgeOnRight = spec.id === 'sin';
  const badgeX = badgeOnRight ? pad.left + plotW - 310 : pad.left + 14;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: {spec.outputLabel} vs {spec.inputLabel} ({spec.callName})
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {spec.formulaLabel}
          {spec.usesSecondaryB ? ` (fixed b = ${summary.recordedSetup.secondaryB})` : ''}
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="io-graph-svg"
          role="img"
          aria-label={`Input vs Output graph for C math.h function ${spec.callName}`}
        >
          {/* Grid lines */}
          {xBounds.ticks.map((t) => (
            <line
              key={`xg-${t}`}
              x1={toX(t)}
              y1={pad.top}
              x2={toX(t)}
              y2={pad.top + plotH}
              stroke="#1e293b"
              strokeWidth="1"
            />
          ))}
          {yBounds.ticks.map((t) => (
            <line
              key={`yg-${t}`}
              x1={pad.left}
              y1={toY(t)}
              x2={pad.left + plotW}
              y2={toY(t)}
              stroke="#1e293b"
              strokeWidth="1"
            />
          ))}

          {/* Zero reference line if y spans negative and positive */}
          {yBounds.min < 0 && yBounds.max > 0 && (
            <line
              x1={pad.left}
              y1={toY(0)}
              x2={pad.left + plotW}
              y2={toY(0)}
              stroke="#475569"
              strokeDasharray="4 4"
              strokeWidth="1.2"
            />
          )}

          {/* Axes */}
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* X ticks */}
          {xBounds.ticks.map((t) => (
            <text
              key={`xt-${t}`}
              x={toX(t)}
              y={pad.top + plotH + 22}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="monospace"
            >
              {formatTick(t, xBounds.step)}
            </text>
          ))}

          {/* Y ticks */}
          {yBounds.ticks.map((t) => (
            <text
              key={`yt-${t}`}
              x={pad.left - 10}
              y={toY(t) + 4}
              textAnchor="end"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="monospace"
            >
              {formatTick(t, yBounds.step)}
            </text>
          ))}

          {/* Axis labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 14}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {xLabel}
          </text>
          <text
            x={20}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
          >
            {yLabel}
          </text>

          {/* Bounded curve strictly between recorded min/max inputs */}
          {curvePoints && (
            <polyline
              points={curvePoints}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.8"
              data-testid="io-curve-line"
            />
          )}

          {/* Recorded points */}
          {sorted.map((r) => (
            <circle
              key={r.id}
              cx={toX(r.primaryInput)}
              cy={toY(r.displayedNumericValue)}
              r="5.5"
              fill="#38bdf8"
              stroke="#0f172a"
              strokeWidth="2"
            />
          ))}

          {/* Empty state */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Compile, run, and record ≥ 3 distinct inputs to plot {spec.callName}
            </text>
          )}

          {/* Summary badge */}
          {sorted.length >= 2 && (
            <g data-testid="io-summary-badge">
              <rect
                x={badgeX}
                y={pad.top + 10}
                width="296"
                height="30"
                rx="6"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={badgeX + 148}
                y={pad.top + 29}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="11.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {spec.callName} · {sorted.length} pts · Mean Err {summary.meanRoundingErrorPct.toFixed(4)}%
              </text>
            </g>
          )}
        </svg>
      </div>
    </section>
  );
};
