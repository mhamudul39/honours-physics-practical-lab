import React, { useMemo } from 'react';
import { UJT_DEVICES, UjtLiveState } from '../utils/ujtCharacteristics';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface UjtCharacteristicsSvgProps {
  live: UjtLiveState;
}

export const UjtCharacteristicsSvg: React.FC<UjtCharacteristicsSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const device = UJT_DEVICES[live.deviceId];
  const isEmitter = live.mode === 'emitter';

  const badgeText = !live.powerOn
    ? 'POWER OFF'
    : !live.isValidInput
      ? 'INVALID SETTING'
      : isEmitter
        ? `${live.region.toUpperCase()} · V_E = ${live.veV.toFixed(2)} V`
        : `OSCILLATING · T = ${live.periodMs.toFixed(2)} ms`;

  const badgeTone: 'slate' | 'rose' | 'emerald' | 'amber' = !live.powerOn
    ? 'slate'
    : !live.isValidInput
      ? 'rose'
      : isEmitter
        ? live.region === 'Negative Resistance'
          ? 'amber'
          : live.region === 'Peak Point' || live.region === 'Valley Point'
            ? 'emerald'
            : 'slate'
        : 'emerald';

  // Generate sawtooth oscilloscope path inside x=346..482, y=68..146
  const sawtoothPath = useMemo(() => {
    const x0 = 348;
    const x1 = 480;
    const yTop = 82;
    const yBot = 136;
    if (!live.powerOn || !live.isValidInput) {
      return `M ${x0} ${(yTop + yBot) / 2} L ${x1} ${(yTop + yBot) / 2}`;
    }
    // Scale visible cycle count gently with frequency (2 to 4.5 cycles)
    const cycles = Math.min(4.5, Math.max(2, Math.log10(Math.max(10, live.freqHz)) * 1.35));
    const samples = 96;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const phase = (t * cycles) % 1;
      // Exponential charge (0..0.92), rapid discharge (0.92..1.0)
      let normY: number;
      if (phase < 0.92) {
        const u = phase / 0.92;
        normY = (1 - Math.exp(-1.5 * u)) / (1 - Math.exp(-1.5));
      } else {
        const u = (phase - 0.92) / 0.08;
        normY = 1 - u;
      }
      const px = x0 + t * (x1 - x0);
      const py = yBot - normY * (yBot - yTop);
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [live.powerOn, live.isValidInput, live.freqHz]);

  const mobilePanel = (
    <MobileReadoutPanel
      title={isEmitter ? 'UJT EMITTER READOUT' : 'UJT OSCILLATOR READOUT'}
      status={{ text: badgeText, tone: badgeTone }}
      note={live.statusText}
      items={
        isEmitter
          ? [
              { label: 'Supply V_BB', value: `${live.vbbV.toFixed(1)} V`, tone: 'sky' },
              { label: 'Emitter I_E', value: `${live.ieMa.toFixed(2)} mA`, tone: 'amber' },
              {
                label: 'Emitter V_E',
                value: live.powerOn ? `${live.veV.toFixed(2)} V` : '—',
                tone: live.powerOn ? 'emerald' : 'slate',
              },
              {
                label: 'Region',
                value: live.powerOn ? live.region : 'OFF',
                tone: live.powerOn ? 'sky' : 'slate',
              },
            ]
          : [
              { label: 'Timing R · C', value: `${live.rtKohm} kΩ · ${live.ctUf} µF`, tone: 'amber' },
              { label: '1 / (R C)', value: `${live.invRcPerS.toFixed(1)} s⁻¹`, tone: 'sky' },
              {
                label: 'Period T',
                value: live.powerOn ? `${live.periodMs.toFixed(3)} ms` : '—',
                tone: live.powerOn ? 'emerald' : 'slate',
              },
              {
                label: 'Frequency f',
                value: live.powerOn ? `${live.freqHz.toFixed(2)} Hz` : '—',
                tone: live.powerOn ? 'emerald' : 'slate',
              },
            ]
      }
    />
  );

  const wireVbb = live.powerOn ? '#38bdf8' : '#475569';
  const wireEmit = live.powerOn ? '#f59e0b' : '#475569';
  const wireSig = live.powerOn ? '#10b981' : '#475569';

  return (
    <ApparatusDiagramFrame
      title={
        isEmitter
          ? 'UJT Emitter Characteristics Test Circuit & Live Meters'
          : 'UJT Relaxation Oscillator Circuit & Oscilloscope'
      }
      testIdPrefix="ujt"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={
          isEmitter
            ? 'UJT emitter characteristic circuit showing variable emitter supply, limiting resistor, emitter milliammeter I_E, emitter voltmeter V_E, UJT symbol (E, B1, B2), and interbase DC supply V_BB'
            : 'UJT relaxation oscillator circuit showing RC timing network, UJT symbol (E, B1, B2), interbase supply V_BB, and oscilloscope displaying capacitor sawtooth waveform'
        }
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header Title */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.5"
        >
          {isEmitter
            ? `UJT EMITTER CHARACTERISTICS · ${live.powerOn ? live.region.toUpperCase() : 'POWER OFF'}`
            : `UJT RELAXATION OSCILLATOR · ${live.powerOn ? `${live.freqHz.toFixed(1)} Hz` : 'POWER OFF'}`}
        </text>

        {/* Left Side: Emitter Bias Circuit OR RC Timing Network */}
        {isEmitter ? (
          <HighlightGroup partKey="emitterCircuit">
            {/* Variable Emitter Source */}
            <rect
              x="20"
              y="108"
              width="66"
              height="64"
              rx="7"
              fill="#111827"
              stroke={wireEmit}
              strokeWidth="1.6"
            />
            <text x="53" y="128" textAnchor="middle" fill="#fbbf24" fontSize="8.8" fontFamily="monospace" fontWeight="700">
              V_EE
            </text>
            <text x="53" y="142" textAnchor="middle" fill="#cbd5e1" fontSize="7.4" fontFamily="monospace">
              + R_lim
            </text>
            <text x="53" y="158" textAnchor="middle" fill="#fde68a" fontSize="8.2" fontFamily="monospace" fontWeight="700">
              {live.powerOn ? `${live.ieMa.toFixed(1)}mA` : 'OFF'}
            </text>

            {/* Top wire from V_EE through I_E milliammeter to UJT Emitter */}
            <line x1="53" y1="108" x2="53" y2="76" stroke={wireEmit} strokeWidth="1.8" />
            <line x1="53" y1="76" x2="108" y2="76" stroke={wireEmit} strokeWidth="1.8" />
            <circle cx="132" cy="76" r="22" fill="#0f172a" stroke={wireEmit} strokeWidth="1.8" />
            <text x="132" y="73" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">
              I_E
            </text>
            <text x="132" y="85" textAnchor="middle" fill="#e2e8f0" fontSize="7.6" fontFamily="monospace">
              {live.powerOn ? `${live.ieMa.toFixed(1)}` : '—'}
            </text>
            <polyline points="154,76 184,76 184,136 202,136" fill="none" stroke={wireEmit} strokeWidth="1.8" />

            {/* V_E Voltmeter in parallel across E and GND */}
            <line x1="132" y1="136" x2="184" y2="136" stroke={wireSig} strokeWidth="1.4" />
            <line x1="132" y1="136" x2="132" y2="152" stroke={wireSig} strokeWidth="1.4" />
            <circle cx="132" cy="174" r="22" fill="#0f172a" stroke={wireSig} strokeWidth="1.8" />
            <text x="132" y="171" textAnchor="middle" fill="#34d399" fontSize="8.8" fontFamily="monospace" fontWeight="700">
              V_E
            </text>
            <text x="132" y="184" textAnchor="middle" fill="#e2e8f0" fontSize="7.8" fontFamily="monospace">
              {live.powerOn ? `${live.veV.toFixed(2)}V` : '—'}
            </text>
            <line x1="132" y1="196" x2="132" y2="224" stroke="#64748b" strokeWidth="1.4" />

            {/* Return ground rail */}
            <polyline points="53,172 53,224 260,224" fill="none" stroke="#64748b" strokeWidth="1.8" />
          </HighlightGroup>
        ) : (
          <HighlightGroup partKey="rcNetwork">
            {/* Supply rail to R_T */}
            <polyline points="260,54 114,54 114,72" fill="none" stroke={wireVbb} strokeWidth="1.8" />
            {/* Timing Resistor R_T */}
            <rect
              x="98"
              y="72"
              width="32"
              height="44"
              rx="4"
              fill="#111827"
              stroke={wireEmit}
              strokeWidth="1.8"
            />
            <text x="88" y="92" textAnchor="end" fill="#fbbf24" fontSize="8.8" fontFamily="monospace" fontWeight="700">
              R_T
            </text>
            <text x="88" y="105" textAnchor="end" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace">
              {live.rtKohm} kΩ
            </text>

            {/* Node connecting R_T, C_T, and UJT Emitter */}
            <line x1="114" y1="116" x2="114" y2="158" stroke={wireEmit} strokeWidth="1.8" />
            <circle cx="114" cy="136" r="3.5" fill={wireEmit} />
            <line x1="114" y1="136" x2="202" y2="136" stroke={wireEmit} strokeWidth="1.8" />

            {/* Timing Capacitor C_T */}
            <line x1="94" y1="158" x2="134" y2="158" stroke={wireSig} strokeWidth="2.6" />
            <line x1="94" y1="168" x2="134" y2="168" stroke={wireSig} strokeWidth="2.6" />
            <text x="86" y="164" textAnchor="end" fill="#34d399" fontSize="8.8" fontFamily="monospace" fontWeight="700">
              C_T
            </text>
            <text x="86" y="177" textAnchor="end" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace">
              {live.ctUf} µF
            </text>

            {/* Capacitor return to GND */}
            <polyline points="114,168 114,224 260,224" fill="none" stroke="#64748b" strokeWidth="1.8" />

            {/* Probe line hint from E node to CRO */}
            <text x="158" y="128" textAnchor="middle" fill="#34d399" fontSize="7.6" fontFamily="monospace">
              V_C → CRO
            </text>
          </HighlightGroup>
        )}

        {/* Central UJT Symbol (E, B1, B2) */}
        <HighlightGroup partKey="ujtDevice">
          <circle
            cx="248"
            cy="138"
            r="42"
            fill="#0f172a"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="2"
          />
          {/* Silicon bar (n-type) */}
          <line x1="242" y1="108" x2="242" y2="168" stroke="#e2e8f0" strokeWidth="3.2" />
          {/* Base 2 (top) lead */}
          <polyline points="242,116 260,116 260,54" fill="none" stroke={wireVbb} strokeWidth="2" />
          {/* Base 1 (bottom) lead */}
          <polyline points="242,160 260,160 260,224" fill="none" stroke="#94a3b8" strokeWidth="2" />
          {/* Angled Emitter Arrow pointing into bar */}
          <polyline points="202,136 226,136 239,144" fill="none" stroke={wireEmit} strokeWidth="2" />
          <polygon points="241,145 231,145 235,137" fill={wireEmit} />

          {/* Terminal Labels */}
          <text x="200" y="129" textAnchor="end" fill="#fbbf24" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            E
          </text>
          <text x="270" y="92" fill="#38bdf8" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            B₂
          </text>
          <text x="270" y="192" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            B₁
          </text>
          <text x="204" y="194" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            UJT
          </text>

          {/* Ground symbol */}
          <line x1="260" y1="224" x2="260" y2="238" stroke="#64748b" strokeWidth="2" />
          <line x1="247" y1="238" x2="273" y2="238" stroke="#64748b" strokeWidth="2" />
          <line x1="252" y1="243" x2="268" y2="243" stroke="#64748b" strokeWidth="1.6" />
          <text x="260" y="256" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
            GND (B₁)
          </text>
        </HighlightGroup>

        {/* Right Side of Circuit: Interbase Supply V_BB (+ Oscilloscope in Oscillator mode) */}
        <HighlightGroup partKey="vbbSupply">
          {isEmitter ? (
            <>
              <polyline points="260,54 432,54 432,104" fill="none" stroke={wireVbb} strokeWidth="2" />
              <rect
                x="396"
                y="104"
                width="74"
                height="72"
                rx="8"
                fill="#111827"
                stroke={wireVbb}
                strokeWidth="1.8"
              />
              <text x="433" y="124" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                V_BB
              </text>
              <text x="433" y="139" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace">
                Interbase DC
              </text>
              <text x="433" y="159" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="700">
                {live.powerOn ? `${live.vbbV.toFixed(1)} V` : 'OFF'}
              </text>
              <polyline points="432,176 432,224 260,224" fill="none" stroke="#64748b" strokeWidth="1.8" />
            </>
          ) : (
            <>
              <polyline points="260,54 316,54 316,154" fill="none" stroke={wireVbb} strokeWidth="1.8" />
              <rect
                x="296"
                y="154"
                width="44"
                height="48"
                rx="6"
                fill="#111827"
                stroke={wireVbb}
                strokeWidth="1.5"
              />
              <text x="318" y="172" textAnchor="middle" fill="#38bdf8" fontSize="8.2" fontFamily="monospace" fontWeight="700">
                V_BB
              </text>
              <text x="318" y="188" textAnchor="middle" fill="#34d399" fontSize="7.8" fontFamily="monospace" fontWeight="700">
                {live.powerOn ? `${live.vbbV}V` : 'OFF'}
              </text>
              <polyline points="316,202 316,224 260,224" fill="none" stroke="#64748b" strokeWidth="1.6" />
            </>
          )}
        </HighlightGroup>

        {/* Oscilloscope CRT Box (Oscillator Mode) */}
        {!isEmitter && (
          <HighlightGroup partKey="oscilloscope">
            <rect
              x="342"
              y="50"
              width="148"
              height="140"
              rx="8"
              fill="#0f172a"
              stroke={live.powerOn ? '#10b981' : '#334155'}
              strokeWidth="1.6"
            />
            <text x="416" y="64" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace" fontWeight="700">
              CRO · SAWTOOTH V_C(t)
            </text>
            {/* CRT screen grid */}
            <rect x="348" y="72" width="136" height="74" rx="4" fill="#052e16" fillOpacity="0.45" stroke="#1e293b" />
            <line x1="348" y1="109" x2="484" y2="109" stroke="#14532d" strokeWidth="0.9" strokeDasharray="3 3" />
            <line x1="382" y1="72" x2="382" y2="146" stroke="#14532d" strokeWidth="0.8" />
            <line x1="416" y1="72" x2="416" y2="146" stroke="#14532d" strokeWidth="0.8" />
            <line x1="450" y1="72" x2="450" y2="146" stroke="#14532d" strokeWidth="0.8" />

            {/* Sawtooth trace */}
            <path d={sawtoothPath} fill="none" stroke={live.powerOn ? '#34d399' : '#475569'} strokeWidth="2" />

            {/* Live Period & Frequency readout below CRT */}
            <text x="354" y="164" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
              Period T:
            </text>
            <text x="480" y="164" textAnchor="end" fill="#34d399" fontSize="8.4" fontFamily="monospace" fontWeight="700">
              {live.powerOn ? `${live.periodMs.toFixed(3)} ms` : '—'}
            </text>
            <text x="354" y="179" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">
              Freq f:
            </text>
            <text x="480" y="179" textAnchor="end" fill="#fbbf24" fontSize="8.4" fontFamily="monospace" fontWeight="700">
              {live.powerOn ? `${live.freqHz.toFixed(2)} Hz` : '—'}
            </text>
          </HighlightGroup>
        )}

        {/* Mode Pill inside diagram bottom left */}
        <rect x="20" y="246" width="184" height="20" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.1" />
        <text x="112" y="259" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
          MODE: {isEmitter ? 'EMITTER V-I SWEEP' : 'RELAXATION OSCILLATOR'}
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="518" y="20" width="264" height="244" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <rect
              x="534"
              y="34"
              width="232"
              height="44"
              rx="8"
              fill={
                !live.powerOn
                  ? '#1e293b'
                  : badgeTone === 'emerald'
                    ? '#064e3b'
                    : badgeTone === 'amber'
                      ? '#451a03'
                      : '#1e293b'
              }
              stroke={
                !live.powerOn
                  ? '#475569'
                  : badgeTone === 'emerald'
                    ? '#10b981'
                    : badgeTone === 'amber'
                      ? '#f59e0b'
                      : '#64748b'
              }
              strokeWidth="1.2"
            />
            <text
              x="650"
              y="53"
              textAnchor="middle"
              fill={
                !live.powerOn
                  ? '#cbd5e1'
                  : badgeTone === 'emerald'
                    ? '#34d399'
                    : badgeTone === 'amber'
                      ? '#fcd34d'
                      : '#e2e8f0'
              }
              fontSize="10.4"
              fontFamily="monospace"
              fontWeight="700"
            >
              {badgeText}
            </text>
            <text x="650" y="69" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              {live.powerOn ? `${device.shortName} · V_BB = ${live.vbbV.toFixed(1)} V` : 'Switch V_BB Supply ON'}
            </text>

            {(isEmitter
              ? [
                  { k: 'UJT Module:', v: device.shortName, c: '#e2e8f0' },
                  { k: 'Interbase V_BB:', v: `${live.vbbV.toFixed(1)} V`, c: '#38bdf8' },
                  { k: 'Emitter I_E:', v: `${live.ieMa.toFixed(2)} mA`, c: '#fbbf24' },
                  { k: 'Emitter V_E:', v: live.powerOn ? `${live.veV.toFixed(2)} V` : '—', c: '#34d399' },
                  { k: 'Operating Zone:', v: live.powerOn ? live.region : 'OFF', c: '#7dd3fc' },
                ]
              : [
                  { k: 'UJT Module:', v: device.shortName, c: '#e2e8f0' },
                  { k: 'Timing R · C:', v: `${live.rtKohm} kΩ · ${live.ctUf} µF`, c: '#fbbf24' },
                  { k: '1 / (R C):', v: `${live.invRcPerS.toFixed(1)} s⁻¹`, c: '#38bdf8' },
                  { k: 'Period T:', v: live.powerOn ? `${live.periodMs.toFixed(3)} ms` : '—', c: '#34d399' },
                  { k: 'Frequency f:', v: live.powerOn ? `${live.freqHz.toFixed(2)} Hz` : '—', c: '#34d399' },
                ]
            ).map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${idx * 30})`}>
                <text x="538" y="106" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  {row.k}
                </text>
                <text
                  x="762"
                  y="106"
                  textAnchor="end"
                  fill={row.c}
                  fontSize="11"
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
