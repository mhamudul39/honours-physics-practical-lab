import React from 'react';
import {
  STRUCT_SORT_MODES,
  type CStructSummary,
  type StudentStructReading,
} from '../utils/cStructure';

export interface CStructureGraphProps {
  readings: StudentStructReading[];
  summary: CStructSummary;
}

export const CStructureGraph: React.FC<CStructureGraphProps> = ({ readings, summary }) => {
  const width = 760;
  const height = 406;
  const pad = { top: 44, right: 78, bottom: 68, left: 72 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const sorted = summary.sortedReadings;
  const yTicks = [0, 20, 40, 60, 80, 100];
  const toY = (v: number) => pad.top + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

  const count = sorted.length;
  const slotW = count > 0 ? plotW / count : plotW;
  const barW = Math.min(72, Math.max(28, slotW * 0.54));

  const sortSpec = STRUCT_SORT_MODES[summary.recordedSetup.sortMode];

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Graph: Student vs Average Marks (Bar Chart)
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {sorted.length > 0
            ? `${sortSpec.title} · Class Mean = ${summary.classAverage.toFixed(2)}`
            : 'Sorted Array of struct Student Averages'}
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="cs-graph-svg"
          role="img"
          aria-label="Student versus average marks bar chart ordered by recorded structure sorting rule"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((t) => (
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

          {/* Y ticks (0..100 step 20, zero skipped ticks) */}
          {yTicks.map((t) => (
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

          {/* Bars & X axis student labels */}
          {sorted.map((stu, idx) => {
            const cx = pad.left + (idx + 0.5) * slotW;
            const x = cx - barW / 2;
            const yTop = toY(stu.average);
            const barH = Math.max(2, pad.top + plotH - yTop);
            const isTop = summary.topStudent?.id === stu.id;

            const fill = isTop ? '#10b981' : stu.average >= 60 ? '#38bdf8' : '#6366f1';
            const stroke = isTop ? '#a7f3d0' : stu.average >= 60 ? '#bae6fd' : '#c7d2fe';

            return (
              <g key={stu.id}>
                <rect
                  x={x}
                  y={yTop}
                  width={barW}
                  height={barH}
                  rx="4"
                  fill={fill}
                  fillOpacity="0.88"
                  stroke={stroke}
                  strokeWidth={isTop ? '2.2' : '1.2'}
                  data-testid={`cs-bar-${idx}`}
                />
                {/* X axis student label */}
                <text
                  x={cx}
                  y={pad.top + plotH + 20}
                  textAnchor="middle"
                  fill={isTop ? '#34d399' : '#cbd5e1'}
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight={isTop ? '700' : '400'}
                >
                  {stu.name.slice(0, 9)}
                </text>
                <text
                  x={cx}
                  y={pad.top + plotH + 35}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  #{stu.roll}
                </text>
              </g>
            );
          })}

          {/* Class Average dashed horizontal line with right-margin label outside plot */}
          {sorted.length >= 2 && (
            <g data-testid="cs-avg-line">
              <line
                x1={pad.left}
                y1={toY(summary.classAverage)}
                x2={pad.left + plotW}
                y2={toY(summary.classAverage)}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text
                x={pad.left + plotW + 8}
                y={toY(summary.classAverage) + 4}
                textAnchor="start"
                fill="#fde68a"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                x̄={summary.classAverage.toFixed(1)}
              </text>
            </g>
          )}

          {/* Value & Grade labels rendered above the mean line with dark pill backdrop */}
          {sorted.map((stu, idx) => {
            const cx = pad.left + (idx + 0.5) * slotW;
            const yTop = toY(stu.average);
            const label = `${stu.average.toFixed(1)} (${stu.grade})`;
            const pillW = Math.max(66, label.length * 6.8 + 10);
            const labelY = Math.max(pad.top + 12, yTop - 8);

            return (
              <g key={`lbl-${stu.id}`}>
                <rect
                  x={cx - pillW / 2}
                  y={labelY - 11.5}
                  width={pillW}
                  height={15}
                  rx="3.5"
                  fill="#0b1120"
                  fillOpacity="0.94"
                />
                <text
                  x={cx}
                  y={labelY}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Legend in top header area (never collides with bars) */}
          {sorted.length > 0 && (
            <g data-testid="cs-legend">
              <rect x={pad.left} y="10" width="12" height="12" rx="2" fill="#10b981" />
              <text x={pad.left + 18} y="20" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
                Top Scorer ({summary.topStudent?.name ?? '—'})
              </text>
              <rect x={pad.left + 190} y="10" width="12" height="12" rx="2" fill="#38bdf8" />
              <text x={pad.left + 208} y="20" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
                Student Avg
              </text>
              <line
                x1={pad.left + 312}
                y1="16"
                x2={pad.left + 338}
                y2="16"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <text x={pad.left + 344} y="20" fill="#fde68a" fontSize="11" fontFamily="monospace">
                Class Mean ({summary.classAverage.toFixed(2)})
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
            Student Records (Sorted Order)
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
            Average Marks (%)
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
              Evaluate and add ≥ 3 distinct student records to plot Student vs Average
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
