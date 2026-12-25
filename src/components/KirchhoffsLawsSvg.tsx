import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { KirchhoffCircuitState } from '../utils/kirchhoffsLaws';

interface KirchhoffsLawsSvgProps {
  state: KirchhoffCircuitState;
}

/**
 * Generates an SVG horizontal zigzag path for a resistor from (xStart, y) to (xEnd, y).
 */
function horizontalResistorPath(
  xStart: number,
  xEnd: number,
  y: number,
  peaks = 6,
  amp = 10
): string {
  const len = xEnd - xStart;
  const step = len / (peaks * 2);
  let d = `M ${xStart} ${y}`;
  for (let i = 0; i < peaks * 2; i++) {
    const nx = xStart + (i + 0.5) * step;
    const ny = i % 2 === 0 ? y - amp : y + amp;
    d += ` L ${nx.toFixed(1)} ${ny.toFixed(1)}`;
  }
  d += ` L ${xEnd} ${y}`;
  return d;
}

/**
 * Generates an SVG vertical zigzag path for a resistor from (x, yStart) to (x, yEnd).
 */
function verticalResistorPath(
  x: number,
  yStart: number,
  yEnd: number,
  peaks = 6,
  amp = 10
): string {
  const len = yEnd - yStart;
  const step = len / (peaks * 2);
  let d = `M ${x} ${yStart}`;
  for (let i = 0; i < peaks * 2; i++) {
    const ny = yStart + (i + 0.5) * step;
    const nx = i % 2 === 0 ? x - amp : x + amp;
    d += ` L ${nx.toFixed(1)} ${ny.toFixed(1)}`;
  }
  d += ` L ${x} ${yEnd}`;
  return d;
}

export const KirchhoffsLawsSvg: React.FC<KirchhoffsLawsSvgProps> = ({ state }) => {
  const isFlowing = state.keyClosed && state.i1A > 0.001;
  const wireColor = isFlowing ? '#38bdf8' : '#64748b';
  const wireGlow = isFlowing ? '#0ea5e9' : '#334155';

  // Circuit coordinates (viewBox 0 0 920 470)
  const leftX = 128;
  const midX = 460;
  const rightX = 792;
  const topY = 116;
  const botY = 376;

  // Component anchors along top rail
  const a1X = 216;
  const r1Start = 296;
  const r1End = 376;
  const r1Mid = (r1Start + r1End) / 2; // 336

  const a3X = 576;
  const r3Start = 656;
  const r3End = 736;
  const r3Mid = (r3Start + r3End) / 2; // 696

  // Center branch anchors
  const a2Y = 182;
  const r2Start = 244;
  const r2End = 324;
  const r2Mid = (r2Start + r2End) / 2; // 284

  // Bottom switch anchors
  const keyStart = 272;
  const keyEnd = 318;
  const keyMid = (keyStart + keyEnd) / 2; // 295

  return (
    <ApparatusDiagramFrame
      title="Kirchhoff's Laws Two-Loop Circuit"
      testIdPrefix="kirchhoff-diagram"
    >
      <svg
        viewBox="8 8 904 452"
        className="w-full h-auto block"
        role="img"
        aria-label="Two-loop DC circuit diagram for Kirchhoff's Laws with batteries E1 and E2, resistors R1, R2, R3, series ammeters A1, A2, A3, parallel voltmeter drops V1, V2, V3, Junction B, Junction E, and main circuit switch"
        data-testid="kirchhoff-svg"
      >
        <defs>
          <pattern id="kl-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#1e293b"
              strokeWidth="0.6"
              opacity="0.45"
            />
          </pattern>
        </defs>

        {/* Background panel & subtle grid */}
        <rect width="920" height="470" rx="10" fill="#0b1220" />
        <rect x="8" y="8" width="904" height="454" rx="8" fill="url(#kl-grid)" />

        {/* Header Strip */}
        <text
          x="24"
          y="33"
          fill="#e2e8f0"
          fontSize="13.4"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="0.04em"
        >
          TWO-LOOP DC CIRCUIT — KIRCHHOFF&apos;S LAWS (KCL &amp; KVL)
        </text>

        <g transform="translate(744, 16)">
          <rect
            width="152"
            height="26"
            rx="6"
            fill={isFlowing ? '#064e3b' : '#451a03'}
            stroke={isFlowing ? '#10b981' : '#f59e0b'}
            strokeWidth="1.2"
          />
          <circle
            cx="16"
            cy="13"
            r="4"
            fill={isFlowing ? '#34d399' : '#fbbf24'}
          />
          <text
            x="28"
            y="17"
            fill={isFlowing ? '#a7f3d0' : '#fde68a'}
            fontSize="11.6"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            {isFlowing ? 'SWITCH CLOSED' : 'SWITCH OPEN'}
          </text>
        </g>

        {/* ==================== MAIN CIRCUIT WIRES ==================== */}
        <g stroke={wireColor} strokeWidth="2.8" strokeLinecap="round" fill="none">
          {/* Left vertical rail (split for Battery E1: y=216..276) */}
          <line x1={leftX} y1={topY} x2={leftX} y2="216" />
          <line x1={leftX} y1="276" x2={leftX} y2={botY} />

          {/* Top-left horizontal rail (split for A1: 194..238 and R1: 296..376) */}
          <line x1={leftX} y1={topY} x2={a1X - 22} y2={topY} />
          <line x1={a1X + 22} y1={topY} x2={r1Start} y2={topY} />
          <line x1={r1End} y1={topY} x2={midX} y2={topY} />

          {/* Center vertical branch (split for A2: 160..204 and R2: 244..324) */}
          <line x1={midX} y1={topY} x2={midX} y2={a2Y - 22} />
          <line x1={midX} y1={a2Y + 22} x2={midX} y2={r2Start} />
          <line x1={midX} y1={r2End} x2={midX} y2={botY} />

          {/* Top-right horizontal rail (split for A3: 554..598 and R3: 656..736) */}
          <line x1={midX} y1={topY} x2={a3X - 22} y2={topY} />
          <line x1={a3X + 22} y1={topY} x2={r3Start} y2={topY} />
          <line x1={r3End} y1={topY} x2={rightX} y2={topY} />

          {/* Right vertical rail (split for Battery E2: y=216..276) */}
          <line x1={rightX} y1={topY} x2={rightX} y2="216" />
          <line x1={rightX} y1="276" x2={rightX} y2={botY} />

          {/* Bottom horizontal rail (split for Switch K: 272..318) */}
          <line x1={leftX} y1={botY} x2={keyStart} y2={botY} />
          <line x1={keyEnd} y1={botY} x2={rightX} y2={botY} />
        </g>

        {/* Current Direction Arrows (visible clearly when circuit is closed) */}
        <g opacity={isFlowing ? 1 : 0.35}>
          {/* I1 arrow pointing RIGHT into Junction B */}
          <polygon
            points="272,116 260,110 260,122"
            fill="#38bdf8"
          />
          <polygon
            points="418,116 406,110 406,122"
            fill="#38bdf8"
          />
          {/* I2 arrow pointing DOWN from Junction B */}
          <polygon
            points="460,228 454,216 466,216"
            fill="#38bdf8"
          />
          {/* I3 arrow pointing RIGHT from Junction B */}
          <polygon
            points="522,116 510,110 510,122"
            fill="#38bdf8"
          />
          <polygon
            points="634,116 622,110 622,122"
            fill="#38bdf8"
          />
          {/* Return arrows along bottom rail */}
          <polygon
            points="196,376 208,370 208,382"
            fill={wireGlow}
          />
          <polygon
            points="620,376 632,370 632,382"
            fill={wireGlow}
          />
        </g>

        {/* ==================== JUNCTION NODES B & E ==================== */}
        <g>
          {/* Junction B (Top Center) */}
          <circle cx={midX} cy={topY} r="7.5" fill="#f59e0b" stroke="#0b1220" strokeWidth="2" />
          <rect
            x="416"
            y="64"
            width="88"
            height="24"
            rx="5"
            fill="#1e293b"
            stroke="#f59e0b"
            strokeWidth="1.2"
          />
          <text
            x={midX}
            y="80"
            textAnchor="middle"
            fill="#fcd34d"
            fontSize="11.6"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            Junction B
          </text>
          <line
            x1={midX}
            y1="88"
            x2={midX}
            y2="106"
            stroke="#f59e0b"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />

          {/* Junction E (Bottom Center Reference) */}
          <circle cx={midX} cy={botY} r="7.5" fill="#94a3b8" stroke="#0b1220" strokeWidth="2" />
          <text
            x={midX}
            y="412"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="11.6"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            Junction E (0 V ref)
          </text>
        </g>

        {/* ==================== BATTERY E1 (LEFT RAIL) ==================== */}
        <HighlightGroup partKey="batteryE1">
          <g>
            {/* Two-cell battery symbol (+ at top) */}
            <line x1={leftX - 20} y1="222" x2={leftX + 20} y2="222" stroke="#fbbf24" strokeWidth="3.2" />
            <line x1={leftX - 11} y1="236" x2={leftX + 11} y2="236" stroke="#cbd5e1" strokeWidth="5" />
            <line x1={leftX} y1="236" x2={leftX} y2="252" stroke="#64748b" strokeWidth="1.8" strokeDasharray="2 2" />
            <line x1={leftX - 20} y1="252" x2={leftX + 20} y2="252" stroke="#fbbf24" strokeWidth="3.2" />
            <line x1={leftX - 11} y1="266" x2={leftX + 11} y2="266" stroke="#cbd5e1" strokeWidth="5" />
            <line x1={leftX} y1="216" x2={leftX} y2="222" stroke={wireColor} strokeWidth="2.8" />
            <line x1={leftX} y1="266" x2={leftX} y2="276" stroke={wireColor} strokeWidth="2.8" />

            {/* Polarity symbols cleanly outside plates */}
            <text x={leftX - 26} y="226" textAnchor="end" fill="#fbbf24" fontSize="12.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              +
            </text>
            <text x={leftX - 26} y="272" textAnchor="end" fill="#94a3b8" fontSize="12.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              −
            </text>

            {/* Battery E1 Readout Card (left margin, zero wire overlap) */}
            <rect
              x="16"
              y="224"
              width="76"
              height="44"
              rx="6"
              fill="#111827"
              stroke="#f59e0b"
              strokeWidth="1.2"
            />
            <text
              x="54"
              y="241"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              Battery E₁
            </text>
            <text
              x="54"
              y="259"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="13.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-e1"
            >
              {state.e1V.toFixed(1)} V
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== BATTERY E2 (RIGHT RAIL) ==================== */}
        <HighlightGroup partKey="batteryE2">
          <g>
            {/* Two-cell battery symbol (+ at top) */}
            <line x1={rightX - 20} y1="222" x2={rightX + 20} y2="222" stroke="#fbbf24" strokeWidth="3.2" />
            <line x1={rightX - 11} y1="236" x2={rightX + 11} y2="236" stroke="#cbd5e1" strokeWidth="5" />
            <line x1={rightX} y1="236" x2={rightX} y2="252" stroke="#64748b" strokeWidth="1.8" strokeDasharray="2 2" />
            <line x1={rightX - 20} y1="252" x2={rightX + 20} y2="252" stroke="#fbbf24" strokeWidth="3.2" />
            <line x1={rightX - 11} y1="266" x2={rightX + 11} y2="266" stroke="#cbd5e1" strokeWidth="5" />
            <line x1={rightX} y1="216" x2={rightX} y2="222" stroke={wireColor} strokeWidth="2.8" />
            <line x1={rightX} y1="266" x2={rightX} y2="276" stroke={wireColor} strokeWidth="2.8" />

            {/* Polarity symbols cleanly outside plates */}
            <text x={rightX + 26} y="226" textAnchor="start" fill="#fbbf24" fontSize="12.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              +
            </text>
            <text x={rightX + 26} y="272" textAnchor="start" fill="#94a3b8" fontSize="12.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              −
            </text>

            {/* Battery E2 Readout Card (right margin, zero wire overlap) */}
            <rect
              x="828"
              y="224"
              width="76"
              height="44"
              rx="6"
              fill="#111827"
              stroke="#f59e0b"
              strokeWidth="1.2"
            />
            <text
              x="866"
              y="241"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              Battery E₂
            </text>
            <text
              x="866"
              y="259"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="13.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-e2"
            >
              {state.e2V.toFixed(1)} V
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== BRANCH AMMETERS (A1, A2, A3) ==================== */}
        <HighlightGroup partKey="branchAmmeters">
          <g>
            {/* Ammeter A1 (Left branch) */}
            <circle cx={a1X} cy={topY} r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
            <text
              x={a1X}
              y={topY - 2}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="12.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              A₁
            </text>
            <text
              x={a1X}
              y={topY + 12}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              series
            </text>
            {/* Live I1 badge cleanly above A1 */}
            <rect
              x={a1X - 56}
              y="64"
              width="112"
              height="24"
              rx="5"
              fill="#0c1c30"
              stroke="#38bdf8"
              strokeWidth="1.1"
            />
            <text
              x={a1X}
              y="80"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11.6"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-i1"
            >
              I₁ = {state.i1A.toFixed(3)} A
            </text>

            {/* Ammeter A2 (Center shared branch) */}
            <circle cx={midX} cy={a2Y} r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
            <text
              x={midX}
              y={a2Y - 2}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="12.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              A₂
            </text>
            <text
              x={midX}
              y={a2Y + 12}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              series
            </text>
            {/* Live I2 badge cleanly to the right of A2 */}
            <line
              x1={midX + 22}
              y1={a2Y}
              x2="496"
              y2={a2Y}
              stroke="#38bdf8"
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <rect
              x="496"
              y={a2Y - 12}
              width="112"
              height="24"
              rx="5"
              fill="#0c1c30"
              stroke="#38bdf8"
              strokeWidth="1.1"
            />
            <text
              x="552"
              y={a2Y + 4}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11.6"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-i2"
            >
              I₂ = {state.i2A.toFixed(3)} A
            </text>

            {/* Ammeter A3 (Right branch) */}
            <circle cx={a3X} cy={topY} r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
            <text
              x={a3X}
              y={topY - 2}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="12.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              A₃
            </text>
            <text
              x={a3X}
              y={topY + 12}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              series
            </text>
            {/* Live I3 badge cleanly above A3 */}
            <rect
              x={a3X - 56}
              y="64"
              width="112"
              height="24"
              rx="5"
              fill="#0c1c30"
              stroke="#38bdf8"
              strokeWidth="1.1"
            />
            <text
              x={a3X}
              y="80"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11.6"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-i3"
            >
              I₃ = {state.i3A.toFixed(3)} A
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== THREE SELECTABLE RESISTORS (R1, R2, R3) ==================== */}
        <HighlightGroup partKey="resistorNetwork">
          <g>
            {/* Resistor R1 (Left branch) */}
            <path
              d={horizontalResistorPath(r1Start, r1End, topY, 6, 10)}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <text
              x={r1Mid}
              y="82"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-r1"
            >
              R₁ = {state.r1Ohm} Ω
            </text>

            {/* Resistor R2 (Center shared branch) */}
            <path
              d={verticalResistorPath(midX, r2Start, r2End, 6, 10)}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <text
              x={midX - 20}
              y={r2Mid + 4}
              textAnchor="end"
              fill="#fde68a"
              fontSize="12.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-r2"
            >
              R₂ = {state.r2Ohm} Ω
            </text>

            {/* Resistor R3 (Right branch) */}
            <path
              d={horizontalResistorPath(r3Start, r3End, topY, 6, 10)}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <text
              x={r3Mid}
              y="82"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12.4"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-r3"
            >
              R₃ = {state.r3Ohm} Ω
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== PARALLEL VOLTMETER READINGS (V1, V2, V3) ==================== */}
        <HighlightGroup partKey="branchVoltmeter">
          <g>
            {/* V1 parallel leads & badge below R1 */}
            <path
              d={`M ${r1Start} ${topY} L ${r1Start} 162 L ${r1End} 162 L ${r1End} ${topY}`}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.4"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            <circle cx={r1Start} cy={topY} r="3" fill="#34d399" />
            <circle cx={r1End} cy={topY} r="3" fill="#34d399" />
            <rect
              x={r1Mid - 52}
              y="149"
              width="104"
              height="25"
              rx="5"
              fill="#06291e"
              stroke="#10b981"
              strokeWidth="1.2"
            />
            <text
              x={r1Mid}
              y="166"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11.6"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-v1"
            >
              V₁ = {state.vR1V.toFixed(2)} V
            </text>

            {/* V2 parallel leads & badge to the right of R2 */}
            <path
              d={`M ${midX} ${r2Start} L 548 ${r2Start} L 548 ${r2End} L ${midX} ${r2End}`}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.4"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            <circle cx={midX} cy={r2Start} r="3" fill="#34d399" />
            <circle cx={midX} cy={r2End} r="3" fill="#34d399" />
            <rect
              x="496"
              y={r2Mid - 12}
              width="104"
              height="25"
              rx="5"
              fill="#06291e"
              stroke="#10b981"
              strokeWidth="1.2"
            />
            <text
              x="548"
              y={r2Mid + 5}
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11.6"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-v2"
            >
              V₂ = {state.vR2V.toFixed(2)} V
            </text>

            {/* V3 parallel leads & badge below R3 */}
            <path
              d={`M ${r3Start} ${topY} L ${r3Start} 162 L ${r3End} 162 L ${r3End} ${topY}`}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.4"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            <circle cx={r3Start} cy={topY} r="3" fill="#34d399" />
            <circle cx={r3End} cy={topY} r="3" fill="#34d399" />
            <rect
              x={r3Mid - 52}
              y="149"
              width="104"
              height="25"
              rx="5"
              fill="#06291e"
              stroke="#10b981"
              strokeWidth="1.2"
            />
            <text
              x={r3Mid}
              y="166"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11.6"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
              data-testid="kl-svg-v3"
            >
              V₃ = {state.vR3V.toFixed(2)} V
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== LOOP TRAVERSAL INDICATORS ==================== */}
        <g opacity="0.85">
          {/* Loop 1 Clockwise Badge (clear open region inside Loop 1) */}
          <rect
            x="184"
            y="240"
            width="106"
            height="54"
            rx="8"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x="237"
            y="262"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12.4"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            Loop 1 ↻
          </text>
          <text
            x="237"
            y="281"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            E₁ − V₁ − V₂
          </text>

          {/* Loop 2 Clockwise Badge (clear open region inside Loop 2) */}
          <rect
            x="640"
            y="240"
            width="106"
            height="54"
            rx="8"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x="693"
            y="262"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="12.4"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            Loop 2 ↻
          </text>
          <text
            x="693"
            y="281"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            V₂ − V₃ − E₂
          </text>
        </g>

        {/* ==================== MAIN PLUG KEY / SWITCH K ==================== */}
        <HighlightGroup partKey="circuitKey">
          <g>
            {/* Brass terminal posts */}
            <circle cx={keyStart} cy={botY} r="5.5" fill="#fbbf24" stroke="#0b1220" strokeWidth="1.5" />
            <circle cx={keyEnd} cy={botY} r="5.5" fill="#fbbf24" stroke="#0b1220" strokeWidth="1.5" />
            {/* Contact blade */}
            {state.keyClosed ? (
              <line
                x1={keyStart}
                y1={botY}
                x2={keyEnd}
                y2={botY}
                stroke="#34d399"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ) : (
              <line
                x1={keyStart}
                y1={botY}
                x2={keyEnd - 4}
                y2={botY - 22}
                stroke="#f59e0b"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            )}
            <text
              x={keyMid}
              y="412"
              textAnchor="middle"
              fill={state.keyClosed ? '#6ee7b7' : '#fcd34d'}
              fontSize="11.6"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
            >
              Switch K ({state.keyClosed ? 'Closed' : 'Open'})
            </text>
          </g>
        </HighlightGroup>

        {/* Footer Legend Strip */}
        <text
          x="460"
          y="448"
          textAnchor="middle"
          fill="#64748b"
          fontSize="11.6"
          fontFamily="DM Sans, sans-serif"
        >
          Series ammeters A₁, A₂, A₃ measure branch currents · High-resistance voltmeter reads parallel drops V₁, V₂, V₃ across R₁, R₂, R₃
        </text>
      </svg>
    </ApparatusDiagramFrame>
  );
};
