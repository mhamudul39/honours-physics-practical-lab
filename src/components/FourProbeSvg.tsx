import React from 'react';
import { WAFER_SAMPLES, FourProbeLiveState } from '../utils/fourProbe';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface FourProbeSvgProps {
  live: FourProbeLiveState;
}

export const FourProbeSvg: React.FC<FourProbeSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const sample = WAFER_SAMPLES[live.sampleId];

  // Visual wafer thickness scaled smoothly between 14 px (thin 0.1 mm) and 28 px (thick 5-10 mm)
  const waferH = Math.round(
    14 + Math.min(1, Math.max(0, Math.log10(Math.max(0.1, live.thicknessMm) / 0.1) / 2)) * 14
  );
  const waferY = 190;
  const baseY = waferY + waferH;

  // Four collinear probe x-coordinates (equal spacing = 42 px)
  const probeXs = [191, 233, 275, 317];

  const mobilePanel = (
    <MobileReadoutPanel
      title="FOUR-PROBE BENCH READOUT"
      status={{
        text: !live.powerOn
          ? 'SUPPLY OFF'
          : !live.validSetup
            ? 'CHECK SETUP'
            : `I = ${live.currentMa.toFixed(2)} mA · V = ${live.voltageMv!.toFixed(2)} mV`,
        tone: !live.powerOn ? 'slate' : !live.validSetup ? 'rose' : 'emerald',
      }}
      note={live.statusText}
      items={[
        {
          label: 'Outer Current I',
          value: live.powerOn ? `${live.currentMa.toFixed(2)} mA` : '0.00 mA',
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'Inner Voltage V',
          value: live.powerOn && live.voltageMv !== null ? `${live.voltageMv.toFixed(2)} mV` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'W / s · F(W/s)',
          value: `${live.wOverS.toFixed(3)} · ${live.correctionFactor.toFixed(4)}`,
          tone: 'amber',
        },
        {
          label: 'Wafer / s',
          value: `${sample.shortLabel} · ${live.probeSpacingCm.toFixed(2)} cm`,
          tone: 'sky',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Collinear Four-Probe Resistivity Apparatus — Constant Current Source, Wafer Stage & Millivoltmeter"
      testIdPrefix="fp"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Collinear four-probe apparatus showing constant current source connected to outer probes 1 and 4, high-impedance digital millivoltmeter across inner probes 2 and 3, semiconductor wafer of thickness W on an insulating base, and thickness correction readout"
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
          FOUR-PROBE · {sample.shortLabel.toUpperCase()} · s = {live.probeSpacingCm.toFixed(2)} cm · W = {live.thicknessMm.toFixed(2)} mm ·{' '}
          {live.powerOn ? 'POWER ON' : 'POWER OFF'}
        </text>

        {/* Left: Constant Current Source (Outer Probes 1 & 4) */}
        <HighlightGroup partKey="currentSource">
          <rect
            x="14"
            y="34"
            width="124"
            height="104"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.6"
          />
          <text x="76" y="50" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            CONSTANT CURRENT
          </text>
          <rect x="26" y="58" width="100" height="30" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="76"
            y="78"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#475569'}
            fontSize="12.2"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="fp-svg-current"
          >
            {live.powerOn ? `${live.currentMa.toFixed(2)} mA` : 'OFF'}
          </text>
          <text
            x="76"
            y="104"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#f43f5e'}
            fontSize="7.6"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'SUPPLY ACTIVE' : 'SUPPLY OFF'}
          </text>
          <text x="76" y="119" textAnchor="middle" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            Outer Probes 1 (+) &amp; 4 (−)
          </text>
          <text x="76" y="131" textAnchor="middle" fill="#64748b" fontSize="6.6" fontFamily="monospace">
            Regulated DC mA
          </text>
        </HighlightGroup>

        {/* Top Center: High-Impedance Digital Millivoltmeter (Inner Probes 2 & 3) */}
        <HighlightGroup partKey="voltmeter">
          <rect
            x="184"
            y="34"
            width="140"
            height="72"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="254" y="49" textAnchor="middle" fill="#fbbf24" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            MILLIVOLTMETER (HIGH-Z)
          </text>
          <rect x="198" y="55" width="112" height="28" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="254"
            y="74"
            textAnchor="middle"
            fill={live.powerOn && live.voltageMv !== null ? '#34d399' : '#475569'}
            fontSize="12.2"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="fp-svg-voltage"
          >
            {live.powerOn && live.voltageMv !== null ? `${live.voltageMv.toFixed(2)} mV` : '—'}
          </text>
          <text x="254" y="98" textAnchor="middle" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            Inner Probes 2 &amp; 3 (V)
          </text>
        </HighlightGroup>

        {/* Right: Thickness Correction Factor Box */}
        <HighlightGroup partKey="thicknessCorrection">
          <rect
            x="370"
            y="34"
            width="126"
            height="104"
            rx="8"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text x="433" y="50" textAnchor="middle" fill="#fbbf24" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            THICKNESS FACTOR
          </text>
          <text x="433" y="68" textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">
            W / s = {live.wOverS.toFixed(3)}
          </text>
          <text x="433" y="84" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            G₇(W/s) = {live.g7Factor.toFixed(3)}
          </text>
          <text x="433" y="102" textAnchor="middle" fill="#34d399" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            F = {live.correctionFactor.toFixed(4)}
          </text>
          <text x="433" y="119" textAnchor="middle" fill="#7dd3fc" fontSize="6.7" fontFamily="monospace">
            {live.thicknessRegime}
          </text>
          <text x="433" y="131" textAnchor="middle" fill="#64748b" fontSize="6.5" fontFamily="monospace">
            ρ = 2πs(V/I)·F(W/s)
          </text>
        </HighlightGroup>

        {/* Wiring: Inner Probes 2 & 3 straight up to Millivoltmeter */}
        <line
          x1={probeXs[1]}
          y1="106"
          x2={probeXs[1]}
          y2="146"
          stroke={live.powerOn ? '#fbbf24' : '#475569'}
          strokeWidth="1.6"
        />
        <line
          x1={probeXs[2]}
          y1="106"
          x2={probeXs[2]}
          y2="146"
          stroke={live.powerOn ? '#fbbf24' : '#475569'}
          strokeWidth="1.6"
        />
        <text x={probeXs[1] - 7} y="128" textAnchor="end" fill="#fbbf24" fontSize="7" fontFamily="monospace">
          V+
        </text>
        <text x={probeXs[2] + 7} y="128" textAnchor="start" fill="#fbbf24" fontSize="7" fontFamily="monospace">
          V−
        </text>

        {/* Wiring: Outer Probe 1 (+) to Constant Current Source right wall */}
        <polyline
          points={`138,120 ${probeXs[0]},120 ${probeXs[0]},146`}
          fill="none"
          stroke={live.powerOn ? '#38bdf8' : '#475569'}
          strokeWidth="1.8"
        />
        <text x="163" y="115" textAnchor="middle" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="7.2" fontFamily="monospace" fontWeight="700">
          +I
        </text>

        {/* Wiring: Outer Probe 4 (−) return loop cleanly around bottom to Constant Current Source */}
        <polyline
          points={`${probeXs[3]},146 ${probeXs[3]},120 356,120 356,262 76,262 76,138`}
          fill="none"
          stroke={live.powerOn ? '#38bdf8' : '#475569'}
          strokeWidth="1.8"
        />
        <text x="338" y="115" textAnchor="middle" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="7.2" fontFamily="monospace" fontWeight="700">
          −I
        </text>

        {/* Four Collinear Equal-Spaced Spring Probes */}
        <HighlightGroup partKey="probeHead">
          {/* Insulated probe holder bridge */}
          <rect
            x="170"
            y="146"
            width="168"
            height="14"
            rx="3.5"
            fill="#1e293b"
            stroke="#64748b"
            strokeWidth="1.3"
          />
          <text x="254" y="155.5" textAnchor="middle" fill="#e2e8f0" fontSize="6.9" fontFamily="monospace" fontWeight="700">
            COLLINEAR PROBE HEAD (4 PROBES)
          </text>

          {/* Probe needles 1, 2, 3, 4 */}
          {probeXs.map((px, idx) => {
            const isOuter = idx === 0 || idx === 3;
            const probeColor = isOuter
              ? live.powerOn
                ? '#38bdf8'
                : '#64748b'
              : live.powerOn
                ? '#fbbf24'
                : '#94a3b8';
            return (
              <g key={px}>
                <line x1={px} y1="160" x2={px} y2={waferY - 4} stroke={probeColor} strokeWidth="2.3" />
                <polygon
                  points={`${px - 3},${waferY - 5} ${px + 3},${waferY - 5} ${px},${waferY}`}
                  fill={probeColor}
                />
                <text
                  x={px + (idx === 0 ? -9 : 9)}
                  y="174"
                  textAnchor="middle"
                  fill={probeColor}
                  fontSize="7.4"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {/* Equal spacing s callouts between probes */}
          {[0, 1, 2].map((i) => {
            const mid = (probeXs[i] + probeXs[i + 1]) / 2;
            return (
              <text
                key={`sp-${i}`}
                x={mid}
                y="184"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="7.2"
                fontFamily="monospace"
              >
                s
              </text>
            );
          })}
        </HighlightGroup>

        {/* Semiconductor Wafer & Insulating Base */}
        <HighlightGroup partKey="waferSample">
          {/* Wafer slab */}
          <rect
            x="162"
            y={waferY}
            width="184"
            height={waferH}
            rx="2.5"
            fill="#1e293b"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="1.5"
          />

          {/* Current flow streamlines inside wafer when Power ON */}
          {live.powerOn && (
            <g opacity="0.85">
              <path
                d={`M ${probeXs[0]} ${waferY + 2} Q 254 ${waferY + waferH - 2} ${probeXs[3]} ${waferY + 2}`}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
              <path
                d={`M ${probeXs[0]} ${waferY + 2} Q 254 ${waferY + Math.round(waferH * 0.55)} ${probeXs[3]} ${waferY + 2}`}
                fill="none"
                stroke="#34d399"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {/* Wafer thickness dimension bracket on the left */}
          <line x1="150" y1={waferY} x2="156" y2={waferY} stroke="#fbbf24" strokeWidth="1.1" />
          <line x1="150" y1={baseY} x2="156" y2={baseY} stroke="#fbbf24" strokeWidth="1.1" />
          <line x1="153" y1={waferY} x2="153" y2={baseY} stroke="#fbbf24" strokeWidth="1.1" />
          <text
            x="146"
            y={waferY + waferH / 2 + 2.5}
            textAnchor="end"
            fill="#fde68a"
            fontSize="7.3"
            fontFamily="monospace"
            fontWeight="700"
          >
            W = {live.thicknessMm.toFixed(2)} mm
          </text>

          {/* Insulating (non-conducting) base plate */}
          <rect
            x="150"
            y={baseY}
            width="208"
            height="11"
            rx="2"
            fill="#334155"
            stroke="#475569"
            strokeWidth="1.1"
          />
          <text
            x="254"
            y={baseY + 24}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="7.1"
            fontFamily="monospace"
            fontWeight="600"
          >
            {sample.shortLabel.toUpperCase()} ON INSULATING BASE (s = {live.probeSpacingCm.toFixed(2)} cm)
          </text>
        </HighlightGroup>

        {/* Bottom Right Info Card inside mobile view */}
        <rect x="370" y="156" width="126" height="94" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.4" />
        <text x="433" y="173" textAnchor="middle" fill="#fbbf24" fontSize="7.3" fontFamily="monospace" fontWeight="700">
          FOUR-PROBE LAW
        </text>
        <text x="433" y="191" textAnchor="middle" fill="#f8fafc" fontSize="8.2" fontFamily="monospace" fontWeight="700">
          ρ = 2πs(V/I)·F
        </text>
        <text x="433" y="207" textAnchor="middle" fill="#34d399" fontSize="8.0" fontFamily="monospace" fontWeight="700">
          σ = 1 / ρ
        </text>
        <text x="433" y="224" textAnchor="middle" fill="#94a3b8" fontSize="6.7" fontFamily="monospace">
          mV / mA = V / A (Ω)
        </text>
        <text x="433" y="238" textAnchor="middle" fill="#64748b" fontSize="6.5" fontFamily="monospace">
          Slope m = dV / dI
        </text>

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
              FOUR-PROBE READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : live.validSetup ? '#052e16' : '#3b0a18'}
              stroke={!live.powerOn ? '#f43f5e' : live.validSetup ? '#10b981' : '#f43f5e'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.validSetup ? '#34d399' : '#fda4af'}
              fontSize="10.6"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'CURRENT SUPPLY OFF'
                : live.validSetup
                  ? `V = ${live.voltageMv!.toFixed(2)} mV`
                  : 'INVALID SETUP'}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
              {live.powerOn
                ? `Outer Current I = ${live.currentMa.toFixed(2)} mA (Probes 1→4)`
                : 'Switch Supply ON to measure V'}
            </text>

            {[
              {
                k: 'Outer Current I:',
                v: live.powerOn ? `${live.currentMa.toFixed(2)} mA` : '0.00 mA',
                c: live.powerOn ? '#38bdf8' : '#64748b',
              },
              {
                k: 'Inner Voltage V:',
                v: live.powerOn && live.voltageMv !== null ? `${live.voltageMv.toFixed(2)} mV` : '—',
                c: live.powerOn ? '#34d399' : '#64748b',
              },
              {
                k: 'Probe Spacing s:',
                v: `${live.probeSpacingCm.toFixed(2)} cm`,
                c: '#fde68a',
              },
              {
                k: 'Wafer Thickness W:',
                v: `${live.thicknessMm.toFixed(2)} mm`,
                c: '#cbd5e1',
              },
              {
                k: 'Correction F(W/s):',
                v: live.correctionFactor.toFixed(4),
                c: '#a7f3d0',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="9.6" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="766"
                  y="0"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="10"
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
