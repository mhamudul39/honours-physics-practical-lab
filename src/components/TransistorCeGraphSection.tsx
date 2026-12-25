import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  MIN_DISTINCT_IB_VALUES,
  SAFE_MAX_VCE_V,
  TransistorReading,
  TransistorSummary,
  sampleInputCurve,
  sampleOutputCurve,
} from '../utils/transistorCe';

interface TransistorCeGraphSectionProps {
  readings: TransistorReading[];
  summary: TransistorSummary;
}

const FAMILY_COLORS = [
  '#38bdf8', // sky
  '#34d399', // emerald
  '#fbbf24', // amber
  '#f472b6', // pink
  '#a78bfa', // violet
  '#fb923c', // orange
];

const OUT_W = 680;
const OUT_H = 340;
const PAD = { top: 26, right: 26, bottom: 54, left: 68 };

const IN_W = 680;
const IN_H = 290;

export const TransistorCeGraphSection: React.FC<
  TransistorCeGraphSectionProps
> = ({ readings, summary }) => {
  const outputReadings = useMemo(
    () => readings.filter((r) => r.mode === 'output'),
    [readings]
  );
  const inputReadings = useMemo(
    () => readings.filter((r) => r.mode === 'input'),
    [readings]
  );

  // Group output readings by distinct I_B (rounded μA) for family curves
  const outputFamilies = useMemo(() => {
    const map = new Map<number, TransistorReading[]>();
    for (const r of outputReadings) {
      const key = Math.round(r.ibUa);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([ibUa, pts], idx) => ({
        ibUa,
        color: FAMILY_COLORS[idx % FAMILY_COLORS.length],
        points: [...pts].sort((a, b) => a.vceV - b.vceV),
      }));
  }, [outputReadings]);

  // Group input readings by fixed V_CE (rounded 0.5 V)
  const inputGroups = useMemo(() => {
    const map = new Map<number, TransistorReading[]>();
    for (const r of inputReadings) {
      const key = Math.round(r.vceV * 2) / 2;
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([vceV, pts], idx) => ({
        vceV,
        color: FAMILY_COLORS[idx % FAMILY_COLORS.length],
        points: [...pts].sort((a, b) => a.vbeV - b.vbeV),
      }));
  }, [inputReadings]);

  // Output axes (strict equal-step non-skipping ticks via buildAlignedAxis)
  const outXMaxRaw = Math.max(
    10,
    ...outputReadings.map((r) => r.vceV)
  );
  const outYMaxRaw = Math.max(
    8,
    ...outputReadings.map((r) => r.icMa * 1.15)
  );
  const outXAxis = useMemo(
    () => buildAlignedAxis(0, outXMaxRaw, 6, { clampMinZero: true }),
    [outXMaxRaw]
  );
  const outYAxis = useMemo(
    () => buildAlignedAxis(0, outYMaxRaw, 5, { clampMinZero: true }),
    [outYMaxRaw]
  );

  // Input axes (strict equal-step non-skipping ticks via buildAlignedAxis)
  const inXMaxRaw = Math.max(0.8, ...inputReadings.map((r) => r.vbeV));
  const inYMaxRaw = Math.max(
    80,
    ...inputReadings.map((r) => r.ibUa * 1.15)
  );
  const inXAxis = useMemo(
    () => buildAlignedAxis(0, inXMaxRaw, 4, { clampMinZero: true }),
    [inXMaxRaw]
  );
  const inYAxis = useMemo(
    () => buildAlignedAxis(0, inYMaxRaw, 5, { clampMinZero: true }),
    [inYMaxRaw]
  );

  const outPlotW = OUT_W - PAD.left - PAD.right;
  const outPlotH = OUT_H - PAD.top - PAD.bottom;
  const outToX = (v: number) =>
    PAD.left + ((v - outXAxis.min) / (outXAxis.max - outXAxis.min)) * outPlotW;
  const outToY = (ic: number) =>
    PAD.top + outPlotH - ((ic - outYAxis.min) / (outYAxis.max - outYAxis.min)) * outPlotH;

  const inPlotW = IN_W - PAD.left - PAD.right;
  const inPlotH = IN_H - PAD.top - PAD.bottom;
  const inToX = (v: number) =>
    PAD.left + ((v - inXAxis.min) / (inXAxis.max - inXAxis.min)) * inPlotW;
  const inToY = (ib: number) =>
    PAD.top + inPlotH - ((ib - inYAxis.min) / (inYAxis.max - inYAxis.min)) * inPlotH;

  const buildPolyline = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <section id="graph" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          Live Characteristic Curves (Output Family I_C vs V_CE &amp; Input I_B vs V_BE)
        </h2>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked
            ? `${summary.distinctActiveIbCount} distinct I_B curves recorded · β_dc = ${summary.meanBetaDc?.toFixed(1)}`
            : `Record active-region output points for ${MIN_DISTINCT_IB_VALUES} distinct I_B values (${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES})`}
        </span>
      </div>

      {/* ==================== 1. OUTPUT CHARACTERISTICS FAMILY CURVES ==================== */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-emerald-300">
            Output Characteristics Family: Collector Current I_C (mA) vs V_CE (V)
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            {outputFamilies.length === 0 ? (
              <span className="text-slate-400">No output readings yet</span>
            ) : (
              outputFamilies.map((fam) => (
                <span
                  key={fam.ibUa}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-700 bg-slate-900 text-slate-200"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: fam.color }}
                  />
                  I_B = {fam.ibUa} μA ({fam.points.length})
                </span>
              ))
            )}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${OUT_W} ${OUT_H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Output characteristics graph plotting collector current I_C in milliamperes versus collector-emitter voltage V_CE in volts for different base currents I_B"
          data-testid="ce-output-graph-svg"
        >
          <rect width={OUT_W} height={OUT_H} rx="8" fill="#0b1120" />

          {/* Grid lines & equal-step X ticks */}
          {outXAxis.ticks.map((tick) => {
            const x = outToX(tick);
            return (
              <g key={`ox-${tick}`}>
                <line
                  x1={x}
                  y1={PAD.top}
                  x2={x}
                  y2={PAD.top + outPlotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={PAD.top + outPlotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="ce-out-x-tick"
                >
                  {tick.toFixed(outXAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Grid lines & equal-step Y ticks */}
          {outYAxis.ticks.map((tick) => {
            const y = outToY(tick);
            return (
              <g key={`oy-${tick}`}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={PAD.left + outPlotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="ce-out-y-tick"
                >
                  {tick.toFixed(outYAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={PAD.left}
            y1={PAD.top}
            x2={PAD.left}
            y2={PAD.top + outPlotH}
            stroke="#475569"
            strokeWidth="1.6"
          />
          <line
            x1={PAD.left}
            y1={PAD.top + outPlotH}
            x2={PAD.left + outPlotW}
            y2={PAD.top + outPlotH}
            stroke="#475569"
            strokeWidth="1.6"
          />

          {/* Axis Labels (Unclipped) */}
          <text
            x={PAD.left + outPlotW / 2}
            y={OUT_H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Collector-Emitter Voltage V_CE (V)
          </text>
          <text
            x={18}
            y={PAD.top + outPlotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${PAD.top + outPlotH / 2})`}
            data-testid="ce-out-y-axis-label"
          >
            Collector Current I_C (mA)
          </text>

          {/* Theoretical Family Curves — ONLY rendered after >= 3 distinct I_B readings unlock! */}
          {summary.unlocked &&
            outputFamilies.map((fam) => {
              const sampled = sampleOutputCurve(
                fam.ibUa,
                Math.min(outXAxis.max, SAFE_MAX_VCE_V)
              )
                .filter((p) => p.y <= outYAxis.max)
                .map((p) => ({ x: outToX(p.x), y: outToY(p.y) }));
              if (sampled.length < 2) return null;
              const lastPt = sampled[sampled.length - 1];
              return (
                <g key={`fam-curve-${fam.ibUa}`}>
                  <polyline
                    points={buildPolyline(sampled)}
                    fill="none"
                    stroke={fam.color}
                    strokeWidth="2"
                    strokeOpacity="0.85"
                    data-testid={`ce-family-curve-${fam.ibUa}`}
                  />
                  <text
                    x={Math.min(lastPt.x - 4, PAD.left + outPlotW - 4)}
                    y={Math.max(PAD.top + 14, lastPt.y - 6)}
                    textAnchor="end"
                    fill={fam.color}
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    {fam.ibUa} μA
                  </text>
                </g>
              );
            })}

          {/* Connect recorded points within each I_B family only before smooth family curves unlock */}
          {!summary.unlocked &&
            outputFamilies.map((fam) => {
              if (fam.points.length < 2) return null;
              const poly = buildPolyline(
                fam.points.map((r) => ({ x: outToX(r.vceV), y: outToY(r.icMa) }))
              );
              return (
                <polyline
                  key={`fam-poly-${fam.ibUa}`}
                  points={poly}
                  fill="none"
                  stroke={fam.color}
                  strokeWidth="2"
                  strokeDasharray="5 3"
                  strokeOpacity="0.85"
                />
              );
            })}

          {/* Plotted Measured Output Points */}
          {outputFamilies.map((fam) =>
            fam.points.map((r) => (
              <circle
                key={`out-pt-${r.id}`}
                cx={outToX(r.vceV)}
                cy={outToY(r.icMa)}
                r="5"
                fill={fam.color}
                stroke="#0b1120"
                strokeWidth="1.6"
                data-testid="ce-out-point"
              />
            ))
          )}

          {outputReadings.length === 0 && (
            <text
              x={PAD.left + outPlotW / 2}
              y={PAD.top + outPlotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch Power ON &amp; record output readings for ≥ 3 I_B values
            </text>
          )}
        </svg>
      </div>

      {/* ==================== 2. INPUT CHARACTERISTICS (I_B vs V_BE) ==================== */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-sky-300">
            Input Characteristics: Base Current I_B (μA) vs Base-Emitter Voltage V_BE (V)
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            {inputGroups.length === 0 ? (
              <span className="text-slate-400">
                Switch simulation to Input Mode to plot I_B vs V_BE
              </span>
            ) : (
              inputGroups.map((grp) => (
                <span
                  key={grp.vceV}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-700 bg-slate-900 text-slate-200"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: grp.color }}
                  />
                  V_CE = {grp.vceV.toFixed(1)} V ({grp.points.length})
                </span>
              ))
            )}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${IN_W} ${IN_H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Input characteristics graph plotting base current I_B in microamperes versus base-emitter voltage V_BE in volts"
          data-testid="ce-input-graph-svg"
        >
          <rect width={IN_W} height={IN_H} rx="8" fill="#0b1120" />

          {inXAxis.ticks.map((tick) => {
            const x = inToX(tick);
            return (
              <g key={`ix-${tick}`}>
                <line
                  x1={x}
                  y1={PAD.top}
                  x2={x}
                  y2={PAD.top + inPlotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={PAD.top + inPlotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="ce-in-x-tick"
                >
                  {tick.toFixed(inXAxis.decimals)}
                </text>
              </g>
            );
          })}

          {inYAxis.ticks.map((tick) => {
            const y = inToY(tick);
            return (
              <g key={`iy-${tick}`}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={PAD.left + inPlotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="ce-in-y-tick"
                >
                  {tick.toFixed(inYAxis.decimals)}
                </text>
              </g>
            );
          })}

          <line
            x1={PAD.left}
            y1={PAD.top}
            x2={PAD.left}
            y2={PAD.top + inPlotH}
            stroke="#475569"
            strokeWidth="1.6"
          />
          <line
            x1={PAD.left}
            y1={PAD.top + inPlotH}
            x2={PAD.left + inPlotW}
            y2={PAD.top + inPlotH}
            stroke="#475569"
            strokeWidth="1.6"
          />

          <text
            x={PAD.left + inPlotW / 2}
            y={IN_H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            Base-Emitter Voltage V_BE (V)
          </text>
          <text
            x={18}
            y={PAD.top + inPlotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${PAD.top + inPlotH / 2})`}
            data-testid="ce-in-y-axis-label"
          >
            Base Current I_B (μA)
          </text>

          {/* Reference diode input curve only when >= 3 input points recorded */}
          {inputGroups.map((grp) => {
            if (grp.points.length < 3) return null;
            const sampled = sampleInputCurve(grp.vceV)
              .filter((p) => p.x <= inXAxis.max && p.y <= inYAxis.max)
              .map((p) => ({ x: inToX(p.x), y: inToY(p.y) }));
            if (sampled.length < 2) return null;
            return (
              <polyline
                key={`in-ref-${grp.vceV}`}
                points={buildPolyline(sampled)}
                fill="none"
                stroke={grp.color}
                strokeWidth="2.2"
                strokeOpacity="0.9"
                data-testid="ce-input-curve"
              />
            );
          })}

          {inputGroups.map((grp) =>
            grp.points.map((r) => (
              <circle
                key={`in-pt-${r.id}`}
                cx={inToX(r.vbeV)}
                cy={inToY(r.ibUa)}
                r="5"
                fill={grp.color}
                stroke="#0b1120"
                strokeWidth="1.6"
                data-testid="ce-in-point"
              />
            ))
          )}

          {inputReadings.length === 0 && (
            <text
              x={PAD.left + inPlotW / 2}
              y={PAD.top + inPlotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch to Input Characteristics (I_B vs V_BE) to plot input knee
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
