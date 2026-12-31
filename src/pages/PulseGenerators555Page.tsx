import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
  Zap,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { PulseGenerators555Svg } from '../components/PulseGenerators555Svg';
import { PulseGenerators555Graph } from '../components/PulseGenerators555Graph';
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
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  PULSE_555_MIN_READINGS,
  PULSE_555_MODES,
  PULSE_555_PRESETS,
  evaluatePulse555,
  isDuplicatePulse555Reading,
  samplePulse555Waveforms,
  summarizePulse555Readings,
  type Pulse555Mode,
  type Pulse555Reading,
  type Pulse555Setup,
} from '../utils/pulseGenerators555';
import {
  PULSE_555_PRECAUTIONS,
  PULSE_555_REPORT,
  PULSE_555_TEXTS,
  PULSE_555_VIVA,
} from '../data/content/pulse-generators-astable-monostable';

const EXPERIMENT_ID = 'pulse-generators-astable-monostable';

export const PulseGenerators555Page: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<Pulse555Reading>(EXPERIMENT_ID);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (latestReading?.mode ?? 'astable') as Pulse555Mode,
        raKOhm: latestReading?.raKOhm ?? PULSE_555_MODES.astable.defaultRA,
        rbKOhm: latestReading?.rbKOhm ?? PULSE_555_MODES.astable.defaultRB,
        cMicroF: latestReading?.cMicroF ?? PULSE_555_MODES.astable.defaultC,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Power ALWAYS starts OFF on every page load
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<Pulse555Mode>(initialSettings.mode);
  const [triggered, setTriggered] = useState(false);

  const [raKOhm, setRaKOhm] = useState<number>(initialSettings.raKOhm);
  const [rbKOhm, setRbKOhm] = useState<number>(initialSettings.rbKOhm);
  const [cMicroF, setCMicroF] = useState<number>(initialSettings.cMicroF);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [selectedGraphIdx, setSelectedGraphIdx] = useState<number>(
    readings.length > 0 ? readings.length - 1 : 0
  );
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode, raKOhm, rbKOhm, cMicroF });

  const currentSetup: Pulse555Setup = { mode };

  const measurement = useMemo(
    () =>
      evaluatePulse555({
        powerOn,
        mode,
        triggered,
        raKOhm,
        rbKOhm,
        cMicroF,
      }),
    [powerOn, mode, triggered, raKOhm, rbKOhm, cMicroF]
  );

  const summary = useMemo(
    () => summarizePulse555Readings(readings, currentSetup),
    [readings, mode]
  );

  const setupMismatch = readings.length > 0 && summary.recordedSetup.mode !== mode;
  const activeModeSpec = PULSE_555_MODES[mode];
  const recordedModeSpec = PULSE_555_MODES[summary.recordedSetup.mode];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) setTriggered(false);
      setStatusMsg(
        next
          ? mode === 'astable'
            ? '+5.0 V supply switched ON. IC 555 is oscillating freely; adjust R_A, R_B, C and record timing readings.'
            : '+5.0 V supply switched ON. IC 555 Monostable is armed at 0 V — click Fire Pin 2 Trigger Pulse to generate a one-shot pulse.'
          : '+5.0 V supply switched OFF. Output and capacitor returned to 0.00 V standby.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: Pulse555Mode) => {
    setMode(nextMode);
    setTriggered(false);
    const spec = PULSE_555_MODES[nextMode];
    setRaKOhm(spec.defaultRA);
    setRbKOhm(spec.defaultRB);
    setCMicroF(spec.defaultC);
    setStatusMsg(null);
  };

  const handleRestoreRecordedSetup = () => {
    const rec = summary.recordedSetup.mode;
    setMode(rec);
    setTriggered(false);
    const spec = PULSE_555_MODES[rec];
    setRaKOhm(spec.defaultRA);
    setRbKOhm(spec.defaultRB);
    setCMicroF(spec.defaultC);
    setStatusMsg(`Restored recorded multivibrator mode: ${recordedModeSpec.shortLabel}.`);
  };

  const handleFireTrigger = () => {
    if (!powerOn) {
      setStatusMsg('Cannot fire trigger pulse: switch +5.0 V DC Power ON first.');
      return;
    }
    if (mode !== 'monostable') return;
    setTriggered(true);
    setStatusMsg(
      `Applied negative-edge trigger pulse (< 1.67 V) to Pin 2. Captured one-shot pulse for R_A = ${raKOhm} kΩ, C = ${cMicroF} µF.`
    );
  };

  const handleApplyPreset = (idx: number) => {
    const preset = PULSE_555_PRESETS[mode][idx];
    if (!preset) return;
    setRaKOhm(preset.raKOhm);
    setRbKOhm(preset.rbKOhm);
    setCMicroF(preset.cMicroF);
    if (mode === 'monostable') setTriggered(false);
    setStatusMsg(
      mode === 'monostable'
        ? `Loaded preset ${preset.label} (${preset.description}). Press Fire Pin 2 Trigger Pulse to capture the pulse width.`
        : `Loaded preset ${preset.label} (${preset.description}).`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg('Cannot record reading: switch +5.0 V DC Power ON first.');
      return;
    }
    if (mode === 'monostable' && !triggered) {
      setStatusMsg('Cannot record monostable pulse: apply a negative-edge Trigger Pulse on Pin 2 first.');
      return;
    }
    if (!measurement) return;
    if (setupMismatch) {
      setStatusMsg(
        `Mode changed after recording (${recordedModeSpec.shortLabel}). Restore the recorded mode or clear the table first.`
      );
      return;
    }
    if (isDuplicatePulse555Reading(readings, measurement)) {
      setStatusMsg(
        'Duplicate reading refused: change R_A, R_B, or C to a distinct combination before recording another trial.'
      );
      return;
    }

    const row: Pulse555Reading = {
      ...measurement,
      id: `p555-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const nextList = [...readings, row];
    setReadings(nextList);
    setSelectedGraphIdx(nextList.length - 1);
    setStatusMsg(
      row.mode === 'astable'
        ? `Recorded Astable reading #${nextList.length}: f = ${row.measuredFreqHz.toFixed(2)} Hz, T = ${row.measuredPeriodMs.toFixed(3)} ms, Duty = ${row.measuredDutyPct.toFixed(2)}%.`
        : `Recorded Monostable reading #${nextList.length}: T_W = ${row.measuredPulseWidthMs.toFixed(3)} ms (calc ${row.theoreticalPulseWidthMs.toFixed(3)} ms).`
    );
  };

  const handleDeleteReading = (id: string) => {
    const next = readings.filter((r) => r.id !== id);
    setReadings(next);
    setSelectedGraphIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
    setStatusMsg('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setSelectedGraphIdx(0);
    setStatusMsg('Cleared all recorded readings.');
  };

  // Step-by-step calculation reproducing displayed table values EXACTLY (gated while Result is locked)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.unlocked || readings.length === 0) return [];
    const chosenIdx = Math.min(selectedGraphIdx, readings.length - 1);
    const r = readings[chosenIdx] ?? readings[readings.length - 1];

    if (r.mode === 'astable') {
      const denomMs = (r.raKOhm + 2 * r.rbKOhm) * r.cMicroF;
      return [
        {
          title: `1. Astable Frequency Formula (Reading #${chosenIdx + 1})`,
          expression: `f_calc = 1.44 / ((R_A + 2R_B)·C) = 1440 / ((${r.raKOhm} + 2 × ${r.rbKOhm}) × ${r.cMicroF}) = 1440 / ${denomMs.toFixed(3)}`,
          result: `${r.theoreticalFreqHz.toFixed(2)} Hz`,
        },
        {
          title: '2. Theoretical Period T and Duty Cycle D',
          expression: `T_calc = 1000 / ${r.theoreticalFreqHz.toFixed(2)} = ${r.theoreticalPeriodMs.toFixed(3)} ms\nD_calc = (${r.raKOhm} + ${r.rbKOhm}) / (${r.raKOhm} + 2 × ${r.rbKOhm}) × 100%`,
          result: `D = ${r.theoreticalDutyPct.toFixed(2)}%`,
        },
        {
          title: '3. Measured Frequency vs Calculated Frequency % Error',
          expression: `(|${r.measuredFreqHz.toFixed(2)} − ${r.theoreticalFreqHz.toFixed(2)}| / ${r.theoreticalFreqHz.toFixed(2)}) × 100%`,
          result: `${r.percentError.toFixed(2)}%`,
        },
        {
          title: `4. Mean Percentage Error Across All ${readings.length} Astable Reading(s)`,
          expression: `(${readings.map((x) => x.percentError.toFixed(2)).join(' + ')}) / ${readings.length}`,
          result: `${summary.meanPercentError.toFixed(2)}%`,
        },
      ];
    }

    return [
      {
        title: `1. Monostable Pulse Width Formula (Reading #${chosenIdx + 1})`,
        expression: `T_W(calc) = 1.1 × R_A × C = 1.1 × ${r.raKOhm} kΩ × ${r.cMicroF} µF`,
        result: `${r.theoreticalPulseWidthMs.toFixed(3)} ms`,
      },
      {
        title: '2. Measured vs Calculated Pulse Width % Error',
        expression: `(|${r.measuredPulseWidthMs.toFixed(3)} − ${r.theoreticalPulseWidthMs.toFixed(3)}| / ${r.theoreticalPulseWidthMs.toFixed(3)}) × 100%`,
        result: `${r.percentError.toFixed(2)}%`,
      },
      {
        title: `3. Mean Percentage Error Across All ${readings.length} Monostable Reading(s)`,
        expression: `(${readings.map((x) => x.percentError.toFixed(2)).join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPercentError.toFixed(2)}%`,
      },
    ];
  }, [readings, selectedGraphIdx, summary.meanPercentError, summary.unlocked]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    const isRecAstable = summary.recordedSetup.mode === 'astable';
    return [
      {
        label: 'Recorded Multivibrator Mode',
        value: recordedModeSpec.shortLabel,
        subValue: isRecAstable ? 'f = 1.44 / ((R_A + 2R_B)C)' : 'T_W = 1.1 R_A C',
        tone: 'sky' as const,
        testId: 'p555-result-mode',
      },
      {
        label: isRecAstable ? 'Measured Frequency Range' : 'Measured Pulse Width Range',
        value: isRecAstable
          ? `${summary.minPrimary.toFixed(1)} – ${summary.maxPrimary.toFixed(1)} Hz`
          : `${summary.minPrimary.toFixed(3)} – ${summary.maxPrimary.toFixed(3)} ms`,
        subValue: `Across ${summary.count} distinct RC sets`,
        tone: 'emerald' as const,
        testId: 'p555-result-range',
      },
      {
        label: 'Mean Percentage Error',
        value: `${summary.meanPercentError.toFixed(2)}%`,
        subValue: isRecAstable
          ? 'Measured vs Calculated Frequency f'
          : 'Measured vs Calculated Pulse Width T_W',
        tone: 'amber' as const,
        testId: 'p555-result-error',
      },
      {
        label: isRecAstable ? 'Mean Duty Cycle' : 'Trigger Operation',
        value: isRecAstable ? `${summary.meanDutyPct.toFixed(2)}%` : 'Pin 2 Falling Edge Verified',
        subValue: isRecAstable ? 'Always > 50% in standard 555 astable' : 'Capacitor ramps 0 V → 2/3 V_CC (3.33 V)',
        tone: 'slate' as const,
        testId: 'p555-result-duty',
      },
    ];
  }, [summary, recordedModeSpec]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const chosen = readings[Math.min(selectedGraphIdx, readings.length - 1)] ?? readings[readings.length - 1];
    const wave = samplePulse555Waveforms(chosen, 36);
    return {
      title: `IC 555 Output & Capacitor Timing (${recordedModeSpec.shortLabel})`,
      xLabel: 'Time t (ms)',
      yLabel: 'Voltage (V)',
      series: [
        {
          name: 'Pin 3 Output V_out(t)',
          kind: 'line',
          color: '#059669',
          points: wave.samples.map((s) => ({ x: s.timeMs, y: s.vout })),
        },
        {
          name: 'Capacitor V_C(t)',
          kind: 'line',
          color: '#d97706',
          points: wave.samples.map((s) => ({ x: s.timeMs, y: s.vcap })),
        },
      ],
    };
  }, [readings, selectedGraphIdx, recordedModeSpec]);

  const isTableAstable = summary.recordedSetup.mode === 'astable';
  const reportColumns = isTableAstable
    ? ['#', 'R_A (kΩ)', 'R_B (kΩ)', 'C (µF)', 'T Meas (ms)', 'f Meas (Hz)', 'f Calc (Hz)', 'Duty (%)', 't_HIGH (ms)', '% Error']
    : ['#', 'R_A (kΩ)', 'C (µF)', 'T_W Meas (ms)', 'T_W Calc (ms)', '% Error'];

  const reportRows = readings.map((r, idx) =>
    isTableAstable
      ? [
          String(idx + 1),
          String(r.raKOhm),
          String(r.rbKOhm),
          String(r.cMicroF),
          r.measuredPeriodMs.toFixed(3),
          r.measuredFreqHz.toFixed(2),
          r.theoreticalFreqHz.toFixed(2),
          r.measuredDutyPct.toFixed(2),
          r.measuredPulseWidthMs.toFixed(3),
          `${r.percentError.toFixed(2)}%`,
        ]
      : [
          String(idx + 1),
          String(r.raKOhm),
          String(r.cMicroF),
          r.measuredPulseWidthMs.toFixed(3),
          r.theoreticalPulseWidthMs.toFixed(3),
          `${r.percentError.toFixed(2)}%`,
        ]
  );

  const reportSummaryLines = summary.unlocked
    ? [
        `Recorded Mode: ${recordedModeSpec.title}`,
        `Formula Verified: ${recordedModeSpec.formulaLabel}`,
        `Mean Percentage Error: ${summary.meanPercentError.toFixed(2)}% across ${summary.count} readings`,
        summary.verdict,
      ]
    : [`Record at least ${PULSE_555_MIN_READINGS} distinct RC sets to finalize IC 555 timing results.`];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={PULSE_555_TEXTS.title}
      subtitle=""
      tableHeading={`IC 555 Timing Observation Table (${recordedModeSpec.shortLabel})`}
      content={PULSE_555_REPORT}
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
                value: `Record at least ${PULSE_555_MIN_READINGS} distinct RC configurations to unlock final results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={reportSummaryLines}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · ${mode === 'astable' ? 'Astable' : 'Mono'}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300">
          {powerOn && measurement
            ? mode === 'astable'
              ? `${measurement.measuredFreqHz.toFixed(1)}Hz · ${measurement.measuredDutyPct.toFixed(0)}%`
              : `T_W=${measurement.measuredPulseWidthMs.toFixed(2)}ms`
            : mode === 'monostable' && powerOn
            ? 'Press Trigger'
            : 'Standby'}
        </span>
        <span className="text-slate-300" data-testid="p555-mobile-progress">
          {readings.length} / {PULSE_555_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={PULSE_555_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="Astable: f = 1.44 / ((R_A + 2R_B)·C)  |  Monostable: T_W = 1.1 · R · C"
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed" data-testid="p555-objective">
            {PULSE_555_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Bench Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <PulseGenerators555Svg
          powerOn={powerOn}
          mode={mode}
          triggered={triggered}
          raKOhm={raKOhm}
          rbKOhm={rbKOhm}
          cMicroF={cMicroF}
          measurement={measurement}
        />

        {/* Sticky Readout Bar directly below apparatus diagram */}
        <div
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
          data-testid="p555-sticky-readout"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Supply &amp; Mode</div>
              <div className={powerOn ? 'text-emerald-400 font-bold mt-0.5' : 'text-slate-400 font-bold mt-0.5'}>
                {powerOn ? `ON · ${mode === 'astable' ? 'Astable' : 'Monostable'}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">
                {mode === 'astable' ? 'Measured Frequency f' : 'Measured Pulse Width T_W'}
              </div>
              <div className="text-sky-300 font-bold mt-0.5">
                {powerOn && measurement
                  ? mode === 'astable'
                    ? `${measurement.measuredFreqHz.toFixed(2)} Hz`
                    : `${measurement.measuredPulseWidthMs.toFixed(3)} ms`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">
                {mode === 'astable' ? 'Period T / Duty Cycle' : 'Trigger & Output State'}
              </div>
              <div className="text-amber-300 font-bold mt-0.5">
                {powerOn && measurement
                  ? mode === 'astable'
                    ? `${measurement.measuredPeriodMs.toFixed(3)} ms · ${measurement.measuredDutyPct.toFixed(1)}%`
                    : 'Triggered · One-Shot ✓'
                  : mode === 'monostable' && powerOn
                  ? 'Awaiting Pin 2 Trigger'
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">
                {mode === 'astable' ? 'Pulse High / Low' : 'Active RC Product'}
              </div>
              <div className="text-emerald-300 font-bold mt-0.5">
                {powerOn && measurement
                  ? mode === 'astable'
                    ? `${measurement.measuredPulseWidthMs.toFixed(2)} / ${measurement.tLowMs.toFixed(2)} ms`
                    : `RC = ${(raKOhm * cMicroF).toFixed(3)} ms`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Bench Controls Card */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-semibold text-white">
                IC 555 Circuit Controls: Resistors, Capacitor &amp; Trigger
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {mode === 'monostable' && (
                <button
                  type="button"
                  onClick={handleFireTrigger}
                  data-testid="p555-trigger-btn"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono font-bold border transition-colors cursor-pointer ${
                    powerOn
                      ? 'bg-sky-600/25 border-sky-400 text-sky-200 hover:bg-sky-600/35'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700/60'
                  }`}
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  Fire Pin 2 Trigger Pulse
                </button>
              )}

              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="p555-power-toggle"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono font-bold border transition-colors cursor-pointer ${
                  powerOn
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 hover:bg-emerald-600/30'
                    : 'bg-rose-600/20 border-rose-500/80 text-rose-200 hover:bg-rose-600/30'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {powerOn ? 'Power ON (+5 V)' : 'Power OFF — Switch ON'}
              </button>
            </div>
          </div>

          {/* Setup Mismatch Warning (keeps Result visible & frozen with recorded setup!) */}
          {setupMismatch && (
            <div
              className="rounded-lg border border-amber-500/60 bg-amber-950/35 p-3.5 flex flex-wrap items-center justify-between gap-3"
              role="alert"
              data-testid="p555-setup-mismatch"
            >
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your recorded table, live timing graph, and Result are locked to{' '}
                  <strong>{recordedModeSpec.shortLabel}</strong>. Restore the recorded mode to add
                  more rows, or clear the table to switch modes.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSetup}
                data-testid="p555-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400 text-amber-200 text-xs font-mono font-bold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore Recorded Mode
              </button>
            </div>
          )}

          {/* Mode Selector */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              1. Select IC 555 Multivibrator Mode
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(PULSE_555_MODES) as Pulse555Mode[]).map((mKey) => {
                const spec = PULSE_555_MODES[mKey];
                const active = mode === mKey;
                return (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => handleSelectMode(mKey)}
                    data-testid={`p555-mode-${mKey}`}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-sm font-bold">{spec.title}</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">{spec.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Lab RC Presets */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              2. Quick RC Timing Presets ({activeModeSpec.shortLabel})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {PULSE_555_PRESETS[mode].map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleApplyPreset(idx)}
                  data-testid={`p555-preset-${idx}`}
                  className="px-3 py-2 rounded-lg border border-slate-700/80 bg-slate-900/80 hover:border-cyan-500/70 hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-mono font-bold text-cyan-200">{preset.label}</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Resistors & Capacitor Inputs */}
          <div className={`grid grid-cols-1 ${mode === 'astable' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
            {/* R_A */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="p555-ra-input" className="text-slate-300 font-semibold">
                  {mode === 'astable' ? 'Resistor R_A (kΩ)' : 'Timing Resistor R (kΩ)'}
                </label>
                <span className="text-amber-300 font-bold">{raKOhm} kΩ</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                step={1}
                value={raKOhm}
                onChange={(e) => {
                  setRaKOhm(Number(e.target.value));
                  if (mode === 'monostable') setTriggered(false);
                }}
                aria-label="Resistor RA slider in kilohms"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <input
                id="p555-ra-input"
                data-testid="p555-ra-input"
                type="number"
                min={1}
                max={100}
                step={1}
                value={raKOhm}
                onChange={(e) => {
                  setRaKOhm(Number(e.target.value));
                  if (mode === 'monostable') setTriggered(false);
                }}
                className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>

            {/* R_B (Astable only) */}
            {mode === 'astable' && (
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <label htmlFor="p555-rb-input" className="text-slate-300 font-semibold">
                    Resistor R_B (kΩ)
                  </label>
                  <span className="text-sky-300 font-bold">{rbKOhm} kΩ</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={rbKOhm}
                  onChange={(e) => setRbKOhm(Number(e.target.value))}
                  aria-label="Resistor RB slider in kilohms"
                  className="w-full accent-sky-400 cursor-pointer"
                />
                <input
                  id="p555-rb-input"
                  data-testid="p555-rb-input"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={rbKOhm}
                  onChange={(e) => setRbKOhm(Number(e.target.value))}
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>
            )}

            {/* Capacitor C (µF) */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="p555-c-input" className="text-slate-300 font-semibold">
                  Capacitor C (µF)
                </label>
                <span className="text-emerald-300 font-bold">{cMicroF} µF</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={2.0}
                step={0.01}
                value={Math.min(2.0, cMicroF)}
                onChange={(e) => {
                  setCMicroF(Number(e.target.value));
                  if (mode === 'monostable') setTriggered(false);
                }}
                aria-label="Timing capacitor slider in microfarads"
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <input
                id="p555-c-input"
                data-testid="p555-c-input"
                type="number"
                min={0.01}
                max={10}
                step={0.01}
                value={cMicroF}
                onChange={(e) => {
                  setCMicroF(Number(e.target.value));
                  if (mode === 'monostable') setTriggered(false);
                }}
                className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>

          {/* Record Reading Action Bar & Uncapped Progress Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300" data-testid="p555-progress-count">
              <Activity className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>
                Recorded: <strong className="text-white">{readings.length}</strong> reading
                {readings.length === 1 ? '' : 's'} ({PULSE_555_MIN_READINGS} distinct required to unlock Result)
              </span>
            </div>

            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="p555-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                powerOn && !setupMismatch && (mode === 'astable' || triggered)
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700/70'
              }`}
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Add Timing Reading to Table
            </button>
          </div>

          {statusMsg && (
            <div
              className="rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs sm:text-sm font-mono text-cyan-200"
              role="status"
              data-testid="p555-status-msg"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              IC 555 Timing Observation Table ({recordedModeSpec.shortLabel})
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="p555-table-count">
              ({readings.length} readings)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              {isTableAstable ? (
                <tr>
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">R_A (kΩ)</th>
                  <th className="px-3 py-2.5">R_B (kΩ)</th>
                  <th className="px-3 py-2.5">C (µF)</th>
                  <th className="px-3 py-2.5">Period T (ms)</th>
                  <th className="px-3 py-2.5">f Meas (Hz)</th>
                  <th className="px-3 py-2.5">f Calc (Hz)</th>
                  <th className="px-3 py-2.5">Duty (%)</th>
                  <th className="px-3 py-2.5">t_HIGH (ms)</th>
                  <th className="px-3 py-2.5">% Error</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              ) : (
                <tr>
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">R_A (kΩ)</th>
                  <th className="px-3 py-2.5">C (µF)</th>
                  <th className="px-3 py-2.5">T_W Meas (ms)</th>
                  <th className="px-3 py-2.5">T_W Calc (ms)</th>
                  <th className="px-3 py-2.5">% Error</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={isTableAstable ? 11 : 7} className="px-3 py-6 text-center text-slate-500">
                    No timing readings recorded yet. Switch +5.0 V Power ON, enter R_A, R_B, and C
                    (and fire the Pin 2 trigger in Monostable mode), and record at least 3 distinct sets.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) =>
                  isTableAstable ? (
                    <tr
                      key={r.id}
                      className={`hover:bg-slate-900/40 ${
                        idx === Math.min(selectedGraphIdx, readings.length - 1) ? 'bg-slate-900/50' : ''
                      }`}
                    >
                      <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                      <td className="px-3 py-2.5 text-amber-300">{r.raKOhm}</td>
                      <td className="px-3 py-2.5 text-sky-300">{r.rbKOhm}</td>
                      <td className="px-3 py-2.5 text-emerald-300">{r.cMicroF}</td>
                      <td className="px-3 py-2.5 text-slate-200">{r.measuredPeriodMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.measuredFreqHz.toFixed(2)}</td>
                      <td className="px-3 py-2.5 text-slate-300">{r.theoreticalFreqHz.toFixed(2)}</td>
                      <td className="px-3 py-2.5 text-cyan-300">{r.measuredDutyPct.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 text-slate-300">{r.measuredPulseWidthMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-amber-200">{r.percentError.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete IC 555 timing reading ${idx + 1}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr
                      key={r.id}
                      className={`hover:bg-slate-900/40 ${
                        idx === Math.min(selectedGraphIdx, readings.length - 1) ? 'bg-slate-900/50' : ''
                      }`}
                    >
                      <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                      <td className="px-3 py-2.5 text-amber-300">{r.raKOhm}</td>
                      <td className="px-3 py-2.5 text-emerald-300">{r.cMicroF}</td>
                      <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.measuredPulseWidthMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-slate-300">{r.theoreticalPulseWidthMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-amber-200">{r.percentError.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete IC 555 timing reading ${idx + 1}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graph: Output Waveform Timing */}
      <PulseGenerators555Graph
        readings={readings}
        summary={summary}
        selectedIndex={selectedGraphIdx}
        onSelectIndex={setSelectedGraphIdx}
      />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="Astable: f = 1.44 / ((R_A + 2R_B)·C),  D = (R_A + R_B)/(R_A + 2R_B) × 100%  |  Monostable: T_W = 1.1 · R_A · C"
        steps={calculationSteps}
        locked={!summary.unlocked}
        lockNotice={`Record at least ${PULSE_555_MIN_READINGS} distinct IC 555 RC timing sets to unlock step-by-step calculations and mean percentage error.`}
        emptyText="Switch +5.0 V Power ON and record IC 555 timing readings above to view step-by-step frequency, duty cycle, pulse width, and percentage error calculations."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={PULSE_555_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${PULSE_555_MIN_READINGS} distinct IC 555 RC timing sets to unlock measured vs calculated frequency / pulse width verification.`}
        discussion={
          summary.unlocked ? (
            <p>
              <strong>{summary.verdict}</strong> All recorded oscilloscope waveforms confirm
              switching cleanly at the internal IC 555 comparator thresholds{' '}
              <code>(1/3)V_CC = 1.67 V</code> and <code>(2/3)V_CC = 3.33 V</code>, validating the
              standard multivibrator design equations within{' '}
              <strong>{summary.meanPercentError.toFixed(2)}%</strong> mean error.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={PULSE_555_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={PULSE_555_VIVA} />
    </ExperimentShell>
  );
};
