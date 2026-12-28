import React, { useMemo } from 'react';
import {
  NumDiffInterpLiveState,
  evaluateLagrange,
  evaluateMathExpression,
} from '../utils/numDiffInterp';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface NumDiffInterpSvgProps {
  live: NumDiffInterpLiveState;
}

export const NumDiffInterpSvg: React.FC<NumDiffInterpSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();

  // Mini finite-difference stencil plot (center screen x = 154..314, y = 60..146)
  const stencilGeom = useMemo(() => {
    const sx0 = 156;
    const sw = 156;
    const sy0 = 62;
    const sh = 82;
    const cy = sy0 + sh / 2;

    if (!live.powerOn || !live.expressionValid || live.fx === null || live.fxPlusH === null || live.fxMinusH === null) {
      return {
        curvePath: `M ${sx0} ${cy} L ${sx0 + sw} ${cy}`,
        fwdLine: null as string | null,
        cenLine: null as string | null,
        ptMinus: null as { x: number; y: number } | null,
        ptZero: null as { x: number; y: number } | null,
        ptPlus: null as { x: number; y: number } | null,
      };
    }

    const span = Math.max(live.stepH * 1.45, 0.12);
    const xMin = live.xPoint - span;
    const xMax = live.xPoint + span;
    const samples: Array<{ x: number; y: number }> = [];
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const xv = xMin + (i / N) * (xMax - xMin);
      const yv = evaluateMathExpression(live.expression, xv);
      if (yv !== null) samples.push({ x: xv, y: yv });
    }
    if (samples.length < 3) {
      return {
        curvePath: `M ${sx0} ${cy} L ${sx0 + sw} ${cy}`,
        fwdLine: null,
        cenLine: null,
        ptMinus: null,
        ptZero: null,
        ptPlus: null,
      };
    }

    const ys = [...samples.map((s) => s.y), live.fx, live.fxPlusH, live.fxMinusH];
    let yMin = Math.min(...ys);
    let yMax = Math.max(...ys);
    const yPad = Math.max(0.08, (yMax - yMin) * 0.22);
    yMin -= yPad;
    yMax += yPad;

    const toPx = (xv: number) => sx0 + ((xv - xMin) / Math.max(1e-9, xMax - xMin)) * sw;
    const toPy = (yv: number) => sy0 + sh - ((yv - yMin) / Math.max(1e-9, yMax - yMin)) * sh;

    const curvePath = samples
      .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${toPx(s.x).toFixed(1)} ${toPy(s.y).toFixed(1)}`)
      .join(' ');

    const ptMinus = { x: toPx(live.xPoint - live.stepH), y: toPy(live.fxMinusH) };
    const ptZero = { x: toPx(live.xPoint), y: toPy(live.fx) };
    const ptPlus = { x: toPx(live.xPoint + live.stepH), y: toPy(live.fxPlusH) };

    const fwdLine = `M ${ptZero.x.toFixed(1)} ${ptZero.y.toFixed(1)} L ${ptPlus.x.toFixed(1)} ${ptPlus.y.toFixed(1)}`;
    const cenLine = `M ${ptMinus.x.toFixed(1)} ${ptMinus.y.toFixed(1)} L ${ptPlus.x.toFixed(1)} ${ptPlus.y.toFixed(1)}`;

    return { curvePath, fwdLine, cenLine, ptMinus, ptZero, ptPlus };
  }, [live]);

  // Mini Lagrange interpolation monitor (right screen x = 350..486, y = 62..144)
  const lagrangeGeom = useMemo(() => {
    const lx0 = 352;
    const lw = 132;
    const ly0 = 62;
    const lh = 82;
    const cy = ly0 + lh / 2;

    if (!live.nodesValid || live.nodes.length < 2) {
      return {
        curvePath: `M ${lx0} ${cy} L ${lx0 + lw} ${cy}`,
        nodePts: [] as Array<{ x: number; y: number }>,
        evalPt: null as { x: number; y: number } | null,
      };
    }

    const sorted = [...live.nodes].sort((a, b) => a.x - b.x);
    const xMin = sorted[0].x;
    const xMax = sorted[sorted.length - 1].x;
    const N = 40;
    const samples: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= N; i++) {
      const xv = xMin + (i / N) * (xMax - xMin);
      const res = evaluateLagrange(sorted, xv);
      if (res) samples.push({ x: xv, y: res.value });
    }
    const ys = [...samples.map((s) => s.y), ...sorted.map((n) => n.y)];
    let yMin = Math.min(...ys);
    let yMax = Math.max(...ys);
    const yPad = Math.max(0.12, (yMax - yMin) * 0.2);
    yMin -= yPad;
    yMax += yPad;

    const toPx = (xv: number) => lx0 + ((xv - xMin) / Math.max(1e-9, xMax - xMin)) * lw;
    const toPy = (yv: number) => ly0 + lh - ((yv - yMin) / Math.max(1e-9, yMax - yMin)) * lh;

    const curvePath = samples
      .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${toPx(s.x).toFixed(1)} ${toPy(s.y).toFixed(1)}`)
      .join(' ');
    const nodePts = sorted.map((n) => ({ x: toPx(n.x), y: toPy(n.y) }));
    const inBounds = live.xPoint >= xMin - 1e-6 && live.xPoint <= xMax + 1e-6;
    const evalPt =
      live.powerOn && live.lagrangeValue !== null && inBounds
        ? { x: toPx(live.xPoint), y: toPy(live.lagrangeValue) }
        : null;

    return { curvePath, nodePts, evalPt };
  }, [live]);

  const shortExpr =
    live.expression.length > 18 ? `${live.expression.slice(0, 17)}…` : live.expression;

  const mobilePanel = (
    <MobileReadoutPanel
      title="NUMERICAL EVALUATOR READOUT"
      status={{
        text: !live.powerOn
          ? 'WORKBENCH OFF'
          : !live.expressionValid || !live.nodesValid
            ? 'CHECK INPUTS'
            : `D_c = ${live.centralDiff!.toFixed(5)} · P(x) = ${live.lagrangeValue!.toFixed(5)}`,
        tone: !live.powerOn ? 'slate' : !live.expressionValid || !live.nodesValid ? 'rose' : 'emerald',
      }}
      note={live.statusText}
      items={[
        { label: 'Target f(x) @ x', value: `${shortExpr} @ ${live.xPoint.toFixed(2)}`, tone: 'sky' },
        { label: 'Step Size h', value: `${live.stepH}`, tone: 'amber' },
        {
          label: 'Forward / Central D',
          value:
            live.powerOn && live.forwardDiff !== null && live.centralDiff !== null
              ? `${live.forwardDiff.toFixed(4)} / ${live.centralDiff.toFixed(4)}`
              : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Lagrange P_n(x)',
          value: live.powerOn && live.lagrangeValue !== null ? live.lagrangeValue.toFixed(5) : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Numerical Differentiation Stencil & Lagrange Interpolation Workbench"
      testIdPrefix="numdiff"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Numerical computation workbench showing function input engine, finite-difference stencil with forward and central secants, Lagrange curve monitor through tabulated points, and workbench power module"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.6"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.4"
        >
          NUMERICAL BENCH · f(x) = {shortExpr} · x = {live.xPoint.toFixed(2)} · h = {live.stepH} ·{' '}
          {live.powerOn ? 'ACTIVE' : 'POWER OFF'}
        </text>

        {/* Left: Function Evaluation Engine & Tabulated Nodes Badge */}
        <HighlightGroup partKey="functionEngine">
          <rect
            x="14"
            y="38"
            width="118"
            height="100"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="73" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            FUNCTION ENGINE
          </text>
          <text x="73" y="70" textAnchor="middle" fill="#f8fafc" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            {shortExpr}
          </text>
          <line x1="24" y1="78" x2="122" y2="78" stroke="#1e293b" strokeWidth="1" />
          <text x="24" y="93" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            Point x:
          </text>
          <text x="122" y="93" textAnchor="end" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            {live.xPoint.toFixed(2)}
          </text>
          <text x="24" y="108" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            Step h:
          </text>
          <text x="122" y="108" textAnchor="end" fill="#38bdf8" fontSize="8.2" fontFamily="monospace" fontWeight="700">
            {live.stepH}
          </text>
          <text x="24" y="124" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
            f(x):
          </text>
          <text x="122" y="124" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="8.2" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.fx !== null ? live.fx.toFixed(4) : '—'}
          </text>
        </HighlightGroup>

        {/* Left-Bottom: Tabulated Data Register */}
        <HighlightGroup partKey="lagrangeTable">
          <rect
            x="14"
            y="146"
            width="118"
            height="48"
            rx="7"
            fill="#111827"
            stroke={live.powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.5"
          />
          <text x="73" y="162" textAnchor="middle" fill="#fde68a" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            DATA NODES (x_i, y_i)
          </text>
          <text x="73" y="177" textAnchor="middle" fill="#f8fafc" fontSize="8.6" fontFamily="monospace" fontWeight="700">
            {live.nodes.length} Points (Deg ≤ {Math.max(1, live.nodes.length - 1)})
          </text>
          <text x="73" y="188" textAnchor="middle" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            Lagrange Basis L_i(x)
          </text>
        </HighlightGroup>

        {/* Data Bus Arrows */}
        <line x1="132" y1="88" x2="146" y2="88" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="2" />
        <line x1="322" y1="102" x2="338" y2="102" stroke={live.powerOn ? '#fbbf24' : '#475569'} strokeWidth="2" />

        {/* Center: Finite-Difference Stencil Module */}
        <HighlightGroup partKey="stencilUnit">
          <rect
            x="146"
            y="38"
            width="176"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? '#34d399' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="234" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.9" fontFamily="monospace" fontWeight="700">
            FINITE-DIFFERENCE STENCIL
          </text>

          {/* Stencil Graph Screen */}
          <rect x="154" y="60" width="160" height="86" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="234" y1="60" x2="234" y2="146" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="154" y1="103" x2="314" y2="103" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />

          {/* Smooth f(x) segment */}
          <path
            d={stencilGeom.curvePath}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.6"
            opacity={live.powerOn ? 0.85 : 0.35}
          />
          {/* Central secant line (Emerald) */}
          {stencilGeom.cenLine && (
            <path d={stencilGeom.cenLine} fill="none" stroke="#10b981" strokeWidth="2.1" />
          )}
          {/* Forward secant line (Sky Blue dashed) */}
          {stencilGeom.fwdLine && (
            <path d={stencilGeom.fwdLine} fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 2" />
          )}

          {/* Stencil nodes */}
          {stencilGeom.ptMinus && (
            <circle cx={stencilGeom.ptMinus.x} cy={stencilGeom.ptMinus.y} r="3.4" fill="#10b981" stroke="#020617" strokeWidth="1" />
          )}
          {stencilGeom.ptZero && (
            <circle cx={stencilGeom.ptZero.x} cy={stencilGeom.ptZero.y} r="3.8" fill="#fbbf24" stroke="#020617" strokeWidth="1" />
          )}
          {stencilGeom.ptPlus && (
            <circle cx={stencilGeom.ptPlus.x} cy={stencilGeom.ptPlus.y} r="3.4" fill="#38bdf8" stroke="#020617" strokeWidth="1" />
          )}

          {/* Stencil Readout Footer */}
          <text x="158" y="162" fill="#38bdf8" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            Fwd D_f: {live.powerOn && live.forwardDiff !== null ? live.forwardDiff.toFixed(4) : '—'}
          </text>
          <text x="158" y="175" fill="#34d399" fontSize="7.6" fontFamily="monospace" fontWeight="700" data-testid="numdiff-svg-central">
            Cen D_c: {live.powerOn && live.centralDiff !== null ? live.centralDiff.toFixed(4) : '—'}
          </text>
          <text x="312" y="187" textAnchor="end" fill="#94a3b8" fontSize="7" fontFamily="monospace">
            [x−h, x, x+h]
          </text>
        </HighlightGroup>

        {/* Right: Lagrange Curve Monitor */}
        <HighlightGroup partKey="curveMonitor">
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
          <text x="418" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.8" fontFamily="monospace" fontWeight="700">
            LAGRANGE CURVE MONITOR
          </text>

          {/* Curve Screen */}
          <rect x="348" y="60" width="140" height="86" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="348" y1="103" x2="488" y2="103" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="418" y1="60" x2="418" y2="146" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />

          {/* Lagrange Polynomial Curve */}
          <path
            d={lagrangeGeom.curvePath}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            opacity={live.powerOn ? 1 : 0.35}
          />
          {/* Tabulated Data Points */}
          {lagrangeGeom.nodePts.map((pt, i) => (
            <circle
              key={`ln-${i}`}
              cx={pt.x}
              cy={pt.y}
              r="3.2"
              fill="#38bdf8"
              stroke="#020617"
              strokeWidth="1"
            />
          ))}
          {/* Evaluated Interpolated Point (x, P(x)) */}
          {lagrangeGeom.evalPt && (
            <circle
              cx={lagrangeGeom.evalPt.x}
              cy={lagrangeGeom.evalPt.y}
              r="4.5"
              fill="#10b981"
              stroke="#f8fafc"
              strokeWidth="1.2"
            />
          )}

          <text x="352" y="162" fill="#fde68a" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            P_n(x): {live.powerOn && live.lagrangeValue !== null ? live.lagrangeValue.toFixed(5) : '—'}
          </text>
          <text x="352" y="175" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
            |P−f|: {live.powerOn && live.interpAbsError !== null ? live.interpAbsError.toFixed(5) : '—'}
          </text>
          <text x="488" y="187" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="7" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? 'INTERPOLATED' : 'STANDBY'}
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
            COMPUTATION WORKBENCH POWER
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
            {live.powerOn ? 'EVALUATOR ONLINE' : 'POWER OFF'}
          </text>
          <text x="130" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            IEEE-754 Double Precision · Zero-Eval Parser
          </text>
        </HighlightGroup>

        {/* Bottom Right: Truncation Order Reference */}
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
        <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace" fontWeight="700">
          TRUNCATION ORDER COMPARISON
        </text>
        <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="10.4" fontFamily="monospace" fontWeight="700">
          Fwd: O(h) · Central: O(h²)
        </text>
        <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
          {live.powerOn && live.centralPctError !== null
            ? `Live %Err → Fwd ${live.forwardPctError!.toFixed(3)}% · Cen ${live.centralPctError.toFixed(3)}%`
            : 'Halving h cuts Central error by ~4×'}
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              NUMERICAL LAB READOUT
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
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'POWER OFF'
                : live.centralDiff !== null
                  ? `D_c = ${live.centralDiff.toFixed(5)}`
                  : 'CHECK INPUTS'}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
              {live.powerOn && live.lagrangeValue !== null
                ? `Lagrange P_n(${live.xPoint.toFixed(2)}) = ${live.lagrangeValue.toFixed(5)}`
                : 'Switch Workbench ON to evaluate'}
            </text>

            {[
              { k: 'Point x / Step h:', v: `${live.xPoint.toFixed(2)} / ${live.stepH}`, c: '#38bdf8' },
              {
                k: 'Forward D_f:',
                v: live.powerOn && live.forwardDiff !== null ? live.forwardDiff.toFixed(5) : '—',
                c: '#7dd3fc',
              },
              {
                k: 'Central D_c:',
                v: live.powerOn && live.centralDiff !== null ? live.centralDiff.toFixed(5) : '—',
                c: '#34d399',
              },
              {
                k: '|Err_f| / |Err_c|:',
                v:
                  live.powerOn && live.forwardAbsError !== null && live.centralAbsError !== null
                    ? `${live.forwardAbsError.toFixed(4)} / ${live.centralAbsError.toFixed(4)}`
                    : '—',
                c: '#fbbf24',
              },
              {
                k: 'Interp |P − f|:',
                v: live.powerOn && live.interpAbsError !== null ? live.interpAbsError.toFixed(5) : '—',
                c: '#fde68a',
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
