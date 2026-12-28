import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  XRAY_CRYSTALS,
  XraySummary,
  computeDetectorIntensityCps,
} from '../utils/xrayBragg';

interface XrayBraggGraphProps {
  summary: XraySummary;
}

export const XrayBraggGraph: React.FC<XrayBraggGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 316;
  const pad = { top: 42, right: 26, bottom: 52, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const plot = useMemo(() => {
    const pts = summary.sortedReadings;
    if (pts.length === 0 || !summary.recordedSetup) {
      return {
        xAxis: buildAlignedAxis(20, 120, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, 4500, 5, { clampMinZero: true }),
        tracePath: '',
      };
    }

    const xs = pts.map((r) => r.twoThetaDeg);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);

    // Sample diffractogram curve strictly inside [minX, maxX] (zero extrapolation past data)
    const { crystalId, wavelengthAngstrom } = summary.recordedSetup;
    const samples: { x: number; y: number }[] = [];
    if (maxX > minX + 0.05) {
      const nSteps = 220;
      for (let i = 0; i <= nSteps; i++) {
        const xv = minX + (i / nSteps) * (maxX - minX);
        samples.push({
          x: xv,
          y: computeDetectorIntensityCps(crystalId, wavelengthAngstrom, xv),
        });
      }
      // Ensure exact recorded peak points are included in the curve trace
      for (const r of pts) {
        samples.push({ x: r.twoThetaDeg, y: r.intensityCps });
      }
      samples.sort((a, b) => a.x - b.x);
    }

    const maxY = Math.max(
      ...pts.map((r) => r.intensityCps),
      ...samples.map((s) => s.y),
      200
    );

    const xAxis = buildAlignedAxis(
      Math.max(0, minX - (maxX === minX ? 10 : 0)),
      maxX + (maxX === minX ? 10 : 0),
      5,
      { clampMinZero: true }
    );
    const yAxis = buildAlignedAxis(0, maxY * 1.15, 5, { clampMinZero: true });

    const toX = (xv: number) =>
      pad.left + ((xv - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
    const toY = (yv: number) =>
      pad.top + plotH - ((yv - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

    const tracePath =
      samples.length >= 2
        ? samples
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
            .join(' ')
        : '';

    return { xAxis, yAxis, tracePath };
  }, [summary.sortedReadings, summary.recordedSetup, plotW, plotH, pad.left, pad.top]);

  const toX = (xv: number) =>
    pad.left + ((xv - plot.xAxis.min) / Math.max(1e-9, plot.xAxis.max - plot.xAxis.min)) * plotW;
  const toY = (yv: number) =>
    pad.top + plotH - ((yv - plot.yAxis.min) / Math.max(1e-9, plot.yAxis.max - plot.yAxis.min)) * plotH;

  const sampleLabel = summary.recordedSetup
    ? XRAY_CRYSTALS[summary.recordedSetup.crystalId].shortLabel
    : 'Crystal';

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              X-Ray Diffractogram: Intensity vs 2θ ({sampleLabel})
            </h2>
          </div>
          {summary.meanDAngstrom !== null && (
            <span className="text-xs font-mono text-emerald-300">
              Mean d = {summary.meanDAngstrom.toFixed(4)} Å ({summary.sortedReadings.length} peaks marked)
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="X-ray diffraction intensity versus detector angle 2 theta graph with recorded Bragg peaks marked"
            data-testid="xrd-graph-svg"
          >
            {/* Legend cleanly above top gridline */}
            <g transform={`translate(${pad.left}, 8)`}>
              <rect
                x="0"
                y="0"
                width="412"
                height="22"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.95"
                stroke="#334155"
                strokeWidth="1"
              />
              <line x1="12" y1="11" x2="34" y2="11" stroke="#38bdf8" strokeWidth="2.1" />
              <text x="40" y="14.5" fill="#bae6fd" fontSize="9.2" fontFamily="monospace">
                Diffracted Intensity I(2θ)
              </text>
              <circle cx="232" cy="11" r="4.2" fill="#fbbf24" />
              <text x="242" y="14.5" fill="#fde68a" fontSize="9.2" fontFamily="monospace">
                Recorded Bragg Peaks (n)
              </text>
            </g>

            {/* X Grid & Ticks */}
            {plot.xAxis.ticks.map((xv) => {
              const px = toX(xv);
              return (
                <g key={`xx-${xv}`}>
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
                    fontSize="10.8"
                    fontFamily="monospace"
                  >
                    {xv.toFixed(plot.xAxis.decimals)}°
                  </text>
                </g>
              );
            })}

            {/* Y Grid & Ticks */}
            {plot.yAxis.ticks.map((yv) => {
              const py = toY(yv);
              return (
                <g key={`xy-${yv}`}>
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
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    {yv.toFixed(plot.yAxis.decimals)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={pad.left}
              y1={pad.top}
              x2={pad.left}
              y2={pad.top + plotH}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={pad.left}
              y1={pad.top + plotH}
              x2={W - pad.right}
              y2={pad.top + plotH}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Bounded XRD Spectrum Curve */}
            {plot.tracePath && (
              <path
                d={plot.tracePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.1"
                data-testid="xrd-spectrum-curve"
              />
            )}

            {/* Recorded Bragg Peak Markers & Order Labels */}
            {summary.sortedReadings.map((r, idx) => {
              const px = toX(r.twoThetaDeg);
              const py = toY(r.intensityCps);
              const labelY = Math.max(pad.top + 12, py - 10);
              const anchor = px > W - pad.right - 36 ? 'end' : px < pad.left + 36 ? 'start' : 'middle';
              return (
                <g key={r.id}>
                  <line
                    x1={px}
                    y1={py}
                    x2={px}
                    y2={pad.top + plotH}
                    stroke="#fbbf24"
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                    opacity="0.65"
                  />
                  <circle
                    cx={px}
                    cy={py}
                    r="5.2"
                    fill="#fbbf24"
                    stroke="#0b1120"
                    strokeWidth="1.5"
                    data-testid={`xrd-peak-pt-${idx}`}
                  />
                  <text
                    x={px}
                    y={labelY}
                    textAnchor={anchor}
                    fill="#fde68a"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    n={r.orderN} ({r.twoThetaDeg.toFixed(1)}°)
                  </text>
                </g>
              );
            })}

            {/* Axis Labels */}
            <text
              x={pad.left + plotW / 2}
              y={H - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
            >
              Detector Angle 2θ (degrees)
            </text>
            <text
              x={18}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="600"
              transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
            >
              Intensity I (cps)
            </text>

            {summary.sortedReadings.length === 0 && (
              <text
                x={pad.left + plotW / 2}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Switch X-Ray HV ON &amp; record ≥3 Bragg peaks to plot Intensity vs 2θ
              </text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
