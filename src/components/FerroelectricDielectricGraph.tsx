import React from 'react';
import {
  FE_MIN_READINGS,
  type FerroAnalysisSummary,
  type FerroReading,
} from '../utils/ferroelectricDielectric';

interface FerroelectricDielectricGraphProps {
  readings: FerroReading[];
  summary: FerroAnalysisSummary;
}

export const FerroelectricDielectricGraph: React.FC<FerroelectricDielectricGraphProps> = ({
  readings,
  summary,
}) => {
  const heating = readings
    .filter((r) => r.sweepPhase === 'heating')
    .sort((a, b) => a.tempC - b.tempC);
  const cooling = readings
    .filter((r) => r.sweepPhase === 'cooling')
    .sort((a, b) => a.tempC - b.tempC);

  // Shared canvas size
  const W = 720;
  const H = 330;
  const padL = 78;
  const padR = 30;
  const padT = 30;
  const padB = 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  // --- GRAPH 1: epsilon_r vs Temperature T (°C) ---
  const tMin1 = 0;
  const tMax1 = 200;
  const peakVal = Math.max(10000, ...readings.map((r) => r.epsilonR));
  const yMax1 = Math.ceil((peakVal * 1.12) / 2000) * 2000;
  const toX1 = (t: number) => padL + ((t - tMin1) / (tMax1 - tMin1)) * plotW;
  const toY1 = (eps: number) => padT + plotH - (Math.max(0, eps) / yMax1) * plotH;

  const tTicks1 = [0, 40, 80, 120, 160, 200];
  const yTicks1: number[] = [];
  const yStep1 = yMax1 <= 12000 ? 2000 : 3000;
  for (let v = 0; v <= yMax1 + 1e-6; v += yStep1) {
    yTicks1.push(v);
  }

  const heatPath =
    heating.length >= 2
      ? heating.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX1(p.tempC)} ${toY1(p.epsilonR)}`).join(' ')
      : '';
  const coolPath =
    cooling.length >= 2
      ? cooling.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX1(p.tempC)} ${toY1(p.epsilonR)}`).join(' ')
      : '';

  // --- GRAPH 2: Curie-Weiss 1 / epsilon_r (x10^-4) vs T above T_c ---
  const primarySeries = heating.length >= 4 ? heating : readings;
  const cwPoints =
    summary.measuredCurieC > 0
      ? primarySeries
          .filter((r) => r.tempC >= summary.measuredCurieC + 2.0)
          .sort((a, b) => a.tempC - b.tempC)
      : [];

  const tMin2 = 90;
  const tMax2 = 200;
  const maxInv1e4 = Math.max(
    6,
    ...cwPoints.map((p) => p.invEpsilonR * 1e4 * 1.15)
  );
  const yStep2 = maxInv1e4 <= 8 ? 1 : 2;
  const yMax2 = Math.ceil(maxInv1e4 / yStep2) * yStep2;

  const toX2 = (t: number) => padL + ((t - tMin2) / (tMax2 - tMin2)) * plotW;
  const toY2 = (inv1e4: number) => padT + plotH - (Math.max(0, inv1e4) / yMax2) * plotH;

  const tTicks2 = [90, 110, 130, 150, 170, 190];
  const yTicks2: number[] = [];
  for (let v = 0; v <= yMax2 + 1e-6; v += yStep2) {
    yTicks2.push(v);
  }

  const canFitCw = cwPoints.length >= 2 && summary.cwSlopePerK > 0;
  const cwStartT = canFitCw ? Math.max(tMin2, summary.weissTempT0C) : tMin2;
  const cwEndT = canFitCw ? Math.min(tMax2, cwPoints[cwPoints.length - 1].tempC + 8) : tMax2;
  const cwStartY = canFitCw ? Math.max(0, (summary.cwSlopePerK * cwStartT + summary.cwIntercept) * 1e4) : 0;
  const cwEndY = canFitCw ? Math.min(yMax2, (summary.cwSlopePerK * cwEndT + summary.cwIntercept) * 1e4) : 0;

  return (
    <div className="space-y-5">
      {/* Graph 1: Dielectric Constant epsilon_r vs T */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100">
              Graph 1: Dielectric Constant ε_r versus Temperature T (BaTiO₃)
            </h3>
            <p className="text-xs text-slate-400">
              Sharp dielectric peak locates the Curie temperature T_c (~120 °C); cooling curve demonstrates first-order thermal hysteresis.
            </p>
          </div>
          {summary.ready && (
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
                {`Peak T_c = ${summary.measuredCurieC.toFixed(1)} °C`}
              </span>
              {summary.thermalHysteresisC !== null && (
                <span className="px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-500/35 text-sky-200">
                  {`Hysteresis ΔT = ${summary.thermalHysteresisC.toFixed(1)} °C`}
                </span>
              )}
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
          role="img"
          aria-label="Graph of relative dielectric constant epsilon_r versus temperature in degrees Celsius showing sharp Curie peak near 120 degrees C and heating versus cooling thermal hysteresis"
        >
          {tTicks1.map((t) => {
            const x = toX1(t);
            return (
              <g key={`x1-${t}`}>
                <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                <text x={x} y={padT + plotH + 19} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                  {t}
                </text>
              </g>
            );
          })}

          {yTicks1.map((yv) => {
            const y = toY1(yv);
            return (
              <g key={`y1-${yv}`}>
                <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke={yv === 0 ? '#475569' : '#1e293b'} strokeWidth={yv === 0 ? '1.4' : '1'} />
                <text x={padL - 10} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                  {yv.toLocaleString()}
                </text>
              </g>
            );
          })}

          <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#475569" strokeWidth="1.4" />

          <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="600">
            Temperature, T (°C)
          </text>
          <text
            x={19}
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontWeight="600"
            transform={`rotate(-90 19 ${padT + plotH / 2})`}
          >
            Dielectric Constant, ε_r
          </text>

          {readings.length === 0 && (
            <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="13" fontFamily="monospace">
              {`Record ≥ ${FE_MIN_READINGS} temperatures across 25–180 °C (plus cooling) to map ε_r(T)`}
            </text>
          )}

          {/* Vertical T_c dashed line */}
          {summary.ready && summary.measuredCurieC > 0 && (
            <g>
              <line
                x1={toX1(summary.measuredCurieC)}
                y1={padT}
                x2={toX1(summary.measuredCurieC)}
                y2={padT + plotH}
                stroke="#10b981"
                strokeWidth="1.9"
                strokeDasharray="6 4"
              />
              <rect
                x={toX1(summary.measuredCurieC) + 8}
                y={padT + 8}
                width="112"
                height="22"
                rx="4"
                fill="#064e3b"
                stroke="#34d399"
                strokeWidth="1.2"
              />
              <text
                x={toX1(summary.measuredCurieC) + 64}
                y={padT + 23}
                textAnchor="middle"
                fill="#d1fae5"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                {`T_c = ${summary.measuredCurieC.toFixed(1)} °C`}
              </text>
            </g>
          )}

          {/* Heating Curve */}
          {heatPath && (
            <path d={heatPath} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinejoin="round" />
          )}
          {heating.map((pt) => (
            <circle key={pt.id} cx={toX1(pt.tempC)} cy={toY1(pt.epsilonR)} r="4.8" fill="#f97316" stroke="#ffedd5" strokeWidth="1.3" />
          ))}

          {/* Cooling Curve */}
          {coolPath && (
            <path d={coolPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="6 4" strokeLinejoin="round" />
          )}
          {cooling.map((pt) => {
            const cx = toX1(pt.tempC);
            const cy = toY1(pt.epsilonR);
            return (
              <polygon
                key={pt.id}
                points={`${cx},${cy - 5.5} ${cx + 5.5},${cy} ${cx},${cy + 5.5} ${cx - 5.5},${cy}`}
                fill="#38bdf8"
                stroke="#e0f2fe"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Legend tucked cleanly in empty top-left quadrant */}
          <g transform={`translate(${padL + 14}, ${padT + 10})`}>
            <rect width="166" height="48" rx="6" fill="#0f172a" opacity="0.92" stroke="#334155" />
            <line x1="10" y1="16" x2="28" y2="16" stroke="#f97316" strokeWidth="2.4" />
            <circle cx="19" cy="16" r="3.6" fill="#f97316" stroke="#ffedd5" strokeWidth="1" />
            <text x="36" y="20" fill="#e2e8f0" fontSize="11">
              Heating Sweep ↑
            </text>
            <line x1="10" y1="35" x2="28" y2="35" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="4 3" />
            <polygon points="19,31 23,35 19,39 15,35" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
            <text x="36" y="39" fill="#e2e8f0" fontSize="11">
              Cooling Sweep ↓
            </text>
          </g>
        </svg>
      </div>

      {/* Graph 2: Curie-Weiss Law 1 / epsilon_r vs T above T_c */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100">
              Graph 2: Curie–Weiss Plot — 1 / ε_r versus T (Paraelectric Region T &gt; T_c)
            </h3>
            <p className="text-xs text-slate-400">
              Straight line 1/ε_r = (T − T_0) / C_cw gives slope = 1/C_cw and horizontal intercept T_0.
            </p>
          </div>
          {canFitCw && (
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-500/35 text-sky-200">
                {`C_cw = ${(summary.curieWeissConstK / 1e5).toFixed(2)} × 10⁵ K`}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-200">
                {`T_0 = ${summary.weissTempT0C.toFixed(1)} °C`}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
                {`R² = ${summary.cwRSquared.toFixed(5)}`}
              </span>
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
          role="img"
          aria-label="Curie-Weiss linear plot of inverse dielectric constant 1/epsilon_r versus temperature T above the Curie point with extrapolated x-intercept T_0"
        >
          {tTicks2.map((t) => {
            const x = toX2(t);
            return (
              <g key={`x2-${t}`}>
                <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                <text x={x} y={padT + plotH + 19} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                  {t}
                </text>
              </g>
            );
          })}

          {yTicks2.map((yv) => {
            const y = toY2(yv);
            return (
              <g key={`y2-${yv}`}>
                <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke={yv === 0 ? '#475569' : '#1e293b'} strokeWidth={yv === 0 ? '1.4' : '1'} />
                <text x={padL - 10} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                  {yv.toFixed(1)}
                </text>
              </g>
            );
          })}

          <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#475569" strokeWidth="1.4" />

          <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="600">
            Temperature, T (°C) [Paraelectric T &gt; T_c]
          </text>
          <text
            x={19}
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontWeight="600"
            transform={`rotate(-90 19 ${padT + plotH / 2})`}
          >
            Inverse Dielectric Constant, 1/ε_r (×10⁻⁴)
          </text>

          {!canFitCw && (
            <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="13" fontFamily="monospace">
              Record at least 2–3 temperatures above T_c (~126–180 °C) to fit 1/ε_r vs T
            </text>
          )}

          {canFitCw && (
            <g>
              {/* Extrapolated dashed line to T_0 */}
              <line
                x1={toX2(cwStartT)}
                y1={toY2(cwStartY)}
                x2={toX2(cwPoints[0].tempC)}
                y2={toY2((summary.cwSlopePerK * cwPoints[0].tempC + summary.cwIntercept) * 1e4)}
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              {/* Fitted solid Curie-Weiss line through paraelectric points */}
              <line
                x1={toX2(cwPoints[0].tempC)}
                y1={toY2((summary.cwSlopePerK * cwPoints[0].tempC + summary.cwIntercept) * 1e4)}
                x2={toX2(cwEndT)}
                y2={toY2(cwEndY)}
                stroke="#38bdf8"
                strokeWidth="2.5"
              />
              {/* T_0 intercept marker on horizontal axis */}
              {summary.weissTempT0C >= tMin2 && summary.weissTempT0C <= tMax2 && (
                <g>
                  <circle cx={toX2(summary.weissTempT0C)} cy={toY2(0)} r="5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.4" />
                  <text
                    x={toX2(summary.weissTempT0C)}
                    y={toY2(0) - 11}
                    textAnchor="middle"
                    fill="#fde68a"
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {`T_0 = ${summary.weissTempT0C.toFixed(1)} °C`}
                  </text>
                </g>
              )}
            </g>
          )}

          {cwPoints.map((pt) => (
            <circle
              key={`cw-${pt.id}`}
              cx={toX2(pt.tempC)}
              cy={toY2(pt.invEpsilonR * 1e4)}
              r="5"
              fill="#10b981"
              stroke="#ecfdf5"
              strokeWidth="1.4"
            />
          ))}

          {canFitCw && (
            <g transform={`translate(${padL + 14}, ${padT + 10})`}>
              <rect width="234" height="30" rx="6" fill="#0f172a" opacity="0.92" stroke="#334155" />
              <line x1="10" y1="15" x2="28" y2="15" stroke="#38bdf8" strokeWidth="2.5" />
              <text x="36" y="19" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
                {`Slope = ${(summary.cwSlopePerK * 1e6).toFixed(2)} × 10⁻⁶ K⁻¹`}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
