import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Minus,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
  Zap,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { FranckHertzGraph } from '../components/FranckHertzGraph';
import { FranckHertzSvg } from '../components/FranckHertzSvg';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  FH_PRECAUTIONS,
  FH_REPORT,
  FH_TEXTS,
  FH_VIVA,
} from '../data/content/franck-hertz-experiment';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  FH_MIN_PEAKS,
  FH_MIN_READINGS,
  FH_TUBES,
  FH_TUBE_LIST,
  FhReading,
  FhTubeId,
  computeFhLiveState,
  computeFhSummary,
  createFhReading,
  validateFhReading,
} from '../utils/franckHertz';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'franck-hertz-experiment';

export const FranckHertzPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<FhReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${Math.round(r.acceleratingVoltageV * 10)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        tubeId: (readings[0]?.tubeId ?? 'hg') as FhTubeId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [tubeId, setTubeId] = useState<FhTubeId>(initialSettings.tubeId);
  const [acceleratingVoltageV, setAcceleratingVoltageV] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { tubeId });

  const spec = FH_TUBES[tubeId];

  const live = useMemo(
    () => computeFhLiveState({ powerOn, tubeId, acceleratingVoltageV }),
    [powerOn, tubeId, acceleratingVoltageV]
  );

  const validation = useMemo(() => validateFhReading(live, readings), [live, readings]);
  const summary = useMemo(() => computeFhSummary(readings, tubeId), [readings, tubeId]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Franck-Hertz heater oven and accelerating supply switched ON (${spec.shortName}).`
          : 'Franck-Hertz heater oven and accelerating supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectTube = (nextTube: FhTubeId) => {
    setTubeId(nextTube);
    setAcceleratingVoltageV(0);
    if (readings.length > 0 && readings[0].tubeId !== nextTube) {
      setStatusMessage(
        'Franck-Hertz tube changed after recording. Existing rows and Result stay visible and frozen under the recorded tube.'
      );
    } else {
      setStatusMessage(`Installed ${FH_TUBES[nextTube].safeLabel}.`);
    }
  };

  const handleStepVoltage = (delta: number) => {
    setAcceleratingVoltageV((prev) => {
      const next = Math.max(0, Math.min(spec.maxVoltageV, Math.round((prev + delta) * 10) / 10));
      return next;
    });
  };

  const handleRestoreSetup = () => {
    if (summary.recordedTubeId) {
      setTubeId(summary.recordedTubeId);
      setStatusMessage(`Restored recorded tube (${FH_TUBES[summary.recordedTubeId].safeLabel}).`);
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createFhReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded V = ${row.acceleratingVoltageV.toFixed(1)} V · I_c = ${row.collectorCurrentNa.toFixed(2)} nA (${row.feature === 'peak' ? 'Peak' : row.feature === 'dip' ? 'Dip' : 'Sweep point'}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all Franck-Hertz readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setAcceleratingVoltageV(0);
    setStatusMessage('Franck-Hertz bench reset. Power supply is OFF.');
  };

  const recordedTube = FH_TUBES[summary.recordedTubeId ?? tubeId];

  const peakIdSet = useMemo(
    () => new Set(summary.detectedPeaks.map((p) => p.id)),
    [summary.detectedPeaks]
  );
  const dipIdSet = useMemo(
    () => new Set(summary.detectedDips.map((d) => d.id)),
    [summary.detectedDips]
  );

  const resolveFeatureTag = (r: FhReading): 'peak' | 'dip' | 'sweep' => {
    if (peakIdSet.has(r.id) || r.feature === 'peak') return 'peak';
    if (dipIdSet.has(r.id) || r.feature === 'dip') return 'dip';
    return 'sweep';
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (summary.detectedPeaks.length > 0) {
      const pkList = summary.detectedPeaks
        .map((p, idx) => `V_{p${idx + 1}} = ${p.acceleratingVoltageV.toFixed(1)} V`)
        .join(',  ');
      steps.push({
        title: '1. Identified Current Peak Voltages from I–V Observations',
        expression: pkList,
        result: `${summary.detectedPeaks.length} peak(s) located`,
      });
    }

    if (summary.spacings.length > 0 && summary.meanExcitationV !== null && summary.errorPct !== null) {
      const diffExpr = summary.spacings
        .map((s, idx) => `ΔV_${idx + 1} = ${s.toV.toFixed(1)} − ${s.fromV.toFixed(1)} = ${s.deltaV.toFixed(2)} V`)
        .join('  ·  ');
      steps.push({
        title: '2. Successive Peak Spacings ΔV = V_{p,n+1} − V_{p,n}',
        expression: diffExpr,
        result: `${summary.spacings.length} spacing(s) computed`,
      });

      const sumStr = summary.spacings.map((s) => s.deltaV.toFixed(2)).join(' + ');
      steps.push({
        title: '3. Mean First Excitation Potential & Excitation Energy',
        expression: `Mean ΔV = (${sumStr}) / ${summary.spacings.length}`,
        result: `ΔV = ${summary.meanExcitationV.toFixed(2)} V  (ΔE = ${summary.meanExcitationV.toFixed(2)} eV)`,
      });

      steps.push({
        title: '4. Percentage Error vs Accepted Atomic Excitation Value',
        expression: `% Error = |${summary.meanExcitationV.toFixed(2)} − ${summary.acceptedExcitationV.toFixed(2)}| / ${summary.acceptedExcitationV.toFixed(2)} × 100%`,
        result: `${summary.errorPct.toFixed(2)}% error`,
      });
    }

    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.meanExcitationV === null || summary.errorPct === null) {
      return [];
    }
    return [
      `First Excitation Potential: ΔV = ${summary.meanExcitationV.toFixed(2)} V (Excitation Energy ΔE = ${summary.meanExcitationV.toFixed(2)} eV)`,
      `Accepted (${recordedTube.shortName}): ${summary.acceptedExcitationV.toFixed(2)} V · Percentage Error = ${summary.errorPct.toFixed(2)}%`,
    ];
  }, [summary, recordedTube.shortName]);

  const reportTableHeaders = ['Accelerating V (V)', 'Collector Current I (nA)', 'Observed Feature'];
  const reportTableRows = summary.sortedReadings.map((r) => {
    const tag = resolveFeatureTag(r);
    return [
      r.acceleratingVoltageV.toFixed(1),
      r.collectorCurrentNa.toFixed(2),
      tag === 'peak' ? 'Peak' : tag === 'dip' ? 'Dip' : 'Sweep',
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r) => ({
      x: r.acceleratingVoltageV,
      y: r.collectorCurrentNa,
    }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Collector Current I(V)', kind: 'line', color: '#0284c7', points: pts },
    ];
    if (summary.detectedPeaks.length > 0) {
      series.push({
        name: 'Current Peaks',
        kind: 'scatter',
        color: '#d97706',
        points: summary.detectedPeaks.map((p) => ({
          x: p.acceleratingVoltageV,
          y: p.collectorCurrentNa,
        })),
      });
    }
    return {
      title: `Franck-Hertz Curve (${recordedTube.shortName}): Collector Current I (nA) vs Voltage V (V)`,
      xLabel: 'Accelerating Voltage V (V)',
      yLabel: 'Collector Current I (nA)',
      series,
    };
  }, [summary, recordedTube.shortName]);

  const stepFine = spec.stepV;
  const stepCoarse = tubeId === 'hg' ? 1.0 : 2.0;

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-amber-300">V={acceleratingVoltageV.toFixed(1)}V</span>
        <span className="text-emerald-300">
          {powerOn ? `${live.collectorCurrentNa.toFixed(1)}nA` : '—'}
        </span>
        <span className="text-slate-300" data-testid="fh-mobile-progress">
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
          onClick={() => handleStepVoltage(stepCoarse)}
          className="px-3 py-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          +{stepCoarse.toFixed(0)}V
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
      title="Franck-Hertz Experiment"
      subtitle="Quantized Atomic Excitation · Collector Current I vs Accelerating Voltage V"
      footerFormula={FH_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="fh-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {FH_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Franck-Hertz Experiment"
          subtitle={`${recordedTube.shortName} · Oven ${recordedTube.ovenTempLabel}`}
          tableHeading="Observation Table: Accelerating Voltage V & Collector Current I"
          content={FH_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.meanExcitationV !== null && summary.errorPct !== null
              ? [
                  {
                    label: 'First Excitation Potential ΔV',
                    value: `${summary.meanExcitationV.toFixed(2)} V (Accepted ${summary.acceptedExcitationV.toFixed(2)} V · ${summary.errorPct.toFixed(2)}% err)`,
                  },
                  {
                    label: 'First Excitation Energy ΔE',
                    value: `${summary.meanExcitationV.toFixed(2)} eV (${summary.detectedPeaks.length} peaks measured)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 voltage readings including ≥2 successive peaks to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <FranckHertzSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Franck-Hertz Tube & Accelerating Voltage Sweep Controls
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
              1. Tube Heater Oven & Accelerating DC Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="fh-power-toggle"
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
            <label htmlFor="fh-tube-select" className="block text-xs font-mono text-slate-400">
              2. Gas-Filled Franck-Hertz Tube
            </label>
            <select
              id="fh-tube-select"
              value={tubeId}
              onChange={(e) => handleSelectTube(e.target.value as FhTubeId)}
              data-testid="fh-tube-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {FH_TUBE_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.safeLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="fh-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Tube changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under the recorded tube. Restore the recorded tube to add more readings,
                or clear the table to start a new sweep.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="fh-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Tube
            </button>
          </div>
        )}

        {/* Accelerating Voltage Slider & Fine Step Controls */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="fh-v-slider" className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              3. Accelerating Voltage V (0.0–{spec.maxVoltageV.toFixed(1)} V · watch picoammeter for peaks & dips)
            </label>
            <div className="flex items-center gap-3 text-sm font-mono font-bold">
              <span className="text-amber-300">V = {acceleratingVoltageV.toFixed(1)} V</span>
              <span className="text-emerald-300" data-testid="fh-live-current">
                I = {powerOn ? `${live.collectorCurrentNa.toFixed(2)} nA` : '—'}
              </span>
              {powerOn && (
                <span
                  className={
                    live.feature === 'peak'
                      ? 'text-emerald-300'
                      : live.feature === 'dip'
                        ? 'text-amber-300'
                        : 'text-sky-300'
                  }
                  data-testid="fh-live-trend"
                >
                  {live.trendLabel}
                </span>
              )}
            </div>
          </div>

          <input
            id="fh-v-slider"
            type="range"
            min={0}
            max={spec.maxVoltageV}
            step={spec.stepV}
            value={acceleratingVoltageV}
            onChange={(e) => setAcceleratingVoltageV(Number(e.target.value))}
            data-testid="fh-v-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {[-stepCoarse, -stepFine, stepFine, stepCoarse].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => handleStepVoltage(delta)}
                data-testid={`fh-v-step-${delta > 0 ? 'plus' : 'minus'}-${Math.abs(delta)}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400 cursor-pointer"
              >
                {delta > 0 ? <Plus className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                {Math.abs(delta).toFixed(1)} V
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAcceleratingVoltageV(0)}
              className="px-2.5 py-1 rounded-md text-xs font-mono border border-slate-700 bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
            >
              Reset 0.0 V
            </button>
          </div>
        </div>

        {/* Status / Gate Reason (never duplicate identical power-off warning) */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="fh-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              validation.reason !== statusMessage &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="fh-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="fh-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Point (V = {acceleratingVoltageV.toFixed(1)} V)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="fh-readings-progress">
            Points: <strong className="text-amber-300">{summary.totalReadings}</strong>/{FH_MIN_READINGS}+ · Peaks:{' '}
            <strong className={summary.detectedPeaks.length >= FH_MIN_PEAKS ? 'text-emerald-300' : 'text-amber-300'}>
              {summary.detectedPeaks.length}
            </strong>/{FH_MIN_PEAKS}+ required
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Accelerating Voltage V & Collector Current I
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="fh-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Accelerating V (V)</th>
                  <th className="py-2.5 px-3">Collector I (nA)</th>
                  <th className="py-2.5 px-3">Feature</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch Power ON, sweep accelerating voltage V to capture peaks and dips on the picoammeter, and record ≥3 points (including ≥2 successive peaks).
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => {
                    const tag = resolveFeatureTag(r);
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-amber-300 font-semibold">
                          {r.acceleratingVoltageV.toFixed(1)}
                        </td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">
                          {r.collectorCurrentNa.toFixed(2)}
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={
                              tag === 'peak'
                                ? 'text-amber-300 font-bold'
                                : tag === 'dip'
                                  ? 'text-sky-300 font-semibold'
                                  : 'text-slate-400'
                            }
                          >
                            {tag === 'peak' ? 'Peak ▲' : tag === 'dip' ? 'Dip ▼' : 'Sweep'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete reading for ${r.acceleratingVoltageV.toFixed(1)} V`}
                            className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live Graph */}
      <FranckHertzGraph summary={summary} activeTubeId={tubeId} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="ΔV = V_{p,n+1} − V_{p,n}  ·  First Excitation Energy ΔE = e ΔV (eV)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        locked={!summary.isUnlocked}
        lockMessage={summary.unlockReason ?? undefined}
        emptyText="Sweep the accelerating voltage and record at least 3 distinct points including 2 or more successive current peaks to determine the excitation potential."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={FH_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel={`distinct voltage points including ≥${FH_MIN_PEAKS} current peaks (peaks: ${summary.detectedPeaks.length}/${FH_MIN_PEAKS}+)`}
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded tube:</strong> {summary.mismatchDetail} Your readings and
              excitation potential result stay visible and frozen under the recorded tube.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'First Excitation Potential ΔV',
            value:
              summary.isUnlocked && summary.meanExcitationV !== null
                ? `${summary.meanExcitationV.toFixed(2)} V`
                : '—',
            subValue:
              summary.isUnlocked && summary.errorPct !== null
                ? `(Accepted ${summary.acceptedExcitationV.toFixed(2)} V · ${summary.errorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'fh-result-dv',
          },
          {
            label: 'First Excitation Energy ΔE',
            value:
              summary.isUnlocked && summary.meanExcitationV !== null
                ? `${summary.meanExcitationV.toFixed(2)} eV`
                : '—',
            subValue:
              summary.isUnlocked
                ? `(${summary.detectedPeaks.length} peaks · ${summary.spacings.length} spacing interval${summary.spacings.length === 1 ? '' : 's'})`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'fh-result-de',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedTubeId ? (
            <p>
              <strong className="text-slate-100">Atomic Transition Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {FH_TUBES[summary.recordedTubeId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={FH_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Franck-Hertz Experiment"
        questions={FH_VIVA}
      />
    </ExperimentShell>
  );
};
