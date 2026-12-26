import React, { useMemo, useState } from 'react';
import { LineChart } from 'lucide-react';
import {
  StandingWaveEvaluatedReading,
  StandingWaveSummary,
} from '../utils/standingWavesHarmonics';
import { buildAlignedAxis } from '../utils/graphAxis';

interface StandingWavesGraphSectionProps {
  summary: StandingWaveSummary;
}

type SWGraphMode = 'f-vs-n' | 'f-vs-inv-l';

export const StandingWavesGraphSection: React.FC<StandingWavesGraphSectionProps> = ({
  summary,
}) => {
  const [graphMode, setGraphMode] = useState<SWGraphMode>('f-vs-n');

  const points: StandingWaveEvaluatedReading[] = summary.evaluatedReadings;

  const { xAxis, yAxis, mappedPoints, fitLine, xLabel, yLabel, subtitle } = useMemo(() => {
    const plotW = 470;
    const plotH = 230;
    const padL = 70;
    const padT = 24;

    if (graphMode === 'f-vs-n') {
      const maxN = points.length > 0 ? Math.max(5, ...points.map((p) => p.harmonicN)) : 5;
      const maxF = points.length > 0 ? Math.max(...points.map((p) => p.frequencyHz)) * 1.12 : 550;
      const xa = buildAlignedAxis(0, maxN, maxN, { clampMinZero: true });
      const ya = buildAlignedAxis(0, Math.max(150, maxF), 5, { clampMinZero: true });

      const mapX = (v: number) => padL + ((v - xa.min) / (xa.max - xa.min || 1)) * plotW;
      const mapY = (v: number) => padT + plotH - ((v - ya.min) / (ya.max - ya.min || 1)) * plotH;

      const pts = points.map((p) => {
        const inPrimary =
          summary.primaryGroup !== null &&
          Math.abs(p.lengthCm - summary.primaryGroup.lengthCm) < 0.05 &&
          Math.abs(p.massKg - summary.primaryGroup.massKg) < 0.01;
        return {
          reading: p,
          cx: mapX(p.harmonicN),
          cy: mapY(p.frequencyHz),
          inPrimary: summary.primaryGroup === null ? true : inPrimary,
        };
      });

      let line: { x1: number; y1: number; x2: number; y2: number; label: string } | null = null;
      if (summary.primaryGroup) {
        const { slopeF1Hz, interceptHz, lengthCm, massKg } = summary.primaryGroup;
        const x1Val = 0;
        const x2Val = xa.max;
        const y1Val = Math.max(ya.min, Math.min(ya.max, slopeF1Hz * x1Val + interceptHz));
        const y2Val = Math.max(ya.min, Math.min(ya.max, slopeF1Hz * x2Val + interceptHz));
        line = {
          x1: mapX(x1Val),
          y1: mapY(y1Val),
          x2: mapX(x2Val),
          y2: mapY(y2Val),
          label: `Slope f₁ = ${slopeF1Hz.toFixed(2)} Hz (L=${lengthCm.toFixed(0)} cm, M=${massKg.toFixed(1)} kg)`,
        };
      }

      return {
        xAxis: xa,
        yAxis: ya,
        mappedPoints: pts,
        fitLine: line,
        xLabel: 'Harmonic Number n',
        yLabel: 'Frequency f (Hz)',
        subtitle:
          'At fixed length L and tension T, f_n = n f₁ forms a straight line through the origin with slope = f₁.',
      };
    }

    // View 2: f (Hz) vs 1 / L (m^-1)
    const maxInvL =
      points.length > 0 ? Math.max(...points.map((p) => p.invLengthPerM)) * 1.15 : 3.0;
    const maxF = points.length > 0 ? Math.max(...points.map((p) => p.frequencyHz)) * 1.12 : 550;
    const xa = buildAlignedAxis(0, Math.max(2.5, maxInvL), 5, { clampMinZero: true });
    const ya = buildAlignedAxis(0, Math.max(150, maxF), 5, { clampMinZero: true });

    const mapX = (v: number) => padL + ((v - xa.min) / (xa.max - xa.min || 1)) * plotW;
    const mapY = (v: number) => padT + plotH - ((v - ya.min) / (ya.max - ya.min || 1)) * plotH;

    const pts = points.map((p) => ({
      reading: p,
      cx: mapX(p.invLengthPerM),
      cy: mapY(p.frequencyHz),
      inPrimary: true,
    }));

    let line: { x1: number; y1: number; x2: number; y2: number; label: string } | null = null;
    if (summary.invLengthFit) {
      const { slopeHzM, interceptHz, harmonicN, massKg } = summary.invLengthFit;
      const x1Val = 0;
      const x2Val = xa.max;
      const y1Val = Math.max(ya.min, Math.min(ya.max, slopeHzM * x1Val + interceptHz));
      const y2Val = Math.max(ya.min, Math.min(ya.max, slopeHzM * x2Val + interceptHz));
      line = {
        x1: mapX(x1Val),
        y1: mapY(y1Val),
        x2: mapX(x2Val),
        y2: mapY(y2Val),
        label: `Slope = ${slopeHzM.toFixed(1)} Hz·m (n=${harmonicN}, M=${massKg.toFixed(1)} kg)`,
      };
    }

    return {
      xAxis: xa,
      yAxis: ya,
      mappedPoints: pts,
      fitLine: line,
      xLabel: 'Inverse Vibrating Length 1/L (m⁻¹)',
      yLabel: 'Frequency f (Hz)',
      subtitle:
        'At fixed harmonic n and tension T, frequency is directly proportional to 1/L (f ∝ 1/L).',
    };
  }, [graphMode, points, summary.primaryGroup, summary.invLengthFit]);

  const padL = 70;
  const padT = 24;
  const plotW = 470;
  const plotH = 230;

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-slate-100">
            Live Graph — Harmonic &amp; Length Relations
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setGraphMode('f-vs-n')}
            data-testid="sw-graph-tab-n"
            className={`px-3 py-1.5 rounded-md font-mono font-semibold cursor-pointer transition-colors ${
              graphMode === 'f-vs-n'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            f vs n
          </button>
          <button
            type="button"
            onClick={() => setGraphMode('f-vs-inv-l')}
            data-testid="sw-graph-tab-invl"
            className={`px-3 py-1.5 rounded-md font-mono font-semibold cursor-pointer transition-colors ${
              graphMode === 'f-vs-inv-l'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            f vs 1/L
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-2.5">
        <p className="text-xs text-slate-400">{subtitle}</p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 580 304"
            className="w-full max-w-[660px] mx-auto h-auto block select-none"
            data-testid="sw-graph-svg"
            role="img"
            aria-label={`Standing waves graph plotting ${yLabel} versus ${xLabel}`}
          >
            <rect x="0" y="0" width="580" height="304" rx="8" fill="#0b1120" />

            {/* Y-axis ticks (every tick labelled, evenly stepped) */}
            {yAxis.ticks.map((tick, idx) => {
              const py = padT + plotH - ((tick - yAxis.min) / (yAxis.max - yAxis.min || 1)) * plotH;
              return (
                <g key={`y-${idx}`}>
                  <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="#1e293b" strokeWidth="1" />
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

            {/* X-axis ticks (every tick labelled, evenly stepped) */}
            {xAxis.ticks.map((tick, idx) => {
              const px = padL + ((tick - xAxis.min) / (xAxis.max - xAxis.min || 1)) * plotW;
              return (
                <g key={`x-${idx}`}>
                  <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <line x1={px} y1={padT + plotH} x2={px} y2={padT + plotH + 5} stroke="#64748b" strokeWidth="1.2" />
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

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.6" />

            {/* Axis Titles */}
            <text x={padL + plotW / 2} y="294" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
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

            {/* Straight-line fit */}
            {fitLine && (
              <line
                x1={fitLine.x1}
                y1={fitLine.y1}
                x2={fitLine.x2}
                y2={fitLine.y2}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            )}

            {/* Scatter Points */}
            {mappedPoints.map(({ reading, cx, cy, inPrimary }) => {
              const labelText =
                graphMode === 'f-vs-n'
                  ? inPrimary
                    ? null
                    : `L=${reading.lengthCm.toFixed(0)}`
                  : `n=${reading.harmonicN}`;
              return (
                <g key={reading.id}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="5.5"
                    fill={inPrimary ? '#34d399' : '#38bdf8'}
                    stroke="#0f172a"
                    strokeWidth="1.6"
                  />
                  {labelText && (
                    <text
                      x={cx + 8}
                      y={cy + 3}
                      fill={inPrimary ? '#6ee7b7' : '#7dd3fc'}
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {labelText}
                    </text>
                  )}
                </g>
              );
            })}

            {points.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="monospace"
              >
                Record resonance readings to plot points on this graph.
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              {graphMode === 'f-vs-n' ? 'Primary (L, M) fit group' : 'Primary (n, M) fit group'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              Other setups
            </span>
          </div>
          {fitLine && <span className="text-amber-300">{fitLine.label}</span>}
        </div>
      </div>
    </section>
  );
};
