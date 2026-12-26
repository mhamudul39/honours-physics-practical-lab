import React from 'react';
import { HighlightGroup } from '../ExperimentShell';
import { ApparatusDiagramFrame } from '../ApparatusDiagramFrame';
import { useIsPhone } from '../../utils/useIsPhone';
import {
  AVO_CIRCUITS,
  AvoCircuitId,
  AvoCircuitSpec,
  AvoMeterReading,
  AvoMode,
  resistanceToOhmFraction,
} from '../../utils/measuringInstruments';

interface AvoMeterSimProps {
  mode: AvoMode;
  rangeLabel: string;
  leastCountLabel: string;
  circuitId: AvoCircuitId;
  overrideCircuit?: AvoCircuitSpec;
  hideReading?: boolean;
  reading: AvoMeterReading;
  zeroAdjusted: boolean;
}

const OHM_DIAL_MARKS: Array<{ label: string; value: number; major: boolean }> = [
  { label: '∞', value: Infinity, major: true },
  { label: '200', value: 200, major: false },
  { label: '100', value: 100, major: true },
  { label: '50', value: 50, major: true },
  { label: '40', value: 40, major: false },
  { label: '30', value: 30, major: true },
  { label: '20', value: 20, major: true },
  { label: '10', value: 10, major: true },
  { label: '5', value: 5, major: true },
  { label: '2', value: 2, major: false },
  { label: '0Ω', value: 0, major: true },
];

export const AvoMeterSim: React.FC<AvoMeterSimProps> = ({
  mode,
  rangeLabel,
  leastCountLabel,
  circuitId,
  overrideCircuit,
  hideReading = false,
  reading,
  zeroAdjusted,
}) => {
  const cx = 295;
  const cy = 204;
  const needleR = 132;
  const activeCircuit =
    overrideCircuit ?? AVO_CIRCUITS.find((c) => c.id === circuitId) ?? AVO_CIRCUITS[0];

  const isDanger = reading.warning === 'live-ohm-danger' || reading.warning === 'overload';
  const needleColor = isDanger ? '#ef4444' : reading.isOptimalRange ? '#10b981' : '#f59e0b';

  const isPhone = useIsPhone();

  const circuitTitle =
    activeCircuit.connectionType === 'parallel'
      ? 'PARALLEL (Voltage)'
      : activeCircuit.connectionType === 'series'
      ? 'SERIES (Current)'
      : 'ISOLATED (Power OFF)';

  const circuitHint =
    activeCircuit.connectionType === 'parallel'
      ? 'Connect across both terminals'
      : activeCircuit.connectionType === 'series'
      ? 'Break wire & insert in series'
      : isDanger
      ? '⚡ LIVE POWER DANGER!'
      : 'Power OFF — Safe to measure';

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          {circuitTitle}
        </span>
        <span className="text-[11px] text-slate-300">
          {hideReading ? 'Practice Mode — Read dial' : reading.displayedText}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <svg viewBox="30 74 246 154" className="w-36 h-22 shrink-0 select-none" aria-hidden="true">
          {activeCircuit.connectionType === 'parallel' && (
            <g>
              <rect x="64" y="102" width="178" height="106" rx="6" fill="none" stroke="#94a3b8" strokeWidth="2.8" />
              <rect x="38" y="138" width="52" height="36" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.2" />
              <text x="64" y="160" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">
                {activeCircuit.expectedMode === 'ACV' ? 'AC~' : 'DC±'}
              </text>
              <circle cx="242" cy="155" r="24" fill="#0f172a" stroke="#10b981" strokeWidth="2.8" />
              <text x="242" y="160" textAnchor="middle" fill="#10b981" fontSize="15" fontWeight="700">
                V
              </text>
            </g>
          )}
          {activeCircuit.connectionType === 'series' && (
            <g>
              <rect x="64" y="102" width="178" height="106" rx="6" fill="none" stroke="#94a3b8" strokeWidth="2.8" />
              <rect x="44" y="138" width="40" height="36" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.2" />
              <text x="64" y="160" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">DC</text>
              <circle cx="153" cy="208" r="18" fill="#422006" stroke="#fbbf24" strokeWidth="2.2" />
              <text x="153" y="212" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700">LOAD</text>
              <circle cx="153" cy="102" r="22" fill="#0f172a" stroke="#10b981" strokeWidth="2.8" />
              <text x="153" y="107" textAnchor="middle" fill="#10b981" fontSize="15" fontWeight="700">A</text>
            </g>
          )}
          {activeCircuit.connectionType === 'isolated' && (
            <g>
              <line x1="78" y1="156" x2="228" y2="156" stroke="#94a3b8" strokeWidth="2.8" />
              <rect x="116" y="140" width="74" height="32" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.2" />
              <text x="153" y="160" textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="700">R</text>
              <path d="M 78 156 L 78 102 L 130 102 M 176 102 L 228 102 L 228 156" fill="none" stroke={isDanger ? '#ef4444' : '#10b981'} strokeWidth="2.5" />
              <circle cx="153" cy="102" r="22" fill="#0f172a" stroke={isDanger ? '#ef4444' : '#10b981'} strokeWidth="2.8" />
              <text x="153" y="107" textAnchor="middle" fill={isDanger ? '#ef4444' : '#10b981'} fontSize="15" fontWeight="700">Ω</text>
            </g>
          )}
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5 text-xs">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400">Range</span>
            <span className="text-amber-300 font-bold">{mode} · {rangeLabel}</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400">Least Count</span>
            <span className="text-sky-300 font-semibold">{leastCountLabel}</span>
          </div>
          <p
            className="text-[11px] font-semibold px-0.5"
            style={{ color: isDanger ? '#f87171' : activeCircuit.connectionType === 'isolated' ? '#34d399' : '#cbd5e1' }}
          >
            {circuitHint}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Analog AVO Meter"
      testIdPrefix="avo-meter-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '24 12 544 306' : '12 8 896 312'}
        className="block w-full h-auto select-none"
        role="img"
        aria-label="Analog AVO Meter simulation"
      >
        <rect x="0" y="0" width="920" height="330" fill="#0b1120" />

        <defs>
          <clipPath id="avo-dial-clip">
            <rect x="64" y="36" width="462" height="182" rx="10" />
          </clipPath>
        </defs>

        {/* Analog Meter Housing */}
        <rect x="34" y="20" width="522" height="290" rx="18" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        {/* White Dial Window */}
        <HighlightGroup partKey="dial">
          <rect x="64" y="36" width="462" height="182" rx="10" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />

          <g clipPath="url(#avo-dial-clip)">
            {(() => {
              const polar = (r: number, frac: number) => {
                const rad = ((-52 + frac * 104 - 90) * Math.PI) / 180;
                return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
              };
              const arcPath = (r: number) => {
                const start = polar(r, 0);
                const end = polar(r, 1);
                return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
              };
              const clampedFrac = Math.max(-0.04, Math.min(1.04, reading.needleFraction));
              const clampedAngle = -52 + clampedFrac * 104;
              return (
                <>
                  {/* Upper Ohm scale arc (∞ left, 0Ω right) using exact resistanceToOhmFraction */}
                  <path d={arcPath(136)} fill="none" stroke="#0f766e" strokeWidth="2" />
                  {OHM_DIAL_MARKS.map((mark) => {
                    const f = Number.isFinite(mark.value)
                      ? resistanceToOhmFraction(mark.value, 1)
                      : 0;
                    const t1 = polar(130, f);
                    const t2 = polar(mark.major ? 142 : 140, f);
                    const tp = polar(152, f);
                    return (
                      <g key={mark.label}>
                        <line
                          x1={t1.x}
                          y1={t1.y}
                          x2={t2.x}
                          y2={t2.y}
                          stroke="#0f766e"
                          strokeWidth={mark.major ? 1.8 : 1.1}
                        />
                        {mark.major && (
                          <text
                            x={tp.x}
                            y={tp.y + 3}
                            textAnchor="middle"
                            fill="#0f766e"
                            fontSize="10.3"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {mark.label}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Linear V / A scale arc (50 fine divisions matching per-range LC) */}
                  <path d={arcPath(112)} fill="none" stroke="#0f172a" strokeWidth="2" />
                  {Array.from({ length: 51 }, (_, idx) => {
                    const f = idx / 50;
                    const isMajor = idx % 10 === 0;
                    const isMid = idx % 5 === 0 && !isMajor;
                    const p1 = polar(isMajor ? 102 : isMid ? 105 : 108, f);
                    const p2 = polar(114, f);
                    const tp = polar(90, f);
                    return (
                      <g key={idx}>
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke="#0f172a"
                          strokeWidth={isMajor ? 1.6 : isMid ? 1.1 : 0.75}
                        />
                        {isMajor && (
                          <text x={tp.x} y={tp.y + 3} textAnchor="middle" fill="#0f172a" fontSize="10.3" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                            {idx / 5}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Anti-parallax mirror strip */}
                  <path d={arcPath(74)} fill="none" stroke="#cbd5e1" strokeWidth="6" />

                  {/* Dial mode & least count badge inside top corners */}
                  <text x="80" y="55" fill="#334155" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {mode} · {rangeLabel} {isDanger ? '⚠' : !zeroAdjusted ? '· ZERO ERR' : ''}
                  </text>
                  <text x="510" y="55" textAnchor="end" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    LC: {leastCountLabel}
                  </text>

                  {/* Moving Needle clipped strictly inside dial window */}
                  <g transform={`rotate(${clampedAngle} ${cx} ${cy})`}>
                    <line x1={cx} y1={cy} x2={cx} y2={cy - needleR} stroke={needleColor} strokeWidth="2.8" strokeLinecap="round" />
                  </g>

                  {/* Pivot housing cap along bottom edge of dial window */}
                  <circle cx={cx} cy={cy} r="18" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                  <circle cx={cx} cy={cy} r="7" fill="#94a3b8" />
                </>
              );
            })()}
          </g>
        </HighlightGroup>

        {/* Bottom Selector Knob & Zero Adjust Knob */}
        <HighlightGroup partKey="selector">
          <g transform="translate(185, 266)">
            <circle cx="0" cy="0" r="28" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.2" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-22"
              stroke="#fbbf24"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${mode === 'DCV' ? -45 : mode === 'ACV' ? 45 : mode === 'DCA' ? 135 : -135})`}
            />
            <text x="44" y="-4" fill="#e2e8f0" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {mode}
            </text>
            <text x="44" y="13" fill="#fbbf24" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
              {rangeLabel}
            </text>
          </g>
        </HighlightGroup>

        <HighlightGroup partKey="zero-adjust">
          <g transform="translate(425, 266)">
            <circle cx="0" cy="0" r="18" fill={zeroAdjusted ? '#064e3b' : '#78350f'} stroke={zeroAdjusted ? '#34d399' : '#f59e0b'} strokeWidth="2" />
            <line x1="-10" y1="0" x2="10" y2="0" stroke="#f8fafc" strokeWidth="2" transform={`rotate(${zeroAdjusted ? 0 : 40})`} />
            <text x="0" y="31" textAnchor="middle" fill={zeroAdjusted ? '#34d399' : '#fbbf24'} fontSize="10.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              ZERO {zeroAdjusted ? 'OK' : 'OFF'}
            </text>
          </g>
        </HighlightGroup>

        {/* Mini Dynamic Circuit Connection Diagram (Desktop only) */}
        {!isPhone && (
        <HighlightGroup partKey="circuit">
          <g transform="translate(580, 20)">
            <rect x="0" y="0" width="306" height="290" rx="14" fill="#111827" stroke="#334155" strokeWidth="1.5" />
            <text x="153" y="30" textAnchor="middle" fill="#fbbf24" fontSize="12.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {activeCircuit.connectionType === 'parallel'
                ? 'PARALLEL (Voltage)'
                : activeCircuit.connectionType === 'series'
                ? 'SERIES (Current)'
                : 'ISOLATED (Power OFF)'}
            </text>

            {/* Parallel voltage connection */}
            {activeCircuit.connectionType === 'parallel' && (
              <g>
                <rect x="64" y="102" width="178" height="106" rx="6" fill="none" stroke="#94a3b8" strokeWidth="2.4" />
                {/* Source */}
                <rect x="38" y="138" width="52" height="36" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="64" y="160" textAnchor="middle" fill="#38bdf8" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {activeCircuit.expectedMode === 'ACV' ? 'AC~' : 'DC±'}
                </text>
                {/* Meter connected in parallel across source/load */}
                <circle cx="242" cy="155" r="24" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
                <text x="242" y="160" textAnchor="middle" fill="#10b981" fontSize="13.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  V
                </text>
                <text x="153" y="248" textAnchor="middle" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
                  Connect across both terminals
                </text>
              </g>
            )}

            {/* Series current connection */}
            {activeCircuit.connectionType === 'series' && (
              <g>
                <rect x="64" y="102" width="178" height="106" rx="6" fill="none" stroke="#94a3b8" strokeWidth="2.4" />
                {/* Source on left */}
                <rect x="44" y="138" width="40" height="36" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="64" y="160" textAnchor="middle" fill="#38bdf8" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  DC
                </text>
                {/* Lamp on bottom */}
                <circle cx="153" cy="208" r="18" fill="#422006" stroke="#fbbf24" strokeWidth="2" />
                <text x="153" y="212" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  LOAD
                </text>
                {/* Meter inserted IN SERIES on top wire */}
                <circle cx="153" cy="102" r="22" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
                <text x="153" y="107" textAnchor="middle" fill="#10b981" fontSize="13.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  A
                </text>
                <text x="153" y="256" textAnchor="middle" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
                  Break wire & insert in series
                </text>
              </g>
            )}

            {/* Isolated resistor ohmmeter connection */}
            {activeCircuit.connectionType === 'isolated' && (
              <g>
                <line x1="78" y1="156" x2="228" y2="156" stroke="#94a3b8" strokeWidth="2.4" />
                {/* Resistor box */}
                <rect x="116" y="140" width="74" height="32" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
                <text x="153" y="160" textAnchor="middle" fill="#fbbf24" fontSize="12.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  R
                </text>
                {/* Ohmmeter above */}
                <path d="M 78 156 L 78 102 L 130 102 M 176 102 L 228 102 L 228 156" fill="none" stroke={isDanger ? '#ef4444' : '#10b981'} strokeWidth="2.2" />
                <circle cx="153" cy="102" r="22" fill="#0f172a" stroke={isDanger ? '#ef4444' : '#10b981'} strokeWidth="2.5" />
                <text x="153" y="107" textAnchor="middle" fill={isDanger ? '#ef4444' : '#10b981'} fontSize="13.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  Ω
                </text>
                <text x="153" y="230" textAnchor="middle" fill={isDanger ? '#f87171' : '#34d399'} fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {isDanger ? '⚡ LIVE POWER DANGER!' : 'Power OFF — Safe to measure'}
                </text>
              </g>
            )}

            <text x="153" y="274" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {hideReading ? 'Practice Mode — Read the dial' : reading.displayedText}
            </text>
          </g>
        </HighlightGroup>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
