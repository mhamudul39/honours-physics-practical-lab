import React from 'react';
import { CSR_MODES, CsrLiveState } from '../utils/counterShiftRegister';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface CounterShiftRegisterSvgProps {
  live: CsrLiveState;
}

export const CounterShiftRegisterSvg: React.FC<CounterShiftRegisterSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const modeSpec = CSR_MODES[live.mode];
  const wireClk = live.powerOn ? '#38bdf8' : '#475569';
  const wireData = live.powerOn ? '#f59e0b' : '#475569';

  const stages = [
    { label: 'FF3', qLabel: 'Q3 (MSB)', bit: live.bits.q3, weight: '8', x: 56 },
    { label: 'FF2', qLabel: 'Q2', bit: live.bits.q2, weight: '4', x: 162 },
    { label: 'FF1', qLabel: 'Q1', bit: live.bits.q1, weight: '2', x: 268 },
    { label: 'FF0', qLabel: 'Q0 (LSB)', bit: live.bits.q0, weight: '1', x: 374 },
  ];

  const mobilePanel = (
    <MobileReadoutPanel
      title="COUNTER / SHIFT REGISTER READOUT"
      status={{
        text: live.powerOn
          ? `CLK #${live.clockPulse} · ${live.binaryStr}₂ (${live.decimalVal})`
          : 'POWER OFF',
        tone: live.powerOn ? 'emerald' : 'slate',
      }}
      note={live.statusText}
      items={[
        { label: 'Mode', value: modeSpec.shortName, tone: 'sky' },
        { label: 'Clock Pulse', value: `CLK #${live.clockPulse}`, tone: 'amber' },
        { label: 'Binary Q3..Q0', value: live.powerOn ? `${live.binaryStr}₂` : '—', tone: live.powerOn ? 'emerald' : 'slate' },
        { label: 'Decimal / Hex', value: live.powerOn ? `${live.decimalVal} (0x${live.hexStr})` : '—', tone: live.powerOn ? 'amber' : 'slate' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="4-Bit JK Flip-Flop Binary Counter & Shift Register Trainer Board"
      testIdPrefix="csr"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="4-bit JK flip-flop counter and shift register apparatus showing four JK flip-flop stages Q3 to Q0, output LED lamps, manual clock pulse generator, serial data input switch, and +5 V power supply"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.5"
        >
          {modeSpec.shortName.toUpperCase()} · {live.powerOn ? `CLK #${live.clockPulse} · ${live.binaryStr}₂ (DEC ${live.decimalVal})` : 'POWER OFF'}
        </text>

        {/* Output LED Lamps Strip (Q3 Q2 Q1 Q0) */}
        <HighlightGroup partKey="outputLamps">
          {stages.map((st) => {
            const cx = st.x + 40;
            const lit = live.powerOn && st.bit === 1;
            return (
              <g key={`led-${st.label}`}>
                <line x1={cx} y1="68" x2={cx} y2="96" stroke={lit ? '#34d399' : '#475569'} strokeWidth="1.8" />
                {lit && (
                  <circle cx={cx} cy="52" r="15" fill="#10b981" fillOpacity="0.22" />
                )}
                <circle
                  cx={cx}
                  cy="52"
                  r="10"
                  fill={lit ? '#10b981' : '#1e293b'}
                  stroke={lit ? '#a7f3d0' : '#64748b'}
                  strokeWidth="1.8"
                  data-testid={`csr-lamp-${st.label.toLowerCase()}`}
                />
                <text
                  x={cx}
                  y="55.5"
                  textAnchor="middle"
                  fill={lit ? '#022c22' : '#94a3b8'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {live.powerOn ? st.bit : '0'}
                </text>
                <text
                  x={cx}
                  y="36"
                  textAnchor="middle"
                  fill={lit ? '#6ee7b7' : '#94a3b8'}
                  fontSize="8.2"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {st.qLabel}
                </text>
              </g>
            );
          })}
        </HighlightGroup>

        {/* Four JK Flip-Flop IC Blocks */}
        <HighlightGroup partKey="flipFlops">
          {/* Inter-stage wiring arrows depending on mode */}
          {[0, 1, 2].map((i) => {
            const leftX = stages[i].x + 80;
            const rightX = stages[i + 1].x;
            const midY = 128;
            const isLeftShift = live.mode === 'shift-left';
            const isCounter = live.mode === 'counter';
            return (
              <g key={`link-${i}`}>
                <line
                  x1={leftX}
                  y1={midY}
                  x2={rightX}
                  y2={midY}
                  stroke={isCounter ? '#64748b' : wireData}
                  strokeWidth="1.7"
                  strokeDasharray={isCounter ? '3 2' : undefined}
                />
                {live.mode === 'shift-right' && (
                  <polygon points={`${rightX},${midY} ${rightX - 7},${midY - 4} ${rightX - 7},${midY + 4}`} fill={wireData} />
                )}
                {isLeftShift && (
                  <polygon points={`${leftX},${midY} ${leftX + 7},${midY - 4} ${leftX + 7},${midY + 4}`} fill={wireData} />
                )}
                {isCounter && (
                  <polygon points={`${leftX},${midY} ${leftX + 7},${midY - 4} ${leftX + 7},${midY + 4}`} fill="#38bdf8" />
                )}
              </g>
            );
          })}

          {stages.map((st) => {
            const lit = live.powerOn && st.bit === 1;
            return (
              <g key={st.label}>
                <rect
                  x={st.x}
                  y="96"
                  width="80"
                  height="72"
                  rx="7"
                  fill="#111827"
                  stroke={lit ? '#34d399' : '#475569'}
                  strokeWidth="1.6"
                />
                <text x={st.x + 40} y="112" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                  JK {st.label}
                </text>
                <text x={st.x + 8} y="127" fill="#fbbf24" fontSize="8" fontFamily="monospace">
                  J={live.mode === 'counter' ? '1' : 'D'}
                </text>
                <text x={st.x + 8} y="156" fill="#fbbf24" fontSize="8" fontFamily="monospace">
                  K={live.mode === 'counter' ? '1' : "D'"}
                </text>
                <text x={st.x + 72} y="127" textAnchor="end" fill={lit ? '#34d399' : '#94a3b8'} fontSize="8.5" fontFamily="monospace" fontWeight="700">
                  Q={live.powerOn ? st.bit : '0'}
                </text>
                <text x={st.x + 72} y="156" textAnchor="end" fill="#64748b" fontSize="7.8" fontFamily="monospace">
                  2^{Math.log2(Number(st.weight))}={st.weight}
                </text>
                {/* Clock triangle at bottom center */}
                <polygon
                  points={`${st.x + 35},168 ${st.x + 45},168 ${st.x + 40},160`}
                  fill="none"
                  stroke={wireClk}
                  strokeWidth="1.4"
                />
              </g>
            );
          })}
        </HighlightGroup>

        {/* Common / Cascaded Clock Bus Line */}
        <HighlightGroup partKey="clockGen">
          <line x1="96" y1="186" x2="414" y2="186" stroke={wireClk} strokeWidth="1.8" />
          {stages.map((st) => (
            <line key={`clk-${st.label}`} x1={st.x + 40} y1="168" x2={st.x + 40} y2="186" stroke={wireClk} strokeWidth="1.6" />
          ))}
          <line x1="255" y1="186" x2="255" y2="206" stroke={wireClk} strokeWidth="1.8" />
          <rect x="180" y="206" width="150" height="52" rx="8" fill="#111827" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.6" />
          <text x="255" y="222" textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            CLOCK GENERATOR (CLK)
          </text>
          <text x="255" y="242" textAnchor="middle" fill={live.powerOn ? '#f8fafc' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
            Pulse #{live.clockPulse}
          </text>
          <text x="255" y="253" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Debounced Single-Step ↑
          </text>
        </HighlightGroup>

        {/* Left: Serial Input Switch (D_in) */}
        <HighlightGroup partKey="serialInput">
          <rect x="22" y="206" width="144" height="52" rx="8" fill="#111827" stroke={live.mode === 'counter' ? '#334155' : live.powerOn ? '#f59e0b' : '#475569'} strokeWidth="1.5" />
          <text x="94" y="222" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="700">
            SERIAL INPUT (D_in)
          </text>
          <text x="94" y="241" textAnchor="middle" fill={live.mode === 'counter' ? '#64748b' : live.powerOn ? '#fde68a' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {live.mode === 'counter' ? 'J = K = 1' : `D_in = ${live.serialIn}`}
          </text>
          <text x="94" y="253" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            {live.mode === 'counter' ? 'Toggle Mode Active' : live.mode === 'shift-right' ? 'Feeds Q3 → Q0' : 'Feeds Q0 → Q3'}
          </text>
        </HighlightGroup>

        {/* Right: +5V Logic Power Supply */}
        <HighlightGroup partKey="powerSupply">
          <rect x="344" y="206" width="144" height="52" rx="8" fill="#111827" stroke={live.powerOn ? '#10b981' : '#f43f5e'} strokeWidth="1.5" />
          <text x="416" y="222" textAnchor="middle" fill={live.powerOn ? '#6ee7b7' : '#fda4af'} fontSize="8" fontFamily="monospace" fontWeight="700">
            LOGIC SUPPLY (+5 V)
          </text>
          <text x="416" y="241" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#f43f5e'} fontSize="12" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? '+5.00 V ON' : '0.00 V OFF'}
          </text>
          <text x="416" y="253" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Dec: {live.powerOn ? `${live.decimalVal} (0x${live.hexStr})` : '—'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              DIGITAL LOGIC READOUT
            </text>
            <rect
              x="540"
              y="52"
              width="226"
              height="42"
              rx="6"
              fill={live.powerOn ? '#052e16' : '#1e1b2e'}
              stroke={live.powerOn ? '#10b981' : '#f43f5e'}
              strokeWidth="1.3"
            />
            <text x="653" y="70" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#fda4af'} fontSize="11" fontFamily="monospace" fontWeight="700">
              {live.powerOn ? `Q = ${live.binaryStr}₂ (DEC ${live.decimalVal})` : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
              {live.powerOn ? modeSpec.shortName : 'Switch +5 V logic supply ON'}
            </text>

            {[
              { k: 'Clock Pulse:', v: `CLK #${live.clockPulse}`, c: '#38bdf8' },
              { k: 'Binary Q3..Q0:', v: live.powerOn ? `${live.binaryStr}₂` : '—', c: '#34d399' },
              { k: 'Decimal Value:', v: live.powerOn ? `${live.decimalVal}` : '—', c: '#fbbf24' },
              { k: 'Hexadecimal:', v: live.powerOn ? `0x${live.hexStr}` : '—', c: '#fde68a' },
              { k: 'Serial Input:', v: live.mode === 'counter' ? 'J=K=1' : `D_in = ${live.serialIn}`, c: '#c4b5fd' },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="544" y="0" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="762" y="0" textAnchor="end" fill={row.c} fontSize="10.8" fontFamily="monospace" fontWeight="700">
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
