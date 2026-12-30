import React, { useMemo } from 'react';
import {
  RAMAN_MIN_PEAKS,
  RAMAN_SAMPLES,
  type RamanReading,
  type RamanSummary,
} from '../utils/ramanSpectroscopy';

interface RamanSpectroscopyGraphProps {
  readings: RamanReading[];
  summary: RamanSummary;
}

export const RamanSpectroscopyGraph: React.FC<RamanSpectroscopyGraphProps> = ({
  readings,
  summary,
}) => {
  const recordedSpec = RAMAN_SAMPLES[summary.recordedSetup.sampleId];
  const xMin = recordedSpec.scanMinCm1;
  const xMax = recordedSpec.scanMaxCm1;

  const W = 740;
  const H = 320;
  const padL = 66;
  const padR = 26;
  const padT = 36;
  const padB = 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX = (cm1: number) => padL + ((cm1 - xMin) / (xMax - xMin)) * plotW;
  // 122% top headroom ensures 100% peak labels never collide with peak dots or top border
  const mapY = (intensity: number) => padT + plotH - (intensity / 122) * plotH;

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.ramanShiftCm1 - b.ramanShiftCm1),
    [readings]
  );

  // Build continuous Raman spectrum profile strictly from the Rayleigh reference (0 cm⁻¹) + recorded Raman peaks
  const spectrumPath = useMemo(() => {
    const pts: string[] = [];
    const step = 4;
    for (let cm1 = xMin; cm1 <= xMax; cm1 += step) {
      // Attenuated Rayleigh reference line at 0 cm⁻¹
      const rayleighShape = 1 / (1 + (cm1 / 5) ** 2);
      let y = 2.0 + 16.0 * rayleighShape;

      for (const r of sortedReadings) {
        const dx = cm1 - r.ramanShiftCm1;
        const hw = 7.5;
        const shape = 0.65 / (1 + (dx / hw) ** 2) + 0.35 * Math.exp(-Math.LN2 * (dx / hw) ** 2);
        y += Math.max(0, r.relativeIntensity - 2.0) * shape;
      }
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapX(cm1).toFixed(1)} ${mapY(Math.min(100, y)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [sortedReadings, xMin, xMax]);

  const xTicks = useMemo(() => {
    const step = 200;
    const ticks: number[] = [];
    const start = Math.ceil(xMin / step) * step;
    for (let v = start; v <= xMax; v += step) {
      ticks.push(v);
    }
    return ticks;
  }, [xMin, xMax]);

  const yTicks = [0, 25, 50, 75, 100];
  const zeroX = mapX(0);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-100">
            Raman Spectrum — Relative Intensity (%) vs Raman Shift Δν̃ (cm⁻¹)
          </h3>
          <p className="text-xs text-slate-400">
            Rayleigh reference fixed at 0 cm⁻¹ (532.00 nm); Anti-Stokes lines on the left (−) and Stokes vibrational lines on the right (+).
          </p>
        </div>
        {summary.ready && summary.mainPeak ? (
          <span className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-xs font-mono text-emerald-200">
            Force-Constant Peak: +{summary.mainPeak.ramanShiftCm1.toFixed(1)} cm⁻¹
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-md border border-slate-700 bg-slate-900/70 text-xs font-mono text-slate-300">
            {readings.length}/{RAMAN_MIN_PEAKS} Peaks Recorded
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800/80 bg-[#070c18] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Raman spectrum showing relative intensity versus Raman shift in inverse centimeters with Rayleigh line at zero and labelled Stokes peaks"
        >
          {/* Vertical Gridlines */}
          {xTicks.map((t) => (
            <line
              key={`gx-${t}`}
              x1={mapX(t)}
              y1={padT}
              x2={mapX(t)}
              y2={padT + plotH}
              stroke={t === 0 ? '#166534' : '#1e293b'}
              strokeWidth={t === 0 ? '1.6' : '1'}
              strokeDasharray={t === 0 ? '5 4' : undefined}
            />
          ))}
          {/* Horizontal Gridlines */}
          {yTicks.map((t) => (
            <line
              key={`gy-${t}`}
              x1={padL}
              y1={mapY(t)}
              x2={padL + plotW}
              y2={mapY(t)}
              stroke="#1e293b"
              strokeWidth="1"
            />
          ))}

          {/* Axes */}
          <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Region Annotations at Top */}
          <text x={(padL + zeroX) / 2} y={padT + 14} textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontFamily="monospace" opacity="0.85">
            ← Anti-Stokes (λₛ &lt; λᵢ)
          </text>
          <text x={(zeroX + padL + plotW) / 2} y={padT + 14} textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" opacity="0.85">
            Stokes (λₛ &gt; λᵢ) →
          </text>

          {/* Rayleigh Line Reference Label */}
          <rect
            x={zeroX - 54}
            y={padT + 22}
            width="108"
            height="19"
            rx="4"
            fill="#052e16"
            stroke="#22c55e"
            strokeWidth="1"
          />
          <text x={zeroX} y={padT + 35} textAnchor="middle" fill="#86efac" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            Rayleigh (0 cm⁻¹)
          </text>

          {/* Tick Labels */}
          {xTicks.map((t) => (
            <text
              key={`tx-${t}`}
              x={mapX(t)}
              y={padT + plotH + 18}
              textAnchor="middle"
              fill={t === 0 ? '#86efac' : '#94a3b8'}
              fontSize="11"
              fontFamily="monospace"
            >
              {t > 0 ? `+${t}` : `${t}`}
            </text>
          ))}
          {yTicks.map((t) => (
            <text
              key={`ty-${t}`}
              x={padL - 10}
              y={mapY(t) + 4}
              textAnchor="end"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="monospace"
            >
              {t}
            </text>
          ))}

          {/* Axis Titles */}
          <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontWeight="600">
            Raman Shift, Δν̃ (cm⁻¹)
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

          {/* Recorded Spectrum Trace (Always shows attenuated Rayleigh line + recorded peaks) */}
          <path d={spectrumPath} fill="none" stroke="#38bdf8" strokeWidth="2.1" strokeLinejoin="round" />

          {/* Recorded Peak Markers & Labels */}
          {sortedReadings.map((r, idx) => {
            const px = mapX(r.ramanShiftCm1);
            const py = mapY(r.relativeIntensity);
            const isForcePeak = summary.ready && summary.mainPeak?.id === r.id;
            // Stagger close doublet peaks slightly (e.g., 762 & 790 cm⁻¹ in CCl₄) so labels never collide
            const prev = idx > 0 ? sortedReadings[idx - 1] : null;
            const isCloseToPrev = prev !== null && Math.abs(r.ramanShiftCm1 - prev.ramanShiftCm1) < 60;
            const labelOffsetY = isCloseToPrev ? -24 : -12;
            const labelX = isCloseToPrev ? px + 14 : px;

            return (
              <g key={r.id}>
                {isForcePeak && (
                  <>
                    <circle
                      cx={px}
                      cy={py}
                      r="9.5"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.2"
                      strokeDasharray="3 2"
                    />
                    <line
                      x1={px}
                      y1={py + 10}
                      x2={px}
                      y2={padT + plotH}
                      stroke="#10b981"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                      opacity="0.7"
                    />
                  </>
                )}
                <circle
                  cx={px}
                  cy={py}
                  r="4.5"
                  fill={isForcePeak ? '#10b981' : r.branch === 'stokes' ? '#f59e0b' : '#38bdf8'}
                  stroke="#070c18"
                  strokeWidth="1.5"
                />
                <text
                  x={labelX}
                  y={py + labelOffsetY}
                  textAnchor="middle"
                  fill={isForcePeak ? '#6ee7b7' : r.branch === 'stokes' ? '#fbbf24' : '#7dd3fc'}
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {r.ramanShiftCm1 > 0 ? `+${r.ramanShiftCm1.toFixed(0)}` : r.ramanShiftCm1.toFixed(0)} cm⁻¹
                  {isForcePeak ? ' ★' : ''}
                </text>
              </g>
            );
          })}

          {sortedReadings.length === 0 && (
            <text
              x={(zeroX + padL + plotW) / 2}
              y={padT + plotH * 0.55}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12.5"
              fontFamily="monospace"
            >
              Record ≥ {RAMAN_MIN_PEAKS} Raman peaks to plot Stokes &amp; Anti-Stokes lines
            </text>
          )}
        </svg>
      </div>

      {/* Clean Legend Strip */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          Rayleigh Reference (0 cm⁻¹)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          Stokes Peaks (Δν̃ &gt; 0)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
          Anti-Stokes Peaks (Δν̃ &lt; 0)
        </span>
        {summary.ready && (
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400 bg-emerald-500/40" />
            ★ Peak used for Force Constant k
          </span>
        )}
      </div>
    </div>
  );
};
