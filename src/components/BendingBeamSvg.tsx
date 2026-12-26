import React from 'react';
import {
  BEAM_MATERIALS,
  BeamConfig,
  ElasticLimitStatus,
  GRAVITY_MS2,
  INSTRUMENT_SPECS,
  MeasuringInstrumentType,
  clamp,
  sampleEulerBernoulliCurve,
} from '../utils/youngsModulusBending';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';

interface BendingBeamSvgProps {
  config: BeamConfig;
  loadKg: number;
  depressionMm: number;
  instrument: MeasuringInstrumentType;
  elasticStatus: ElasticLimitStatus;
}

export const BendingBeamSvg: React.FC<BendingBeamSvgProps> = ({
  config,
  loadKg,
  depressionMm,
  instrument,
  elasticStatus,
}) => {
  const mat = BEAM_MATERIALS[config.material];
  const inst = INSTRUMENT_SPECS[instrument];
  const weightN = loadKg * GRAVITY_MS2;

  // Map span L (60..90 cm) dynamically onto SVG horizontal span around center x=310
  const centerX = 310;
  const halfSpanPx = 140 + ((config.lengthCm - 60) / 30) * 85; // 140px..225px
  const leftKnifeX = centerX - halfSpanPx;
  const rightKnifeX = centerX + halfSpanPx;
  const overhangPx = 34;

  // Map beam thickness d (0.3..1.4 cm) visually to 8..16 px
  const beamHeightPx = clamp(7 + config.thicknessCm * 7.5, 8, 16);
  const beamRestY = 186;

  // Map physical depression (mm) smoothly to clear visual bend (up to 32 px so weights clear span badge)
  const visualBendPx = clamp(depressionMm * 3.6, 0, 32);

  // Sample exact Euler-Bernoulli deflected centerline between knife edges
  const curvePts = sampleEulerBernoulliCurve(
    leftKnifeX,
    rightKnifeX,
    beamRestY,
    visualBendPx,
    36
  );

  // Slight upward cantilever overhang tilt beyond knife edges matching slope at supports
  const supportSlope =
    halfSpanPx > 0 ? (3 * visualBendPx) / (2 * halfSpanPx) : 0;
  const overhangLiftPx = clamp(supportSlope * overhangPx * 0.55, 0, 12);

  const beamCenterPath = [
    `M ${(leftKnifeX - overhangPx).toFixed(1)} ${(beamRestY - overhangLiftPx).toFixed(1)}`,
    ...curvePts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`),
    `L ${(rightKnifeX + overhangPx).toFixed(1)} ${(beamRestY - overhangLiftPx).toFixed(1)}`,
  ].join(' ');

  const midY = beamRestY + visualBendPx;
  const numWeights = Math.min(10, Math.round(loadKg / mat.loadStepKg));
  const scaleReadingMm = inst.zeroRefMm + depressionMm;

  // Spherometer circular dial angle (1 full turn = 1.00 mm pitch)
  const dialAngleDeg = ((depressionMm % 1) / 1) * 360;

  // Stress glow accent at midpoint when approaching/exceeding elastic limit
  const stressColor =
    elasticStatus.level === 'exceeded'
      ? '#ef4444'
      : elasticStatus.level === 'warning'
      ? '#f59e0b'
      : null;

  const isPhone = useIsPhone();

  const mobilePanel = (
    <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
          {inst.label} View
        </span>
        <span className="text-[11px] text-slate-400">
          LC = {inst.leastCountMm.toFixed(2)} mm
        </span>
      </div>
      <div className="flex items-center gap-3">
        <svg
          viewBox="64 64 156 160"
          className="w-24 h-24 shrink-0 select-none"
          aria-hidden="true"
        >
          {instrument === 'microscope' ? (
            <g>
              <circle cx="142" cy="148" r="74" fill="#0b1120" stroke="#475569" strokeWidth="3" />
              <line x1="68" y1="148" x2="216" y2="148" stroke="#38bdf8" strokeWidth="1.4" strokeOpacity="0.85" />
              <line x1="142" y1="74" x2="142" y2="222" stroke="#38bdf8" strokeWidth="1.4" strokeOpacity="0.85" />
              <line
                x1="88"
                y1={clamp(148 - depressionMm * 4.5, 92, 148)}
                x2="196"
                y2={clamp(148 - depressionMm * 4.5, 92, 148)}
                stroke="#475569"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <line x1="142" y1="220" x2="142" y2="152" stroke="#e2e8f0" strokeWidth="3.2" />
              <polygon points="136,158 142,148 148,158" fill="#fbbf24" />
            </g>
          ) : (
            <g>
              <circle cx="142" cy="148" r="74" fill="#0b1120" stroke="#475569" strokeWidth="3" />
              <g transform={`rotate(${dialAngleDeg.toFixed(1)} 142 148)`}>
                {Array.from({ length: 20 }).map((_, i) => {
                  const angle = (i * 18 * Math.PI) / 180;
                  const rOuter = 68;
                  const rInner = i % 2 === 0 ? 54 : 60;
                  return (
                    <line
                      key={i}
                      x1={142 + rInner * Math.sin(angle)}
                      y1={148 - rInner * Math.cos(angle)}
                      x2={142 + rOuter * Math.sin(angle)}
                      y2={148 - rOuter * Math.cos(angle)}
                      stroke={i === 0 ? '#f59e0b' : '#cbd5e1'}
                      strokeWidth={i % 2 === 0 ? 2 : 1.1}
                    />
                  );
                })}
                <circle cx="142" cy="148" r="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
              </g>
              <polygon points="137,66 147,66 142,76" fill="#f59e0b" />
            </g>
          )}
        </svg>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Zero Ref (R₀)</span>
            <span className="text-slate-200 font-semibold">{inst.zeroRefMm.toFixed(2)} mm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Scale (R)</span>
            <span className="text-slate-100 font-semibold">{scaleReadingMm.toFixed(3)} mm</span>
          </div>
          <div className="rounded-lg bg-slate-900/90 border border-sky-500/40 px-2.5 py-1.5 flex items-center justify-between text-sm">
            <span className="text-sky-300 font-semibold">Depression δ</span>
            <span className="text-sky-400 font-bold">{depressionMm.toFixed(3)} mm</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ApparatusDiagramFrame
      title="Young's Modulus by Bending of a Beam Apparatus"
      testIdPrefix="bending-beam-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '14 10 588 430' : '14 10 892 430'}
      className="block w-full h-auto select-none"
      data-testid="bending-beam-svg"
      role="img"
      aria-label="Young's Modulus by Bending of a Beam Apparatus Setup"
    >
      <defs>
        <linearGradient id="ybBeamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mat.colors.top} />
          <stop offset="50%" stopColor={mat.colors.mid} />
          <stop offset="100%" stopColor={mat.colors.bottom} />
        </linearGradient>
        <linearGradient id="ybBrassWeight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id="ybKnifeSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Dark Lab Canvas Background */}
      <rect width="920" height="450" fill="#0d1526" />

      {/* Subtle blueprint grid on left apparatus stage */}
      <g stroke="#162238" strokeWidth="1">
        {[90, 150, 210, 270, 330].map((y) => (
          <line key={y} x1="24" y1={y} x2="585" y2={y} />
        ))}
      </g>

      {/* Rigid Lab Bench Surface (left and right pillars with open central gap for hanger) */}
      <rect x="28" y="294" width="218" height="18" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />
      <rect x="374" y="294" width="218" height="18" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />
      <rect x="44" y="312" width="16" height="106" fill="#172033" />
      <rect x="560" y="312" width="16" height="106" fill="#172033" />

      {/* Knife-Edge Supports */}
      <HighlightGroup partKey="knifeEdges">
        <g>
          {/* Left knife-edge block & wedge */}
          <rect
            x={leftKnifeX - 24}
            y="264"
            width="48"
            height="30"
            rx="3"
            fill="#334155"
            stroke="#64748b"
            strokeWidth="1.2"
          />
          <polygon
            points={`${leftKnifeX - 18},264 ${leftKnifeX},${beamRestY + beamHeightPx / 2 + 1} ${leftKnifeX + 18},264`}
            fill="url(#ybKnifeSteel)"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />
          <text
            x={leftKnifeX}
            y="283"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            K₁
          </text>

          {/* Right knife-edge block & wedge */}
          <rect
            x={rightKnifeX - 24}
            y="264"
            width="48"
            height="30"
            rx="3"
            fill="#334155"
            stroke="#64748b"
            strokeWidth="1.2"
          />
          <polygon
            points={`${rightKnifeX - 18},264 ${rightKnifeX},${beamRestY + beamHeightPx / 2 + 1} ${rightKnifeX + 18},264`}
            fill="url(#ybKnifeSteel)"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />
          <text
            x={rightKnifeX}
            y="283"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            K₂
          </text>

          {/* Span L Dimension Indicator — safely below bench */}
          <line
            x1={leftKnifeX}
            y1="344"
            x2={rightKnifeX}
            y2="344"
            stroke="#38bdf8"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
          <line x1={leftKnifeX} y1="336" x2={leftKnifeX} y2="352" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1={rightKnifeX} y1="336" x2={rightKnifeX} y2="352" stroke="#38bdf8" strokeWidth="1.5" />
          <rect
            x={centerX - 54}
            y="333"
            width="108"
            height="22"
            rx="4"
            fill="#0d1526"
            stroke="#38bdf8"
            strokeOpacity="0.45"
          />
          <text
            x={centerX}
            y="348"
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            L = {config.lengthCm} cm
          </text>
        </g>
      </HighlightGroup>

      {/* Unbent Zero-Load Horizontal Reference Line */}
      <line
        x1={leftKnifeX - overhangPx}
        y1={beamRestY}
        x2={rightKnifeX + overhangPx}
        y2={beamRestY}
        stroke="#64748b"
        strokeWidth="1.2"
        strokeDasharray="5 4"
      />
      <text
        x={leftKnifeX - overhangPx}
        y={beamRestY - 14}
        textAnchor="start"
        fill="#94a3b8"
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        Zero-load axis
      </text>

      {/* Bent Rectangular Beam */}
      <HighlightGroup partKey="beam">
        <g>
          {/* Outer stroke */}
          <path
            d={beamCenterPath}
            fill="none"
            stroke={stressColor ?? mat.colors.stroke}
            strokeWidth={beamHeightPx + 2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Main beam body */}
          <path
            d={beamCenterPath}
            fill="none"
            stroke="url(#ybBeamGrad)"
            strokeWidth={beamHeightPx}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Neutral axis center hairline */}
          <path
            d={beamCenterPath}
            fill="none"
            stroke="#0f172a"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {/* Elastic stress warning marker at midpoint when near/beyond elastic limit */}
          {stressColor && (
            <circle
              cx={centerX}
              cy={midY}
              r={beamHeightPx * 0.72}
              fill={stressColor}
              fillOpacity="0.35"
              stroke={stressColor}
              strokeWidth="1.8"
            />
          )}
        </g>
      </HighlightGroup>

      {/* Central Measuring Pin + Overhead Instrument Representation */}
      <HighlightGroup partKey="measuringInstrument">
        <g>
          {/* Vertical reference pin mounted at midpoint top of beam */}
          <line
            x1={centerX}
            y1={midY - beamHeightPx / 2}
            x2={centerX}
            y2={midY - beamHeightPx / 2 - 34}
            stroke="#f8fafc"
            strokeWidth="2"
          />
          <polygon
            points={`${centerX - 3.5},${midY - beamHeightPx / 2 - 30} ${centerX},${midY - beamHeightPx / 2 - 39} ${centerX + 3.5},${midY - beamHeightPx / 2 - 30}`}
            fill="#fbbf24"
          />

          {/* Visual Depression δ Dimension Bracket + Clean Non-Overlapping Callout */}
          {visualBendPx >= 3 && (
            <g>
              <line
                x1={centerX + 28}
                y1={beamRestY}
                x2={centerX + 28}
                y2={midY}
                stroke="#38bdf8"
                strokeWidth="1.8"
              />
              <line x1={centerX + 22} y1={beamRestY} x2={centerX + 34} y2={beamRestY} stroke="#38bdf8" strokeWidth="1.4" />
              <line x1={centerX + 22} y1={midY} x2={centerX + 34} y2={midY} stroke="#38bdf8" strokeWidth="1.4" />
              {/* Leader line up-right into clear space above the beam */}
              <polyline
                points={`${centerX + 28},${beamRestY} ${centerX + 42},${beamRestY - 26} ${centerX + 54},${beamRestY - 26}`}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.2"
                strokeOpacity="0.8"
              />
              <rect
                x={centerX + 54}
                y={beamRestY - 37}
                width="108"
                height="22"
                rx="4"
                fill="#0d1526"
                stroke="#38bdf8"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <text
                x={centerX + 108}
                y={beamRestY - 22}
                textAnchor="middle"
                fill="#38bdf8"
                fontSize="11.6"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                δ = {depressionMm.toFixed(2)} mm
              </text>
            </g>
          )}

          {instrument === 'microscope' ? (
            /* Travelling Microscope Silhouette sighted horizontally at pin tip */
            <g transform={`translate(${centerX - 108}, ${Math.max(54, midY - beamHeightPx / 2 - 54)})`}>
              <rect x="0" y="6" width="66" height="18" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.3" />
              <rect x="66" y="10" width="18" height="10" rx="1.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
              <rect x="-12" y="9" width="12" height="12" rx="1.5" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
              {/* Optical sighting dashed ray to pin tip */}
              <line x1="84" y1="15" x2="105" y2="15" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="3 2" />
              <text
                x="33"
                y="-4"
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="11.6"
                fontWeight="600"
              >
                Travelling Microscope
              </text>
            </g>
          ) : (
            /* Spherometer Bridge Mounted Above Midpoint */
            <g transform={`translate(${centerX - 54}, 54)`}>
              {/* Outer tripod legs resting on rigid bridge */}
              <rect x="8" y="32" width="92" height="10" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="16" y1="42" x2="16" y2="74" stroke="#94a3b8" strokeWidth="2.4" />
              <line x1="92" y1="42" x2="92" y2="74" stroke="#94a3b8" strokeWidth="2.4" />
              {/* Central micrometer screw extending down toward pin tip */}
              <line
                x1="54"
                y1="14"
                x2="54"
                y2={Math.max(56, midY - beamHeightPx / 2 - 39 - 54)}
                stroke="#f59e0b"
                strokeWidth="3"
              />
              {/* Circular head disc */}
              <ellipse cx="54" cy="18" rx="22" ry="6" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.6" />
              <text
                x="54"
                y="4"
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="11.6"
                fontWeight="600"
              >
                Spherometer
              </text>
            </g>
          )}
        </g>
      </HighlightGroup>

      {/* Central Hanger Stirrup */}
      <HighlightGroup partKey="hanger">
        <g>
          <rect
            x={centerX - 8}
            y={midY - beamHeightPx / 2 - 2}
            width="16"
            height={beamHeightPx + 8}
            rx="3"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="2.4"
          />
          <line
            x1={centerX}
            y1={midY + beamHeightPx / 2 + 6}
            x2={centerX}
            y2={midY + 38}
            stroke="#cbd5e1"
            strokeWidth="2.2"
          />
          <rect
            x={centerX - 28}
            y={midY + 38}
            width="56"
            height="6"
            rx="2"
            fill="#64748b"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
        </g>
      </HighlightGroup>

      {/* Slotted Weights Stack + Side-Mounted Non-Overlapping Load Readout */}
      <HighlightGroup partKey="weights">
        <g>
          {Array.from({ length: numWeights }).map((_, idx) => (
            <rect
              key={idx}
              x={centerX - 25}
              y={midY + 45 + idx * 5.6}
              width="50"
              height="4.6"
              rx="1.5"
              fill="url(#ybBrassWeight)"
              stroke="#451a03"
              strokeWidth="0.7"
            />
          ))}
          <text
            x={centerX + 36}
            y={midY + 54}
            textAnchor="start"
            fill="#fde68a"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            M = {loadKg.toFixed(2)} kg
          </text>
          <text
            x={centerX + 36}
            y={midY + 69}
            textAnchor="start"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            W = {weightN.toFixed(2)} N
          </text>
        </g>
      </HighlightGroup>

      {/* Beam Dimensions & Cross-Section Metadata Strip (Calipers / Screw Gauge Group) */}
      <HighlightGroup partKey="calipersScale">
        <g transform="translate(28, 376)">
          <rect x="0" y="0" width="248" height="54" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.2" />
          <text x="12" y="18" fill="#94a3b8" fontSize="11" fontWeight="600">
            Beam Cross-Section ({mat.name})
          </text>
          <text x="12" y="34" fill="#e2e8f0" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
            b = {config.breadthCm.toFixed(1)} cm · d = {config.thicknessCm.toFixed(2)} cm
          </text>
          <text x="12" y="48" fill="#7dd3fc" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Calipers (b) · Screw Gauge (d)
          </text>
        </g>
      </HighlightGroup>

      {/* Right Side Magnified Instrument Readout Panel (Desktop only) */}
      {!isPhone && (
      <HighlightGroup partKey="measuringInstrument">
        <g transform="translate(612, 40)">
          <rect
            x="0"
            y="0"
            width="284"
            height="370"
            rx="12"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text
            x="142"
            y="28"
            textAnchor="middle"
            fill="#f1f5f9"
            fontSize="12.4"
            fontWeight="600"
          >
            {inst.label} View
          </text>
          <text
            x="142"
            y="45"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            Least Count = {inst.leastCountMm.toFixed(2)} mm
          </text>

          {instrument === 'microscope' ? (
            /* Magnified Eyepiece Crosshair + Vertical Vernier Scale */
            <g>
              <circle
                cx="142"
                cy="148"
                r="76"
                fill="#0b1120"
                stroke="#475569"
                strokeWidth="3"
              />
              {/* Fixed Eyepiece Crosshairs */}
              <line x1="68" y1="148" x2="216" y2="148" stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.85" />
              <line x1="142" y1="74" x2="142" y2="222" stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.85" />

              {/* Reference zero-load hairline inside eyepiece */}
              <line
                x1="88"
                y1={clamp(148 - depressionMm * 4.5, 92, 148)}
                x2="196"
                y2={clamp(148 - depressionMm * 4.5, 92, 148)}
                stroke="#475569"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Pin tip centered on horizontal crosshair after microscope refocus */}
              <line x1="142" y1="220" x2="142" y2="152" stroke="#e2e8f0" strokeWidth="3" />
              <polygon points="136,158 142,148 148,158" fill="#fbbf24" />
              <text
                x="142"
                y="244"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                Crosshair aligned on pin tip
              </text>
            </g>
          ) : (
            /* Magnified Spherometer Circular Dial */
            <g>
              <circle
                cx="142"
                cy="148"
                r="74"
                fill="#0b1120"
                stroke="#475569"
                strokeWidth="3"
              />
              {/* Rotating 100-division circular head */}
              <g transform={`rotate(${dialAngleDeg.toFixed(1)} 142 148)`}>
                {Array.from({ length: 20 }).map((_, i) => {
                  const angle = (i * 18 * Math.PI) / 180;
                  const rOuter = 68;
                  const rInner = i % 2 === 0 ? 54 : 60;
                  const x1 = 142 + rInner * Math.sin(angle);
                  const y1 = 148 - rInner * Math.cos(angle);
                  const x2 = 142 + rOuter * Math.sin(angle);
                  const y2 = 148 - rOuter * Math.cos(angle);
                  const tx = 142 + 42 * Math.sin(angle);
                  const ty = 148 - 42 * Math.cos(angle) + 3.5;
                  return (
                    <g key={i}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={i === 0 ? '#f59e0b' : '#cbd5e1'}
                        strokeWidth={i % 2 === 0 ? 1.8 : 1}
                      />
                      {i % 4 === 0 && (
                        <text
                          x={tx}
                          y={ty}
                          textAnchor="middle"
                          fill="#cbd5e1"
                          fontSize="10.3"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {i * 5}
                        </text>
                      )}
                    </g>
                  );
                })}
                <circle cx="142" cy="148" r="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
              </g>
              {/* Fixed index pointer at top */}
              <polygon points="137,66 147,66 142,76" fill="#f59e0b" />
              <text
                x="142"
                y="244"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                Pitch: 1.00 mm · 100 circular div
              </text>
            </g>
          )}

          {/* Numeric Readout Box */}
          <rect
            x="22"
            y="262"
            width="240"
            height="86"
            rx="8"
            fill="#0b1120"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <text
            x="36"
            y="286"
            fill="#94a3b8"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
          >
            Zero Ref (R₀): {inst.zeroRefMm.toFixed(2)} mm
          </text>
          <text
            x="36"
            y="307"
            fill="#e2e8f0"
            fontSize="11.6"
            fontFamily="IBM Plex Mono, monospace"
          >
            Scale (R): {scaleReadingMm.toFixed(3)} mm
          </text>
          <text
            x="36"
            y="335"
            fill="#38bdf8"
            fontSize="17"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="700"
          >
            δ = {depressionMm.toFixed(3)} mm
          </text>
        </g>
      </HighlightGroup>
      )}

      {/* Clean Top & Support Labels (well clear of beam and reference line) */}
      <text x="36" y="34" fill="#cbd5e1" fontSize="13.4" fontWeight="600">
        Simply Supported Rectangular Beam ({mat.name})
      </text>
      <text x={leftKnifeX} y="307" textAnchor="middle" fill="#94a3b8" fontSize="11">
        Knife Edge 1
      </text>
      <text x={rightKnifeX} y="307" textAnchor="middle" fill="#94a3b8" fontSize="11">
        Knife Edge 2
      </text>
    </svg>
    </ApparatusDiagramFrame>
  );
};
