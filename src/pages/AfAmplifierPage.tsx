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
import { AfAmplifierGraph } from '../components/AfAmplifierGraph';
import { AfAmplifierSvg } from '../components/AfAmplifierSvg';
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
  AF_AMPLIFIER_PRECAUTIONS,
  AF_AMPLIFIER_REPORT,
  AF_AMPLIFIER_TEXTS,
  AF_AMPLIFIER_VIVA,
} from '../data/content/af-amplifier';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  AF_FREQ_MAX_HZ,
  AF_FREQ_MIN_HZ,
  AF_MIN_SIDE_POINTS,
  AF_PRESET_FREQUENCIES_HZ,
  AF_STAGES,
  AF_VIN_MAX_MV,
  AF_VIN_MIN_MV,
  AfReading,
  AfStageId,
  computeAfLiveState,
  computeAfSummary,
  createAfReading,
  formatAfFrequency,
  validateAfReading,
} from '../utils/afAmplifier';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'af-amplifier';

const LOG_MIN = Math.log10(AF_FREQ_MIN_HZ);
const LOG_MAX = Math.log10(AF_FREQ_MAX_HZ);

function freqToSlider(hz: number): number {
  const clamped = Math.min(AF_FREQ_MAX_HZ, Math.max(AF_FREQ_MIN_HZ, hz));
  return ((Math.log10(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000;
}

function sliderToFreq(pos: number): number {
  const frac = Math.min(1, Math.max(0, pos / 1000));
  const raw = Math.pow(10, LOG_MIN + frac * (LOG_MAX - LOG_MIN));
  if (raw < 100) return Math.round(raw);
  if (raw < 1000) return Math.round(raw / 10) * 10;
  if (raw < 10000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 500) * 500;
}

export const AfAmplifierPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<AfReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.stageId}:${Math.round(r.frequencyHz)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        stageId: (readings[0]?.stageId ?? 'stage-a') as AfStageId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuit DC power supply ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [stageId, setStageId] = useState<AfStageId>(initialSettings.stageId);
  const [frequencyHz, setFrequencyHz] = useState(1000);
  const [vinInput, setVinInput] = useState('20.0');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { stageId });

  const parsedVin = Number.parseFloat(vinInput);
  const effectiveVinMv = Number.isFinite(parsedVin) ? parsedVin : 20.0;

  const live = useMemo(
    () =>
      computeAfLiveState({
        powerOn,
        stageId,
        frequencyHz,
        vinMv: effectiveVinMv,
      }),
    [powerOn, stageId, frequencyHz, effectiveVinMv]
  );

  const validation = useMemo(
    () => validateAfReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeAfSummary(readings, stageId),
    [readings, stageId]
  );

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz),
    [readings]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'DC supply (+12 V) switched ON. Sweep frequency across low, midband, and high bands to measure gain.'
          : 'DC supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectStage = (nextStage: AfStageId) => {
    setStageId(nextStage);
    setStatusMessage(
      readings.length > 0 && readings[0].stageId !== nextStage
        ? 'Amplifier stage changed after recording readings. Existing rows and Result remain visible and frozen under the recorded stage.'
        : `Selected ${AF_STAGES[nextStage].safeLabel}.`
    );
  };

  const handleRestoreRecordedStage = () => {
    if (summary.recordedStageId) {
      setStageId(summary.recordedStageId);
      setStatusMessage(
        `Restored recorded stage (${AF_STAGES[summary.recordedStageId].safeLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createAfReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded f = ${formatAfFrequency(row.frequencyHz)}: V_in = ${row.vinMv.toFixed(1)} mV, V_out = ${row.voutMv.toFixed(1)} mV, Gain = ${row.gainDb.toFixed(2)} dB.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all AF amplifier readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setFrequencyHz(1000);
    setVinInput('20.0');
    setStatusMessage('Bench controls reset. DC supply is OFF.');
  };

  // Next unrecorded preset frequency for quick mobile action
  const nextPresetFreq = useMemo(() => {
    const keySweep = [10, 40, 1000, 40000, 180000];
    return (
      keySweep.find(
        (f) => !readings.some((r) => Math.abs(r.frequencyHz - f) / Math.max(1, f) < 0.02)
      ) ?? 1000
    );
  }, [readings]);

  // Step-by-step calculations strictly reproduced from displayed rounded table values (gated while locked)
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || sortedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const sample = sortedReadings[Math.floor(sortedReadings.length / 2)];
    steps.push({
      title: '1. Voltage Gain A_v & Decibel Gain (Sample Row)',
      expression: `At f = ${formatAfFrequency(sample.frequencyHz)}: A_v = V_out / V_in = ${sample.voutMv.toFixed(1)} / ${sample.vinMv.toFixed(1)} = ${sample.voltageGain.toFixed(2)};  Gain = 20 log₁₀(${sample.voltageGain.toFixed(2)})`,
      result: `${sample.gainDb.toFixed(2)} dB`,
    });

    if (summary.midbandGain !== null && summary.midbandGainDb !== null) {
      steps.push({
        title: '2. Maximum Midband Gain & −3 dB Reference Level',
        expression: `A_v,mid = ${summary.midbandGain.toFixed(2)} (${summary.midbandGainDb.toFixed(2)} dB);  −3 dB level = ${summary.midbandGainDb.toFixed(2)} − 3.00`,
        result: `${(summary.midbandGainDb - 3.0).toFixed(2)} dB`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.lowerCutoffHz !== null &&
      summary.upperCutoffHz !== null &&
      summary.bandwidthHz !== null
    ) {
      steps.push({
        title: '3. Lower & Upper −3 dB Cutoff Frequencies (Log-Linear Interpolation)',
        expression: `Crossing ${(summary.cutoffLevelDb ?? 0).toFixed(2)} dB on measured curve: f_L = ${formatAfFrequency(summary.lowerCutoffHz)},  f_H = ${formatAfFrequency(summary.upperCutoffHz)}`,
        result: `BW = f_H − f_L = ${summary.bandwidthHz.toFixed(0)} Hz (${formatAfFrequency(summary.bandwidthHz)})`,
      });

      if (
        summary.standardMidbandGain !== null &&
        summary.standardBandwidthHz !== null &&
        summary.midbandGainErrorPct !== null &&
        summary.bandwidthErrorPct !== null
      ) {
        steps.push({
          title: '4. Comparison with Nominal Stage Values',
          expression: `|${summary.midbandGain!.toFixed(2)} − ${summary.standardMidbandGain.toFixed(1)}| / ${summary.standardMidbandGain.toFixed(1)} × 100% = ${summary.midbandGainErrorPct.toFixed(2)}%;  BW error = |${summary.bandwidthHz.toFixed(0)} − ${summary.standardBandwidthHz.toFixed(0)}| / ${summary.standardBandwidthHz.toFixed(0)} × 100%`,
          result: `Gain err ${summary.midbandGainErrorPct.toFixed(2)}% · BW err ${summary.bandwidthErrorPct.toFixed(2)}%`,
        });
      }
    }

    return steps;
  }, [sortedReadings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.midbandGain === null || summary.bandwidthHz === null) {
      return [];
    }
    return [
      `Midband Voltage Gain: A_v,mid = ${summary.midbandGain.toFixed(2)} (${summary.midbandGainDb!.toFixed(2)} dB)`,
      `Lower Cutoff f_L = ${formatAfFrequency(summary.lowerCutoffHz!)} · Upper Cutoff f_H = ${formatAfFrequency(summary.upperCutoffHz!)}`,
      `Amplifier Bandwidth: BW = ${summary.bandwidthHz.toFixed(0)} Hz (${formatAfFrequency(summary.bandwidthHz)})`,
    ];
  }, [summary]);

  // PDF Report data
  const reportTableHeaders = ['f (Hz)', 'V_in (mV)', 'V_out (mV)', 'A_v = V_out/V_in', 'Gain (dB)'];
  const reportTableRows = sortedReadings.map((r) => [
    `${r.frequencyHz}`,
    r.vinMv.toFixed(1),
    r.voutMv.toFixed(1),
    r.voltageGain.toFixed(2),
    r.gainDb.toFixed(2),
  ]);

  const reportGraph: PrintGraphConfig | undefined =
    sortedReadings.length >= 2
      ? {
          title: 'AF Amplifier Frequency Response: Gain (dB) vs log₁₀(f)',
          xLabel: 'log₁₀(f / Hz)',
          yLabel: 'Voltage Gain (dB)',
          series: [
            {
              name: 'Measured Gain (dB)',
              kind: 'line',
              color: '#0284c7',
              points: sortedReadings.map((r) => ({
                x: Number(Math.log10(r.frequencyHz).toFixed(3)),
                y: r.gainDb,
              })),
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
        <span className="text-sky-300">{formatAfFrequency(frequencyHz)}</span>
        <span className="text-emerald-300">
          {powerOn ? `${live.gainDb.toFixed(1)}dB` : '—'}
        </span>
        <span className="text-slate-300" data-testid="af-mobile-progress">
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
          onClick={() => setFrequencyHz(nextPresetFreq)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Set {formatAfFrequency(nextPresetFreq)}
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
      title="AF Amplifier"
      subtitle="Common-Emitter Audio-Frequency Gain and Bandwidth (−3 dB Cutoffs)"
      footerFormula={AF_AMPLIFIER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="af-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {AF_AMPLIFIER_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="AF Amplifier"
          subtitle="Common-Emitter Frequency Response & Bandwidth"
          tableHeading="Observation Table: Frequency Response of Common-Emitter AF Amplifier"
          content={AF_AMPLIFIER_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.midbandGain !== null && summary.bandwidthHz !== null
              ? [
                  {
                    label: 'Midband Voltage Gain A_v',
                    value: `${summary.midbandGain.toFixed(2)} (${summary.midbandGainDb!.toFixed(2)} dB)`,
                  },
                  {
                    label: 'Lower −3 dB Cutoff f_L',
                    value: formatAfFrequency(summary.lowerCutoffHz!),
                  },
                  {
                    label: 'Upper −3 dB Cutoff f_H',
                    value: formatAfFrequency(summary.upperCutoffHz!),
                  },
                  {
                    label: 'Bandwidth BW = f_H − f_L',
                    value: `${summary.bandwidthHz.toFixed(0)} Hz (${summary.bandwidthErrorPct!.toFixed(2)}% err)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record readings spanning low, midband, and high roll-off to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <AfAmplifierSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-semibold text-white">
              AF Amplifier & Function Generator Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Row 1: DC Power, Stage, Input V_in */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. +12 V DC Bias Power Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="af-power-toggle"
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
            <label htmlFor="af-stage-select" className="block text-xs font-mono text-slate-400">
              2. Amplifier Stage
            </label>
            <select
              id="af-stage-select"
              data-testid="af-stage-select"
              value={stageId}
              onChange={(e) => handleSelectStage(e.target.value as AfStageId)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-400"
            >
              {(Object.keys(AF_STAGES) as AfStageId[]).map((id) => (
                <option key={id} value={id}>
                  {AF_STAGES[id].safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="af-vin-input" className="block text-xs font-mono text-slate-400">
              3. Input Signal V_in ({AF_VIN_MIN_MV}–{AF_VIN_MAX_MV} mV)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="af-vin-input"
                data-testid="af-vin-input"
                type="number"
                step="1"
                min={AF_VIN_MIN_MV}
                max={AF_VIN_MAX_MV}
                value={vinInput}
                onChange={(e) => setVinInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">mV</span>
            </div>
          </div>
        </div>

        {/* Constant / Stage Change Freeze Warning */}
        {summary.stageMismatch && summary.recordedStageId && (
          <div
            data-testid="af-constant-warning"
            className="rounded-lg border border-amber-500/50 bg-amber-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your {readings.length} recorded reading{readings.length === 1 ? '' : 's'} and Result remain visible and frozen under{' '}
                <strong>{AF_STAGES[summary.recordedStageId].safeLabel}</strong>. Restore the recorded stage to add more rows, or clear the table to start a new dataset.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedStage}
              data-testid="af-restore-setup"
              className="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Stage
            </button>
          </div>
        )}

        {/* Row 2: Logarithmic Frequency Slider + Presets */}
        <div className="space-y-2 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="af-freq-slider" className="text-slate-400">
              4. Input Frequency f ({formatAfFrequency(AF_FREQ_MIN_HZ)} – {formatAfFrequency(AF_FREQ_MAX_HZ)}, log scale)
            </label>
            <span className="text-sky-300 font-bold">
              f = {formatAfFrequency(frequencyHz)} ({frequencyHz} Hz)
            </span>
          </div>
          <input
            id="af-freq-slider"
            data-testid="af-freq-slider"
            type="range"
            min={0}
            max={1000}
            step={1}
            value={Math.round(freqToSlider(frequencyHz))}
            onChange={(e) => setFrequencyHz(sliderToFreq(Number(e.target.value)))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1">Test Frequencies:</span>
            {AF_PRESET_FREQUENCIES_HZ.map((f) => {
              const active = Math.abs(frequencyHz - f) / f < 0.02;
              const recorded = readings.some((r) => Math.abs(r.frequencyHz - f) / f < 0.02);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setFrequencyHz(f);
                    setStatusMessage(`Set function generator frequency to ${formatAfFrequency(f)}.`);
                  }}
                  data-testid={`af-freq-preset-${f}`}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono border cursor-pointer ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : recorded
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {formatAfFrequency(f)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Message + Record Button */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono min-h-[1.25rem]">
            {statusMessage ? (
              <span className="text-amber-200" data-testid="af-status-msg">
                {statusMessage}
              </span>
            ) : !validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) ? (
              <span className="text-slate-400" data-testid="af-gate-reason">
                {validation.reason}
              </span>
            ) : (
              <span className="text-emerald-300" data-testid="af-gate-reason">
                Ready to record at {formatAfFrequency(frequencyHz)}: V_out = {live.voutMv.toFixed(1)} mV (Gain = {live.gainDb.toFixed(2)} dB).
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="af-add-reading"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Gain Reading
          </button>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — Frequency Response Measurements
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="af-readings-progress"
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                summary.isUnlocked
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {summary.totalReadings}/{summary.minReadingsRequired}+ pts · Low side: {summary.lowSideCount}/{AF_MIN_SIDE_POINTS}+ · High side: {summary.highSideCount}/{AF_MIN_SIDE_POINTS}+
            </span>
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="af-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Frequency f</th>
                <th className="py-2.5 px-3">V_in (mV)</th>
                <th className="py-2.5 px-3">V_out (mV)</th>
                <th className="py-2.5 px-3">Gain A_v</th>
                <th className="py-2.5 px-3">Gain (dB)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs sm:text-sm divide-y divide-slate-800/70">
              {sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch ON the DC supply and record at least {summary.minReadingsRequired} frequencies spanning low roll-off (10–80 Hz, ≥ {AF_MIN_SIDE_POINTS} points), midband (1 kHz), and high roll-off (40–200 kHz, ≥ {AF_MIN_SIDE_POINTS} points) crossing both −3 dB cutoffs.
                  </td>
                </tr>
              ) : (
                sortedReadings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-sky-300 font-bold">
                      {formatAfFrequency(r.frequencyHz)}
                    </td>
                    <td className="py-2.5 px-3 text-amber-200">{r.vinMv.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-100">{r.voutMv.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{r.voltageGain.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-emerald-300 font-bold">
                      {r.gainDb.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading at ${formatAfFrequency(r.frequencyHz)}`}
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

      {/* Live Frequency Response Graph */}
      <AfAmplifierGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={AF_AMPLIFIER_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        locked={!summary.isUnlocked}
        lockNotice={summary.unlockReason ?? undefined}
        emptyText="Record voltage readings across low, midband, and high frequencies to compute A_v = V_out / V_in, Gain (dB), −3 dB cutoff frequencies, and bandwidth."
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
                Frozen on recorded stage ({AF_STAGES[summary.recordedStageId].safeLabel}):
              </strong>{' '}
              The selector now shows {AF_STAGES[stageId].safeLabel}, but your readings and amplifier bandwidth results remain visible and frozen under the recorded stage.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Midband Voltage Gain A_v',
            value:
              summary.isUnlocked && summary.midbandGain !== null
                ? `${summary.midbandGain.toFixed(2)} (${summary.midbandGainDb!.toFixed(2)} dB)`
                : '—',
            subValue:
              summary.isUnlocked && summary.standardMidbandGain !== null
                ? `Std: ${summary.standardMidbandGain.toFixed(1)} (${summary.midbandGainErrorPct!.toFixed(2)}% err)`
                : 'Unlocked after measuring midband & both −3 dB knees',
            tone: 'emerald',
            testId: 'af-result-gain',
          },
          {
            label: '−3 dB Cutoff Frequencies',
            value:
              summary.isUnlocked && summary.lowerCutoffHz !== null && summary.upperCutoffHz !== null
                ? `${formatAfFrequency(summary.lowerCutoffHz)} – ${formatAfFrequency(summary.upperCutoffHz)}`
                : '—',
            subValue:
              summary.isUnlocked && summary.cutoffLevelDb !== null
                ? `−3 dB level: ${summary.cutoffLevelDb.toFixed(2)} dB`
                : 'Interpolated strictly inside recorded sweep',
            tone: 'amber',
            testId: 'af-result-cutoffs',
          },
          {
            label: 'Bandwidth (BW = f_H − f_L)',
            value:
              summary.isUnlocked && summary.bandwidthHz !== null
                ? `${summary.bandwidthHz.toFixed(0)} Hz`
                : '—',
            subValue:
              summary.isUnlocked && summary.standardBandwidthHz !== null
                ? `Std: ${summary.standardBandwidthHz.toFixed(0)} Hz (${summary.bandwidthErrorPct!.toFixed(2)}% err)`
                : `${summary.totalReadings} recorded (min ${summary.minReadingsRequired})`,
            tone: 'sky',
            testId: 'af-result-bw',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedStageId ? (
            <p>
              <strong className="text-slate-100">Stage Comparison:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {AF_STAGES[summary.recordedStageId].revealedLabel}
              </span>
              . Closer frequency points near f_L and f_H sharpen the interpolated −3 dB bandwidth.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={AF_AMPLIFIER_PRECAUTIONS} />

      {/* Viva Voce (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading="Viva Voce — AF Amplifier"
        questions={AF_AMPLIFIER_VIVA}
      />
    </ExperimentShell>
  );
};
