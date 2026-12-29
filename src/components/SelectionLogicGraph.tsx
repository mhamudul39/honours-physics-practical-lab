import React from 'react';
import {
  SELECTION_MODES,
  type SelectionReading,
  type SelectionSummary,
} from '../utils/selectionLogicFunctions';

export interface SelectionLogicGraphProps {
  readings: SelectionReading[];
  summary: SelectionSummary;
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
    lo = Math.max(0, lo - 1);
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
  if (Math.abs(v) >= 100000) return v.toExponential(1);
  if (step >= 1) return String(Math.round(v * 10) / 10);
  if (step >= 0.1) return v.toFixed(1);
  return v.toFixed(2);
}

export const SelectionLogicGraph: React.FC<SelectionLogicGraphProps> = ({ readings, summary }) => {
  const width = 760;
  const height = 400;
  const pad = { top: 34, right: 34, bottom: 64, left: 78 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const spec = SELECTION_MODES[summary.recordedSetup.modeId];
  const sorted = summary.sortedReadings;

  const xs = sorted.map((r) => r.primaryInput);
  const ys = sorted.map((r) => r.returnValue);

  const defaultXBounds =
    spec.id === 'grade'
      ? niceAxisBounds(0, 100, true)
      : spec.id === 'max3'
        ? niceAxisBounds(0, 80, true)
        : niceAxisBounds(0, 6, true);

  const defaultYBounds =
    spec.id === 'grade'
      ? niceAxisBounds(0, 4, true)
      : spec.id === 'max3'
        ? niceAxisBounds(0, 80, true)
        : niceAxisBounds(0, 720, true);

  const xBounds =
    xs.length > 0
      ? niceAxisBounds(Math.min(...xs), Math.max(...xs), Math.min(...xs) >= 0)
      : defaultXBounds;
  const yBounds =
    ys.length > 0
      ? niceAxisBounds(Math.min(...ys), Math.max(...ys), Math.min(...ys) >= 0)
      : defaultYBounds;

  const toX = (x: number) => pad.left + ((x - xBounds.min) / (xBounds.max - xBounds.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yBounds.min) / (yBounds.max - yBounds.min)) * plotH;

  // Strictly bounded polyline connecting recorded cases only (NO extrapolation past recorded data)
  const polyPoints =
    sorted.length >= 2
      ? sorted.map((r) => `${toX(r.primaryInput).toFixed(1)},${toY(r.returnValue).toFixed(1)}`).join(' ')
      : '';

  const xLabel = `${spec.inputLabel} (${spec.inputSymbol})`;
  const yLabel =
    spec.outputUnit && !spec.outputLabel.includes(spec.outputUnit)
      ? `${spec.outputLabel} (${spec.outputUnit})`
      : spec.outputLabel;

  // Place badge in upper-left where increasing curves leave open space
  const badgeX = pad.left + 14;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: Input vs Output Cases ({spec.functionName})
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {spec.formulaLabel}
          {spec.usesBC
            ? ` (b = ${summary.recordedSetup.paramB}, c = ${summary.recordedSetup.paramC})`
            : ''}
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="sl-graph-svg"
          role="img"
          aria-label={`Input vs Output graph for C function ${spec.functionName}`}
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

          {/* Bounded connecting line strictly between recorded points */}
          {polyPoints && (
            <polyline
              points={polyPoints}
              fill="none"
              stroke={spec.accentHex}
              strokeWidth="2.6"
              data-testid="sl-curve-line"
            />
          )}

          {/* Recorded data points */}
          {sorted.map((r) => (
            <circle
              key={r.id}
              cx={toX(r.primaryInput)}
              cy={toY(r.returnValue)}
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
              Compile, run, and record ≥ 3 distinct test cases to plot {spec.functionName}
            </text>
          )}

          {/* Summary badge */}
          {sorted.length >= 2 && (
            <g data-testid="sl-summary-badge">
              <rect
                x={badgeX}
                y={pad.top + 10}
                width="312"
                height="30"
                rx="6"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={badgeX + 156}
                y={pad.top + 29}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="11.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {spec.functionName} · {sorted.length} cases · {summary.distinctBranches} branch(es)
              </text>
            </g>
          )}
        </svg>
      </div>
    </section>
  );
};
