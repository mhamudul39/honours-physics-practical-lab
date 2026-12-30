import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { RCWaveShapingSvg } from '../components/RCWaveShapingSvg';
import { RCWaveShapingGraph } from '../components/RCWaveShapingGraph';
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
  OP_AMP_RAIL_V,
  OP_AMP_STAGES,
  RC_WAVE_MIN_READINGS,
  RC_WAVE_MODES,
  RC_WAVE_PRESETS,
  evaluateRCWaveShaping,
  isDuplicateRCReading,
  sampleRCWaveforms,
  summarizeRCWaveReadings,
  type OpAmpStageMode,
  type RCWaveMode,
  type RCWaveReading,
  type RCWaveSetup,
} from '../utils/rcWaveShaping';
import {
  RC_WAVE_PRECAUTIONS,
  RC_WAVE_REPORT,
  RC_WAVE_TEXTS,
  RC_WAVE_VIVA,
} from '../data/content/rc-wave-shaping-op-amp';

const EXPERIMENT_ID = 'rc-wave-shaping-op-amp';

export const RCWaveShapingOpAmpPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<RCWaveReading>(EXPERIMENT_ID);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (latestReading?.mode ?? 'rc-differentiator') as RCWaveMode,
        opAmpStage: (latestReading?.opAmpStage ?? 'buffer') as OpAmpStageMode,
        frequencyHz: latestReading?.frequencyHz ?? RC_WAVE_MODES['rc-differentiator'].defaultFreq,
        resistanceKOhm: latestReading?.resistanceKOhm ?? RC_WAVE_MODES['rc-differentiator'].defaultR,
        capacitanceNF: latestReading?.capacitanceNF ?? RC_WAVE_MODES['rc-differentiator'].defaultC,
        inputAmpV: latestReading?.inputAmpV ?? RC_WAVE_MODES['rc-differentiator'].defaultVin,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Power ALWAYS starts OFF on every page load (never persisted ON)
  const [powerOn, setPowerOn] = useState(false);

  const [mode, setMode] = useState<RCWaveMode>(initialSettings.mode);
  const [opAmpStage, setOpAmpStage] = useState<OpAmpStageMode>(initialSettings.opAmpStage);

  const [frequencyHz, setFrequencyHz] = useState<number>(initialSettings.frequencyHz);
  const [resistanceKOhm, setResistanceKOhm] = useState<number>(initialSettings.resistanceKOhm);
  const [capacitanceNF, setCapacitanceNF] = useState<number>(initialSettings.capacitanceNF);
  const [inputAmpV, setInputAmpV] = useState<number>(initialSettings.inputAmpV);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [selectedGraphIdx, setSelectedGraphIdx] = useState<number>(
    readings.length > 0 ? readings.length - 1 : 0
  );
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, {
    mode,
    opAmpStage,
    frequencyHz,
    resistanceKOhm,
    capacitanceNF,
    inputAmpV,
  });

  const currentSetup: RCWaveSetup = { mode, opAmpStage };

  const measurement = useMemo(
    () =>
      evaluateRCWaveShaping({
        powerOn,
        mode,
        opAmpStage,
        frequencyHz,
        resistanceKOhm,
        capacitanceNF,
        inputAmpV,
      }),
    [powerOn, mode, opAmpStage, frequencyHz, resistanceKOhm, capacitanceNF, inputAmpV]
  );

  const summary = useMemo(
    () => summarizeRCWaveReadings(readings, currentSetup),
    [readings, mode, opAmpStage]
  );

  const setupMismatch =
    readings.length > 0 &&
    (summary.recordedSetup.mode !== mode || summary.recordedSetup.opAmpStage !== opAmpStage);

  const activeModeSpec = RC_WAVE_MODES[mode];
  const recordedModeSpec = RC_WAVE_MODES[summary.recordedSetup.mode];
  const recordedStageSpec = OP_AMP_STAGES[summary.recordedSetup.opAmpStage];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? 'Dual ±12 V op-amp supply and square-wave generator switched ON. Adjust f, R, C, and V_in to record measurements.'
          : 'Power switched OFF. Oscilloscope traces returned to 0.00 V standby.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: RCWaveMode) => {
    setMode(nextMode);
    const spec = RC_WAVE_MODES[nextMode];
    setFrequencyHz(spec.defaultFreq);
    setResistanceKOhm(spec.defaultR);
    setCapacitanceNF(spec.defaultC);
    setInputAmpV(spec.defaultVin);
    setStatusMsg(null);
  };

  const handleRestoreRecordedSetup = () => {
    setMode(summary.recordedSetup.mode);
    setOpAmpStage(summary.recordedSetup.opAmpStage);
    setStatusMsg(
      `Restored recorded setup: ${recordedModeSpec.shortLabel} with ${recordedStageSpec.shortLabel}.`
    );
  };

  const handleApplyPreset = (idx: number) => {
    const preset = RC_WAVE_PRESETS[mode][idx];
    if (!preset) return;
    setFrequencyHz(preset.frequencyHz);
    setResistanceKOhm(preset.resistanceKOhm);
    setCapacitanceNF(preset.capacitanceNF);
    setInputAmpV(preset.inputAmpV);
    setStatusMsg(`Loaded bench preset: ${preset.label} (${preset.description}).`);
  };

  const handleRecordReading = () => {
    if (!powerOn || !measurement) {
      setStatusMsg('Cannot record reading: switch Dual ±12 V & Signal Power ON first.');
      return;
    }
    if (setupMismatch) {
      setStatusMsg(
        `Setup changed after recording (${recordedModeSpec.shortLabel} / ${recordedStageSpec.shortLabel}). Restore recorded setup or clear the table first.`
      );
      return;
    }
    if (isDuplicateRCReading(readings, measurement)) {
      setStatusMsg(
        'Duplicate reading refused: change frequency f, resistance R, capacitance C, or input amplitude V_in before adding another row.'
      );
      return;
    }

    const newRow: RCWaveReading = {
      ...measurement,
      id: `rcws-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const nextList = [...readings, newRow];
    setReadings(nextList);
    setSelectedGraphIdx(nextList.length - 1);
    setStatusMsg(
      `Recorded reading #${nextList.length}: f = ${newRow.frequencyHz} Hz, τ = ${newRow.tauMs.toFixed(3)} ms, τ/T = ${newRow.tauOverT.toFixed(3)}, V_out = ${newRow.measuredOutAmpV.toFixed(3)} V.`
    );
  };

  const handleDeleteReading = (id: string) => {
    const next = readings.filter((r) => r.id !== id);
    setReadings(next);
    setSelectedGraphIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
    setStatusMsg('Removed reading from the observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setSelectedGraphIdx(0);
    setStatusMsg('Cleared all recorded readings.');
  };

  // Step-by-step calculation reproducing displayed numbers EXACTLY
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const chosenIdx = Math.min(selectedGraphIdx, readings.length - 1);
    const latest = readings[chosenIdx] ?? readings[readings.length - 1];
    const isDiff = latest.mode === 'rc-differentiator';

    return [
      {
        title: `1. Time Constant τ = R × C (Reading #${chosenIdx + 1})`,
        expression: `τ = (R_kΩ × C_nF) / 1000 = (${latest.resistanceKOhm} kΩ × ${latest.capacitanceNF} nF) / 1000`,
        result: `${latest.tauMs.toFixed(4)} ms`,
      },
      {
        title: '2. Square-Wave Period T and Ratio τ / T',
        expression: `T = 1000 / ${latest.frequencyHz} = ${latest.periodMs.toFixed(4)} ms\nτ / T = ${latest.tauMs.toFixed(4)} / ${latest.periodMs.toFixed(4)}`,
        result: `τ / T = ${latest.tauOverT.toFixed(4)} (${latest.regimeLabel})`,
      },
      {
        title: isDiff
          ? '3. Theoretical Differentiator Output Peak Voltage'
          : '3. Theoretical Integrator Output Peak Voltage',
        expression: isDiff
          ? `V_out(th) = 2 × ${latest.inputAmpV.toFixed(2)} / (1 + exp(−${latest.periodMs.toFixed(4)} / (2 × ${latest.tauMs.toFixed(4)})))`
          : `V_out(th) = ${latest.inputAmpV.toFixed(2)} × tanh(${latest.periodMs.toFixed(4)} / (4 × ${latest.tauMs.toFixed(4)}))`,
        result: `${latest.theoreticalOutAmpV.toFixed(3)} V${latest.saturated ? ' (±12 V rail)' : ''}`,
      },
      {
        title: '4. Percentage Error (Measured vs Theoretical Peak)',
        expression: `(|${latest.measuredOutAmpV.toFixed(3)} − ${latest.theoreticalOutAmpV.toFixed(3)}| / ${latest.theoreticalOutAmpV.toFixed(3)}) × 100%`,
        result: `${latest.percentError.toFixed(2)}%`,
      },
      {
        title: `5. Mean Percentage Error Across All ${readings.length} Reading(s)`,
        expression: `(${readings.map((r) => r.percentError.toFixed(2)).join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPercentError.toFixed(2)}%`,
      },
    ];
  }, [readings, selectedGraphIdx, summary.meanPercentError]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    const best = summary.bestConditionReading;
    return [
      {
        label: 'Recorded Circuit Topology',
        value: recordedModeSpec.shortLabel,
        subValue: recordedStageSpec.phaseLabel,
        tone: 'sky' as const,
        testId: 'rcws-result-topology',
      },
      {
        label: 'Verified Wave-Shaping Condition',
        value: recordedModeSpec.idealCondition,
        subValue: best
          ? `Best recorded τ/T = ${best.tauOverT.toFixed(3)} (${best.shapeDescription})`
          : undefined,
        tone: 'emerald' as const,
        testId: 'rcws-result-condition',
      },
      {
        label: 'Mean Percentage Error',
        value: `${summary.meanPercentError.toFixed(2)}%`,
        subValue: `Across ${summary.count} distinct readings (mean τ = ${summary.meanTauMs.toFixed(3)} ms)`,
        tone: 'amber' as const,
        testId: 'rcws-result-error',
      },
      {
        label: 'Good Shaping Trials Verified',
        value: `${summary.goodCount} of ${summary.count} readings`,
        subValue: `τ/T range: ${summary.minTauOverT.toFixed(3)} to ${summary.maxTauOverT.toFixed(3)}`,
        tone: 'slate' as const,
        testId: 'rcws-result-good-count',
      },
    ];
  }, [summary, recordedModeSpec, recordedStageSpec]);

  // Print/PDF Graph Configuration from latest/selected recorded reading
  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const chosen = readings[Math.min(selectedGraphIdx, readings.length - 1)] ?? readings[readings.length - 1];
    const samples = sampleRCWaveforms(chosen, 80);
    return {
      title: `Input Square Wave vs Shaped Output (${recordedModeSpec.shortLabel}, τ/T = ${chosen.tauOverT.toFixed(3)})`,
      xLabel: 'Time t (ms)',
      yLabel: 'Voltage (V)',
      series: [
        {
          name: 'Input V_in(t)',
          kind: 'line',
          color: '#0284c7',
          points: samples.map((s) => ({ x: s.timeMs, y: s.vin })),
        },
        {
          name: 'Output V_out(t)',
          kind: 'line',
          color: '#059669',
          points: samples.map((s) => ({ x: s.timeMs, y: s.vout })),
        },
      ],
    };
  }, [readings, selectedGraphIdx, recordedModeSpec]);

  const reportColumns = [
    '#',
    'f (Hz)',
    'T (ms)',
    'R (kΩ)',
    'C (nF)',
    'τ = RC (ms)',
    'τ / T',
    'V_in (V)',
    'V_out Meas (V)',
    'V_out Th (V)',
    '% Error',
    'Waveform Shape',
  ];
  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    String(r.frequencyHz),
    r.periodMs.toFixed(3),
    String(r.resistanceKOhm),
    String(r.capacitanceNF),
    r.tauMs.toFixed(3),
    r.tauOverT.toFixed(3),
    r.inputAmpV.toFixed(2),
    r.measuredOutAmpV.toFixed(3),
    r.theoreticalOutAmpV.toFixed(3),
    `${r.percentError.toFixed(2)}%`,
    r.shapeDescription,
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Recorded Setup: ${recordedModeSpec.title} · ${recordedStageSpec.title}`,
        `Condition Verified: ${recordedModeSpec.idealRuleText}`,
        `Mean Time Constant τ: ${summary.meanTauMs.toFixed(4)} ms | τ/T Range: ${summary.minTauOverT.toFixed(3)} – ${summary.maxTauOverT.toFixed(3)}`,
        `Mean Percentage Error (Measured vs Theoretical V_out): ${summary.meanPercentError.toFixed(2)}%`,
        summary.verdict,
      ]
    : [
        `Record at least ${RC_WAVE_MIN_READINGS} distinct readings spanning different τ/T ratios to unlock final wave-shaping verification.`,
      ];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={RC_WAVE_TEXTS.title}
      subtitle=""
      tableHeading={`RC Wave Shaping Observation Table (${recordedModeSpec.shortLabel})`}
      content={RC_WAVE_REPORT}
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
                value: `Record at least ${RC_WAVE_MIN_READINGS} distinct readings to finalize results.`,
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
          {powerOn ? `ON · ${activeModeSpec.id === 'rc-differentiator' ? 'Diff' : 'Integ'}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300">
          {powerOn && measurement ? `τ/T=${measurement.tauOverT.toFixed(2)} · ${measurement.measuredOutAmpV.toFixed(2)}V` : 'Standby'}
        </span>
        <span className="text-slate-300" data-testid="rcws-mobile-progress">
          {readings.length} / {RC_WAVE_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={RC_WAVE_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="τ = R·C  |  T = 1/f  |  Differentiator: τ ≪ T  |  Integrator: τ ≫ T"
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed" data-testid="rcws-objective">
            {RC_WAVE_TEXTS.objective}
          </p>
        </section>
      }
    >

      {/* Apparatus Diagram + Sticky Readout + Interactive Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <RCWaveShapingSvg
          powerOn={powerOn}
          mode={mode}
          opAmpStage={opAmpStage}
          frequencyHz={frequencyHz}
          resistanceKOhm={resistanceKOhm}
          capacitanceNF={capacitanceNF}
          inputAmpV={inputAmpV}
          measurement={measurement}
        />

        {/* Sticky Live Readout Bar below apparatus diagram */}
        <div
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
          data-testid="rcws-sticky-readout"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Circuit &amp; Power</div>
              <div className={powerOn ? 'text-emerald-400 font-bold mt-0.5' : 'text-slate-400 font-bold mt-0.5'}>
                {powerOn ? `ON · ${mode === 'rc-differentiator' ? 'Differentiator' : 'Integrator'}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Time Constant τ = RC</div>
              <div className="text-amber-300 font-bold mt-0.5">
                {powerOn && measurement
                  ? `${measurement.tauMs.toFixed(3)} ms (τ/T = ${measurement.tauOverT.toFixed(3)})`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Input / Output Peak</div>
              <div className="text-sky-300 font-bold mt-0.5">
                {powerOn && measurement
                  ? `${measurement.inputAmpV.toFixed(1)} V → ${measurement.measuredOutAmpV.toFixed(3)} V`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Observed Shape</div>
              <div className="text-emerald-300 font-bold mt-0.5 truncate">
                {powerOn && measurement ? measurement.regimeLabel : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Bench Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Power & Topology Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-semibold text-white">
                Bench Controls: RC Network, Op-Amp &amp; Function Generator
              </h2>
            </div>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="rcws-power-toggle"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 hover:bg-emerald-600/30'
                  : 'bg-rose-600/20 border-rose-500/80 text-rose-200 hover:bg-rose-600/30'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Power ON (±12 V)' : 'Power OFF — Switch ON'}
            </button>
          </div>

          {/* Setup mismatch warning (keeps Result visible & frozen with recorded setup!) */}
          {setupMismatch && (
            <div
              className="rounded-lg border border-amber-500/60 bg-amber-950/35 p-3.5 flex flex-wrap items-center justify-between gap-3"
              role="alert"
              data-testid="rcws-setup-mismatch"
            >
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your recorded table, live graph, and Result are locked to{' '}
                  <strong>
                    {recordedModeSpec.shortLabel} ({recordedStageSpec.shortLabel})
                  </strong>
                  . Restore the recorded setup to continue adding readings, or clear the table to start a new setup.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSetup}
                data-testid="rcws-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400 text-amber-200 text-xs font-mono font-bold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore Recorded Setup
              </button>
            </div>
          )}

          {/* Circuit Mode & Op-Amp Stage Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                1. RC Network Configuration
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(RC_WAVE_MODES) as RCWaveMode[]).map((mKey) => {
                  const spec = RC_WAVE_MODES[mKey];
                  const active = mode === mKey;
                  return (
                    <button
                      key={mKey}
                      type="button"
                      onClick={() => handleSelectMode(mKey)}
                      data-testid={`rcws-mode-${mKey}`}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-cyan-500/15 border-cyan-400 text-white'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{spec.shortLabel}</div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {spec.networkLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                2. IC 741 Op-Amp Output Stage
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(OP_AMP_STAGES) as OpAmpStageMode[]).map((sKey) => {
                  const spec = OP_AMP_STAGES[sKey];
                  const active = opAmpStage === sKey;
                  return (
                    <button
                      key={sKey}
                      type="button"
                      onClick={() => {
                        setOpAmpStage(sKey);
                        setStatusMsg(null);
                      }}
                      data-testid={`rcws-stage-${sKey}`}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-purple-500/15 border-purple-400 text-white'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{spec.shortLabel}</div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {spec.gainSign === 1 ? 'High-Z Follower (0°)' : 'Active Inverting (180°)'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Lab Bench Presets (spanning τ << T, τ ~ T, τ >> T) */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              3. Quick Lab Bench Presets ({activeModeSpec.shortLabel})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {RC_WAVE_PRESETS[mode].map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleApplyPreset(idx)}
                  data-testid={`rcws-preset-${idx}`}
                  className="px-3 py-2 rounded-lg border border-slate-700/80 bg-slate-900/80 hover:border-cyan-500/70 hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-mono font-bold text-cyan-200">{preset.label}</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Parameter Sliders & Numeric Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Frequency f */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="rcws-freq-input" className="text-slate-300 font-semibold">
                  Frequency f (Hz)
                </label>
                <span className="text-sky-300 font-bold">{frequencyHz} Hz</span>
              </div>
              <input
                id="rcws-freq-slider"
                type="range"
                min={50}
                max={5000}
                step={50}
                value={frequencyHz}
                onChange={(e) => setFrequencyHz(Number(e.target.value))}
                aria-label="Square wave frequency slider in hertz"
                className="w-full accent-sky-400 cursor-pointer"
              />
              <input
                id="rcws-freq-input"
                data-testid="rcws-freq-input"
                type="number"
                min={50}
                max={10000}
                step={50}
                value={frequencyHz}
                onChange={(e) => setFrequencyHz(Number(e.target.value))}
                className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>

            {/* Resistance R */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="rcws-r-input" className="text-slate-300 font-semibold">
                  Resistance R (kΩ)
                </label>
                <span className="text-amber-300 font-bold">{resistanceKOhm} kΩ</span>
              </div>
              <input
                id="rcws-r-slider"
                type="range"
                min={1}
                max={100}
                step={1}
                value={resistanceKOhm}
                onChange={(e) => setResistanceKOhm(Number(e.target.value))}
                aria-label="Resistance slider in kilohms"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <input
                id="rcws-r-input"
                data-testid="rcws-r-input"
                type="number"
                min={1}
                max={100}
                step={1}
                value={resistanceKOhm}
                onChange={(e) => setResistanceKOhm(Number(e.target.value))}
                className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>

            {/* Capacitance C */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="rcws-c-input" className="text-slate-300 font-semibold">
                  Capacitance C (nF)
                </label>
                <span className="text-cyan-300 font-bold">{capacitanceNF} nF</span>
              </div>
              <input
                id="rcws-c-slider"
                type="range"
                min={1}
                max={500}
                step={1}
                value={capacitanceNF}
                onChange={(e) => setCapacitanceNF(Number(e.target.value))}
                aria-label="Capacitance slider in nanofarads"
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <input
                id="rcws-c-input"
                data-testid="rcws-c-input"
                type="number"
                min={1}
                max={500}
                step={1}
                value={capacitanceNF}
                onChange={(e) => setCapacitanceNF(Number(e.target.value))}
                className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>

            {/* Input Peak Amplitude V_in */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="rcws-vin-input" className="text-slate-300 font-semibold">
                  Input Peak V_in (V)
                </label>
                <span className="text-emerald-300 font-bold">±{inputAmpV.toFixed(1)} V</span>
              </div>
              <input
                id="rcws-vin-slider"
                type="range"
                min={0.5}
                max={10}
                step={0.5}
                value={inputAmpV}
                onChange={(e) => setInputAmpV(Number(e.target.value))}
                aria-label="Input square wave peak amplitude slider in volts"
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <input
                id="rcws-vin-input"
                data-testid="rcws-vin-input"
                type="number"
                min={0.5}
                max={10}
                step={0.5}
                value={inputAmpV}
                onChange={(e) => setInputAmpV(Number(e.target.value))}
                className="w-full rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>

          {/* Record Reading Action Bar & Progress Counter (counts ALL readings, uncapped!) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300" data-testid="rcws-progress-count">
              <Activity className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>
                Recorded: <strong className="text-white">{readings.length}</strong> reading
                {readings.length === 1 ? '' : 's'} ({RC_WAVE_MIN_READINGS} distinct required to unlock Result)
              </span>
            </div>

            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="rcws-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                powerOn && !setupMismatch
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700/70'
              }`}
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Add Reading to Observation Table
            </button>
          </div>

          {statusMsg && (
            <div
              className="rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs sm:text-sm font-mono text-cyan-200"
              role="status"
              data-testid="rcws-status-msg"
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
              RC Wave Shaping Observation Table
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="rcws-table-count">
              ({readings.length} readings)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">f (Hz)</th>
                <th className="px-3 py-2.5">T (ms)</th>
                <th className="px-3 py-2.5">τ = RC (ms)</th>
                <th className="px-3 py-2.5">τ / T</th>
                <th className="px-3 py-2.5">V_in (V)</th>
                <th className="px-3 py-2.5">V_out Meas (V)</th>
                <th className="px-3 py-2.5">V_out Th (V)</th>
                <th className="px-3 py-2.5">% Error</th>
                <th className="px-3 py-2.5">Observed Shape</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-3 py-6 text-center text-slate-500">
                    No readings recorded yet. Switch Dual ±12 V Power ON, choose f, R, C, and V_in, and
                    record at least 3 distinct τ/T settings.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-900/40 ${
                      idx === Math.min(selectedGraphIdx, readings.length - 1) ? 'bg-slate-900/50' : ''
                    }`}
                  >
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300">{r.frequencyHz}</td>
                    <td className="px-3 py-2.5 text-slate-300">{r.periodMs.toFixed(3)}</td>
                    <td className="px-3 py-2.5 text-amber-300 font-bold">{r.tauMs.toFixed(3)}</td>
                    <td className="px-3 py-2.5 text-cyan-300 font-bold">{r.tauOverT.toFixed(3)}</td>
                    <td className="px-3 py-2.5 text-slate-200">{r.inputAmpV.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">
                      {r.measuredOutAmpV.toFixed(3)}
                      {r.saturated ? ' *' : ''}
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">{r.theoreticalOutAmpV.toFixed(3)}</td>
                    <td className="px-3 py-2.5 text-amber-200">{r.percentError.toFixed(2)}%</td>
                    <td className="px-3 py-2.5 text-slate-200">{r.shapeDescription}</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete RC wave shaping reading ${idx + 1}`}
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
        {readings.some((r) => r.saturated) && (
          <p className="text-xs font-mono text-amber-300">
            * Output peak reached IC 741 ±{OP_AMP_RAIL_V.toFixed(0)} V op-amp rail saturation.
          </p>
        )}
      </section>

      {/* Live Graph: Input & Output Waveforms */}
      <RCWaveShapingGraph
        readings={readings}
        summary={summary}
        selectedIndex={selectedGraphIdx}
        onSelectIndex={setSelectedGraphIdx}
      />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="τ = R·C  |  T = 1/f  |  Differentiator: V_out = 2V_in / (1 + e^(−T/2τ))  |  Integrator: V_out = V_in·tanh(T/4τ)"
        steps={calculationSteps}
        emptyText="Switch Power ON and record RC wave-shaping readings above to view the exact step-by-step τ = RC, τ/T, output peak, and percentage error calculations."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={RC_WAVE_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${RC_WAVE_MIN_READINGS} distinct RC wave-shaping readings to unlock the verified differentiation / integration condition and error analysis.`}
        discussion={
          summary.unlocked ? (
            <p>
              <strong>{summary.verdict}</strong> Across {summary.count} distinct readings on the{' '}
              <strong>
                {recordedModeSpec.title} ({recordedStageSpec.shortLabel})
              </strong>
              , the measured output amplitudes agreed with the exact steady-state RC analytical model
              within a mean percentage error of{' '}
              <strong>{summary.meanPercentError.toFixed(2)}%</strong>. Good differentiation requires{' '}
              <code>τ = RC ≪ T</code> (<code>τ/T ≤ 0.10</code> for sharp spikes), whereas good
              integration requires <code>τ = RC ≫ T</code> (<code>τ/T ≥ 1.00</code>, ideal{' '}
              <code>≥ 5.0</code> for a linear triangular wave).
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={RC_WAVE_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={RC_WAVE_VIVA} />
    </ExperimentShell>
  );
};
