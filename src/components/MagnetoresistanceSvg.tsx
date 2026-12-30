import React from 'react';
import {
  MR_MAX_FIELD_T,
  MR_SAMPLES,
  type MagnetoresistanceMeasurement,
  type MagnetoresistanceSetup,
} from '../utils/magnetoresistance';

interface MagnetoresistanceSvgProps {
  powerOn: boolean;
  setup: MagnetoresistanceSetup;
  measurement: MagnetoresistanceMeasurement;
}

export const MagnetoresistanceSvg: React.FC<MagnetoresistanceSvgProps> = ({
  powerOn,
  setup,
  measurement,
}) => {
  const spec = MR_SAMPLES[setup.sampleId];
  const fieldMag = Math.abs(measurement.signedFieldT);
  const fieldFrac = Math.min(1, fieldMag / MR_MAX_FIELD_T);
  const isReversed = measurement.signedFieldT < -1e-6;
  const fieldActive = powerOn && fieldMag > 0.005;

  const magnetStroke = powerOn ? '#f97316' : '#475569';
  const probeStroke = powerOn ? '#38bdf8' : '#475569';
  const voltStroke = powerOn ? '#fbbf24' : '#475569';
  const fieldColor = fieldActive ? (isReversed ? '#c084fc' : '#34d399') : '#334155';

  // Lorentz deflection bow for carrier trajectory inside sample (larger |B| -> stronger arc)
  const bow = powerOn ? (isReversed ? -1 : 1) * fieldFrac * 18 : 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
          Apparatus Diagram — Transverse Magnetoresistance Probe &amp; Electromagnet
        </span>
        <span
          className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md border ${
            powerOn
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-800/80 border-slate-700 text-slate-400'
          }`}
        >
          {powerOn
            ? `POWER ON · ${spec.shortName} · B = ${measurement.signedFieldT >= 0 ? '+' : ''}${measurement.signedFieldT.toFixed(2)} T`
            : 'POWER OFF · STANDBY'}
        </span>
      </div>

      <svg
        viewBox="0 0 860 400"
        className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800/90"
        role="img"
        aria-label="Magnetoresistance apparatus diagram showing electromagnet N and S poles, transverse bismuth or semiconductor probe, Lorentz-deflected carrier trajectories, gaussmeter, magnet ammeter, constant current supply, and digital millivoltmeter"
      >
        {/* Subtle lab background grid */}
        <g stroke="#1e293b" strokeWidth="0.6" opacity="0.35">
          {[80, 160, 240, 320].map((y) => (
            <line key={`hy-${y}`} x1="16" y1={y} x2="844" y2={y} />
          ))}
          {[140, 280, 420, 560, 700].map((x) => (
            <line key={`vx-${x}`} x1={x} y1="16" x2={x} y2="384" />
          ))}
        </g>

        {/* LEFT TOP: Electromagnet Power Supply & Ammeter */}
        <g>
          <rect
            x="20"
            y="38"
            width="206"
            height="150"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#f97316' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="123" y="61" textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="700">
            Electromagnet Supply
          </text>
          <text x="123" y="77" textAnchor="middle" fill="#94a3b8" fontSize="11">
            {isReversed ? 'Polarity: Reversed (−B)' : 'Polarity: Forward (+B)'}
          </text>
          <rect
            x="38"
            y="90"
            width="170"
            height="44"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="123"
            y="119"
            textAnchor="middle"
            fill={powerOn ? '#fb923c' : '#64748b'}
            fontSize="19"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `I_m = ${measurement.magnetCurrentA.toFixed(2)} A` : 'OFF'}
          </text>
          <text x="123" y="160" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Coil Ammeter (0–4.0 A)
          </text>
        </g>

        {/* LEFT BOTTOM: Calibrated Digital Gaussmeter */}
        <g>
          <rect
            x="20"
            y="218"
            width="206"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke={fieldActive ? fieldColor : '#334155'}
            strokeWidth="1.6"
          />
          <text x="123" y="241" textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="700">
            Hall Gaussmeter
          </text>
          <text x="123" y="257" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Signed Field B in Pole Gap
          </text>
          <rect
            x="38"
            y="270"
            width="170"
            height="44"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="123"
            y="299"
            textAnchor="middle"
            fill={powerOn ? (isReversed ? '#d8b4fe' : '#34d399') : '#64748b'}
            fontSize="19"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? `${measurement.signedFieldT >= 0 ? '+' : ''}${measurement.signedFieldT.toFixed(2)} T`
              : 'OFF'}
          </text>
          <text x="123" y="343" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {powerOn ? `B² = ${measurement.fieldSquaredT2.toFixed(4)} T²` : 'Gaussmeter Standby'}
          </text>
        </g>

        {/* CENTER: Electromagnet Poles, Magnetic Field & Transverse Probe */}
        <g>
          <text x="430" y="32" textAnchor="middle" fill="#e2e8f0" fontSize="13.5" fontWeight="700">
            Electromagnet Pole Gap &amp; Transverse Probe (B ⊥ I)
          </text>

          {/* Top Pole Piece */}
          <rect
            x="312"
            y="54"
            width="236"
            height="58"
            rx="8"
            fill="#1e293b"
            stroke={magnetStroke}
            strokeWidth="2"
          />
          {/* Top Coil Windings */}
          {[330, 354, 378, 402, 426, 450, 474, 498, 522].map((cx) => (
            <line
              key={`tc-${cx}`}
              x1={cx}
              y1="56"
              x2={cx}
              y2="110"
              stroke={magnetStroke}
              strokeWidth="2"
              opacity="0.45"
            />
          ))}
          <text
            x="430"
            y="90"
            textAnchor="middle"
            fill={isReversed ? '#93c5fd' : '#fca5a5'}
            fontSize="20"
            fontWeight="800"
            fontFamily="monospace"
          >
            {isReversed ? 'SOUTH (S)' : 'NORTH (N)'}
          </text>

          {/* Bottom Pole Piece */}
          <rect
            x="312"
            y="296"
            width="236"
            height="58"
            rx="8"
            fill="#1e293b"
            stroke={magnetStroke}
            strokeWidth="2"
          />
          {[330, 354, 378, 402, 426, 450, 474, 498, 522].map((cx) => (
            <line
              key={`bc-${cx}`}
              x1={cx}
              y1="298"
              x2={cx}
              y2="352"
              stroke={magnetStroke}
              strokeWidth="2"
              opacity="0.45"
            />
          ))}
          <text
            x="430"
            y="332"
            textAnchor="middle"
            fill={isReversed ? '#fca5a5' : '#93c5fd'}
            fontSize="20"
            fontWeight="800"
            fontFamily="monospace"
          >
            {isReversed ? 'NORTH (N)' : 'SOUTH (S)'}
          </text>

          {/* Vertical Magnetic Field Lines across Pole Gap */}
          {[342, 386, 430, 474, 518].map((fx) => {
            const arrowTipY = isReversed ? 124 : 284;
            const arrowBaseY = isReversed ? 134 : 274;
            return (
              <g key={`fl-${fx}`} opacity={fieldActive ? 0.35 + fieldFrac * 0.65 : 0.2}>
                <line
                  x1={fx}
                  y1="118"
                  x2={fx}
                  y2="290"
                  stroke={fieldColor}
                  strokeWidth={fieldActive ? 1.8 : 1.1}
                  strokeDasharray={fieldActive ? '5 4' : '3 5'}
                />
                {fieldActive && (
                  <polygon
                    points={`${fx},${arrowTipY} ${fx - 4.5},${arrowBaseY} ${fx + 4.5},${arrowBaseY}`}
                    fill={fieldColor}
                  />
                )}
              </g>
            );
          })}

          {/* Field Direction Label */}
          <text
            x="558"
            y="144"
            fill={fieldActive ? fieldColor : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {fieldActive ? (isReversed ? '↑ −B' : '↓ +B') : 'B = 0'}
          </text>

          {/* Magnetoresistance Probe Element in Centre of Gap */}
          <rect
            x="332"
            y="174"
            width="196"
            height="60"
            rx="7"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2.2"
          />
          {/* Lorentz-deflected carrier paths inside sample */}
          {[192, 204, 216].map((cy, idx) => (
            <path
              key={`path-${idx}`}
              d={`M 346 ${cy} Q 430 ${cy + bow} 514 ${cy}`}
              fill="none"
              stroke={powerOn ? (fieldActive ? '#fbbf24' : '#38bdf8') : '#475569'}
              strokeWidth="1.9"
              strokeDasharray={fieldActive ? '4 3' : undefined}
            />
          ))}
          <text
            x="430"
            y="165"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="11.5"
            fontWeight="700"
          >
            {spec.name}
          </text>
          <text
            x="430"
            y="252"
            textAnchor="middle"
            fill={fieldActive ? '#fde68a' : '#94a3b8'}
            fontSize="10.5"
            fontFamily="monospace"
          >
            {fieldActive
              ? 'Lorentz Force Deflects Carriers → Longer Path → R(B) ↑'
              : 'Zero Field: Straight Carrier Drift Path → R(0)'}
          </text>

          {/* Current & Voltage Terminals on Probe */}
          <circle cx="332" cy="204" r="5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
          <circle cx="528" cy="204" r="5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
          <circle cx="378" cy="234" r="4.5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1" />
          <circle cx="482" cy="234" r="4.5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1" />

          {/* Electromagnet supply wiring */}
          <path
            d="M 226 98 L 274 98 L 274 82 L 312 82"
            fill="none"
            stroke={magnetStroke}
            strokeWidth="2.2"
          />
          <path
            d="M 226 144 L 262 144 L 262 325 L 312 325"
            fill="none"
            stroke={magnetStroke}
            strokeWidth="2.2"
          />

          {/* Gaussmeter probe wire into pole gap */}
          <path
            d="M 226 292 L 296 292 L 296 204 L 318 204"
            fill="none"
            stroke={fieldActive ? fieldColor : '#64748b'}
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        </g>

        {/* WIRING TO RIGHT INSTRUMENTS */}
        {/* Constant-Current Source to Probe Outer Terminals */}
        <path
          d="M 528 204 L 592 204 L 592 98 L 634 98"
          fill="none"
          stroke={probeStroke}
          strokeWidth="2.2"
        />
        <path
          d="M 332 204 L 306 204 L 306 144 L 604 144 L 634 144"
          fill="none"
          stroke={probeStroke}
          strokeWidth="2.2"
          opacity="0.7"
        />
        {/* Millivoltmeter to Probe Voltage Taps */}
        <path
          d="M 482 234 L 482 276 L 596 276 L 596 266 L 634 266"
          fill="none"
          stroke={voltStroke}
          strokeWidth="2.2"
        />
        <path
          d="M 378 234 L 378 286 L 608 286 L 608 318 L 634 318"
          fill="none"
          stroke={voltStroke}
          strokeWidth="2.2"
        />

        {/* RIGHT TOP: Constant-Current Probe Supply */}
        <g>
          <rect
            x="634"
            y="38"
            width="206"
            height="150"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="737" y="61" textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="700">
            Constant-Current Source
          </text>
          <text x="737" y="77" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Sample Probe Current I
          </text>
          <rect
            x="652"
            y="90"
            width="170"
            height="44"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="737"
            y="119"
            textAnchor="middle"
            fill={powerOn ? '#38bdf8' : '#64748b'}
            fontSize="19"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${setup.sampleCurrentMa.toFixed(1)} mA` : 'OFF'}
          </text>
          <text x="737" y="160" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {`Stated a = ${spec.statedCoeffA.toFixed(3)} T⁻²`}
          </text>
        </g>

        {/* RIGHT BOTTOM: Digital Millivoltmeter & Live R(B) */}
        <g>
          <rect
            x="634"
            y="218"
            width="206"
            height="148"
            rx="10"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="737" y="241" textAnchor="middle" fill="#cbd5e1" fontSize="12.5" fontWeight="700">
            Digital Millivoltmeter
          </text>
          <text x="737" y="257" textAnchor="middle" fill="#94a3b8" fontSize="11">
            Probe Drop V &amp; R(B) = V/I
          </text>
          <rect
            x="652"
            y="270"
            width="170"
            height="44"
            rx="6"
            fill="#020617"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="737"
            y="299"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#64748b'}
            fontSize="18"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${measurement.voltageMv.toFixed(2)} mV` : 'OFF'}
          </text>
          <text x="737" y="343" textAnchor="middle" fill="#34d399" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {powerOn
              ? `R(B) = ${measurement.resistanceOhm.toFixed(3)} Ω`
              : 'Meter Standby'}
          </text>
        </g>
      </svg>
    </div>
  );
};
