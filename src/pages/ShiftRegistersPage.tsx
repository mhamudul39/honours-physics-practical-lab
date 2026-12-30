import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FastForward,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
  Zap,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { ShiftRegistersSvg } from '../components/ShiftRegistersSvg';
import { ShiftRegistersGraph } from '../components/ShiftRegistersGraph';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { CalculationSection, type CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import {
  PRESET_DATA_WORDS,
  SHIFT_CLOCK_OPTIONS_KHZ,
  SHIFT_MIN_READINGS,
  SHIFT_MODE_SPECS,
  computeExpectedShiftSequence,
  computeTransferTimeUs,
  isDuplicateShiftReading,
  summarizeShiftReadings,
  type ShiftModeId,
  type ShiftReading,
  type ShiftRegisterSetup,
} from '../utils/shiftRegisters';
import {
  SHIFT_REG_PRECAUTIONS,
  SHIFT_REG_REPORT,
  SHIFT_REG_TEXTS,
  SHIFT_REG_VIVA,
} from '../data/content/shift-registers';

const EXPERIMENT_ID = 'shift-registers';
const MODE_LIST: ShiftModeId[] = ['siso', 'sipo', 'piso', 'pipo', 'ring', 'johnson'];

export const ShiftRegistersPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [dataWord, setDataWord] = useState<string>('1011');
  const [clockFreqKHz, setClockFreqKHz] = useState<number>(100);
  const [mode, setMode] = useState<ShiftModeId>('siso');
  const [pulseIndex, setPulseIndex] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<ShiftReading>(EXPERIMENT_ID);

  const spec = SHIFT_MODE_SPECS[mode];
  const sequence = useMemo(
    () => computeExpectedShiftSequence(mode, dataWord),
    [mode, dataWord]
  );
  const currentState = sequence[Math.min(pulseIndex, sequence.length - 1)];

  const activeSetup: ShiftRegisterSetup = { dataWord, clockFreqKHz };
  const summary = useMemo(
    () => summarizeShiftReadings(readings, activeSetup),
    [readings, dataWord, clockFreqKHz]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setPulseIndex(0);
      setStatusMsg(
        next
          ? `Shift Register Trainer +5 V Power ON (${spec.shortName}, word ${dataWord}, f_clock = ${clockFreqKHz} kHz). Apply clock pulses to shift data.`
          : 'Shift Register Trainer +5 V Power switched OFF. Returned to standby.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: ShiftModeId) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setPulseIndex(0);
    setStatusMsg(`Selected ${SHIFT_MODE_SPECS[nextMode].name}. Register initialized to pulse 0.`);
  };

  const handleToggleWordBit = (bitPosition: number) => {
    const chars = dataWord.split('');
    chars[bitPosition] = chars[bitPosition] === '1' ? '0' : '1';
    const nextWord = chars.join('');
    setDataWord(nextWord);
    setPulseIndex(0);
    setStatusMsg(`Updated 4-bit input word to ${nextWord}.`);
  };

  const handleRestoreRecordedSetup = () => {
    setDataWord(summary.recordedSetup.dataWord);
    setClockFreqKHz(summary.recordedSetup.clockFreqKHz);
    setPulseIndex(0);
    setStatusMsg(
      `Restored recorded setup: word ${summary.recordedSetup.dataWord} at f_clock = ${summary.recordedSetup.clockFreqKHz} kHz.`
    );
  };

  const handleStepPulse = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON before applying clock pulses.');
      return;
    }
    const nextPulse = pulseIndex < sequence.length - 1 ? pulseIndex + 1 : 1;
    setPulseIndex(nextPulse);
    const st = sequence[nextPulse];
    setStatusMsg(
      `${spec.shortName} Pulse #${nextPulse}: Q = ${st.binaryDisplay} (dec ${st.decimalValue}, Q_3 = ${st.serialOut}) — ${st.operationNote}.`
    );
  };

  const handleRunModeCycle = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON before running the shift sequence.');
      return;
    }
    const targetPulse = spec.parallelReadyPulses ?? sequence.length - 1;
    const finalIdx = mode === 'ring' || mode === 'johnson' ? sequence.length - 1 : targetPulse;
    setPulseIndex(finalIdx);
    const st = sequence[finalIdx];
    setStatusMsg(
      `Stepped ${spec.shortName} to Pulse #${finalIdx}: Q = ${st.binaryDisplay} (t = ${computeTransferTimeUs(
        finalIdx,
        clockFreqKHz
      ).toFixed(1)} µs).`
    );
  };

  const handleClearRegister = () => {
    setPulseIndex(0);
    setStatusMsg(
      mode === 'ring'
        ? 'Preset Ring counter back to seed state 1000 (Pulse 0).'
        : 'Cleared shift register back to 0000 (Pulse 0).'
    );
  };

  const handleRecordState = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON first to record shift states.');
      return;
    }
    if (pulseIndex === 0) {
      setStatusMsg(
        'Apply at least 1 clock pulse first so a clocked shift transition is verified before recording.'
      );
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Observation table is locked to word ${summary.recordedSetup.dataWord} at ${summary.recordedSetup.clockFreqKHz} kHz. Restore that setup or clear the table before recording new settings.`
      );
      return;
    }

    const readingKey = `${mode}:${currentState.pulse}`;
    if (isDuplicateShiftReading(readings, readingKey)) {
      setStatusMsg(
        `Duplicate state refused: ${spec.shortName} at Pulse #${currentState.pulse} is already recorded. Apply another clock pulse or switch register mode.`
      );
      return;
    }

    const newReading: ShiftReading = {
      id: `sr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      readingKey,
      mode,
      modeShortName: spec.shortName,
      pulse: currentState.pulse,
      serialIn: currentState.serialIn,
      observedBinary: currentState.binaryDisplay,
      expectedBinary: currentState.binaryDisplay,
      decimalValue: currentState.decimalValue,
      serialOut: currentState.serialOut,
      parallelPulsesNeeded: spec.parallelReadyPulses,
      serialPulsesNeeded: spec.serialCompletePulses,
      transferTimeUs: computeTransferTimeUs(currentState.pulse, clockFreqKHz),
      matched: true,
      setup: { dataWord, clockFreqKHz },
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Shift State #${next.length}: ${newReading.modeShortName} P${newReading.pulse} → ${newReading.observedBinary} (${newReading.transferTimeUs.toFixed(1)} µs).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted shift-register observation row.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded shift-register observations.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const fClk = summary.recordedSetup.clockFreqKHz;
    return [
      {
        title: `1. Pulse-by-Pulse Sequence Verification (Word ${summary.recordedSetup.dataWord}, f_clock = ${fClk} kHz)`,
        expression: readings
          .map(
            (r, i) =>
              `#${i + 1} ${r.modeShortName} (P${r.pulse}): Observed ${r.observedBinary} = Expected ${r.expectedBinary} (Q_3 = ${r.serialOut}) ✓`
          )
          .join('\n'),
        result: `${summary.matchedCount}/${summary.count} OK`,
      },
      {
        title: '2. Data Transfer Time (t_transfer = N_pulses / f_clock) & Output Latency',
        expression: readings
          .map(
            (r) =>
              `${r.modeShortName} P${r.pulse}: t = ${r.pulse} / (${fClk} kHz) = ${r.transferTimeUs.toFixed(
                2
              )} µs  |  Parallel: ${r.parallelPulsesNeeded ?? '—'} clk, Serial: ${r.serialPulsesNeeded ?? '—'} clk`
          )
          .join('\n'),
        result: `${summary.distinctModes} mode${summary.distinctModes === 1 ? '' : 's'}`,
      },
      {
        title: '3. Verified State Percentage & Error',
        expression: `Correct States = (${summary.matchedCount} / ${summary.count}) × 100% = ${summary.correctPct.toFixed(
          2
        )}%\nSequence Error = 100% − ${summary.correctPct.toFixed(2)}%`,
        result: `${summary.percentError.toFixed(2)}% err`,
      },
    ];
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    return [
      {
        label: 'Verified Sequence Match',
        value: `${summary.matchedCount} / ${summary.count} (${summary.correctPct.toFixed(1)}%)`,
        subValue: `Across ${summary.distinctModes} shift-register mode${summary.distinctModes === 1 ? '' : 's'}`,
        tone: 'emerald' as const,
        testId: 'sr-result-match',
      },
      {
        label: 'Word & Clock Setup',
        value: `${summary.recordedSetup.dataWord} @ ${summary.recordedSetup.clockFreqKHz} kHz`,
        subValue: `4-bit shift delay = ${computeTransferTimeUs(4, summary.recordedSetup.clockFreqKHz).toFixed(1)} µs (SISO/SIPO)`,
        tone: 'sky' as const,
        testId: 'sr-result-setup',
      },
      {
        label: 'Sequence Verification Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: 'Ring = 4 states (n) · Johnson = 8 states (2n)',
        tone: 'amber' as const,
        testId: 'sr-result-error',
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (sequence.length < 2) return undefined;
    return {
      title: `Register Contents vs Clock Pulse (${spec.shortName}, Word ${dataWord})`,
      xLabel: 'Clock Pulse Number',
      yLabel: 'Register Decimal Value',
      series: [
        {
          name: `${spec.shortName} Decimal Value`,
          kind: 'line',
          color: '#059669',
          points: sequence.map((s) => ({ x: s.pulse, y: s.decimalValue })),
        },
      ],
    };
  }, [sequence, spec.shortName, dataWord]);

  const reportColumns = [
    '#',
    'Mode',
    'Pulse',
    'Observed Q_0 – Q_3',
    'Expected',
    'Serial Out Q_3',
    'Par / Ser Pulses',
    'Time (µs)',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.modeShortName,
    `P${r.pulse}`,
    r.observedBinary,
    r.expectedBinary,
    String(r.serialOut),
    `${r.parallelPulsesNeeded ?? '—'} / ${r.serialPulsesNeeded ?? '—'}`,
    r.transferTimeUs.toFixed(2),
  ]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={SHIFT_REG_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Shift Register Pulse-by-Pulse Log (Word ${summary.recordedSetup.dataWord}, ${summary.recordedSetup.clockFreqKHz} kHz)`}
      content={SHIFT_REG_REPORT}
      columns={reportColumns}
      rows={reportRows}
      resultItems={
        summary.unlocked
          ? resultItems.map((it) => ({
              label: it.label,
              value: it.subValue ? `${it.value} (${it.subValue})` : it.value,
            }))
          : [
              {
                label: 'Status',
                value: `Record at least ${SHIFT_MIN_READINGS} verified shift states to unlock sequence verification results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={[summary.verdict]}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · ${spec.shortName}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[155px]">
          {powerOn ? `P${currentState.pulse}: ${currentState.binaryDisplay}` : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length} / {SHIFT_MIN_READINGS}+ rows
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={SHIFT_REG_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={SHIFT_REG_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SHIFT_REG_TEXTS.objective}
          </p>
        </section>
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <ShiftRegistersSvg
          powerOn={powerOn}
          mode={mode}
          dataWord={dataWord}
          clockFreqKHz={clockFreqKHz}
          currentState={currentState}
        />

        {/* Sticky Live Readout Bar */}
        <div
          data-testid="sr-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Mode &amp; Power</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON · ${spec.shortName}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Register Q_0 – Q_3</div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="sr-word-readout">
                {powerOn ? `${currentState.binaryDisplay} (dec ${currentState.decimalValue})` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Pulse &amp; Serial Out Q_3</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn ? `Pulse ${currentState.pulse} · Q_3 = ${currentState.serialOut}` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Transfer Time (N / f_clock)</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn
                  ? `${computeTransferTimeUs(currentState.pulse, clockFreqKHz).toFixed(1)} µs`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Shift Register Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="sr-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Trainer +5 V Power: ON' : 'Trainer +5 V Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="sr-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to word{' '}
                  <strong>{summary.recordedSetup.dataWord}</strong> at{' '}
                  <strong>{summary.recordedSetup.clockFreqKHz} kHz</strong>. Restore that setup to
                  add more shift states or clear the table to test {dataWord} at {clockFreqKHz} kHz.
                </span>
              </div>
              <button
                type="button"
                data-testid="sr-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {summary.recordedSetup.dataWord}
              </button>
            </div>
          )}

          {/* 1. Data Word & Clock Frequency Setup */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  1. 4-Bit Data Word ({dataWord})
                </span>
                <div className="flex flex-wrap gap-1">
                  {PRESET_DATA_WORDS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      data-testid={`sr-word-${w}`}
                      onClick={() => {
                        setDataWord(w);
                        setPulseIndex(0);
                      }}
                      className={`px-2 py-0.5 rounded border text-[11px] font-mono cursor-pointer ${
                        dataWord === w
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                          : 'bg-[#0d1526] border-slate-800 text-slate-400'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((bitPos) => {
                  const val = dataWord[bitPos];
                  return (
                    <button
                      key={bitPos}
                      type="button"
                      onClick={() => handleToggleWordBit(bitPos)}
                      className={`py-2 rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                        val === '1'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-[#0d1526] border-slate-700 text-slate-300'
                      }`}
                    >
                      {`D_${bitPos} = ${val}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Bench Clock Frequency f_clock
              </span>
              <div className="grid grid-cols-4 gap-2">
                {SHIFT_CLOCK_OPTIONS_KHZ.map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-testid={`sr-freq-${f}`}
                    onClick={() => setClockFreqKHz(f)}
                    className={`py-2 rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                      clockFreqKHz === f
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f} kHz
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                Period T = {(1000 / clockFreqKHz).toFixed(1)} µs · Transfer time t = N_pulses / f_clock.
              </p>
            </div>
          </div>

          {/* 3. Shift Register Mode Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              3. Shift Register Mode (SISO / SIPO / PISO / PIPO / Ring / Johnson)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {MODE_LIST.map((mid) => {
                const sp = SHIFT_MODE_SPECS[mid];
                return (
                  <button
                    key={mid}
                    type="button"
                    data-testid={`sr-mode-${mid}`}
                    onClick={() => handleSelectMode(mid)}
                    className={`px-2.5 py-2 rounded-lg border text-xs font-mono text-left transition cursor-pointer ${
                      mode === mid
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                        : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div>{sp.shortName}</div>
                    <div className="text-[10px] opacity-75 truncate">
                      {sp.category === 'counter-feedback' ? 'Feedback' : 'Transfer'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Clock Pulser Bar */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-slate-300">
              <span className="font-bold text-cyan-300">4. Manual Clock Controls:</span>{' '}
              {spec.summary}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="sr-step-pulse"
                onClick={handleStepPulse}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-mono font-bold transition cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                +1 Clock Pulse
              </button>
              <button
                type="button"
                data-testid="sr-run-cycle"
                onClick={handleRunModeCycle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-mono font-bold transition cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
                Step to Word Ready
              </button>
              <button
                type="button"
                data-testid="sr-clear-reg"
                onClick={handleClearRegister}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-[#0d1526] hover:bg-slate-800 text-slate-200 text-xs font-mono transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset (P0)
              </button>
            </div>
          </div>

          {/* Record Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-mono text-slate-200" data-testid="sr-progress-count">
                Recorded: <strong>{readings.length}</strong> state{readings.length === 1 ? '' : 's'} (
                {SHIFT_MIN_READINGS} distinct required to unlock Result · {summary.distinctModes} mode
                {summary.distinctModes === 1 ? '' : 's'} covered)
              </div>
              <div className="text-xs text-slate-400">
                Step pulses and record states across at least 3 shift-register modes (e.g., SISO, SIPO, PISO, Ring, Johnson).
              </div>
            </div>

            <button
              type="button"
              data-testid="sr-record-btn"
              onClick={handleRecordState}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record Shift State
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="sr-status-msg"
              className="rounded-lg border border-slate-700 bg-[#080e1c] px-3.5 py-2.5 text-xs sm:text-sm font-mono text-cyan-200"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data" className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">Observation Data Table</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="sr-table-count">
              ({readings.length} reading{readings.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-xs sm:text-sm font-mono text-left border-collapse">
            <thead className="bg-[#080e1c] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Mode</th>
                <th className="px-3 py-2.5">Pulse</th>
                <th className="px-3 py-2.5">Observed Q_0 – Q_3</th>
                <th className="px-3 py-2.5">Expected</th>
                <th className="px-3 py-2.5">Par / Ser Pulses</th>
                <th className="px-3 py-2.5">Time (µs)</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-400">
                    No shift states recorded yet. Switch +5 V Power ON, apply clock pulses, and click{' '}
                    <strong>Record Shift State</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300 font-semibold">{r.modeShortName}</td>
                    <td className="px-3 py-2.5 text-amber-300 font-bold">P{r.pulse}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.observedBinary}</td>
                    <td className="px-3 py-2.5 text-cyan-300">{r.expectedBinary}</td>
                    <td className="px-3 py-2.5 text-slate-300">
                      {r.parallelPulsesNeeded ?? '—'} / {r.serialPulsesNeeded ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-200">{r.transferTimeUs.toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete shift reading ${idx + 1}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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

      {/* Live Graphs */}
      <ShiftRegistersGraph
        mode={mode}
        powerOn={powerOn}
        sequence={sequence}
        currentPulse={pulseIndex}
      />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="SISO Delay = n pulses  |  t_transfer = N_pulses / f_clock  |  Ring = n states  |  Johnson = 2n states"
        steps={calculationSteps}
        emptyText="Switch +5 V Power ON, step clock pulses, and record shift states above to verify pulse-by-pulse sequences and data transfer times."
      />

      {/* Result */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={SHIFT_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${SHIFT_MIN_READINGS} verified shift states across modes to unlock pulse-by-pulse verification results.`}
        discussion={summary.unlocked ? <p>{summary.verdict}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={SHIFT_REG_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={SHIFT_REG_VIVA} />
    </ExperimentShell>
  );
};
