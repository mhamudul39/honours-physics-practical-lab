import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  DeviationReading,
  MIN_PRISM_DEVIATION_READINGS,
  PrismRefractiveSummary,
  SpectralLineSpec,
  sampleDeviationCurve,
} from '../utils/prismOptics';

interface PrismRefractiveGraphSectionProps {
  readings: DeviationReading[];
  source: SpectralLineSpec;
  summary: PrismRefractiveSummary;
}

export const PrismRefractiveGraphSection: React.FC<PrismRefractiveGraphSectionProps> = ({
  readings,
  source,
  summary,
}) => {
  const W = 680;
  const H = 350;
  const PAD = { top: 28, right: 26, bottom: 54, left: 68 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const forSource = useMemo(
    () =>
      readings
        .filter((r) => r.sourceId === source.id)
        .sort((a, b) => a.incidenceDeg - b.incidenceDeg),
    [readings, source.id]
  );

  const xAxis = useMemo(() => buildAlignedAxis(40, 75, 5), []);
  const yAxis = useMemo(() => {
    const vals = forSource.map((r) => r.deviationDeg);
    const minVal = vals.length > 0 ? Math.min(48, ...vals) : 48;
    const maxVal = vals.length > 0 ? Math.max(60, ...vals) : 60;
    return buildAlignedAxis(minVal, maxVal, 5);
  }, [forSource]);

  const toX = (i: number) =>
    PAD.left + ((i - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (d: number) =>
    PAD.top + plotH - ((d - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const smoothCurve = useMemo(() => {
    if (!summary.unlocked || !summary.measuredMu || !summary.meanPrismAngleDeg) return '';
    return sampleDeviationCurve(summary.measuredMu, summary.meanPrismAngleDeg, xAxis.min, xAxis.max, 68)
      .filter((p) => p.delta >= yAxis.min && p.delta <= yAxis.max)
      .map((p) => `${toX(p.i).toFixed(1)},${toY(p.delta).toFixed(1)}`)
      .join(' ');
  }, [summary, xAxis, yAxis]);

  const chordPoints = forSource
    .map((r) => `${toX(r.incidenceDeg).toFixed(1)},${toY(r.deviationDeg).toFixed(1)}`)
    .join(' ');

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Deviation Graph: Deviation δ (°) vs Angle of Incidence i (°)
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked
            ? `Minimum Deviation D_m = ${summary.minDeviationDeg?.toFixed(2)}° marked (${source.labelShort})`
            : `Record Prism Angle A + ≥ ${MIN_PRISM_DEVIATION_READINGS} incidence angles to unlock curve & D_m`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Graph of angle of deviation delta versus angle of incidence i with minimum deviation Dm marked"
          data-testid="prism-graph-svg"
        >
          <rect width={W} height={H} rx="8" fill="#0b1120" />

          {xAxis.ticks.map((tick) => {
            const x = toX(tick);
            return (
              <g key={`px-${tick}`}>
                <line x1={x} y1={PAD.top} x2={x} y2={PAD.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={x}
                  y={PAD.top + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="prism-x-tick"
                >
                  {Number(tick.toFixed(1))}
                </text>
              </g>
            );
          })}

          {yAxis.ticks.map((tick) => {
            const y = toY(tick);
            return (
              <g key={`py-${tick}`}>
                <line x1={PAD.left} y1={y} x2={PAD.left + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="prism-y-tick"
                >
                  {Number(tick.toFixed(1))}
                </text>
              </g>
            );
          })}

          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left + plotW} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />

          <text
            x={PAD.left + plotW / 2}
            y={H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Angle of Incidence i (°)
          </text>
          <text
            x={18}
            y={PAD.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
            data-testid="prism-y-axis-label"
          >
            Angle of Deviation δ (°)
          </text>

          {/* Smooth delta(i) curve & Minimum Deviation D_m marker ONLY after unlock */}
          {summary.unlocked && smoothCurve && (
            <polyline
              points={smoothCurve}
              fill="none"
              stroke={source.hexColor}
              strokeWidth="2.4"
              data-testid="prism-deviation-curve"
            />
          )}

          {summary.unlocked &&
            summary.minDeviationDeg !== null &&
            summary.minDevIncidenceDeg !== null && (
              <g data-testid="prism-dm-marker">
                <line
                  x1={PAD.left}
                  y1={toY(summary.minDeviationDeg)}
                  x2={toX(summary.minDevIncidenceDeg)}
                  y2={toY(summary.minDeviationDeg)}
                  stroke="#34d399"
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />
                <line
                  x1={toX(summary.minDevIncidenceDeg)}
                  y1={toY(summary.minDeviationDeg)}
                  x2={toX(summary.minDevIncidenceDeg)}
                  y2={PAD.top + plotH}
                  stroke="#34d399"
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />
                <circle
                  cx={toX(summary.minDevIncidenceDeg)}
                  cy={toY(summary.minDeviationDeg)}
                  r="7"
                  fill="#10b981"
                  stroke="#f8fafc"
                  strokeWidth="2"
                />
                <text
                  x={toX(summary.minDevIncidenceDeg)}
                  y={toY(summary.minDeviationDeg) - 14}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  D_m = {summary.minDeviationDeg.toFixed(2)}° (i_m = {summary.minDevIncidenceDeg.toFixed(1)}°)
                </text>
              </g>
            )}

          {!summary.unlocked && forSource.length >= 2 && (
            <polyline
              points={chordPoints}
              fill="none"
              stroke={source.hexColor}
              strokeWidth="2"
              strokeDasharray="5 3"
              strokeOpacity="0.85"
            />
          )}

          {forSource.map((r) => (
            <circle
              key={`pt-${r.id}`}
              cx={toX(r.incidenceDeg)}
              cy={toY(r.deviationDeg)}
              r="5"
              fill={source.hexColor}
              stroke="#0b1120"
              strokeWidth="1.6"
              data-testid="prism-graph-point"
            />
          ))}

          {forSource.length === 0 && (
            <text
              x={PAD.left + plotW / 2}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Complete Step 1 (Angle A) &amp; record ≥ {MIN_PRISM_DEVIATION_READINGS} incidence angles in Step 2
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
