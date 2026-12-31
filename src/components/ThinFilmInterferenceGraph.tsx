import React, { useMemo } from 'react';
import {
  TF_MAX_NM,
  TF_MIN_EXTREMA,
  TF_MIN_NM,
  generateTransmittanceSpectrum,
  type ThinFilmAnalysis,
  type ThinFilmReading,
  type ThinFilmSampleId,
} from '../utils/thinFilmInterference';

interface ThinFilmInterferenceGraphProps {
  sampleId: ThinFilmSampleId;
  powerOn: boolean;
  baselineZeroed: boolean;
  wavelengthNm: number;
  readings: ThinFilmReading[];
  analysis: ThinFilmAnalysis | null;
}

export const ThinFilmInterferenceGraph: React.FC<ThinFilmInterferenceGraphProps> = ({
  sampleId,
  powerOn,
  baselineZeroed,
  wavelengthNm,
  readings,
  analysis,
}) => {
  const sampleReadings = useMemo(
    () =>
      readings
        .filter((r) => r.sampleId === sampleId)
        .slice()
        .sort((a, b) => b.wavelengthNm - a.wavelengthNm),
    [readings, sampleId]
  );

  const spectrum = useMemo(
    () => generateTransmittanceSpectrum(sampleId, 2),
    [sampleId]
  );

  // Graph 1 geometry: %T vs Wavelength (400-900 nm)
  const W = 680;
  const H1 = 290;
  const padL = 62;
  const padR = 26;
  const padT = 26;
  const padB = 48;
  const plotW = W - padL - padR;
  const plotH1 = H1 - padT - padB;

  const yMin1 = 45;
  const yMax1 = 100;

  const xScale1 = (wl: number) =>
    padL + ((wl - TF_MIN_NM) / (TF_MAX_NM - TF_MIN_NM)) * plotW;
  const yScale1 = (t: number) =>
    padT + ((yMax1 - t) / (yMax1 - yMin1)) * plotH1;

  const curvePath = useMemo(() => {
    return spectrum
      .map(
        (pt, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${xScale1(pt.wavelengthNm).toFixed(1)} ${yScale1(pt.transmittancePercent).toFixed(1)}`
      )
      .join(' ');
  }, [spectrum]);

  const xTicks1 = [400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900];
  const yTicks1 = [50, 60, 70, 80, 90, 100];

  // Assign clean M1, M2... and m1, m2... labels to recorded points
  const labelledPoints = useMemo(() => {
    let maxIdx = 0;
    let minIdx = 0;
    return sampleReadings.map((r) => {
      if (r.extremumType === 'max') {
        maxIdx += 1;
        return { ...r, shortLabel: `M${maxIdx}` };
      }
      minIdx += 1;
      return { ...r, shortLabel: `m${minIdx}` };
    });
  }, [sampleReadings]);

  const showLiveCurve = (powerOn && baselineZeroed) || sampleReadings.length > 0;

  // Graph 2 geometry: Pairwise Thickness d (nm) + Mean Line
  const H2 = 240;
  const plotH2 = H2 - padT - padB;

  const pairChartBounds = useMemo(() => {
    if (!analysis || analysis.pairs.length === 0) {
      return { yMin: 0, yMax: 1000, ticks: [0, 250, 500, 750, 1000] };
    }
    const vals = analysis.pairs.map((p) => p.thicknessNm);
    const minVal = Math.min(...vals, analysis.meanThicknessNm);
    const maxVal = Math.max(...vals, analysis.meanThicknessNm);
    const center = (minVal + maxVal) / 2;
    const halfSpan = Math.max(120, (maxVal - minVal) * 1.4);
    const yMin = Math.max(0, Math.floor((center - halfSpan) / 50) * 50);
    const yMax = Math.ceil((center + halfSpan) / 50) * 50;
    const step = (yMax - yMin) / 4;
    const ticks = [0, 1, 2, 3, 4].map((i) => Math.round(yMin + i * step));
    return { yMin, yMax, ticks };
  }, [analysis]);

  const yScale2 = (dNm: number) =>
    padT +
    ((pairChartBounds.yMax - dNm) /
      Math.max(1, pairChartBounds.yMax - pairChartBounds.yMin)) *
      plotH2;

  return (
    <div className="space-y-5">
      {/* GRAPH 1: UV-Visible Transmittance Interference Spectrum */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100">
              1. UV-Visible Transmittance Spectrum (%T vs λ)
            </h3>
            <p className="text-xs text-slate-400">
              Constructive interference maxima (emerald) and destructive minima (amber) across 400–900 nm
            </p>
          </div>
          <span
            data-testid="tf-graph-fringe-badge"
            className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
              sampleReadings.length >= TF_MIN_EXTREMA
                ? 'bg-emerald-950/60 border-emerald-700/70 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            Extrema recorded: {sampleReadings.length} / {TF_MIN_EXTREMA}+
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H1}`}
          className="w-full h-auto block"
          role="img"
          aria-label="UV-Visible transmittance spectrum showing sinusoidal interference fringes versus wavelength from 400 to 900 nanometres"
        >
          <rect x="0" y="0" width={W} height={H1} rx="10" fill="#0b1220" />

          {/* Gridlines */}
          {xTicks1.map((wl) => {
            const x = xScale1(wl);
            return (
              <g key={`x-${wl}`}>
                <line x1={x} y1={padT} x2={x} y2={padT + plotH1} stroke="#1e293b" strokeWidth="1" />
                <text x={x} y={H1 - 24} textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                  {wl}
                </text>
              </g>
            );
          })}
          {yTicks1.map((t) => {
            const y = yScale1(t);
            return (
              <g key={`y-${t}`}>
                <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" fill="#94a3b8" fontSize="10.5">
                  {t}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH1} stroke="#475569" strokeWidth="1.5" />
          <line x1={padL} y1={padT + plotH1} x2={padL + plotW} y2={padT + plotH1} stroke="#475569" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y={H1 - 6}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontWeight="600"
          >
            Wavelength λ (nm)
          </text>
          <text
            x={16}
            y={padT + plotH1 / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.5"
            fontWeight="600"
            transform={`rotate(-90 16 ${padT + plotH1 / 2})`}
          >
            Transmittance (%T)
          </text>

          {/* Spectrum Curve */}
          {showLiveCurve ? (
            <path
              d={curvePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          ) : (
            <text
              x={padL + plotW / 2}
              y={padT + plotH1 / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12.5"
              fontWeight="600"
            >
              Power ON and zero with Blank Glass to display the live interference spectrum
            </text>
          )}

          {/* Live Wavelength Cursor */}
          {powerOn && baselineZeroed && (
            <line
              x1={xScale1(wavelengthNm)}
              y1={padT}
              x2={xScale1(wavelengthNm)}
              y2={padT + plotH1}
              stroke="#f43f5e"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
          )}

          {/* Recorded Maxima & Minima Markers */}
          {labelledPoints.map((pt) => {
            const cx = xScale1(pt.wavelengthNm);
            const cy = yScale1(pt.transmittancePercent);
            const isMax = pt.extremumType === 'max';
            return (
              <g key={pt.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="5.5"
                  fill={isMax ? '#10b981' : '#f59e0b'}
                  stroke="#020617"
                  strokeWidth="1.5"
                />
                <text
                  x={cx}
                  y={isMax ? cy - 10 : cy + 16}
                  textAnchor="middle"
                  fill={isMax ? '#6ee7b7' : '#fcd34d'}
                  fontSize="10"
                  fontWeight="700"
                >
                  {pt.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Clean non-overlapping Legend below Graph 1 */}
        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-300 font-mono">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Constructive Maxima (M)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            Destructive Minima (m)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-sky-400 inline-block" />
            Simulated %T Interference Curve
          </span>
        </div>
      </div>

      {/* GRAPH 2: Pairwise Film Thickness d (nm) + Mean Line */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100">
              2. Pairwise Film Thickness Consistency (d vs Fringe Pair)
            </h3>
            <p className="text-xs text-slate-400">
              Each consecutive same-type fringe pair yields an independent thickness estimate d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)]
            </p>
          </div>
          {analysis && (
            <span
              data-testid="tf-graph-mean-badge"
              className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-emerald-950/70 border border-emerald-700/70 text-emerald-300"
            >
              Mean d = {analysis.meanThicknessNm.toFixed(1)} nm ({analysis.meanThicknessUm.toFixed(3)} μm)
            </span>
          )}
        </div>

        {!analysis ? (
          <div className="rounded-xl bg-slate-950/70 border border-dashed border-slate-700 px-4 py-8 text-center text-xs text-slate-400">
            Pairwise thickness plot and mean thickness line remain locked until at least {TF_MIN_EXTREMA} interference extrema spanning ≥ 150 nm are recorded.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H2}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Pairwise thin film thickness estimates plotted for each fringe pair with horizontal mean thickness line"
          >
            <rect x="0" y="0" width={W} height={H2} rx="10" fill="#0b1220" />

            {/* Y Grid & Ticks */}
            {pairChartBounds.ticks.map((val) => {
              const y = yScale2(val);
              return (
                <g key={`py-${val}`}>
                  <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={y + 3.5} textAnchor="end" fill="#94a3b8" fontSize="10.5">
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH2} stroke="#475569" strokeWidth="1.5" />
            <line x1={padL} y1={padT + plotH2} x2={padL + plotW} y2={padT + plotH2} stroke="#475569" strokeWidth="1.5" />

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={H2 - 6}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontWeight="600"
            >
              Consecutive Interference Fringe Pair
            </text>
            <text
              x={16}
              y={padT + plotH2 / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11.5"
              fontWeight="600"
              transform={`rotate(-90 16 ${padT + plotH2 / 2})`}
            >
              Thickness d (nm)
            </text>

            {/* Horizontal Mean Thickness Line */}
            <line
              x1={padL}
              y1={yScale2(analysis.meanThicknessNm)}
              x2={padL + plotW}
              y2={yScale2(analysis.meanThicknessNm)}
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            {/* Top-right Mean Callout in clean headroom (never collides with bar point labels) */}
            <g transform={`translate(${padL + plotW - 224}, ${padT + 6})`}>
              <rect x="0" y="0" width="218" height="22" rx="5" fill="#064e3b" fillOpacity="0.92" stroke="#10b981" strokeWidth="1" />
              <line x1="10" y1="11" x2="26" y2="11" stroke="#34d399" strokeWidth="2" strokeDasharray="4 2" />
              <text x="32" y="14.5" fill="#a7f3d0" fontSize="10" fontWeight="700">
                Mean d = {analysis.meanThicknessNm.toFixed(1)} nm ({analysis.meanThicknessUm.toFixed(3)} μm)
              </text>
            </g>

            {/* Pair Points & Labels */}
            {analysis.pairs.map((pair, idx) => {
              const stepX = plotW / (analysis.pairs.length + 1);
              const cx = padL + stepX * (idx + 1);
              const cy = yScale2(pair.thicknessNm);
              const color = pair.extremumType === 'max' ? '#38bdf8' : '#fbbf24';
              return (
                <g key={`pair-${pair.pairIndex}`}>
                  <line
                    x1={cx}
                    y1={padT + plotH2}
                    x2={cx}
                    y2={cy}
                    stroke={color}
                    strokeOpacity="0.35"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <circle cx={cx} cy={cy} r="5.5" fill={color} stroke="#020617" strokeWidth="1.5" />
                  <text
                    x={cx}
                    y={cy - 12}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {pair.thicknessNm.toFixed(0)} nm
                  </text>
                  <text
                    x={cx}
                    y={H2 - 24}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9.5"
                  >
                    {pair.label1}–{pair.label2}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};
