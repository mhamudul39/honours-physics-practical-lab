import React, { useMemo } from 'react';
import {
  HalfWaveReading,
  HalfWaveSummary,
  MIN_DISTINCT_READINGS,
} from '../utils/halfWaveRectifier';
import { buildAlignedAxis } from '../utils/graphAxis';

interface HalfWaveGraphSectionProps {
  readings: HalfWaveReading[];
  summary: HalfWaveSummary;
  resultUnlocked: boolean;
}

export const HalfWaveGraphSection: React.FC<HalfWaveGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const width = 660;
  const height = 356;
  const pad = { left: 74, right: 30, top: 26, bottom: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const unfiltered = useMemo(
    () =>
      readings
        .filter((r) => !r.filterOn)
        .sort((a, b) => a.inputVrms - b.inputVrms),
    [readings]
  );

  const filtered = useMemo(
    () =>
      readings
        .filter((r) => r.filterOn)
        .sort((a, b) => a.inputVrms - b.inputVrms),
    [readings]
  );

  const { xAxis, yAxis } = useMemo(() => {
    const maxVIn =
      readings.length > 0
        ? Math.max(...readings.map((r) => r.inputVrms), 10) * 1.1
        : 15;
    const maxVdc =
      readings.length > 0
        ? Math.max(...readings.map((r) => r.vDc), 4) * 1.15
        : 10;

    return {
      xAxis: buildAlignedAxis(0, maxVIn, 6, { clampMinZero: true, minSpan: 6 }),
      yAxis: buildAlignedAxis(0, maxVdc, 5, { clampMinZero: true, minSpan: 4 }),
    };
  }, [readings]);

  const toX = (v: number) =>
    pad.left + ((v - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (v: number) =>
    pad.top +
    plotH -
    ((v - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const fitLine = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.slopeVdcPerVrms === null ||
      summary.interceptVdc === null
    ) {
      return null;
    }
    const m = summary.slopeVdcPerVrms;
    const c = summary.interceptVdc;
    const active = summary.unlockedMode === 'filtered' ? filtered : unfiltered;
    if (active.length < MIN_DISTINCT_READINGS) return null;
    const x1 = active[0].inputVrms;
    const x2 = active[active.length - 1].inputVrms;
    const y1 = Math.max(0, m * x1 + c);
    const y2 = Math.min(yAxis.max, Math.max(0, m * x2 + c));
    return {
      x1: toX(x1),
      y1: toY(y1),
      x2: toX(x2),
      y2: toY(y2),
      color: summary.unlockedMode === 'filtered' ? '#34d399' : '#f59e0b',
    };
  }, [resultUnlocked, summary, filtered, unfiltered, xAxis, yAxis]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — DC Output Voltage V_dc vs AC Input Voltage V_in (RMS)
        </h2>

        {resultUnlocked && summary.slopeVdcPerVrms !== null ? (
          <span
            data-testid="hw-graph-slope-badge"
            className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/35 px-2.5 py-1 rounded-md"
          >
            Slope = {summary.slopeVdcPerVrms.toFixed(3)} V/V · R² = {(summary.rSquared ?? 1).toFixed(4)}
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Linear fit unlocks at {MIN_DISTINCT_READINGS} distinct input voltages
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of half-wave rectifier DC output voltage V_dc against AC input voltage V_in (RMS)"
          data-testid="hw-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Equal-step Horizontal Grid & Y Ticks */}
          {yAxis.ticks.map((yTick) => {
            const py = toY(yTick);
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
                  fontSize="11.5"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="hw-y-tick"
                >
                  {yTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Equal-step Vertical Grid & X Ticks */}
          {xAxis.ticks.map((xTick) => {
            const px = toX(xTick);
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
                  y={pad.top + plotH + 19}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="hw-x-tick"
                >
                  {xTick.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            AC Input Voltage V_in (V RMS)
          </text>
          <text
            x={20}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
            data-testid="hw-y-axis-label"
          >
            DC Output Voltage V_dc (V)
          </text>

          {/* Linear Fit Line — unlocked ONLY after >= 3 distinct readings */}
          {fitLine && (
            <line
              x1={fitLine.x1}
              y1={fitLine.y1}
              x2={fitLine.x2}
              y2={fitLine.y2}
              stroke={fitLine.color}
              strokeWidth="2.2"
              strokeDasharray="6 4"
              data-testid="hw-fit-line"
            />
          )}

          {/* Unfiltered Points */}
          {unfiltered.map((r) => (
            <g key={r.id} data-testid="hw-point-unfiltered">
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="6.5" fill="#f59e0b" fillOpacity="0.22" />
              <circle
                cx={toX(r.inputVrms)}
                cy={toY(r.vDc)}
                r="4"
                fill="#fbbf24"
                stroke="#0d1526"
                strokeWidth="1.3"
              />
            </g>
          ))}

          {/* Filtered Points */}
          {filtered.map((r) => (
            <g key={r.id} data-testid="hw-point-filtered">
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="6.5" fill="#10b981" fillOpacity="0.22" />
              <circle
                cx={toX(r.inputVrms)}
                cy={toY(r.vDc)}
                r="4"
                fill="#34d399"
                stroke="#0d1526"
                strokeWidth="1.3"
              />
            </g>
          ))}

          {/* Empty State */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch AC Power ON and take ≥ 3 distinct input voltages to plot V_dc vs V_in
            </text>
          )}
        </svg>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400 pt-1 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              Filter OFF ({unfiltered.length})
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              Filter ON 100 μF ({filtered.length})
            </span>
          </div>
          <span>
            Distinct settings: {summary.distinctUnlockedCount}/{MIN_DISTINCT_READINGS} needed
          </span>
        </div>
      </div>
    </section>
  );
};
