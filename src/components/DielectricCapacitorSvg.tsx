import React from 'react';
import {
  DIELECTRIC_MATERIALS,
  DielectricLiveState,
  PLATE_PRESETS,
  DC_SEPARATION_MAX_MM,
  DC_SEPARATION_MIN_MM,
} from '../utils/dielectricCapacitor';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface DielectricCapacitorSvgProps {
  live: DielectricLiveState;
  stagedAirPf: number | null;
  stagedDielectricPf: number | null;
}

export const DielectricCapacitorSvg: React.FC<DielectricCapacitorSvgProps> = ({
  live,
  stagedAirPf,
  stagedDielectricPf,
}) => {
  const isPhone = useIsPhone();
  const mat = DIELECTRIC_MATERIALS[live.materialId];
  const plate = PLATE_PRESETS[live.plateId];

  // Visual plate gap scales linearly with separation d (1.0 mm -> 22 px, 6.0 mm -> 76 px)
  const frac =
    (live.dMm - DC_SEPARATION_MIN_MM) /
    Math.max(0.01, DC_SEPARATION_MAX_MM - DC_SEPARATION_MIN_MM);
  const gapPx = Math.round(22 + frac * 54);
  const leftPlateRightX = 112;
  const rightPlateLeftX = leftPlateRightX + gapPx;
  const plateTopY = 74;
  const plateHeight = 112;

  const mobilePanel = (
    <MobileReadoutPanel
      title="LCR CAPACITANCE METER READOUT"
      status={{
        text: !live.powerOn
          ? 'LCR METER OFF'
          : `${live.slabInserted ? 'C' : 'C₀'} = ${live.measuredCapacitancePf!.toFixed(2)} pF`,
        tone: !live.powerOn ? 'slate' : live.slabInserted ? 'emerald' : 'sky',
      }}
      note={live.statusText}
      items={[
        {
          label: live.slabInserted ? 'Dielectric C (pF)' : 'Air Gap C₀ (pF)',
          value:
            live.powerOn && live.measuredCapacitancePf !== null
              ? `${live.measuredCapacitancePf.toFixed(2)} pF`
              : '—',
          tone: !live.powerOn ? 'slate' : live.slabInserted ? 'emerald' : 'sky',
        },
        {
          label: 'Separation d / 1/d',
          value: `${live.dMm.toFixed(2)} mm · ${live.invDPerM.toFixed(0)} m⁻¹`,
          tone: 'amber',
        },
        {
          label: 'Staged Air C₀',
          value: stagedAirPf !== null ? `${stagedAirPf.toFixed(2)} pF` : 'Pending',
          tone: stagedAirPf !== null ? 'sky' : 'slate',
        },
        {
          label: 'Staged Slab C',
          value: stagedDielectricPf !== null ? `${stagedDielectricPf.toFixed(2)} pF` : 'Pending',
          tone: stagedDielectricPf !== null ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Parallel-Plate Capacitor Bench — Adjustable Plates, Dielectric Slab, Micrometer & LCR Meter"
      testIdPrefix="dc"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Parallel-plate capacitor dielectric constant apparatus with fixed and movable brass plates, dielectric slab insert, micrometer screw gauge, and digital LCR capacitance meter"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="19"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.0"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.35"
        >
          PARALLEL-PLATE CAPACITOR · {mat.shortLabel.toUpperCase()} · d = {live.dMm.toFixed(2)} mm ·{' '}
          {live.powerOn ? 'LCR ON' : 'LCR OFF'}
        </text>

        {/* Left & Center Bench Enclosure: Parallel-Plate Capacitor + Micrometer */}
        <rect
          x="14"
          y="32"
          width="308"
          height="234"
          rx="8"
          fill="#111827"
          stroke={live.powerOn ? '#38bdf8' : '#475569'}
          strokeWidth="1.5"
        />
        <text
          x="168"
          y="48"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="7.6"
          fontFamily="monospace"
          fontWeight="700"
        >
          PARALLEL-PLATE CAPACITOR &amp; MICROMETER BENCH
        </text>

        {/* Insulated Rail Base */}
        <rect x="30" y="206" width="276" height="14" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
        <text x="168" y="216" textAnchor="middle" fill="#94a3b8" fontSize="6.6" fontFamily="monospace">
          INSULATED OPTICAL BENCH RAIL (A = {plate.areaCm2.toFixed(1)} cm², D = {plate.diameterCm.toFixed(1)} cm)
        </text>

        {/* Parallel Plates */}
        <HighlightGroup partKey="parallelPlates">
          {/* Left fixed support stem */}
          <rect x="96" y="186" width="12" height="20" rx="1.5" fill="#334155" stroke="#64748b" strokeWidth="1" />
          {/* Left Fixed Plate */}
          <rect
            x={leftPlateRightX - 14}
            y={plateTopY}
            width="14"
            height={plateHeight}
            rx="2.5"
            fill="#d97706"
            stroke="#fde68a"
            strokeWidth="1.3"
          />
          <text
            x={leftPlateRightX - 24}
            y={plateTopY + 14}
            textAnchor="end"
            fill="#fde68a"
            fontSize="7.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            Plate 1
          </text>
          <text
            x={leftPlateRightX - 24}
            y={plateTopY + 26}
            textAnchor="end"
            fill="#94a3b8"
            fontSize="6.6"
            fontFamily="monospace"
          >
            (Fixed)
          </text>

          {/* Right movable support stem */}
          <rect
            x={rightPlateLeftX + 1}
            y="186"
            width="12"
            height="20"
            rx="1.5"
            fill="#334155"
            stroke="#64748b"
            strokeWidth="1"
          />
          {/* Right Movable Plate */}
          <rect
            x={rightPlateLeftX}
            y={plateTopY}
            width="14"
            height={plateHeight}
            rx="2.5"
            fill="#d97706"
            stroke="#fde68a"
            strokeWidth="1.3"
          />

          {/* Electric field lines across gap when power ON */}
          {live.powerOn && (
            <g opacity={live.slabInserted ? '0.45' : '0.8'}>
              {[90, 114, 138, 162].map((ey) => (
                <line
                  key={ey}
                  x1={leftPlateRightX + 2}
                  y1={ey}
                  x2={rightPlateLeftX - 2}
                  y2={ey}
                  stroke="#38bdf8"
                  strokeWidth="1.1"
                  strokeDasharray="3 2"
                />
              ))}
            </g>
          )}
        </HighlightGroup>

        {/* Dielectric Slab (Inserted between plates or Parked above) */}
        <HighlightGroup partKey="dielectricSlab">
          {live.slabInserted ? (
            <g>
              <rect
                x={leftPlateRightX + 1.5}
                y={plateTopY - 4}
                width={Math.max(8, gapPx - 3)}
                height={plateHeight + 8}
                rx="2"
                fill={mat.slabColor}
                fillOpacity="0.82"
                stroke="#f8fafc"
                strokeWidth="1.2"
              />
              {/* Label badge below plates so it never clips narrow gaps */}
              <rect
                x="32"
                y="228"
                width="272"
                height="26"
                rx="4"
                fill="#052e16"
                stroke="#10b981"
                strokeWidth="1.1"
              />
              <text
                x="168"
                y="244"
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="7.4"
                fontFamily="monospace"
                fontWeight="700"
              >
                SLAB INSERTED: {mat.shortLabel.toUpperCase()} (t = d = {live.dMm.toFixed(2)} mm)
              </text>
            </g>
          ) : (
            <g>
              {/* Slab parked safely on left shelf outside the gap */}
              <rect
                x="26"
                y="112"
                width="48"
                height="58"
                rx="3"
                fill={mat.slabColor}
                fillOpacity="0.35"
                stroke={mat.slabColor}
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <text x="50" y="138" textAnchor="middle" fill="#cbd5e1" fontSize="6.4" fontFamily="monospace" fontWeight="700">
                Slab Out
              </text>
              <text x="50" y="150" textAnchor="middle" fill="#94a3b8" fontSize="6.1" fontFamily="monospace">
                (Air Gap)
              </text>
              <rect
                x="32"
                y="228"
                width="272"
                height="26"
                rx="4"
                fill="#0c192c"
                stroke="#38bdf8"
                strokeWidth="1.1"
              />
              <text
                x="168"
                y="244"
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="7.4"
                fontFamily="monospace"
                fontWeight="700"
              >
                AIR GAP ONLY (K_air ≈ 1.00) · MEASURING C₀
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Plate Separation Dimension Callout d above plates */}
        <g>
          <line x1={leftPlateRightX} y1="64" x2={rightPlateLeftX} y2="64" stroke="#fbbf24" strokeWidth="1.3" />
          <line x1={leftPlateRightX} y1="59" x2={leftPlateRightX} y2="69" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1={rightPlateLeftX} y1="59" x2={rightPlateLeftX} y2="69" stroke="#fbbf24" strokeWidth="1.2" />
          <text
            x={(leftPlateRightX + rightPlateLeftX) / 2}
            y="60"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="7.4"
            fontFamily="monospace"
            fontWeight="700"
          >
            d = {live.dMm.toFixed(2)} mm
          </text>
        </g>

        {/* Micrometer Screw Gauge attached to movable right plate */}
        <HighlightGroup partKey="micrometer">
          {/* Spindle rod */}
          <rect
            x={rightPlateLeftX + 14}
            y="124"
            width={Math.max(12, 232 - (rightPlateLeftX + 14))}
            height="12"
            rx="1.5"
            fill="#94a3b8"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
          {/* Micrometer Sleeve + Thimble */}
          <rect x="232" y="114" width="38" height="32" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.3" />
          <line x1="238" y1="130" x2="266" y2="130" stroke="#fbbf24" strokeWidth="1.1" />
          {[242, 248, 254, 260].map((tx) => (
            <line key={tx} x1={tx} y1="125" x2={tx} y2="135" stroke="#cbd5e1" strokeWidth="0.9" />
          ))}
          <rect x="270" y="109" width="38" height="42" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1.3" />
          {[116, 123, 130, 137, 144].map((ty) => (
            <line key={ty} x1="274" y1={ty} x2="284" y2={ty} stroke="#e2e8f0" strokeWidth="0.9" />
          ))}
          <text x="270" y="166" textAnchor="middle" fill="#fbbf24" fontSize="7.0" fontFamily="monospace" fontWeight="700">
            MICROMETER
          </text>
          <text x="270" y="178" textAnchor="middle" fill="#cbd5e1" fontSize="6.7" fontFamily="monospace">
            {live.dMm.toFixed(2)} mm
          </text>
        </HighlightGroup>

        {/* Shielded Coaxial Connecting Leads to LCR Meter */}
        <polyline
          points={`${leftPlateRightX - 7},${plateTopY} ${leftPlateRightX - 7},54 334,54 334,92`}
          fill="none"
          stroke={live.powerOn ? '#ef4444' : '#475569'}
          strokeWidth="1.6"
        />
        <polyline
          points={`${rightPlateLeftX + 7},${plateTopY + plateHeight} ${rightPlateLeftX + 7},196 334,196 334,164`}
          fill="none"
          stroke={live.powerOn ? '#38bdf8' : '#475569'}
          strokeWidth="1.6"
        />

        {/* Right Box: Digital LCR / Capacitance Meter */}
        <HighlightGroup partKey="lcrMeter">
          <rect
            x="334"
            y="32"
            width="164"
            height="234"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.7"
          />
          <text x="416" y="49" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            DIGITAL LCR METER
          </text>
          <text x="416" y="61" textAnchor="middle" fill="#94a3b8" fontSize="6.6" fontFamily="monospace">
            CAPACITANCE MODE (pF · 1 kHz)
          </text>

          {/* LCD Screen */}
          <rect
            x="346"
            y="72"
            width="140"
            height="76"
            rx="6"
            fill="#020617"
            stroke={live.powerOn ? '#10b981' : '#334155'}
            strokeWidth="1.4"
          />
          <text
            x="416"
            y="90"
            textAnchor="middle"
            fill={live.powerOn ? (live.slabInserted ? '#34d399' : '#7dd3fc') : '#64748b'}
            fontSize="7.4"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? (live.slabInserted ? 'WITH DIELECTRIC (C)' : 'AIR GAP ONLY (C₀)') : 'POWER OFF'}
          </text>
          <text
            x="416"
            y="120"
            textAnchor="middle"
            fill={live.powerOn ? (live.slabInserted ? '#34d399' : '#38bdf8') : '#475569'}
            fontSize="17"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="dc-svg-c"
          >
            {live.powerOn && live.measuredCapacitancePf !== null
              ? `${live.measuredCapacitancePf.toFixed(2)} pF`
              : '—'}
          </text>
          <text x="416" y="138" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">
            {live.powerOn ? `Lead Zero: 0.00 pF · d = ${live.dMm.toFixed(2)} mm` : 'Switch ON to measure'}
          </text>

          {/* Staged Pair Status inside Meter */}
          <rect x="346" y="158" width="140" height="58" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <text x="416" y="172" textAnchor="middle" fill="#fbbf24" fontSize="6.8" fontFamily="monospace" fontWeight="700">
            STAGED AT d = {live.dMm.toFixed(2)} mm
          </text>
          <text x="354" y="190" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Air C₀:
          </text>
          <text
            x="478"
            y="190"
            textAnchor="end"
            fill={stagedAirPf !== null ? '#38bdf8' : '#64748b'}
            fontSize="7.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {stagedAirPf !== null ? `${stagedAirPf.toFixed(2)} pF` : 'Not captured'}
          </text>
          <text x="354" y="206" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Slab C:
          </text>
          <text
            x="478"
            y="206"
            textAnchor="end"
            fill={stagedDielectricPf !== null ? '#34d399' : '#64748b'}
            fontSize="7.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {stagedDielectricPf !== null ? `${stagedDielectricPf.toFixed(2)} pF` : 'Not captured'}
          </text>

          {/* Terminal jacks */}
          <circle cx="386" cy="242" r="7" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
          <text x="386" y="244.5" textAnchor="middle" fill="#fecaca" fontSize="7" fontFamily="monospace" fontWeight="700">
            +
          </text>
          <circle cx="446" cy="242" r="7" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="446" y="244.5" textAnchor="middle" fill="#bae6fd" fontSize="7" fontFamily="monospace" fontWeight="700">
            −
          </text>
          <text x="416" y="259" textAnchor="middle" fill="#64748b" fontSize="6.4" fontFamily="monospace">
            K = C / C₀ · C = Kε₀A/d
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text
              x="651"
              y="40"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="0.5"
            >
              CAPACITANCE BENCH READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : live.slabInserted ? '#052e16' : '#0c192c'}
              stroke={!live.powerOn ? '#f43f5e' : live.slabInserted ? '#10b981' : '#38bdf8'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.slabInserted ? '#34d399' : '#38bdf8'}
              fontSize="10.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'LCR METER POWER OFF'
                : `${live.slabInserted ? 'C (Slab)' : 'C₀ (Air)'} = ${live.measuredCapacitancePf!.toFixed(2)} pF`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace">
              {live.powerOn
                ? `d = ${live.dMm.toFixed(2)} mm · 1/d = ${live.invDPerM.toFixed(1)} m⁻¹`
                : 'Switch LCR Meter ON to read pF'}
            </text>

            {[
              {
                k: 'Dielectric Slab:',
                v: mat.shortLabel,
                c: '#fde68a',
              },
              {
                k: 'Plate Area A:',
                v: `${plate.areaCm2.toFixed(2)} cm²`,
                c: '#cbd5e1',
              },
              {
                k: 'Separation d:',
                v: `${live.dMm.toFixed(2)} mm (${live.invDPerM.toFixed(1)} m⁻¹)`,
                c: '#fbbf24',
              },
              {
                k: 'Staged Air C₀:',
                v: stagedAirPf !== null ? `${stagedAirPf.toFixed(2)} pF` : '—',
                c: stagedAirPf !== null ? '#38bdf8' : '#64748b',
              },
              {
                k: 'Staged Slab C:',
                v: stagedDielectricPf !== null ? `${stagedDielectricPf.toFixed(2)} pF` : '—',
                c: stagedDielectricPf !== null ? '#34d399' : '#64748b',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="9.4" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="766"
                  y="0"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="9.6"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {row.v}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
