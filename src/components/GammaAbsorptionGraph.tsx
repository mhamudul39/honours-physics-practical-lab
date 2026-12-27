import React, { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { GabsSummary } from '../utils/gammaAbsorption';
import { buildAlignedAxis } from '../utils/graphAxis';

interface GammaAbsorptionGraphProps {
  summary: GabsSummary;
}

type GraphTab = 'semilog' | 'exponential';

function formatTick(val: number, decimals: number): string {
  if (Math.abs(val) < 1e-9) return '0';
  return decimals === 0 ? String(Math.round(val)) : val.toFixed(decimals);
}

export const GammaAbsorptionGraph: React.FC<GammaAbsorptionGraphProps> = ({ summary }) => {
  const [tab, setTab] = useState<GraphTab>('semilog');

  const W = 620;
  const H = 325;
  const pad = { top: 34, right: 28, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const validPoints = useMemo(
    () => summary.sourceReadings.filter((r) => r.netRateCpm > 0 && r.lnNetRate !== null),
    [summary.sourceReadings]
  );

  const chart = useMemo(() => {
    const xs = validPoints.map((r) => r.thicknessCm);
    const maxX = xs.length > 0 ? Math.max(0.5, Math.max(...xs) * 1.08) : 2.0;
    const xAxis = buildAlignedAxis(0, maxX, 5, { clampMinZero: true });

    if (tab === 'semilog') {
      const ys = validPoints.map((r) => r.lnNetRate!);
      const minY = ys.length > 0 ? Math.min(...ys) - 0.3 : 4.5;
      const maxY = ys.length > 0 ? Math.max(...ys) + 0.35 : 8.2;
      const yAxis = buildAlignedAxis(minY, maxY, 5);

      let fitLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
      if (
        xs.length >= 3 &&
        summary.fitSlope !== null &&
        summary.fitIntercept !== null
      ) {
        const minXData = Math.min(...xs);
        const maxXData = Math.max(...xs);
        fitLine = {
          x1: minXData,
          y1: summary.fitSlope * minXData + summary.fitIntercept,
          x2: maxXData,
          y2: summary.fitSlope * maxXData + summary.fitIntercept,
        };
      }

      return {
        xAxis,
        yAxis,
        xDecimals: 2,
        yDecimals: 2,
        xLabel: 'Absorber Thickness x (cm)',
        yLabel: 'ln(Net Count Rate R_net)',
        points: validPoints.map((r) => ({ id: r.id, x: r.thicknessCm, y: r.lnNetRate! })),
        fitLine,
        expPath: '',
      };
    }

    // Exponential decay view: R_net vs x
    const ys = validPoints.map((r) => r.netRateCpm);
    const maxY = ys.length > 0 ? Math.max(200, ...ys) * 1.12 : 2500;
    const yAxis = buildAlignedAxis(0, maxY, 5, { clampMinZero: true });
    const pts = validPoints.map((r) => ({ id: r.id, x: r.thicknessCm, y: r.netRateCpm }));

    return {
      xAxis,
      yAxis,
      xDecimals: 2,
      yDecimals: 0,
      xLabel: 'Absorber Thickness x (cm)',
      yLabel: 'Net Count Rate R_net (cpm)',
      points: pts,
      fitLine: null,
      expPath: '',
    };
  }, [tab, validPoints, summary]);

  const toX = (x: number) =>
    pad.left + ((x - chart.xAxis.min) / Math.max(1e-9, chart.xAxis.max - chart.xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - chart.yAxis.min) / Math.max(1e-9, chart.yAxis.max - chart.yAxis.min)) * plotH;

  // Strictly bounded exponential curve between [min(x), max(x)] on exponential tab
  const expCurvePath = useMemo(() => {
    if (
      tab !== 'exponential' ||
      validPoints.length < 3 ||
      summary.measuredMuPerCm === null ||
      summary.measuredI0Cpm === null
    ) {
      return '';
    }
    const minX = Math.min(...validPoints.map((r) => r.thicknessCm));
    const maxX = Math.max(...validPoints.map((r) => r.thicknessCm));
    const steps = 36;
    const cmds: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = minX + (i / steps) * (maxX - minX);
      const y = summary.measuredI0Cpm * Math.exp(-summary.measuredMuPerCm * x);
      cmds.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return cmds.join(' ');
  }, [tab, validPoints, summary, chart]);

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Gamma Attenuation Graph
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('semilog')}
            data-testid="gabs-tab-semilog"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'semilog'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            ln(R_net) vs x
          </button>
          <button
            type="button"
            onClick={() => setTab('exponential')}
            data-testid="gabs-tab-exp"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'exponential'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            R_net vs x
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            tab === 'semilog'
              ? 'Semi-log attenuation graph plotting natural log of net gamma count rate versus absorber thickness x in centimeters with linear fit slope minus mu'
              : 'Exponential gamma attenuation graph plotting net count rate R_net versus absorber thickness x in centimeters'
          }
          data-testid="gabs-graph-svg"
        >
          {/* Y gridlines & ticks */}
          {chart.yAxis.ticks.map((tick) => {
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
                  {formatTick(tick, chart.yDecimals)}
                </text>
              </g>
            );
          })}

          {/* X gridlines & ticks */}
          {chart.xAxis.ticks.map((tick) => {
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
                  {formatTick(tick, chart.xDecimals)}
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
            {chart.xLabel}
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
            {chart.yLabel}
          </text>

          {/* Strictly bounded OLS Fit Line on Semi-Log Tab */}
          {tab === 'semilog' && chart.fitLine && (
            <line
              x1={toX(chart.fitLine.x1)}
              y1={toY(chart.fitLine.y1)}
              x2={toX(chart.fitLine.x2)}
              y2={toY(chart.fitLine.y2)}
              stroke="#34d399"
              strokeWidth="2.4"
              data-testid="gabs-fit-line"
            />
          )}

          {/* Strictly bounded Exponential Curve on Exponential Tab */}
          {tab === 'exponential' && expCurvePath && (
            <path
              d={expCurvePath}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.4"
              data-testid="gabs-exp-curve"
            />
          )}

          {/* Recorded Data Points */}
          {chart.points.map((pt) => (
            <circle
              key={pt.id}
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="4.8"
              fill={tab === 'semilog' ? '#38bdf8' : '#fbbf24'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {/* Top-right clear badge (downward-sloping curve leaves upper-right completely clear) */}
          {summary.measuredMuPerCm !== null && summary.measuredHvlCm !== null && (
            <g data-testid="gabs-mu-badge">
              <rect
                x={W - pad.right - 246}
                y={pad.top + 8}
                width="236"
                height="22"
                rx="5"
                fill="#0f172a"
                stroke="#34d399"
                strokeWidth="1.2"
              />
              <text
                x={W - pad.right - 128}
                y={pad.top + 23}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                μ = {summary.measuredMuPerCm.toFixed(3)} cm⁻¹ · x₁/₂ = {summary.measuredHvlCm.toFixed(3)} cm
              </text>
            </g>
          )}

          {chart.points.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record Background (Source OUT) and ≥3 absorber thicknesses x to plot attenuation
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
