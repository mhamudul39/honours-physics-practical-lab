import React from 'react';
import { ADCDAC_MODES, AdcDacLiveState } from '../utils/adcDac';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface AdcDacSvgProps {
  live: AdcDacLiveState;
}

export const AdcDacSvg: React.FC<AdcDacSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const isDac = live.mode === 'dac';
  const modeSpec = ADCDAC_MODES[live.mode];
  const rowYs = [62, 100, 138, 176];
  const bitLabels = ['B3 (8)', 'B2 (4)', 'B1 (2)', 'B0 (1)'];
  const adcLabels = ['D3 (MSB)', 'D2', 'D1', 'D0 (LSB)'];

  const mobilePanel = (
    <MobileReadoutPanel
      title="ADC / DAC CONVERTER READOUT"
      status={{
        text: live.powerOn
          ? isDac
            ? `${live.binaryStr}₂ → ${live.vOut.toFixed(4)} V`
            : `${live.vIn.toFixed(2)} V → ${live.binaryStr}₂ (${live.code})`
          : 'POWER OFF',
        tone: live.powerOn ? 'emerald' : 'slate',
      }}
      note={live.statusText}
      items={[
        { label: 'Mode', value: modeSpec.shortName, tone: 'sky' },
        { label: 'V_ref', value: `${live.vRef.toFixed(1)} V`, tone: 'amber' },
        {
          label: isDac ? 'Digital Code' : 'Analog V_in',
          value: isDac ? `${live.binaryStr}₂ (${live.code})` : `${live.vIn.toFixed(2)} V`,
          tone: 'sky',
        },
        {
          label: isDac ? 'Output V_out' : 'Output Code',
          value: live.powerOn
            ? isDac
              ? `${live.vOut.toFixed(4)} V`
              : `${live.binaryStr}₂ (${live.code})`
            : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="4-Bit R-2R Ladder DAC & 4-Bit Flash / SAR ADC Bench"
      testIdPrefix="adcdac"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="4-bit R-2R ladder DAC and 4-bit ADC circuit apparatus showing input stage, converter core, voltmeter or LED output lamps, reference voltage rail, and DC power supply"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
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
          {modeSpec.shortName.toUpperCase()} · V_ref = {live.vRef.toFixed(1)} V ·{' '}
          {live.powerOn
            ? isDac
              ? `${live.binaryStr}₂ → ${live.vOut.toFixed(4)} V`
              : `${live.vIn.toFixed(2)} V → ${live.binaryStr}₂`
            : 'POWER OFF'}
        </text>

        {/* Left Input Stage */}
        <HighlightGroup partKey="inputStage">
          {isDac ? (
            live.bits.map((bit, idx) => {
              const y = rowYs[idx];
              const lit = live.powerOn && bit === 1;
              return (
                <g key={bitLabels[idx]}>
                  <rect
                    x="18"
                    y={y - 12}
                    width="94"
                    height="24"
                    rx="5"
                    fill={lit ? '#052e16' : '#111827'}
                    stroke={lit ? '#34d399' : '#475569'}
                    strokeWidth="1.5"
                  />
                  <text x="27" y={y + 3.5} fill="#cbd5e1" fontSize="9.2" fontFamily="monospace" fontWeight="700">
                    {bitLabels[idx]}
                  </text>
                  <text
                    x="104"
                    y={y + 3.5}
                    textAnchor="end"
                    fill={lit ? '#34d399' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {bit}
                  </text>
                  <line
                    x1="112"
                    y1={y}
                    x2="152"
                    y2={y}
                    stroke={lit ? '#34d399' : '#475569'}
                    strokeWidth={lit ? '2.2' : '1.4'}
                  />
                </g>
              );
            })
          ) : (
            <g>
              <rect
                x="18"
                y="62"
                width="116"
                height="112"
                rx="8"
                fill="#111827"
                stroke={live.powerOn ? '#38bdf8' : '#475569'}
                strokeWidth="1.7"
              />
              <text x="76" y="80" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                ANALOG INPUT V_in
              </text>
              <text x="76" y="106" textAnchor="middle" fill={live.powerOn ? '#f8fafc' : '#64748b'} fontSize="14.5" fontFamily="monospace" fontWeight="700">
                {live.vIn.toFixed(2)} V
              </text>
              {/* Voltage bar meter */}
              <rect x="30" y="122" width="92" height="14" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
              <rect
                x="30"
                y="122"
                width={Math.max(2, Math.round((live.vIn / live.vRef) * 92))}
                height="14"
                rx="4"
                fill={live.powerOn ? '#38bdf8' : '#475569'}
              />
              <text x="76" y="156" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                0 V to {live.vRef.toFixed(1)} V
              </text>
              <line
                x1="134"
                y1="118"
                x2="178"
                y2="118"
                stroke={live.powerOn ? '#38bdf8' : '#475569'}
                strokeWidth="2.4"
              />
            </g>
          )}
        </HighlightGroup>

        {/* Center Converter Core */}
        <HighlightGroup partKey="converterCore">
          {isDac ? (
            <g>
              {/* R-2R Ladder Box */}
              <rect
                x="152"
                y="34"
                width="136"
                height="160"
                rx="8"
                fill="#111827"
                stroke={live.powerOn ? '#fbbf24' : '#475569'}
                strokeWidth="1.7"
              />
              <text x="220" y="47" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                R-2R LADDER NETWORK
              </text>
              {/* 4 Horizontal 2R legs into vertical R spine */}
              <line x1="242" y1="62" x2="242" y2="176" stroke={live.powerOn ? '#fbbf24' : '#64748b'} strokeWidth="2" />
              {rowYs.map((y, idx) => {
                const active = live.powerOn && live.bits[idx] === 1;
                return (
                  <g key={`leg-${idx}`}>
                    <line x1="152" y1={y} x2="172" y2={y} stroke={active ? '#34d399' : '#64748b'} strokeWidth="1.6" />
                    <rect x="172" y={y - 6} width="32" height="12" rx="2" fill="#0f172a" stroke={active ? '#34d399' : '#64748b'} strokeWidth="1.2" />
                    <text x="188" y={y + 3} textAnchor="middle" fill={active ? '#6ee7b7' : '#94a3b8'} fontSize="7.5" fontFamily="monospace" fontWeight="700">
                      2R
                    </text>
                    <line x1="204" y1={y} x2="242" y2={y} stroke={active ? '#34d399' : '#64748b'} strokeWidth="1.6" />
                    <circle cx="242" cy={y} r="2.8" fill={active ? '#fbbf24' : '#64748b'} />
                    {idx < 3 && (
                      <text x="234" y={y + 22} textAnchor="end" fill="#fbbf24" fontSize="7.8" fontFamily="monospace" fontWeight="700">
                        R
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Op-Amp Buffer Triangle */}
              <line x1="242" y1="118" x2="306" y2="118" stroke={live.powerOn ? '#fbbf24' : '#475569'} strokeWidth="2" />
              <polygon
                points="306,86 306,150 360,118"
                fill="#111827"
                stroke={live.powerOn ? '#38bdf8' : '#475569'}
                strokeWidth="1.8"
              />
              <text x="322" y="114" fill="#94a3b8" fontSize="9" fontFamily="monospace" fontWeight="700">
                −
              </text>
              <text x="322" y="131" fill="#94a3b8" fontSize="9" fontFamily="monospace" fontWeight="700">
                +
              </text>
              <text x="330" y="164" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">
                Op-Amp Buffer
              </text>
            </g>
          ) : (
            <g>
              <rect
                x="178"
                y="46"
                width="168"
                height="146"
                rx="8"
                fill="#111827"
                stroke={live.powerOn ? '#fbbf24' : '#475569'}
                strokeWidth="1.8"
              />
              <text x="262" y="66" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                4-BIT FLASH / SAR ADC
              </text>
              <text x="262" y="81" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                16 Quantization Levels
              </text>
              {/* Staircase icon inside ADC */}
              <path
                d="M 206 154 L 222 154 L 222 140 L 238 140 L 238 126 L 254 126 L 254 112 L 270 112 L 270 98 L 288 98"
                fill="none"
                stroke={live.powerOn ? '#34d399' : '#475569'}
                strokeWidth="2.2"
              />
              <line x1="206" y1="154" x2="294" y2="96" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />
              <text x="262" y="176" textAnchor="middle" fill={live.powerOn ? '#6ee7b7' : '#64748b'} fontSize="9" fontFamily="monospace" fontWeight="700">
                {live.powerOn ? `Code = ${live.code} (${live.binaryStr}₂)` : 'Standby'}
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Right Output Stage */}
        <HighlightGroup partKey="outputStage">
          {isDac ? (
            <g>
              <line x1="360" y1="118" x2="386" y2="118" stroke={live.powerOn ? '#34d399' : '#475569'} strokeWidth="2.2" />
              <rect
                x="386"
                y="70"
                width="108"
                height="96"
                rx="8"
                fill="#0f172a"
                stroke={live.powerOn ? '#10b981' : '#475569'}
                strokeWidth="1.8"
              />
              <text x="440" y="88" textAnchor="middle" fill="#6ee7b7" fontSize="8.2" fontFamily="monospace" fontWeight="700">
                DIGITAL VOLTMETER
              </text>
              <rect x="394" y="96" width="92" height="32" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
              <text
                x="440"
                y="117"
                textAnchor="middle"
                fill={live.powerOn ? '#34d399' : '#64748b'}
                fontSize="13.5"
                fontFamily="monospace"
                fontWeight="700"
                data-testid="adcdac-dvm-readout"
              >
                {live.powerOn ? `${live.vOut.toFixed(4)} V` : '0.0000 V'}
              </text>
              <text x="440" y="145" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                Code: {live.code} ({live.binaryStr}₂)
              </text>
              <text x="440" y="158" textAnchor="middle" fill="#fbbf24" fontSize="7.6" fontFamily="monospace">
                {live.powerOn ? `Δe = ${live.errorVolts >= 0 ? '+' : ''}${live.errorVolts.toFixed(4)} V` : 'DVM Idle'}
              </text>
            </g>
          ) : (
            live.bits.map((bit, idx) => {
              const y = rowYs[idx];
              const lit = live.powerOn && bit === 1;
              return (
                <g key={adcLabels[idx]}>
                  <line x1="346" y1={y} x2="394" y2={y} stroke={lit ? '#34d399' : '#475569'} strokeWidth={lit ? '2.2' : '1.4'} />
                  {lit && <circle cx="412" cy={y} r="14" fill="#10b981" fillOpacity="0.22" />}
                  <circle
                    cx="412"
                    cy={y}
                    r="10"
                    fill={lit ? '#10b981' : '#1e293b'}
                    stroke={lit ? '#a7f3d0' : '#64748b'}
                    strokeWidth="1.7"
                    data-testid={`adcdac-led-${3 - idx}`}
                  />
                  <text
                    x="412"
                    y={y + 3.5}
                    textAnchor="middle"
                    fill={lit ? '#022c22' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {live.powerOn ? bit : '0'}
                  </text>
                  <text
                    x="430"
                    y={y + 3.5}
                    fill={lit ? '#6ee7b7' : '#94a3b8'}
                    fontSize="9.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {adcLabels[idx]}
                  </text>
                </g>
              );
            })
          )}
        </HighlightGroup>

        {/* Bottom Left: Reference Voltage Rail */}
        <HighlightGroup partKey="vrefRail">
          <rect
            x="22"
            y="212"
            width="216"
            height="50"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.5"
          />
          <text x="130" y="228" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            PRECISION REFERENCE RAIL (V_ref)
          </text>
          <text x="130" y="245" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace" fontWeight="700">
            V_ref = +{live.vRef.toFixed(1)} V DC
          </text>
          <text x="130" y="257" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            4-Bit Converter (2⁴ = 16 Levels)
          </text>
        </HighlightGroup>

        {/* Bottom Right: Regulated Power Supply */}
        <HighlightGroup partKey="powerSupply">
          <rect
            x="264"
            y="212"
            width="230"
            height="50"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.5"
          />
          <text x="379" y="228" textAnchor="middle" fill={live.powerOn ? '#6ee7b7' : '#fda4af'} fontSize="8.2" fontFamily="monospace" fontWeight="700">
            CONVERTER POWER SUPPLY
          </text>
          <text x="379" y="245" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#f43f5e'} fontSize="12" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? '+5 V / ±12 V ON' : 'POWER OFF'}
          </text>
          <text x="379" y="257" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            {isDac ? 'R = 10 kΩ, 2R = 20 kΩ' : 'Mid-Tread Quantizer'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              CONVERTER BENCH READOUT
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
              {live.powerOn
                ? isDac
                  ? `V_out = ${live.vOut.toFixed(4)} V`
                  : `Code = ${live.binaryStr}₂ (${live.code})`
                : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.6" fontFamily="monospace">
              {live.powerOn
                ? isDac
                  ? `Input ${live.binaryStr}₂ (Dec ${live.code})`
                  : `Input V_in = ${live.vIn.toFixed(2)} V`
                : 'Switch converter supply ON'}
            </text>

            {[
              { k: 'Mode:', v: modeSpec.shortName, c: '#38bdf8' },
              { k: 'Reference V_ref:', v: `+${live.vRef.toFixed(1)} V`, c: '#fbbf24' },
              {
                k: isDac ? 'Binary Input:' : 'Analog Input:',
                v: isDac ? `${live.binaryStr}₂ (${live.code})` : `${live.vIn.toFixed(2)} V`,
                c: '#fde68a',
              },
              {
                k: isDac ? 'Measured V_out:' : 'Quantized V_q:',
                v: live.powerOn ? `${live.vOut.toFixed(4)} V` : '—',
                c: '#34d399',
              },
              {
                k: isDac ? 'Deviation:' : 'Quant. Error:',
                v: live.powerOn ? `${live.errorVolts >= 0 ? '+' : ''}${live.errorVolts.toFixed(4)} V` : '—',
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
