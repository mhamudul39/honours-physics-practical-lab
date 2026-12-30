import React from 'react';
import {
  COMB_CIRCUITS,
  type CombReading,
  type CombSummary,
} from '../utils/combinationalLogic';

export interface CombinationalLogicGraphProps {
  readings: CombReading[];
  summary: CombSummary;
}

export const CombinationalLogicGraph: React.FC<CombinationalLogicGraphProps> = ({
  readings,
  summary,
}) => {
  const spec = COMB_CIRCUITS[summary.recordedSetup.circuit];
  const totalRows = spec.totalCanonicalRows;

  if (readings.length === 0) {
    return (
      <section
        id="graph"
        className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Truth Table Rows Completed Progress
          </h2>
          <span className="text-xs font-mono text-slate-400">
            0 / {totalRows} canonical rows verified
          </span>
        </div>
        <div className="rounded-lg border border-dashed border-slate-700/80 bg-[#080d18] p-8 text-center">
          <p className="text-sm text-slate-400">
            Switch +5.0 V Power ON, set input switches, and record distinct truth-table rows to
            plot cumulative verification progress across the {spec.shortName} truth table.
          </p>
        </div>
      </section>
    );
  }

  // Build strictly monotonic cumulative unique canonical rows covered per recorded trial (1..N)
  const seen = new Set<number>();
  const points = readings.map((r, idx) => {
    if (r.canonicalRowIndex >= 0 && r.canonicalRowIndex < totalRows) {
      seen.add(r.canonicalRowIndex);
    }
    return {
      trial: idx + 1,
      covered: seen.size,
      rowIdx: r.canonicalRowIndex,
      label: r.inputLabel,
    };
  });

  const n = points.length;
  const svgW = 720;
  const svgH = 342;
  const padL = 74;
  const padR = 58;
  const padT = 42;
  const padB = 62;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  // Auto-scaled X-axis strictly bounded to recorded trials [1, max(n, 2)] without extrapolation
  const xMin = 1;
  const xMax = Math.max(n, 2);
  const toX = (trial: number) =>
    n === 1 ? padL + plotW / 2 : padL + ((trial - xMin) / (xMax - xMin)) * plotW;

  // Y-axis strictly 0..totalRows with evenly spaced non-crowded integer ticks
  const toY = (val: number) => padT + plotH - (val / totalRows) * plotH;

  const yStep = totalRows <= 8 ? 1 : 2;
  const yTicks: number[] = [];
  for (let i = 0; i <= totalRows; i += yStep) {
    yTicks.push(i);
  }
  if (yTicks[yTicks.length - 1] !== totalRows) yTicks.push(totalRows);

  const xTicks = Array.from({ length: n }, (_, i) => i + 1);
  const xTickFontSize = n > 10 ? 10 : 11.5;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.trial).toFixed(1)} ${toY(p.covered).toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${toX(points[points.length - 1].trial).toFixed(1)} ${toY(0).toFixed(
          1
        )} L ${toX(points[0].trial).toFixed(1)} ${toY(0).toFixed(1)} Z`
      : '';

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Truth Table Rows Completed Progress
          </h2>
          <p className="text-xs text-slate-400">
            Cumulative verified canonical truth-table rows vs recorded trial number (no extrapolation past data)
          </p>
        </div>
        <span className="text-xs font-mono text-emerald-300">
          {spec.shortName} · {summary.uniqueCanonicalCovered}/{totalRows} Rows ({summary.coveragePct.toFixed(1)}%)
        </span>
      </div>

      <div className="rounded-lg border border-slate-800/90 bg-[#080d18] p-2 sm:p-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[680px] mx-auto h-auto block select-none"
          role="img"
          aria-label={`Truth table completion progress graph for ${spec.shortName}: ${summary.uniqueCanonicalCovered} of ${totalRows} rows verified across ${n} trials`}
          data-testid="comb-live-graph-svg"
        >
          {/* Horizontal grid lines + every integer Y tick labelled */}
          {yTicks.map((yt) => {
            const y = toY(yt);
            const isFull = yt === totalRows;
            return (
              <g key={`yt-${yt}`}>
                <line
                  x1={padL}
                  y1={y}
                  x2={padL + plotW}
                  y2={y}
                  stroke={isFull ? '#059669' : '#1e293b'}
                  strokeWidth={isFull ? '1.3' : '1'}
                  strokeDasharray={isFull ? '5 4' : undefined}
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill={isFull ? '#34d399' : '#94a3b8'}
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight={isFull ? '700' : '400'}
                >
                  {yt}
                </text>
              </g>
            );
          })}

          {/* Right-margin completion reference labels (0%, 50%, 100%) */}
          {[0, totalRows / 2, totalRows].map((yt) => (
            <text
              key={`pct-${yt}`}
              x={padL + plotW + 8}
              y={toY(yt) + 4}
              textAnchor="start"
              fill={yt === totalRows ? '#34d399' : '#64748b'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight={yt === totalRows ? '700' : '400'}
            >
              {Math.round((yt / totalRows) * 100)}%
            </text>
          ))}

          {/* Vertical grid lines + every recorded X trial tick labelled (no skipped ticks) */}
          {xTicks.map((xt) => {
            const x = toX(xt);
            return (
              <g key={`xt-${xt}`}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke="#162235"
                  strokeWidth="1"
                />
                <line
                  x1={x}
                  y1={padT + plotH}
                  x2={x}
                  y2={padT + plotH + 5}
                  stroke="#64748b"
                  strokeWidth="1.4"
                />
                <text
                  x={x}
                  y={padT + plotH + 22}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize={xTickFontSize}
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  #{xt}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />
          <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />

          {/* Area fill & Progress Line strictly bounded to [1, N] */}
          {areaPath && <path d={areaPath} fill="#10b981" fillOpacity="0.12" />}
          {points.length > 1 && (
            <path d={linePath} fill="none" stroke="#10b981" strokeWidth="2.8" strokeLinejoin="round" />
          )}

          {/* Data Nodes inside axes with collision-free labels */}
          {points.map((p, idx) => {
            const cx = toX(p.trial);
            const cy = toY(p.covered);
            const compact = n > 8;
            const showLabel = !compact || idx === 0 || idx === n - 1 || idx % 2 === 0;
            const lbl = compact && idx !== n - 1 ? String(p.covered) : `${p.covered}/${totalRows}`;
            const labelY = Math.max(padT - 10, cy - 13);
            const pillW = Math.max(20, lbl.length * 6.5 + 8);
            return (
              <g key={`pt-${p.trial}`}>
                <circle cx={cx} cy={cy} r="5" fill="#080d18" stroke="#34d399" strokeWidth="2.4" />
                {showLabel && (
                  <>
                    <rect
                      x={cx - pillW / 2}
                      y={labelY - 10.5}
                      width={pillW}
                      height={14}
                      rx="3"
                      fill="#080d18"
                      fillOpacity="0.9"
                    />
                    <text
                      x={cx}
                      y={labelY}
                      textAnchor="middle"
                      fill="#a7f3d0"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {lbl}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y={svgH - 12}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Recorded Reading Trial (#1 to #{n})
          </text>
          <text
            x={20}
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 20 ${padT + plotH / 2})`}
          >
            Verified Rows (0–{totalRows})
          </text>
        </svg>
      </div>

      {/* Compact Canonical Truth-Table Coverage Matrix */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-slate-300 font-semibold">
            {spec.shortName} Truth-Table Row Checklist ({summary.uniqueCanonicalCovered}/{totalRows} Verified):
          </span>
          <span className="text-cyan-300">
            Logical Error: {summary.meanPercentError.toFixed(2)}%
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {spec.canonicalRowLabels.map((lbl, idx) => {
            const done = seen.has(idx);
            return (
              <div
                key={`cov-${lbl}`}
                className={`rounded-lg border px-2 py-1.5 text-center font-mono text-[11px] ${
                  done
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200 font-bold'
                    : 'bg-[#080e1c] border-slate-800 text-slate-500'
                }`}
              >
                <div>{lbl}</div>
                <div className="text-[10px] opacity-85">{done ? 'Verified ✓' : 'Pending'}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
