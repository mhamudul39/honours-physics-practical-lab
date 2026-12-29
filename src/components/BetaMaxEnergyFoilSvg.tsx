import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  BETA_FOIL_OPERATING_HV,
  BETA_FOIL_SOURCES,
  BetaFoilLiveState,
} from '../utils/betaMaxEnergyFoil';

interface BetaMaxEnergyFoilSvgProps {
  live: BetaFoilLiveState;
}

export const BetaMaxEnergyFoilSvg: React.FC<BetaMaxEnergyFoilSvgProps> = ({ live }) => {
  const src = BETA_FOIL_SOURCES[live.setup.sourceId];
  const hvOn = live.hvOn;

  // Visual foil stack height grows cleanly from 0 px (at 0 mg/cm^2) to 28 px (at 1400+ mg/cm^2)
  const foilFrac = Math.min(1, Math.max(0, live.thicknessMgCm2 / 1400));
  const foilHeightPx = live.thicknessMgCm2 > 0 ? Math.max(4, Math.round(foilFrac * 28)) : 0;
  const foilLayerCount =
    live.thicknessMgCm2 <= 0 ? 0 : Math.min(6, Math.max(1, Math.ceil(live.thicknessMgCm2 / 220)));

  const tubeCenterX = 368;
  const windowY = 104;
  const trayY = 166;
  const sourceTrayY = 248;

  // Relative transmission indicator (strictly from live gross rate — no answer leakage)
  const logTransmission =
    hvOn && live.sourceIn && live.totalRateCpm > 0
      ? Math.min(1, Math.max(0.04, Math.log10(live.totalRateCpm) / 3.85))
      : 0;
  const transmittedRays =
    hvOn && live.sourceIn ? (live.totalRateCpm > 40 ? 3 : live.totalRateCpm > 28 ? 1 : 0) : 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
          Beta Absorption &amp; Aluminium Foil Stack Apparatus
        </span>
        <span className="text-xs font-mono text-slate-400">
          {src.shortName} · Al Foil x = {live.thicknessMgCm2.toFixed(1)} mg/cm² ({live.thicknessMm.toFixed(3)} mm)
        </span>
      </div>

      <div className="p-2 sm:p-4 bg-[#0b1120]">
        <svg
          viewBox="0 0 740 318"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Labelled beta absorption apparatus with EHT scaler-timer, end-window G-M tube, stacked aluminium absorber foils, and fixed beta source disc"
        >
          <defs>
            <linearGradient id="bf-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="bf-al-foil" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>

          {/* Lab Bench Surface */}
          <rect x="14" y="284" width="712" height="12" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />

          {/* ================= 1. EHT POWER SUPPLY & SCALER-TIMER (LEFT) ================= */}
          <HighlightGroup partKey="scaler">
            <rect
              x="18"
              y="76"
              width="186"
              height="208"
              rx="10"
              fill="#0f172a"
              stroke={hvOn ? '#10b981' : '#475569'}
              strokeWidth="1.6"
            />
            <text x="111" y="98" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
              EHT &amp; SCALER-TIMER
            </text>

            {/* EHT Voltage Display */}
            <rect x="32" y="108" width="158" height="32" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <circle cx="46" cy="124" r="5" fill={hvOn ? '#10b981' : '#ef4444'} />
            <text
              x="118"
              y="129"
              textAnchor="middle"
              fill={hvOn ? '#6ee7b7' : '#fca5a5'}
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              {hvOn ? `EHT ON · ${BETA_FOIL_OPERATING_HV} V` : 'EHT OFF (0 V)'}
            </text>

            {/* Counts Register */}
            <text x="34" y="158" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              COUNTS (t = {live.setup.gateTimeS} s)
            </text>
            <rect x="32" y="164" width="158" height="34" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text
              x="111"
              y="186"
              textAnchor="middle"
              fill={hvOn ? '#fbbf24' : '#475569'}
              fontSize="15"
              fontFamily="monospace"
              fontWeight="700"
            >
              {hvOn ? live.counts.toLocaleString('en-US') : '----'}
            </text>

            {/* Count Rate Readout (cpm) */}
            <text x="34" y="216" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              GROSS RATE (cpm)
            </text>
            <rect x="32" y="222" width="158" height="32" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text
              x="111"
              y="243"
              textAnchor="middle"
              fill={hvOn ? '#38bdf8' : '#475569'}
              fontSize="13.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '0.0 cpm'}
            </text>

            <text x="111" y="272" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              {live.sourceIn ? 'MODE: SOURCE IN' : 'MODE: BACKGROUND'}
            </text>
          </HighlightGroup>

          {/* High-Voltage Coaxial Cable */}
          <path
            d="M 204 114 L 246 114 L 246 38 L 336 38"
            fill="none"
            stroke={hvOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2.5"
          />
          <text x="246" y="28" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            EHT Coax Cable
          </text>

          {/* ================= 2. COAXIAL ABSORPTION STAND (CENTER) ================= */}
          <g>
            {/* Outer Shielded Stand Frame */}
            <rect x="284" y="96" width="168" height="180" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
            <rect x="274" y="274" width="188" height="10" rx="3" fill="url(#bf-metal)" stroke="#94a3b8" strokeWidth="1" />

            {/* Shelf side rails */}
            <rect x="286" y={trayY} width="24" height="5" fill="#64748b" />
            <rect x="426" y={trayY} width="24" height="5" fill="#64748b" />
            <rect x="286" y={sourceTrayY} width="24" height="5" fill="#64748b" />
            <rect x="426" y={sourceTrayY} width="24" height="5" fill="#64748b" />
          </g>

          {/* End-Window G-M Tube */}
          <HighlightGroup partKey="gmTube">
            <rect
              x={tubeCenterX - 32}
              y="26"
              width="64"
              height="74"
              rx="6"
              fill="url(#bf-metal)"
              stroke={hvOn ? '#38bdf8' : '#94a3b8'}
              strokeWidth="1.5"
            />
            <line x1={tubeCenterX} y1="36" x2={tubeCenterX} y2="92" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="3 2" />
            <rect
              x={tubeCenterX - 28}
              y={windowY - 4}
              width="56"
              height="6"
              rx="1.5"
              fill="#38bdf8"
              stroke="#e0f2fe"
              strokeWidth="1"
            />
            <text x={tubeCenterX} y="64" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace" fontWeight="700">
              G-M TUBE
            </text>
            <text x={tubeCenterX} y="78" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
              Mica Window
            </text>
          </HighlightGroup>

          {/* Incident Beta Beam (Source -> Foil Stack) */}
          {live.sourceIn && (
            <g>
              {[-18, 0, 18].map((dx) => (
                <line
                  key={`inc-${dx}`}
                  x1={tubeCenterX + dx * 0.45}
                  y1={sourceTrayY - 8}
                  x2={tubeCenterX + dx}
                  y2={trayY + 2}
                  stroke={hvOn ? src.accentHex : '#475569'}
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
              ))}
              {/* Transmitted Beta Beam (Foil Stack -> G-M Window) */}
              {transmittedRays > 0 &&
                (transmittedRays === 3 ? [-18, 0, 18] : [0]).map((dx) => (
                  <line
                    key={`tr-${dx}`}
                    x1={tubeCenterX + dx}
                    y1={trayY - foilHeightPx - 2}
                    x2={tubeCenterX + dx}
                    y2={windowY + 3}
                    stroke={src.accentHex}
                    strokeWidth={transmittedRays === 3 ? '1.7' : '1.2'}
                    strokeDasharray="3 3"
                    strokeOpacity={Math.max(0.35, logTransmission)}
                  />
                ))}
            </g>
          )}

          {/* Aluminium Foil Stack on Upper Tray */}
          <HighlightGroup partKey="foils">
            {/* Slotted absorber tray */}
            <rect x="308" y={trayY} width="120" height="5" rx="1.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.9" />
            {foilHeightPx > 0 ? (
              <g>
                <rect
                  x={tubeCenterX - 46}
                  y={trayY - foilHeightPx}
                  width="92"
                  height={foilHeightPx}
                  rx="1.5"
                  fill="url(#bf-al-foil)"
                  stroke="#38bdf8"
                  strokeWidth="1"
                />
                {Array.from({ length: Math.max(0, foilLayerCount - 1) }).map((_, idx) => {
                  const ly = trayY - ((idx + 1) * foilHeightPx) / foilLayerCount;
                  return (
                    <line
                      key={idx}
                      x1={tubeCenterX - 45}
                      y1={ly}
                      x2={tubeCenterX + 45}
                      y2={ly}
                      stroke="#475569"
                      strokeWidth="0.8"
                    />
                  );
                })}
              </g>
            ) : (
              <text
                x={tubeCenterX}
                y={trayY - 6}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="monospace"
              >
                No Foil (0 mg/cm²)
              </text>
            )}

            {/* Right callout for Al Foil Stack */}
            <line x1="428" y1={trayY - Math.max(4, foilHeightPx / 2)} x2="458" y2={trayY - Math.max(4, foilHeightPx / 2)} stroke="#cbd5e1" strokeWidth="1" />
            <text x="462" y={trayY - Math.max(4, foilHeightPx / 2) + 3.5} fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              Al Foils
            </text>
          </HighlightGroup>

          {/* Fixed Lower Source Shelf & Beta Disc */}
          <HighlightGroup partKey="source">
            <rect x="312" y={sourceTrayY} width="112" height="7" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
            {live.sourceIn ? (
              <g>
                <rect
                  x={tubeCenterX - 18}
                  y={sourceTrayY - 7}
                  width="36"
                  height="7"
                  rx="2"
                  fill={src.accentHex}
                  stroke="#f8fafc"
                  strokeWidth="1"
                />
                <text
                  x={tubeCenterX}
                  y={sourceTrayY + 20}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  Fixed β Source Shelf
                </text>
              </g>
            ) : (
              <text
                x={tubeCenterX}
                y={sourceTrayY + 20}
                textAnchor="middle"
                fill="#fca5a5"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                SOURCE OUT (BG MODE)
              </text>
            )}
          </HighlightGroup>

          <text x={tubeCenterX} y="306" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            Fixed Geometry Aluminium Foil Absorption Stand
          </text>

          {/* ================= 3. ALUMINIUM FOIL ABSORBER PANEL (RIGHT) ================= */}
          <g>
            <rect
              x="536"
              y="76"
              width="186"
              height="208"
              rx="10"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <text x="629" y="98" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
              ALUMINIUM ABSORBER
            </text>

            {/* Areal Density Box */}
            <rect x="548" y="110" width="162" height="44" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text x="629" y="125" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              AREAL THICKNESS x
            </text>
            <text x="629" y="144" textAnchor="middle" fill="#fbbf24" fontSize="13" fontFamily="monospace" fontWeight="700">
              {live.thicknessMgCm2.toFixed(1)} mg/cm²
            </text>

            {/* Equivalent Linear Thickness */}
            <rect x="548" y="162" width="162" height="40" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text x="629" y="176" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              AL FOIL THICKNESS (ρ=2.70)
            </text>
            <text x="629" y="193" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.thicknessMm.toFixed(3)} mm
            </text>

            {/* Log-Rate Meter Bar */}
            <text x="550" y="220" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              TRANSMITTED SIGNAL LEVEL
            </text>
            <rect x="548" y="226" width="162" height="14" rx="4" fill="#020617" stroke="#334155" strokeWidth="1" />
            <rect
              x="550"
              y="228"
              width={Math.round(logTransmission * 158)}
              height="10"
              rx="3"
              fill={transmittedRays === 0 ? '#64748b' : '#38bdf8'}
            />

            <text x="629" y="258" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              Feather Relation (Al):
            </text>
            <text x="629" y="272" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              E_max = (R + 133) / 542
            </text>
          </g>
        </svg>
      </div>

      {/* Live Readout Strip Below Diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 sm:p-4 border-t border-slate-800 bg-slate-950/70">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">EHT Power Supply</div>
          <div
            className={`text-sm sm:text-base font-mono font-bold ${
              hvOn ? 'text-emerald-300' : 'text-rose-300'
            }`}
            data-testid="bfoil-readout-hv"
          >
            {hvOn ? `ON · ${BETA_FOIL_OPERATING_HV} V` : 'OFF'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Al Foil Thickness x</div>
          <div className="text-sm sm:text-base font-mono font-bold text-amber-300" data-testid="bfoil-readout-thickness">
            {live.sourceIn ? `${live.thicknessMgCm2.toFixed(1)} mg/cm²` : 'Source OUT'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Counts (in {live.setup.gateTimeS} s)</div>
          <div className="text-sm sm:text-base font-mono font-bold text-sky-300" data-testid="bfoil-readout-counts">
            {hvOn ? live.counts.toLocaleString('en-US') : '0'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Gross Count Rate</div>
          <div className="text-sm sm:text-base font-mono font-bold text-emerald-300" data-testid="bfoil-readout-rate">
            {hvOn ? `${live.totalRateCpm.toFixed(1)} cpm` : '0.0 cpm'}
          </div>
        </div>
      </div>
    </div>
  );
};
