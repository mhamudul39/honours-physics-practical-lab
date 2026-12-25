import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ZoomableDiagramFrame } from './ZoomableDiagramFrame';
import {
  AMP_VCC_V,
  AmplifierState,
  formatFrequency,
} from '../utils/transistorAmplifier';

interface TransistorAmplifierSvgProps {
  state: AmplifierState;
}

function buildWavePath(
  x0: number,
  yCenter: number,
  width: number,
  ampPx: number,
  cycles: number,
  phaseRad: number,
  waveform: 'sine' | 'triangle'
): string {
  const pts: string[] = [];
  const samples = 72;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = x0 + t * width;
    const angle = t * cycles * Math.PI * 2 + phaseRad;
    let val: number;
    if (waveform === 'triangle') {
      const norm = ((angle / (Math.PI * 2)) % 1 + 1) % 1;
      val = norm < 0.25 ? norm * 4 : norm < 0.75 ? 2 - norm * 4 : norm * 4 - 4;
    } else {
      val = Math.sin(angle);
    }
    const y = yCenter - val * ampPx;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * Compact 700x380 schematic + live Dual-Trace Oscilloscope for CE Transistor Amplifier.
 * Fills phone width cleanly with bold readable labels and tap-to-enlarge support.
 */
export const TransistorAmplifierSvg: React.FC<TransistorAmplifierSvgProps> = ({
  state,
}) => {
  const { powerOn, frequencyHz, vinMv, voutV, gainAv, phaseShiftDeg, waveform, voutClipped } =
    state;
  const activeWire = powerOn ? '#34d399' : '#64748b';
  const sigWire = '#38bdf8';

  // Oscilloscope screen geometry (right side of 700x380 viewBox)
  const scopeX = 432;
  const scopeY = 74;
  const scopeW = 248;
  const scopeH = 224;
  const ch1MidY = scopeY + 66;
  const ch2MidY = scopeY + 162;

  const vinAmpPx = Math.max(8, Math.min(28, (vinMv / 40) * 24));
  const voutAmpPx = powerOn ? Math.max(5, Math.min(44, (voutV / 3.6) * 40)) : 0;
  const phaseRad = (phaseShiftDeg * Math.PI) / 180;

  const ch1Points = buildWavePath(scopeX + 10, ch1MidY, scopeW - 20, vinAmpPx, 2, 0, waveform);
  const ch2Points = powerOn
    ? buildWavePath(scopeX + 10, ch2MidY, scopeW - 20, voutAmpPx, 2, phaseRad, waveform)
    : `${scopeX + 10},${ch2MidY} ${scopeX + scopeW - 10},${ch2MidY}`;

  return (
    <ZoomableDiagramFrame
      title="RC-Coupled CE Transistor Amplifier & Dual-Trace Oscilloscope"
      testIdPrefix="amp-diagram"
    >
      <svg
        viewBox="0 0 700 380"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Single-stage common-emitter transistor amplifier connected to function generator and dual-trace oscilloscope"
        data-testid="amp-circuit-svg"
      >
        <rect width="700" height="380" rx="12" fill="#0b1120" />

        {/* Header Strip */}
        <text
          x="18"
          y="30"
          fill="#f8fafc"
          fontSize="15.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          CE TRANSISTOR AMPLIFIER
        </text>
        <rect
          x="398"
          y="10"
          width="284"
          height="30"
          rx="7"
          fill={powerOn ? '#052e16' : '#1e293b'}
          stroke={voutClipped ? '#ef4444' : powerOn ? '#10b981' : '#475569'}
          strokeWidth="1.5"
        />
        <circle cx="416" cy="25" r="5" fill={voutClipped ? '#f87171' : powerOn ? '#34d399' : '#94a3b8'} />
        <text
          x="429"
          y="30"
          fill={voutClipped ? '#fecaca' : powerOn ? '#6ee7b7' : '#cbd5e1'}
          fontSize="13.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {powerOn
            ? `ON · A_v = ${gainAv.toFixed(1)} · ${formatFrequency(frequencyHz)}`
            : 'DC POWER OFF (0.00 V)'}
        </text>

        {/* Ground Rail */}
        <line x1="34" y1="318" x2="404" y2="318" stroke="#94a3b8" strokeWidth="2.8" />
        <line x1="210" y1="318" x2="210" y2="328" stroke="#94a3b8" strokeWidth="2.4" />
        <line x1="196" y1="328" x2="224" y2="328" stroke="#94a3b8" strokeWidth="2.4" />
        <line x1="202" y1="334" x2="218" y2="334" stroke="#94a3b8" strokeWidth="2.1" />

        {/* 1. Function Generator (Signal Source) */}
        <HighlightGroup partKey="signalGen">
          <g data-testid="amp-part-siggen">
            <rect x="16" y="138" width="112" height="122" rx="9" fill="#0f172a" stroke={sigWire} strokeWidth="2" />
            <text x="72" y="162" textAnchor="middle" fill="#e0f2fe" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Func. Gen
            </text>
            <text x="72" y="182" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              {waveform === 'sine' ? '~ Sine' : '∧ Tri'}
            </text>
            <rect x="26" y="192" width="92" height="54" rx="6" fill="#050b14" stroke="#1e293b" strokeWidth="1.2" />
            <text x="72" y="214" textAnchor="middle" fill="#38bdf8" fontSize="14.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              {vinMv} mV
            </text>
            <text x="72" y="236" textAnchor="middle" fill="#bae6fd" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              {formatFrequency(frequencyHz)}
            </text>
            {/* Output wire to Cin */}
            <line x1="128" y1="192" x2="152" y2="192" stroke={sigWire} strokeWidth="2.8" />
            <line x1="72" y1="260" x2="72" y2="318" stroke="#94a3b8" strokeWidth="2.4" />
          </g>
        </HighlightGroup>

        {/* Coupling Cap C_in */}
        <HighlightGroup partKey="couplingCaps">
          <g data-testid="amp-part-caps">
            <line x1="152" y1="178" x2="152" y2="206" stroke="#fbbf24" strokeWidth="3.2" />
            <line x1="162" y1="178" x2="162" y2="206" stroke="#fbbf24" strokeWidth="3.2" />
            <text x="157" y="168" textAnchor="middle" fill="#fde68a" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              C_in
            </text>
            <line x1="162" y1="192" x2="210" y2="192" stroke={sigWire} strokeWidth="2.8" />

            {/* Output Coupling Cap C_out */}
            <line x1="294" y1="142" x2="328" y2="142" stroke={activeWire} strokeWidth="2.8" />
            <line x1="328" y1="128" x2="328" y2="156" stroke="#fbbf24" strokeWidth="3.2" />
            <line x1="338" y1="128" x2="338" y2="156" stroke="#fbbf24" strokeWidth="3.2" />
            <text x="333" y="120" textAnchor="middle" fill="#fde68a" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              C_out
            </text>
            <line x1="338" y1="142" x2="432" y2="142" stroke={activeWire} strokeWidth="2.8" />
          </g>
        </HighlightGroup>

        {/* 2. DC Supply + Power Switch */}
        <HighlightGroup partKey="dcSupply">
          <g data-testid="amp-part-supply">
            <rect x="16" y="54" width="144" height="58" rx="8" fill="#0f172a" stroke={powerOn ? '#10b981' : '#f87171'} strokeWidth="2" />
            <text x="88" y="76" textAnchor="middle" fill={powerOn ? '#6ee7b7' : '#fca5a5'} fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              +{AMP_VCC_V}V Supply: {powerOn ? 'ON' : 'OFF'}
            </text>
            <circle cx="46" cy="96" r="4" fill="#cbd5e1" />
            <circle cx="128" cy="96" r="4" fill="#cbd5e1" />
            <line
              x1="46"
              y1="96"
              x2="128"
              y2={powerOn ? '96' : '82'}
              stroke={powerOn ? '#34d399' : '#f87171'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Top Vcc Rail */}
            <line x1="160" y1="82" x2="294" y2="82" stroke={activeWire} strokeWidth="2.8" />
          </g>
        </HighlightGroup>

        {/* 3. Biasing Resistors (R1, R2, Rc, Re + Ce) */}
        <HighlightGroup partKey="biasNetwork">
          <g data-testid="amp-part-bias">
            {/* R1 */}
            <line x1="210" y1="82" x2="210" y2="112" stroke={activeWire} strokeWidth="2.4" />
            <rect x="200" y="112" width="20" height="44" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.6" />
            <text x="192" y="139" textAnchor="end" fill="#e2e8f0" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              R₁
            </text>
            <line x1="210" y1="156" x2="210" y2="226" stroke={activeWire} strokeWidth="2.4" />
            {/* R2 */}
            <rect x="200" y="226" width="20" height="44" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.6" />
            <text x="192" y="253" textAnchor="end" fill="#e2e8f0" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              R₂
            </text>
            <line x1="210" y1="270" x2="210" y2="318" stroke="#94a3b8" strokeWidth="2.4" />

            {/* R_C */}
            <line x1="294" y1="82" x2="294" y2="96" stroke={activeWire} strokeWidth="2.4" />
            <rect x="284" y="96" width="20" height="36" rx="4" fill="#1e293b" stroke="#34d399" strokeWidth="1.6" />
            <text x="278" y="119" textAnchor="end" fill="#6ee7b7" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              R_C
            </text>
            <line x1="294" y1="132" x2="294" y2="168" stroke={activeWire} strokeWidth="2.6" />
            <circle cx="294" cy="142" r="4.5" fill={activeWire} />

            {/* R_E & C_E */}
            <line x1="294" y1="216" x2="294" y2="240" stroke="#94a3b8" strokeWidth="2.6" />
            <rect x="284" y="240" width="20" height="42" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.6" />
            <text x="278" y="266" textAnchor="end" fill="#cbd5e1" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              R_E
            </text>
            <line x1="294" y1="282" x2="294" y2="318" stroke="#94a3b8" strokeWidth="2.4" />

            {/* C_E bypass */}
            <line x1="294" y1="230" x2="346" y2="230" stroke="#94a3b8" strokeWidth="2" />
            <line x1="346" y1="230" x2="346" y2="256" stroke="#94a3b8" strokeWidth="2" />
            <line x1="334" y1="256" x2="358" y2="256" stroke="#fbbf24" strokeWidth="2.8" />
            <line x1="334" y1="264" x2="358" y2="264" stroke="#fbbf24" strokeWidth="2.8" />
            <line x1="346" y1="264" x2="346" y2="318" stroke="#94a3b8" strokeWidth="2" />
            <text x="366" y="265" fill="#fde68a" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              C_E
            </text>
          </g>
        </HighlightGroup>

        {/* 4. NPN Transistor Q1 */}
        <HighlightGroup partKey="transistor">
          <g data-testid="amp-part-transistor">
            <circle cx="282" cy="192" r="28" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.4" />
            <line x1="210" y1="192" x2="270" y2="192" stroke={sigWire} strokeWidth="2.6" />
            <circle cx="210" cy="192" r="4.2" fill={sigWire} />
            <line x1="270" y1="174" x2="270" y2="210" stroke="#f8fafc" strokeWidth="3.4" />
            {/* Collector */}
            <line x1="270" y1="184" x2="294" y2="168" stroke={activeWire} strokeWidth="2.8" />
            {/* Emitter with outward arrow */}
            <line x1="270" y1="200" x2="294" y2="216" stroke="#f8fafc" strokeWidth="2.8" />
            <polygon points="294,216 282,213 287,204" fill="#fbbf24" />
            <text x="318" y="196" fill="#fde68a" fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              Q₁ NPN
            </text>
          </g>
        </HighlightGroup>

        {/* 5. Dual-Trace Oscilloscope */}
        <HighlightGroup partKey="oscilloscope">
          <g data-testid="amp-part-scope">
            <rect x="422" y="54" width="268" height="264" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <text x="556" y="70" textAnchor="middle" fill="#e2e8f0" fontSize="13.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              DUAL-TRACE OSCILLOSCOPE
            </text>
            {/* CRT Screen */}
            <rect x={scopeX} y={scopeY} width={scopeW} height={scopeH} rx="6" fill="#020617" stroke="#334155" strokeWidth="1.5" />
            {/* Graticule Grid */}
            {[1, 2, 3, 4, 5].map((i) => (
              <line
                key={`vg-${i}`}
                x1={scopeX + (scopeW * i) / 6}
                y1={scopeY}
                x2={scopeX + (scopeW * i) / 6}
                y2={scopeY + scopeH}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}
            {[1, 2, 3].map((i) => (
              <line
                key={`hg-${i}`}
                x1={scopeX}
                y1={scopeY + (scopeH * i) / 4}
                x2={scopeX + scopeW}
                y2={scopeY + (scopeH * i) / 4}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}

            {/* CH1 Input Trace */}
            <line x1={scopeX} y1={ch1MidY} x2={scopeX + scopeW} y2={ch1MidY} stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3 3" />
            <polyline
              points={ch1Points}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              data-testid="amp-scope-ch1"
            />
            <text x={scopeX + 8} y={scopeY + 18} fill="#7dd3fc" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              CH1 V_in: {vinMv} mV
            </text>

            {/* CH2 Output Trace (180 deg inverted!) */}
            <line x1={scopeX} y1={ch2MidY} x2={scopeX + scopeW} y2={ch2MidY} stroke="#064e3b" strokeWidth="1" strokeDasharray="3 3" />
            <polyline
              points={ch2Points}
              fill="none"
              stroke={voutClipped ? '#f87171' : powerOn ? '#34d399' : '#64748b'}
              strokeWidth="2.6"
              data-testid="amp-scope-ch2"
            />
            <text x={scopeX + 8} y={scopeY + 122} fill={powerOn ? '#6ee7b7' : '#94a3b8'} fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              CH2 V_out: {voutV.toFixed(2)} V (180° inv)
            </text>

            {/* Scope footer */}
            <text x="556" y="313" textAnchor="middle" fill="#94a3b8" fontSize="12.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              Phase: {powerOn ? `${phaseShiftDeg.toFixed(0)}°` : '—'} · f = {formatFrequency(frequencyHz)}
            </text>
          </g>
        </HighlightGroup>

        {/* Bottom Status Strip */}
        <rect x="16" y="344" width="668" height="26" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
        <text x="350" y="362" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
          {powerOn
            ? `A_v = V_out / V_in = ${voutV.toFixed(2)} V / ${(vinMv / 1000).toFixed(3)} V = ${gainAv.toFixed(1)} (${state.gainDb.toFixed(1)} dB)`
            : 'Power starts OFF — switch +12 V DC Supply ON to amplify input signal'}
        </text>
      </svg>
    </ZoomableDiagramFrame>
  );
};
