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
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { OpAmpIntDiffGraph } from '../components/OpAmpIntDiffGraph';
import { OpAmpIntDiffSvg } from '../components/OpAmpIntDiffSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  OPAMP_INTDIFF_PRECAUTIONS,
  OPAMP_INTDIFF_REPORT,
  OPAMP_INTDIFF_TEXTS,
  OPAMP_INTDIFF_VIVA,
} from '../data/content/op-amp-integrator-differentiator';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  OPAMP_FREQ_PRESETS,
  OPAMP_INTDIFF_MIN_READINGS,
  OPAMP_INTDIFF_MODES,
  OPAMP_INTDIFF_MODE_LIST,
  OPAMP_INTDIFF_RC_LIST,
  OPAMP_INTDIFF_RC_PRESETS,
  OPAMP_WAVEFORMS,
  OPAMP_WAVEFORM_LIST,
  OpAmpIntDiffMode,
  OpAmpIntDiffReading,
  OpAmpRcPresetId,
  OpAmpWaveform,
  computeOpAmpIntDiffLiveState,
  computeOpAmpIntDiffSummary,
  createOpAmpIntDiffReading,
  validateOpAmpIntDiffReading,
} from '../utils/opAmpIntDiff';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'op-amp-integrator-differentiator';

export const OpAmpIntDiffPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<OpAmpIntDiffReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) =>
        `${r.rcPresetId}-${r.mode}-${r.waveform}-${r.freqHz}-${r.vInPeak.toFixed(2)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (readings[0]?.mode ?? 'integrator') as OpAmpIntDiffMode,
        waveform: (readings[0]?.waveform ?? 'square') as OpAmpWaveform,
        rcPresetId: (readings[0]?.rcPresetId ?? 'rc-100us') as OpAmpRcPresetId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<OpAmpIntDiffMode>(initialSettings.mode);
  const [waveform, setWaveform] = useState<OpAmpWaveform>(initialSettings.waveform);
  const [rcPresetId, setRcPresetId] = useState<OpAmpRcPresetId>(initialSettings.rcPresetId);
  const [freqHz, setFreqHz] = useState<number>(1000);
  const [vInPeak, setVInPeak] = useState<number>(1.0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode, waveform, rcPresetId });

  const live = useMemo(
    () =>
      computeOpAmpIntDiffLiveState({
        powerOn,
        mode,
        waveform,
        rcPresetId,
        freqHz,
        vInPeak,
      }),
    [powerOn, mode, waveform, rcPresetId, freqHz, vInPeak]
  );

  const validation = useMemo(
    () => validateOpAmpIntDiffReading(live, readings),
    [live, readings]
  );
  const summary = useMemo(
    () => computeOpAmpIntDiffSummary(readings, rcPresetId),
    [readings, rcPresetId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `±15 V Dual DC Power Supply switched ON (${OPAMP_INTDIFF_MODES[mode].shortName}, ${OPAMP_WAVEFORMS[waveform].shortName}).`
          : '±15 V Dual DC Power Supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: OpAmpIntDiffMode) => {
    setMode(nextMode);
    setStatusMessage(
      `Configured circuit as IC 741 ${OPAMP_INTDIFF_MODES[nextMode].shortName}.`
    );
  };

  const handleSelectWaveform = (nextWave: OpAmpWaveform) => {
    setWaveform(nextWave);
    setStatusMessage(
      `Function generator set to ${OPAMP_WAVEFORMS[nextWave].label} (${freqHz} Hz, ${vInPeak.toFixed(2)} V peak).`
    );
  };

  const handleSelectRcPreset = (nextRc: OpAmpRcPresetId) => {
    setRcPresetId(nextRc);
    if (readings.length > 0 && readings[0].rcPresetId !== nextRc) {
      setStatusMessage(
        'RC time-constant preset changed after recording. Existing rows and Result stay visible and frozen under the recorded RC network.'
      );
    } else {
      setStatusMessage(
        `RC network set to ${OPAMP_INTDIFF_RC_PRESETS[nextRc].shortLabel}.`
      );
    }
  };

  const handleRestoreRc = () => {
    if (summary.recordedRcPresetId) {
      setRcPresetId(summary.recordedRcPresetId);
      setStatusMessage(
        `Restored recorded RC network (${OPAMP_INTDIFF_RC_PRESETS[summary.recordedRcPresetId].shortLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record waveform reading yet.');
      return;
    }
    const row = createOpAmpIntDiffReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded ${OPAMP_INTDIFF_MODES[row.mode].shortName}: ${OPAMP_WAVEFORMS[row.waveform].shortName} → ${row.outputShape} at ${row.freqHz} Hz (V_out = ${row.vOutPeak.toFixed(3)} V, ${row.errorPct.toFixed(2)}% error).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed waveform observation row.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all integrator / differentiator readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setFreqHz(1000);
    setVInPeak(1.0);
    setStatusMessage('Integrator / Differentiator bench reset. ±15 V supply is OFF.');
  };

  const activeRcPreset = OPAMP_INTDIFF_RC_PRESETS[summary.recordedRcPresetId ?? rcPresetId];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0) return [];
    const last = summary.sortedReadings[summary.sortedReadings.length - 1];
    const modeName = OPAMP_INTDIFF_MODES[last.mode].shortName;
    const waveName = OPAMP_WAVEFORMS[last.waveform].shortName;

    let theoryFormula = '';
    if (last.mode === 'integrator') {
      if (last.waveform === 'square') {
        theoryFormula = `V_out(theory) = V_in / (4 f RC) = ${last.vInPeak.toFixed(2)} / (4 × ${last.freqHz} × ${last.rcSeconds.toExponential(1)})`;
      } else if (last.waveform === 'triangle') {
        theoryFormula = `V_out(theory) = V_in / (8 f RC) = ${last.vInPeak.toFixed(2)} / (8 × ${last.freqHz} × ${last.rcSeconds.toExponential(1)})`;
      } else {
        theoryFormula = `V_out(theory) = V_in / (2π f RC) = ${last.vInPeak.toFixed(2)} / (2π × ${last.freqHz} × ${last.rcSeconds.toExponential(1)})`;
      }
    } else if (last.waveform === 'triangle') {
      theoryFormula = `V_out(theory) = 4 f RC V_in = 4 × ${last.freqHz} × ${last.rcSeconds.toExponential(1)} × ${last.vInPeak.toFixed(2)}`;
    } else if (last.waveform === 'sine') {
      theoryFormula = `V_out(theory) = 2π f RC V_in = 2π × ${last.freqHz} × ${last.rcSeconds.toExponential(1)} × ${last.vInPeak.toFixed(2)}`;
    } else {
      theoryFormula = `V_out(theory) = (R / R_s) V_in = 5 × ${last.vInPeak.toFixed(2)} (stabilized step impulse)`;
    }

    const steps: CalculationStep[] = [
      {
        title: `1. Nominal RC Time Constant (${activeRcPreset.shortLabel})`,
        expression: `RC = R × C = (${activeRcPreset.rKohm.toFixed(1)} × 10³ Ω) × (${activeRcPreset.cMicroF} × 10⁻⁶ F)`,
        result: `${activeRcPreset.rcMs.toFixed(2)} ms  (f₀ = ${activeRcPreset.f0Hz} Hz)`,
      },
      {
        title: `2. Latest Reading Theoretical Peak (${modeName}: ${waveName} → ${last.outputShape})`,
        expression: theoryFormula,
        result: `Theory = ${last.theoreticalVoutPeak.toFixed(3)} V · Meas = ${last.vOutPeak.toFixed(3)} V`,
      },
      {
        title: '3. Single-Point Percentage Amplitude Error',
        expression: `% Error = |${last.vOutPeak.toFixed(3)} − ${last.theoreticalVoutPeak.toFixed(3)}| / ${last.theoreticalVoutPeak.toFixed(3)} × 100%`,
        result: `${last.errorPct.toFixed(2)}%`,
      },
    ];

    if (summary.isUnlocked && summary.meanErrorPct !== null) {
      if (summary.meanMeasuredRcMs !== null && summary.rcErrorPct !== null) {
        steps.push({
          title: `4. Empirical RC Time Constant & Mean Amplitude Error (${summary.distinctReadingsCount} Distinct Readings)`,
          expression: `Inferred RC = ${summary.meanMeasuredRcMs.toFixed(4)} ms vs nominal ${activeRcPreset.rcMs.toFixed(2)} ms (${summary.rcErrorPct.toFixed(2)}% RC error)`,
          result: `Mean V_out Error = ${summary.meanErrorPct.toFixed(2)}%`,
        });
      } else {
        steps.push({
          title: `4. Overall Mean Percentage Amplitude Error (${summary.distinctReadingsCount} Distinct Readings)`,
          expression: `Mean % Error = (Σ % Error_i) / ${summary.sortedReadings.length}`,
          result: `${summary.meanErrorPct.toFixed(2)}%`,
        });
      }
    }

    return steps;
  }, [summary, activeRcPreset]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.meanErrorPct === null) return [];
    const lines = [
      `Mean output amplitude error = ${summary.meanErrorPct.toFixed(2)}% across ${summary.distinctReadingsCount} distinct readings (${activeRcPreset.shortLabel}).`,
    ];
    const verifications: string[] = [];
    if (summary.squareToTriangleVerified) verifications.push('Square → Triangle (Integrator) verified');
    if (summary.triangleToSquareVerified) verifications.push('Triangle → Square (Differentiator) verified');
    if (summary.sinePhaseVerified) verifications.push('Sine ±90° phase shift observed');
    if (verifications.length > 0) lines.push(`${verifications.join(' · ')}.`);
    return lines;
  }, [summary, activeRcPreset]);

  const reportTableHeaders = [
    'Mode',
    'Input Wave',
    'f (Hz)',
    'V_in (V)',
    'V_out (V)',
    'Theory (V)',
    'Output Shape',
    '% Error',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    OPAMP_INTDIFF_MODES[r.mode].shortName,
    OPAMP_WAVEFORMS[r.waveform].shortName,
    `${r.freqHz}`,
    r.vInPeak.toFixed(2),
    r.vOutPeak.toFixed(3),
    r.theoreticalVoutPeak.toFixed(3),
    r.outputShape,
    `${r.errorPct.toFixed(2)}%`,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [];
    if (summary.integratorReadings.length > 0) {
      series.push({
        name: 'Integrator V_out (∝ 1/f)',
        kind: 'line',
        color: '#0284c7',
        points: summary.integratorReadings.map((r) => ({ x: r.freqHz, y: r.vOutPeak })),
      });
    }
    if (summary.differentiatorReadings.length > 0) {
      series.push({
        name: 'Differentiator V_out (∝ f)',
        kind: 'line',
        color: '#059669',
        points: summary.differentiatorReadings.map((r) => ({ x: r.freqHz, y: r.vOutPeak })),
      });
    }
    return {
      title: `Op-Amp Integrator & Differentiator Output Peak V_out vs Frequency (${activeRcPreset.shortLabel})`,
      xLabel: 'Input Frequency f (Hz)',
      yLabel: 'Output Peak Amplitude V_out (V)',
      series,
    };
  }, [
    summary.sortedReadings,
    summary.integratorReadings,
    summary.differentiatorReadings,
    activeRcPreset,
  ]);

  const waveformVerificationLabel = useMemo(() => {
    if (!summary.isUnlocked) return '—';
    if (summary.squareToTriangleVerified && summary.triangleToSquareVerified) {
      return 'Square → Triangle & Triangle → Square Verified';
    }
    if (summary.squareToTriangleVerified) return 'Square → Triangle Verified (Integrator)';
    if (summary.triangleToSquareVerified) return 'Triangle → Square Verified (Differentiator)';
    if (summary.sinePhaseVerified) return 'Sine ±90° Cosine Conversion Verified';
    return 'Waveform Scaling Verified';
  }, [
    summary.isUnlocked,
    summary.squareToTriangleVerified,
    summary.triangleToSquareVerified,
    summary.sinePhaseVerified,
  ]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? '±15V ON' : 'OFF'}
        </span>
        <span className="text-sky-300">
          {OPAMP_INTDIFF_MODES[mode].shortName} · {OPAMP_WAVEFORMS[waveform].shortName}
        </span>
        <span className={live.isSaturated ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
          {powerOn ? `${live.vOutPeak.toFixed(2)}V` : '—'}
        </span>
        <span className="text-slate-300" data-testid="opamp-intdiff-mobile-progress">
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
          onClick={() => handleSelectMode(mode === 'integrator' ? 'differentiator' : 'integrator')}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          {mode === 'integrator' ? 'Diff.' : 'Integ.'}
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
      title="Op-Amp Integrator and Differentiator"
      subtitle="IC 741 Waveform Calculus (Square → Triangle, Triangle → Square) & Frequency Scaling"
      footerFormula={OPAMP_INTDIFF_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="opamp-intdiff-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {OPAMP_INTDIFF_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Op-Amp Integrator and Differentiator"
          subtitle={`IC 741 · RC Network: ${activeRcPreset.shortLabel}`}
          tableHeading="Observation Table: Integrator & Differentiator Waveform Amplitude Measurements"
          content={OPAMP_INTDIFF_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.meanErrorPct !== null
              ? [
                  {
                    label: 'Waveform Conversion Verified',
                    value: waveformVerificationLabel,
                  },
                  {
                    label: 'Mean Amplitude Error & Empirical RC',
                    value:
                      summary.meanMeasuredRcMs !== null
                        ? `${summary.meanErrorPct.toFixed(2)}% error · RC_meas = ${summary.meanMeasuredRcMs.toFixed(4)} ms`
                        : `${summary.meanErrorPct.toFixed(2)}% error`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct waveform/frequency readings to verify integration and differentiation.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <OpAmpIntDiffSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Integrator & Differentiator Bench Controls — ±15 V Supply, RC Network & Function Generator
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Dual ±15 V Power Supply */}
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. ±15 V Dual DC Power Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="opamp-intdiff-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? '±15 V Power ON' : 'Power OFF'}
            </button>
          </div>

          {/* 2. Circuit Mode */}
          <div className="space-y-1.5">
            <label htmlFor="opamp-intdiff-mode-select" className="block text-xs font-mono text-slate-400">
              2. Op-Amp Circuit Mode
            </label>
            <select
              id="opamp-intdiff-mode-select"
              value={mode}
              onChange={(e) => handleSelectMode(e.target.value as OpAmpIntDiffMode)}
              data-testid="opamp-intdiff-mode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {OPAMP_INTDIFF_MODE_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Fixed RC Preset */}
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. RC Time-Constant Preset (Fixed per Run)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {OPAMP_INTDIFF_RC_LIST.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectRcPreset(preset.id)}
                  data-testid={`opamp-intdiff-rc-${preset.id}`}
                  className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    rcPresetId === preset.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  RC = {preset.rcMs.toFixed(2)} ms
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning (RC Preset changed after recording) */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="opamp-intdiff-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                RC preset changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under {activeRcPreset.shortLabel}.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRc}
              data-testid="opamp-intdiff-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore {activeRcPreset.rcMs.toFixed(2)} ms RC
            </button>
          </div>
        )}

        {/* Input Waveform Selector + Frequency & Amplitude Sliders */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              4. Function Generator Input Waveform
            </span>
            <div className="flex flex-wrap gap-2">
              {OPAMP_WAVEFORM_LIST.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => handleSelectWaveform(w.id)}
                  data-testid={`opamp-intdiff-wave-${w.id}`}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    waveform === w.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Frequency Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <label htmlFor="opamp-intdiff-freq-slider">5. Input Frequency f (200 – 5000 Hz)</label>
                <span className="text-amber-300 font-bold" data-testid="opamp-intdiff-freq-val">
                  {freqHz} Hz
                </span>
              </div>
              <input
                id="opamp-intdiff-freq-slider"
                type="range"
                min={200}
                max={5000}
                step={100}
                value={freqHz}
                onChange={(e) => setFreqHz(Number(e.target.value))}
                data-testid="opamp-intdiff-freq-slider"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {OPAMP_FREQ_PRESETS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFreqHz(f)}
                    data-testid={`opamp-intdiff-freq-preset-${f}`}
                    className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                      freqHz === f
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f} Hz
                  </button>
                ))}
              </div>
            </div>

            {/* Amplitude Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <label htmlFor="opamp-intdiff-vin-slider">6. Input Peak Amplitude V_in (0.50 – 3.00 V)</label>
                <span className="text-sky-300 font-bold" data-testid="opamp-intdiff-vin-val">
                  {vInPeak.toFixed(2)} V peak
                </span>
              </div>
              <input
                id="opamp-intdiff-vin-slider"
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={vInPeak}
                onChange={(e) => setVInPeak(Number(e.target.value))}
                data-testid="opamp-intdiff-vin-slider"
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex items-center justify-between text-xs font-mono pt-1">
                <span className="text-slate-400">Live Output:</span>
                <span
                  className={
                    !powerOn
                      ? 'text-slate-500'
                      : live.isSaturated
                        ? 'text-rose-400 font-bold'
                        : 'text-emerald-300 font-bold'
                  }
                  data-testid="opamp-intdiff-live-vout"
                >
                  {powerOn
                    ? `${live.vOutPeak.toFixed(3)} V · ${live.outputShape}`
                    : 'Power OFF'}
                </span>
              </div>
            </div>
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
                data-testid="opamp-intdiff-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p
                  className="text-xs font-mono text-amber-300/90 px-1"
                  data-testid="opamp-intdiff-gate-reason"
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
            data-testid="opamp-intdiff-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record {OPAMP_INTDIFF_MODES[mode].shortName} Reading ({OPAMP_WAVEFORMS[waveform].shortName}, {freqHz} Hz)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="opamp-intdiff-readings-progress">
            Recorded readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {OPAMP_INTDIFF_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — RC = {activeRcPreset.shortLabel}
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="opamp-intdiff-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Input</th>
                  <th className="py-2.5 px-3">f (Hz)</th>
                  <th className="py-2.5 px-3">V_in (V)</th>
                  <th className="py-2.5 px-3">V_out (V)</th>
                  <th className="py-2.5 px-3">Output Shape</th>
                  <th className="py-2.5 px-3">% Error</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No readings recorded yet. Switch ±15 V supply ON and record at least 3 distinct readings (try Integrator with Square wave and Differentiator with Triangle wave).
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td
                        className={`py-2 px-3 font-bold ${
                          r.mode === 'integrator' ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {OPAMP_INTDIFF_MODES[r.mode].shortName}
                      </td>
                      <td className="py-2 px-3 text-slate-200">{OPAMP_WAVEFORMS[r.waveform].shortName}</td>
                      <td className="py-2 px-3 text-amber-300 font-semibold">{r.freqHz}</td>
                      <td className="py-2 px-3 text-sky-200">{r.vInPeak.toFixed(2)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.vOutPeak.toFixed(3)}</td>
                      <td className="py-2 px-3 text-purple-300 font-semibold">{r.outputShape}</td>
                      <td className="py-2 px-3 text-slate-300">{r.errorPct.toFixed(2)}%</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete ${OPAMP_INTDIFF_MODES[r.mode].shortName} ${r.waveform} reading at ${r.freqHz} Hz`}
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

      {/* Live Dual-Channel Waveforms & Frequency Response Graphs */}
      <OpAmpIntDiffGraph live={live} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={OPAMP_INTDIFF_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch ±15 V supply ON and record at least 3 distinct waveform/frequency readings to compute theoretical output amplitude, inferred RC time constant, and percentage error."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={OPAMP_INTDIFF_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct waveform / frequency readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your recorded
              rows and Result stay visible and frozen under {activeRcPreset.shortLabel}.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Waveform Transformation Verified',
            value: waveformVerificationLabel,
            subValue: summary.isUnlocked
              ? `(Square → Triangle: ${summary.squareToTriangleVerified ? 'Yes' : 'Not yet'} · Triangle → Square: ${summary.triangleToSquareVerified ? 'Yes' : 'Not yet'})`
              : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'opamp-intdiff-result-wave',
          },
          {
            label: 'Mean Output Amplitude Error',
            value:
              summary.isUnlocked && summary.meanErrorPct !== null
                ? `${summary.meanErrorPct.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.meanMeasuredRcMs !== null
                ? `(Empirical RC = ${summary.meanMeasuredRcMs.toFixed(4)} ms vs ${activeRcPreset.rcMs.toFixed(2)} ms nominal)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'opamp-intdiff-result-error',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.meanErrorPct !== null ? (
            <p>
              <strong className="text-slate-100">Waveform & Frequency Verification:</strong> With{' '}
              {activeRcPreset.shortLabel}, the IC 741 circuit verified{' '}
              {waveformVerificationLabel.toLowerCase()} across {summary.distinctReadingsCount}{' '}
              distinct settings with a mean amplitude error of {summary.meanErrorPct.toFixed(2)}%
              against V_out = −(1/RC) ∫ V_in dt and V_out = −RC dV_in/dt.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={OPAMP_INTDIFF_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Op-Amp Integrator and Differentiator"
        questions={OPAMP_INTDIFF_VIVA}
      />
    </ExperimentShell>
  );
};
