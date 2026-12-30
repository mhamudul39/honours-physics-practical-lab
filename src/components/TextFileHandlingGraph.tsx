import React from 'react';
import type { TextFileReading, TextFileSummary } from '../utils/textFileHandling';

export interface TextFileHandlingGraphProps {
  readings: TextFileReading[];
  summary: TextFileSummary;
}

function niceYBounds(maxVal: number, minCeiling: number): {
  min: number;
  max: number;
  step: number;
  ticks: number[];
} {
  const hi = Math.max(minCeiling, Math.ceil(maxVal * 1.18));
  const rawStep = hi / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(0.1, rawStep))));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = Math.max(1, Math.round(niceNorm * mag));
  const niceMax = Math.ceil(hi / step) * step;

  const ticks: number[] = [];
  const count = Math.round(niceMax / step);
  for (let i = 0; i <= count; i++) {
    ticks.push(Math.round(i * step));
  }
  return { min: 0, max: niceMax, step, ticks };
}

interface MetricChartProps {
  title: string;
  yLabel: string;
  unitSuffix: string;
  color: string;
  labelColor: string;
  testId: string;
  minCeiling: number;
  readings: TextFileReading[];
  getValue: (r: TextFileReading) => number;
}

const MetricSubChart: React.FC<MetricChartProps> = ({
  title,
  yLabel,
  unitSuffix,
  color,
  labelColor,
  testId,
  minCeiling,
  readings,
  getValue,
}) => {
  const width = 340;
  const height = 264;
  const pad = { top: 34, right: 20, bottom: 56, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = readings.map(getValue);
  const maxMetric = values.length > 0 ? Math.max(...values) : minCeiling;
  const yBounds = niceYBounds(maxMetric, minCeiling);

  const count = readings.length;
  const xTicks = count > 0 ? readings.map((_, idx) => idx + 1) : [1, 2, 3];
  const minX = 1;
  const maxX = Math.max(3, count);

  const insetX = 24;
  const usableW = Math.max(60, plotW - insetX * 2);
  const toX = (stepIdx: number) => {
    if (maxX === minX) return pad.left + plotW / 2;
    return pad.left + insetX + ((stepIdx - minX) / (maxX - minX)) * usableW;
  };
  const toY = (val: number) =>
    pad.top + plotH - ((val - yBounds.min) / Math.max(1, yBounds.max - yBounds.min)) * plotH;

  const polyline =
    count >= 2
      ? readings.map((r, i) => `${toX(i + 1).toFixed(1)},${toY(getValue(r)).toFixed(1)}`).join(' ')
      : '';

  return (
    <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-1 text-xs font-mono">
        <span className="font-bold" style={{ color }}>
          {title}
        </span>
        <span className="text-slate-400">
          {count > 0 ? `Latest: ${getValue(readings[count - 1])}` : 'Scale: 0+'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        data-testid={testId}
        role="img"
        aria-label={`${title} versus file operation step chart`}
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

        {/* Y ticks starting at 0 */}
        {yBounds.ticks.map((t) => (
          <text
            key={`yt-${t}`}
            x={pad.left - 8}
            y={toY(t) + 3.5}
            textAnchor="end"
            fill="#cbd5e1"
            fontSize="10.5"
            fontFamily="monospace"
          >
            {t}
          </text>
        ))}

        {/* X ticks */}
        {xTicks.map((t) => {
          const row = readings[t - 1];
          return (
            <g key={`xt-${t}`}>
              <text
                x={toX(t)}
                y={pad.top + plotH + 17}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="10.5"
                fontFamily="monospace"
              >
                #{t}
              </text>
              {row && (
                <text
                  x={toX(t)}
                  y={pad.top + plotH + 31}
                  textAnchor="middle"
                  fill={row.mode === 'w' ? '#38bdf8' : row.mode === 'a' ? '#fbbf24' : '#34d399'}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  &quot;{row.mode}&quot;
                </text>
              )}
            </g>
          );
        })}

        {/* Bounded polyline strictly between Step 1 and Step N */}
        {polyline && (
          <polyline
            points={polyline}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}

        {/* Data points with crisp non-overlapping labels */}
        {readings.map((r, idx) => {
          const val = getValue(r);
          const cx = toX(idx + 1);
          const cy = toY(val);
          const labelY = Math.max(pad.top + 12, cy - 10);
          const labelText = `${val}${unitSuffix}`;
          const pillW = Math.max(26, labelText.length * 6.5 + 8);
          return (
            <g key={r.id}>
              <circle cx={cx} cy={cy} r="4.8" fill={color} stroke="#0f172a" strokeWidth="1.8" />
              <rect
                x={cx - pillW / 2}
                y={labelY - 10}
                width={pillW}
                height={13}
                rx="3"
                fill="#0b1120"
                fillOpacity="0.92"
              />
              <text
                x={cx}
                y={labelY}
                textAnchor="middle"
                fill={labelColor}
                fontSize="9.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                {labelText}
              </text>
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={pad.left + plotW / 2}
          y={height - 8}
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          Operation Step (# &amp; Mode)
        </text>
        <text
          x={16}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
          transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
        >
          {yLabel}
        </text>

        {readings.length === 0 && (
          <text
            x={pad.left + plotW / 2}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#64748b"
            fontSize="10.5"
            fontFamily="monospace"
          >
            Record steps to plot
          </text>
        )}
      </svg>
    </div>
  );
};

export const TextFileHandlingGraph: React.FC<TextFileHandlingGraphProps> = ({
  readings,
  summary,
}) => {
  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graphs: File Operation Steps Progress ({summary.recordedSetup.targetFile})
        </h2>
        <span className="text-xs font-mono text-slate-400">
          Separate Auto-Scaled Graphs for Lines (L), Words (W), and Characters (C)
          {summary.modesVerified.length > 0
            ? ` · Modes: ${summary.modesVerified.map((m) => `"${m}"`).join(', ')}`
            : ''}
        </span>
      </div>

      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
        data-testid="tfh-graph-svg"
      >
        <MetricSubChart
          title="1. Cumulative Lines (L)"
          yLabel="Line Count (L)"
          unitSuffix="L"
          color="#10b981"
          labelColor="#6ee7b7"
          testId="tfh-lines-graph"
          minCeiling={4}
          readings={readings}
          getValue={(r) => r.linesReadBack}
        />
        <MetricSubChart
          title="2. Cumulative Words (W)"
          yLabel="Word Count (W)"
          unitSuffix="W"
          color="#38bdf8"
          labelColor="#bae6fd"
          testId="tfh-words-graph"
          minCeiling={12}
          readings={readings}
          getValue={(r) => r.wordCount}
        />
        <MetricSubChart
          title="3. Cumulative Characters (C)"
          yLabel="Character Count (C)"
          unitSuffix="C"
          color="#c084fc"
          labelColor="#e9d5ff"
          testId="tfh-chars-graph"
          minCeiling={40}
          readings={readings}
          getValue={(r) => r.charCount}
        />
      </div>
    </section>
  );
};
