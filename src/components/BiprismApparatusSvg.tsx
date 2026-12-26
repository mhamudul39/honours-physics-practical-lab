import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';
import {
  BIPRISM_PRISM_POS_CM,
  BIPRISM_SLIT_POS_CM,
  BIPRISM_ZERO_POS_MM,
  BiprismLabStep,
  BiprismSourceSpec,
  computeFringePositionMm,
  evaluateLensFocusState,
  evaluateMicrometerAlignment,
} from '../utils/biprismWavelength';

interface BiprismApparatusSvgProps {
  lampOn: boolean;
  slitAligned: boolean;
  step: BiprismLabStep;
  source: BiprismSourceSpec;
  distanceDCm: number;
  micrometerMm: number;
  lensPosCm: number;
  d1Mm: number | null;
  d2Mm: number | null;
}

export const BiprismApparatusSvg: React.FC<BiprismApparatusSvgProps> = ({
  lampOn,
  slitAligned,
  step,
  source,
  distanceDCm,
  micrometerMm,
  lensPosCm,
  d1Mm,
  d2Mm,
}) => {
  const isPhone = useIsPhone();
  const beamColor = source.hexColor;
  const eyepieceCm = BIPRISM_SLIT_POS_CM + distanceDCm;

  const alignment = evaluateMicrometerAlignment(micrometerMm, source.id, distanceDCm);
  const lensState = evaluateLensFocusState(lensPosCm, distanceDCm);

  // Map bench cm (0..150) to left scene x (34..586)
  const benchX = (cm: number) => 34 + (cm / 150) * 552;
  const slitX = benchX(BIPRISM_SLIT_POS_CM);
  const prismX = benchX(BIPRISM_PRISM_POS_CM);
  const eyeX = benchX(Math.min(145, eyepieceCm));
  const lensX = benchX(Math.min(eyepieceCm - 10, Math.max(BIPRISM_PRISM_POS_CM + 6, lensPosCm)));
  const axisY = 186;

  // Compute live eyepiece visual strips for interference fringes (Step 1) or two slit images (Step 2)
  const renderEyepieceInterior = (cx: number, cy: number, r: number, clipId: string) => {
    const fringes: React.ReactNode[] = [];
    if (lampOn && step === 'fringe-width') {
      const pxPerMm = r * 1.15;
      for (let n = -3; n <= 16; n++) {
        const posMm =
          n >= 0
            ? computeFringePositionMm(source.id, distanceDCm, n)
            : BIPRISM_ZERO_POS_MM + n * alignment.betaTrueMm;
        const dx = (posMm - micrometerMm) * pxPerMm;
        if (Math.abs(dx) > r + 14) continue;
        const barW = Math.max(4, alignment.betaTrueMm * pxPerMm * 0.48);
        fringes.push(
          <rect
            key={`fr-${n}`}
            x={cx + dx - barW / 2}
            y={cy - r}
            width={barW}
            height={r * 2}
            fill={beamColor}
            fillOpacity={slitAligned ? 0.85 : 0.22}
          />
        );
      }
    }

    const imgHalfSep =
      lensState.nearPos1
        ? r * 0.44
        : lensState.nearPos2
        ? r * 0.14
        : r * 0.28;
    const imgWidth = lensState.nearPos1 || lensState.nearPos2 ? 3.5 : 14 * (1 - lensState.sharpness * 0.7);
    const imgOpacity = 0.25 + lensState.sharpness * 0.72;

    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={r - 2} />
          </clipPath>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="#060c18" stroke="#475569" strokeWidth="2.4" />
        <g clipPath={`url(#${clipId})`}>
          {!lampOn ? (
            <text
              x={cx}
              y={cy + 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              LAMP OFF
            </text>
          ) : step === 'fringe-width' ? (
            <>
              {fringes}
              {!slitAligned && (
                <text
                  x={cx}
                  y={cy - r + 22}
                  textAnchor="middle"
                  fill="#fca5a5"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Fringes blurred
                </text>
              )}
            </>
          ) : (
            <>
              <rect
                x={cx - imgHalfSep - imgWidth / 2}
                y={cy - r * 0.65}
                width={imgWidth}
                height={r * 1.3}
                rx="1.5"
                fill={beamColor}
                fillOpacity={imgOpacity}
              />
              <rect
                x={cx + imgHalfSep - imgWidth / 2}
                y={cy - r * 0.65}
                width={imgWidth}
                height={r * 1.3}
                rx="1.5"
                fill={beamColor}
                fillOpacity={imgOpacity}
              />
            </>
          )}
          {/* Eyepiece fixed cross-wire */}
          <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.9" />
          <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#38bdf8" strokeWidth="0.9" strokeOpacity="0.55" strokeDasharray="3 3" />
        </g>
      </g>
    );
  };

  const statusText = !lampOn
    ? 'LAMP OFF'
    : step === 'fringe-width'
    ? !slitAligned
      ? 'ALIGN SLIT & BIPRISM'
      : alignment.aligned
      ? `ON FRINGE n = ${alignment.nearestFringe}`
      : 'SHIFT CROSS-WIRE TO FRINGE'
    : lensState.nearPos1
    ? `POS 1 SHARP · d₁ = ${lensState.conjugates.d1Mm.toFixed(2)} mm`
    : lensState.nearPos2
    ? `POS 2 SHARP · d₂ = ${lensState.conjugates.d2Mm.toFixed(2)} mm`
    : 'SLIDE LENS FOR SHARP IMAGES';

  const statusBadgeClass = !lampOn
    ? 'border-slate-700 bg-slate-900/80 text-slate-300'
    : (step === 'fringe-width' && slitAligned && alignment.aligned) ||
      (step === 'displacement' && (lensState.nearPos1 || lensState.nearPos2))
    ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
    : 'border-amber-500/40 bg-amber-950/50 text-amber-200';

  const mobilePanel = (
    <div className="rounded-xl border border-slate-800 bg-[#0d1526] p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
          {step === 'fringe-width' ? 'Eyepiece Fringe View' : 'Displacement Image View'}
        </span>
        <span className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold ${statusBadgeClass}`}>
          {statusText}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 116 116" className="w-24 h-24 shrink-0 select-none" aria-hidden="true">
          {renderEyepieceInterior(58, 58, 52, 'bp-eye-mob')}
        </svg>
        <div className="flex-1 min-w-0 grid grid-cols-1 gap-1.5 text-xs font-mono">
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
            <span className="text-slate-400">Bench D</span>
            <span className="text-sky-300 font-semibold">{distanceDCm.toFixed(1)} cm</span>
          </div>
          {step === 'fringe-width' ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Micrometer x</span>
              <span className="text-amber-300 font-semibold">{micrometerMm.toFixed(2)} mm</span>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Lens Pos</span>
              <span className="text-amber-300 font-semibold">{lensPosCm.toFixed(1)} cm</span>
            </div>
          )}
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
            <span className="text-slate-400">d₁ / d₂</span>
            <span className="text-emerald-300 font-semibold">
              {d1Mm !== null ? `${d1Mm.toFixed(2)}` : '—'} / {d2Mm !== null ? `${d2Mm.toFixed(2)}` : '—'} mm
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title={
        step === 'fringe-width'
          ? 'Fresnel Biprism Optical Bench — Fringe Width Measurement'
          : 'Fresnel Biprism Optical Bench — Convex Lens Displacement Method'
      }
      testIdPrefix="biprism-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '12 8 596 360' : '12 8 892 360'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Fresnel biprism optical bench showing monochromatic lamp, narrow slit, biprism, optional convex lens, and micrometer eyepiece"
        data-testid="biprism-apparatus-svg"
      >
        <rect width="912" height="376" fill="#0b1120" />

        {/* Scene Title */}
        <text
          x="26"
          y="34"
          fill="#f1f5f9"
          fontSize="14.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          FRESNEL BIPRISM BENCH · {step === 'fringe-width' ? 'STEP 1: FRINGE WIDTH β' : 'STEP 2: SEPARATION d'}
        </text>
        <text
          x="26"
          y="54"
          fill="#94a3b8"
          fontSize="12"
          fontFamily="IBM Plex Mono, monospace"
        >
          Slit x_s = {BIPRISM_SLIT_POS_CM.toFixed(0)} cm · Eyepiece x_e = {eyepieceCm.toFixed(0)} cm · D = {distanceDCm.toFixed(1)} cm
        </text>

        {/* Optical Axis */}
        <line
          x1="28"
          y1={axisY}
          x2="594"
          y2={axisY}
          stroke="#334155"
          strokeWidth="1.2"
          strokeDasharray="6 4"
        />

        {/* Light Rays when Lamp ON */}
        {lampOn && (
          <g>
            {/* Slit to Biprism */}
            <polygon
              points={`${slitX},${axisY} ${prismX},${axisY - 28} ${prismX},${axisY + 28}`}
              fill={beamColor}
              fillOpacity="0.22"
            />
            {/* Overlapping interference region from Biprism to Eyepiece */}
            {step === 'fringe-width' ? (
              <>
                <polygon
                  points={`${prismX},${axisY - 28} ${eyeX},${axisY + 34} ${eyeX},${axisY - 8} ${prismX},${axisY}`}
                  fill={beamColor}
                  fillOpacity="0.14"
                />
                <polygon
                  points={`${prismX},${axisY + 28} ${eyeX},${axisY - 34} ${eyeX},${axisY + 8} ${prismX},${axisY}`}
                  fill={beamColor}
                  fillOpacity="0.14"
                />
                {/* Virtual sources S1 & S2 dashed rays */}
                <circle cx={slitX} cy={axisY - 16} r="3.5" fill={beamColor} />
                <circle cx={slitX} cy={axisY + 16} r="3.5" fill={beamColor} />
                <text x={slitX - 4} y={axisY - 25} fill="#fde68a" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  S₁
                </text>
                <text x={slitX - 4} y={axisY + 36} fill="#fde68a" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  S₂
                </text>
              </>
            ) : (
              <>
                {/* Displacement method rays through convex lens */}
                <line x1={slitX} y1={axisY - 14} x2={lensX} y2={axisY - 22} stroke={beamColor} strokeWidth="1.6" strokeOpacity="0.7" />
                <line x1={slitX} y1={axisY + 14} x2={lensX} y2={axisY + 22} stroke={beamColor} strokeWidth="1.6" strokeOpacity="0.7" />
                <line x1={lensX} y1={axisY - 22} x2={eyeX} y2={axisY + (lensState.nearPos1 ? 26 : 10)} stroke={beamColor} strokeWidth="1.6" strokeOpacity="0.8" />
                <line x1={lensX} y1={axisY + 22} x2={eyeX} y2={axisY - (lensState.nearPos1 ? 26 : 10)} stroke={beamColor} strokeWidth="1.6" strokeOpacity="0.8" />
              </>
            )}
          </g>
        )}

        {/* 1. Monochromatic Lamp */}
        <HighlightGroup partKey="lightSource">
          <g>
            <circle
              cx="42"
              cy={axisY}
              r="18"
              fill={lampOn ? beamColor : '#1e293b'}
              fillOpacity={lampOn ? 0.35 : 1}
              stroke={lampOn ? beamColor : '#64748b'}
              strokeWidth="2"
            />
            <circle cx="42" cy={axisY} r="7" fill={lampOn ? beamColor : '#475569'} />
            <text x="42" y="136" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              Lamp
            </text>
            <text x="42" y="152" textAnchor="middle" fill={lampOn ? '#fde68a' : '#94a3b8'} fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {lampOn ? 'ON' : 'OFF'}
            </text>
          </g>
        </HighlightGroup>

        {/* 2. Slit Upright */}
        <HighlightGroup partKey="slit">
          <g>
            <rect x={slitX - 5} y={axisY - 40} width="10" height="34" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
            <rect x={slitX - 5} y={axisY + 6} width="10" height="34" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1={slitX} y1={axisY + 40} x2={slitX} y2="286" stroke="#64748b" strokeWidth="3.5" />
            <rect x={slitX - 16} y="284" width="32" height="14" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <text x={slitX + 10} y="128" textAnchor="start" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Slit S
            </text>
          </g>
        </HighlightGroup>

        {/* 3. Fresnel Biprism Upright */}
        <HighlightGroup partKey="biprism">
          <g>
            <polygon
              points={`${prismX - 6},${axisY - 38} ${prismX + 10},${axisY} ${prismX - 6},${axisY + 38}`}
              fill="#38bdf8"
              fillOpacity="0.28"
              stroke="#7dd3fc"
              strokeWidth="2"
            />
            <line x1={prismX} y1={axisY + 38} x2={prismX} y2="286" stroke="#64748b" strokeWidth="3.5" />
            <rect x={prismX - 16} y="284" width="32" height="14" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <text x={prismX} y="128" textAnchor="middle" fill="#7dd3fc" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Biprism
            </text>
            <text x={prismX} y="144" textAnchor="middle" fill={slitAligned ? '#6ee7b7' : '#fca5a5'} fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {slitAligned ? 'Parallel' : 'Tilted'}
            </text>
          </g>
        </HighlightGroup>

        {/* 4. Convex Lens (Visible in Step 2 Displacement Method) */}
        {step === 'displacement' && (
          <HighlightGroup partKey="convexLens">
            <g>
              <path
                d={`M ${lensX},${axisY - 40} Q ${lensX + 14},${axisY} ${lensX},${axisY + 40} Q ${lensX - 14},${axisY} ${lensX},${axisY - 40} Z`}
                fill="#34d399"
                fillOpacity="0.25"
                stroke="#34d399"
                strokeWidth="2"
              />
              <line x1={lensX} y1={axisY + 40} x2={lensX} y2="286" stroke="#64748b" strokeWidth="3.5" />
              <rect x={lensX - 16} y="284" width="32" height="14" rx="3" fill="#065f46" stroke="#34d399" strokeWidth="1.2" />
              <text x={lensX} y="122" textAnchor="middle" fill="#6ee7b7" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                Convex Lens
              </text>
              <text x={lensX} y="138" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                x = {lensPosCm.toFixed(1)} cm
              </text>
            </g>
          </HighlightGroup>
        )}

        {/* 5. Micrometer Eyepiece Upright */}
        <HighlightGroup partKey="eyepiece">
          <g>
            <rect x={eyeX - 16} y={axisY - 18} width="38" height="36" rx="5" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
            <rect x={eyeX + 22} y={axisY - 10} width="16" height="20" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1={eyeX + 2} y1={axisY + 18} x2={eyeX + 2} y2="286" stroke="#64748b" strokeWidth="3.5" />
            <rect x={eyeX - 16} y="284" width="36" height="14" rx="3" fill="#334155" stroke="#fbbf24" strokeWidth="1.2" />
            <text x={eyeX + 2} y="128" textAnchor="middle" fill="#fde68a" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Eyepiece
            </text>
            <text x={eyeX + 2} y="144" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {micrometerMm.toFixed(2)} mm
            </text>
          </g>
        </HighlightGroup>

        {/* Optical Bench Rail & Scale */}
        <rect x="26" y="298" width="568" height="22" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.4" />
        {[0, 30, 60, 90, 120, 150].map((cm) => {
          const x = benchX(cm);
          return (
            <g key={`cm-${cm}`}>
              <line x1={x} y1="298" x2={x} y2="309" stroke="#94a3b8" strokeWidth="1.2" />
              <text x={x} y="317" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                {cm}
              </text>
            </g>
          );
        })}

        {/* Distance D Dimension Line */}
        <line x1={slitX} y1="340" x2={eyeX} y2="340" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1={slitX} y1="332" x2={slitX} y2="348" stroke="#38bdf8" strokeWidth="1.6" />
        <line x1={eyeX} y1="332" x2={eyeX} y2="348" stroke="#38bdf8" strokeWidth="1.6" />
        <rect x={(slitX + eyeX) / 2 - 58} y="329" width="116" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.1" />
        <text
          x={(slitX + eyeX) / 2}
          y="344"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="12"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          D = {distanceDCm.toFixed(1)} cm
        </text>

        {/* Desktop-only Right Eyepiece & Readout Panel */}
        {!isPhone && (
          <g transform="translate(618, 20)">
            <rect x="0" y="0" width="272" height="332" rx="12" fill="#111827" stroke="#334155" strokeWidth="1.5" />
            <text x="136" y="26" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              {step === 'fringe-width' ? 'Micrometer Eyepiece View' : 'Lens Displacement View'}
            </text>
            <text x="136" y="44" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              LC = 0.01 mm · {source.shortLabel}
            </text>
            {renderEyepieceInterior(136, 134, 72, 'bp-eye-desk')}
            <rect x="16" y="220" width="240" height="96" rx="8" fill="#0b1120" stroke="#1e293b" strokeWidth="1.2" />
            <text x="28" y="242" fill="#94a3b8" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
              Status: <tspan fill={lampOn ? '#6ee7b7' : '#cbd5e1'} fontWeight="700">{statusText}</tspan>
            </text>
            <text x="28" y="264" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Mono, monospace">
              Micrometer x: <tspan fill="#fbbf24" fontWeight="700">{micrometerMm.toFixed(2)} mm</tspan>
            </text>
            <text x="28" y="285" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Mono, monospace">
              d₁ = {d1Mm !== null ? `${d1Mm.toFixed(2)} mm` : '—'} · d₂ = {d2Mm !== null ? `${d2Mm.toFixed(2)} mm` : '—'}
            </text>
            <text x="28" y="305" fill="#7dd3fc" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
              Bench D = {distanceDCm.toFixed(1)} cm
            </text>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
