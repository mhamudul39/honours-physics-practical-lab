import React from 'react';
import { MUX_MODES, MuxLiveState } from '../utils/muxDemux';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface MuxDemuxSvgProps {
  live: MuxLiveState;
}

export const MuxDemuxSvg: React.FC<MuxDemuxSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const modeSpec = MUX_MODES[live.mode];
  const isMux = live.mode === 'mux';

  const inputYs = [62, 100, 138, 176];
  const muxInputBits = [
    { key: 'I0', val: live.muxInputs.i0, y: inputYs[0] },
    { key: 'I1', val: live.muxInputs.i1, y: inputYs[1] },
    { key: 'I2', val: live.muxInputs.i2, y: inputYs[2] },
    { key: 'I3', val: live.muxInputs.i3, y: inputYs[3] },
  ];
  const demuxOutBits = [
    { key: 'Y0', val: live.demuxOutputs.y0, y: inputYs[0] },
    { key: 'Y1', val: live.demuxOutputs.y1, y: inputYs[1] },
    { key: 'Y2', val: live.demuxOutputs.y2, y: inputYs[2] },
    { key: 'Y3', val: live.demuxOutputs.y3, y: inputYs[3] },
  ];

  const activeY = inputYs[live.selectIndex];
  const activeColor = live.powerOn
    ? live.routedInput === 1
      ? '#34d399'
      : '#38bdf8'
    : '#475569';

  const mobilePanel = (
    <MobileReadoutPanel
      title="MUX / DEMUX LOGIC READOUT"
      status={{
        text: live.powerOn
          ? `S₁S₀=${live.selectCode} · ${live.activeChannelLabel}`
          : 'POWER OFF',
        tone: live.powerOn ? 'emerald' : 'slate',
      }}
      note={live.statusText}
      items={[
        { label: 'Mode', value: modeSpec.shortName, tone: 'sky' },
        { label: 'Select S₁S₀', value: `${live.selectCode} (Ch ${live.selectIndex})`, tone: 'amber' },
        {
          label: isMux ? 'Output Y' : 'Outputs Y₀..Y₃',
          value: live.powerOn
            ? isMux
              ? `Y = ${live.muxOutputY}`
              : `${live.demuxOutputs.y0}${live.demuxOutputs.y1}${live.demuxOutputs.y2}${live.demuxOutputs.y3}`
            : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Routed Bit',
          value: live.powerOn ? `${live.routedInput}` : '—',
          tone: live.powerOn ? 'amber' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="4-to-1 Multiplexer & 1-to-4 Demultiplexer Digital Logic Trainer"
      testIdPrefix="mux"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="4-to-1 multiplexer and 1-to-4 demultiplexer schematic showing data input switches, trapezoid logic IC with active channel routing, select switches S1 and S0, output LED indicators, and +5 V supply"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header Banner */}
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
          {modeSpec.icLabel} · {live.powerOn ? `S₁S₀ = ${live.selectCode} (${live.activeChannelLabel})` : 'POWER OFF'}
        </text>

        {/* Left Side: Data Inputs */}
        <HighlightGroup partKey="dataInputs">
          {isMux ? (
            muxInputBits.map((inp, idx) => {
              const isSelected = idx === live.selectIndex;
              const wireStroke = live.powerOn && isSelected ? activeColor : '#475569';
              return (
                <g key={inp.key}>
                  <rect
                    x="22"
                    y={inp.y - 13}
                    width="92"
                    height="26"
                    rx="6"
                    fill={live.powerOn && isSelected ? '#0f2937' : '#111827'}
                    stroke={live.powerOn && isSelected ? activeColor : '#475569'}
                    strokeWidth={isSelected ? '1.8' : '1.2'}
                  />
                  <text
                    x="32"
                    y={inp.y + 4}
                    fill={isSelected ? '#f8fafc' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {inp.key}
                  </text>
                  <text
                    x="104"
                    y={inp.y + 4}
                    textAnchor="end"
                    fill={inp.val === 1 ? '#34d399' : '#94a3b8'}
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    = {inp.val}
                  </text>
                  <line
                    x1="114"
                    y1={inp.y}
                    x2="180"
                    y2={inp.y}
                    stroke={wireStroke}
                    strokeWidth={isSelected ? '2.4' : '1.4'}
                  />
                </g>
              );
            })
          ) : (
            <g>
              <rect
                x="22"
                y="98"
                width="98"
                height="44"
                rx="7"
                fill={live.powerOn ? '#0f2937' : '#111827'}
                stroke={live.powerOn ? activeColor : '#475569'}
                strokeWidth="1.8"
              />
              <text x="71" y="116" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace" fontWeight="700">
                SERIAL INPUT
              </text>
              <text
                x="71"
                y="133"
                textAnchor="middle"
                fill={live.dIn === 1 ? '#34d399' : '#94a3b8'}
                fontSize="11.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                D_in = {live.dIn}
              </text>
              <line
                x1="120"
                y1="120"
                x2="180"
                y2="120"
                stroke={live.powerOn ? activeColor : '#475569'}
                strokeWidth="2.4"
              />
            </g>
          )}
        </HighlightGroup>

        {/* Center: Trapezoid 4:1 MUX or 1:4 DEMUX IC */}
        <HighlightGroup partKey="muxBlock">
          {isMux ? (
            <g>
              <polygon
                points="180,42 330,72 330,168 180,198"
                fill="#111827"
                stroke={live.powerOn ? '#38bdf8' : '#475569'}
                strokeWidth="2"
              />
              {/* Internal active routing path from selected input to output */}
              <path
                d={`M 180 ${activeY} C 235 ${activeY}, 275 120, 330 120`}
                fill="none"
                stroke={activeColor}
                strokeWidth={live.powerOn ? '2.8' : '1.5'}
                strokeDasharray={live.powerOn ? undefined : '4 3'}
                data-testid="mux-active-path"
              />
              <circle cx="180" cy={activeY} r="4" fill={activeColor} />
              <circle cx="330" cy="120" r="4" fill={activeColor} />
              <rect x="206" y="84" width="98" height="36" rx="5" fill="#0b1120" fillOpacity="0.92" stroke="#1e293b" strokeWidth="1" />
              <text x="255" y="100" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace" fontWeight="700">
                4-to-1 MUX
              </text>
              <text x="255" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
                IC 74153
              </text>
              <rect x="204" y="132" width="102" height="20" rx="4" fill="#0b1120" fillOpacity="0.94" stroke="#334155" strokeWidth="1" />
              <text x="255" y="145" textAnchor="middle" fill="#fbbf24" fontSize="8.8" fontFamily="monospace" fontWeight="700">
                {live.powerOn ? `Active: I${live.selectIndex} → Y` : 'Standby'}
              </text>
            </g>
          ) : (
            <g>
              <polygon
                points="180,72 330,42 330,198 180,168"
                fill="#111827"
                stroke={live.powerOn ? '#38bdf8' : '#475569'}
                strokeWidth="2"
              />
              {/* Internal active routing path from D_in to active Y_k */}
              <path
                d={`M 180 120 C 235 120, 275 ${activeY}, 330 ${activeY}`}
                fill="none"
                stroke={activeColor}
                strokeWidth={live.powerOn ? '2.8' : '1.5'}
                strokeDasharray={live.powerOn ? undefined : '4 3'}
                data-testid="mux-active-path"
              />
              <circle cx="180" cy="120" r="4" fill={activeColor} />
              <circle cx="330" cy={activeY} r="4" fill={activeColor} />
              <rect x="206" y="84" width="98" height="36" rx="5" fill="#0b1120" fillOpacity="0.92" stroke="#1e293b" strokeWidth="1" />
              <text x="255" y="100" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace" fontWeight="700">
                1-to-4 DEMUX
              </text>
              <text x="255" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
                IC 74139
              </text>
              <rect x="204" y="132" width="102" height="20" rx="4" fill="#0b1120" fillOpacity="0.94" stroke="#334155" strokeWidth="1" />
              <text x="255" y="145" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                {live.powerOn ? `Active: D → Y${live.selectIndex}` : 'Standby'}
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Right Side: Output LED Indicator(s) */}
        <HighlightGroup partKey="outputLamps">
          {isMux ? (
            <g>
              <line
                x1="330"
                y1="120"
                x2="392"
                y2="120"
                stroke={live.powerOn && live.muxOutputY === 1 ? '#34d399' : '#475569'}
                strokeWidth="2.4"
              />
              {live.powerOn && live.muxOutputY === 1 && (
                <circle cx="426" cy="120" r="24" fill="#10b981" fillOpacity="0.22" />
              )}
              <circle
                cx="426"
                cy="120"
                r="16"
                fill={live.powerOn && live.muxOutputY === 1 ? '#10b981' : '#1e293b'}
                stroke={live.powerOn && live.muxOutputY === 1 ? '#a7f3d0' : '#64748b'}
                strokeWidth="2"
                data-testid="mux-output-lamp"
              />
              <text
                x="426"
                y="124.5"
                textAnchor="middle"
                fill={live.powerOn && live.muxOutputY === 1 ? '#022c22' : '#94a3b8'}
                fontSize="13"
                fontFamily="monospace"
                fontWeight="700"
              >
                {live.powerOn ? live.muxOutputY : '0'}
              </text>
              <text x="426" y="92" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                OUTPUT Y
              </text>
              <text x="426" y="152" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                {live.powerOn ? (live.muxOutputY === 1 ? 'HIGH (+5V)' : 'LOW (0V)') : 'OFF'}
              </text>
            </g>
          ) : (
            demuxOutBits.map((out, idx) => {
              const isSelected = idx === live.selectIndex;
              const lit = live.powerOn && out.val === 1;
              return (
                <g key={out.key}>
                  <line
                    x1="330"
                    y1={out.y}
                    x2="394"
                    y2={out.y}
                    stroke={lit ? '#34d399' : isSelected && live.powerOn ? '#38bdf8' : '#475569'}
                    strokeWidth={isSelected ? '2.4' : '1.4'}
                  />
                  {lit && <circle cx="416" cy={out.y} r="14" fill="#10b981" fillOpacity="0.22" />}
                  <circle
                    cx="416"
                    cy={out.y}
                    r="10"
                    fill={lit ? '#10b981' : '#1e293b'}
                    stroke={lit ? '#a7f3d0' : isSelected ? '#38bdf8' : '#64748b'}
                    strokeWidth="1.7"
                    data-testid={`mux-demux-lamp-${idx}`}
                  />
                  <text
                    x="416"
                    y={out.y + 3.5}
                    textAnchor="middle"
                    fill={lit ? '#022c22' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {live.powerOn ? out.val : '0'}
                  </text>
                  <text
                    x="436"
                    y={out.y + 3.5}
                    fill={lit ? '#6ee7b7' : isSelected ? '#7dd3fc' : '#94a3b8'}
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {out.key}
                  </text>
                </g>
              );
            })
          )}
        </HighlightGroup>

        {/* Bottom Center: Select Line Switches S1 & S0 */}
        <HighlightGroup partKey="selectLines">
          <line x1="230" y1="183" x2="230" y2="212" stroke={live.powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.8" />
          <line x1="280" y1="183" x2="280" y2="212" stroke={live.powerOn ? '#fbbf24' : '#475569'} strokeWidth="1.8" />
          <rect
            x="170"
            y="212"
            width="170"
            height="50"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="255" y="227" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            SELECT LINES (S₁, S₀)
          </text>
          <text x="255" y="244" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace" fontWeight="700">
            S₁ = {live.s1} · S₀ = {live.s0}
          </text>
          <text x="255" y="256" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
            Address {live.selectCode}₂ → Channel {live.selectIndex}
          </text>
        </HighlightGroup>

        {/* Bottom Left: Strobe / Enable Pin Status */}
        <rect x="22" y="212" width="134" height="50" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.3" />
        <text x="89" y="228" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace" fontWeight="700">
          ENABLE / STROBE
        </text>
        <text x="89" y="244" textAnchor="middle" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="10.5" fontFamily="monospace" fontWeight="700">
          G̅ = 0 (Active)
        </text>
        <text x="89" y="256" textAnchor="middle" fill="#64748b" fontSize="7.3" fontFamily="monospace">
          IC Outputs Enabled
        </text>

        {/* Bottom Right: +5 V Power Supply */}
        <HighlightGroup partKey="powerSupply">
          <rect
            x="354"
            y="212"
            width="138"
            height="50"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.5"
          />
          <text x="423" y="228" textAnchor="middle" fill={live.powerOn ? '#6ee7b7' : '#fda4af'} fontSize="8" fontFamily="monospace" fontWeight="700">
            DC SUPPLY (+5 V)
          </text>
          <text x="423" y="244" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#f43f5e'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? '+5.00 V ON' : '0.00 V OFF'}
          </text>
          <text x="423" y="256" textAnchor="middle" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
            TTL Logic Reference
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              COMBINATIONAL READOUT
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
              {live.powerOn ? `${live.activeChannelLabel} (Bit ${live.routedInput})` : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
              {live.powerOn ? `Select S₁S₀ = ${live.selectCode}₂ (Ch ${live.selectIndex})` : 'Switch +5 V logic supply ON'}
            </text>

            {[
              { k: 'Circuit Mode:', v: modeSpec.shortName, c: '#38bdf8' },
              { k: 'Select S₁S₀:', v: `${live.selectCode}₂ (Ch ${live.selectIndex})`, c: '#fbbf24' },
              {
                k: isMux ? 'Inputs I₀..I₃:' : 'Input D_in:',
                v: isMux
                  ? `${live.muxInputs.i0}${live.muxInputs.i1}${live.muxInputs.i2}${live.muxInputs.i3}`
                  : `${live.dIn}`,
                c: '#fde68a',
              },
              {
                k: isMux ? 'Output Y:' : 'Outputs Y₀..Y₃:',
                v: live.powerOn
                  ? isMux
                    ? `${live.muxOutputY}`
                    : `${live.demuxOutputs.y0}${live.demuxOutputs.y1}${live.demuxOutputs.y2}${live.demuxOutputs.y3}`
                  : '—',
                c: '#34d399',
              },
              {
                k: 'Active Path:',
                v: live.powerOn ? live.activeChannelLabel : '—',
                c: '#c4b5fd',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="544" y="0" fill="#94a3b8" fontSize="10.2" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="762" y="0" textAnchor="end" fill={row.c} fontSize="10.5" fontFamily="monospace" fontWeight="700">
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
