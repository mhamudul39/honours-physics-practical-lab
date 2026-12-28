import React, { useMemo } from 'react';
import {
  CURVE_FIT_PRESETS,
  CurveFitLiveState,
  DEGREE_SHORT_LABELS,
  evaluatePolynomial,
} from '../utils/curveFitting';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface CurveFittingSvgProps {
  live: CurveFitLiveState;
}

export const CurveFittingSvg: React.FC<CurveFittingSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const preset = CURVE_FIT_PRESETS[live.presetId];
  const fit = live.liveFit;

  // Mini scatter + fitted polynomial preview inside right monitor (x = 348..486, y = 62..144)
  const plotGeom = useMemo(() => {
    const sx0 = 350;
    const sw = 134;
    const sy0 = 62;
    const sh = 82;
    const cy = sy0 + sh / 2;

    if (!live.powerOn || live.activePoints.length === 0) {
      return {
        curvePath: `M ${sx0} ${cy} L ${sx0 + sw} ${cy}`,
        dots: [] as { x: number; y: number }[],
      };
    }

    const pts = live.activePoints;
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    let xMin = Math.min(...xs);
    let xMax = Math.max(...xs);
    if (xMax - xMin < 1e-6) {
      xMin -= 1;
      xMax += 1;
    }

    const sampleXs: number[] = [];
    const sampleYs: number[] = [];
    if (fit) {
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const xv = xMin + (i / steps) * (xMax - xMin);
        const yv = evaluatePolynomial(fit.coefficients, xv);
        sampleXs.push(xv);
        sampleYs.push(yv);
      }
    }

    const allY = [...ys, ...sampleYs];
    let yMin = Math.min(...allY);
    let yMax = Math.max(...allY);
    const padY = Math.max(0.4, (yMax - yMin) * 0.18);
    yMin -= padY;
    yMax += padY;

    const toPx = (xv: number) => sx0 + ((xv - xMin) / Math.max(1e-9, xMax - xMin)) * sw;
    const toPy = (yv: number) => sy0 + sh - ((yv - yMin) / Math.max(1e-9, yMax - yMin)) * sh;

    const curvePath =
      fit && sampleXs.length > 1
        ? sampleXs
            .map((xv, i) => `${i === 0 ? 'M' : 'L'} ${toPx(xv).toFixed(1)} ${toPy(sampleYs[i]).toFixed(1)}`)
            .join(' ')
        : '';

    return {
      curvePath,
      dots: pts.map((p) => ({ x: toPx(p.x), y: toPy(p.y) })),
    };
  }, [live, fit]);

  const mobilePanel = (
    <MobileReadoutPanel
      title="LEAST-SQUARES REGRESSION READOUT"
      status={{
        text: !live.powerOn
          ? 'WORKBENCH OFF'
          : fit
            ? `${DEGREE_SHORT_LABELS[fit.degree]} · R² = ${fit.rSquared.toFixed(5)}`
            : `ONLINE · ${live.activePoints.length} PTS RECORDED`,
        tone: !live.powerOn ? 'slate' : fit ? 'emerald' : 'amber',
      }}
      note={live.statusText}
      items={[
        { label: 'Model Degree', value: DEGREE_SHORT_LABELS[live.degree], tone: 'sky' },
        {
          label: 'Active Input (x, y)',
          value: live.validInput ? `(${live.inputX}, ${live.inputY})` : 'Invalid',
          tone: 'amber',
        },
        {
          label: 'Fitted R²',
          value: live.powerOn && fit ? fit.rSquared.toFixed(5) : '—',
          tone: live.powerOn && fit ? 'emerald' : 'slate',
        },
        {
          label: 'Residual RMSE',
          value: live.powerOn && fit ? fit.rmse.toFixed(4) : '—',
          tone: live.powerOn && fit ? 'amber' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Least-Squares Curve Fitting Workbench — Normal Equations & Residual Diagnostic Monitor"
      testIdPrefix="curvefit"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Least-squares curve fitting workbench showing experimental (x, y) data register, normal equations matrix solver (X^T X)a = X^T y, scatter and fitted polynomial monitor, degree selector, and workbench power control"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Top Banner */}
        <text
          x="255"
          y="20"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.3"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.4"
        >
          LEAST-SQUARES FIT · {preset.shortLabel.toUpperCase()} · {DEGREE_SHORT_LABELS[live.degree].toUpperCase()} ·{' '}
          {live.powerOn ? 'ACTIVE' : 'POWER OFF'}
        </text>

        {/* Left: Experimental (x, y) Data Register */}
        <HighlightGroup partKey="dataRegister">
          <rect
            x="14"
            y="38"
            width="122"
            height="156"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="75" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            (x, y) DATA REGISTER
          </text>
          <text x="75" y="70" textAnchor="middle" fill="#f8fafc" fontSize="8.3" fontFamily="monospace" fontWeight="700">
            n = {live.activePoints.length} points
          </text>
          <line x1="24" y1="78" x2="126" y2="78" stroke="#1e293b" strokeWidth="1" />
          {[
            { k: 'Input x:', v: live.validInput ? String(live.inputX) : '—', c: '#38bdf8' },
            { k: 'Input y:', v: live.validInput ? String(live.inputY) : '—', c: '#fbbf24' },
            { k: 'Σx:', v: live.powerOn && fit ? fit.sumX.toFixed(2) : '—', c: '#cbd5e1' },
            { k: 'Σy:', v: live.powerOn && fit ? fit.sumY.toFixed(2) : '—', c: '#cbd5e1' },
            { k: 'Σxy:', v: live.powerOn && fit ? fit.sumXY.toFixed(2) : '—', c: '#34d399' },
          ].map((row, i) => (
            <g key={row.k} transform={`translate(0, ${96 + i * 20})`}>
              <text x="22" y="0" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
                {row.k}
              </text>
              <text x="128" y="0" textAnchor="end" fill={row.c} fontSize="8.1" fontFamily="monospace" fontWeight="700">
                {row.v}
              </text>
            </g>
          ))}
        </HighlightGroup>

        {/* Connectors */}
        <line x1="136" y1="112" x2="150" y2="112" stroke={live.powerOn ? '#38bdf8' : '#475569'} strokeWidth="2" />
        <line x1="324" y1="112" x2="338" y2="112" stroke={live.powerOn ? '#34d399' : '#475569'} strokeWidth="2" />

        {/* Center: Normal Equations Solver */}
        <HighlightGroup partKey="normalEqEngine">
          <rect
            x="150"
            y="38"
            width="174"
            height="156"
            rx="8"
            fill="#0f172a"
            stroke={live.powerOn ? '#34d399' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="237" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            NORMAL EQNS (XᵀX)a = Xᵀy
          </text>

          <rect x="158" y="61" width="158" height="86" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.1" />
          {[
            { k: 'a₀ (const):', v: fit?.coefficients[0], c: '#38bdf8' },
            { k: 'a₁ (x):', v: fit?.coefficients[1], c: '#34d399' },
            { k: 'a₂ (x²):', v: fit?.coefficients[2], c: '#fbbf24' },
            { k: 'a₃ (x³):', v: fit?.coefficients[3], c: '#c084fc' },
          ].map((row, idx) => (
            <g key={row.k} transform={`translate(0, ${78 + idx * 19})`}>
              <text x="165" y="0" fill="#94a3b8" fontSize="7.4" fontFamily="monospace">
                {row.k}
              </text>
              <text
                x="309"
                y="0"
                textAnchor="end"
                fill={live.powerOn && row.v !== undefined ? row.c : '#475569'}
                fontSize="8.1"
                fontFamily="monospace"
                fontWeight="700"
              >
                {live.powerOn && row.v !== undefined ? row.v.toFixed(4) : '—'}
              </text>
            </g>
          ))}

          <text x="160" y="163" fill="#34d399" fontSize="7.5" fontFamily="monospace" fontWeight="700" data-testid="curvefit-svg-r2">
            R²:   {live.powerOn && fit ? fit.rSquared.toFixed(5) : '—'}
          </text>
          <text x="160" y="176" fill="#fbbf24" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            RMSE: {live.powerOn && fit ? fit.rmse.toFixed(4) : '—'}
          </text>
          <text x="316" y="187" textAnchor="end" fill="#94a3b8" fontSize="6.9" fontFamily="monospace">
            Min S = Σ(yᵢ − ŷᵢ)²
          </text>
        </HighlightGroup>

        {/* Right: Scatter & Fitted Curve Monitor */}
        <HighlightGroup partKey="residualMonitor">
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
          <text x="418" y="53" textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            SCATTER &amp; RESIDUAL MONITOR
          </text>

          <rect x="348" y="60" width="140" height="86" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="348" y1="103" x2="488" y2="103" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="418" y1="60" x2="418" y2="146" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 2" />

          {plotGeom.curvePath && (
            <path
              d={plotGeom.curvePath}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.1"
              opacity={live.powerOn ? 1 : 0.35}
            />
          )}
          {plotGeom.dots.map((d, idx) => (
            <circle
              key={idx}
              cx={d.x}
              cy={d.y}
              r="3.2"
              fill="#fbbf24"
              stroke="#020617"
              strokeWidth="1"
            />
          ))}

          <text x="352" y="162" fill="#38bdf8" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            SS_res: {live.powerOn && fit ? fit.ssRes.toFixed(4) : '—'}
          </text>
          <text x="352" y="175" fill="#fbbf24" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            Max |r|: {live.powerOn && fit ? fit.maxAbsResidual.toFixed(4) : '—'}
          </text>
          <text x="488" y="187" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="6.9" fontFamily="monospace" fontWeight="700">
            {live.powerOn ? (fit ? 'CURVE FITTED' : 'COLLECTING PTS') : 'STANDBY'}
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
            fontSize="8.0"
            fontFamily="monospace"
            fontWeight="700"
          >
            LEAST-SQUARES WORKBENCH POWER
          </text>
          <text
            x="130"
            y="241"
            textAnchor="middle"
            fill={live.powerOn ? '#34d399' : '#f43f5e'}
            fontSize="11.4"
            fontFamily="monospace"
            fontWeight="700"
          >
            {live.powerOn ? 'SOLVER ONLINE' : 'POWER OFF'}
          </text>
          <text x="130" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.1" fontFamily="monospace">
            Normal Equations · Partial Pivoting Solver
          </text>
        </HighlightGroup>

        {/* Bottom Right: Polynomial Degree Selector */}
        <HighlightGroup partKey="degreeSelector">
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
          <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.0" fontFamily="monospace" fontWeight="700">
            CANDIDATE POLYNOMIAL MODEL
          </text>
          <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="10.0" fontFamily="monospace" fontWeight="700">
            {live.degree === 1
              ? 'y = a₀ + a₁x'
              : live.degree === 2
                ? 'y = a₀ + a₁x + a₂x²'
                : 'y = a₀ + a₁x + a₂x² + a₃x³'}
          </text>
          <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.1" fontFamily="monospace">
            Degree d = {live.degree} · Min {Math.max(3, live.degree + 1)} distinct x points
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              REGRESSION READOUT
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
                : fit
                  ? `R² = ${fit.rSquared.toFixed(5)}`
                  : `${live.activePoints.length} PTS RECORDED`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
              {live.powerOn
                ? fit
                  ? `${DEGREE_SHORT_LABELS[fit.degree]} · RMSE = ${fit.rmse.toFixed(4)}`
                  : `Need ${Math.max(3, live.degree + 1)} distinct x points`
                : 'Switch Workbench ON to fit'}
            </text>

            {[
              {
                k: 'a₀ (intercept):',
                v: live.powerOn && fit ? fit.coefficients[0].toFixed(4) : '—',
                c: '#38bdf8',
              },
              {
                k: 'a₁ (linear):',
                v: live.powerOn && fit && fit.coefficients[1] !== undefined ? fit.coefficients[1].toFixed(4) : '—',
                c: '#34d399',
              },
              {
                k: 'a₂ / a₃:',
                v:
                  live.powerOn && fit && fit.coefficients[2] !== undefined
                    ? fit.coefficients[3] !== undefined
                      ? `${fit.coefficients[2].toFixed(3)} / ${fit.coefficients[3].toFixed(3)}`
                      : fit.coefficients[2].toFixed(4)
                    : '—',
                c: '#fbbf24',
              },
              {
                k: 'SS_res:',
                v: live.powerOn && fit ? fit.ssRes.toFixed(4) : '—',
                c: '#fda4af',
              },
              {
                k: 'Mean % Error:',
                v: live.powerOn && fit ? `${fit.meanAbsPctError.toFixed(2)}%` : '—',
                c: '#a7f3d0',
              },
            ].map((row, idx) => (
              <g key={row.k} transform={`translate(0, ${118 + idx * 28})`}>
                <text x="540" y="0" fill="#94a3b8" fontSize="9.6" fontFamily="monospace">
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
