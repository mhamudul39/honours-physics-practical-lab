import React, { useMemo } from 'react';
import { OdeLiveState } from '../utils/odeRungeKutta';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface OdeRungeKuttaSvgProps {
  live: OdeLiveState;
}

export const OdeRungeKuttaSvg: React.FC<OdeRungeKuttaSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const pt = live.currentPoint;

  // Mini trajectory preview inside right monitor (x = 348..486, y = 62..144)
  const trajGeom = useMemo(() => {
    const sx0 = 350;
    const sw = 134;
    const sy0 = 62;
    const sh = 82;
    const cy = sy0 + sh / 2;

    if (!live.powerOn || !live.valid || live.trajectoryUpToActive.length === 0) {
      return {
        eulerPath: `M ${sx0} ${cy} L ${sx0 + sw} ${cy}`,
        rk4Path: `M ${sx0} ${cy} L ${sx0 + sw} ${cy}`,
        exactPath: null as string | null,
        endEuler: null as { x: number; y: number } | null,
        endRk4: null as { x: number; y: number } | null,
      };
    }

    const pts = live.trajectoryUpToActive;
    const xMin = live.x0;
    const xMax = Math.max(live.xFinal, live.x0 + 0.1);
    const ys = pts.flatMap((p) =>
      p.exactY !== null ? [p.eulerY, p.rk4Y, p.exactY] : [p.eulerY, p.rk4Y]
    );
    let yMin = Math.min(...ys);
    let yMax = Math.max(...ys);
    const pad = Math.max(0.2, (yMax - yMin) * 0.18);
    yMin -= pad;
    yMax += pad;

    const toPx = (xv: number) => sx0 + ((xv - xMin) / Math.max(1e-9, xMax - xMin)) * sw;
    const toPy = (yv: number) => sy0 + sh - ((yv - yMin) / Math.max(1e-9, yMax - yMin)) * sh;

    const eulerPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toPx(p.x).toFixed(1)} ${toPy(p.eulerY).toFixed(1)}`)
      .join(' ');
    const rk4Path = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toPx(p.x).toFixed(1)} ${toPy(p.rk4Y).toFixed(1)}`)
      .join(' ');
    const exactPts = pts.filter((p) => p.exactY !== null);
    const exactPath =
      exactPts.length > 0
        ? exactPts
            .map(
              (p, i) =>
                `${i === 0 ? 'M' : 'L'} ${toPx(p.x).toFixed(1)} ${toPy(p.exactY!).toFixed(1)}`
            )
            .join(' ')
        : null;

    const last = pts[pts.length - 1];
    return {
      eulerPath,
      rk4Path,
      exactPath,
      endEuler: { x: toPx(last.x), y: toPy(last.eulerY) },
      endRk4: { x: toPx(last.x), y: toPy(last.rk4Y) },
    };
  }, [live]);

  const shortExpr =
    live.expression.length > 15 ? `${live.expression.slice(0, 14)}…` : live.expression;

  const mobilePanel = (
    <MobileReadoutPanel
      title="ODE EULER & RK4 SOLVER READOUT"
      status={{
        text: !live.powerOn
          ? 'WORKBENCH OFF'
          : !live.valid || !pt
            ? 'CHECK EQUATION'
            : `x=${pt.x.toFixed(2)} · Euler ${pt.eulerY.toFixed(4)} · RK4 ${pt.rk4Y.toFixed(4)}`,
        tone: !live.powerOn ? 'slate' : !live.valid ? 'rose' : 'emerald',
      }}
      note={live.statusText}
      items={[
        { label: 'ODE dy/dx', value: `${shortExpr} (h=${live.stepH})`, tone: 'sky' },
        {
          label: 'Step n / x_n',
          value: live.powerOn && pt ? `n=${pt.stepIndex} (x=${pt.x.toFixed(2)})` : 'Standby',
          tone: 'amber',
        },
        {
          label: 'Euler y / RK4 y',
          value: live.powerOn && pt ? `${pt.eulerY.toFixed(4)} / ${pt.rk4Y.toFixed(4)}` : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Exact y',
          value: live.powerOn && pt?.exactY !== null && pt?.exactY !== undefined ? pt.exactY.toFixed(4) : '—',
          tone: live.powerOn ? 'amber' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="First-Order ODE Integrator — Euler & 4th-Order Runge-Kutta (RK4) Workbench"
      testIdPrefix="ode-rk"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="ODE numerical solver workbench showing dy/dx initial value register, 4-stage RK4 slope unit (k1 to k4), Euler vs RK4 vs Exact trajectory monitor, and workbench power supply"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.4"
        >
          ODE INTEGRATOR · dy/dx = {shortExpr} · h = {live.stepH} · STEP {live.activeStepIndex}/{live.totalSteps} ·{' '}
          {live.powerOn ? 'ACTIVE' : 'POWER OFF'}
        </text>

        {/* Left: ODE & IVP Register */}
        <HighlightGroup partKey="odeEngine">
          <rect
            x="14"
            y="38"
            width="120"
            height="156"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="74" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            ODE IVP REGISTER
          </text>
          <text x="74" y="72" textAnchor="middle" fill="#f8fafc" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            dy/dx = {shortExpr}
          </text>
          <line x1="24" y1="80" x2="124" y2="80" stroke="#1e293b" strokeWidth="1" />
          {[
            { k: 'Initial x₀:', v: live.x0.toFixed(2), c: '#38bdf8' },
            { k: 'Initial y₀:', v: live.y0.toFixed(2), c: '#fbbf24' },
            { k: 'Final x_f:', v: live.xFinal.toFixed(2), c: '#38bdf8' },
            { k: 'Step h:', v: String(live.stepH), c: '#34d399' },
            {
              k: 'Current x:',
              v: live.powerOn && pt ? pt.x.toFixed(2) : '—',
              c: '#fde68a',
            },
          ].map((row, i) => (
            <g key={row.k} transform={`translate(0, ${98 + i * 20})`}>
              <text x="22" y="0" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
                {row.k}
              </text>
              <text x="126" y="0" textAnchor="end" fill={row.c} fontSize="8.1" fontFamily="monospace" fontWeight="700">
                {row.v}
              </text>
            </g>
          ))}
        </HighlightGroup>

        {/* Connectors */}
        <line x1="134" y1="112" x2="148" y2="112" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="2" />
        <line x1="324" y1="112" x2="338" y2="112" stroke={live.powerOn ? '#34d399' : '#475569'} strokeWidth="2" />

        {/* Center: 4-Stage RK4 Slope Engine */}
        <HighlightGroup partKey="rk4StageUnit">
          <rect
            x="148"
            y="38"
            width="176"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? '#34d399' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="236" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.7" fontFamily="monospace" fontWeight="700">
            RK4 4-SLOPE ENGINE (k₁..k₄)
          </text>

          <rect x="156" y="61" width="160" height="86" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.1" />
          {[
            { k: 'k₁ = h·f(x, y)', v: pt?.k1, w: '×1', c: '#38bdf8' },
            { k: 'k₂ = h·f(x+½h, y+½k₁)', v: pt?.k2, w: '×2', c: '#34d399' },
            { k: 'k₃ = h·f(x+½h, y+½k₂)', v: pt?.k3, w: '×2', c: '#34d399' },
            { k: 'k₄ = h·f(x+h, y+k₃)', v: pt?.k4, w: '×1', c: '#fbbf24' },
          ].map((row, idx) => (
            <g key={row.k} transform={`translate(0, ${78 + idx * 19})`}>
              <text x="162" y="0" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
                {row.k}
              </text>
              <text x="310" y="0" textAnchor="end" fill={live.powerOn && row.v !== null && row.v !== undefined ? row.c : '#475569'} fontSize="7.7" fontFamily="monospace" fontWeight="700">
                {live.powerOn && row.v !== null && row.v !== undefined ? row.v.toFixed(4) : '—'}
              </text>
            </g>
          ))}

          <text x="158" y="163" fill="#38bdf8" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            Euler y: {live.powerOn && pt ? pt.eulerY.toFixed(4) : '—'}
          </text>
          <text x="158" y="176" fill="#34d399" fontSize="7.4" fontFamily="monospace" fontWeight="700" data-testid="ode-svg-rk4">
            RK4 y:   {live.powerOn && pt ? pt.rk4Y.toFixed(4) : '—'}
          </text>
          <text x="316" y="187" textAnchor="end" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            Δy=(k₁+2k₂+2k₃+k₄)/6
          </text>
        </HighlightGroup>

        {/* Right: Multi-Curve Trajectory Monitor */}
        <HighlightGroup partKey="trajectoryMonitor">
          <rect
            x="338"
            y="38"
            width="160"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="418" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.7" fontFamily="monospace" fontWeight="700">
            TRAJECTORY MONITOR y(x)
          </text>

          <rect x="348" y="60" width="140" height="86" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="348" y1="103" x2="488" y2="103" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="418" y1="60" x2="418" y2="146" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />

          {/* Exact (amber dotted), Euler (sky dashed), RK4 (emerald solid) */}
          {trajGeom.exactPath && (
            <path d={trajGeom.exactPath} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="2 2" opacity={live.powerOn ? 0.9 : 0.3} />
          )}
          <path d={trajGeom.eulerPath} fill="none" stroke="#38bdf8" strokeWidth="1.7" strokeDasharray="4 2" opacity={live.powerOn ? 0.95 : 0.35} />
          <path d={trajGeom.rk4Path} fill="none" stroke="#10b981" strokeWidth="2" opacity={live.powerOn ? 1 : 0.35} />
          {trajGeom.endEuler && (
            <circle cx={trajGeom.endEuler.x} cy={trajGeom.endEuler.y} r="3.2" fill="#38bdf8" stroke="#020617" strokeWidth="1" />
          )}
          {trajGeom.endRk4 && (
            <circle cx={trajGeom.endRk4.x} cy={trajGeom.endRk4.y} r="3.5" fill="#10b981" stroke="#f8fafc" strokeWidth="1" />
          )}

          <text x="352" y="162" fill="#38bdf8" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            |Err_E|: {live.powerOn && pt?.eulerAbsError !== null && pt?.eulerAbsError !== undefined ? pt.eulerAbsError.toFixed(4) : '—'}
          </text>
          <text x="352" y="175" fill="#34d399" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            |Err_RK4|: {live.powerOn && pt?.rk4AbsError !== null && pt?.rk4AbsError !== undefined ? pt.rk4AbsError.toFixed(5) : '—'}
          </text>
          <text x="488" y="187" textAnchor="end" fill={live.powerOn ? '#fbbf24' : '#64748b'} fontSize="6.9" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? 'EULER · RK4 · EXACT' : 'STANDBY'}
          </text>
        </HighlightGroup>

        {/* Bottom Left: Workbench Power Supply */}
        <HighlightGroup partKey="workbenchPower">
          <rect
            x="14"
            y="208"
            width="232"
            height="54"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#f43f5e'}
            strokeWidth="1.5"
          />
          <text
            x="130"
            y="224"
            textAnchor="middle"
            fill={live.powerOn ? '#6ee7b7' : '#fda4af'}
            fontSize="8.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            ODE INTEGRATOR WORKBENCH POWER
          </text>
          <text
            x="130"
            y="241"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#f43f5e'}
            fontSize="11.6"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'INTEGRATOR ONLINE' : 'POWER OFF'}
          </text>
          <text x="130" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            Single-Step Marching · Zero-Eval ODE Parser
          </text>
        </HighlightGroup>

        {/* Bottom Right: Global Error Comparator */}
        <HighlightGroup partKey="errorComparator">
          <rect
            x="260"
            y="208"
            width="238"
            height="54"
            rx="8"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.1" fontFamily="monospace" fontWeight="700">
            GLOBAL TRUNCATION ORDER
          </text>
          <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="10.2" fontFamily="monospace" fontWeight="700">
            Euler: O(h) · RK4: O(h⁴)
          </text>
          <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.1" fontFamily="monospace">
            {live.powerOn && pt?.eulerPctError !== null && pt?.rk4PctError !== null && pt?.eulerPctError !== undefined && pt?.rk4PctError !== undefined
              ? `Live %Err → Euler ${pt.eulerPctError.toFixed(2)}% · RK4 ${pt.rk4PctError.toFixed(4)}%`
              : 'Halving h cuts RK4 error by 16×'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              ODE SOLVER READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : '#052e16'}
              stroke={!live.powerOn ? '#f43f5e' : '#10b981'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : '#34d399'}
              fontSize="10.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'POWER OFF'
                : pt
                  ? `RK4 y(${pt.x.toFixed(2)}) = ${pt.rk4Y.toFixed(5)}`
                  : 'CHECK EQUATION'}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
              {live.powerOn && pt
                ? `Step n = ${pt.stepIndex} of ${live.totalSteps} (h = ${live.stepH})`
                : 'Switch Workbench ON to integrate'}
            </text>

            {[
              { k: 'Euler y(x):', v: live.powerOn && pt ? pt.eulerY.toFixed(5) : '—', c: '#38bdf8' },
              { k: 'RK4 y(x):', v: live.powerOn && pt ? pt.rk4Y.toFixed(5) : '—', c: '#34d399' },
              {
                k: 'Exact y(x):',
                v: live.powerOn && pt?.exactY !== null && pt?.exactY !== undefined ? pt.exactY.toFixed(5) : '—',
                c: '#fbbf24',
              },
              {
                k: 'Euler % Err:',
                v: live.powerOn && pt?.eulerPctError !== null && pt?.eulerPctError !== undefined ? `${pt.eulerPctError.toFixed(3)}%` : '—',
                c: '#fda4af',
              },
              {
                k: 'RK4 % Err:',
                v: live.powerOn && pt?.rk4PctError !== null && pt?.rk4PctError !== undefined ? `${pt.rk4PctError.toFixed(4)}%` : '—',
                c: '#a7f3d0',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="9.8" fontFamily="monospace">
                  {row.k}
                </text>
                <text x="766" y="0" textAnchor="end" fill={row.c} fontSize="10" fontFamily="monospace" fontWeight="700">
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
