import React from 'react';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { MobileReadoutPanel } from './MobileReadoutPanel';
import { HighlightGroup } from './ExperimentShell';
import { useIsPhone } from '../utils/useIsPhone';
import {
  DOPPLER_TRACK_TIMING_DIST_M,
  DopplerDirection,
  DopplerLiveMeasurement,
} from '../utils/dopplerUltrasonic';

interface DopplerApparatusSvgProps {
  powerOn: boolean;
  direction: DopplerDirection;
  cartProgress: number; // 0 = left end (10 cm), 1 = right near receiver (105 cm)
  isRunning: boolean;
  runCompleted: boolean;
  live: DopplerLiveMeasurement;
}

export const DopplerApparatusSvg: React.FC<DopplerApparatusSvgProps> = ({
  powerOn,
  direction,
  cartProgress,
  isRunning,
  runCompleted,
  live,
}) => {
  const isPhone = useIsPhone();

  // Track geometry inside left 506px main scene
  const trackLeft = 30;
  const trackRight = 468;
  const trackY = 194;
  const zoneStartX = 66; // 10 cm mark
  const zoneEndX = 366; // 110 cm mark (300 px = 1.00 m)
  const receiverX = 434; // Stationary receiver mounted near right end

  const clampedProgress = Math.max(0, Math.min(1, cartProgress));
  const cartX = zoneStartX + clampedProgress * (zoneEndX - zoneStartX - 36);
  const emitterX = cartX + 34;
  const emitterY = trackY - 30;

  // Wavefront arc spacing visually reflects Doppler compression (approaching) vs stretching (receding)
  const activeShift = powerOn && (isRunning || runCompleted) && live.cartSpeedMs > 0;
  const speedVisualFactor = Math.min(0.45, (live.cartSpeedMs / 3.0) * 0.42);
  const waveSpacing = !activeShift
    ? 22
    : direction === 'approaching'
    ? Math.max(12, 22 * (1 - speedVisualFactor))
    : 22 * (1 + speedVisualFactor * 1.15);

  const waveSpan = Math.max(24, receiverX - 18 - emitterX);
  const waveCount = Math.min(14, Math.max(2, Math.floor(waveSpan / waveSpacing)));
  const waveColor = !powerOn
    ? '#475569'
    : !activeShift
    ? '#fbbf24'
    : direction === 'approaching'
    ? '#34d399'
    : '#38bdf8';

  const statusText = !powerOn
    ? 'POWER OFF'
    : isRunning
    ? direction === 'approaching'
      ? 'APPROACHING...'
      : 'RECEDING...'
    : runCompleted
    ? 'RUN LOCKED'
    : 'STATIONARY (f₀)';

  const statusTone: 'rose' | 'emerald' | 'sky' | 'amber' = !powerOn
    ? 'rose'
    : isRunning
    ? 'amber'
    : runCompleted
    ? direction === 'approaching'
      ? 'emerald'
      : 'sky'
    : 'amber';

  const mobilePanel = (
    <MobileReadoutPanel
      title="ULTRASONIC DOPPLER COUNTER & TIMER"
      status={{ text: statusText, tone: statusTone }}
      note={
        !powerOn
          ? 'Switch ON transmitter & frequency counter power first.'
          : isRunning
          ? `Cart moving (${direction}) across 1.00 m timing zone...`
          : runCompleted
          ? `Measured f' = ${live.observedFreqHz.toFixed(1)} Hz (Δf = ${live.deltaFreqHz >= 0 ? '+' : ''}${live.deltaFreqHz.toFixed(1)} Hz). Ready to record.`
          : 'Choose direction & cart speed v_s > 0, then click Run Cart Measurement.'
      }
      hintHighlight={powerOn && runCompleted}
      items={[
        {
          label: "Observed Freq f'",
          value: powerOn ? `${live.observedFreqHz.toFixed(1)} Hz` : 'OFF',
          tone: !powerOn ? 'rose' : activeShift ? (direction === 'approaching' ? 'emerald' : 'sky') : 'amber',
        },
        {
          label: 'Doppler Shift Δf',
          value: powerOn
            ? `${live.deltaFreqHz >= 0 ? '+' : ''}${live.deltaFreqHz.toFixed(1)} Hz`
            : '—',
          tone: activeShift ? (direction === 'approaching' ? 'emerald' : 'sky') : 'slate',
        },
        {
          label: 'Source Freq f₀',
          value: `${live.f0Hz.toFixed(0)} Hz`,
          tone: 'amber',
        },
        {
          label: 'Cart Speed v_s',
          value: `${live.cartSpeedMs.toFixed(2)} m/s (${direction === 'approaching' ? 'App' : 'Rec'})`,
          tone: 'slate',
        },
        {
          label: '1.00 m Travel Time t',
          value: powerOn && live.travelTimeSec !== null ? `${live.travelTimeSec.toFixed(3)} s` : '—',
          tone: 'slate',
        },
        {
          label: "Period 1/f'",
          value: powerOn ? `${live.invFreqUs.toFixed(3)} µs` : '—',
          tone: 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Ultrasonic Doppler Effect Track Apparatus"
      testIdPrefix="du"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 288'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Motorized cart with 40 kHz ultrasonic transmitter on a graduated track facing a stationary ultrasonic receiver and digital frequency counter"
      >
        {/* Background */}
        <rect
          x="0"
          y="0"
          width={isPhone ? 510 : 800}
          height={isPhone ? 278 : 288}
          fill="#0b1220"
        />

        {/* Top Digital Frequency Counter & Photogate Stopwatch Mini-Readouts inside main scene */}
        <HighlightGroup partKey="frequencyCounter">
          <rect
            x="24"
            y="16"
            width="244"
            height="72"
            rx="8"
            fill="#111827"
            stroke={powerOn ? waveColor : '#334155'}
            strokeWidth="1.6"
          />
          <circle cx="40" cy="34" r="4.2" fill={powerOn ? '#22c55e' : '#ef4444'} />
          <text x="51" y="38" fill="#cbd5e1" fontSize="11" fontFamily="monospace" fontWeight="700">
            DIGITAL FREQUENCY COUNTER
          </text>
          <rect x="34" y="46" width="224" height="34" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="146"
            y="69"
            textAnchor="middle"
            fill={powerOn ? waveColor : '#f87171'}
            fontSize="16"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn ? `${live.observedFreqHz.toFixed(1)} Hz` : 'POWER OFF'}
          </text>
        </HighlightGroup>

        <HighlightGroup partKey="stopwatchTimer">
          <rect
            x="284"
            y="16"
            width="202"
            height="72"
            rx="8"
            fill="#111827"
            stroke="#334155"
            strokeWidth="1.6"
          />
          <text x="385" y="36" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace" fontWeight="700">
            PHOTOGATE TIMER (1.00 m)
          </text>
          <rect x="296" y="46" width="178" height="34" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <text
            x="385"
            y="68"
            textAnchor="middle"
            fill={powerOn && live.travelTimeSec !== null ? '#fbbf24' : '#64748b'}
            fontSize="14.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn && live.travelTimeSec !== null
              ? `t = ${live.travelTimeSec.toFixed(3)} s`
              : 't = — s'}
          </text>
        </HighlightGroup>

        {/* Ultrasonic Wavefront Arcs radiating from Moving Transmitter toward Stationary Receiver */}
        {powerOn && (
          <g aria-hidden="true">
            {Array.from({ length: waveCount }, (_, idx) => {
              const r = 14 + idx * waveSpacing;
              if (emitterX + r > receiverX - 6) return null;
              const spread = Math.min(34, 12 + idx * 2.4);
              const opacity = Math.max(0.22, 0.9 - idx * 0.055);
              return (
                <path
                  key={idx}
                  d={`M ${(emitterX + r * 0.88).toFixed(1)} ${(emitterY - spread).toFixed(1)} Q ${(
                    emitterX +
                    r +
                    8
                  ).toFixed(1)} ${emitterY.toFixed(1)} ${(emitterX + r * 0.88).toFixed(1)} ${(
                    emitterY + spread
                  ).toFixed(1)}`}
                  fill="none"
                  stroke={waveColor}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  opacity={opacity.toFixed(2)}
                />
              );
            })}
            {/* Wavefront regime annotation (fixed center inside 0..510 scene so it never clips) */}
            <text
              x="255"
              y="111"
              textAnchor="middle"
              fill={waveColor}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!activeShift
                ? `Rest Waves λ₀ (f₀ = ${live.f0Hz.toFixed(0)} Hz)`
                : direction === 'approaching'
                ? 'Compressed Wavefronts (λ\' < λ₀, f\' > f₀)'
                : 'Stretched Wavefronts (λ\' > λ₀, f\' < f₀)'}
            </text>
          </g>
        )}

        {/* Graduated Linear Track & Photogate Timing Zone */}
        <HighlightGroup partKey="trackScale">
          {/* Track bench feet */}
          <rect x="44" y={trackY + 26} width="18" height="22" rx="3" fill="#334155" />
          <rect x="434" y={trackY + 26} width="18" height="22" rx="3" fill="#334155" />
          {/* Main aluminium track rail */}
          <rect
            x={trackLeft}
            y={trackY}
            width={trackRight - trackLeft}
            height="28"
            rx="4"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.5"
          />
          {/* 1.00 m calibrated timing zone highlight */}
          <rect
            x={zoneStartX}
            y={trackY + 2}
            width={zoneEndX - zoneStartX}
            height="6"
            rx="2"
            fill="#f59e0b"
            opacity="0.4"
          />
          {/* Scale ticks every 10 cm (0..120 cm) */}
          {Array.from({ length: 13 }, (_, i) => {
            const cm = i * 10;
            const tx = 36 + i * 30;
            const isGate = cm === 10 || cm === 110;
            return (
              <g key={cm}>
                <line
                  x1={tx}
                  y1={trackY + 12}
                  x2={tx}
                  y2={trackY + (isGate ? 28 : 22)}
                  stroke={isGate ? '#fbbf24' : '#64748b'}
                  strokeWidth={isGate ? 1.8 : 1}
                />
                {(cm % 20 === 0 || isGate) && (
                  <text
                    x={tx}
                    y={trackY + 42}
                    textAnchor="middle"
                    fill={isGate ? '#fbbf24' : '#94a3b8'}
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {cm}
                  </text>
                )}
              </g>
            );
          })}
          <text x="249" y={trackY + 60} textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            Graduated Track (cm) · Photogate Zone d = {DOPPLER_TRACK_TIMING_DIST_M.toFixed(2)} m
          </text>
        </HighlightGroup>

        {/* Moving Motorized Cart + 40 kHz Ultrasonic Transmitter */}
        <HighlightGroup partKey="transmitterCart">
          {/* Cart body */}
          <rect
            x={cartX - 30}
            y={trackY - 22}
            width="64"
            height="18"
            rx="4"
            fill="#1f2937"
            stroke={powerOn ? '#f59e0b' : '#64748b'}
            strokeWidth="1.6"
          />
          {/* Wheels */}
          <circle cx={cartX - 16} cy={trackY - 3} r="6.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />
          <circle cx={cartX + 18} cy={trackY - 3} r="6.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.8" />
          {/* Ultrasonic Transmitter housing & horn */}
          <rect
            x={cartX - 8}
            y={trackY - 46}
            width="32"
            height="24"
            rx="4"
            fill="#0f172a"
            stroke={powerOn ? '#fbbf24' : '#475569'}
            strokeWidth="1.6"
          />
          <polygon
            points={`${cartX + 24},${trackY - 43} ${emitterX},${trackY - 48} ${emitterX},${trackY - 20} ${cartX + 24},${trackY - 25}`}
            fill={powerOn ? '#f59e0b' : '#475569'}
          />
          <text
            x={cartX + 8}
            y={trackY - 31}
            textAnchor="middle"
            fill="#fef3c7"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Tx
          </text>
          {/* Velocity vector arrow above cart */}
          {live.cartSpeedMs > 0 && (
            <g>
              {direction === 'approaching' ? (
                <>
                  <line
                    x1={cartX - 18}
                    y1={trackY - 58}
                    x2={cartX + 28}
                    y2={trackY - 58}
                    stroke="#34d399"
                    strokeWidth="2.2"
                  />
                  <polygon
                    points={`${cartX + 34},${trackY - 58} ${cartX + 25},${trackY - 63} ${cartX + 25},${trackY - 53}`}
                    fill="#34d399"
                  />
                </>
              ) : (
                <>
                  <line
                    x1={cartX - 12}
                    y1={trackY - 58}
                    x2={cartX + 32}
                    y2={trackY - 58}
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                  />
                  <polygon
                    points={`${cartX - 18},${trackY - 58} ${cartX - 9},${trackY - 63} ${cartX - 9},${trackY - 53}`}
                    fill="#38bdf8"
                  />
                </>
              )}
              <text
                x={cartX + 8}
                y={trackY - 66}
                textAnchor="middle"
                fill={direction === 'approaching' ? '#6ee7b7' : '#7dd3fc'}
                fontSize="10.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                v_s={live.cartSpeedMs.toFixed(2)} m/s
              </text>
            </g>
          )}
        </HighlightGroup>

        {/* Stationary Ultrasonic Receiver at right end of track */}
        <HighlightGroup partKey="receiver">
          {/* Receiver mount pillar */}
          <rect x={receiverX + 10} y={trackY - 22} width="12" height="22" fill="#475569" />
          {/* Receiver horn facing left */}
          <polygon
            points={`${receiverX},${trackY - 48} ${receiverX + 12},${trackY - 43} ${receiverX + 12},${trackY - 25} ${receiverX},${trackY - 20}`}
            fill={powerOn ? '#38bdf8' : '#475569'}
          />
          <rect
            x={receiverX + 12}
            y={trackY - 46}
            width="32"
            height="24"
            rx="4"
            fill="#0f172a"
            stroke={powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text
            x={receiverX + 28}
            y={trackY - 31}
            textAnchor="middle"
            fill="#bae6fd"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            Rx
          </text>
          <text
            x={receiverX + 22}
            y={trackY - 55}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10"
            fontFamily="monospace"
          >
            Fixed Rx
          </text>
          {/* Signal coax cable from Rx up to Digital Frequency Counter */}
          <path
            d={`M ${receiverX + 44} ${trackY - 34} L 494 ${trackY - 34} L 494 98 L 146 98 L 146 88`}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            opacity="0.65"
          />
        </HighlightGroup>

        {/* Desktop-only integrated Right-Side Digital Counter & Track Status Panel */}
        {!isPhone && (
          <g>
            <rect
              x="520"
              y="16"
              width="264"
              height="252"
              rx="12"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1.6"
            />
            <text
              x="652"
              y="40"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
            >
              ULTRASONIC DOPPLER READOUT
            </text>

            <rect
              x="538"
              y="52"
              width="228"
              height="56"
              rx="8"
              fill="#020617"
              stroke={!powerOn ? '#ef4444' : activeShift ? waveColor : '#f59e0b'}
              strokeWidth="2"
            />
            <text
              x="652"
              y="78"
              textAnchor="middle"
              fill={!powerOn ? '#f87171' : waveColor}
              fontSize="16"
              fontFamily="monospace"
              fontWeight="700"
            >
              {statusText}
            </text>
            <text
              x="652"
              y="98"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10.5"
              fontFamily="monospace"
            >
              {!powerOn
                ? 'Switch ON Transmitter & Counter'
                : activeShift
                ? `Δf = ${live.deltaFreqHz >= 0 ? '+' : ''}${live.deltaFreqHz.toFixed(1)} Hz`
                : 'Click Run Cart Measurement'}
            </text>

            <g fontFamily="monospace" fontSize="12">
              <text x="538" y="134" fill="#94a3b8">Observed f&apos;:</text>
              <text x="766" y="134" textAnchor="end" fill={powerOn ? waveColor : '#64748b'} fontWeight="700">
                {powerOn ? `${live.observedFreqHz.toFixed(1)} Hz` : 'OFF'}
              </text>

              <text x="538" y="160" fill="#94a3b8">Source f₀:</text>
              <text x="766" y="160" textAnchor="end" fill="#fbbf24" fontWeight="700">
                {live.f0Hz.toFixed(0)} Hz
              </text>

              <text x="538" y="186" fill="#94a3b8">Cart Motion:</text>
              <text
                x="766"
                y="186"
                textAnchor="end"
                fill={direction === 'approaching' ? '#34d399' : '#38bdf8'}
                fontWeight="700"
              >
                {direction === 'approaching' ? 'Approaching' : 'Receding'}
              </text>

              <text x="538" y="212" fill="#94a3b8">Cart Speed v_s:</text>
              <text x="766" y="212" textAnchor="end" fill="#e2e8f0" fontWeight="700">
                {live.cartSpeedMs.toFixed(2)} m/s
              </text>

              <text x="538" y="238" fill="#94a3b8">Period 1/f&apos;:</text>
              <text x="766" y="238" textAnchor="end" fill="#e2e8f0">
                {powerOn ? `${live.invFreqUs.toFixed(3)} µs` : '—'}
              </text>
            </g>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
