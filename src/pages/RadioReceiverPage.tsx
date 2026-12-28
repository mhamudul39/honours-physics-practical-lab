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
import { PrecautionsSection } from '../components/PrecautionsSection';
import { RadioReceiverGraph } from '../components/RadioReceiverGraph';
import { RadioReceiverSvg } from '../components/RadioReceiverSvg';
import { ResultSection } from '../components/ResultSection';
import {
  RADIO_RECEIVER_PRECAUTIONS,
  RADIO_RECEIVER_REPORT,
  RADIO_RECEIVER_TEXTS,
  RADIO_RECEIVER_VIVA,
} from '../data/content/transistor-radio-receiver';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  RECEIVER_BENCHES,
  RECEIVER_BENCH_LIST,
  RX_CAP_MAX_PF,
  RX_CAP_MIN_PF,
  RX_CAP_PRESETS_PF,
  RX_FREQ_MAX_KHZ,
  RX_FREQ_MIN_KHZ,
  RX_FREQ_PRESETS_KHZ,
  ReceiverBenchId,
  ReceiverReading,
  computeReceiverLiveState,
  computeReceiverSummary,
  createReceiverReading,
  validateReceiverReading,
} from '../utils/radioReceiver';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'transistor-radio-receiver';

export const RadioReceiverPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<ReceiverReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${Math.round(r.signalFreqKhz)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        benchId: (readings[0]?.benchId ?? 'coil-mw-a') as ReceiverBenchId,
        capInput: readings[0] ? String(Math.round(readings[0].tuningCapPf)) : '125',
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Receiver +9 V DC supply ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [benchId, setBenchId] = useState<ReceiverBenchId>(initialSettings.benchId);
  const [capInput, setCapInput] = useState(initialSettings.capInput);
  const [freqKhz, setFreqKhz] = useState(1006);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { benchId, capInput });

  const parsedCap = Number.parseFloat(capInput);

  const live = useMemo(
    () =>
      computeReceiverLiveState({
        powerOn,
        benchId,
        tuningCapPf: parsedCap,
        signalFreqKhz: freqKhz,
      }),
    [powerOn, benchId, parsedCap, freqKhz]
  );

  const validation = useMemo(
    () => validateReceiverReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeReceiverSummary(readings, benchId, parsedCap),
    [readings, benchId, parsedCap]
  );

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.signalFreqKhz - b.signalFreqKhz),
    [readings]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Receiver +9 V DC supply switched ON. Sweep the test station frequency to locate resonance and measure selectivity.'
          : 'Receiver +9 V DC supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectBench = (nextBench: ReceiverBenchId) => {
    setBenchId(nextBench);
    setStatusMessage(
      readings.length > 0 && readings[0].benchId !== nextBench
        ? 'Tank coil changed after recording readings. Existing rows and Result stay visible and frozen under the recorded setup.'
        : `Selected ${RECEIVER_BENCHES[nextBench].safeLabel}.`
    );
  };

  const handleRestoreSetup = () => {
    if (summary.recordedBenchId && summary.recordedCapPf !== null) {
      setBenchId(summary.recordedBenchId);
      setCapInput(summary.recordedCapPf.toFixed(0));
      setStatusMessage(
        `Restored recorded setup (${RECEIVER_BENCHES[summary.recordedBenchId].safeLabel}, C = ${summary.recordedCapPf.toFixed(0)} pF).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createReceiverReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded f = ${row.signalFreqKhz.toFixed(1)} kHz (C = ${row.tuningCapPf.toFixed(0)} pF): Audio V_out = ${row.audioOutputMv.toFixed(1)} mV.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all radio receiver readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setCapInput('125');
    setFreqKhz(1006);
    setStatusMessage('Receiver bench reset. +9 V DC supply is OFF.');
  };

  const nextPresetFreq = useMemo(() => {
    return (
      RX_FREQ_PRESETS_KHZ.find(
        (f) => !readings.some((r) => Math.abs(r.signalFreqKhz - f) < 0.5)
      ) ?? 1006
    );
  }, [readings]);

  // Step-by-step calculations strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (sortedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const first = sortedReadings[0];
    steps.push({
      title: '1. Measured Peak Output & −3 dB Reference Voltage',
      expression: `Peak V_max = ${(summary.peakVoltageMv ?? first.audioOutputMv).toFixed(1)} mV at f₀ = ${(summary.measuredF0Khz ?? first.signalFreqKhz).toFixed(1)} kHz;  V_(−3 dB) = 0.7071 × ${(summary.peakVoltageMv ?? first.audioOutputMv).toFixed(1)}`,
      result: `${(summary.cutoffVoltageMv ?? 0).toFixed(1)} mV`,
    });

    if (
      summary.isUnlocked &&
      summary.lowerCutoffKhz !== null &&
      summary.upperCutoffKhz !== null &&
      summary.bandwidthKhz !== null &&
      summary.measuredQ !== null &&
      summary.measuredF0Khz !== null &&
      summary.theoreticalF0Khz !== null &&
      summary.nominalQ !== null
    ) {
      steps.push({
        title: '2. −3 dB Bandwidth from Lower & Upper Cutoffs',
        expression: `f₁ = ${summary.lowerCutoffKhz.toFixed(2)} kHz,  f₂ = ${summary.upperCutoffKhz.toFixed(2)} kHz  →  BW = f₂ − f₁ = ${summary.upperCutoffKhz.toFixed(2)} − ${summary.lowerCutoffKhz.toFixed(2)}`,
        result: `BW = ${summary.bandwidthKhz.toFixed(2)} kHz`,
      });
      steps.push({
        title: '3. Quality Factor Q = f₀ / BW',
        expression: `Q = ${summary.measuredF0Khz.toFixed(1)} / ${summary.bandwidthKhz.toFixed(2)}`,
        result: `Q = ${summary.measuredQ.toFixed(2)} (err ${summary.qErrorPct!.toFixed(2)}%)`,
      });
      steps.push({
        title: '4. Theoretical LC Resonance f₀ = 1 / [2π √(L C)]',
        expression: `L = ${first.inductanceUh} μH, C = ${first.tuningCapPf.toFixed(0)} pF → f₀,th = ${summary.theoreticalF0Khz.toFixed(2)} kHz vs measured ${summary.measuredF0Khz.toFixed(1)} kHz`,
        result: `f₀ err = ${summary.f0ErrorPct!.toFixed(2)}%`,
      });
    }
    return steps;
  }, [sortedReadings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.measuredF0Khz === null || summary.measuredQ === null) return [];
    return [
      `Measured Tuned Resonant Frequency: f₀ = ${summary.measuredF0Khz.toFixed(1)} kHz (Theory: ${summary.theoreticalF0Khz!.toFixed(2)} kHz, ${summary.f0ErrorPct!.toFixed(2)}% err)`,
      `−3 dB Selectivity Bandwidth: BW = f₂ − f₁ = ${summary.bandwidthKhz!.toFixed(2)} kHz`,
      `Quality Factor: Q = f₀ / BW = ${summary.measuredQ.toFixed(2)} (Nominal: ${summary.nominalQ!.toFixed(1)}, ${summary.qErrorPct!.toFixed(2)}% err)`,
    ];
  }, [summary]);

  const reportTableHeaders = ['C (pF)', 'Dial (%)', 'Station f (kHz)', 'Audio V_out (mV)'];
  const reportTableRows = sortedReadings.map((r) => [
    r.tuningCapPf.toFixed(0),
    r.dialPositionPct.toFixed(1),
    r.signalFreqKhz.toFixed(1),
    r.audioOutputMv.toFixed(1),
  ]);

  const reportGraph: PrintGraphConfig | undefined =
    sortedReadings.length >= 2
      ? {
          title: 'AM Radio Receiver Selectivity: Audio Output V_out (mV) vs Frequency f (kHz)',
          xLabel: 'Station Frequency f (kHz)',
          yLabel: 'Audio Output V_out (mV)',
          series: [
            {
              name: 'Measured V_out (mV)',
              kind: 'line',
              color: '#0284c7',
              points: sortedReadings.map((r) => ({ x: r.signalFreqKhz, y: r.audioOutputMv })),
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
        <span className="text-sky-300">{freqKhz.toFixed(0)} kHz</span>
        <span className="text-emerald-300">
          {powerOn && live.isValidInput ? `${live.audioOutputMv.toFixed(0)}mV` : '—'}
        </span>
        <span className="text-slate-300" data-testid="rx-mobile-progress">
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
          onClick={() => setFreqKhz(nextPresetFreq)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Set {nextPresetFreq} kHz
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
      title="Transistor Radio Receiver"
      subtitle="AM Tuning, Diode Detection, Selectivity Curve & Quality Factor Q"
      footerFormula={RADIO_RECEIVER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="rx-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {RADIO_RECEIVER_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Transistor Radio Receiver"
          subtitle="AM Tuning & Selectivity"
          tableHeading="Observation Table: AM Radio Receiver Selectivity Sweep"
          content={RADIO_RECEIVER_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.measuredF0Khz !== null && summary.measuredQ !== null
              ? [
                  {
                    label: 'Tuned Resonant Frequency f₀',
                    value: `${summary.measuredF0Khz.toFixed(1)} kHz (Theory: ${summary.theoreticalF0Khz!.toFixed(2)} kHz, ${summary.f0ErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: '−3 dB Selectivity Bandwidth BW',
                    value: `${summary.bandwidthKhz!.toFixed(2)} kHz (f₁ = ${summary.lowerCutoffKhz!.toFixed(1)}, f₂ = ${summary.upperCutoffKhz!.toFixed(1)} kHz)`,
                  },
                  {
                    label: 'Quality Factor Q = f₀ / BW',
                    value: `${summary.measuredQ.toFixed(2)} (Nominal: ${summary.nominalQ!.toFixed(1)}, ${summary.qErrorPct!.toFixed(2)}% err)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record readings spanning peak and both −3 dB skirts to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <RadioReceiverSvg live={live} />
      </section>

      {/* Interactive Receiver & Test Station Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Receiver Tuning & AM Test Generator Controls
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

        {/* Row 1: Power + Tank Coil + Tuning Capacitor C */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. +9 V DC Receiver Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="rx-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'DC Power ON' : 'DC Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rx-bench-select" className="block text-xs font-mono text-slate-400">
              2. Ferrite-Rod Tank Coil
            </label>
            <select
              id="rx-bench-select"
              value={benchId}
              onChange={(e) => handleSelectBench(e.target.value as ReceiverBenchId)}
              data-testid="rx-bench-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {RECEIVER_BENCH_LIST.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rx-cap-input" className="block text-xs font-mono text-slate-400">
              3. Tuning Capacitor C ({RX_CAP_MIN_PF}–{RX_CAP_MAX_PF} pF)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="rx-cap-input"
                type="number"
                step="5"
                min={RX_CAP_MIN_PF}
                max={RX_CAP_MAX_PF}
                value={capInput}
                onChange={(e) => setCapInput(e.target.value)}
                data-testid="rx-cap-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">pF</span>
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {RX_CAP_PRESETS_PF.map((cVal) => (
                <button
                  key={cVal}
                  type="button"
                  onClick={() => setCapInput(String(cVal))}
                  data-testid={`rx-cap-preset-${cVal}`}
                  className={`px-2 py-0.5 rounded border text-[11px] font-mono cursor-pointer ${
                    Math.abs(parsedCap - cVal) < 0.5
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {cVal}pF
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning + Restore Button */}
        {summary.setupMismatch && summary.recordedBenchId && summary.recordedCapPf !== null && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="rx-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Tuning setup changed after recording {summary.totalReadings} reading(s) on{' '}
                <strong>
                  {RECEIVER_BENCHES[summary.recordedBenchId].safeLabel} at C ={' '}
                  {summary.recordedCapPf.toFixed(0)} pF
                </strong>
                . Existing rows and Result remain visible and frozen under the recorded setup.
                Restore the recorded setup to add more readings, or clear the table to start a new
                series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="rx-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Test Station Carrier Frequency Sweep */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="rx-freq-slider" className="text-xs font-mono text-slate-300 font-semibold">
              4. Test Station Carrier Frequency f ({RX_FREQ_MIN_KHZ}–{RX_FREQ_MAX_KHZ} kHz)
            </label>
            <span className="text-sm font-mono font-bold text-sky-300">
              f = {freqKhz.toFixed(1)} kHz
            </span>
          </div>

          <input
            id="rx-freq-slider"
            type="range"
            min={RX_FREQ_MIN_KHZ}
            max={RX_FREQ_MAX_KHZ}
            step={1}
            value={freqKhz}
            onChange={(e) => setFreqKhz(Number(e.target.value))}
            data-testid="rx-freq-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {([-20, -5, -1, 1, 5, 20] as const).map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() =>
                  setFreqKhz((prev) =>
                    Math.min(RX_FREQ_MAX_KHZ, Math.max(RX_FREQ_MIN_KHZ, prev + delta))
                  )
                }
                className="px-2 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
              >
                {delta > 0 ? `+${delta}` : delta} kHz
              </button>
            ))}
            <span className="text-xs font-mono text-slate-500 mx-1">|</span>
            {RX_FREQ_PRESETS_KHZ.map((f) => {
              const recorded = readings.some((r) => Math.abs(r.signalFreqKhz - f) < 0.5);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFreqKhz(f)}
                  data-testid={`rx-freq-preset-${f}`}
                  className={`px-2 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                    Math.abs(freqKhz - f) < 0.5
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : recorded
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {f} kHz
                </button>
              );
            })}
          </div>
        </div>

        {/* Status / Reason Message */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="rx-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="rx-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        {/* Primary Record Action + Uncapped Progress Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="rx-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Selectivity Point
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="rx-readings-progress">
            Readings recorded:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (minimum {summary.minReadingsRequired} spanning peak & both −3 dB skirts)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Selectivity Sweep
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="rx-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Tuning C (pF)</th>
                  <th className="py-2.5 px-3">Dial (%)</th>
                  <th className="py-2.5 px-3">Station f (kHz)</th>
                  <th className="py-2.5 px-3">Audio V_out (mV)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sortedReadings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch +9 V DC ON and record frequencies around resonance.
                    </td>
                  </tr>
                ) : (
                  sortedReadings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 text-amber-300">{r.tuningCapPf.toFixed(0)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.dialPositionPct.toFixed(1)}%</td>
                      <td className="py-2 px-3 text-sky-300 font-semibold">{r.signalFreqKhz.toFixed(1)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.audioOutputMv.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading at ${r.signalFreqKhz.toFixed(1)} kHz`}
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
      <RadioReceiverGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="f₀ = 1 / [2π √(L C)] · BW = f₂ − f₁ · Q = f₀ / BW"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record selectivity readings below, at, and above resonance to compute f₀, −3 dB bandwidth, and Q factor step by step."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.setupMismatch && summary.recordedBenchId && summary.recordedCapPf !== null ? (
            <span>
              <strong>Frozen on recorded setup:</strong> Results stay visible and frozen for{' '}
              <strong>
                {RECEIVER_BENCHES[summary.recordedBenchId].safeLabel} (C ={' '}
                {summary.recordedCapPf.toFixed(0)} pF)
              </strong>
              . Restore the recorded setup to add more readings, or clear the table to start fresh.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Tuned Resonant Frequency f₀',
            value:
              summary.isUnlocked && summary.measuredF0Khz !== null
                ? `${summary.measuredF0Khz.toFixed(1)} kHz`
                : '—',
            subValue:
              summary.isUnlocked && summary.theoreticalF0Khz !== null && summary.f0ErrorPct !== null
                ? `(Theory ${summary.theoreticalF0Khz.toFixed(2)} kHz · ${summary.f0ErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'rx-result-f0',
          },
          {
            label: '−3 dB Selectivity Bandwidth',
            value:
              summary.isUnlocked && summary.bandwidthKhz !== null
                ? `${summary.bandwidthKhz.toFixed(2)} kHz`
                : '—',
            subValue:
              summary.isUnlocked && summary.lowerCutoffKhz !== null && summary.upperCutoffKhz !== null
                ? `(f₁=${summary.lowerCutoffKhz.toFixed(1)}, f₂=${summary.upperCutoffKhz.toFixed(1)} kHz)`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'rx-result-bw',
          },
          {
            label: 'Quality Factor Q = f₀ / BW',
            value:
              summary.isUnlocked && summary.measuredQ !== null
                ? summary.measuredQ.toFixed(2)
                : '—',
            subValue:
              summary.isUnlocked && summary.nominalQ !== null && summary.qErrorPct !== null
                ? `(Nom ${summary.nominalQ.toFixed(1)} · ${summary.qErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'rx-result-q',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedBenchId ? (
            <p>
              <strong className="text-slate-100">Coil Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {RECEIVER_BENCHES[summary.recordedBenchId].revealedLabel}
              </span>
              . Closer points near the peak and −3 dB skirts sharpen the measured Q factor.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={RADIO_RECEIVER_PRECAUTIONS} />

      {/* Viva Voce (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading="Viva Voce — Transistor Radio Receiver"
        questions={RADIO_RECEIVER_VIVA}
      />
    </ExperimentShell>
  );
};
