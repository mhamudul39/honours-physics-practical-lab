import React, { useMemo, useState } from 'react';
import { LineChart } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import { HcoMode, HcoReading, HcoSummary } from '../utils/hartleyColpitts';

interface HartleyColpittsGraphProps {
  readings: HcoReading[];
  summary: HcoSummary;
  activeMode: HcoMode;
}

export const HartleyColpittsGraph: React.FC<HartleyColpittsGraphProps> = ({
  readings,
  summary,
  activeMode,
}) => {
  const [selectedTab, setSelectedTab] = useState<HcoMode>(activeMode);

  const width = 560;
  const height = 310;
  const padL = 66;
  const padR = 24;
  const padT = 22;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const modeRows = useMemo(
    () =>
      readings
        .filter((r) => r.mode === selectedTab)
        .sort((a, b) => a.invSqrtLc1e5 - b.invSqrtLc1e5),
    [readings, selectedTab]
  );

  const activeFit = selectedTab === 'hartley' ? summary.hartleyFit : summary.colpittsFit;

  const xAxis = useMemo(() => {
    if (modeRows.length === 0) {
      return buildAlignedAxis(0, 8, 5, { clampMinZero: true });
    }
    const maxX = Math.max(...modeRows.map((r) => r.invSqrtLc1e5));
    return buildAlignedAxis(0, maxX * 1.15, 5, { clampMinZero: true });
  }, [modeRows]);

  const yAxis = useMemo(() => {
    if (modeRows.length === 0) {
      return buildAlignedAxis(0, 120, 5, { clampMinZero: true });
    }
    const maxY = Math.max(...modeRows.map((r) => r.measuredFreqKhz));
    return buildAlignedAxis(0, maxY * 1.15, 5, { clampMinZero: true });
  }, [modeRows]);

  const toX = (val: number) =>
    padL + ((val - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;
  const toY = (val: number) =>
    padT + plotH - ((val - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const isHartley = selectedTab === 'hartley';

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph — {isHartley ? 'Hartley' : 'Colpitts'} Frequency f vs 1 / √(L C)
          </h2>
        </div>

        {/* Mode Graph Tabs */}
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setSelectedTab('hartley')}
            data-testid="hco-graph-tab-hartley"
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
              isHartley
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Hartley ({summary.hartleyCount})
          </button>
          <button
            type="button"
            onClick={() => setSelectedTab('colpitts')}
            data-testid="hco-graph-tab-colpitts"
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
              !isHartley
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Colpitts ({summary.colpittsCount})
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <p className="text-xs text-slate-400">
          {isHartley
            ? 'Measured Hartley oscillation frequency f = 1/T (kHz) versus 1 / √((L₁ + L₂) C) (× 10⁵ s⁻¹). The best-fit straight line spans strictly across recorded Hartley points with slope 1 / (2π).'
            : 'Measured Colpitts oscillation frequency f = 1/T (kHz) versus 1 / √(L C_eq) (× 10⁵ s⁻¹), where C_eq = C₁ C₂ / (C₁ + C₂). The best-fit line spans strictly across recorded Colpitts points with slope 1 / (2π).'}
        </p>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[640px] mx-auto h-auto block select-none bg-[#0b1120] rounded-lg border border-slate-800/80"
            role="img"
            aria-label={`${isHartley ? 'Hartley' : 'Colpitts'} oscillator graph of measured frequency f in kHz versus 1 over square root of L C`}
            data-testid={isHartley ? 'hco-graph-hartley-svg' : 'hco-graph-colpitts-svg'}
          >
            {/* Horizontal grid & Y ticks */}
            {yAxis.ticks.map((tick) => {
              const y = toY(tick);
              return (
                <g key={`yt-${tick}`}>
                  <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <line x1={padL - 4} y1={y} x2={padL} y2={y} stroke="#64748b" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid & X ticks */}
            {xAxis.ticks.map((tick) => {
              const x = toX(tick);
              return (
                <g key={`xt-${tick}`}>
                  <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 4} stroke="#64748b" strokeWidth="1" />
                  <text
                    x={x}
                    y={padT + plotH + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.4" />

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={height - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
            >
              {isHartley
                ? '1 / √((L₁ + L₂) C) (× 10⁵ s⁻¹)'
                : '1 / √(L C_eq) (× 10⁵ s⁻¹)'}
            </text>
            <text
              x={16}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
              transform={`rotate(-90 16 ${padT + plotH / 2})`}
            >
              Measured Frequency f (kHz)
            </text>

            {/* Best-fit line strictly within recorded range [minX, maxX] */}
            {activeFit && !summary.benchMismatch && (
              <line
                x1={toX(activeFit.minX)}
                y1={toY(activeFit.slopeKhzPer1e5 * activeFit.minX + activeFit.interceptKhz)}
                x2={toX(activeFit.maxX)}
                y2={toY(activeFit.slopeKhzPer1e5 * activeFit.maxX + activeFit.interceptKhz)}
                stroke="#f59e0b"
                strokeWidth="2.2"
                data-testid="hco-fit-line"
              />
            )}

            {/* Data points */}
            {modeRows.map((r) => (
              <circle
                key={r.id}
                cx={toX(r.invSqrtLc1e5)}
                cy={toY(r.measuredFreqKhz)}
                r="4.5"
                fill={isHartley ? '#34d399' : '#38bdf8'}
                stroke="#0b1120"
                strokeWidth="1.4"
              />
            ))}

            {modeRows.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Record {isHartley ? 'Hartley' : 'Colpitts'} tank readings to plot f vs 1/√(LC)
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-full inline-block ${
                  isHartley ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
              />
              {isHartley ? 'Hartley Measured f = 1/T' : 'Colpitts Measured f = 1/T'}
            </span>
            {activeFit && !summary.benchMismatch && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-4 h-0.5 bg-amber-400 inline-block" />
                Best-Fit Line (Recorded Range Only)
              </span>
            )}
          </div>
          {summary.isUnlocked && activeFit && (
            <span className="text-amber-300" data-testid="hco-graph-slope">
              Slope df / d(1/√LC) = {activeFit.experimentalConst.toFixed(5)}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
