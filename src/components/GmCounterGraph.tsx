import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { GmSummary } from '../utils/gmCounterPlateau';
import { buildAlignedAxis } from '../utils/graphAxis';

interface GmCounterGraphProps {
  summary: GmSummary;
}

export const GmCounterGraph: React.FC<GmCounterGraphProps> = ({ summary }) => {
  const W = 620;
  const H = 325;
  const pad = { top: 34, right: 28, bottom: 52, left: 72 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    const xs = summary.sourceReadings.map((r) => r.voltageV);
    const ys = summary.sourceReadings.map((r) => r.netRateCpm);
    const minX = xs.length > 0 ? Math.min(...xs) : 300;
    const maxX = xs.length > 0 ? Math.max(...xs) : 640;
    const spanX = Math.max(40, maxX - minX);
    const maxY = ys.length > 0 ? Math.max(200, ...ys) : 1600;
    return {
      xAxis: buildAlignedAxis(Math.max(200, minX - spanX * 0.05), maxX + spanX * 0.05, 5),
      yAxis: buildAlignedAxis(0, maxY * 1.12, 5, { clampMinZero: true }),
    };
  }, [summary.sourceReadings]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  // Strictly recorded polyline (zero extrapolation past data)
  const curvePath = useMemo(() => {
    if (summary.sourceReadings.length < 2) return '';
    return summary.sourceReadings
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.voltageV).toFixed(1)} ${toY(r.netRateCpm).toFixed(1)}`)
      .join(' ');
  }, [summary.sourceReadings, xAxis, yAxis]);

  const hasPlateau =
    summary.plateauStartV !== null &&
    summary.plateauEndV !== null &&
    summary.operatingVoltageV !== null;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Plateau Curve — Net Count Rate vs Applied Voltage
          </h2>
        </div>
        {summary.meanBgRateCpm !== null && (
          <span className="text-xs font-mono text-sky-300">
            Background R_bg = {summary.meanBgRateCpm.toFixed(1)} cpm subtracted
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Geiger-Muller counter plateau curve plotting net count rate in counts per minute versus applied voltage in volts, marking starting voltage, plateau region, and recommended operating voltage"
          data-testid="gm-graph-svg"
        >
          {/* Plateau Shaded Region (behind grid/curve) */}
          {hasPlateau && (
            <g data-testid="gm-plateau-band">
              <rect
                x={toX(summary.plateauStartV!)}
                y={pad.top}
                width={Math.max(4, toX(summary.plateauEndV!) - toX(summary.plateauStartV!))}
                height={plotH}
                fill="#10b981"
                fillOpacity="0.11"
              />
              <line
                x1={toX(summary.plateauStartV!)}
                y1={pad.top}
                x2={toX(summary.plateauStartV!)}
                y2={pad.top + plotH}
                stroke="#10b981"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <line
                x1={toX(summary.plateauEndV!)}
                y1={pad.top}
                x2={toX(summary.plateauEndV!)}
                y2={pad.top + plotH}
                stroke="#10b981"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
            </g>
          )}

          {/* Y gridlines & ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line x1={pad.left} y1={py} x2={W - pad.right} y2={py} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={pad.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {Math.round(tick)}
                </text>
              </g>
            );
          })}

          {/* X gridlines & ticks */}
          {xAxis.ticks.map((tick) => {
            const px = toX(tick);
            return (
              <g key={`x-${tick}`}>
                <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {Math.round(tick)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#64748b" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={H - 10}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            Applied High Voltage V (V)
          </text>
          <text
            x={18}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${pad.top + plotH / 2})`}
          >
            Net Count Rate R_net (cpm)
          </text>

          {/* Starting Voltage Marker */}
          {summary.measuredVStartV !== null && summary.sourceReadings.length >= 2 && (
            <g data-testid="gm-vstart-marker">
              <line
                x1={toX(summary.measuredVStartV)}
                y1={pad.top}
                x2={toX(summary.measuredVStartV)}
                y2={pad.top + plotH}
                stroke="#f59e0b"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <rect
                x={Math.max(pad.left + 4, Math.min(W - pad.right - 96, toX(summary.measuredVStartV) - 46))}
                y={pad.top + 10}
                width="92"
                height="19"
                rx="4"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.1"
              />
              <text
                x={Math.max(pad.left + 50, Math.min(W - pad.right - 50, toX(summary.measuredVStartV)))}
                y={pad.top + 23}
                textAnchor="middle"
                fill="#fcd34d"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                V_s = {summary.measuredVStartV} V
              </text>
            </g>
          )}

          {/* Recorded Data Polyline & Points */}
          {curvePath && (
            <path
              d={curvePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              data-testid="gm-plateau-curve"
            />
          )}
          {summary.sourceReadings.map((r) => {
            const onPlateau =
              hasPlateau &&
              r.voltageV >= summary.plateauStartV! &&
              r.voltageV <= summary.plateauEndV!;
            return (
              <circle
                key={r.id}
                cx={toX(r.voltageV)}
                cy={toY(r.netRateCpm)}
                r="4.6"
                fill={onPlateau ? '#10b981' : '#38bdf8'}
                stroke="#0f172a"
                strokeWidth="1.4"
              />
            );
          })}

          {/* Operating Voltage & Plateau Badges (rendered after curve for crisp readability) */}
          {hasPlateau && (
            <g data-testid="gm-vop-marker">
              <line
                x1={toX(summary.operatingVoltageV!)}
                y1={pad.top}
                x2={toX(summary.operatingVoltageV!)}
                y2={pad.top + plotH}
                stroke="#fbbf24"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
              {/* Top pill badge for Operating Voltage */}
              <rect
                x={Math.max(pad.left + 6, Math.min(W - pad.right - 146, toX(summary.operatingVoltageV!) - 72))}
                y={6}
                width="144"
                height="21"
                rx="5"
                fill="#0f172a"
                stroke="#fbbf24"
                strokeWidth="1.2"
              />
              <text
                x={Math.max(pad.left + 78, Math.min(W - pad.right - 74, toX(summary.operatingVoltageV!)))}
                y={20}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                V_op = {summary.operatingVoltageV!.toFixed(0)} V (Mid)
              </text>

              {/* Plateau span badge near lower middle of plateau band */}
              <rect
                x={Math.max(pad.left + 6, Math.min(W - pad.right - 154, toX(summary.operatingVoltageV!) - 76))}
                y={pad.top + plotH - 54}
                width="152"
                height="20"
                rx="4"
                fill="#0f172a"
                stroke="#10b981"
                strokeWidth="1.1"
              />
              <text
                x={Math.max(pad.left + 82, Math.min(W - pad.right - 78, toX(summary.operatingVoltageV!)))}
                y={pad.top + plotH - 41}
                textAnchor="middle"
                fill="#34d399"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                Plateau {summary.plateauStartV}–{summary.plateauEndV} V
              </text>
            </g>
          )}

          {summary.sourceReadings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              Record Source IN counts across applied voltages to plot the G-M plateau curve
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
