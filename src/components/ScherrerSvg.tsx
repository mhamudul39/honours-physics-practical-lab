import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  INSTRUMENTAL_STANDARD_FWHM_DEG,
  SCHERRER_LAMBDA_ANGSTROM,
  SCHERRER_LAMBDA_NM,
  type ScherrerMode,
  type ScherrerSampleSpec,
} from '../utils/particleSizeScherrer';

interface ScherrerSvgProps {
  powerOn: boolean;
  mode: ScherrerMode;
  sample: ScherrerSampleSpec;
  twoThetaDeg: number;
  thetaDeg: number;
  relativeIntensity: number;
  fwhmMeasuredDeg: number | null;
  isOnPeak: boolean;
}

export const ScherrerSvg: React.FC<ScherrerSvgProps> = ({
  powerOn,
  mode,
  sample,
  twoThetaDeg,
  thetaDeg,
  relativeIntensity,
  fwhmMeasuredDeg,
  isOnPeak,
}) => {
  const cx = 445;
  const cy = 228;
  const radius = 132;
  const detRad = (twoThetaDeg * Math.PI) / 180;
  const detX = cx + Math.cos(detRad) * radius;
  const detY = cy - Math.sin(detRad) * radius;

  // Broader diffracted cone visual for nanopowder vs razor-sharp standard Si
  const coneSpreadDeg =
    !powerOn ? 0 : mode === 'standard' ? 1.5 : sample.id === 'tio2' ? 8.5 : 5.8;
  const coneRad1 = ((twoThetaDeg - coneSpreadDeg) * Math.PI) / 180;
  const coneRad2 = ((twoThetaDeg + coneSpreadDeg) * Math.PI) / 180;
  const coneX1 = cx + Math.cos(coneRad1) * radius;
  const coneY1 = cy - Math.sin(coneRad1) * radius;
  const coneX2 = cx + Math.cos(coneRad2) * radius;
  const coneY2 = cy - Math.sin(coneRad2) * radius;

  // Mini zoomed FWHM curve inside the right-side analyzer screen
  const screenX = 656;
  const screenY = 128;
  const screenW = 216;
  const screenH = 104;
  const activeWidthDeg = fwhmMeasuredDeg ?? (mode === 'standard' ? INSTRUMENTAL_STANDARD_FWHM_DEG : 0.42);

  const curvePath = (() => {
    if (!powerOn || !isOnPeak) {
      return `M ${screenX + 12} ${screenY + screenH - 14} L ${screenX + screenW - 12} ${screenY + screenH - 14}`;
    }
    const pts: string[] = [];
    const spanDeg = 1.6;
    const hw = activeWidthDeg / 2;
    for (let i = 0; i <= 60; i++) {
      const frac = i / 60;
      const dx = (frac - 0.5) * spanDeg;
      const yNorm = Math.exp(-Math.LN2 * (dx / hw) ** 2);
      const px = screenX + 12 + frac * (screenW - 24);
      const py = screenY + screenH - 14 - yNorm * (screenH - 30);
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const fwhmHalfSpanPx = ((activeWidthDeg / 2) / 1.6) * (screenW - 24);
  const fwhmCenterX = screenX + screenW / 2;
  const fwhmHalfY = screenY + screenH - 14 - 0.5 * (screenH - 30);

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-[#080e1c] p-2 sm:p-4">
      <svg
        viewBox="0 0 920 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Powder X-ray diffractometer for Scherrer crystallite size showing Cu K-alpha tube, standard silicon or nanopowder stage, and FWHM peak broadening analyzer"
      >
        <defs>
          <pattern id="sch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e293b" strokeWidth="0.7" opacity="0.4" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="920" height="420" rx="12" fill="#070c18" />
        <rect x="0" y="0" width="920" height="420" rx="12" fill="url(#sch-grid)" />

        {/* Safety Shield Frame */}
        <rect
          x="18"
          y="16"
          width="884"
          height="388"
          rx="14"
          fill="none"
          stroke={powerOn ? '#f59e0b' : '#334155'}
          strokeWidth="1.5"
          strokeDasharray="7 5"
          opacity="0.75"
        />
        <text
          x="36"
          y="38"
          fill={powerOn ? '#fbbf24' : '#94a3b8'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn
            ? `SCHERRER DIFFRACTOMETER · Cu Kα ACTIVE (λ = ${SCHERRER_LAMBDA_NM} nm = ${SCHERRER_LAMBDA_ANGSTROM} Å)`
            : 'SCHERRER DIFFRACTOMETER · X-RAY GENERATOR POWER OFF (STANDBY)'}
        </text>
        <circle cx="882" cy="34" r="6" fill={powerOn ? '#f59e0b' : '#475569'} />

        {/* LEFT: Cu K-alpha X-Ray Tube */}
        <HighlightGroup partKey="xrayTube">
          <rect
            x="32"
            y="148"
            width="206"
            height="156"
            rx="12"
            fill="#0f172a"
            stroke={powerOn ? '#f59e0b' : '#334155'}
            strokeWidth="2"
          />
          <text x="135" y="174" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700">
            Cu Kα X-Ray Source
          </text>
          <text x="135" y="194" textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            λ = {SCHERRER_LAMBDA_NM} nm · K = 0.9
          </text>

          <rect
            x="52"
            y="208"
            width="166"
            height="36"
            rx="6"
            fill="#070c18"
            stroke={powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.5"
          />
          <text
            x="135"
            y="231"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? 'BEAM ACTIVE' : 'POWER OFF'}
          </text>

          <text x="135" y="268" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            Fixed Slit Geometry
          </text>
          <text x="135" y="286" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Same slits for Si &amp; Sample
          </text>

          {/* Divergence Slit */}
          <line x1="254" y1="208" x2="254" y2="222" stroke="#cbd5e1" strokeWidth="4" />
          <line x1="254" y1="234" x2="254" y2="248" stroke="#cbd5e1" strokeWidth="4" />
        </HighlightGroup>

        {/* CENTER: Sample Stage (Standard Si vs Nanopowder) */}
        <HighlightGroup partKey="sampleStage">
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#334155" strokeWidth="2.2" />
          <circle cx={cx} cy={cy} r={radius - 10} fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 4" />

          {/* Direct beam dashed line */}
          <line x1={cx} y1={cy} x2={cx + radius} y2={cy} stroke="#475569" strokeWidth="1.2" strokeDasharray="5 5" />

          {/* Incident beam */}
          <line
            x1={238}
            y1={cy}
            x2={cx}
            y2={cy}
            stroke={powerOn ? '#f59e0b' : '#334155'}
            strokeWidth={powerOn ? 3.2 : 1.5}
            strokeDasharray={powerOn ? undefined : '4 4'}
          />

          {/* Broadened diffraction cone (wider for smaller crystallites!) */}
          {powerOn && isOnPeak && (
            <polygon
              points={`${cx},${cy} ${coneX1.toFixed(1)},${coneY1.toFixed(1)} ${coneX2.toFixed(1)},${coneY2.toFixed(1)}`}
              fill={mode === 'standard' ? '#10b981' : '#38bdf8'}
              opacity={mode === 'standard' ? 0.25 : 0.22}
            />
          )}

          {/* Central diffracted ray */}
          <line
            x1={cx}
            y1={cy}
            x2={detX}
            y2={detY}
            stroke={!powerOn ? '#475569' : mode === 'standard' ? '#10b981' : '#38bdf8'}
            strokeWidth={powerOn && isOnPeak ? 3 : 1.6}
            strokeDasharray={powerOn ? undefined : '4 4'}
          />

          {/* Moving Detector Box */}
          <g transform={`translate(${detX}, ${detY}) rotate(${-twoThetaDeg})`}>
            <rect
              x="-8"
              y="-13"
              width="30"
              height="26"
              rx="5"
              fill="#0f172a"
              stroke={powerOn && isOnPeak ? '#38bdf8' : '#10b981'}
              strokeWidth="2"
            />
            <circle cx="12" cy="0" r="3.5" fill={powerOn && isOnPeak ? '#38bdf8' : '#10b981'} />
          </g>

          {/* Tilted Specimen Holder */}
          <g transform={`translate(${cx}, ${cy}) rotate(${-thetaDeg})`}>
            <rect x="-32" y="-6" width="64" height="12" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
            <rect
              x="-22"
              y="-4"
              width="44"
              height="6"
              rx="1.5"
              fill={mode === 'standard' ? '#10b981' : '#38bdf8'}
            />
          </g>

          {/* Stage Caption */}
          <text x={cx} y={cy + 44} textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
            {mode === 'standard' ? 'Standard Si Reference (>1 μm)' : `${sample.shortName} (${sample.crystalStructure})`}
          </text>
          <text x={cx} y={cy + 62} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {mode === 'standard'
              ? 'Large crystallites → narrow instrumental peak βᵢ'
              : 'Nanocrystallites → broadened diffraction peaks βₘ'}
          </text>
          <text x={cx} y={cy + 80} textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            2θ = {twoThetaDeg.toFixed(2)}°  (θ = {thetaDeg.toFixed(2)}°)
          </text>
        </HighlightGroup>

        {/* RIGHT: Live FWHM Peak-Profile Analyzer */}
        <HighlightGroup partKey="fwhmAnalyzer">
          <rect
            x="640"
            y="72"
            width="248"
            height="312"
            rx="12"
            fill="#0f172a"
            stroke={powerOn && isOnPeak ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text x="764" y="96" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="700">
            FWHM Peak-Width Analyzer
          </text>
          <text x="764" y="114" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {mode === 'standard' ? 'Measuring Instrumental βᵢ' : 'Measuring Sample Peak βₘ'}
          </text>

          {/* Mini Zoomed Peak Profile Screen */}
          <rect
            x={screenX}
            y={screenY}
            width={screenW}
            height={screenH}
            rx="8"
            fill="#070c18"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          {/* Half-maximum dashed guide */}
          {powerOn && isOnPeak && (
            <>
              <line
                x1={screenX + 12}
                y1={fwhmHalfY}
                x2={screenX + screenW - 12}
                y2={fwhmHalfY}
                stroke="#475569"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1={fwhmCenterX - fwhmHalfSpanPx}
                y1={fwhmHalfY}
                x2={fwhmCenterX + fwhmHalfSpanPx}
                y2={fwhmHalfY}
                stroke="#f59e0b"
                strokeWidth="2.4"
              />
              <circle cx={fwhmCenterX - fwhmHalfSpanPx} cy={fwhmHalfY} r="3" fill="#f59e0b" />
              <circle cx={fwhmCenterX + fwhmHalfSpanPx} cy={fwhmHalfY} r="3" fill="#f59e0b" />
              <text
                x={screenX + screenW - 10}
                y={screenY + 15}
                textAnchor="end"
                fill="#fbbf24"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                50% Max (FWHM)
              </text>
            </>
          )}
          <path
            d={curvePath}
            fill="none"
            stroke={!powerOn ? '#475569' : mode === 'standard' ? '#10b981' : '#38bdf8'}
            strokeWidth="2.4"
          />

          {/* Numeric Readout Rows */}
          <rect x="656" y="246" width="216" height="122" rx="8" fill="#070c18" stroke="#1e293b" />
          <text x="670" y="272" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Intensity:
          </text>
          <text x="858" y="272" textAnchor="end" fill="#e2e8f0" fontSize="12" fontFamily="monospace" fontWeight="700">
            {powerOn ? `${relativeIntensity.toFixed(1)} %` : '---'}
          </text>

          <text x="670" y="298" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            {mode === 'standard' ? 'FWHM βᵢ (°):' : 'FWHM βₘ (°):'}
          </text>
          <text
            x="858"
            y="298"
            textAnchor="end"
            fill={!powerOn || !isOnPeak ? '#64748b' : '#fbbf24'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn && fwhmMeasuredDeg !== null ? `${fwhmMeasuredDeg.toFixed(3)}°` : '---'}
          </text>

          <text x="670" y="324" fill="#94a3b8" fontSize="11.5" fontFamily="monospace">
            Peak Status:
          </text>
          <text
            x="858"
            y="324"
            textAnchor="end"
            fill={powerOn && isOnPeak ? '#10b981' : '#94a3b8'}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn ? 'Power OFF' : isOnPeak ? 'Locked on Peak' : 'Scan to Peak'}
          </text>

          <text x="764" y="354" textAnchor="middle" fill="#64748b" fontSize="10.5" fontFamily="monospace">
            D = K λ / (β cos θ)  [β in rad]
          </text>
        </HighlightGroup>
      </svg>
    </div>
  );
};
