import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import {
  FORWARD_SUPPLY_MAX_V,
  MAX_SAFE_POWER_MW,
  REVERSE_SUPPLY_MAX_V,
  SERIES_RESISTOR_OHM,
  ZenerCircuitState,
} from '../utils/zenerDiode';

interface ZenerDiodeCircuitSvgProps {
  circuitState: ZenerCircuitState;
}

export const ZenerDiodeCircuitSvg: React.FC<ZenerDiodeCircuitSvgProps> = ({
  circuitState,
}) => {
  const {
    biasMode,
    powerOn,
    rheostatFraction,
    tapVoltageV,
    diodeVoltageV,
    currentMa,
    powerMw,
    isOverPower,
    isNearPowerLimit,
  } = circuitState;

  const isReverse = biasMode === 'reverse';
  const maxSupplyV = isReverse ? REVERSE_SUPPLY_MAX_V : FORWARD_SUPPLY_MAX_V;

  // Rheostat coil horizontal geometry
  const rhLeftX = 196;
  const rhRightX = 406;
  const rhY = 368;
  const wiperX = rhLeftX + rheostatFraction * (rhRightX - rhLeftX);

  // Power gauge fill ratio (0 to 100% of MAX_SAFE_POWER_MW)
  const powerRatio = Math.min(1, powerMw / MAX_SAFE_POWER_MW);
  const powerBarW = Math.round(powerRatio * 188);
  const powerBarColor = isOverPower
    ? '#f43f5e'
    : isNearPowerLimit
    ? '#f59e0b'
    : '#34d399';

  const statusBadge = !powerOn
    ? { text: 'POWER KEY OPEN — 0 V', stroke: '#64748b', fill: '#94a3b8', dot: '#64748b' }
    : isOverPower
    ? { text: 'OVER-POWER > 400 mW!', stroke: '#f43f5e', fill: '#fda4af', dot: '#f43f5e' }
    : isNearPowerLimit
    ? { text: 'NEAR 400 mW RATING!', stroke: '#f59e0b', fill: '#fde68a', dot: '#f59e0b' }
    : isReverse
    ? { text: 'REVERSE BIAS (ZENER MODE)', stroke: '#38bdf8', fill: '#bae6fd', dot: '#38bdf8' }
    : { text: 'FORWARD BIAS (Si MODE)', stroke: '#10b981', fill: '#6ee7b7', dot: '#10b981' };

  const activeWireColor = !powerOn
    ? '#475569'
    : isOverPower
    ? '#f43f5e'
    : isReverse
    ? '#38bdf8'
    : '#34d399';

  const rsPath =
    'M 412 132 L 420 132 L 425 121 L 435 143 L 445 121 L 455 143 L 465 121 L 475 143 L 485 121 L 490 132 L 498 132';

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
      title="Zener Diode V-I Characteristics Circuit"
      testIdPrefix="zd-diagram"
    >
      <svg
        viewBox="14 4 892 484"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Interactive Zener diode V-I characteristics circuit diagram showing DC supply, power key, rheostat potential divider, 100 ohm protection resistor, series milliammeter, silicon Zener diode with bent cathode bar, parallel voltmeter, and live power dissipation gauge"
        data-testid="zd-circuit-svg"
      >
        <rect width="920" height="492" rx="10" fill="#0b1120" />

        {/* Header Strip — generous clearance from right status pill */}
        <text
          x="24"
          y="27"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="0.04em"
        >
          ZENER DIODE CIRCUIT · POTENTIOMETER · R_s = 100 Ω · P_max = 400 mW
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
        <path
          d={`M 148 398 L 148 438 L 406 438 L 406 ${rhY}`}
          fill="none"
          stroke={powerOn ? '#f59e0b' : '#475569'}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d={`M 92 398 L 92 418 L 196 418 L 196 ${rhY}`}
          fill="none"
          stroke="#64748b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d={`M ${wiperX.toFixed(1)} ${rhY - 16} L ${wiperX.toFixed(1)} 132 L 412 132`}
          fill="none"
          stroke={activeWireColor}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="498" y1="132" x2="548" y2="132" stroke={activeWireColor} strokeWidth="2.6" />
        <line x1="636" y1="132" x2="688" y2="132" stroke={activeWireColor} strokeWidth="2.6" />
        <line x1="688" y1="132" x2="712" y2="132" stroke={activeWireColor} strokeWidth="2.6" />
        <path
          d="M 786 132 L 844 132 L 844 368 L 468 368 L 468 418 L 196 418"
          fill="none"
          stroke="#64748b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Junction Dots */}
        <circle cx="196" cy="418" r="4" fill="#94a3b8" />
        <circle cx="688" cy="132" r="4" fill={activeWireColor} />
        <circle cx="812" cy="132" r="4" fill="#94a3b8" />

        {/* Voltmeter Parallel Leads across Zener Diode ONLY */}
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

        {/* Current Direction Arrow when power ON and conducting */}
        {powerOn && currentMa >= 0.2 && (
          <g>
            <polygon
              points="522,125 534,132 522,139"
              fill={isOverPower ? '#f43f5e' : isReverse ? '#38bdf8' : '#34d399'}
            />
            <text
              x="527"
              y="116"
              textAnchor="middle"
              fill={isOverPower ? '#fda4af' : isReverse ? '#bae6fd' : '#6ee7b7'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {isReverse ? 'I_r →' : 'I_f →'}
            </text>
          </g>
        )}

        {/* ==================== 1. DC POWER SUPPLY & POWER KEY ==================== */}
        <HighlightGroup partKey="dcSupply">
          <g data-testid="zd-part-dc-supply">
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
              fontSize="13.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {powerOn ? `0–${maxSupplyV.toFixed(1)} V DC` : 'KEY OPEN'}
            </text>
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
              {isReverse ? 'Reverse Range' : 'Forward Range'}
            </text>

            {/* Power Key K */}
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
          <g data-testid="zd-part-rheostat">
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
            <path d={rhPath} fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinejoin="round" />
            <text x="196" y="391" textAnchor="middle" fill="#64748b" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              0 V
            </text>
            <text x="400" y="391" textAnchor="middle" fill="#fbbf24" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              +E
            </text>
            <polygon
              points={`${wiperX.toFixed(1)},${rhY - 11} ${(wiperX - 7).toFixed(1)},${rhY - 22} ${(wiperX + 7).toFixed(1)},${rhY - 22}`}
              fill="#38bdf8"
            />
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
          <g data-testid="zd-part-resistor">
            <rect
              x="404"
              y="96"
              width="102"
              height="74"
              rx="9"
              fill="#111827"
              stroke={isOverPower ? '#f43f5e' : '#f59e0b'}
              strokeOpacity="0.7"
              strokeWidth="1.4"
            />
            <path
              d={rsPath}
              fill="none"
              stroke={isOverPower ? '#fb7185' : '#fbbf24'}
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
              R_s = {SERIES_RESISTOR_OHM} Ω
            </text>
            <text
              x="455"
              y="161"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              Current Limiter
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 4. SERIES MILLIAMMETER (mA) ==================== */}
        <HighlightGroup partKey="milliammeter">
          <g data-testid="zd-part-milliammeter">
            <rect
              x="548"
              y="88"
              width="88"
              height="88"
              rx="10"
              fill="#111827"
              stroke={isOverPower ? '#f43f5e' : isReverse ? '#38bdf8' : '#10b981'}
              strokeWidth="1.6"
            />
            <circle
              cx="592"
              cy="122"
              r="21"
              fill="#050b14"
              stroke={isOverPower ? '#f43f5e' : isReverse ? '#38bdf8' : '#34d399'}
              strokeWidth="1.6"
            />
            <text
              x="592"
              y="127"
              textAnchor="middle"
              fill={isOverPower ? '#fda4af' : isReverse ? '#bae6fd' : '#6ee7b7'}
              fontSize="13.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              mA
            </text>
            <text
              x="592"
              y="163"
              textAnchor="middle"
              fill={isOverPower ? '#fda4af' : '#f8fafc'}
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="zd-svg-current-readout"
            >
              {powerOn ? `${currentMa.toFixed(2)} mA` : '0.00 mA'}
            </text>
            <text
              x="592"
              y="79"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Milliammeter (Series)
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 5. ZENER DIODE (BENT Z-CATHODE BAR) & POWER GAUGE ==================== */}
        <HighlightGroup partKey="zenerDiode">
          <g data-testid="zd-part-zener">
            <rect
              x="700"
              y="76"
              width="98"
              height="108"
              rx="10"
              fill="#111827"
              stroke={isOverPower ? '#f43f5e' : isReverse ? '#38bdf8' : '#f59e0b'}
              strokeWidth="1.6"
            />
            <text
              x="749"
              y="95"
              textAnchor="middle"
              fill="#bae6fd"
              fontSize="11.6"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Zener Diode
            </text>

            {/* Zener Diode Schematic Symbol with distinctive bent Z-cathode wings */}
            {isReverse ? (
              <g data-testid="zd-diode-reverse-symbol">
                {/* Reverse bias: Bent Z-Cathode bar on left facing (+), Anode triangle on right */}
                <line x1="712" y1="132" x2="735" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <path
                  d="M 728 111 L 735 117 L 735 147 L 742 153"
                  fill="none"
                  stroke="#f8fafc"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polygon
                  points="768,115 735,132 768,149"
                  fill={isOverPower ? '#f43f5e' : '#38bdf8'}
                  fillOpacity="0.3"
                  stroke={isOverPower ? '#f43f5e' : '#38bdf8'}
                  strokeWidth="2.2"
                />
                <line x1="768" y1="132" x2="786" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <text x="724" y="170" textAnchor="middle" fill="#bae6fd" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  K (+)
                </text>
                <text x="774" y="170" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  A (−)
                </text>
              </g>
            ) : (
              <g data-testid="zd-diode-forward-symbol">
                {/* Forward bias: Anode triangle on left facing (+), Bent Z-Cathode bar on right */}
                <line x1="712" y1="132" x2="730" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <polygon
                  points="730,115 763,132 730,149"
                  fill={isOverPower ? '#f43f5e' : '#10b981'}
                  fillOpacity="0.3"
                  stroke={isOverPower ? '#f43f5e' : '#34d399'}
                  strokeWidth="2.2"
                />
                <path
                  d="M 756 111 L 763 117 L 763 147 L 770 153"
                  fill="none"
                  stroke="#f8fafc"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line x1="763" y1="132" x2="786" y2="132" stroke="#cbd5e1" strokeWidth="2.2" />
                <text x="724" y="170" textAnchor="middle" fill="#6ee7b7" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  A (+)
                </text>
                <text x="774" y="170" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  K (−)
                </text>
              </g>
            )}

            {/* Live Thermal / Power Rating Monitor Inset (Top-Left Bench Area) */}
            <rect
              x="28"
              y="56"
              width="232"
              height="122"
              rx="10"
              fill="#111827"
              stroke={isOverPower ? '#f43f5e' : '#334155'}
              strokeWidth="1.4"
            />
            <text
              x="144"
              y="77"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Zener Power Rating Monitor
            </text>
            <text
              x="144"
              y="102"
              textAnchor="middle"
              fill={isOverPower ? '#fda4af' : '#f8fafc'}
              fontSize="16"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="zd-svg-power-readout"
            >
              P = {powerMw.toFixed(1)} mW
            </text>
            {/* Progress bar background */}
            <rect x="50" y="116" width="188" height="14" rx="4" fill="#050b14" stroke="#1e293b" strokeWidth="1.1" />
            {powerBarW > 0 && (
              <rect x="50" y="116" width={powerBarW} height="14" rx="4" fill={powerBarColor} />
            )}
            <text
              x="50"
              y="146"
              fill="#64748b"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              0 mW
            </text>
            <text
              x="238"
              y="146"
              textAnchor="end"
              fill={isOverPower ? '#fda4af' : '#fbbf24'}
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Max {MAX_SAFE_POWER_MW} mW
            </text>
            <text
              x="144"
              y="166"
              textAnchor="middle"
              fill={isOverPower ? '#fda4af' : '#94a3b8'}
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              {isOverPower
                ? 'OVERLOAD! Reduce voltage now'
                : 'P = V × I must stay ≤ 400 mW'}
            </text>
          </g>
        </HighlightGroup>

        {/* ==================== 6. PARALLEL DC VOLTMETER ACROSS ZENER ==================== */}
        <HighlightGroup partKey="voltmeter">
          <g data-testid="zd-part-voltmeter">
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
            <circle cx="750" cy="242" r="18" fill="#050b14" stroke="#38bdf8" strokeWidth="1.5" />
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
              data-testid="zd-svg-voltage-readout"
            >
              {powerOn ? `${diodeVoltageV.toFixed(3)} V` : '0.000 V'}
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

        {/* Bottom-right Safety & Polarity Card (generous horizontal padding) */}
        <rect
          x="498"
          y="404"
          width="398"
          height="68"
          rx="8"
          fill="#0f172a"
          stroke={isOverPower ? '#f43f5e' : '#334155'}
          strokeWidth="1.2"
        />
        <text
          x="697"
          y="424"
          textAnchor="middle"
          fill={isOverPower ? '#fda4af' : '#fbbf24'}
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {isOverPower
            ? 'POWER RATING EXCEEDED: LOWER RHEOSTAT!'
            : `Polarity: ${isReverse ? 'Cathode K(+) → Anode A(−)' : 'Anode A(+) → Cathode K(−)'}`}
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
          Always keep R_s in series · Never exceed 400 mW power rating
        </text>
      </svg>
    </ApparatusDiagramFrame>
  );
};
