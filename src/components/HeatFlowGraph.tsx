import React, { useMemo } from 'react';
import {
  BAR_PAIRS,
  type BarReading,
  type CurveReading,
  type HeatFlowReading,
  type HeatFlowSummary,
} from '../utils/heatFlowPhase';

interface HeatFlowGraphProps {
  readings: readonly HeatFlowReading[];
  summary: HeatFlowSummary;
}

const W = 760;
const H = 315;
const PAD = { left: 72, right: 30, top: 34, bottom: 54 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

export const HeatFlowGraph: React.FC<HeatFlowGraphProps> = ({ readings, summary }) => {
  const barReadings = useMemo(
    () =>
      readings
        .filter((r): r is BarReading => r.kind === 'bar')
        .sort((a, b) => a.positionCm - b.positionCm),
    [readings]
  );

  const curveReadings = useMemo(
    () =>
      readings
        .filter((r): r is CurveReading => r.kind === 'curve')
        .sort((a, b) => a.timeSec - b.timeSec),
    [readings]
  );

  const barSpec = BAR_PAIRS[summary.recordedSetup.barPairId];
  const plateauIdSet = useMemo(
    () => new Set(summary.plateauPointIds),
    [summary.plateauPointIds]
  );

  // --- Chart 1: Composite Bar T (°C) vs Position x (cm) ---
  const barTMin = 20;
  const barTMax = useMemo(() => {
    const maxT = barReadings.length > 0 ? Math.max(...barReadings.map((r) => r.temperatureC)) : 90;
    return Math.ceil((Math.max(80, maxT + 8)) / 10) * 10;
  }, [barReadings]);

  const xPos = (cm: number) => PAD.left + (cm / 20) * PLOT_W;
  const yBarT = (t: number) =>
    PAD.top + PLOT_H - ((Math.min(barTMax, Math.max(barTMin, t)) - barTMin) / (barTMax - barTMin)) * PLOT_H;

  const barTicksX = [0, 4, 8, 10, 12, 16, 20];
  const barTicksY = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(barTMin + (barTMax - barTMin) * f));

  // --- Chart 2: Heating Curve T (°C) vs Time t (s) ---
  const curveTMin = 25;
  const curveTMax = useMemo(() => {
    const maxT = curveReadings.length > 0 ? Math.max(...curveReadings.map((r) => r.temperatureC)) : 95;
    return Math.ceil((Math.max(90, maxT + 8)) / 10) * 10;
  }, [curveReadings]);

  const xTime = (sec: number) => PAD.left + (Math.min(480, Math.max(0, sec)) / 480) * PLOT_W;
  const yCurveT = (t: number) =>
    PAD.top + PLOT_H - ((Math.min(curveTMax, Math.max(curveTMin, t)) - curveTMin) / (curveTMax - curveTMin)) * PLOT_H;

  const curveTicksX = [0, 60, 120, 180, 240, 300, 360, 420, 480];
  const curveTicksY = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(curveTMin + (curveTMax - curveTMin) * f));

  const curvePolyline = curveReadings
    .map((r) => `${xTime(r.timeSec).toFixed(1)},${yCurveT(r.temperatureC).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-5">
      {/* Graph 1: Composite Bar Temperature vs Position */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              1. Part A — Steady-State Temperature Profile Along Composite Bar ({barSpec.shortName})
            </h3>
            <p className="text-xs text-slate-400">
              Two straight-line segments meeting at x = 10 cm; steeper slope corresponds to lower thermal conductivity.
            </p>
          </div>
          {summary.ready && summary.rod1Fit && summary.rod2Fit && (
            <span
              data-testid="hf-bar-fit-badge"
              className="px-2.5 py-1 rounded-md border border-sky-500/40 bg-sky-500/10 text-sky-300 text-xs font-mono font-semibold"
            >
              |dT/dx|₁ = {summary.rod1Fit.absGradCPerM.toFixed(0)} K/m · |dT/dx|₂ = {summary.rod2Fit.absGradCPerM.toFixed(0)} K/m
            </span>
          )}
        </div>

        <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Composite bar temperature versus position graph showing two straight-line temperature gradients across Rod 1 and Rod 2"
          >
            {/* Shaded Rod 1 and Rod 2 regions */}
            <rect x={xPos(0)} y={PAD.top} width={xPos(10) - xPos(0)} height={PLOT_H} fill="#f97316" fillOpacity="0.06" />
            <rect x={xPos(10)} y={PAD.top} width={xPos(20) - xPos(10)} height={PLOT_H} fill="#38bdf8" fillOpacity="0.06" />
            <line x1={xPos(10)} y1={PAD.top} x2={xPos(10)} y2={H - PAD.bottom} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4" />
            <text x={xPos(5)} y={PAD.top + 16} textAnchor="middle" fill="#fb923c" fontSize="10.5" fontFamily="monospace">
              Rod 1: {barSpec.knownMetal}
            </text>
            <text x={xPos(15)} y={PAD.top + 16} textAnchor="middle" fill="#38bdf8" fontSize="10.5" fontFamily="monospace">
              Rod 2: {barSpec.unknownMetal}
            </text>

            {barTicksY.map((val) => {
              const py = yBarT(val);
              return (
                <g key={`by-${val}`}>
                  <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                  <text x={PAD.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {val}
                  </text>
                </g>
              );
            })}
            {barTicksX.map((cm) => {
              const px = xPos(cm);
              return (
                <g key={`bx-${cm}`}>
                  <line x1={px} y1={PAD.top} x2={px} y2={H - PAD.bottom} stroke="#1e293b" strokeWidth="1" />
                  <text x={px} y={H - PAD.bottom + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {cm}
                  </text>
                </g>
              );
            })}

            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />

            <text x={PAD.left + PLOT_W / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">
              Position Along Bar, x (cm)
            </text>
            <text
              x={20}
              y={PAD.top + PLOT_H / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13"
              fontWeight="bold"
              transform={`rotate(-90, 20, ${PAD.top + PLOT_H / 2})`}
            >
              Temperature, T (°C)
            </text>

            {/* Fitted straight lines for Rod 1 and Rod 2 when unlocked */}
            {summary.ready && summary.rod1Fit && (
              <line
                x1={xPos(0.5)}
                y1={yBarT(summary.rod1Fit.slopeCPerCm * 0.5 + summary.rod1Fit.interceptC)}
                x2={xPos(10)}
                y2={yBarT(summary.rod1Fit.slopeCPerCm * 10 + summary.rod1Fit.interceptC)}
                stroke="#f97316"
                strokeWidth="2.6"
              />
            )}
            {summary.ready && summary.rod2Fit && (
              <line
                x1={xPos(10)}
                y1={yBarT(summary.rod2Fit.slopeCPerCm * 10 + summary.rod2Fit.interceptC)}
                x2={xPos(19.5)}
                y2={yBarT(summary.rod2Fit.slopeCPerCm * 19.5 + summary.rod2Fit.interceptC)}
                stroke="#38bdf8"
                strokeWidth="2.6"
              />
            )}

            {barReadings.map((r) => (
              <circle
                key={r.id}
                cx={xPos(r.positionCm)}
                cy={yBarT(r.temperatureC)}
                r="5.2"
                fill={r.rodIndex === 1 ? '#fb923c' : '#38bdf8'}
                stroke="#070c18"
                strokeWidth="1.5"
              />
            ))}

            {barReadings.length === 0 && (
              <text x={PAD.left + PLOT_W / 2} y={PAD.top + PLOT_H / 2} textAnchor="middle" fill="#64748b" fontSize="13">
                Record steady-state thermocouple temperatures along Rod 1 and Rod 2.
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* Graph 2: Heating Curve (Phase Transition) */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">
              2. Part B — Thermal Analysis Heating Curve (T vs Time)
            </h3>
            <p className="text-xs text-slate-400">
              Isothermal horizontal plateau indicates latent heat absorption at the melting transition temperature Tm.
            </p>
          </div>
          {summary.ready && (
            <span
              data-testid="hf-plateau-badge"
              className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-semibold"
            >
              Melting Plateau Tm = {summary.measuredTransitionC.toFixed(1)} °C
            </span>
          )}
        </div>

        <div className="w-full rounded-lg border border-slate-800/80 bg-[#070c18] p-2 overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Thermal analysis heating curve plotting temperature in degrees Celsius versus time in seconds with melting plateau highlighted"
          >
            {/* Shaded melting plateau band when unlocked */}
            {summary.ready && summary.plateauEndSec > summary.plateauStartSec && (
              <g>
                <rect
                  x={xTime(summary.plateauStartSec)}
                  y={PAD.top}
                  width={xTime(summary.plateauEndSec) - xTime(summary.plateauStartSec)}
                  height={PLOT_H}
                  fill="#10b981"
                  fillOpacity="0.12"
                />
                <line
                  x1={PAD.left}
                  y1={yCurveT(summary.measuredTransitionC)}
                  x2={W - PAD.right}
                  y2={yCurveT(summary.measuredTransitionC)}
                  stroke="#34d399"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <rect
                  x={(xTime(summary.plateauStartSec) + xTime(summary.plateauEndSec)) / 2 - 74}
                  y={Math.max(PAD.top + 8, yCurveT(summary.measuredTransitionC) - 38)}
                  width="148"
                  height="24"
                  rx="6"
                  fill="#064e3b"
                  fillOpacity="0.92"
                  stroke="#34d399"
                  strokeWidth="1.2"
                />
                <text
                  x={(xTime(summary.plateauStartSec) + xTime(summary.plateauEndSec)) / 2}
                  y={Math.max(PAD.top + 8, yCurveT(summary.measuredTransitionC) - 38) + 16}
                  textAnchor="middle"
                  fill="#d1fae5"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  Plateau Tm = {summary.measuredTransitionC.toFixed(1)} °C
                </text>
              </g>
            )}

            {curveTicksY.map((val) => {
              const py = yCurveT(val);
              return (
                <g key={`cy-${val}`}>
                  <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                  <text x={PAD.left - 10} y={py + 4} textAnchor="end" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {val}
                  </text>
                </g>
              );
            })}
            {curveTicksX.map((sec) => {
              const px = xTime(sec);
              return (
                <g key={`cx-${sec}`}>
                  <line x1={px} y1={PAD.top} x2={px} y2={H - PAD.bottom} stroke="#1e293b" strokeWidth="1" />
                  <text x={px} y={H - PAD.bottom + 18} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
                    {sec}
                  </text>
                </g>
              );
            })}

            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#64748b" strokeWidth="1.5" />

            <text x={PAD.left + PLOT_W / 2} y={H - 12} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">
              Heating Time, t (s)
            </text>
            <text
              x={20}
              y={PAD.top + PLOT_H / 2}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13"
              fontWeight="bold"
              transform={`rotate(-90, 20, ${PAD.top + PLOT_H / 2})`}
            >
              Temperature, T (°C)
            </text>

            {curveReadings.length >= 2 && (
              <polyline fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeLinejoin="round" points={curvePolyline} />
            )}

            {curveReadings.map((r) => {
              const isPlateau = summary.ready && plateauIdSet.has(r.id);
              return (
                <circle
                  key={r.id}
                  cx={xTime(r.timeSec)}
                  cy={yCurveT(r.temperatureC)}
                  r={isPlateau ? 5.2 : 4.2}
                  fill={isPlateau ? '#10b981' : '#f59e0b'}
                  stroke="#070c18"
                  strokeWidth="1.4"
                />
              );
            })}

            {curveReadings.length === 0 && (
              <text x={PAD.left + PLOT_W / 2} y={PAD.top + PLOT_H / 2} textAnchor="middle" fill="#64748b" fontSize="13">
                Record temperature every 30 s across the melting plateau to plot the heating curve.
              </text>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
