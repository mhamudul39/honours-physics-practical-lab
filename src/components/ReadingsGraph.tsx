import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ZoomIn, ZoomOut } from 'lucide-react';
import {
  BridgeReading,
  TRUE_UNKNOWN_RESISTANCE_OHM,
} from '../utils/meterBridge';
import {
  MergedSLPoint,
  ReadingScatterPoint,
  buildMergedSLData,
  buildReadingPoints,
  buildResistanceLengthCurve,
  computeLengthDomainForX,
  computeResistanceLengthDomains,
  computeXAxisDomain,
} from '../utils/meterBridgeChart';

interface ReadingsGraphProps {
  readings: BridgeReading[];
  averageX: number | null;
  knownS?: number;
  jockeyL?: number;
}

type GraphMode = 'SL' | 'XL' | 'X';

interface CustomTooltipPayloadItem {
  payload?: MergedSLPoint | ReadingScatterPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  mode: GraphMode;
  averageX: number | null;
}

const ChartTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  mode,
  averageX,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const raw = payload[0]?.payload;
  if (!raw) return null;

  if (mode === 'SL') {
    const pt = raw as MergedSLPoint;
    if (pt.reading) {
      const r = pt.reading;
      return (
        <div className="rounded-lg border border-amber-500/40 bg-[#0b1120]/95 px-3 py-2.5 shadow-xl text-xs font-mono space-y-1">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-1">
            <span className="font-semibold text-amber-400">Reading {r.label}</span>
            <span className="text-slate-400">l = {r.l.toFixed(1)} cm</span>
          </div>
          <div className="flex justify-between gap-4 text-slate-200">
            <span className="text-slate-400">S (Recorded):</span>
            <span className="font-semibold text-amber-300 tabular-nums">{r.s.toFixed(1)} Ω</span>
          </div>
          {pt.sTheory !== undefined && (
            <div className="flex justify-between gap-4 text-slate-200">
              <span className="text-slate-400">S (Theory):</span>
              <span className="text-sky-300 tabular-nums">{pt.sTheory.toFixed(2)} Ω</span>
            </div>
          )}
          {pt.sFit !== undefined && (
            <div className="flex justify-between gap-4 text-slate-200">
              <span className="text-slate-400">S (Mean X̄):</span>
              <span className="text-emerald-300 tabular-nums">{pt.sFit.toFixed(2)} Ω</span>
            </div>
          )}
          <div className="flex justify-between gap-4 text-slate-200 border-t border-slate-800 pt-1">
            <span className="text-slate-400">100 − l:</span>
            <span className="tabular-nums">{r.complementL.toFixed(1)} cm</span>
          </div>
          <div className="flex justify-between gap-4 text-slate-200">
            <span className="text-slate-400">X = S·l/(100−l):</span>
            <span className="font-semibold text-emerald-400 tabular-nums">{r.x.toFixed(2)} Ω</span>
          </div>
          <div className="flex justify-between gap-4 text-slate-400">
            <span>ΔS (Exp − Th):</span>
            <span className={Math.abs(r.deltaS) <= 0.3 ? 'text-emerald-300 tabular-nums' : 'text-amber-300 tabular-nums'}>
              {r.deltaS >= 0 ? '+' : ''}{r.deltaS.toFixed(2)} Ω
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-lg border border-slate-700 bg-[#0b1120]/95 px-3 py-2 shadow-xl text-xs font-mono space-y-1">
        <div className="text-slate-300 border-b border-slate-800 pb-1">
          l = <strong className="text-slate-100">{pt.l.toFixed(1)} cm</strong>
        </div>
        {pt.sTheory !== undefined && (
          <div className="flex justify-between gap-4">
            <span className="text-sky-300">S (Theory):</span>
            <span className="text-slate-100 tabular-nums">{pt.sTheory.toFixed(2)} Ω</span>
          </div>
        )}
        {pt.sFit !== undefined && averageX !== null && (
          <div className="flex justify-between gap-4">
            <span className="text-emerald-300">S (X̄={averageX.toFixed(2)}):</span>
            <span className="text-slate-100 tabular-nums">{pt.sFit.toFixed(2)} Ω</span>
          </div>
        )}
      </div>
    );
  }

  const r = raw as ReadingScatterPoint;
  return (
    <div className="rounded-lg border border-amber-500/40 bg-[#0b1120]/95 px-3 py-2.5 shadow-xl text-xs font-mono space-y-1">
      <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-1">
        <span className="font-semibold text-amber-400">Reading {r.label}</span>
        <span className="text-sky-300 tabular-nums">l = {r.l.toFixed(1)} cm</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-slate-400">X:</span>
        <span className="font-semibold text-amber-300 tabular-nums">{r.x.toFixed(2)} Ω</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-slate-400">S:</span>
        <span className="text-slate-200 tabular-nums">{r.s.toFixed(1)} Ω</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-slate-400">100 − l:</span>
        <span className="text-slate-200 tabular-nums">{r.complementL.toFixed(1)} cm</span>
      </div>
      {r.deltaFromMeanX !== null && (
        <div className="flex justify-between gap-4 border-t border-slate-800 pt-1">
          <span className="text-slate-400">X − Mean X:</span>
          <span className={Math.abs(r.deltaFromMeanX) <= 0.2 ? 'text-emerald-300 tabular-nums' : 'text-amber-300 tabular-nums'}>
            {r.deltaFromMeanX >= 0 ? '+' : ''}{r.deltaFromMeanX.toFixed(2)} Ω
          </span>
        </div>
      )}
    </div>
  );
};

export const ReadingsGraph: React.FC<ReadingsGraphProps> = ({
  readings,
  averageX,
  knownS,
  jockeyL,
}) => {
  const [mode, setMode] = useState<GraphMode>('SL');
  const [zoomed, setZoomed] = useState<boolean>(true);
  const [showFitCurve, setShowFitCurve] = useState<boolean>(true);

  const { byIndex, byLength } = useMemo(
    () => buildReadingPoints(readings, TRUE_UNKNOWN_RESISTANCE_OHM, averageX),
    [readings, averageX]
  );

  const slDomains = useMemo(
    () => computeResistanceLengthDomains(readings, zoomed, TRUE_UNKNOWN_RESISTANCE_OHM),
    [readings, zoomed]
  );

  const slMergedData = useMemo(() => {
    const curve = buildResistanceLengthCurve(
      TRUE_UNKNOWN_RESISTANCE_OHM,
      showFitCurve ? averageX : null,
      slDomains.xDomain.min,
      slDomains.xDomain.max,
      72,
      slDomains.yDomain.max
    );
    return buildMergedSLData(
      curve,
      byLength,
      TRUE_UNKNOWN_RESISTANCE_OHM,
      showFitCurve ? averageX : null,
      slDomains.yDomain.max
    );
  }, [slDomains, byLength, averageX, showFitCurve]);

  const xYDomain = useMemo(
    () => computeXAxisDomain(readings, TRUE_UNKNOWN_RESISTANCE_OHM, averageX, zoomed),
    [readings, averageX, zoomed]
  );

  const xLengthDomain = useMemo(
    () => computeLengthDomainForX(readings, zoomed),
    [readings, zoomed]
  );

  const liveMarkerInSLBounds =
    mode === 'SL' &&
    knownS !== undefined &&
    jockeyL !== undefined &&
    jockeyL >= slDomains.xDomain.min &&
    jockeyL <= slDomains.xDomain.max &&
    knownS >= slDomains.yDomain.min &&
    knownS <= slDomains.yDomain.max;

  const chartTitle =
    mode === 'SL'
      ? 'Graph: S (Ω) vs l (cm)'
      : mode === 'XL'
      ? 'Graph: X (Ω) vs l (cm)'
      : 'Graph: X (Ω) / Reading';

  return (
    <div
      className="h-full rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-4"
      data-testid="meter-bridge-recharts-card"
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-slate-200 tracking-wide">
            {chartTitle}
          </h3>
          {mode === 'SL' && zoomed && readings.length > 0 && (
            <span className="text-[11px] font-mono text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded px-1.5 py-0.5">
              Zoomed
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0b1120] border border-slate-800"
            role="tablist"
            aria-label="Graph view"
          >
            {([
              ['SL', 'S vs l'],
              ['XL', 'X vs l'],
              ['X', 'X / #'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                data-testid={`graph-tab-${key.toLowerCase()}`}
                aria-selected={mode === key}
                onClick={() => setMode(key)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === key
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setZoomed((prev) => !prev)}
            data-testid="graph-zoom-toggle"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              zoomed
                ? 'border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20'
                : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:text-slate-100'
            }`}
            title={zoomed ? 'Switch to full scale' : 'Zoom to data range'}
          >
            {zoomed ? (
              <ZoomOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ZoomIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{zoomed ? 'Full' : 'Zoom'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Recharts Canvas */}
      <div
        className="w-full h-[300px] sm:h-[320px] rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 sm:p-3 relative"
        data-testid="readings-graph-svg"
      >
        {mode !== 'SL' && readings.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span className="text-xs font-mono text-slate-500 bg-[#0b1120]/85 px-3 py-1.5 rounded border border-slate-800">
              No readings yet
            </span>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          {mode === 'SL' ? (
            <ComposedChart
              data={slMergedData}
              margin={{ top: 14, right: 20, left: 4, bottom: 20 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="l"
                domain={[slDomains.xDomain.min, slDomains.xDomain.max]}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                stroke="#475569"
                tickFormatter={(v: number) => `${Number(v).toFixed(0)}`}
                label={{
                  value: 'l (cm)',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#94a3b8',
                  fontSize: 11,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <YAxis
                type="number"
                domain={[slDomains.yDomain.min, slDomains.yDomain.max]}
                allowDataOverflow
                tickFormatter={(v: number) => `${Math.round(Number(v))}`}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                stroke="#475569"
                width={48}
                label={{
                  value: 'S (Ω)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 10,
                  fill: '#94a3b8',
                  fontSize: 11,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <Tooltip
                cursor={{ stroke: '#475569', strokeDasharray: '4 4' }}
                content={<ChartTooltip mode="SL" averageX={averageX} />}
              />

              {/* Fitted Curve from Student's Mean X (drawn underneath dashed theory curve so both stay visible) */}
              {showFitCurve && averageX !== null && (
                <Line
                  type="monotone"
                  dataKey="sFit"
                  name="S = X̄(100−l)/l"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  strokeOpacity={0.85}
                  dot={false}
                  activeDot={{ r: 4, fill: '#10b981', stroke: '#0b1120', strokeWidth: 1.5 }}
                  connectNulls
                  isAnimationActive={false}
                />
              )}

              {/* Theoretical Resistance vs Length Curve */}
              <Line
                type="monotone"
                dataKey="sTheory"
                name="S = X₀(100−l)/l"
                stroke="#38bdf8"
                strokeWidth={2}
                strokeDasharray="6 5"
                dot={false}
                activeDot={{ r: 4, fill: '#38bdf8', stroke: '#0b1120', strokeWidth: 1.5 }}
                connectNulls
                isAnimationActive={false}
              />

              {/* Recorded Table Points */}
              <Line
                type="linear"
                dataKey="sRecorded"
                name="Recorded"
                stroke="transparent"
                strokeWidth={0}
                dot={{ r: 6, fill: '#f59e0b', stroke: '#0b1120', strokeWidth: 2 }}
                activeDot={{ r: 8, fill: '#fbbf24', stroke: '#0b1120', strokeWidth: 2 }}
                connectNulls={false}
                isAnimationActive={false}
              />

              {/* Live Apparatus Jockey Position Marker */}
              {liveMarkerInSLBounds && jockeyL !== undefined && knownS !== undefined && (
                <ReferenceDot
                  x={jockeyL}
                  y={knownS}
                  r={6}
                  fill="#0b1120"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                />
              )}
            </ComposedChart>
          ) : mode === 'XL' ? (
            <ComposedChart
              data={byLength}
              margin={{ top: 14, right: 20, left: 4, bottom: 20 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="l"
                domain={[xLengthDomain.min, xLengthDomain.max]}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                stroke="#475569"
                label={{
                  value: 'l (cm)',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#94a3b8',
                  fontSize: 11,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <YAxis
                type="number"
                domain={[xYDomain.min, xYDomain.max]}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                stroke="#475569"
                width={52}
                tickFormatter={(v: number) => Number(v).toFixed(1)}
                label={{
                  value: 'X (Ω)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 8,
                  fill: '#94a3b8',
                  fontSize: 11,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <Tooltip
                cursor={{ stroke: '#475569', strokeDasharray: '4 4' }}
                content={<ChartTooltip mode="XL" averageX={averageX} />}
              />
              <ReferenceLine
                y={TRUE_UNKNOWN_RESISTANCE_OHM}
                stroke="#38bdf8"
                strokeDasharray="5 4"
                strokeWidth={1.6}
              />
              {averageX !== null && (
                <ReferenceLine
                  y={averageX}
                  stroke="#10b981"
                  strokeDasharray="6 3"
                  strokeWidth={1.8}
                />
              )}
              <Line
                type="monotone"
                dataKey="x"
                name="X (Ω)"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 5.5, fill: '#f59e0b', stroke: '#0b1120', strokeWidth: 2 }}
                activeDot={{ r: 8, fill: '#fbbf24', stroke: '#0b1120', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          ) : (
            <ComposedChart
              data={byIndex}
              margin={{ top: 14, right: 20, left: 4, bottom: 20 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                padding={{ left: 26, right: 26 }}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                stroke="#475569"
                label={{
                  value: 'Reading #',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#94a3b8',
                  fontSize: 11,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <YAxis
                type="number"
                domain={[xYDomain.min, xYDomain.max]}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                stroke="#475569"
                width={52}
                tickFormatter={(v: number) => Number(v).toFixed(1)}
                label={{
                  value: 'X (Ω)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 8,
                  fill: '#94a3b8',
                  fontSize: 11,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                content={<ChartTooltip mode="X" averageX={averageX} />}
              />
              <ReferenceLine
                y={TRUE_UNKNOWN_RESISTANCE_OHM}
                stroke="#38bdf8"
                strokeDasharray="5 4"
                strokeWidth={1.6}
              />
              {averageX !== null && (
                <ReferenceLine
                  y={averageX}
                  stroke="#10b981"
                  strokeDasharray="6 3"
                  strokeWidth={1.8}
                />
              )}
              <Line
                type="monotone"
                dataKey="x"
                name="X (Ω)"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 5.5, fill: '#f59e0b', stroke: '#0b1120', strokeWidth: 2 }}
                activeDot={{ r: 8, fill: '#fbbf24', stroke: '#0b1120', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Legend & Fit Curve Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500" />
            Recorded
          </span>
          {mode === 'SL' ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="inline-block w-4 h-0 border-t-2 border-dashed border-sky-400" />
                S = X₀(100−l)/l
              </span>
              {averageX !== null && (
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="inline-block w-4 h-0.5 bg-emerald-400" />
                  S = X̄(100−l)/l ({averageX.toFixed(2)} Ω)
                </span>
              )}
              {knownS !== undefined && jockeyL !== undefined && (
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="inline-block w-2.5 h-2.5 rounded-full border-2 border-dashed border-amber-400 bg-[#0b1120]" />
                  Live ({jockeyL.toFixed(1)} cm, {knownS.toFixed(1)} Ω)
                </span>
              )}
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="inline-block w-4 h-0 border-t-2 border-dashed border-sky-400" />
                True X: {TRUE_UNKNOWN_RESISTANCE_OHM.toFixed(2)} Ω
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="inline-block w-4 h-0 border-t-2 border-dashed border-emerald-400" />
                {averageX !== null ? `Mean X: ${averageX.toFixed(2)} Ω` : 'Mean X'}
              </span>
            </>
          )}
        </div>

        {mode === 'SL' && averageX !== null && (
          <button
            type="button"
            onClick={() => setShowFitCurve((prev) => !prev)}
            className={`px-2.5 py-1 rounded border text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showFitCurve
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-700 bg-[#0b1120] text-slate-400 hover:text-slate-200'
            }`}
          >
            {showFitCurve ? 'Hide Fit Curve' : 'Show Fit Curve'}
          </button>
        )}
      </div>
    </div>
  );
};
