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
import { DigitalCountersSvg } from '../components/DigitalCountersSvg';
import { DigitalCountersGraph } from '../components/DigitalCountersGraph';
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
  CLOCK_FREQ_OPTIONS_KHZ,
  COUNTER_MIN_READINGS,
  COUNTER_SPECS,
  STAGE_TPD_NS,
  evaluateCounter,
  formatBinary,
  isDuplicateCounterReading,
  isTruncatedModulusCounter,
  nextCounterState,
  summarizeCounterReadings,
  type CounterReading,
  type CounterSetup,
  type CounterTypeId,
} from '../utils/digitalCounters';
import {
  COUNTERS_PRECAUTIONS,
  COUNTERS_REPORT,
  COUNTERS_TEXTS,
  COUNTERS_VIVA,
} from '../data/content/digital-counters';

const EXPERIMENT_ID = 'digital-counters';
const COUNTER_IDS: CounterTypeId[] = [
  'ripple-4bit-7493',
  'decade-mod10-7490',
  'sync-4bit-jk',
  'mod6-ripple-7493',
  'sync-mod12-jk',
];

export const DigitalCountersPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [clockFreqKHz, setClockFreqKHz] = useState<number>(100);
  const [counterId, setCounterId] = useState<CounterTypeId>('ripple-4bit-7493');
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [pulsesApplied, setPulsesApplied] = useState<number>(0);
  const [wrapVerified, setWrapVerified] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<CounterReading>(EXPERIMENT_ID);

  const spec = COUNTER_SPECS[counterId];
  const measurement = useMemo(
    () => evaluateCounter({ powerOn, counterId, clockFreqKHz }),
    [powerOn, counterId, clockFreqKHz]
  );

  const activeSetup: CounterSetup = { clockFreqKHz };
  const summary = useMemo(
    () => summarizeCounterReadings(readings, activeSetup),
    [readings, clockFreqKHz]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) {
        setCurrentCount(0);
        setPulsesApplied(0);
        setWrapVerified(false);
        setStatusMsg('Counter Trainer +5 V DC Power switched OFF. Returned to standby.');
      } else {
        setCurrentCount(0);
        setPulsesApplied(0);
        setWrapVerified(false);
        setStatusMsg(
          `Counter Trainer +5 V Power ON (${spec.shortName}, f_clock = ${clockFreqKHz} kHz). Step pulses or run a full cycle.`
        );
      }
      return next;
    });
  };

  const handleSelectCounter = (nextId: CounterTypeId) => {
    if (nextId === counterId) return;
    setCounterId(nextId);
    setCurrentCount(0);
    setPulsesApplied(0);
    setWrapVerified(false);
    setStatusMsg(`Selected ${COUNTER_SPECS[nextId].name} (Mod-${COUNTER_SPECS[nextId].modulus}).`);
  };

  const handleRestoreRecordedSetup = () => {
    const recFreq = summary.recordedSetup.clockFreqKHz;
    setClockFreqKHz(recFreq);
    setStatusMsg(`Restored recorded bench clock frequency f_clock = ${recFreq} kHz.`);
  };

  const handleStepPulse = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON before stepping clock pulses.');
      return;
    }
    const { nextCount, wrapped } = nextCounterState(currentCount, spec.modulus);
    setCurrentCount(nextCount);
    setPulsesApplied((p) => p + 1);
    if (wrapped) {
      setWrapVerified(true);
      setStatusMsg(
        `Wrap-around verified! ${spec.maxCount} (${formatBinary(spec.maxCount, spec.flipFlops)}) → 0 (${formatBinary(0, spec.flipFlops)}) on pulse #${pulsesApplied + 1}.`
      );
    } else {
      setStatusMsg(
        `Clock Pulse #${pulsesApplied + 1}: Count = ${nextCount} (Binary ${formatBinary(nextCount, spec.flipFlops)}).`
      );
    }
  };

  const handleRunFullCycle = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON before running a full modulus cycle.');
      return;
    }
    setCurrentCount(0);
    setPulsesApplied((p) => p + spec.modulus);
    setWrapVerified(true);
    setStatusMsg(
      `Completed full Mod-${spec.modulus} cycle (${spec.modulus} pulses): counted 0 → ${spec.maxCount} and wrapped cleanly back to ${formatBinary(0, spec.flipFlops)}.`
    );
  };

  const handleResetCounter = () => {
    setCurrentCount(0);
    setPulsesApplied(0);
    setWrapVerified(false);
    setStatusMsg(`Asserted async CLEAR: ${spec.shortName} reset to ${formatBinary(0, spec.flipFlops)}.`);
  };

  const handleRecordCounter = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON first to record a counter design.');
      return;
    }
    if (!measurement) {
      setStatusMsg('No active counter measurement.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Observation table is locked to f_clock = ${summary.recordedSetup.clockFreqKHz} kHz. Restore ${summary.recordedSetup.clockFreqKHz} kHz or clear the table before recording at ${clockFreqKHz} kHz.`
      );
      return;
    }
    if (isDuplicateCounterReading(readings, counterId)) {
      setStatusMsg(
        `Duplicate counter refused: ${spec.shortName} is already recorded. Select a different counter architecture.`
      );
      return;
    }
    if (!wrapVerified) {
      setStatusMsg(
        `Verify one full Mod-${spec.modulus} cycle first: click "Run Full Mod-${spec.modulus} Cycle (${spec.modulus} Pulses)" or step ${spec.modulus} clock pulses until ${spec.maxCount} → 0 wrap-around is confirmed.`
      );
      return;
    }

    const newReading: CounterReading = {
      id: `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      counterId,
      shortName: spec.shortName,
      architecture: measurement.architecture,
      flipFlops: measurement.flipFlops,
      modulus: measurement.modulus,
      maxCount: measurement.maxCount,
      fOutTheoryKHz: measurement.fOutTheoryKHz,
      fOutMeasuredKHz: measurement.fOutMeasuredKHz,
      percentError: measurement.percentError,
      totalDelayNs: measurement.totalDelayNs,
      fMaxMHz: measurement.fMaxMHz,
      wrapVerified: true,
      setup: { clockFreqKHz },
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Counter #${next.length}: ${newReading.shortName} (Mod-${newReading.modulus}, full cycle verified, f_out = ${newReading.fOutMeasuredKHz.toFixed(
        3
      )} kHz, t_total = ${newReading.totalDelayNs.toFixed(1)} ns).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted counter entry from observation table.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded counter observations.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.unlocked || readings.length === 0) return [];
    const fClk = summary.recordedSetup.clockFreqKHz;
    return [
      {
        title: `1. Flip-Flop Requirement (2^n ≥ N) & Frequency Division (f_out = f_clock / N at ${fClk} kHz)`,
        expression: readings
          .map(
            (r) =>
              `${r.shortName}: n=${r.flipFlops} (2^${r.flipFlops}=${1 << r.flipFlops} ≥ ${r.modulus}), f_out = ${fClk} / ${r.modulus} = ${r.fOutTheoryKHz.toFixed(
                3
              )} kHz (Meas: ${r.fOutMeasuredKHz.toFixed(3)} kHz, err = ${r.percentError.toFixed(3)}%)`
          )
          .join('\n'),
        result: `${readings.length} counters`,
      },
      {
        title: `2. Total Propagation Delay & Maximum Frequency (t_pd = ${STAGE_TPD_NS.toFixed(1)} ns/stage)`,
        expression: readings
          .map(
            (r) =>
              `${r.shortName} (${r.architecture === 'synchronous' ? 'Sync: 1×t_pd' : `Ripple: ${r.flipFlops}×t_pd`}): t_total = ${r.totalDelayNs.toFixed(
                1
              )} ns → f_max = 1 / t_total = ${r.fMaxMHz.toFixed(2)} MHz`
          )
          .join('\n'),
        result:
          summary.fastestSyncDelayNs !== null
            ? `${summary.fastestSyncDelayNs.toFixed(1)} ns best`
            : `${readings[0].totalDelayNs.toFixed(1)} ns`,
      },
      {
        title: `3. Mean Frequency-Division Percentage Error (${readings.length} Counter Designs)`,
        expression: `Mean % Error = (${readings
          .map((r) => r.percentError.toFixed(3))
          .join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPercentError.toFixed(3)}% error`,
      },
    ];
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    return [
      {
        label: 'Verified Counter Designs',
        value: `${summary.count} Circuits`,
        subValue: `Reference clock f_clock = ${summary.recordedSetup.clockFreqKHz} kHz`,
        tone: 'sky' as const,
        testId: 'cnt-result-count',
      },
      {
        label: 'Mean Frequency Division Error',
        value: `${summary.meanPercentError.toFixed(3)}%`,
        subValue: 'Measured f_out vs theoretical f_clock / N',
        tone: 'emerald' as const,
        testId: 'cnt-result-error',
      },
      {
        label: 'Propagation Delay Comparison',
        value:
          summary.fastestSyncDelayNs !== null && summary.slowestRippleDelayNs !== null
            ? `${summary.fastestSyncDelayNs.toFixed(1)} ns vs ${summary.slowestRippleDelayNs.toFixed(1)} ns`
            : `${Math.min(...readings.map((r) => r.totalDelayNs)).toFixed(1)} ns min`,
        subValue:
          summary.fastestSyncDelayNs !== null && summary.slowestRippleDelayNs !== null
            ? 'Synchronous (1×t_pd) vs Ripple (n×t_pd)'
            : 'Per-stage t_pd = 15.0 ns',
        tone: 'amber' as const,
        testId: 'cnt-result-delay',
      },
    ];
  }, [summary, readings]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const sorted = [...readings].sort((a, b) => a.modulus - b.modulus);
    return {
      title: `Frequency Division f_out vs Counter Modulus N (f_clock = ${summary.recordedSetup.clockFreqKHz} kHz)`,
      xLabel: 'Counter Modulus N (states)',
      yLabel: 'Output Frequency f_out (kHz)',
      series: [
        {
          name: 'Measured f_out (kHz)',
          kind: 'line',
          color: '#059669',
          points: sorted.map((r) => ({ x: r.modulus, y: r.fOutMeasuredKHz })),
        },
      ],
    };
  }, [readings, summary.recordedSetup.clockFreqKHz]);

  const reportColumns = [
    '#',
    'Counter Design',
    'Type',
    'n / Mod-N',
    'f_out Theory (kHz)',
    'f_out Meas (kHz)',
    '% Error',
    'Delay t_total',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.shortName,
    r.architecture === 'synchronous' ? 'Sync' : 'Ripple',
    `${r.flipFlops} / ${r.modulus}`,
    r.fOutTheoryKHz.toFixed(3),
    r.fOutMeasuredKHz.toFixed(3),
    `${r.percentError.toFixed(3)}%`,
    `${r.totalDelayNs.toFixed(1)} ns`,
  ]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={COUNTERS_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Digital Counters Verification Log (f_clock = ${summary.recordedSetup.clockFreqKHz} kHz)`}
      content={COUNTERS_REPORT}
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
                value:
                  summary.unlockReason ??
                  `Record at least ${COUNTER_MIN_READINGS} distinct counter designs (≥1 ripple, ≥1 synchronous, ≥1 truncated modulus) to unlock results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={summary.unlocked ? [summary.verdict] : []}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · Mod-${spec.modulus}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[160px]">
          {powerOn ? `Count ${currentCount} (${formatBinary(currentCount, spec.flipFlops)})` : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length} / {COUNTER_MIN_READINGS}+ ICs
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={COUNTERS_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={COUNTERS_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {COUNTERS_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <DigitalCountersSvg
          powerOn={powerOn}
          counterId={counterId}
          clockFreqKHz={clockFreqKHz}
          currentCount={currentCount}
          pulsesApplied={pulsesApplied}
          measurement={measurement}
        />

        {/* Sticky Live Readout Bar */}
        <div
          data-testid="cnt-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Counter &amp; Supply</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON · ${spec.shortName}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Current Count (Binary)</div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="cnt-count-readout">
                {powerOn ? `${currentCount} (${formatBinary(currentCount, spec.flipFlops)})` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Divided f_out (f_clock / {spec.modulus})</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn && measurement ? `${measurement.fOutMeasuredKHz.toFixed(3)} kHz` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Total Delay &amp; f_max</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn && measurement
                  ? `${measurement.totalDelayNs.toFixed(1)} ns · ${measurement.fMaxMHz.toFixed(1)} MHz`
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
                Interactive Counter Bench Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="cnt-power-toggle"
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
              data-testid="cnt-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to{' '}
                  <strong>f_clock = {summary.recordedSetup.clockFreqKHz} kHz</strong>, while the
                  generator is set to <strong>{clockFreqKHz} kHz</strong>. Restore{' '}
                  {summary.recordedSetup.clockFreqKHz} kHz to add more counter designs or clear the
                  table to test at {clockFreqKHz} kHz.
                </span>
              </div>
              <button
                type="button"
                data-testid="cnt-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {summary.recordedSetup.clockFreqKHz} kHz
              </button>
            </div>
          )}

          {/* 1. Reference Clock Frequency & 2. Counter Architecture Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                1. Reference Clock f_clock
              </span>
              <div className="grid grid-cols-2 gap-2">
                {CLOCK_FREQ_OPTIONS_KHZ.map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    data-testid={`cnt-freq-${freq}`}
                    onClick={() => {
                      setClockFreqKHz(freq);
                      setStatusMsg(`Set bench clock generator to f_clock = ${freq} kHz.`);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                      clockFreqKHz === freq
                        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {freq} kHz
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                Keep f_clock constant while comparing frequency division across Mod-N counters.
              </p>
            </div>

            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Select Counter Architecture (Ripple / Decade / Synchronous)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {COUNTER_IDS.map((cid) => {
                  const sp = COUNTER_SPECS[cid];
                  return (
                    <button
                      key={cid}
                      type="button"
                      data-testid={`cnt-type-${cid}`}
                      onClick={() => handleSelectCounter(cid)}
                      className={`px-3 py-2 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                        counterId === cid
                          ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                          : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-bold">{sp.shortName}</div>
                      <div className="text-[10.5px] opacity-80">
                        Mod-{sp.modulus} · {sp.architecture === 'synchronous' ? 'Sync' : 'Ripple'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Clock Step & Full-Cycle Verification Buttons */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-slate-300">
              <span className="font-bold text-cyan-300">3. Clock Pulser Controls:</span> Step pulses
              one-by-one or run a full Mod-{spec.modulus} cycle to verify {spec.maxCount} → 0
              wrap-around.
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="cnt-step-pulse"
                onClick={handleStepPulse}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-mono font-bold transition cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                +1 Clock Pulse
              </button>
              <button
                type="button"
                data-testid="cnt-full-cycle"
                onClick={handleRunFullCycle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-mono font-bold transition cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
                Run Full Mod-{spec.modulus} Cycle ({spec.modulus} Pulses)
              </button>
              <button
                type="button"
                data-testid="cnt-reset-btn"
                onClick={handleResetCounter}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-[#0d1526] hover:bg-slate-800 text-slate-200 text-xs font-mono transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset to 0
              </button>
            </div>
          </div>

          {/* Record Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-1">
              <div className="text-xs sm:text-sm font-mono text-slate-200" data-testid="cnt-progress-count">
                Total: <strong>{readings.length}/{COUNTER_MIN_READINGS}+</strong> · Ripple:{' '}
                <strong className={summary.rippleCount >= 1 ? 'text-emerald-300' : 'text-amber-300'}>
                  {summary.rippleCount}/1+
                </strong>{' '}
                · Sync:{' '}
                <strong className={summary.syncCount >= 1 ? 'text-emerald-300' : 'text-amber-300'}>
                  {summary.syncCount}/1+
                </strong>{' '}
                · Truncated Mod-N:{' '}
                <strong className={summary.modulusCount >= 1 ? 'text-emerald-300' : 'text-amber-300'}>
                  {summary.modulusCount}/1+
                </strong>
              </div>
              <div className="text-xs text-slate-400">
                {wrapVerified
                  ? `Full Mod-${spec.modulus} cycle verified (${spec.maxCount} → 0 wrap-around confirmed) — ready to record.`
                  : `Run a full Mod-${spec.modulus} cycle (${spec.modulus} pulses) before recording. Unlock requires ≥1 ripple, ≥1 synchronous, and ≥1 truncated modulus counter (Mod-10, Mod-6, or Mod-12).`}
              </div>
            </div>

            <button
              type="button"
              data-testid="cnt-record-btn"
              onClick={handleRecordCounter}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold shadow transition cursor-pointer ${
                powerOn && wrapVerified
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-slate-800 border border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record Counter Verification
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="cnt-status-msg"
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
            <span className="text-xs font-mono text-slate-400" data-testid="cnt-table-count">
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
                <th className="px-3 py-2.5">Counter Circuit</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">n / Mod-N</th>
                <th className="px-3 py-2.5">f_out Theory (kHz)</th>
                <th className="px-3 py-2.5">f_out Meas (kHz)</th>
                <th className="px-3 py-2.5">% Error</th>
                <th className="px-3 py-2.5">Delay / f_max</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-slate-400">
                    No counter circuits recorded yet. Switch +5 V Power ON, select a counter, run a
                    full wrap-around cycle, and click <strong>Record Counter Verification</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => {
                  const isMod = isTruncatedModulusCounter(r.modulus, r.flipFlops);
                  const categoryLabel =
                    r.architecture === 'synchronous'
                      ? isMod
                        ? `Sync · Mod-${r.modulus}`
                        : 'Synchronous'
                      : isMod
                        ? `Ripple · Mod-${r.modulus}`
                        : 'Ripple';
                  return (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                      <td className="px-3 py-2.5 text-sky-300 font-semibold">{r.shortName}</td>
                      <td className="px-3 py-2.5 text-slate-300">{categoryLabel}</td>
                      <td className="px-3 py-2.5 text-slate-300">
                        {r.flipFlops} FFs / Mod-{r.modulus}
                      </td>
                      <td className="px-3 py-2.5 text-cyan-300">{r.fOutTheoryKHz.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-emerald-300 font-bold">
                        {r.fOutMeasuredKHz.toFixed(3)}
                      </td>
                      <td className="px-3 py-2.5 text-amber-300">{r.percentError.toFixed(3)}%</td>
                      <td className="px-3 py-2.5 text-slate-200">
                        {r.totalDelayNs.toFixed(1)} ns · {r.fMaxMHz.toFixed(1)} MHz
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete counter reading ${idx + 1}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graphs */}
      <DigitalCountersGraph
        counterId={counterId}
        powerOn={powerOn}
        clockFreqKHz={clockFreqKHz}
        currentCount={currentCount}
      />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="2^n ≥ N  |  f_out = f_clock / N  |  t_ripple = n × t_pd  |  t_sync = 1 × t_pd  |  f_max = 1 / t_total"
        steps={calculationSteps}
        locked={!summary.unlocked}
        lockMessage={summary.unlockReason ?? undefined}
        emptyText="Switch +5 V Power ON and record ≥1 ripple, ≥1 synchronous, and ≥1 truncated modulus counter (each after a full cycle) to unlock calculations."
      />

      {/* Result */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={COUNTER_MIN_READINGS}
        locked={!summary.unlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel={`distinct counter designs covering ≥1 ripple, ≥1 synchronous, and ≥1 truncated modulus counter (Mod-10, Mod-6, or Mod-12)`}
        discussion={summary.unlocked ? <p>{summary.verdict}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={COUNTERS_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={COUNTERS_VIVA} />
    </ExperimentShell>
  );
};
