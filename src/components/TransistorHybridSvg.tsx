import React from 'react';
import { HybridLiveState } from '../utils/transistorHybridParams';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface TransistorHybridSvgProps {
  live: HybridLiveState;
}

export const TransistorHybridSvg: React.FC<TransistorHybridSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();

  const wireBaseColor = live.powerOn ? '#f59e0b' : '#475569';
  const wireColColor = live.powerOn ? '#38bdf8' : '#475569';
  const wireGndColor = live.powerOn ? '#94a3b8' : '#475569';

  const statusText = !live.powerOn
    ? 'POWER OFF'
    : `${live.mode === 'output' ? 'OUTPUT' : 'INPUT'} · ${live.region}`;

  const statusTone: 'rose' | 'emerald' | 'amber' | 'sky' = !live.powerOn
    ? 'rose'
    : live.region === 'ACTIVE'
    ? 'emerald'
    : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="CE TRANSISTOR METER READOUT"
      status={{ text: statusText, tone: statusTone }}
      note={
        !live.powerOn
          ? 'Switch ON DC bias supplies (V_BB & V_CC) first.'
          : live.mode === 'output'
          ? `Output sweep: I_B = ${live.ibUa.toFixed(1)} μA, V_CE = ${live.vceV.toFixed(1)} V → I_C = ${live.icMa.toFixed(2)} mA.`
          : `Input sweep: V_CE = ${live.vceV.toFixed(1)} V, V_BE = ${live.vbeV.toFixed(3)} V → I_B = ${live.ibUa.toFixed(1)} μA.`
      }
      hintHighlight={live.powerOn && live.region === 'ACTIVE'}
      items={[
        {
          label: 'Base Current I_B',
          value: live.powerOn ? `${live.ibUa.toFixed(1)} μA` : '0.0 μA',
          tone: 'amber',
        },
        {
          label: 'Base-Emitter V_BE',
          value: live.powerOn ? `${live.vbeV.toFixed(3)} V` : '0.000 V',
          tone: 'sky',
        },
        {
          label: 'Collector I_C',
          value: live.powerOn ? `${live.icMa.toFixed(2)} mA` : '0.00 mA',
          tone: 'emerald',
        },
        {
          label: 'Collector V_CE',
          value: live.powerOn ? `${live.vceV.toFixed(1)} V` : '0.0 V',
          tone: 'sky',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Common-Emitter (CE) NPN Transistor Hybrid-Parameter Circuit"
      testIdPrefix="hparam"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Common-emitter NPN transistor circuit with base supply V_BB, base resistor R_B, microammeter I_B, voltmeter V_BE, milliammeter I_C, voltmeter V_CE, and collector supply V_CC"
      >
        <rect
          x="0"
          y="0"
          width={isPhone ? 510 : 800}
          height={isPhone ? 278 : 284}
          rx="12"
          fill="#0b1120"
        />

        {/* Top Circuit Title */}
        <text
          x="255"
          y="22"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          COMMON-EMITTER (CE) NPN TEST CIRCUIT ·{' '}
          {live.powerOn ? (live.mode === 'output' ? 'OUTPUT MODE' : 'INPUT MODE') : 'POWER OFF'}
        </text>

        {/* Ground Bus along bottom */}
        <line x1="48" y1="226" x2="462" y2="226" stroke={wireGndColor} strokeWidth="2.2" />
        {/* Ground symbol under Emitter */}
        <line x1="255" y1="226" x2="255" y2="240" stroke={wireGndColor} strokeWidth="2" />
        <line x1="241" y1="240" x2="269" y2="240" stroke={wireGndColor} strokeWidth="2" />
        <line x1="246" y1="246" x2="264" y2="246" stroke={wireGndColor} strokeWidth="1.7" />
        <line x1="251" y1="252" x2="259" y2="252" stroke={wireGndColor} strokeWidth="1.4" />
        <text
          x="255"
          y="268"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9.5"
          fontFamily="monospace"
        >
          Common Emitter (GND)
        </text>

        {/* Base Loop Wires */}
        <line x1="48" y1="74" x2="48" y2="122" stroke={wireBaseColor} strokeWidth="2.2" />
        <line x1="48" y1="166" x2="48" y2="226" stroke={wireGndColor} strokeWidth="2.2" />
        <line x1="48" y1="74" x2="88" y2="74" stroke={wireBaseColor} strokeWidth="2.2" />
        <line x1="138" y1="74" x2="156" y2="74" stroke={wireBaseColor} strokeWidth="2.2" />
        <line x1="196" y1="74" x2="232" y2="74" stroke={wireBaseColor} strokeWidth="2.2" />
        <line x1="232" y1="74" x2="232" y2="136" stroke={wireBaseColor} strokeWidth="2.2" />

        {/* Collector Loop Wires */}
        <line x1="268" y1="118" x2="268" y2="74" stroke={wireColColor} strokeWidth="2.2" />
        <line x1="268" y1="74" x2="314" y2="74" stroke={wireColColor} strokeWidth="2.2" />
        <line x1="354" y1="74" x2="462" y2="74" stroke={wireColColor} strokeWidth="2.2" />
        <line x1="462" y1="74" x2="462" y2="122" stroke={wireColColor} strokeWidth="2.2" />
        <line x1="462" y1="166" x2="462" y2="226" stroke={wireGndColor} strokeWidth="2.2" />

        {/* Base DC Supply V_BB & Base Resistor R_B */}
        <HighlightGroup partKey="baseSupply">
          <rect
            x="24"
            y="122"
            width="48"
            height="44"
            rx="6"
            fill="#111827"
            stroke={live.powerOn ? '#f59e0b' : '#475569'}
            strokeWidth="1.6"
          />
          <text
            x="48"
            y="141"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            V_BB
          </text>
          <text
            x="48"
            y="156"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="monospace"
          >
            Base DC
          </text>
          {/* Base Resistor R_B */}
          <rect
            x="88"
            y="65"
            width="50"
            height="18"
            rx="3"
            fill="#1e293b"
            stroke="#f59e0b"
            strokeWidth="1.4"
          />
          <text
            x="113"
            y="77"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            R_B
          </text>
          <text
            x="113"
            y="56"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="monospace"
          >
            100 kΩ
          </text>
        </HighlightGroup>

        {/* Base Microammeter (I_B) & Base-Emitter Voltmeter (V_BE) */}
        <HighlightGroup partKey="microammeter">
          {/* Microammeter circle in series */}
          <circle
            cx="176"
            cy="74"
            r="20"
            fill="#111827"
            stroke={live.powerOn ? '#fbbf24' : '#64748b'}
            strokeWidth="1.6"
          />
          <text
            x="176"
            y="72"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            μA
          </text>
          <text
            x="176"
            y="84"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="8.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? `${live.ibUa.toFixed(0)}` : '0'}
          </text>
          <text
            x="176"
            y="47"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            I_B = {live.powerOn ? `${live.ibUa.toFixed(1)} μA` : '0.0'}
          </text>

          {/* V_BE voltmeter in parallel from base node to ground */}
          <line x1="210" y1="74" x2="210" y2="148" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="156" y1="148" x2="210" y2="148" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="156" y1="186" x2="156" y2="226" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
          <circle
            cx="156"
            cy="167"
            r="19"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="1.5"
          />
          <text
            x="156"
            y="165"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            V_BE
          </text>
          <text
            x="156"
            y="177"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="8.2"
            fontFamily="monospace"
          >
            {live.powerOn ? `${live.vbeV.toFixed(2)}V` : '0V'}
          </text>
        </HighlightGroup>

        {/* NPN Bipolar Junction Transistor */}
        <HighlightGroup partKey="npnTransistor">
          <circle
            cx="255"
            cy="136"
            r="26"
            fill="#0f172a"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="1.8"
          />
          {/* Base bar */}
          <line x1="246" y1="122" x2="246" y2="150" stroke="#e2e8f0" strokeWidth="3" />
          {/* Base lead */}
          <line x1="232" y1="136" x2="246" y2="136" stroke="#e2e8f0" strokeWidth="2" />
          {/* Collector diagonal lead */}
          <line x1="246" y1="129" x2="268" y2="118" stroke="#e2e8f0" strokeWidth="2" />
          {/* Emitter diagonal lead with outward NPN arrow */}
          <line x1="246" y1="143" x2="268" y2="154" stroke="#e2e8f0" strokeWidth="2" />
          <polygon points="266,153 257,145 254,152" fill="#10b981" />
          {/* Emitter down to ground bus */}
          <line x1="268" y1="154" x2="268" y2="226" stroke={wireGndColor} strokeWidth="2.2" />
          {/* Terminal letters */}
          <text x="223" y="132" fill="#fbbf24" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            B
          </text>
          <text x="276" y="118" fill="#38bdf8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            C
          </text>
          <text x="276" y="160" fill="#34d399" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            E
          </text>
          <text
            x="258"
            y="184"
            textAnchor="end"
            fill="#e2e8f0"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            NPN BJT
          </text>
        </HighlightGroup>

        {/* Collector Milliammeter (I_C) & Collector-Emitter Voltmeter (V_CE) */}
        <HighlightGroup partKey="milliammeter">
          <circle
            cx="334"
            cy="74"
            r="20"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#64748b'}
            strokeWidth="1.6"
          />
          <text
            x="334"
            y="72"
            textAnchor="middle"
            fill="#34d399"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            mA
          </text>
          <text
            x="334"
            y="84"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="8.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? `${live.icMa.toFixed(1)}` : '0'}
          </text>
          <text
            x="334"
            y="47"
            textAnchor="middle"
            fill="#34d399"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            I_C = {live.powerOn ? `${live.icMa.toFixed(2)} mA` : '0.00'}
          </text>

          {/* V_CE voltmeter across collector and ground */}
          <line x1="296" y1="74" x2="296" y2="148" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="296" y1="148" x2="360" y2="148" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="360" y1="186" x2="360" y2="226" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
          <circle
            cx="360"
            cy="167"
            r="19"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="1.5"
          />
          <text
            x="360"
            y="165"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            V_CE
          </text>
          <text
            x="360"
            y="177"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="8.5"
            fontFamily="monospace"
          >
            {live.powerOn ? `${live.vceV.toFixed(1)}V` : '0V'}
          </text>
        </HighlightGroup>

        {/* Collector DC Supply V_CC */}
        <HighlightGroup partKey="collectorSupply">
          <rect
            x="438"
            y="122"
            width="48"
            height="44"
            rx="6"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text
            x="462"
            y="141"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            V_CC
          </text>
          <text
            x="462"
            y="156"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="monospace"
          >
            Col. DC
          </text>
        </HighlightGroup>

        {/* ========== DESKTOP RIGHT-HAND METER READOUT PANEL ========== */}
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
              CE TRANSISTOR READOUT
            </text>

            <rect
              x="540"
              y="48"
              width="226"
              height="44"
              rx="7"
              fill={
                !live.powerOn
                  ? '#1f1220'
                  : live.region === 'ACTIVE'
                  ? '#062c24'
                  : '#1e1b10'
              }
              stroke={
                !live.powerOn
                  ? '#f43f5e'
                  : live.region === 'ACTIVE'
                  ? '#10b981'
                  : '#f59e0b'
              }
              strokeWidth="1.3"
            />
            <text
              x="653"
              y="68"
              textAnchor="middle"
              fill={
                !live.powerOn
                  ? '#fda4af'
                  : live.region === 'ACTIVE'
                  ? '#34d399'
                  : '#fcd34d'
              }
              fontSize="12"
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
                ? live.region === 'ACTIVE'
                  ? 'Linear active bias · Ready'
                  : live.region === 'SATURATION'
                  ? 'Saturation knee (V_CE < 1 V)'
                  : 'Cutoff region (I_B ≈ 0)'
                : 'Switch ON DC supplies below'}
            </text>

            {[
              {
                label: 'Base Current I_B:',
                value: live.powerOn ? `${live.ibUa.toFixed(1)} μA` : '0.0 μA',
                color: '#fbbf24',
              },
              {
                label: 'Base-Emitter V_BE:',
                value: live.powerOn ? `${live.vbeV.toFixed(3)} V` : '0.000 V',
                color: '#38bdf8',
              },
              {
                label: 'Collector I_C:',
                value: live.powerOn ? `${live.icMa.toFixed(2)} mA` : '0.00 mA',
                color: '#34d399',
              },
              {
                label: 'Collector V_CE:',
                value: live.powerOn ? `${live.vceV.toFixed(1)} V` : '0.0 V',
                color: '#38bdf8',
              },
              {
                label: 'Operating Region:',
                value: live.region,
                color: live.region === 'ACTIVE' ? '#34d399' : '#e2e8f0',
              },
            ].map((row, idx) => (
              <g key={row.label} transform={`translate(0, ${116 + idx * 28})`}>
                <text
                  x="544"
                  y="0"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {row.label}
                </text>
                <text
                  x="762"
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
