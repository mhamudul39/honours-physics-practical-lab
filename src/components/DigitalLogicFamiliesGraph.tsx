import React, { useMemo } from 'react';
import {
  LOGIC_FAMILY_SPECS,
  getSweepBounds,
  type LogicFamilyReading,
  type LogicFamilySummary,
} from '../utils/digitalLogicFamilies';

interface DigitalLogicFamiliesGraphProps {
  readings: LogicFamilyReading[];
  summary: LogicFamilySummary;
}

export const DigitalLogicFamiliesGraph: React.FC<DigitalLogicFamiliesGraphProps> = ({
  readings,
  summary,
}) => {
  const recFamily = summary.recordedSetup.family;
  const recSupply = summary.recordedSetup.supplyVoltage;
  const spec = LOGIC_FAMILY_SPECS[recFamily];
  const bounds = getSweepBounds(recFamily, recSupply);

  // Plot geometry (viewBox 0 0 760 320)
  const padL = 70;
  const padR = 76;
  const padT = 36;
  const padB = 56;
  const plotW = 760 - padL - padR; // 614
  const plotH = 320 - padT - padB; // 228

  const { xMin, xMax, yMin, yMax, xTicks, yTicks } = useMemo(() => {
    const xmin = bounds.min;
    const xmax = bounds.max;
    const ymin = recFamily === 'ecl' ? -2.0 : 0.0;
    const ymax = recFamily === 'ecl' ? -0.4 : recSupply;

    // 5 uniform non-skipped ticks on both axes
    const makeTicks = (lo: number, hi: number) =>
      [0, 1, 2, 3, 4].map((i) => {
        const val = lo + ((hi - lo) * i) / 4;
        return {
          val,
          label: `${val.toFixed(2)}`,
        };
      });

    return {
      xMin: xmin,
      xMax: xmax,
      yMin: ymin,
      yMax: ymax,
      xTicks: makeTicks(xmin, xmax),
      yTicks: makeTicks(ymin, ymax),
    };
  }, [bounds.min, bounds.max, recFamily, recSupply]);

  const xOf = (v: number) =>
    padL + ((Math.max(xMin, Math.min(xMax, v)) - xMin) / Math.max(0.001, xMax - xMin)) * plotW;
  const yOf = (v: number) =>
    padT + plotH - ((Math.max(yMin, Math.min(yMax, v)) - yMin) / Math.max(0.001, yMax - yMin)) * plotH;

  // Sort recorded sweep readings strictly by V_in ascending; NEVER extrapolate past recorded range
  const sortedPoints = useMemo(() => {
    return [...readings]
      .sort((a, b) => a.vin - b.vin)
      .map((r) => ({
        id: r.id,
        vin: r.vin,
        vout: r.voutMeasured,
        x: xOf(r.vin),
        y: yOf(r.voutMeasured),
      }));
  }, [readings, xMin, xMax, yMin, yMax]);

  const polylinePath = useMemo(() => {
    if (sortedPoints.length < 2) return '';
    return sortedPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }, [sortedPoints]);

  const t = summary.thresholds;

  return (
    <section
      id="graph"
      className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Live Graph: Voltage Transfer Curve (V_out vs V_in)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Measured DC transfer characteristic from recorded sweep points only (no extrapolation past data)
          </p>
        </div>

        <div className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
          {spec.shortName} · {spec.supplyLabel} = {recSupply >= 0 ? '+' : ''}
          {recSupply.toFixed(1)} V · {readings.length} pt{readings.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#060c18] p-2 sm:p-3 overflow-hidden">
        <svg
          data-testid="dlf-live-graph-svg"
          viewBox="0 0 760 320"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Voltage Transfer Curve V_out vs V_in for ${spec.shortName}`}
        >
          {/* Plot Box */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="#07101f"
            stroke="#334155"
            strokeWidth="1.1"
          />

          {/* Horizontal Grid + Y-Axis Ticks (Zero Skipped Ticks) */}
          {yTicks.map((yt) => {
            const y = yOf(yt.val);
            return (
              <g key={`y-${yt.label}`}>
                <line
                  x1={padL}
                  y1={y}
                  x2={padL + plotW}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#cbd5e1"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {yt.label}
                </text>
              </g>
            );
          })}

          {/* Vertical Grid + X-Axis Ticks (Zero Skipped Ticks) */}
          {xTicks.map((xt) => {
            const x = xOf(xt.val);
            return (
              <g key={`x-${xt.label}`}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={padT + plotH + 18}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="600"
                >
                  {xt.label}
                </text>
              </g>
            );
          })}

          {/* Logic Threshold Guides (rendered ONLY once >= 3 readings unlock analysis -> zero leakage!) */}
          {summary.unlocked && (
            <g>
              {/* V_OH,min horizontal guide */}
              <line
                x1={padL}
                y1={yOf(t.vOHmin)}
                x2={padL + plotW}
                y2={yOf(t.vOHmin)}
                stroke="#34d399"
                strokeOpacity="0.45"
                strokeDasharray="4 4"
              />
              <text
                x={padL + plotW + 6}
                y={yOf(t.vOHmin) + 3.5}
                fill="#34d399"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                V_OH {t.vOHmin.toFixed(2)}
              </text>

              {/* V_OL,max horizontal guide */}
              <line
                x1={padL}
                y1={yOf(t.vOLmax)}
                x2={padL + plotW}
                y2={yOf(t.vOLmax)}
                stroke="#f59e0b"
                strokeOpacity="0.45"
                strokeDasharray="4 4"
              />
              <text
                x={padL + plotW + 6}
                y={yOf(t.vOLmax) + 3.5}
                fill="#fbbf24"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                V_OL {t.vOLmax.toFixed(2)}
              </text>

              {/* V_IL,max vertical guide */}
              <line
                x1={xOf(t.vILmax)}
                y1={padT}
                x2={xOf(t.vILmax)}
                y2={padT + plotH}
                stroke="#38bdf8"
                strokeOpacity="0.5"
                strokeDasharray="3 3"
              />
              <text
                x={xOf(t.vILmax)}
                y={padT - 10}
                textAnchor="middle"
                fill="#38bdf8"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                V_IL={t.vILmax.toFixed(2)}
              </text>

              {/* V_IH,min vertical guide */}
              <line
                x1={xOf(t.vIHmin)}
                y1={padT}
                x2={xOf(t.vIHmin)}
                y2={padT + plotH}
                stroke="#c084fc"
                strokeOpacity="0.5"
                strokeDasharray="3 3"
              />
              <text
                x={xOf(t.vIHmin)}
                y={padT - 10}
                textAnchor="middle"
                fill="#c084fc"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                V_IH={t.vIHmin.toFixed(2)}
              </text>
            </g>
          )}

          {/* Recorded Data Polyline (Strictly connecting measured points, zero extrapolation) */}
          {polylinePath && (
            <path
              d={polylinePath}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          )}

          {/* Recorded Measurement Dots */}
          {sortedPoints.map((pt, idx) => (
            <g key={pt.id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="5.2"
                fill="#064e3b"
                stroke="#34d399"
                strokeWidth="2.2"
              />
              <title>
                Point #{idx + 1}: V_in = {pt.vin.toFixed(2)} V, V_out = {pt.vout.toFixed(3)} V
              </title>
            </g>
          ))}

          {/* Empty State Prompt (Zero Answer Leakage) */}
          {readings.length === 0 && (
            <g>
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2 - 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="13.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                No VTC sweep points recorded yet
              </text>
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2 + 14}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11.5"
                fontFamily="monospace"
              >
                Switch Power ON and sweep V_in to plot the measured V_out vs V_in transfer curve
              </text>
            </g>
          )}

          {/* Axis Labels */}
          <text
            x={padL + plotW / 2}
            y="306"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            Input Voltage V_in (V)
          </text>
          <text
            x="18"
            y={padT + plotH / 2}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
            transform={`rotate(-90 18 ${padT + plotH / 2})`}
          >
            Output Voltage V_out (V)
          </text>
        </svg>

        {/* Legend Row */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-3 h-3 rounded-full border-2 border-emerald-400 bg-emerald-950 inline-block" />
              Measured VTC Points (V_out vs V_in)
            </span>
            {summary.unlocked && (
              <span className="text-sky-300">
                NM_H = {t.nmH.toFixed(2)} V · NM_L = {t.nmL.toFixed(2)} V
              </span>
            )}
          </div>
          {summary.count > 0 && (
            <span className="text-slate-400">
              Mean VTC Deviation: {summary.meanPercentError.toFixed(2)}%
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
