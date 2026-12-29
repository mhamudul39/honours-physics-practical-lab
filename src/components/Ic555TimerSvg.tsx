import React from 'react';
import type { Timer555Measurement, Timer555Mode } from '../utils/ic555Timer';

interface Ic555TimerSvgProps {
  powerOn: boolean;
  mode: Timer555Mode;
  raKohm: number;
  rbKohm: number;
  cUf: number;
  vcc: number;
  triggerFired: boolean;
  measurement: Timer555Measurement | null;
}

export const Ic555TimerSvg: React.FC<Ic555TimerSvgProps> = ({
  powerOn,
  mode,
  raKohm,
  rbKohm,
  cUf,
  vcc,
  triggerFired,
  measurement,
}) => {
  const isActiveWave = powerOn && measurement !== null;
  const vThird = ((1 / 3) * vcc).toFixed(2);
  const vTwoThird = ((2 / 3) * vcc).toFixed(2);

  // Build compact oscilloscope preview paths strictly inside (x: 602..842, y: 120..260)
  const croLeft = 604;
  const croRight = 840;
  const croW = croRight - croLeft; // 236
  const croTop = 126;
  const croBottom = 254;
  const croH = croBottom - croTop; // 128

  const vToY = (v: number) => croBottom - (Math.max(0, Math.min(vcc, v)) / vcc) * croH;

  let vOutPath = `M ${croLeft} ${croBottom} L ${croRight} ${croBottom}`;
  let vCapPath = `M ${croLeft} ${croBottom} L ${croRight} ${croBottom}`;

  if (isActiveWave && measurement) {
    const yHigh = vToY(measurement.vHigh);
    const yLow = vToY(measurement.vLow);
    const yUpper = vToY(measurement.vUpperThreshold);
    const yLower = vToY(measurement.vLowerThreshold);

    if (mode === 'astable') {
      const dutyFrac = Math.max(0.51, Math.min(0.95, measurement.dutyMeasuredPct / 100));
      const cycleW = croW / 2; // 2 full cycles
      const highW = cycleW * dutyFrac;
      const ptsOut: string[] = [];
      const ptsCap: string[] = [];

      for (let c = 0; c < 2; c++) {
        const x0 = croLeft + c * cycleW;
        const xFall = x0 + highW;
        const xEnd = x0 + cycleW;
        if (c === 0) {
          ptsOut.push(`M ${x0.toFixed(1)} ${yHigh.toFixed(1)}`);
          ptsCap.push(`M ${x0.toFixed(1)} ${yLower.toFixed(1)}`);
        } else {
          ptsOut.push(`L ${x0.toFixed(1)} ${yHigh.toFixed(1)}`);
        }
        ptsOut.push(
          `L ${xFall.toFixed(1)} ${yHigh.toFixed(1)}`,
          `L ${xFall.toFixed(1)} ${yLow.toFixed(1)}`,
          `L ${xEnd.toFixed(1)} ${yLow.toFixed(1)}`
        );

        // Smooth exponential charge from 1/3 Vcc to 2/3 Vcc during T_H
        const steps = 12;
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const x = x0 + u * highW;
          const v = vcc * (1 - (2 / 3) * Math.pow(0.5, u));
          ptsCap.push(`L ${x.toFixed(1)} ${vToY(v).toFixed(1)}`);
        }
        // Smooth exponential discharge from 2/3 Vcc to 1/3 Vcc during T_L
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const x = xFall + u * (cycleW - highW);
          const v = vcc * (2 / 3) * Math.pow(0.5, u);
          ptsCap.push(`L ${x.toFixed(1)} ${vToY(v).toFixed(1)}`);
        }
      }
      // Keep yUpper/yLower referenced cleanly via helper
      void yUpper;
      vOutPath = ptsOut.join(' ');
      vCapPath = ptsCap.join(' ');
    } else {
      // Monostable: idle LOW (0..0.18), pulse HIGH (0.18..0.78), idle LOW (0.78..1.0)
      const xTrig = croLeft + croW * 0.18;
      const xEndPulse = croLeft + croW * 0.78;
      vOutPath = `M ${croLeft} ${yLow.toFixed(1)} L ${xTrig.toFixed(1)} ${yLow.toFixed(
        1
      )} L ${xTrig.toFixed(1)} ${yHigh.toFixed(1)} L ${xEndPulse.toFixed(
        1
      )} ${yHigh.toFixed(1)} L ${xEndPulse.toFixed(1)} ${yLow.toFixed(1)} L ${croRight} ${yLow.toFixed(1)}`;

      const ptsCap: string[] = [
        `M ${croLeft} ${croBottom.toFixed(1)}`,
        `L ${xTrig.toFixed(1)} ${croBottom.toFixed(1)}`,
      ];
      const steps = 18;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const x = xTrig + u * (xEndPulse - xTrig);
        // Vc(t) = Vcc * (1 - exp(-u * ln(3))) = Vcc * (1 - 3^(-u))
        const v = vcc * (1 - Math.pow(3, -u));
        ptsCap.push(`L ${x.toFixed(1)} ${vToY(v).toFixed(1)}`);
      }
      ptsCap.push(
        `L ${(xEndPulse + 2).toFixed(1)} ${croBottom.toFixed(1)}`,
        `L ${croRight} ${croBottom.toFixed(1)}`
      );
      vCapPath = ptsCap.join(' ');
    }
  }

  const leftPins = [
    { num: 1, name: 'GND', sub: '0 V', y: 146, color: '#94a3b8' },
    { num: 2, name: 'TRIG', sub: mode === 'astable' ? '→ Pin 6' : 'Pulse IN', y: 186, color: '#38bdf8' },
    { num: 3, name: 'OUT', sub: '→ CRO CH1', y: 226, color: '#34d399' },
    { num: 4, name: 'RESET', sub: '→ +V_CC', y: 266, color: '#fbbf24' },
  ];

  const rightPins = [
    { num: 8, name: '+V_CC', sub: `${vcc.toFixed(1)} V`, y: 146, color: '#f87171' },
    { num: 7, name: 'DISCH', sub: mode === 'astable' ? 'R_A / R_B' : '→ Pin 6', y: 186, color: '#fb923c' },
    { num: 6, name: 'THR', sub: '→ C / CH2', y: 226, color: '#facc15' },
    { num: 5, name: 'CTRL', sub: '0.01 µF', y: 266, color: '#c084fc' },
  ];

  return (
    <div
      data-testid="ic555-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 420"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`IC-555 Timer ${mode} apparatus diagram with 8-pin DIP pinout, RC timing network, supply voltage, and dual-trace oscilloscope`}
      >
        <defs>
          <linearGradient id="ic555Bg" x1="0" y1="0" x2="0" y2="1">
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
          fill="url(#ic555Bg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Status Header Bar */}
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
          IC-555 TIMER BENCH · POWER {powerOn ? 'ON' : 'OFF (STANDBY)'}
        </text>
        <text
          x="575"
          y="40"
          fill="#38bdf8"
          fontSize="12"
          fontFamily="monospace"
          fontWeight="700"
        >
          MODE: {mode.toUpperCase()}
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
          V_CC = {vcc.toFixed(1)} V
        </text>

        {/* ================= LEFT PANEL: DC SUPPLY & RC TIMING NETWORK ================= */}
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
          fontSize="13"
          fontFamily="monospace"
          fontWeight="700"
        >
          RC TIMING &amp; SUPPLY
        </text>
        <text
          x="134"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.5"
          fontFamily="monospace"
        >
          1/3 V_CC = {vThird}V · 2/3 = {vTwoThird}V
        </text>

        {/* Supply rail +Vcc */}
        <rect
          x="36"
          y="120"
          width="196"
          height="32"
          rx="6"
          fill="#0d182e"
          stroke={powerOn ? '#ef4444' : '#334155'}
          strokeWidth="1.2"
        />
        <text x="48" y="140" fill="#fca5a5" fontSize="11.5" fontFamily="monospace" fontWeight="700">
          +V_CC RAIL
        </text>
        <text
          x="220"
          y="140"
          textAnchor="end"
          fill={powerOn ? '#f87171' : '#64748b'}
          fontSize="12"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn ? `+${vcc.toFixed(1)} V` : '0.0 V'}
        </text>

        {/* Resistor R_A */}
        <rect x="36" y="162" width="196" height="38" rx="6" fill="#0d182e" stroke="#334155" />
        <text x="48" y="179" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
          Resistor R_A (+V_CC→Pin 7)
        </text>
        <text x="48" y="194" fill="#fde68a" fontSize="12.5" fontFamily="monospace" fontWeight="700">
          R_A = {raKohm} kΩ
        </text>

        {/* Resistor R_B (Astable) OR Trigger Switch (Monostable) */}
        <rect x="36" y="208" width="196" height="38" rx="6" fill="#0d182e" stroke="#334155" />
        {mode === 'astable' ? (
          <>
            <text x="48" y="225" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Resistor R_B (Pin 7→Pin 6)
            </text>
            <text x="48" y="240" fill="#fde68a" fontSize="12.5" fontFamily="monospace" fontWeight="700">
              R_B = {rbKohm} kΩ
            </text>
          </>
        ) : (
          <>
            <text x="48" y="225" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              Pin 2 Trigger Switch
            </text>
            <text
              x="48"
              y="240"
              fill={powerOn && triggerFired ? '#34d399' : '#38bdf8'}
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn && triggerFired ? 'TRIGGERED (1-SHOT)' : 'IDLE · PRESS TRIGGER'}
            </text>
          </>
        )}

        {/* Timing Capacitor C */}
        <rect x="36" y="254" width="196" height="38" rx="6" fill="#0d182e" stroke="#334155" />
        <text x="48" y="271" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
          Timing Cap C (Pin 6→GND)
        </text>
        <text x="48" y="286" fill="#7dd3fc" fontSize="12.5" fontFamily="monospace" fontWeight="700">
          C = {cUf} µF
        </text>

        {/* Pin 5 Bypass note */}
        <text
          x="134"
          y="318"
          textAnchor="middle"
          fill="#c4b5fd"
          fontSize="10.5"
          fontFamily="monospace"
        >
          Pin 5 Bypass: 0.01 µF → GND
        </text>

        {/* Connecting arrow Left -> Center */}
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

        {/* ================= CENTER PANEL: IC-555 8-PIN DIP PIN DIAGRAM ================= */}
        <rect
          x="274"
          y="68"
          width="284"
          height="268"
          rx="10"
          fill="#091224"
          stroke="#a78bfa"
          strokeOpacity={powerOn ? 0.9 : 0.45}
          strokeWidth="1.4"
        />
        <text
          x="416"
          y="91"
          textAnchor="middle"
          fill="#ddd6fe"
          fontSize="13"
          fontFamily="monospace"
          fontWeight="700"
        >
          IC-555 · 8-PIN DIP DIAGRAM
        </text>
        <text
          x="416"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.5"
          fontFamily="monospace"
        >
          Top View (Notch at Top · Pins 1–8)
        </text>

        {/* DIP IC Package Body */}
        <rect
          x="362"
          y="124"
          width="108"
          height="164"
          rx="6"
          fill="#111c33"
          stroke={powerOn ? '#8b5cf6' : '#475569'}
          strokeWidth="1.8"
        />
        {/* Semicircular orientation notch at top */}
        <path
          d="M 404 124 A 12 12 0 0 0 428 124"
          fill="#091224"
          stroke={powerOn ? '#8b5cf6' : '#475569'}
          strokeWidth="1.6"
        />
        {/* Pin 1 dot */}
        <circle cx="376" cy="138" r="3.2" fill="#94a3b8" />

        {/* IC Center Markings */}
        <text
          x="416"
          y="194"
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="16"
          fontFamily="monospace"
          fontWeight="700"
        >
          NE555
        </text>
        <text
          x="416"
          y="214"
          textAnchor="middle"
          fill="#a5b4fc"
          fontSize="10.5"
          fontFamily="monospace"
        >
          TIMER IC
        </text>
        <rect
          x="375"
          y="226"
          width="82"
          height="22"
          rx="4"
          fill={powerOn ? '#064e3b' : '#1e293b'}
          stroke={powerOn ? '#10b981' : '#334155'}
        />
        <text
          x="416"
          y="241"
          textAnchor="middle"
          fill={powerOn ? '#6ee7b7' : '#94a3b8'}
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
        >
          {mode === 'astable' ? 'ASTABLE' : 'MONOSTABLE'}
        </text>
        <text
          x="416"
          y="272"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9.5"
          fontFamily="monospace"
        >
          5kΩ·5kΩ·5kΩ
        </text>

        {/* Left 4 Pins (1–4) */}
        {leftPins.map((p) => (
          <g key={p.num}>
            <rect
              x="348"
              y={p.y - 5}
              width="14"
              height="10"
              rx="1.5"
              fill={powerOn ? p.color : '#475569'}
            />
            <text
              x="370"
              y={p.y + 3.5}
              fill="#e2e8f0"
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {p.num}
            </text>
            <text
              x="342"
              y={p.y - 1}
              textAnchor="end"
              fill={powerOn ? p.color : '#94a3b8'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {p.name}
            </text>
            <text
              x="342"
              y={p.y + 11}
              textAnchor="end"
              fill="#64748b"
              fontSize="9"
              fontFamily="monospace"
            >
              {p.sub}
            </text>
          </g>
        ))}

        {/* Right 4 Pins (8–5) */}
        {rightPins.map((p) => (
          <g key={p.num}>
            <rect
              x="470"
              y={p.y - 5}
              width="14"
              height="10"
              rx="1.5"
              fill={powerOn ? p.color : '#475569'}
            />
            <text
              x="462"
              y={p.y + 3.5}
              textAnchor="end"
              fill="#e2e8f0"
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {p.num}
            </text>
            <text
              x="490"
              y={p.y - 1}
              fill={powerOn ? p.color : '#94a3b8'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {p.name}
            </text>
            <text
              x="490"
              y={p.y + 11}
              fill="#64748b"
              fontSize="9"
              fontFamily="monospace"
            >
              {p.sub}
            </text>
          </g>
        ))}

        {/* Bottom wiring caption inside Center Box */}
        <rect x="284" y="298" width="264" height="26" rx="5" fill="#0d182e" stroke="#1e293b" />
        <text
          x="416"
          y="314.5"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.5"
          fontFamily="monospace"
        >
          {mode === 'astable'
            ? 'Astable: Pin 2↔6 tied · Free-running'
            : 'Monostable: Pin 6↔7 tied · Pin 2 Trig'}
        </text>

        {/* Connecting arrow Center -> Right */}
        <line
          x1="558"
          y1="202"
          x2="576"
          y2="202"
          stroke={isActiveWave ? '#10b981' : '#475569'}
          strokeWidth="2.2"
        />
        <polygon
          points="575,196 584,202 575,208"
          fill={isActiveWave ? '#10b981' : '#475569'}
        />

        {/* ================= RIGHT PANEL: DUAL-TRACE OSCILLOSCOPE ================= */}
        <rect
          x="584"
          y="68"
          width="276"
          height="268"
          rx="10"
          fill="#091224"
          stroke="#10b981"
          strokeOpacity={isActiveWave ? 0.9 : 0.4}
          strokeWidth="1.4"
        />
        <text
          x="722"
          y="91"
          textAnchor="middle"
          fill="#34d399"
          fontSize="13"
          fontFamily="monospace"
          fontWeight="700"
        >
          OSCILLOSCOPE (CRO/DSO)
        </text>
        <text
          x="722"
          y="108"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10.5"
          fontFamily="monospace"
        >
          CH1: Pin 3 V_out · CH2: Cap V_C
        </text>

        {/* Scope CRT Screen */}
        <rect
          x="598"
          y="118"
          width="248"
          height="144"
          rx="7"
          fill="#040914"
          stroke="#1e293b"
          strokeWidth="1.3"
        />
        {/* Faint Graticule Lines */}
        {[1, 2, 3].map((i) => (
          <line
            key={`gx-${i}`}
            x1={croLeft + (croW * i) / 4}
            y1={croTop}
            x2={croLeft + (croW * i) / 4}
            y2={croBottom}
            stroke="#1e293b"
            strokeWidth="0.8"
          />
        ))}
        {[1, 2].map((i) => (
          <line
            key={`gy-${i}`}
            x1={croLeft}
            y1={croTop + (croH * i) / 3}
            x2={croRight}
            y2={croTop + (croH * i) / 3}
            stroke="#1e293b"
            strokeDasharray="3 3"
            strokeWidth="0.9"
          />
        ))}

        {isActiveWave && measurement ? (
          <>
            {/* Threshold guide markers */}
            <text x="606" y={vToY((2 / 3) * vcc) - 3} fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
              2/3 V_CC
            </text>
            <text x="606" y={vToY((1 / 3) * vcc) - 3} fill="#fbbf24" fontSize="8.5" fontFamily="monospace">
              1/3 V_CC
            </text>
            {/* CH2 Capacitor Voltage V_C */}
            <path d={vCapPath} fill="none" stroke="#f59e0b" strokeWidth="1.8" />
            {/* CH1 Pin 3 Output V_out */}
            <path d={vOutPath} fill="none" stroke="#10b981" strokeWidth="2.3" />
          </>
        ) : (
          <>
            <line
              x1={croLeft}
              y1={croBottom - 4}
              x2={croRight}
              y2={croBottom - 4}
              stroke="#475569"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <text
              x="722"
              y="186"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!powerOn ? 'POWER OFF · 0.0 V' : 'AWAITING PIN 2 TRIGGER'}
            </text>
            <text
              x="722"
              y="204"
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
              fontFamily="monospace"
            >
              {!powerOn
                ? 'Switch Power ON to energise IC-555'
                : 'Fire Trigger Pulse to capture T_W'}
            </text>
          </>
        )}

        {/* Scope Legend + Live Status Box */}
        <rect x="598" y="272" width="248" height="52" rx="6" fill="#0d182e" stroke="#1e293b" />
        <line x1="610" y1="286" x2="626" y2="286" stroke="#10b981" strokeWidth="2.5" />
        <text x="632" y="290" fill="#a7f3d0" fontSize="10" fontFamily="monospace">
          Pin 3 V_out
        </text>
        <line x1="726" y1="286" x2="742" y2="286" stroke="#f59e0b" strokeWidth="2" />
        <text x="748" y="290" fill="#fde68a" fontSize="10" fontFamily="monospace">
          Cap V_C(t)
        </text>
        <text
          x="722"
          y="313"
          textAnchor="middle"
          fill={isActiveWave ? '#34d399' : '#64748b'}
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          {isActiveWave && measurement
            ? mode === 'astable'
              ? `T=${measurement.periodMs.toFixed(3)}ms · f=${measurement.freqMeasuredHz.toFixed(1)}Hz · D=${measurement.dutyMeasuredPct.toFixed(1)}%`
              : `T_W = ${measurement.tHighMs.toFixed(3)} ms · V_OH = ${measurement.vHigh.toFixed(1)} V`
            : 'No active waveform captured'}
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
          IC-555 TIMING RELATIONS · {mode.toUpperCase()} MODE
        </text>
        <text x="36" y="391" fill="#e2e8f0" fontSize="12.5" fontFamily="monospace">
          {mode === 'astable'
            ? 'T_H = 0.693(R_A + R_B)C  |  T_L = 0.693 R_B C  |  f = 1.44 / ((R_A + 2R_B)C)  |  Duty = (R_A + R_B)/(R_A + 2R_B)'
            : 'Monostable One-Shot Pulse Width:  T_W = R_A C ln(3) = 1.1 R_A C  (Triggered on Pin 2 < 1/3 V_CC)'}
        </text>
      </svg>
    </div>
  );
};
