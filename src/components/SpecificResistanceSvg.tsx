import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  SCREW_GAUGE_LC_MM,
  SCREW_GAUGE_PITCH_MM,
  ScrewGaugeMeasurement,
  SpecificResistanceBridgeState,
  WIRE_MATERIALS,
  clamp,
  formatSci,
} from '../utils/specificResistance';

interface SpecificResistanceSvgProps {
  state: SpecificResistanceBridgeState;
  diameterMeasurement: ScrewGaugeMeasurement | null;
}

/**
 * Computes pointer endpoint for the center-zero galvanometer dial.
 * -30 div -> -148 deg (left), 0 div -> -90 deg (straight up), +30 div -> -32 deg (right).
 */
function galvNeedleTip(
  cx: number,
  cy: number,
  radius: number,
  galvDiv: number
): { x: number; y: number } {
  const frac = clamp(galvDiv / 30, -1, 1);
  const angleDeg = -90 + frac * 58;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/**
 * Generates a realistic coiled resistance wire SVG path between two binding posts
 * with loop count reflecting the active test wire length (40 cm to 120 cm).
 */
function buildTestWireCoilPath(
  xStart: number,
  xEnd: number,
  yMid: number,
  lengthCm: number
): string {
  const coils = Math.max(3, Math.min(7, Math.round(lengthCm / 20) + 1));
  const lead = 16;
  const coilStart = xStart + lead;
  const coilEnd = xEnd - lead;
  const step = (coilEnd - coilStart) / coils;
  const parts: string[] = [`M ${xStart} ${yMid} L ${coilStart} ${yMid}`];
  for (let i = 0; i < coils; i++) {
    const x1 = coilStart + i * step;
    const xMid = x1 + step * 0.5;
    const x2 = x1 + step;
    parts.push(`Q ${x1 + step * 0.25} ${yMid - 18}, ${xMid} ${yMid}`);
    parts.push(`Q ${x1 + step * 0.75} ${yMid + 18}, ${x2} ${yMid}`);
  }
  parts.push(`L ${xEnd} ${yMid}`);
  return parts.join(' ');
}

export const SpecificResistanceSvg: React.FC<SpecificResistanceSvgProps> = ({
  state,
  diameterMeasurement,
}) => {
  const activeSpec = WIRE_MATERIALS[state.materialId];
  const hasDiameter =
    diameterMeasurement !== null &&
    diameterMeasurement.materialId === state.materialId;

  // Bridge wire spans x = 71 (0 cm, End A) to x = 611 (100 cm, End C) => 540 px
  const wireStartX = 71;
  const wireEndX = 611;
  const wireSpan = wireEndX - wireStartX;
  const jockeyX = wireStartX + (clamp(state.jockeyCm, 0, 100) / 100) * wireSpan;
  const compCm = Math.max(0, 100 - state.jockeyCm);

  // Center-zero galvanometer dial center
  const galvCx = 341;
  const galvCy = 196;
  const galvTip = galvNeedleTip(galvCx, galvCy, 30, state.galvanometerDiv);

  const wireMain = state.keyClosed ? '#f59e0b' : '#475569';
  const galvLeadStroke = !state.keyClosed
    ? '#475569'
    : state.isBalanced
    ? '#34d399'
    : '#38bdf8';

  const statusText = !state.keyClosed
    ? 'KEY OPEN (NO CURRENT)'
    : state.isBalanced
    ? 'NULL BALANCED (G = 0)'
    : 'BRIDGE UNBALANCED';
  const statusStroke = !state.keyClosed
    ? '#f59e0b'
    : state.isBalanced
    ? '#10b981'
    : '#38bdf8';
  const statusDot = !state.keyClosed
    ? '#fbbf24'
    : state.isBalanced
    ? '#34d399'
    : '#38bdf8';
  const statusFill = !state.keyClosed
    ? '#fde68a'
    : state.isBalanced
    ? '#a7f3d0'
    : '#bae6fd';

  const testWirePath = buildTestWireCoilPath(148, 284, 105, state.lengthCm);

  // Spindle visual gap scales slightly with measured/nominal wire thickness
  const clampedGapPx = hasDiameter
    ? clamp(4 + diameterMeasurement.meanDiameterMm * 14, 6, 16)
    : 12;

  const isPhone = useIsPhone();

  const mobilePanel = (
    <MobileReadoutPanel
      title="Micrometer Screw Gauge & Status"
      statusText={statusText}
      statusColor={statusStroke}
      items={
        hasDiameter && diameterMeasurement
          ? [
              {
                label: 'Wire Diameter (d)',
                value: `${diameterMeasurement.meanDiameterMm.toFixed(3)} mm`,
                color: '#34d399',
              },
              {
                label: 'PSR / CSR',
                value: `${diameterMeasurement.psrMm.toFixed(1)} mm · ${diameterMeasurement.csrDiv.toFixed(1)} div`,
                color: '#cbd5e1',
              },
              {
                label: 'Area A = πd²/4',
                value: formatSci(diameterMeasurement.areaM2, 'm²'),
                color: '#38bdf8',
              },
              {
                label: 'Screw Gauge LC',
                value: `${SCREW_GAUGE_LC_MM} mm (Pitch ${SCREW_GAUGE_PITCH_MM} mm)`,
                color: '#fde68a',
              },
            ]
          : [
              {
                label: 'Wire Diameter (d)',
                value: 'UNMEASURED',
                color: '#fde68a',
              },
              {
                label: 'Screw Gauge LC',
                value: `${SCREW_GAUGE_LC_MM} mm (Pitch ${SCREW_GAUGE_PITCH_MM} mm)`,
                color: '#cbd5e1',
              },
            ]
      }
      hint={
        hasDiameter
          ? '3 perpendicular wire readings averaged · Balance bridge with jockey'
          : `Measure ${activeSpec.shortLabel} wire diameter d first using the Screw Gauge control`
      }
      hintHighlight={hasDiameter && state.isBalanced}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Specific Resistance Meter Bridge Apparatus"
      testIdPrefix="specific-resistance-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '14 38 646 428' : '14 4 892 462'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Meter bridge and micrometer screw gauge apparatus showing test wire in left gap, resistance box in right gap, center-zero galvanometer, 100 cm bridge wire with sliding jockey, DC cell, plug key, and micrometer screw gauge station"
        data-testid="specific-resistance-svg"
      >
        <defs>
          <linearGradient id="srBenchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#0b1120" />
          </linearGradient>
          <linearGradient id="srCopperStrip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="55%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="srWoodBoard" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c2539" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>
          <linearGradient id="srSteelGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        {/* Lab bench background */}
        <rect width="920" height="476" fill="url(#srBenchGrad)" rx="8" />

        {/* Header title & status pill (Desktop only) */}
        {!isPhone && (
        <>
        <text
          x="24"
          y="26"
          fill="#94a3b8"
          fontSize="11.6"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          METER BRIDGE &amp; MICROMETER SCREW GAUGE
        </text>

        {/* Status pill (top-right, generous width for zero overflow) */}
        <g>
          <rect
            x="676"
            y="10"
            width="220"
            height="24"
            rx="6"
            fill="#0b1120"
            stroke={statusStroke}
            strokeWidth="1.2"
          />
          <circle cx="691" cy="22" r="4" fill={statusDot} />
          <text
            x="702"
            y="25.5"
            fill={statusFill}
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            data-testid="sr-svg-status"
          >
            {statusText}
          </text>
        </g>
        </>
        )}

        {/* ================= METER BRIDGE WOODEN BASEBOARD ================= */}
        <rect
          x="32"
          y="72"
          width="618"
          height="282"
          rx="10"
          fill="url(#srWoodBoard)"
          stroke="#334155"
          strokeWidth="1.5"
        />

        {/* Thick L-shaped & central copper connecting strips */}
        <g fill="url(#srCopperStrip)" stroke="#78350f" strokeWidth="1">
          {/* Left L-strip */}
          <path d="M 64 98 L 156 98 L 156 112 L 78 112 L 78 282 L 64 282 Z" />
          {/* Center straight strip */}
          <rect x="276" y="98" width="130" height="14" rx="2" />
          {/* Right L-strip */}
          <path d="M 526 98 L 618 98 L 618 282 L 604 282 L 604 112 L 526 112 Z" />
        </g>

        {/* ================= BOTTOM BATTERY + KEY EXTERNAL CIRCUIT WIRES ================= */}
        <g
          fill="none"
          stroke={wireMain}
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          {/* End A (0 cm) down to bottom rail and into DC Cell (+) */}
          <path d="M 71 282 L 71 404 L 166 404" />
          {/* DC Cell (−) to Plug Key left terminal */}
          <path d="M 284 404 L 398 404" />
          {/* Plug Key right terminal to End C (100 cm) */}
          <path d="M 508 404 L 611 404 L 611 282" />
        </g>

        {/* Galvanometer connecting leads (center post D down to G, then flexible curve to jockey) */}
        <g
          fill="none"
          stroke={galvLeadStroke}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 341 112 L 341 144" />
          <path
            d={`M 341 232 C 341 250, ${jockeyX} 240, ${jockeyX} 258`}
            strokeDasharray={state.keyClosed ? undefined : '5 4'}
          />
        </g>

        {/* ================= 1. LEFT GAP — TEST WIRE (UNKNOWN R) ================= */}
        <HighlightGroup partKey="testWire">
          <g data-testid="sr-part-test-wire">
            {/* Label cleanly above baseboard */}
            <text
              x="216"
              y="60"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
              data-testid="sr-svg-wire-label"
            >
              {activeSpec.shortLabel} Wire (L = {state.lengthCm} cm)
            </text>

            {/* Binding posts at left gap */}
            <circle cx="148" cy="105" r="6" fill="#fcd34d" stroke="#78350f" strokeWidth="1.4" />
            <circle cx="284" cy="105" r="6" fill="#fcd34d" stroke="#78350f" strokeWidth="1.4" />

            {/* Coiled test wire between gap terminals */}
            <path
              d={testWirePath}
              fill="none"
              stroke={activeSpec.wireHex}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Subtle unknown R tag (NEVER reveals true R or ρ₀) */}
            <rect
              x="170"
              y="128"
              width="92"
              height="19"
              rx="4"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1"
            />
            <text
              x="216"
              y="141"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Unknown R
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 2. RIGHT GAP — RESISTANCE BOX (KNOWN S) ================= */}
        <HighlightGroup partKey="resistanceBox">
          <g data-testid="sr-part-resistance-box">
            {/* Label cleanly above baseboard */}
            <text
              x="466"
              y="60"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
              data-testid="sr-svg-rbox-label"
            >
              Resistance Box (S = {state.knownSOhm} Ω)
            </text>

            {/* Binding posts at right gap */}
            <circle cx="398" cy="105" r="6" fill="#fcd34d" stroke="#78350f" strokeWidth="1.4" />
            <circle cx="534" cy="105" r="6" fill="#fcd34d" stroke="#78350f" strokeWidth="1.4" />

            {/* Leads into resistance box */}
            <line x1="398" y1="105" x2="414" y2="105" stroke="#cbd5e1" strokeWidth="2.5" />
            <line x1="518" y1="105" x2="534" y2="105" stroke="#cbd5e1" strokeWidth="2.5" />

            {/* Ebonite resistance box housing */}
            <rect
              x="414"
              y="84"
              width="104"
              height="44"
              rx="6"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            {/* Brass plug tops */}
            {[429, 453, 477, 501].map((px, idx) => (
              <g key={px}>
                <rect
                  x={px - 5}
                  y="78"
                  width="10"
                  height="7"
                  rx="2"
                  fill={idx === 1 ? '#334155' : '#fbbf24'}
                  stroke="#92400e"
                  strokeWidth="0.9"
                />
              </g>
            ))}
            <rect
              x="424"
              y="96"
              width="84"
              height="22"
              rx="4"
              fill="#0b1120"
              stroke="#1e293b"
            />
            <text
              x="466"
              y="111"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              S = {state.knownSOhm} Ω
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 3. CENTER-ZERO GALVANOMETER ================= */}
        <HighlightGroup partKey="galvanometer">
          <g data-testid="sr-part-galvanometer">
            {/* Center binding post D */}
            <circle cx="341" cy="105" r="6" fill="#fcd34d" stroke="#78350f" strokeWidth="1.4" />
            <text
              x="354"
              y="94"
              fill="#fde68a"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              D
            </text>

            {/* Label placed cleanly in open space to the left of galvanometer */}
            <text
              x="176"
              y="184"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Galvanometer (G)
            </text>
            <text
              x="176"
              y="200"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Center-Zero Null Meter
            </text>

            {/* Galvanometer housing */}
            <rect
              x="275"
              y="144"
              width="132"
              height="88"
              rx="9"
              fill="#0f172a"
              stroke={state.isBalanced ? '#10b981' : '#38bdf8'}
              strokeWidth="1.7"
            />
            {/* Semicircular dial */}
            <path
              d="M 301 198 A 40 40 0 0 1 381 198 Z"
              fill="#0b1120"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {/* Scale ticks (-30, -15, 0, +15, +30) */}
            {[-30, -15, 0, 15, 30].map((div) => {
              const p1 = galvNeedleTip(galvCx, galvCy, 36, div);
              const p2 = galvNeedleTip(galvCx, galvCy, 30, div);
              return (
                <line
                  key={div}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={div === 0 ? '#34d399' : '#94a3b8'}
                  strokeWidth={div === 0 ? '2' : '1.2'}
                />
              );
            })}
            <text x="304" y="195" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              −30
            </text>
            <text
              x="341"
              y="167"
              textAnchor="middle"
              fill="#34d399"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              0
            </text>
            <text
              x="378"
              y="195"
              textAnchor="end"
              fill="#94a3b8"
              fontSize="9.6"
              fontFamily="IBM Plex Mono, monospace"
            >
              +30
            </text>

            {/* Live moving needle */}
            <line
              x1={galvCx}
              y1={galvCy}
              x2={galvTip.x}
              y2={galvTip.y}
              stroke={state.isBalanced ? '#34d399' : '#f43f5e'}
              strokeWidth="2.3"
              strokeLinecap="round"
              data-testid="sr-galv-needle"
            />
            <circle cx={galvCx} cy={galvCy} r="3.6" fill="#e2e8f0" />

            {/* Digital readout inside galvanometer */}
            <rect x="289" y="204" width="104" height="21" rx="4" fill="#0b1120" stroke="#1e293b" />
            <text
              x="341"
              y="218.5"
              textAnchor="middle"
              fill={
                !state.keyClosed
                  ? '#94a3b8'
                  : state.isBalanced
                  ? '#34d399'
                  : '#38bdf8'
              }
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="sr-svg-galv-readout"
            >
              G = {state.galvanometerDiv > 0 ? '+' : ''}
              {state.galvanometerDiv.toFixed(1)} div
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 4. 100 CM BRIDGE WIRE, SCALE & SLIDING JOCKEY ================= */}
        <HighlightGroup partKey="bridgeWire">
          <g data-testid="sr-part-bridge-wire">
            {/* End terminals A (0 cm) and C (100 cm) */}
            <circle cx={wireStartX} cy="276" r="5.5" fill="#fcd34d" stroke="#78350f" strokeWidth="1.2" />
            <circle cx={wireEndX} cy="276" r="5.5" fill="#fcd34d" stroke="#78350f" strokeWidth="1.2" />
            <text
              x={wireStartX + 12}
              y="266"
              fill="#fde68a"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              A (0 cm)
            </text>
            <text
              x={wireEndX - 12}
              y="266"
              textAnchor="end"
              fill="#fde68a"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              C (100 cm)
            </text>

            {/* Left segment (0 to ℓ) and Right segment (ℓ to 100) highlighted on bridge wire */}
            <line
              x1={wireStartX}
              y1="276"
              x2={jockeyX}
              y2="276"
              stroke="#fbbf24"
              strokeWidth="3.4"
            />
            <line
              x1={jockeyX}
              y1="276"
              x2={wireEndX}
              y2="276"
              stroke="#38bdf8"
              strokeWidth="3.4"
            />

            {/* Wooden 100 cm meter ruler below wire */}
            <rect
              x="61"
              y="285"
              width="560"
              height="28"
              rx="4"
              fill="#0b1120"
              stroke="#475569"
              strokeWidth="1.2"
            />
            {Array.from({ length: 21 }, (_, idx) => {
              const cm = idx * 5;
              const tx = wireStartX + (cm / 100) * wireSpan;
              const isMajor = cm % 10 === 0;
              return (
                <g key={cm}>
                  <line
                    x1={tx}
                    y1="285"
                    x2={tx}
                    y2={isMajor ? 295 : 291}
                    stroke={isMajor ? '#cbd5e1' : '#64748b'}
                    strokeWidth={isMajor ? 1.3 : 1}
                  />
                  {isMajor && (
                    <text
                      x={tx}
                      y="308"
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="10.3"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {cm}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Sliding Brass Jockey at jockeyX */}
            <g data-testid="sr-jockey-cursor">
              <rect
                x={jockeyX - 8}
                y="249"
                width="16"
                height="16"
                rx="3"
                fill="#0f172a"
                stroke={state.isBalanced ? '#34d399' : '#fbbf24'}
                strokeWidth="1.7"
              />
              <polygon
                points={`${jockeyX - 6},265 ${jockeyX + 6},265 ${jockeyX},275`}
                fill={state.isBalanced ? '#34d399' : '#fbbf24'}
              />
            </g>

            {/* Fixed non-overlapping span pills below the meter ruler */}
            <rect
              x="92"
              y="321"
              width="196"
              height="24"
              rx="5"
              fill="#0b1120"
              stroke="#d97706"
              strokeWidth="1.1"
            />
            <text
              x="190"
              y="336.5"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              data-testid="sr-svg-length-l"
            >
              Left span ℓ = {state.jockeyCm.toFixed(1)} cm
            </text>

            <rect
              x="394"
              y="321"
              width="196"
              height="24"
              rx="5"
              fill="#0b1120"
              stroke="#0284c7"
              strokeWidth="1.1"
            />
            <text
              x="492"
              y="336.5"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              Right 100−ℓ = {compCm.toFixed(1)} cm
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 5. DC CELL & PLUG KEY K ================= */}
        <HighlightGroup partKey="batteryKey">
          <g data-testid="sr-part-battery-key">
            {/* DC Cell box */}
            <rect
              x="166"
              y="376"
              width="118"
              height="54"
              rx="8"
              fill="#111827"
              stroke="#64748b"
              strokeWidth="1.6"
            />
            {/* Cell plates */}
            <line x1="196" y1="391" x2="196" y2="417" stroke="#ef4444" strokeWidth="2.6" />
            <line x1="208" y1="396" x2="208" y2="412" stroke="#94a3b8" strokeWidth="3.2" />
            <line x1="226" y1="391" x2="226" y2="417" stroke="#ef4444" strokeWidth="2.6" />
            <line x1="238" y1="396" x2="238" y2="412" stroke="#94a3b8" strokeWidth="3.2" />
            <text x="176" y="408" fill="#fca5a5" fontSize="13.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              +
            </text>
            <text x="268" y="408" textAnchor="end" fill="#cbd5e1" fontSize="12.4" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              −
            </text>
            <text
              x="225"
              y="450"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              DC Cell (2.0 V)
            </text>

            {/* One-Way Plug Key K */}
            <rect
              x="398"
              y="386"
              width="110"
              height="34"
              rx="6"
              fill="#1e293b"
              stroke={state.keyClosed ? '#10b981' : '#f59e0b'}
              strokeWidth="1.6"
            />
            <rect x="409" y="393" width="36" height="20" rx="3" fill="url(#srCopperStrip)" />
            <rect x="461" y="393" width="36" height="20" rx="3" fill="url(#srCopperStrip)" />
            <g transform={state.keyClosed ? 'translate(0, 0)' : 'translate(0, -21)'}>
              <rect x="446" y="393" width="14" height="19" rx="2" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1" />
              <rect x="441" y="380" width="24" height="13" rx="3.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.2" />
            </g>
            <text
              x="453"
              y="450"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="600"
            >
              Plug Key K ({state.keyClosed ? 'Closed' : 'Open'})
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 6. MICROMETER SCREW GAUGE BENCH STATION (Desktop only) ================= */}
        {!isPhone && (
        <HighlightGroup partKey="screwGauge">
          <g data-testid="sr-part-screw-gauge">
            <rect
              x="676"
              y="52"
              width="220"
              height="406"
              rx="10"
              fill="#111827"
              stroke={hasDiameter ? '#10b981' : '#64748b'}
              strokeWidth="1.6"
            />

            <text
              x="786"
              y="76"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Micrometer Screw Gauge
            </text>
            <text
              x="786"
              y="93"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Pitch {SCREW_GAUGE_PITCH_MM} mm · LC {SCREW_GAUGE_LC_MM} mm
            </text>

            {/* Stylized Micrometer Screw Gauge illustration */}
            <g transform="translate(692, 118)">
              {/* U / C-Frame */}
              <path
                d="M 18 32 C 18 112, 92 112, 92 32 L 77 32 C 77 92, 33 92, 33 32 Z"
                fill="#1e293b"
                stroke="#94a3b8"
                strokeWidth="1.6"
              />
              {/* Fixed Anvil */}
              <rect x="26" y="23" width="20" height="12" rx="2" fill="url(#srSteelGrad)" />

              {/* Test Wire Cross-Section Clamped Between Anvil & Spindle */}
              <line
                x1={46 + clampedGapPx / 2}
                y1="4"
                x2={46 + clampedGapPx / 2}
                y2="56"
                stroke={activeSpec.wireHex}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <circle
                cx={46 + clampedGapPx / 2}
                cy="29"
                r="4.2"
                fill={activeSpec.wireHex}
                stroke="#fef3c7"
                strokeWidth="1"
              />

              {/* Moving Spindle */}
              <rect
                x={46 + clampedGapPx}
                y="23"
                width={38 - clampedGapPx}
                height="12"
                rx="1.5"
                fill="url(#srSteelGrad)"
              />

              {/* Graduated Pitch Sleeve */}
              <rect
                x="84"
                y="17"
                width="48"
                height="24"
                rx="2"
                fill="#0f172a"
                stroke="#94a3b8"
                strokeWidth="1.3"
              />
              {/* Datum line & pitch ticks */}
              <line x1="86" y1="29" x2="130" y2="29" stroke="#cbd5e1" strokeWidth="1.1" />
              {[92, 100, 108, 116, 124].map((tx, idx) => (
                <line
                  key={tx}
                  x1={tx}
                  y1={idx % 2 === 0 ? 22 : 29}
                  x2={tx}
                  y2={idx % 2 === 0 ? 29 : 35}
                  stroke="#94a3b8"
                  strokeWidth="1.1"
                />
              ))}

              {/* Rotating Thimble (Circular Scale) */}
              <rect
                x="132"
                y="12"
                width="42"
                height="34"
                rx="3"
                fill="#1e293b"
                stroke="#fbbf24"
                strokeWidth="1.4"
              />
              {[18, 24, 29, 34, 40].map((ty) => (
                <line key={ty} x1="133" y1={ty} x2="144" y2={ty} stroke="#fde68a" strokeWidth="1.1" />
              ))}
              {/* Knurled grip lines */}
              {[152, 157, 162, 167].map((kx) => (
                <line key={kx} x1={kx} y1="15" x2={kx} y2="43" stroke="#475569" strokeWidth="1.2" />
              ))}

              {/* Ratchet Stop */}
              <rect
                x="174"
                y="19"
                width="14"
                height="20"
                rx="3"
                fill="#334155"
                stroke="#94a3b8"
                strokeWidth="1.2"
              />

              {/* Small part callouts */}
              <text x="53" y="106" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
                Anvil &amp; Wire
              </text>
              <text x="148" y="64" textAnchor="middle" fill="#fde68a" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
                Thimble (50 div)
              </text>
            </g>

            {/* Live Diameter & Area Readout Box inside Screw Gauge card */}
            <rect
              x="690"
              y="260"
              width="192"
              height="182"
              rx="8"
              fill="#0b1120"
              stroke={hasDiameter ? '#10b981' : '#334155'}
              strokeWidth="1.2"
            />

            <text
              x="786"
              y="282"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              WIRE DIAMETER &amp; AREA
            </text>

            {hasDiameter && diameterMeasurement ? (
              <g data-testid="sr-svg-diameter-measured">
                <text
                  x="786"
                  y="310"
                  textAnchor="middle"
                  fill="#34d399"
                  fontSize="16"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  d = {diameterMeasurement.meanDiameterMm.toFixed(3)} mm
                </text>
                <text
                  x="786"
                  y="333"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  PSR {diameterMeasurement.psrMm.toFixed(1)} mm · CSR{' '}
                  {diameterMeasurement.csrDiv.toFixed(1)}
                </text>
                <line x1="706" y1="348" x2="866" y2="348" stroke="#1e293b" strokeWidth="1" />
                <text
                  x="786"
                  y="370"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Cross-Section A = πd² / 4
                </text>
                <text
                  x="786"
                  y="394"
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="12.4"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  {formatSci(diameterMeasurement.areaM2, 'm²')}
                </text>
                <text
                  x="786"
                  y="422"
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="11"
                  fontFamily="DM Sans, sans-serif"
                >
                  3 perpendicular readings averaged
                </text>
              </g>
            ) : (
              <g data-testid="sr-svg-diameter-pending">
                <rect
                  x="714"
                  y="296"
                  width="144"
                  height="24"
                  rx="5"
                  fill="#451a03"
                  stroke="#f59e0b"
                  strokeWidth="1"
                />
                <text
                  x="786"
                  y="311.5"
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  UNMEASURED
                </text>
                <text
                  x="786"
                  y="348"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11.6"
                  fontFamily="DM Sans, sans-serif"
                >
                  Measure {activeSpec.shortLabel} wire
                </text>
                <text
                  x="786"
                  y="366"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11.6"
                  fontFamily="DM Sans, sans-serif"
                >
                  diameter d first using
                </text>
                <text
                  x="786"
                  y="384"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11.6"
                  fontFamily="DM Sans, sans-serif"
                >
                  the Screw Gauge control
                </text>
                <text
                  x="786"
                  y="418"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  A = π d² / 4
                </text>
              </g>
            )}
          </g>
        </HighlightGroup>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
