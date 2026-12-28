import React, { useMemo } from 'react';
import {
  OPAMP_AMP_MODES,
  OPAMP_VSAT_V,
  OpAmpAmpLiveState,
} from '../utils/opAmpAmplifier';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface OpAmpAmplifierSvgProps {
  live: OpAmpAmpLiveState;
}

function buildSineTrace(
  x0: number,
  width: number,
  cy: number,
  ampPx: number,
  phaseRad: number,
  clipPx?: number
): string {
  const samples = 72;
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = x0 + t * width;
    let dy = Math.sin(t * 2 * Math.PI * 2 + phaseRad) * ampPx;
    if (clipPx !== undefined) {
      dy = Math.max(-clipPx, Math.min(clipPx, dy));
    }
    const y = cy - dy;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const OpAmpAmplifierSvg: React.FC<OpAmpAmplifierSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const isInv = live.mode === 'inverting';
  const modeSpec = OPAMP_AMP_MODES[live.mode];

  // Scope traces inside x = 350..486, center y = 104, half-height = 34
  const { vinPath, voutPath } = useMemo(() => {
    const x0 = 350;
    const w = 136;
    const cy = 104;
    if (!live.powerOn) {
      return {
        vinPath: `M ${x0} ${cy} L ${x0 + w} ${cy}`,
        voutPath: `M ${x0} ${cy} L ${x0 + w} ${cy}`,
      };
    }
    // Keep CH1 clearly distinct from CH2 even when 0° in-phase (Non-Inverting)
    const vinAmpPx = 8 + (live.vInPeak / 2.0) * 4;
    const unclampedVoutMag = live.vInPeak * live.theoreticalGainMag;
    const rawVoutPx = (unclampedVoutMag / OPAMP_VSAT_V) * 32;
    const voutScalePx =
      live.theoreticalGainMag > 1.2
        ? Math.min(48, Math.max(vinAmpPx + 10, rawVoutPx))
        : Math.min(48, Math.max(6, rawVoutPx));
    const phaseOut = isInv ? Math.PI : 0;

    return {
      vinPath: buildSineTrace(x0, w, cy, vinAmpPx, 0),
      voutPath: buildSineTrace(x0, w, cy, voutScalePx, phaseOut, 32),
    };
  }, [live.powerOn, live.vInPeak, live.theoreticalGainMag, isInv]);

  const mobilePanel = (
    <MobileReadoutPanel
      title="OP-AMP IC 741 AMPLIFIER READOUT"
      status={{
        text: !live.powerOn
          ? 'POWER OFF'
          : live.isSaturated
            ? 'SATURATED (±13.5 V)'
            : `A_v = ${live.measuredGainSigned >= 0 ? '+' : ''}${live.measuredGainSigned.toFixed(3)} (${live.phaseDeg}°)`,
        tone: !live.powerOn ? 'slate' : live.isSaturated ? 'rose' : 'emerald',
      }}
      note={live.statusText}
      items={[
        { label: 'Mode', value: modeSpec.shortName, tone: 'sky' },
        {
          label: 'Resistors (R₁ / R_f)',
          value: `${live.r1Kohm.toFixed(1)} kΩ / ${live.rfKohm.toFixed(1)} kΩ`,
          tone: 'amber',
        },
        {
          label: 'Input V_in (Peak)',
          value: `${live.vInPeak.toFixed(2)} V`,
          tone: 'sky',
        },
        {
          label: 'Output V_out (Peak)',
          value: live.powerOn
            ? `${live.vOutSigned >= 0 ? '+' : ''}${live.vOutSigned.toFixed(3)} V`
            : '—',
          tone: !live.powerOn ? 'slate' : live.isSaturated ? 'rose' : 'emerald',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="IC 741 Inverting and Non-Inverting Operational Amplifier Bench"
      testIdPrefix="opamp-amp"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="IC 741 operational amplifier inverting and non-inverting circuit bench with signal generator, input and feedback resistors, dual-trace oscilloscope, and dual ±15 V power supply"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.8"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.4"
        >
          IC 741 {modeSpec.shortName.toUpperCase()} · R₁={live.r1Kohm.toFixed(1)} kΩ · R_f={live.rfKohm.toFixed(1)} kΩ ·{' '}
          {!live.powerOn
            ? 'POWER OFF'
            : live.isSaturated
              ? 'CLIPPED (±13.5 V)'
              : `φ = ${live.phaseDeg}°`}
        </text>

        {/* Left: Signal Generator */}
        <HighlightGroup partKey="signalGen">
          <rect
            x="14"
            y="84"
            width="80"
            height="92"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="54" y="100" textAnchor="middle" fill="#7dd3fc" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            SIGNAL GEN
          </text>
          <text x="54" y="112" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            1 kHz Sine
          </text>
          {/* Sine wave emblem */}
          <path
            d="M 28 130 Q 36 118 44 130 T 60 130 T 76 130"
            fill="none"
            stroke={live.powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="1.8"
          />
          <text
            x="54"
            y="153"
            textAnchor="middle"
            fill={live.powerOn ? '#f8fafc' : '#64748b'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.vInPeak.toFixed(2)} V
          </text>
          <text x="54" y="166" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            V_in (Peak)
          </text>
        </HighlightGroup>

        {/* Resistors & Dynamic Wiring (Inverting vs Non-Inverting) */}
        <HighlightGroup partKey="feedbackResistors">
          {/* Feedback resistor R_f loop (always connects output pin 6 to inverting pin 2) */}
          <path
            d="M 198 108 L 198 50 L 222 50"
            fill="none"
            stroke={live.powerOn ? '#fbbf24' : '#64748b'}
            strokeWidth="1.8"
          />
          <rect
            x="222"
            y="40"
            width="60"
            height="20"
            rx="4"
            fill="#0f172a"
            stroke={live.powerOn ? '#fbbf24' : '#64748b'}
            strokeWidth="1.5"
          />
          <text
            x="252"
            y="53.5"
            textAnchor="middle"
            fill={live.powerOn ? '#fde68a' : '#94a3b8'}
            fontSize="8.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            R_f {live.rfKohm.toFixed(1)}k
          </text>
          <path
            d="M 282 50 L 310 50 L 310 130"
            fill="none"
            stroke={live.powerOn ? '#fbbf24' : '#64748b'}
            strokeWidth="1.8"
          />
          <circle cx="198" cy="108" r="3" fill={live.powerOn ? '#fbbf24' : '#64748b'} />
          <circle cx="310" cy="130" r="3" fill={live.powerOn ? '#34d399' : '#64748b'} />

          {isInv ? (
            <g>
              {/* Inverting: V_in -> R1 -> (-) pin, (+) pin -> GND */}
              <line x1="94" y1="108" x2="118" y2="108" stroke={live.powerOn ? '#38bdf8' : '#64748b'} strokeWidth="2" />
              <rect
                x="118"
                y="98"
                width="56"
                height="20"
                rx="4"
                fill="#0f172a"
                stroke={live.powerOn ? '#38bdf8' : '#64748b'}
                strokeWidth="1.5"
              />
              <text
                x="146"
                y="111.5"
                textAnchor="middle"
                fill={live.powerOn ? '#bae6fd' : '#94a3b8'}
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                R₁ {live.r1Kohm.toFixed(1)}k
              </text>
              <line x1="174" y1="108" x2="216" y2="108" stroke={live.powerOn ? '#38bdf8' : '#64748b'} strokeWidth="2" />

              {/* (+) terminal grounded */}
              <path
                d="M 216 152 L 194 152 L 194 176"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.7"
              />
              <line x1="184" y1="176" x2="204" y2="176" stroke="#94a3b8" strokeWidth="2" />
              <line x1="188" y1="180" x2="200" y2="180" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="191.5" y1="184" x2="196.5" y2="184" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="194" y="196" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
                GND
              </text>
            </g>
          ) : (
            <g>
              {/* Non-Inverting: V_in -> (+) pin directly, (-) pin -> R1 -> GND */}
              <line x1="94" y1="152" x2="216" y2="152" stroke={live.powerOn ? '#38bdf8' : '#64748b'} strokeWidth="2.1" />
              <rect x="128" y="156" width="54" height="12" rx="2" fill="#0b1120" />
              <text x="155" y="165" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace">
                V_in → (+)
              </text>

              {/* R1 from (-) node to GND (cleanly above y=152 wire) */}
              <line x1="198" y1="108" x2="180" y2="108" stroke={live.powerOn ? '#fbbf24' : '#64748b'} strokeWidth="1.8" />
              <rect
                x="126"
                y="98"
                width="54"
                height="20"
                rx="4"
                fill="#0f172a"
                stroke={live.powerOn ? '#38bdf8' : '#64748b'}
                strokeWidth="1.5"
              />
              <text
                x="153"
                y="111.5"
                textAnchor="middle"
                fill={live.powerOn ? '#bae6fd' : '#94a3b8'}
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                R₁ {live.r1Kohm.toFixed(1)}k
              </text>
              <path
                d="M 126 108 L 112 108 L 112 128"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.7"
              />
              <line x1="103" y1="128" x2="121" y2="128" stroke="#94a3b8" strokeWidth="2" />
              <line x1="106.5" y1="132" x2="117.5" y2="132" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="109.5" y1="136" x2="114.5" y2="136" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="112" y="96" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
                GND
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Center: IC 741 Op-Amp Core */}
        <HighlightGroup partKey="opAmpCore">
          {/* Supply rails Pin 7 (+15V) and Pin 4 (-15V) */}
          <line x1="252" y1="74" x2="252" y2="105" stroke={live.powerOn ? '#f43f5e' : '#475569'} strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="234" y="65" width="36" height="12" rx="2" fill="#0b1120" />
          <text x="252" y="74" textAnchor="middle" fill={live.powerOn ? '#fda4af' : '#64748b'} fontSize="7.4" fontFamily="monospace" fontWeight="700">
            +15V (7)
          </text>

          <line x1="252" y1="155" x2="252" y2="184" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="233" y="182" width="38" height="12" rx="2" fill="#0b1120" />
          <text x="252" y="191" textAnchor="middle" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="7.4" fontFamily="monospace" fontWeight="700">
            −15V (4)
          </text>

          {/* Op-Amp Triangle */}
          <polygon
            points="216,86 216,174 294,130"
            fill="#111827"
            stroke={live.powerOn ? (live.isSaturated ? '#f43f5e' : '#34d399') : '#475569'}
            strokeWidth="2"
          />
          <text x="225" y="112" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="700">
            −
          </text>
          <text x="225" y="156" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            +
          </text>
          <text x="249" y="128" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            IC 741
          </text>
          <text x="249" y="140" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Op-Amp
          </text>

          {/* Output lead Pin 6 -> Oscilloscope */}
          <line
            x1="294"
            y1="130"
            x2="338"
            y2="130"
            stroke={live.powerOn ? (live.isSaturated ? '#f43f5e' : '#34d399') : '#64748b'}
            strokeWidth="2.2"
          />
          <rect x="303" y="135" width="30" height="12" rx="2" fill="#0b1120" />
          <text x="318" y="144" textAnchor="middle" fill="#6ee7b7" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            V_out
          </text>
        </HighlightGroup>

        {/* Right: Dual-Trace Oscilloscope */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x="338"
            y="38"
            width="160"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? (live.isSaturated ? '#f43f5e' : '#34d399') : '#475569'}
            strokeWidth="1.7"
          />
          <text x="418" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace" fontWeight="700">
            DUAL-TRACE OSCILLOSCOPE
          </text>

          {/* Scope CRT Screen */}
          <rect x="348" y="60" width="140" height="88" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          {/* Graticule grid */}
          {[78, 104, 130].map((gy) => (
            <line key={`gy-${gy}`} x1="348" y1={gy} x2="488" y2={gy} stroke="#1e293b" strokeWidth="0.9" strokeDasharray={gy === 104 ? undefined : '2 2'} />
          ))}
          {[383, 418, 453].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1="60" x2={gx} y2="148" stroke="#1e293b" strokeWidth="0.9" strokeDasharray="2 2" />
          ))}

          {/* CH2 Output Sine (Amber or Rose if clipped) */}
          <path
            d={voutPath}
            fill="none"
            stroke={live.isSaturated ? '#f43f5e' : '#fbbf24'}
            strokeWidth="2.2"
            opacity={live.powerOn ? 1 : 0.35}
          />
          {/* CH1 Input Sine (Cyan dashed, rendered cleanly above CH2) */}
          <path d={vinPath} fill="none" stroke="#38bdf8" strokeWidth="1.7" strokeDasharray="4 2" opacity={live.powerOn ? 0.95 : 0.35} />

          {/* Scope Channel Legend & Live Readouts */}
          <text x="352" y="163" fill="#38bdf8" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            CH1 V_in: {live.vInPeak.toFixed(2)}V
          </text>
          <text
            x="352"
            y="176"
            fill={live.isSaturated ? '#fda4af' : '#fbbf24'}
            fontSize="7.6"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="opamp-amp-scope-vout"
          >
            CH2 V_out: {live.powerOn ? `${live.vOutSigned >= 0 ? '+' : ''}${live.vOutSigned.toFixed(2)}V` : '0.00V'}
          </text>
          <text
            x="488"
            y="186"
            textAnchor="end"
            fill={live.powerOn ? (live.isSaturated ? '#f43f5e' : '#34d399') : '#64748b'}
            fontSize="7.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? (live.isSaturated ? 'RAIL CLIP' : `φ=${live.phaseDeg}°`) : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Bottom Left: Dual ±15 V Power Supply */}
        <HighlightGroup partKey="dualSupply">
          <rect
            x="14"
            y="208"
            width="232"
            height="54"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.5"
          />
          <text
            x="130"
            y="224"
            textAnchor="middle"
            fill={live.powerOn ? '#6ee7b7' : '#fda4af'}
            fontSize="8.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            DUAL DC POWER SUPPLY (±15 V)
          </text>
          <text
            x="130"
            y="241"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#f43f5e'}
            fontSize="11.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? '+15 V / 0 V / −15 V ON' : 'POWER OFF'}
          </text>
          <text x="130" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
            Linear Output Headroom: ±13.5 V Peak
          </text>
        </HighlightGroup>

        {/* Bottom Right: Ratio & Live Phase Box */}
        <rect
          x="260"
          y="208"
          width="238"
          height="54"
          rx="8"
          fill="#111827"
          stroke="#334155"
          strokeWidth="1.5"
        />
        <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
          FEEDBACK RATIO & PHASE CHECK
        </text>
        <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace" fontWeight="700">
          R_f / R₁ = {live.ratio.toFixed(2)} ·{' '}
          {live.powerOn ? `|A_v| = ${live.measuredGainMag.toFixed(2)}` : 'Standby'}
        </text>
        <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
          {isInv ? 'Inverting: A_v = −R_f / R₁ (180°)' : 'Non-Inverting: A_v = 1 + R_f / R₁ (0°)'}
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10.2" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              AMPLIFIER BENCH READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : live.isSaturated ? '#3f121e' : '#052e16'}
              stroke={!live.powerOn ? '#f43f5e' : live.isSaturated ? '#f43f5e' : '#10b981'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.isSaturated ? '#fda4af' : '#34d399'}
              fontSize="11.2"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'POWER OFF'
                : live.isSaturated
                  ? 'OUTPUT CLIPPED (±13.5 V)'
                  : `A_v = ${live.measuredGainSigned >= 0 ? '+' : ''}${live.measuredGainSigned.toFixed(3)}`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
              {live.powerOn
                ? `Phase φ = ${modeSpec.phaseText}`
                : 'Switch ±15 V supply ON to measure'}
            </text>

            {[
              { k: 'Configuration:', v: modeSpec.shortName, c: '#38bdf8' },
              { k: 'R₁ / R_f:', v: `${live.r1Kohm.toFixed(1)} kΩ / ${live.rfKohm.toFixed(1)} kΩ`, c: '#fbbf24' },
              { k: 'Ratio R_f / R₁:', v: live.ratio.toFixed(3), c: '#fde68a' },
              { k: 'Input V_in:', v: `${live.vInPeak.toFixed(2)} V peak`, c: '#7dd3fc' },
              {
                k: 'Output V_out:',
                v: live.powerOn
                  ? `${live.vOutSigned >= 0 ? '+' : ''}${live.vOutSigned.toFixed(3)} V`
                  : '—',
                c: live.isSaturated ? '#fda4af' : '#34d399',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="10.2" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="766" y="0" textAnchor="end" fill={row.c} fontSize="10.4" fontFamily="monospace" fontWeight="700">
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
