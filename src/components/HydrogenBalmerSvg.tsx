import React from 'react';
import {
  BalmerLiveState,
  GRATINGS,
} from '../utils/hydrogenBalmer';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface HydrogenBalmerSvgProps {
  live: BalmerLiveState;
}

export const HydrogenBalmerSvg: React.FC<HydrogenBalmerSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const grating = GRATINGS[live.gratingId];

  // Spectrometer center at (232, 138); telescope arm pivots by angleDeg
  const cx = 232;
  const cy = 138;
  const rad = (-live.angleDeg * Math.PI) / 180;
  const armLen = 112;
  const tipX = cx + Math.cos(rad) * armLen;
  const tipY = cy + Math.sin(rad) * armLen;

  // Eyepiece circle center at (424, 118), radius = 56
  const eyeCx = 424;
  const eyeCy = 118;
  const eyeR = 54;

  const mobilePanel = (
    <MobileReadoutPanel
      title="GRATING SPECTROMETER READOUT"
      status={{
        text: !live.powerOn
          ? 'H₂ DISCHARGE TUBE OFF'
          : live.alignedLine
            ? `LOCKED: ${live.alignedLine.line.symbol} (${live.alignedLine.line.colorName})`
            : `SWEEPING θ = ${live.angleDeg.toFixed(2)}°`,
        tone: !live.powerOn ? 'slate' : live.alignedLine ? 'emerald' : 'amber',
      }}
      note={
        !live.powerOn
          ? 'Switch ON the Hydrogen Discharge Tube to observe Balmer emission lines in the eyepiece.'
          : live.alignedLine
            ? `${live.alignedLine.line.name} aligned on crosswire. Ready to record.`
            : live.visibleLines.length > 0
              ? `${live.visibleLines[0].line.symbol} visible (${live.visibleLines[0].offsetDeg > 0 ? 'decrease' : 'increase'} θ by ${Math.abs(live.visibleLines[0].offsetDeg).toFixed(2)}° to center).`
              : 'Sweep telescope angle θ until a colored hydrogen line enters the eyepiece.'
      }
      items={[
        {
          label: 'Angle θ',
          value: `${live.angleDeg.toFixed(2)}°`,
          tone: 'amber',
        },
        {
          label: 'sin(θ)',
          value: live.powerOn && live.sinTheta !== null ? live.sinTheta.toFixed(5) : '—',
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'λ = d sinθ / m',
          value:
            live.powerOn && live.measuredWavelengthNm !== null
              ? `${live.measuredWavelengthNm.toFixed(1)} nm`
              : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Grating / Order',
          value: `${grating.linesPerMm}/mm · m=${live.orderM}`,
          tone: 'sky',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Hydrogen Balmer Spectrometer — H₂ Discharge Tube, Collimator, Diffraction Grating, Telescope & Eyepiece"
      testIdPrefix="hb"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Hydrogen Balmer series diffraction grating spectrometer showing hydrogen discharge tube, collimator, transmission grating, rotating telescope with vernier scale, and magnified eyepiece crosswire view"
      >
        <defs>
          <clipPath id="hb-eyepiece-clip">
            <circle cx={eyeCx} cy={eyeCy} r={eyeR - 2} />
          </clipPath>
        </defs>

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
          HYDROGEN BALMER · {grating.shortLabel.toUpperCase()} · ORDER m = {live.orderM} ·{' '}
          {live.powerOn ? 'DISCHARGE ON' : 'DISCHARGE OFF'}
        </text>

        {/* Hydrogen Discharge Tube */}
        <HighlightGroup partKey="tube">
          <rect
            x="16"
            y="84"
            width="44"
            height="108"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#f472b6' : '#475569'}
            strokeWidth="1.8"
          />
          {/* Capillary plasma column */}
          <rect
            x="33"
            y="96"
            width="10"
            height="84"
            rx="4"
            fill={live.powerOn ? '#ec4899' : '#1e293b'}
            stroke={live.powerOn ? '#fbcfe8' : '#475569'}
            strokeWidth="1.2"
          />
          <text x="38" y="74" textAnchor="middle" fill={live.powerOn ? '#f9a8d4' : '#94a3b8'} fontSize="9.2" fontFamily="monospace" fontWeight="700">
            H₂ Tube
          </text>
          <text x="38" y="208" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            {live.powerOn ? '5 kV ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* Collimator & Diffraction Grating */}
        <HighlightGroup partKey="grating">
          {/* Collimator tube */}
          <rect x="74" y="128" width="96" height="20" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <line x1="74" y1="138" x2="232" y2="138" stroke={live.powerOn ? '#f472b6' : '#334155'} strokeWidth={live.powerOn ? 3 : 1.2} strokeDasharray={live.powerOn ? '' : '4 4'} />
          <text x="122" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace" fontWeight="700">
            Collimator
          </text>

          {/* Circular spectrometer table */}
          <circle cx={cx} cy={cy} r="58" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="44" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

          {/* Diffraction Grating Plate */}
          <rect x={cx - 4} y={cy - 26} width="8" height="52" rx="2" fill="#38bdf8" fillOpacity="0.65" stroke="#bae6fd" strokeWidth="1.4" />
          <text x={cx} y={cy + 74} textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            Grating ({grating.linesPerMm}/mm)
          </text>
        </HighlightGroup>

        {/* Diffracted Rays Fan when Power ON */}
        {live.powerOn && (
          <g opacity="0.6">
            <line x1={cx} y1={cy} x2={cx + 95} y2={cy} stroke="#e2e8f0" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1={cx} y1={cy} x2={tipX} y2={tipY} stroke={live.alignedLine ? live.alignedLine.line.colorHex : '#38bdf8'} strokeWidth="2.2" />
          </g>
        )}

        {/* Rotating Telescope & Vernier Arm */}
        <HighlightGroup partKey="telescope">
          <g transform={`translate(${cx}, ${cy}) rotate(${-live.angleDeg})`}>
            <rect x="34" y="-9" width="78" height="18" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.6" />
            <rect x="108" y="-6" width="12" height="12" rx="2" fill="#f59e0b" />
          </g>
          <text x="232" y="232" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            Telescope Vernier: θ = {live.angleDeg.toFixed(2)}°
          </text>
          <text x="232" y="248" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            d = {live.dNm.toFixed(1)} nm · Order m = {live.orderM}
          </text>
        </HighlightGroup>

        {/* Magnified Eyepiece View */}
        <HighlightGroup partKey="eyepiece">
          <circle
            cx={eyeCx}
            cy={eyeCy}
            r={eyeR}
            fill="#020617"
            stroke={live.alignedLine ? '#10b981' : '#64748b'}
            strokeWidth="2.4"
          />
          <g clipPath="url(#hb-eyepiece-clip)">
            {/* Crosswire */}
            <line x1={eyeCx} y1={eyeCy - eyeR} x2={eyeCx} y2={eyeCy + eyeR} stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={eyeCx - eyeR} y1={eyeCy} x2={eyeCx + eyeR} y2={eyeCy} stroke="#334155" strokeWidth="1" />

            {/* Visible Glowing Balmer Spectral Lines */}
            {live.powerOn &&
              live.visibleLines.map((m) => {
                // Map offsetDeg (-2.5..+2.5) to x pixel inside eyepiece
                const lx = eyeCx - (m.offsetDeg / 2.5) * (eyeR - 6);
                return (
                  <g key={m.line.id}>
                    <rect
                      x={lx - 5}
                      y={eyeCy - eyeR}
                      width="10"
                      height={eyeR * 2}
                      fill={m.line.colorHex}
                      fillOpacity="0.24"
                    />
                    <line
                      x1={lx}
                      y1={eyeCy - eyeR}
                      x2={lx}
                      y2={eyeCy + eyeR}
                      stroke={m.line.colorHex}
                      strokeWidth="3.2"
                    />
                  </g>
                );
              })}
          </g>
          <text x={eyeCx} y="54" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            Eyepiece View (±2.5°)
          </text>
          <text
            x={eyeCx}
            y="192"
            textAnchor="middle"
            fill={live.alignedLine ? '#34d399' : '#94a3b8'}
            fontSize="9.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!live.powerOn
              ? 'Dark (Tube OFF)'
              : live.alignedLine
                ? `${live.alignedLine.line.symbol} Aligned`
                : live.visibleLines.length > 0
                  ? `${live.visibleLines[0].line.symbol} Near Crosswire`
                  : 'No Line in View'}
          </text>
          <text x={eyeCx} y="208" textAnchor="middle" fill="#64748b" fontSize="8.3" fontFamily="monospace">
            {live.powerOn && live.measuredWavelengthNm !== null
              ? `λ(θ) = ${live.measuredWavelengthNm.toFixed(1)} nm`
              : 'Switch Tube ON'}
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
              SPECTROMETER LIVE READOUT
            </text>
            <rect
              x="14"
              y="34"
              width="234"
              height="24"
              rx="5"
              fill={live.powerOn ? (live.alignedLine ? '#064e3b' : '#451a03') : '#1e293b'}
              stroke={live.powerOn ? (live.alignedLine ? '#10b981' : '#f59e0b') : '#475569'}
              strokeWidth="1"
            />
            <text
              x="131"
              y="50"
              textAnchor="middle"
              fill={live.powerOn ? (live.alignedLine ? '#6ee7b7' : '#fde68a') : '#cbd5e1'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'H₂ TUBE POWER OFF'
                : live.alignedLine
                  ? `LOCKED: ${live.alignedLine.line.symbol} (n=${live.alignedLine.line.nUpper})`
                  : 'SWEEP TO ALIGN LINE'}
            </text>

            <text x="14" y="84" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Telescope Angle θ</text>
            <text x="248" y="84" textAnchor="end" fill="#fde68a" fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.angleDeg.toFixed(2)}°
            </text>

            <text x="14" y="110" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">sin(θ)</text>
            <text x="248" y="110" textAnchor="end" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.sinTheta !== null ? live.sinTheta.toFixed(5) : '—'}
            </text>

            <text x="14" y="138" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">λ = d sin(θ) / m</text>
            <text x="248" y="138" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.measuredWavelengthNm !== null
                ? `${live.measuredWavelengthNm.toFixed(2)} nm`
                : '—'}
            </text>

            <text x="14" y="166" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Aligned Balmer Line</text>
            <text
              x="248"
              y="166"
              textAnchor="end"
              fill={live.alignedLine ? live.alignedLine.line.colorHex : '#64748b'}
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.alignedLine ? `${live.alignedLine.line.symbol} (${live.alignedLine.line.colorName})` : 'None'}
            </text>

            <line x1="14" y1="186" x2="248" y2="186" stroke="#1e293b" strokeWidth="1" />
            <text x="14" y="210" fill="#94a3b8" fontSize="9" fontFamily="monospace">Grating Spacing d</text>
            <text x="248" y="210" textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
              {live.dNm.toFixed(2)} nm ({grating.linesPerMm}/mm)
            </text>

            <text x="14" y="232" fill="#94a3b8" fontSize="9" fontFamily="monospace">Diffraction Order m</text>
            <text x="248" y="232" textAnchor="end" fill="#38bdf8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              m = {live.orderM}
            </text>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
