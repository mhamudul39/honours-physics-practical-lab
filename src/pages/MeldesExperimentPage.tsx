import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { MeldeApparatusSvg } from '../components/MeldeApparatusSvg';
import { MeldeGraphSection } from '../components/MeldeGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  MELDE_DEFAULT_MU_INPUT,
  MELDE_GRAVITY,
  MELDE_MASS_PRESETS_G,
  MELDE_MAX_LENGTH_CM,
  MELDE_MAX_MU_KG_PER_M,
  MELDE_MIN_LENGTH_CM,
  MELDE_MIN_MU_KG_PER_M,
  MELDE_MIN_READINGS,
  MELDE_PAN_MASS_G,
  MeldeMode,
  MeldeReading,
  buildMeldeReading,
  computeMeldeSummary,
  evaluateMeldeResonance,
  findNearestMeldeResonanceLengthCm,
  parseMeldeMuKgPerM,
  validateMeldeReading,
} from '../utils/meldesExperiment';
import {
  MELDE_REPORT,
  MELDE_TEXTS,
  MELDE_VIVA,
} from '../data/content/meldes-experiment';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'meldes-experiment';

interface MeldesExperimentPageProps {
  onBackHome: () => void;
}

type StoredMeldeSettings = {
  mode: MeldeMode;
  massG: number;
  lengthCm: number;
  muInput: string;
};

const DEFAULT_SETTINGS: StoredMeldeSettings = {
  mode: 'transverse',
  massG: 50,
  lengthCm: 70.0,
  muInput: MELDE_DEFAULT_MU_INPUT,
};

export const MeldesExperimentPage: React.FC<MeldesExperimentPageProps> = ({
  onBackHome,
}) => {
  const initial = useMemo(
    () => loadInitialSettings<StoredMeldeSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Electromagnet DC power ALWAYS starts OFF on page load / reload
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<MeldeMode>(initial.mode);
  const [massG, setMassG] = useState<number>(initial.massG);
  const [lengthCm, setLengthCm] = useState<number>(initial.lengthCm);
  const [muInput, setMuInput] = useState<string>(initial.muInput);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<MeldeReading>(EXPERIMENT_ID);

  usePersistExperimentSettings<StoredMeldeSettings>(EXPERIMENT_ID, {
    mode,
    massG,
    lengthCm,
    muInput,
  });

  const currentMuKgPerM = useMemo(() => parseMeldeMuKgPerM(muInput), [muInput]);

  const resonance = useMemo(
    () => evaluateMeldeResonance(mode, massG, lengthCm),
    [mode, massG, lengthCm]
  );

  const validation = useMemo(
    () =>
      validateMeldeReading({
        powerOn,
        mode,
        massG,
        lengthCm,
        muKgPerM: currentMuKgPerM,
        resonance,
        existingReadings: readings,
      }),
    [powerOn, mode, massG, lengthCm, currentMuKgPerM, resonance, readings]
  );

  const summary = useMemo(
    () =>
      computeMeldeSummary({
        readings,
        currentMuKgPerM,
      }),
    [readings, currentMuKgPerM]
  );

  const adjustLength = (deltaCm: number) => {
    setLengthCm((prev) =>
      Number(
        Math.max(MELDE_MIN_LENGTH_CM, Math.min(MELDE_MAX_LENGTH_CM, prev + deltaCm)).toFixed(1)
      )
    );
    setStatusMessage(null);
  };

  const handleTuneResonance = () => {
    if (!powerOn) {
      setStatusMessage('Switch ON the electromagnet power supply before tuning for standing-wave loops.');
      return;
    }
    const tuned = findNearestMeldeResonanceLengthCm(mode, massG, lengthCm);
    setLengthCm(tuned.lengthCm);
    setStatusMessage(
      `Tuned to sharp standing-wave resonance: p = ${tuned.loopsP} loops at l = ${tuned.lengthCm.toFixed(1)} cm.`
    );
  };

  const handleAddReading = () => {
    if (!validation.canRecord || currentMuKgPerM === null) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading yet.');
      return;
    }
    const nextSeq = getNextReadingSeq(readings);
    const entry = buildMeldeReading({
      id: `melde-${Date.now()}-${nextSeq}`,
      seq: nextSeq,
      mode,
      massG,
      loopsP: resonance.nearestLoops,
      lengthCm,
      recordedMuKgPerM: currentMuKgPerM,
    });
    setReadings((prev) => [...prev, entry]);
    setStatusMessage(
      `Recorded ${entry.mode} reading: m = ${entry.massG.toFixed(0)} g, p = ${entry.loopsP} loops, l = ${entry.lengthCm.toFixed(1)} cm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    clearReadings();
    setStatusMessage('Cleared all Melde experiment readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setMode('transverse');
    setMassG(50);
    setLengthCm(70.0);
    setStatusMessage(null);
  };

  const calculationSteps = useMemo(() => {
    if (!summary.unlocked || summary.meanFreqHz === null || currentMuKgPerM === null) {
      return [];
    }
    const sample = summary.evaluatedReadings[0];
    const formulaSymbol = sample.mode === 'transverse' ? 'p / (2l)' : 'p / l';
    const denom = sample.mode === 'transverse' ? `2 × ${sample.lengthM.toFixed(3)}` : sample.lengthM.toFixed(3);
    const steps = [
      {
        title: `1. Sample Row Calculation (#${sample.seq}, ${sample.mode === 'transverse' ? 'Transverse' : 'Longitudinal'} Mode)`,
        expression: `f_${sample.seq} = (${formulaSymbol}) √(mg / μ) = (${sample.loopsP} / (${denom})) × √(${sample.massKg.toFixed(3)} × ${MELDE_GRAVITY} / ${currentMuKgPerM.toFixed(5)})`,
        result: `f_${sample.seq} = ${sample.computedFreqHz.toFixed(2)} Hz`,
      },
      {
        title: `2. Mean Tuning Fork Frequency from All ${summary.totalCount} Readings`,
        expression: `f_mean = (${summary.evaluatedReadings.map((r) => r.computedFreqHz.toFixed(1)).join(' + ')}) / ${summary.totalCount}`,
        result: `f_mean = ${summary.meanFreqHz.toFixed(2)} Hz`,
      },
    ];
    if (summary.l2VsMFit) {
      const fit = summary.l2VsMFit;
      const factorText = fit.mode === 'transverse' ? `${fit.loopsP}/2` : `${fit.loopsP}`;
      steps.push({
        title: `3. Graphical Cross-Check from l² vs m Slope (${fit.mode}, p = ${fit.loopsP})`,
        expression: `Slope S = Δ(l²)/Δm = ${fit.slopeM2PerKg.toFixed(4)} m²/kg  →  f_graph = (${factorText}) √(g / (μ · S))`,
        result: `f_graph = ${fit.freqFromSlopeHz.toFixed(2)} Hz`,
      });
    }
    return steps;
  }, [summary, currentMuKgPerM]);

  const calculationSummary: string[] = useMemo(() => {
    if (!summary.unlocked || summary.meanFreqHz === null || summary.percentageError === null) {
      return [];
    }
    return [
      `Mean Tuning Fork Frequency f = ${summary.meanFreqHz.toFixed(2)} Hz`,
      `Fork Marked Reference Frequency f_ref = ${summary.referenceFreqHz.toFixed(1)} Hz`,
      `Percentage Error = |f − f_ref| / f_ref × 100% = ${summary.percentageError.toFixed(2)}%`,
    ];
  }, [summary]);

  const reportSeries: PrintGraphSeries[] = useMemo(() => {
    const pts = summary.evaluatedReadings.map((r) => ({
      x: r.massG,
      y: r.lengthSqCm2,
    }));
    const s: PrintGraphSeries[] = [
      {
        name: 'Measured (m, l²)',
        color: '#b45309',
        points: pts,
        kind: 'scatter',
      },
    ];
    if (summary.l2VsMFit && pts.length >= 2) {
      const slopeCm2PerG = summary.l2VsMFit.slopeM2PerKg * 10;
      const interceptCm2 = summary.l2VsMFit.interceptM2 * 10000;
      const maxM = Math.max(...pts.map((p) => p.x));
      s.push({
        name: `OLS Fit (${summary.l2VsMFit.mode}, p=${summary.l2VsMFit.loopsP})`,
        color: '#047857',
        points: [
          { x: 0, y: Math.max(0, interceptCm2) },
          { x: maxM, y: slopeCm2PerG * maxM + interceptCm2 },
        ],
        kind: 'line',
      });
    }
    return s;
  }, [summary]);

  const reportColumns = ['#', 'Mode', 'm (g)', 'T (N)', 'Loops p', 'l (cm)', 'l² (cm²)', 'f (Hz)'];
  const reportRows = summary.evaluatedReadings.map((r, i) => [
    String(i + 1),
    r.mode === 'transverse' ? 'Transverse' : 'Longitudinal',
    r.massG.toFixed(0),
    r.tensionN.toFixed(3),
    String(r.loopsP),
    r.lengthCm.toFixed(1),
    r.lengthSqCm2.toFixed(0),
    currentMuKgPerM !== null ? r.computedFreqHz.toFixed(2) : '—',
  ]);

  const reportResultRows = summary.unlocked && summary.meanFreqHz !== null && summary.percentageError !== null
    ? [
        { label: 'Thread Linear Mass Density μ (entered)', value: `${currentMuKgPerM?.toFixed(5)} kg/m` },
        { label: 'Mean Fork Frequency f', value: `${summary.meanFreqHz.toFixed(2)} Hz` },
        ...(summary.meanTransverseFreqHz !== null
          ? [{ label: 'Mean Transverse Frequency', value: `${summary.meanTransverseFreqHz.toFixed(2)} Hz` }]
          : []),
        ...(summary.meanLongitudinalFreqHz !== null
          ? [{ label: 'Mean Longitudinal Frequency', value: `${summary.meanLongitudinalFreqHz.toFixed(2)} Hz` }]
          : []),
        { label: 'Fork Marked Frequency (Reference)', value: `${summary.referenceFreqHz.toFixed(1)} Hz` },
        {
          label: 'Percentage Error |f − f_ref| / f_ref × 100%',
          value: `${summary.percentageError.toFixed(2)}%`,
        },
      ]
    : [{ label: 'Status', value: summary.lockReason ?? 'Take at least 3 distinct readings.' }];

  const progressText = `${summary.totalCount} ${summary.totalCount === 1 ? 'reading' : 'readings'} (min ${MELDE_MIN_READINGS})`;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={MELDE_TEXTS.title}
      subtitle={MELDE_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={MELDE_TEXTS.formulaBanner}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 space-y-1"
          data-testid="melde-objective"
        >
          <p>
            <span className="font-semibold text-amber-400">Objective: </span>
            {MELDE_TEXTS.objective}
          </p>
          <p className="text-xs font-mono text-sky-300">{MELDE_TEXTS.formulaBanner}</p>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={showReport}
          onClose={() => setShowReport(false)}
          experimentId={EXPERIMENT_ID}
          title={MELDE_TEXTS.title}
          subtitle={MELDE_TEXTS.subtitle}
          tableHeading={MELDE_TEXTS.tableHeading}
          content={MELDE_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Standing Wave Graph: l² (cm²) vs Suspended Mass m (g)',
            xLabel: 'Suspended Mass m (g)',
            yLabel: 'l² (cm²)',
            series: reportSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultRows}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className={powerOn ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
              {powerOn ? (mode === 'transverse' ? 'TRANS ON' : 'LONG ON') : 'POWER OFF'}
            </span>
            <span className="text-sky-300">
              m={massG}g · l={lengthCm.toFixed(1)}cm
            </span>
            <span className="text-slate-300" data-testid="melde-mobile-progress">
              {summary.totalCount} / {MELDE_MIN_READINGS}+
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPowerOn((v) => !v)}
              className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                powerOn
                  ? 'border-emerald-500/60 bg-emerald-950/70 text-emerald-300'
                  : 'border-rose-500/60 bg-rose-950/70 text-rose-300'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {powerOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              className={`flex-1 min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              {!powerOn
                ? 'Switch Power ON First'
                : resonance.isResonant
                ? `Record (p=${resonance.nearestLoops})`
                : 'Tune Sharp Loops'}
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Apparatus Diagram (full width on phone, sticky while entering data, readout below) */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <MeldeApparatusSvg
          powerOn={powerOn}
          mode={mode}
          massG={massG}
          lengthCm={lengthCm}
          muKgPerM={currentMuKgPerM}
          resonance={resonance}
        />
      </section>

      {/* Interactive Simulation Controls */}
      <section id="controls" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-100">
              Interactive Melde&apos;s Bench Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-300 hover:border-slate-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Setup
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Row 1: Power, Arrangement Mode, and Student-Entered μ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-slate-400">
                1. Electromagnet DC Supply
              </span>
              <button
                type="button"
                onClick={() => setPowerOn((v) => !v)}
                data-testid="melde-power-toggle"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  powerOn
                    ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50'
                }`}
              >
                <Power className="w-4 h-4" />
                {powerOn ? 'Electromagnet: ON' : 'Electromagnet: OFF (Switch ON)'}
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-mono text-slate-400">
                2. Tuning Fork Arrangement
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('transverse')}
                  data-testid="melde-mode-transverse"
                  className={`min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    mode === 'transverse'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Transverse ↕
                </button>
                <button
                  type="button"
                  onClick={() => setMode('longitudinal')}
                  data-testid="melde-mode-longitudinal"
                  className={`min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    mode === 'longitudinal'
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Longitudinal ↔
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="melde-mu-input" className="block text-xs font-mono text-slate-400">
                3. Thread Linear Density μ (kg/m)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="melde-mu-input"
                  type="number"
                  min={MELDE_MIN_MU_KG_PER_M}
                  max={MELDE_MAX_MU_KG_PER_M}
                  step={0.00005}
                  value={muInput}
                  onChange={(e) => setMuInput(e.target.value)}
                  data-testid="melde-mu-input"
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono text-slate-400 shrink-0">
                  {currentMuKgPerM !== null ? `${(currentMuKgPerM * 1000).toFixed(2)} g/m` : 'Invalid'}
                </span>
              </div>
            </div>
          </div>

          {/* Non-hiding Warning when μ was changed after readings were already recorded */}
          {summary.muChangedAfterReadings && (
            <div
              data-testid="melde-mu-changed-warning"
              className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Known constant μ changed after readings:</strong> All {summary.totalCount}{' '}
                  recorded readings remain visible and are now evaluated using{' '}
                  <span className="font-mono">μ = {currentMuKgPerM?.toFixed(5)} kg/m</span> (originally
                  recorded with{' '}
                  <span className="font-mono">
                    {summary.originalMuValues.map((v) => `${v.toFixed(5)} kg/m`).join(', ')}
                  </span>
                  ). Verify your measured thread density or restore the original value.
                </span>
              </div>
              {summary.originalMuValues.length === 1 && (
                <button
                  type="button"
                  onClick={() => setMuInput(summary.originalMuValues[0].toFixed(5))}
                  data-testid="melde-restore-mu"
                  className="px-2.5 py-1 rounded border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 font-mono text-xs cursor-pointer shrink-0"
                >
                  Restore {summary.originalMuValues[0].toFixed(5)} kg/m
                </button>
              )}
            </div>
          )}

          {/* Row 2: Total Suspended Mass m (Scale Pan + Slotted Weights) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-mono">
              <span className="text-slate-400">
                4. Total Mass m = Scale Pan ({MELDE_PAN_MASS_G} g) + Slotted Weights
              </span>
              <span className="text-amber-300 font-semibold">
                m = {massG} g ({(massG / 1000).toFixed(3)} kg) · T = {((massG / 1000) * MELDE_GRAVITY).toFixed(3)} N
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {MELDE_MASS_PRESETS_G.map((m) => {
                const active = massG === m;
                const countForMass = readings.filter((r) => r.massG === m && r.mode === mode).length;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMassG(m);
                      setStatusMessage(null);
                    }}
                    data-testid={`melde-mass-${m}`}
                    className={`min-h-[40px] px-2 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : countForMass > 0
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {m} g{countForMass > 0 ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Vibrating Thread Length l & Resonance Tuning */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <label htmlFor="melde-length-slider" className="text-slate-400">
                5. Vibrating Thread Length l (cm) — Slide Fork Stand for Sharp Loops
              </label>
              <span className="text-sky-300 font-semibold">
                l = {lengthCm.toFixed(1)} cm · {powerOn ? (resonance.isResonant ? `Sharp p = ${resonance.nearestLoops} loops` : 'Off resonance') : 'Power OFF'}
              </span>
            </div>
            <input
              id="melde-length-slider"
              type="range"
              min={MELDE_MIN_LENGTH_CM}
              max={MELDE_MAX_LENGTH_CM}
              step={0.1}
              value={lengthCm}
              onChange={(e) => {
                setLengthCm(Number(e.target.value));
                setStatusMessage(null);
              }}
              data-testid="melde-length-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => adjustLength(-1.0)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                −1.0 cm
              </button>
              <button
                type="button"
                onClick={() => adjustLength(-0.1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                −0.1 cm
              </button>
              <button
                type="button"
                onClick={() => adjustLength(0.1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                +0.1 cm
              </button>
              <button
                type="button"
                onClick={() => adjustLength(1.0)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                +1.0 cm
              </button>
              <button
                type="button"
                onClick={handleTuneResonance}
                data-testid="melde-tune-resonance"
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Fine-Tune Nearest Sharp Loops
              </button>
            </div>
          </div>

          {/* Record Reading Action + Reason Notice */}
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              {statusMessage ? (
                <span className="inline-flex items-center gap-1.5 text-amber-200" data-testid="melde-status-msg">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  {statusMessage}
                </span>
              ) : validation.reason ? (
                <span className="text-slate-400" data-testid="melde-gate-reason">
                  {validation.reason}
                </span>
              ) : (
                <span className="text-emerald-300">
                  Sharp standing wave with p = {resonance.nearestLoops} loops at l = {lengthCm.toFixed(1)} cm. Ready to record.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddReading}
              data-testid="melde-add-reading"
              className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors shrink-0 ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" />
              Record Reading
            </button>
          </div>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-100">
              Observation Table — Melde&apos;s Method
            </h2>
            <span
              data-testid="melde-readings-progress"
              className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700"
            >
              {progressText}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton onConfirm={handleClearAll} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="melde-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Mode</th>
                <th className="py-2.5 px-3">Mass m (g)</th>
                <th className="py-2.5 px-3">Loops p</th>
                <th className="py-2.5 px-3">Length l (cm)</th>
                <th className="py-2.5 px-3">l² (cm²)</th>
                <th className="py-2.5 px-3">1/√m (kg⁻¹/²)</th>
                <th className="py-2.5 px-3">f (Hz)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.evaluatedReadings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No readings recorded yet. Switch ON the electromagnet, tune sharp loops, and click Record Reading.
                  </td>
                </tr>
              ) : (
                summary.evaluatedReadings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-slate-900/40 font-mono text-xs sm:text-sm"
                  >
                    <td className="py-2.5 px-3 text-slate-400">{row.seq}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          row.mode === 'transverse'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {row.mode === 'transverse' ? 'Transverse' : 'Longitudinal'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-amber-200">{row.massG.toFixed(0)}</td>
                    <td className="py-2.5 px-3 text-slate-100 font-semibold">{row.loopsP}</td>
                    <td className="py-2.5 px-3 text-sky-300">{row.lengthCm.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.lengthSqCm2.toFixed(0)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.invSqrtMass.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-emerald-300 font-semibold">
                      {currentMuKgPerM !== null ? row.computedFreqHz.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(row.id)}
                        aria-label={`Delete reading ${row.seq}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graph */}
      <MeldeGraphSection summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={MELDE_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.lockReason ??
          `Record at least ${MELDE_MIN_READINGS} distinct Melde standing-wave readings to unlock calculations.`
        }
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalCount}
        minReadings={MELDE_MIN_READINGS}
        locked={!summary.unlocked}
        lockReason={summary.lockReason ?? undefined}
        requirementLabel="distinct Melde standing-wave readings"
        items={[
          {
            label: 'Tuning Fork Frequency f',
            value:
              summary.unlocked && summary.meanFreqHz !== null
                ? `${summary.meanFreqHz.toFixed(2)} Hz`
                : '—',
            subValue:
              summary.unlocked && summary.percentageError !== null
                ? `Marked Ref: ${summary.referenceFreqHz.toFixed(1)} Hz · |f − f_ref|/f_ref = ${summary.percentageError.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'melde-result-freq',
          },
          {
            label: 'Mode Breakdown',
            value:
              summary.unlocked
                ? summary.meanTransverseFreqHz !== null && summary.meanLongitudinalFreqHz !== null
                  ? `T: ${summary.meanTransverseFreqHz.toFixed(1)} | L: ${summary.meanLongitudinalFreqHz.toFixed(1)} Hz`
                  : summary.meanTransverseFreqHz !== null
                  ? `Transverse: ${summary.meanTransverseFreqHz.toFixed(2)} Hz`
                  : `Longitudinal: ${summary.meanLongitudinalFreqHz?.toFixed(2) ?? '—'} Hz`
                : '—',
            subValue: `${summary.transverseCount} transverse, ${summary.longitudinalCount} longitudinal`,
            tone: 'sky',
          },
          {
            label: 'Recorded Observations',
            value: `${summary.totalCount}`,
            subValue: `min ${MELDE_MIN_READINGS} required`,
            tone: 'amber',
            alwaysShowValue: true,
            testId: 'melde-result-count',
          },
        ]}
        discussion={
          summary.unlocked && summary.meanFreqHz !== null && summary.percentageError !== null ? (
            <p>
              <strong>Result Summary:</strong> From {summary.totalCount} distinct standing-wave
              observations with entered thread density μ = {currentMuKgPerM?.toFixed(5)} kg/m, the
              mean frequency of the electrically maintained tuning fork is{' '}
              <strong>f = {summary.meanFreqHz.toFixed(2)} Hz</strong>. Compared with the tuning
              fork&apos;s marked frequency of {summary.referenceFreqHz.toFixed(1)} Hz, the percentage
              error |f − f_ref| / f_ref × 100% is{' '}
              <strong>{summary.percentageError.toFixed(2)}%</strong>.
            </p>
          ) : undefined
        }
      />

      <PrecautionsSection items={MELDE_TEXTS.precautions} />
      <GenericVivaSection
        heading={MELDE_TEXTS.vivaHeading}
        questions={MELDE_VIVA}
      />
    </ExperimentShell>
  );
};
