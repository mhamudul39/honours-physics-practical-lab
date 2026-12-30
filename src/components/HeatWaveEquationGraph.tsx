import React, { useMemo } from 'react';
import {
  PDE_MODE_SPECS,
  ROD_LENGTH_M,
  type PdeReading,
  type PdeSimulationResult,
  type PdeSummary,
} from '../utils/heatWaveEquation';

interface HeatWaveEquationGraphProps {
  readings: PdeReading[];
  summary: PdeSummary;
  liveSim: PdeSimulationResult | null;
}

const CURVE_COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#f472b6', '#a78bfa', '#fb7185'];

export const HeatWaveEquationGraph: React.FC<HeatWaveEquationGraphProps> = ({
  readings,
  summary,
  liveSim,
}) => {
  const mode = summary.recordedSetup.mode;
  const spec = PDE_MODE_SPECS[mode];

  // Plot geometry (viewBox 0 0 760 350)
  const padL = 74;
  const padR = 32;
  const padT = 36;
  const padB = 56;
  const plotW = 760 - padL - padR; // 654
  const plotH = 350 - padT - padB; // 258

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.time - b.time),
    [readings]
  );

  const geom = useMemo(() => {
    const xMin = 0;
    const xMax = ROD_LENGTH_M;

    const allU: number[] = [];
    for (const r of sortedReadings) {
      for (const p of r.profile) allU.push(p.u);
    }
    if (sortedReadings.length === 0 && liveSim?.stable) {
      for (const p of liveSim.profile) allU.push(p.u);
    }

    let yMin: number;
    let yMax: number;
    if (mode === 'heat') {
      yMin = 0;
      const peak = allU.length > 0 ? Math.max(...allU, 100) : 100;
      yMax = Math.ceil(peak / 20) * 20;
    } else {
      const peak = allU.length > 0 ? Math.max(...allU.map((v) => Math.abs(v)), 1.0) : 1.0;
      const ceilPeak = Math.ceil(peak * 5) / 5;
      yMin = -ceilPeak;
      yMax = ceilPeak;
    }

    const xOf = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const yOf = (y: number) => padT + plotH - ((y - yMin) / Math.max(0.001, yMax - yMin)) * plotH;

    const xTicks = [0, 0.25, 0.5, 0.75, 1.0].map((v) => ({
      val: v,
      label: v.toFixed(2),
    }));

    const yTicks = [0, 1, 2, 3, 4].map((i) => {
      const val = yMin + ((yMax - yMin) * i) / 4;
      return {
        val,
        label: mode === 'heat' ? val.toFixed(0) : val.toFixed(2),
      };
    });

    const buildPath = (profile: Array<{ x: number; u: number }>) =>
      profile
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xOf(pt.x).toFixed(1)} ${yOf(pt.u).toFixed(1)}`)
        .join(' ');

    return { xMin, xMax, yMin, yMax, xOf, yOf, xTicks, yTicks, buildPath };
  }, [sortedReadings, liveSim, mode]);

  const showLivePreview =
    sortedReadings.length === 0 && liveSim?.stable && liveSim.profile.length > 1;

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Spatial Profile u(x, t) vs Position x (Multiple Times)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {mode === 'heat'
              ? 'All recorded time snapshots plotted together showing smooth thermal decay toward steady state'
              : 'All recorded time snapshots plotted together showing standing-wave oscillation with fixed ends'}
          </p>
        </div>

        <div className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
          {spec.shortLabel} · {sortedReadings.length} snapshot{sortedReadings.length === 1 ? '' : 's'}
        </div>
      </div>

      {/* Colour-coded Time Legend */}
      {sortedReadings.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {sortedReadings.map((r, idx) => (
            <span
              key={r.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#080e1c] border border-slate-800 text-slate-200"
            >
              <span
                className="w-3 h-1 rounded-full inline-block"
                style={{ backgroundColor: CURVE_COLORS[idx % CURVE_COLORS.length] }}
              />
              t = {r.time.toFixed(2)} s
            </span>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox="0 0 760 350"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Multi-time spatial profile graph of ${spec.yLabel} versus Position x in metres`}
          data-testid="pde-graph-svg"
        >
          <rect x="0" y="0" width="760" height="350" rx="10" fill="#070d1a" />

          {/* Plot Box */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="#0b1326"
            stroke="#334155"
            strokeWidth="1.2"
          />

          {/* Y Grid & Ticks */}
          {geom.yTicks.map((tk, i) => {
            const y = geom.yOf(tk.val);
            return (
              <g key={`yt-${i}`}>
                <line
                  x1={padL}
                  y1={y}
                  x2={padL + plotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tk.label}
                </text>
              </g>
            );
          })}

          {/* X Grid & Ticks */}
          {geom.xTicks.map((tk, i) => {
            const x = geom.xOf(tk.val);
            return (
              <g key={`xt-${i}`}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={x}
                  y={padT + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tk.label}
                </text>
              </g>
            );
          })}

          {/* Zero axis line for Wave mode */}
          {geom.yMin < 0 && geom.yMax > 0 && (
            <line
              x1={padL}
              y1={geom.yOf(0)}
              x2={padL + plotW}
              y2={geom.yOf(0)}
              stroke="#475569"
              strokeWidth="1.4"
            />
          )}

          {/* Recorded Multi-Time Curves */}
          {sortedReadings.map((r, idx) => (
            <path
              key={r.id}
              d={geom.buildPath(r.profile)}
              fill="none"
              stroke={CURVE_COLORS[idx % CURVE_COLORS.length]}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          ))}

          {/* Live Preview Curve when table is empty */}
          {showLivePreview && liveSim && (
            <path
              d={geom.buildPath(liveSim.profile)}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeDasharray="6 4"
            />
          )}

          {sortedReadings.length === 0 && !showLivePreview && (
            <text
              x={padL + plotW / 2}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              Switch Workstation ON and record time snapshots to plot u(x, t)
            </text>
          )}

          {/* Axis Titles */}
          <text
            x={padL + plotW / 2}
            y="340"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            Position along Rod / String x (m)
          </text>
          <text
            x="18"
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 18 ${padT + plotH / 2})`}
          >
            {spec.yLabel}
          </text>
        </svg>
      </div>
    </section>
  );
};
