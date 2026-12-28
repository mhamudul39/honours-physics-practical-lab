import React, { useMemo, useState } from 'react';
import { LineChart } from 'lucide-react';
import {
  MeldeEvaluatedReading,
  MeldeSummary,
} from '../utils/meldesExperiment';
import { buildAlignedAxis } from '../utils/graphAxis';

interface MeldeGraphSectionProps {
  summary: MeldeSummary;
}

type MeldeGraphMode = 'l2-vs-m' | 'p-vs-inv-sqrt-m';

interface SeriesGroup {
  key: string;
  label: string;
  color: string;
  shape: 'circle' | 'square';
  points: Array<{
    reading: MeldeEvaluatedReading;
    cx: number;
    cy: number;
  }>;
}

const TRANSVERSE_PALETTE = ['#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#2dd4bf', '#fb923c'];
const LONGITUDINAL_PALETTE = ['#38bdf8', '#f87171', '#60a5fa', '#e879f9', '#818cf8', '#facc15'];

export const MeldeGraphSection: React.FC<MeldeGraphSectionProps> = ({ summary }) => {
  const [graphMode, setGraphMode] = useState<MeldeGraphMode>('l2-vs-m');

  const points: MeldeEvaluatedReading[] = summary.evaluatedReadings;

  const {
    xAxis,
    yAxis,
    seriesGroups,
    fitLine,
    xLabel,
    yLabel,
    subtitle,
  } = useMemo(() => {
    const plotW = 470;
    const plotH = 230;
    const padL = 74;
    const padT = 24;

    if (graphMode === 'l2-vs-m') {
      const xs = points.map((p) => p.massG);
      const ys = points.map((p) => p.lengthSqCm2);
      const maxX = xs.length > 0 ? Math.max(...xs) * 1.12 : 100;
      const maxY = ys.length > 0 ? Math.max(...ys) * 1.15 : 10000;
      const xa = buildAlignedAxis(0, Math.max(40, maxX), 5, { clampMinZero: true });
      const ya = buildAlignedAxis(0, Math.max(2000, maxY), 5, { clampMinZero: true });

      const mapX = (v: number) => padL + ((v - xa.min) / (xa.max - xa.min || 1)) * plotW;
      const mapY = (v: number) => padT + plotH - ((v - ya.min) / (ya.max - ya.min || 1)) * plotH;

      // Separate readings strictly by (mode, loopsP) so different p or modes are never mixed as one series
      const groupMap = new Map<string, MeldeEvaluatedReading[]>();
      for (const r of points) {
        const key = `${r.mode}:p=${r.loopsP}`;
        const list = groupMap.get(key) ?? [];
        list.push(r);
        groupMap.set(key, list);
      }

      const sortedKeys = Array.from(groupMap.keys()).sort((a, b) => a.localeCompare(b));
      let tIdx = 0;
      let lIdx = 0;
      const groups: SeriesGroup[] = sortedKeys.map((key) => {
        const list = groupMap.get(key)!;
        const first = list[0];
        const isTrans = first.mode === 'transverse';
        const color = isTrans
          ? TRANSVERSE_PALETTE[tIdx++ % TRANSVERSE_PALETTE.length]
          : LONGITUDINAL_PALETTE[lIdx++ % LONGITUDINAL_PALETTE.length];
        return {
          key,
          label: `${isTrans ? 'Transverse' : 'Longitudinal'}, p = ${first.loopsP}`,
          color,
          shape: isTrans ? 'circle' : 'square',
          points: list.map((p) => ({
            reading: p,
            cx: mapX(p.massG),
            cy: mapY(p.lengthSqCm2),
          })),
        };
      });

      let line: { x1: number; y1: number; x2: number; y2: number; label: string; color: string } | null = null;
      if (summary.l2VsMFit) {
        const { slopeM2PerKg, interceptM2, loopsP, mode } = summary.l2VsMFit;
        const matchingGroup = groups.find((g) => g.key === `${mode}:p=${loopsP}`);
        // Convert slope (m^2/kg) -> (cm^2/g): 1 m^2 = 1e4 cm^2, 1 kg = 1e3 g => multiply by 10
        const slopeCm2PerG = slopeM2PerKg * 10;
        const interceptCm2 = interceptM2 * 10000;
        const x1Val = xa.min;
        const x2Val = xa.max;
        const y1Val = Math.max(ya.min, Math.min(ya.max, slopeCm2PerG * x1Val + interceptCm2));
        const y2Val = Math.max(ya.min, Math.min(ya.max, slopeCm2PerG * x2Val + interceptCm2));
        const modeTitle = mode === 'transverse' ? 'Transverse' : 'Longitudinal';
        line = {
          x1: mapX(x1Val),
          y1: mapY(y1Val),
          x2: mapX(x2Val),
          y2: mapY(y2Val),
          label: `Linear fit (${modeTitle}, p = ${loopsP})`,
          color: matchingGroup?.color ?? '#f59e0b',
        };
      }

      const dynamicSubtitle =
        groups.length === 0
          ? 'Plot l² against suspended mass m (l² ∝ m for readings sharing the same mode and loop count p).'
          : groups.length === 1
          ? `Fixed series (${groups[0].label}): l² varies linearly with suspended mass m (l² ∝ m).`
          : `Plotted as ${groups.length} separate (mode, p) series — l² ∝ m applies within each same-mode, fixed-p series shown in the legend below.`;

      return {
        xAxis: xa,
        yAxis: ya,
        seriesGroups: groups,
        fitLine: line,
        xLabel: 'Suspended Mass m (g)',
        yLabel: 'l² (cm²)',
        subtitle: dynamicSubtitle,
      };
    }

    // View 2: p vs 1 / sqrt(m_kg) — separate by (mode, rounded lengthCm)
    const xs = points.map((p) => p.invSqrtMass);
    const ys = points.map((p) => p.loopsP);
    const maxX = xs.length > 0 ? Math.max(...xs) * 1.12 : 8;
    const maxY = ys.length > 0 ? Math.max(...ys) + 1 : 8;
    const xa = buildAlignedAxis(0, Math.max(4, maxX), 5, { clampMinZero: true });
    const ya = buildAlignedAxis(0, Math.max(4, maxY), 5, { clampMinZero: true });

    const mapX = (v: number) => padL + ((v - xa.min) / (xa.max - xa.min || 1)) * plotW;
    const mapY = (v: number) => padT + plotH - ((v - ya.min) / (ya.max - ya.min || 1)) * plotH;

    const groupMap = new Map<string, MeldeEvaluatedReading[]>();
    for (const r of points) {
      const lenBucket = Math.round(r.lengthCm);
      const key = `${r.mode}:l=${lenBucket}`;
      const list = groupMap.get(key) ?? [];
      list.push(r);
      groupMap.set(key, list);
    }

    const sortedKeys = Array.from(groupMap.keys()).sort((a, b) => a.localeCompare(b));
    let tIdx = 0;
    let lIdx = 0;
    const groups: SeriesGroup[] = sortedKeys.map((key) => {
      const list = groupMap.get(key)!;
      const first = list[0];
      const isTrans = first.mode === 'transverse';
      const color = isTrans
        ? TRANSVERSE_PALETTE[tIdx++ % TRANSVERSE_PALETTE.length]
        : LONGITUDINAL_PALETTE[lIdx++ % LONGITUDINAL_PALETTE.length];
      return {
        key,
        label: `${isTrans ? 'Transverse' : 'Longitudinal'}, l ≈ ${Math.round(first.lengthCm)} cm`,
        color,
        shape: isTrans ? 'circle' : 'square',
        points: list.map((p) => ({
          reading: p,
          cx: mapX(p.invSqrtMass),
          cy: mapY(p.loopsP),
        })),
      };
    });

    const dynamicSubtitle =
      groups.length === 0
        ? 'Plot loop count p against 1/√m (p ∝ 1/√m for readings sharing the same mode and vibrating length l).'
        : groups.length === 1
        ? `Fixed series (${groups[0].label}): loop count p varies proportionally with 1/√m.`
        : `Plotted as ${groups.length} separate (mode, vibrating length l) series — p ∝ 1/√m applies within each matching series in the legend below.`;

    return {
      xAxis: xa,
      yAxis: ya,
      seriesGroups: groups,
      fitLine: null,
      xLabel: '1 / √m (kg⁻¹/²)',
      yLabel: 'Number of Loops p',
      subtitle: dynamicSubtitle,
    };
  }, [graphMode, points, summary.l2VsMFit]);

  const padL = 74;
  const padT = 24;
  const plotW = 470;
  const plotH = 230;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-slate-100">
            Live Graph — Standing Wave Relations
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setGraphMode('l2-vs-m')}
            data-testid="melde-graph-tab-l2"
            className={`px-3 py-1.5 rounded-md font-mono font-semibold cursor-pointer transition-colors ${
              graphMode === 'l2-vs-m'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            l² vs m
          </button>
          <button
            type="button"
            onClick={() => setGraphMode('p-vs-inv-sqrt-m')}
            data-testid="melde-graph-tab-p"
            className={`px-3 py-1.5 rounded-md font-mono font-semibold cursor-pointer transition-colors ${
              graphMode === 'p-vs-inv-sqrt-m'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            p vs 1/√m
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-2.5">
        <p className="text-xs text-slate-400" data-testid="melde-graph-subtitle">
          {subtitle}
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 580 304"
            className="w-full max-w-[660px] mx-auto h-auto block select-none"
            data-testid="melde-graph-svg"
            role="img"
            aria-label={`Melde experiment graph plotting ${yLabel} versus ${xLabel}`}
          >
            <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

            {/* Grid lines & Y-axis ticks (every tick labelled, zero skipping) */}
            {yAxis.ticks.map((tick, idx) => {
              const py = padT + plotH - ((tick - yAxis.min) / (yAxis.max - yAxis.min || 1)) * plotH;
              return (
                <g key={`y-${idx}`}>
                  <line
                    x1={padL}
                    y1={py}
                    x2={padL + plotW}
                    y2={py}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <line x1={padL - 5} y1={py} x2={padL} y2={py} stroke="#64748b" strokeWidth="1.2" />
                  <text
                    x={padL - 9}
                    y={py + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Grid lines & X-axis ticks (every tick labelled, zero skipping) */}
            {xAxis.ticks.map((tick, idx) => {
              const px = padL + ((tick - xAxis.min) / (xAxis.max - xAxis.min || 1)) * plotW;
              return (
                <g key={`x-${idx}`}>
                  <line
                    x1={px}
                    y1={padT}
                    x2={px}
                    y2={padT + plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <line
                    x1={px}
                    y1={padT + plotH}
                    x2={px}
                    y2={padT + plotH + 5}
                    stroke="#64748b"
                    strokeWidth="1.2"
                  />
                  <text
                    x={px}
                    y={padT + plotH + 19}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {tick.toFixed(xAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Main Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={padL + plotW}
              y2={padT + plotH}
              stroke="#64748b"
              strokeWidth="1.6"
            />

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y="294"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontWeight="600"
            >
              {xLabel}
            </text>
            <text
              x="18"
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontWeight="600"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              {yLabel}
            </text>

            {/* Regression Line for fixed (mode, p) l^2 vs m */}
            {fitLine && (
              <line
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke={fitLine.color}
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            )}

            {/* Separate Scatter Series by (mode, p) or (mode, l) */}
            {seriesGroups.map((group) =>
              group.points.map(({ reading, cx, cy }) => (
                <g key={reading.id}>
                  {group.shape === 'circle' ? (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="5.5"
                      fill={group.color}
                      stroke="#0f172a"
                      strokeWidth="1.6"
                    />
                  ) : (
                    <rect
                      x={cx - 5}
                      y={cy - 5}
                      width="10"
                      height="10"
                      rx="1.5"
                      fill={group.color}
                      stroke="#0f172a"
                      strokeWidth="1.6"
                    />
                  )}
                  <text
                    x={group.shape === 'circle' ? cx + 8 : cx - 8}
                    y={group.shape === 'circle' ? cy - 6 : cy + 13}
                    textAnchor={group.shape === 'circle' ? 'start' : 'end'}
                    fill={group.color}
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {graphMode === 'l2-vs-m' ? `p=${reading.loopsP}` : `l=${Math.round(reading.lengthCm)}`}
                  </text>
                </g>
              ))
            )}

            {points.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Record readings to plot points on this graph.
              </text>
            )}
          </svg>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400"
          data-testid="melde-graph-legend"
        >
          <div className="flex flex-wrap items-center gap-3">
            {seriesGroups.length > 0 ? (
              seriesGroups.map((group) => (
                <span key={group.key} className="inline-flex items-center gap-1.5 text-slate-300">
                  <span
                    className={`w-2.5 h-2.5 inline-block ${
                      group.shape === 'circle' ? 'rounded-full' : 'rounded-[2px]'
                    }`}
                    style={{ backgroundColor: group.color }}
                  />
                  {group.label} ({group.points.length})
                </span>
              ))
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  Transverse (circle)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-400 inline-block" />
                  Longitudinal (square)
                </span>
              </>
            )}
          </div>
          {fitLine && <span className="text-amber-300">{fitLine.label}</span>}
        </div>
      </div>
    </section>
  );
};
