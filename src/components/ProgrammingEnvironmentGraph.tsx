import React from 'react';
import type { ProgReading, ProgSummary } from '../utils/programmingEnvironment';

export interface ProgrammingEnvironmentGraphProps {
  readings: ProgReading[];
  summary: ProgSummary;
}

export const ProgrammingEnvironmentGraph: React.FC<ProgrammingEnvironmentGraphProps> = ({
  readings,
  summary,
}) => {
  const width = 760;
  const height = 390;
  const pad = { top: 34, right: 32, bottom: 64, left: 74 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxTasks = Math.max(4, readings.length);
  const maxStages = maxTasks * 4;

  const xTicks: number[] = [];
  for (let i = 0; i <= maxTasks; i++) xTicks.push(i);

  const yStep = maxStages <= 16 ? 4 : Math.ceil(maxStages / 4);
  const yMax = Math.ceil(maxStages / yStep) * yStep;
  const yTicks: number[] = [];
  for (let v = 0; v <= yMax; v += yStep) yTicks.push(v);

  const toX = (n: number) => pad.left + (n / maxTasks) * plotW;
  const toY = (stages: number) => pad.top + plotH - (stages / yMax) * plotH;

  let cumulative = 0;
  const points = readings.map((r, idx) => {
    cumulative += r.pipelineStagesCompleted;
    return {
      n: idx + 1,
      cumStages: cumulative,
      label: r.fileName,
      errorsFixed: r.errorsFixed,
    };
  });

  const polyPoints = points.map((p) => `${toX(p.n).toFixed(1)},${toY(p.cumStages).toFixed(1)}`).join(' ');

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Live Progress Graph: Completed C Build Pipeline Steps vs Program Tasks
        </h2>
        <span className="text-xs font-mono text-slate-400">
          4 stages per task (Preprocess · Compile · Link · Run)
        </span>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          data-testid="pe-graph-svg"
          role="img"
          aria-label="Steps completed progress graph across recorded C programming tasks"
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

          {/* X-axis ticks */}
          {xTicks.map((t) => (
            <text
              key={`xt-${t}`}
              x={toX(t)}
              y={pad.top + plotH + 22}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="monospace"
            >
              {t}
            </text>
          ))}

          {/* Y-axis ticks */}
          {yTicks.map((t) => (
            <text
              key={`yt-${t}`}
              x={pad.left - 12}
              y={toY(t) + 4}
              textAnchor="end"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="monospace"
            >
              {t}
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
            Recorded Program Task Number (n)
          </text>
          <text
            x={22}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 22 ${pad.top + plotH / 2})`}
          >
            Cumulative Pipeline Steps Completed
          </text>

          {/* Bounded progress bars & connecting line (strictly between recorded tasks, no extrapolation) */}
          {points.map((p) => {
            const cx = toX(p.n);
            const cy = toY(p.cumStages);
            const barW = Math.min(44, (plotW / maxTasks) * 0.34);
            return (
              <rect
                key={`bar-${p.n}`}
                x={cx - barW / 2}
                y={cy}
                width={barW}
                height={pad.top + plotH - cy}
                rx="4"
                fill="#0284c7"
                fillOpacity="0.22"
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            );
          })}

          {points.length >= 2 && (
            <polyline
              points={polyPoints}
              fill="none"
              stroke="#34d399"
              strokeWidth="2.8"
              data-testid="pe-progress-line"
            />
          )}

          {points.map((p) => (
            <g key={`pt-${p.n}`}>
              <circle
                cx={toX(p.n)}
                cy={toY(p.cumStages)}
                r="6"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="2"
              />
              <text
                x={toX(p.n)}
                y={toY(p.cumStages) - 12}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="10.5"
                fontFamily="monospace"
              >
                {p.label}
              </text>
            </g>
          ))}

          {/* Empty state prompt */}
          {points.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Compile, run, and record C program tasks to plot progress
            </text>
          )}

          {/* Summary badge in top-left clear region */}
          {points.length > 0 && (
            <g data-testid="pe-summary-badge">
              <rect
                x={pad.left + 14}
                y={pad.top + 10}
                width="316"
                height="30"
                rx="6"
                fill="#0f172a"
                stroke="#34d399"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 172}
                y={pad.top + 29}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="11.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                Tasks: {summary.totalTasks} · Steps: {summary.totalStagesCompleted} · Fixed: {summary.totalErrorsFixed}
              </text>
            </g>
          )}
        </svg>
      </div>
    </section>
  );
};
