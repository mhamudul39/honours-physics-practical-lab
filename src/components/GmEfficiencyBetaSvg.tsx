import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  GM_BETA_OPERATING_HV,
  GM_BETA_SOURCES,
  GM_BETA_WINDOW_RADIUS_CM,
  GmBetaLiveState,
} from '../utils/gmEfficiencyBeta';

interface GmEfficiencyBetaSvgProps {
  live: GmBetaLiveState;
}

export const GmEfficiencyBetaSvg: React.FC<GmEfficiencyBetaSvgProps> = ({ live }) => {
  const src = GM_BETA_SOURCES[live.setup.sourceId];
  const hvOn = live.hvOn;

  // Map distance d (3..25 cm) smoothly to tray vertical position inside stand (y = 136..256)
  const dClamped = Math.min(25, Math.max(3, live.distanceCm));
  const distRatio = (dClamped - 3) / 22;
  const windowY = 104;
  const trayY = 136 + distRatio * 120;
  const tubeCenterX = 368;
  const windowHalfW = 28; // visual radius of mica window

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
          End-Window G-M Tube &amp; Coaxial Beta Counting Apparatus
        </span>
        <span className="text-xs font-mono text-slate-400">
          {src.shortName} · A = {live.setup.activityMicroCi.toFixed(2)} µCi · a = {GM_BETA_WINDOW_RADIUS_CM.toFixed(2)} cm
        </span>
      </div>

      <div className="p-2 sm:p-4 bg-[#0b1120]">
        <svg
          viewBox="0 0 740 318"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Labelled end-window Geiger-Muller tube beta counting apparatus showing EHT scaler-timer, coaxial shelf stand, movable beta source disc, solid-angle cone, and mica end-window"
        >
          <defs>
            <linearGradient id="gmb-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="gmb-cone" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={src.accentHex} stopOpacity="0.34" />
              <stop offset="100%" stopColor={src.accentHex} stopOpacity="0.08" />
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
              {hvOn ? `EHT ON · ${GM_BETA_OPERATING_HV} V` : 'EHT OFF (0 V)'}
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

            {/* Count Rate Readout */}
            <text x="34" y="216" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              COUNT RATE (cps)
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
              {hvOn ? `${live.totalRateCps.toFixed(2)} cps` : '0.00 cps'}
            </text>

            <text x="111" y="272" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              {live.sourceIn ? 'MODE: SOURCE IN' : 'MODE: BACKGROUND'}
            </text>
          </HighlightGroup>

          {/* High-Voltage Coaxial Cable: Scaler -> Top of G-M Tube */}
          <path
            d="M 204 114 L 246 114 L 246 38 L 336 38"
            fill="none"
            stroke={hvOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2.5"
          />
          <text x="246" y="28" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            EHT Coax Cable
          </text>

          {/* ================= 2. COAXIAL SHELF STAND & END-WINDOW G-M TUBE (CENTER) ================= */}
          <HighlightGroup partKey="stand">
            {/* Outer Shielded Stand Frame */}
            <rect x="284" y="96" width="168" height="180" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
            <rect x="274" y="274" width="188" height="10" rx="3" fill="url(#gmb-metal)" stroke="#94a3b8" strokeWidth="1" />

            {/* Graduated vertical scale ticks on left inner rail */}
            {[4, 8, 12, 16, 20].map((dVal) => {
              const ty = 136 + ((dVal - 3) / 22) * 120;
              return (
                <g key={dVal}>
                  <line x1="286" y1={ty} x2="298" y2={ty} stroke="#94a3b8" strokeWidth="1.2" />
                  <text x="302" y={ty + 3.5} fill="#94a3b8" fontSize="9" fontFamily="monospace">
                    {dVal}
                  </text>
                </g>
              );
            })}
            <text x="298" y="122" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
              d (cm)
            </text>
          </HighlightGroup>

          {/* End-Window G-M Tube mounted coaxially at top */}
          <HighlightGroup partKey="gmTube">
            {/* Tube body */}
            <rect
              x={tubeCenterX - 32}
              y="26"
              width="64"
              height="74"
              rx="6"
              fill="url(#gmb-metal)"
              stroke={hvOn ? '#38bdf8' : '#94a3b8'}
              strokeWidth="1.5"
            />
            {/* Anode central wire indication */}
            <line x1={tubeCenterX} y1="36" x2={tubeCenterX} y2="92" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="3 2" />
            {/* Thin Mica End-Window */}
            <rect
              x={tubeCenterX - windowHalfW}
              y={windowY - 4}
              width={windowHalfW * 2}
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

            {/* Right callout for Mica Window */}
            <line x1={tubeCenterX + windowHalfW + 4} y1={windowY} x2="462" y2={windowY} stroke="#38bdf8" strokeWidth="1" />
            <text x="466" y={windowY + 3.5} fill="#7dd3fc" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              a = 1.25 cm
            </text>
          </HighlightGroup>

          {/* Solid-Angle Beta Emission Cone (visible when Source IN) */}
          {live.sourceIn && (
            <g>
              <polygon
                points={`${tubeCenterX},${trayY - 6} ${tubeCenterX - windowHalfW},${windowY + 2} ${tubeCenterX + windowHalfW},${windowY + 2}`}
                fill="url(#gmb-cone)"
              />
              <line
                x1={tubeCenterX}
                y1={trayY - 6}
                x2={tubeCenterX - windowHalfW}
                y2={windowY + 2}
                stroke={hvOn ? src.accentHex : '#64748b'}
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <line
                x1={tubeCenterX}
                y1={trayY - 6}
                x2={tubeCenterX + windowHalfW}
                y2={windowY + 2}
                stroke={hvOn ? src.accentHex : '#64748b'}
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              {/* Beta particle dots rising inside cone when EHT ON */}
              {hvOn &&
                [0.24, 0.5, 0.76].map((frac) => {
                  const py = trayY - 8 - frac * (trayY - 12 - windowY);
                  const spread = (frac * windowHalfW) * 0.45;
                  return (
                    <g key={frac}>
                      <circle cx={tubeCenterX - spread} cy={py} r="2.5" fill={src.accentHex} />
                      <circle cx={tubeCenterX + spread * 0.7} cy={py + 4} r="2.2" fill="#fde68a" />
                    </g>
                  );
                })}
            </g>
          )}

          {/* Distance d vertical dimension arrow inside stand right side */}
          {live.sourceIn && (
            <g>
              <line x1="428" y1={windowY + 2} x2="428" y2={trayY - 4} stroke="#fbbf24" strokeWidth="1.3" />
              <line x1="422" y1={windowY + 2} x2="434" y2={windowY + 2} stroke="#fbbf24" strokeWidth="1.2" />
              <line x1="422" y1={trayY - 4} x2="434" y2={trayY - 4} stroke="#fbbf24" strokeWidth="1.2" />
              <text
                x="442"
                y={(windowY + trayY) / 2 + 3}
                textAnchor="middle"
                fill="#fde68a"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                d
              </text>
            </g>
          )}

          {/* Movable Source Shelf Tray & Beta Disc */}
          <HighlightGroup partKey="source">
            <rect x="316" y={trayY} width="104" height="7" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
            {live.sourceIn ? (
              <g>
                <rect
                  x={tubeCenterX - 18}
                  y={trayY - 7}
                  width="36"
                  height="7"
                  rx="2"
                  fill={src.accentHex}
                  stroke="#f8fafc"
                  strokeWidth="1"
                />
                <text
                  x={tubeCenterX}
                  y={trayY + 20}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  β Source (d = {live.distanceCm.toFixed(1)} cm)
                </text>
              </g>
            ) : (
              <text
                x={tubeCenterX}
                y={trayY + 20}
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
            Coaxial Shelf Stand (Source-to-Window Distance d)
          </text>

          {/* ================= 3. GEOMETRY & SOLID-ANGLE READOUT PANEL (RIGHT) ================= */}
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
              SOLID-ANGLE GEOMETRY
            </text>

            {/* Small schematic cone diagram */}
            <line x1="596" y1="120" x2="662" y2="120" stroke="#38bdf8" strokeWidth="3" />
            <line x1="629" y1="168" x2="596" y2="120" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="3 2" />
            <line x1="629" y1="168" x2="662" y2="120" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="3 2" />
            <line x1="629" y1="120" x2="629" y2="168" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />
            <circle cx="629" cy="168" r="3.5" fill={src.accentHex} />
            <text x="646" y="114" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace">
              a
            </text>
            <text x="635" y="150" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
              d
            </text>
            <text x="629" y="184" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace">
              Ω/4π = ½[1 − d/√(d²+a²)]
            </text>

            {/* Live Geometry Metrics (No Efficiency Leakage!) */}
            <rect x="548" y="196" width="162" height="36" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text x="629" y="210" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              SOLID-ANGLE FACTOR Ω/4π
            </text>
            <text x="629" y="226" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.sourceIn ? live.solidAngleFraction.toFixed(6) : '— (BG)'}
            </text>

            <rect x="548" y="238" width="162" height="36" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text x="629" y="252" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              EMISSION RATE S (Bq)
            </text>
            <text x="629" y="268" textAnchor="middle" fill="#34d399" fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.emissionRateBq.toLocaleString('en-US')} s⁻¹
            </text>
          </g>
        </svg>
      </div>

      {/* Live Readout Strip Below Apparatus */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 sm:p-4 border-t border-slate-800 bg-slate-950/70">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">EHT Power Supply</div>
          <div
            className={`text-sm sm:text-base font-mono font-bold ${
              hvOn ? 'text-emerald-300' : 'text-rose-300'
            }`}
            data-testid="gmb-readout-hv"
          >
            {hvOn ? `ON · ${GM_BETA_OPERATING_HV} V` : 'OFF'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Distance d / 1/d²</div>
          <div className="text-sm sm:text-base font-mono font-bold text-amber-300" data-testid="gmb-readout-dist">
            {live.sourceIn ? `${live.distanceCm.toFixed(1)} cm` : 'Source OUT'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Counts (in {live.setup.gateTimeS} s)</div>
          <div className="text-sm sm:text-base font-mono font-bold text-sky-300" data-testid="gmb-readout-counts">
            {hvOn ? live.counts.toLocaleString('en-US') : '0'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Total Count Rate</div>
          <div className="text-sm sm:text-base font-mono font-bold text-emerald-300" data-testid="gmb-readout-rate">
            {hvOn ? `${live.totalRateCps.toFixed(2)} cps` : '0.00 cps'}
          </div>
        </div>
      </div>
    </div>
  );
};
