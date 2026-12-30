import React, { useMemo } from 'react';
import {
  INSTRUMENTAL_STANDARD_FWHM_DEG,
  SCHERRER_MIN_SAMPLE_PEAKS,
  SCHERRER_SAMPLES,
  type ScherrerReading,
  type ScherrerSummary,
} from '../utils/particleSizeScherrer';

interface ScherrerGraphProps {
  readings: ScherrerReading[];
  summary: ScherrerSummary;
}

export const ScherrerGraph: React.FC<ScherrerGraphProps> = ({
  readings,
  summary,
}) => {
  const sampleReadings = useMemo(
    () =>
      readings
        .filter((r) => r.kind === 'sample')
        .sort((a, b) => a.twoThetaDeg - b.twoThetaDeg),
    [readings]
  );

  const recordedSpec = SCHERRER_SAMPLES[summary.recordedSetup.sampleId];
  const xMin = recordedSpec.scanMinDeg;
  const xMax = recordedSpec.scanMaxDeg;

  // Choose the strongest recorded sample peak to highlight its FWHM on the zoomed panel
  const featuredPeak = useMemo(() => {
    if (sampleReadings.length === 0) return null;
    return sampleReadings.reduce((best, cur) =>
      cur.relativeIntensity > best.relativeIntensity ? cur : best
    );
  }, [sampleReadings]);

  // Panel 1A: Full XRD Pattern (Intensity vs 2theta)
  const W = 720;
  const H = 290;
  const padL = 64;
  const padR = 24;
  const padT = 32;
  const padB = 50;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX1 = (deg: number) => padL + ((deg - xMin) / (xMax - xMin)) * plotW;
  const mapY1 = (intensity: number) => padT + plotH - (intensity / 118) * plotH;

  const fullPatternPath = useMemo(() => {
    const pts: string[] = [];
    const step = 0.2;
    for (let deg = xMin; deg <= xMax + 1e-6; deg += step) {
      let y = 2.4;
      for (const r of sampleReadings) {
        const dx = deg - r.twoThetaDeg;
        const hw = Math.max(0.15, r.fwhmMeasuredDeg / 2);
        y += Math.max(0, r.relativeIntensity - 2.4) * Math.exp(-Math.LN2 * (dx / hw) ** 2);
      }
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapX1(deg).toFixed(1)} ${mapY1(Math.min(100, y)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [sampleReadings, xMin, xMax]);

  const xTicks1 = [20, 30, 40, 50, 60, 70];
  const yTicks1 = [0, 25, 50, 75, 100];

  // Panel 1B: Zoomed single peak with FWHM marked clearly
  const zoomHalfRange = 1.2; // ±1.2° around featured peak
  const zMin = featuredPeak ? featuredPeak.twoThetaDeg - zoomHalfRange : 35.0;
  const zMax = featuredPeak ? featuredPeak.twoThetaDeg + zoomHalfRange : 37.4;
  const mapXz = (deg: number) => padL + ((deg - zMin) / (zMax - zMin)) * plotW;
  const mapYz = (pct: number) => padT + plotH - (pct / 108) * plotH;

  const zoomedPeakPath = useMemo(() => {
    if (!featuredPeak) return '';
    const pts: string[] = [];
    const hw = featuredPeak.fwhmMeasuredDeg / 2;
    for (let i = 0; i <= 100; i++) {
      const deg = zMin + ((zMax - zMin) * i) / 100;
      const dx = deg - featuredPeak.twoThetaDeg;
      const y = 100 * Math.exp(-Math.LN2 * (dx / hw) ** 2);
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapXz(deg).toFixed(1)} ${mapYz(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [featuredPeak, zMin, zMax]);

  const zoomedStandardPath = useMemo(() => {
    if (!featuredPeak) return '';
    const betaI = summary.instrumentalFwhmDeg ?? INSTRUMENTAL_STANDARD_FWHM_DEG;
    const hw = betaI / 2;
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const deg = zMin + ((zMax - zMin) * i) / 100;
      const dx = deg - featuredPeak.twoThetaDeg;
      const y = 100 * Math.exp(-Math.LN2 * (dx / hw) ** 2);
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapXz(deg).toFixed(1)} ${mapYz(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [featuredPeak, zMin, zMax, summary.instrumentalFwhmDeg]);

  const zoomTicks = useMemo(() => {
    const center = featuredPeak ? featuredPeak.twoThetaDeg : 36.2;
    return [-1.0, -0.5, 0, 0.5, 1.0].map((d) => Number((center + d).toFixed(2)));
  }, [featuredPeak]);

  // Graph 2: Crystallite Size D (nm) per Peak with Mean Line
  const maxD = useMemo(() => {
    if (!summary.ready || summary.peakCalcs.length === 0) return 32;
    const highest = Math.max(...summary.peakCalcs.map((p) => p.crystalliteSizeNm), summary.meanSizeNm);
    return Math.ceil((highest * 1.45) / 5) * 5;
  }, [summary]);

  const yTicks2 = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => Math.round((maxD * i) / count));
  }, [maxD]);

  const mapY2 = (dNm: number) => padT + plotH - (dNm / maxD) * plotH;

  return (
    <div className="space-y-6">
      {/* GRAPH 1A: Full Intensity vs 2theta Pattern */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              Graph 1A: Nanopowder XRD Pattern — Relative Intensity (%) vs 2θ (°)
            </h3>
            <p className="text-xs text-slate-400">
              Broadened diffraction peaks of {recordedSpec.shortName} labelled by their (h k l) planes. Smaller crystallites produce wider peaks.
            </p>
          </div>
          {summary.hasInstrumentalReading && summary.instrumentalFwhmDeg !== null && (
            <span className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-xs font-mono text-emerald-200">
              Standard Si βᵢ = {summary.instrumentalFwhmDeg.toFixed(3)}°
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-[#070c18] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Nanopowder XRD relative intensity versus 2 theta graph"
          >
            {xTicks1.map((t) => (
              <line key={`gx1-${t}`} x1={mapX1(t)} y1={padT} x2={mapX1(t)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
            ))}
            {yTicks1.map((t) => (
              <line key={`gy1-${t}`} x1={padL} y1={mapY1(t)} x2={padL + plotW} y2={mapY1(t)} stroke="#1e293b" strokeWidth="1" />
            ))}

            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

            {xTicks1.map((t) => (
              <text key={`tx1-${t}`} x={mapX1(t)} y={padT + plotH + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                {t}°
              </text>
            ))}
            {yTicks1.map((t) => (
              <text key={`ty1-${t}`} x={padL - 10} y={mapY1(t) + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                {t}
              </text>
            ))}

            <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontWeight="600">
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

            {sampleReadings.length > 0 ? (
              <>
                <path d={fullPatternPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
                {sampleReadings.map((r) => {
                  const px = mapX1(r.twoThetaDeg);
                  const py = mapY1(r.relativeIntensity);
                  return (
                    <g key={r.id}>
                      <circle cx={px} cy={py} r="4.5" fill="#f59e0b" stroke="#070c18" strokeWidth="1.5" />
                      <text
                        x={px}
                        y={py - 12}
                        textAnchor="middle"
                        fill="#fbbf24"
                        fontSize="10.5"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {r.hklLabel}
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
                Record nanopowder peaks to display the broadened XRD pattern
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* GRAPH 1B: Zoomed Peak Profile with FWHM Marked */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              Graph 1B: Zoomed Peak Broadening Profile — FWHM (βₘ) Marked at Half Maximum
            </h3>
            <p className="text-xs text-slate-400">
              {featuredPeak
                ? `Showing ${featuredPeak.hklLabel} peak at 2θ = ${featuredPeak.twoThetaDeg.toFixed(2)}° with measured FWHM βₘ = ${featuredPeak.fwhmMeasuredDeg.toFixed(3)}° compared against the narrower instrumental Si profile.`
                : 'Record any nanopowder peak to inspect its half-maximum width βₘ versus the instrumental standard.'}
            </p>
          </div>
          {featuredPeak && (
            <span className="px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-500/10 text-xs font-mono text-amber-200">
              {featuredPeak.hklLabel} · βₘ = {featuredPeak.fwhmMeasuredDeg.toFixed(3)}°
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-[#070c18] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Zoomed X-ray diffraction peak profile showing full width at half maximum FWHM"
          >
            {zoomTicks.map((t) => (
              <line key={`gzx-${t}`} x1={mapXz(t)} y1={padT} x2={mapXz(t)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
            ))}
            {[0, 25, 50, 75, 100].map((t) => (
              <line
                key={`gzy-${t}`}
                x1={padL}
                y1={mapYz(t)}
                x2={padL + plotW}
                y2={mapYz(t)}
                stroke={t === 50 ? '#475569' : '#1e293b'}
                strokeWidth={t === 50 ? '1.3' : '1'}
                strokeDasharray={t === 50 ? '5 4' : undefined}
              />
            ))}

            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

            {zoomTicks.map((t) => (
              <text key={`tzx-${t}`} x={mapXz(t)} y={padT + plotH + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                {t.toFixed(2)}°
              </text>
            ))}
            {[0, 25, 50, 75, 100].map((t) => (
              <text key={`tzy-${t}`} x={padL - 10} y={mapYz(t) + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                {t}%
              </text>
            ))}

            <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontWeight="600">
              Diffraction Angle Around Peak, 2θ (degrees)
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
              Normalized Intensity (%)
            </text>

            {featuredPeak ? (
              <>
                {/* Instrumental Si comparison dashed profile */}
                <path d={zoomedStandardPath} fill="none" stroke="#10b981" strokeWidth="1.8" strokeDasharray="5 4" />
                {/* Broadened Sample Peak */}
                <path d={zoomedPeakPath} fill="none" stroke="#38bdf8" strokeWidth="2.6" />

                {/* FWHM Double-Ended Bracket at 50% */}
                {(() => {
                  const leftX = mapXz(featuredPeak.twoThetaDeg - featuredPeak.fwhmMeasuredDeg / 2);
                  const rightX = mapXz(featuredPeak.twoThetaDeg + featuredPeak.fwhmMeasuredDeg / 2);
                  const halfY = mapYz(50);
                  return (
                    <g>
                      <line x1={leftX} y1={halfY} x2={rightX} y2={halfY} stroke="#f59e0b" strokeWidth="3" />
                      <circle cx={leftX} cy={halfY} r="4.5" fill="#f59e0b" />
                      <circle cx={rightX} cy={halfY} r="4.5" fill="#f59e0b" />
                      <line x1={leftX} y1={halfY} x2={leftX} y2={padT + plotH} stroke="#f59e0b" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.65" />
                      <line x1={rightX} y1={halfY} x2={rightX} y2={padT + plotH} stroke="#f59e0b" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.65" />
                      <rect
                        x={rightX + 10}
                        y={halfY - 14}
                        width="148"
                        height="26"
                        rx="5"
                        fill="#0f172a"
                        stroke="#f59e0b"
                        strokeWidth="1.2"
                      />
                      <text
                        x={rightX + 84}
                        y={halfY + 3}
                        textAnchor="middle"
                        fill="#fbbf24"
                        fontSize="11.5"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        FWHM βₘ = {featuredPeak.fwhmMeasuredDeg.toFixed(3)}°
                      </text>
                    </g>
                  );
                })()}

                {/* Clean Top-Left Legend */}
                <rect x={padL + 10} y={padT + 6} width="222" height="46" rx="6" fill="#0f172a" stroke="#334155" />
                <line x1={padL + 20} y1={padT + 20} x2={padL + 42} y2={padT + 20} stroke="#38bdf8" strokeWidth="2.5" />
                <text x={padL + 50} y={padT + 24} fill="#e2e8f0" fontSize="11" fontFamily="monospace">
                  Sample Peak {featuredPeak.hklLabel}
                </text>
                <line x1={padL + 20} y1={padT + 38} x2={padL + 42} y2={padT + 38} stroke="#10b981" strokeWidth="1.8" strokeDasharray="4 3" />
                <text x={padL + 50} y={padT + 42} fill="#a7f3d0" fontSize="11" fontFamily="monospace">
                  Standard Si (βᵢ = {(summary.instrumentalFwhmDeg ?? INSTRUMENTAL_STANDARD_FWHM_DEG).toFixed(3)}°)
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
                Record a nanopowder peak to visualize its half-maximum width (FWHM)
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* GRAPH 2: Crystallite Size D (nm) per Peak with Mean Line */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              Graph 2: Crystallite Size D (nm) per Diffraction Peak with Mean Line
            </h3>
            <p className="text-xs text-slate-400">
              Individual Scherrer crystallite sizes D = K λ / (β cos θ) across recorded reflections and their average.
            </p>
          </div>
          {summary.ready && (
            <span className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-xs font-mono text-emerald-200">
              Mean D = {summary.meanSizeNm.toFixed(2)} nm
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-[#070c18] p-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Crystallite size D in nanometers per diffraction peak bar chart with mean line"
          >
            {yTicks2.map((t) => (
              <line key={`gy2-${t}`} x1={padL} y1={mapY2(t)} x2={padL + plotW} y2={mapY2(t)} stroke="#1e293b" strokeWidth="1" />
            ))}
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

            {yTicks2.map((t) => (
              <text key={`ty2-${t}`} x={padL - 10} y={mapY2(t) + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                {t}
              </text>
            ))}

            <text x={padL + plotW / 2} y={H - 8} textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontWeight="600">
              Recorded Diffraction Peaks — Miller Indices (h k l) &amp; 2θ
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
              Crystallite Size, D (nm)
            </text>

            {summary.ready ? (
              <>
                {/* Mean D Horizontal Dashed Line */}
                <line
                  x1={padL}
                  y1={mapY2(summary.meanSizeNm)}
                  x2={padL + plotW}
                  y2={mapY2(summary.meanSizeNm)}
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
                <rect
                  x={padL + plotW - 156}
                  y={padT + 4}
                  width="148"
                  height="22"
                  rx="5"
                  fill="#064e3b"
                  stroke="#10b981"
                  strokeWidth="1.2"
                />
                <text
                  x={padL + plotW - 82}
                  y={padT + 19}
                  textAnchor="middle"
                  fill="#a7f3d0"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  Mean D = {summary.meanSizeNm.toFixed(2)} nm
                </text>

                {/* Bars per peak */}
                {summary.peakCalcs.map((calc, i) => {
                  const n = summary.peakCalcs.length;
                  const slotW = plotW / n;
                  const barW = Math.min(54, slotW * 0.48);
                  const cxBar = padL + slotW * (i + 0.5);
                  const barTop = mapY2(calc.crystalliteSizeNm);
                  const barH = padT + plotH - barTop;
                  return (
                    <g key={calc.reading.id}>
                      <rect
                        x={cxBar - barW / 2}
                        y={barTop}
                        width={barW}
                        height={Math.max(2, barH)}
                        rx="4"
                        fill="#0284c7"
                        fillOpacity="0.65"
                        stroke="#38bdf8"
                        strokeWidth="1.6"
                      />
                      <text
                        x={cxBar}
                        y={barTop - 7}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="11"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {calc.crystalliteSizeNm.toFixed(1)}
                      </text>
                      <text
                        x={cxBar}
                        y={padT + plotH + 17}
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontSize="10.5"
                        fontFamily="monospace"
                      >
                        {calc.reading.hklLabel}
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
                Record standard Si βᵢ and ≥ {SCHERRER_MIN_SAMPLE_PEAKS} nanopowder peaks to unlock crystallite size D chart
              </text>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
