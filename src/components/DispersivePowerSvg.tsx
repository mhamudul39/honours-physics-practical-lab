import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ZoomableDiagramFrame } from './ZoomableDiagramFrame';
import {
  PRISM_GLASS_NAME,
  PRISM_TRUE_ANGLE_DEG,
  SPECTRAL_LINES,
  SpectralLineSpec,
} from '../utils/prismOptics';

interface DispersivePowerSvgProps {
  lampOn: boolean;
  selectedLine: SpectralLineSpec;
  incidenceDeg: number;
  deviationDeg: number;
  atMinDeviation: boolean;
}

/**
 * Compact 700x380 schematic for Dispersive Power of a Prism showing white light
 * from a mercury/hydrogen lamp splitting into Red, Yellow, Green, Blue, and Violet rays.
 */
export const DispersivePowerSvg: React.FC<DispersivePowerSvgProps> = ({
  lampOn,
  selectedLine,
  incidenceDeg,
  deviationDeg,
  atMinDeviation,
}) => {
  const cx = 310;
  const cy = 172;
  const prismRotDeg = (incidenceDeg - 56) * 0.7;

  // Fan endpoints on right face for the 5 spectral colours (Violet bends most, Red bends least)
  const fanAnglesDeg: Record<string, number> = {
    red: 8,
    yellow: 14,
    green: 20,
    blue: 26,
    violet: 32,
  };

  const activeAngleRad = ((fanAnglesDeg[selectedLine.id] ?? 14) * Math.PI) / 180;
  const telX = cx + 24 + Math.cos(activeAngleRad) * 196;
  const telY = cy + Math.sin(activeAngleRad) * 196;

  return (
    <ZoomableDiagramFrame
      title={`Prism Spectrum Dispersion (${PRISM_GLASS_NAME}, A = ${PRISM_TRUE_ANGLE_DEG}°)`}
      testIdPrefix="disp-diagram"
    >
      <svg
        viewBox="0 0 700 380"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Spectrometer and flint glass prism dispersing white spectral light into red, yellow, green, blue, and violet rays"
        data-testid="disp-circuit-svg"
      >
        <rect width="700" height="380" rx="12" fill="#0b1120" />

        {/* Header */}
        <text x="18" y="28" fill="#f8fafc" fontSize="15.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
          PRISM DISPERSION · ω = (μ_v − μ_r) / (μ_y − 1)
        </text>
        <rect
          x="466"
          y="8"
          width="218"
          height="28"
          rx="7"
          fill={lampOn ? '#052e16' : '#1e293b'}
          stroke={lampOn ? (atMinDeviation ? '#10b981' : '#f59e0b') : '#475569'}
          strokeWidth="1.5"
        />
        <circle cx="482" cy="22" r="4.5" fill={lampOn ? selectedLine.hexColor : '#94a3b8'} />
        <text
          x="494"
          y="27"
          fill={lampOn ? (atMinDeviation ? '#6ee7b7' : '#fde68a') : '#cbd5e1'}
          fontSize="12.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {!lampOn
            ? 'LAMP OFF (0.0°)'
            : atMinDeviation
            ? `D_m LOCKED · ${deviationDeg.toFixed(2)}°`
            : `${selectedLine.labelShort} · δ=${deviationDeg.toFixed(1)}°`}
        </text>

        {/* 1. Mercury/White Lamp + Collimator */}
        <HighlightGroup partKey="spectralLamp"><HighlightGroup partKey="collimator">
          <g data-testid="disp-part-collimator">
            <circle
              cx="42"
              cy={cy}
              r="20"
              fill={lampOn ? '#f8fafc' : '#1e293b'}
              fillOpacity={lampOn ? 0.3 : 1}
              stroke={lampOn ? '#e2e8f0' : '#64748b'}
              strokeWidth="2.2"
            />
            <circle cx="42" cy={cy} r="8" fill={lampOn ? '#ffffff' : '#475569'} />
            <text x="42" y={cy + 36} textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Hg/H₂ Lamp
            </text>

            <rect x="82" y={cy - 18} width="102" height="36" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <ellipse cx="176" cy={cy} rx="5" ry="15" fill="#38bdf8" fillOpacity="0.65" />
            <text x="133" y={cy - 26} textAnchor="middle" fill="#7dd3fc" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Collimator
            </text>

            {/* White incident beam */}
            {lampOn && (
              <>
                <line x1="62" y1={cy} x2={cx - 24} y2={cy} stroke="#f8fafc" strokeWidth="3.2" />
                <line x1={cx - 24} y1={cy} x2="585" y2={cy} stroke="#475569" strokeWidth="1.2" strokeDasharray="5 4" />
                <text x="556" y={cy - 8} fill="#94a3b8" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                  Direct Ray
                </text>
              </>
            )}
          </g>
        </HighlightGroup></HighlightGroup>

        {/* 2. Same 60 deg Dense Flint Glass Prism */}
        <HighlightGroup partKey="flintPrism"><HighlightGroup partKey="prismTable">
          <g data-testid="disp-part-prism">
            <circle cx={cx} cy={cy} r="66" fill="#0f172a" stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />
            <g transform={`translate(${cx} ${cy}) rotate(${prismRotDeg})`}>
              <polygon
                points="0,-46 -44,32 44,32"
                fill="#0284c7"
                fillOpacity="0.28"
                stroke="#7dd3fc"
                strokeWidth="2.6"
              />
              <text x="0" y="-52" textAnchor="middle" fill="#fde68a" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                A = {PRISM_TRUE_ANGLE_DEG}°
              </text>
            </g>
            <text x={cx} y={cy + 84} textAnchor="middle" fill="#cbd5e1" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              {PRISM_GLASS_NAME}
            </text>
          </g>
        </HighlightGroup></HighlightGroup>

        {/* 3. Dispersed Spectral Fan (Red -> Violet) */}
        <HighlightGroup partKey="spectrumFan">
          <g data-testid="disp-part-spectrum">
            {lampOn &&
              SPECTRAL_LINES.map((line) => {
                const rad = ((fanAnglesDeg[line.id] ?? 30) * Math.PI) / 180;
                const isSel = line.id === selectedLine.id;
                const len = isSel ? 186 : 142;
                const x2 = cx + 24 + Math.cos(rad) * len;
                const y2 = cy + Math.sin(rad) * len;
                const faceY = cy + (rad - 0.35) * 18;
                return (
                  <g key={line.id}>
                    {/* Internal split ray */}
                    <line
                      x1={cx - 22}
                      y1={cy}
                      x2={cx + 24}
                      y2={faceY}
                      stroke={line.hexColor}
                      strokeWidth={isSel ? '2.4' : '1.4'}
                      strokeOpacity={isSel ? '0.95' : '0.45'}
                    />
                    {/* Emergent dispersed ray */}
                    <line
                      x1={cx + 24}
                      y1={faceY}
                      x2={x2}
                      y2={y2}
                      stroke={line.hexColor}
                      strokeWidth={isSel ? '3.4' : '1.8'}
                      strokeOpacity={isSel ? '1' : '0.45'}
                    />
                    {!isSel && (
                      <text
                        x={x2 + 6}
                        y={y2 + 4}
                        fill={line.hexColor}
                        fontSize="11"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight="600"
                        opacity={0.78}
                      >
                        {line.id.toUpperCase()}
                      </text>
                    )}
                  </g>
                );
              })}
          </g>
        </HighlightGroup>

        {/* 4. Telescope aligned on selected spectral line */}
        <HighlightGroup partKey="telescope"><HighlightGroup partKey="vernierScale">
          <g data-testid="disp-part-telescope">
            <g transform={`translate(${telX} ${telY}) rotate(${fanAnglesDeg[selectedLine.id] ?? 14})`}>
              <rect x="-12" y="-14" width="68" height="28" rx="5" fill="#1e293b" stroke={selectedLine.hexColor} strokeWidth="2.2" />
              <ellipse cx="-6" cy="0" rx="4" ry="11" fill={selectedLine.hexColor} fillOpacity="0.65" />
            </g>
            <text x="612" y="104" textAnchor="middle" fill="#6ee7b7" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Telescope
            </text>
            <text x="612" y="122" textAnchor="middle" fill={selectedLine.hexColor} fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              {selectedLine.labelShort}
            </text>
          </g>
        </HighlightGroup></HighlightGroup>

        {/* Bottom Status Bar */}
        <rect x="16" y="344" width="668" height="26" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
        <text x="350" y="361" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
          {!lampOn
            ? 'Lamp starts OFF — switch Lamp ON to disperse spectrum & measure Red, Yellow, Violet'
            : atMinDeviation
            ? `Minimum Deviation LOCKED for ${selectedLine.name}: D_m = ${deviationDeg.toFixed(2)}° — Ready to record!`
            : `Rotate prism table (i = ${incidenceDeg.toFixed(1)}°) to find Minimum Deviation for ${selectedLine.name}`}
        </text>
      </svg>
    </ZoomableDiagramFrame>
  );
};
