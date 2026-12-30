import React from 'react';
import {
  PDE_MODE_SPECS,
  ROD_LENGTH_M,
  type PdeMode,
  type PdeSimulationResult,
} from '../utils/heatWaveEquation';

interface HeatWaveEquationSvgProps {
  powerOn: boolean;
  mode: PdeMode;
  nx: number;
  dt: number;
  param: number;
  probeX: number;
  sim: PdeSimulationResult | null;
}

function heatColor(tempC: number): string {
  const f = Math.max(0, Math.min(1, tempC / 100));
  if (f < 0.25) return '#0284c7';
  if (f < 0.5) return '#10b981';
  if (f < 0.75) return '#f59e0b';
  return '#ef4444';
}

export const HeatWaveEquationSvg: React.FC<HeatWaveEquationSvgProps> = ({
  powerOn,
  mode,
  nx,
  dt,
  param,
  probeX,
  sim,
}) => {
  const spec = PDE_MODE_SPECS[mode];
  const dx = ROD_LENGTH_M / nx;
  const stabilityVal = mode === 'heat' ? (param * dt) / (dx * dx) : (param * dt) / dx;
  const stable = stabilityVal <= spec.stabilityLimit + 1e-9;

  // Domain visual coordinates (left panel: x=38..520, y=82..300)
  const domX = 56;
  const domW = 456;
  const midY = 205;

  const wavePath =
    powerOn && sim?.stable && sim.profile.length > 1
      ? sim.profile
          .map((pt, idx) => {
            const px = domX + (pt.x / ROD_LENGTH_M) * domW;
            const py =
              mode === 'heat'
                ? midY + 46 - (pt.u / 110) * 115
                : midY - (pt.u / 1.25) * 68;
            return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
          })
          .join(' ')
      : '';

  const probePx = domX + (Math.max(0, Math.min(ROD_LENGTH_M, probeX)) / ROD_LENGTH_M) * domW;

  return (
    <div
      data-testid="pde-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 410"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`1D ${spec.label} finite-difference apparatus showing physical domain, boundary conditions, and numerical stencil`}
      >
        <defs>
          <linearGradient id="pdeBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1528" />
            <stop offset="100%" stopColor="#060b16" />
          </linearGradient>
        </defs>

        <rect
          x="8"
          y="8"
          width="864"
          height="394"
          rx="14"
          fill="url(#pdeBg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Banner */}
        <rect
          x="22"
          y="20"
          width="836"
          height="36"
          rx="8"
          fill="#0f1c34"
          stroke={powerOn ? (stable ? '#10b981' : '#f43f5e') : '#334155'}
          strokeWidth="1.2"
        />
        <circle
          cx="42"
          cy="38"
          r="6"
          fill={powerOn ? (stable ? '#10b981' : '#f43f5e') : '#475569'}
        />
        <text
          x="58"
          y="42"
          fill={powerOn ? '#e2e8f0' : '#94a3b8'}
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          1D PDE BENCH · {spec.shortLabel.toUpperCase()} · {powerOn ? 'ONLINE' : 'POWER OFF'}
        </text>
        <text
          x="842"
          y="42"
          textAnchor="end"
          fill={powerOn ? (stable ? '#34d399' : '#fda4af') : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn
            ? `${spec.stabilitySymbol} = ${stabilityVal.toFixed(3)} (${stable ? 'STABLE' : 'UNSTABLE > LIMIT'})`
            : 'STANDBY'}
        </text>

        {/* Left Panel: 1D Physical Domain */}
        <g data-part="physicalDomain">
          <rect
            x="22"
            y="68"
            width="526"
            height="244"
            rx="10"
            fill="#071022"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <text
            x="38"
            y="90"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {mode === 'heat'
              ? '1D HEATED METAL ROD (L = 1.0 m, ENDS AT 0 °C)'
              : '1D STRETCHED STRING (L = 1.0 m, FIXED CLAMPS)'}
          </text>

          {/* Left & Right Boundary Clamps / Heat Sinks */}
          <rect x="40" y="135" width="16" height="128" rx="3" fill="#1e293b" stroke="#38bdf8" />
          <rect x="512" y="135" width="16" height="128" rx="3" fill="#1e293b" stroke="#38bdf8" />
          <text x="48" y="280" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            x=0
          </text>
          <text x="520" y="280" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            x=L
          </text>

          {mode === 'heat' ? (
            <>
              {/* Thermal Rod Cells */}
              {powerOn && sim?.stable && sim.profile.length > 1 ? (
                sim.profile.slice(0, -1).map((pt, i) => {
                  const cellW = domW / nx;
                  const cx = domX + i * cellW;
                  return (
                    <rect
                      key={i}
                      x={cx}
                      y={240}
                      width={Math.max(1, cellW + 0.4)}
                      height={18}
                      fill={heatColor(pt.u)}
                      opacity="0.9"
                    />
                  );
                })
              ) : (
                <rect x={domX} y={240} width={domW} height={18} fill="#1e293b" />
              )}

              {/* Temperature profile curve above rod */}
              <line
                x1={domX}
                y1={midY + 46}
                x2={domX + domW}
                y2={midY + 46}
                stroke="#334155"
                strokeDasharray="3 3"
              />
              {wavePath && (
                <path d={wavePath} fill="none" stroke="#f59e0b" strokeWidth="2.8" />
              )}
            </>
          ) : (
            <>
              {/* Equilibrium dashed string line */}
              <line
                x1={domX}
                y1={midY}
                x2={domX + domW}
                y2={midY}
                stroke="#334155"
                strokeDasharray="4 4"
              />
              {wavePath ? (
                <path d={wavePath} fill="none" stroke="#38bdf8" strokeWidth="3" />
              ) : (
                <line x1={domX} y1={midY} x2={domX + domW} y2={midY} stroke="#475569" strokeWidth="2" />
              )}
              <circle cx={domX} cy={midY} r="4.5" fill="#38bdf8" />
              <circle cx={domX + domW} cy={midY} r="4.5" fill="#38bdf8" />
            </>
          )}

          {/* Probe Vertical Marker */}
          <line
            x1={probePx}
            y1="108"
            x2={probePx}
            y2="270"
            stroke="#10b981"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
          <text
            x={probePx}
            y="104"
            textAnchor="middle"
            fill="#6ee7b7"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Probe x={probeX.toFixed(2)} m
          </text>

          {!powerOn && (
            <text
              x={domX + domW / 2}
              y={175}
              textAnchor="middle"
              fill="#64748b"
              fontSize="13"
              fontFamily="monospace"
              fontWeight="700"
            >
              WORKSTATION POWER OFF
            </text>
          )}
          {powerOn && !stable && (
            <text
              x={domX + domW / 2}
              y={175}
              textAnchor="middle"
              fill="#fb7185"
              fontSize="12.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              SOLVER BLOCKED: STABILITY LIMIT EXCEEDED
            </text>
          )}
        </g>

        {/* Right Panel: Finite-Difference Stencil & Stability Monitor */}
        <g data-part="stencilMonitor">
          <rect
            x="560"
            y="68"
            width="298"
            height="244"
            rx="10"
            fill="#071022"
            stroke={powerOn && !stable ? '#f43f5e' : '#1e293b'}
            strokeWidth="1.4"
          />
          <text
            x="576"
            y="90"
            fill="#fbbf24"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            EXPLICIT GRID STENCIL
          </text>

          {/* Stencil diagram nodes */}
          <line x1="620" y1="185" x2="796" y2="185" stroke="#475569" strokeWidth="1.6" />
          <line x1="708" y1="130" x2="708" y2="185" stroke="#38bdf8" strokeWidth="2" />
          {mode === 'wave' && (
            <line x1="708" y1="185" x2="708" y2="232" stroke="#94a3b8" strokeWidth="1.6" />
          )}

          {/* (i, n+1) */}
          <circle cx="708" cy="130" r="7" fill={powerOn && stable ? '#10b981' : '#475569'} />
          <text x="722" y="134" fill="#6ee7b7" fontSize="10.5" fontFamily="monospace">
            u(i, n+1)
          </text>

          {/* (i-1, n), (i, n), (i+1, n) */}
          <circle cx="620" cy="185" r="6" fill="#38bdf8" />
          <circle cx="708" cy="185" r="6" fill="#38bdf8" />
          <circle cx="796" cy="185" r="6" fill="#38bdf8" />
          <text x="620" y="205" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            i−1
          </text>
          <text x="708" y="205" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            i
          </text>
          <text x="796" y="205" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            i+1
          </text>

          {mode === 'wave' && (
            <>
              <circle cx="708" cy="232" r="6" fill="#f59e0b" />
              <text x="722" y="236" fill="#fde68a" fontSize="10" fontFamily="monospace">
                u(i, n−1)
              </text>
            </>
          )}

          <text x="576" y="264" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Δx = {dx.toFixed(4)} m (N_x = {nx}) · Δt = {dt.toFixed(3)} s
          </text>
          <text
            x="576"
            y="286"
            fill={stable ? '#34d399' : '#fda4af'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {spec.stabilityFormula} → {stabilityVal.toFixed(3)}
          </text>
        </g>

        {/* Bottom Probe Readout Panel */}
        <g data-part="probeReadout">
          <rect
            x="22"
            y="324"
            width="836"
            height="64"
            rx="10"
            fill="#0b1528"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <text
            x="38"
            y="347"
            fill="#34d399"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            NUMERICAL VS ANALYTICAL PROBE (x = {probeX.toFixed(2)} m)
          </text>
          <text
            x="38"
            y="370"
            fill={powerOn && sim?.stable ? '#e2e8f0' : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
          >
            {powerOn && sim?.stable
              ? `t = ${sim.actualTime.toFixed(2)} s (${sim.steps} steps)  |  u_num = ${sim.uProbeNumerical.toFixed(
                  3
                )} ${spec.yUnit}  |  u_exact = ${sim.uProbeExact.toFixed(3)} ${spec.yUnit}  |  Max Error = ${sim.percentError.toFixed(3)}%`
              : powerOn
                ? 'Adjust Δt or N_x until stability criterion holds to compute profile.'
                : 'Switch Workstation Power ON to evaluate u(x, t).'}
          </text>
        </g>
      </svg>
    </div>
  );
};
