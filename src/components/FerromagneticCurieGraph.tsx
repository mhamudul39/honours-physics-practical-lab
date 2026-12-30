import React from 'react';
import {
  CURIE_MATERIALS,
  CURIE_MIN_READINGS,
  type CurieAnalysisSummary,
  type CurieMaterialId,
  type CurieReading,
} from '../utils/ferromagneticCurie';

interface FerromagneticCurieGraphProps {
  materialId: CurieMaterialId;
  readings: CurieReading[];
  summary: CurieAnalysisSummary;
}

export const FerromagneticCurieGraph: React.FC<FerromagneticCurieGraphProps> = ({
  materialId,
  readings,
  summary,
}) => {
  const displayMaterialId =
    readings.length > 0 ? summary.recordedMaterialId : materialId;
  const spec = CURIE_MATERIALS[displayMaterialId];

  const W = 720;
  const H = 375;
  const padL = 74;
  const padR = 32;
  const padT = 34;
  const padB = 58;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  // Honest axis scales starting at 0 for Induced EMF and clean 0..maxTemp for T
  const xMin = 0;
  const xMax = spec.maxTempC <= 220 ? 220 : spec.maxTempC <= 340 ? 340 : 480;
  const yMin = 0;
  const peakEmf = Math.max(
    spec.lowTempEmfMv * 1.08,
    ...readings.map((r) => r.inducedEmfMv * 1.08)
  );
  const yMax = Math.ceil(peakEmf / 20) * 20;

  const toX = (t: number) => padL + ((t - xMin) / (xMax - xMin)) * plotW;
  const toY = (e: number) => padT + plotH - ((e - yMin) / (yMax - yMin)) * plotH;

  // Non-overlapping tick grids
  const xStep = xMax <= 220 ? 40 : xMax <= 340 ? 60 : 80;
  const xTicks: number[] = [];
  for (let t = 0; t <= xMax + 1e-6; t += xStep) {
    xTicks.push(t);
  }

  const yStep = yMax <= 160 ? 20 : 40;
  const yTicks: number[] = [];
  for (let e = 0; e <= yMax + 1e-6; e += yStep) {
    yTicks.push(e);
  }

  const heating = readings
    .filter((r) => r.sweepPhase === 'heating')
    .sort((a, b) => a.tempC - b.tempC);
  const cooling = readings
    .filter((r) => r.sweepPhase === 'cooling')
    .sort((a, b) => a.tempC - b.tempC);

  const heatingPath =
    heating.length >= 2
      ? heating.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.tempC)} ${toY(p.inducedEmfMv)}`).join(' ')
      : '';
  const coolingPath =
    cooling.length >= 2
      ? cooling.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.tempC)} ${toY(p.inducedEmfMv)}`).join(' ')
      : '';

  const showCurieMarker = summary.ready && summary.measuredCurieC > 0;
  const curieX = showCurieMarker ? toX(summary.measuredCurieC) : 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-100">
            Transition Curve: Secondary Induced EMF E vs Temperature T ({spec.shortName})
          </h3>
          <p className="text-xs text-slate-400">
            Sharp collapse in induced emf marks the ferromagnetic-to-paramagnetic transition at Curie temperature T_c.
          </p>
        </div>
        {showCurieMarker && (
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-200">
              {`Measured T_c = ${summary.measuredCurieC.toFixed(1)} °C`}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-200">
              {`Max |dE/dT| = ${summary.maxSlopeMvPerC.toFixed(2)} mV/°C`}
            </span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
        role="img"
        aria-label="Graph of secondary coil induced EMF in millivolts versus temperature in degrees Celsius showing heating and cooling curves and the Curie temperature"
      >
        {/* Grid lines & ticks */}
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
                {xt}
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
                stroke={yt === 0 ? '#475569' : '#1e293b'}
                strokeWidth={yt === 0 ? '1.4' : '1'}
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
                {yt}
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

        {/* Axis labels */}
        <text
          x={padL + plotW / 2}
          y={H - 12}
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="13"
          fontWeight="600"
        >
          Temperature, T (°C)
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
          Secondary Induced EMF, E (mV)
        </text>

        {/* Empty state */}
        {readings.length === 0 && (
          <text
            x={padL + plotW / 2}
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#64748b"
            fontSize="13.5"
            fontFamily="monospace"
          >
            {`Record ≥ ${CURIE_MIN_READINGS} temperatures spanning the drop (plus cooling points) to locate T_c`}
          </text>
        )}

        {/* Vertical Curie Temperature marker */}
        {showCurieMarker && (
          <g>
            <line
              x1={curieX}
              y1={padT}
              x2={curieX}
              y2={padT + plotH}
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <rect
              x={Math.min(padL + plotW - 118, Math.max(padL + 6, curieX - 56))}
              y={padT + 8}
              width="112"
              height="22"
              rx="4"
              fill="#064e3b"
              stroke="#34d399"
              strokeWidth="1.2"
            />
            <text
              x={Math.min(padL + plotW - 62, Math.max(padL + 62, curieX))}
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

        {/* Heating curve */}
        {heatingPath && (
          <path
            d={heatingPath}
            fill="none"
            stroke="#f97316"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
        {heating.map((pt) => (
          <circle
            key={pt.id}
            cx={toX(pt.tempC)}
            cy={toY(pt.inducedEmfMv)}
            r="5"
            fill="#f97316"
            stroke="#ffedd5"
            strokeWidth="1.4"
          />
        ))}

        {/* Cooling curve */}
        {coolingPath && (
          <path
            d={coolingPath}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.3"
            strokeDasharray="6 4"
            strokeLinejoin="round"
          />
        )}
        {cooling.map((pt) => {
          const cx = toX(pt.tempC);
          const cy = toY(pt.inducedEmfMv);
          return (
            <polygon
              key={pt.id}
              points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
              fill="#38bdf8"
              stroke="#e0f2fe"
              strokeWidth="1.3"
            />
          );
        })}

        {/* Legend inside empty bottom-left region */}
        <g transform={`translate(${padL + 14}, ${padT + plotH - 62})`}>
          <rect width="168" height="50" rx="6" fill="#0f172a" opacity="0.92" stroke="#334155" />
          <line x1="10" y1="17" x2="28" y2="17" stroke="#f97316" strokeWidth="2.4" />
          <circle cx="19" cy="17" r="3.8" fill="#f97316" stroke="#ffedd5" strokeWidth="1" />
          <text x="36" y="21" fill="#e2e8f0" fontSize="11">
            Heating Sweep ↑
          </text>
          <line x1="10" y1="36" x2="28" y2="36" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="4 3" />
          <polygon points="19,32 23,36 19,40 15,36" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
          <text x="36" y="40" fill="#e2e8f0" fontSize="11">
            Cooling Sweep ↓
          </text>
        </g>
      </svg>
    </div>
  );
};
