import React, { useMemo } from 'react';
import {
  DiodeBiasMode,
  DiodeReading,
  DiodeSummary,
  MIN_FORWARD_READINGS,
} from '../utils/siliconDiode';
import { buildAlignedAxis } from '../utils/graphAxis';

interface SiliconDiodeGraphSectionProps {
  readings: DiodeReading[];
  summary: DiodeSummary;
  resultUnlocked: boolean;
  activeTab: DiodeBiasMode;
  onChangeTab: (tab: DiodeBiasMode) => void;
}

export const SiliconDiodeGraphSection: React.FC<SiliconDiodeGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
  activeTab,
  onChangeTab,
}) => {
  const width = 660;
  const height = 360;
  const pad = { left: 78, right: 34, top: 28, bottom: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const forwardReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'forward')
        .sort((a, b) => a.voltageV - b.voltageV),
    [readings]
  );

  const reverseReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'reverse')
        .sort((a, b) => a.voltageV - b.voltageV),
    [readings]
  );

  // Equal-step non-skipping axes auto-scaled cleanly to recorded readings
  const { xAxis, yAxis } = useMemo(() => {
    if (activeTab === 'forward') {
      if (forwardReadings.length === 0) {
        return {
          xAxis: buildAlignedAxis(0, 1.0, 5, { clampMinZero: true, fixedStep: 0.2 }),
          yAxis: buildAlignedAxis(0, 50, 5, { clampMinZero: true, fixedStep: 10 }),
        };
      }
      const maxV = Math.max(...forwardReadings.map((r) => r.voltageV), 0.8);
      const maxI = Math.max(...forwardReadings.map((r) => r.currentValue), 10);
      return {
        xAxis: buildAlignedAxis(0, maxV * 1.12, 5, { clampMinZero: true, minSpan: 0.5 }),
        yAxis: buildAlignedAxis(0, maxI * 1.15, 5, { clampMinZero: true, minSpan: 10 }),
      };
    }

    // Reverse bias: V_r (V) vs I_r (μA)
    if (reverseReadings.length === 0) {
      return {
        xAxis: buildAlignedAxis(0, 15, 5, { clampMinZero: true, fixedStep: 3 }),
        yAxis: buildAlignedAxis(0, 10, 5, { clampMinZero: true, fixedStep: 2 }),
      };
    }
    const maxVr = Math.max(...reverseReadings.map((r) => r.voltageV), 5);
    const maxIr = Math.max(...reverseReadings.map((r) => r.currentValue), 4);
    return {
      xAxis: buildAlignedAxis(0, maxVr * 1.12, 5, { clampMinZero: true, minSpan: 5 }),
      yAxis: buildAlignedAxis(0, maxIr * 1.25, 5, { clampMinZero: true, minSpan: 4 }),
    };
  }, [activeTab, forwardReadings, reverseReadings]);

  const toSvgX = (val: number) =>
    pad.left +
    ((val - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;

  const toSvgY = (val: number) =>
    pad.top +
    plotH -
    ((val - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  const activePoints = activeTab === 'forward' ? forwardReadings : reverseReadings;

  const polylinePath = useMemo(() => {
    if (activePoints.length < 2) return '';
    return activePoints
      .map((r, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(r.voltageV).toFixed(1)} ${toSvgY(r.currentValue).toFixed(1)}`)
      .join(' ');
  }, [activePoints, xAxis, yAxis]);

  // Linear conducting tangent & knee voltage marker — strictly locked before unlock!
  const tangentData = useMemo(() => {
    if (
      activeTab !== 'forward' ||
      !resultUnlocked ||
      summary.kneeVoltageV === null ||
      summary.linearSlopeMaPerV === null ||
      summary.linearInterceptMa === null
    ) {
      return null;
    }

    const vKnee = summary.kneeVoltageV;
    const slope = summary.linearSlopeMaPerV;
    const intercept = summary.linearInterceptMa;
    const vTopRaw = (yAxis.max - intercept) / slope;
    const vTop = Math.min(xAxis.max, Math.max(vKnee + 0.05, vTopRaw));
    const iTop = Math.min(yAxis.max, Math.max(0, slope * vTop + intercept));

    return {
      vKnee,
      xKnee: toSvgX(vKnee),
      yZero: toSvgY(0),
      xTop: toSvgX(vTop),
      yTop: toSvgY(iTop),
    };
  }, [
    activeTab,
    resultUnlocked,
    summary.kneeVoltageV,
    summary.linearSlopeMaPerV,
    summary.linearInterceptMa,
    xAxis,
    yAxis,
  ]);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — {activeTab === 'forward' ? 'Forward Characteristic (I_f vs V_f)' : 'Reverse Characteristic (I_r vs V_r)'}
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => onChangeTab('forward')}
              data-testid="sd-graph-tab-forward"
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                activeTab === 'forward'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Forward (mA) [{forwardReadings.length}]
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('reverse')}
              data-testid="sd-graph-tab-reverse"
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                activeTab === 'reverse'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Reverse (μA) [{reverseReadings.length}]
            </button>
          </div>
          {activeTab === 'forward' && resultUnlocked && summary.kneeVoltageV !== null && summary.dynamicResistanceOhm !== null ? (
            <span
              data-testid="sd-knee-badge"
              className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/35 px-2.5 py-1 rounded-md"
            >
              V_knee = {summary.kneeVoltageV.toFixed(2)} V · r_d = {summary.dynamicResistanceOhm.toFixed(1)} Ω
            </span>
          ) : activeTab === 'forward' ? (
            <span className="text-xs font-mono text-slate-400">
              Knee marker &amp; tangent unlock at {MIN_FORWARD_READINGS} distinct forward readings
            </span>
          ) : null}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label={
            activeTab === 'forward'
              ? 'Forward bias graph plotting forward current I_f in mA on the y-axis against diode voltage V_f in volts on the x-axis'
              : 'Reverse bias graph plotting reverse saturation current I_r in microamperes on the y-axis against reverse voltage V_r in volts on the x-axis'
          }
          data-testid="sd-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Equal-step Horizontal Grid & Y-axis Ticks */}
          {yAxis.ticks.map((yTick) => {
            const py = toSvgY(yTick);
            return (
              <g key={`y-${yTick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="sd-y-tick"
                >
                  {yTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Equal-step Vertical Grid & X-axis Ticks */}
          {xAxis.ticks.map((xTick) => {
            const px = toSvgX(xTick);
            return (
              <g key={`x-${xTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="sd-x-tick"
                >
                  {xTick.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* X-axis label */}
          <text
            x={pad.left + plotW / 2}
            y={height - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            {activeTab === 'forward'
              ? 'Forward Diode Voltage V_f (V)'
              : 'Reverse Diode Voltage V_r (V)'}
          </text>

          {/* Y-axis label — unclipped with generous left margin */}
          <text
            x={20}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
            data-testid="sd-y-axis-label"
          >
            {activeTab === 'forward'
              ? 'Forward Current I_f (mA)'
              : 'Reverse Current I_r (μA)'}
          </text>

          {/* Conducting Tangent & Knee Voltage Marker (ONLY after unlock!) */}
          {tangentData && (
            <g data-testid="sd-knee-marker">
              <line
                x1={tangentData.xKnee}
                y1={tangentData.yZero}
                x2={tangentData.xTop}
                y2={tangentData.yTop}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              {/* Vertical drop marker at Knee Voltage */}
              <circle
                cx={tangentData.xKnee}
                cy={tangentData.yZero}
                r="5.5"
                fill="#f59e0b"
                stroke="#0d1526"
                strokeWidth="1.5"
              />
              {(() => {
                const badgeW = 116;
                const badgeX = Math.min(pad.left + plotW - badgeW - 6, tangentData.xKnee + 18);
                const badgeY = tangentData.yZero - 28;
                return (
                  <>
                    <line
                      x1={tangentData.xKnee + 5}
                      y1={tangentData.yZero - 3}
                      x2={badgeX}
                      y2={badgeY + 11}
                      stroke="#f59e0b"
                      strokeWidth="1.1"
                    />
                    <rect
                      x={badgeX}
                      y={badgeY}
                      width={badgeW}
                      height="22"
                      rx="4"
                      fill="#111827"
                      stroke="#f59e0b"
                      strokeWidth="1.2"
                    />
                    <text
                      x={badgeX + badgeW / 2}
                      y={badgeY + 14.5}
                      textAnchor="middle"
                      fill="#fde68a"
                      fontSize="10.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                    >
                      V_knee={tangentData.vKnee.toFixed(2)} V
                    </text>
                  </>
                );
              })()}
            </g>
          )}

          {/* Recorded Curve Polyline */}
          {polylinePath && (
            <path
              d={polylinePath}
              fill="none"
              stroke={activeTab === 'forward' ? '#34d399' : '#38bdf8'}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}

          {/* Plotted Data Points */}
          {activePoints.map((r) => {
            const cx = toSvgX(r.voltageV);
            const cy = toSvgY(r.currentValue);
            return (
              <g key={r.id} data-testid={`sd-point-${r.biasMode}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="6"
                  fill={activeTab === 'forward' ? '#10b981' : '#38bdf8'}
                  fillOpacity="0.22"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="3.8"
                  fill={activeTab === 'forward' ? '#34d399' : '#38bdf8'}
                  stroke="#0d1526"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}

          {/* Empty State Hint */}
          {activePoints.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              {activeTab === 'forward'
                ? 'Take at least 5 distinct forward readings to plot I_f vs V_f and mark V_knee'
                : 'Switch to Reverse Bias and record readings to plot I_r (μA) vs V_r (V)'}
            </text>
          )}
        </svg>

        {/* Clean Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono pt-1 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-full inline-block ${
                  activeTab === 'forward' ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
              />
              {activeTab === 'forward'
                ? 'Recorded Forward Points (V_f, I_f)'
                : 'Recorded Reverse Points (V_r, I_r)'}
            </span>
            {activeTab === 'forward' && resultUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-4 h-0.5 bg-amber-400 inline-block" />
                Linear Conducting Tangent &amp; Knee Voltage V_knee
              </span>
            )}
          </div>
          <span>
            {activeTab === 'forward'
              ? `Forward readings: ${summary.distinctForwardCount} (min ${MIN_FORWARD_READINGS})`
              : `Reverse readings: ${summary.distinctReverseCount}`}
          </span>
        </div>
      </div>
    </section>
  );
};
