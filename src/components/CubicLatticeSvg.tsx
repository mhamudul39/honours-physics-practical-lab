import React from 'react';
import {
  CUBIC_STRUCTURES,
  CubicLiveState,
  getCrystalPreset,
} from '../utils/cubicLattice';
import { useIsPhone } from '../utils/useIsPhone';
import { ApparatusDiagramFrame } from './ApparatusDiagramFrame';
import { HighlightGroup } from './ExperimentShell';
import { MobileReadoutPanel } from './MobileReadoutPanel';

interface CubicLatticeSvgProps {
  live: CubicLiveState;
}

/**
 * Simple oblique 3D-to-2D projection for cubic unit cell [0..1]^3 centered cleanly inside diagram.
 */
function projectPoint(x: number, y: number, z: number): { sx: number; sy: number } {
  const originX = 112;
  const originY = 200;
  const scale = 116;
  const depthX = 46;
  const depthY = -36;
  return {
    sx: originX + x * scale + z * depthX,
    sy: originY - y * scale + z * depthY,
  };
}

export const CubicLatticeSvg: React.FC<CubicLatticeSvgProps> = ({ live }) => {
  const isPhone = useIsPhone();
  const spec = CUBIC_STRUCTURES[live.structureId];
  const preset = getCrystalPreset(live.presetId);

  const corners: Array<[number, number, number]> = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1],
  ];

  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  const faceCenters: Array<[number, number, number]> = [
    [0.5, 0.5, 0],
    [0.5, 0.5, 1],
    [0.5, 0, 0.5],
    [0.5, 1, 0.5],
    [0, 0.5, 0.5],
    [1, 0.5, 0.5],
  ];

  const projCorners = corners.map(([x, y, z]) => projectPoint(x, y, z));

  // Highlighted close-packed contact diagonal line
  const contactLine =
    live.structureId === 'SC'
      ? { p1: projectPoint(0, 0, 0), p2: projectPoint(1, 0, 0), label: 'a = 2r (Edge)' }
      : live.structureId === 'BCC'
        ? { p1: projectPoint(0, 0, 0), p2: projectPoint(1, 1, 1), label: '√3·a = 4r (Body Diag.)' }
        : { p1: projectPoint(0, 0, 0), p2: projectPoint(1, 1, 0), label: '√2·a = 4r (Face Diag.)' };

  const mobilePanel = (
    <MobileReadoutPanel
      title="CRYSTALLOGRAPHIC LATTICE READOUT"
      status={{
        text: !live.powerOn
          ? 'ANALYZER POWER OFF'
          : `${spec.id} (Z=${spec.atomsPerCellZ}) · a = ${live.aAngstrom!.toFixed(3)} Å · ρ = ${live.densityGcm3!.toFixed(2)} g/cm³`,
        tone: !live.powerOn ? 'slate' : 'emerald',
      }}
      note={
        !live.powerOn
          ? 'Switch ON the Crystal Lattice Analyzer to compute a, cell volume a³, density ρ, and APF.'
          : `${spec.name} · M = ${live.molarMassGmol.toFixed(2)} g/mol · r = ${live.radiusA.toFixed(3)} Å (${spec.edgeFormulaText}).`
      }
      items={[
        {
          label: 'Lattice a (Å)',
          value: live.powerOn && live.aAngstrom !== null ? `${live.aAngstrom.toFixed(4)} Å` : '—',
          tone: live.powerOn ? 'sky' : 'slate',
        },
        {
          label: 'Volume a³ (Å³)',
          value: live.powerOn && live.volumeA3 !== null ? `${live.volumeA3.toFixed(2)} Å³` : '—',
          tone: live.powerOn ? 'amber' : 'slate',
        },
        {
          label: 'Density ρ',
          value:
            live.powerOn && live.densityGcm3 !== null
              ? `${live.densityGcm3.toFixed(3)} g/cm³`
              : '—',
          tone: live.powerOn ? 'emerald' : 'slate',
        },
        {
          label: 'Packing APF',
          value: live.powerOn && live.apf !== null ? `${(live.apf * 100).toFixed(2)}%` : '—',
          tone: live.powerOn ? 'sky' : 'slate',
        },
      ]}
    />
  );

  return (
    <ApparatusDiagramFrame
      title="Cubic Crystal Structure Analyzer — 3D SC / BCC / FCC Unit Cell, Contact Diagonal & Density Readout"
      testIdPrefix="cl"
      mobilePanel={mobilePanel}
    >
      <svg
        viewBox={isPhone ? '0 0 510 278' : '0 0 800 284'}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="3D cubic crystal lattice unit cell diagram showing SC, BCC, or FCC atomic sites, close-packed contact diagonal, and digital crystallographic parameter analyzer"
      >
        <rect x="0" y="0" width={isPhone ? 510 : 800} height={isPhone ? 278 : 284} fill="#0b1120" />

        {/* Banner */}
        <text
          x="255"
          y="19"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="9.2"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.35"
        >
          CUBIC LATTICE · {spec.name.toUpperCase()} (Z={spec.atomsPerCellZ}) · r = {live.radiusA.toFixed(3)} Å ·{' '}
          {live.powerOn ? 'ANALYZER ON' : 'ANALYZER OFF'}
        </text>

        {/* 3D Cubic Unit Cell */}
        <HighlightGroup partKey="cell">
          {/* Back edges dashed */}
          {edges.map(([i, j]) => {
            const p1 = projCorners[i];
            const p2 = projCorners[j];
            const isBack = i === 4 || j === 4 || i === 7 || j === 7;
            return (
              <line
                key={`${i}-${j}`}
                x1={p1.sx}
                y1={p1.sy}
                x2={p2.sx}
                y2={p2.sy}
                stroke={isBack ? '#475569' : '#94a3b8'}
                strokeWidth={isBack ? 1.3 : 2}
                strokeDasharray={isBack ? '4 3' : undefined}
              />
            );
          })}

          {/* Corner atoms (8 corners, 1/8 each) */}
          {projCorners.map((p, idx) => (
            <circle
              key={`c-${idx}`}
              cx={p.sx}
              cy={p.sy}
              r="11"
              fill={spec.color}
              fillOpacity={idx >= 4 ? 0.5 : 0.88}
              stroke="#e2e8f0"
              strokeWidth="1.4"
            />
          ))}

          {/* BCC Body-Center Atom */}
          {live.structureId === 'BCC' && (() => {
            const center = projectPoint(0.5, 0.5, 0.5);
            return (
              <circle
                cx={center.sx}
                cy={center.sy}
                r="13.5"
                fill="#fbbf24"
                fillOpacity="0.92"
                stroke="#fef08a"
                strokeWidth="2"
              />
            );
          })()}

          {/* FCC 6 Face-Center Atoms */}
          {live.structureId === 'FCC' &&
            faceCenters.map(([fx, fy, fz], idx) => {
              const p = projectPoint(fx, fy, fz);
              return (
                <circle
                  key={`f-${idx}`}
                  cx={p.sx}
                  cy={p.sy}
                  r="10.5"
                  fill="#38bdf8"
                  fillOpacity={fz > 0.5 ? 0.55 : 0.88}
                  stroke="#bae6fd"
                  strokeWidth="1.5"
                />
              );
            })}

          <text x="168" y="232" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            {spec.id} Unit Cell · Z = {spec.atomsPerCellZ} · CN = {spec.coordinationNumber}
          </text>
        </HighlightGroup>

        {/* Close-Packed Contact Diagonal */}
        <HighlightGroup partKey="diagonal">
          <line
            x1={contactLine.p1.sx}
            y1={contactLine.p1.sy}
            x2={contactLine.p2.sx}
            y2={contactLine.p2.sy}
            stroke="#fbbf24"
            strokeWidth="2.8"
            strokeDasharray="6 3"
          />
          <text
            x="180"
            y="250"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="9.2"
            fontFamily="monospace"
            fontWeight="700"
          >
            Contact: {contactLine.label}
          </text>
        </HighlightGroup>

        {/* Atomic Radius & Molar Mass Gauge */}
        <HighlightGroup partKey="caliper">
          <rect x="308" y="42" width="186" height="72" rx="8" fill="#111827" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="401" y="60" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            INPUT PARAMETERS
          </text>
          <text x="320" y="82" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
            Radius r:
          </text>
          <text x="482" y="82" textAnchor="end" fill="#7dd3fc" fontSize="11" fontFamily="monospace" fontWeight="700">
            {live.radiusA.toFixed(3)} Å
          </text>
          <text x="320" y="102" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
            Molar Mass M:
          </text>
          <text x="482" y="102" textAnchor="end" fill="#fde68a" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            {live.molarMassGmol.toFixed(2)} g/mol
          </text>
        </HighlightGroup>

        {/* Digital Crystallographic Analyzer */}
        <HighlightGroup partKey="analyzer">
          <rect
            x="308"
            y="126"
            width="186"
            height="128"
            rx="8"
            fill="#111827"
            stroke={live.powerOn ? '#10b981' : '#475569'}
            strokeWidth="1.8"
          />
          <text x="401" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace" fontWeight="700">
            LATTICE ANALYZER
          </text>
          <text x="320" y="170" fill="#94a3b8" fontSize="9" fontFamily="monospace">Edge a:</text>
          <text x="482" y="170" textAnchor="end" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.aAngstrom !== null ? `${live.aAngstrom.toFixed(3)} Å` : '—'}
          </text>

          <text x="320" y="194" fill="#94a3b8" fontSize="9" fontFamily="monospace">Vol a³:</text>
          <text x="482" y="194" textAnchor="end" fill={live.powerOn ? '#fde68a' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.volumeA3 !== null ? `${live.volumeA3.toFixed(2)} Å³` : '—'}
          </text>

          <text x="320" y="218" fill="#94a3b8" fontSize="9" fontFamily="monospace">Density ρ:</text>
          <text x="482" y="218" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.densityGcm3 !== null ? `${live.densityGcm3.toFixed(3)} g/cm³` : '—'}
          </text>

          <text x="320" y="240" fill="#94a3b8" fontSize="9" fontFamily="monospace">APF:</text>
          <text x="482" y="240" textAnchor="end" fill={live.powerOn ? '#38bdf8' : '#64748b'} fontSize="11" fontFamily="monospace" fontWeight="700">
            {live.powerOn && live.apf !== null ? `${(live.apf * 100).toFixed(2)}%` : '—'}
          </text>
        </HighlightGroup>

        {/* Desktop Right Readout Panel */}
        {!isPhone && (
          <g transform="translate(524, 16)">
            <rect
              x="0"
              y="0"
              width="262"
              height="252"
              rx="10"
              fill="#0f172a"
              stroke="#1e293b"
              strokeWidth="1.5"
            />
            <text x="14" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="700">
              UNIT-CELL LIVE READOUT
            </text>
            <rect
              x="14"
              y="34"
              width="234"
              height="24"
              rx="5"
              fill={live.powerOn ? '#064e3b' : '#1e293b'}
              stroke={live.powerOn ? '#10b981' : '#475569'}
              strokeWidth="1"
            />
            <text
              x="131"
              y="50"
              textAnchor="middle"
              fill={live.powerOn ? '#6ee7b7' : '#cbd5e1'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {live.powerOn ? 'LATTICE ANALYZER ON' : 'ANALYZER POWER OFF'}
            </text>

            <text x="14" y="84" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Lattice Parameter a</text>
            <text x="248" y="84" textAnchor="end" fill={live.powerOn ? '#7dd3fc' : '#64748b'} fontSize="12" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.aAngstrom !== null ? `${live.aAngstrom.toFixed(4)} Å` : '—'}
            </text>

            <text x="14" y="110" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Cell Volume a³</text>
            <text x="248" y="110" textAnchor="end" fill={live.powerOn ? '#fde68a' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.volumeA3 !== null ? `${live.volumeA3.toFixed(2)} Å³` : '—'}
            </text>

            <text x="14" y="136" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Reciprocal Vol 1/a³</text>
            <text x="248" y="136" textAnchor="end" fill={live.powerOn ? '#cbd5e1' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.invVolumePerNm3 !== null ? `${live.invVolumePerNm3.toFixed(2)} nm⁻³` : '—'}
            </text>

            <text x="14" y="164" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Density ρ = ZM/(N_A a³)</text>
            <text x="248" y="164" textAnchor="end" fill={live.powerOn ? '#34d399' : '#64748b'} fontSize="12.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.densityGcm3 !== null ? `${live.densityGcm3.toFixed(3)} g/cm³` : '—'}
            </text>

            <text x="14" y="190" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">Packing Factor (APF)</text>
            <text x="248" y="190" textAnchor="end" fill={live.powerOn ? '#38bdf8' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
              {live.powerOn && live.apf !== null ? `${(live.apf * 100).toFixed(2)}%` : '—'}
            </text>

            <line x1="14" y1="208" x2="248" y2="208" stroke="#1e293b" strokeWidth="1" />
            <text x="14" y="232" fill="#94a3b8" fontSize="9" fontFamily="monospace">Reference Crystal</text>
            <text x="248" y="232" textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {preset.name}
            </text>
          </g>
        )}
      </svg>
    </ApparatusDiagramFrame>
  );
};
