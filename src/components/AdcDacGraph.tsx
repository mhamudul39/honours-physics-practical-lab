import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { AdcDacSummary } from '../utils/adcDac';
import { buildAlignedAxis } from '../utils/graphAxis';

interface AdcDacGraphProps {
  summary: AdcDacSummary;
}

export const AdcDacGraph: React.FC<AdcDacGraphProps> = ({ summary }) => {
  const isAdc = summary.recordedMode === 'adc';
  const W = 620;
  const H = 320;
  const pad = { top: 34, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0) {
      if (isAdc) {
        return {
          xAxis: buildAlignedAxis(0, summary.recordedVref ?? 5, 5, { clampMinZero: true }),
          yAxis: buildAlignedAxis(0, 15, 5, { clampMinZero: true, fixedStep: 3 }),
        };
      }
      return {
        xAxis: buildAlignedAxis(0, 15, 5, { clampMinZero: true, fixedStep: 3 }),
        yAxis: buildAlignedAxis(0, summary.recordedVref ?? 5, 5, { clampMinZero: true }),
      };
    }

    const xs = pts.map((r) => (isAdc ? r.vIn : r.code));
    const ys = pts.map((r) => (isAdc ? r.code : r.vOut));
    const rawMinX = Math.min(...xs);
    const rawMaxX = Math.max(...xs);
    const rawMinY = Math.min(...ys);
    const rawMaxY = Math.max(...ys);

    const xBuilt = isAdc
      ? buildAlignedAxis(rawMinX, Math.max(rawMaxX, rawMinX + 0.5), 5, { clampMinZero: true })
      : buildAlignedAxis(rawMinX, Math.max(rawMaxX, rawMinX + 2), 5, { clampMinZero: true });

    const yBuilt = isAdc
      ? buildAlignedAxis(rawMinY, Math.max(rawMaxY, rawMinY + 2), 5, { clampMinZero: true })
      : buildAlignedAxis(rawMinY, Math.max(rawMaxY, rawMinY + 0.5), 5, { clampMinZero: true });

    return { xAxis: xBuilt, yAxis: yBuilt };
  }, [summary.sortedReadings, isAdc, summary.recordedVref]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  // Staircase transfer curve strictly bounded by recorded data
  const staircasePath = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length < 2) return '';
    const getX = (r: (typeof pts)[number]) => (isAdc ? r.vIn : r.code);
    const getY = (r: (typeof pts)[number]) => (isAdc ? r.code : r.vOut);
    let d = `M ${toX(getX(pts[0])).toFixed(1)} ${toY(getY(pts[0])).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prevY = toY(getY(pts[i - 1]));
      const currX = toX(getX(pts[i]));
      const currY = toY(getY(pts[i]));
      d += ` L ${currX.toFixed(1)} ${prevY.toFixed(1)} L ${currX.toFixed(1)} ${currY.toFixed(1)}`;
    }
    return d;
  }, [summary.sortedReadings, isAdc, xAxis, yAxis]);

  // OLS best-fit line strictly spanning recorded [minX, maxX] (no extrapolation!)
  const fitSegment = useMemo(() => {
    const pts = summary.sortedReadings;
    if (!summary.isUnlocked || summary.olsSlope === null || summary.olsIntercept === null || pts.length < 2) {
      return null;
    }
    const xs = pts.map((r) => (isAdc ? r.vIn : r.code));
    const x1 = Math.min(...xs);
    const x2 = Math.max(...xs);
    const y1 = summary.olsSlope * x1 + summary.olsIntercept;
    const y2 = summary.olsSlope * x2 + summary.olsIntercept;
    return {
      x1: toX(x1),
      y1: Math.max(pad.top, Math.min(pad.top + plotH, toY(y1))),
      x2: toX(x2),
      y2: Math.max(pad.top, Math.min(pad.top + plotH, toY(y2))),
    };
  }, [summary, isAdc, xAxis, yAxis]);

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            {isAdc
              ? 'Live ADC Transfer Characteristic — Digital Code D vs Analog Input V_in'
              : 'Live DAC Transfer Characteristic — Output Voltage V_out vs Digital Code D'}
          </h2>
        </div>
        {summary.isUnlocked && summary.measuredLsbV !== null && (
          <span className="text-xs font-mono text-emerald-300">
            Measured 1 LSB = {summary.measuredLsbV.toFixed(4)} V
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Live staircase transfer characteristic plot for 4-bit DAC or 4-bit ADC converter"
          data-testid="adcdac-graph-svg"
        >
          {/* Vertical Gridlines & X Ticks */}
          {xAxis.ticks.map((t) => {
            const px = toX(t);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {t.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Horizontal Gridlines & Y Ticks */}
          {yAxis.ticks.map((t) => {
            const py = toY(t);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={W - pad.right}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {t.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Linear Best-Fit Reference Segment (within data range only) */}
          {fitSegment && (
            <line
              x1={fitSegment.x1}
              y1={fitSegment.y1}
              x2={fitSegment.x2}
              y2={fitSegment.y2}
              stroke="#fbbf24"
              strokeWidth="1.8"
              strokeDasharray="5 4"
              data-testid="adcdac-fit-line"
            />
          )}

          {/* Staircase Transfer Path */}
          {staircasePath && (
            <path
              d={staircasePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              data-testid="adcdac-staircase-path"
            />
          )}

          {/* Recorded Data Points */}
          {summary.sortedReadings.map((r, idx) => {
            const cx = toX(isAdc ? r.vIn : r.code);
            const cy = toY(isAdc ? r.code : r.vOut);
            return (
              <circle
                key={r.id}
                cx={cx}
                cy={cy}
                r="4.5"
                fill="#10b981"
                stroke="#0b1120"
                strokeWidth="1.3"
                data-testid={`adcdac-point-${idx}`}
              />
            );
          })}

          {/* Legend */}
          {summary.sortedReadings.length >= 2 && (
            <g transform={`translate(${pad.left + 12}, ${pad.top + 8})`}>
              <rect x="0" y="0" width="212" height="22" rx="4" fill="#0f172a" fillOpacity="0.88" stroke="#334155" strokeWidth="1" />
              <line x1="8" y1="11" x2="24" y2="11" stroke="#38bdf8" strokeWidth="2.2" />
              <text x="29" y="14.5" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
                Staircase
              </text>
              <line x1="100" y1="11" x2="116" y2="11" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 3" />
              <text x="121" y="14.5" fill="#fde68a" fontSize="9.5" fontFamily="monospace">
                Linear Fit
              </text>
            </g>
          )}

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 8}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            {isAdc ? 'Analog Input Voltage V_in (V)' : '4-Bit Digital Input Code D (0–15)'}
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
            {isAdc ? 'Digital Output Code D' : 'Analog Output V_out (V)'}
          </text>

          {summary.sortedReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Switch Power ON & record ≥3 converter points to plot transfer curve
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
