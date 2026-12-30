import React from 'react';
import {
  MR_MAX_FIELD_T,
  MR_MIN_READINGS,
  type MagnetoresistanceReading,
  type MagnetoresistanceSummary,
} from '../utils/magnetoresistance';

interface MagnetoresistanceGraphProps {
  readings: MagnetoresistanceReading[];
  summary: MagnetoresistanceSummary;
}

export const MagnetoresistanceGraph: React.FC<MagnetoresistanceGraphProps> = ({
  readings,
  summary,
}) => {
  const points = readings.map((r) => ({
    id: r.id,
    b: r.signedFieldT,
    b2: r.fieldSquaredT2,
    mrPct:
      summary.r0UsedOhm > 0
        ? ((r.resistanceOhm - summary.r0UsedOhm) / summary.r0UsedOhm) * 100
        : r.previewMrPercent,
  }));

  const maxMr = Math.max(
    4,
    ...points.map((p) => p.mrPct),
    summary.measuredCoeffAPct * MR_MAX_FIELD_T * MR_MAX_FIELD_T
  );
  const yStep = maxMr <= 8 ? 2 : maxMr <= 18 ? 4 : 5;
  const yMax = Math.ceil((maxMr * 1.15) / yStep) * yStep;
  const yTicks: number[] = [];
  for (let v = 0; v <= yMax + 1e-6; v += yStep) {
    yTicks.push(Number(v.toFixed(1)));
  }

  // Shared SVG geometry
  const W = 700;
  const H = 310;
  const padL = 68;
  const padR = 28;
  const padT = 26;
  const padB = 52;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toY = (mr: number) => padT + plotH - (Math.max(0, mr) / yMax) * plotH;

  // Graph 1: MR (%) vs B (-0.60 .. +0.60 T)
  const bMin = -0.6;
  const bMax = 0.6;
  const toXB = (b: number) => padL + ((b - bMin) / (bMax - bMin)) * plotW;
  const bTicks = [-0.6, -0.4, -0.2, 0.0, 0.2, 0.4, 0.6];

  // Theoretical parabola overlay from measured a when ready or >= 2 points
  const parabolaPath = (() => {
    if (points.length < 2 || summary.measuredCoeffAPct <= 0) return '';
    const cmds: string[] = [];
    for (let i = 0; i <= 48; i += 1) {
      const b = bMin + (i / 48) * (bMax - bMin);
      const mr = summary.measuredCoeffAPct * b * b;
      if (mr <= yMax) {
        cmds.push(`${cmds.length === 0 ? 'M' : 'L'} ${toXB(b)} ${toY(mr)}`);
      }
    }
    return cmds.join(' ');
  })();

  // Graph 2: MR (%) vs B^2 (0 .. 0.36 T^2)
  const b2Max = 0.4;
  const toXB2 = (b2: number) => padL + (b2 / b2Max) * plotW;
  const b2Ticks = [0.0, 0.08, 0.16, 0.24, 0.32, 0.4];
  const canFit = points.length >= 2 && summary.measuredCoeffAPct > 0;
  const lineEndB2 = canFit
    ? Math.min(b2Max, yMax / Math.max(summary.measuredCoeffAPct, 1e-6))
    : 0;

  return (
    <div className="space-y-5">
      {/* Graph 1: MR (%) vs Signed Magnetic Field B */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100">
              Graph 1: Magnetoresistance MR (%) versus Magnetic Field B
            </h3>
            <p className="text-xs text-slate-400">
              Symmetric parabolic curve across +B and −B confirms transverse magnetoresistance is an even function of B.
            </p>
          </div>
          {summary.symmetryPairs.length > 0 && (
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs font-mono">
              {`±B Symmetry: ${summary.symmetryPairs.length} pair${summary.symmetryPairs.length === 1 ? '' : 's'} checked`}
            </span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
          role="img"
          aria-label="Graph of magnetoresistance percentage MR versus signed magnetic field B in tesla showing symmetric parabolic increase for positive and negative fields"
        >
          {bTicks.map((bt) => {
            const x = toXB(bt);
            const isZero = Math.abs(bt) < 1e-6;
            return (
              <g key={`bx-${bt}`}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke={isZero ? '#475569' : '#1e293b'}
                  strokeWidth={isZero ? '1.5' : '1'}
                />
                <text
                  x={x}
                  y={padT + plotH + 19}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="monospace"
                >
                  {bt.toFixed(1)}
                </text>
              </g>
            );
          })}

          {yTicks.map((yt) => {
            const y = toY(yt);
            return (
              <g key={`by-${yt}`}>
                <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="monospace"
                >
                  {yt.toFixed(0)}
                </text>
              </g>
            );
          })}

          <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#475569" strokeWidth="1.4" />

          <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="600">
            Magnetic Field, B (T)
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
            Magnetoresistance, MR (%)
          </text>

          {points.length === 0 && (
            <text
              x={padL + plotW / 2}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
            >
              {`Record at least ${MR_MIN_READINGS} field values (+B and −B) to trace MR(%) vs B`}
            </text>
          )}

          {parabolaPath && (
            <path d={parabolaPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="5 4" opacity="0.9" />
          )}

          {points.map((pt) => {
            const isNeg = pt.b < -0.005;
            return (
              <circle
                key={`pb-${pt.id}`}
                cx={toXB(pt.b)}
                cy={toY(pt.mrPct)}
                r="5.2"
                fill={isNeg ? '#c084fc' : '#10b981'}
                stroke="#f8fafc"
                strokeWidth="1.4"
              />
            );
          })}

          {/* Legend top-center-left */}
          <g transform={`translate(${padL + 12}, ${padT + 10})`}>
            <rect width="176" height="46" rx="6" fill="#0f172a" opacity="0.92" stroke="#334155" />
            <circle cx="15" cy="15" r="4.2" fill="#10b981" stroke="#f8fafc" strokeWidth="1.1" />
            <text x="27" y="19" fill="#e2e8f0" fontSize="11">
              Forward (+B) Points
            </text>
            <circle cx="15" cy="33" r="4.2" fill="#c084fc" stroke="#f8fafc" strokeWidth="1.1" />
            <text x="27" y="37" fill="#e2e8f0" fontSize="11">
              Reversed (−B) Points
            </text>
          </g>
        </svg>
      </div>

      {/* Graph 2: Linearized MR (%) vs B^2 with Through-Origin Fit */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100">
              Graph 2: Linearized MR (%) versus B² (Through-Origin Fit)
            </h3>
            <p className="text-xs text-slate-400">
              Low-field quadratic law MR = a B² gives a straight line through (0, 0) with slope a.
            </p>
          </div>
          {canFit && (
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-500/35 text-sky-200">
                {`Slope = ${summary.measuredCoeffAPct.toFixed(2)} %/T²  (a = ${summary.measuredCoeffA.toFixed(4)} T⁻²)`}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
                {`R² = ${summary.rSquared.toFixed(5)}`}
              </span>
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
          role="img"
          aria-label="Linearized graph of magnetoresistance percentage MR versus magnetic field squared B^2 with straight-line fit through the origin"
        >
          {b2Ticks.map((t) => {
            const x = toXB2(t);
            return (
              <g key={`b2x-${t}`}>
                <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={x}
                  y={padT + plotH + 19}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="monospace"
                >
                  {t.toFixed(2)}
                </text>
              </g>
            );
          })}

          {yTicks.map((yt) => {
            const y = toY(yt);
            return (
              <g key={`b2y-${yt}`}>
                <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11.5"
                  fontFamily="monospace"
                >
                  {yt.toFixed(0)}
                </text>
              </g>
            );
          })}

          <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#475569" strokeWidth="1.4" />

          <text x={padL + plotW / 2} y={H - 10} textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="600">
            Magnetic Field Squared, B² (T²)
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
            Magnetoresistance, MR (%)
          </text>

          {canFit && (
            <line
              x1={toXB2(0)}
              y1={toY(0)}
              x2={toXB2(lineEndB2)}
              y2={toY(summary.measuredCoeffAPct * lineEndB2)}
              stroke="#38bdf8"
              strokeWidth="2.5"
            />
          )}

          {points.map((pt) => {
            const isNeg = pt.b < -0.005;
            return (
              <circle
                key={`pb2-${pt.id}`}
                cx={toXB2(pt.b2)}
                cy={toY(pt.mrPct)}
                r="5"
                fill={isNeg ? '#c084fc' : '#10b981'}
                stroke="#f8fafc"
                strokeWidth="1.4"
              />
            );
          })}

          {canFit && (
            <g transform={`translate(${padL + 14}, ${padT + 10})`}>
              <rect width="236" height="30" rx="6" fill="#0f172a" opacity="0.92" stroke="#334155" />
              <line x1="10" y1="15" x2="28" y2="15" stroke="#38bdf8" strokeWidth="2.5" />
              <text x="36" y="19" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
                {`Fit: MR = ${summary.measuredCoeffAPct.toFixed(2)}·B² (%/T²)`}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
