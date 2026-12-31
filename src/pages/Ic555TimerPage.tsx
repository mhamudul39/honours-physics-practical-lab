import React, { useMemo, useState } from 'react';
import {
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
import { Ic555TimerSvg } from '../components/Ic555TimerSvg';
import { Ic555TimerGraph } from '../components/Ic555TimerGraph';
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
  TIMER555_ASTABLE_PRESETS,
  TIMER555_MIN_READINGS,
  TIMER555_MONOSTABLE_PRESETS,
  TIMER555_VCC_OPTIONS,
  evaluateTimer555,
  isDuplicateTimer555Reading,
  summarizeTimer555Readings,
  validateTimer555Inputs,
  type Timer555Mode,
  type Timer555Preset,
  type Timer555Reading,
  type Timer555Setup,
} from '../utils/ic555Timer';
import {
  IC555_PRECAUTIONS,
  IC555_REPORT,
  IC555_TEXTS,
  IC555_VIVA,
} from '../data/content/ic-555-timer';

const EXPERIMENT_ID = 'ic-555-timer';

export const Ic555TimerPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<Timer555Reading>(EXPERIMENT_ID);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (latestReading?.mode ?? 'astable') as Timer555Mode,
        raInput: latestReading ? String(latestReading.raKohm) : '10',
        rbInput: latestReading ? String(latestReading.rbKohm > 0 ? latestReading.rbKohm : 10) : '10',
        cInput: latestReading ? String(latestReading.cUf) : '0.1',
        vcc: latestReading?.vcc ?? 9,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Power ALWAYS starts OFF on every page load to follow real lab safety and prevent answer leakage
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<Timer555Mode>(initialSettings.mode);
  const [raInput, setRaInput] = useState(initialSettings.raInput);
  const [rbInput, setRbInput] = useState(initialSettings.rbInput);
  const [cInput, setCInput] = useState(initialSettings.cInput);
  const [vcc, setVcc] = useState<number>(initialSettings.vcc);
  const [triggerFired, setTriggerFired] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode, raInput, rbInput, cInput, vcc });

  const raKohm = Number(raInput);
  const rbKohm = Number(rbInput);
  const cUf = Number(cInput);

  const inputError = useMemo(
    () => validateTimer555Inputs({ mode, raKohm, rbKohm, cUf, vcc }),
    [mode, raKohm, rbKohm, cUf, vcc]
  );

  const measurement = useMemo(
    () =>
      evaluateTimer555({
        powerOn,
        mode,
        raKohm,
        rbKohm,
        cUf,
        vcc,
        triggerFired,
      }),
    [powerOn, mode, raKohm, rbKohm, cUf, vcc, triggerFired]
  );

  const currentSetup: Timer555Setup = { mode };
  const summary = useMemo(
    () => summarizeTimer555Readings(readings, currentSetup),
    [readings, mode]
  );

  const recordedMode = summary.recordedSetup.mode;
  const setupMismatch = readings.length > 0 && recordedMode !== mode;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) {
        setTriggerFired(false);
        setStatusMsg('DC Power Supply switched OFF. IC-555 bench returned to 0.0 V standby.');
      } else {
        setStatusMsg(
          mode === 'astable'
            ? `+${vcc.toFixed(1)} V DC Supply switched ON. IC-555 Astable waveform is live on the oscilloscope.`
            : `+${vcc.toFixed(1)} V DC Supply switched ON in Monostable mode. Fire a Pin 2 Trigger Pulse to capture T_W.`
        );
      }
      return next;
    });
  };

  const handleSelectMode = (nextMode: Timer555Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setTriggerFired(false);
    setStatusMsg(
      nextMode === 'astable'
        ? 'Switched circuit configuration to Astable Mode (Pin 2 tied to Pin 6, free-running).'
        : 'Switched circuit configuration to Monostable Mode (one-shot trigger on Pin 2).'
    );
  };

  const handleRestoreRecordedMode = () => {
    setMode(recordedMode);
    setTriggerFired(false);
    setStatusMsg(
      `Restored recorded mode: ${recordedMode === 'astable' ? 'Astable Mode' : 'Monostable Mode'}.`
    );
  };

  const handleFireTrigger = () => {
    if (!powerOn) {
      setStatusMsg(
        'Cannot trigger Pin 2 while DC Power Supply is OFF. Switch Power ON first.'
      );
      return;
    }
    if (inputError) {
      setStatusMsg(`Cannot trigger Monostable pulse: ${inputError}`);
      return;
    }
    setTriggerFired(true);
    setStatusMsg(
      'Negative-going Pin 2 trigger pulse (< 1/3 V_CC) fired! Single calibrated one-shot pulse captured on oscilloscope.'
    );
  };

  const applyPreset = (preset: Timer555Preset) => {
    setRaInput(String(preset.raKohm));
    setRbInput(String(preset.rbKohm));
    setCInput(String(preset.cUf));
    setVcc(preset.vcc);
    setTriggerFired(false);
    setStatusMsg(
      mode === 'astable'
        ? `Loaded RC preset: R_A = ${preset.raKohm} kΩ, R_B = ${preset.rbKohm} kΩ, C = ${preset.cUf} µF, V_CC = ${preset.vcc} V.`
        : `Loaded Monostable preset: R_A = ${preset.raKohm} kΩ, C = ${preset.cUf} µF, V_CC = ${preset.vcc} V. Fire Pin 2 Trigger when Power is ON.`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg(
        'DC Power Supply is OFF. Switch Power ON first to observe the oscilloscope trace and record timing measurements.'
      );
      return;
    }

    if (inputError) {
      setStatusMsg(`Invalid RC or supply value: ${inputError}`);
      return;
    }

    if (mode === 'monostable' && !triggerFired) {
      setStatusMsg(
        'Monostable output is idle LOW. Click "Fire Pin 2 Trigger Pulse" first to capture a one-shot pulse width T_W.'
      );
      return;
    }

    if (!measurement) {
      setStatusMsg('No active oscilloscope reading available. Check power and component inputs.');
      return;
    }

    if (readings.length > 0 && recordedMode !== mode) {
      setStatusMsg(
        `Observation table is locked to ${
          recordedMode === 'astable' ? 'Astable' : 'Monostable'
        } mode. Restore ${
          recordedMode === 'astable' ? 'Astable' : 'Monostable'
        } mode or clear the table before recording ${
          mode === 'astable' ? 'Astable' : 'Monostable'
        } rows.`
      );
      return;
    }

    if (
      isDuplicateTimer555Reading(readings, {
        mode,
        raKohm,
        rbKohm: mode === 'astable' ? rbKohm : 0,
        cUf,
        vcc,
      })
    ) {
      setStatusMsg(
        `Duplicate reading refused: this exact ${
          mode === 'astable'
            ? `Astable (R_A=${raKohm} kΩ, R_B=${rbKohm} kΩ, C=${cUf} µF, V_CC=${vcc} V)`
            : `Monostable (R_A=${raKohm} kΩ, C=${cUf} µF, V_CC=${vcc} V)`
        } setup is already logged. Change R_A, R_B, C, or V_CC for a distinct trial.`
      );
      return;
    }

    const newReading: Timer555Reading = {
      id: `ic555-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...measurement,
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      mode === 'astable'
        ? `Recorded Trial #${next.length}: T_H = ${newReading.tHighMs.toFixed(
            3
          )} ms, T_L = ${newReading.tLowMs.toFixed(3)} ms, T = ${newReading.periodMs.toFixed(
            3
          )} ms, f = ${newReading.freqMeasuredHz.toFixed(2)} Hz, D = ${newReading.dutyMeasuredPct.toFixed(
            2
          )}%.`
        : `Recorded Trial #${next.length}: Monostable Pulse Width T_W = ${newReading.tHighMs.toFixed(
            3
          )} ms (theoretical 1.1 R_A C = ${newReading.tHighCalcMs.toFixed(3)} ms).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted reading from IC-555 observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMsg('Cleared all recorded IC-555 timer measurements.');
  };

  // Step-by-step calculation reproducing displayed numbers verbatim (gated while Result is locked)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.unlocked || readings.length === 0) return [];
    const latest = readings[readings.length - 1];

    if (recordedMode === 'astable') {
      const denomMs = (latest.raKohm + 2 * latest.rbKohm) * latest.cUf;
      return [
        {
          title: `1. Measured Period & Frequency from Oscilloscope (Trial #${readings.length})`,
          expression: `T_meas = T_H + T_L = ${latest.tHighMs.toFixed(3)} + ${latest.tLowMs.toFixed(
            3
          )} = ${latest.periodMs.toFixed(3)} ms\nf_meas = 1000 / T_meas = 1000 / ${latest.periodMs.toFixed(
            3
          )}`,
          result: `${latest.freqMeasuredHz.toFixed(2)} Hz`,
        },
        {
          title: `2. Theoretical Astable Frequency f_calc = 1.44 / ((R_A + 2R_B)C)`,
          expression: `(R_A + 2R_B) × C = (${latest.raKohm} + 2 × ${latest.rbKohm}) kΩ × ${
            latest.cUf
          } µF = ${denomMs.toFixed(4)} ms\nf_calc = 1440 / ${denomMs.toFixed(4)}`,
          result: `${latest.freqCalcHz.toFixed(2)} Hz`,
        },
        {
          title: `3. Measured vs Calculated Duty Cycle D (Trial #${readings.length})`,
          expression: `D_meas = (T_H / T) × 100% = (${latest.tHighMs.toFixed(
            3
          )} / ${latest.periodMs.toFixed(3)}) × 100% = ${latest.dutyMeasuredPct.toFixed(
            2
          )}%\nD_calc = ((R_A + R_B) / (R_A + 2R_B)) × 100% = ((${latest.raKohm} + ${
            latest.rbKohm
          }) / (${latest.raKohm} + 2 × ${latest.rbKohm})) × 100%`,
          result: `${latest.dutyCalcPct.toFixed(2)}%`,
        },
        {
          title: `4. Mean Percentage Errors Across All ${readings.length} Recorded Trial(s)`,
          expression: `Freq Error = (${readings
            .map((r) => r.freqErrorPct.toFixed(2))
            .join(' + ')}) / ${readings.length} = ${summary.meanFreqErrorPct.toFixed(
            2
          )}%\nDuty Error = (${readings
            .map((r) => r.dutyErrorPct.toFixed(2))
            .join(' + ')}) / ${readings.length}`,
          result: `f: ${summary.meanFreqErrorPct.toFixed(2)}% · D: ${summary.meanDutyErrorPct.toFixed(
            2
          )}%`,
        },
      ];
    }

    return [
      {
        title: `1. Measured Monostable Pulse Width T_W (Trial #${readings.length})`,
        expression: `Observed on Pin 3 after negative Pin 2 trigger (< ${(
          latest.vcc / 3
        ).toFixed(2)} V) at R_A = ${latest.raKohm} kΩ, C = ${latest.cUf} µF`,
        result: `${latest.tHighMs.toFixed(3)} ms`,
      },
      {
        title: '2. Theoretical Monostable Pulse Width T_W,calc = 1.1 R_A C',
        expression: `T_W,calc = 1.1 × ${latest.raKohm} kΩ × ${latest.cUf} µF`,
        result: `${latest.tHighCalcMs.toFixed(3)} ms`,
      },
      {
        title: `3. Trial #${readings.length} Pulse-Width Percentage Error`,
        expression: `% Error = |${latest.tHighMs.toFixed(3)} − ${latest.tHighCalcMs.toFixed(
          3
        )}| / ${latest.tHighCalcMs.toFixed(3)} × 100%`,
        result: `${latest.pulseWidthErrorPct.toFixed(2)}%`,
      },
      {
        title: `4. Mean Monostable Pulse-Width Error Across ${readings.length} Trial(s)`,
        expression: `Mean Error = (${readings
          .map((r) => r.pulseWidthErrorPct.toFixed(2))
          .join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPulseWidthErrorPct.toFixed(2)}%`,
      },
    ];
  }, [readings, recordedMode, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    if (recordedMode === 'astable') {
      return [
        {
          label: 'Measured vs Calculated Mean Frequency',
          value: `${summary.meanFreqMeasuredHz.toFixed(2)} Hz vs ${summary.meanFreqCalcHz.toFixed(2)} Hz`,
          subValue: `Across ${summary.count} distinct Astable RC trials`,
          tone: 'emerald' as const,
          testId: 'ic555-result-freq',
        },
        {
          label: 'Mean Frequency Percentage Error',
          value: `${summary.meanFreqErrorPct.toFixed(2)}%`,
          subValue: 'Compared against f = 1.44 / ((R_A + 2R_B)C)',
          tone: 'sky' as const,
          testId: 'ic555-result-freq-err',
        },
        {
          label: 'Measured vs Calculated Mean Duty Cycle',
          value: `${summary.meanDutyMeasuredPct.toFixed(2)}% vs ${summary.meanDutyCalcPct.toFixed(2)}%`,
          subValue: 'Standard astable duty strictly > 50%',
          tone: 'amber' as const,
          testId: 'ic555-result-duty',
        },
        {
          label: 'Mean Duty-Cycle Percentage Error',
          value: `${summary.meanDutyErrorPct.toFixed(2)}%`,
          subValue: 'Compared against D = (R_A + R_B)/(R_A + 2R_B)',
          tone: 'slate' as const,
          testId: 'ic555-result-duty-err',
        },
      ];
    }

    return [
      {
        label: 'Recorded IC-555 Mode',
        value: 'Monostable (One-Shot)',
        subValue: `${summary.count} distinct RC trials verified`,
        tone: 'sky' as const,
        testId: 'ic555-result-mode',
      },
      {
        label: 'Mean Measured Pulse Width T_W',
        value: `${summary.meanPulseWidthMeasuredMs.toFixed(3)} ms`,
        subValue: 'Captured on Pin 3 after Pin 2 trigger',
        tone: 'emerald' as const,
        testId: 'ic555-result-tw-meas',
      },
      {
        label: 'Mean Theoretical Pulse Width (1.1 R_A C)',
        value: `${summary.meanPulseWidthCalcMs.toFixed(3)} ms`,
        subValue: 'Exact analytical RC charging interval',
        tone: 'amber' as const,
        testId: 'ic555-result-tw-calc',
      },
      {
        label: 'Mean Pulse-Width Percentage Error',
        value: `${summary.meanPulseWidthErrorPct.toFixed(2)}%`,
        subValue: 'Measured T_W vs theoretical 1.1 R_A C',
        tone: 'slate' as const,
        testId: 'ic555-result-tw-err',
      },
    ];
  }, [summary, recordedMode]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const latest = readings[readings.length - 1];
    const pts: Array<{ x: number; y: number }> = [];
    if (latest.mode === 'astable') {
      const T = latest.periodMs;
      const tH = latest.tHighMs;
      for (let c = 0; c < 2; c++) {
        const t0 = c * T;
        pts.push(
          { x: Number(t0.toFixed(3)), y: 0.1 },
          { x: Number(t0.toFixed(3)), y: latest.vHigh },
          { x: Number((t0 + tH).toFixed(3)), y: latest.vHigh },
          { x: Number((t0 + tH).toFixed(3)), y: 0.1 },
          { x: Number((t0 + T).toFixed(3)), y: 0.1 }
        );
      }
    } else {
      const tW = latest.tHighMs;
      pts.push(
        { x: 0, y: 0.1 },
        { x: Number((0.2 * tW).toFixed(3)), y: 0.1 },
        { x: Number((0.2 * tW).toFixed(3)), y: latest.vHigh },
        { x: Number((1.2 * tW).toFixed(3)), y: latest.vHigh },
        { x: Number((1.2 * tW).toFixed(3)), y: 0.1 },
        { x: Number((1.5 * tW).toFixed(3)), y: 0.1 }
      );
    }

    return {
      title: `IC-555 Output Waveform V_out(t) — Trial #${readings.length} (${
        latest.mode === 'astable' ? 'Astable' : 'Monostable'
      })`,
      xLabel: 'Time t (ms)',
      yLabel: 'Output Voltage V_out (V)',
      series: [
        {
          name: 'Pin 3 Output V_out(t)',
          kind: 'line',
          color: '#059669',
          points: pts,
        },
      ],
    };
  }, [readings]);

  const reportColumns =
    recordedMode === 'astable'
      ? ['#', 'R_A / R_B / C (V_CC)', 'T_H (ms)', 'T_L (ms)', 'T (ms)', 'f_meas / f_calc (Hz)', 'Duty D_meas / D_calc (%)', 'f Error']
      : ['#', 'R_A / C (V_CC)', 'T_W Meas (ms)', 'T_W Calc (ms)', 'V_OH (V)', '% Error'];

  const reportRows =
    recordedMode === 'astable'
      ? readings.map((r, i) => [
          String(i + 1),
          `${r.raKohm}k / ${r.rbKohm}k / ${r.cUf}µF (${r.vcc}V)`,
          r.tHighMs.toFixed(3),
          r.tLowMs.toFixed(3),
          r.periodMs.toFixed(3),
          `${r.freqMeasuredHz.toFixed(2)} / ${r.freqCalcHz.toFixed(2)}`,
          `${r.dutyMeasuredPct.toFixed(2)} / ${r.dutyCalcPct.toFixed(2)}`,
          `${r.freqErrorPct.toFixed(2)}%`,
        ])
      : readings.map((r, i) => [
          String(i + 1),
          `${r.raKohm}k / ${r.cUf}µF (${r.vcc}V)`,
          r.tHighMs.toFixed(3),
          r.tHighCalcMs.toFixed(3),
          r.vHigh.toFixed(2),
          `${r.pulseWidthErrorPct.toFixed(2)}%`,
        ]);

  const reportSummaryLines = summary.unlocked
    ? recordedMode === 'astable'
      ? [
          `Recorded Mode: IC-555 Astable Multivibrator (${summary.count} trials)`,
          `Mean Frequency: Measured ${summary.meanFreqMeasuredHz.toFixed(2)} Hz vs Calculated ${summary.meanFreqCalcHz.toFixed(2)} Hz (Mean Error: ${summary.meanFreqErrorPct.toFixed(2)}%)`,
          `Mean Duty Cycle: Measured ${summary.meanDutyMeasuredPct.toFixed(2)}% vs Calculated ${summary.meanDutyCalcPct.toFixed(2)}% (Mean Error: ${summary.meanDutyErrorPct.toFixed(2)}%)`,
        ]
      : [
          `Recorded Mode: IC-555 Monostable One-Shot (${summary.count} trials)`,
          `Mean Pulse Width T_W: Measured ${summary.meanPulseWidthMeasuredMs.toFixed(3)} ms vs Calculated ${summary.meanPulseWidthCalcMs.toFixed(3)} ms`,
          `Mean Percentage Error: ${summary.meanPulseWidthErrorPct.toFixed(2)}%`,
        ]
    : [`Record at least ${TIMER555_MIN_READINGS} distinct RC combinations to finalize results.`];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={IC555_TEXTS.title}
      subtitle=""
      tableHeading={`IC-555 Timer Observation Table (${
        recordedMode === 'astable' ? 'Astable Mode' : 'Monostable Mode'
      })`}
      content={IC555_REPORT}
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
                value: `Record at least ${TIMER555_MIN_READINGS} distinct RC trials to unlock final results.`,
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
        <span className="text-sky-300 truncate max-w-[165px]">
          {powerOn && measurement
            ? mode === 'astable'
              ? `${measurement.freqMeasuredHz.toFixed(1)} Hz · ${measurement.dutyMeasuredPct.toFixed(1)}%`
              : `T_W = ${measurement.tHighMs.toFixed(3)} ms`
            : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0" data-testid="ic555-mobile-progress">
          {readings.length} / {TIMER555_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  const activePresets =
    mode === 'astable' ? TIMER555_ASTABLE_PRESETS : TIMER555_MONOSTABLE_PRESETS;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={IC555_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={IC555_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed" data-testid="ic555-objective">
            {IC555_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Live Readout + Interactive Bench Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <Ic555TimerSvg
          powerOn={powerOn}
          mode={mode}
          raKohm={Number.isFinite(raKohm) ? raKohm : 0}
          rbKohm={Number.isFinite(rbKohm) ? rbKohm : 0}
          cUf={Number.isFinite(cUf) ? cUf : 0}
          vcc={vcc}
          triggerFired={triggerFired}
          measurement={measurement}
        />

        {/* Sticky Live Oscilloscope Readout Bar directly below Diagram while entering data */}
        <div
          data-testid="ic555-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Power &amp; Mode</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn
                  ? `ON (${vcc.toFixed(1)} V) · ${mode === 'astable' ? 'Astable' : 'Monostable'}`
                  : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">
                {mode === 'astable' ? 'T_H / T_L / Period T' : 'One-Shot Pulse Width T_W'}
              </div>
              <div className="font-bold text-amber-300 mt-0.5 text-[11px] sm:text-xs">
                {powerOn && measurement
                  ? mode === 'astable'
                    ? `${measurement.tHighMs.toFixed(2)}/${measurement.tLowMs.toFixed(
                        2
                      )}/${measurement.periodMs.toFixed(2)} ms`
                    : `${measurement.tHighMs.toFixed(3)} ms`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">
                {mode === 'astable' ? 'Measured Frequency f' : 'Output High V_OH'}
              </div>
              <div className="font-bold text-emerald-300 mt-0.5 truncate">
                {powerOn && measurement
                  ? mode === 'astable'
                    ? `${measurement.freqMeasuredHz.toFixed(2)} Hz`
                    : `${measurement.vHigh.toFixed(2)} V`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">
                {mode === 'astable' ? 'Measured Duty Cycle D' : 'Trigger State'}
              </div>
              <div className="font-bold text-sky-300 mt-0.5 truncate">
                {powerOn && measurement
                  ? mode === 'astable'
                    ? `${measurement.dutyMeasuredPct.toFixed(2)}%`
                    : 'Captured (1-Shot)'
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Bench Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive IC-555 Bench Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="ic555-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? `DC Power (+${vcc.toFixed(1)} V): ON` : 'DC Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning (keeps Result visible & frozen to recorded mode) */}
          {setupMismatch && (
            <div
              data-testid="ic555-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen for{' '}
                  <strong>{recordedMode === 'astable' ? 'Astable Mode' : 'Monostable Mode'}</strong>,
                  while the bench is previewing{' '}
                  <strong>{mode === 'astable' ? 'Astable Mode' : 'Monostable Mode'}</strong>. Restore{' '}
                  {recordedMode === 'astable' ? 'Astable' : 'Monostable'} mode to log more trials or
                  clear the table to switch modes.
                </span>
              </div>
              <button
                type="button"
                data-testid="ic555-restore-setup"
                onClick={handleRestoreRecordedMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedMode === 'astable' ? 'Astable' : 'Monostable'}
              </button>
            </div>
          )}

          {/* 1. Mode Selector + Supply Voltage V_CC */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                1. IC-555 Operating Mode
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="ic555-mode-astable"
                  onClick={() => handleSelectMode('astable')}
                  className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                    mode === 'astable'
                      ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                      : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-bold text-sm">Astable Mode</div>
                  <div className="text-[10.5px] opacity-80">Free-running f &amp; Duty D</div>
                </button>
                <button
                  type="button"
                  data-testid="ic555-mode-monostable"
                  onClick={() => handleSelectMode('monostable')}
                  className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                    mode === 'monostable'
                      ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                      : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-bold text-sm">Monostable Mode</div>
                  <div className="text-[10.5px] opacity-80">One-shot pulse T_W = 1.1 R_A C</div>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Supply Voltage V_CC (4.5 V – 15.0 V)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {TIMER555_VCC_OPTIONS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    data-testid={`ic555-vcc-${v}`}
                    onClick={() => {
                      setVcc(v);
                      setTriggerFired(false);
                      setStatusMsg(`Supply rail set to V_CC = +${v}.0 V (thresholds ${(v / 3).toFixed(2)} V / ${((2 * v) / 3).toFixed(2)} V).`);
                    }}
                    className={`px-2 py-2.5 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                      vcc === v
                        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                        : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    +{v} V
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Entered Timing Component Values: R_A, R_B, C */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 sm:p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                3. Enter Timing Components (R_A, {mode === 'astable' ? 'R_B, ' : ''}C)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                kΩ × µF = ms directly
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-mono text-slate-300">Resistor R_A (kΩ)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="500"
                  data-testid="ic555-input-ra"
                  value={raInput}
                  onChange={(e) => {
                    setRaInput(e.target.value);
                    setTriggerFired(false);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-3 py-2 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                />
              </label>

              {mode === 'astable' ? (
                <label className="block space-y-1">
                  <span className="text-xs font-mono text-slate-300">Resistor R_B (kΩ)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="500"
                    data-testid="ic555-input-rb"
                    value={rbInput}
                    onChange={(e) => {
                      setRbInput(e.target.value);
                      setTriggerFired(false);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-3 py-2 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
              ) : (
                <div className="space-y-1">
                  <span className="block text-xs font-mono text-slate-300">Pin 2 Trigger Pulse</span>
                  <button
                    type="button"
                    data-testid="ic555-trigger-btn"
                    onClick={handleFireTrigger}
                    className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs sm:text-sm font-mono font-bold transition cursor-pointer ${
                      powerOn && triggerFired
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-sky-500/20 border-sky-400/70 text-sky-200 hover:bg-sky-500/30'
                    }`}
                  >
                    <Zap className="w-4 h-4" aria-hidden="true" />
                    {powerOn && triggerFired ? 'Pulse Captured (Re-Fire)' : 'Fire Pin 2 Trigger Pulse'}
                  </button>
                </div>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-mono text-slate-300">Capacitor C (µF)</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.001"
                  max="100"
                  data-testid="ic555-input-c"
                  value={cInput}
                  onChange={(e) => {
                    setCInput(e.target.value);
                    setTriggerFired(false);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-3 py-2 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                />
              </label>
            </div>

            {inputError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-mono text-rose-200">
                {inputError}
              </div>
            )}

            {/* Quick Lab Resistor-Capacitor Presets */}
            <div className="space-y-1.5 pt-1">
              <span className="block text-[11px] font-mono text-slate-400">
                Standard Lab RC Combinations:
              </span>
              <div className="flex flex-wrap gap-2">
                {activePresets.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`ic555-preset-${idx}`}
                    onClick={() => applyPreset(p)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-800 bg-[#0d1526] hover:border-sky-500/60 text-xs font-mono text-slate-200 transition cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Record Button & Uncapped Progress Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div
                className="text-xs sm:text-sm font-mono text-slate-200"
                data-testid="ic555-progress-count"
              >
                Recorded: <strong>{readings.length}</strong> reading{readings.length === 1 ? '' : 's'} (
                {TIMER555_MIN_READINGS} distinct required to unlock Result)
              </div>
              <div className="text-xs text-slate-400">
                Log multiple RC combinations to compare measured vs calculated frequency and duty cycle.
              </div>
            </div>

            <button
              type="button"
              data-testid="ic555-record-btn"
              onClick={handleRecordReading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record Oscilloscope Reading
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="ic555-status-msg"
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
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Observation Data Table
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="ic555-table-count">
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
              {recordedMode === 'astable' ? (
                <tr>
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">R_A / R_B / C (V_CC)</th>
                  <th className="px-3 py-2.5">T_H (ms)</th>
                  <th className="px-3 py-2.5">T_L (ms)</th>
                  <th className="px-3 py-2.5">T (ms)</th>
                  <th className="px-3 py-2.5">f_meas vs f_calc (Hz)</th>
                  <th className="px-3 py-2.5">Duty D_meas vs D_calc</th>
                  <th className="px-3 py-2.5">f % Err</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              ) : (
                <tr>
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">R_A / C (V_CC)</th>
                  <th className="px-3 py-2.5">T_W Meas (ms)</th>
                  <th className="px-3 py-2.5">T_W Calc (ms)</th>
                  <th className="px-3 py-2.5">V_OH (V)</th>
                  <th className="px-3 py-2.5">% Error</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={recordedMode === 'astable' ? 9 : 7} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Switch DC Power ON, enter R_A, R_B, C, and click{' '}
                    <strong>Record Oscilloscope Reading</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) =>
                  recordedMode === 'astable' ? (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                      <td className="px-3 py-2.5 text-amber-300">
                        {r.raKohm}k / {r.rbKohm}k / {r.cUf}µF ({r.vcc}V)
                      </td>
                      <td className="px-3 py-2.5 text-emerald-300">{r.tHighMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-sky-300">{r.tLowMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-slate-200 font-bold">{r.periodMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-emerald-300">
                        {r.freqMeasuredHz.toFixed(2)} /{' '}
                        <span className="text-slate-400">{r.freqCalcHz.toFixed(2)}</span>
                      </td>
                      <td className="px-3 py-2.5 text-sky-300">
                        {r.dutyMeasuredPct.toFixed(2)}% /{' '}
                        <span className="text-slate-400">{r.dutyCalcPct.toFixed(2)}%</span>
                      </td>
                      <td className="px-3 py-2.5 text-cyan-300">{r.freqErrorPct.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete IC-555 reading ${idx + 1}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                      <td className="px-3 py-2.5 text-amber-300">
                        {r.raKohm}k / {r.cUf}µF ({r.vcc}V)
                      </td>
                      <td className="px-3 py-2.5 text-emerald-300 font-bold">
                        {r.tHighMs.toFixed(3)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-300">{r.tHighCalcMs.toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-sky-300">{r.vHigh.toFixed(2)}</td>
                      <td className="px-3 py-2.5 text-cyan-300">{r.pulseWidthErrorPct.toFixed(2)}%</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete IC-555 reading ${idx + 1}`}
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

      {/* Live Graph: Output Waveform with Timing Marks */}
      <Ic555TimerGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={
          recordedMode === 'astable'
            ? 'f = 1.44 / ((R_A + 2R_B)C)  |  D = (R_A + R_B) / (R_A + 2R_B)'
            : 'T_W = 1.1 R_A C'
        }
        steps={calculationSteps}
        locked={!summary.unlocked}
        lockNotice={`Record at least ${TIMER555_MIN_READINGS} distinct RC combinations to unlock step-by-step frequency, duty-cycle, and percentage-error calculations.`}
        emptyText="Switch DC Power ON and record oscilloscope timings above to view step-by-step period, frequency, duty-cycle, and percentage-error calculations."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={TIMER555_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${TIMER555_MIN_READINGS} distinct RC combinations to unlock IC-555 measured vs calculated results.`}
        discussion={
          summary.unlocked ? (
            <p>
              <strong>{summary.verdict}</strong> Internal voltage-divider thresholds remain locked at
              (1/3)V_CC and (2/3)V_CC across supply rails, reproducing clean rectangular timing
              waveforms on Pin 3.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={IC555_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={IC555_VIVA} />
    </ExperimentShell>
  );
};
