import React from 'react';
import {
  PrintGraphConfig,
  computeAxisBounds,
  formatAxisTickLabels,
  mapValueToCoord,
} from '../utils/printGraphMath';

interface PrintReportGraphProps {
  graph: PrintGraphConfig;
}

const DEFAULT_COLORS = ['#0f172a', '#0369a1', '#b45309', '#15803d'];

/**
 * Pure-SVG scientific plot dedicated to printable lab reports.
 * Renders deterministically with explicit viewBox dimensions (zero ResizeObserver
 * or ResponsiveContainer dependency) so graphs never disappear in @media print or PDF.
 */
export const PrintReportGraph: React.FC<PrintReportGraphProps> = ({ graph }) => {
  const width = 680;
  const height = 280;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 46;
  const yLabelFontSize =
    graph.yLabel.length > 36 ? 9.5 : graph.yLabel.length > 26 ? 10.5 : 11;

  const allPoints = graph.series.flatMap((s) =>
    s.points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
  );
  const hasData = allPoints.length > 0;

  const xBounds = computeAxisBounds(
    allPoints.map((p) => p.x),
    graph.xDomain,
    6
  );
  const yBounds = computeAxisBounds(
    allPoints.map((p) => p.y),
    graph.yDomain,
    5
  );

  const xTickLabels = formatAxisTickLabels(xBounds.ticks);
  const yTickLabels = formatAxisTickLabels(yBounds.ticks);
  const maxYTickChars = Math.max(3, ...yTickLabels.map((l) => l.length));
  const padLeft = Math.max(72, Math.ceil(34 + maxYTickChars * 6.8));

  const plotLeft = padLeft;
  const plotRight = width - padRight;
  const plotTop = padTop;
  const plotBottom = height - padBottom;

  const toX = (val: number) => mapValueToCoord(val, xBounds.min, xBounds.max, plotLeft, plotRight);
  const toY = (val: number) => mapValueToCoord(val, yBounds.min, yBounds.max, plotBottom, plotTop);

  return (
    <div
      data-testid="print-report-graph"
      className="print-keep-together border border-slate-400 rounded bg-white p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className="text-xs font-semibold text-slate-900">{graph.title}</div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-800">
          {graph.series
            .filter((s) => s.points.length > 0 || graph.series.length === 1)
            .map((s, idx) => {
              const stroke = s.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
              return (
                <span key={s.name} className="inline-flex items-center gap-1.5">
                  <svg width="18" height="10" aria-hidden="true">
                    {s.kind === 'scatter' ? (
                      <circle cx="9" cy="5" r="3.5" fill={stroke} />
                    ) : (
                      <line
                        x1="1"
                        y1="5"
                        x2="17"
                        y2="5"
                        stroke={stroke}
                        strokeWidth="2"
                        strokeDasharray={s.kind === 'dashed' ? '4 2.5' : undefined}
                      />
                    )}
                  </svg>
                  <span>{s.name}</span>
                </span>
              );
            })}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={graph.title}
        className="block w-full h-auto bg-white"
      >
        {/* Plot frame */}
        <rect
          x={plotLeft}
          y={plotTop}
          width={plotRight - plotLeft}
          height={plotBottom - plotTop}
          fill="#ffffff"
          stroke="#94a3b8"
          strokeWidth="1"
        />

        {/* Vertical gridlines & X ticks */}
        {xBounds.ticks.map((tick, idx) => {
          const x = toX(tick);
          return (
            <g key={`x-${tick}-${idx}`}>
              <line
                x1={x}
                y1={plotTop}
                x2={x}
                y2={plotBottom}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <line
                x1={x}
                y1={plotBottom}
                x2={x}
                y2={plotBottom + 5}
                stroke="#0f172a"
                strokeWidth="1"
              />
              <text
                x={x}
                y={plotBottom + 17}
                textAnchor="middle"
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#0f172a"
              >
                {xTickLabels[idx]}
              </text>
            </g>
          );
        })}

        {/* Horizontal gridlines & Y ticks */}
        {yBounds.ticks.map((tick, idx) => {
          const y = toY(tick);
          return (
            <g key={`y-${tick}-${idx}`}>
              <line
                x1={plotLeft}
                y1={y}
                x2={plotRight}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <line
                x1={plotLeft - 5}
                y1={y}
                x2={plotLeft}
                y2={y}
                stroke="#0f172a"
                strokeWidth="1"
              />
              <text
                x={plotLeft - 9}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#0f172a"
              >
                {yTickLabels[idx]}
              </text>
            </g>
          );
        })}

        {/* Crisp main axes */}
        <line
          x1={plotLeft}
          y1={plotBottom}
          x2={plotRight}
          y2={plotBottom}
          stroke="#0f172a"
          strokeWidth="1.5"
        />
        <line
          x1={plotLeft}
          y1={plotTop}
          x2={plotLeft}
          y2={plotBottom}
          stroke="#0f172a"
          strokeWidth="1.5"
        />

        {/* Axis labels */}
        <text
          x={(plotLeft + plotRight) / 2}
          y={height - 8}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#0f172a"
        >
          {graph.xLabel}
        </text>
        <text
          x={17}
          y={(plotTop + plotBottom) / 2}
          textAnchor="middle"
          fontSize={yLabelFontSize}
          fontWeight="600"
          fill="#0f172a"
          transform={`rotate(-90 17 ${(plotTop + plotBottom) / 2})`}
        >
          {graph.yLabel}
        </text>

        {/* Series data */}
        {hasData ? (
          graph.series.map((s, sIdx) => {
            const color = s.color ?? DEFAULT_COLORS[sIdx % DEFAULT_COLORS.length];
            const valid = s.points
              .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
              .sort((a, b) => a.x - b.x);
            if (valid.length === 0) return null;

            const pathD = valid
              .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
              .join(' ');

            return (
              <g key={s.name}>
                {(s.kind === 'line' || s.kind === 'dashed') && valid.length >= 2 && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeWidth={s.kind === 'dashed' ? '1.8' : '2.2'}
                    strokeDasharray={s.kind === 'dashed' ? '6 4' : undefined}
                  />
                )}
                {s.kind !== 'dashed' &&
                  valid.map((p, pIdx) => {
                    const cx = toX(p.x);
                    const cy = toY(p.y);
                    return sIdx % 2 === 1 ? (
                      <rect
                        key={pIdx}
                        x={cx - 3.5}
                        y={cy - 3.5}
                        width="7"
                        height="7"
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="1"
                        transform={`rotate(45 ${cx} ${cy})`}
                      />
                    ) : (
                      <circle
                        key={pIdx}
                        cx={cx}
                        cy={cy}
                        r="4"
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    );
                  })}
              </g>
            );
          })
        ) : (
          <text
            x={(plotLeft + plotRight) / 2}
            y={(plotTop + plotBottom) / 2}
            textAnchor="middle"
            fontSize="12"
            fill="#475569"
          >
            {graph.emptyNote ?? 'No readings recorded yet — add readings to plot the graph here.'}
          </text>
        )}
      </svg>
    </div>
  );
};
