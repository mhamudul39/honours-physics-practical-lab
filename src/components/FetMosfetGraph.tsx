import React, { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import {
  FET_DEVICES,
  FetDeviceId,
  FetReading,
  FetSummary,
} from '../utils/fetMosfet';
import { buildAlignedAxis } from '../utils/graphAxis';

interface FetMosfetGraphProps {
  readings: FetReading[];
  activeDeviceId: FetDeviceId;
  summary: FetSummary;
}

const CURVE_COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#a78bfa', '#fb7185'] as const;

export const FetMosfetGraph: React.FC<FetMosfetGraphProps> = ({
  readings,
  activeDeviceId,
  summary,
}) => {
  const [tab, setTab] = useState<'drain' | 'transfer'>('drain');

  const device = FET_DEVICES[summary.recordedDeviceId ?? activeDeviceId];

  const drainGroups = useMemo(() => {
    const map = new Map<string, FetReading[]>();
    for (const r of readings) {
      if (r.mode !== 'drain') continue;
      const key = r.vgsV.toFixed(2);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .map(([vgsKey, rows]) => ({
        vgsKey,
        vgsV: Number(vgsKey),
        rows: [...rows].sort((a, b) => a.vdsV - b.vdsV),
      }))
      .sort((a, b) => b.vgsV - a.vgsV);
  }, [readings]);

  const transferGroups = useMemo(() => {
    const map = new Map<string, FetReading[]>();
    for (const r of readings) {
      if (r.mode !== 'transfer') continue;
      const key = r.vdsV.toFixed(2);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .map(([vdsKey, rows]) => ({
        vdsKey,
        vdsV: Number(vdsKey),
        rows: [...rows].sort((a, b) => a.vgsV - b.vgsV),
      }))
      .sort((a, b) => b.vdsV - a.vdsV);
  }, [readings]);

  const W = 620;
  const H = 315;
  const pad = { top: 24, right: 28, bottom: 52, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { xAxis, yAxis } = useMemo(() => {
    if (tab === 'drain') {
      const all = drainGroups.flatMap((g) => g.rows);
      const xs = all.map((r) => r.vdsV);
      const ys = all.map((r) => r.idMa);
      return {
        xAxis: buildAlignedAxis(0, xs.length > 0 ? Math.max(...xs) : 12, 5, { clampMinZero: true }),
        yAxis: buildAlignedAxis(0, ys.length > 0 ? Math.max(1, ...ys) : 10, 5, { clampMinZero: true }),
      };
    }
    const all = transferGroups.flatMap((g) => g.rows);
    const xs = all.map((r) => r.vgsV);
    const ys = all.map((r) => r.idMa);
    const defaultMinX = device.kind === 'jfet' ? -4.5 : 0;
    const defaultMaxX = device.kind === 'jfet' ? 0 : 5.0;
    const minX = xs.length > 0 ? Math.min(defaultMinX, ...xs) : defaultMinX;
    const maxX = xs.length > 0 ? Math.max(defaultMaxX, ...xs) : defaultMaxX;
    return {
      xAxis: buildAlignedAxis(minX, maxX, 5),
      yAxis: buildAlignedAxis(0, ys.length > 0 ? Math.max(1, ...ys) : 10, 5, { clampMinZero: true }),
    };
  }, [tab, drainGroups, transferGroups, device.kind]);

  const toX = (x: number) =>
    pad.left + ((x - xAxis.min) / Math.max(1e-9, xAxis.max - xAxis.min)) * plotW;
  const toY = (y: number) =>
    pad.top + plotH - ((y - yAxis.min) / Math.max(1e-9, yAxis.max - yAxis.min)) * plotH;

  return (
    <section
      id="graph"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Live Characteristics Graph — {tab === 'drain' ? 'Drain Family (I_D vs V_DS)' : 'Transfer Curve (I_D vs V_GS)'}
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setTab('drain')}
            data-testid="fet-graph-tab-drain"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'drain'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Drain ({summary.drainReadingsCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('transfer')}
            data-testid="fet-graph-tab-transfer"
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
              tab === 'transfer'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Transfer ({summary.transferReadingsCount})
          </button>
        </div>
      </div>

      {/* Legend for grouped series */}
      {tab === 'drain' && drainGroups.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {drainGroups.map((g, idx) => (
            <span
              key={g.vgsKey}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: CURVE_COLORS[idx % CURVE_COLORS.length] }}
              />
              V_GS = {g.vgsV.toFixed(2)} V
            </span>
          ))}
        </div>
      )}
      {tab === 'transfer' && transferGroups.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {transferGroups.map((g, idx) => (
            <span
              key={g.vdsKey}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: CURVE_COLORS[idx % CURVE_COLORS.length] }}
              />
              V_DS = {g.vdsV.toFixed(1)} V
            </span>
          ))}
        </div>
      )}

      <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            tab === 'drain'
              ? 'Drain characteristic curves plotting drain current I_D in milliamperes against drain-source voltage V_DS in volts'
              : 'Transfer characteristic curve plotting drain current I_D in milliamperes against gate-source voltage V_GS in volts'
          }
          data-testid="fet-graph-svg"
        >
          {/* Gridlines & Y ticks */}
          {yAxis.ticks.map((tick) => {
            const py = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={W - pad.right}
                  y2={py}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Gridlines & X ticks */}
          {xAxis.ticks.map((tick) => {
            const px = toX(tick);
            return (
              <g key={`x-${tick}`}>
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
                  fontFamily="monospace"
                >
                  {tick.toFixed(1)}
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
            x2={W - pad.right}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeWidth="1.5"
          />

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
            {tab === 'drain' ? 'Drain-Source Voltage V_DS (V)' : 'Gate-Source Voltage V_GS (V)'}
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
            Drain Current I_D (mA)
          </text>

          {/* Plotted Strictly Recorded Curves (Zero Extrapolation) */}
          {tab === 'drain' &&
            drainGroups.map((group, idx) => {
              const color = CURVE_COLORS[idx % CURVE_COLORS.length];
              const pathD = group.rows
                .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.vdsV).toFixed(1)} ${toY(r.idMa).toFixed(1)}`)
                .join(' ');
              return (
                <g key={group.vgsKey}>
                  {group.rows.length >= 2 && (
                    <path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeWidth="2.3"
                      data-testid="fet-drain-curve"
                    />
                  )}
                  {group.rows.map((r) => (
                    <circle
                      key={r.id}
                      cx={toX(r.vdsV)}
                      cy={toY(r.idMa)}
                      r="4.5"
                      fill={color}
                      stroke="#0f172a"
                      strokeWidth="1.4"
                    />
                  ))}
                </g>
              );
            })}

          {tab === 'transfer' &&
            transferGroups.map((group, idx) => {
              const color = CURVE_COLORS[idx % CURVE_COLORS.length];
              const pathD = group.rows
                .map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r.vgsV).toFixed(1)} ${toY(r.idMa).toFixed(1)}`)
                .join(' ');
              return (
                <g key={group.vdsKey}>
                  {group.rows.length >= 2 && (
                    <path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeWidth="2.4"
                      data-testid="fet-transfer-curve"
                    />
                  )}
                  {group.rows.map((r) => (
                    <circle
                      key={r.id}
                      cx={toX(r.vgsV)}
                      cy={toY(r.idMa)}
                      r="4.5"
                      fill={color}
                      stroke="#0f172a"
                      strokeWidth="1.4"
                    />
                  ))}
                </g>
              );
            })}

          {/* Unlocked V_P / V_th marker on Transfer tab */}
          {tab === 'transfer' &&
            summary.isUnlocked &&
            summary.measuredVpOrThV !== null &&
            summary.measuredVpOrThV >= xAxis.min &&
            summary.measuredVpOrThV <= xAxis.max && (
              <g data-testid="fet-vp-marker">
                <line
                  x1={toX(summary.measuredVpOrThV)}
                  y1={pad.top}
                  x2={toX(summary.measuredVpOrThV)}
                  y2={pad.top + plotH}
                  stroke="#f59e0b"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <text
                  x={toX(summary.measuredVpOrThV) + 5}
                  y={pad.top + 14}
                  fill="#fcd34d"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {device.paramSymbol} = {summary.measuredVpOrThV.toFixed(2)} V
                </text>
              </g>
            )}

          {((tab === 'drain' && drainGroups.length === 0) ||
            (tab === 'transfer' && transferGroups.length === 0)) && (
            <text
              x={pad.left + plotW / 2}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="monospace"
            >
              {tab === 'drain'
                ? 'Record Drain Mode readings to plot I_D vs V_DS curves'
                : 'Record Transfer Mode readings to plot I_D vs V_GS curve'}
            </text>
          )}
        </svg>
      </div>
    </section>
  );
};
