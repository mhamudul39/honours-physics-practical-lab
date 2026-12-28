import React from 'react';
import { XRAY_CRYSTALS, XrayLiveState } from '../utils/xrayBragg';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface XrayBraggSvgProps {
  live: XrayLiveState;
}

export const XrayBraggSvg: React.FC<XrayBraggSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const crystal = XRAY_CRYSTALS[live.crystalId];

  // Goniometer geometry centered at (236, 122), detector rides on track radius 60 (outer ring r=68)
  const cx = 236;
  const cy = 122;
  const armR = 60;
  const ringR = 68;
  const rad2Theta = (live.twoThetaDeg * Math.PI) / 180;
  // Incident beam comes from left along +x (angle 0 in screen coords); diffracted beam rotates upward by 2*theta
  const detX = cx + armR * Math.cos(rad2Theta);
  const detY = cy - armR * Math.sin(rad2Theta);
  // Arc for 2*theta at radius 28
  const arcR = 28;
  const arcEndX = cx + arcR * Math.cos(rad2Theta);
  const arcEndY = cy - arcR * Math.sin(rad2Theta);
  const largeArc = live.twoThetaDeg > 180 ? 1 : 0;

  // Normalized counter bar height (log-compressed so both low and high peaks are clear)
  const barFrac =
    live.powerOn && live.intensityCps !== null
      ? Math.min(1, Math.max(0.04, Math.log10(Math.max(10, live.intensityCps) / 10) / 2.75))
      : 0;
  const barHeight = Math.round(barFrac * 96);

  const mobilePanel = (
    <MobileReadoutPanel
      title="BRAGG DIFFRACTOMETER READOUT"
      status={{
        text: !live.powerOn
          ? 'HV POWER OFF'
          : !live.validWavelength
            ? 'CHECK λ'
            : live.onBraggPeak
              ? `PEAK · ${live.intensityCps} cps`
              : `BACKGROUND · ${live.intensityCps} cps`,
        tone: !live.powerOn ? 'slate' : !live.validWavelength ? 'rose' : live.onBraggPeak ? 'emerald' : 'amber',
      }}
      note={live.statusText}
      items={[
        { label: 'Detector 2θ / θ', value: `${live.twoThetaDeg.toFixed(2)}° / ${live.thetaDeg.toFixed(2)}°`, tone: 'sky' },
        { label: 'Counter (cps)', value: live.powerOn && live.intensityCps !== null ? `${live.intensityCps} cps` : '—', tone: live.onBraggPeak ? 'emerald' : 'slate' },
        { label: 'Source λ (Å)', value: live.validWavelength ? `${live.wavelengthAngstrom.toFixed(4)} Å` : '—', tone: 'amber' },
        { label: 'Crystal / Order n', value: `${crystal.shortLabel} · n=${live.selectedOrderN}`, tone: 'sky' },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Bragg X-Ray Diffractometer — θ–2θ Goniometer, Crystal Stage & Scintillation Counter"
      testIdPrefix="xrd"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Bragg X-ray diffractometer showing monochromatic X-ray tube and collimator slit, rotating single crystal at glancing angle theta, rotating detector arm at angle 2 theta, scintillation counter ratemeter, and HV tube power supply"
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
          BRAGG XRD · {crystal.shortLabel.toUpperCase()} · λ = {live.validWavelength ? live.wavelengthAngstrom.toFixed(4) : '—'} Å · 2θ = {live.twoThetaDeg.toFixed(2)}° ·{' '}
          {live.powerOn ? 'HV ON' : 'HV OFF'}
        </text>

        {/* Left: X-Ray Tube & Collimator */}
        <HighlightGroup partKey="xraySource">
          <rect
            x="14"
            y="76"
            width="90"
            height="92"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.6"
          />
          <text x="59" y="92" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontFamily="monospace" fontWeight="700">
            X-RAY TUBE
          </text>
          {/* Anode target inside tube */}
          <rect x="25" y="102" width="42" height="38" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <polygon points="48,112 60,122 48,132" fill={live.powerOn ? '#f59e0b' : '#475569'} />
          <line x1="29" y1="122" x2="48" y2="122" stroke={live.powerOn ? '#38bdf8' : '#334155'} strokeWidth="1.8" strokeDasharray="3 2" />
          {/* Lead collimator slit */}
          <rect x="76" y="102" width="16" height="14" rx="1.5" fill="#334155" stroke="#64748b" strokeWidth="1" />
          <rect x="76" y="128" width="16" height="14" rx="1.5" fill="#334155" stroke="#64748b" strokeWidth="1" />
          <text x="59" y="159" textAnchor="middle" fill="#fbbf24" fontSize="7.2" fontFamily="monospace" fontWeight="700">
            λ = {live.validWavelength ? live.wavelengthAngstrom.toFixed(4) : '—'} Å
          </text>
        </HighlightGroup>

        {/* Center: Precision Goniometer Ring */}
        <circle cx={cx} cy={cy} r={ringR} fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r={armR} fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />

        {/* Incident collimated X-ray beam (drawn above ring so beam reaches crystal face) */}
        <line
          x1="104"
          y1={cy}
          x2={cx}
          y2={cy}
          stroke={live.powerOn ? '#38bdf8' : '#334155'}
          strokeWidth={live.powerOn ? 2.4 : 1.3}
          strokeDasharray={live.powerOn ? undefined : '4 4'}
        />
        <text x="136" y={cy - 9} textAnchor="middle" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="6.9" fontFamily="monospace">
          X-ray beam
        </text>

        {/* Zero-degree transmitted reference line */}
        <line x1={cx} y1={cy} x2={cx + armR + 2} y2={cy} stroke="#475569" strokeWidth="1.1" strokeDasharray="3 3" />
        <text x={cx + armR + 1} y={cy + 11} textAnchor="end" fill="#64748b" fontSize="6.8" fontFamily="monospace">
          0° ref
        </text>

        {/* 2-theta angular arc */}
        <path
          d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="1.5"
        />
        <text
          x={cx + (arcR + 12) * Math.cos(rad2Theta / 2)}
          y={cy - (arcR + 10) * Math.sin(rad2Theta / 2)}
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="7.6"
          fontFamily="monospace"
          fontWeight="700"
        >
          2θ
        </text>

        {/* Crystal Sample Stage rotated by glancing angle -theta */}
        <HighlightGroup partKey="crystalStage">
          <g transform={`translate(${cx}, ${cy}) rotate(${-live.thetaDeg.toFixed(2)})`}>
            <rect
              x="-22"
              y="-5.5"
              width="44"
              height="11"
              rx="2.5"
              fill="#1e293b"
              stroke={live.onBraggPeak ? '#34d399' : '#fbbf24'}
              strokeWidth="1.6"
            />
            {/* Atomic lattice plane lines */}
            <line x1="-18" y1="-1.8" x2="18" y2="-1.8" stroke="#94a3b8" strokeWidth="0.9" strokeDasharray="2 2" />
            <line x1="-18" y1="1.8" x2="18" y2="1.8" stroke="#94a3b8" strokeWidth="0.9" strokeDasharray="2 2" />
          </g>
          <text x={cx} y={cy + 36} textAnchor="middle" fill="#fde68a" fontSize="7.3" fontFamily="monospace" fontWeight="700">
            CRYSTAL STAGE (θ = {live.thetaDeg.toFixed(1)}°)
          </text>
          <text x={cx} y={cy + 47} textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">
            {crystal.shortLabel}
          </text>
        </HighlightGroup>

        {/* Rotating Detector Arm & Diffracted Beam */}
        <HighlightGroup partKey="detectorArm">
          {/* Diffracted X-ray beam */}
          <line
            x1={cx}
            y1={cy}
            x2={detX}
            y2={detY}
            stroke={!live.powerOn ? '#334155' : live.onBraggPeak ? '#10b981' : '#38bdf8'}
            strokeWidth={!live.powerOn ? 1.2 : live.onBraggPeak ? 3.0 : 1.7}
            strokeDasharray={live.powerOn ? undefined : '4 4'}
            opacity={!live.powerOn ? 0.5 : live.onBraggPeak ? 1 : 0.65}
          />
          {/* Detector head mounted on goniometer track */}
          <g transform={`translate(${detX.toFixed(1)}, ${detY.toFixed(1)}) rotate(${-live.twoThetaDeg.toFixed(2)})`}>
            <rect
              x="-10"
              y="-8"
              width="20"
              height="16"
              rx="3"
              fill="#0f172a"
              stroke={live.onBraggPeak ? '#10b981' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <rect x="-10" y="-4" width="3.5" height="8" fill={live.onBraggPeak ? '#34d399' : '#38bdf8'} />
          </g>
          <text x={cx} y="39" textAnchor="middle" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            DETECTOR ARM (2θ = {live.twoThetaDeg.toFixed(2)}°)
          </text>
        </HighlightGroup>

        {/* Right: Scintillation Counter / Ratemeter */}
        <HighlightGroup partKey="intensityCounter">
          <rect
            x="362"
            y="38"
            width="136"
            height="156"
            rx="8"
            fill="#111827"
            stroke={live.onBraggPeak ? '#10b981' : live.powerOn ? '#38bdf8' : '#475569'}
            strokeWidth="1.7"
          />
          <text x="430" y="54" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            X-RAY COUNTER
          </text>
          {/* Signal bar tube */}
          <rect x="378" y="64" width="24" height="100" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          {barHeight > 0 && (
            <rect
              x="381"
              y={162 - barHeight}
              width="18"
              height={barHeight}
              rx="2"
              fill={live.onBraggPeak ? '#10b981' : '#38bdf8'}
            />
          )}
          {/* Digital readout */}
          <text x="450" y="84" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            INTENSITY
          </text>
          <text
            x="450"
            y="104"
            textAnchor="middle"
            fill={!live.powerOn ? '#475569' : live.onBraggPeak ? '#34d399' : '#38bdf8'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
            data-testid="xrd-svg-cps"
          >
            {live.powerOn && live.intensityCps !== null ? String(live.intensityCps) : '—'}
          </text>
          <text x="450" y="117" textAnchor="middle" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">
            counts/s
          </text>
          <text x="450" y="140" textAnchor="middle" fill="#fbbf24" fontSize="7.6" fontFamily="monospace" fontWeight="700">
            Order n = {live.selectedOrderN}
          </text>
          <text
            x="450"
            y="158"
            textAnchor="middle"
            fill={!live.powerOn ? '#64748b' : live.onBraggPeak ? '#34d399' : '#fbbf24'}
            fontSize="7.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!live.powerOn ? 'STANDBY' : live.onBraggPeak ? 'PEAK LOCK' : 'BACKGROUND'}
          </text>
          <text x="430" y="185" textAnchor="middle" fill="#64748b" fontSize="6.9" fontFamily="monospace">
            Peak threshold ≥ 150 cps
          </text>
        </HighlightGroup>

        {/* Bottom Left: X-Ray HV Power Supply */}
        <HighlightGroup partKey="hvPowerSupply">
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
            X-RAY TUBE HV SUPPLY (35 kV)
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
            {live.powerOn ? 'HV BEAM ACTIVE' : 'HV POWER OFF'}
          </text>
          <text x="130" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.1" fontFamily="monospace">
            Lead-Glass Interlock · Monochromatic Beam
          </text>
        </HighlightGroup>

        {/* Bottom Right: Bragg Condition */}
        <rect x="260" y="208" width="238" height="54" rx="8" fill="#111827" stroke="#334155" strokeWidth="1.5" />
        <text x="379" y="224" textAnchor="middle" fill="#fbbf24" fontSize="8.0" fontFamily="monospace" fontWeight="700">
          BRAGG DIFFRACTION CONDITION
        </text>
        <text x="379" y="241" textAnchor="middle" fill="#f8fafc" fontSize="10.4" fontFamily="monospace" fontWeight="700">
          2 d sin θ = n λ
        </text>
        <text x="379" y="254" textAnchor="middle" fill="#94a3b8" fontSize="7.1" fontFamily="monospace">
          Coupled θ–2θ Goniometer · d = nλ / (2 sin θ)
        </text>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g>
            <rect x="520" y="18" width="262" height="248" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="651" y="40" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="700" letterSpacing="0.5">
              DIFFRACTOMETER READOUT
            </text>
            <rect
              x="536"
              y="52"
              width="230"
              height="42"
              rx="6"
              fill={!live.powerOn ? '#1e1b2e' : live.onBraggPeak ? '#052e16' : '#172554'}
              stroke={!live.powerOn ? '#f43f5e' : live.onBraggPeak ? '#10b981' : '#38bdf8'}
              strokeWidth="1.3"
            />
            <text
              x="651"
              y="70"
              textAnchor="middle"
              fill={!live.powerOn ? '#fda4af' : live.onBraggPeak ? '#34d399' : '#7dd3fc'}
              fontSize="10.6"
              fontFamily="monospace"
              fontWeight="700"
            >
              {!live.powerOn
                ? 'HV POWER OFF'
                : live.onBraggPeak
                  ? `PEAK: ${live.intensityCps} cps`
                  : `SCAN: ${live.intensityCps ?? '—'} cps`}
            </text>
            <text x="651" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">
              {live.powerOn
                ? `2θ = ${live.twoThetaDeg.toFixed(2)}° (θ = ${live.thetaDeg.toFixed(2)}°)`
                : 'Switch HV Power ON to scan 2θ'}
            </text>

            {[
              { k: 'Detector 2θ:', v: `${live.twoThetaDeg.toFixed(2)}°`, c: '#38bdf8' },
              { k: 'Bragg Angle θ:', v: `${live.thetaDeg.toFixed(3)}°`, c: '#fbbf24' },
              {
                k: 'Intensity (cps):',
                v: live.powerOn && live.intensityCps !== null ? `${live.intensityCps} cps` : '—',
                c: live.onBraggPeak ? '#34d399' : '#cbd5e1',
              },
              {
                k: 'Wavelength λ:',
                v: live.validWavelength ? `${live.wavelengthAngstrom.toFixed(4)} Å` : '—',
                c: '#fde68a',
              },
              {
                k: 'Selected Order n:',
                v: `n = ${live.selectedOrderN}`,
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
