import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  MIN_SPECTROMETER_ANGLES,
  SpectrometerAngleReading,
  SpectrometerSummary,
} from '../utils/spectrometerSetup';

interface SpectrometerSetupGraphSectionProps {
  readings: SpectrometerAngleReading[];
  summary: SpectrometerSummary;
}

export const SpectrometerSetupGraphSection: React.FC<
  SpectrometerSetupGraphSectionProps
> = ({ readings, summary }) => {
  const W = 680;
  const H = 340;
  const PAD = { top: 26, right: 26, bottom: 54, left: 68 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.trueAngleDeg - b.trueAngleDeg),
    [readings]
  );

  const axis = useMemo(() => {
    const vals = sorted.flatMap((r) => [r.trueAngleDeg, r.studentAngleDeg]);
    const maxVal = Math.max(240, ...vals);
    return buildAlignedAxis(0, maxVal, 5, { clampMinZero: true });
  }, [sorted]);

  const toX = (deg: number) =>
    PAD.left + ((deg - axis.min) / Math.max(1e-6, axis.max - axis.min)) * plotW;
  const toY = (deg: number) =>
    PAD.top + plotH - ((deg - axis.min) / Math.max(1e-6, axis.max - axis.min)) * plotH;

  return (
    <section id="graph" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Live Vernier Verification Graph (Measured Angle vs True Angle)
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {summary.unlocked
            ? `Unlocked (${summary.distinctAngleCount} distinct angles · Mean error ${summary.meanAbsErrorArcmin?.toFixed(2)}')`
            : `Record ${Math.max(0, MIN_SPECTROMETER_ANGLES - summary.distinctAngleCount)} more distinct angles to unlock calibration line`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-4 space-y-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Calibration graph comparing student vernier angle readings against true spectrometer angles in degrees"
          data-testid="spec-graph-svg"
        >
          <rect width={W} height={H} rx="8" fill="#0b1120" />

          {axis.ticks.map((tick) => {
            const x = toX(tick);
            const y = toY(tick);
            return (
              <g key={`t-${tick}`}>
                <line x1={x} y1={PAD.top} x2={x} y2={PAD.top + plotH} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={x}
                  y={PAD.top + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="spec-x-tick"
                >
                  {Number(tick.toFixed(1))}
                </text>
                <line x1={PAD.left} y1={y} x2={PAD.left + plotW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  data-testid="spec-y-tick"
                >
                  {Number(tick.toFixed(1))}
                </text>
              </g>
            );
          })}

          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />
          <line x1={PAD.left} y1={PAD.top + plotH} x2={PAD.left + plotW} y2={PAD.top + plotH} stroke="#475569" strokeWidth="1.6" />

          <text
            x={PAD.left + plotW / 2}
            y={H - 12}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            True Spectrometer Angle (°)
          </text>
          <text
            x={18}
            y={PAD.top + plotH / 2}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="12.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
            data-testid="spec-y-axis-label"
          >
            Student Vernier Reading (°)
          </text>

          {/* Ideal y = x line ONLY after >= 3 distinct angles unlock */}
          {summary.unlocked && (
            <line
              x1={toX(axis.min)}
              y1={toY(axis.min)}
              x2={toX(axis.max)}
              y2={toY(axis.max)}
              stroke="#34d399"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              data-testid="spec-ideal-line"
            />
          )}

          {sorted.map((r) => (
            <circle
              key={`sp-${r.id}`}
              cx={toX(r.trueAngleDeg)}
              cy={toY(r.studentAngleDeg)}
              r="5.5"
              fill={r.withinTolerance ? '#38bdf8' : '#fbbf24'}
              stroke="#0b1120"
              strokeWidth="1.6"
              data-testid="spec-graph-point"
            />
          ))}

          {readings.length === 0 && (
            <text
              x={PAD.left + plotW / 2}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
            >
              Align focus, level table &amp; verify ≥ {MIN_SPECTROMETER_ANGLES} practice angles
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
