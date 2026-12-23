import React, { useMemo } from 'react';
import {
  MIN_READINGS_FOR_NEUTRAL,
  NeutralTempReading,
  NeutralTempSummary,
  STANDARD_INVERSION_TEMP_C,
  STANDARD_NEUTRAL_TEMP_C,
  STANDARD_PARABOLA_A_MV_PER_C,
  STANDARD_PARABOLA_B_MV_PER_C2,
  calculateParabolicEmfMv,
  roundTo,
} from '../utils/thermocoupleNeutral';

interface ThermocoupleNeutralGraphSectionProps {
  readings: NeutralTempReading[];
  summary: NeutralTempSummary;
  resultUnlocked: boolean;
}

export const ThermocoupleNeutralGraphSection: React.FC<
  ThermocoupleNeutralGraphSectionProps
> = ({ readings, summary, resultUnlocked }) => {
  const GW = 560;
  const GH = 290;
  const padL = 62;
  const padR = 26;
  const padT = 26;
  const padB = 46;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const { xMax, xTicks, yMax, yTicks } = useMemo(() => {
    const maxDataT = readings.reduce((acc, r) => Math.max(acc, r.hotTempC), 0);
    // Before unlock: show 0..400°C measuring span only (no leakage of 540°C inversion).
    // After unlock: expand cleanly to include inversion temperature t_i (~540°C -> 600°C).
    const rawXMax = resultUnlocked
      ? Math.max(
          450,
          maxDataT,
          summary.inversionTempC ?? 0,
          STANDARD_INVERSION_TEMP_C
        )
      : Math.max(400, maxDataT);
    const stepX = rawXMax > 450 ? 100 : 50;
    const niceXMax = Math.ceil(rawXMax / stepX) * stepX;

    const nextXTicks: number[] = [];
    for (let x = 0; x <= niceXMax + 0.001; x += stepX) {
      nextXTicks.push(roundTo(x, 0));
    }

    const eVals = readings.map((r) => r.measuredEmfMv);
    if (resultUnlocked && summary.maxEmfMv !== null) {
      eVals.push(summary.maxEmfMv);
    }
    if (resultUnlocked) {
      eVals.push(
        calculateParabolicEmfMv(
          STANDARD_NEUTRAL_TEMP_C,
          STANDARD_PARABOLA_A_MV_PER_C,
          STANDARD_PARABOLA_B_MV_PER_C2
        )
      );
    }

    const rawYMax = eVals.length > 0 ? Math.max(...eVals, 0.5) : 2.5;
    const paddedYMax = rawYMax * 1.18 + 0.15;
    const stepY = paddedYMax <= 1.5 ? 0.25 : paddedYMax <= 3.5 ? 0.5 : 1.0;
    const alignedYMax = roundTo(Math.max(stepY * 4, Math.ceil(paddedYMax / stepY) * stepY), 2);

    const nextYTicks: number[] = [];
    for (let y = 0; y <= alignedYMax + 0.0001; y += stepY) {
      nextYTicks.push(roundTo(y, 2));
    }

    return {
      xMax: niceXMax,
      xTicks: nextXTicks,
      yMax: alignedYMax,
      yTicks: nextYTicks,
    };
  }, [readings, summary.inversionTempC, summary.maxEmfMv, resultUnlocked]);

  const xToPx = (tC: number) => padL + (tC / xMax) * plotW;
  const yToPx = (eMv: number) =>
    padT + plotH - (Math.max(0, eMv) / Math.max(0.1, yMax)) * plotH;

  // Student parabolic curve E = a·t − b·t² (drawn ONLY once >= 5 distinct readings exist)
  const fitCurvePath = useMemo(() => {
    if (
      readings.length < MIN_READINGS_FOR_NEUTRAL ||
      summary.distinctTempCount < MIN_READINGS_FOR_NEUTRAL ||
      summary.fittedAMvPerC === null ||
      summary.fittedBMvPerC2 === null
    ) {
      return null;
    }
    const curveEndT = resultUnlocked
      ? Math.min(xMax, summary.inversionTempC ?? xMax)
      : Math.min(xMax, Math.max(summary.maxRecordedTempC, 100));
    if (curveEndT <= 0) return null;

    const pts: string[] = [];
    const samples = 64;
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * curveEndT;
      const e = calculateParabolicEmfMv(
        t,
        summary.fittedAMvPerC,
        summary.fittedBMvPerC2
      );
      if (e < -0.05 || e > yMax * 1.05) continue;
      pts.push(
        `${pts.length === 0 ? 'M' : 'L'} ${xToPx(t).toFixed(1)} ${yToPx(Math.max(0, e)).toFixed(1)}`
      );
    }
    return pts.length > 1 ? pts.join(' ') : null;
  }, [
    readings.length,
    summary.distinctTempCount,
    summary.fittedAMvPerC,
    summary.fittedBMvPerC2,
    summary.inversionTempC,
    summary.maxRecordedTempC,
    resultUnlocked,
    xMax,
    yMax,
  ]);

  // Standard reference parabola (ONLY when resultUnlocked — zero leakage before)
  const standardCurvePath = useMemo(() => {
    if (!resultUnlocked) return null;
    const pts: string[] = [];
    const samples = 64;
    const endT = Math.min(xMax, STANDARD_INVERSION_TEMP_C);
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * endT;
      const e = Math.max(
        0,
        calculateParabolicEmfMv(
          t,
          STANDARD_PARABOLA_A_MV_PER_C,
          STANDARD_PARABOLA_B_MV_PER_C2
        )
      );
      pts.push(
        `${i === 0 ? 'M' : 'L'} ${xToPx(t).toFixed(1)} ${yToPx(e).toFixed(1)}`
      );
    }
    return pts.length > 1 ? pts.join(' ') : null;
  }, [resultUnlocked, xMax, yMax]);

  // Maximum (Neutral Temperature) marker — revealed ONLY after >= 5 readings including points beyond max
  const neutralMarker = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.neutralTempC === null ||
      summary.maxEmfMv === null
    ) {
      return null;
    }
    if (summary.neutralTempC <= 0 || summary.neutralTempC > xMax) return null;
    return {
      tN: summary.neutralTempC,
      eMax: summary.maxEmfMv,
      px: xToPx(summary.neutralTempC),
      py: yToPx(summary.maxEmfMv),
    };
  }, [resultUnlocked, summary.neutralTempC, summary.maxEmfMv, xMax, yMax]);

  // Inversion Temperature marker — revealed ONLY when unlocked
  const inversionMarker = useMemo(() => {
    if (!resultUnlocked || summary.inversionTempC === null) return null;
    if (summary.inversionTempC <= 0 || summary.inversionTempC > xMax) return null;
    return {
      tI: summary.inversionTempC,
      px: xToPx(summary.inversionTempC),
      py: yToPx(0),
    };
  }, [resultUnlocked, summary.inversionTempC, xMax, yMax]);

  return (
    <section id="graph" className="scroll-mt-20">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            Graph: Calibration Parabola — Thermo-emf (E) vs Temperature (t)
          </h2>
          {resultUnlocked && summary.neutralTempC !== null ? (
            <span
              data-testid="cnt-graph-peak"
              className="text-xs font-mono text-emerald-300 tabular-nums"
            >
              Peak tₙ = {summary.neutralTempC.toFixed(1)}°C · Inversion tᵢ ={' '}
              {summary.inversionTempC?.toFixed(1)}°C
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Record at least {MIN_READINGS_FOR_NEUTRAL} readings (including points beyond the peak) to mark tₙ &amp; tᵢ
            </span>
          )}
        </div>

        <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            className="w-full h-auto block"
            data-testid="cnt-graph-svg"
            role="img"
            aria-label="Parabolic thermocouple calibration graph plotting thermo-emf E in millivolts versus hot junction temperature t in degrees Celsius"
          >
            {/* Horizontal Grid & Y Ticks */}
            {yTicks.map((y) => (
              <g key={y}>
                <line
                  x1={padL}
                  y1={yToPx(y)}
                  x2={GW - padR}
                  y2={yToPx(y)}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={yToPx(y) + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {y.toFixed(1)}
                </text>
              </g>
            ))}

            {/* Vertical Grid & X Ticks */}
            {xTicks.map((x) => (
              <g key={x}>
                <line
                  x1={xToPx(x)}
                  y1={padT}
                  x2={xToPx(x)}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={xToPx(x)}
                  y={padT + plotH + 17}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {x.toFixed(0)}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line
              x1={padL}
              y1={padT}
              x2={padL}
              y2={padT + plotH}
              stroke="#475569"
              strokeWidth="1.4"
            />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={GW - padR}
              y2={padT + plotH}
              stroke="#475569"
              strokeWidth="1.4"
            />

            {/* Axis Labels */}
            <text
              x={padL + plotW / 2}
              y={GH - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              Hot Junction Temperature t (°C) · Cold = 0°C
            </text>
            <text
              x={16}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
              transform={`rotate(-90 16 ${padT + plotH / 2})`}
            >
              Thermo-emf E (mV)
            </text>

            {/* Student Fitted Parabola E = a·t − b·t² */}
            {fitCurvePath && (
              <path
                data-testid="cnt-student-parabola"
                d={fitCurvePath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.92"
              />
            )}

            {/* Standard Reference Parabola — ONLY after unlock */}
            {standardCurvePath && (
              <path
                data-testid="cnt-standard-parabola"
                d={standardCurvePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.7"
                strokeDasharray="6 4"
              />
            )}

            {/* Neutral Temperature Maximum Marker — ONLY after unlock */}
            {neutralMarker && (
              <g data-testid="cnt-neutral-marker">
                <line
                  x1={neutralMarker.px}
                  y1={neutralMarker.py}
                  x2={neutralMarker.px}
                  y2={padT + plotH}
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                {/* Short horizontal tangent at peak showing dE/dt = 0 */}
                <line
                  x1={Math.max(padL + 8, neutralMarker.px - 36)}
                  y1={neutralMarker.py}
                  x2={Math.min(GW - padR - 8, neutralMarker.px + 36)}
                  y2={neutralMarker.py}
                  stroke="#34d399"
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
                <polygon
                  points={`${neutralMarker.px},${neutralMarker.py - 6.5} ${neutralMarker.px + 6.5},${neutralMarker.py} ${neutralMarker.px},${neutralMarker.py + 6.5} ${neutralMarker.px - 6.5},${neutralMarker.py}`}
                  fill="#10b981"
                  stroke="#0b1120"
                  strokeWidth="1.5"
                />
                {/* Clean callout pill cleanly above the peak */}
                <rect
                  x={Math.min(GW - padR - 172, Math.max(padL + 6, neutralMarker.px - 84))}
                  y={Math.max(6, neutralMarker.py - 32)}
                  width="168"
                  height="20"
                  rx="4"
                  fill="#0b1120"
                  fillOpacity="0.94"
                  stroke="#10b981"
                  strokeOpacity="0.65"
                  strokeWidth="1"
                />
                <text
                  x={Math.min(GW - padR - 172, Math.max(padL + 6, neutralMarker.px - 84)) + 84}
                  y={Math.max(6, neutralMarker.py - 32) + 13.5}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="9.6"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Max tₙ = {neutralMarker.tN.toFixed(1)}°C ({neutralMarker.eMax.toFixed(2)} mV)
                </text>
              </g>
            )}

            {/* Inversion Temperature Zero Crossing Marker — ONLY after unlock */}
            {inversionMarker && (
              <g data-testid="cnt-inversion-marker">
                <circle
                  cx={inversionMarker.px}
                  cy={inversionMarker.py}
                  r="5.5"
                  fill="#38bdf8"
                  stroke="#0b1120"
                  strokeWidth="1.6"
                />
                <rect
                  x={Math.min(GW - padR - 116, Math.max(padL + 6, inversionMarker.px - 104))}
                  y={inversionMarker.py - 30}
                  width="110"
                  height="19"
                  rx="4"
                  fill="#0b1120"
                  fillOpacity="0.94"
                  stroke="#38bdf8"
                  strokeOpacity="0.65"
                  strokeWidth="1"
                />
                <text
                  x={Math.min(GW - padR - 116, Math.max(padL + 6, inversionMarker.px - 104)) + 55}
                  y={inversionMarker.py - 17.5}
                  textAnchor="middle"
                  fill="#bae6fd"
                  fontSize="9.3"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  tᵢ = {inversionMarker.tI.toFixed(1)}°C
                </text>
              </g>
            )}

            {/* Empty Prompt */}
            {readings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.4"
              >
                Measure E from 50°C to 400°C (past the peak) with cold junction at 0°C to plot the parabola
              </text>
            )}

            {/* Measured Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.hotTempC)}
                cy={yToPx(r.measuredEmfMv)}
                r="5.2"
                fill="#f59e0b"
                stroke="#0b1120"
                strokeWidth="1.8"
              />
            ))}
          </svg>
        </div>

        {/* Clean Unboxed Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" aria-hidden="true" />
            Measured Points (t, E)
          </span>
          {fitCurvePath && (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400" aria-hidden="true" />
              Fitted Parabola (E = a·t − b·t²)
            </span>
          )}
          {neutralMarker && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rotate-45 bg-emerald-400" aria-hidden="true" />
              Neutral Temp Max (tₙ = {neutralMarker.tN.toFixed(1)}°C)
            </span>
          )}
          {readings.length >= MIN_READINGS_FOR_NEUTRAL && resultUnlocked && (
            <span
              data-testid="cnt-standard-curve-legend"
              className="inline-flex items-center gap-1.5 text-sky-300"
            >
              <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" aria-hidden="true" />
              Standard Curve (tₙ₀ = {STANDARD_NEUTRAL_TEMP_C}°C, tᵢ₀ = {STANDARD_INVERSION_TEMP_C}°C)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
