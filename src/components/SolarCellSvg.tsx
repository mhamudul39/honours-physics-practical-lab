import React from 'react';
import {
  SOLAR_CELLS,
  SolarLiveState,
  formatLoadOhm,
} from '../utils/solarCell';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface SolarCellSvgProps {
  live: SolarLiveState;
}

export const SolarCellSvg: React.FC<SolarCellSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const cell = SOLAR_CELLS[live.cellId];

  // Lamp horizontal position visually shifts closer/farther based on distanceCm (20..34)
  const lampX = live.distanceCm <= 22 ? 68 : live.distanceCm <= 28 ? 50 : 34;

  // Rheostat wiper position (0..1)
  const wiperNorm =
    live.rLoadOhm === null
      ? 1
      : Math.min(1, Math.log10(1 + live.rLoadOhm) / Math.log10(1 + 100));
  const wiperX = 292 + wiperNorm * 92;

  const mobilePanel = (
    <MobileReadoutPanel
      title="SOLAR CELL METER READOUT"
      status={{
        text: !live.powerOn
          ? 'LAMP POWER OFF'
          : `V = ${live.voltageV!.toFixed(3)} V · I = ${live.currentMa!.toFixed(1)} mA`,
        tone: !live.powerOn ? 'slate' : 'emerald',
      }}
      note={
        !live.powerOn
          ? 'Switch ON the illumination lamp to illuminate the silicon cell and read V, I, and P.'
          : `Illuminated at ${live.irradianceWm2} W/m² (d = ${live.distanceCm} cm). P_in = ${live.incidentPowerMw.toFixed(0)} mW.`
      }
      items={[
        {
          label: 'Load R_L',
          value: formatLoadOhm(live.rLoadOhm),
          tone: 'amber',
        },
        {
          label: 'Voltage V',
          value: live.powerOn && live.voltageV !== null ? `${live.voltageV.toFixed(3)} V` : '—',
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'Current I',
          value: live.powerOn && live.currentMa !== null ? `${live.currentMa.toFixed(1)} mA` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Power P = V·I',
          value: live.powerOn && live.powerMw !== null ? `${live.powerMw.toFixed(2)} mW` : '—',
          tone: live.powerOn ? 'amber' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Solar Cell I–V Apparatus — Calibrated Lamp, Silicon Solar Cell, Load Rheostat, Voltmeter & Milliammeter"
      testIdPrefix="sc"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Solar cell characteristics apparatus showing illumination lamp on optical bench, silicon solar cell panel, variable load rheostat, digital voltmeter, and digital milliammeter"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="19"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.35"
        >
          SOLAR CELL · {cell.shortLabel.toUpperCase()} ({cell.areaCm2.toFixed(0)} cm²) · {live.irradianceWm2} W/m² ·{' '}
          {live.powerOn ? 'LAMP ON' : 'LAMP OFF'}
        </text>

        {/* Optical bench rail */}
        <rect x="20" y="216" width="218" height="10" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1" />
        <text x="128" y="241" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
          Optical Bench · d = {live.distanceCm} cm
        </text>

        {/* Light Rays when lamp is ON */}
        {live.powerOn && (
          <g opacity="0.72">
            {[94, 118, 142, 166].map((ry) => (
              <line
                key={ry}
                x1={lampX + 42}
                y1={130}
                x2={174}
                y2={ry}
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            ))}
            <polygon
              points={`${lampX + 38},108 176,82 176,178 ${lampX + 38},152`}
              fill="#fbbf24"
              fillOpacity="0.11"
            />
          </g>
        )}

        {/* Calibrated Lamp */}
        <HighlightGroup partKey="lamp">
          <rect
            x={lampX}
            y="96"
            width="42"
            height="68"
            rx="8"
            fill="#1e293b"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="2"
          />
          <circle
            cx={lampX + 26}
            cy="130"
            r="14"
            fill={live.powerOn ? '#f59e0b' : '#334155'}
            stroke={live.powerOn ? '#fde68a' : '#64748b'}
            strokeWidth="1.6"
          />
          <rect x={lampX + 16} y="164" width="10" height="52" fill="#475569" />
          <text
            x={lampX + 21}
            y="84"
            textAnchor="middle"
            fill={live.powerOn ? '#fde68a' : '#94a3b8'}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Lamp
          </text>
          <text
            x={lampX + 21}
            y="260"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="9"
            fontFamily="monospace"
          >
            {live.irradianceWm2} W/m²
          </text>
        </HighlightGroup>

        {/* Silicon Solar Cell Panel */}
        <HighlightGroup partKey="cell">
          <rect
            x="176"
            y="78"
            width="42"
            height="104"
            rx="5"
            fill="#0f172a"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="2"
          />
          {/* Silicon wafer grid */}
          <rect
            x="182"
            y="84"
            width="30"
            height="92"
            rx="2"
            fill={cell.color}
            fillOpacity={live.powerOn ? 0.55 : 0.25}
            stroke="#7dd3fc"
            strokeWidth="1"
          />
          {[102, 120, 138, 156].map((gy) => (
            <line key={gy} x1="182" y1={gy} x2="212" y2={gy} stroke="#bae6fd" strokeWidth="0.7" opacity="0.6" />
          ))}
          <line x1="197" y1="84" x2="197" y2="176" stroke="#bae6fd" strokeWidth="0.8" opacity="0.7" />
          {/* Stand */}
          <rect x="192" y="182" width="10" height="34" fill="#475569" />
          <text x="197" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace" fontWeight="700">
            Solar Cell
          </text>
          <text x="197" y="260" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace">
            {cell.shortLabel}
          </text>
        </HighlightGroup>

        {/* Circuit Wiring */}
        <g stroke="#64748b" strokeWidth="2" fill="none">
          {/* Top wire from solar cell (+) to milliammeter and rheostat */}
          <path d="M 218 96 L 266 96 L 266 72 L 296 72" />
          <path d="M 380 72 L 424 72 L 424 176 L 398 176" />
          {/* Bottom return wire from rheostat to solar cell (-) */}
          <path d="M 284 176 L 218 176" />
          {/* Parallel voltmeter branch */}
          <path d="M 252 96 L 252 138 L 284 138" stroke="#38bdf8" strokeDasharray="3 2" />
          <path d="M 252 176 L 252 152" stroke="#38bdf8" strokeDasharray="3 2" />
        </g>

        {/* Polarity markers */}
        <text x="226" y="92" fill="#f87171" fontSize="11" fontFamily="monospace" fontWeight="700">+</text>
        <text x="226" y="190" fill="#94a3b8" fontSize="12" fontFamily="monospace" fontWeight="700">−</text>

        {/* Meters (Milliammeter & Voltmeter) */}
        <HighlightGroup partKey="meters">
          {/* Milliammeter */}
          <rect
            x="296"
            y="42"
            width="84"
            height="58"
            rx="7"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="1.8"
          />
          <text x="338" y="57" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            MILLIAMMETER (I)
          </text>
          <text
            x="338"
            y="82"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#64748b'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn && live.currentMa !== null ? `${live.currentMa.toFixed(1)} mA` : '— —'}
          </text>

          {/* Voltmeter */}
          <rect
            x="284"
            y="108"
            width="108"
            height="52"
            rx="7"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.8"
          />
          <text x="338" y="123" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            VOLTMETER (V)
          </text>
          <text
            x="338"
            y="146"
            textAnchor="middle"
            fill={live.powerOn ? '#7dd3fc' : '#64748b'}
            fontSize="13.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn && live.voltageV !== null ? `${live.voltageV.toFixed(3)} V` : '— —'}
          </text>
        </HighlightGroup>

        {/* Variable Load Rheostat */}
        <HighlightGroup partKey="rheostat">
          <rect
            x="284"
            y="174"
            width="114"
            height="42"
            rx="6"
            fill="#111827"
            stroke={live.rLoadOhm === null ? '#f43f5e' : '#f59e0b'}
            strokeWidth="1.8"
          />
          {/* Resistor coil zigzag */}
          <path
            d="M 294 195 L 302 186 L 310 204 L 318 186 L 326 204 L 334 186 L 342 204 L 350 186 L 358 204 L 366 186 L 374 204 L 386 195"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.8"
          />
          {/* Sliding wiper */}
          <polygon
            points={`${wiperX},175 ${wiperX - 5},167 ${wiperX + 5},167`}
            fill={live.rLoadOhm === null ? '#f43f5e' : '#f59e0b'}
          />
          <text
            x="341"
            y="232"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="9.8"
            fontFamily="monospace"
            fontWeight="700"
          >
            Load R_L = {formatLoadOhm(live.rLoadOhm)}
          </text>
          <text
            x="341"
            y="247"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="8.8"
            fontFamily="monospace"
          >
            {live.rLoadOhm === null ? 'Circuit Open (V_oc)' : live.rLoadOhm === 0 ? 'Short Circuit (I_sc)' : 'Variable Load Rheostat'}
          </text>
        </HighlightGroup>

        {/* Output Power Indicator Badge */}
        <rect
          x="426"
          y="108"
          width="74"
          height="52"
          rx="6"
          fill="#0f172a"
          stroke={live.powerOn ? '#f59e0b' : '#334155'}
          strokeWidth="1.4"
        />
        <text x="463" y="123" textAnchor="middle" fill="#94a3b8" fontSize="8.2" fontFamily="monospace" fontWeight="700">
          POWER P
        </text>
        <text
          x="463"
          y="146"
          textAnchor="middle"
          fill={live.powerOn ? '#fbbf24' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {live.powerOn && live.powerMw !== null ? `${live.powerMw.toFixed(1)}` : '—'}
        </text>
        <text x="463" y="156" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
          mW
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g transform="translate(524, 16)">
            <rect
              x="0"
              y="0"
              width="262"
              height="252"
              rx="10"
              fill="#0f172a"
              stroke="#1e293b"
              strokeWidth="1.5"
            />
            <text x="14" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="700">
              LIVE PHOTOVOLTAIC READOUT
            </text>
            <rect
              x="14"
              y="34"
              width="234"
              height="24"
              rx="5"
              fill={live.powerOn ? '#064e3b' : '#1e293b'}
              stroke={live.powerOn ? '#10b981' : '#475569'}
              strokeWidth="1"
            />
            <text
              x="131"
              y="50"
              textAnchor="middle"
              fill={live.powerOn ? '#6ee7b7' : '#cbd5e1'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.powerOn ? 'ILLUMINATION LAMP ON' : 'LAMP POWER OFF'}
            </text>

            <text x="14" y="82" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Load Resistance R_L</text>
            <text x="248" y="82" textAnchor="end" fill="#fde68a" fontSize="11" fontFamily="monospace" fontWeight="700">
              {formatLoadOhm(live.rLoadOhm)}
            </text>

            <text x="14" y="108" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Terminal Voltage V</text>
            <text x="248" y="108" textAnchor="end" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.voltageV !== null ? `${live.voltageV.toFixed(3)} V` : '—'}
            </text>

            <text x="14" y="134" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Load Current I</text>
            <text x="248" y="134" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.currentMa !== null ? `${live.currentMa.toFixed(1)} mA` : '—'}
            </text>

            <text x="14" y="160" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Output Power P = V·I</text>
            <text x="248" y="160" textAnchor="end" fill={live.powerOn ? '#fbbf24' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.powerMw !== null ? `${live.powerMw.toFixed(2)} mW` : '—'}
            </text>

            <line x1="14" y1="178" x2="248" y2="178" stroke="#1e293b" strokeWidth="1" />

            <text x="14" y="198" fill="#94a3b8" fontSize="9" fontFamily="monospace">Incident Irradiance E</text>
            <text x="248" y="198" textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
              {live.irradianceWm2} W/m² (d={live.distanceCm} cm)
            </text>

            <text x="14" y="218" fill="#94a3b8" fontSize="9" fontFamily="monospace">Active Cell Area A</text>
            <text x="248" y="218" textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
              {live.areaCm2.toFixed(1)} cm²
            </text>

            <text x="14" y="238" fill="#94a3b8" fontSize="9" fontFamily="monospace">Optical Input Power P_in</text>
            <text x="248" y="238" textAnchor="end" fill="#38bdf8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {live.incidentPowerMw.toFixed(0)} mW ({(live.incidentPowerMw / 1000).toFixed(2)} W)
            </text>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
