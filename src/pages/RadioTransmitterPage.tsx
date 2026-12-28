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
import { RadioTransmitterGraph } from '../components/RadioTransmitterGraph';
import { RadioTransmitterSvg } from '../components/RadioTransmitterSvg';
import { ResultSection } from '../components/ResultSection';
import {
  RADIO_TRANSMITTER_PRECAUTIONS,
  RADIO_TRANSMITTER_REPORT,
  RADIO_TRANSMITTER_TEXTS,
  RADIO_TRANSMITTER_VIVA,
} from '../data/content/transistor-radio-transmitter';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  TRANSMITTER_BENCHES,
  TRANSMITTER_BENCH_LIST,
  TX_FM_MAX_KHZ,
  TX_FM_MIN_KHZ,
  TX_FM_PRESETS_KHZ,
  TX_VM_MAX_V,
  TX_VM_MIN_V,
  TX_VM_PRESETS_V,
  TransmitterBenchId,
  TransmitterReading,
  computeModIndexFromEnvelope,
  computeTransmitterLiveState,
  computeTransmitterSummary,
  createTransmitterReading,
  validateTransmitterReading,
} from '../utils/radioTransmitter';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'transistor-radio-transmitter';

export const RadioTransmitterPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<TransmitterReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.modAmpV.toFixed(2)}:${r.modFreqKhz.toFixed(2)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        benchId: (readings[0]?.benchId ?? 'tx-mw') as TransmitterBenchId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Transmitter +12 V DC supply ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [benchId, setBenchId] = useState<TransmitterBenchId>(initialSettings.benchId);
  const [fmInput, setFmInput] = useState('1.0');
  const [vmValue, setVmValue] = useState(0.5);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { benchId });

  const parsedFm = Number.parseFloat(fmInput);

  const live = useMemo(
    () =>
      computeTransmitterLiveState({
        powerOn,
        benchId,
        modFreqKhz: parsedFm,
        modAmpV: vmValue,
      }),
    [powerOn, benchId, parsedFm, vmValue]
  );

  const validation = useMemo(
    () => validateTransmitterReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeTransmitterSummary(readings, benchId),
    [readings, benchId]
  );

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.modAmpV - b.modAmpV || a.modFreqKhz - b.modFreqKhz),
    [readings]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Transmitter +12 V DC supply switched ON. Adjust modulating amplitude V_m and record A_max and A_min from the envelope scope.'
          : 'Transmitter +12 V DC supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectBench = (nextBench: TransmitterBenchId) => {
    setBenchId(nextBench);
    setStatusMessage(
      readings.length > 0 && readings[0].benchId !== nextBench
        ? 'Transmitter module changed after recording readings. Existing rows and Result stay visible and frozen under the recorded module.'
        : `Selected ${TRANSMITTER_BENCHES[nextBench].safeLabel}.`
    );
  };

  const handleRestoreBench = () => {
    if (summary.recordedBenchId) {
      setBenchId(summary.recordedBenchId);
      setStatusMessage(
        `Restored recorded module (${TRANSMITTER_BENCHES[summary.recordedBenchId].safeLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createTransmitterReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded V_m = ${row.modAmpV.toFixed(2)} V (f_m = ${row.modFreqKhz.toFixed(1)} kHz): A_max = ${row.aMaxV.toFixed(2)} V, A_min = ${row.aMinV.toFixed(2)} V → m = ${row.modIndex.toFixed(3)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all AM transmitter readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setFmInput('1.0');
    setVmValue(0.5);
    setStatusMessage('Transmitter bench reset. +12 V DC supply is OFF.');
  };

  const nextPresetVm = useMemo(() => {
    return (
      TX_VM_PRESETS_V.find((v) => !readings.some((r) => Math.abs(r.modAmpV - v) < 0.02)) ?? 0.5
    );
  }, [readings]);

  // Step-by-step calculations strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (sortedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const latest = readings[readings.length - 1];
    const mLatest = computeModIndexFromEnvelope(latest.aMaxV, latest.aMinV);

    steps.push({
      title: '1. Modulation Index m from Measured Envelope (Latest Reading)',
      expression: `m = (A_max − A_min) / (A_max + A_min) = (${latest.aMaxV.toFixed(2)} − ${latest.aMinV.toFixed(2)}) / (${latest.aMaxV.toFixed(2)} + ${latest.aMinV.toFixed(2)})`,
      result: `m = ${mLatest.toFixed(3)} (${(mLatest * 100).toFixed(1)}%)`,
    });

    steps.push({
      title: '2. Sideband Frequencies & AM Channel Bandwidth',
      expression: `f_c = ${latest.carrierFreqKhz.toFixed(1)} kHz,  f_m = ${latest.modFreqKhz.toFixed(2)} kHz  →  LSB = f_c − f_m = ${latest.lsbKhz.toFixed(2)} kHz,  USB = f_c + f_m = ${latest.usbKhz.toFixed(2)} kHz`,
      result: `BW = 2 f_m = ${(2 * latest.modFreqKhz).toFixed(2)} kHz`,
    });

    if (
      summary.isUnlocked &&
      summary.olsSlopePerV !== null &&
      summary.nominalSensitivityPerV !== null &&
      summary.sensitivityErrorPct !== null
    ) {
      steps.push({
        title: '3. Modulation Sensitivity Slope k_m = Δm / ΔV_m (Linear Fit)',
        expression: `OLS fit across ${summary.distinctVmCount} distinct V_m levels (V_m ∈ [${summary.fitMinVm!.toFixed(2)}, ${summary.fitMaxVm!.toFixed(2)}] V)`,
        result: `k_m = ${summary.olsSlopePerV.toFixed(3)} V⁻¹ (Nominal ${summary.nominalSensitivityPerV.toFixed(2)} V⁻¹, ${summary.sensitivityErrorPct.toFixed(2)}% err)`,
      });
    }
    return steps;
  }, [readings, sortedReadings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.carrierFreqKhz === null ||
      summary.olsSlopePerV === null ||
      summary.latestModIndex === null
    ) {
      return [];
    }
    return [
      `Carrier Frequency: f_c = ${summary.carrierFreqKhz.toFixed(1)} kHz`,
      `Modulation Sensitivity Slope: k_m = ${summary.olsSlopePerV.toFixed(3)} V⁻¹ (${summary.sensitivityErrorPct!.toFixed(2)}% err vs nominal ${summary.nominalSensitivityPerV!.toFixed(2)} V⁻¹)`,
      `Sideband Frequencies (at f_m = ${summary.latestModFreqKhz!.toFixed(2)} kHz): LSB = ${summary.latestLsbKhz!.toFixed(2)} kHz, USB = ${summary.latestUsbKhz!.toFixed(2)} kHz (BW = ${summary.latestBandwidthKhz!.toFixed(2)} kHz)`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'f_c (kHz)',
    'f_m (kHz)',
    'V_m (V)',
    'A_max (V)',
    'A_min (V)',
    'm',
    'LSB / USB (kHz)',
  ];
  const reportTableRows = sortedReadings.map((r) => {
    const m = computeModIndexFromEnvelope(r.aMaxV, r.aMinV);
    return [
      r.carrierFreqKhz.toFixed(1),
      r.modFreqKhz.toFixed(2),
      r.modAmpV.toFixed(2),
      r.aMaxV.toFixed(2),
      r.aMinV.toFixed(2),
      m.toFixed(3),
      `${r.lsbKhz.toFixed(1)} / ${r.usbKhz.toFixed(1)}`,
    ];
  });

  const reportGraph: PrintGraphConfig | undefined =
    sortedReadings.length >= 2
      ? {
          title: 'AM Transmitter Linearity: Modulation Index m vs Audio Amplitude V_m (V)',
          xLabel: 'Modulating Signal Amplitude V_m (V)',
          yLabel: 'Modulation Index m',
          series: [
            {
              name: 'Measured m',
              kind: 'scatter',
              color: '#0284c7',
              points: sortedReadings.map((r) => ({
                x: r.modAmpV,
                y: computeModIndexFromEnvelope(r.aMaxV, r.aMinV),
              })),
            },
            ...(summary.isUnlocked &&
            summary.olsSlopePerV !== null &&
            summary.olsIntercept !== null &&
            summary.fitMinVm !== null &&
            summary.fitMaxVm !== null
              ? [
                  {
                    name: 'Linear Fit',
                    kind: 'line' as const,
                    color: '#059669',
                    points: [
                      {
                        x: summary.fitMinVm,
                        y: summary.olsSlopePerV * summary.fitMinVm + summary.olsIntercept,
                      },
                      {
                        x: summary.fitMaxVm,
                        y: summary.olsSlopePerV * summary.fitMaxVm + summary.olsIntercept,
                      },
                    ],
                  },
                ]
              : []),
          ],
        }
      : undefined;

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'DC ON' : 'OFF'}
        </span>
        <span className="text-amber-300">V_m {vmValue.toFixed(2)}V</span>
        <span className="text-emerald-300">
          {powerOn && live.isValidInput ? `m=${live.modIndex.toFixed(2)}` : '—'}
        </span>
        <span className="text-slate-300" data-testid="tx-mobile-progress">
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
          onClick={() => setVmValue(nextPresetVm)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Set {nextPresetVm.toFixed(1)} V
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
      title="Transistor Radio Transmitter"
      subtitle="AM Carrier Oscillation, Envelope Modulation Index & Sideband Frequencies"
      footerFormula={RADIO_TRANSMITTER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="tx-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {RADIO_TRANSMITTER_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Transistor Radio Transmitter"
          subtitle="AM Carrier, Modulation Index & Sidebands"
          tableHeading="Observation Table: AM Envelope & Sideband Measurements"
          content={RADIO_TRANSMITTER_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.carrierFreqKhz !== null &&
            summary.olsSlopePerV !== null &&
            summary.latestModIndex !== null
              ? [
                  {
                    label: 'Carrier Frequency f_c',
                    value: `${summary.carrierFreqKhz.toFixed(1)} kHz`,
                  },
                  {
                    label: 'Modulation Index m & Sensitivity k_m',
                    value: `Latest m = ${summary.latestModIndex.toFixed(3)} (${(summary.latestModIndex * 100).toFixed(1)}%) · Slope k_m = ${summary.olsSlopePerV.toFixed(3)} V⁻¹ (${summary.sensitivityErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Sideband Frequencies (f_c ± f_m)',
                    value: `LSB = ${summary.latestLsbKhz!.toFixed(2)} kHz, USB = ${summary.latestUsbKhz!.toFixed(2)} kHz (BW = ${summary.latestBandwidthKhz!.toFixed(2)} kHz)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record at least 3 distinct V_m readings to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <RadioTransmitterSvg live={live} />
      </section>

      {/* Interactive Transmitter Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              RF Transmitter & Audio Modulator Controls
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

        {/* Row 1: Power + Module + Modulating Freq f_m */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. +12 V DC Transmitter Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="tx-power-toggle"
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
            <label htmlFor="tx-bench-select" className="block text-xs font-mono text-slate-400">
              2. AM Transmitter Module
            </label>
            <select
              id="tx-bench-select"
              value={benchId}
              onChange={(e) => handleSelectBench(e.target.value as TransmitterBenchId)}
              data-testid="tx-bench-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {TRANSMITTER_BENCH_LIST.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tx-fm-input" className="block text-xs font-mono text-slate-400">
              3. Audio Modulating Freq f_m ({TX_FM_MIN_KHZ}–{TX_FM_MAX_KHZ} kHz)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="tx-fm-input"
                type="number"
                step="0.5"
                min={TX_FM_MIN_KHZ}
                max={TX_FM_MAX_KHZ}
                value={fmInput}
                onChange={(e) => setFmInput(e.target.value)}
                data-testid="tx-fm-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-mono text-sky-300 focus:outline-none focus:border-amber-400"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">kHz</span>
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {TX_FM_PRESETS_KHZ.map((fVal) => (
                <button
                  key={fVal}
                  type="button"
                  onClick={() => setFmInput(fVal.toFixed(1))}
                  data-testid={`tx-fm-preset-${fVal}`}
                  className={`px-2 py-0.5 rounded border text-[11px] font-mono cursor-pointer ${
                    Math.abs(parsedFm - fVal) < 0.05
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {fVal}kHz
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bench Mismatch Warning + Restore */}
        {summary.benchMismatch && summary.recordedBenchId && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="tx-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Transmitter module changed after recording {summary.totalReadings} reading(s) on{' '}
                <strong>{TRANSMITTER_BENCHES[summary.recordedBenchId].safeLabel}</strong>. Existing
                rows and Result remain visible and frozen under the recorded module. Restore the
                recorded module to add more readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreBench}
              data-testid="tx-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Module
            </button>
          </div>
        )}

        {/* Row 2: Modulating Amplitude V_m Sweep */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="tx-vm-slider" className="text-xs font-mono text-slate-300 font-semibold">
              4. Modulating Signal Amplitude V_m ({TX_VM_MIN_V.toFixed(2)}–{TX_VM_MAX_V.toFixed(2)} V)
            </label>
            <span className="text-sm font-mono font-bold text-amber-300">
              V_m = {vmValue.toFixed(2)} V
            </span>
          </div>

          <input
            id="tx-vm-slider"
            type="range"
            min={TX_VM_MIN_V}
            max={TX_VM_MAX_V}
            step={0.05}
            value={vmValue}
            onChange={(e) => setVmValue(Number(e.target.value))}
            data-testid="tx-vm-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {TX_VM_PRESETS_V.map((v) => {
              const recorded = readings.some((r) => Math.abs(r.modAmpV - v) < 0.02);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVmValue(v)}
                  data-testid={`tx-vm-preset-${v.toFixed(1)}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                    Math.abs(vmValue - v) < 0.02
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : recorded
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {v.toFixed(2)} V
                </button>
              );
            })}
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
                data-testid="tx-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="tx-gate-reason">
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
            data-testid="tx-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Envelope Reading
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="tx-readings-progress">
            Readings recorded:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (minimum {summary.minReadingsRequired} distinct V_m levels)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — AM Envelope & Sidebands
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="tx-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">f_c (kHz)</th>
                  <th className="py-2.5 px-3">f_m (kHz)</th>
                  <th className="py-2.5 px-3">V_m (V)</th>
                  <th className="py-2.5 px-3">A_max (V)</th>
                  <th className="py-2.5 px-3">A_min (V)</th>
                  <th className="py-2.5 px-3">Mod Index m</th>
                  <th className="py-2.5 px-3">LSB / USB (kHz)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sortedReadings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch +12 V DC ON and record A_max and A_min across V_m.
                    </td>
                  </tr>
                ) : (
                  sortedReadings.map((r, idx) => {
                    const m = computeModIndexFromEnvelope(r.aMaxV, r.aMinV);
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-sky-300">{r.carrierFreqKhz.toFixed(1)}</td>
                        <td className="py-2 px-3 text-slate-300">{r.modFreqKhz.toFixed(2)}</td>
                        <td className="py-2 px-3 text-amber-300 font-semibold">{r.modAmpV.toFixed(2)}</td>
                        <td className="py-2 px-3 text-emerald-300">{r.aMaxV.toFixed(2)}</td>
                        <td className="py-2 px-3 text-emerald-300">{r.aMinV.toFixed(2)}</td>
                        <td className="py-2 px-3 text-white font-bold">{m.toFixed(3)}</td>
                        <td className="py-2 px-3 text-slate-300">
                          {r.lsbKhz.toFixed(1)} / {r.usbKhz.toFixed(1)}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete reading at V_m = ${r.modAmpV.toFixed(2)} V`}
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
      <RadioTransmitterGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="m = (A_max − A_min) / (A_max + A_min) · SB = f_c ± f_m"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record AM envelope readings (A_max and A_min) across at least three modulating amplitudes V_m to compute m, modulation sensitivity k_m, and sideband frequencies."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.distinctVmCount}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="distinct V_m readings"
        notice={
          summary.benchMismatch && summary.recordedBenchId ? (
            <span>
              <strong>Frozen on recorded module:</strong> Results stay visible and frozen for{' '}
              <strong>{TRANSMITTER_BENCHES[summary.recordedBenchId].safeLabel}</strong>. Restore the
              recorded module to add more readings, or clear the table to start fresh.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Carrier Frequency f_c',
            value:
              summary.isUnlocked && summary.carrierFreqKhz !== null
                ? `${summary.carrierFreqKhz.toFixed(1)} kHz`
                : '—',
            subValue: summary.isUnlocked ? '(Active RF carrier)' : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'tx-result-fc',
          },
          {
            label: 'Modulation Index m & Sensitivity',
            value:
              summary.isUnlocked && summary.olsSlopePerV !== null
                ? `k_m = ${summary.olsSlopePerV.toFixed(3)} V⁻¹`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.latestModIndex !== null &&
              summary.sensitivityErrorPct !== null
                ? `(m=${summary.latestModIndex.toFixed(3)} · ${summary.sensitivityErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'tx-result-m',
          },
          {
            label: 'Sideband Frequencies (f_c ± f_m)',
            value:
              summary.isUnlocked && summary.latestLsbKhz !== null && summary.latestUsbKhz !== null
                ? `${summary.latestLsbKhz.toFixed(1)} / ${summary.latestUsbKhz.toFixed(1)} kHz`
                : '—',
            subValue:
              summary.isUnlocked && summary.latestBandwidthKhz !== null
                ? `(BW = ${summary.latestBandwidthKhz.toFixed(2)} kHz)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'tx-result-sb',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedBenchId ? (
            <p>
              <strong className="text-slate-100">Module Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {TRANSMITTER_BENCHES[summary.recordedBenchId].revealedLabel}
              </span>
              . Keep m &lt; 1.00 (A_min &gt; 0 V) for distortion-free AM reception.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={RADIO_TRANSMITTER_PRECAUTIONS} />

      {/* Viva Voce (8 questions) */}
      <GenericVivaSection
        heading="Viva Voce — Transistor Radio Transmitter"
        questions={RADIO_TRANSMITTER_VIVA}
      />
    </ExperimentShell>
  );
};
