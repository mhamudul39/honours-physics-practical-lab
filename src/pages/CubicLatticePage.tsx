import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { CubicLatticeGraph } from '../components/CubicLatticeGraph';
import { CubicLatticeSvg } from '../components/CubicLatticeSvg';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  CUBIC_LATTICE_PRECAUTIONS,
  CUBIC_LATTICE_REPORT,
  CUBIC_LATTICE_TEXTS,
  CUBIC_LATTICE_VIVA,
} from '../data/content/crystal-structure-cubic-lattice';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  CRYSTAL_PRESETS,
  CUBIC_MIN_READINGS,
  CUBIC_R_MAX_A,
  CUBIC_R_MIN_A,
  CUBIC_STRUCTURES,
  CUBIC_STRUCTURE_LIST,
  CubicReading,
  CubicStructureId,
  NA_NM3_FACTOR,
  computeCubicLiveState,
  computeCubicSummary,
  createCubicReading,
  getCrystalPreset,
  makeCubicSetupSignature,
  roundTo,
  validateCubicReading,
} from '../utils/cubicLattice';

const EXPERIMENT_ID = 'crystal-structure-cubic-lattice';

export const CubicLatticePage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<CubicReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|r=${r.radiusA.toFixed(3)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{
        structureId?: CubicStructureId;
        presetId?: string;
        molarMassGmol?: number;
      }>(EXPERIMENT_ID, {}),
    []
  );

  const initPreset = getCrystalPreset(
    initialSettings.presetId ?? readings[0]?.presetId ?? 'cu-fcc'
  );

  // Lattice analyzer ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [structureId, setStructureId] = useState<CubicStructureId>(
    initialSettings.structureId && CUBIC_STRUCTURES[initialSettings.structureId]
      ? initialSettings.structureId
      : readings[0]?.structureId ?? initPreset.structureId
  );
  const [presetId, setPresetId] = useState<string>(initPreset.id);
  const [molarMassGmol, setMolarMassGmol] = useState<number>(
    initialSettings.molarMassGmol ?? readings[0]?.molarMassGmol ?? initPreset.molarMassGmol
  );
  const [radiusA, setRadiusA] = useState<number>(initPreset.refRadiusA);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, {
    structureId,
    presetId,
    molarMassGmol,
  });

  const live = useMemo(
    () =>
      computeCubicLiveState({
        powerOn,
        structureId,
        presetId,
        molarMassGmol,
        radiusA,
      }),
    [powerOn, structureId, presetId, molarMassGmol, radiusA]
  );

  const currentSig = useMemo(
    () => makeCubicSetupSignature(structureId, molarMassGmol),
    [structureId, molarMassGmol]
  );

  const validation = useMemo(() => validateCubicReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeCubicSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeSpec = CUBIC_STRUCTURES[structureId];
  const recordedSpec = summary.recordedSetup
    ? CUBIC_STRUCTURES[summary.recordedSetup.structureId]
    : activeSpec;
  const recordedPreset = getCrystalPreset(summary.recordedSetup?.presetId ?? presetId);
  const recordedMolarMass = summary.recordedSetup?.molarMassGmol ?? molarMassGmol;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Crystal Lattice Analyzer ON (${activeSpec.shortLabel}, M = ${molarMassGmol.toFixed(2)} g/mol). Record ≥ 3 atomic radii to verify ρ vs 1/a³.`
          : 'Crystal Lattice Analyzer switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectPreset = (id: string) => {
    const p = getCrystalPreset(id);
    setPresetId(p.id);
    setStructureId(p.structureId);
    setMolarMassGmol(p.molarMassGmol);
    setRadiusA(p.refRadiusA);
    const nextSig = makeCubicSetupSignature(p.structureId, p.molarMassGmol);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Crystal structure or molar mass changed after recording. Existing table and Result stay visible and frozen.'
      );
    } else {
      setStatusMessage(
        `Loaded ${p.name} (${CUBIC_STRUCTURES[p.structureId].shortLabel}, M = ${p.molarMassGmol} g/mol, r_ref = ${p.refRadiusA} Å).`
      );
    }
  };

  const handleSelectStructure = (id: CubicStructureId) => {
    setStructureId(id);
    const nextSig = makeCubicSetupSignature(id, molarMassGmol);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Crystal structure changed after recording. Existing table and Result stay visible and frozen.'
      );
    } else {
      setStatusMessage(`Switched unit cell to ${CUBIC_STRUCTURES[id].name} (${CUBIC_STRUCTURES[id].edgeFormulaText}).`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (!summary.recordedSetup) return;
    const rs = summary.recordedSetup;
    setStructureId(rs.structureId);
    setPresetId(rs.presetId);
    setMolarMassGmol(rs.molarMassGmol);
    setStatusMessage(
      `Restored recorded setup: ${CUBIC_STRUCTURES[rs.structureId].shortLabel} · M = ${rs.molarMassGmol.toFixed(2)} g/mol.`
    );
  };

  const adjustRadius = (delta: number) => {
    setRadiusA((prev) =>
      roundTo(Math.min(CUBIC_R_MAX_A, Math.max(CUBIC_R_MIN_A, prev + delta)), 3)
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record lattice measurement yet.');
      return;
    }
    const row = createCubicReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded r = ${row.radiusA.toFixed(3)} Å: a = ${row.aAngstrom.toFixed(4)} Å, a³ = ${row.volumeA3.toFixed(2)} Å³, ρ = ${row.densityGcm3.toFixed(3)} g/cm³.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed row from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all recorded crystallographic measurements.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setRadiusA(getCrystalPreset(presetId).refRadiusA);
    setStatusMessage('Reset crystallographic bench. Lattice Analyzer is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || !summary.fit || summary.recoveredZ === null) return [];
    const refRow = summary.refRadiusRow!;
    return [
      {
        title: `1. Hard-Sphere Lattice Parameter (${recordedSpec.name}: ${recordedSpec.edgeFormulaText})`,
        expression: `At r = ${refRow.radiusA.toFixed(3)} Å → a = ${refRow.aAngstrom.toFixed(4)} Å,  a³ = ${refRow.volumeA3.toFixed(2)} Å³ = ${(refRow.volumeA3 * 1e-3).toFixed(5)} nm³`,
        result: `ρ = ${refRow.densityGcm3.toFixed(3)} g/cm³`,
      },
      {
        title: `2. Linear Fit of Density ρ (g/cm³) vs 1/a³ (nm⁻³) (${summary.distinctReadingsCount} Points)`,
        expression: `ρ = ${summary.fit.slopeGnm3PerCm3.toFixed(5)} · (1/a³) + (${summary.fit.interceptGcm3.toFixed(4)})   [R² = ${summary.fit.rSquared.toFixed(6)}]`,
        result: `Slope = ${summary.fit.slopeGnm3PerCm3.toFixed(5)}`,
      },
      {
        title: '3. Effective Atoms per Unit Cell Z_exp = Slope × 602.214 / M',
        expression: `Z_exp = ${summary.fit.slopeGnm3PerCm3.toFixed(5)} × ${NA_NM3_FACTOR.toFixed(3)} / ${recordedMolarMass.toFixed(3)}   |   Theoretical Z = ${recordedSpec.atomsPerCellZ}`,
        result: `Z_exp = ${summary.recoveredZ.toFixed(3)} (Err ${summary.pctErrorSlope!.toFixed(2)}%)`,
      },
      {
        title: '4. Atomic Packing Factor APF = Z · (4/3)πr³ / a³',
        expression: `Mean APF across recorded radii = ${(summary.meanApf! * 100).toFixed(2)}%   |   Exact ${recordedSpec.id} theory = ${(summary.theoreticalApf! * 100).toFixed(2)}%`,
        result: `${(summary.meanApf! * 100).toFixed(2)}%`,
      },
    ];
  }, [summary, recordedSpec, recordedMolarMass]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.recoveredZ === null || !summary.refRadiusRow) return [];
    const lines = [
      `Lattice Structure: ${recordedSpec.name} — Recovered Z = ${summary.recoveredZ.toFixed(3)} atoms/cell (Exact Z = ${recordedSpec.atomsPerCellZ}, Slope Error ${summary.pctErrorSlope!.toFixed(2)}%).`,
      `Atomic Packing Factor APF = ${(summary.meanApf! * 100).toFixed(2)}% (Theoretical ${(summary.theoreticalApf! * 100).toFixed(2)}%).`,
      `Nearest Reference Row (r = ${summary.refRadiusRow.radiusA.toFixed(3)} Å): a = ${summary.refRadiusRow.aAngstrom.toFixed(4)} Å, ρ = ${summary.refRadiusRow.densityGcm3.toFixed(3)} g/cm³${summary.handbookDensityGcm3 !== null ? ` (Handbook ${recordedPreset.symbol}: ${summary.handbookDensityGcm3.toFixed(2)} g/cm³)` : ''}.`,
    ];
    return lines;
  }, [summary, recordedSpec, recordedPreset.symbol]);

  const reportTableHeaders = [
    'Structure (Z)',
    'Radius r (Å)',
    'Edge a (Å)',
    'Volume a³ (Å³)',
    '1/a³ (nm⁻³)',
    'Density ρ (g/cm³)',
    'APF (%)',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    `${r.structureId} (${r.atomsPerCellZ})`,
    r.radiusA.toFixed(3),
    r.aAngstrom.toFixed(4),
    r.volumeA3.toFixed(2),
    r.invVolumePerNm3.toFixed(2),
    r.densityGcm3.toFixed(3),
    `${(r.apf * 100).toFixed(2)}%`,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Crystal Density ρ vs 1/a³ — ${recordedSpec.name} (M = ${recordedMolarMass.toFixed(2)} g/mol)`,
      xLabel: 'Reciprocal Cell Volume 1/a³ (nm⁻³)',
      yLabel: 'Theoretical Density ρ (g/cm³)',
      series: [
        {
          name: 'Recorded (1/a³, ρ)',
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({
            x: r.invVolumePerNm3,
            y: r.densityGcm3,
          })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedSpec.name, recordedMolarMass]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-sky-300">
          a={powerOn && live.aAngstrom !== null ? `${live.aAngstrom.toFixed(2)}Å` : '—'}
        </span>
        <span className="text-emerald-300">
          ρ={powerOn && live.densityGcm3 !== null ? `${live.densityGcm3.toFixed(2)}` : '—'}
        </span>
        <span className="text-slate-300" data-testid="cl-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => adjustRadius(0.15)}
          className="px-2 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          +0.15Å
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record (r={live.radiusA.toFixed(2)}Å)
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={CUBIC_LATTICE_TEXTS.title}
      subtitle="SC, BCC & FCC Unit Cells — Lattice Parameter a, Volume a³, Density ρ & Packing Factor (APF)"
      footerFormula={CUBIC_LATTICE_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="cl-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {CUBIC_LATTICE_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={CUBIC_LATTICE_TEXTS.title}
          subtitle={`${recordedSpec.name} · M = ${recordedMolarMass.toFixed(2)} g/mol`}
          tableHeading="Observation Table: Cubic Unit-Cell Lattice Parameter (a), Volume (a³), Density (ρ) & APF"
          content={CUBIC_LATTICE_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.recoveredZ !== null && summary.refRadiusRow
              ? [
                  {
                    label: 'Recovered Atoms per Unit Cell Z',
                    value: `${summary.recoveredZ.toFixed(3)} (Exact ${recordedSpec.id} Z = ${recordedSpec.atomsPerCellZ}, Error ${summary.pctErrorSlope!.toFixed(2)}%)`,
                  },
                  {
                    label: 'Lattice Parameter a & Density ρ (Ref Row)',
                    value: `a = ${summary.refRadiusRow.aAngstrom.toFixed(4)} Å, ρ = ${summary.refRadiusRow.densityGcm3.toFixed(3)} g/cm³`,
                  },
                  {
                    label: 'Atomic Packing Factor (APF)',
                    value: `${(summary.meanApf! * 100).toFixed(2)}% (Theoretical ${(summary.theoreticalApf! * 100).toFixed(2)}%)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥ 3 distinct atomic radii to compute Z, a, ρ, and APF.',
                  },
                ]
          }
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20">
        <CubicLatticeSvg live={live} />
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Cubic Lattice Workbench</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="cl-power-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {powerOn ? 'Lattice Analyzer: ON' : 'Lattice Analyzer: OFF'}
            </button>
            <button
              type="button"
              onClick={handleResetWorkbench}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-300 bg-slate-900 border border-slate-700 hover:border-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {summary.setupMismatch && summary.recordedSetup && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="cl-setup-mismatch"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Crystal structure or molar mass changed after recording. Existing table and Result
                remain frozen under{' '}
                <strong>
                  {recordedSpec.shortLabel} · M = {recordedMolarMass.toFixed(2)} g/mol
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="cl-restore-setup"
              className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Structure & Element Preset Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Box className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              1. Cubic Bravais Lattice (SC / BCC / FCC)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CUBIC_STRUCTURE_LIST.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStructure(st.id)}
                  data-testid={`cl-struct-${st.id}`}
                  className={`px-2 py-2 rounded-lg text-xs font-mono border text-center transition-colors cursor-pointer ${
                    structureId === st.id
                      ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>{st.shortLabel}</div>
                  <div className="text-[10px] text-slate-400">{st.edgeFormulaText}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              2. Reference Crystal Presets (Sets Structure &amp; Molar Mass M)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CRYSTAL_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p.id)}
                  data-testid={`cl-preset-${p.id}`}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    presetId === p.id && structureId === p.structureId
                      ? 'bg-sky-950/70 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Atomic Radius Control */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              3. Atomic Radius r:{' '}
              <strong className="text-sky-300" data-testid="cl-radius-value">
                {live.radiusA.toFixed(3)} Å
              </strong>{' '}
              <span className="text-slate-400">· Molar Mass M = {live.molarMassGmol.toFixed(2)} g/mol</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustRadius(-0.1)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −0.10 Å
              </button>
              <button
                type="button"
                onClick={() => adjustRadius(0.1)}
                data-testid="cl-step-plus"
                className="px-2 py-1 rounded bg-sky-950/80 border border-sky-500/50 text-xs font-mono text-sky-200 font-bold cursor-pointer"
              >
                +0.10 Å
              </button>
              <button
                type="button"
                onClick={() => setRadiusA(getCrystalPreset(presetId).refRadiusA)}
                className="px-2 py-1 rounded bg-amber-950/60 border border-amber-500/50 text-xs font-mono text-amber-200 cursor-pointer"
              >
                Ref r ({getCrystalPreset(presetId).refRadiusA} Å)
              </button>
            </div>
          </div>

          <input
            type="range"
            min={CUBIC_R_MIN_A}
            max={CUBIC_R_MAX_A}
            step={0.01}
            value={radiusA}
            onChange={(e) => setRadiusA(roundTo(Number(e.target.value), 3))}
            aria-label="Atomic radius in Angstroms"
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="cl-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Reading (r = {live.radiusA.toFixed(3)} Å)
            </button>
            <span className="text-xs font-mono text-slate-400" data-testid="cl-progress-counter">
              {summary.totalReadings} recorded · min {CUBIC_MIN_READINGS} distinct
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="cl-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Table</h2>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton
              onConfirm={handleClearReadings}
              count={readings.length}
              label="Clear Table"
            />
          )}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">Struct (Z)</th>
                <th className="py-2.5 px-3">r (Å)</th>
                <th className="py-2.5 px-3">a (Å)</th>
                <th className="py-2.5 px-3">a³ (Å³)</th>
                <th className="py-2.5 px-3">1/a³ (nm⁻³)</th>
                <th className="py-2.5 px-3">ρ (g/cm³)</th>
                <th className="py-2.5 px-3">APF</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="cl-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500">
                    No measurements recorded yet. Switch Lattice Analyzer ON and record ≥ 3 distinct atomic radii.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                    <td className="py-2 px-3 text-amber-300 font-semibold">
                      {r.structureId} ({r.atomsPerCellZ})
                    </td>
                    <td className="py-2 px-3">{r.radiusA.toFixed(3)}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.aAngstrom.toFixed(4)}</td>
                    <td className="py-2 px-3">{r.volumeA3.toFixed(2)}</td>
                    <td className="py-2 px-3">{r.invVolumePerNm3.toFixed(2)}</td>
                    <td className="py-2 px-3 text-emerald-300 font-bold">{r.densityGcm3.toFixed(3)}</td>
                    <td className="py-2 px-3">{(r.apf * 100).toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete row ${idx + 1}`}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <CubicLatticeGraph summary={summary} />

      <CalculationSection
        formula={CUBIC_LATTICE_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Lattice Parameter a, Density ρ & Packing Factor)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${CUBIC_MIN_READINGS} distinct atomic radii to compute Z, a, ρ, and APF.`
        }
      />

      <ResultSection
        readingsCount={summary.sortedReadings.length}
        minReadings={CUBIC_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${CUBIC_MIN_READINGS} distinct atomic radii to unlock crystallographic results.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded setup ({recordedSpec.shortLabel} · M ={' '}
              {recordedMolarMass.toFixed(2)} g/mol).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Recovered Z (Slope)',
            value:
              summary.isUnlocked && summary.recoveredZ !== null
                ? `${summary.recoveredZ.toFixed(3)} atoms/cell`
                : '—',
            subValue:
              summary.isUnlocked && summary.pctErrorSlope !== null
                ? `Exact ${recordedSpec.id} Z = ${recordedSpec.atomsPerCellZ} · Err ${summary.pctErrorSlope.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'cl-result-z',
          },
          {
            label: 'Ref Lattice a & Density ρ',
            value:
              summary.isUnlocked && summary.refRadiusRow
                ? `${summary.refRadiusRow.aAngstrom.toFixed(3)} Å / ${summary.refRadiusRow.densityGcm3.toFixed(2)} g/cm³`
                : '—',
            subValue:
              summary.isUnlocked && summary.handbookDensityGcm3 !== null
                ? `Handbook ${recordedPreset.symbol} ρ = ${summary.handbookDensityGcm3.toFixed(2)} g/cm³`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'cl-result-density',
          },
          {
            label: 'Packing Factor (APF)',
            value:
              summary.isUnlocked && summary.meanApf !== null
                ? `${(summary.meanApf * 100).toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.theoreticalApf !== null
                ? `Exact ${recordedSpec.id} theory = ${(summary.theoreticalApf * 100).toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'cl-result-apf',
          },
        ]}
      />

      <PrecautionsSection items={CUBIC_LATTICE_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Crystal Structure and Cubic Lattice"
        questions={CUBIC_LATTICE_VIVA}
      />
    </ExperimentShell>
  );
};
