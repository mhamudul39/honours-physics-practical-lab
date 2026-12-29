import React from 'react';
import {
  THERMISTOR_TYPES,
  THERM_TEMP_MAX_C,
  THERM_TEMP_MIN_C,
  ThermistorLiveState,
} from '../utils/thermistorTemp';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface ThermistorTempSvgProps {
  live: ThermistorLiveState;
}

export const ThermistorTempSvg: React.FC<ThermistorTempSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = THERMISTOR_TYPES[live.thermistorId];

  // Mercury height mapped from 25..95 C
  const tempFrac = (live.tempC - THERM_TEMP_MIN_C) / (THERM_TEMP_MAX_C - THERM_TEMP_MIN_C);
  const mercuryH = 22 + tempFrac * 84;
  const mercuryY = 176 - mercuryH;

  // Water tint shifts gently from cool blue to warm amber-blue with temp
  const waterFill = live.tempC < 45 ? '#0369a1' : live.tempC < 70 ? '#0284c7' : '#d97706';

  const mobilePanel = (
    <MobileReadoutPanel
      title="THERMISTOR WATER BATH READOUT"
      status={{
        text: !live.powerOn
          ? 'HEATER & OHMMETER OFF'
          : `T = ${live.tempC.toFixed(1)} °C · R = ${live.resistanceOhm!.toFixed(1)} Ω`,
        tone: !live.powerOn ? 'slate' : 'emerald',
      }}
      note={
        !live.powerOn
          ? 'Switch ON the Water Bath Heater & Digital Ohmmeter to measure thermistor resistance R(T).'
          : `${spec.shortLabel} submerged in stirred water bath (${live.tempK.toFixed(2)} K).`
      }
      items={[
        {
          label: 'Temp T (°C / K)',
          value: `${live.tempC.toFixed(1)} °C (${live.tempK.toFixed(1)} K)`,
          tone: 'amber',
        },
        {
          label: '1000 / T',
          value: `${live.invT1000.toFixed(4)} K⁻¹`,
          tone: 'sky',
        },
        {
          label: 'Resistance R',
          value: live.powerOn && live.resistanceOhm !== null ? `${live.resistanceOhm.toFixed(1)} Ω` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'ln(R)',
          value: live.powerOn && live.lnR !== null ? live.lnR.toFixed(4) : '—',
          tone: live.powerOn ? 'sky' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Thermistor Apparatus — Heated Water Bath, Precision Thermometer, NTC Probe & Digital Ohmmeter"
      testIdPrefix="th"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Thermistor temperature coefficient apparatus showing heated water bath beaker with immersed NTC thermistor probe, precision laboratory thermometer, and digital ohmmeter"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Banner */}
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
          NTC THERMISTOR · {spec.shortLabel.toUpperCase()} · T = {live.tempC.toFixed(1)} °C ({live.tempK.toFixed(1)} K) ·{' '}
          {live.powerOn ? 'POWER ON' : 'POWER OFF'}
        </text>

        {/* Water Bath Beaker & Electric Heater */}
        <HighlightGroup partKey="bath">
          {/* Hotplate / Heater Base */}
          <rect
            x="42"
            y="214"
            width="210"
            height="34"
            rx="7"
            fill="#1e293b"
            stroke={live.powerOn ? '#f97316' : '#475569'}
            strokeWidth="2"
          />
          <rect
            x="64"
            y="206"
            width="166"
            height="10"
            rx="3"
            fill={live.powerOn ? '#ea580c' : '#334155'}
          />
          <text
            x="147"
            y="235"
            textAnchor="middle"
            fill={live.powerOn ? '#fdba74' : '#94a3b8'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            Electric Heater ({live.powerOn ? 'HEATING' : 'OFF'})
          </text>

          {/* Glass Beaker */}
          <path
            d="M 62 74 L 62 204 L 232 204 L 232 74"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2.5"
          />
          {/* Water Fill */}
          <rect
            x="65"
            y="104"
            width="164"
            height="98"
            fill={waterFill}
            fillOpacity="0.28"
          />
          <line x1="65" y1="104" x2="229" y2="104" stroke="#7dd3fc" strokeWidth="1.4" opacity="0.7" />
          {/* Convection bubbles when heating */}
          {live.powerOn && (
            <g fill="#bae6fd" opacity="0.55">
              <circle cx="92" cy="186" r="2.5" />
              <circle cx="145" cy="170" r="3" />
              <circle cx="195" cy="180" r="2.2" />
              <circle cx="122" cy="144" r="2.4" />
              <circle cx="176" cy="132" r="2.8" />
            </g>
          )}
          <text x="147" y="262" textAnchor="middle" fill="#94a3b8" fontSize="9.2" fontFamily="monospace">
            Stirred Water Bath
          </text>
        </HighlightGroup>

        {/* Precision Thermometer */}
        <HighlightGroup partKey="thermometer">
          <rect x="96" y="46" width="12" height="134" rx="6" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.4" />
          <circle cx="102" cy="182" r="9" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.2" />
          <rect x="99" y={mercuryY} width="6" height={mercuryH} rx="2" fill="#ef4444" />
          {[70, 96, 122, 148].map((ty) => (
            <line key={ty} x1="108" y1={ty} x2="114" y2={ty} stroke="#94a3b8" strokeWidth="1" />
          ))}
          <text x="102" y="38" textAnchor="middle" fill="#fca5a5" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            Thermometer
          </text>
        </HighlightGroup>

        {/* NTC Thermistor Probe */}
        <HighlightGroup partKey="thermistor">
          {/* Waterproof glass sheath */}
          <rect
            x="170"
            y="54"
            width="16"
            height="122"
            rx="7"
            fill="#0f172a"
            fillOpacity="0.85"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          {/* Leads inside sheath */}
          <line x1="175" y1="54" x2="175" y2="162" stroke="#f59e0b" strokeWidth="1.5" />
          <line x1="181" y1="54" x2="181" y2="162" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* NTC Bead */}
          <circle
            cx="178"
            cy="166"
            r="6.5"
            fill={spec.color}
            stroke="#e2e8f0"
            strokeWidth="1.3"
          />
          <text x="178" y="38" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontFamily="monospace" fontWeight="700">
            NTC Probe
          </text>
        </HighlightGroup>

        {/* Connecting Leads to Digital Ohmmeter */}
        <path d="M 175 54 L 175 46 L 318 46 L 318 76" fill="none" stroke="#f59e0b" strokeWidth="2" />
        <path d="M 181 54 L 181 51 L 336 51 L 336 76" fill="none" stroke="#94a3b8" strokeWidth="2" />

        {/* Digital Ohmmeter */}
        <HighlightGroup partKey="ohmmeter">
          <rect
            x="284"
            y="76"
            width="206"
            height="156"
            rx="10"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="2"
          />
          <text x="387" y="98" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace" fontWeight="700">
            DIGITAL OHMMETER (Ω)
          </text>

          {/* LCD Screen */}
          <rect
            x="300"
            y="108"
            width="174"
            height="58"
            rx="6"
            fill="#020617"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <text
            x="387"
            y="141"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#475569'}
            fontSize="18"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn && live.resistanceOhm !== null
              ? `${live.resistanceOhm.toFixed(1)} Ω`
              : '— — — Ω'}
          </text>
          <text
            x="387"
            y="158"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="8.8"
            fontFamily="monospace"
          >
            {live.powerOn && live.lnR !== null ? `ln(R) = ${live.lnR.toFixed(4)}` : 'Meter Power OFF'}
          </text>

          {/* Terminal jacks */}
          <circle cx="318" cy="196" r="7" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.4" />
          <text x="318" y="218" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">Ω (+)</text>
          <circle cx="358" cy="196" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="358" y="218" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">COM</text>

          {/* Temperature badge on meter */}
          <rect x="394" y="180" width="80" height="36" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <text x="434" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">BATH TEMP</text>
          <text x="434" y="210" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            {live.tempC.toFixed(1)} °C
          </text>
        </HighlightGroup>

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
              LIVE THERMISTOR READOUT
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
              {live.powerOn ? 'HEATER & OHMMETER ON' : 'POWER OFF'}
            </text>

            <text x="14" y="84" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Bath Temp t (°C)</text>
            <text x="248" y="84" textAnchor="end" fill="#fde68a" fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.tempC.toFixed(1)} °C
            </text>

            <text x="14" y="110" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Absolute Temp T (K)</text>
            <text x="248" y="110" textAnchor="end" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.tempK.toFixed(2)} K
            </text>

            <text x="14" y="136" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">1000 / T (K⁻¹)</text>
            <text x="248" y="136" textAnchor="end" fill="#7dd3fc" fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.invT1000.toFixed(4)}
            </text>

            <text x="14" y="164" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Resistance R (Ω)</text>
            <text x="248" y="164" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.resistanceOhm !== null ? `${live.resistanceOhm.toFixed(1)} Ω` : '—'}
            </text>

            <text x="14" y="190" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">ln(R)</text>
            <text x="248" y="190" textAnchor="end" fill={live.powerOn ? '#38bdf8' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.lnR !== null ? live.lnR.toFixed(4) : '—'}
            </text>

            <line x1="14" y1="208" x2="248" y2="208" stroke="#1e293b" strokeWidth="1" />
            <text x="14" y="232" fill="#94a3b8" fontSize="9" fontFamily="monospace">Specimen</text>
            <text x="248" y="232" textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {spec.shortLabel}
            </text>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
