import React, { useMemo } from 'react';
import {
  FW_MIN_DISTINCT_READINGS,
  FullWaveReading,
  FullWaveSummary,
  getTopologyLabel,
} from '../utils/fullWaveRectifier';
import { IDEAL_HW_SLOPE_VDC_PER_VRMS } from '../utils/halfWaveRectifier';
import { buildAlignedAxis } from '../utils/graphAxis';

interface FullWaveGraphSectionProps {
  readings: FullWaveReading[];
  summary: FullWaveSummary;
  resultUnlocked: boolean;
}

export const FullWaveGraphSection: React.FC<FullWaveGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const width = 660;
  const height = 356;
  const pad = { left: 74, right: 30, top: 26, bottom: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const ctUnfiltered = useMemo(
    () =>
      readings
        .filter((r) => r.topology === 'centre-tapped' && !r.filterOn)
        .sort((a, b) => a.inputVrms - b.inputVrms),
    [readings]
  );

  const brUnfiltered = useMemo(
    () =>
      readings
        .filter((r) => r.topology === 'bridge' && !r.filterOn)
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
        ? Math.max(...readings.map((r) => r.vDc), 8) * 1.15
        : 14;

    return {
      xAxis: buildAlignedAxis(0, maxVIn, 6, { clampMinZero: true, minSpan: 6 }),
      yAxis: buildAlignedAxis(0, maxVdc, 5, { clampMinZero: true, minSpan: 6 }),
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
      !summary.unlockedGroup ||
      summary.slopeVdcPerVrms === null ||
      summary.interceptVdc === null
    ) {
      return null;
    }
    const active = readings
      .filter(
        (r) =>
          r.topology === summary.unlockedGroup?.topology &&
          r.filterOn === summary.unlockedGroup?.filterOn
      )
      .sort((a, b) => a.inputVrms - b.inputVrms);
    if (active.length < FW_MIN_DISTINCT_READINGS) return null;

    const x1 = active[0].inputVrms;
    const x2 = active[active.length - 1].inputVrms;
    const y1 = Math.max(0, summary.slopeVdcPerVrms * x1 + summary.interceptVdc);
    const y2 = Math.min(
      yAxis.max,
      Math.max(0, summary.slopeVdcPerVrms * x2 + summary.interceptVdc)
    );
    return {
      x1: toX(x1),
      y1: toY(y1),
      x2: toX(x2),
      y2: toY(y2),
      // Half-wave unfiltered baseline for visual comparison (revealed ONLY after unlock!)
      hwX1: toX(x1),
      hwY1: toY(Math.max(0, IDEAL_HW_SLOPE_VDC_PER_VRMS * x1 - 0.22)),
      hwX2: toX(x2),
      hwY2: toY(Math.min(yAxis.max, Math.max(0, IDEAL_HW_SLOPE_VDC_PER_VRMS * x2 - 0.22))),
    };
  }, [resultUnlocked, summary, readings, xAxis, yAxis]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — DC Output Voltage V_dc vs AC Input Voltage V_in (RMS)
        </h2>

        {resultUnlocked && summary.slopeVdcPerVrms !== null && summary.unlockedGroup ? (
          <span
            data-testid="fw-graph-slope-badge"
            className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/35 px-2.5 py-1 rounded-md"
          >
            Slope = {summary.slopeVdcPerVrms.toFixed(3)} V/V · R² = {(summary.rSquared ?? 1).toFixed(4)}
          </span>
        ) : (
          <span className="text-xs font-mono text-slate-400">
            Linear fit &amp; half-wave comparison unlock at {FW_MIN_DISTINCT_READINGS} distinct voltages
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Graph of full-wave rectifier DC output voltage V_dc against AC input voltage V_in (RMS)"
          data-testid="fw-graph-svg"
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
                  data-testid="fw-y-tick"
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
                  data-testid="fw-x-tick"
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
            data-testid="fw-y-axis-label"
          >
            DC Output Voltage V_dc (V)
          </text>

          {/* Unlocked Best-Fit Line + Half-Wave Reference Line */}
          {fitLine && (
            <g data-testid="fw-fit-line">
              <line
                x1={fitLine.hwX1}
                y1={fitLine.hwY1}
                x2={fitLine.hwX2}
                y2={fitLine.hwY2}
                stroke="#64748b"
                strokeWidth="1.6"
                strokeDasharray="4 4"
              />
              <text
                x={Math.min(pad.left + plotW - 10, fitLine.hwX2)}
                y={Math.min(pad.top + plotH - 8, fitLine.hwY2 + 15)}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                Half-Wave Ref (~½ V_dc)
              </text>
              <line
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke="#38bdf8"
                strokeWidth="2.3"
                strokeDasharray="6 4"
              />
            </g>
          )}

          {/* Centre-Tapped Unfiltered Points */}
          {ctUnfiltered.map((r) => (
            <g key={r.id} data-testid="fw-point-ct">
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="6.5" fill="#38bdf8" fillOpacity="0.22" />
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="4" fill="#38bdf8" stroke="#0d1526" strokeWidth="1.3" />
            </g>
          ))}

          {/* Bridge Unfiltered Points */}
          {brUnfiltered.map((r) => (
            <g key={r.id} data-testid="fw-point-bridge">
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="6.5" fill="#f59e0b" fillOpacity="0.22" />
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="4" fill="#fbbf24" stroke="#0d1526" strokeWidth="1.3" />
            </g>
          ))}

          {/* Filtered Points */}
          {filtered.map((r) => (
            <g key={r.id} data-testid="fw-point-filtered">
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="6.5" fill="#10b981" fillOpacity="0.22" />
              <circle cx={toX(r.inputVrms)} cy={toY(r.vDc)} r="4" fill="#34d399" stroke="#0d1526" strokeWidth="1.3" />
            </g>
          ))}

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
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              Centre-Tap ({ctUnfiltered.length})
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              Bridge ({brUnfiltered.length})
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              Filter ON ({filtered.length})
            </span>
          </div>
          <span>
            {summary.unlockedGroup
              ? `${getTopologyLabel(summary.unlockedGroup.topology)} (${summary.distinctBestGroupCount})`
              : `Best group: ${summary.distinctBestGroupCount}/${FW_MIN_DISTINCT_READINGS}`}
          </span>
        </div>
      </div>
    </section>
  );
};
