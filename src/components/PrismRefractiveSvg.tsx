import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import {
  PRISM_GLASS_NAME,
  PrismLabStep,
  SpectralLineSpec,
} from '../utils/prismOptics';

interface PrismRefractiveSvgProps {
  lampOn: boolean;
  step: PrismLabStep;
  source: SpectralLineSpec;
  incidenceDeg: number;
  deviationDeg: number;
  isNearMinDev: boolean;
  alignedLeft: boolean;
  alignedRight: boolean;
  measuredADeg: number;
  recordedADeg?: number | null;
}

/**
 * Compact 700x380 schematic for Prism Refractive Index showing BOTH:
 * - Step 1: Reflection Method for Prism Angle A (T1 & T2 reflected beams, 2A = |T2 - T1|)
 * - Step 2: Minimum Deviation Method (rotating prism table, refracted beam bending by delta)
 */
export const PrismRefractiveSvg: React.FC<PrismRefractiveSvgProps> = ({
  lampOn,
  step,
  source,
  incidenceDeg,
  deviationDeg,
  isNearMinDev,
  alignedLeft,
  alignedRight,
  measuredADeg,
  recordedADeg = null,
}) => {
  const bothFacesAligned = lampOn && alignedLeft && alignedRight;
  const beamColor = source.hexColor;
  const cx = 335;
  const cy = 192;

  // For Step 2 (refraction), rotate prism triangle slightly with incidence angle
  const prismRotDeg = step === 'prism-angle' ? 0 : (incidenceDeg - 56) * 0.7;
  // Refracted emergent beam angle downward by deviationDeg (scaled visually cleanly)
  const devRad = (Math.min(68, Math.max(36, deviationDeg)) * Math.PI) / 180;
  const emergeX2 = cx + 22 + Math.cos(devRad * 0.62) * 195;
  const emergeY2 = cy + Math.sin(devRad * 0.62) * 195;

  return (
    <ApparatusDiagramFrame
      title={
        step === 'prism-angle'
          ? 'Step 1: Measuring Prism Angle A by Reflection Method (2A = |T₂ − T₁|)'
          : `Step 2: Minimum Deviation Method (${source.sourceName})`
      }
      testIdPrefix="prism-diagram"
    >
      <svg
        viewBox="6 4 688 372"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Spectrometer and glass prism setup illustrating reflection method for prism angle A and refraction for minimum deviation Dm"
        data-testid="prism-circuit-svg"
      >
        <rect width="700" height="380" rx="12" fill="#0b1120" />

        {/* Header */}
        <text x="18" y="28" fill="#f8fafc" fontSize="15.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
          PRISM SPECTROMETER · {step === 'prism-angle' ? 'STEP 1: ANGLE A' : 'STEP 2: MIN DEV D_m'}
        </text>
        <rect
          x="456"
          y="8"
          width="228"
          height="28"
          rx="7"
          fill={lampOn ? '#052e16' : '#1e293b'}
          stroke={lampOn ? (isNearMinDev && step === 'min-deviation' ? '#10b981' : '#38bdf8') : '#475569'}
          strokeWidth="1.5"
        />
        <circle cx="473" cy="22" r="4.5" fill={lampOn ? beamColor : '#94a3b8'} />
        <text
          x="485"
          y="27"
          fill={lampOn ? '#e2e8f0' : '#cbd5e1'}
          fontSize="12.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {!lampOn
            ? 'LAMP OFF (0.0°)'
            : step === 'prism-angle'
            ? bothFacesAligned
              ? `2A = ${(measuredADeg * 2).toFixed(1)}° · A = ${measuredADeg.toFixed(1)}°`
              : 'ALIGN T₁ & T₂ TO FIND A'
            : isNearMinDev
            ? `NEAR D_m · δ = ${deviationDeg.toFixed(2)}°`
            : `i = ${incidenceDeg.toFixed(1)}° · δ = ${deviationDeg.toFixed(2)}°`}
        </text>

        {/* 1. Spectral Lamp + Collimator */}
        <HighlightGroup partKey="lightSource"><HighlightGroup partKey="collimator">
          <g data-testid="prism-part-collimator">
            <circle
              cx="46"
              cy={cy}
              r="20"
              fill={lampOn ? beamColor : '#1e293b'}
              fillOpacity={lampOn ? 0.35 : 1}
              stroke={lampOn ? beamColor : '#64748b'}
              strokeWidth="2.2"
            />
            <circle cx="46" cy={cy} r="8" fill={lampOn ? beamColor : '#475569'} />
            <text x="18" y={cy + 36} textAnchor="start" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              {source.labelShort}
            </text>

            {/* Collimator Tube */}
            <rect x="86" y={cy - 18} width="108" height="36" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <ellipse cx="186" cy={cy} rx="5" ry="15" fill="#38bdf8" fillOpacity="0.65" />
            <text x="140" y={cy - 26} textAnchor="middle" fill="#7dd3fc" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Collimator
            </text>

            {/* Parallel Incident Rays */}
            {lampOn && (
              <>
                <line x1="66" y1={cy} x2="192" y2={cy} stroke={beamColor} strokeWidth="2.4" strokeOpacity="0.85" />
                {step === 'prism-angle' ? (
                  <>
                    <line x1="192" y1={cy - 11} x2={cx - 12} y2={cy - 11} stroke={beamColor} strokeWidth="2.4" />
                    <line x1="192" y1={cy + 11} x2={cx - 12} y2={cy + 11} stroke={beamColor} strokeWidth="2.4" />
                  </>
                ) : (
                  <>
                    <line x1="192" y1={cy} x2={cx - 24} y2={cy} stroke={beamColor} strokeWidth="3" />
                    {/* Straight undeviated reference dashed line */}
                    <line x1={cx - 24} y1={cy} x2="620" y2={cy} stroke="#64748b" strokeWidth="1.4" strokeDasharray="6 4" />
                    <text x="580" y={cy - 8} fill="#94a3b8" fontSize="12" fontFamily="IBM Plex Mono, monospace">
                      Direct (0°)
                    </text>
                  </>
                )}
              </>
            )}
          </g>
        </HighlightGroup></HighlightGroup>

        {/* 2. Prism Table & Glass Prism */}
        <HighlightGroup partKey="prismTable"><HighlightGroup partKey="glassPrism">
          <g data-testid="prism-part-prism">
            <circle cx={cx} cy={cy} r="68" fill="#0f172a" stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />
            {step === 'prism-angle' ? (
              /* Apex pointing LEFT towards collimator for reflection from both faces */
              <g>
                <polygon
                  points={`${cx - 38},${cy} ${cx + 32},${cy - 44} ${cx + 32},${cy + 44}`}
                  fill="#0284c7"
                  fillOpacity="0.28"
                  stroke="#7dd3fc"
                  strokeWidth="2.6"
                />
                <text x={cx - 48} y={cy - 16} fill="#fde68a" fontSize="14.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  A
                </text>
                {/* Reflected upper beam T1 and lower beam T2 */}
                {lampOn && (
                  <>
                    <line x1={cx - 6} y1={cy - 20} x2="222" y2="74" stroke={beamColor} strokeWidth="2.6" />
                    <line x1={cx - 6} y1={cy + 20} x2="222" y2="310" stroke={beamColor} strokeWidth="2.6" />
                    {/* Angle 2A arc indicator */}
                    <path d={`M ${cx - 42} ${cy - 46} A 62 62 0 0 0 ${cx - 42} ${cy + 46}`} fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 3" />
                    <text x="208" y="64" fill={alignedLeft ? '#6ee7b7' : '#fde68a'} fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                      Face 1 (T₁) {alignedLeft ? '✓' : ''}
                    </text>
                    <text x="208" y="328" fill={alignedRight ? '#6ee7b7' : '#fde68a'} fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                      Face 2 (T₂) {alignedRight ? '✓' : ''}
                    </text>
                  </>
                )}
              </g>
            ) : (
              /* Base horizontal-ish, rotating with incidence angle i for minimum deviation */
              <g transform={`translate(${cx} ${cy}) rotate(${prismRotDeg})`}>
                <polygon
                  points="0,-46 -44,32 44,32"
                  fill="#0284c7"
                  fillOpacity="0.28"
                  stroke="#7dd3fc"
                  strokeWidth="2.6"
                />
                <text x="0" y="-52" textAnchor="middle" fill="#fde68a" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  {recordedADeg !== null ? `A = ${recordedADeg.toFixed(1)}°` : 'Apex Angle A'}
                </text>
              </g>
            )}
            <text x={cx} y={cy + 86} textAnchor="middle" fill="#cbd5e1" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              {PRISM_GLASS_NAME}
            </text>
          </g>
        </HighlightGroup></HighlightGroup>

        {/* 3. Refracted Beam & Telescope (Step 2) or Dual Telescope Positions (Step 1) */}
        <HighlightGroup partKey="telescope"><HighlightGroup partKey="vernierScale">
          <g data-testid="prism-part-telescope">
            {step === 'min-deviation' && (
              <>
                {lampOn && (
                  <>
                    {/* Internal ray inside prism */}
                    <line x1={cx - 24} y1={cy} x2={cx + 22} y2={cy} stroke={beamColor} strokeWidth="2.6" strokeOpacity="0.9" />
                    {/* Emergent deviated ray */}
                    <line x1={cx + 22} y1={cy} x2={emergeX2} y2={emergeY2} stroke={beamColor} strokeWidth="3" />
                    {/* Deviation angle delta label */}
                    <text
                      x={cx + 125}
                      y={cy + 34}
                      fill={isNearMinDev ? '#6ee7b7' : '#fde68a'}
                      fontSize="14"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                    >
                      δ = {deviationDeg.toFixed(2)}°
                    </text>
                  </>
                )}
                {/* Telescope tube aligned with emergent ray */}
                <g transform={`translate(${emergeX2} ${emergeY2}) rotate(${(devRad * 0.62 * 180) / Math.PI})`}>
                  <rect x="-18" y="-16" width="84" height="32" rx="5" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
                  <ellipse cx="-12" cy="0" rx="4" ry="13" fill="#34d399" fillOpacity="0.65" />
                </g>
                <text x={Math.min(610, emergeX2 + 30)} y={Math.min(325, emergeY2 - 22)} textAnchor="middle" fill="#6ee7b7" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  Telescope
                </text>
              </>
            )}

            {step === 'prism-angle' && (
              <g>
                <rect x="488" y="96" width="186" height="170" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                <text x="581" y="120" textAnchor="middle" fill="#7dd3fc" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  REFLECTION METHOD
                </text>
                <text x="581" y="148" textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace">
                  1. Align Telescope T₁
                </text>
                <text x="581" y="168" textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace">
                  2. Align Telescope T₂
                </text>
                <text x="581" y="198" textAnchor="middle" fill="#fbbf24" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  2A = |T₂ − T₁|
                </text>
                <text x="581" y="226" textAnchor="middle" fill="#34d399" fontSize="14.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  A = {bothFacesAligned ? `${measuredADeg.toFixed(1)}°` : '—'}
                </text>
              </g>
            )}
          </g>
        </HighlightGroup></HighlightGroup>

        {/* Bottom Status Bar */}
        <rect x="16" y="344" width="668" height="26" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
        <text x="350" y="361" textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
          {!lampOn
            ? 'Lamp starts OFF — switch Lamp ON to measure prism angle A & minimum deviation D_m'
            : step === 'prism-angle'
            ? 'Step 1: Measure reflected images from both faces to find prism angle A = |T₂ − T₁| / 2'
            : `Step 2: Rotate table (i = ${incidenceDeg.toFixed(1)}°) to locate D_m, then compute μ = sin[(A+D_m)/2]/sin(A/2)`}
        </text>
      </svg>
    </ApparatusDiagramFrame>
  );
};
