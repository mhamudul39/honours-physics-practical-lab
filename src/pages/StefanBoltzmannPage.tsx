import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Plus,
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
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { StefanBoltzmannGraph } from '../components/StefanBoltzmannGraph';
import { StefanBoltzmannSvg } from '../components/StefanBoltzmannSvg';
import {
  SB_PRECAUTIONS,
  SB_REPORT,
  SB_TEXTS,
  SB_VIVA,
} from '../data/content/stefan-boltzmann-law';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  SB_ACCEPTED_EXPONENT,
  SB_ACCEPTED_SIGMA_1E8,
  SB_AMBIENT_TEMP_K,
  SB_EMITTERS,
  SB_EMITTER_LIST,
  SB_MIN_READINGS,
  SB_TEMP_MAX_K,
  SB_TEMP_MIN_K,
  SB_TEMP_PRESETS_K,
  SB_TEMP_STEP_K,
  SbEmitterId,
  SbReading,
  computeSbLiveState,
  computeSbSummary,
  createSbReading,
  validateSbReading,
} from '../utils/stefanBoltzmann';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'stefan-boltzmann-law';

export const StefanBoltzmannPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<SbReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${Math.round(r.temperatureK)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        emitterId: (readings[0]?.emitterId ?? 'emitter-a') as SbEmitterId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [emitterId, setEmitterId] = useState<SbEmitterId>(initialSettings.emitterId);
  const [temperatureK, setTemperatureK] = useState<number>(1200);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { emitterId });

  const spec = SB_EMITTERS[emitterId];

  const live = useMemo(
    () => computeSbLiveState({ powerOn, emitterId, temperatureK }),
    [powerOn, emitterId, temperatureK]
  );

  const validation = useMemo(() => validateSbReading(live, readings), [live, readings]);
  const summary = useMemo(() => computeSbSummary(readings, emitterId), [readings, emitterId]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `DC heater supply switched ON (${spec.shortName} heating to ${temperatureK} K).`
          : 'DC heater supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectEmitter = (nextEmitter: SbEmitterId) => {
    setEmitterId(nextEmitter);
    if (readings.length > 0 && readings[0].emitterId !== nextEmitter) {
      setStatusMessage(
        'Emitter changed after recording. Existing rows and Result stay visible and frozen under the recorded emitter.'
      );
    } else {
      setStatusMessage(`Installed ${SB_EMITTERS[nextEmitter].safeLabel}.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedEmitterId) {
      setEmitterId(summary.recordedEmitterId);
      setStatusMessage(`Restored recorded emitter (${SB_EMITTERS[summary.recordedEmitterId].shortName}).`);
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createSbReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded T = ${row.temperatureK} K · V = ${row.voltageV.toFixed(2)} V · I = ${row.currentA.toFixed(3)} A · P = ${row.powerW.toFixed(3)} W.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all Stefan-Boltzmann readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setTemperatureK(1200);
    setStatusMessage('Stefan-Boltzmann bench reset. DC heater supply is OFF.');
  };

  const recordedEmitter = SB_EMITTERS[summary.recordedEmitterId ?? emitterId];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const first = summary.sortedReadings[0];
    const recSpec = SB_EMITTERS[first.emitterId];
    const t4DiffSci = (Math.pow(first.temperatureK, 4) - Math.pow(SB_AMBIENT_TEMP_K, 4)) / 1e12;
    const steps: CalculationStep[] = [
      {
        title: '1. Steady-State Radiated Power P = V · I (First Reading)',
        expression: `P = ${first.voltageV.toFixed(2)} V × ${first.currentA.toFixed(3)} A  (at T = ${first.temperatureK} K)`,
        result: `P = ${first.powerW.toFixed(3)} W  ⇒  log₁₀(T) = ${first.log10T.toFixed(4)},  log₁₀(P) = ${first.log10P.toFixed(4)}`,
      },
      {
        title: '2. Individual Stefan-Boltzmann Constant σ (First Reading)',
        expression: `σ = P / [ε A (T⁴ − T₀⁴)] = ${first.powerW.toFixed(3)} / [${recSpec.emissivity.toFixed(2)} × (${recSpec.areaCm2.toFixed(2)}×10⁻⁴) × (${t4DiffSci.toFixed(3)}×10¹²)]`,
        result: `σ = ${first.sigma1e8.toFixed(3)} × 10⁻⁸ W m⁻² K⁻⁴`,
      },
    ];

    if (
      summary.isUnlocked &&
      summary.slopeExponentN !== null &&
      summary.exponentErrorPct !== null &&
      summary.meanSigma1e8 !== null &&
      summary.sigmaErrorPct !== null
    ) {
      steps.push({
        title: `3. Log-Log Slope Verification of Fourth-Power Law (${summary.distinctReadingsCount} Distinct Temperatures)`,
        expression: `n = Δ(log₁₀ P) / Δ(log₁₀ T)  (R² = ${summary.rSquared?.toFixed(4)})  vs theoretical n = ${SB_ACCEPTED_EXPONENT.toFixed(2)}`,
        result: `n = ${summary.slopeExponentN.toFixed(3)}  (${summary.exponentErrorPct.toFixed(2)}% error)`,
      });

      const sigSum = summary.sortedReadings.map((r) => r.sigma1e8.toFixed(3)).join(' + ');
      steps.push({
        title: '4. Mean Experimental Stefan-Boltzmann Constant σ',
        expression: `Mean σ = (${sigSum}) / ${summary.sortedReadings.length} × 10⁻⁸ W m⁻² K⁻⁴`,
        result: `σ = ${summary.meanSigma1e8.toFixed(3)} × 10⁻⁸ W m⁻² K⁻⁴`,
      });

      steps.push({
        title: '5. Percentage Error vs Accepted σ (5.670 × 10⁻⁸ W m⁻² K⁻⁴)',
        expression: `% Error = |${summary.meanSigma1e8.toFixed(3)} − ${SB_ACCEPTED_SIGMA_1E8.toFixed(3)}| / ${SB_ACCEPTED_SIGMA_1E8.toFixed(3)} × 100%`,
        result: `${summary.sigmaErrorPct.toFixed(2)}% error`,
      });
    }

    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.slopeExponentN === null ||
      summary.exponentErrorPct === null ||
      summary.meanSigma1e8 === null ||
      summary.sigmaErrorPct === null
    ) {
      return [];
    }
    return [
      `Power-Law Exponent (Slope of log₁₀ P vs log₁₀ T): n = ${summary.slopeExponentN.toFixed(3)} (Theoretical 4.00 · ${summary.exponentErrorPct.toFixed(2)}% error)`,
      `Stefan-Boltzmann Constant: σ = ${summary.meanSigma1e8.toFixed(3)} × 10⁻⁸ W m⁻² K⁻⁴ (Accepted 5.670 × 10⁻⁸ · ${summary.sigmaErrorPct.toFixed(2)}% error)`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'T (K)',
    'V (V)',
    'I (A)',
    'P = V·I (W)',
    'log₁₀(T)',
    'log₁₀(P)',
    'σ (×10⁻⁸)',
  ];
  const reportTableRows = summary.sortedReadings.map((r) => [
    `${r.temperatureK}`,
    r.voltageV.toFixed(2),
    r.currentA.toFixed(3),
    r.powerW.toFixed(3),
    r.log10T.toFixed(4),
    r.log10P.toFixed(4),
    r.sigma1e8.toFixed(3),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r) => ({ x: r.log10T, y: r.log10P }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured Points', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (
      summary.slopeExponentN !== null &&
      summary.interceptLogP !== null &&
      summary.xMinLogT !== null &&
      summary.xMaxLogT !== null
    ) {
      series.push({
        name: 'Linear Fit',
        kind: 'line',
        color: '#d97706',
        points: [
          { x: summary.xMinLogT, y: summary.slopeExponentN * summary.xMinLogT + summary.interceptLogP },
          { x: summary.xMaxLogT, y: summary.slopeExponentN * summary.xMaxLogT + summary.interceptLogP },
        ],
      });
    }
    return {
      title: `Stefan-Boltzmann Law (${recordedEmitter.shortName}): log₁₀(P) vs log₁₀(T)`,
      xLabel: 'log₁₀(T / K)',
      yLabel: 'log₁₀(P / W)',
      series,
    };
  }, [summary, recordedEmitter.shortName]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-amber-300">T={temperatureK}K</span>
        <span className="text-emerald-300">
          {powerOn ? `P=${live.powerW.toFixed(2)}W` : '—'}
        </span>
        <span className="text-slate-300" data-testid="sb-mobile-progress">
          {summary.totalReadings} pts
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
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-3 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record Reading
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Stefan-Boltzmann Law"
      subtitle="Fourth-Power Thermal Radiation Verification · log₁₀(P) vs log₁₀(T) & Constant σ"
      footerFormula={SB_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="sb-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SB_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Stefan-Boltzmann Law"
          subtitle={`${recordedEmitter.shortName} (A = ${recordedEmitter.areaCm2.toFixed(2)} cm², ε = ${recordedEmitter.emissivity.toFixed(2)}) · T₀ = ${SB_AMBIENT_TEMP_K} K`}
          tableHeading="Observation Table: Temperature T, Electrical Power P = V·I & σ"
          content={SB_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.slopeExponentN !== null &&
            summary.exponentErrorPct !== null &&
            summary.meanSigma1e8 !== null &&
            summary.sigmaErrorPct !== null
              ? [
                  {
                    label: 'Experimental Power-Law Exponent n (Slope)',
                    value: `${summary.slopeExponentN.toFixed(3)} (Theoretical 4.00 · ${summary.exponentErrorPct.toFixed(2)}% error)`,
                  },
                  {
                    label: 'Stefan-Boltzmann Constant σ',
                    value: `${summary.meanSigma1e8.toFixed(3)} × 10⁻⁸ W m⁻² K⁻⁴ (Accepted 5.670 × 10⁻⁸ · ${summary.sigmaErrorPct.toFixed(2)}% error)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct temperatures to verify Stefan-Boltzmann law.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <StefanBoltzmannSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Thermal Radiation Chamber & Heater Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. DC Heater Supply & Pyrometer Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="sb-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Power ON' : 'Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sb-emitter-select" className="block text-xs font-mono text-slate-400">
              2. Thermal Radiator / Emitter
            </label>
            <select
              id="sb-emitter-select"
              value={emitterId}
              onChange={(e) => handleSelectEmitter(e.target.value as SbEmitterId)}
              data-testid="sb-emitter-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {SB_EMITTER_LIST.map((em) => (
                <option key={em.id} value={em.id}>
                  {em.safeLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="sb-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Emitter changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under the recorded emitter. Restore {recordedEmitter.shortName} to add
                more readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="sb-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Emitter
            </button>
          </div>
        )}

        {/* Temperature Slider & Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="sb-t-slider" className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              3. Emitter Absolute Temperature T ({SB_TEMP_MIN_K}–{SB_TEMP_MAX_K} K)
            </label>
            <div className="flex items-center gap-3 text-sm font-mono font-bold">
              <span className="text-amber-300">T = {temperatureK} K</span>
              <span className="text-emerald-300" data-testid="sb-live-power">
                P = {powerOn ? `${live.powerW.toFixed(3)} W` : '—'}
              </span>
            </div>
          </div>

          <input
            id="sb-t-slider"
            type="range"
            min={SB_TEMP_MIN_K}
            max={SB_TEMP_MAX_K}
            step={SB_TEMP_STEP_K}
            value={temperatureK}
            onChange={(e) => setTemperatureK(Number(e.target.value))}
            data-testid="sb-t-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {SB_TEMP_PRESETS_K.map((presetT) => (
              <button
                key={presetT}
                type="button"
                onClick={() => setTemperatureK(presetT)}
                data-testid={`sb-t-preset-${presetT}`}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                  temperatureK === presetT
                    ? 'bg-amber-950/80 border-amber-400 text-amber-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60'
                }`}
              >
                {presetT} K
              </button>
            ))}
          </div>
        </div>

        {/* Status / Gate Reason */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="sb-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="sb-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="sb-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Reading (T = {temperatureK} K)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="sb-readings-progress">
            Recorded readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {SB_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Absolute Temperature T & Radiated Power P
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="sb-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">T (K)</th>
                  <th className="py-2.5 px-3">V (V)</th>
                  <th className="py-2.5 px-3">I (A)</th>
                  <th className="py-2.5 px-3">P = V·I (W)</th>
                  <th className="py-2.5 px-3">log₁₀(T)</th>
                  <th className="py-2.5 px-3">log₁₀(P)</th>
                  <th className="py-2.5 px-3">σ (×10⁻⁸)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch Power ON, select emitter temperatures from 1000 K to 2200 K, and record at least 3 distinct points.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 text-amber-300 font-semibold">{r.temperatureK}</td>
                      <td className="py-2 px-3 text-sky-300">{r.voltageV.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-200">{r.currentA.toFixed(3)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.powerW.toFixed(3)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.log10T.toFixed(4)}</td>
                      <td className="py-2 px-3 text-amber-200">{r.log10P.toFixed(4)}</td>
                      <td className="py-2 px-3 text-emerald-200">{r.sigma1e8.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for ${r.temperatureK} K`}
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

      {/* Live Graph */}
      <StefanBoltzmannGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="P = V I = ε σ A (T⁴ − T₀⁴)   ·   log₁₀(P) = n log₁₀(T) + C   (verify n ≈ 4.00)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record at least 3 distinct absolute temperatures to verify the Stefan-Boltzmann fourth-power law and determine σ."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={SB_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct absolute temperature readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded emitter:</strong> {summary.mismatchDetail} Your readings
              and Stefan-Boltzmann result stay visible and frozen under {recordedEmitter.shortName}.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Power-Law Exponent n (Slope)',
            value:
              summary.isUnlocked && summary.slopeExponentN !== null
                ? `${summary.slopeExponentN.toFixed(3)}`
                : '—',
            subValue:
              summary.isUnlocked && summary.exponentErrorPct !== null
                ? `(Theoretical 4.00 · ${summary.exponentErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'sb-result-exponent',
          },
          {
            label: 'Stefan-Boltzmann Constant σ',
            value:
              summary.isUnlocked && summary.meanSigma1e8 !== null
                ? `${summary.meanSigma1e8.toFixed(3)} × 10⁻⁸ W m⁻² K⁻⁴`
                : '—',
            subValue:
              summary.isUnlocked && summary.sigmaErrorPct !== null
                ? `(Accepted ${SB_ACCEPTED_SIGMA_1E8.toFixed(3)} × 10⁻⁸ · ${summary.sigmaErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'sb-result-sigma',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.rSquared !== null ? (
            <p>
              <strong className="text-slate-100">Fourth-Power Verification:</strong> Log-log linear
              fit on <span className="font-mono text-amber-300">{recordedEmitter.shortName}</span>{' '}
              gives <span className="font-mono text-emerald-300">R² = {summary.rSquared.toFixed(4)}</span>{' '}
              across {summary.distinctReadingsCount} distinct temperatures.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={SB_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Stefan-Boltzmann Law"
        questions={SB_VIVA}
      />
    </ExperimentShell>
  );
};
