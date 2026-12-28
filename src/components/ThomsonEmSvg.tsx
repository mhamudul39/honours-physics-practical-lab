import React from 'react';
import {
  HELMHOLTZ_RADIUS_M,
  HELMHOLTZ_TURNS,
  ThomsonLiveState,
} from '../utils/thomsonEm';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface ThomsonEmSvgProps {
  live: ThomsonLiveState;
}

export const ThomsonEmSvg: React.FC<ThomsonEmSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const wireV = live.powerOn ? '#f59e0b' : '#475569';
  const wireI = live.powerOn ? '#38bdf8' : '#475569';

  // Map physical beam radius (1.8–6.6 cm) to SVG pixel radius (15–46 px) inside bulb
  const clampedR = Math.max(1.8, Math.min(6.6, live.beamRadiusCm || 3.5));
  const ringRpx = 14 + ((clampedR - 1.8) / (6.6 - 1.8)) * 31;
  // Electron gun nozzle at bottom of circle: (255, 166) -> circle center at (255, 166 - ringRpx)
  const gunX = 255;
  const gunY = 166;
  const ringCy = gunY - ringRpx;

  const mobilePanel = (
    <MobileReadoutPanel
      title="THOMSON e/m READOUT"
      status={{
        text: live.powerOn
          ? `V = ${live.anodeVoltageV} V · I = ${live.coilCurrentA.toFixed(2)} A`
          : 'POWER OFF',
        tone: live.powerOn ? 'emerald' : 'slate',
      }}
      note={live.statusText}
      items={[
        { label: 'Anode V', value: `${live.anodeVoltageV} V`, tone: 'amber' },
        { label: 'Coil I', value: live.powerOn ? `${live.coilCurrentA.toFixed(2)} A` : '—', tone: live.powerOn ? 'sky' : 'slate' },
        { label: 'Field B', value: live.powerOn ? `${live.magneticFieldMt.toFixed(3)} mT` : '—', tone: live.powerOn ? 'sky' : 'slate' },
        { label: 'Radius r', value: live.powerOn ? `${live.beamRadiusCm.toFixed(2)} cm` : '—', tone: live.powerOn ? 'emerald' : 'slate' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Fine-Beam CRT Inside Helmholtz Coils, Anode HV Supply & Coil Current Meter"
      testIdPrefix="em"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Thomson e/m apparatus showing fine-beam cathode-ray tube with glowing circular electron orbit inside Helmholtz coils, internal cm scale, anode high-voltage supply, and Helmholtz coil ammeter"
      >
        <defs>
          <radialGradient id="em-bulb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={live.powerOn ? '0.16' : '0.02'} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Header */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="10.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.5"
        >
          THOMSON FINE-BEAM e/m BENCH · {live.powerOn ? `V = ${live.anodeVoltageV} V · B = ${live.magneticFieldMt.toFixed(3)} mT` : 'POWER OFF'}
        </text>

        {/* Helmholtz Coils (outer brass/copper rings framing the CRT bulb) */}
        <HighlightGroup partKey="helmholtzCoils">
          <circle
            cx="255"
            cy="122"
            r="84"
            fill="none"
            stroke={live.powerOn ? '#b45309' : '#475569'}
            strokeWidth="9"
            opacity="0.72"
          />
          <circle
            cx="255"
            cy="122"
            r="84"
            fill="none"
            stroke={live.powerOn ? '#f59e0b' : '#64748b'}
            strokeWidth="2"
            strokeDasharray="6 3"
          />
          {/* B-field cross symbols (field into the page) */}
          {[
            [196, 86],
            [314, 86],
            [196, 158],
            [314, 158],
          ].map(([bx, by], idx) => (
            <g key={`bf-${idx}`} opacity={live.powerOn ? 0.85 : 0.35}>
              <circle cx={bx} cy={by} r="6.5" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
              <line x1={bx - 3.5} y1={by - 3.5} x2={bx + 3.5} y2={by + 3.5} stroke="#38bdf8" strokeWidth="1.2" />
              <line x1={bx + 3.5} y1={by - 3.5} x2={bx - 3.5} y2={by + 3.5} stroke="#38bdf8" strokeWidth="1.2" />
            </g>
          ))}
          <text x="255" y="34" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            HELMHOLTZ COILS (N = {HELMHOLTZ_TURNS}, R = {(HELMHOLTZ_RADIUS_M * 100).toFixed(1)} cm · B ⊗ into page)
          </text>
        </HighlightGroup>

        {/* Fine-Beam Evacuated CRT Bulb & Glowing Circular Electron Beam */}
        <HighlightGroup partKey="crtBulb">
          <circle cx="255" cy="122" r="64" fill="#060c1a" stroke="#94a3b8" strokeWidth="1.8" />
          <circle cx="255" cy="122" r="62" fill="url(#em-bulb-glow)" />

          {/* Internal mirrored cm scale bar across horizontal diameter */}
          <line x1="196" y1="122" x2="314" y2="122" stroke="#475569" strokeWidth="1.2" />
          {[-4, -2, 0, 2, 4].map((cm) => {
            const tx = 255 + cm * 12;
            return (
              <line key={`sc-${cm}`} x1={tx} y1="118" x2={tx} y2="126" stroke="#94a3b8" strokeWidth="1" />
            );
          })}

          {/* Electron gun stem at bottom of bulb */}
          <rect x="247" y="164" width="16" height="22" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
          <circle cx={gunX} cy={gunY} r="2.6" fill={live.powerOn ? '#fb923c' : '#64748b'} />

          {/* Glowing circular electron beam when Power ON */}
          {live.powerOn && (
            <g>
              <circle
                cx={gunX}
                cy={ringCy}
                r={ringRpx}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="6"
                opacity="0.24"
              />
              <circle
                cx={gunX}
                cy={ringCy}
                r={ringRpx}
                fill="none"
                stroke="#7dd3fc"
                strokeWidth="2.4"
                data-testid="em-beam-ring"
              />
              {/* Radius indicator line from ring center to right edge */}
              <line
                x1={gunX}
                y1={ringCy}
                x2={gunX + ringRpx}
                y2={ringCy}
                stroke="#34d399"
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <circle cx={gunX} cy={ringCy} r="2" fill="#34d399" />
              <text
                x={gunX}
                y={Math.max(66, ringCy - ringRpx - 6)}
                textAnchor="middle"
                fill="#6ee7b7"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                r = {live.beamRadiusCm.toFixed(2)} cm
              </text>
            </g>
          )}

          <text x="255" y="216" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace" fontWeight="700">
            Fine-Beam CRT & Electron Gun
          </text>
        </HighlightGroup>

        {/* Left: High-Voltage Anode DC Supply (V) */}
        <HighlightGroup partKey="anodeSupply">
          <polyline
            points="92,160 92,175 247,175"
            fill="none"
            stroke={wireV}
            strokeWidth="1.8"
          />
          <rect x="22" y="96" width="136" height="66" rx="8" fill="#111827" stroke={live.powerOn ? '#f59e0b' : '#475569'} strokeWidth="1.6" />
          <text x="90" y="113" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            ANODE HV SUPPLY (V)
          </text>
          <rect x="36" y="121" width="108" height="24" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="90" y="137" textAnchor="middle" fill={live.powerOn ? '#fde68a' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.anodeVoltageV} V` : '0 V'}
          </text>
          <text x="90" y="156" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
            Constant during sweep
          </text>
        </HighlightGroup>

        {/* Right: Helmholtz Coil DC Supply & Ammeter (I, B) */}
        <HighlightGroup partKey="coilSupply">
          <polyline
            points="339,122 362,122"
            fill="none"
            stroke={wireI}
            strokeWidth="1.8"
          />
          <rect x="362" y="88" width="134" height="74" rx="8" fill="#111827" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="1.6" />
          <text x="429" y="105" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            COIL SUPPLY & AMMETER
          </text>
          <rect x="374" y="113" width="110" height="24" rx="4" fill="#020617" stroke="#1e293b" strokeWidth="1" />
          <text x="429" y="129" textAnchor="middle" fill={live.powerOn ? '#38bdf8' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `${live.coilCurrentA.toFixed(2)} A` : '0.00 A'}
          </text>
          <text x="429" y="152" textAnchor="middle" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="8.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? `B = ${live.magneticFieldMt.toFixed(3)} mT` : 'B = 0.000 mT'}
          </text>
        </HighlightGroup>

        {/* Bottom Scale Summary Strip */}
        <rect x="34" y="224" width="442" height="44" rx="8" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />
        <text x="52" y="242" fill="#94a3b8" fontSize="8.2" fontFamily="monospace">
          Orbit Diameter 2r: <tspan fill={live.powerOn ? '#6ee7b7' : '#64748b'} fontWeight="700">{live.powerOn ? `${live.beamDiameterCm.toFixed(2)} cm` : '—'}</tspan>
        </text>
        <text x="235" y="242" fill="#94a3b8" fontSize="8.2" fontFamily="monospace">
          B²: <tspan fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontWeight="700">{live.powerOn ? `${live.bSquaredMt2.toFixed(3)} mT²` : '—'}</tspan>
        </text>
        <text x="366" y="242" fill="#94a3b8" fontSize="8.2" fontFamily="monospace">
          1/r²: <tspan fill={live.powerOn ? '#fde68a' : '#64748b'} fontWeight="700">{live.powerOn ? `${live.invRSquaredM2.toFixed(1)} m⁻²` : '—'}</tspan>
        </text>
        <text x="255" y="260" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
          Mirrored internal scale eliminates parallax · Keep V fixed while varying coil current I
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="524" y="18" width="258" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="653" y="40" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700" letterSpacing="0.8">
              THOMSON e/m READOUT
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
              {live.powerOn ? 'ELECTRON BEAM ACTIVE' : 'POWER OFF'}
            </text>
            <text x="653" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
              {live.powerOn ? `Closed circular orbit (r = ${live.beamRadiusCm.toFixed(2)} cm)` : 'Switch ON supplies below'}
            </text>

            {[
              { k: 'Anode Voltage V:', v: `${live.anodeVoltageV} V`, c: '#fbbf24' },
              { k: 'Coil Current I:', v: live.powerOn ? `${live.coilCurrentA.toFixed(2)} A` : '—', c: '#38bdf8' },
              { k: 'Helmholtz B:', v: live.powerOn ? `${live.magneticFieldMt.toFixed(3)} mT` : '—', c: '#7dd3fc' },
              { k: 'Orbit Radius r:', v: live.powerOn ? `${live.beamRadiusCm.toFixed(2)} cm` : '—', c: '#34d399' },
              { k: '1/r² (m⁻²):', v: live.powerOn ? `${live.invRSquaredM2.toFixed(1)}` : '—', c: '#fde68a' },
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
