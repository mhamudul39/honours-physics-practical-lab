import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  FlowRegimeStatus,
  LENGTH_LIMITS_CM,
  MIN_COLLECTION_TIME_S,
  RADIUS_LIMITS_MM,
  TEMPERATURE_LIMITS,
  getWaterDensityKgM3,
} from '../utils/poiseuilleViscosity';

interface PoiseuilleViscositySvgProps {
  radiusMm: number;
  lengthCm: number;
  headCm: number;
  temperatureC: number;
  timeS: number;
  volumeMl: number;
  isRunning: boolean;
  flowRegime: FlowRegimeStatus;
}

export const PoiseuilleViscositySvg: React.FC<PoiseuilleViscositySvgProps> = ({
  radiusMm,
  lengthCm,
  headCm,
  temperatureC,
  timeS,
  volumeMl,
  isRunning,
  flowRegime,
}) => {
  const densityKgM3 = getWaterDensityKgM3(temperatureC);

  // Capillary centreline sits strictly above the measuring cylinder rim
  const yCap = 306;
  // Scale: 4.3 px per cm of head height (5 cm -> 21.5 px, 50 cm -> 215 px)
  const pxPerCmHead = 4.3;
  const ySurface = yCap - headCm * pxPerCmHead;
  const yTankTop = Math.max(54, ySurface - 28);
  const yTankBottom = yCap + 22;

  // Capillary tube geometry
  const xTankLeft = 112;
  const xTankRight = 230;
  const xCapStart = xTankRight + 6;
  const lenFrac =
    (lengthCm - LENGTH_LIMITS_CM.min) /
    (LENGTH_LIMITS_CM.max - LENGTH_LIMITS_CM.min);
  const capVisualLen = 175 + lenFrac * 85; // 175..260 px -> xCapEnd = 411..496
  const xCapEnd = xCapStart + capVisualLen;

  const radFrac =
    (radiusMm - RADIUS_LIMITS_MM.min) /
    (RADIUS_LIMITS_MM.max - RADIUS_LIMITS_MM.min);
  const boreHeight = 3.2 + radFrac * 4.4; // 3.2..7.6 px
  const outerHeight = boreHeight + 5;

  // Measuring cylinder sits directly under capillary exit with a clear vertical air gap
  const xCylCenter = xCapEnd + 22;
  const cylW = 54;
  const cylX = xCylCenter - cylW / 2;
  const cylTop = 338;
  const cylBottom = 416;
  const cylInnerH = cylBottom - cylTop - 6;

  // Auto-select cylinder scale so collected volume displays cleanly
  const cylinderCapacityMl =
    volumeMl <= 45 ? 50 : volumeMl <= 95 ? 100 : volumeMl <= 230 ? 250 : 500;
  const fillFraction = Math.min(1, Math.max(0, volumeMl / cylinderCapacityMl));
  const waterFillH = fillFraction * cylInnerH;
  const yCylWater = cylBottom - 2 - waterFillH;

  // Thermometer mercury level inside tank
  const tempFrac =
    (temperatureC - TEMPERATURE_LIMITS.min) /
    (TEMPERATURE_LIMITS.max - TEMPERATURE_LIMITS.min);
  const yThermTop = Math.min(yTankTop + 8, ySurface - 16);
  const yThermBulb = yTankBottom - 16;
  const thermStemH = Math.max(36, yThermBulb - yThermTop - 10);
  const thermFillH = 12 + tempFrac * (thermStemH - 16);

  // Flow visual styling
  const streamColor =
    flowRegime.level === 'turbulent'
      ? '#f87171'
      : flowRegime.level === 'warning'
      ? '#fbbf24'
      : '#38bdf8';

  const regimeBadgeText =
    flowRegime.level === 'turbulent'
      ? 'Turbulent (Invalid)'
      : flowRegime.level === 'warning'
      ? 'Near Laminar Limit'
      : 'Laminar (Steady)';

  const regimeTextColor =
    flowRegime.level === 'turbulent'
      ? '#fca5a5'
      : flowRegime.level === 'warning'
      ? '#fde68a'
      : '#6ee7b7';

  const regimeStrokeColor =
    flowRegime.level === 'turbulent'
      ? '#ef4444'
      : flowRegime.level === 'warning'
      ? '#f59e0b'
      : '#10b981';

  // Stopwatch sweep hand angle (60 s per revolution)
  const handAngleDeg = ((timeS % 60) / 60) * 360;
  const handRad = ((handAngleDeg - 90) * Math.PI) / 180;
  const swCx = 754;
  const swCy = 132;
  const swR = 54;
  const handX = swCx + Math.cos(handRad) * (swR - 12);
  const handY = swCy + Math.sin(handRad) * (swR - 12);

  // Flow rate readout when time > 0
  const currentFlowRate = timeS > 0.05 ? volumeMl / timeS : null;
  const readyToRecord =
    !isRunning &&
    timeS >= MIN_COLLECTION_TIME_S &&
    volumeMl > 0.1 &&
    flowRegime.level !== 'turbulent';

  // Vertical head bracket x-position safely to the right of the tank
  const xBracket = 258;
  const yBracketMid = (ySurface + yCap) / 2;

  const isPhone = useIsPhone();

  const statusNote =
    flowRegime.level === 'turbulent'
      ? 'Reduce head h or radius r for laminar flow'
      : isRunning
      ? 'Collecting water... click Stop when ready'
      : readyToRecord
      ? 'Ready — click Add Reading below'
      : `Collect for at least ${MIN_COLLECTION_TIME_S} s before recording`;

  const mobilePanel = (
    <MobileReadoutPanel
      title="Stopwatch & Flow Readout"
      statusText={`${regimeBadgeText} · Re ≈ ${Math.round(flowRegime.reynoldsNumber)}`}
      statusColor={regimeStrokeColor}
      items={[
        {
          label: 'Volume (V)',
          value: `${volumeMl.toFixed(2)} mL`,
          color: '#38bdf8',
        },
        {
          label: 'Time (t)',
          value: `${timeS.toFixed(1)} s`,
          color: '#fbbf24',
        },
        {
          label: 'Flow Rate (V/t)',
          value: currentFlowRate !== null ? `${currentFlowRate.toFixed(4)} mL/s` : '—',
          color: '#e2e8f0',
        },
        {
          label: 'Pressure Head (h)',
          value: `${headCm} cm`,
          color: '#7dd3fc',
        },
      ]}
      hint={statusNote}
      hintHighlight={readyToRecord}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Poiseuille Capillary Viscosity Apparatus"
      testIdPrefix="poiseuille-diagram"
      mobilePanel={mobilePanel}
    >
    <svg
      viewBox={isPhone ? '8 4 598 436' : '8 4 902 436'}
      className="w-full h-auto block select-none"
      data-testid="poiseuille-apparatus-svg"
      role="img"
      aria-label={`Poiseuille capillary viscosity apparatus: constant-head tank at head h = ${headCm} cm, horizontal glass capillary tube of radius ${radiusMm.toFixed(2)} mm and length ${lengthCm} cm, measuring cylinder with ${volumeMl.toFixed(1)} mL collected in ${timeS.toFixed(1)} s`}
    >
      <defs>
        <pattern id="pv-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="#1e293b"
            strokeWidth="0.7"
          />
        </pattern>
        <linearGradient id="pv-water-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#0369a1" stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id="pv-glass-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Lab Canvas Background */}
      <rect x="0" y="0" width="920" height="450" fill="#0f172a" />
      <rect x="0" y="0" width="596" height="420" fill="url(#pv-grid)" opacity="0.6" />

      {/* Lab Bench Surface */}
      <rect x="14" y="418" width="576" height="10" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1.2" />

      {/* ================================================================= */}
      {/* 1. VERTICAL STAND & HEAD SCALE (partKey="clampScale")             */}
      {/* ================================================================= */}
      <HighlightGroup partKey="clampScale">
        {/* Stand base & vertical metal rod */}
        <rect x="24" y="408" width="92" height="10" rx="2" fill="#334155" stroke="#475569" strokeWidth="1.2" />
        <rect x="44" y="36" width="8" height="372" rx="2" fill="#475569" stroke="#64748b" strokeWidth="1" />

        {/* Vertical cm scale beside stand */}
        <rect x="56" y="72" width="18" height="260" rx="1.5" fill="#0b1120" stroke="#475569" strokeWidth="1" />
        {[0, 10, 20, 30, 40, 50].map((cm) => {
          const yTick = yCap - cm * pxPerCmHead;
          return (
            <g key={cm}>
              <line
                x1="56"
                y1={yTick}
                x2="66"
                y2={yTick}
                stroke={cm === headCm ? '#fbbf24' : '#94a3b8'}
                strokeWidth={cm === headCm ? 1.8 : 1}
              />
              <text
                x="40"
                y={yTick + 3.5}
                textAnchor="end"
                fill={cm === headCm ? '#fbbf24' : '#64748b'}
                fontSize="10.3"
                fontFamily="IBM Plex Mono, monospace"
              >
                {cm}
              </text>
            </g>
          );
        })}
        <text
          x="36"
          y="62"
          textAnchor="end"
          fill="#64748b"
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          cm
        </text>

        {/* Adjustable clamp arm holding the constant-head tank */}
        <rect x="42" y={yTankTop + 26} width="70" height="7" rx="2" fill="#64748b" stroke="#94a3b8" strokeWidth="1" />
        <circle cx="48" cy={yTankTop + 29.5} r="5" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />

        {/* Dashed horizontal reference lines for head h */}
        <line
          x1={xTankRight}
          y1={ySurface}
          x2={xBracket + 12}
          y2={ySurface}
          stroke="#fbbf24"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <line
          x1={xTankRight}
          y1={yCap}
          x2={xBracket + 12}
          y2={yCap}
          stroke="#fbbf24"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Vertical amber head height bracket h */}
        <line
          x1={xBracket}
          y1={ySurface}
          x2={xBracket}
          y2={yCap}
          stroke="#fbbf24"
          strokeWidth="2"
        />
        <polygon
          points={`${xBracket},${ySurface} ${xBracket - 4},${ySurface + 7} ${xBracket + 4},${ySurface + 7}`}
          fill="#fbbf24"
        />
        <polygon
          points={`${xBracket},${yCap} ${xBracket - 4},${yCap - 7} ${xBracket + 4},${yCap - 7}`}
          fill="#fbbf24"
        />

        {/* Clean non-overlapping Head h readout badge */}
        <rect
          x={xBracket + 10}
          y={Math.min(yCap - 42, Math.max(82, yBracketMid - 14))}
          width="96"
          height="26"
          rx="5"
          fill="#0b1120"
          stroke="#fbbf24"
          strokeWidth="1.2"
        />
        <text
          x={xBracket + 58}
          y={Math.min(yCap - 42, Math.max(82, yBracketMid - 14)) + 16.5}
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          h = {headCm} cm
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 2. CONSTANT-HEAD WATER TANK (partKey="constantHeadTank")          */}
      {/* ================================================================= */}
      <HighlightGroup partKey="constantHeadTank">
        {/* Continuous water supply inlet pipe from top */}
        <rect x="134" y="20" width="10" height={Math.max(24, ySurface - 12)} fill="#475569" stroke="#64748b" strokeWidth="1" />
        <line
          x1="139"
          y1="22"
          x2="139"
          y2={ySurface + 4}
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeDasharray="5 4"
        />

        {/* Overflow side spout locking water surface at ySurface */}
        <path
          d={`M ${xTankLeft} ${ySurface + 2} L ${xTankLeft - 24} ${ySurface + 2} L ${xTankLeft - 24} ${ySurface + 34}`}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Overflow drain trickle */}
        <line
          x1={xTankLeft - 24}
          y1={ySurface + 34}
          x2={xTankLeft - 24}
          y2={394}
          stroke="#38bdf8"
          strokeWidth="1.8"
          strokeDasharray="4 4"
          opacity="0.7"
        />
        {/* Small overflow catch tray on stand base */}
        <rect x={xTankLeft - 38} y="392" width="28" height="16" rx="2" fill="#0c4a6e" fillOpacity="0.65" stroke="#64748b" strokeWidth="1.2" />

        {/* Tank water body */}
        <rect
          x={xTankLeft + 2}
          y={ySurface}
          width={xTankRight - xTankLeft - 4}
          height={yTankBottom - ySurface - 2}
          fill="url(#pv-water-grad)"
        />
        {/* Bright free water surface line */}
        <line
          x1={xTankLeft + 2}
          y1={ySurface}
          x2={xTankRight - 2}
          y2={ySurface}
          stroke="#bae6fd"
          strokeWidth="2"
        />

        {/* Tank glass walls */}
        <rect
          x={xTankLeft}
          y={yTankTop}
          width={xTankRight - xTankLeft}
          height={yTankBottom - yTankTop}
          rx="3"
          fill="url(#pv-glass-grad)"
          stroke="#cbd5e1"
          strokeWidth="2"
        />

        {/* Rubber stopper & outlet collar at yCap */}
        <rect
          x={xTankRight - 2}
          y={yCap - 9}
          width="10"
          height="18"
          rx="2"
          fill="#475569"
          stroke="#94a3b8"
          strokeWidth="1.2"
        />

        {/* Tank label pill cleanly below tank */}
        <rect x="104" y="356" width="132" height="22" rx="5" fill="#0b1120" stroke="#334155" strokeWidth="1" />
        <text
          x="170"
          y="370.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          Constant-Head Tank
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 3. LABORATORY THERMOMETER (partKey="thermometer")                 */}
      {/* ================================================================= */}
      <HighlightGroup partKey="thermometer">
        {/* Glass stem inside right side of tank */}
        <rect
          x="202"
          y={yThermTop}
          width="8"
          height={yThermBulb - yThermTop}
          rx="4"
          fill="#0f172a"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        {/* Red alcohol/mercury column */}
        <rect
          x="204.4"
          y={yThermBulb - thermFillH}
          width="3.2"
          height={thermFillH}
          rx="1.5"
          fill="#f87171"
        />
        <circle cx="206" cy={yThermBulb} r="5.5" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />

        {/* Clean top thermometer readout badge */}
        <rect x="164" y="14" width="214" height="26" rx="5" fill="#0b1120" stroke="#334155" strokeWidth="1.1" />
        <text
          x="271"
          y="30.5"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="11.6"
          fontFamily="IBM Plex Mono, monospace"
        >
          Water: {temperatureC}°C · ρ = {densityKgM3.toFixed(1)} kg/m³
        </text>
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 4. HORIZONTAL GLASS CAPILLARY TUBE (partKey="capillaryTube")      */}
      {/* ================================================================= */}
      <HighlightGroup partKey="capillaryTube">
        {/* Horizontal glass wall */}
        <rect
          x={xCapStart}
          y={yCap - outerHeight / 2}
          width={capVisualLen}
          height={outerHeight}
          rx="2"
          fill="#0b1120"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />
        {/* Inner water bore */}
        <rect
          x={xCapStart}
          y={yCap - boreHeight / 2}
          width={capVisualLen}
          height={boreHeight}
          fill={streamColor}
          fillOpacity={isRunning ? 0.9 : 0.55}
        />
        {/* Subtle laminar streamlines inside bore when running */}
        {isRunning && flowRegime.level !== 'turbulent' && (
          <line
            x1={xCapStart + 8}
            y1={yCap}
            x2={xCapEnd - 6}
            y2={yCap}
            stroke="#e0f2fe"
            strokeWidth="1.1"
            strokeDasharray="8 6"
          />
        )}

        {/* Capillary tube support saddle */}
        <rect
          x={xCapStart + capVisualLen * 0.52 - 5}
          y={yCap + outerHeight / 2}
          width="10"
          height={418 - (yCap + outerHeight / 2)}
          fill="#334155"
          stroke="#475569"
          strokeWidth="1"
        />

        {/* Capillary tube dimension label pill (clamped cleanly between tank and cylinder) */}
        {(() => {
          const pillW = 152;
          const idealX = xCapStart + capVisualLen / 2 - pillW / 2;
          const clampedX = Math.max(246, Math.min(cylX - pillW - 10, idealX));
          return (
            <g>
              <rect
                x={clampedX}
                y={356}
                width={pillW}
                height="22"
                rx="5"
                fill="#0b1120"
                stroke="#38bdf8"
                strokeOpacity="0.65"
                strokeWidth="1.1"
              />
              <text
                x={clampedX + pillW / 2}
                y={370.5}
                textAnchor="middle"
                fill="#bae6fd"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                r={radiusMm.toFixed(2)}mm · ℓ={lengthCm}cm
              </text>
            </g>
          );
        })()}
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 5. GRADUATED MEASURING CYLINDER (partKey="measuringCylinder")     */}
      {/* ================================================================= */}
      <HighlightGroup partKey="measuringCylinder">
        {/* Flowing water stream / jet from capillary exit into cylinder */}
        {isRunning && (
          flowRegime.level === 'turbulent' ? (
            <path
              d={`M ${xCapEnd} ${yCap} Q ${xCapEnd + 14} ${yCap - 2} ${xCylCenter - 4} ${yCap + 22} Q ${xCylCenter + 6} ${yCap + 42} ${xCylCenter - 2} ${yCylWater}`}
              fill="none"
              stroke={streamColor}
              strokeWidth="2.6"
              strokeDasharray="6 3"
            />
          ) : (
            <path
              d={`M ${xCapEnd} ${yCap} Q ${xCylCenter - 2} ${yCap + 1} ${xCylCenter} ${yCylWater}`}
              fill="none"
              stroke={streamColor}
              strokeWidth={Math.max(1.8, boreHeight * 0.5)}
              strokeDasharray="6 3"
            />
          )
        )}

        {/* Cylinder water column */}
        {waterFillH > 0.5 && (
          <rect
            x={cylX + 2}
            y={yCylWater}
            width={cylW - 4}
            height={waterFillH}
            fill="url(#pv-water-grad)"
          />
        )}
        {/* Concave water meniscus line */}
        {waterFillH > 1 && (
          <path
            d={`M ${cylX + 2} ${yCylWater - 1} Q ${xCylCenter} ${yCylWater + 2.5} ${cylX + cylW - 2} ${yCylWater - 1}`}
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="1.5"
          />
        )}

        {/* Cylinder glass outline & foot */}
        <path
          d={`M ${cylX - 3} ${cylTop} L ${cylX} ${cylTop + 4} L ${cylX} ${cylBottom} L ${cylX + cylW} ${cylBottom} L ${cylX + cylW} ${cylTop + 4} L ${cylX + cylW + 3} ${cylTop}`}
          fill="url(#pv-glass-grad)"
          stroke="#cbd5e1"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x={cylX - 8} y={cylBottom} width={cylW + 16} height="4" rx="1.5" fill="#94a3b8" />

        {/* Graduation marks on cylinder */}
        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const yMark = cylBottom - 2 - frac * cylInnerH;
          const mlVal = Math.round(frac * cylinderCapacityMl);
          return (
            <g key={frac}>
              <line
                x1={cylX + 2}
                y1={yMark}
                x2={cylX + 12}
                y2={yMark}
                stroke="#cbd5e1"
                strokeWidth="1.1"
              />
              <text
                x={cylX + 15}
                y={yMark + 3}
                fill="#94a3b8"
                fontSize="9.6"
                fontFamily="IBM Plex Mono, monospace"
              >
                {mlVal}
              </text>
            </g>
          );
        })}

        {/* Cylinder volume label cleanly above capillary & cylinder without overlap */}
        {(() => {
          const badgeW = 132;
          const badgeX = Math.min(594 - badgeW, Math.max(368, xCylCenter - badgeW / 2));
          const badgeY = yCap - 48;
          return (
            <g>
              <rect
                x={badgeX}
                y={badgeY}
                width={badgeW}
                height="24"
                rx="5"
                fill="#0b1120"
                stroke="#334155"
                strokeWidth="1"
              />
              <text
                x={badgeX + badgeW / 2}
                y={badgeY + 15.5}
                textAnchor="middle"
                fill="#38bdf8"
                fontSize="11"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                Cylinder: {volumeMl.toFixed(1)} mL
              </text>
            </g>
          );
        })()}
      </HighlightGroup>

      {/* ================================================================= */}
      {/* 6. STOPWATCH & FLOW READOUT PANEL (Desktop only)                  */}
      {/* ================================================================= */}
      {!isPhone && (
      <HighlightGroup partKey="stopwatch">
        <rect
          x="612"
          y="24"
          width="288"
          height="402"
          rx="12"
          fill="#0b1120"
          stroke="#334155"
          strokeWidth="1.5"
        />

        <text
          x="756"
          y="50"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11.6"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          STOPWATCH &amp; FLOW READOUT
        </text>

        {/* Analog Stopwatch Dial */}
        <rect x={swCx - 12} y={swCy - swR - 14} width="24" height="10" rx="3" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
        <circle
          cx={swCx}
          cy={swCy}
          r={swR}
          fill="#0f172a"
          stroke={isRunning ? '#38bdf8' : '#64748b'}
          strokeWidth="2.5"
        />
        {/* 12 dial ticks */}
        {Array.from({ length: 12 }).map((_, idx) => {
          const ang = ((idx * 30 - 90) * Math.PI) / 180;
          const x1 = swCx + Math.cos(ang) * (swR - 8);
          const y1 = swCy + Math.sin(ang) * (swR - 8);
          const x2 = swCx + Math.cos(ang) * (swR - 2);
          const y2 = swCy + Math.sin(ang) * (swR - 2);
          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={idx % 3 === 0 ? '#cbd5e1' : '#475569'}
              strokeWidth={idx % 3 === 0 ? 1.8 : 1}
            />
          );
        })}
        {/* Sweep hand */}
        <line
          x1={swCx}
          y1={swCy}
          x2={handX}
          y2={handY}
          stroke="#f59e0b"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx={swCx} cy={swCy} r="3.5" fill="#fbbf24" />
        {/* Digital elapsed time inside lower dial */}
        <rect x={swCx - 34} y={swCy + 14} width="68" height="20" rx="4" fill="#020617" stroke="#334155" strokeWidth="1" />
        <text
          x={swCx}
          y={swCy + 28}
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="11.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {timeS.toFixed(1)} s
        </text>

        {/* Structured Readout Cards */}
        <g fontFamily="IBM Plex Mono, monospace">
          {/* Volume V */}
          <rect x="630" y="206" width="252" height="36" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="642" y="228" fill="#94a3b8" fontSize="11.6">
            Volume (V):
          </text>
          <text x="870" y="228" textAnchor="end" fill="#38bdf8" fontSize="12.4" fontWeight="700">
            {volumeMl.toFixed(2)} mL
          </text>

          {/* Time t */}
          <rect x="630" y="248" width="252" height="36" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="642" y="270" fill="#94a3b8" fontSize="11.6">
            Time (t):
          </text>
          <text x="870" y="270" textAnchor="end" fill="#fbbf24" fontSize="12.4" fontWeight="700">
            {timeS.toFixed(1)} s
          </text>

          {/* Flow rate Q = V/t */}
          <rect x="630" y="290" width="252" height="36" rx="6" fill="#111827" stroke="#1e293b" strokeWidth="1" />
          <text x="642" y="312" fill="#94a3b8" fontSize="11.6">
            Flow Rate (V/t):
          </text>
          <text x="870" y="312" textAnchor="end" fill="#e2e8f0" fontSize="12.4" fontWeight="700">
            {currentFlowRate !== null ? `${currentFlowRate.toFixed(4)} mL/s` : '—'}
          </text>

          {/* Laminar / Turbulent Flow Regime Status */}
          <rect
            x="630"
            y="334"
            width="252"
            height="42"
            rx="6"
            fill="#111827"
            stroke={regimeStrokeColor}
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <text x="642" y="352" fill="#94a3b8" fontSize="11">
            Flow Regime (Re &lt; 2000):
          </text>
          <text x="642" y="368" fill={regimeTextColor} fontSize="11.6" fontWeight="700">
            {regimeBadgeText} · Re ≈ {Math.round(flowRegime.reynoldsNumber)}
          </text>
        </g>

        {/* Bottom Instruction Status */}
        <text
          x="756"
          y="404"
          textAnchor="middle"
          fill={readyToRecord ? '#6ee7b7' : '#94a3b8'}
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
        >
          {statusNote}
        </text>
      </HighlightGroup>
      )}
    </svg>
    </ApparatusDiagramFrame>
  );
};
