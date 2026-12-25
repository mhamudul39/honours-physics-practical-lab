import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import {
  DiodeCircuitState,
  FORWARD_SUPPLY_MAX_V,
  MAX_SAFE_FORWARD_CURRENT_MA,
  REVERSE_SUPPLY_MAX_V,
  SERIES_PROTECTION_RESISTOR_OHM,
} from '../utils/siliconDiode';

interface SiliconDiodeCircuitSvgProps {
  circuitState: DiodeCircuitState;
}

export const SiliconDiodeCircuitSvg: React.FC<SiliconDiodeCircuitSvgProps> = ({
  circuitState,
}) => {
  const {
    biasMode,
    powerOn,
    rheostatFraction,
    tapVoltageV,
    diodeVoltageV,
    forwardCurrentMa,
    reverseCurrentUa,
    isOvercurrent,
    isNearMaxCurrent,
  } = circuitState;

  const isForward = biasMode === 'forward';
  const maxSupplyV = isForward ? FORWARD_SUPPLY_MAX_V : REVERSE_SUPPLY_MAX_V;

  // Rheostat coil horizontal geometry (potential divider on bottom-left / left rail)
  // Left end (0 V ground rail): x = 196, Right end (+E rail): x = 406
  const rhLeftX = 196;
  const rhRightX = 406;
  const rhY = 368;
  const wiperX = rhLeftX + rheostatFraction * (rhRightX - rhLeftX);

  // Depletion region visual width inside diode junction zoom callout
  const depletionWidth = !powerOn
    ? 18
    : isForward
    ? Math.max(4, Math.round(18 - Math.min(1, diodeVoltageV / 0.85) * 14))
    : Math.min(36, Math.round(18 + Math.min(1, diodeVoltageV / 15) * 18));

  const statusBadge = !powerOn
    ? { text: 'POWER KEY OPEN — 0 V', stroke: '#64748b', fill: '#94a3b8', dot: '#64748b' }
    : isOvercurrent
    ? { text: 'OVERCURRENT > 50 mA!', stroke: '#f43f5e', fill: '#fda4af', dot: '#f43f5e' }
    : isNearMaxCurrent
    ? { text: 'NEAR 50 mA LIMIT — CAUTION', stroke: '#f59e0b', fill: '#fde68a', dot: '#f59e0b' }
    : isForward
    ? { text: 'FORWARD BIAS (mA SCALE)', stroke: '#10b981', fill: '#6ee7b7', dot: '#10b981' }
    : { text: 'REVERSE BIAS (μA SCALE)', stroke: '#38bdf8', fill: '#bae6fd', dot: '#38bdf8' };

  const activeWireColor = !powerOn
    ? '#475569'
    : isOvercurrent
    ? '#f43f5e'
    : isForward
    ? '#34d399'
    : '#38bdf8';

  const currentMeterText = !powerOn
    ? isForward
      ? '0.00 mA'
      : '0.00 μA'
    : isForward
    ? `${forwardCurrentMa.toFixed(2)} mA`
    : `${reverseCurrentUa.toFixed(2)} μA`;

  const voltMeterText = !powerOn
    ? '0.000 V'
    : isForward
    ? `${diodeVoltageV.toFixed(3)} V`
    : `${diodeVoltageV.toFixed(2)} V`;

  // Zigzag path for protection resistor R_s (horizontal centered around x=455, y=132)
  const rsPath =
    'M 412 132 L 420 132 L 425 121 L 435 143 L 445 121 L 455 143 L 465 121 L 475 143 L 485 121 L 490 132 L 498 132';

  // Rheostat zigzag path between rhLeftX (196) and rhRightX (406) at y = rhY (368)
  const rhPath = (() => {
    const pts: string[] = [`M ${rhLeftX} ${rhY}`];
    const startX = rhLeftX + 12;
    const endX = rhRightX - 12;
    const teeth = 12;
    const step = (endX - startX) / teeth;
    pts.push(`L ${startX} ${rhY}`);
    for (let i = 0; i < teeth; i++) {
      const xMid = startX + (i + 0.5) * step;
      const xEnd = startX + (i + 1) * step;
      const yPeak = i % 2 === 0 ? rhY - 12 : rhY + 12;
      pts.push(`L ${xMid.toFixed(1)} ${yPeak}`);
      pts.push(`L ${xEnd.toFixed(1)} ${rhY}`);
    }
    pts.push(`L ${rhRightX} ${rhY}`);
    return pts.join(' ');
  })();

  return (
    <ApparatusDiagramFrame
      title="Silicon Diode V-I Characteristics Circuit"
      testIdPrefix="sd-diagram"
    >
      <svg
        viewBox="14 4 892 484"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Interactive silicon diode V-I characteristics circuit showing DC supply with power key, rheostat potential divider, 100 ohm protection resistor, series milliammeter or microammeter, silicon p-n junction diode with anode and cathode polarity, and parallel voltmeter across the diode"
        data-testid="sd-circuit-svg"
      >
        {/* Backdrop */}
        <rect width="920" height="492" rx="10" fill="#0b1120" />

        {/* Header Strip (generous 200px+ clearance from right status pill) */}
        <text
          x="24"
          y="27"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="0.04em"
        >
          SILICON DIODE CIRCUIT · POTENTIOMETER · R_s = 100 Ω · V-I BENCH
        </text>

        {/* Live Status Pill */}
        <rect
          x="654"
          y="11"
          width="242"
          height="24"
          rx="6"
          fill="#111827"
          stroke={statusBadge.stroke}
          strokeWidth="1.2"
        />
        <circle cx="670" cy="23" r="4" fill={statusBadge.dot} />
        <text
          x="682"
          y="26.5"
          fill={statusBadge.fill}
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {statusBadge.text}
        </text>

        {/* ==================== MAIN CIRCUIT WIRING ==================== */}
        {/* Bottom supply loop: DC Supply (+) -> Key -> Rheostat right end (rhRightX) */}
        <path
          d={`M 148 398 L 148 438 L 406 438 L 406 ${rhY}`}
          fill="none"
          stroke={powerOn ? '#f59e0b' : '#475569'}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* DC Supply (−) -> Rheostat left end (0 V reference rail) */}
        <path
          d={`M 92 398 L 92 418 L 196 418 L 196 ${rhY}`}
          fill="none"
          stroke="#64748b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Tapped branch from Rheostat Wiper UP to Protection Resistor R_s */}
        <path
          d={`M ${wiperX.toFixed(1)} ${rhY - 16} L ${wiperX.toFixed(1)} 132 L 412 132`}
          fill="none"
          stroke={activeWireColor}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* From R_s (x=498) -> Series Current Meter (x=548..636) -> Diode Left Node (x=688) */}
        <line
          x1="498"
          y1="132"
          x2="548"
          y2="132"
          stroke={activeWireColor}
          strokeWidth="2.6"
        />
        <line
          x1="636"
          y1="132"
          x2="688"
          y2="132"
          stroke={activeWireColor}
          strokeWidth="2.6"
        />

        {/* Diode branch horizontal (y=132 -> Diode at x=712..784 -> x=812 -> down to return rail y=368 -> rhLeftX) */}
        <path
          d={`M 688 132 L 716 132`}
          fill="none"
          stroke={activeWireColor}
          strokeWidth="2.6"
        />
        <path
          d={`M 780 132 L 844 132 L 844 368 L 468 368 L 468 418 L 196 418`}
          fill="none"
          stroke="#64748b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Junction Dots */}
        <circle cx="196" cy="418" r="4" fill="#94a3b8" />
        <circle cx="688" cy="132" r="4" fill={activeWireColor} />
        <circle cx="812" cy="132" r="4" fill="#94a3b8" />

        {/* Voltmeter Parallel Leads across Diode ONLY (x=688 & x=812 down to Voltmeter at y=248) */}
        <path
          d="M 688 132 L 688 250 L 710 250"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <path
          d="M 812 132 L 812 250 L 790 250"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="5 3"
        />

        {/* Animated Current Direction Arrow when power ON and conducting */}
        {powerOn && (isForward ? forwardCurrentMa >= 0.1 : reverseCurrentUa >= 0.5) && (
          <g>
            <polygon
              points="526,125 538,132 526,139"
              fill={isOvercurrent ? '#f43f5e' : isForward ? '#34d399' : '#38bdf8'}
            />
            <text
              x="527"
              y="116"
              textAnchor="middle"
              fill={isOvercurrent ? '#fda4af' : isForward ? '#6ee7b7' : '#bae6fd'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {isForward ? 'I_f →' : 'I_r →'}
            </text>
          </g>
        )}

        {/* ==================== 1. DC POWER SUPPLY & POWER KEY ==================== */}
        <HighlightGroup partKey="dcSupply">
          <g data-testid="sd-part-dc-supply">
            <rect
              x="28"
              y="266"
              width="148"
              height="132"
              rx="10"
              fill="#111827"
              stroke={powerOn ? '#f59e0b' : '#475569'}
              strokeWidth="1.5"
            />
            <text
              x="102"
              y="287"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              DC Supply (E)
            </text>
            <rect
              x="42"
              y="296"
              width="120"
              height="34"
              rx="6"
              fill="#050b14"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            <text
              x="102"
              y="318"
              textAnchor="middle"
              fill={powerOn ? '#fde68a' : '#64748b'}
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `0–${maxSupplyV.toFixed(1)} V DC` : 'KEY OPEN'}
            </text>
            {/* Battery Polarity Symbols */}
            <circle cx="92" cy="378" r="9" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.3" />
            <text x="92" y="382" textAnchor="middle" fill="#cbd5e1" fontSize="12.4" fontWeight="700">
              −
            </text>
            <circle cx="148" cy="378" r="9" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.3" />
            <text x="148" y="382" textAnchor="middle" fill="#fecaca" fontSize="12.4" fontWeight="700">
              +
            </text>
            <text
              x="102"
              y="354"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {isForward ? 'Forward Range' : 'Reverse Range'}
            </text>

            {/* Power Key (K) on bottom supply rail */}
            <rect
              x="252"
              y="421"
              width="98"
              height="34"
              rx="7"
              fill="#111827"
              stroke={powerOn ? '#10b981' : '#64748b'}
              strokeWidth="1.3"
            />
            <circle cx="272" cy="438" r="3.5" fill="#94a3b8" />
            <circle cx="328" cy="438" r="3.5" fill="#94a3b8" />
            {powerOn ? (
              <line x1="272" y1="438" x2="328" y2="438" stroke="#34d399" strokeWidth="2.8" />
            ) : (
              <line x1="272" y1="438" x2="322" y2="425" stroke="#f87171" strokeWidth="2.6" />
            )}
            <text
              x="301"
              y="469"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#94a3b8'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
            >
              Power Key K ({powerOn ? 'ON' : 'OFF'})
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 2. RHEOSTAT POTENTIAL DIVIDER ==================== */}
        <HighlightGroup partKey="rheostat">
          <g data-testid="sd-part-rheostat">
            <rect
              x="184"
              y="314"
              width="234"
              height="84"
              rx="10"
              fill="#111827"
              stroke="#38bdf8"
              strokeOpacity="0.6"
              strokeWidth="1.4"
            />
            <text
              x="301"
              y="333"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Rheostat (Potential Divider)
            </text>
            {/* Coil Zigzag */}
            <path d={rhPath} fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinejoin="round" />
            {/* End Labels */}
            <text x="196" y="391" textAnchor="middle" fill="#64748b" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              0 V
            </text>
            <text x="400" y="391" textAnchor="middle" fill="#fbbf24" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              +E
            </text>
            {/* Moving Wiper Arrow */}
            <polygon
              points={`${wiperX.toFixed(1)},${rhY - 11} ${(wiperX - 7).toFixed(1)},${rhY - 22} ${(wiperX + 7).toFixed(1)},${rhY - 22}`}
              fill="#38bdf8"
            />
            {/* Tap Voltage Badge */}
            <rect
              x="228"
              y="270"
              width="146"
              height="26"
              rx="6"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeOpacity="0.5"
              strokeWidth="1.1"
            />
            <text
              x="301"
              y="287"
              textAnchor="middle"
              fill="#e0f2fe"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              V_tap = {tapVoltageV.toFixed(2)} V
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 3. SERIES PROTECTION RESISTOR R_s ==================== */}
        <HighlightGroup partKey="protectionResistor">
          <g data-testid="sd-part-resistor">
            <rect
              x="404"
              y="96"
              width="102"
              height="74"
              rx="9"
              fill="#111827"
              stroke={isOvercurrent ? '#f43f5e' : '#f59e0b'}
              strokeOpacity="0.7"
              strokeWidth="1.4"
            />
            <path
              d={rsPath}
              fill="none"
              stroke={isOvercurrent ? '#fb7185' : '#fbbf24'}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <text
              x="455"
              y="112"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              R_s = {SERIES_PROTECTION_RESISTOR_OHM} Ω
            </text>
            <text
              x="455"
              y="161"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              Protection
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 4. SERIES MILLIAMMETER / MICROAMMETER ==================== */}
        <HighlightGroup partKey="milliammeter">
          <g data-testid="sd-part-milliammeter">
            <rect
              x="548"
              y="88"
              width="88"
              height="88"
              rx="10"
              fill="#111827"
              stroke={isOvercurrent ? '#f43f5e' : isForward ? '#10b981' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <circle
              cx="592"
              cy="122"
              r="21"
              fill="#050b14"
              stroke={isOvercurrent ? '#f43f5e' : isForward ? '#34d399' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <text
              x="592"
              y="127"
              textAnchor="middle"
              fill={isOvercurrent ? '#fda4af' : isForward ? '#6ee7b7' : '#bae6fd'}
              fontSize="13.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {isForward ? 'mA' : 'μA'}
            </text>
            <text
              x="592"
              y="163"
              textAnchor="middle"
              fill={isOvercurrent ? '#fda4af' : '#f8fafc'}
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="sd-svg-current-readout"
            >
              {currentMeterText}
            </text>
            <text
              x="592"
              y="79"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {isForward ? 'Milliammeter (Series)' : 'Microammeter (Series)'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 5. SILICON p-n JUNCTION DIODE ==================== */}
        <HighlightGroup partKey="siliconDiode">
          <g data-testid="sd-part-diode">
            <rect
              x="700"
              y="76"
              width="98"
              height="108"
              rx="10"
              fill="#111827"
              stroke={isOvercurrent ? '#f43f5e' : '#f59e0b'}
              strokeWidth="1.6"
            />
            <text
              x="749"
              y="95"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Si Diode (1N)
            </text>

            {/* Schematic Symbol — Flips orientation cleanly for Forward vs Reverse Bias! */}
            {isForward ? (
              <g data-testid="sd-diode-forward-symbol">
                {/* Anode (left) -> Cathode bar (right) */}
                <line x1="712" y1="132" x2="730" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <polygon
                  points="730,115 764,132 730,149"
                  fill={isOvercurrent ? '#f43f5e' : '#f59e0b'}
                  fillOpacity="0.32"
                  stroke={isOvercurrent ? '#f43f5e' : '#fbbf24'}
                  strokeWidth="2.2"
                />
                <line x1="764" y1="113" x2="764" y2="151" stroke="#f8fafc" strokeWidth="3.2" />
                <line x1="764" y1="132" x2="786" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <text x="724" y="168" textAnchor="middle" fill="#6ee7b7" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  P (+)
                </text>
                <text x="774" y="168" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  N (−)
                </text>
              </g>
            ) : (
              <g data-testid="sd-diode-reverse-symbol">
                {/* Cathode bar (left) facing (+) <- Anode triangle (right) */}
                <line x1="712" y1="132" x2="734" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <line x1="734" y1="113" x2="734" y2="151" stroke="#f8fafc" strokeWidth="3.2" />
                <polygon
                  points="768,115 734,132 768,149"
                  fill="#38bdf8"
                  fillOpacity="0.28"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                />
                <line x1="768" y1="132" x2="786" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <text x="724" y="168" textAnchor="middle" fill="#bae6fd" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  N (+)
                </text>
                <text x="774" y="168" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  P (−)
                </text>
              </g>
            )}

            {/* Depletion Layer Physics Mini-Inset (Top-Left Bench Area, well clear of wires) */}
            <rect
              x="28"
              y="56"
              width="228"
              height="122"
              rx="10"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.3"
            />
            <text
              x="142"
              y="76"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              p-n Junction Depletion Layer
            </text>
            {/* P-region */}
            <rect
              x="48"
              y="90"
              width={94 - depletionWidth / 2}
              height="44"
              rx="4"
              fill="#f59e0b"
              fillOpacity="0.18"
              stroke="#f59e0b"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <text
              x="74"
              y="116"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              P-type
            </text>
            {/* Depletion Zone */}
            <rect
              x={142 - depletionWidth / 2}
              y="90"
              width={depletionWidth}
              height="44"
              fill="#38bdf8"
              fillOpacity="0.32"
              stroke="#38bdf8"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            {/* N-region */}
            <rect
              x={142 + depletionWidth / 2}
              y="90"
              width={94 - depletionWidth / 2}
              height="44"
              rx="4"
              fill="#10b981"
              fillOpacity="0.18"
              stroke="#10b981"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <text
              x="210"
              y="116"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              N-type
            </text>
            <text
              x="142"
              y="153"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              {!powerOn
                ? 'Equilibrium barrier (no bias)'
                : isForward
                ? 'Forward bias: barrier narrows'
                : 'Reverse bias: barrier widens'}
            </text>
            <text
              x="142"
              y="168"
              textAnchor="middle"
              fill={isOvercurrent ? '#fda4af' : '#64748b'}
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              {isOvercurrent
                ? `Exceeds ${MAX_SAFE_FORWARD_CURRENT_MA.toFixed(0)} mA max limit!`
                : `Safe forward limit: ≤ ${MAX_SAFE_FORWARD_CURRENT_MA.toFixed(0)} mA`}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 6. PARALLEL DC VOLTMETER ACROSS DIODE ==================== */}
        <HighlightGroup partKey="voltmeter">
          <g data-testid="sd-part-voltmeter">
            <rect
              x="710"
              y="212"
              width="80"
              height="82"
              rx="10"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            <circle
              cx="750"
              cy="242"
              r="18"
              fill="#050b14"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <text
              x="750"
              y="247"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              V
            </text>
            <text
              x="750"
              y="281"
              textAnchor="middle"
              fill="#e0f2fe"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="sd-svg-voltage-readout"
            >
              {voltMeterText}
            </text>
            <text
              x="750"
              y="310"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Voltmeter (Parallel)
            </text>
          </g>
        </HighlightGroup>

        {/* Bottom-right Safety & Polarity Reminder Card */}
        <rect
          x="498"
          y="404"
          width="398"
          height="68"
          rx="8"
          fill="#0f172a"
          stroke={isOvercurrent ? '#f43f5e' : '#334155'}
          strokeWidth="1.2"
        />
        <text
          x="697"
          y="424"
          textAnchor="middle"
          fill={isOvercurrent ? '#fda4af' : '#fbbf24'}
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {isOvercurrent
            ? 'SAFETY ALERT: LOWER RHEOSTAT (I_f > 50 mA)'
            : `Polarity: ${isForward ? 'Anode P(+) → Cathode N(−)' : 'Cathode N(+) → Anode P(−)'}`}
        </text>
        <text
          x="697"
          y="443"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
        >
          {circuitState.regionLabel}
        </text>
        <text
          x="697"
          y="461"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.3"
          fontFamily="IBM Plex Mono, monospace"
        >
          Check polarity before power ON · Max forward current ≤ 50 mA
        </text>
      </svg>
    </ApparatusDiagramFrame>
  );
};
