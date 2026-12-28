import React, { useMemo } from 'react';
import {
  CORE_MATERIALS,
  BhLiveState,
  sampleOscilloscopeLoop,
} from '../utils/bhHysteresis';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface BhHysteresisSvgProps {
  live: BhLiveState;
}

export const BhHysteresisSvg: React.FC<BhHysteresisSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const core = CORE_MATERIALS[live.coreId];

  // Oscilloscope CRT screen bounds: x = 306..484 (w=178), y = 58..204 (h=146), center = (395, 131)
  const scrX = 306;
  const scrY = 58;
  const scrW = 178;
  const scrH = 146;
  const scrCx = scrX + scrW / 2;
  const scrCy = scrY + scrH / 2;

  const scaleH = (scrW * 0.42) / core.hMaxAm;
  const scaleB = (scrH * 0.4) / Math.max(1.0, core.bsTesla);

  const loopPath = useMemo(() => {
    if (!live.powerOn) return '';
    const pts = sampleOscilloscopeLoop(live.coreId, 110);
    return (
      pts
        .map((p, i) => {
          const px = scrCx + p.hAm * scaleH;
          const py = scrCy - p.bTesla * scaleB;
          return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
        })
        .join(' ') + ' Z'
    );
  }, [live.powerOn, live.coreId, scrCx, scrCy, scaleH, scaleB]);

  const curX = live.powerOn && live.hAm !== null ? scrCx + live.hAm * scaleH : scrCx;
  const curY = live.powerOn && live.bTesla !== null ? scrCy - live.bTesla * scaleB : scrCy;

  const mobilePanel = (
    <MobileReadoutPanel
      title="X–Y OSCILLOSCOPE B–H READOUT"
      status={{
        text: !live.powerOn
          ? 'AC POWER OFF'
          : `H = ${live.hAm!.toFixed(1)} A/m · B = ${live.bTesla!.toFixed(3)} T`,
        tone: !live.powerOn ? 'slate' : 'emerald',
      }}
      note={live.statusText}
      items={[
        {
          label: 'Field H (A/m)',
          value: live.powerOn && live.hAm !== null ? `${live.hAm.toFixed(1)} A/m` : '—',
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'Flux Density B',
          value: live.powerOn && live.bTesla !== null ? `${live.bTesla.toFixed(3)} T` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Phase / Branch',
          value: `${live.phaseDeg.toFixed(1)}° · ${live.branch === 'upper' ? 'Upper' : 'Lower'}`,
          tone: 'amber',
        },
        {
          label: 'Core / τ',
          value: `${core.shortLabel} · ${live.tauSec.toFixed(2)} s`,
          tone: 'sky',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="B–H Hysteresis Apparatus — AC Solenoid, Ferromagnetic Core, RC Integrator & X–Y Oscilloscope"
      testIdPrefix="bh"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="B-H hysteresis bench showing AC supply with sense resistor R1, primary solenoid with ferromagnetic core and secondary pickup coil, RC integrator network, and X-Y oscilloscope displaying the B-H hysteresis loop"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="19"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.1"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.35"
        >
          B–H LOOP · {core.shortLabel.toUpperCase()} · {live.acFreqHz} Hz · τ = {live.tauSec.toFixed(2)} s ·{' '}
          {live.powerOn ? 'AC POWER ON' : 'AC POWER OFF'}
        </text>

        {/* Top-Left: AC Supply & Sense Resistor R1 */}
        <HighlightGroup partKey="acSupply">
          <rect
            x="14"
            y="34"
            width="112"
            height="96"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.6"
          />
          <text x="70" y="50" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            AC SUPPLY
          </text>
          {/* Sine wave source emblem */}
          <circle cx="48" cy="74" r="14" fill="#020617" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.3" />
          <path
            d="M 39 74 Q 43.5 64 48 74 T 57 74"
            fill="none"
            stroke={live.powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="1.6"
          />
          <text x="90" y="71" textAnchor="middle" fill="#e2e8f0" fontSize="8.0" fontFamily="monospace" fontWeight="700">
            {live.acFreqHz} Hz
          </text>
          <text
            x="90"
            y="84"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#f43f5e'}
            fontSize="7.4"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'AC ON' : 'AC OFF'}
          </text>
          <text x="70" y="106" textAnchor="middle" fill="#fbbf24" fontSize="7.0" fontFamily="monospace">
            Sense R₁ = 2.0 Ω
          </text>
          <text x="70" y="119" textAnchor="middle" fill="#94a3b8" fontSize="6.7" fontFamily="monospace">
            V_X = I₁R₁ ∝ H
          </text>
        </HighlightGroup>

        {/* Wires from AC Supply down to Solenoid */}
        <line x1="48" y1="130" x2="48" y2="152" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.6" />
        <line x1="92" y1="130" x2="92" y2="152" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.6" />

        {/* Bottom-Left: Primary Solenoid & Ferromagnetic Core */}
        <HighlightGroup partKey="solenoidCore">
          <rect
            x="14"
            y="152"
            width="148"
            height="112"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.5"
          />
          <text x="88" y="168" textAnchor="middle" fill="#fbbf24" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            SOLENOID &amp; CORE
          </text>
          {/* Ferromagnetic Core Bar */}
          <rect
            x="28"
            y="194"
            width="120"
            height="20"
            rx="3"
            fill="#334155"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="1.4"
          />
          {/* Primary coil loops across core */}
          {[38, 52, 66, 80, 94, 108, 122, 136].map((lx) => (
            <path
              key={lx}
              d={`M ${lx} 188 C ${lx - 5} 188, ${lx - 5} 220, ${lx} 220`}
              fill="none"
              stroke={live.powerOn ? '#38bdf8' : '#64748b'}
              strokeWidth="1.6"
            />
          ))}
          {/* Secondary pickup coil band in center */}
          <rect
            x="74"
            y="185"
            width="28"
            height="38"
            rx="3"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <rect
            x="43"
            y="196.5"
            width="90"
            height="15"
            rx="3"
            fill="#0b1120"
            fillOpacity="0.94"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="0.85"
          />
          <text x="88" y="206.8" textAnchor="middle" fill="#f8fafc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            {core.shortLabel}
          </text>
          <text x="88" y="241" textAnchor="middle" fill="#cbd5e1" fontSize="6.9" fontFamily="monospace">
            Primary n₁ = 1000 m⁻¹
          </text>
          <text x="88" y="254" textAnchor="middle" fill="#fde68a" fontSize="6.8" fontFamily="monospace">
            Pickup N₂ = 200 · e ∝ dB/dt
          </text>
        </HighlightGroup>

        {/* Top-Center: RC Integrator */}
        <HighlightGroup partKey="rcIntegrator">
          <rect
            x="140"
            y="34"
            width="136"
            height="96"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.5"
          />
          <text x="208" y="50" textAnchor="middle" fill="#fbbf24" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            RC INTEGRATOR
          </text>
          {/* Mini RC schematic inside box */}
          <line x1="152" y1="74" x2="170" y2="74" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="170" y="68" width="28" height="12" rx="2" fill="#020617" stroke="#fbbf24" strokeWidth="1.3" />
          <text x="184" y="76.5" textAnchor="middle" fill="#fde68a" fontSize="6.8" fontFamily="monospace">
            R₂
          </text>
          <line x1="198" y1="74" x2="262" y2="74" stroke="#34d399" strokeWidth="1.5" />
          {/* Shunt capacitor C */}
          <line x1="226" y1="74" x2="226" y2="85" stroke="#34d399" strokeWidth="1.4" />
          <line x1="216" y1="85" x2="236" y2="85" stroke="#34d399" strokeWidth="2" />
          <line x1="216" y1="90" x2="236" y2="90" stroke="#34d399" strokeWidth="2" />
          <line x1="226" y1="90" x2="226" y2="98" stroke="#64748b" strokeWidth="1.4" />
          <line x1="218" y1="98" x2="234" y2="98" stroke="#64748b" strokeWidth="1.4" />
          <text x="247" y="90" textAnchor="middle" fill="#6ee7b7" fontSize="6.8" fontFamily="monospace">
            C
          </text>
          <text x="208" y="111" textAnchor="middle" fill="#cbd5e1" fontSize="7.0" fontFamily="monospace">
            τ = R₂C = {live.tauSec.toFixed(2)} s
          </text>
          <text x="208" y="123" textAnchor="middle" fill="#6ee7b7" fontSize="6.8" fontFamily="monospace">
            V_Y = (N₂A/τ)B ∝ B
          </text>
        </HighlightGroup>

        {/* Secondary Pickup wire to RC Integrator */}
        <polyline
          points="162,188 172,188 172,130"
          fill="none"
          stroke={live.powerOn ? '#fbbf24' : '#475569'}
          strokeWidth="1.5"
        />

        {/* Bottom-Center: X-Y Signal Conversion Box */}
        <rect x="176" y="152" width="100" height="112" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.4" />
        <text x="226" y="168" textAnchor="middle" fill="#cbd5e1" fontSize="7.3" fontFamily="monospace" fontWeight="700">
          X–Y SIGNALS
        </text>
        <text x="226" y="185" textAnchor="middle" fill="#7dd3fc" fontSize="6.8" fontFamily="monospace">
          CH-X (V_X ∝ H)
        </text>
        <text x="226" y="199" textAnchor="middle" fill={live.powerOn ? '#38bdf8' : '#64748b'} fontSize="8.2" fontFamily="monospace" fontWeight="700">
          {live.powerOn && live.vXVolts !== null ? `${live.vXVolts.toFixed(3)} V` : '—'}
        </text>
        <text x="226" y="218" textAnchor="middle" fill="#fde68a" fontSize="6.8" fontFamily="monospace">
          CH-Y (V_Y ∝ B)
        </text>
        <text x="226" y="232" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="8.2" fontFamily="monospace" fontWeight="700">
          {live.powerOn && live.vYMv !== null ? `${live.vYMv.toFixed(1)} mV` : '—'}
        </text>
        <text x="226" y="253" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">
          W_h = ∮ H dB
        </text>

        {/* Wires into X-Y Oscilloscope */}
        <line x1="276" y1="82" x2="292" y2="82" stroke={live.powerOn ? '#34d399' : '#475569'} strokeWidth="1.8" />
        <line x1="276" y1="204" x2="292" y2="204" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.8" />

        {/* Right: X-Y Oscilloscope Displaying Live B-H Hysteresis Loop */}
        <HighlightGroup partKey="oscilloscopeXY">
          <rect
            x="292"
            y="34"
            width="206"
            height="230"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="395" y="49" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            OSCILLOSCOPE (X–Y MODE: B vs H)
          </text>

          {/* CRT Screen */}
          <rect
            x={scrX}
            y={scrY}
            width={scrW}
            height={scrH}
            rx="6"
            fill="#020617"
            stroke="#334155"
            strokeWidth="1.3"
          />

          {/* Graticule Axes */}
          <line x1={scrX + 6} y1={scrCy} x2={scrX + scrW - 6} y2={scrCy} stroke="#1e293b" strokeWidth="1.2" />
          <line x1={scrCx} y1={scrY + 6} x2={scrCx} y2={scrY + scrH - 6} stroke="#1e293b" strokeWidth="1.2" />
          <text x={scrX + scrW - 10} y={scrCy - 4} textAnchor="end" fill="#64748b" fontSize="7" fontFamily="monospace">
            +H
          </text>
          <text x={scrX + 10} y={scrCy - 4} textAnchor="start" fill="#64748b" fontSize="7" fontFamily="monospace">
            −H
          </text>
          <text x={scrCx + 5} y={scrY + 13} textAnchor="start" fill="#64748b" fontSize="7" fontFamily="monospace">
            +B
          </text>
          <text x={scrCx + 5} y={scrY + scrH - 6} textAnchor="start" fill="#64748b" fontSize="7" fontFamily="monospace">
            −B
          </text>

          {live.powerOn ? (
            <g>
              {/* Shaded loop interior */}
              <path d={loopPath} fill="#10b981" fillOpacity="0.14" stroke="#10b981" strokeWidth="2.1" />
              {/* Cursor crosshairs */}
              <line x1={curX} y1={scrY + 4} x2={curX} y2={scrY + scrH - 4} stroke="#fbbf24" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.6" />
              <line x1={scrX + 4} y1={curY} x2={scrX + scrW - 4} y2={curY} stroke="#fbbf24" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.6" />
              <circle cx={curX} cy={curY} r="4.5" fill="#fbbf24" stroke="#020617" strokeWidth="1.4" />
            </g>
          ) : (
            <g>
              <text x={scrCx} y={scrCy - 4} textAnchor="middle" fill="#64748b" fontSize="9.2" fontFamily="monospace" fontWeight="700">
                AC POWER OFF
              </text>
              <text x={scrCx} y={scrCy + 11} textAnchor="middle" fill="#475569" fontSize="7.0" fontFamily="monospace">
                Switch ON to display loop
              </text>
            </g>
          )}

          {/* Readouts beneath CRT screen */}
          <text x="348" y="224" textAnchor="middle" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            H (A/m)
          </text>
          <text
            x="348"
            y="239"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#475569'}
            fontSize="10.2"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="bh-svg-h"
          >
            {live.powerOn && live.hAm !== null ? live.hAm.toFixed(1) : '—'}
          </text>

          <text x="442" y="224" textAnchor="middle" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            B (Tesla)
          </text>
          <text
            x="442"
            y="239"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#475569'}
            fontSize="10.2"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="bh-svg-b"
          >
            {live.powerOn && live.bTesla !== null ? live.bTesla.toFixed(3) : '—'}
          </text>

          <text x="395" y="255" textAnchor="middle" fill="#fbbf24" fontSize="7.0" fontFamily="monospace">
            Cursor φ = {live.phaseDeg.toFixed(1)}° ({live.branch === 'upper' ? 'Upper ↓' : 'Lower ↑'})
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text
              x="651"
              y="40"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="0.5"
            >
              X–Y OSCILLOSCOPE READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : '#052e16'}
              stroke={!live.powerOn ? '#f43f5e' : '#10b981'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : '#34d399'}
              fontSize="10.4"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'AC SUPPLY OFF'
                : `H = ${live.hAm!.toFixed(1)} · B = ${live.bTesla!.toFixed(3)} T`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace">
              {live.powerOn
                ? `Phase φ = ${live.phaseDeg.toFixed(1)}° (${live.branch === 'upper' ? 'Upper descending' : 'Lower ascending'})`
                : 'Switch AC Supply ON to trace loop'}
            </text>

            {[
              {
                k: 'Field H (A/m):',
                v: live.powerOn && live.hAm !== null ? `${live.hAm.toFixed(1)} A/m` : '—',
                c: live.powerOn ? '#38bdf8' : '#64748b',
              },
              {
                k: 'Flux Density B:',
                v: live.powerOn && live.bTesla !== null ? `${live.bTesla.toFixed(3)} T` : '—',
                c: live.powerOn ? '#34d399' : '#64748b',
              },
              {
                k: 'CRO X-Input V_X:',
                v: live.powerOn && live.vXVolts !== null ? `${live.vXVolts.toFixed(3)} V` : '—',
                c: '#fde68a',
              },
              {
                k: 'CRO Y-Input V_Y:',
                v: live.powerOn && live.vYMv !== null ? `${live.vYMv.toFixed(2)} mV` : '—',
                c: '#a7f3d0',
              },
              {
                k: 'RC Integrator τ:',
                v: `${live.tauSec.toFixed(2)} s (${live.acFreqHz} Hz)`,
                c: '#cbd5e1',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="766"
                  y="0"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="9.8"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {row.v}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
