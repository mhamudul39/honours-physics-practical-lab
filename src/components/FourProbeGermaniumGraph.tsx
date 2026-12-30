import React from 'react';
import {
  GE_MIN_READINGS,
  type GeFourProbeReading,
  type GeRegressionSummary,
} from '../utils/fourProbeGermanium';

interface FourProbeGermaniumGraphProps {
  readings: GeFourProbeReading[];
  summary: GeRegressionSummary;
}

export const FourProbeGermaniumGraph: React.FC<FourProbeGermaniumGraphProps> = ({
  readings,
  summary,
}) => {
  const W = 720;
  const H = 370;
  const padL = 74;
  const padR = 32;
  const padT = 32;
  const padB = 58;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  // Honest Arrhenius window covering 25..150 °C (1000/T in 2.36..3.35 K^-1)
  const xs = readings.map((r) => r.invTemp1000);
  const ys = readings.map((r) => r.lnSigma);

  const xMin = xs.length > 0 ? Math.min(2.3, Math.floor((Math.min(...xs) - 0.08) * 10) / 10) : 2.3;
  const xMax = xs.length > 0 ? Math.max(3.4, Math.ceil((Math.max(...xs) + 0.08) * 10) / 10) : 3.4;

  const yMinRaw = ys.length > 0 ? Math.min(-4.2, Math.min(...ys) - 0.35) : -4.2;
  const yMaxRaw = ys.length > 0 ? Math.max(0.2, Math.max(...ys) + 0.35) : 0.2;
  const yMin = Math.floor(yMinRaw * 2) / 2;
  const yMax = Math.ceil(yMaxRaw * 2) / 2;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  // Clean non-overlapping tick steps
  const xTicks: number[] = [];
  const xStep = 0.2;
  for (let t = Math.ceil(xMin / xStep) * xStep; t <= xMax + 1e-6; t += xStep) {
    xTicks.push(Number(t.toFixed(2)));
  }

  const yTicks: number[] = [];
  const yRange = yMax - yMin;
  const yStep = yRange <= 4.5 ? 0.5 : 1.0;
  for (let t = Math.ceil(yMin / yStep) * yStep; t <= yMax + 1e-6; t += yStep) {
    yTicks.push(Number(t.toFixed(2)));
  }

  // Best-fit line endpoints across the recorded x span
  const sorted = [...readings].sort((a, b) => a.invTemp1000 - b.invTemp1000);
  const canFit = sorted.length >= 2 && summary.sxx > 1e-9;
  const fitX1 = canFit ? Math.max(xMin, sorted[0].invTemp1000 - 0.04) : xMin;
  const fitX2 = canFit ? Math.min(xMax, sorted[sorted.length - 1].invTemp1000 + 0.04) : xMax;
  const fitY1 = summary.intercept + summary.slopeK * fitX1;
  const fitY2 = summary.intercept + summary.slopeK * fitX2;

  // Slope triangle coordinates when ≥ 2 points
  const triX1 = canFit ? fitX1 + (fitX2 - fitX1) * 0.25 : 0;
  const triX2 = canFit ? fitX1 + (fitX2 - fitX1) * 0.72 : 0;
  const triY1 = summary.intercept + summary.slopeK * triX1;
  const triY2 = summary.intercept + summary.slopeK * triX2;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-100">
            Arrhenius Graph: ln(σ) versus 1000 / T
          </h3>
          <p className="text-xs text-slate-400">
            Negative straight-line slope m = d(ln σ) / d(1000/T) gives Germanium band gap E_g = −2000 k_B m.
          </p>
        </div>
        {canFit && (
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-500/35 text-sky-200">
              {`Slope m = ${summary.slopeK.toFixed(3)} K`}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
              {`R² = ${summary.rSquared.toFixed(5)}`}
            </span>
            {summary.ready && (
              <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-200">
                {`E_g = ${summary.bandGapEv.toFixed(3)} eV`}
              </span>
            )}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
        role="img"
        aria-label="Arrhenius plot of natural logarithm of conductivity ln(sigma) versus 1000/T in inverse kelvin with best-fit line"
      >
        {/* Grid lines */}
        {xTicks.map((xt) => {
          const x = toX(xt);
          return (
            <g key={`gx-${xt}`}>
              <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
              <line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 5} stroke="#64748b" strokeWidth="1.2" />
              <text
                x={x}
                y={padT + plotH + 20}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {xt.toFixed(1)}
              </text>
            </g>
          );
        })}

        {yTicks.map((yt) => {
          const y = toY(yt);
          return (
            <g key={`gy-${yt}`}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke={Math.abs(yt) < 1e-6 ? '#334155' : '#1e293b'}
                strokeWidth={Math.abs(yt) < 1e-6 ? '1.4' : '1'}
              />
              <line x1={padL - 5} y1={y} x2={padL} y2={y} stroke="#64748b" strokeWidth="1.2" />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11.5"
                fontFamily="monospace"
              >
                {yt.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Plot border */}
        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="none"
          stroke="#475569"
          strokeWidth="1.4"
        />

        {/* Axis titles */}
        <text
          x={padL + plotW / 2}
          y={H - 12}
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="13"
          fontWeight="600"
        >
          Inverse Temperature, 1000 / T (K⁻¹)
        </text>
        <text
          x={20}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="13"
          fontWeight="600"
          transform={`rotate(-90 20 ${padT + plotH / 2})`}
        >
          ln(σ)  [σ in S/cm]
        </text>

        {/* Empty state prompt */}
        {readings.length === 0 && (
          <text
            x={padL + plotW / 2}
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#64748b"
            fontSize="14"
            fontFamily="monospace"
          >
            {`Record at least ${GE_MIN_READINGS} temperatures (25–145 °C) to plot ln(σ) vs 1000/T`}
          </text>
        )}

        {/* Best-fit regression line & slope triangle */}
        {canFit && (
          <g>
            {/* Slope right triangle */}
            <path
              d={`M ${toX(triX1)} ${toY(triY1)} L ${toX(triX1)} ${toY(triY2)} L ${toX(triX2)} ${toY(triY2)}`}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.4"
              strokeDasharray="4 4"
              opacity="0.85"
            />
            <text
              x={toX(triX1) - 8}
              y={(toY(triY1) + toY(triY2)) / 2 + 4}
              textAnchor="end"
              fill="#fde68a"
              fontSize="11"
              fontFamily="monospace"
            >
              Δ(ln σ)
            </text>
            <text
              x={(toX(triX1) + toX(triX2)) / 2}
              y={toY(triY2) + 15}
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11"
              fontFamily="monospace"
            >
              Δ(1000/T)
            </text>

            {/* Regression line */}
            <line
              x1={toX(fitX1)}
              y1={toY(fitY1)}
              x2={toX(fitX2)}
              y2={toY(fitY2)}
              stroke="#38bdf8"
              strokeWidth="2.4"
            />
          </g>
        )}

        {/* Experimental data points */}
        {sorted.map((pt) => {
          const cx = toX(pt.invTemp1000);
          const cy = toY(pt.lnSigma);
          return (
            <g key={pt.id}>
              <circle
                cx={cx}
                cy={cy}
                r="5.2"
                fill="#10b981"
                stroke="#ecfdf5"
                strokeWidth="1.5"
              />
              <text
                x={cx + 8}
                y={cy - 7}
                fill="#cbd5e1"
                fontSize="10.5"
                fontFamily="monospace"
              >
                {`${pt.tempC}°C`}
              </text>
            </g>
          );
        })}

        {/* Legend inside top-right */}
        <g transform={`translate(${padL + plotW - 188}, ${padT + 10})`}>
          <rect width="178" height="46" rx="6" fill="#0f172a" opacity="0.92" stroke="#334155" />
          <circle cx="16" cy="15" r="4.5" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
          <text x="28" y="19" fill="#e2e8f0" fontSize="11">
            Measured Ge Points
          </text>
          <line x1="10" y1="33" x2="23" y2="33" stroke="#38bdf8" strokeWidth="2.4" />
          <text x="28" y="37" fill="#e2e8f0" fontSize="11">
            OLS Fit (slope = m)
          </text>
        </g>
      </svg>
    </div>
  );
};
