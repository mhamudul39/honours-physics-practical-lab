import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  NEWTON_CENTER_X_CM,
  SODIUM_WAVELENGTH_NM,
  computeDarkRingDiameterCm,
} from '../utils/newtonsRings';

interface NewtonsRingsSvgProps {
  lampOn: boolean;
  /** Physical radius used to draw ring spacing (never printed as text on diagram!) */
  physicalRadiusCm: number;
  /** Microscope carriage position x in cm (4.55 .. 5.45) */
  microscopeXCm: number;
  selectedRing: number;
  capturedLeftCm: number | null;
  capturedRightCm: number | null;
  /** Optional subtitle label (e.g., "Lens A" or "Known Lens") — never leaks hidden R or λ */
  lensDisplayLabel: string;
}

export const NewtonsRingsSvg: React.FC<NewtonsRingsSvgProps> = ({
  lampOn,
  physicalRadiusCm,
  microscopeXCm,
  selectedRing,
  capturedLeftCm,
  capturedRightCm,
  lensDisplayLabel,
}) => {
  const isPhone = useIsPhone();

  // Map microscope position (4.55..5.45 cm) to subtle horizontal carriage shift
  const carriageShiftPx = ((microscopeXCm - NEWTON_CENTER_X_CM) / 0.45) * 26;

  // Eyepiece concentric ring scale: 1 cm physical radius -> 260 px inside eyepiece
  const pxPerCm = 250;
  const crosshairOffsetPx = (microscopeXCm - NEWTON_CENTER_X_CM) * pxPerCm;

  const rings = Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const dCm = computeDarkRingDiameterCm(n, physicalRadiusCm, SODIUM_WAVELENGTH_NM);
    return {
      n,
      rPx: (dCm / 2) * pxPerCm,
    };
  });

  const eyepieceRadius = 74;
  const isCenterSpot = Math.abs(microscopeXCm - NEWTON_CENTER_X_CM) < 0.015;
  const sideLabel = isCenterSpot
    ? 'Center Spot'
    : microscopeXCm < NEWTON_CENTER_X_CM
    ? 'Left Side'
    : 'Right Side';
  const ringCaptionText = isCenterSpot
    ? 'Dark n = 0 (Center)'
    : `Dark n = ${selectedRing} (${microscopeXCm < NEWTON_CENTER_X_CM ? 'Left' : 'Right'})`;

  const renderEyepiece = (cx: number, cy: number, r: number) => (
    <g>
      <defs>
        <clipPath id="nr-eyepiece-clip">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <radialGradient id="nr-sodium-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
          <stop offset="75%" stopColor="#eab308" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#a16207" stopOpacity="0.78" />
        </radialGradient>
      </defs>

      <circle
        cx={cx}
        cy={cy}
        r={r + 5}
        fill="#0f172a"
        stroke="#475569"
        strokeWidth="2.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={lampOn ? 'url(#nr-sodium-glow)' : '#020617'}
      />

      {lampOn ? (
        <g clipPath="url(#nr-eyepiece-clip)">
          {/* Central dark spot (phase change pi on reflection at glass plate) */}
          <circle cx={cx} cy={cy} r={6} fill="#1c1917" opacity="0.92" />
          {rings.map((ring) => (
            <circle
              key={ring.n}
              cx={cx}
              cy={cy}
              r={ring.rPx}
              fill="none"
              stroke={ring.n === selectedRing ? '#0c0a09' : '#292524'}
              strokeWidth={ring.n === selectedRing ? 3.4 : Math.max(1.6, 2.8 - ring.n * 0.1)}
              opacity={ring.n === selectedRing ? 0.96 : 0.84}
            />
          ))}

          {/* Moving vertical crosswire tangent + horizontal reference crosswire */}
          <line
            x1={cx - r}
            y1={cy}
            x2={cx + r}
            y2={cy}
            stroke="#38bdf8"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          <line
            x1={cx + crosshairOffsetPx}
            y1={cy - r}
            x2={cx + crosshairOffsetPx}
            y2={cy + r}
            stroke="#f43f5e"
            strokeWidth="1.8"
          />
          <circle
            cx={cx + crosshairOffsetPx}
            cy={cy}
            r={3.5}
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.4"
          />
        </g>
      ) : (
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

  const mobilePanel = (
    <div className="rounded-xl border border-slate-800 bg-[#0d1526] p-2.5 flex items-center gap-3">
      <svg viewBox="0 0 176 176" className="w-[104px] h-[104px] shrink-0 block">
        {renderEyepiece(88, 88, 76)}
      </svg>
      <div className="flex-1 min-w-0">
        <MobileReadoutPanel
          title="Eyepiece & Vernier"
          status={{
            text: lampOn ? (isCenterSpot ? 'Center n = 0' : `Ring n = ${selectedRing}`) : 'LAMP OFF',
            tone: lampOn ? 'amber' : 'rose',
          }}
          items={[
            { label: 'Vernier x', value: `${microscopeXCm.toFixed(3)} cm`, tone: 'amber' },
            { label: 'Spot / Side', value: isCenterSpot ? 'Dark n = 0 (Center)' : sideLabel, tone: 'sky' },
            {
              label: 'Left x_L',
              value: capturedLeftCm !== null ? `${capturedLeftCm.toFixed(3)} cm` : '—',
              tone: 'emerald',
            },
            {
              label: 'Right x_R',
              value: capturedRightCm !== null ? `${capturedRightCm.toFixed(3)} cm` : '—',
              tone: 'emerald',
            },
          ]}
        />
      </div>
    </div>
  );

  const viewBox = isPhone ? '0 0 520 320' : '0 0 820 340';

  return (
    <ApparatusDiagramFrame
      title="Newton's Rings Optical Setup"
      testIdPrefix="newtons-rings"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={viewBox}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Newton's Rings apparatus diagram"
      >
        {/* Background */}
        <rect
          x="0"
          y="0"
          width={isPhone ? 520 : 820}
          height={isPhone ? 320 : 340}
          fill="#0b1220"
        />

        {/* Optical bench base */}
        <rect x="24" y="274" width="472" height="16" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        <line x1="24" y1="290" x2="496" y2="290" stroke="#334155" strokeWidth="2" />

        {/* 1. Sodium Lamp Housing */}
        <HighlightGroup partKey="sodiumLamp">
          <rect x="38" y="138" width="66" height="82" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.8" />
          <rect x="46" y="220" width="50" height="54" fill="#334155" stroke="#475569" strokeWidth="1.4" />
          <circle
            cx="72"
            cy="178"
            r="19"
            fill={lampOn ? '#facc15' : '#0f172a'}
            stroke={lampOn ? '#fef08a' : '#475569'}
            strokeWidth="2"
          />
          {lampOn && (
            <circle cx="72" cy="178" r="26" fill="#facc15" opacity="0.22" />
          )}
          <text x="71" y="128" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="600">
            Sodium Lamp
          </text>
          <text x="71" y="252" textAnchor="middle" fill={lampOn ? '#4ade80' : '#f87171'} fontSize="11" fontFamily="monospace" fontWeight="700">
            {lampOn ? 'ON' : 'OFF'}
          </text>
        </HighlightGroup>

        {/* 2. Condensing Lens */}
        <HighlightGroup partKey="condensingLens">
          <path
            d="M 164 134 Q 182 178 164 222 Q 146 178 164 134 Z"
            fill="#38bdf8"
            fillOpacity="0.28"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <rect x="160" y="222" width="8" height="52" fill="#475569" />
          <text x="164" y="124" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="600">
            Condensing Lens
          </text>
        </HighlightGroup>

        {/* Light rays when lamp is ON */}
        {lampOn && (
          <g stroke="#fde047" strokeWidth="1.8" opacity="0.88">
            {/* Lamp -> Condensing Lens */}
            <line x1="91" y1="178" x2="156" y2="154" />
            <line x1="91" y1="178" x2="156" y2="178" />
            <line x1="91" y1="178" x2="156" y2="202" />
            {/* Parallel beam -> 45 deg Glass Plate */}
            <line x1="172" y1="154" x2="314" y2="154" />
            <line x1="172" y1="178" x2="338" y2="178" />
            <line x1="172" y1="202" x2="362" y2="202" />
            {/* Reflected downward to Plano-Convex Lens */}
            <line x1="314" y1="154" x2="314" y2="250" />
            <line x1="338" y1="178" x2="338" y2="250" />
            <line x1="362" y1="202" x2="362" y2="250" />
            {/* Reflected upward into Travelling Microscope */}
            <line x1="324" y1="250" x2="324" y2="104" stroke="#fef08a" strokeDasharray="4 3" />
            <line x1="352" y1="250" x2="352" y2="104" stroke="#fef08a" strokeDasharray="4 3" />
          </g>
        )}

        {/* 3. 45° Inclined Glass Plate (Beam Splitter) */}
        <HighlightGroup partKey="glassPlate45">
          <rect
            x="294"
            y="134"
            width="88"
            height="88"
            fill="none"
            stroke="#334155"
            strokeDasharray="4 3"
          />
          <line
            x1="298"
            y1="138"
            x2="378"
            y2="218"
            stroke="#7dd3fc"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.82"
          />
          <text x="434" y="170" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="600">
            45° Glass Plate
          </text>
          <text x="434" y="186" textAnchor="middle" fill="#94a3b8" fontSize="11">
            (Beam Splitter)
          </text>
        </HighlightGroup>

        {/* 4. Plano-Convex Lens on Flat Glass Plate */}
        <HighlightGroup partKey="lensPlateAssembly">
          {/* Optically flat glass base plate */}
          <rect x="282" y="254" width="112" height="14" rx="2" fill="#0ea5e9" fillOpacity="0.28" stroke="#38bdf8" strokeWidth="1.6" />
          {/* Plano-convex lens resting curved face down */}
          <path
            d="M 294 240 L 382 240 Q 338 264 294 240 Z"
            fill="#bae6fd"
            fillOpacity="0.4"
            stroke="#e0f2fe"
            strokeWidth="1.8"
          />
          <text x="338" y="308" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">
            {lensDisplayLabel} on Flat Glass Plate (Air Film)
          </text>
        </HighlightGroup>

        {/* 5. Travelling Microscope */}
        <HighlightGroup partKey="travellingMicroscope">
          <g transform={`translate(${carriageShiftPx}, 0)`}>
            {/* Horizontal carriage track */}
            <rect x="266" y="34" width="144" height="10" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
            {/* Microscope barrel */}
            <rect x="322" y="26" width="32" height="72" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            {/* Eyepiece cap */}
            <rect x="316" y="16" width="44" height="12" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Objective nozzle */}
            <polygon points="326,98 350,98 345,112 331,112" fill="#475569" stroke="#94a3b8" strokeWidth="1.4" />
          </g>
          <text x="206" y="42" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
            Travelling Microscope
          </text>
          <text x="206" y="58" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
            x = {microscopeXCm.toFixed(3)} cm
          </text>
        </HighlightGroup>

        {/* Desktop-only integrated Eyepiece & Vernier Panel */}
        {!isPhone && (
          <g>
            <rect
              x="534"
              y="18"
              width="268"
              height="304"
              rx="10"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <text
              x="668"
              y="40"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              MICROSCOPE EYEPIECE VIEW
            </text>
            {renderEyepiece(668, 134, eyepieceRadius)}

            <g fontFamily="monospace" fontSize="11.5">
              <text x="550" y="238" fill="#94a3b8">Vernier x:</text>
              <text x="786" y="238" textAnchor="end" fill="#fbbf24" fontWeight="700">
                {microscopeXCm.toFixed(3)} cm
              </text>

              <text x="550" y="258" fill="#94a3b8">
                {isCenterSpot ? 'Center Spot:' : 'Target Ring:'}
              </text>
              <text x="786" y="258" textAnchor="end" fill="#e2e8f0" data-testid="nr-eyepiece-ring-caption">
                {ringCaptionText}
              </text>

              <text x="550" y="278" fill="#94a3b8">Left x_L:</text>
              <text x="786" y="278" textAnchor="end" fill="#34d399">
                {capturedLeftCm !== null ? `${capturedLeftCm.toFixed(3)} cm` : 'Not captured'}
              </text>

              <text x="550" y="298" fill="#94a3b8">Right x_R:</text>
              <text x="786" y="298" textAnchor="end" fill="#34d399">
                {capturedRightCm !== null ? `${capturedRightCm.toFixed(3)} cm` : 'Not captured'}
              </text>
            </g>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
