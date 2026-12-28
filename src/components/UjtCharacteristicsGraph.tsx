import React, { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { UjtSummary } from '../utils/ujtCharacteristics';
import { buildAlignedAxis } from '../utils/graphAxis';

interface UjtCharacteristicsGraphProps {
  summary: UjtSummary;
}

export const UjtCharacteristicsGraph: React.FC<UjtCharacteristicsGraphProps> = ({ summary }) => {
  const [tab, setTab] = useState<'emitter' | 'oscillator'>('emitter');

  const W = 620;
  const H = 315;
  const pad = { top: 28, right: 28, bottom: 52, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    if (tab === 'emitter') {
      const xs = summary.emitterReadings.map((r) => r.veV ?? 0);
      const ys = summary.emitterReadings.map((r) => r.ieMa ?? 0);
      return {
        xAxis: buildAlignedAxis(0, xs.length > 0 ? Math.max(2, ...xs) : 10, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, ys.length > 0 ? Math.max(2, ...ys) : 20, 5, { clampMinZero: true }),
      };
    }
    const xs = summary.oscRowMetrics.map((m) => m.invRcPerS);
    const ys = summary.oscRowMetrics.map((m) => m.measuredFreqHz);
    return {
      xAxis: buildAlignedAxis(0, xs.length > 0 ? Math.max(100, ...xs) : 1000, 5, { clampMinZero: true }),
      yAxis: buildAlignedAxis(0, ys.length > 0 ? Math.max(100, ...ys) : 1000, 5, { clampMinZero: true }),
    };
  }, [tab, summary.emitterReadings, summary.oscRowMetrics]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  // Separate cutoff points (I_E ≈ 0) from conducting points so we never draw a misleading line along the I_E = 0 axis
  const { cutoffReadings, conductingReadings } = useMemo(() => {
    const cutoff = summary.emitterReadings.filter(
      (r) => r.region === 'Cutoff' || (r.ieMa ?? 0) <= 0.01
    );
    const conducting = summary.emitterReadings
      .filter((r) => r.region !== 'Cutoff' && (r.ieMa ?? 0) > 0.01)
      .sort((a, b) => (a.ieMa ?? 0) - (b.ieMa ?? 0));
    return { cutoffReadings: cutoff, conductingReadings: conducting };
  }, [summary.emitterReadings]);

  // Emitter polyline strictly across conducting points (Peak -> Negative Resistance -> Valley -> Saturation)
  const emitterPath = useMemo(() => {
    if (conductingReadings.length < 2) return '';
    return conductingReadings
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.veV ?? 0).toFixed(1)} ${toY(r.ieMa ?? 0).toFixed(1)}`)
      .join(' ');
  }, [conductingReadings, xAxis, yAxis]);

  // Strictly bounded OLS fit for f vs 1/(RC) between minX and maxX (zero extrapolation!)
  const oscFitSegment = useMemo(() => {
    if (
      summary.oscSlope === null ||
      summary.oscIntercept === null ||
      summary.oscRowMetrics.length < 2
    ) {
      return null;
    }
    const xs = summary.oscRowMetrics.map((m) => m.invRcPerS);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    if (maxX - minX < 1e-6) return null;
    const y1 = summary.oscSlope * minX + summary.oscIntercept;
    const y2 = summary.oscSlope * maxX + summary.oscIntercept;
    return {
      x1: toX(minX),
      y1: toY(Math.max(yAxis.min, Math.min(yAxis.max, y1))),
      x2: toX(maxX),
      y2: toY(Math.max(yAxis.min, Math.min(yAxis.max, y2))),
    };
  }, [summary.oscSlope, summary.oscIntercept, summary.oscRowMetrics, xAxis, yAxis]);

  const peakPt =
    conductingReadings.length >= 2 && summary.peakRow
      ? {
          x: toX(summary.peakRow.veV!),
          y: toY(summary.peakRow.ieMa!),
          veV: summary.peakRow.veV!,
          ieMa: summary.peakRow.ieMa!,
        }
      : null;

  const valleyPt =
    conductingReadings.length >= 2 && summary.valleyRow && summary.measuredVvV !== null
      ? {
          x: toX(summary.valleyRow.veV!),
          y: toY(summary.valleyRow.ieMa!),
          veV: summary.valleyRow.veV!,
          ieMa: summary.valleyRow.ieMa!,
        }
      : null;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Graph —{' '}
            {tab === 'emitter'
              ? 'Emitter Characteristic (I_E vs V_E)'
              : 'Relaxation Oscillator (f vs 1/(R C))'}
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('emitter')}
            data-testid="ujt-graph-tab-emitter"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'emitter'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            I_E vs V_E ({summary.emitterReadings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('oscillator')}
            data-testid="ujt-graph-tab-osc"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'oscillator'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            f vs 1/(RC) ({summary.oscReadings.length})
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            tab === 'emitter'
              ? 'UJT emitter characteristic plotting emitter current I_E in milliamperes versus emitter voltage V_E in volts with peak and valley points marked'
              : 'UJT relaxation oscillator linear plot of measured frequency f in Hz versus inverse time constant 1/(RC) in inverse seconds'
          }
          data-testid="ujt-graph-svg"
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
                  {tab === 'emitter' ? tick.toFixed(1) : Math.round(tick)}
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
                  {tab === 'emitter' ? tick.toFixed(1) : Math.round(tick)}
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
            {tab === 'emitter' ? 'Emitter Voltage V_E (V)' : 'Inverse Time Constant 1 / (R C) (s⁻¹)'}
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
            {tab === 'emitter' ? 'Emitter Current I_E (mA)' : 'Oscillator Frequency f (Hz)'}
          </text>

          {/* Emitter Curve (conducting region only) + Cutoff Markers + Peak/Valley Markers */}
          {tab === 'emitter' && (
            <g>
              {emitterPath && (
                <path
                  d={emitterPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.4"
                  data-testid="ujt-emitter-curve"
                />
              )}
              {cutoffReadings.map((r) => (
                <circle
                  key={r.id}
                  cx={toX(r.veV ?? 0)}
                  cy={toY(r.ieMa ?? 0)}
                  r="4.5"
                  fill="#0b1120"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  data-testid="ujt-cutoff-point"
                >
                  <title>{`Cutoff: V_E = ${(r.veV ?? 0).toFixed(2)} V, I_E = ${(r.ieMa ?? 0).toFixed(2)} mA`}</title>
                </circle>
              ))}
              {conductingReadings.map((r) => (
                <circle
                  key={r.id}
                  cx={toX(r.veV ?? 0)}
                  cy={toY(r.ieMa ?? 0)}
                  r="4.5"
                  fill="#38bdf8"
                  stroke="#0f172a"
                  strokeWidth="1.4"
                  data-testid="ujt-conducting-point"
                >
                  <title>{`${r.region ?? 'Conducting'}: V_E = ${(r.veV ?? 0).toFixed(2)} V, I_E = ${(r.ieMa ?? 0).toFixed(2)} mA`}</title>
                </circle>
              ))}

              {/* Peak Point Marker */}
              {peakPt && (
                <g data-testid="ujt-peak-marker">
                  <circle cx={peakPt.x} cy={peakPt.y} r="6.5" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
                  <rect
                    x={Math.min(W - pad.right - 108, Math.max(pad.left + 6, peakPt.x - 102))}
                    y={Math.max(pad.top + 4, peakPt.y - 30)}
                    width="104"
                    height="20"
                    rx="4"
                    fill="#0f172a"
                    stroke="#f59e0b"
                    strokeWidth="1.1"
                  />
                  <text
                    x={Math.min(W - pad.right - 56, Math.max(pad.left + 58, peakPt.x - 50))}
                    y={Math.max(pad.top + 17, peakPt.y - 17)}
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize="9.8"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    Peak V_P={peakPt.veV.toFixed(2)}V
                  </text>
                </g>
              )}

              {/* Valley Point Marker */}
              {valleyPt && (
                <g data-testid="ujt-valley-marker">
                  <circle cx={valleyPt.x} cy={valleyPt.y} r="6.5" fill="none" stroke="#10b981" strokeWidth="2.2" />
                  <rect
                    x={Math.min(W - pad.right - 114, valleyPt.x + 12)}
                    y={Math.max(pad.top + 6, Math.min(pad.top + plotH - 26, valleyPt.y - 10))}
                    width="112"
                    height="20"
                    rx="4"
                    fill="#0f172a"
                    stroke="#10b981"
                    strokeWidth="1.1"
                  />
                  <text
                    x={Math.min(W - pad.right - 58, valleyPt.x + 68)}
                    y={Math.max(pad.top + 19, Math.min(pad.top + plotH - 13, valleyPt.y + 3))}
                    textAnchor="middle"
                    fill="#34d399"
                    fontSize="9.8"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    Valley V_V={valleyPt.veV.toFixed(2)}V
                  </text>
                </g>
              )}

              {summary.emitterReadings.length === 0 && (
                <text
                  x={pad.left + plotW / 2}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="12"
                  fontFamily="monospace"
                >
                  Record Emitter Mode readings to plot I_E vs V_E (Peak & Valley)
                </text>
              )}
            </g>
          )}

          {/* Oscillator f vs 1/(RC) Plot */}
          {tab === 'oscillator' && (
            <g>
              {oscFitSegment && (
                <line
                  x1={oscFitSegment.x1}
                  y1={oscFitSegment.y1}
                  x2={oscFitSegment.x2}
                  y2={oscFitSegment.y2}
                  stroke="#f59e0b"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                  data-testid="ujt-osc-fit-line"
                />
              )}
              {summary.oscRowMetrics.map((m) => (
                <circle
                  key={m.id}
                  cx={toX(m.invRcPerS)}
                  cy={toY(m.measuredFreqHz)}
                  r="4.8"
                  fill="#10b981"
                  stroke="#0f172a"
                  strokeWidth="1.4"
                />
              ))}
              {summary.oscSlope !== null && (
                <g>
                  <rect
                    x={pad.left + 12}
                    y={pad.top + 8}
                    width="178"
                    height="22"
                    rx="5"
                    fill="#0f172a"
                    stroke="#f59e0b"
                    strokeWidth="1.1"
                  />
                  <text
                    x={pad.left + 101}
                    y={pad.top + 22}
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize="10.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    Slope = {summary.oscSlope.toFixed(3)}
                  </text>
                </g>
              )}
              {summary.oscRowMetrics.length === 0 && (
                <text
                  x={pad.left + plotW / 2}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="12"
                  fontFamily="monospace"
                >
                  Record Relaxation Oscillator (R, C) readings to plot f vs 1/(R C)
                </text>
              )}
            </g>
          )}
        </svg>
      </div>

      {/* Accurate Legend & Point Summary (strictly reflects plotted points) */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400"
        data-testid="ujt-graph-legend"
      >
        {tab === 'emitter' ? (
          <>
            <div className="flex flex-wrap items-center gap-4">
              {cutoffReadings.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full border-2 border-amber-400 bg-[#0b1120] inline-block"
                    aria-hidden="true"
                  />
                  Cutoff (I_E ≈ 0, unlinked): {cutoffReadings.length} pt
                  {cutoffReadings.length === 1 ? '' : 's'}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" aria-hidden="true" />
                Conducting curve (I_E &gt; 0): {conductingReadings.length} pt
                {conductingReadings.length === 1 ? '' : 's'}
              </span>
            </div>
            <span className="text-slate-300">
              {peakPt
                ? `Peak V_P = ${peakPt.veV.toFixed(2)} V${valleyPt ? ` · Valley V_V = ${valleyPt.veV.toFixed(2)} V` : ''}`
                : 'Record conducting points across Peak & Valley to mark V_P and V_V'}
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" aria-hidden="true" />
              Oscillator RC points: {summary.oscRowMetrics.length}
            </span>
            <span className="text-slate-300">
              {summary.oscSlope !== null
                ? `OLS slope = ${summary.oscSlope.toFixed(4)} across ${summary.oscRowMetrics.length} distinct RC pairs`
                : 'Record ≥ 2 distinct RC pairs to fit linear slope'}
            </span>
          </>
        )}
      </div>
    </section>
  );
};
