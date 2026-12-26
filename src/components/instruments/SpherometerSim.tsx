import React from 'react';
import { HighlightGroup } from '../ExperimentShell';
import { ApparatusDiagramFrame } from '../ApparatusDiagramFrame';
import { useIsPhone } from '../../utils/useIsPhone';
import {
  SPHEROMETER_SURFACES,
  SpherometerBreakdown,
  SpherometerSurfaceId,
} from '../../utils/measuringInstruments';

interface SpherometerSimProps {
  surfaceId: SpherometerSurfaceId;
  practiceMode: boolean;
  reading: SpherometerBreakdown;
}

export const SpherometerSim: React.FC<SpherometerSimProps> = ({
  surfaceId,
  practiceMode,
  reading,
}) => {
  const legHalfSpanPx = reading.legSideDCm * 28; // visual separation scaled cleanly with d
  const cx = 310;
  const baseLineY = 262;
  const domeRisePx = Math.min(44, reading.hMm * 14);
  const discCx = 735;
  const discCy = 172;
  const discR = 78;
  const pointerAngleDeg = (reading.circularDiv / 100) * 360 - 90;
  const activeSurface = SPHEROMETER_SURFACES.find((s) => s.id === surfaceId) ?? SPHEROMETER_SURFACES[0];

  const isFlat = surfaceId === 'flat' && !practiceMode;
  const isConcave = surfaceId === 'concave-mirror' && !practiceMode;

  // Exact contact geometry:
  // - Flat: legs and screw tip all rest on baseLineY
  // - Convex: legs rest at baseLineY, dome apex rises to baseLineY - domeRisePx
  // - Concave: bowl center rests at baseLineY, rim/legs rest higher at baseLineY - domeRisePx
  const legTipY = isFlat ? baseLineY : isConcave ? baseLineY - domeRisePx : baseLineY;
  const screwTipY = isFlat ? baseLineY : isConcave ? baseLineY : baseLineY - domeRisePx;
  const frameY = legTipY - 88;
  const screwTopY = Math.min(frameY - 56, screwTipY - 120);

  // Build exact parabolic surface curve passing through (cx ± legHalfSpanPx, legTipY) and (cx, screwTipY)
  const buildCurvedSurfacePath = () => {
    const ext = legHalfSpanPx + 20;
    const samples = 24;
    const topPts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const frac = -1 + (2 * i) / samples;
      const dx = frac * ext;
      const u = dx / legHalfSpanPx;
      const y = screwTipY + (legTipY - screwTipY) * u * u;
      topPts.push(`${i === 0 ? 'M' : 'L'} ${(cx + dx).toFixed(1)} ${y.toFixed(1)}`);
    }
    const bottomY = baseLineY + 6;
    return `${topPts.join(' ')} L ${(cx + ext).toFixed(1)} ${bottomY} L ${(cx - ext).toFixed(1)} ${bottomY} Z`;
  };

  const isPhone = useIsPhone();

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
          Circular Scale (100 div)
        </span>
        <span className="text-[11px] text-amber-300 font-semibold">LC: 0.01 mm</span>
      </div>
      <div className="flex items-center gap-3">
        <svg viewBox="645 82 180 180" className="w-24 h-24 shrink-0 select-none" aria-hidden="true">
          <circle cx={discCx} cy={discCy} r={discR} fill="#0b1120" stroke="#f59e0b" strokeWidth="2.8" />
          {Array.from({ length: 20 }).map((_, i) => {
            const div = i * 5;
            const ang = ((div / 100) * 360 - 90) * (Math.PI / 180);
            const isMajor = div % 10 === 0;
            const x1 = discCx + Math.cos(ang) * (discR - (isMajor ? 15 : 9));
            const y1 = discCy + Math.sin(ang) * (discR - (isMajor ? 15 : 9));
            const x2 = discCx + Math.cos(ang) * discR;
            const y2 = discCy + Math.sin(ang) * discR;
            const tx = discCx + Math.cos(ang) * (discR - 27);
            const ty = discCy + Math.sin(ang) * (discR - 27);
            return (
              <g key={div}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isMajor ? '#fbbf24' : '#64748b'} strokeWidth={isMajor ? 2 : 1.2} />
                {isMajor && (
                  <text x={tx} y={ty + 4} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                    {div}
                  </text>
                )}
              </g>
            );
          })}
          <g transform={`rotate(${pointerAngleDeg} ${discCx} ${discCy})`}>
            <line x1={discCx} y1={discCy} x2={discCx + discR - 8} y2={discCy} stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <circle cx={discCx} cy={discCy} r="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.2" />
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Main Scale (MS)</span>
            <span className="text-amber-300 font-bold">{reading.mainScaleMm} mm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Circular Div (CS)</span>
            <span className="text-amber-300 font-bold">{reading.circularDiv}</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Sagitta (h)</span>
            <span className="text-emerald-300 font-bold">{reading.hMm.toFixed(2)} mm</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Spherometer"
      testIdPrefix="spherometer-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '12 8 584 312' : '12 8 896 312'}
        className="block w-full h-auto select-none"
        role="img"
        aria-label="Spherometer simulation"
      >
        <defs>
          <linearGradient id="sp-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="920" height="330" fill="#0b1120" />

        {/* Flat base table */}
        <rect x="60" y={baseLineY + 6} width="500" height="16" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />

        {/* Surface (Flat Plate, Convex Lens/Watch Glass, or Concave Mirror) */}
        <HighlightGroup partKey="surface">
          {isFlat ? (
            <rect x={cx - 190} y={baseLineY} width="380" height="6" rx="1.5" fill="#38bdf8" fillOpacity="0.35" stroke="#38bdf8" strokeWidth="1.4" />
          ) : (
            <path
              d={buildCurvedSurfacePath()}
              fill={isConcave ? '#a78bfa' : '#38bdf8'}
              fillOpacity="0.28"
              stroke={isConcave ? '#c4b5fd' : '#38bdf8'}
              strokeWidth="1.8"
            />
          )}
          <text x={cx} y={baseLineY + 42} textAnchor="middle" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace">
            {practiceMode
              ? 'Curved Surface (Find R)'
              : isConcave
              ? `${activeSurface.englishName} (Concave)`
              : activeSurface.englishName}
          </text>
        </HighlightGroup>

        {/* Three fixed legs & frame — tips touch surface exactly at (cx ± legHalfSpanPx, legTipY) */}
        <HighlightGroup partKey="legs">
          {/* Tripod frame bar */}
          <rect x={cx - legHalfSpanPx - 10} y={frameY} width={legHalfSpanPx * 2 + 20} height="16" rx="4" fill="url(#sp-brass)" stroke="#78350f" strokeWidth="1.2" />
          {/* Left leg */}
          <line x1={cx - legHalfSpanPx} y1={frameY + 16} x2={cx - legHalfSpanPx} y2={legTipY} stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          {/* Right leg */}
          <line x1={cx + legHalfSpanPx} y1={frameY + 16} x2={cx + legHalfSpanPx} y2={legTipY} stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          {/* Rear leg hint */}
          <line x1={cx} y1={frameY + 16} x2={cx} y2={legTipY} stroke="#64748b" strokeWidth="3.5" strokeDasharray="4 3" opacity="0.5" />
          {/* Contact markers at leg tips */}
          <circle cx={cx - legHalfSpanPx} cy={legTipY} r="3" fill="#34d399" />
          <circle cx={cx + legHalfSpanPx} cy={legTipY} r="3" fill="#34d399" />
        </HighlightGroup>

        {/* Vertical main scale post */}
        <rect x={cx - legHalfSpanPx - 28} y={frameY - 90} width="16" height="106" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.1" />
        {[0, 1, 2, 3, 4, 5].map((mm) => (
          <g key={mm}>
            <line x1={cx - legHalfSpanPx - 12} y1={frameY - mm * 16} x2={cx - legHalfSpanPx - 22} y2={frameY - mm * 16} stroke="#0f172a" strokeWidth="1.3" />
            <text x={cx - legHalfSpanPx - 34} y={frameY + 4 - mm * 16} textAnchor="end" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              {mm}
            </text>
          </g>
        ))}

        {/* Central screw & rotating disc */}
        <HighlightGroup partKey="central-screw">
          <rect x={cx - 6} y={screwTopY} width="12" height={Math.max(20, screwTipY - screwTopY)} rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="1.1" />
          <polygon points={`${cx - 5},${screwTipY - 4} ${cx + 5},${screwTipY - 4} ${cx},${screwTipY}`} fill="#f59e0b" />
          {/* Disc side profile */}
          <rect x={cx - 72} y={screwTopY + 12} width="144" height="14" rx="4" fill="url(#sp-brass)" stroke="#78350f" strokeWidth="1.2" />
          {/* Knob */}
          <rect x={cx - 16} y={screwTopY - 10} width="32" height="22" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />

          {/* Sagitta height h marker between leg plane (legTipY) and screw tip (screwTipY) */}
          {reading.hMm > 0.02 && (
            <g>
              <line x1={cx - legHalfSpanPx} y1={legTipY} x2={cx + legHalfSpanPx} y2={legTipY} stroke="#34d399" strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
              <line x1={cx + 22} y1={legTipY} x2={cx + 22} y2={screwTipY} stroke="#34d399" strokeWidth="2.2" />
              <text x={cx + 30} y={(legTipY + screwTipY) / 2 + 4} fill="#34d399" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                h = {reading.hMm.toFixed(2)} mm
              </text>
            </g>
          )}
          {/* Dimension line for leg distance d */}
          <g>
            <line x1={cx - legHalfSpanPx} y1={frameY + 34} x2={cx + legHalfSpanPx} y2={frameY + 34} stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="4 3" />
            <rect x={cx - 42} y={frameY + 23} width="84" height="19" rx="4" fill="#0b1120" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
            <text x={cx} y={frameY + 36} textAnchor="middle" fill="#fbbf24" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              d = {reading.legSideDCm.toFixed(1)} cm
            </text>
          </g>
        </HighlightGroup>

        {/* Top-down Circular Scale Zoom Dial (Desktop only) */}
        {!isPhone && (
        <HighlightGroup partKey="circular-scale">
          <g>
            <rect x="606" y="34" width="268" height="258" rx="12" fill="#111827" stroke="#334155" strokeWidth="1.3" />
            <text x={discCx} y="58" textAnchor="middle" fill="#cbd5e1" fontSize="11.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              CIRCULAR SCALE (100 div)
            </text>
            <circle cx={discCx} cy={discCy} r={discR} fill="#0b1120" stroke="#f59e0b" strokeWidth="2.5" />
            {Array.from({ length: 20 }).map((_, i) => {
              const div = i * 5;
              const ang = ((div / 100) * 360 - 90) * (Math.PI / 180);
              const isMajor = div % 10 === 0;
              const x1 = discCx + Math.cos(ang) * (discR - (isMajor ? 14 : 9));
              const y1 = discCy + Math.sin(ang) * (discR - (isMajor ? 14 : 9));
              const x2 = discCx + Math.cos(ang) * discR;
              const y2 = discCy + Math.sin(ang) * discR;
              const tx = discCx + Math.cos(ang) * (discR - 25);
              const ty = discCy + Math.sin(ang) * (discR - 25);
              return (
                <g key={div}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isMajor ? '#fbbf24' : '#64748b'} strokeWidth={isMajor ? 1.8 : 1.1} />
                  {isMajor && (
                    <text x={tx} y={ty + 3.5} textAnchor="middle" fill="#e2e8f0" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
                      {div}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Rotating indicator needle aligned to exact circularDiv */}
            <g transform={`rotate(${pointerAngleDeg} ${discCx} ${discCy})`}>
              <line x1={discCx} y1={discCy} x2={discCx + discR - 8} y2={discCy} stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            <circle cx={discCx} cy={discCy} r="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.2" />
            <text x={discCx} y="274" textAnchor="middle" fill="#fbbf24" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
              MS: {reading.mainScaleMm} mm · CS: {reading.circularDiv} · LC: 0.01 mm
            </text>
          </g>
        </HighlightGroup>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
