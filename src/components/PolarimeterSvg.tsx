import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import { HalfShadeFieldState } from '../utils/polarimeter';

interface PolarimeterSvgProps {
  lampOn: boolean;
  isWaterBlank: boolean;
  tubeLengthDm: number;
  concentrationGml: number;
  analyzerDeg: number;
  blankAngleDeg: number | null;
  fieldState: HalfShadeFieldState;
}

export const PolarimeterSvg: React.FC<PolarimeterSvgProps> = ({
  lampOn,
  isWaterBlank,
  tubeLengthDm,
  concentrationGml,
  analyzerDeg,
  blankAngleDeg,
  fieldState,
}) => {
  const isPhone = useIsPhone();

  const renderHalfShadeField = (cx: number, cy: number, r: number) => {
    const leftFill = lampOn
      ? `rgba(250, 204, 21, ${fieldState.leftBrightness.toFixed(2)})`
      : '#020617';
    const rightFill = lampOn
      ? `rgba(250, 204, 21, ${fieldState.rightBrightness.toFixed(2)})`
      : '#020617';

    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={r + 5}
          fill="#0f172a"
          stroke={lampOn && fieldState.matched ? '#34d399' : '#475569'}
          strokeWidth="2.5"
        />
        {/* Left semicircle */}
        <path
          d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} Z`}
          fill={leftFill}
        />
        {/* Right semicircle */}
        <path
          d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} Z`}
          fill={rightFill}
        />
        {/* Half-shade quartz boundary line */}
        <line
          x1={cx}
          y1={cy - r}
          x2={cx}
          y2={cy + r}
          stroke="#1e293b"
          strokeWidth="1.6"
        />
        {!lampOn && (
          <text
            x={cx}
            y={cy + 4}
            textAnchor="middle"
            fill="#64748b"
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
          >
            LAMP OFF
          </text>
        )}
      </g>
    );
  };

  const tubeWidth = tubeLengthDm >= 1.8 ? 140 : 94;
  const tubeX = 278 - tubeWidth / 2;

  const mobilePanel = (
    <div className="rounded-xl border border-slate-800 bg-[#0d1526] p-2.5 flex items-center gap-3">
      <svg viewBox="0 0 150 150" className="w-[100px] h-[100px] shrink-0 block">
        {renderHalfShadeField(75, 75, 62)}
      </svg>
      <div className="flex-1 min-w-0">
        <MobileReadoutPanel
          title="Half-Shade & Analyzer"
          status={{
            text: lampOn ? (fieldState.matched ? 'MATCHED ✓' : 'UNMATCHED') : 'LAMP OFF',
            tone: lampOn ? (fieldState.matched ? 'emerald' : 'amber') : 'rose',
          }}
          items={[
            { label: 'Analyzer θ', value: `${analyzerDeg.toFixed(1)}°`, tone: 'amber' },
            {
              label: 'Sample',
              value: isWaterBlank ? 'Water Blank' : `${concentrationGml.toFixed(2)} g/mL`,
              tone: 'sky',
            },
            { label: 'Tube l', value: `${tubeLengthDm.toFixed(1)} dm`, tone: 'slate' },
            {
              label: 'Blank θ₀',
              value: blankAngleDeg !== null ? `${blankAngleDeg.toFixed(1)}°` : 'Not set',
              tone: 'emerald',
            },
          ]}
          note={lampOn ? fieldState.statusLabel : 'Switch ON Sodium Lamp to view half-shade field.'}
          hintHighlight={lampOn && fieldState.matched}
        />
      </div>
    </div>
  );

  const viewBox = isPhone ? '0 0 540 270' : '0 0 840 290';

  return (
    <ApparatusDiagramFrame
      title="Laurent Half-Shade Polarimeter"
      testIdPrefix="polarimeter"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={viewBox}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Laurent Half-Shade Polarimeter diagram"
      >
        <rect
          x="0"
          y="0"
          width={isPhone ? 540 : 840}
          height={isPhone ? 270 : 290}
          fill="#0b1220"
        />

        {/* Optical bench stand */}
        <rect x="20" y="218" width="500" height="16" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />

        {/* 1. Sodium Lamp */}
        <HighlightGroup partKey="sodiumLamp">
          <rect x="28" y="102" width="58" height="72" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.8" />
          <rect x="44" y="174" width="26" height="44" fill="#334155" />
          <circle
            cx="57"
            cy="138"
            r="17"
            fill={lampOn ? '#facc15' : '#0f172a'}
            stroke={lampOn ? '#fef08a' : '#475569'}
            strokeWidth="2"
          />
          {lampOn && <circle cx="57" cy="138" r="24" fill="#facc15" opacity="0.22" />}
          <text x="57" y="90" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="600">
            Sodium Lamp
          </text>
          <text
            x="57"
            y="200"
            textAnchor="middle"
            fill={lampOn ? '#4ade80' : '#f87171'}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            {lampOn ? 'ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* Polarized Light Beam */}
        {lampOn && (
          <g>
            {/* Unpolarized beam */}
            <line x1="86" y1="138" x2="132" y2="138" stroke="#fde047" strokeWidth="4" opacity="0.82" />
            {/* Plane-polarized beam through sample tube */}
            <line x1="176" y1="138" x2="380" y2="138" stroke="#facc15" strokeWidth="3.2" strokeDasharray="7 3" />
            {/* Beam into analyzer and eyepiece */}
            <line x1="422" y1="138" x2="466" y2="138" stroke="#fef08a" strokeWidth="2.8" opacity={fieldState.matched ? 0.55 : 0.9} />
          </g>
        )}

        {/* 2. Nicol Polarizer & Half-Shade Plate */}
        <HighlightGroup partKey="polarizerHalfShade">
          <rect x="132" y="108" width="44" height="60" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <line x1="138" y1="112" x2="170" y2="164" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="148" y="168" width="12" height="50" fill="#475569" />
          <text x="154" y="88" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="600">
            Half-Shade
          </text>
          <text x="154" y="102" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Polarizer
          </text>
        </HighlightGroup>

        {/* 3. Sample Tube */}
        <HighlightGroup partKey="sampleTube">
          {/* Trough cradle */}
          <rect x="200" y="162" width="156" height="10" rx="3" fill="#334155" />
          <rect x="270" y="172" width="16" height="46" fill="#475569" />
          {/* Glass sample tube */}
          <rect
            x={tubeX}
            y="116"
            width={tubeWidth}
            height="44"
            rx="8"
            fill={isWaterBlank ? '#0ea5e9' : '#f59e0b'}
            fillOpacity={isWaterBlank ? 0.22 : 0.28}
            stroke={isWaterBlank ? '#38bdf8' : '#fbbf24'}
            strokeWidth="2"
          />
          {/* Tube end-caps */}
          <rect x={tubeX - 6} y="114" width="8" height="48" rx="2" fill="#475569" />
          <rect x={tubeX + tubeWidth - 2} y="114" width="8" height="48" rx="2" fill="#475569" />
          {/* Air bubble trap bulge */}
          <ellipse cx="278" cy="112" rx="12" ry="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <text x="278" y="88" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
            Sample Tube (l = {tubeLengthDm.toFixed(1)} dm)
          </text>
          <text x="278" y="142" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace" fontWeight="700">
            {isWaterBlank ? 'Water Blank' : `${concentrationGml.toFixed(2)} g/mL`}
          </text>
        </HighlightGroup>

        {/* 4. Rotatable Analyzer & Circular Vernier Scale */}
        <HighlightGroup partKey="analyzerVernier">
          <circle cx="400" cy="138" r="32" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.2" />
          <circle cx="400" cy="138" r="22" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          {/* Rotating vernier pointer */}
          <g transform={`rotate(${analyzerDeg} 400 138)`}>
            <line x1="400" y1="138" x2="400" y2="108" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="400" cy="138" r="3.5" fill="#fbbf24" />
          </g>
          <rect x="394" y="170" width="12" height="48" fill="#475569" />
          <text x="400" y="88" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="600">
            Analyzer Scale
          </text>
          <text x="400" y="252" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="700">
            θ_read = {analyzerDeg.toFixed(1)}°
          </text>
        </HighlightGroup>

        {/* 5. Observing Eyepiece Telescope */}
        <HighlightGroup partKey="eyepieceTelescope">
          <rect x="462" y="122" width="52" height="32" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.8" />
          <rect x="510" y="116" width="12" height="44" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.4" />
          <rect x="480" y="154" width="12" height="64" fill="#475569" />
          <text x="490" y="106" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">
            Eyepiece
          </text>
        </HighlightGroup>

        {/* Desktop-only integrated Half-Shade Eyepiece View */}
        {!isPhone && (
          <g>
            <rect
              x="556"
              y="16"
              width="266"
              height="258"
              rx="10"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <text
              x="689"
              y="38"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              HALF-SHADE EYEPIECE VIEW
            </text>
            {renderHalfShadeField(689, 118, 62)}

            <g fontFamily="monospace" fontSize="12">
              <text x="576" y="206" fill="#94a3b8">Analyzer θ:</text>
              <text x="802" y="206" textAnchor="end" fill="#fbbf24" fontWeight="700">
                {analyzerDeg.toFixed(1)}°
              </text>

              <text x="576" y="226" fill="#94a3b8">Water Blank θ₀:</text>
              <text x="802" y="226" textAnchor="end" fill="#34d399">
                {blankAngleDeg !== null ? `${blankAngleDeg.toFixed(1)}°` : 'Not recorded'}
              </text>

              <text
                x="689"
                y="254"
                textAnchor="middle"
                fill={lampOn && fieldState.matched ? '#34d399' : '#cbd5e1'}
                fontSize="11"
                fontWeight="600"
              >
                {lampOn ? fieldState.statusLabel : 'Switch ON Sodium Lamp'}
              </text>
            </g>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
