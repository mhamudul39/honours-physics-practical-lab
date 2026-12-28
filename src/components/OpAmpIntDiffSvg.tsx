import React, { useMemo } from 'react';
import {
  OPAMP_INTDIFF_MODES,
  OPAMP_WAVEFORMS,
  OpAmpIntDiffLiveState,
  sampleIntDiffWaveforms,
} from '../utils/opAmpIntDiff';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface OpAmpIntDiffSvgProps {
  live: OpAmpIntDiffLiveState;
}

export const OpAmpIntDiffSvg: React.FC<OpAmpIntDiffSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const isInt = live.mode === 'integrator';
  const modeSpec = OPAMP_INTDIFF_MODES[live.mode];
  const waveSpec = OPAMP_WAVEFORMS[live.waveform];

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
    const samples = sampleIntDiffWaveforms(live, 2, 64);
    const maxVin = Math.max(0.5, live.vInPeak);
    const maxVout = Math.max(0.5, live.vOutPeak);
    // Normalize CH1 to comfortable 14px height and CH2 to 28px (or 32px if saturated)
    const ch1Scale = 14 / maxVin;
    const ch2Scale = (live.isSaturated ? 32 : 28) / maxVout;

    const inPts: string[] = [];
    const outPts: string[] = [];
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const px = x0 + (s.cyclePos / 2) * w;
      const pyIn = cy - Math.max(-33, Math.min(33, s.vIn * ch1Scale));
      const pyOut = cy - Math.max(-33, Math.min(33, s.vOut * ch2Scale));
      inPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${pyIn.toFixed(1)}`);
      outPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${pyOut.toFixed(1)}`);
    }
    return { vinPath: inPts.join(' '), voutPath: outPts.join(' ') };
  }, [live]);

  const genIconPath =
    live.waveform === 'square'
      ? 'M 28 134 L 28 122 L 42 122 L 42 134 L 56 134 L 56 122 L 70 122 L 70 134'
      : live.waveform === 'triangle'
        ? 'M 26 134 L 38 120 L 50 134 L 62 120 L 74 134'
        : 'M 26 128 Q 34 116 42 128 T 58 128 T 74 128';

  const mobilePanel = (
    <MobileReadoutPanel
      title="OP-AMP INTEGRATOR / DIFFERENTIATOR READOUT"
      status={{
        text: !live.powerOn
          ? 'POWER OFF'
          : live.isSaturated
            ? 'SATURATED (±13.5 V)'
            : live.phaseNote,
        tone: !live.powerOn ? 'slate' : live.isSaturated ? 'rose' : 'emerald',
      }}
      note={live.statusText}
      items={[
        { label: 'Circuit Mode', value: modeSpec.shortName, tone: 'sky' },
        {
          label: 'RC Time Constant',
          value: `${live.rcMs.toFixed(2)} ms (${live.rKohm}kΩ·${live.cMicroF}µF)`,
          tone: 'amber',
        },
        {
          label: 'Input Waveform',
          value: `${waveSpec.shortName} · ${live.freqHz} Hz · ${live.vInPeak.toFixed(2)} V`,
          tone: 'sky',
        },
        {
          label: 'Output Peak / Shape',
          value: live.powerOn ? `${live.vOutPeak.toFixed(3)} V · ${live.outputShape}` : '—',
          tone: !live.powerOn ? 'slate' : live.isSaturated ? 'rose' : 'emerald',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="IC 741 Op-Amp Integrator and Differentiator Circuit Bench"
      testIdPrefix="opamp-intdiff"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="IC 741 op-amp integrator and differentiator schematic with function generator, RC time-constant network, dual-trace oscilloscope showing waveform conversion, and dual ±15 V power supply"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.6"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.4"
        >
          IC 741 {modeSpec.shortName.toUpperCase()} · RC={live.rcMs.toFixed(2)} ms · f={live.freqHz} Hz ·{' '}
          {!live.powerOn ? 'POWER OFF' : live.isSaturated ? 'CLIPPED' : live.phaseNote.toUpperCase()}
        </text>

        {/* Left: Function Generator */}
        <HighlightGroup partKey="functionGen">
          <rect
            x="14"
            y="82"
            width="80"
            height="96"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="54" y="97" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            FUNC GEN
          </text>
          <text x="54" y="109" textAnchor="middle" fill="#fbbf24" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            {waveSpec.shortName}
          </text>
          <path
            d={genIconPath}
            fill="none"
            stroke={live.powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="1.8"
          />
          <text
            x="54"
            y="151"
            textAnchor="middle"
            fill={live.powerOn ? '#f8fafc' : '#64748b'}
            fontSize="9.6"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.freqHz} Hz
          </text>
          <text x="54" y="165" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            V_in={live.vInPeak.toFixed(2)}V
          </text>
        </HighlightGroup>

        {/* RC Network (Swaps R and C between Integrator and Differentiator) */}
        <HighlightGroup partKey="rcNetwork">
          {/* Feedback path above IC 741 */}
          <path
            d="M 198 108 L 198 50 L 226 50"
            fill="none"
            stroke={live.powerOn ? '#fbbf24' : '#64748b'}
            strokeWidth="1.8"
          />
          <path
            d="M 278 50 L 310 50 L 310 130"
            fill="none"
            stroke={live.powerOn ? '#fbbf24' : '#64748b'}
            strokeWidth="1.8"
          />
          <circle cx="198" cy="108" r="3" fill={live.powerOn ? '#fbbf24' : '#64748b'} />
          <circle cx="310" cy="130" r="3" fill={live.powerOn ? '#34d399' : '#64748b'} />

          {isInt ? (
            <g>
              {/* Integrator: Input R -> (-) pin, Feedback Capacitor C */}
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
                R {live.rKohm}kΩ
              </text>
              <line x1="174" y1="108" x2="216" y2="108" stroke={live.powerOn ? '#38bdf8' : '#64748b'} strokeWidth="2" />

              {/* Feedback Capacitor C */}
              <line x1="226" y1="50" x2="246" y2="50" stroke={live.powerOn ? '#fbbf24' : '#64748b'} strokeWidth="1.8" />
              <line x1="246" y1="38" x2="246" y2="62" stroke={live.powerOn ? '#fbbf24' : '#94a3b8'} strokeWidth="2.6" />
              <line x1="258" y1="38" x2="258" y2="62" stroke={live.powerOn ? '#fbbf24' : '#94a3b8'} strokeWidth="2.6" />
              <line x1="258" y1="50" x2="278" y2="50" stroke={live.powerOn ? '#fbbf24' : '#64748b'} strokeWidth="1.8" />
              <rect x="223" y="25" width="58" height="12" rx="2" fill="#0b1120" />
              <text x="252" y="34" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="monospace" fontWeight="700">
                C {live.cMicroF} µF
              </text>
            </g>
          ) : (
            <g>
              {/* Differentiator: Input Capacitor C -> (-) pin, Feedback Resistor R */}
              <line x1="94" y1="108" x2="140" y2="108" stroke={live.powerOn ? '#38bdf8' : '#64748b'} strokeWidth="2" />
              <line x1="140" y1="95" x2="140" y2="121" stroke={live.powerOn ? '#38bdf8' : '#94a3b8'} strokeWidth="2.6" />
              <line x1="152" y1="95" x2="152" y2="121" stroke={live.powerOn ? '#38bdf8' : '#94a3b8'} strokeWidth="2.6" />
              <line x1="152" y1="108" x2="216" y2="108" stroke={live.powerOn ? '#38bdf8' : '#64748b'} strokeWidth="2" />
              <rect x="116" y="124" width="60" height="12" rx="2" fill="#0b1120" />
              <text x="146" y="133" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="monospace" fontWeight="700">
                C {live.cMicroF} µF
              </text>

              {/* Feedback Resistor R */}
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
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                R {live.rKohm}kΩ
              </text>
            </g>
          )}

          {/* Non-inverting (+) terminal grounded */}
          <path d="M 216 152 L 194 152 L 194 176" fill="none" stroke="#94a3b8" strokeWidth="1.7" />
          <line x1="184" y1="176" x2="204" y2="176" stroke="#94a3b8" strokeWidth="2" />
          <line x1="188" y1="180" x2="200" y2="180" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="191.5" y1="184" x2="196.5" y2="184" stroke="#94a3b8" strokeWidth="1.2" />
          <text x="194" y="196" textAnchor="middle" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            GND
          </text>
        </HighlightGroup>

        {/* Center: IC 741 Core */}
        <HighlightGroup partKey="opAmpCore">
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
          <text x="249" y="140" textAnchor="middle" fill="#94a3b8" fontSize="7.1" fontFamily="monospace">
            {isInt ? 'Integrator' : 'Diff.'}
          </text>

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

          <rect x="348" y="60" width="140" height="88" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          {[78, 104, 130].map((gy) => (
            <line key={`gy-${gy}`} x1="348" y1={gy} x2="488" y2={gy} stroke="#1e293b" strokeWidth="0.9" strokeDasharray={gy === 104 ? undefined : '2 2'} />
          ))}
          {[383, 418, 453].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1="60" x2={gx} y2="148" stroke="#1e293b" strokeWidth="0.9" strokeDasharray="2 2" />
          ))}

          <path d={vinPath} fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="4 2" opacity={live.powerOn ? 0.9 : 0.35} />
          <path
            d={voutPath}
            fill="none"
            stroke={live.isSaturated ? '#f43f5e' : '#fbbf24'}
            strokeWidth="2.1"
            opacity={live.powerOn ? 1 : 0.35}
          />

          <text x="352" y="163" fill="#38bdf8" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            CH1 {waveSpec.shortName}: {live.vInPeak.toFixed(2)}V
          </text>
          <text
            x="352"
            y="176"
            fill={live.isSaturated ? '#fda4af' : '#fbbf24'}
            fontSize="7.4"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="opamp-intdiff-scope-vout"
          >
            CH2 V_out: {live.powerOn ? `${live.vOutPeak.toFixed(2)}V` : '0.00V'}
          </text>
          <text
            x="488"
            y="186"
            textAnchor="end"
            fill={live.powerOn ? (live.isSaturated ? '#f43f5e' : '#34d399') : '#64748b'}
            fontSize="7.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? (live.isSaturated ? 'CLIPPED' : live.outputShape) : 'IDLE'}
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

        {/* Bottom Right: RC Constant & Waveform Transformation */}
        <rect x="260" y="208" width="238" height="54" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.5" />
        <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
          WAVEFORM CONVERSION & RC CONSTANT
        </text>
        <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="10.8" fontFamily="monospace" fontWeight="700">
          {live.powerOn ? live.phaseNote : `RC = ${live.rcMs.toFixed(2)} ms (Standby)`}
        </text>
        <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.3" fontFamily="monospace">
          {isInt ? 'V_out = −(1/RC) ∫ V_in dt (∝ 1/f)' : 'V_out = −RC · dV_in/dt (∝ f)'}
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="9.8" fontFamily="monospace" fontWeight="700" letterSpacing="0.4">
              WAVEFORM BENCH READOUT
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
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'POWER OFF'
                : live.isSaturated
                  ? 'OUTPUT CLIPPED (±13.5 V)'
                  : `V_out = ${live.vOutPeak.toFixed(3)} V peak`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="monospace">
              {live.powerOn ? live.phaseNote : 'Switch ±15 V supply ON to inspect'}
            </text>

            {[
              { k: 'Circuit Mode:', v: modeSpec.shortName, c: '#38bdf8' },
              { k: 'RC Network:', v: `${live.rKohm}kΩ · ${live.cMicroF}µF (${live.rcMs.toFixed(2)}ms)`, c: '#fbbf24' },
              { k: 'Input Wave:', v: `${waveSpec.shortName} · ${live.freqHz} Hz`, c: '#7dd3fc' },
              { k: 'Input V_in:', v: `${live.vInPeak.toFixed(2)} V peak`, c: '#fde68a' },
              {
                k: 'Output Shape:',
                v: live.powerOn ? live.outputShape : '—',
                c: live.isSaturated ? '#fda4af' : '#34d399',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="766" y="0" textAnchor="end" fill={row.c} fontSize="9.8" fontFamily="monospace" fontWeight="700">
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
