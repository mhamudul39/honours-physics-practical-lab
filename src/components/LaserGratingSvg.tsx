import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import { LASER_SOURCES, LaserLiveState } from '../utils/laserGrating';

interface LaserGratingSvgProps {
  live: LaserLiveState;
}

export const LaserGratingSvg: React.FC<LaserGratingSvgProps> = ({ live }) => {
  const spec = LASER_SOURCES[live.setup.laserId];
  const beamColor = spec.beamHex;

  // Geometry coordinates inside 520x270 viewBox
  const laserX = 24;
  const gratingX = 180;
  const screenX = 434;
  const axisY = 142;
  const maxHalfPx = 92; // vertical half-span of screen from axisY

  // Map yCm -> screen vertical pixel offset (clamped cleanly inside screen height)
  const maxSpotY = live.spots.length > 0 ? Math.max(...live.spots.map((s) => s.yCm), 35) : 60;
  const scaleMaxCm = Math.max(maxSpotY * 1.12, live.cursorYCm * 1.05, 30);
  const yCmToScreenY = (yCm: number) =>
    axisY - Math.min(maxHalfPx - 6, (yCm / scaleMaxCm) * (maxHalfPx - 8));
  const negYCmToScreenY = (yCm: number) =>
    axisY + Math.min(maxHalfPx - 6, (yCm / scaleMaxCm) * (maxHalfPx - 8));

  const cursorScreenY = yCmToScreenY(live.cursorYCm);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Main Labelled Apparatus Diagram */}
      <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 flex items-center justify-center">
        <svg
          viewBox="0 0 520 272"
          className="w-full h-auto max-h-[340px] select-none"
          role="img"
          aria-label="Laser wavelength diffraction grating optical bench diagram"
        >
          {/* Top Status Header */}
          <text
            x="260"
            y="18"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="9.3"
            fontFamily="monospace"
            fontWeight="700"
            letterSpacing="0.35"
          >
            LASER DIFFRACTION · N = {live.setup.linesPerMm} lines/mm · L ={' '}
            {live.setup.screenDistanceCm.toFixed(1)} cm · {live.powerOn ? 'LASER ON' : 'LASER OFF'}
          </text>

          {/* Optical Bench Rail */}
          <rect
            x="20"
            y="246"
            width="480"
            height="8"
            rx="3"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.2"
          />

          {/* Distance L dimension bracket between Grating and Screen */}
          <g>
            <line x1={gratingX} y1="238" x2={screenX} y2="238" stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={gratingX} y1="233" x2={gratingX} y2="243" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1={screenX} y1="233" x2={screenX} y2="243" stroke="#94a3b8" strokeWidth="1.2" />
            <text
              x={(gratingX + screenX) / 2}
              y="233"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              L = {live.setup.screenDistanceCm.toFixed(1)} cm
            </text>
          </g>

          {/* Central Optical Axis (dashed) */}
          <line
            x1={laserX + 74}
            y1={axisY}
            x2={screenX}
            y2={axisY}
            stroke="#334155"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Laser Beams when Power ON */}
          {live.powerOn && (
            <g>
              {/* Incident collimated laser beam */}
              <line
                x1={laserX + 74}
                y1={axisY}
                x2={gratingX}
                y2={axisY}
                stroke={beamColor}
                strokeWidth="3.5"
                opacity="0.95"
              />
              {/* Zero-order central transmitted ray */}
              <line
                x1={gratingX}
                y1={axisY}
                x2={screenX}
                y2={axisY}
                stroke={beamColor}
                strokeWidth="2.6"
                opacity="0.88"
              />
              {/* Higher-order diffracted rays (+m and -m) */}
              {live.spots.map((spot) => {
                const posY = yCmToScreenY(spot.yCm);
                const negY = negYCmToScreenY(spot.yCm);
                const isSelected = live.alignedOrder === spot.order;
                return (
                  <g key={`ray-${spot.order}`}>
                    <line
                      x1={gratingX}
                      y1={axisY}
                      x2={screenX}
                      y2={posY}
                      stroke={beamColor}
                      strokeWidth={isSelected ? '2.4' : '1.3'}
                      strokeOpacity={isSelected ? 0.95 : 0.45}
                    />
                    <line
                      x1={gratingX}
                      y1={axisY}
                      x2={screenX}
                      y2={negY}
                      stroke={beamColor}
                      strokeWidth="1.1"
                      strokeOpacity="0.28"
                    />
                  </g>
                );
              })}

              {/* Angle arc theta for active cursor */}
              {live.cursorYCm > 1 && (
                <g>
                  <line
                    x1={gratingX}
                    y1={axisY}
                    x2={screenX}
                    y2={cursorScreenY}
                    stroke="#38bdf8"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                    opacity="0.85"
                  />
                  <text
                    x={gratingX + 44}
                    y={axisY - 12}
                    fill="#7dd3fc"
                    fontSize="9.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    θ = {live.angleDeg?.toFixed(1)}°
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Laser Source Unit */}
          <HighlightGroup partKey="laser">
            <rect
              x={laserX}
              y={axisY - 16}
              width="74"
              height="32"
              rx="6"
              fill="#1e293b"
              stroke={live.powerOn ? beamColor : '#475569'}
              strokeWidth="1.8"
            />
            <rect x={laserX + 70} y={axisY - 6} width="7" height="12" rx="1.5" fill="#64748b" />
            <circle
              cx={laserX + 16}
              cy={axisY}
              r="4.5"
              fill={live.powerOn ? beamColor : '#334155'}
            />
            <rect x={laserX + 31} y={axisY + 16} width="12" height="88" fill="#334155" />
            <text
              x={laserX + 37}
              y={axisY - 24}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Laser Source
            </text>
            <text
              x={laserX + 37}
              y={axisY + 4}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="8.5"
              fontFamily="monospace"
              dx="8"
            >
              {live.powerOn ? 'ON' : 'OFF'}
            </text>
          </HighlightGroup>

          {/* Plane Transmission Diffraction Grating */}
          <HighlightGroup partKey="grating">
            <rect
              x={gratingX - 6}
              y={axisY - 46}
              width="12"
              height="92"
              rx="3"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />
            {/* Fine ruled grating lines */}
            {[-34, -26, -18, -10, -2, 6, 14, 22, 30].map((dy) => (
              <line
                key={dy}
                x1={gratingX - 3}
                y1={axisY + dy}
                x2={gratingX + 3}
                y2={axisY + dy}
                stroke="#7dd3fc"
                strokeWidth="0.9"
                opacity="0.7"
              />
            ))}
            <rect x={gratingX - 5} y={axisY + 46} width="10" height="58" fill="#334155" />
            <text
              x={gratingX}
              y={axisY - 56}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Grating
            </text>
            <text
              x={gratingX}
              y={axisY - 68}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="8.5"
              fontFamily="monospace"
            >
              {live.setup.linesPerMm}/mm
            </text>
          </HighlightGroup>

          {/* Observation Screen */}
          <HighlightGroup partKey="screen">
            <rect
              x={screenX}
              y={axisY - maxHalfPx}
              width="16"
              height={maxHalfPx * 2}
              rx="3"
              fill="#111827"
              stroke="#64748b"
              strokeWidth="1.8"
            />
            <rect x={screenX + 3} y={axisY + maxHalfPx} width="10" height="12" fill="#334155" />
            <text
              x={screenX + 8}
              y={axisY - maxHalfPx - 10}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              Screen
            </text>

            {/* Bright Diffraction Spots on Screen when Power ON */}
            {live.powerOn && (
              <g>
                {/* m = 0 Central Maximum */}
                <circle cx={screenX + 8} cy={axisY} r="5.5" fill={beamColor} />
                <circle cx={screenX + 8} cy={axisY} r="2.2" fill="#ffffff" />
                <text
                  x={screenX + 24}
                  y={axisY + 3}
                  fill="#94a3b8"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  m=0
                </text>

                {/* Higher order spots (+m labelled, -m symmetric) */}
                {live.spots.map((spot) => {
                  const posY = yCmToScreenY(spot.yCm);
                  const negY = negYCmToScreenY(spot.yCm);
                  const isSelected = live.alignedOrder === spot.order;
                  return (
                    <g key={`spot-${spot.order}`}>
                      <circle
                        cx={screenX + 8}
                        cy={posY}
                        r={isSelected ? '5.2' : '4'}
                        fill={beamColor}
                        fillOpacity={spot.intensity}
                      />
                      <circle cx={screenX + 8} cy={posY} r="1.5" fill="#ffffff" />
                      <text
                        x={screenX + 24}
                        y={posY + 3}
                        fill={isSelected ? '#fde68a' : '#cbd5e1'}
                        fontSize="8.5"
                        fontFamily="monospace"
                        fontWeight={isSelected ? '700' : '400'}
                      >
                        +{spot.order}
                      </text>
                      <circle
                        cx={screenX + 8}
                        cy={negY}
                        r="3.4"
                        fill={beamColor}
                        fillOpacity={spot.intensity * 0.75}
                      />
                      <text
                        x={screenX + 24}
                        y={negY + 3}
                        fill="#64748b"
                        fontSize="8"
                        fontFamily="monospace"
                      >
                        −{spot.order}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </HighlightGroup>

          {/* Movable Screen Cursor */}
          <HighlightGroup partKey="cursor">
            <polygon
              points={`${screenX - 10},${cursorScreenY} ${screenX - 1},${cursorScreenY - 4} ${screenX - 1},${cursorScreenY + 4}`}
              fill={live.alignedOrder !== null ? '#34d399' : '#fbbf24'}
            />
            {live.powerOn && live.cursorYCm > 0.5 && (
              <text
                x={screenX - 14}
                y={cursorScreenY + 3}
                textAnchor="end"
                fill={live.alignedOrder !== null ? '#6ee7b7' : '#fde68a'}
                fontSize="8.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                y={live.cursorYCm.toFixed(2)}cm
              </text>
            )}
          </HighlightGroup>
        </svg>
      </div>

      {/* Live Instrument Readout Panel (below diagram on phone, right side on desktop) */}
      <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0d1424] p-4 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Optical Bench Live Readout
          </div>
          <div
            className={`px-3 py-2 rounded-lg border text-center font-mono text-xs font-bold tracking-wide ${
              !live.powerOn
                ? 'border-slate-700 bg-slate-900/80 text-slate-400'
                : live.alignedOrder !== null
                  ? 'border-emerald-500/60 bg-emerald-950/50 text-emerald-300'
                  : 'border-amber-500/50 bg-amber-950/35 text-amber-300'
            }`}
            data-testid="lg-status-badge"
          >
            {!live.powerOn
              ? 'LASER POWER OFF'
              : live.alignedOrder !== null
                ? `LOCKED ON SPOT m = ${live.alignedOrder}`
                : 'LASER ON · ALIGN CURSOR ON SPOT'}
          </div>

          <div className="space-y-1.5 pt-1 font-mono text-xs sm:text-sm tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Spot Distance y</span>
              <span className="text-amber-300 font-semibold" data-testid="lg-readout-y">
                {live.powerOn ? `${live.cursorYCm.toFixed(2)} cm` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">tan(θ) = y / L</span>
              <span className="text-slate-200 font-semibold" data-testid="lg-readout-tan">
                {live.tanTheta !== null ? live.tanTheta.toFixed(5) : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Angle θ</span>
              <span className="text-sky-300 font-semibold" data-testid="lg-readout-theta">
                {live.angleDeg !== null ? `${live.angleDeg.toFixed(2)}°` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">sin(θ)</span>
              <span className="text-emerald-300 font-bold" data-testid="lg-readout-sin">
                {live.sinTheta !== null ? live.sinTheta.toFixed(5) : '—'}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-2.5 space-y-1 font-mono text-xs tabular-nums">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Grating Spacing d</span>
            <span className="text-slate-200">{live.gratingSpacingNm.toFixed(1)} nm</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Visible Orders</span>
            <span className="text-sky-300">
              {live.powerOn ? `m = 1 … ${live.maxVisibleOrder}` : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
