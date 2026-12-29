import React from 'react';
import type { TextFileReading, TextFileSummary } from '../utils/textFileHandling';

export interface TextFileHandlingGraphProps {
  readings: TextFileReading[];
  summary: TextFileSummary;
}

function niceYBounds(maxVal: number): {
  min: number;
  max: number;
  step: number;
  ticks: number[];
} {
  const hi = Math.max(5, Math.ceil(maxVal * 1.15));
  const rawStep = hi / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = Math.max(1, niceNorm * mag);
  const niceMax = Math.ceil(hi / step) * step;

  const ticks: number[] = [];
  const count = Math.round(niceMax / step);
  for (let i = 0; i <= count; i++) {
    ticks.push(Math.round(i * step));
  }
  return { min: 0, max: niceMax, step, ticks };
}

export const TextFileHandlingGraph: React.FC<TextFileHandlingGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 760;
  const height = 406;
  const pad = { top: 44, right: 38, bottom: 70, left: 72 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxMetric =
    readings.length > 0
      ? Math.max(...readings.map((r) => Math.max(r.wordCount, r.linesReadBack)))
      : 20;
  const yBounds = niceYBounds(maxMetric);

  const count = readings.length;
  const xTicks = count > 0 ? readings.map((_, idx) => idx + 1) : [1, 2, 3];
  const minX = 1;
  const maxX = Math.max(3, count);

  const insetX = 44;
  const usableW = Math.max(80, plotW - insetX * 2);
  const toX = (stepIdx: number) => {
    if (maxX === minX) return pad.left + plotW / 2;
    return pad.left + insetX + ((stepIdx - minX) / (maxX - minX)) * usableW;
  };
  const toY = (val: number) =>
    pad.top + plotH - ((val - yBounds.min) / (yBounds.max - yBounds.min)) * plotH;

  // Strictly bounded between recorded Step 1 and Step N (zero extrapolation!)
  const wordPolyline =
    count >= 2
      ? readings
          .map((r, i) => `${toX(i + 1).toFixed(1)},${toY(r.wordCount).toFixed(1)}`)
          .join(' ')
      : '';
  const linePolyline =
    count >= 2
      ? readings
          .map((r, i) => `${toX(i + 1).toFixed(1)},${toY(r.linesReadBack).toFixed(1)}`)
          .join(' ')
      : '';

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: File Operation Steps Progress ({summary.recordedSetup.targetFile})
        </h2>
        <span className="text-xs font-mono text-slate-400">
          Cumulative Words &amp; Lines across Write / Append / Read Steps
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="tfh-graph-svg"
          role="img"
          aria-label="File operation steps progress chart plotting cumulative word count and line count per fopen operation"
        >
          {/* Grid lines */}
          {xTicks.map((t) => (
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

          {/* Y ticks (zero skipped ticks) */}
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
              {t}
            </text>
          ))}

          {/* X ticks (Step # + mode label underneath) */}
          {xTicks.map((t) => {
            const row = readings[t - 1];
            return (
              <g key={`xt-${t}`}>
                <text
                  x={toX(t)}
                  y={pad.top + plotH + 20}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontFamily="monospace"
                >
                  Step {t}
                </text>
                {row && (
                  <text
                    x={toX(t)}
                    y={pad.top + plotH + 35}
                    textAnchor="middle"
                    fill={
                      row.mode === 'w' ? '#38bdf8' : row.mode === 'a' ? '#fbbf24' : '#34d399'
                    }
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    &quot;{row.mode}&quot;
                  </text>
                )}
              </g>
            );
          })}

          {/* Bounded polylines strictly between Step 1 and Step N */}
          {wordPolyline && (
            <polyline
              points={wordPolyline}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.8"
              data-testid="tfh-words-line"
            />
          )}
          {linePolyline && (
            <polyline
              points={linePolyline}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.6"
              strokeDasharray="6 3"
              data-testid="tfh-lines-line"
            />
          )}

          {/* Data points */}
          {readings.map((r, idx) => {
            const cx = toX(idx + 1);
            const wy = toY(r.wordCount);
            const ly = toY(r.linesReadBack);
            const wLabel = `${r.wordCount}W`;
            const lLabel = `${r.linesReadBack}L`;
            const wLabelY = Math.max(pad.top + 13, wy - 10);
            const lLabelY = Math.abs(ly - wy) > 26 ? ly - 10 : Math.min(pad.top + plotH - 5, ly + 17);
            return (
              <g key={r.id}>
                <circle
                  cx={cx}
                  cy={wy}
                  r="5.5"
                  fill="#38bdf8"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <rect
                  x={cx - 17}
                  y={wLabelY - 11}
                  width={34}
                  height={14}
                  rx="3"
                  fill="#0b1120"
                  fillOpacity="0.92"
                />
                <text
                  x={cx}
                  y={wLabelY}
                  textAnchor="middle"
                  fill="#bae6fd"
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {wLabel}
                </text>
                <circle
                  cx={cx}
                  cy={ly}
                  r="5"
                  fill="#10b981"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <rect
                  x={cx - 15}
                  y={lLabelY - 10.5}
                  width={30}
                  height={13.5}
                  rx="3"
                  fill="#0b1120"
                  fillOpacity="0.92"
                />
                <text
                  x={cx}
                  y={lLabelY}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {lLabel}
                </text>
              </g>
            );
          })}

          {/* Top legend outside plot area */}
          {readings.length > 0 && (
            <g data-testid="tfh-legend">
              <circle cx={pad.left + 6} cy="16" r="5" fill="#38bdf8" />
              <text x={pad.left + 18} y="20" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
                Cumulative Words (W)
              </text>
              <circle cx={pad.left + 190} cy="16" r="5" fill="#10b981" />
              <text x={pad.left + 202} y="20" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
                Cumulative Lines (L)
              </text>
              <text
                x={pad.left + plotW}
                y="20"
                textAnchor="end"
                fill="#fde68a"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                Modes: {summary.modesVerified.map((m) => `"${m}"`).join(', ') || '—'}
              </text>
            </g>
          )}

          {/* Axis labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            File Operation Step (# &amp; fopen Mode)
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
            Word &amp; Line Count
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
              Run Write (&quot;w&quot;), Append (&quot;a&quot;), and Read (&quot;r&quot;) and record ≥ 3 steps to plot progress
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
