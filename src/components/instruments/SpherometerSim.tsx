import React from 'react';
import { HighlightGroup } from '../ExperimentShell';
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
  const baseLineY = 258;
  const domeRisePx = Math.min(48, reading.hMm * 14);
  const discCx = 735;
  const discCy = 172;
  const discR = 78;
  const pointerAngleDeg = (reading.circularDiv / 100) * 360 - 90;
  const activeSurface = SPHEROMETER_SURFACES.find((s) => s.id === surfaceId) ?? SPHEROMETER_SURFACES[0];

  const screwTopY = 104 - domeRisePx * 0.7;
  const screwTipY = baseLineY - domeRisePx;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0d1424] overflow-hidden">
      <svg
        viewBox="0 0 920 330"
        className="block w-full max-h-[220px] sm:max-h-[320px] md:max-h-none h-auto select-none"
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

        {/* Surface (Flat Plate or Curved Lens/Watch Glass) */}
        <HighlightGroup partKey="surface">
          {surfaceId === 'flat' && !practiceMode ? (
            <rect x={cx - 190} y={baseLineY - 6} width="380" height="12" rx="2" fill="#38bdf8" fillOpacity="0.35" stroke="#38bdf8" strokeWidth="1.4" />
          ) : (
            <path
              d={`M ${cx - legHalfSpanPx - 14} ${baseLineY + 2} Q ${cx} ${baseLineY - domeRisePx * 2.1} ${cx + legHalfSpanPx + 14} ${baseLineY + 2} L ${cx + legHalfSpanPx + 14} ${baseLineY + 6} L ${cx - legHalfSpanPx - 14} ${baseLineY + 6} Z`}
              fill="#38bdf8"
              fillOpacity="0.3"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
          )}
          <text x={cx} y={baseLineY + 42} textAnchor="middle" fill="#cbd5e1" fontSize="12" fontFamily="IBM Plex Mono, monospace">
            {practiceMode ? 'Curved Surface (Find R)' : `${activeSurface.englishName}`}
          </text>
        </HighlightGroup>

        {/* Three fixed legs & frame */}
        <HighlightGroup partKey="legs">
          {/* Tripod frame bar */}
          <rect x={cx - legHalfSpanPx - 10} y="166" width={legHalfSpanPx * 2 + 20} height="16" rx="4" fill="url(#sp-brass)" stroke="#78350f" strokeWidth="1.2" />
          {/* Left leg */}
          <line x1={cx - legHalfSpanPx} y1="182" x2={cx - legHalfSpanPx} y2={baseLineY} stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          {/* Right leg */}
          <line x1={cx + legHalfSpanPx} y1="182" x2={cx + legHalfSpanPx} y2={baseLineY} stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          {/* Rear leg hint */}
          <line x1={cx} y1="182" x2={cx} y2={baseLineY - 2} stroke="#64748b" strokeWidth="3.5" strokeDasharray="4 3" opacity="0.5" />
        </HighlightGroup>

        {/* Vertical main scale post */}
        <rect x={cx - legHalfSpanPx - 28} y="76" width="16" height="106" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.1" />
        {[0, 1, 2, 3, 4, 5].map((mm) => (
          <g key={mm}>
            <line x1={cx - legHalfSpanPx - 12} y1={166 - mm * 16} x2={cx - legHalfSpanPx - 22} y2={166 - mm * 16} stroke="#0f172a" strokeWidth="1.3" />
            <text x={cx - legHalfSpanPx - 34} y={170 - mm * 16} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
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

          {/* Sagitta height h marker */}
          {reading.hMm > 0.02 && (
            <g>
              <line x1={cx + 22} y1={baseLineY} x2={cx + 22} y2={screwTipY} stroke="#34d399" strokeWidth="2" />
              <text x={cx + 30} y={(baseLineY + screwTipY) / 2 + 4} fill="#34d399" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                h = {reading.hMm.toFixed(2)} mm
              </text>
            </g>
          )}
        {/* Dimension line for leg distance d (drawn behind pill label below) */}
        <g>
          <line x1={cx - legHalfSpanPx} y1="202" x2={cx + legHalfSpanPx} y2="202" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="4 3" />
          <rect x={cx - 42} y="191" width="84" height="19" rx="4" fill="#0b1120" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
          <text x={cx} y="204" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            d = {reading.legSideDCm.toFixed(1)} cm
          </text>
        </g>
        </HighlightGroup>

        {/* Top-down Circular Scale Zoom Dial */}
        <HighlightGroup partKey="circular-scale">
          <g>
            <rect x="606" y="34" width="268" height="258" rx="12" fill="#111827" stroke="#334155" strokeWidth="1.3" />
            <text x={discCx} y="58" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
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
                    <text x={tx} y={ty + 3.5} textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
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
            <text x={discCx} y="274" textAnchor="middle" fill="#fbbf24" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
              MS: {reading.mainScaleMm} mm · CS: {reading.circularDiv} · LC: 0.01 mm
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </div>
  );
};
