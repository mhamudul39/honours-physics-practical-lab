import React from 'react';
import {
  LIQUID_SAMPLES,
  ULTRASONIC_MAX_POS_MM,
  UltrasonicLiveState,
} from '../utils/ultrasonicLiquid';

interface UltrasonicLiquidSvgProps {
  live: UltrasonicLiveState;
}

export const UltrasonicLiquidSvg: React.FC<UltrasonicLiquidSvgProps> = ({ live }) => {
  const sample = LIQUID_SAMPLES[live.setup.liquidId];
  const powerOn = live.powerOn;

  // Reflector plate moves smoothly inside the liquid cell as x goes 0 -> 12 mm
  // Crystal top is at y = 242, cell top is at y = 116.
  // Larger x raises the reflector higher in the column (y = 210 down to 132).
  const posRatio = Math.min(1, Math.max(0, live.positionMm / ULTRASONIC_MAX_POS_MM));
  const reflectorY = 208 - posRatio * 74;
  const crystalTopY = 244;
  const cavityHeight = Math.max(18, crystalTopY - reflectorY);

  // Standing wave visual loops inside liquid cavity when Power ON
  const waveLoops = Math.max(2, Math.min(10, Math.round(cavityHeight / 14)));
  const standingWavePaths = (() => {
    if (!powerOn) return { pos: '', neg: '' };
    const ptsPos: string[] = [];
    const ptsNeg: string[] = [];
    const amp = 10 + live.peakMatchRatio * 18;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = crystalTopY - t * cavityHeight;
      const env = Math.sin(t * waveLoops * Math.PI);
      const x1 = 350 + env * amp;
      const x2 = 350 - env * amp;
      ptsPos.push(`${i === 0 ? 'M' : 'L'} ${x1.toFixed(1)} ${y.toFixed(1)}`);
      ptsNeg.push(`${i === 0 ? 'M' : 'L'} ${x2.toFixed(1)} ${y.toFixed(1)}`);
    }
    return { pos: ptsPos.join(' '), neg: ptsNeg.join(' ') };
  })();

  // Analog microammeter needle angle (-65 deg at 0 uA to +65 deg at 100 uA)
  const meterFrac = Math.min(1, Math.max(0, live.currentMicroA / 100));
  const needleAngleDeg = -65 + meterFrac * 130;
  const needleRad = ((needleAngleDeg - 90) * Math.PI) / 180;
  const meterCx = 612;
  const meterCy = 198;
  const needleLen = 39;
  const needleX = meterCx + Math.cos(needleRad) * needleLen;
  const needleY = meterCy + Math.sin(needleRad) * needleLen;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
          Ultrasonic Interferometer Apparatus
        </span>
        <span className="text-xs font-mono text-slate-400">
          {sample.shortLabel} · f = {live.setup.frequencyMHz.toFixed(2)} MHz
        </span>
      </div>

      <div className="p-2 sm:p-4 bg-[#0b1120]">
        <svg
          viewBox="0 0 740 316"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Labelled ultrasonic interferometer apparatus with RF generator, liquid cell, quartz crystal, movable reflector micrometer, and microammeter detector"
        >
          <defs>
            <linearGradient id="us-cell-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="us-liquid-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sample.liquidTintHex} stopOpacity="0.24" />
              <stop offset="100%" stopColor={sample.liquidTintHex} stopOpacity="0.42" />
            </linearGradient>
          </defs>

          {/* Lab Bench Surface */}
          <rect x="16" y="280" width="708" height="12" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />

          {/* ================= 1. HIGH-FREQUENCY RF GENERATOR (LEFT) ================= */}
          <g>
            <rect
              x="16"
              y="120"
              width="148"
              height="160"
              rx="10"
              fill="#0f172a"
              stroke={powerOn ? '#10b981' : '#475569'}
              strokeWidth="1.6"
            />
            <text x="90" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="monospace" fontWeight="700">
              RF GENERATOR
            </text>

            {/* Frequency Digital Readout */}
            <rect x="28" y="154" width="124" height="36" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text
              x="90"
              y="177"
              textAnchor="middle"
              fill={powerOn ? '#38bdf8' : '#475569'}
              fontSize="13.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.setup.frequencyMHz.toFixed(2)} MHz
            </text>

            {/* Power LED & Status */}
            <circle cx="36" cy="212" r="5" fill={powerOn ? '#10b981' : '#ef4444'} />
            <text
              x="48"
              y="216"
              fill={powerOn ? '#6ee7b7' : '#fca5a5'}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn ? 'RF OUTPUT ON' : 'RF OUTPUT OFF'}
            </text>

            {/* Gain / Tuning knobs */}
            <circle cx="54" cy="248" r="12" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
            <line x1="54" y1="248" x2="60" y2="240" stroke="#e2e8f0" strokeWidth="1.8" />
            <circle cx="126" cy="248" r="12" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
            <line x1="126" y1="248" x2="133" y2="242" stroke="#e2e8f0" strokeWidth="1.8" />
            <text x="54" y="272" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              GAIN
            </text>
            <text x="126" y="272" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              ADJ
            </text>

            {/* Label above generator */}
            <text x="90" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace" fontWeight="700">
              Ultrasonic Oscillator
            </text>
          </g>

          {/* Coaxial Lead: Generator -> Quartz Crystal */}
          <path
            d="M 164 248 L 236 248 L 236 256 L 280 256"
            fill="none"
            stroke={powerOn ? '#38bdf8' : '#64748b'}
            strokeWidth="2.8"
          />
          <text x="212" y="240" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            RF Lead
          </text>

          {/* ================= 2. INTERFEROMETER CELL & MICROMETER (CENTER) ================= */}
          <g>
            {/* Micrometer Head / Thimble */}
            <rect x="331" y="22" width="38" height="36" rx="4" fill="url(#us-cell-metal)" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="338" y="58" width="24" height="34" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
            {/* Scale ticks on micrometer sleeve */}
            {[64, 70, 76, 82, 88].map((ty) => (
              <line key={ty} x1="340" y1={ty} x2="352" y2={ty} stroke="#cbd5e1" strokeWidth="1" />
            ))}
            <text x="386" y="42" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
              Micrometer Screw
            </text>
            <text x="386" y="58" fill="#fde68a" fontSize="10.5" fontFamily="monospace">
              x = {live.positionMm.toFixed(3)} mm
            </text>

            {/* Cell Top Cap */}
            <rect x="278" y="92" width="144" height="14" rx="3" fill="url(#us-cell-metal)" stroke="#94a3b8" strokeWidth="1.2" />

            {/* Outer Liquid Cell Walls */}
            <rect x="284" y="106" width="132" height="156" fill="#020617" stroke="#64748b" strokeWidth="2" />

            {/* Liquid Column */}
            <rect x="286" y="118" width="128" height="126" fill="url(#us-liquid-fill)" />
            <line x1="286" y1="118" x2="414" y2="118" stroke={sample.liquidTintHex} strokeWidth="1.6" strokeOpacity="0.85" />

            {/* Standing Wave Curves (visible when Power ON) */}
            {powerOn && (
              <g>
                <path
                  d={standingWavePaths.pos}
                  fill="none"
                  stroke={live.isAlignedOnPeak ? '#34d399' : '#38bdf8'}
                  strokeWidth={live.isAlignedOnPeak ? '2.4' : '1.7'}
                  strokeOpacity="0.92"
                />
                <path
                  d={standingWavePaths.neg}
                  fill="none"
                  stroke={live.isAlignedOnPeak ? '#34d399' : '#38bdf8'}
                  strokeWidth={live.isAlignedOnPeak ? '2.4' : '1.7'}
                  strokeDasharray="4 3"
                  strokeOpacity="0.78"
                />
              </g>
            )}

            {/* Reflector Shaft */}
            <rect x="346" y="92" width="8" height={Math.max(10, reflectorY - 92)} fill="#cbd5e1" />

            {/* Movable Reflector Plate */}
            <rect
              x="298"
              y={reflectorY}
              width="104"
              height="9"
              rx="2"
              fill="#e2e8f0"
              stroke="#475569"
              strokeWidth="1.2"
            />

            {/* Bottom Quartz Piezoelectric Crystal */}
            <rect
              x="306"
              y={crystalTopY}
              width="88"
              height="14"
              rx="2"
              fill={powerOn ? '#38bdf8' : '#475569'}
              stroke="#e2e8f0"
              strokeWidth="1.2"
            />

            {/* Cell Base Pedestal */}
            <rect x="274" y="262" width="152" height="18" rx="4" fill="url(#us-cell-metal)" stroke="#94a3b8" strokeWidth="1.2" />

            {/* Clean Callout Labels on Right & Left of Cell */}
            <line x1="402" y1={reflectorY + 4} x2="430" y2={reflectorY + 4} stroke="#94a3b8" strokeWidth="1" />
            <text x="434" y={reflectorY + 8} fill="#e2e8f0" fontSize="10.5" fontFamily="monospace" fontWeight="700">
              Reflector
            </text>

            <text x="224" y="168" textAnchor="middle" fill={sample.liquidTintHex} fontSize="10.5" fontFamily="monospace" fontWeight="700">
              Liquid Cell
            </text>
            <text x="224" y="182" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              ({sample.shortLabel})
            </text>

            <text x="350" y="304" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontFamily="monospace" fontWeight="700">
              Quartz Crystal Transducer
            </text>
          </g>

          {/* Detector Lead: Cell -> Microammeter */}
          <path
            d="M 426 256 L 486 256 L 486 226 L 520 226"
            fill="none"
            stroke={powerOn ? '#f59e0b' : '#64748b'}
            strokeWidth="2.4"
          />

          {/* ================= 3. MICROAMMETER DETECTOR (RIGHT) ================= */}
          <g>
            <rect
              x="520"
              y="108"
              width="184"
              height="172"
              rx="10"
              fill="#0f172a"
              stroke={live.isAlignedOnPeak ? '#10b981' : '#475569'}
              strokeWidth="1.6"
            />
            <text x="612" y="128" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace" fontWeight="700">
              MICROAMMETER (µA)
            </text>

            {/* Meter Dial Window */}
            <rect x="536" y="138" width="152" height="70" rx="6" fill="#020617" stroke="#334155" strokeWidth="1" />

            {/* Scale Arc */}
            <path
              d="M 568 198 A 44 44 0 0 1 656 198"
              fill="none"
              stroke="#475569"
              strokeWidth="2"
            />
            {[0, 25, 50, 75, 100].map((v) => {
              const ang = ((-65 + (v / 100) * 130 - 90) * Math.PI) / 180;
              const x1 = meterCx + Math.cos(ang) * 37;
              const y1 = meterCy + Math.sin(ang) * 37;
              const x2 = meterCx + Math.cos(ang) * 44;
              const y2 = meterCy + Math.sin(ang) * 44;
              return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth="1.5" />;
            })}

            {/* Needle */}
            <line
              x1={meterCx}
              y1={meterCy}
              x2={needleX}
              y2={needleY}
              stroke={live.isAlignedOnPeak ? '#34d399' : '#f59e0b'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx={meterCx} cy={meterCy} r="4.5" fill="#e2e8f0" />

            {/* Digital Current Readout */}
            <rect x="546" y="218" width="132" height="30" rx="5" fill="#020617" stroke="#334155" strokeWidth="1" />
            <text
              x="612"
              y="238"
              textAnchor="middle"
              fill={powerOn ? (live.isAlignedOnPeak ? '#34d399' : '#fbbf24') : '#475569'}
              fontSize="13.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.currentMicroA.toFixed(1)} µA
            </text>

            <text
              x="612"
              y="266"
              textAnchor="middle"
              fill={live.isAlignedOnPeak ? '#6ee7b7' : '#94a3b8'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {powerOn
                ? live.isAlignedOnPeak
                  ? `MAXIMUM n = ${live.nearestPeakIndex}`
                  : 'SCAN FOR PEAK'
                : 'STANDBY (OFF)'}
            </text>

            <text x="612" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace" fontWeight="700">
              Standing-Wave Detector
            </text>
          </g>
        </svg>
      </div>

      {/* Live Readout Strip Below Diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 sm:p-4 border-t border-slate-800 bg-slate-950/70">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">RF Generator</div>
          <div
            className={`text-sm sm:text-base font-mono font-bold ${
              powerOn ? 'text-emerald-300' : 'text-rose-300'
            }`}
            data-testid="us-readout-power"
          >
            {powerOn ? `ON · ${live.setup.frequencyMHz.toFixed(2)} MHz` : 'OFF'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Reflector Position x</div>
          <div className="text-sm sm:text-base font-mono font-bold text-amber-300" data-testid="us-readout-pos">
            {live.positionMm.toFixed(3)} mm
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Detector Current I</div>
          <div className="text-sm sm:text-base font-mono font-bold text-sky-300" data-testid="us-readout-current">
            {live.currentMicroA.toFixed(1)} µA
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
          <div className="text-[11px] font-mono text-slate-400">Standing-Wave Lock</div>
          <div
            className={`text-sm sm:text-base font-mono font-bold ${
              live.isAlignedOnPeak ? 'text-emerald-300' : 'text-slate-400'
            }`}
            data-testid="us-readout-lock"
          >
            {powerOn
              ? live.isAlignedOnPeak
                ? `Peak n = ${live.nearestPeakIndex}`
                : 'Off Peak'
              : 'Power OFF'}
          </div>
        </div>
      </div>
    </div>
  );
};
