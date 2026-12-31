import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { BhHysteresisGraph } from '../components/BhHysteresisGraph';
import { BhHysteresisSvg } from '../components/BhHysteresisSvg';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  BH_HYSTERESIS_PRECAUTIONS,
  BH_HYSTERESIS_REPORT,
  BH_HYSTERESIS_TEXTS,
  BH_HYSTERESIS_VIVA,
} from '../data/content/bh-curve-hysteresis';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  AC_FREQ_OPTIONS_HZ,
  BH_MIN_PER_BRANCH,
  BH_MIN_READINGS,
  BH_PHASE_MAX_DEG,
  BH_PHASE_MIN_DEG,
  BhReading,
  CORE_MATERIALS,
  CORE_MATERIAL_LIST,
  CoreMaterialId,
  INTEGRATOR_PRESETS,
  computeBhLiveState,
  computeBhSummary,
  createBhReading,
  getIntegratorPreset,
  makeBhSetupSignature,
  roundTo,
  validateBhReading,
} from '../utils/bhHysteresis';

const EXPERIMENT_ID = 'bh-curve-hysteresis';

export const BhHysteresisPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<BhReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|phi=${Math.round(r.phaseDeg)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        coreId: (readings[0]?.coreId ?? 'soft-iron') as CoreMaterialId,
        integratorId: readings[0]?.integratorId ?? INTEGRATOR_PRESETS[0].id,
        acFreqHz: readings[0]?.acFreqHz ?? 50,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // AC Power Supply ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [coreId, setCoreId] = useState<CoreMaterialId>(initialSettings.coreId);
  const [integratorId, setIntegratorId] = useState<string>(initialSettings.integratorId);
  const [acFreqHz, setAcFreqHz] = useState<number>(initialSettings.acFreqHz);
  const [phaseDeg, setPhaseDeg] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { coreId, integratorId, acFreqHz });

  const live = useMemo(
    () =>
      computeBhLiveState({
        powerOn,
        coreId,
        integratorId,
        acFreqHz,
        phaseDeg,
      }),
    [powerOn, coreId, integratorId, acFreqHz, phaseDeg]
  );

  const currentSig = useMemo(
    () => makeBhSetupSignature(coreId, integratorId, acFreqHz),
    [coreId, integratorId, acFreqHz]
  );

  const validation = useMemo(() => validateBhReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeBhSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeCore = CORE_MATERIALS[coreId];
  const recordedCore = summary.recordedSetup
    ? CORE_MATERIALS[summary.recordedSetup.coreId]
    : activeCore;
  const recordedIntegrator = summary.recordedSetup
    ? getIntegratorPreset(summary.recordedSetup.integratorId)
    : getIntegratorPreset(integratorId);
  const recordedFreq = summary.recordedSetup?.acFreqHz ?? acFreqHz;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `AC Supply Power ON — ${activeCore.shortLabel} magnetized at ${acFreqHz} Hz. Sweep cursor φ around 0°–355° to record B–H loop points.`
          : 'AC Supply Power switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectCore = (id: CoreMaterialId) => {
    setCoreId(id);
    const nextSig = makeBhSetupSignature(id, integratorId, acFreqHz);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Ferromagnetic core changed after recording. Existing loop points and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Inserted ${CORE_MATERIALS[id].name} inside solenoid.`);
    }
  };

  const handleSelectIntegrator = (id: string) => {
    setIntegratorId(id);
    const nextSig = makeBhSetupSignature(coreId, id, acFreqHz);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'RC integrator changed after recording. Existing loop points and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set RC integrator to ${getIntegratorPreset(id).label}.`);
    }
  };

  const handleSelectFreq = (freq: number) => {
    setAcFreqHz(freq);
    const nextSig = makeBhSetupSignature(coreId, integratorId, freq);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'AC supply frequency changed after recording. Existing loop points and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set AC supply frequency to ${freq} Hz.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedSetup) {
      const rs = summary.recordedSetup;
      setCoreId(rs.coreId);
      setIntegratorId(rs.integratorId);
      setAcFreqHz(rs.acFreqHz);
      setStatusMessage(
        `Restored recorded setup: ${CORE_MATERIALS[rs.coreId].shortLabel} · ${getIntegratorPreset(rs.integratorId).label} · ${rs.acFreqHz} Hz.`
      );
    }
  };

  const adjustPhase = (delta: number) => {
    setPhaseDeg((prev) => {
      const raw = (prev + delta) % 360;
      const wrapped = raw < 0 ? raw + 360 : raw;
      return roundTo(Math.min(BH_PHASE_MAX_DEG, Math.max(BH_PHASE_MIN_DEG, wrapped)), 1);
    });
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record loop point yet.');
      return;
    }
    const row = createBhReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded φ = ${row.phaseDeg.toFixed(1)}° (${row.branch === 'upper' ? 'Upper' : 'Lower'}): H = ${row.hAm.toFixed(1)} A/m, B = ${row.bTesla.toFixed(3)} T.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed loop point from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all recorded B–H loop points.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setPhaseDeg(0);
    setStatusMessage('B–H workbench reset. AC Supply Power is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || summary.energyLossJm3 === null || !summary.reference) return [];
    const pts = summary.sortedReadings;
    const steps: CalculationStep[] = [];

    let sumDet = 0;
    const sampleTerms: string[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const det = p1.hAm * p2.bTesla - p2.hAm * p1.bTesla;
      sumDet += det;
      if (i < 4) {
        sampleTerms.push(
          `(${p1.hAm.toFixed(1)}×${p2.bTesla.toFixed(3)} − ${p2.hAm.toFixed(1)}×${p1.bTesla.toFixed(3)})`
        );
      }
    }
    const ellipsis = pts.length > 4 ? ` + … (${pts.length} edges total)` : '';

    steps.push({
      title: `1. Closed Hysteresis Loop Area (Shoelace Integration over ${pts.length} Recorded Points)`,
      expression: `W_h = ½ |Σ (HᵢBᵢ₊₁ − Hᵢ₊₁Bᵢ)| = ½ |${sampleTerms.join(' + ')}${ellipsis}| = ½ |${sumDet.toFixed(2)}|`,
      result: `${summary.energyLossJm3.toFixed(1)} J/m³ per cycle`,
    });

    steps.push({
      title: '2. Remanence / Retentivity B_r (at H = 0 Crossings)',
      expression:
        summary.measuredBrTesla !== null
          ? `Interpolated |B| where recorded loop crosses H = 0 axis (reference B_r = ${summary.reference.remanenceBTesla.toFixed(3)} T)`
          : 'Recorded polygon has not crossed H = 0 yet — record points on both H > 0 and H < 0 sides.',
      result:
        summary.measuredBrTesla !== null ? `${summary.measuredBrTesla.toFixed(3)} T` : 'Cross H = 0',
    });

    steps.push({
      title: '3. Coercive Field H_c (at B = 0 Crossings)',
      expression:
        summary.measuredHcAm !== null
          ? `Interpolated |H| where recorded loop crosses B = 0 axis (reference H_c = ${summary.reference.coercivityHAm.toFixed(1)} A/m)`
          : 'Recorded polygon has not crossed B = 0 yet — record points on both B > 0 and B < 0 sides.',
      result:
        summary.measuredHcAm !== null ? `${summary.measuredHcAm.toFixed(1)} A/m` : 'Cross B = 0',
    });

    steps.push({
      title: `4. Hysteresis Power Loss at f = ${recordedFreq} Hz & Percentage Error`,
      expression: `P_h = f · W_h = ${recordedFreq} × ${summary.energyLossJm3.toFixed(1)} W/m³   |   % Error (W_h) = |${summary.energyLossJm3.toFixed(1)} − ${summary.reference.energyLossJm3.toFixed(1)}| / ${summary.reference.energyLossJm3.toFixed(1)} × 100%`,
      result: `${summary.powerLossWm3!.toFixed(0)} W/m³ · Error ${summary.pctErrorLoss!.toFixed(2)}%`,
    });

    return steps;
  }, [summary, recordedFreq]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.energyLossJm3 === null || !summary.reference) {
      return [];
    }
    const lines = [
      `Hysteresis energy loss per unit volume per cycle: W_h = ${summary.energyLossJm3.toFixed(1)} J/m³ (reference ${summary.reference.energyLossJm3.toFixed(1)} J/m³, error ${summary.pctErrorLoss!.toFixed(2)}%).`,
    ];
    if (summary.measuredBrTesla !== null) {
      lines.push(
        `Remanence (retentivity): B_r = ${summary.measuredBrTesla.toFixed(3)} T (reference ${summary.reference.remanenceBTesla.toFixed(3)} T, error ${summary.pctErrorBr!.toFixed(2)}%).`
      );
    }
    if (summary.measuredHcAm !== null) {
      lines.push(
        `Coercive field: H_c = ${summary.measuredHcAm.toFixed(1)} A/m (reference ${summary.reference.coercivityHAm.toFixed(1)} A/m, error ${summary.pctErrorHc!.toFixed(2)}%).`
      );
    }
    return lines;
  }, [summary]);

  const reportTableHeaders = [
    'Phase φ (°)',
    'Branch',
    'V_X (V)',
    'V_Y (mV)',
    'Field H (A/m)',
    'Flux Density B (T)',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    r.phaseDeg.toFixed(1),
    r.branch === 'upper' ? 'Upper ↓' : 'Lower ↑',
    r.vXVolts.toFixed(3),
    r.vYMv.toFixed(2),
    r.hAm.toFixed(1),
    r.bTesla.toFixed(3),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 3) return undefined;
    const pts = summary.sortedReadings.map((r) => ({ x: r.hAm, y: r.bTesla }));
    const closedPts = [...pts, pts[0]];
    return {
      title: `B–H Hysteresis Loop — ${recordedCore.name} (${recordedFreq} Hz, τ = ${recordedIntegrator.tauSec.toFixed(2)} s)`,
      xLabel: 'Magnetizing Field H (A/m)',
      yLabel: 'Magnetic Flux Density B (T)',
      series: [
        {
          name: 'Hysteresis Loop (Closed Polygon)',
          kind: 'line',
          color: '#059669',
          points: closedPts,
        },
        {
          name: 'Recorded (H, B) Points',
          kind: 'scatter',
          color: '#d97706',
          points: pts,
        },
      ],
    };
  }, [summary.sortedReadings, recordedCore.name, recordedFreq, recordedIntegrator.tauSec]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'AC ON' : 'AC OFF'}
        </span>
        <span className="text-sky-300">
          H={powerOn && live.hAm !== null ? live.hAm.toFixed(0) : '—'}
        </span>
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
          B={powerOn && live.bTesla !== null ? `${live.bTesla.toFixed(2)}T` : '—'}
        </span>
        <span className="text-slate-300" data-testid="bh-mobile-progress">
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
          onClick={() => adjustPhase(30)}
          className="px-2 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          +30°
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
          + Record (φ={live.phaseDeg.toFixed(0)}°)
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="B-H Curve and Hysteresis Loop"
      subtitle="Ferromagnetic Hysteresis Loop, Remanence B_r, Coercive Field H_c & Energy Loss per Cycle"
      footerFormula={BH_HYSTERESIS_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="bh-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {BH_HYSTERESIS_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="B-H Curve and Hysteresis Loop"
          subtitle={`${recordedCore.name} · ${recordedIntegrator.label} · ${recordedFreq} Hz`}
          tableHeading="Observation Table: Oscilloscope B–H Loop Coordinates (φ, V_X, V_Y, H & B)"
          content={BH_HYSTERESIS_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.energyLossJm3 !== null && summary.reference
              ? [
                  {
                    label: 'Remanence (Retentivity) B_r',
                    value:
                      summary.measuredBrTesla !== null
                        ? `${summary.measuredBrTesla.toFixed(3)} T (${summary.pctErrorBr!.toFixed(2)}% error vs ${summary.reference.remanenceBTesla.toFixed(3)} T)`
                        : 'Record points crossing H = 0',
                  },
                  {
                    label: 'Coercive Field H_c',
                    value:
                      summary.measuredHcAm !== null
                        ? `${summary.measuredHcAm.toFixed(1)} A/m (${summary.pctErrorHc!.toFixed(2)}% error vs ${summary.reference.coercivityHAm.toFixed(1)} A/m)`
                        : 'Record points crossing B = 0',
                  },
                  {
                    label: 'Hysteresis Loss per Cycle W_h',
                    value: `${summary.energyLossJm3.toFixed(1)} J/m³ (${summary.pctErrorLoss!.toFixed(2)}% error vs ${summary.reference.energyLossJm3.toFixed(1)} J/m³)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      `Record ≥${BH_MIN_READINGS} distinct loop points covering both branches (≥${BH_MIN_PER_BRANCH} upper, ≥${BH_MIN_PER_BRANCH} lower) to compute remanence, coercivity, and energy loss.`,
                  },
                ]
          }
        />
      }
    >
      {/* Labelled B-H Hysteresis Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <BhHysteresisSvg live={live} />
      </section>

      {/* Interactive B-H Bench Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              B–H Hysteresis Controls — AC Supply, Core Sample, RC Integrator &amp; Loop Cursor
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Row 1: AC Power, Core Material, RC Integrator, AC Frequency */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. AC Magnetizing Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="bh-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'AC Supply ON' : 'AC Supply OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              2. Ferromagnetic Core Sample
            </span>
            <div className="flex flex-col gap-1.5">
              {CORE_MATERIAL_LIST.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCore(c.id)}
                  data-testid={`bh-core-${c.id}`}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border text-left cursor-pointer transition-colors ${
                    coreId === c.id
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {c.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. RC Integrator (R₂ · C)
            </span>
            <div className="flex flex-col gap-1.5">
              {INTEGRATOR_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectIntegrator(p.id)}
                  data-testid={`bh-rc-${p.id}`}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border text-left cursor-pointer transition-colors ${
                    integratorId === p.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              4. AC Supply Frequency f
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {AC_FREQ_OPTIONS_HZ.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => handleSelectFreq(f)}
                  data-testid={`bh-freq-${f}`}
                  className={`py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors ${
                    acFreqHz === f
                      ? 'bg-sky-500 border-sky-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {f} Hz
                </button>
              ))}
            </div>
            <p className="text-[11px] font-mono text-slate-400 leading-snug pt-1">
              {activeCore.description}
            </p>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="bh-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Core material, RC integrator, or AC frequency changed after recording{' '}
                {summary.totalReadings} point(s). <strong>{summary.mismatchDetail}</strong>{' '}
                Existing rows and Result stay visible and frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="bh-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Oscilloscope Phase Cursor around the B-H Loop */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="bh-phase-slider" className="text-slate-300 font-semibold">
              5. Move Oscilloscope Cursor around AC Cycle φ ({BH_PHASE_MIN_DEG}° to {BH_PHASE_MAX_DEG}°)
            </label>
            <span className="text-sky-300 font-bold" data-testid="bh-live-readout">
              φ = {live.phaseDeg.toFixed(1)}° ({live.branch === 'upper' ? 'Upper ↓' : 'Lower ↑'}) · H ={' '}
              <span className={live.powerOn ? 'text-sky-300' : 'text-slate-400'}>
                {live.powerOn && live.hAm !== null ? `${live.hAm.toFixed(1)} A/m` : '—'}
              </span>{' '}
              · B ={' '}
              <span className={live.powerOn ? 'text-emerald-300' : 'text-slate-400'}>
                {live.powerOn && live.bTesla !== null ? `${live.bTesla.toFixed(3)} T` : '—'}
              </span>
            </span>
          </div>

          <input
            id="bh-phase-slider"
            type="range"
            min={BH_PHASE_MIN_DEG}
            max={BH_PHASE_MAX_DEG}
            step={1}
            value={live.phaseDeg}
            onChange={(e) => setPhaseDeg(Number(e.target.value))}
            data-testid="bh-phase-slider"
            className="w-full accent-emerald-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              {[-30, -10, -1, 1, 10, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => adjustPhase(d)}
                  data-testid={`bh-step-${d}`}
                  className="px-2.5 py-1.5 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
                >
                  {d > 0 ? `+${d}°` : `${d}°`}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 ml-1 text-slate-400">
                <span>φ (°):</span>
                <input
                  type="number"
                  step="1"
                  min={BH_PHASE_MIN_DEG}
                  max={BH_PHASE_MAX_DEG}
                  value={phaseDeg}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setPhaseDeg(v);
                  }}
                  data-testid="bh-phase-input"
                  className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
                />
              </label>
            </div>

            <span className="text-xs font-mono text-slate-400">
              Tip: Record points across both 0°–180° &amp; 180°–355°
            </span>
          </div>
        </div>

        {/* Status / Gate Notice */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="bh-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p
                  className="text-xs font-mono text-amber-300/90 px-1"
                  data-testid="bh-gate-reason"
                >
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="bh-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Loop Point (φ = {live.phaseDeg.toFixed(1)}°)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="bh-readings-progress">
            Points:{' '}
            <strong className="text-amber-300">{summary.distinctReadingsCount}</strong>/{BH_MIN_READINGS}+ · Upper ↓:{' '}
            <strong className={summary.upperBranchCount >= BH_MIN_PER_BRANCH ? 'text-emerald-300' : 'text-sky-300'}>
              {summary.upperBranchCount}
            </strong>/{BH_MIN_PER_BRANCH}+ · Lower ↑:{' '}
            <strong className={summary.lowerBranchCount >= BH_MIN_PER_BRANCH ? 'text-emerald-300' : 'text-sky-300'}>
              {summary.lowerBranchCount}
            </strong>/{BH_MIN_PER_BRANCH}+
          </span>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — {recordedCore.shortLabel} ({recordedFreq} Hz, τ = {recordedIntegrator.tauSec.toFixed(2)} s)
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="bh-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Phase φ (°)</th>
                  <th className="py-2.5 px-3">Branch</th>
                  <th className="py-2.5 px-3">V_X (V)</th>
                  <th className="py-2.5 px-3">V_Y (mV)</th>
                  <th className="py-2.5 px-3">Field H (A/m)</th>
                  <th className="py-2.5 px-3">Flux Density B (T)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No hysteresis loop points recorded yet. Switch AC Supply ON, sweep phase cursor φ around 0°–355°, and record at least {BH_MIN_READINGS} distinct (H, B) points covering both branches (≥{BH_MIN_PER_BRANCH} upper descending 0°–179° and ≥{BH_MIN_PER_BRANCH} lower ascending 180°–355°).
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.phaseDeg.toFixed(1)}°</td>
                      <td className="py-2 px-3 text-slate-300">
                        {r.branch === 'upper' ? 'Upper ↓' : 'Lower ↑'}
                      </td>
                      <td className="py-2 px-3 text-slate-300">{r.vXVolts.toFixed(3)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.vYMv.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-300 font-bold">{r.hAm.toFixed(1)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.bTesla.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete loop point at phase ${r.phaseDeg.toFixed(1)} degrees`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live B vs H Hysteresis Loop Graph */}
      <BhHysteresisGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={BH_HYSTERESIS_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        locked={!summary.isUnlocked}
        lockMessage={summary.unlockReason ?? undefined}
        emptyText={`Switch AC Supply ON and record at least ${BH_MIN_READINGS} distinct (H, B) points covering both branches (≥${BH_MIN_PER_BRANCH} upper descending and ≥${BH_MIN_PER_BRANCH} lower ascending) to calculate remanence B_r, coercive field H_c, and hysteresis energy loss per cycle.`}
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.distinctReadingsCount}
        minReadings={BH_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel={`distinct loop (H, B) points (≥${BH_MIN_PER_BRANCH} upper descending & ≥${BH_MIN_PER_BRANCH} lower ascending)`}
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Recorded points
              and Result stay visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Remanence (Retentivity) B_r',
            value:
              summary.isUnlocked && summary.measuredBrTesla !== null
                ? `${summary.measuredBrTesla.toFixed(3)} T`
                : summary.isUnlocked
                  ? 'Cross H = 0'
                  : '—',
            subValue:
              summary.isUnlocked && summary.measuredBrTesla !== null && summary.reference
                ? `Ref B_r = ${summary.reference.remanenceBTesla.toFixed(3)} T · Error: ${summary.pctErrorBr!.toFixed(2)}%`
                : summary.isUnlocked
                  ? 'Record points on both H > 0 & H < 0'
                  : undefined,
            tone: summary.isUnlocked && summary.measuredBrTesla !== null ? 'emerald' : 'slate',
            testId: 'bh-result-br',
          },
          {
            label: 'Coercive Field H_c',
            value:
              summary.isUnlocked && summary.measuredHcAm !== null
                ? `${summary.measuredHcAm.toFixed(1)} A/m`
                : summary.isUnlocked
                  ? 'Cross B = 0'
                  : '—',
            subValue:
              summary.isUnlocked && summary.measuredHcAm !== null && summary.reference
                ? `Ref H_c = ${summary.reference.coercivityHAm.toFixed(1)} A/m · Error: ${summary.pctErrorHc!.toFixed(2)}%`
                : summary.isUnlocked
                  ? 'Record points on both B > 0 & B < 0'
                  : undefined,
            tone: summary.isUnlocked && summary.measuredHcAm !== null ? 'sky' : 'slate',
            testId: 'bh-result-hc',
          },
          {
            label: 'Energy Loss / Cycle W_h',
            value:
              summary.isUnlocked && summary.energyLossJm3 !== null
                ? `${summary.energyLossJm3.toFixed(1)} J/m³`
                : '—',
            subValue:
              summary.isUnlocked && summary.energyLossJm3 !== null && summary.reference
                ? `Ref W_h = ${summary.reference.energyLossJm3.toFixed(1)} J/m³ · Error: ${summary.pctErrorLoss!.toFixed(2)}% · P_h = ${summary.powerLossWm3!.toFixed(0)} W/m³`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'bh-result-loss',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.energyLossJm3 !== null && summary.reference ? (
            <p>
              <strong className="text-slate-100">Hysteresis Analysis:</strong> Across{' '}
              {summary.distinctReadingsCount} distinct points traced on{' '}
              <strong className="text-slate-100">{recordedCore.name}</strong> at {recordedFreq} Hz,
              the enclosed loop area yielded a hysteresis energy loss of{' '}
              <strong className="text-amber-300">{summary.energyLossJm3.toFixed(1)} J/m³</strong>{' '}
              per cycle (power loss {summary.powerLossWm3!.toFixed(0)} W/m³, error{' '}
              {summary.pctErrorLoss!.toFixed(2)}% vs standard{' '}
              {summary.reference.energyLossJm3.toFixed(1)} J/m³)
              {summary.measuredBrTesla !== null && summary.measuredHcAm !== null
                ? `, with remanence B_r = ${summary.measuredBrTesla.toFixed(3)} T and coercive field H_c = ${summary.measuredHcAm.toFixed(1)} A/m.`
                : '.'}
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={BH_HYSTERESIS_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — B-H Curve and Hysteresis Loop"
        questions={BH_HYSTERESIS_VIVA}
      />
    </ExperimentShell>
  );
};
