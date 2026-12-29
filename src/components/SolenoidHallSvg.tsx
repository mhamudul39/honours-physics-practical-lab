import React from 'react';
import {
  SOLENOID_MAX_POS_CM,
  SOLENOID_MIN_POS_CM,
  SolenoidLiveState,
} from '../utils/solenoidHall';

interface SolenoidHallSvgProps {
  live: SolenoidLiveState;
}

export const SolenoidHallSvg: React.FC<SolenoidHallSvgProps> = ({ live }) => {
  const powerOn = live.powerOn;

  // Map axial position x (-25..+25 cm) onto SVG rail x (188..532, centre = 360)
  const railLeft = 188;
  const railRight = 532;
  const railCenter = 360;
  const railHalfW = (railRight - railLeft) / 2; // 172 px for 25 cm -> 6.88 px/cm
  const pxPerCm = railHalfW / SOLENOID_MAX_POS_CM;

  const posToSvgX = (cm: number) =>
    railCenter + Math.max(SOLENOID_MIN_POS_CM, Math.min(SOLENOID_MAX_POS_CM, cm)) * pxPerCm;

  // Visual solenoid span scaled from L (clamped to fit cleanly inside rail)
  const halfLPx = Math.max(46, Math.min(138, (live.coil.lengthCm / 2) * pxPerCm));
  const solLeft = railCenter - halfLPx;
  const solRight = railCenter + halfLPx;
  const solTop = 86;
  const solBottom = 166;
  const solMidY = (solTop + solBottom) / 2;

  const probeTipX = posToSvgX(live.positionCm);

  // Number of copper winding loops drawn visually
  const visualTurns = Math.max(12, Math.min(26, Math.round(halfLPx / 6.5)));
  const turnSpacing = (solRight - solLeft) / visualTurns;

  // Intensity factor for magnetic field lines when Power ON
  const fieldStrengthFrac = powerOn
    ? Math.min(1, Math.max(0.2, live.theoreticalInfiniteCentreMt / 12))
    : 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
          Solenoid &amp; Axial Hall Probe Bench
        </span>
        <span className="text-xs font-mono text-slate-400">
          N = {live.coil.turnsN} · L = {live.coil.lengthCm.toFixed(1)} cm · R ={' '}
          {live.coil.radiusCm.toFixed(1)} cm · n = {live.turnDensityPerM.toFixed(0)} m⁻¹
        </span>
      </div>

      <div className="p-2 sm:p-4 bg-[#0b1120]">
        <svg
          viewBox="0 0 740 318"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Labelled finite solenoid coil with DC power supply, movable axial Hall probe on centimetre rail, and digital Gaussmeter"
        >
          {/* Lab Bench Surface */}
          <rect x="14" y="286" width="712" height="12" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />

          {/* ================= 1. DC POWER SUPPLY & AMMETER (LEFT) ================= */}
          <g>
            <rect
              x="20"
              y="148"
              width="140"
              height="138"
              rx="10"
              fill="#0f172a"
              stroke={powerOn ? '#10b981' : '#475569'}
              strokeWidth="1.6"
            />
            <text x="90" y="168" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
              DC SUPPLY
            </text>

            {/* Current Ammeter Display */}
            <rect x="34" y="178" width="112" height="36" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text
              x="90"
              y="201"
              textAnchor="middle"
              fill={powerOn ? '#fbbf24' : '#475569'}
              fontSize="14"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn ? `${live.currentA.toFixed(2)} A` : '0.00 A'}
            </text>

            {/* Power Status LED */}
            <circle cx="46" cy="234" r="5" fill={powerOn ? '#10b981' : '#ef4444'} />
            <text
              x="58"
              y="238"
              fill={powerOn ? '#6ee7b7' : '#fca5a5'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn ? 'DC ON' : 'DC OFF'}
            </text>

            <text x="90" y="268" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              Ammeter (0–5 A)
            </text>
          </g>

          {/* Power Leads from DC Supply to Solenoid */}
          <path
            d={`M 160 184 L ${solLeft + 10} 184 L ${solLeft + 10} ${solBottom}`}
            fill="none"
            stroke={powerOn ? '#f59e0b' : '#64748b'}
            strokeWidth="2.4"
          />
          <path
            d={`M 160 202 L ${solRight - 10} 202 L ${solRight - 10} ${solBottom}`}
            fill="none"
            stroke={powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2.2"
          />

          {/* ================= 2. FINITE SOLENOID & MAGNETIC FIELD (CENTER) ================= */}
          <g>
            {/* Title above solenoid */}
            <text x={railCenter} y="24" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="700">
              Air-Core Solenoid (L = {live.coil.lengthCm.toFixed(1)} cm, N = {live.coil.turnsN})
            </text>

            {/* Length Dimension Bracket */}
            <line x1={solLeft} y1="42" x2={solRight} y2="42" stroke="#64748b" strokeWidth="1.2" />
            <line x1={solLeft} y1="36" x2={solLeft} y2="48" stroke="#64748b" strokeWidth="1.2" />
            <line x1={solRight} y1="36" x2={solRight} y2="48" stroke="#64748b" strokeWidth="1.2" />
            <text x={solLeft} y="62" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              −L/2
            </text>
            <text x={railCenter} y="62" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              x = 0
            </text>
            <text x={solRight} y="62" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              +L/2
            </text>

            {/* Centre vertical dashed reference line */}
            <line
              x1={railCenter}
              y1="68"
              x2={railCenter}
              y2="254"
              stroke="#38bdf8"
              strokeWidth="1"
              strokeDasharray="3 3"
              strokeOpacity="0.45"
            />

            {/* Solenoid Inner Bore */}
            <rect
              x={solLeft}
              y={solTop}
              width={solRight - solLeft}
              height={solBottom - solTop}
              rx="6"
              fill="#020617"
              stroke="#475569"
              strokeWidth="1.5"
            />

            {/* Axial Magnetic Field Lines inside & fringing outside when Power ON */}
            {powerOn && (
              <g opacity={0.35 + fieldStrengthFrac * 0.55}>
                {/* Central straight field line */}
                <line
                  x1={solLeft - 38}
                  y1={solMidY}
                  x2={solRight + 38}
                  y2={solMidY}
                  stroke="#38bdf8"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                {/* Upper & lower fringing curves */}
                <path
                  d={`M ${solLeft - 28} ${solTop - 10} Q ${solLeft} ${solTop + 14} ${railCenter} ${solTop + 16} Q ${solRight} ${solTop + 14} ${solRight + 28} ${solTop - 10}`}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                />
                <path
                  d={`M ${solLeft - 28} ${solBottom + 10} Q ${solLeft} ${solBottom - 14} ${railCenter} ${solBottom - 16} Q ${solRight} ${solBottom - 14} ${solRight + 28} ${solBottom + 10}`}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                />
                {/* Field direction arrow (B ->) */}
                <polygon
                  points={`${solRight + 38},${solMidY} ${solRight + 28},${solMidY - 4} ${solRight + 28},${solMidY + 4}`}
                  fill="#38bdf8"
                />
              </g>
            )}

            {/* Copper Solenoid Winding Turns */}
            {Array.from({ length: visualTurns + 1 }).map((_, idx) => {
              const wx = solLeft + idx * turnSpacing;
              return (
                <g key={idx}>
                  <line
                    x1={wx}
                    y1={solTop - 4}
                    x2={wx}
                    y2={solTop + 6}
                    stroke="#f59e0b"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <line
                    x1={wx}
                    y1={solBottom - 6}
                    x2={wx}
                    y2={solBottom + 4}
                    stroke="#d97706"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Solenoid Support Feet */}
            <rect x={solLeft + 14} y={solBottom + 4} width="10" height="14" fill="#475569" />
            <rect x={solRight - 24} y={solBottom + 4} width="10" height="14" fill="#475569" />

            {/* ================= HALL PROBE STEM & SENSOR TIP ================= */}
            {/* Probe rod extending from right carrier into the bore */}
            <line
              x1={probeTipX}
              y1={solMidY}
              x2="564"
              y2={solMidY}
              stroke="#e2e8f0"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            {/* Hall Sensor Tip (glowing emerald when measuring field) */}
            <rect
              x={probeTipX - 6}
              y={solMidY - 8}
              width="12"
              height="16"
              rx="2"
              fill={powerOn ? '#10b981' : '#94a3b8'}
              stroke="#020617"
              strokeWidth="1.2"
            />
            {/* Position drop line down to cm rail */}
            <line
              x1={probeTipX}
              y1={solMidY + 10}
              x2={probeTipX}
              y2="246"
              stroke="#10b981"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <polygon
              points={`${probeTipX},248 ${probeTipX - 5},239 ${probeTipX + 5},239`}
              fill="#10b981"
            />

            {/* Label for Hall Probe Tip */}
            <text
              x={Math.min(475, Math.max(245, probeTipX))}
              y={solMidY - 14}
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              Hall Probe (x = {live.positionCm >= 0 ? '+' : ''}
              {live.positionCm.toFixed(1)} cm)
            </text>

            {/* ================= GRADUATED AXIAL CENTIMETRE RAIL ================= */}
            <rect x={railLeft - 8} y="250" width={railRight - railLeft + 16} height="16" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            {[-25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25].map((cm) => {
              const tx = posToSvgX(cm);
              const major = cm % 10 === 0 || cm === 0;
              return (
                <g key={cm}>
                  <line
                    x1={tx}
                    y1="250"
                    x2={tx}
                    y2={major ? '262' : '257'}
                    stroke={cm === 0 ? '#38bdf8' : '#cbd5e1'}
                    strokeWidth={cm === 0 ? '1.6' : '1'}
                  />
                  {major && (
                    <text
                      x={tx}
                      y="278"
                      textAnchor="middle"
                      fill={cm === 0 ? '#38bdf8' : '#94a3b8'}
                      fontSize="9.5"
                      fontFamily="monospace"
                    >
                      {cm > 0 ? `+${cm}` : cm}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={railCenter} y="308" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace" fontWeight="700">
              Axial Probe Position Scale x (cm from solenoid centre)
            </text>
          </g>

          {/* ================= 3. DIGITAL GAUSSMETER (RIGHT) ================= */}
          <g>
            <rect
              x="564"
              y="98"
              width="156"
              height="188"
              rx="10"
              fill="#0f172a"
              stroke={powerOn ? '#38bdf8' : '#475569'}
              strokeWidth="1.6"
            />
            <text x="642" y="120" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
              GAUSSMETER
            </text>

            {/* Primary mT Readout */}
            <rect x="578" y="132" width="128" height="44" rx="6" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text
              x="642"
              y="159"
              textAnchor="middle"
              fill={powerOn ? '#34d399' : '#475569'}
              fontSize="15"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.measuredFieldMt.toFixed(3)} mT
            </text>

            {/* Secondary Gauss Readout */}
            <rect x="578" y="186" width="128" height="32" rx="5" fill="#020617" stroke="#1e293b" strokeWidth="1" />
            <text
              x="642"
              y="207"
              textAnchor="middle"
              fill={powerOn ? '#7dd3fc' : '#475569'}
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.measuredFieldGauss.toFixed(2)} G
            </text>

            <text x="642" y="242" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              Hall Probe Input
            </text>
            <text
              x="642"
              y="264"
              textAnchor="middle"
              fill={powerOn ? '#6ee7b7' : '#94a3b8'}
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn ? 'ZEROED · AXIAL Bₓ' : 'STANDBY (0.000 mT)'}
            </text>
          </g>
        </svg>
      </div>

      {/* Live Readout Strip Below Diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 sm:p-4 border-t border-slate-800 bg-slate-950/70">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">DC Solenoid Supply</div>
          <div
            className={`text-sm sm:text-base font-mono font-bold ${
              powerOn ? 'text-emerald-300' : 'text-rose-300'
            }`}
            data-testid="sol-readout-power"
          >
            {powerOn ? `ON · I = ${live.currentA.toFixed(2)} A` : 'OFF'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Hall Probe Position x</div>
          <div className="text-sm sm:text-base font-mono font-bold text-amber-300" data-testid="sol-readout-pos">
            {live.positionCm >= 0 ? '+' : ''}
            {live.positionCm.toFixed(1)} cm
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Gaussmeter Field B</div>
          <div className="text-sm sm:text-base font-mono font-bold text-emerald-300" data-testid="sol-readout-b">
            {live.measuredFieldMt.toFixed(3)} mT
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Field in Gauss</div>
          <div className="text-sm sm:text-base font-mono font-bold text-sky-300" data-testid="sol-readout-gauss">
            {live.measuredFieldGauss.toFixed(2)} G
          </div>
        </div>
      </div>
    </div>
  );
};
