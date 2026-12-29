import React from 'react';
import {
  BeerLambertLiveState,
  SOLUTIONS,
} from '../utils/beerLambert';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface BeerLambertSvgProps {
  live: BeerLambertLiveState;
}

function wavelengthToColor(nm: number): string {
  if (nm < 450) return '#8b5cf6';
  if (nm < 495) return '#06b6d4';
  if (nm < 565) return '#22c55e';
  if (nm < 595) return '#eab308';
  if (nm < 625) return '#f97316';
  return '#ef4444';
}

export const BeerLambertSvg: React.FC<BeerLambertSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = SOLUTIONS[live.solutionId];
  const beamColor = wavelengthToColor(live.wavelengthNm);
  const transmittedOpacity =
    live.powerOn && live.transmittanceFrac !== null
      ? Math.max(0.14, Math.min(0.95, live.transmittanceFrac))
      : 0;
  const solutionOpacity =
    live.sampleMode === 'unknown'
      ? 0.55
      : Math.max(0.18, Math.min(0.88, (live.concMm - spec.cMinMm) / Math.max(1e-6, spec.cMaxMm - spec.cMinMm) * 0.7 + 0.18));

  const mobilePanel = (
    <MobileReadoutPanel
      title="UV–VIS SPECTROPHOTOMETER READOUT"
      status={{
        text: !live.powerOn
          ? 'SPECTROPHOTOMETER OFF'
          : `T = ${live.transmittancePct!.toFixed(2)}% · A = ${live.absorbance!.toFixed(4)}`,
        tone: !live.powerOn ? 'slate' : 'emerald',
      }}
      note={
        !live.powerOn
          ? 'Switch ON the spectrophotometer to illuminate the optical cuvette and measure %T and A.'
          : live.sampleMode === 'unknown'
            ? `Unknown ${spec.shortLabel} cuvette loaded (l = ${live.pathLengthCm.toFixed(1)} cm, λ = ${live.wavelengthNm} nm).`
            : `${spec.shortLabel} Standard c = ${live.concMm} mM (l = ${live.pathLengthCm.toFixed(1)} cm, λ = ${live.wavelengthNm} nm).`
      }
      items={[
        {
          label: 'Sample Cuvette',
          value: live.sampleMode === 'unknown' ? 'Unknown (c_x)' : `${live.concMm} mM`,
          tone: live.sampleMode === 'unknown' ? 'amber' : 'sky',
        },
        {
          label: 'Wavelength λ',
          value: `${live.wavelengthNm} nm (l=${live.pathLengthCm.toFixed(1)}cm)`,
          tone: 'sky',
        },
        {
          label: 'Transmittance %T',
          value: live.powerOn && live.transmittancePct !== null ? `${live.transmittancePct.toFixed(2)}%` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Absorbance A',
          value: live.powerOn && live.absorbance !== null ? live.absorbance.toFixed(4) : '—',
          tone: live.powerOn ? 'amber' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="UV–Vis Spectrophotometer — Light Source, Monochromator (λ), Optical Cuvette (l), Detector & Readout"
      testIdPrefix="bl"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Beer-Lambert law UV-Vis spectrophotometer diagram showing light source, wavelength monochromator, solution cuvette, photodiode detector, and digital transmittance and absorbance readout"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Banner */}
        <text
          x="255"
          y="19"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.35"
        >
          BEER–LAMBERT · {spec.shortLabel} · λ = {live.wavelengthNm} nm · l = {live.pathLengthCm.toFixed(1)} cm ·{' '}
          {live.powerOn ? 'POWER ON' : 'POWER OFF'}
        </text>

        {/* Optical Axis Base Rail */}
        <rect x="18" y="182" width="474" height="8" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1" />

        {/* Incident & Monochromatic Beams when Power ON */}
        {live.powerOn && (
          <g>
            {/* White light beam lamp -> monochromator */}
            <rect x="76" y="106" width="46" height="14" fill="#fef08a" fillOpacity="0.65" />
            {/* Monochromatic incident beam I_0 -> cuvette */}
            <rect x="176" y="108" width="60" height="10" fill={beamColor} fillOpacity="0.88" />
            <text x="206" y="98" textAnchor="middle" fill={beamColor} fontSize="10" fontFamily="monospace" fontWeight="700">
              I₀
            </text>
            {/* Attenuated transmitted beam I -> detector */}
            <rect
              x={live.pathLengthCm > 1.5 ? 296 : 278}
              y="108"
              width={live.pathLengthCm > 1.5 ? 64 : 82}
              height="10"
              fill={beamColor}
              fillOpacity={transmittedOpacity}
            />
            <text x="328" y="98" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              I ({live.transmittancePct!.toFixed(1)}%)
            </text>
          </g>
        )}

        {/* Light Source & Monochromator */}
        <HighlightGroup partKey="source">
          {/* Tungsten/Deuterium Lamp */}
          <rect
            x="22"
            y="84"
            width="54"
            height="62"
            rx="8"
            fill="#1e293b"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.8"
          />
          <circle
            cx="49"
            cy="115"
            r="14"
            fill={live.powerOn ? '#f59e0b' : '#334155'}
            stroke={live.powerOn ? '#fef08a' : '#64748b'}
            strokeWidth="1.5"
          />
          <rect x="44" y="146" width="10" height="36" fill="#475569" />
          <text x="49" y="74" textAnchor="middle" fill="#e2e8f0" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            Lamp
          </text>

          {/* Monochromator Prism / Slit Box */}
          <rect
            x="116"
            y="78"
            width="62"
            height="74"
            rx="7"
            fill="#111827"
            stroke={live.powerOn ? beamColor : '#475569'}
            strokeWidth="1.8"
          />
          <polygon points="147,92 128,136 166,136" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
          <rect x="142" y="152" width="10" height="30" fill="#475569" />
          <text x="147" y="68" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace" fontWeight="700">
            Monochromator
          </text>
          <text x="147" y="206" textAnchor="middle" fill={beamColor} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            λ = {live.wavelengthNm} nm
          </text>
        </HighlightGroup>

        {/* Optical Cuvette & Holder */}
        <HighlightGroup partKey="cuvette">
          <rect
            x="234"
            y="68"
            width={live.pathLengthCm > 1.5 ? 62 : 44}
            height="86"
            rx="4"
            fill="#0f172a"
            stroke={live.sampleMode === 'unknown' ? '#f59e0b' : '#7dd3fc'}
            strokeWidth="2"
          />
          {/* Solution inside cuvette */}
          <rect
            x="237"
            y="84"
            width={live.pathLengthCm > 1.5 ? 56 : 38}
            height="67"
            rx="2"
            fill={spec.color}
            fillOpacity={solutionOpacity}
          />
          {/* Path length dimension arrow */}
          <line
            x1="234"
            y1="164"
            x2={live.pathLengthCm > 1.5 ? 296 : 278}
            y2="164"
            stroke="#fbbf24"
            strokeWidth="1.4"
          />
          <text
            x={live.pathLengthCm > 1.5 ? 265 : 256}
            y="58"
            textAnchor="middle"
            fill={live.sampleMode === 'unknown' ? '#fde68a' : '#e2e8f0'}
            fontSize="9.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.sampleMode === 'unknown' ? 'Unknown (c_x)' : `Cuvette (${live.concMm}mM)`}
          </text>
          <text
            x={live.pathLengthCm > 1.5 ? 265 : 256}
            y="177"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="8.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            l = {live.pathLengthCm.toFixed(1)} cm
          </text>
        </HighlightGroup>

        {/* Photodiode Detector */}
        <HighlightGroup partKey="detector">
          <rect
            x="360"
            y="84"
            width="48"
            height="62"
            rx="7"
            fill="#1e293b"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="1.8"
          />
          <rect x="364" y="98" width="8" height="34" rx="2" fill={live.powerOn ? '#10b981' : '#334155'} />
          <rect x="379" y="146" width="10" height="36" fill="#475569" />
          <text x="384" y="74" textAnchor="middle" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            Detector
          </text>
        </HighlightGroup>

        {/* Digital Readout Display */}
        <HighlightGroup partKey="readout">
          <rect
            x="234"
            y="206"
            width="256"
            height="58"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="1.8"
          />
          <line x1="408" y1="115" x2="438" y2="115" stroke="#64748b" strokeWidth="1.8" />
          <line x1="438" y1="115" x2="438" y2="206" stroke="#64748b" strokeWidth="1.8" />

          <text x="298" y="223" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            TRANSMITTANCE %T
          </text>
          <text
            x="298"
            y="249"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#64748b'}
            fontSize="15"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn && live.transmittancePct !== null
              ? `${live.transmittancePct.toFixed(2)}%`
              : '— — %'}
          </text>

          <line x1="364" y1="214" x2="364" y2="256" stroke="#334155" strokeWidth="1" />

          <text x="427" y="223" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            ABSORBANCE A
          </text>
          <text
            x="427"
            y="249"
            textAnchor="middle"
            fill={live.powerOn ? '#fbbf24' : '#64748b'}
            fontSize="15"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn && live.absorbance !== null ? live.absorbance.toFixed(4) : '— — —'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g transform="translate(524, 16)">
            <rect
              x="0"
              y="0"
              width="262"
              height="252"
              rx="10"
              fill="#0f172a"
              stroke="#1e293b"
              strokeWidth="1.5"
            />
            <text x="14" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="700">
              SPECTROPHOTOMETER READOUT
            </text>
            <rect
              x="14"
              y="34"
              width="234"
              height="24"
              rx="5"
              fill={live.powerOn ? '#064e3b' : '#1e293b'}
              stroke={live.powerOn ? '#10b981' : '#475569'}
              strokeWidth="1"
            />
            <text
              x="131"
              y="50"
              textAnchor="middle"
              fill={live.powerOn ? '#6ee7b7' : '#cbd5e1'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.powerOn ? 'UV–VIS LAMP & DETECTOR ON' : 'INSTRUMENT POWER OFF'}
            </text>

            <text x="14" y="84" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Solution &amp; Mode</text>
            <text x="248" y="84" textAnchor="end" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace" fontWeight="700">
              {spec.shortLabel} · {live.sampleMode === 'unknown' ? 'Unknown' : 'Std'}
            </text>

            <text x="14" y="110" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Concentration c</text>
            <text x="248" y="110" textAnchor="end" fill="#7dd3fc" fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.sampleMode === 'unknown' ? 'Unknown c_x' : `${live.concMm} mM`}
            </text>

            <text x="14" y="138" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Transmittance %T</text>
            <text x="248" y="138" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.transmittancePct !== null
                ? `${live.transmittancePct.toFixed(2)}%`
                : '—'}
            </text>

            <text x="14" y="166" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Absorbance A = −log₁₀(T)</text>
            <text x="248" y="166" textAnchor="end" fill={live.powerOn ? '#fbbf24' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.absorbance !== null ? live.absorbance.toFixed(4) : '—'}
            </text>

            <line x1="14" y1="186" x2="248" y2="186" stroke="#1e293b" strokeWidth="1" />
            <text x="14" y="210" fill="#94a3b8" fontSize="9" fontFamily="monospace">Wavelength λ / Peak λ_max</text>
            <text x="248" y="210" textAnchor="end" fill={beamColor} fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {live.wavelengthNm} nm / {spec.lambdaMaxNm} nm
            </text>

            <text x="14" y="232" fill="#94a3b8" fontSize="9" fontFamily="monospace">Cuvette Path Length l</text>
            <text x="248" y="232" textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {live.pathLengthCm.toFixed(1)} cm
            </text>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
