import React, { useMemo } from 'react';
import { HighlightGroup } from './ExperimentShell';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  MultimeterEvaluation,
  SCOPE_HALF_VERTICAL_DIVS,
  SCOPE_HORIZONTAL_DIVS,
  SCOPE_VERTICAL_DIVS,
  ScopeDivisionMeasurement,
  ScopeState,
  WAVEFORM_LABELS,
  clamp,
  evaluateNormalizedWave,
} from '../utils/electronicsInstrumentation';

interface ElectronicsBenchSvgProps {
  scopeState: ScopeState;
  measurement: ScopeDivisionMeasurement | null;
  dcSupplyOn: boolean;
  dcVoltageV: number;
  dmmEval: MultimeterEvaluation;
}

export const ElectronicsBenchSvg: React.FC<ElectronicsBenchSvgProps> = ({
  scopeState,
  measurement,
  dcSupplyOn,
  dcVoltageV,
  dmmEval,
}) => {
  // Oscilloscope 10 x 8 graticule screen geometry inside viewBox 920 x 504
  const scrX = 436;
  const scrY = 92;
  const scrW = 420; // 42 px per horizontal division (10 divs)
  const scrH = 280; // 35 px per vertical division (8 divs -> ±4 divs)
  const pxPerHDiv = scrW / SCOPE_HORIZONTAL_DIVS;
  const pxPerVDiv = scrH / SCOPE_VERTICAL_DIVS;
  const scrMidY = scrY + scrH / 2;

  // Build crisp SVG waveform path across the 10 horizontal divisions (clipped neatly inside screen)
  const wavePath = useMemo(() => {
    if (!scopeState.generatorOn) {
      return `M ${scrX} ${scrMidY} L ${scrX + scrW} ${scrMidY}`;
    }

    const totalSamples = scopeState.waveform === 'square' ? 520 : 360;
    const pts: string[] = [];

    for (let i = 0; i <= totalSamples; i++) {
      const hDiv = (i / totalSamples) * SCOPE_HORIZONTAL_DIVS;
      const phase = hDiv / scopeState.trueHorizontalDivs;
      const norm = evaluateNormalizedWave(scopeState.waveform, phase);
      const vDivs = clamp(
        norm * scopeState.trueVerticalPeakDivs,
        -SCOPE_HALF_VERTICAL_DIVS + 0.06,
        SCOPE_HALF_VERTICAL_DIVS - 0.06
      );
      const px = scrX + hDiv * pxPerHDiv;
      const py = scrMidY - vDivs * pxPerVDiv;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [
    scopeState.generatorOn,
    scopeState.waveform,
    scopeState.trueHorizontalDivs,
    scopeState.trueVerticalPeakDivs,
    scrX,
    scrW,
    scrMidY,
    pxPerHDiv,
    pxPerVDiv,
  ]);

  // Period measurement bracket coordinates (1 full cycle starting at left graticule edge x = scrX)
  const showCursors =
    scopeState.generatorOn && scopeState.isReadableOnScreen && measurement !== null;
  const periodEndX = showCursors
    ? clamp(scrX + measurement.horizontalDivs * pxPerHDiv, scrX + 20, scrX + scrW)
    : scrX;
  const peakY = showCursors
    ? clamp(scrMidY - measurement.verticalPeakDivs * pxPerVDiv, scrY + 4, scrMidY - 8)
    : scrMidY;
  // Position vertical peak cursor cleanly near the first positive peak (0.25 cycle)
  const peakCursorX = showCursors
    ? clamp(scrX + measurement.horizontalDivs * 0.25 * pxPerHDiv, scrX + 18, scrX + scrW - 18)
    : scrX + 60;

  const statusBadge = !scopeState.generatorOn
    ? { text: 'GENERATOR OFF — ZERO TRACE', stroke: '#64748b', fill: '#94a3b8', dot: '#64748b' }
    : scopeState.isClippingVertically
    ? { text: 'CLIPPING — INCREASE V/DIV', stroke: '#f43f5e', fill: '#fda4af', dot: '#f43f5e' }
    : scopeState.isPeriodTooWide
    ? { text: '< 1 CYCLE — INCREASE T/DIV', stroke: '#f59e0b', fill: '#fde68a', dot: '#f59e0b' }
    : scopeState.isPeriodTooCrowded
    ? { text: 'TOO CROWDED — DECREASE T/DIV', stroke: '#f59e0b', fill: '#fde68a', dot: '#f59e0b' }
    : measurement
    ? { text: 'DIVISIONS READ — READY TO ADD', stroke: '#10b981', fill: '#6ee7b7', dot: '#10b981' }
    : { text: 'TRIG LOCKED — READ DIVISIONS', stroke: '#38bdf8', fill: '#bae6fd', dot: '#38bdf8' };

  const isPhone = useIsPhone();

  const mobilePanel = (
    <MobileReadoutPanel
      title="Bench Instruments (Gen · DC · DMM)"
      statusText={statusBadge.text}
      statusColor={statusBadge.stroke}
      items={[
        {
          label: `Function Gen (${scopeState.generatorOn ? 'ON' : 'OFF'})`,
          value: `f = ${scopeState.setFrequencyHz.toFixed(0)} Hz · ${WAVEFORM_LABELS[scopeState.waveform]}`,
          color: scopeState.generatorOn ? '#fbbf24' : '#64748b',
        },
        {
          label: 'Signal Amplitude',
          value: `V_p = ${scopeState.setPeakVoltageV.toFixed(1)} V · V_rms = ${scopeState.acRmsVoltageV.toFixed(2)} V`,
          color: '#cbd5e1',
        },
        {
          label: `DC Supply (${dcSupplyOn ? 'ON' : 'OFF'})`,
          value: `${(dcSupplyOn ? dcVoltageV : 0).toFixed(1)} V (R_L = 1.00 kΩ)`,
          color: dcSupplyOn ? '#38bdf8' : '#64748b',
        },
        {
          label: dmmEval.safe ? 'DMM (Safe)' : 'DMM (UNSAFE)',
          value: `${dmmEval.displayValue} ${dmmEval.unit}`,
          color: dmmEval.safe ? '#34d399' : '#fb7185',
        },
      ]}
      hint={
        dmmEval.fuseTripped
          ? 'FUSE BLOWN: Never connect ammeter in parallel!'
          : 'BNC 1× Coax → CH1 · Start DC at 0 V · Never put ammeter in parallel'
      }
      hintHighlight={dmmEval.safe && Boolean(measurement)}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Basic Electronics Workbench"
      testIdPrefix="ei-bench-diagram"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '410 46 492 444' : '14 4 892 496'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Interactive electronics workbench diagram showing Regulated DC Power Supply, Digital Multimeter with safety indicator, Function Generator, shielded BNC coaxial cable, and 10 by 8 division Oscilloscope screen displaying the live waveform"
        data-testid="ei-bench-svg"
      >
        <defs>
          <radialGradient id="eiScreenGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#072c22" />
            <stop offset="100%" stopColor="#03120e" />
          </radialGradient>
          <clipPath id="eiScopeScreenClip">
            <rect x={scrX} y={scrY} width={scrW} height={scrH} rx="4" />
          </clipPath>
        </defs>

        {/* Bench backdrop */}
        <rect width="920" height="504" rx="10" fill="#0b1120" />

        {/* Header Strip & Left-column instruments (Desktop only) */}
        {!isPhone && (
        <>
        <text
          x="24"
          y="27"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="0.04em"
        >
          ELECTRONICS BENCH · DMM · DC SUPPLY · SIGNAL GEN · OSCILLOSCOPE
        </text>

        {/* Live Status Pill */}
        <rect
          x="644"
          y="11"
          width="252"
          height="24"
          rx="6"
          fill="#111827"
          stroke={statusBadge.stroke}
          strokeWidth="1.2"
        />
        <circle cx="660" cy="23" r="4" fill={statusBadge.dot} />
        <text
          x="672"
          y="26.5"
          fill={statusBadge.fill}
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
        >
          {statusBadge.text}
        </text>

        {/* ================= 1. FUNCTION GENERATOR (TOP-LEFT) ================= */}
        <HighlightGroup partKey="functionGenerator">
          <g data-testid="ei-part-function-generator">
            <rect
              x="24"
              y="52"
              width="332"
              height="156"
              rx="12"
              fill="#111827"
              stroke={scopeState.generatorOn ? '#f59e0b' : '#475569'}
              strokeWidth="1.5"
            />
            <text
              x="40"
              y="74"
              fill="#fde68a"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Function Generator
            </text>
            <rect
              x="266"
              y="60"
              width="74"
              height="20"
              rx="4"
              fill={scopeState.generatorOn ? '#f59e0b' : '#1e293b'}
              fillOpacity={scopeState.generatorOn ? '0.2' : '1'}
              stroke={scopeState.generatorOn ? '#f59e0b' : '#475569'}
              strokeWidth="1"
            />
            <text
              x="303"
              y="73.5"
              textAnchor="middle"
              fill={scopeState.generatorOn ? '#fde68a' : '#94a3b8'}
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {scopeState.generatorOn ? 'OUT: ON' : 'OUT: OFF'}
            </text>

            {/* Generator Digital Readout */}
            <rect
              x="40"
              y="86"
              width="226"
              height="56"
              rx="7"
              fill="#060a13"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            <text
              x="54"
              y="108"
              fill={scopeState.generatorOn ? '#fbbf24' : '#64748b'}
              fontSize="16"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ei-svg-gen-freq"
            >
              f = {scopeState.setFrequencyHz.toFixed(0)} Hz
            </text>
            <text
              x="54"
              y="130"
              fill={scopeState.generatorOn ? '#cbd5e1' : '#64748b'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {WAVEFORM_LABELS[scopeState.waveform]} · V_p = {scopeState.setPeakVoltageV.toFixed(1)} V
            </text>

            {/* Miniature waveform icon & knobs */}
            <rect x="278" y="86" width="62" height="56" rx="7" fill="#0b1120" stroke="#334155" />
            {scopeState.waveform === 'sine' && (
              <path
                d="M 288 114 Q 298 95 309 114 Q 320 133 330 114"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.2"
              />
            )}
            {scopeState.waveform === 'square' && (
              <path
                d="M 288 124 L 288 102 L 309 102 L 309 124 L 330 124 L 330 102"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.2"
              />
            )}
            {scopeState.waveform === 'triangle' && (
              <path
                d="M 288 114 L 298 99 L 319 129 L 330 114"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.2"
              />
            )}

            {/* Bottom info strip inside generator */}
            <text
              x="40"
              y="168"
              fill="#94a3b8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              V_pp = {(scopeState.setPeakVoltageV * 2).toFixed(1)} V · V_rms ={' '}
              {scopeState.acRmsVoltageV.toFixed(2)} V
            </text>
            <text
              x="40"
              y="190"
              fill="#64748b"
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
            >
              50 Ω BNC Output · Sine / Square / Triangle
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 2. BNC COAXIAL CABLE & 1x PROBE ================= */}
        <HighlightGroup partKey="bncProbe">
          <g data-testid="ei-part-bnc-probe">
            {/* BNC plug on Function Generator */}
            <rect x="356" y="106" width="12" height="18" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
            {/* Coaxial cable routing smoothly into Oscilloscope CH1 */}
            <path
              d="M 368 115 L 392 115 L 392 162 L 404 162"
              fill="none"
              stroke={scopeState.generatorOn ? '#f59e0b' : '#475569'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="404" y="153" width="12" height="18" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
            {/* Label badge */}
            <rect x="364" y="176" width="46" height="32" rx="4" fill="#0b1120" stroke="#334155" />
            <text x="387" y="190" textAnchor="middle" fill="#fde68a" fontSize="9.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              BNC
            </text>
            <text x="387" y="202" textAnchor="middle" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              1× Coax
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 3. REGULATED DC POWER SUPPLY (MIDDLE-LEFT) ================= */}
        <HighlightGroup partKey="dcSupply">
          <g data-testid="ei-part-dc-supply">
            <rect
              x="24"
              y="224"
              width="332"
              height="108"
              rx="12"
              fill="#111827"
              stroke={dcSupplyOn ? '#38bdf8' : '#475569'}
              strokeWidth="1.4"
            />
            <text
              x="40"
              y="246"
              fill="#bae6fd"
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Regulated DC Supply (0–15 V)
            </text>
            <rect
              x="276"
              y="232"
              width="64"
              height="19"
              rx="4"
              fill={dcSupplyOn ? '#0ea5e9' : '#1e293b'}
              fillOpacity={dcSupplyOn ? '0.2' : '1'}
              stroke={dcSupplyOn ? '#38bdf8' : '#475569'}
            />
            <text
              x="308"
              y="245"
              textAnchor="middle"
              fill={dcSupplyOn ? '#7dd3fc' : '#94a3b8'}
              fontSize="10.3"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {dcSupplyOn ? 'DC: ON' : 'DC: OFF'}
            </text>

            {/* DC Voltage Digital Screen */}
            <rect x="40" y="258" width="126" height="42" rx="6" fill="#060a13" stroke="#1e293b" />
            <text
              x="103"
              y="285"
              textAnchor="middle"
              fill={dcSupplyOn ? '#38bdf8' : '#64748b'}
              fontSize="16"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {(dcSupplyOn ? dcVoltageV : 0).toFixed(1)} V
            </text>

            {/* Red (+) & Black (-) terminals + 1 kΩ bench load */}
            <circle cx="196" cy="272" r="7" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.3" />
            <text x="196" y="275.5" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">+</text>
            <circle cx="228" cy="272" r="7" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
            <text x="228" y="275.5" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">−</text>
            <text x="212" y="295" textAnchor="middle" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              Red(+) · Blk(−)
            </text>

            <rect x="260" y="260" width="80" height="38" rx="5" fill="#0b1120" stroke="#334155" />
            <text x="300" y="275" textAnchor="middle" fill="#cbd5e1" fontSize="10.3" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              Load R_L
            </text>
            <text x="300" y="289" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              1.00 kΩ
            </text>

            <text x="40" y="320" fill="#64748b" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              Start at 0 V · Current limit protects circuit
            </text>
          </g>
        </HighlightGroup>

        {/* ================= 4. DIGITAL MULTIMETER & SAFETY BOX (BOTTOM-LEFT) ================= */}
        <HighlightGroup partKey="multimeter">
          <g data-testid="ei-part-multimeter">
            <rect
              x="24"
              y="348"
              width="332"
              height="136"
              rx="12"
              fill="#111827"
              stroke={dmmEval.safe ? '#10b981' : '#f43f5e'}
              strokeWidth="1.5"
            />
            <text
              x="40"
              y="370"
              fill={dmmEval.safe ? '#a7f3d0' : '#fda4af'}
              fontSize="12.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Digital Multimeter (DMM)
            </text>

            {/* DMM LCD Display */}
            <rect
              x="40"
              y="380"
              width="172"
              height="48"
              rx="6"
              fill={dmmEval.safe ? '#061914' : '#2a0912'}
              stroke={dmmEval.safe ? '#10b981' : '#f43f5e'}
              strokeWidth="1.2"
            />
            <text
              x="126"
              y="407"
              textAnchor="middle"
              fill={dmmEval.safe ? '#34d399' : '#fb7185'}
              fontSize="16"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ei-svg-dmm-reading"
            >
              {dmmEval.displayValue} {dmmEval.unit}
            </text>
            <text
              x="126"
              y="421"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.6"
              fontFamily="IBM Plex Mono, monospace"
            >
              {dmmEval.safe ? 'SAFE CONNECTION' : 'UNSAFE — CHECK WIRING'}
            </text>

            {/* Rotary Dial & Probes visual */}
            <circle cx="250" cy="404" r="22" fill="#0b1120" stroke="#64748b" strokeWidth="1.4" />
            <line x1="250" y1="404" x2="262" y2="391" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
            <text x="250" y="378" textAnchor="middle" fill="#94a3b8" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">V⎓ V~ Ω mA</text>

            {/* Input jacks: V/Ω, COM, mA */}
            <circle cx="294" cy="404" r="5" fill="#dc2626" />
            <text x="294" y="420" textAnchor="middle" fill="#fca5a5" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">V/Ω</text>
            <circle cx="316" cy="404" r="5" fill="#1e293b" stroke="#94a3b8" />
            <text x="316" y="420" textAnchor="middle" fill="#cbd5e1" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">COM</text>
            <circle cx="338" cy="404" r="5" fill="#f59e0b" />
            <text x="338" y="420" textAnchor="middle" fill="#fde68a" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">mA</text>

            {/* Highlighted Safety Footer Strip */}
            <HighlightGroup partKey="safetyFuses">
              <g data-testid="ei-part-safety">
                <rect
                  x="40"
                  y="440"
                  width="300"
                  height="32"
                  rx="6"
                  fill={dmmEval.safe ? '#0b1120' : '#3f0e1c'}
                  stroke={dmmEval.safe ? '#334155' : '#f43f5e'}
                  strokeWidth="1"
                />
                <text
                  x="190"
                  y="460"
                  textAnchor="middle"
                  fill={dmmEval.safe ? '#fde68a' : '#fecdd3'}
                  fontSize="10.3"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  {dmmEval.fuseTripped
                    ? 'FUSE BLOWN: Never put ammeter in parallel!'
                    : 'Safety: High range first · Never I in parallel'}
                </text>
              </g>
            </HighlightGroup>
          </g>
        </HighlightGroup>
        </>
        )}

        {/* ================= 5. OSCILLOSCOPE (CRO / DSO) — HERO PANEL ================= */}
        <HighlightGroup partKey="oscilloscope">
          <g data-testid="ei-part-oscilloscope">
            {/* Scope Chassis */}
            <rect
              x="416"
              y="52"
              width="480"
              height="432"
              rx="14"
              fill="#111827"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <text
              x="436"
              y="76"
              fill="#e0f2fe"
              fontSize="13.4"
              fontFamily="DM Sans, sans-serif"
              fontWeight="700"
            >
              Oscilloscope (CRO / DSO — 10 × 8 Grid)
            </text>
            <text
              x="876"
              y="76"
              textAnchor="end"
              fill="#7dd3fc"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              CH1 · 1× · DC
            </text>

            {/* Glowing Phosphor Screen Background */}
            <rect
              x={scrX}
              y={scrY}
              width={scrW}
              height={scrH}
              rx="5"
              fill="url(#eiScreenGlow)"
              stroke="#10b981"
              strokeWidth="1.6"
            />

            {/* 10 Vertical Grid Divisions */}
            {Array.from({ length: SCOPE_HORIZONTAL_DIVS + 1 }).map((_, idx) => {
              const gx = scrX + idx * pxPerHDiv;
              const isCenter = idx === SCOPE_HORIZONTAL_DIVS / 2;
              return (
                <line
                  key={`gv-${idx}`}
                  x1={gx}
                  y1={scrY}
                  x2={gx}
                  y2={scrY + scrH}
                  stroke="#10b981"
                  strokeOpacity={isCenter ? '0.45' : '0.2'}
                  strokeWidth={isCenter ? '1.3' : '0.9'}
                />
              );
            })}

            {/* 8 Horizontal Grid Divisions */}
            {Array.from({ length: SCOPE_VERTICAL_DIVS + 1 }).map((_, idx) => {
              const gy = scrY + idx * pxPerVDiv;
              const isCenter = idx === SCOPE_HALF_VERTICAL_DIVS;
              return (
                <line
                  key={`gh-${idx}`}
                  x1={scrX}
                  y1={gy}
                  x2={scrX + scrW}
                  y2={gy}
                  stroke="#10b981"
                  strokeOpacity={isCenter ? '0.5' : '0.2'}
                  strokeWidth={isCenter ? '1.4' : '0.9'}
                />
              );
            })}

            {/* Centerline 0.2-div minor calibration ticks */}
            {Array.from({ length: SCOPE_HORIZONTAL_DIVS * 5 + 1 }).map((_, i) => {
              const tx = scrX + (i / 5) * pxPerHDiv;
              return (
                <line
                  key={`th-${i}`}
                  x1={tx}
                  y1={scrMidY - 3}
                  x2={tx}
                  y2={scrMidY + 3}
                  stroke="#10b981"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
              );
            })}

            {/* Live Waveform Trace (clipped neatly inside screen bounds) */}
            <g clipPath="url(#eiScopeScreenClip)">
              {/* Soft phosphor bloom */}
              <path
                d={wavePath}
                fill="none"
                stroke={
                  !scopeState.generatorOn
                    ? '#475569'
                    : scopeState.isClippingVertically
                    ? '#fb7185'
                    : '#34d399'
                }
                strokeOpacity="0.28"
                strokeWidth="6.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Crisp phosphor beam */}
              <path
                d={wavePath}
                fill="none"
                stroke={
                  !scopeState.generatorOn
                    ? '#64748b'
                    : scopeState.isClippingVertically
                    ? '#fda4af'
                    : '#6ee7b7'
                }
                strokeWidth="2.4"
                strokeLinejoin="round"
                strokeLinecap="round"
                data-testid="ei-scope-trace"
              />
            </g>

            {/* Measured Graticule Cursor Overlays (N_h for Period T and N_v for Peak V_p) */}
            {showCursors && measurement && (
              <g data-testid="ei-scope-cursors">
                {/* Horizontal Period Cursor Bracket (1 cycle = N_h div) */}
                <line
                  x1={scrX}
                  y1={scrY + 12}
                  x2={scrX}
                  y2={scrY + scrH - 12}
                  stroke="#fbbf24"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <line
                  x1={periodEndX}
                  y1={scrY + 12}
                  x2={periodEndX}
                  y2={scrY + scrH - 12}
                  stroke="#fbbf24"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <line
                  x1={scrX}
                  y1={scrY + scrH - 22}
                  x2={periodEndX}
                  y2={scrY + scrH - 22}
                  stroke="#fbbf24"
                  strokeWidth="1.8"
                />
                <rect
                  x={(scrX + periodEndX) / 2 - 44}
                  y={scrY + scrH - 36}
                  width="88"
                  height="16"
                  rx="3"
                  fill="#0b1120"
                  fillOpacity="0.92"
                  stroke="#f59e0b"
                  strokeWidth="0.9"
                />
                <text
                  x={(scrX + periodEndX) / 2}
                  y={scrY + scrH - 25}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="10.3"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  N_h={measurement.horizontalDivs.toFixed(2)} div
                </text>

                {/* Vertical Peak Cursor (0-to-peak = N_v div) */}
                <line
                  x1={peakCursorX}
                  y1={scrMidY}
                  x2={peakCursorX}
                  y2={peakY}
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <circle cx={peakCursorX} cy={peakY} r="3.5" fill="#38bdf8" />
                <rect
                  x={clamp(peakCursorX + 8, scrX + 6, scrX + scrW - 94)}
                  y={clamp((scrMidY + peakY) / 2 - 9, scrY + 8, scrMidY - 20)}
                  width="86"
                  height="16"
                  rx="3"
                  fill="#0b1120"
                  fillOpacity="0.92"
                  stroke="#38bdf8"
                  strokeWidth="0.9"
                />
                <text
                  x={clamp(peakCursorX + 51, scrX + 49, scrX + scrW - 51)}
                  y={clamp((scrMidY + peakY) / 2 + 2, scrY + 19, scrMidY - 9)}
                  textAnchor="middle"
                  fill="#bae6fd"
                  fontSize="10.3"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  N_v={measurement.verticalPeakDivs.toFixed(2)} div
                </text>
              </g>
            )}

            {/* Vertical scale axis hint labels on screen edge */}
            <text x={scrX + 6} y={scrY + 13} fill="#6ee7b7" fillOpacity="0.7" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              +4 div
            </text>
            <text x={scrX + 6} y={scrMidY - 4} fill="#6ee7b7" fillOpacity="0.75" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              0 V
            </text>
            <text x={scrX + 6} y={scrY + scrH - 6} fill="#6ee7b7" fillOpacity="0.7" fontSize="9.6" fontFamily="IBM Plex Mono, monospace">
              −4 div
            </text>

            {/* Bottom Oscilloscope Readout Strip (Time/div, Volts/div, Live Cursor Measurement) */}
            <rect x="436" y="384" width="134" height="44" rx="7" fill="#0b1120" stroke="#1e293b" />
            <text x="503" y="401" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              TIME / DIV
            </text>
            <text
              x="503"
              y="419"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ei-svg-time-div"
            >
              {scopeState.timePerDivMs.toFixed(1)} ms/div
            </text>

            <rect x="579" y="384" width="134" height="44" rx="7" fill="#0b1120" stroke="#1e293b" />
            <text x="646" y="401" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              VOLTS / DIV
            </text>
            <text
              x="646"
              y="419"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              data-testid="ei-svg-volts-div"
            >
              {scopeState.voltsPerDiv.toFixed(1)} V/div
            </text>

            <rect
              x="722"
              y="384"
              width="134"
              height="44"
              rx="7"
              fill="#0b1120"
              stroke={showCursors ? '#10b981' : '#1e293b'}
            />
            <text x="789" y="401" textAnchor="middle" fill="#94a3b8" fontSize="10.3" fontFamily="IBM Plex Mono, monospace">
              CYCLES ON GRID
            </text>
            <text
              x="789"
              y="419"
              textAnchor="middle"
              fill={scopeState.isReadableOnScreen ? '#6ee7b7' : '#fda4af'}
              fontSize="12.4"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              {scopeState.generatorOn ? `${scopeState.visibleCycles.toFixed(2)} cyc` : '0.00 cyc'}
            </text>

            {/* Formula bar inside scope panel */}
            <rect x="436" y="438" width="420" height="32" rx="6" fill="#0b1120" stroke="#1e293b" />
            <text
              x="646"
              y="458"
              textAnchor="middle"
              fill={showCursors ? '#a7f3d0' : '#94a3b8'}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {showCursors && measurement
                ? `T = ${measurement.measuredPeriodMs.toFixed(3)} ms · f = ${measurement.measuredFrequencyHz.toFixed(1)} Hz · V_p = ${measurement.measuredPeakVoltageV.toFixed(2)} V`
                : 'T = N_h·(Time/div) · f = 1/T · V_p = N_v·(Volts/div)'}
            </text>
          </g>
        </HighlightGroup>
      </svg>
    </ApparatusDiagramFrame>
  );
};
