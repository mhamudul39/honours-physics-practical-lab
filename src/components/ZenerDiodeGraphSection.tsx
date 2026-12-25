import React, { useMemo, useState } from 'react';
import {
  MIN_REVERSE_READINGS,
  ZenerReading,
  ZenerSummary,
  buildSignedAlignedAxis,
} from '../utils/zenerDiode';
import { buildAlignedAxis } from '../utils/graphAxis';

interface ZenerDiodeGraphSectionProps {
  readings: ZenerReading[];
  summary: ZenerSummary;
  resultUnlocked: boolean;
}

export const ZenerDiodeGraphSection: React.FC<ZenerDiodeGraphSectionProps> = ({
  readings,
  summary,
  resultUnlocked,
}) => {
  const [viewMode, setViewMode] = useState<'bipolar' | 'reverse-zoom'>('bipolar');

  const width = 660;
  const height = 372;
  const pad = { left: 78, right: 34, top: 28, bottom: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const reverseReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'reverse')
        .sort((a, b) => a.tapVoltageV - b.tapVoltageV),
    [readings]
  );

  const forwardReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'forward')
        .sort((a, b) => a.voltageV - b.voltageV),
    [readings]
  );

  // Build equal-step non-skipping axes for either Both-Sides Bipolar I-V or Reverse Breakdown Zoom
  const { xAxis, yAxis } = useMemo(() => {
    if (viewMode === 'bipolar') {
      const maxRevV =
        reverseReadings.length > 0
          ? Math.max(...reverseReadings.map((r) => r.voltageV), 5.5) * 1.1
          : 6.0;
      const maxFwdV =
        forwardReadings.length > 0
          ? Math.max(...forwardReadings.map((r) => r.voltageV), 1.2) * 1.25
          : 2.0;

      const maxRevI =
        reverseReadings.length > 0
          ? Math.max(...reverseReadings.map((r) => r.currentMa), 20) * 1.15
          : 60;
      const maxFwdI =
        forwardReadings.length > 0
          ? Math.max(...forwardReadings.map((r) => r.currentMa), 15) * 1.2
          : 40;

      return {
        xAxis: buildSignedAlignedAxis(-maxRevV, maxFwdV, 7),
        yAxis: buildSignedAlignedAxis(-maxRevI, maxFwdI, 6),
      };
    }

    // Reverse Breakdown Zoom (magnitude V_r vs I_r in Q1 style for sharp breakdown inspection)
    const maxV =
      reverseReadings.length > 0
        ? Math.max(...reverseReadings.map((r) => r.voltageV), 5.5) * 1.1
        : 6.0;
    const maxI =
      reverseReadings.length > 0
        ? Math.max(...reverseReadings.map((r) => r.currentMa), 20) * 1.15
        : 60;
    return {
      xAxis: buildAlignedAxis(0, maxV, 6, { clampMinZero: true, minSpan: 4 }),
      yAxis: buildAlignedAxis(0, maxI, 5, { clampMinZero: true, minSpan: 20 }),
    };
  }, [viewMode, reverseReadings, forwardReadings]);

  const toSvgX = (val: number) =>
    pad.left +
    ((val - xAxis.min) / Math.max(1e-6, xAxis.max - xAxis.min)) * plotW;

  const toSvgY = (val: number) =>
    pad.top +
    plotH -
    ((val - yAxis.min) / Math.max(1e-6, yAxis.max - yAxis.min)) * plotH;

  // Bipolar curves: Reverse in Quadrant III (-V_r, -I_r) and Forward in Quadrant I (+V_f, +I_f)
  const reversePath = useMemo(() => {
    if (reverseReadings.length < 2) return '';
    if (viewMode === 'bipolar') {
      return reverseReadings
        .map(
          (r, idx) =>
            `${idx === 0 ? 'M' : 'L'} ${toSvgX(-r.voltageV).toFixed(1)} ${toSvgY(-r.currentMa).toFixed(1)}`
        )
        .join(' ');
    }
    return reverseReadings
      .map(
        (r, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${toSvgX(r.voltageV).toFixed(1)} ${toSvgY(r.currentMa).toFixed(1)}`
      )
      .join(' ');
  }, [reverseReadings, viewMode, xAxis, yAxis]);

  const forwardPath = useMemo(() => {
    if (viewMode !== 'bipolar' || forwardReadings.length < 2) return '';
    return forwardReadings
      .map(
        (r, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${toSvgX(r.voltageV).toFixed(1)} ${toSvgY(r.currentMa).toFixed(1)}`
      )
      .join(' ');
  }, [forwardReadings, viewMode, xAxis, yAxis]);

  // Zener breakdown tangent & V_Z marker — strictly unlocked ONLY after >= 5 distinct reverse readings!
  const breakdownMarker = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.zenerVoltageV === null ||
      summary.breakdownSlopeMaPerV === null ||
      summary.breakdownInterceptMa === null
    ) {
      return null;
    }

    const vZ = summary.zenerVoltageV;
    const slope = summary.breakdownSlopeMaPerV;
    const intercept = summary.breakdownInterceptMa;

    if (viewMode === 'bipolar') {
      const iBottomLimit = Math.abs(yAxis.min);
      const vBottom = Math.min(
        Math.abs(xAxis.min),
        Math.max(vZ + 0.08, (iBottomLimit - intercept) / slope)
      );
      const iBottom = Math.min(iBottomLimit, Math.max(0, slope * vBottom + intercept));
      return {
        vZ,
        xKnee: toSvgX(-vZ),
        yZero: toSvgY(0),
        xEnd: toSvgX(-vBottom),
        yEnd: toSvgY(-iBottom),
      };
    }

    const vTop = Math.min(
      xAxis.max,
      Math.max(vZ + 0.08, (yAxis.max - intercept) / slope)
    );
    const iTop = Math.min(yAxis.max, Math.max(0, slope * vTop + intercept));
    return {
      vZ,
      xKnee: toSvgX(vZ),
      yZero: toSvgY(0),
      xEnd: toSvgX(vTop),
      yEnd: toSvgY(iTop),
    };
  }, [
    resultUnlocked,
    summary.zenerVoltageV,
    summary.breakdownSlopeMaPerV,
    summary.breakdownInterceptMa,
    viewMode,
    xAxis,
    yAxis,
  ]);

  const xZeroPx = toSvgX(0);
  const yZeroPx = toSvgY(0);

  return (
    <section id="graph" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
          Live Graph — {viewMode === 'bipolar' ? 'Both-Sides Zener I-V Characteristic (Forward + Reverse)' : 'Reverse Breakdown Region (I_r vs V_r)'}
        </h2>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => setViewMode('bipolar')}
              data-testid="zd-graph-tab-bipolar"
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                viewMode === 'bipolar'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Both Sides (I vs V)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('reverse-zoom')}
              data-testid="zd-graph-tab-zoom"
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                viewMode === 'reverse-zoom'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Reverse Zoom
            </button>
          </div>

          {resultUnlocked &&
          summary.zenerVoltageV !== null &&
          summary.dynamicZenerResistanceOhm !== null ? (
            <span
              data-testid="zd-breakdown-badge"
              className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/35 px-2.5 py-1 rounded-md"
            >
              V_Z = {summary.zenerVoltageV.toFixed(2)} V · r_z = {summary.dynamicZenerResistanceOhm.toFixed(1)} Ω
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              Breakdown marker &amp; r_z unlock at {MIN_REVERSE_READINGS} distinct reverse readings
            </span>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Bipolar Zener diode current-voltage characteristic graph showing forward bias in Quadrant I and reverse Zener breakdown in Quadrant III"
          data-testid="zd-graph-svg"
        >
          <rect width={width} height={height} fill="#0d1526" rx="8" />

          {/* Equal-step Horizontal Grid & Y-axis Ticks */}
          {yAxis.ticks.map((yTick) => {
            const py = toSvgY(yTick);
            const isZero = Math.abs(yTick) < 1e-6;
            return (
              <g key={`y-${yTick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke={isZero ? '#64748b' : '#1e293b'}
                  strokeWidth={isZero ? '1.6' : '1'}
                />
                <text
                  x={pad.left - 10}
                  y={py + 4}
                  textAnchor="end"
                  fill={isZero ? '#e2e8f0' : '#94a3b8'}
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="zd-y-tick"
                >
                  {yTick.toFixed(yAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Equal-step Vertical Grid & X-axis Ticks */}
          {xAxis.ticks.map((xTick) => {
            const px = toSvgX(xTick);
            const isZero = Math.abs(xTick) < 1e-6;
            return (
              <g key={`x-${xTick}`}>
                <line
                  x1={px}
                  y1={pad.top}
                  x2={px}
                  y2={pad.top + plotH}
                  stroke={isZero ? '#64748b' : '#1e293b'}
                  strokeWidth={isZero ? '1.6' : '1'}
                />
                <text
                  x={px}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill={isZero ? '#e2e8f0' : '#94a3b8'}
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="zd-x-tick"
                >
                  {xTick.toFixed(xAxis.decimals)}
                </text>
              </g>
            );
          })}

          {/* Outer Frame Axes */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#475569"
            strokeWidth="1.2"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#475569"
            strokeWidth="1.2"
          />

          {/* Quadrant Labels in Bipolar Mode — anchored in open space inside Q1 and Q3 */}
          {viewMode === 'bipolar' && (
            <>
              <text
                x={pad.left + plotW - 10}
                y={pad.top + 16}
                textAnchor="end"
                fill="#6ee7b7"
                fillOpacity="0.85"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {pad.left + plotW - xZeroPx >= 135
                  ? 'Forward (+V_f, +I_f)'
                  : 'Forward (Q1)'}
              </text>
              <text
                x={Math.max(pad.left + 140, xZeroPx - 12)}
                y={pad.top + plotH - 12}
                textAnchor="end"
                fill="#7dd3fc"
                fillOpacity="0.85"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                Reverse Breakdown (−V_r, −I_r)
              </text>
            </>
          )}

          {/* X-axis & Y-axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            {viewMode === 'bipolar'
              ? 'Diode Voltage V (V)   [Reverse (−) ← 0 → Forward (+)]'
              : 'Reverse Diode Voltage V_r (V)'}
          </text>
          <text
            x={20}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            transform={`rotate(-90 20 ${pad.top + plotH / 2})`}
            data-testid="zd-y-axis-label"
          >
            {viewMode === 'bipolar'
              ? 'Diode Current I (mA)'
              : 'Reverse Current I_r (mA)'}
          </text>

          {/* Breakdown Tangent & V_Z Marker — ONLY after unlock! */}
          {breakdownMarker && (
            <g data-testid="zd-breakdown-marker">
              <line
                x1={breakdownMarker.xKnee}
                y1={breakdownMarker.yZero}
                x2={breakdownMarker.xEnd}
                y2={breakdownMarker.yEnd}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              <circle
                cx={breakdownMarker.xKnee}
                cy={breakdownMarker.yZero}
                r="5.5"
                fill="#f59e0b"
                stroke="#0d1526"
                strokeWidth="1.5"
              />
              {(() => {
                const badgeW = 108;
                // Place badge cleanly in open Quadrant II (above zero line, right of knee) in bipolar mode,
                // or cleanly left/above the knee in Reverse Zoom mode so no curve crosses the badge!
                const badgeX =
                  viewMode === 'bipolar'
                    ? Math.min(xZeroPx - badgeW - 8, Math.max(pad.left + 8, breakdownMarker.xKnee + 16))
                    : Math.max(pad.left + 8, breakdownMarker.xKnee - badgeW - 18);
                const badgeY =
                  viewMode === 'bipolar'
                    ? Math.max(pad.top + 8, breakdownMarker.yZero - 34)
                    : Math.max(pad.top + 8, breakdownMarker.yZero - 30);
                const leaderX =
                  viewMode === 'bipolar' ? badgeX : badgeX + badgeW;
                return (
                  <>
                    <line
                      x1={breakdownMarker.xKnee}
                      y1={breakdownMarker.yZero - 5}
                      x2={leaderX}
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
                      V_Z={breakdownMarker.vZ.toFixed(2)} V
                    </text>
                  </>
                );
              })()}
            </g>
          )}

          {/* Recorded Reverse Breakdown Curve */}
          {reversePath && (
            <path
              d={reversePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}

          {/* Recorded Forward Curve (Bipolar Mode) */}
          {forwardPath && (
            <path
              d={forwardPath}
              fill="none"
              stroke="#34d399"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}

          {/* Reverse Data Points */}
          {reverseReadings.map((r) => {
            const cx = toSvgX(viewMode === 'bipolar' ? -r.voltageV : r.voltageV);
            const cy = toSvgY(viewMode === 'bipolar' ? -r.currentMa : r.currentMa);
            return (
              <g key={r.id} data-testid="zd-point-reverse">
                <circle cx={cx} cy={cy} r="6" fill="#38bdf8" fillOpacity="0.22" />
                <circle cx={cx} cy={cy} r="3.8" fill="#38bdf8" stroke="#0d1526" strokeWidth="1.2" />
              </g>
            );
          })}

          {/* Forward Data Points (Bipolar Mode) */}
          {viewMode === 'bipolar' &&
            forwardReadings.map((r) => {
              const cx = toSvgX(r.voltageV);
              const cy = toSvgY(r.currentMa);
              return (
                <g key={r.id} data-testid="zd-point-forward">
                  <circle cx={cx} cy={cy} r="6" fill="#10b981" fillOpacity="0.22" />
                  <circle cx={cx} cy={cy} r="3.8" fill="#34d399" stroke="#0d1526" strokeWidth="1.2" />
                </g>
              );
            })}

          {/* Empty State Hint */}
          {readings.length === 0 && (
            <text
              x={pad.left + plotW / 2}
              y={Math.min(pad.top + plotH - 36, yZeroPx + 36)}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
            >
              Take at least 5 distinct reverse readings to map breakdown &amp; mark V_Z
            </text>
          )}
        </svg>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono pt-1 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              Reverse Bias (−V_r, −I_r)
            </span>
            {viewMode === 'bipolar' && (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                Forward Bias (+V_f, +I_f)
              </span>
            )}
            {resultUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-4 h-0.5 bg-amber-400 inline-block" />
                Breakdown Tangent &amp; V_Z
              </span>
            )}
          </div>
          <span>
            Reverse: {summary.distinctReverseCount} (min {MIN_REVERSE_READINGS}) · Forward: {summary.distinctForwardCount}
          </span>
        </div>
      </div>
    </section>
  );
};
