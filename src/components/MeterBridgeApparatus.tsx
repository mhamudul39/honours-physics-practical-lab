import React, { useRef, useState } from 'react';
import { EXACT_BANGLA_TEXTS } from '../data/labContent';
import {
  WIRE_LENGTH_CM,
  clamp,
  decomposeResistanceBoxPlugs,
  roundTo,
  MAX_GALVO_DEFLECTION,
} from '../utils/meterBridge';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';

interface MeterBridgeApparatusProps {
  knownS: number;
  jockeyL: number;
  onJockeyChange: (nextL: number) => void;
  deflection: number;
  keyClosed: boolean;
  onToggleKey: () => void;
  isBalanced: boolean;
}

const SVG_WIDTH = 1000;
const SVG_HEIGHT = 468;
const WIRE_X_START = 130;
const WIRE_X_END = 870;
const WIRE_SPAN = WIRE_X_END - WIRE_X_START; // 740px => 7.4px per cm
const WIRE_Y = 362;

export const MeterBridgeApparatus: React.FC<MeterBridgeApparatusProps> = ({
  knownS,
  jockeyL,
  onJockeyChange,
  deflection,
  keyClosed,
  onToggleKey,
  isBalanced,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const jockeyX = WIRE_X_START + (clamp(jockeyL, 0.5, 99.5) / WIRE_LENGTH_CM) * WIRE_SPAN;
  const jockeyTopY = WIRE_Y - 66;
  const needleAngleDeg = (deflection / MAX_GALVO_DEFLECTION) * 62;

  // Dynamic smooth wire from galvanometer (-) terminal (542, 190) to jockey top post
  const galvoNegX = 542;
  const galvoNegY = 190;
  const sagX = (galvoNegX + jockeyX) / 2;
  const sagY = Math.max(galvoNegY, jockeyTopY) + 18 + Math.abs(jockeyX - galvoNegX) * 0.08;
  const jockeyLeadPath = `M ${galvoNegX} ${galvoNegY} Q ${sagX} ${Math.min(sagY, 340)} ${jockeyX} ${jockeyTopY}`;

  // Flip jockey label to the left if near the right edge
  const jockeyLabelOnLeft = jockeyL > 84;
  const jockeyLabelX = jockeyLabelOnLeft ? jockeyX - 24 : jockeyX + 24;
  const jockeyLabelAnchor = jockeyLabelOnLeft ? 'end' : 'start';

  // Determine which resistance box plugs are pulled out to represent integer knownS visually
  const plugDecomposition = decomposeResistanceBoxPlugs(knownS);
  const removedPlugs = plugDecomposition.removedMask;

  const clientXToLength = (clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return jockeyL;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return jockeyL;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_WIDTH;
    const rawL = ((svgX - WIRE_X_START) / WIRE_SPAN) * WIRE_LENGTH_CM;
    return roundTo(clamp(rawL, 0.5, 99.5), 1);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    onJockeyChange(clientXToLength(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!isDragging) return;
    e.preventDefault();
    onJockeyChange(clientXToLength(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }
    setIsDragging(false);
  };

  const handleJockeyKeyDown = (e: React.KeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 1 : 0.1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onJockeyChange(roundTo(clamp(jockeyL - step, 0.5, 99.5), 1));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onJockeyChange(roundTo(clamp(jockeyL + step, 0.5, 99.5), 1));
    }
  };

  // Scale tick marks (0 to 100 cm)
  const scaleTicks = [];
  for (let cm = 0; cm <= 100; cm++) {
    const x = WIRE_X_START + (cm / 100) * WIRE_SPAN;
    const isMajor = cm % 10 === 0;
    const isMid = cm % 5 === 0 && !isMajor;
    const tickH = isMajor ? 14 : isMid ? 10 : 5;
    scaleTicks.push(
      <g key={cm}>
        <line
          x1={x}
          y1={374}
          x2={x}
          y2={374 + tickH}
          stroke={isMajor ? '#0f172a' : isMid ? '#334155' : '#64748b'}
          strokeWidth={isMajor ? 1.5 : 0.9}
        />
        {isMajor && (
          <text
            x={x}
            y={403}
            textAnchor="middle"
            fill="#1e293b"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            {cm}
          </text>
        )}
      </g>
    );
  }

  // Galvanometer dial ticks (-30 to +30)
  const galvoTicks = [];
  for (let div = -30; div <= 30; div += 5) {
    const deg = (div / MAX_GALVO_DEFLECTION) * 62;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = div % 10 === 0;
    const rOuter = 54;
    const rInner = isMajor ? 45 : 49;
    const rText = 35;
    const x1 = 500 + rOuter * Math.cos(rad);
    const y1 = 132 + rOuter * Math.sin(rad);
    const x2 = 500 + rInner * Math.cos(rad);
    const y2 = 132 + rInner * Math.sin(rad);
    const tx = 500 + rText * Math.cos(rad);
    const ty = 132 + rText * Math.sin(rad);

    galvoTicks.push(
      <g key={div}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={div === 0 ? '#059669' : '#334155'}
          strokeWidth={div === 0 ? 2 : isMajor ? 1.4 : 0.9}
        />
        {isMajor && (
          <text
            x={tx}
            y={ty + 3}
            textAnchor="middle"
            fill={div === 0 ? '#059669' : '#1e293b'}
            fontSize="9.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight={div === 0 ? '700' : '500'}
          >
            {Math.abs(div)}
          </text>
        )}
      </g>
    );
  }

  return (
    <ApparatusDiagramFrame
      title="Meter Bridge Apparatus"
      testIdPrefix="meter-bridge-diagram"
    >
      <div className="w-full overflow-hidden rounded-lg bg-[#0f172a]">
        <svg
          ref={svgRef}
          viewBox={`0 10 ${SVG_WIDTH} ${SVG_HEIGHT - 14}`}
          className="block w-full h-auto select-none"
          data-testid="meter-bridge-svg"
          role="img"
          aria-label={EXACT_BANGLA_TEXTS.apparatusHeading}
        >
          <defs>
            {/* Subtle lab bench background */}
            <linearGradient id="benchBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#111a2e" />
              <stop offset="100%" stopColor="#0b1222" />
            </linearGradient>

            {/* Teak / mahogany wooden meter bridge board */}
            <linearGradient id="woodBoard" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5a34" />
              <stop offset="50%" stopColor="#6f4423" />
              <stop offset="100%" stopColor="#523018" />
            </linearGradient>

            {/* Subtle wood grain lines */}
            <pattern
              id="woodGrain"
              width="120"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 6 Q 30 3, 60 6 T 120 6"
                fill="none"
                stroke="#3d220e"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <path
                d="M0 16 Q 40 19, 80 15 T 120 16"
                fill="none"
                stroke="#a47148"
                strokeOpacity="0.16"
                strokeWidth="0.9"
              />
            </pattern>

            {/* Polished brass gradient */}
            <linearGradient id="brassStrip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4d57b" />
              <stop offset="45%" stopColor="#d4a038" />
              <stop offset="100%" stopColor="#8f6315" />
            </linearGradient>

            {/* Ivory meter scale ruler */}
            <linearGradient id="rulerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f5eedc" />
              <stop offset="100%" stopColor="#e2d4b7" />
            </linearGradient>

            {/* Galvanometer dial face */}
            <radialGradient id="dialFace" cx="50%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="100%" stopColor="#e8e2d2" />
            </radialGradient>

            {/* Subtle board shadow */}
            <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#020617" floodOpacity="0.55" />
            </filter>

            {/* Resistance box wood */}
            <linearGradient id="resBoxWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6c4022" />
              <stop offset="100%" stopColor="#3d2210" />
            </linearGradient>

            {/* Ebonite dark material */}
            <linearGradient id="ebonite" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="45%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>

          {/* Lab Bench Backdrop */}
          <rect x="0" y="0" width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#benchBg)" />

          {/* Subtle bench measurement grid lines */}
          <g stroke="#1e293b" strokeOpacity="0.45" strokeWidth="1">
            <line x1="0" y1="164" x2={SVG_WIDTH} y2="164" />
            <line x1="0" y1="284" x2={SVG_WIDTH} y2="284" />
            <line x1="0" y1="450" x2={SVG_WIDTH} y2="450" />
          </g>

          {/* === CONNECTING WIRES (back layer so terminals sit neatly on top) === */}

          {/* Black (-) Wire: Battery (-) -> Top Clearance Rail (above label!) -> Plug Key Left */}
          <path
            d="M 206 142 C 206 180, 250 198, 290 198 L 336 198 C 362 198, 368 18, 412 18 L 718 18 C 756 18, 766 56, 766 100"
            fill="none"
            stroke="#64748b"
            strokeWidth="5.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 206 142 C 206 180, 250 198, 290 198 L 336 198 C 362 198, 368 18, 412 18 L 718 18 C 756 18, 766 56, 766 100"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Black (-) Wire: Plug Key Right -> Right Brass Strip (Batt-) */}
          <path
            d="M 836 100 C 886 100, 916 160, 906 252 C 902 286, 888 300, 870 317"
            fill="none"
            stroke="#64748b"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M 836 100 C 886 100, 916 160, 906 252 C 902 286, 888 300, 870 317"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.4"
            strokeLinecap="round"
          />

          {/* Red (+) Wire: Battery (+) -> Left Brass Strip (Batt+) */}
          <path
            d="M 126 142 C 98 198, 98 272, 130 317"
            fill="none"
            stroke="#7f1d1d"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M 126 142 C 98 198, 98 272, 130 317"
            fill="none"
            stroke="#ef4444"
            strokeWidth="3.4"
            strokeLinecap="round"
          />

          {/* Red (+) Wire: Middle Brass Strip (D) -> Galvanometer (+) */}
          <path
            d="M 500 317 C 500 262, 458 240, 458 190"
            fill="none"
            stroke="#7f1d1d"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M 500 317 C 500 262, 458 240, 458 190"
            fill="none"
            stroke="#ef4444"
            strokeWidth="3.4"
            strokeLinecap="round"
          />

          {/* Resistance Box leads to Right Gap brass posts */}
          <path
            d="M 608 256 L 608 286 L 594 317"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 730 256 L 730 286 L 744 317"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* === WOODEN METER BRIDGE BOARD === */}
          <g filter="url(#softShadow)">
            <rect
              x="70"
              y="296"
              width="860"
              height="136"
              rx="8"
              fill="url(#woodBoard)"
              stroke="#3b210e"
              strokeWidth="2"
            />
            <rect
              x="70"
              y="296"
              width="860"
              height="136"
              rx="8"
              fill="url(#woodGrain)"
            />
            {/* Top chamfer highlight */}
            <line x1="76" y1="298" x2="924" y2="298" stroke="#b9875e" strokeOpacity="0.4" strokeWidth="1.5" />
            {/* Front bevel edge */}
            <rect x="70" y="422" width="860" height="10" rx="4" fill="#3a210f" />
          </g>

          {/* === BRASS L-STRIPS & MIDDLE STRIP === */}
          {/* Left L-strip */}
          <path
            d="M 112 306 H 268 V 328 H 146 V 372 H 112 Z"
            fill="url(#brassStrip)"
            stroke="#6e4b10"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Right L-strip */}
          <path
            d="M 888 306 H 732 V 328 H 854 V 372 H 888 Z"
            fill="url(#brassStrip)"
            stroke="#6e4b10"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Center Straight strip */}
          <rect
            x="390"
            y="306"
            width="220"
            height="22"
            rx="3"
            fill="url(#brassStrip)"
            stroke="#6e4b10"
            strokeWidth="1.4"
          />

          {/* === LEFT GAP: UNKNOWN RESISTANCE COIL X === */}
          <HighlightGroup partKey="unknownX">
          <g>
            <path
              d="M 256 317 L 256 280 L 284 280
                 C 288 256, 300 256, 304 280
                 C 308 256, 320 256, 324 280
                 C 328 256, 340 256, 344 280
                 C 348 256, 360 256, 364 280
                 C 368 256, 380 256, 384 280
                 L 406 280 L 406 317"
              fill="none"
              stroke="#d97706"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="312"
              y="228"
              width="38"
              height="24"
              rx="5"
              fill="#1e293b"
              stroke="#d97706"
              strokeWidth="1.2"
            />
            <text
              x="331"
              y="245"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              X
            </text>
          </g>
          </HighlightGroup>

          {/* === RIGHT GAP: RESISTANCE BOX === */}
          <HighlightGroup partKey="resistanceBox">
          <g filter="url(#softShadow)">
            <rect
              x="576"
              y="182"
              width="186"
              height="74"
              rx="6"
              fill="url(#resBoxWood)"
              stroke="#2d1709"
              strokeWidth="1.6"
            />
            {/* Brass top plate */}
            <rect
              x="586"
              y="190"
              width="166"
              height="26"
              rx="3"
              fill="url(#brassStrip)"
              stroke="#6e4b10"
              strokeWidth="1"
            />
            {/* Plug slots showing active resistance selection (pulled-out plugs lift up visibly) */}
            {plugDecomposition.plugValues.map((val, idx) => {
              const px = 602 + idx * 22;
              const isOut = removedPlugs[idx];
              return (
                <g key={`${val}-${idx}`} data-testid={`resbox-plug-${idx}`} data-plug-out={isOut ? 'true' : 'false'}>
                  {/* Socket hole in brass plate */}
                  <circle
                    cx={px}
                    cy={203}
                    r="5.5"
                    fill={isOut ? '#020617' : '#1e1b18'}
                    stroke={isOut ? '#f59e0b' : '#573d14'}
                    strokeWidth={isOut ? '1.8' : '0.9'}
                  />
                  {isOut ? (
                    /* Pulled-out plug lifted above the box with subtle vertical stem cue */
                    <g>
                      <line
                        x1={px}
                        y1={197}
                        x2={px}
                        y2={185}
                        stroke="#fbbf24"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                      <rect
                        x={px - 2.6}
                        y={179}
                        width="5.2"
                        height="7"
                        rx="1"
                        fill="#eab308"
                        stroke="#78350f"
                        strokeWidth="0.7"
                      />
                      <ellipse
                        cx={px}
                        cy={178}
                        rx="6"
                        ry="3.2"
                        fill="#0f172a"
                        stroke="#fbbf24"
                        strokeWidth="1.2"
                      />
                    </g>
                  ) : (
                    /* Inserted plug seated tightly in brass socket */
                    <g>
                      <circle cx={px} cy={203} r="4.8" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
                      <circle cx={px - 1.2} cy={201.5} r="1.5" fill="#cbd5e1" />
                    </g>
                  )}
                  <text
                    x={px}
                    y={228}
                    textAnchor="middle"
                    fill={isOut ? '#fbbf24' : '#94a3b8'}
                    fontSize="9.6"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={isOut ? '700' : '500'}
                  >
                    {val}
                  </text>
                </g>
              );
            })}
            {/* Live resistance readout strip */}
            <rect x="614" y="233" width="110" height="17" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="0.9" />
            <text
              x="669"
              y="245"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              S = {Math.round(knownS)} Ω
            </text>
            {/* Exact Bangla label (positioned above lifted plugs) */}
            <text
              x="669"
              y="165"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="12.4"
              fontWeight="600"
            >
              {EXACT_BANGLA_TEXTS.labels.resistanceBox}
            </text>
          </g>
          </HighlightGroup>

          {/* === METER SCALE RULER (0 to 100 cm) === */}
          <g>
            <rect
              x={WIRE_X_START - 20}
              y="374"
              width={WIRE_SPAN + 58}
              height="38"
              rx="2"
              fill="url(#rulerGrad)"
              stroke="#9c8a6b"
              strokeWidth="1"
            />
            {scaleTicks}
            <text
              x={WIRE_X_END + 20}
              y="403"
              textAnchor="start"
              fill="#475569"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              cm
            </text>
          </g>

          {/* === 100 CM CONSTANTAN WIRE === */}
          <HighlightGroup partKey="wire">
          <g>
            {/* Shadow under wire */}
            <line
              x1={WIRE_X_START}
              y1={WIRE_Y + 2}
              x2={WIRE_X_END}
              y2={WIRE_Y + 2}
              stroke="#2a1506"
              strokeWidth="4"
              strokeOpacity="0.6"
            />
            {/* Metallic wire */}
            <line
              x1={WIRE_X_START}
              y1={WIRE_Y}
              x2={WIRE_X_END}
              y2={WIRE_Y}
              stroke="#cbd5e1"
              strokeWidth="2.8"
            />
            <line
              x1={WIRE_X_START}
              y1={WIRE_Y - 0.6}
              x2={WIRE_X_END}
              y2={WIRE_Y - 0.6}
              stroke="#f8fafc"
              strokeWidth="1"
              strokeOpacity="0.8"
            />

            {/* End labels A and B */}
            <text
              x={WIRE_X_START - 28}
              y={WIRE_Y + 4}
              textAnchor="end"
              fill="#fef3c7"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              A
            </text>
            <text
              x={WIRE_X_END + 28}
              y={WIRE_Y + 4}
              textAnchor="start"
              fill="#fef3c7"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              B
            </text>

            {/* Exact Bangla label for 100 cm wire */}
            <text
              x="500"
              y="452"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="13.4"
              fontWeight="600"
            >
              {EXACT_BANGLA_TEXTS.labels.wire100cm}
            </text>
          </g>
          </HighlightGroup>

          {/* === BRASS BINDING SCREWS / TERMINALS === */}
          {[
            { cx: 130, cy: 317, ring: '#ef4444' }, // Batt+
            { cx: 130, cy: 362, ring: '#92400e' }, // A
            { cx: 256, cy: 317, ring: '#92400e' }, // L1
            { cx: 406, cy: 317, ring: '#92400e' }, // L2
            { cx: 500, cy: 317, ring: '#ef4444' }, // D (Galvo+)
            { cx: 594, cy: 317, ring: '#92400e' }, // R1
            { cx: 744, cy: 317, ring: '#92400e' }, // R2
            { cx: 870, cy: 317, ring: '#1e293b' }, // Batt-
            { cx: 870, cy: 362, ring: '#92400e' }, // B
          ].map((t, i) => (
            <g key={i}>
              <circle cx={t.cx} cy={t.cy} r="7.5" fill={t.ring} stroke="#fef3c7" strokeWidth="1" />
              <circle cx={t.cx} cy={t.cy} r="4" fill="#fde68a" />
              <line x1={t.cx - 3} y1={t.cy - 1} x2={t.cx + 3} y2={t.cy + 1} stroke="#78350f" strokeWidth="1.2" />
            </g>
          ))}

          {/* === BATTERY (DC Lab Source) === */}
          <HighlightGroup partKey="battery">
          <g filter="url(#softShadow)">
            <rect
              x="96"
              y="62"
              width="142"
              height="74"
              rx="8"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <rect x="96" y="62" width="142" height="18" rx="8" fill="#0f172a" />
            {/* Positive and negative caps */}
            <rect x="114" y="136" width="24" height="10" rx="2" fill="#ef4444" />
            <circle cx="126" cy="141" r="3.5" fill="#fecaca" />
            <rect x="194" y="136" width="24" height="10" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
            <circle cx="206" cy="141" r="3.5" fill="#94a3b8" />

            {/* Symbols on battery face */}
            <text
              x="126"
              y="112"
              textAnchor="middle"
              fill="#f87171"
              fontSize="20"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              +
            </text>
            <text
              x="206"
              y="112"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="20"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              −
            </text>
            {/* Battery plate glyph (well clear of DC text below) */}
            <line x1="158" y1="88" x2="158" y2="108" stroke="#f87171" strokeWidth="2.2" />
            <line x1="164" y1="98" x2="170" y2="98" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2 2" />
            <line x1="175" y1="92" x2="175" y2="104" stroke="#cbd5e1" strokeWidth="3.4" />
            <text
              x="167"
              y="125"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              DC
            </text>

            {/* Exact Bangla label */}
            <text
              x="167"
              y="50"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="12.4"
              fontWeight="600"
            >
              {EXACT_BANGLA_TEXTS.labels.battery}
            </text>
          </g>
          </HighlightGroup>

          {/* === PLUG KEY (interactive toggle) === */}
          <HighlightGroup partKey="plugKey">
          <g
            role="button"
            tabIndex={0}
            aria-pressed={keyClosed}
            aria-label={`${EXACT_BANGLA_TEXTS.labels.plugKey} (${keyClosed ? 'Closed' : 'Open'})`}
            onClick={onToggleKey}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleKey();
              }
            }}
            className="cursor-pointer focus:outline-none"
            filter="url(#softShadow)"
          >
            {/* Ebonite base */}
            <rect
              x="748"
              y="76"
              width="106"
              height="48"
              rx="6"
              fill="#1e293b"
              stroke={keyClosed ? '#f59e0b' : '#64748b'}
              strokeWidth="1.4"
            />
            {/* Brass blocks */}
            <rect x="758" y="90" width="32" height="20" rx="2" fill="url(#brassStrip)" stroke="#6e4b10" strokeWidth="1" />
            <rect x="812" y="90" width="32" height="20" rx="2" fill="url(#brassStrip)" stroke="#6e4b10" strokeWidth="1" />
            {/* Binding screws */}
            <circle cx="766" cy="100" r="4.5" fill="#fde68a" stroke="#78350f" strokeWidth="1" />
            <circle cx="836" cy="100" r="4.5" fill="#fde68a" stroke="#78350f" strokeWidth="1" />

            {/* Plug knob (inserted when closed, lifted when open) */}
            <g
              style={{
                transform: keyClosed ? 'translateY(0px)' : 'translateY(-14px)',
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect x="794" y="92" width="14" height="16" rx="2" fill="#eab308" stroke="#78350f" strokeWidth="1" />
              <ellipse cx="801" cy="88" rx="10" ry="5" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
            </g>

            {/* Open/Closed symbol indicator */}
            <text
              x="801"
              y="138"
              textAnchor="middle"
              fill={keyClosed ? '#10b981' : '#f87171'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              {keyClosed ? 'ON' : 'OFF'}
            </text>

            {/* Exact Bangla label */}
            <text
              x="801"
              y="56"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="12.4"
              fontWeight="600"
            >
              {EXACT_BANGLA_TEXTS.labels.plugKey}
            </text>
          </g>
          </HighlightGroup>

          {/* === CENTER-ZERO GALVANOMETER === */}
          <HighlightGroup partKey="galvanometer">
          <g filter="url(#softShadow)">
            {/* Housing casing */}
            <circle
              cx="500"
              cy="132"
              r="68"
              fill={isBalanced ? '#064e3b' : '#1e293b'}
              stroke={isBalanced ? '#10b981' : '#ca8a04'}
              strokeWidth="4"
            />
            {/* Inner dial face */}
            <circle cx="500" cy="132" r="59" fill="url(#dialFace)" stroke="#475569" strokeWidth="1.2" />

            {/* Curved scale arc */}
            <path
              d="M 452 107 A 54 54 0 0 1 548 107"
              fill="none"
              stroke="#334155"
              strokeWidth="1.2"
            />

            {galvoTicks}

            {/* Center label G */}
            <text
              x="500"
              y="162"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="18"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              G
            </text>

            {/* Exact deflection readout inside bottom bezel */}
            <rect
              x="472"
              y="167"
              width="56"
              height="16"
              rx="3"
              fill={isBalanced ? '#065f46' : '#0f172a'}
            />
            <text
              x="500"
              y="178.5"
              textAnchor="middle"
              fill={isBalanced ? '#a7f3d0' : '#f8fafc'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              {deflection === 0
                ? '0.0'
                : `${deflection > 0 ? '+' : ''}${deflection.toFixed(1)}`}
            </text>

            {/* Animated Needle */}
            <g
              style={{
                transformOrigin: '500px 132px',
                transform: `rotate(${needleAngleDeg}deg)`,
                transition: isDragging
                  ? 'transform 60ms linear'
                  : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <polygon points="500,80 497.2,132 502.8,132" fill="#dc2626" />
              <polygon points="500,144 497.8,132 502.2,132" fill="#1e293b" />
            </g>

            {/* Pivot cap */}
            <circle cx="500" cy="132" r="6" fill="#0f172a" stroke="#eab308" strokeWidth="1.8" />

            {/* Galvanometer binding posts */}
            <circle cx="458" cy="190" r="7" fill="#ef4444" stroke="#fef3c7" strokeWidth="1" />
            <text x="444" y="194" textAnchor="end" fill="#fca5a5" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>

            <circle cx="542" cy="190" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
            <text x="556" y="194" textAnchor="start" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>

            {/* Exact Bangla label (well below the top black wire!) */}
            <text
              x="500"
              y="50"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="14.5"
              fontWeight="600"
            >
              {EXACT_BANGLA_TEXTS.labels.galvanometer}
            </text>
          </g>
          </HighlightGroup>

          {/* === FLEXIBLE BLACK LEAD: GALVANOMETER (-) -> JOCKEY === */}
          <path
            d={jockeyLeadPath}
            fill="none"
            stroke="#64748b"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={jockeyLeadPath}
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* === CLICKABLE WIRE HIT AREA FOR QUICK POSITIONING === */}
          <rect
            x={WIRE_X_START}
            y={WIRE_Y - 22}
            width={WIRE_SPAN}
            height={52}
            fill="transparent"
            className="cursor-ew-resize"
            onPointerDown={(e) => {
              const nextL = clientXToLength(e.clientX);
              onJockeyChange(nextL);
            }}
          />

          {/* === DRAGGABLE JOCKEY === */}
          <HighlightGroup partKey="jockey">
          <g
            role="slider"
            tabIndex={0}
            aria-label={EXACT_BANGLA_TEXTS.labels.jockey}
            aria-valuemin={0.5}
            aria-valuemax={99.5}
            aria-valuenow={jockeyL}
            aria-valuetext={`${jockeyL.toFixed(1)} cm`}
            data-testid="jockey-handle"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleJockeyKeyDown}
            className={isDragging ? 'cursor-grabbing focus:outline-none' : 'cursor-grab focus:outline-none'}
          >
            {/* Large invisible hit target for easy touch/mouse dragging */}
            <rect
              x={jockeyX - 24}
              y={jockeyTopY - 16}
              width="48"
              height="94"
              fill="transparent"
            />

            {/* Balanced null-point ring pulse */}
            {isBalanced && (
              <circle
                cx={jockeyX}
                cy={WIRE_Y}
                r="10"
                fill="none"
                stroke="#10b981"
                strokeWidth="2.2"
              />
            )}

            {/* Vertical chisel contact tip touching the wire */}
            <polygon
              points={`${jockeyX},${WIRE_Y} ${jockeyX - 5},${WIRE_Y - 16} ${jockeyX + 5},${WIRE_Y - 16}`}
              fill="#fbbf24"
              stroke="#78350f"
              strokeWidth="1"
            />
            {/* Brass collar */}
            <rect
              x={jockeyX - 7}
              y={WIRE_Y - 22}
              width="14"
              height="7"
              rx="1.5"
              fill="url(#brassStrip)"
              stroke="#78350f"
              strokeWidth="0.9"
            />
            {/* Insulated ebonite handle */}
            <rect
              x={jockeyX - 9}
              y={jockeyTopY + 8}
              width="18"
              height="38"
              rx="4"
              fill="url(#ebonite)"
              stroke={isBalanced ? '#10b981' : isDragging ? '#f59e0b' : '#64748b'}
              strokeWidth={isBalanced || isDragging ? '1.8' : '1.2'}
            />
            {/* Grip ridges */}
            <line x1={jockeyX - 6} y1={jockeyTopY + 18} x2={jockeyX + 6} y2={jockeyTopY + 18} stroke="#475569" strokeWidth="1" />
            <line x1={jockeyX - 6} y1={jockeyTopY + 25} x2={jockeyX + 6} y2={jockeyTopY + 25} stroke="#475569" strokeWidth="1" />
            <line x1={jockeyX - 6} y1={jockeyTopY + 32} x2={jockeyX + 6} y2={jockeyTopY + 32} stroke="#475569" strokeWidth="1" />
            {/* Top terminal screw */}
            <rect
              x={jockeyX - 5}
              y={jockeyTopY}
              width="10"
              height="9"
              rx="2"
              fill="#fde68a"
              stroke="#78350f"
              strokeWidth="1"
            />
            <circle cx={jockeyX} cy={jockeyTopY + 2} r="3.2" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />

            {/* Jockey label + live length */}
            <rect
              x={jockeyLabelOnLeft ? jockeyLabelX - 56 : jockeyLabelX - 6}
              y={jockeyTopY + 14}
              width="62"
              height="36"
              rx="5"
              fill="#0b1120"
              fillOpacity="0.9"
              stroke={isBalanced ? '#10b981' : '#334155'}
              strokeWidth="1"
            />
            <text
              x={jockeyLabelX + (jockeyLabelOnLeft ? -25 : 25)}
              y={jockeyTopY + 30}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="12.4"
              fontWeight="600"
            >
              {EXACT_BANGLA_TEXTS.labels.jockey}
            </text>
            <text
              x={jockeyLabelX + (jockeyLabelOnLeft ? -25 : 25)}
              y={jockeyTopY + 44}
              textAnchor="middle"
              fill={isBalanced ? '#34d399' : '#fbbf24'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              {jockeyL.toFixed(1)} cm
            </text>
            {/* Reference hairline onto ruler */}
            <line
              x1={jockeyX}
              y1={WIRE_Y + 2}
              x2={jockeyX}
              y2={374}
              stroke={isBalanced ? '#10b981' : '#f59e0b'}
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            {/* Hidden accessible anchor text */}
            <title>{`${EXACT_BANGLA_TEXTS.labels.jockey}: ${jockeyL.toFixed(1)} cm`}</title>
            <text
              x={jockeyLabelX}
              y={jockeyTopY}
              textAnchor={jockeyLabelAnchor}
              fill="transparent"
              fontSize="1"
            >
              {jockeyL.toFixed(1)}
            </text>
          </g>
          </HighlightGroup>
        </svg>
      </div>

      {/* Responsive Wire Legend Strip (always visible on mobile & desktop without horizontal scrolling) */}
      <div className="apparatus-dock-hide border-t border-slate-800 bg-[#0b1222] px-2.5 py-2 sm:px-4 sm:py-3 flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1 sm:gap-y-2 text-[11px] sm:text-sm">
        <span className="inline-flex items-center gap-1.5 sm:gap-2.5 text-red-200 font-medium whitespace-nowrap">
          <span className="inline-block w-5 sm:w-7 h-1 rounded-full bg-red-500 shrink-0" aria-hidden="true" />
          {EXACT_BANGLA_TEXTS.labels.positiveRedWire}
        </span>
        <span className="hidden sm:inline text-slate-700" aria-hidden="true">|</span>
        <span className="inline-flex items-center gap-1.5 sm:gap-2.5 text-slate-200 font-medium whitespace-nowrap">
          <span
            className="inline-block w-5 sm:w-7 h-1.5 rounded-full bg-slate-950 ring-1 ring-slate-500 shrink-0"
            aria-hidden="true"
          />
          {EXACT_BANGLA_TEXTS.labels.negativeBlackWire}
        </span>
      </div>
    </ApparatusDiagramFrame>
  );
};
