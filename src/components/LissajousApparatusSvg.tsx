import React, { useEffect, useRef } from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  LissajousLiveState,
  computeTangencyMarkers,
  sampleLissajousCurve,
} from '../utils/lissajousFigure';

interface LissajousApparatusSvgProps {
  powerOn: boolean;
  live: LissajousLiveState;
  phaseDialDeg: number;
}

function buildLissajousPath(
  cx: number,
  cy: number,
  radiusX: number,
  radiusY: number,
  nx: number,
  ny: number,
  phiDeg: number,
  samples = 280
): string {
  const pts = sampleLissajousCurve(nx, ny, phiDeg, samples);
  const parts: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const px = cx + pts[i].x * radiusX;
    const py = cy - pts[i].y * radiusY;
    parts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return parts.join(' ');
}

export const LissajousApparatusSvg: React.FC<LissajousApparatusSvgProps> = ({
  powerOn,
  live,
  phaseDialDeg,
}) => {
  const isPhone = useIsPhone();
  const tracePathRef = useRef<SVGPathElement | null>(null);
  const traceGlowRef = useRef<SVGPathElement | null>(null);
  const beamDotRef = useRef<SVGCircleElement | null>(null);

  // CRT 8x8 graticule geometry (square 208x208 centered at (302, 152))
  const screenX = 198;
  const screenY = 48;
  const screenSize = 208;
  const cx = screenX + screenSize / 2; // 302
  const cy = screenY + screenSize / 2; // 152
  const divPx = screenSize / 10; // 20.8 px per division (-5..+5 div)
  const radiusX = Math.min(4.2, live.yMaxDiv) * divPx;
  const radiusY = Math.min(4.2, live.yMaxDiv) * divPx;

  const isOneToOne = live.isStationary && live.nx === 1 && live.ny === 1;
  const tangencies =
    powerOn && live.isStationary
      ? computeTangencyMarkers(live.nx, live.ny, live.phiEffectiveDeg)
      : { horizontalTop: [], verticalRight: [] };

  // Render crisp CRT trace; only run continuous rAF phase-drift loop when pattern is detuned
  useEffect(() => {
    const updateStatic = () => {
      const d = buildLissajousPath(
        cx,
        cy,
        radiusX,
        radiusY,
        live.nx,
        live.ny,
        live.phiEffectiveDeg,
        280
      );
      if (tracePathRef.current) tracePathRef.current.setAttribute('d', d);
      if (traceGlowRef.current) traceGlowRef.current.setAttribute('d', d);
      if (beamDotRef.current) {
        const phiRad = (live.phiEffectiveDeg * Math.PI) / 180;
        beamDotRef.current.setAttribute('cx', (cx + Math.sin(0) * radiusX).toFixed(1));
        beamDotRef.current.setAttribute('cy', (cy - Math.sin(phiRad) * radiusY).toFixed(1));
      }
    };

    if (!powerOn) return;
    updateStatic();

    // When stationary, a real CRT phosphor displays a steady glowing trace without drift
    if (live.isStationary) return;

    let rafId = 0;
    const startMs = performance.now();
    let lastFrameMs = 0;

    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      if (nowMs - lastFrameMs < 45) return;
      lastFrameMs = nowMs;

      const elapsedSec = (nowMs - startMs) / 1000;
      const driftDeg = (elapsedSec * live.driftSpeedRadPerSec * 180) / Math.PI;
      const phiNow = live.phiEffectiveDeg + driftDeg;

      const d = buildLissajousPath(cx, cy, radiusX, radiusY, live.nx, live.ny, phiNow, 180);
      if (tracePathRef.current) tracePathRef.current.setAttribute('d', d);
      if (traceGlowRef.current) traceGlowRef.current.setAttribute('d', d);

      if (beamDotRef.current) {
        const t = elapsedSec * 2.8;
        const bx = cx + Math.sin(live.ny * t) * radiusX;
        const by = cy - Math.sin(live.nx * t + (phiNow * Math.PI) / 180) * radiusY;
        beamDotRef.current.setAttribute('cx', bx.toFixed(1));
        beamDotRef.current.setAttribute('cy', by.toFixed(1));
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [powerOn, live.nx, live.ny, live.phiEffectiveDeg, live.isStationary, live.driftSpeedRadPerSec, cx, cy, radiusX, radiusY]);

  const y0Px = live.yInterceptDiv !== null ? (live.yInterceptDiv / live.yMaxDiv) * radiusY : 0;

  const statusBadgeText = !powerOn
    ? 'POWER OFF'
    : live.isStationary
    ? `LOCKED (${live.ratioLabel})`
    : 'DRIFTING';

  const statusTone: 'amber' | 'emerald' | 'rose' | 'sky' = !powerOn
    ? 'rose'
    : live.isStationary
    ? 'emerald'
    : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="CRO X–Y MODE LIVE READOUT"
      status={{ text: statusBadgeText, tone: statusTone }}
      note={
        !powerOn
          ? 'Switch ON CRO & Generators to start the X–Y trace.'
          : live.isStationary
          ? `${live.figureShape} — count top (n_x) and side (n_y) tangencies.`
          : 'Pattern drifting — adjust f_x until the trace becomes stationary.'
      }
      hintHighlight={powerOn && live.isStationary}
      items={[
        {
          label: 'Known Freq f_x',
          value: powerOn ? `${live.fxHz.toFixed(0)} Hz` : 'OFF',
          tone: 'amber',
        },
        {
          label: 'CH-Y Input',
          value: live.sourceMode === 'unknown' ? 'Unknown Source' : `Ratio ${live.ratioLabel}`,
          tone: 'sky',
        },
        {
          label: 'Tangencies (n_x : n_y)',
          value: !powerOn ? '—' : live.isStationary ? `${live.nx} : ${live.ny}` : 'Drifting...',
          tone: live.isStationary ? 'emerald' : 'slate',
        },
        {
          label: 'Vertical Scale y_max',
          value: `${live.yMaxDiv.toFixed(1)} div`,
          tone: 'slate',
        },
        {
          label: '1:1 y-Intercept y₀',
          value:
            powerOn && isOneToOne && live.yInterceptDiv !== null
              ? `${live.yInterceptDiv.toFixed(2)} div`
              : isOneToOne
              ? '—'
              : 'Tune 1:1',
          tone: isOneToOne ? 'emerald' : 'slate',
        },
        {
          label: 'Phase Dial',
          value: `${phaseDialDeg}°`,
          tone: 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Lissajous Figures Oscilloscope (X–Y Mode)"
      testIdPrefix="lf"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 508 296' : '0 0 800 306'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Dual function generators connected to an oscilloscope in X-Y mode displaying Lissajous figures"
      >
        {/* Background */}
        <rect
          x="0"
          y="0"
          width={isPhone ? 508 : 800}
          height={isPhone ? 296 : 306}
          fill="#0b1220"
        />

        {/* 1. Function Generator X (Known Frequency f_x) */}
        <HighlightGroup partKey="genX">
          <rect
            x="14"
            y="30"
            width="136"
            height="104"
            rx="8"
            fill="#111827"
            stroke={powerOn ? '#f59e0b' : '#475569'}
            strokeWidth="1.6"
          />
          <circle cx="29" cy="48" r="4.2" fill={powerOn ? '#22c55e' : '#ef4444'} />
          <text x="40" y="52" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
            Gen X (Known)
          </text>
          <rect x="24" y="62" width="116" height="32" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="82"
            y="83"
            textAnchor="middle"
            fill={powerOn ? '#fbbf24' : '#f87171'}
            fontSize="14"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${live.fxHz.toFixed(0)} Hz` : 'POWER OFF'}
          </text>
          <text x="82" y="114" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            Sine · CH-X Input
          </text>
          {/* Coax cable to CRO X-input */}
          <circle cx="150" cy="96" r="4" fill="#fbbf24" />
          <path d="M 154 96 L 176 96" fill="none" stroke="#f59e0b" strokeWidth="2.4" />
        </HighlightGroup>

        {/* 2. Channel Y Source / Second Function Generator */}
        <HighlightGroup partKey="genY">
          <rect
            x="14"
            y="162"
            width="136"
            height="106"
            rx="8"
            fill="#111827"
            stroke={powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <circle cx="29" cy="180" r="4.2" fill={powerOn ? '#22c55e' : '#ef4444'} />
          <text x="40" y="184" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
            {live.sourceMode === 'unknown' ? 'Unknown Src Y' : 'Gen Y (Ratio)'}
          </text>
          <rect x="24" y="194" width="116" height="32" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="82"
            y="215"
            textAnchor="middle"
            fill={!powerOn ? '#f87171' : '#38bdf8'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn
              ? 'POWER OFF'
              : live.sourceMode === 'unknown'
              ? 'f_y = ? Hz'
              : `${live.ratioLabel} Sync`}
          </text>
          <text x="82" y="248" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
            {live.sourceMode === 'unknown' ? 'Sealed CH-Y Osc.' : 'Calibrated CH-Y'}
          </text>
          {/* Coax cable to CRO Y-input */}
          <circle cx="150" cy="212" r="4" fill="#38bdf8" />
          <path d="M 154 212 L 176 212" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
        </HighlightGroup>

        {/* 3. Cathode Ray Oscilloscope (CRO) in X-Y Mode */}
        <HighlightGroup partKey="oscilloscope">
          <rect
            x="176"
            y="20"
            width="320"
            height="258"
            rx="12"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.8"
          />
          {/* CRO Top Header */}
          <text x="198" y="38" fill="#cbd5e1" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            OSCILLOSCOPE · X–Y MODE
          </text>
          <circle cx="476" cy="34" r="4.5" fill={powerOn ? '#22c55e' : '#ef4444'} />

          {/* CRT Screen Glass */}
          <rect
            x={screenX}
            y={screenY}
            width={screenSize}
            height={screenSize}
            rx="8"
            fill={powerOn ? '#031510' : '#020617'}
            stroke={powerOn ? '#10b981' : '#334155'}
            strokeOpacity={powerOn ? 0.55 : 0.8}
            strokeWidth="1.8"
          />

          {/* 10x10 Graticule grid (-5..+5 div) */}
          {Array.from({ length: 9 }, (_, i) => {
            const offset = (i + 1) * divPx;
            const isCenter = i === 4;
            return (
              <g key={i}>
                <line
                  x1={screenX + offset}
                  y1={screenY}
                  x2={screenX + offset}
                  y2={screenY + screenSize}
                  stroke={isCenter ? '#1f4d3f' : '#0f2d25'}
                  strokeWidth={isCenter ? 1.4 : 0.9}
                />
                <line
                  x1={screenX}
                  y1={screenY + offset}
                  x2={screenX + screenSize}
                  y2={screenY + offset}
                  stroke={isCenter ? '#1f4d3f' : '#0f2d25'}
                  strokeWidth={isCenter ? 1.4 : 0.9}
                />
              </g>
            );
          })}

          {/* Axis ticks along central crosshairs */}
          <text x={screenX + screenSize - 10} y={cy - 5} textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="monospace">
            +X
          </text>
          <text x={cx + 5} y={screenY + 13} fill="#475569" fontSize="9.5" fontFamily="monospace">
            +Y
          </text>

          {/* Powered-OFF CRT message */}
          {!powerOn ? (
            <g>
              <text
                x={cx}
                y={cy - 6}
                textAnchor="middle"
                fill="#f87171"
                fontSize="14"
                fontFamily="monospace"
                fontWeight="700"
              >
                CRO POWER OFF
              </text>
              <text
                x={cx}
                y={cy + 14}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10.5"
                fontFamily="monospace"
              >
                Switch ON power to view trace
              </text>
            </g>
          ) : (
            <g>
              {/* Soft phosphor halo stroke (lightweight, zero SVG blur filter lag) */}
              <path
                ref={traceGlowRef}
                d=""
                fill="none"
                stroke={live.isStationary ? '#34d399' : '#fbbf24'}
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.22"
              />
              {/* Main crisp CRT beam path */}
              <path
                ref={tracePathRef}
                d=""
                fill="none"
                stroke={live.isStationary ? '#34d399' : '#fbbf24'}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Luminous moving electron beam spot */}
              <circle ref={beamDotRef} cx={cx} cy={cy} r="3.4" fill="#ecfdf5" />
            </g>
          )}

          {/* CRO Side Bezel Status Strip (x = 416..488) */}
          <rect x="416" y="48" width="70" height="208" rx="6" fill="#0b1220" stroke="#1e293b" strokeWidth="1.2" />
          <text x="451" y="68" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            MODE
          </text>
          <rect x="424" y="75" width="54" height="20" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
          <text x="451" y="89" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            X – Y
          </text>

          <text x="451" y="116" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            TOP n_x
          </text>
          <text x="451" y="135" textAnchor="middle" fill="#fbbf24" fontSize="16" fontFamily="monospace" fontWeight="700">
            {powerOn && live.isStationary ? live.nx : '—'}
          </text>

          <text x="451" y="160" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            SIDE n_y
          </text>
          <text x="451" y="179" textAnchor="middle" fill="#38bdf8" fontSize="16" fontFamily="monospace" fontWeight="700">
            {powerOn && live.isStationary ? live.ny : '—'}
          </text>

          <text x="451" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            y_max
          </text>
          <text x="451" y="222" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {live.yMaxDiv.toFixed(1)} div
          </text>

          <text x="451" y="246" textAnchor="middle" fill={live.isStationary && powerOn ? '#34d399' : '#94a3b8'} fontSize="9.5" fontFamily="monospace" fontWeight="700">
            {!powerOn ? 'OFF' : live.isStationary ? 'LOCKED' : 'DRIFT'}
          </text>
        </HighlightGroup>

        {/* 4. Horizontal & Vertical Tangent Lines + Tangency Markers */}
        {powerOn && live.isStationary && (
          <HighlightGroup partKey="tangencyLines">
            {/* Top horizontal tangent line (counts n_x) */}
            <line
              x1={cx - radiusX - 8}
              y1={cy - radiusY}
              x2={cx + radiusX + 8}
              y2={cy - radiusY}
              stroke="#fbbf24"
              strokeWidth="1.2"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            {tangencies.horizontalTop.map((pt, i) => (
              <circle
                key={`ht-${i}`}
                cx={cx + pt.x * radiusX}
                cy={cy - radiusY}
                r="3.8"
                fill="#fbbf24"
                stroke="#0f172a"
                strokeWidth="1"
              />
            ))}

            {/* Right vertical tangent line (counts n_y) */}
            <line
              x1={cx + radiusX}
              y1={cy - radiusY - 8}
              x2={cx + radiusX}
              y2={cy + radiusY + 8}
              stroke="#38bdf8"
              strokeWidth="1.2"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            {tangencies.verticalRight.map((pt, i) => (
              <circle
                key={`vr-${i}`}
                cx={cx + radiusX}
                cy={cy - pt.y * radiusY}
                r="3.8"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="1"
              />
            ))}
          </HighlightGroup>
        )}

        {/* 5. 1:1 Ellipse Phase Calipers (y_intercept and y_max) */}
        {powerOn && isOneToOne && live.yInterceptDiv !== null && (
          <HighlightGroup partKey="phaseControl">
            {/* Vertical y_intercept segment on central y-axis */}
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy - y0Px}
              stroke="#f43f5e"
              strokeWidth="2.8"
            />
            <circle cx={cx} cy={cy - y0Px} r="4.2" fill="#f43f5e" stroke="#0f172a" strokeWidth="1" />
            <text
              x={cx + 7}
              y={cy - y0Px + 4}
              fill="#fda4af"
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              y₀={live.yInterceptDiv.toFixed(2)}
            </text>
          </HighlightGroup>
        )}

        {/* Desktop-only integrated Oscilloscope Observation Readout Panel */}
        {!isPhone && (
          <g>
            <rect
              x="518"
              y="20"
              width="266"
              height="258"
              rx="12"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <text
              x="651"
              y="44"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              OSCILLOSCOPE X–Y READOUT
            </text>

            {/* Primary Status Box */}
            <rect
              x="538"
              y="58"
              width="226"
              height="56"
              rx="8"
              fill="#020617"
              stroke={!powerOn ? '#ef4444' : live.isStationary ? '#34d399' : '#f59e0b'}
              strokeWidth="2"
            />
            <text
              x="651"
              y="84"
              textAnchor="middle"
              fill={!powerOn ? '#f87171' : live.isStationary ? '#34d399' : '#fbbf24'}
              fontSize="16"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!powerOn
                ? 'POWER OFF'
                : live.isStationary
                ? `STATIONARY ${live.ratioLabel}`
                : 'PATTERN DRIFTING'}
            </text>
            <text
              x="651"
              y="104"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.5"
              fontFamily="monospace"
            >
              {!powerOn
                ? 'Switch ON CRO & Generators'
                : live.isStationary
                ? live.figureShape
                : 'Tune f_x until trace stops'}
            </text>

            {/* Clean two-column readout rows */}
            <g fontFamily="monospace" fontSize="12">
              <text x="538" y="142" fill="#94a3b8">Known f_x:</text>
              <text x="764" y="142" textAnchor="end" fill="#fbbf24" fontWeight="700">
                {powerOn ? `${live.fxHz.toFixed(0)} Hz` : 'OFF'}
              </text>

              <text x="538" y="168" fill="#94a3b8">CH-Y Input:</text>
              <text x="764" y="168" textAnchor="end" fill="#38bdf8" fontWeight="700">
                {live.sourceMode === 'unknown' ? 'Unknown (?)' : `Ratio ${live.ratioLabel}`}
              </text>

              <text x="538" y="194" fill="#94a3b8">Tangencies:</text>
              <text x="764" y="194" textAnchor="end" fill="#e2e8f0" fontWeight="700">
                {powerOn && live.isStationary ? `n_x=${live.nx}, n_y=${live.ny}` : '—'}
              </text>

              <text x="538" y="220" fill="#94a3b8">y_max Scale:</text>
              <text x="764" y="220" textAnchor="end" fill="#e2e8f0">
                {live.yMaxDiv.toFixed(1)} div
              </text>

              <text x="538" y="246" fill="#94a3b8">1:1 y₀:</text>
              <text
                x="764"
                y="246"
                textAnchor="end"
                fill={powerOn && isOneToOne ? '#fda4af' : '#64748b'}
                fontWeight="700"
              >
                {powerOn && isOneToOne && live.yInterceptDiv !== null
                  ? `${live.yInterceptDiv.toFixed(2)} div`
                  : 'Tune 1:1 ellipse'}
              </text>
            </g>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
