import React from 'react';
import type { LoopsAspReading, LoopsAspSummary } from '../utils/loopsArrayStringPointer';

export interface LoopsArrayStringPointerGraphProps {
  readings: LoopsAspReading[];
  summary: LoopsAspSummary;
}

function niceYBounds(values: number[]): {
  min: number;
  max: number;
  step: number;
  ticks: number[];
} {
  let lo = Math.min(0, ...values);
  let hi = Math.max(0, ...values);
  if (Math.abs(hi - lo) < 1e-9) {
    hi = 10;
  }
  // Add small headroom so top bar value labels never collide with top border
  const paddedHi = hi > 0 ? hi * 1.15 : hi;
  const paddedLo = lo < 0 ? lo * 1.15 : lo;
  const rawSpan = paddedHi - paddedLo;
  const rawStep = rawSpan / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;

  const niceMin = lo >= 0 ? 0 : Math.floor(paddedLo / step) * step;
  const niceMax = Math.ceil(paddedHi / step) * step;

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
  return v.toFixed(1);
}

export const LoopsArrayStringPointerGraph: React.FC<LoopsArrayStringPointerGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 780;
  const height = 414;
  const pad = { top: 48, right: 80, bottom: 68, left: 88 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const activeRow = summary.latestReading;
  const values = activeRow ? activeRow.values : [];
  const yBounds = values.length > 0 ? niceYBounds(values) : niceYBounds([0, 50]);

  const toY = (y: number) =>
    pad.top + plotH - ((y - yBounds.min) / (yBounds.max - yBounds.min)) * plotH;
  const zeroY = toY(0);

  const count = values.length;
  const slotW = count > 0 ? plotW / count : plotW;
  const barW = Math.min(68, Math.max(24, slotW * 0.56));

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: Array Index vs Element Value (Bar Chart)
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {activeRow
            ? `Latest recorded run (${activeRow.loopType} loop) · Avg = ${activeRow.average.toFixed(2)} · Max = ${activeRow.maxValue} · *(p+${activeRow.ptrIndex}) = ${activeRow.ptrDerefValue}`
            : 'Sum, Average, Max & Pointer Highlight'}
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="lasp-graph-svg"
          role="img"
          aria-label="Array index versus element value bar chart showing maximum element, pointer-selected element, and average reference line"
        >
          {/* Horizontal grid lines */}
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
            y1={zeroY}
            x2={pad.left + plotW}
            y2={zeroY}
            stroke="#64748b"
            strokeWidth="1.6"
          />
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.6"
          />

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

          {/* Bars */}
          {activeRow &&
            values.map((val, idx) => {
              const cx = pad.left + (idx + 0.5) * slotW;
              const x = cx - barW / 2;
              const yVal = toY(val);
              const barTop = Math.min(yVal, zeroY);
              const barH = Math.max(2, Math.abs(zeroY - yVal));
              const isMax = idx === activeRow.maxIndex;
              const isPtr = idx === activeRow.ptrIndex;

              const fill = isPtr ? '#38bdf8' : isMax ? '#10b981' : '#6366f1';
              const stroke = isPtr ? '#e0f2fe' : isMax ? '#a7f3d0' : '#a5b4fc';

              return (
                <g key={`bar-${idx}`}>
                  <rect
                    x={x}
                    y={barTop}
                    width={barW}
                    height={barH}
                    rx="4"
                    fill={fill}
                    fillOpacity="0.88"
                    stroke={stroke}
                    strokeWidth={isPtr || isMax ? '2.2' : '1.2'}
                    data-testid={`lasp-bar-${idx}`}
                  />
                  {/* Value label */}
                  <text
                    x={cx}
                    y={val >= 0 ? barTop - 8 : barTop + barH + 15}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {val}
                  </text>
                  {/* X index tick */}
                  <text
                    x={cx}
                    y={pad.top + plotH + 22}
                    textAnchor="middle"
                    fill={isPtr ? '#38bdf8' : '#cbd5e1'}
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight={isPtr ? '700' : '400'}
                  >
                    [{idx}]
                  </text>
                </g>
              );
            })}

          {/* Average dashed reference line with right-margin label outside plot area */}
          {activeRow && (
            <g data-testid="lasp-avg-line">
              <line
                x1={pad.left}
                y1={toY(activeRow.average)}
                x2={pad.left + plotW}
                y2={toY(activeRow.average)}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text
                x={pad.left + plotW + 8}
                y={toY(activeRow.average) + 4}
                textAnchor="start"
                fill="#fde68a"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                x̄={activeRow.average.toFixed(1)}
              </text>
            </g>
          )}

          {/* Legend strip in top header area (never collides with bars) */}
          {activeRow && (
            <g data-testid="lasp-legend">
              <rect x={pad.left} y="10" width="12" height="12" rx="2" fill="#38bdf8" />
              <text x={pad.left + 18} y="20" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
                Pointer *(p+{activeRow.ptrIndex})
              </text>
              <rect x={pad.left + 158} y="10" width="12" height="12" rx="2" fill="#10b981" />
              <text x={pad.left + 176} y="20" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
                Max (arr[{activeRow.maxIndex}])
              </text>
              <line
                x1={pad.left + 296}
                y1="16"
                x2={pad.left + 322}
                y2="16"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <text x={pad.left + 328} y="20" fill="#fde68a" fontSize="11" fontFamily="monospace">
                Mean ({activeRow.average.toFixed(2)})
              </text>
            </g>
          )}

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
            Array Index (i)
          </text>
          <text
            x={26}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 26 ${pad.top + plotH / 2})`}
          >
            Element Value arr[i]
          </text>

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
              Compile, execute, and record ≥ 3 distinct runs to plot Array Index vs Value
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
