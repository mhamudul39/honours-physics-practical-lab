import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PhaseShiftGraph } from '../components/PhaseShiftGraph';
import { PhaseShiftOscillatorSvg } from '../components/PhaseShiftOscillatorSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  PHASE_SHIFT_PRECAUTIONS,
  PHASE_SHIFT_REPORT,
  PHASE_SHIFT_TEXTS,
  PHASE_SHIFT_VIVA,
} from '../data/content/phase-shift-oscillator';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  PSO_C_MAX_NF,
  PSO_C_MIN_NF,
  PSO_C_PRESETS_NF,
  PSO_R_MAX_KOHM,
  PSO_R_MIN_KOHM,
  PSO_R_PRESETS_KOHM,
  PSO_STAGES,
  PSO_THEORETICAL_CONST,
  PsoReading,
  PsoStageId,
  computePsoLiveState,
  computePsoSummary,
  computePsoTheoreticalHz,
  createPsoReading,
  validatePsoReading,
} from '../utils/phaseShiftOscillator';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'phase-shift-oscillator';

export const PhaseShiftOscillatorPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<PsoReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.stageId}:${r.rKohm.toFixed(1)}:${r.cNf.toFixed(1)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        stageId: (readings[0]?.stageId ?? 'opamp-741') as PsoStageId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // DC power supply ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [stageId, setStageId] = useState<PsoStageId>(initialSettings.stageId);
  const [rInput, setRInput] = useState('10.0');
  const [cInput, setCInput] = useState('10.0');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { stageId });

  const parsedR = Number.parseFloat(rInput);
  const parsedC = Number.parseFloat(cInput);

  const live = useMemo(
    () =>
      computePsoLiveState({
        powerOn,
        stageId,
        rKohm: parsedR,
        cNf: parsedC,
      }),
    [powerOn, stageId, parsedR, parsedC]
  );

  const validation = useMemo(
    () => validatePsoReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computePsoSummary(readings, stageId),
    [readings, stageId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'DC supply switched ON. Self-sustaining RC phase-shift oscillations started.'
          : 'DC supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectStage = (nextStage: PsoStageId) => {
    setStageId(nextStage);
    setStatusMessage(
      readings.length > 0 && readings[0].stageId !== nextStage
        ? 'Oscillator stage changed after recording readings. Existing rows and Result remain visible and frozen under the recorded stage.'
        : `Selected ${PSO_STAGES[nextStage].safeLabel}.`
    );
  };

  const handleRestoreStage = () => {
    if (summary.recordedStageId) {
      setStageId(summary.recordedStageId);
      setStatusMessage(
        `Restored recorded stage (${PSO_STAGES[summary.recordedStageId].safeLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createPsoReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded R = ${row.rKohm.toFixed(1)} kΩ, C = ${row.cNf.toFixed(1)} nF: Period T = ${row.periodMs.toFixed(row.periodMs >= 10 ? 2 : 3)} ms → f = ${row.measuredFreqHz.toFixed(1)} Hz.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all RC phase-shift oscillator readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setRInput('10.0');
    setCInput('10.0');
    setStatusMessage('Oscillator controls reset. DC supply is OFF.');
  };

  // Next unrecorded R preset for quick mobile action
  const nextRPreset = useMemo(() => {
    return (
      PSO_R_PRESETS_KOHM.find((rVal) => {
        const invRc = 1000 / (rVal * (Number.isFinite(parsedC) && parsedC > 0 ? parsedC : 10));
        return !readings.some((row) => Math.abs(row.invRcKPerSec - invRc) / invRc < 0.015);
      }) ?? 10.0
    );
  }, [readings, parsedC]);

  // Step-by-step calculation strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const last = readings[readings.length - 1];
    const tStr = last.periodMs.toFixed(last.periodMs >= 10 ? 2 : 3);
    steps.push({
      title: '1. Measured Oscillation Frequency f = 1 / T (Latest Row)',
      expression: `R = ${last.rKohm.toFixed(1)} kΩ, C = ${last.cNf.toFixed(1)} nF, T = ${tStr} ms → f = 1000 / ${tStr}`,
      result: `${last.measuredFreqHz.toFixed(1)} Hz`,
    });

    steps.push({
      title: '2. Inverse RC Time Constant 1 / (R C)',
      expression: `R · C = ${last.rKohm.toFixed(1)} kΩ × ${last.cNf.toFixed(1)} nF = ${(last.rKohm * last.cNf).toFixed(1)} μs → 1 / (R C) = 1000 / ${(last.rKohm * last.cNf).toFixed(1)}`,
      result: `${last.invRcKPerSec.toFixed(3)} × 10³ s⁻¹`,
    });

    if (summary.isUnlocked && summary.fit && summary.latestTheoreticalHz !== null) {
      const fTh = summary.latestTheoreticalHz;
      const errLatest = (Math.abs(last.measuredFreqHz - fTh) / fTh) * 100;
      steps.push({
        title: '3. Linear Slope of f vs 1 / (R C) (OLS Fit)',
        expression: `Slope df / d[1/(RC)] = ${summary.fit.slopeHzPerK.toFixed(2)} Hz / (10³ s⁻¹) = ${summary.fit.experimentalConst.toFixed(5)}   (Theoretical 1/(2π√6) = ${PSO_THEORETICAL_CONST.toFixed(5)})`,
        result: `Slope err = ${summary.constErrorPct!.toFixed(2)}%`,
      });
      steps.push({
        title: '4. Formula Verification on Latest Setting & Mean Error',
        expression: `f_theory = 1 / (2π × ${last.rKohm.toFixed(1)}×10³ × ${last.cNf.toFixed(1)}×10⁻⁹ × √6) = ${fTh.toFixed(1)} Hz  (row err ${errLatest.toFixed(2)}%)`,
        result: `Mean error = ${summary.meanFreqErrorPct!.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || !summary.fit || summary.latestMeasuredHz === null) return [];
    return [
      `Latest Setting Frequency: f_measured = ${summary.latestMeasuredHz.toFixed(1)} Hz vs f_theory = ${summary.latestTheoreticalHz!.toFixed(1)} Hz`,
      `Experimental Slope Constant: ${summary.fit.experimentalConst.toFixed(5)} vs Theoretical 1/(2π√6) = ${PSO_THEORETICAL_CONST.toFixed(5)}`,
      `Mean Percentage Error vs Formula: ${summary.meanFreqErrorPct!.toFixed(2)}%`,
    ];
  }, [summary]);

  // PDF Report data
  const reportTableHeaders = ['R (kΩ)', 'C (nF)', '1/(RC) (×10³ s⁻¹)', 'Period T (ms)', 'Measured f (Hz)'];
  const reportTableRows = readings.map((r) => [
    r.rKohm.toFixed(1),
    r.cNf.toFixed(1),
    r.invRcKPerSec.toFixed(3),
    r.periodMs.toFixed(r.periodMs >= 10 ? 2 : 3),
    r.measuredFreqHz.toFixed(1),
  ]);

  const reportGraph: PrintGraphConfig | undefined =
    readings.length >= 2
      ? {
          title: 'Phase Shift Oscillator: Measured Frequency f vs 1 / (R C)',
          xLabel: '1 / (R C) (× 10³ s⁻¹)',
          yLabel: 'Measured Frequency f (Hz)',
          series: [
            {
              name: 'Measured Frequency f = 1/T',
              kind: 'scatter',
              color: '#059669',
              points: [...readings]
                .sort((a, b) => a.invRcKPerSec - b.invRcKPerSec)
                .map((r) => ({ x: r.invRcKPerSec, y: r.measuredFreqHz })),
            },
          ],
        }
      : undefined;

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'DC ON' : 'OFF'}
        </span>
        <span className="text-amber-300">R={live.isValidInput ? live.rKohm.toFixed(1) : '—'}k</span>
        <span className="text-emerald-300">
          {powerOn && live.isValidInput ? `${live.measuredFreqHz.toFixed(0)}Hz` : '—'}
        </span>
        <span className="text-slate-300" data-testid="pso-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setRInput(nextRPreset.toFixed(1))}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Set R={nextRPreset.toFixed(1)}k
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
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Phase Shift Oscillator"
      subtitle="Three-Section RC Phase-Shift Sine-Wave Oscillator & f = 1 / (2π R C √6)"
      footerFormula={PHASE_SHIFT_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="pso-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {PHASE_SHIFT_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Phase Shift Oscillator"
          subtitle="Three-Section RC Phase-Shift Sine-Wave Oscillator"
          tableHeading="Observation Table: RC Phase-Shift Oscillator Period and Frequency"
          content={PHASE_SHIFT_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.fit && summary.latestMeasuredHz !== null
              ? [
                  {
                    label: 'Latest Measured Frequency f',
                    value: `${summary.latestMeasuredHz.toFixed(1)} Hz (Theory: ${summary.latestTheoreticalHz!.toFixed(1)} Hz)`,
                  },
                  {
                    label: 'Experimental Slope Constant',
                    value: `${summary.fit.experimentalConst.toFixed(5)} (Theory 1/(2π√6) = ${PSO_THEORETICAL_CONST.toFixed(5)})`,
                  },
                  {
                    label: 'Mean Percentage Error',
                    value: `${summary.meanFreqErrorPct!.toFixed(2)}%`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record at least 3 distinct R–C combinations to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <PhaseShiftOscillatorSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-semibold text-white">
              RC Phase-Shift Network & Supply Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Setup
          </button>
        </div>

        {/* Row 1: Power + Stage */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. DC Power Supply ({stageId === 'opamp-741' ? '±12 V' : '+12 V'})
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="pso-power-toggle"
              className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg font-mono text-sm font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-900/60'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'DC Power ON' : 'DC Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pso-stage-select" className="block text-xs font-mono text-slate-400">
              2. Inverting Amplifier Stage
            </label>
            <select
              id="pso-stage-select"
              data-testid="pso-stage-select"
              value={stageId}
              onChange={(e) => handleSelectStage(e.target.value as PsoStageId)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-400"
            >
              {(Object.keys(PSO_STAGES) as PsoStageId[]).map((id) => (
                <option key={id} value={id}>
                  {PSO_STAGES[id].safeLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stage Change Freeze Warning */}
        {summary.stageMismatch && summary.recordedStageId && (
          <div
            data-testid="pso-constant-warning"
            className="rounded-lg border border-amber-500/50 bg-amber-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your {readings.length} recorded reading{readings.length === 1 ? '' : 's'} and Result remain visible and frozen under{' '}
                <strong>{PSO_STAGES[summary.recordedStageId].safeLabel}</strong>. Restore the recorded stage to add more rows, or clear the table to start a new dataset.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreStage}
              data-testid="pso-restore-setup"
              className="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Stage
            </button>
          </div>
        )}

        {/* Row 2: Student-Entered R (kΩ) and C (nF) with Quick Presets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-slate-800/80">
          <div className="space-y-2">
            <label htmlFor="pso-r-input" className="block text-xs font-mono text-slate-400">
              3. Feedback Resistor R — Student Entry ({PSO_R_MIN_KOHM}–{PSO_R_MAX_KOHM} kΩ)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="pso-r-input"
                data-testid="pso-r-input"
                type="number"
                step="0.1"
                min={PSO_R_MIN_KOHM}
                max={PSO_R_MAX_KOHM}
                value={rInput}
                onChange={(e) => setRInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">kΩ</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {PSO_R_PRESETS_KOHM.map((rVal) => (
                <button
                  key={rVal}
                  type="button"
                  onClick={() => {
                    setRInput(rVal.toFixed(1));
                    setStatusMessage(`Set RC ladder resistors to R = ${rVal.toFixed(1)} kΩ.`);
                  }}
                  data-testid={`pso-r-preset-${rVal.toFixed(1)}`}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono border cursor-pointer ${
                    Math.abs(parsedR - rVal) < 0.05
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {rVal.toFixed(1)} kΩ
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="pso-c-input" className="block text-xs font-mono text-slate-400">
              4. Feedback Capacitor C — Student Entry ({PSO_C_MIN_NF}–{PSO_C_MAX_NF} nF)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="pso-c-input"
                data-testid="pso-c-input"
                type="number"
                step="0.1"
                min={PSO_C_MIN_NF}
                max={PSO_C_MAX_NF}
                value={cInput}
                onChange={(e) => setCInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-sky-300 font-mono focus:outline-none focus:border-sky-400"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">nF</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {PSO_C_PRESETS_NF.map((cVal) => (
                <button
                  key={cVal}
                  type="button"
                  onClick={() => {
                    setCInput(cVal.toFixed(1));
                    setStatusMessage(`Set RC ladder capacitors to C = ${cVal.toFixed(1)} nF.`);
                  }}
                  data-testid={`pso-c-preset-${cVal.toFixed(1)}`}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono border cursor-pointer ${
                    Math.abs(parsedC - cVal) < 0.05
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {cVal.toFixed(1)} nF
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Status Message + Record Button */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono min-h-[1.25rem]">
            {statusMessage ? (
              <span className="text-amber-200" data-testid="pso-status-msg">
                {statusMessage}
              </span>
            ) : !validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) ? (
              <span className="text-slate-400" data-testid="pso-gate-reason">
                {validation.reason}
              </span>
            ) : (
              <span className="text-emerald-300" data-testid="pso-gate-reason">
                Oscillating steadily: T = {live.periodMs.toFixed(live.periodMs >= 10 ? 2 : 3)} ms → f = {live.measuredFreqHz.toFixed(1)} Hz. Ready to record.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="pso-add-reading"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Period & Frequency
          </button>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — RC Phase-Shift Oscillation Period & Frequency
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="pso-readings-progress"
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                summary.isUnlocked
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (min{' '}
              {summary.minReadingsRequired})
            </span>
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="pso-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">R (kΩ)</th>
                <th className="py-2.5 px-3">C (nF)</th>
                <th className="py-2.5 px-3">1/(RC) (×10³ s⁻¹)</th>
                <th className="py-2.5 px-3">Period T (ms)</th>
                <th className="py-2.5 px-3">Measured f (Hz)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs sm:text-sm divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch ON the DC supply, enter R and C values, and record the oscilloscope period T across at least 3 distinct R–C settings.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-bold">{r.rKohm.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-sky-300">{r.cNf.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{r.invRcKPerSec.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-slate-200">
                      {r.periodMs.toFixed(r.periodMs >= 10 ? 2 : 3)}
                    </td>
                    <td className="py-2.5 px-3 text-emerald-300 font-bold">
                      {r.measuredFreqHz.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading R=${r.rKohm.toFixed(1)} kOhm C=${r.cNf.toFixed(1)} nF`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graph */}
      <PhaseShiftGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={PHASE_SHIFT_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record at least 3 distinct R–C settings above to compute measured frequency f = 1/T, best-fit slope df/d(1/RC), and percentage error against 1/(2π R C √6)."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.stageMismatch && summary.recordedStageId ? (
            <span>
              <strong>
                Frozen on recorded stage ({PSO_STAGES[summary.recordedStageId].safeLabel}):
              </strong>{' '}
              The selector now shows {PSO_STAGES[stageId].safeLabel}, but your readings and oscillator results remain visible and frozen under the recorded stage.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Measured Frequency (Latest Setting)',
            value:
              summary.isUnlocked && summary.latestMeasuredHz !== null
                ? `${summary.latestMeasuredHz.toFixed(1)} Hz`
                : '—',
            subValue:
              summary.isUnlocked && summary.latestTheoreticalHz !== null
                ? `Formula 1/(2πRC√6) = ${summary.latestTheoreticalHz.toFixed(1)} Hz`
                : 'Revealed after 3+ distinct R–C readings',
            tone: 'emerald',
            testId: 'pso-result-freq',
          },
          {
            label: 'Slope Constant df / d(1/RC)',
            value:
              summary.isUnlocked && summary.fit
                ? summary.fit.experimentalConst.toFixed(5)
                : '—',
            subValue:
              summary.isUnlocked && summary.constErrorPct !== null
                ? `Theory 1/(2π√6) = ${PSO_THEORETICAL_CONST.toFixed(5)} (${summary.constErrorPct.toFixed(2)}% err)`
                : 'Verified from linear regression slope',
            tone: 'amber',
            testId: 'pso-result-slope',
          },
          {
            label: 'Mean Error vs Formula',
            value:
              summary.isUnlocked && summary.meanFreqErrorPct !== null
                ? `${summary.meanFreqErrorPct.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.recordedStageId
                ? PSO_STAGES[summary.recordedStageId].revealedLabel
                : `${summary.totalReadings} recorded (min ${summary.minReadingsRequired})`,
            tone: 'sky',
            testId: 'pso-result-err',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.fit && summary.meanFreqErrorPct !== null ? (
            <p>
              <strong className="text-slate-100">Formula Verification:</strong> Across{' '}
              {summary.totalReadings} distinct RC settings, the linear slope constant{' '}
              <span className="font-mono text-emerald-300">
                {summary.fit.experimentalConst.toFixed(5)}
              </span>{' '}
              matches theoretical{' '}
              <span className="font-mono text-amber-300">
                1 / (2π √6) = {PSO_THEORETICAL_CONST.toFixed(5)}
              </span>{' '}
              with mean frequency error{' '}
              <span className="font-mono text-sky-300">
                {summary.meanFreqErrorPct.toFixed(2)}%
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={PHASE_SHIFT_PRECAUTIONS} />

      {/* Viva Voce (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading="Viva Voce — Phase Shift Oscillator"
        questions={PHASE_SHIFT_VIVA}
      />
    </ExperimentShell>
  );
};
