import React, { useMemo } from 'react';
import {
  XRD_CUBIC_SAMPLES,
  XRD_IDX_MIN_PEAKS,
  type XrdCubicReading,
  type XrdCubicSummary,
} from '../utils/xrdIndexingCubic';

interface XrdIndexingCubicGraphProps {
  readings: XrdCubicReading[];
  summary: XrdCubicSummary;
}

export const XrdIndexingCubicGraph: React.FC<XrdIndexingCubicGraphProps> = ({
  readings,
  summary,
}) => {
  const recordedSpec = XRD_CUBIC_SAMPLES[summary.recordedSetup.sampleId];
  const xMin = recordedSpec.scanMinDeg;
  const xMax = recordedSpec.scanMaxDeg;

  // Graph 1: Intensity vs 2theta constructed solely from recorded peaks (plus clean baseline)
  const W = 720;
  const H = 300;
  const padL = 66;
  const padR = 26;
  const padT = 34;
  const padB = 52;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX1 = (deg: number) => padL + ((deg - xMin) / (xMax - xMin)) * plotW;
  const mapY1 = (intensity: number) => padT + plotH - (intensity / 118) * plotH;

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg),
    [readings]
  );

  // Build realistic continuous diffractogram profile strictly from the recorded peaks
  const recordedProfilePath = useMemo(() => {
    const pts: string[] = [];
    const step = 0.25;
    for (let deg = xMin; deg <= xMax + 1e-6; deg += step) {
      let y = 2.0;
      for (const r of sortedReadings) {
        const dx = deg - r.twoThetaDeg;
        const hw = 0.35;
        const shape = 0.65 * Math.exp(-Math.LN2 * (dx / hw) ** 2) + 0.35 / (1 + (dx / hw) ** 2);
        y += Math.max(0, r.relativeIntensity - 2.0) * shape;
      }
      const clampedY = Math.min(100, y);
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapX1(deg).toFixed(1)} ${mapY1(clampedY).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [sortedReadings, xMin, xMax]);

  const xTicks1 = useMemo(() => {
    const step = xMax - xMin <= 70 ? 10 : 20;
    const ticks: number[] = [];
    for (let v = xMin; v <= xMax; v += step) ticks.push(v);
    return ticks;
  }, [xMin, xMax]);

  const yTicks1 = [0, 25, 50, 75, 100];

  // Graph 2: sin²θ vs (h² + k² + l²) through origin
  const maxN = useMemo(() => {
    if (!summary.ready || summary.indexedRows.length === 0) return 14;
    const highest = Math.max(...summary.indexedRows.map((r) => r.nSum));
    return Math.max(12, Math.ceil((highest + 1) / 2) * 2);
  }, [summary]);

  const maxSin2 = useMemo(() => {
    if (!summary.ready || summary.indexedRows.length === 0) return 0.6;
    const highest = Math.max(
      ...summary.indexedRows.map((r) => r.reading.sin2Theta),
      summary.slopeValue * maxN
    );
    return Math.ceil(highest * 10) / 10;
  }, [summary, maxN]);

  const mapX2 = (n: number) => padL + (n / maxN) * plotW;
  const mapY2 = (s2: number) => padT + plotH - (s2 / maxSin2) * plotH;

  const xTicks2 = useMemo(() => {
    const step = maxN <= 14 ? 2 : 4;
    const ticks: number[] = [];
    for (let v = 0; v <= maxN; v += step) ticks.push(v);
    return ticks;
  }, [maxN]);

  const yTicks2 = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => Number(((maxSin2 * i) / count).toFixed(2)));
  }, [maxSin2]);

  return (
    <div className="space-y-6">
      {/* GRAPH 1: Powder XRD Pattern Intensity vs 2theta */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              Graph 1: Powder XRD Pattern — Relative Intensity (%) vs 2θ (°)
            </h3>
            <p className="text-xs text-slate-400">
              {summary.ready
                ? `Recorded reflections indexed as ${summary.identifiedLatticeName} with (h k l) Miller indices.`
                : `Recorded peaks plotted at measured 2θ positions. Record at least ${XRD_IDX_MIN_PEAKS} peaks to assign (h k l) indices.`}
            </p>
          </div>
          {summary.ready && (
            <span className="px-2.5 py-1 rounded-md border border-sky-500/40 bg-sky-500/10 text-xs font-mono text-sky-200">
              {summary.identifiedLattice} · {summary.peakCount} Peaks Indexed
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-[#070c18] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Powder X-ray diffraction intensity versus 2 theta graph"
          >
            {/* Gridlines */}
            {xTicks1.map((t) => (
              <line
                key={`gx1-${t}`}
                x1={mapX1(t)}
                y1={padT}
                x2={mapX1(t)}
                y2={padT + plotH}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}
            {yTicks1.map((t) => (
              <line
                key={`gy1-${t}`}
                x1={padL}
                y1={mapY1(t)}
                x2={padL + plotW}
                y2={mapY1(t)}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}

            {/* Axes */}
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

            {/* Tick Labels */}
            {xTicks1.map((t) => (
              <text
                key={`tx1-${t}`}
                x={mapX1(t)}
                y={padT + plotH + 18}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {t}°
              </text>
            ))}
            {yTicks1.map((t) => (
              <text
                key={`ty1-${t}`}
                x={padL - 10}
                y={mapY1(t) + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {t}
              </text>
            ))}

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={H - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.5"
              fontWeight="600"
            >
              Diffraction Angle, 2θ (degrees)
            </text>
            <text
              x={18}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.5"
              fontWeight="600"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              Relative Intensity (%)
            </text>

            {/* Recorded Pattern Trace */}
            {sortedReadings.length > 0 ? (
              <>
                <path
                  d={recordedProfilePath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {sortedReadings.map((r, idx) => {
                  const indexed = summary.ready
                    ? summary.indexedRows.find((row) => row.reading.id === r.id)
                    : undefined;
                  const px = mapX1(r.twoThetaDeg);
                  const py = mapY1(r.relativeIntensity);
                  const labelText = indexed ? indexed.hklLabel : `P${idx + 1}`;
                  const labelY = py - 12;
                  return (
                    <g key={r.id}>
                      <circle cx={px} cy={py} r="4.5" fill="#f59e0b" stroke="#070c18" strokeWidth="1.5" />
                      <text
                        x={px}
                        y={labelY}
                        textAnchor="middle"
                        fill={indexed ? '#fbbf24' : '#cbd5e1'}
                        fontSize="11"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {labelText}
                      </text>
                    </g>
                  );
                })}
              </>
            ) : (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="13"
                fontFamily="monospace"
              >
                Switch Power ON and record diffraction peaks to build the XRD pattern
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* GRAPH 2: sin²θ vs (h² + k² + l²) */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              Graph 2: Cubic Indexing Linearity — sin² θ vs (h² + k² + l²)
            </h3>
            <p className="text-xs text-slate-400">
              Straight line through the origin with slope m = λ² / (4 a²) confirms cubic indexing and gives a = λ / (2 √m).
            </p>
          </div>
          {summary.ready && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-md border border-sky-500/40 bg-sky-500/10 text-sky-200">
                Slope m = {summary.slopeValue.toFixed(5)}
              </span>
              <span className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-200">
                R² = {summary.rSquared.toFixed(5)}
              </span>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-[#070c18] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="sin squared theta versus h squared plus k squared plus l squared linear graph"
          >
            {xTicks2.map((t) => (
              <line
                key={`gx2-${t}`}
                x1={mapX2(t)}
                y1={padT}
                x2={mapX2(t)}
                y2={padT + plotH}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}
            {yTicks2.map((t) => (
              <line
                key={`gy2-${t}`}
                x1={padL}
                y1={mapY2(t)}
                x2={padL + plotW}
                y2={mapY2(t)}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}

            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

            {xTicks2.map((t) => (
              <text
                key={`tx2-${t}`}
                x={mapX2(t)}
                y={padT + plotH + 18}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {t}
              </text>
            ))}
            {yTicks2.map((t) => (
              <text
                key={`ty2-${t}`}
                x={padL - 10}
                y={mapY2(t) + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {t.toFixed(2)}
              </text>
            ))}

            <text
              x={padL + plotW / 2}
              y={H - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.5"
              fontWeight="600"
            >
              Sum of Squared Miller Indices, (h² + k² + l²)
            </text>
            <text
              x={18}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.5"
              fontWeight="600"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              sin² θ (dimensionless)
            </text>

            {summary.ready ? (
              <>
                <line
                  x1={mapX2(0)}
                  y1={mapY2(0)}
                  x2={mapX2(maxN)}
                  y2={mapY2(Math.min(maxSin2, summary.slopeValue * maxN))}
                  stroke="#38bdf8"
                  strokeWidth="2.4"
                />
                {summary.indexedRows.map((row) => {
                  const px = mapX2(row.nSum);
                  const py = mapY2(row.reading.sin2Theta);
                  return (
                    <g key={row.reading.id}>
                      <circle cx={px} cy={py} r="5.5" fill="#10b981" stroke="#f8fafc" strokeWidth="1.5" />
                      <text
                        x={px}
                        y={py - 10}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="10.5"
                        fontFamily="monospace"
                        fontWeight="600"
                      >
                        {row.hklLabel}
                      </text>
                    </g>
                  );
                })}
                <rect x={padL + 14} y={padT + 10} width="246" height="30" rx="6" fill="#0f172a" stroke="#334155" />
                <line x1={padL + 26} y1={padT + 25} x2={padL + 48} y2={padT + 25} stroke="#38bdf8" strokeWidth="2.5" />
                <text x={padL + 56} y={padT + 29} fill="#e2e8f0" fontSize="11.5" fontFamily="monospace">
                  sin² θ = {summary.slopeValue.toFixed(5)} · (h²+k²+l²)
                </text>
              </>
            ) : (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="13"
                fontFamily="monospace"
              >
                Record at least {XRD_IDX_MIN_PEAKS} peaks ({readings.length}/{XRD_IDX_MIN_PEAKS}) to unlock (h k l) indexing &amp; linear fit
              </text>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
