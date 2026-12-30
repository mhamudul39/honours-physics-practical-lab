import React, { useMemo, useState } from 'react';
import type { MatlabExecutionResult, MatlabReading } from '../utils/matlabEquationsGraphs';

interface MatlabEquationsGraphsGraphProps {
  readings: MatlabReading[];
  activeResult: MatlabExecutionResult | null;
}

export const MatlabEquationsGraphsGraph: React.FC<MatlabEquationsGraphsGraphProps> = ({
  readings,
  activeResult,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const inspectedReading = useMemo(() => {
    if (readings.length === 0) return null;
    if (selectedId) {
      const match = readings.find((r) => r.id === selectedId);
      if (match) return match;
    }
    // Prefer the latest function-plot reading if present, otherwise the most recent reading
    const plotReadings = readings.filter((r) => r.taskType === 'function-plot' && r.plotData);
    if (plotReadings.length > 0) return plotReadings[plotReadings.length - 1];
    return readings[readings.length - 1];
  }, [readings, selectedId]);

  const plotData = inspectedReading?.plotData ?? activeResult?.plotData ?? null;
  const sourceTag = inspectedReading
    ? `Recorded Task: ${inspectedReading.taskLabel}`
    : activeResult?.plotData
      ? `Live Preview: ${activeResult.taskLabel}`
      : 'No MATLAB figure plotted yet';

  // Plot geometry (viewBox 0 0 760 350)
  const padL = 74;
  const padR = 32;
  const padT = 44;
  const padB = 58;
  const plotW = 760 - padL - padR; // 654
  const plotH = 350 - padT - padB; // 248

  const geom = useMemo(() => {
    if (!plotData || plotData.points.length === 0) return null;

    const xMin = plotData.xMin;
    const xMax = Math.max(xMin + 0.1, plotData.xMax);

    const yVals: number[] = [];
    for (const pt of plotData.points) {
      yVals.push(pt.y1);
      if (plotData.y2Label) yVals.push(pt.y2);
    }
    if (plotData.markers) {
      for (const m of plotData.markers) yVals.push(m.y);
    }

    const rawMin = Math.min(...yVals, 0);
    const rawMax = Math.max(...yVals, 0);
    const rawSpan = Math.max(1, rawMax - rawMin);
    const padY = rawSpan * 0.12;
    const yMin = rawMin < 0 ? Math.floor((rawMin - padY) * 10) / 10 : 0;
    const yMax = Math.ceil((rawMax + padY) * 10) / 10;

    const xOf = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const yOf = (y: number) => padT + plotH - ((y - yMin) / Math.max(0.001, yMax - yMin)) * plotH;

    const makeTicks = (lo: number, hi: number, count: number) =>
      Array.from({ length: count }, (_, i) => {
        const val = lo + ((hi - lo) * i) / (count - 1);
        return {
          val,
          label: Math.abs(val) < 1e-9 ? '0' : Number(val.toFixed(2)).toString(),
        };
      });

    const isBarLike = plotData.points.length <= 5;
    const path1 = !isBarLike
      ? plotData.points
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.x).toFixed(1)} ${yOf(p.y1).toFixed(1)}`)
          .join(' ')
      : '';
    const path2 =
      !isBarLike && plotData.y2Label
        ? plotData.points
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.x).toFixed(1)} ${yOf(p.y2).toFixed(1)}`)
            .join(' ')
        : '';

    return {
      xMin,
      xMax,
      yMin,
      yMax,
      xTicks: makeTicks(xMin, xMax, 5),
      yTicks: makeTicks(yMin, yMax, 5),
      xOf,
      yOf,
      isBarLike,
      path1,
      path2,
    };
  }, [plotData]);

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: MATLAB Figure Window
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {plotData
              ? `${plotData.title} — labelled axes, grid, legend, and analytical verification markers`
              : 'Switch Workstation ON and run or record a MATLAB task to display its Figure Window plot.'}
          </p>
        </div>

        <div className="text-xs font-mono text-sky-300 bg-sky-500/10 border border-sky-500/30 rounded-lg px-2.5 py-1.5">
          {sourceTag}
        </div>
      </div>

      {readings.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono text-slate-400 mr-1">Inspect Recorded Figure:</span>
          {readings.map((r, idx) => {
            const active = inspectedReading?.id === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                    : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                #{idx + 1}{' '}
                {r.taskType === 'polynomial'
                  ? 'Roots'
                  : r.taskType === 'linear-system'
                    ? 'A\\b'
                    : 'Plot'}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox="0 0 760 350"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={plotData ? plotData.title : 'Empty MATLAB Figure Window'}
          data-testid="matlab-graph-svg"
        >
          <rect x="0" y="0" width="760" height="350" rx="10" fill="#070d1a" />

          {geom && plotData ? (
            <>
              {/* Title */}
              <text
                x={padL + plotW / 2}
                y="24"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="13"
                fontFamily="monospace"
                fontWeight="700"
              >
                {plotData.title}
              </text>

              {/* Plot Frame */}
              <rect
                x={padL}
                y={padT}
                width={plotW}
                height={plotH}
                fill="#0b1326"
                stroke="#334155"
                strokeWidth="1.2"
              />

              {/* Grid & Ticks */}
              {geom.yTicks.map((tk, i) => {
                const y = geom.yOf(tk.val);
                return (
                  <g key={`y-${i}`}>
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

              {geom.xTicks.map((tk, i) => {
                const x = geom.xOf(tk.val);
                return (
                  <g key={`x-${i}`}>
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

              {/* Zero horizontal reference line */}
              {geom.yMin <= 0 && geom.yMax >= 0 && (
                <line
                  x1={padL}
                  y1={geom.yOf(0)}
                  x2={padL + plotW}
                  y2={geom.yOf(0)}
                  stroke="#475569"
                  strokeWidth="1.4"
                />
              )}

              {/* Curves or Bars */}
              {geom.isBarLike ? (
                plotData.points.map((pt, i) => {
                  const cx = geom.xOf(pt.x);
                  const y0 = geom.yOf(0);
                  const y1 = geom.yOf(pt.y1);
                  const y2 = geom.yOf(pt.y2);
                  return (
                    <g key={i}>
                      <rect
                        x={cx - 24}
                        y={Math.min(y0, y1)}
                        width="20"
                        height={Math.max(2, Math.abs(y1 - y0))}
                        fill="#38bdf8"
                        rx="3"
                      />
                      {plotData.y2Label && (
                        <rect
                          x={cx + 4}
                          y={Math.min(y0, y2)}
                          width="20"
                          height={Math.max(2, Math.abs(y2 - y0))}
                          fill="#fbbf24"
                          rx="3"
                        />
                      )}
                    </g>
                  );
                })
              ) : (
                <>
                  {geom.path1 && (
                    <path
                      d={geom.path1}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                  )}
                  {geom.path2 && (
                    <path
                      d={geom.path2}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2.2"
                      strokeDasharray="7 4"
                      strokeLinejoin="round"
                    />
                  )}
                </>
              )}

              {/* Verification / Root Markers */}
              {plotData.markers?.map((m, i) => {
                const mx = geom.xOf(m.x);
                const my = geom.yOf(m.y);
                return (
                  <g key={`mk-${i}`}>
                    <circle
                      cx={mx}
                      cy={my}
                      r="5.5"
                      fill="#10b981"
                      stroke="#ecfdf5"
                      strokeWidth="1.5"
                    />
                    <text
                      x={Math.min(padL + plotW - 44, Math.max(padL + 44, mx))}
                      y={my > padT + 26 ? my - 11 : my + 19}
                      textAnchor="middle"
                      fill="#6ee7b7"
                      fontSize="10.5"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}

              {/* Legend */}
              <g transform={`translate(${padL + plotW - 210}, ${padT + 10})`}>
                <rect
                  x="0"
                  y="0"
                  width="198"
                  height={plotData.y2Label ? 44 : 26}
                  rx="6"
                  fill="#070d1a"
                  fillOpacity="0.9"
                  stroke="#334155"
                />
                <line x1="10" y1="13" x2="32" y2="13" stroke="#38bdf8" strokeWidth="2.6" />
                <text x="38" y="17" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace">
                  {plotData.y1Label.slice(0, 22)}
                </text>
                {plotData.y2Label && (
                  <>
                    <line
                      x1="10"
                      y1="31"
                      x2="32"
                      y2="31"
                      stroke="#fbbf24"
                      strokeWidth="2.2"
                      strokeDasharray="6 3"
                    />
                    <text x="38" y="35" fill="#fde68a" fontSize="10.5" fontFamily="monospace">
                      {plotData.y2Label.slice(0, 22)}
                    </text>
                  </>
                )}
              </g>

              {/* Axis Labels */}
              <text
                x={padL + plotW / 2}
                y={340}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="700"
              >
                {plotData.xLabel}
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
                {plotData.yLabel}
              </text>
            </>
          ) : (
            <text
              x="380"
              y="180"
              textAnchor="middle"
              fill="#64748b"
              fontSize="13.5"
              fontFamily="monospace"
            >
              Switch Workstation ON and run a MATLAB task to render Figure 1
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
