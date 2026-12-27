import React, { useMemo } from 'react';
import { HcoLiveState, formatHcoFreqKhz } from '../utils/hartleyColpitts';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface HartleyColpittsSvgProps {
  live: HcoLiveState;
}

export const HartleyColpittsSvg: React.FC<HartleyColpittsSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const isHartley = live.mode === 'hartley';

  const scopeX = 354;
  const scopeY = 72;
  const scopeW = 140;
  const scopeH = 116;
  const scopeMidY = scopeY + scopeH / 2;

  const { wavePath, tStartX, tEndX } = useMemo(() => {
    if (!live.powerOn || !live.isValidInput || live.measuredFreqKhz <= 0) {
      return { wavePath: '', tStartX: scopeX + 20, tEndX: scopeX + 80 };
    }
    const samples = 80;
    const logFrac = Math.min(
      1,
      Math.max(0, (Math.log10(Math.max(1, live.measuredFreqKhz)) - 0.5) / 2.2)
    );
    const cycles = 2.1 + logFrac * 1.4;
    const amp = 34;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const x = scopeX + 8 + frac * (scopeW - 16);
      const y = scopeMidY - amp * Math.sin(frac * cycles * 2 * Math.PI);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const cycleWidth = (scopeW - 16) / cycles;
    const startX = scopeX + 8 + cycleWidth * 0.25;
    const endX = startX + cycleWidth;
    return { wavePath: pts.join(' '), tStartX: startX, tEndX: endX };
  }, [live.powerOn, live.isValidInput, live.measuredFreqKhz, scopeMidY]);

  const periodStr =
    live.powerOn && live.isValidInput
      ? `${live.periodUs.toFixed(live.periodUs >= 100 ? 1 : live.periodUs >= 10 ? 2 : 3)} μs`
      : '—';

  const statusText = !live.powerOn
    ? 'POWER OFF'
    : !live.isValidInput
    ? 'INVALID L / C'
    : `${isHartley ? 'HARTLEY' : 'COLPITTS'} · ${formatHcoFreqKhz(live.measuredFreqKhz)}`;

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : !live.isValidInput
    ? 'amber'
    : 'emerald';

  const mobilePanel = (
    <MobileReadoutPanel
      title={`${isHartley ? 'HARTLEY' : 'COLPITTS'} OSCILLATOR READOUT`}
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON the +12 V DC supply to start LC tank oscillations.'
          : !live.isValidInput
          ? 'Enter valid tank L (mH) and C (nF) values.'
          : `Tank L_eq = ${live.lEqMh.toFixed(2)} mH, C_eq = ${live.cEqNf.toFixed(2)} nF → T = ${periodStr}, f = ${formatHcoFreqKhz(live.measuredFreqKhz)}.`
      }
      hintHighlight={live.powerOn && live.isValidInput}
      items={[
        { label: 'L_eq (mH)', value: live.isValidInput ? `${live.lEqMh.toFixed(2)} mH` : '—', tone: 'amber' },
        { label: 'C_eq (nF)', value: live.isValidInput ? `${live.cEqNf.toFixed(2)} nF` : '—', tone: 'sky' },
        { label: 'Period T', value: periodStr, tone: live.powerOn ? 'emerald' : 'slate' },
        {
          label: 'Measured f',
          value: live.powerOn && live.isValidInput ? formatHcoFreqKhz(live.measuredFreqKhz) : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  const wireV = live.powerOn ? '#38bdf8' : '#475569';
  const wireSig = live.powerOn ? '#10b981' : '#475569';
  const wireTank = live.powerOn ? '#f59e0b' : '#475569';

  return (
    <ApparatusDiagramFrame
      title="Hartley and Colpitts LC Transistor Oscillator Schematic & Oscilloscope"
      testIdPrefix="hco"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Transistor LC oscillator switchable between Hartley tapped-inductor tank and Colpitts split-capacitor tank with oscilloscope display"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Title */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.7"
        >
          {isHartley ? 'HARTLEY LC OSCILLATOR (TAPPED L₁, L₂)' : 'COLPITTS LC OSCILLATOR (SPLIT C₁, C₂)'} · {live.powerOn ? 'ON' : 'OFF'}
        </text>

        {/* +12V DC Rail & Ground */}
        <HighlightGroup partKey="dcSupply">
          <rect
            x="166"
            y="32"
            width="68"
            height="19"
            rx="4"
            fill="#111827"
            stroke={wireV}
            strokeWidth="1.4"
          />
          <text
            x="200"
            y="44.5"
            textAnchor="middle"
            fill={live.powerOn ? '#38bdf8' : '#94a3b8'}
            fontSize="9"
            fontFamily="monospace"
            fontWeight="700"
          >
            +12 V DC
          </text>
          {/* RF Choke from +12V down to Collector */}
          <line x1="200" y1="51" x2="200" y2="62" stroke={wireV} strokeWidth="1.8" />
          <path
            d="M 200 62 C 209 62 209 70 200 70 C 209 70 209 78 200 78 C 209 78 209 86 200 86"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <text x="215" y="77" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            RFC
          </text>
          <line x1="200" y1="86" x2="200" y2="96" stroke={wireSig} strokeWidth="1.8" />

          {/* Ground bus */}
          <line x1="168" y1="246" x2="324" y2="246" stroke="#64748b" strokeWidth="2" />
          <line x1="200" y1="246" x2="200" y2="255" stroke="#64748b" strokeWidth="2" />
          <line x1="189" y1="255" x2="211" y2="255" stroke="#64748b" strokeWidth="2" />
          <line x1="194" y1="260" x2="206" y2="260" stroke="#64748b" strokeWidth="1.6" />
          <text x="200" y="272" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            GND
          </text>
        </HighlightGroup>

        {/* Common-Emitter NPN Transistor Stage */}
        <HighlightGroup partKey="transistorStage">
          {/* Transistor circle */}
          <circle
            cx="180"
            cy="118"
            r="22"
            fill="#0f172a"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="1.8"
          />
          <line x1="173" y1="106" x2="173" y2="130" stroke="#e2e8f0" strokeWidth="2.8" />
          <line x1="142" y1="118" x2="173" y2="118" stroke={wireTank} strokeWidth="2" />
          <line x1="173" y1="112" x2="200" y2="100" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="173" y1="124" x2="200" y2="136" stroke="#e2e8f0" strokeWidth="2" />
          <polygon points="197,135 188,127 185,134" fill="#10b981" />
          <text x="150" y="110" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            B
          </text>
          <text x="207" y="106" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            C
          </text>
          <text x="207" y="139" fill="#38bdf8" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            E
          </text>
          <text x="148" y="148" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            NPN BJT
          </text>

          {/* Emitter down to GND */}
          <line x1="200" y1="136" x2="200" y2="158" stroke="#94a3b8" strokeWidth="1.8" />
          {/* Collector output to Oscilloscope & right side of LC tank */}
          <line x1="200" y1="96" x2="354" y2="96" stroke={wireSig} strokeWidth="2.2" />
          <circle cx="294" cy="96" r="3" fill={wireSig} />
          <text x="322" y="88" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="700">
            RF Out
          </text>
        </HighlightGroup>

        {/* Switchable LC Tank Feedback Network (Hartley vs Colpitts) */}
        <HighlightGroup partKey="lcTank">
          {/* Tank box border */}
          <rect
            x="40"
            y="162"
            width="284"
            height="74"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? '#f59e0b' : '#334155'}
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />
          <text
            x="180"
            y="176"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="7.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            {isHartley
              ? `HARTLEY · L₁=${live.l1Mh.toFixed(2)} L₂=${live.l2Mh.toFixed(2)}mH, C=${live.cTankNf.toFixed(1)}nF`
              : `COLPITTS · L=${live.lTankMh.toFixed(2)}mH, C₁=${live.c1Nf.toFixed(1)} C₂=${live.c2Nf.toFixed(1)}nF`}
          </text>

          {/* Left feedback vertical wire from Tank left node (x=66) up to Base (x=142, y=118) */}
          <line x1="66" y1="194" x2="66" y2="118" stroke={wireTank} strokeWidth="1.8" />
          <line x1="66" y1="118" x2="142" y2="118" stroke={wireTank} strokeWidth="1.8" />
          {/* Right collector feed vertical wire down to Tank right node (x=294) */}
          <line x1="294" y1="96" x2="294" y2="194" stroke={wireTank} strokeWidth="1.8" />

          {/* Upper branch of parallel LC tank (y=194) & Lower branch (y=222) */}
          <line x1="66" y1="194" x2="66" y2="222" stroke={wireTank} strokeWidth="1.6" />
          <line x1="294" y1="194" x2="294" y2="222" stroke={wireTank} strokeWidth="1.6" />

          {isHartley ? (
            /* HARTLEY: Top branch = Tapped Inductor L1 + L2 (center tap grounded); Bottom branch = Capacitor C */
            <>
              <line x1="66" y1="194" x2="96" y2="194" stroke={wireTank} strokeWidth="1.8" />
              {/* Coil L1 */}
              <path
                d="M 96 194 C 96 184 110 184 110 194 C 110 184 124 184 124 194 C 124 184 138 184 138 194"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
              />
              <text x="117" y="208" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                L₁
              </text>
              {/* Center tap to ground */}
              <line x1="138" y1="194" x2="218" y2="194" stroke={wireTank} strokeWidth="1.8" />
              <circle cx="178" cy="194" r="3" fill="#38bdf8" />
              <line x1="178" y1="194" x2="178" y2="246" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
              {/* Coil L2 */}
              <path
                d="M 218 194 C 218 184 232 184 232 194 C 232 184 246 184 246 194 C 246 184 260 184 260 194"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
              />
              <text x="239" y="208" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                L₂
              </text>
              <line x1="260" y1="194" x2="294" y2="194" stroke={wireTank} strokeWidth="1.8" />

              {/* Bottom branch: Single tuning capacitor C */}
              <line x1="66" y1="222" x2="173" y2="222" stroke="#38bdf8" strokeWidth="1.6" />
              <line x1="173" y1="213" x2="173" y2="231" stroke="#38bdf8" strokeWidth="2.4" />
              <line x1="183" y1="213" x2="183" y2="231" stroke="#38bdf8" strokeWidth="2.4" />
              <line x1="183" y1="222" x2="294" y2="222" stroke="#38bdf8" strokeWidth="1.6" />
              <text x="200" y="232" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                C
              </text>
            </>
          ) : (
            /* COLPITTS: Top branch = Split Capacitors C1 + C2 (center tap grounded); Bottom branch = Single Inductor L */
            <>
              <line x1="66" y1="194" x2="114" y2="194" stroke="#38bdf8" strokeWidth="1.8" />
              {/* Capacitor C1 */}
              <line x1="114" y1="185" x2="114" y2="203" stroke="#38bdf8" strokeWidth="2.4" />
              <line x1="122" y1="185" x2="122" y2="203" stroke="#38bdf8" strokeWidth="2.4" />
              <text x="118" y="213" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                C₁
              </text>
              {/* Center tap to ground */}
              <line x1="122" y1="194" x2="234" y2="194" stroke="#38bdf8" strokeWidth="1.8" />
              <circle cx="178" cy="194" r="3" fill="#fbbf24" />
              <line x1="178" y1="194" x2="178" y2="246" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
              {/* Capacitor C2 */}
              <line x1="234" y1="185" x2="234" y2="203" stroke="#38bdf8" strokeWidth="2.4" />
              <line x1="242" y1="185" x2="242" y2="203" stroke="#38bdf8" strokeWidth="2.4" />
              <text x="238" y="213" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                C₂
              </text>
              <line x1="242" y1="194" x2="294" y2="194" stroke="#38bdf8" strokeWidth="1.8" />

              {/* Bottom branch: Single inductor L */}
              <line x1="66" y1="224" x2="146" y2="224" stroke={wireTank} strokeWidth="1.6" />
              <path
                d="M 146 224 C 146 214 160 214 160 224 C 160 214 174 214 174 224 C 174 214 188 214 188 224 C 188 214 202 214 202 224"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
              />
              <line x1="202" y1="224" x2="294" y2="224" stroke={wireTank} strokeWidth="1.6" />
              <text x="216" y="233" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                L
              </text>
            </>
          )}
        </HighlightGroup>

        {/* Oscilloscope Output Display */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x={scopeX - 6}
            y="50"
            width={scopeW + 12}
            height="174"
            rx="8"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text
            x={scopeX + scopeW / 2}
            y="65"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            OSCILLOSCOPE (μs)
          </text>
          <rect
            x={scopeX}
            y={scopeY}
            width={scopeW}
            height={scopeH}
            rx="5"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          {[1, 2, 3].map((k) => (
            <line
              key={`hgx-${k}`}
              x1={scopeX + (scopeW * k) / 4}
              y1={scopeY}
              x2={scopeX + (scopeW * k) / 4}
              y2={scopeY + scopeH}
              stroke="#1e293b"
              strokeWidth="0.8"
            />
          ))}
          <line
            x1={scopeX}
            y1={scopeMidY}
            x2={scopeX + scopeW}
            y2={scopeMidY}
            stroke="#334155"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          {live.powerOn && live.isValidInput ? (
            <>
              <path
                d={wavePath}
                fill="none"
                stroke={isHartley ? '#10b981' : '#38bdf8'}
                strokeWidth="2.1"
              />
              <line x1={tStartX} y1={scopeY + 12} x2={tStartX} y2={scopeY + scopeH - 8} stroke="#fbbf24" strokeWidth="1" strokeDasharray="2 2" />
              <line x1={tEndX} y1={scopeY + 12} x2={tEndX} y2={scopeY + scopeH - 8} stroke="#fbbf24" strokeWidth="1" strokeDasharray="2 2" />
              <line x1={tStartX} y1={scopeY + 16} x2={tEndX} y2={scopeY + 16} stroke="#fbbf24" strokeWidth="1.3" />
              <text
                x={(tStartX + tEndX) / 2}
                y={scopeY + 12}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                T
              </text>
            </>
          ) : (
            <text
              x={scopeX + scopeW / 2}
              y={scopeMidY + 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="9"
              fontFamily="monospace"
            >
              {live.powerOn ? 'CHECK L / C' : 'DC POWER OFF'}
            </text>
          )}
          <text x={scopeX + 4} y="204" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            T = {periodStr}
          </text>
          <text x={scopeX + 4} y="216" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            f = {live.powerOn && live.isValidInput ? formatHcoFreqKhz(live.measuredFreqKhz) : '—'}
          </text>
        </HighlightGroup>

        {/* ========== DESKTOP RIGHT-HAND READOUT PANEL ========== */}
        {!isPhone && (
          <g>
            <rect
              x="524"
              y="16"
              width="258"
              height="252"
              rx="10"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.4"
            />
            <text
              x="653"
              y="38"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="1"
            >
              LC TANK READOUT
            </text>

            <rect
              x="540"
              y="48"
              width="226"
              height="44"
              rx="7"
              fill={!live.powerOn ? '#1f1220' : live.isValidInput ? '#062c24' : '#1e1b10'}
              stroke={!live.powerOn ? '#f43f5e' : live.isValidInput ? '#10b981' : '#f59e0b'}
              strokeWidth="1.3"
            />
            <text
              x="653"
              y="68"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.isValidInput ? '#34d399' : '#fcd34d'}
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {statusText}
            </text>
            <text
              x="653"
              y="84"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              {live.powerOn
                ? live.isValidInput
                  ? `${isHartley ? 'Tapped L₁+L₂' : 'Split C₁||C₂ series'} · Ready`
                  : 'Enter valid L and C'
                : 'Switch ON +12 V DC below'}
            </text>

            {[
              { label: 'Effective L_eq:', value: live.isValidInput ? `${live.lEqMh.toFixed(2)} mH` : '—', color: '#fbbf24' },
              { label: 'Effective C_eq:', value: live.isValidInput ? `${live.cEqNf.toFixed(2)} nF` : '—', color: '#38bdf8' },
              {
                label: '1 / √(L·C):',
                value: live.isValidInput ? `${live.invSqrtLc1e5.toFixed(2)}×10⁵ s⁻¹` : '—',
                color: '#e2e8f0',
              },
              { label: 'Period T:', value: periodStr, color: '#38bdf8' },
              {
                label: 'Measured f:',
                value: live.powerOn && live.isValidInput ? formatHcoFreqKhz(live.measuredFreqKhz) : '—',
                color: live.powerOn ? '#34d399' : '#64748b',
              },
            ].map((row, idx) => (
              <g key={row.label} transform={`translate(0, ${116 + idx * 28})`}>
                <text x="544" y="0" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                  {row.label}
                </text>
                <text
                  x="764"
                  y="0"
                  textAnchor="end"
                  fill={row.color}
                  fontSize="11.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {row.value}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
