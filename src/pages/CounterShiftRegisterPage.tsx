import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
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
import { CounterShiftRegisterGraph } from '../components/CounterShiftRegisterGraph';
import { CounterShiftRegisterSvg } from '../components/CounterShiftRegisterSvg';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  CSR_PRECAUTIONS,
  CSR_REPORT,
  CSR_TEXTS,
  CSR_VIVA,
} from '../data/content/counter-and-shift-register';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  Bit,
  CSR_MIN_READINGS,
  CSR_MODES,
  CSR_MODE_LIST,
  CSR_MODULUS,
  CsrBits,
  CsrMode,
  CsrReading,
  computeCsrLiveState,
  computeCsrSummary,
  createCsrReading,
  decimalToBits,
  stepCsrState,
  validateCsrReading,
} from '../utils/counterShiftRegister';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'counter-and-shift-register';

export const CounterShiftRegisterPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<CsrReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.mode}-${r.clockPulse}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (readings[0]?.mode ?? 'counter') as CsrMode,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<CsrMode>(initialSettings.mode);
  const [clockPulse, setClockPulse] = useState<number>(0);
  const [serialIn, setSerialIn] = useState<Bit>(1);
  const [bits, setBits] = useState<CsrBits>({ q3: 0, q2: 0, q1: 0, q0: 0 });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode });

  const live = useMemo(
    () => computeCsrLiveState({ powerOn, mode, clockPulse, serialIn, bits }),
    [powerOn, mode, clockPulse, serialIn, bits]
  );

  const validation = useMemo(() => validateCsrReading(live, readings), [live, readings]);
  const summary = useMemo(() => computeCsrSummary(readings, mode), [readings, mode]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `+5 V DC logic supply switched ON (${CSR_MODES[mode].shortName}).`
          : '+5 V DC logic supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: CsrMode) => {
    setMode(nextMode);
    setClockPulse(0);
    setBits({ q3: 0, q2: 0, q1: 0, q0: 0 });
    if (readings.length > 0 && readings[0].mode !== nextMode) {
      setStatusMessage(
        'Operating mode changed after recording. Existing rows and Result stay visible and frozen under the recorded mode.'
      );
    } else {
      setStatusMessage(`Configured JK trainer for ${CSR_MODES[nextMode].shortName}.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedMode) {
      setMode(summary.recordedMode);
      setStatusMessage(`Restored recorded mode (${CSR_MODES[summary.recordedMode].shortName}).`);
    }
  };

  const handlePulseClock = () => {
    if (!powerOn) {
      setStatusMessage('Switch +5 V Logic Power ON before applying a clock pulse.');
      return;
    }
    const nextBits = stepCsrState(mode, bits, serialIn);
    const nextPulse = clockPulse + 1;
    setBits(nextBits);
    setClockPulse(nextPulse);
    setStatusMessage(
      `Applied Clock Pulse #${nextPulse} → Q₃Q₂Q₁Q₀ = ${nextBits.q3}${nextBits.q2}${nextBits.q1}${nextBits.q0}₂.`
    );
  };

  const handleMasterClear = () => {
    setBits({ q3: 0, q2: 0, q1: 0, q0: 0 });
    setClockPulse(0);
    setStatusMessage('Master CLEAR pulsed: Q₃Q₂Q₁Q₀ reset to 0000₂ (CLK = 0).');
  };

  const handleTogglePresetBit = (key: keyof CsrBits) => {
    if (!powerOn) {
      setStatusMessage('Switch +5 V Logic Power ON to preset flip-flop bits.');
      return;
    }
    setBits((prev) => ({ ...prev, [key]: prev[key] === 1 ? 0 : 1 }));
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record state yet.');
      return;
    }
    const row = createCsrReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded CLK #${row.clockPulse} · Q₃Q₂Q₁Q₀ = ${row.binaryStr}₂ (Decimal ${row.decimalVal}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed state row from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all counter / shift register observations.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setClockPulse(0);
    setBits(decimalToBits(0));
    setStatusMessage('Digital logic bench reset. +5 V power supply is OFF.');
  };

  const recordedModeSpec = CSR_MODES[summary.recordedMode ?? mode];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const first = summary.sortedReadings[0];
    const last = summary.sortedReadings[summary.sortedReadings.length - 1];
    const steps: CalculationStep[] = [
      {
        title: '1. Binary-to-Decimal Weighting Verification (Latest Recorded State)',
        expression: `Decimal = 8·Q₃ + 4·Q₂ + 2·Q₁ + 1·Q₀ = 8(${last.q3}) + 4(${last.q2}) + 2(${last.q1}) + 1(${last.q0})`,
        result: `${last.binaryStr}₂ = ${last.decimalVal}₁₀ (at CLK #${last.clockPulse})`,
      },
    ];

    if (summary.isUnlocked && summary.recordedMode !== null) {
      if (summary.recordedMode === 'counter') {
        steps.push({
          title: '2. Modulo-16 Counter Modulus & Frequency Division',
          expression: `n = 4 flip-flops  ⇒  Modulus N = 2⁴ = ${CSR_MODULUS} states (0000₂–1111₂), f(Q₃) = f_clk / 16`,
          result: `Observed range: ${summary.minDecimal} → ${summary.maxDecimal} (${summary.distinctReadingsCount} distinct pulses)`,
        });
      } else {
        const dir = summary.recordedMode === 'shift-right' ? 'Q₃ → Q₂ → Q₁ → Q₀' : 'Q₀ → Q₁ → Q₂ → Q₃';
        steps.push({
          title: '2. Serial Shift Register Bit Transfer Rule',
          expression: `Direction: ${dir} · Entered D_in sequence: [${summary.sortedReadings.map((r) => r.serialIn ?? 0).join(', ')}]`,
          result: `Start ${first.binaryStr}₂ → End ${last.binaryStr}₂`,
        });
      }

      steps.push({
        title: '3. Clock-by-Clock State Transition Verification',
        expression: `Matched transitions = ${summary.matchedTransitions} / ${summary.totalTransitions} consecutive clocked transitions`,
        result: `Bit Error = ${(summary.bitErrorPct ?? 0).toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.bitErrorPct === null) return [];
    return [
      `${summary.verificationLabel} across ${summary.distinctReadingsCount} distinct clock pulses.`,
      `State transition accuracy: ${summary.matchedTransitions}/${summary.totalTransitions} verified (${summary.bitErrorPct.toFixed(2)}% bit error).`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'CLK #',
    'D_in',
    'Q₃',
    'Q₂',
    'Q₁',
    'Q₀',
    'Binary',
    'Decimal',
  ];
  const reportTableRows = summary.sortedReadings.map((r) => [
    `${r.clockPulse}`,
    r.serialIn === null ? '—' : `${r.serialIn}`,
    `${r.q3}`,
    `${r.q2}`,
    `${r.q1}`,
    `${r.q0}`,
    r.binaryStr,
    `${r.decimalVal}`,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `${recordedModeSpec.shortName}: Decimal Output State vs Clock Pulse`,
      xLabel: 'Clock Pulse Number (CLK)',
      yLabel: 'Output State Value (Decimal 0–15)',
      series: [
        {
          name: 'Output State (Dec)',
          kind: 'line',
          color: '#0284c7',
          points: summary.sortedReadings.map((r) => ({ x: r.clockPulse, y: r.decimalVal })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedModeSpec.shortName]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? '+5V ON' : 'OFF'}
        </span>
        <span className="text-sky-300">CLK #{clockPulse}</span>
        <span className="text-emerald-300">
          {powerOn ? `${live.binaryStr}₂ (${live.decimalVal})` : '—'}
        </span>
        <span className="text-slate-300" data-testid="csr-mobile-progress">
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
          onClick={handlePulseClock}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          CLK ↑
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
      title="Counter and Shift Register"
      subtitle="4-Bit JK Flip-Flop Modulo-16 Counter & Shift Right / Left Register"
      footerFormula={CSR_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="csr-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {CSR_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Counter and Shift Register"
          subtitle={`Mode: ${recordedModeSpec.shortName} · 4 JK Flip-Flops (Q₃–Q₀)`}
          tableHeading="Observation Table: Clock Pulses & Binary Output States (Q₃ Q₂ Q₁ Q₀)"
          content={CSR_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.bitErrorPct !== null
              ? [
                  {
                    label: 'Sequential Verification',
                    value: summary.verificationLabel,
                  },
                  {
                    label: 'Transition Accuracy & Bit Error',
                    value: `${summary.matchedTransitions}/${summary.totalTransitions} transitions matched (${summary.bitErrorPct.toFixed(2)}% error)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct clock pulses to verify sequential operation.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <CounterShiftRegisterSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              JK Flip-Flop Trainer Controls — Clock, Mode & Input Switches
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
              1. Logic Trainer +5 V DC Power Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="csr-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Power ON (+5 V)' : 'Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="csr-mode-select" className="block text-xs font-mono text-slate-400">
              2. Circuit Configuration Mode
            </label>
            <select
              id="csr-mode-select"
              value={mode}
              onChange={(e) => handleSelectMode(e.target.value as CsrMode)}
              data-testid="csr-mode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {CSR_MODE_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="csr-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Circuit mode changed after recording {summary.totalReadings} state(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under {recordedModeSpec.shortName}. Restore the recorded mode to continue,
                or clear the table to start a new mode.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="csr-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Mode
            </button>
          </div>
        )}

        {/* Clock Pulse, Serial Input & Preset Switches */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              3. Clock Pulse Generator, Serial Data Switch & Bit Presets
            </span>
            <span className="text-sm font-mono font-bold text-emerald-300" data-testid="csr-live-state">
              {powerOn
                ? `CLK #${clockPulse} · Q = ${live.binaryStr}₂ (Dec ${live.decimalVal})`
                : 'Power OFF'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePulseClock}
              data-testid="csr-clock-btn"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-mono text-sm font-bold border cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Zap className="w-4 h-4" aria-hidden="true" />
              Pulse Clock (CLK ↑)
            </button>

            <button
              type="button"
              onClick={handleMasterClear}
              data-testid="csr-clear-ff"
              className="px-3 py-2 rounded-lg font-mono text-xs font-bold border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400 cursor-pointer"
            >
              Master Clear (0000)
            </button>

            {mode !== 'counter' && (
              <div className="flex items-center gap-1.5 pl-1">
                <span className="text-xs font-mono text-slate-400">Serial Input D_in:</span>
                {([0, 1] as Bit[]).map((b) => (
                  <button
                    key={`din-${b}`}
                    type="button"
                    onClick={() => setSerialIn(b)}
                    data-testid={`csr-din-${b}`}
                    className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold border cursor-pointer ${
                      serialIn === b
                        ? 'bg-amber-500 border-amber-400 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    D_in = {b}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Individual Parallel Preset Switches */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
            <span className="text-xs font-mono text-slate-400">Manual Bit Switches:</span>
            {(['q3', 'q2', 'q1', 'q0'] as (keyof CsrBits)[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleTogglePresetBit(k)}
                data-testid={`csr-bit-${k}`}
                className={`px-2.5 py-1 rounded-md font-mono text-xs border cursor-pointer ${
                  powerOn && bits[k] === 1
                    ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {k.toUpperCase()} = {powerOn ? bits[k] : 0}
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
                data-testid="csr-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="csr-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="csr-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record State (CLK #{clockPulse})
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="csr-readings-progress">
            Recorded states:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {CSR_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct pulses)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Clock Pulses & Binary Output States
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="csr-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">CLK #</th>
                  <th className="py-2.5 px-3">D_in</th>
                  <th className="py-2.5 px-3">Q₃</th>
                  <th className="py-2.5 px-3">Q₂</th>
                  <th className="py-2.5 px-3">Q₁</th>
                  <th className="py-2.5 px-3">Q₀</th>
                  <th className="py-2.5 px-3">Binary</th>
                  <th className="py-2.5 px-3">Decimal</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                      No states recorded yet. Switch +5 V Power ON, pulse the Clock button, and record at least 3 distinct clock pulses.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-sky-300 font-semibold">{r.clockPulse}</td>
                      <td className="py-2 px-3 text-amber-200">{r.serialIn === null ? '—' : r.serialIn}</td>
                      <td className="py-2 px-3 text-purple-300">{r.q3}</td>
                      <td className="py-2 px-3 text-amber-300">{r.q2}</td>
                      <td className="py-2 px-3 text-emerald-300">{r.q1}</td>
                      <td className="py-2 px-3 text-sky-300">{r.q0}</td>
                      <td className="py-2 px-3 text-emerald-200 font-bold">{r.binaryStr}₂</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.decimalVal}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for CLK ${r.clockPulse}`}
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

      {/* Live Timing Diagram */}
      <CounterShiftRegisterGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="Modulo-16: N = 2⁴ = 16 · Decimal = 8Q₃ + 4Q₂ + 2Q₁ + Q₀ · Shift Right/Left per CLK"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch Power ON, step through at least 3 distinct clock pulses, and record each output state to verify counting or shifting."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={CSR_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct clock pulse states"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded mode:</strong> {summary.mismatchDetail} Your recorded
              states and verification result stay visible and frozen under {recordedModeSpec.shortName}.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Operation Verification',
            value: summary.isUnlocked ? summary.verificationLabel : '—',
            subValue: summary.isUnlocked
              ? `(${summary.distinctReadingsCount} distinct clock pulses · ${recordedModeSpec.shortName})`
              : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'csr-result-status',
          },
          {
            label: 'Transition Accuracy & Bit Error',
            value:
              summary.isUnlocked && summary.bitErrorPct !== null
                ? `${summary.matchedTransitions}/${summary.totalTransitions} matched`
                : '—',
            subValue:
              summary.isUnlocked && summary.bitErrorPct !== null
                ? `(${summary.bitErrorPct.toFixed(2)}% bit error)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'csr-result-error',
          },
        ]}
        discussion={
          summary.isUnlocked ? (
            <p>
              <strong className="text-slate-100">Sequential Summary:</strong>{' '}
              {summary.recordedMode === 'counter'
                ? summary.fullMod16Observed
                  ? 'All 16 modulo-16 states (0000₂ to 1111₂) and binary counting transitions are verified.'
                  : `Modulo-16 binary counting verified from ${summary.minDecimal} to ${summary.maxDecimal}. Continue stepping through pulse 16 to observe full 0–15 rollover.`
                : `Serial ${summary.recordedMode === 'shift-right' ? 'rightward (Q₃→Q₀)' : 'leftward (Q₀→Q₃)'} bit propagation across the 4-bit JK shift register is verified with ${(summary.bitErrorPct ?? 0).toFixed(2)}% error.`}
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={CSR_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Counter and Shift Register"
        questions={CSR_VIVA}
      />
    </ExperimentShell>
  );
};
