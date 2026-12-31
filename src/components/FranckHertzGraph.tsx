import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { FH_TUBES, FhSummary, FhTubeId } from '../utils/franckHertz';
import { buildAlignedAxis } from '../utils/graphAxis';

interface FranckHertzGraphProps {
  summary: FhSummary;
  activeTubeId?: FhTubeId;
}

export const FranckHertzGraph: React.FC<FranckHertzGraphProps> = ({ summary, activeTubeId }) => {
  const W = 620;
  const H = 330;
  const pad = { top: 38, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const spec = FH_TUBES[summary.recordedTubeId ?? activeTubeId ?? 'hg'];

  const { xAxis, yAxis } = useMemo(() => {
    const xs = summary.sortedReadings.map((r) => r.acceleratingVoltageV);
    const ys = summary.sortedReadings.map((r) => r.collectorCurrentNa);

    const maxX = Math.max(spec.maxVoltageV, xs.length > 0 ? Math.max(...xs) : 0);
    const maxY = ys.length > 0 ? Math.max(15, Math.max(...ys) * 1.18) : 65;

    return {
      xAxis: buildAlignedAxis(0, maxX, 6, { clampMinZero: true }),
      yAxis: buildAlignedAxis(0, maxY, 5, { clampMinZero: true }),
    };
  }, [summary, spec.maxVoltageV]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  const polylinePts = summary.sortedReadings
    .map((r) => `${toX(r.acceleratingVoltageV).toFixed(1)},${toY(r.collectorCurrentNa).toFixed(1)}`)
    .join(' ');

  const peakIds = new Set(summary.detectedPeaks.map((p) => p.id));
  const dipIds = new Set(summary.detectedDips.map((d) => d.id));

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Franck-Hertz Curve — Collector Current I (nA) vs Accelerating Voltage V (V)
          </h2>
        </div>
        {(summary.detectedPeaks.length > 0 || summary.detectedDips.length > 0) && (
          <span className="text-xs font-mono text-amber-300">
            Peaks: {summary.detectedPeaks.length} · Dips: {summary.detectedDips.length}
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Franck-Hertz graph plotting collector current I in nanoamperes versus accelerating voltage V in volts with current peaks marked"
          data-testid="fh-graph-svg"
        >
          {/* Y gridlines & ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line x1={pad.left} y1={py} x2={W - pad.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={pad.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* X gridlines & ticks */}
          {xAxis.ticks.map((tick) => {
            const px = toX(tick);
            return (
              <g key={`x-${tick}`}>
                <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            Accelerating Voltage V (V)
          </text>
          <text
            x={18}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
          >
            Collector Current I (nA)
          </text>

          {/* Connected recorded I-V curve (strictly bounded by recorded points, no extrapolation) */}
          {summary.sortedReadings.length >= 2 && (
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeLinejoin="round"
              points={polylinePts}
              data-testid="fh-curve-line"
            />
          )}

          {/* Recorded points */}
          {summary.sortedReadings.map((r) => {
            const isPeak = peakIds.has(r.id);
            const isDip = dipIds.has(r.id);
            const cx = toX(r.acceleratingVoltageV);
            const cy = toY(r.collectorCurrentNa);
            return (
              <g key={r.id}>
                {isPeak && (
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={pad.top + plotH}
                    stroke="#f59e0b"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity="0.55"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isPeak || isDip ? '6' : '4.5'}
                  fill={isPeak ? '#f59e0b' : isDip ? '#a78bfa' : '#38bdf8'}
                  stroke="#f8fafc"
                  strokeWidth="1.5"
                  data-testid={isPeak ? 'fh-peak-point' : isDip ? 'fh-dip-point' : 'fh-data-point'}
                />
              </g>
            );
          })}

          {/* Peak labels */}
          {summary.detectedPeaks.map((pk, idx) => {
            const cx = toX(pk.acceleratingVoltageV);
            const cy = Math.max(pad.top + 14, toY(pk.collectorCurrentNa) - 12);
            return (
              <text
                key={`pk-lbl-${pk.id}`}
                x={cx}
                y={cy}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                P{idx + 1} ({pk.acceleratingVoltageV.toFixed(1)}V)
              </text>
            );
          })}

          {/* Summary badge only when Result is unlocked */}
          {summary.isUnlocked && summary.meanExcitationV !== null && (
            <g data-testid="fh-spacing-badge">
              <rect
                x={pad.left + 10}
                y={pad.top + 6}
                width="216"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.2"
              />
              <text
                x={pad.left + 118}
                y={pad.top + 21}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                Mean Peak Spacing ΔV = {summary.meanExcitationV.toFixed(2)} V
              </text>
            </g>
          )}

          {summary.sortedReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Sweep V and record ≥3 readings (with ≥2 peaks) to plot I vs V
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
