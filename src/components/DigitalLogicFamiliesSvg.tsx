import React from 'react';
import {
  LOGIC_FAMILY_SPECS,
  getSweepBounds,
  type LogicFamilyId,
  type LogicFamilyMeasurement,
} from '../utils/digitalLogicFamilies';

interface DigitalLogicFamiliesSvgProps {
  powerOn: boolean;
  family: LogicFamilyId;
  supplyVoltage: number;
  vin: number;
  measurement: LogicFamilyMeasurement | null;
}

export const DigitalLogicFamiliesSvg: React.FC<DigitalLogicFamiliesSvgProps> = ({
  powerOn,
  family,
  supplyVoltage,
  vin,
  measurement,
}) => {
  const spec = LOGIC_FAMILY_SPECS[family];
  const bounds = getSweepBounds(family, supplyVoltage);
  const sweepFrac = Math.max(
    0,
    Math.min(1, (vin - bounds.min) / Math.max(0.001, bounds.max - bounds.min))
  );
  const supplyStr = `${supplyVoltage >= 0 ? '+' : ''}${supplyVoltage.toFixed(2)} V`;

  return (
    <div
      data-testid="dlf-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Digital Logic Families test bench showing ${spec.name}, supply rail, variable V_in source, and V_out measurement`}
      >
        <defs>
          <linearGradient id="dlfBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1326" />
            <stop offset="100%" stopColor="#060b16" />
          </linearGradient>
        </defs>

        {/* Outer Chassis */}
        <rect
          x="6"
          y="6"
          width="868"
          height="408"
          rx="14"
          fill="url(#dlfBg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Status Header */}
        <rect
          x="20"
          y="18"
          width="840"
          height="36"
          rx="8"
          fill="#0d172c"
          stroke={powerOn ? '#10b981' : '#334155'}
          strokeWidth="1.2"
        />
        <circle
          cx="40"
          cy="36"
          r="6"
          fill={powerOn ? '#10b981' : '#475569'}
          stroke={powerOn ? '#6ee7b7' : '#64748b'}
          strokeWidth="1.5"
        />
        <text
          x="56"
          y="40"
          fill={powerOn ? '#a7f3d0' : '#94a3b8'}
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          LOGIC FAMILY BENCH · POWER {powerOn ? 'ON' : 'OFF (STANDBY)'}
        </text>
        <text
          x="545"
          y="40"
          fill="#38bdf8"
          fontSize="12"
          fontFamily="monospace"
          fontWeight="700"
        >
          FAMILY: {spec.shortName}
        </text>
        <text
          x="844"
          y="40"
          textAnchor="end"
          fill="#fbbf24"
          fontSize="12"
          fontFamily="monospace"
          fontWeight="700"
        >
          {spec.supplyLabel} = {supplyStr}
        </text>

        {/* ================= LEFT PANEL: DC SUPPLY & VARIABLE V_IN SOURCE ================= */}
        <rect
          x="20"
          y="68"
          width="228"
          height="268"
          rx="10"
          fill="#091224"
          stroke="#38bdf8"
          strokeOpacity={powerOn ? 0.85 : 0.4}
          strokeWidth="1.4"
        />
        <text
          x="134"
          y="91"
          textAnchor="middle"
          fill="#38bdf8"
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          SUPPLY &amp; V_IN SWEEP
        </text>
        <text
          x="134"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.5"
          fontFamily="monospace"
        >
          Sweep: {bounds.min.toFixed(2)} V to {bounds.max.toFixed(2)} V
        </text>

        {/* Supply Rail Box */}
        <rect
          x="36"
          y="120"
          width="196"
          height="42"
          rx="6"
          fill="#0d182e"
          stroke={powerOn ? '#ef4444' : '#334155'}
          strokeWidth="1.2"
        />
        <text x="48" y="137" fill="#fca5a5" fontSize="10.5" fontFamily="monospace">
          Regulated Rail ({spec.supplyLabel})
        </text>
        <text
          x="48"
          y="154"
          fill={powerOn ? '#f87171' : '#64748b'}
          fontSize="13.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn ? supplyStr : '0.00 V (OFF)'}
        </text>

        {/* Variable DC Input Source Box */}
        <rect
          x="36"
          y="174"
          width="196"
          height="78"
          rx="6"
          fill="#0d182e"
          stroke={powerOn ? '#38bdf8' : '#334155'}
          strokeWidth="1.2"
        />
        <text x="48" y="192" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Input Voltmeter V_in
        </text>
        <text
          x="134"
          y="220"
          textAnchor="middle"
          fill={powerOn ? '#fde68a' : '#64748b'}
          fontSize="19"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn ? `${vin >= 0 ? '+' : ''}${vin.toFixed(2)} V` : '—'}
        </text>
        {/* Visual sweep progress bar */}
        <rect x="48" y="232" width="172" height="8" rx="4" fill="#1e293b" />
        <rect
          x="48"
          y="232"
          width={Math.max(6, sweepFrac * 172)}
          height="8"
          rx="4"
          fill={powerOn ? '#38bdf8' : '#475569'}
        />

        {/* Reference Rail Note */}
        <rect x="36" y="264" width="196" height="56" rx="6" fill="#0d182e" stroke="#1e293b" />
        <text x="48" y="283" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Ground / Reference:
        </text>
        <text x="48" y="299" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
          {family === 'ecl' ? 'V_CC = 0 V · V_BB = −1.29 V' : 'Common GND = 0.00 V'}
        </text>
        <text x="48" y="313" fill="#64748b" fontSize="9.5" fontFamily="monospace">
          0.1 µF decoupling on rail
        </text>

        {/* Arrow Left -> Center */}
        <line
          x1="248"
          y1="202"
          x2="266"
          y2="202"
          stroke={powerOn ? '#38bdf8' : '#475569'}
          strokeWidth="2.2"
        />
        <polygon
          points="265,196 274,202 265,208"
          fill={powerOn ? '#38bdf8' : '#475569'}
        />

        {/* ================= CENTER PANEL: TRANSISTOR STAGE SCHEMATIC ================= */}
        <rect
          x="274"
          y="68"
          width="292"
          height="268"
          rx="10"
          fill="#091224"
          stroke="#a78bfa"
          strokeOpacity={powerOn ? 0.9 : 0.45}
          strokeWidth="1.4"
        />
        <text
          x="420"
          y="91"
          textAnchor="middle"
          fill="#ddd6fe"
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          GATE UNDER TEST · {spec.shortName}
        </text>
        <text
          x="420"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.5"
          fontFamily="monospace"
        >
          {spec.icNumber}
        </text>

        {/* Schematic Stage Frame */}
        <rect
          x="288"
          y="118"
          width="264"
          height="170"
          rx="8"
          fill="#060c18"
          stroke="#1e293b"
          strokeWidth="1.2"
        />

        {/* Dynamic Transistor Stage per Logic Family */}
        {family === 'ttl' && (
          <g>
            {/* +V_CC Top Bus */}
            <line x1="308" y1="138" x2="532" y2="138" stroke={powerOn ? '#f87171' : '#475569'} strokeWidth="1.8" />
            <text x="530" y="132" textAnchor="end" fill="#fca5a5" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              +V_CC ({supplyVoltage.toFixed(2)}V)
            </text>
            {/* Multi-Emitter Input Q1 */}
            <rect x="320" y="164" width="58" height="58" rx="6" fill="#111c33" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.4" />
            <text x="349" y="186" textAnchor="middle" fill="#bae6fd" fontSize="10" fontFamily="monospace" fontWeight="700">Q1</text>
            <text x="349" y="200" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">Multi-E</text>
            <text x="349" y="213" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">Input</text>
            {/* Input wire */}
            <line x1="292" y1="193" x2="320" y2="193" stroke={powerOn ? '#fde68a' : '#475569'} strokeWidth="1.8" />
            <text x="305" y="186" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">V_in</text>
            {/* Phase Splitter Q2 */}
            <line x1="378" y1="193" x2="392" y2="193" stroke={powerOn ? '#a78bfa' : '#475569'} strokeWidth="1.6" />
            <rect x="392" y="164" width="50" height="58" rx="6" fill="#111c33" stroke={powerOn ? '#a78bfa' : '#475569'} strokeWidth="1.4" />
            <text x="417" y="188" textAnchor="middle" fill="#ddd6fe" fontSize="10" fontFamily="monospace" fontWeight="700">Q2</text>
            <text x="417" y="203" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">Phase</text>
            <text x="417" y="214" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">Split</text>
            {/* Totem-Pole Q3/Q4 */}
            <line x1="442" y1="176" x2="456" y2="176" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.4" />
            <line x1="442" y1="212" x2="456" y2="212" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.4" />
            <rect x="456" y="150" width="64" height="40" rx="5" fill="#111c33" stroke={powerOn ? '#10b981' : '#475569'} strokeWidth="1.4" />
            <text x="488" y="169" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace" fontWeight="700">Q3 Pull-Up</text>
            <text x="488" y="182" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">+ Diode</text>
            <rect x="456" y="202" width="64" height="40" rx="5" fill="#111c33" stroke={powerOn ? '#10b981' : '#475569'} strokeWidth="1.4" />
            <text x="488" y="221" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace" fontWeight="700">Q4 Pull-Dn</text>
            <text x="488" y="234" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">Totem</text>
            {/* Vertical rails */}
            <line x1="488" y1="138" x2="488" y2="150" stroke={powerOn ? '#f87171' : '#475569'} strokeWidth="1.5" />
            <line x1="488" y1="190" x2="488" y2="202" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.8" />
            <line x1="488" y1="196" x2="550" y2="196" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="2" />
            <text x="536" y="189" textAnchor="middle" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">V_out</text>
            {/* GND Bus */}
            <line x1="308" y1="266" x2="532" y2="266" stroke="#64748b" strokeWidth="1.6" />
            <line x1="488" y1="242" x2="488" y2="266" stroke="#64748b" strokeWidth="1.5" />
            <text x="420" y="280" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">GND (0 V)</text>
          </g>
        )}

        {family === 'cmos' && (
          <g>
            {/* +V_DD Top Bus */}
            <line x1="320" y1="138" x2="520" y2="138" stroke={powerOn ? '#f87171' : '#475569'} strokeWidth="1.8" />
            <text x="420" y="132" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="monospace" fontWeight="700">
              +V_DD ({supplyVoltage.toFixed(1)} V)
            </text>
            {/* Shared Gate Input V_in */}
            <line x1="296" y1="202" x2="352" y2="202" stroke={powerOn ? '#fde68a' : '#475569'} strokeWidth="2" />
            <line x1="352" y1="168" x2="352" y2="236" stroke={powerOn ? '#fde68a' : '#475569'} strokeWidth="1.8" />
            <line x1="352" y1="168" x2="380" y2="168" stroke={powerOn ? '#fde68a' : '#475569'} strokeWidth="1.8" />
            <line x1="352" y1="236" x2="388" y2="236" stroke={powerOn ? '#fde68a' : '#475569'} strokeWidth="1.8" />
            <text x="298" y="194" fill="#fde68a" fontSize="9.5" fontFamily="monospace" fontWeight="700">V_in</text>
            {/* PMOS Pull-up Bubble + Block */}
            <circle cx="384" cy="168" r="4" fill="#060c18" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
            <rect x="388" y="150" width="92" height="38" rx="6" fill="#111c33" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
            <text x="434" y="167" textAnchor="middle" fill="#bae6fd" fontSize="10.5" fontFamily="monospace" fontWeight="700">PMOS (M_P)</text>
            <text x="434" y="181" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">Pull-Up to V_DD</text>
            {/* NMOS Pull-down Block */}
            <rect x="388" y="216" width="92" height="38" rx="6" fill="#111c33" stroke={powerOn ? '#a78bfa' : '#475569'} strokeWidth="1.5" />
            <text x="434" y="233" textAnchor="middle" fill="#ddd6fe" fontSize="10.5" fontFamily="monospace" fontWeight="700">NMOS (M_N)</text>
            <text x="434" y="247" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">Pull-Down to GND</text>
            {/* Drain connections + Output */}
            <line x1="434" y1="138" x2="434" y2="150" stroke={powerOn ? '#f87171' : '#475569'} strokeWidth="1.6" />
            <line x1="434" y1="188" x2="434" y2="216" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="2" />
            <line x1="434" y1="202" x2="546" y2="202" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="2" />
            <circle cx="434" cy="202" r="3.5" fill={powerOn ? '#34d399' : '#475569'} />
            <text x="544" y="195" textAnchor="end" fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">V_out</text>
            {/* GND Bus */}
            <line x1="434" y1="254" x2="434" y2="268" stroke="#64748b" strokeWidth="1.6" />
            <line x1="320" y1="268" x2="520" y2="268" stroke="#64748b" strokeWidth="1.6" />
            <text x="420" y="281" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">GND (0 V) · Zero Static Current Path</text>
          </g>
        )}

        {family === 'ecl' && (
          <g>
            {/* V_CC = 0 V Quiet Ground Top Rail */}
            <line x1="306" y1="138" x2="534" y2="138" stroke="#94a3b8" strokeWidth="1.8" />
            <text x="420" y="132" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              V_CC = 0.0 V (Quiet Ground Rail)
            </text>
            {/* Differential NPN Pair Q1 & Q2 */}
            <line x1="292" y1="184" x2="318" y2="184" stroke={powerOn ? '#fde68a' : '#475569'} strokeWidth="1.8" />
            <text x="294" y="177" fill="#fde68a" fontSize="9" fontFamily="monospace">V_in</text>
            <rect x="318" y="160" width="68" height="48" rx="6" fill="#111c33" stroke={powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
            <text x="352" y="180" textAnchor="middle" fill="#bae6fd" fontSize="10" fontFamily="monospace" fontWeight="700">Q1 (IN)</text>
            <text x="352" y="196" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">Active NPN</text>

            <rect x="404" y="160" width="70" height="48" rx="6" fill="#111c33" stroke={powerOn ? '#a78bfa' : '#475569'} strokeWidth="1.5" />
            <text x="439" y="180" textAnchor="middle" fill="#ddd6fe" fontSize="10" fontFamily="monospace" fontWeight="700">Q2 (REF)</text>
            <text x="439" y="196" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">V_BB=−1.29V</text>

            {/* Emitter Follower Output Stage */}
            <rect x="490" y="160" width="52" height="48" rx="6" fill="#111c33" stroke={powerOn ? '#10b981' : '#475569'} strokeWidth="1.5" />
            <text x="516" y="180" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="monospace" fontWeight="700">Q3 EF</text>
            <text x="516" y="196" textAnchor="middle" fill="#34d399" fontSize="8.5" fontFamily="monospace">V_out</text>

            {/* Collector links to V_CC and EF */}
            <line x1="352" y1="138" x2="352" y2="160" stroke="#94a3b8" strokeWidth="1.4" />
            <line x1="439" y1="138" x2="439" y2="160" stroke="#94a3b8" strokeWidth="1.4" />
            <line x1="516" y1="138" x2="516" y2="160" stroke="#94a3b8" strokeWidth="1.4" />
            <line x1="474" y1="176" x2="490" y2="176" stroke={powerOn ? '#34d399' : '#475569'} strokeWidth="1.6" />

            {/* Coupled Emitters & Tail Current Resistor R_E */}
            <line x1="352" y1="208" x2="352" y2="226" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.6" />
            <line x1="439" y1="208" x2="439" y2="226" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.6" />
            <line x1="352" y1="226" x2="439" y2="226" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.8" />
            <rect x="366" y="232" width="60" height="22" rx="4" fill="#1e293b" stroke={powerOn ? '#fbbf24' : '#475569'} />
            <text x="396" y="246.5" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace" fontWeight="700">Tail R_E</text>
            <line x1="396" y1="226" x2="396" y2="232" stroke={powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.6" />
            <line x1="396" y1="254" x2="396" y2="266" stroke={powerOn ? '#f87171' : '#475569'} strokeWidth="1.6" />

            {/* Negative V_EE Bottom Rail */}
            <line x1="306" y1="266" x2="534" y2="266" stroke={powerOn ? '#f87171' : '#475569'} strokeWidth="1.8" />
            <text x="420" y="280" textAnchor="middle" fill="#fca5a5" fontSize="9" fontFamily="monospace" fontWeight="700">
              V_EE = {supplyVoltage.toFixed(1)} V (Non-Saturating Tail)
            </text>
          </g>
        )}

        {/* Bottom Caption Pill inside Center Box (wide padding, zero border overlap) */}
        <rect x="284" y="298" width="272" height="26" rx="5" fill="#0d182e" stroke="#1e293b" />
        <text
          x="420"
          y="314.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.5"
          fontFamily="monospace"
        >
          {family === 'ttl'
            ? 'Bipolar saturating BJT · V_th ≈ 1.38 V'
            : family === 'cmos'
            ? `Rail-to-rail MOSFET · V_th = ${(supplyVoltage / 2).toFixed(2)} V`
            : 'Non-saturating ECL · V_BB = −1.29 V'}
        </text>

        {/* Arrow Center -> Right */}
        <line
          x1="566"
          y1="202"
          x2="584"
          y2="202"
          stroke={powerOn ? '#10b981' : '#475569'}
          strokeWidth="2.2"
        />
        <polygon
          points="583,196 592,202 583,208"
          fill={powerOn ? '#10b981' : '#475569'}
        />

        {/* ================= RIGHT PANEL: OUTPUT METER & TIMING/POWER PROBE ================= */}
        <rect
          x="592"
          y="68"
          width="268"
          height="268"
          rx="10"
          fill="#091224"
          stroke="#10b981"
          strokeOpacity={powerOn ? 0.9 : 0.4}
          strokeWidth="1.4"
        />
        <text
          x="726"
          y="91"
          textAnchor="middle"
          fill="#34d399"
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          OUTPUT &amp; SPEED PROBE
        </text>
        <text
          x="726"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.5"
          fontFamily="monospace"
        >
          DMM V_out · CRO Delay · Power
        </text>

        {/* Output Voltmeter Readout */}
        <rect
          x="608"
          y="120"
          width="236"
          height="78"
          rx="7"
          fill="#040914"
          stroke={powerOn ? '#10b981' : '#1e293b'}
          strokeWidth="1.3"
        />
        <text x="620" y="138" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
          Measured Output Voltage V_out
        </text>
        <text
          x="726"
          y="168"
          textAnchor="middle"
          fill={powerOn && measurement ? '#34d399' : '#64748b'}
          fontSize="22"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn && measurement
            ? `${measurement.voutMeasured >= 0 ? '+' : ''}${measurement.voutMeasured.toFixed(3)} V`
            : '—'}
        </text>
        <text
          x="726"
          y="189"
          textAnchor="middle"
          fill={powerOn && measurement ? '#7dd3fc' : '#64748b'}
          fontSize="10"
          fontFamily="monospace"
        >
          {powerOn && measurement ? measurement.logicRegion : 'Power OFF · Switch ON to measure'}
        </text>

        {/* Delay & Static Power Box */}
        <rect x="608" y="210" width="236" height="52" rx="6" fill="#0d182e" stroke="#1e293b" />
        <text x="620" y="229" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Propagation Delay t_pd:
        </text>
        <text
          x="832"
          y="229"
          textAnchor="end"
          fill={powerOn && measurement ? '#38bdf8' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn && measurement ? `${measurement.thresholds.delayNs.toFixed(1)} ns` : '—'}
        </text>
        <text x="620" y="250" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Static Power P_D / Gate:
        </text>
        <text
          x="832"
          y="250"
          textAnchor="end"
          fill={powerOn && measurement ? '#fde68a' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn && measurement ? `${measurement.thresholds.powerMw} mW` : '—'}
        </text>

        {/* Noise Margin Quick Status (hidden while OFF) */}
        <rect x="608" y="272" width="236" height="52" rx="6" fill="#0d182e" stroke="#1e293b" />
        <text x="726" y="290" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Guaranteed Noise Margins
        </text>
        <text
          x="726"
          y="311"
          textAnchor="middle"
          fill={powerOn && measurement ? '#6ee7b7' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn && measurement
            ? `NM_H=${measurement.thresholds.nmH.toFixed(2)}V · NM_L=${measurement.thresholds.nmL.toFixed(2)}V`
            : '—'}
        </text>

        {/* ================= BOTTOM FORMULA BAR ================= */}
        <rect
          x="20"
          y="350"
          width="840"
          height="52"
          rx="9"
          fill="#0c1528"
          stroke="#1e293b"
          strokeWidth="1.2"
        />
        <text
          x="36"
          y="370"
          fill="#fbbf24"
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          DIGITAL LOGIC FAMILY EQUATIONS · NOISE MARGINS &amp; FIGURE OF MERIT
        </text>
        <text x="36" y="391" fill="#e2e8f0" fontSize="12.5" fontFamily="monospace">
          NM_H = V_OH,min − V_IH,min   |   NM_L = V_IL,max − V_OL,max   |   SPP = P_D × t_pd (pJ)
        </text>
      </svg>
    </div>
  );
};
