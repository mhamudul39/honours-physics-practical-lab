import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Crosshair,
  Gauge,
  Plus,
  Power,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  Wand2,
  Zap,
} from 'lucide-react';
import { ELECTRONICS_INSTRUMENTATION_REPORT, ELECTRONICS_INSTRUMENTATION_TEXTS, ELECTRONICS_INSTRUMENTATION_VIVA } from '../data/content/electronics-instrumentation';
import {
  AMP_MAX_V,
  AMP_MIN_V,
  DC_MAX_V,
  DC_MIN_V,
  FREQ_MAX_HZ,
  FREQ_MIN_HZ,
  FREQ_PRESETS_HZ,
  InstrumentationReading,
  MIN_SETTINGS_FOR_RESULT,
  MultimeterMode,
  ScopeDivisionMeasurement,
  TIME_PER_DIV_MS_OPTIONS,
  TimePerDivMs,
  VOLTS_PER_DIV_OPTIONS,
  VoltsPerDiv,
  WAVEFORM_LABELS,
  WaveformType,
  clamp,
  computeInstrumentationSummary,
  createInstrumentationReading,
  evaluateMultimeterBench,
  evaluateScopeState,
  isInstrumentationResultUnlocked,
  isMeasurementFreshForState,
  measureScopeDivisions,
  recommendScopeScales,
  roundTo,
  validateInstrumentationReading,
} from '../utils/electronicsInstrumentation';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { ElectronicsBenchSvg } from '../components/ElectronicsBenchSvg';
import { ElectronicsGraphSection } from '../components/ElectronicsGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import {
  CalculationSection,
  CalculationStep,
} from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

interface ElectronicsInstrumentationPageProps {
  onBackHome: () => void;
}

const SLUG = 'electronics-instrumentation';

const DMM_MODES: Array<{
  id: MultimeterMode;
  label: string;
  danger?: boolean;
}> = [
  { id: 'dc-volt', label: 'DC V (Parallel)' },
  { id: 'ac-volt', label: 'AC Vrms (Gen)' },
  { id: 'resistance', label: 'Resistance Ω (Power OFF)' },
  { id: 'current-series', label: 'Current mA (Series)' },
  { id: 'current-parallel-unsafe', label: 'Current mA (Parallel — UNSAFE)', danger: true },
];

export const ElectronicsInstrumentationPage: React.FC<
  ElectronicsInstrumentationPageProps
> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        waveform: 'sine' as WaveformType,
        setFrequencyHz: 500,
        setPeakVoltageV: 4.0,
        timePerDivMs: 0.5 as TimePerDivMs,
        voltsPerDiv: 2.0 as VoltsPerDiv,
        dcVoltageV: 5.0,
        dmmMode: 'dc-volt' as MultimeterMode,
        divisionMeasurement: null as ScopeDivisionMeasurement | null,
      }),
    []
  );

  const [waveform, setWaveform] = useState<WaveformType>(initialSettings.waveform);
  // Power sources always start OFF for lab safety, including after page reload
  const [generatorOn, setGeneratorOn] = useState<boolean>(false);
  const [setFrequencyHz, setSetFrequencyHz] = useState<number>(
    initialSettings.setFrequencyHz
  );
  const [setPeakVoltageV, setSetPeakVoltageV] = useState<number>(
    initialSettings.setPeakVoltageV
  );
  const [timePerDivMs, setTimePerDivMs] = useState<TimePerDivMs>(
    initialSettings.timePerDivMs
  );
  const [voltsPerDiv, setVoltsPerDiv] = useState<VoltsPerDiv>(
    initialSettings.voltsPerDiv
  );
  const [dcSupplyOn, setDcSupplyOn] = useState<boolean>(false);
  const [dcVoltageV, setDcVoltageV] = useState<number>(initialSettings.dcVoltageV);
  const [dmmMode, setDmmMode] = useState<MultimeterMode>(initialSettings.dmmMode);
  const [divisionMeasurement, setDivisionMeasurement] =
    useState<ScopeDivisionMeasurement | null>(initialSettings.divisionMeasurement);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<InstrumentationReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    waveform,
    setFrequencyHz,
    setPeakVoltageV,
    timePerDivMs,
    voltsPerDiv,
    dcVoltageV,
    dmmMode,
    divisionMeasurement,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const scopeState = useMemo(
    () =>
      evaluateScopeState(
        waveform,
        generatorOn,
        setFrequencyHz,
        setPeakVoltageV,
        timePerDivMs,
        voltsPerDiv
      ),
    [
      waveform,
      generatorOn,
      setFrequencyHz,
      setPeakVoltageV,
      timePerDivMs,
      voltsPerDiv,
    ]
  );

  const activeMeasurement = isMeasurementFreshForState(
    divisionMeasurement,
    scopeState
  )
    ? divisionMeasurement
    : null;

  const dmmEval = useMemo(
    () => evaluateMultimeterBench(dmmMode, dcSupplyOn, dcVoltageV, scopeState),
    [dmmMode, dcSupplyOn, dcVoltageV, scopeState]
  );

  const liveValidation = useMemo(
    () => validateInstrumentationReading(scopeState, activeMeasurement, readings),
    [scopeState, activeMeasurement, readings]
  );

  const summary = useMemo(
    () => computeInstrumentationSummary(readings),
    [readings]
  );
  const resultUnlocked = isInstrumentationResultUnlocked(summary);

  const recordedFreqSet = useMemo(
    () => new Set(readings.map((r) => Math.round(r.setFrequencyHz))),
    [readings]
  );

  const handleWaveformChange = (next: WaveformType) => {
    setWaveform(next);
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  const handleFrequencyChange = (nextHz: number) => {
    const safeHz = Math.round(clamp(nextHz, FREQ_MIN_HZ, FREQ_MAX_HZ));
    setSetFrequencyHz(safeHz);
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  const handleAmplitudeChange = (nextV: number) => {
    setSetPeakVoltageV(roundTo(clamp(nextV, AMP_MIN_V, AMP_MAX_V), 1));
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  const handleTimePerDivChange = (next: TimePerDivMs) => {
    setTimePerDivMs(next);
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  const handleVoltsPerDivChange = (next: VoltsPerDiv) => {
    setVoltsPerDiv(next);
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  const handleAutoScaleScope = () => {
    const rec = recommendScopeScales(setFrequencyHz, setPeakVoltageV);
    setTimePerDivMs(rec.timePerDivMs);
    setVoltsPerDiv(rec.voltsPerDiv);
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  const handleReadDivisions = () => {
    if (!scopeState.generatorOn) {
      setWarningMsg(
        'Cannot read waveform divisions while Function Generator Output is OFF. Switch Generator Output ON first.'
      );
      return;
    }
    if (scopeState.isClippingVertically) {
      setWarningMsg(
        'Waveform clips past the ±4 vertical graticule divisions. Increase Volts/div (or click Auto-Scale Scope) before reading divisions.'
      );
      return;
    }
    if (scopeState.isPeriodTooWide) {
      setWarningMsg(
        'Less than one full cycle is visible on the 10-division screen. Increase Time/div (or click Auto-Scale Scope) first.'
      );
      return;
    }
    if (scopeState.isPeriodTooCrowded) {
      setWarningMsg(
        'Cycles are packed too tightly (< 1.25 div/cycle) to read period accurately. Decrease Time/div (or click Auto-Scale Scope) first.'
      );
      return;
    }
    const measured = measureScopeDivisions(scopeState);
    setDivisionMeasurement(measured);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateInstrumentationReading(
      scopeState,
      activeMeasurement,
      readings
    );
    if (!check.allowed || !activeMeasurement) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(null);
    const seq = nextSeqRef.current++;
    const id = `ei-${Date.now()}-${seq}`;
    const row = createInstrumentationReading(
      id,
      readings.length + 1,
      activeMeasurement
    );
    setReadings((prev) => [...prev, { ...row, index: prev.length + 1 }]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, index: idx + 1 }))
    );
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  const handleResetBench = () => {
    setWaveform('sine');
    setGeneratorOn(true);
    setSetFrequencyHz(500);
    setSetPeakVoltageV(4.0);
    setTimePerDivMs(0.5);
    setVoltsPerDiv(2.0);
    setDcSupplyOn(true);
    setDcVoltageV(5.0);
    setDmmMode('dc-volt');
    setDivisionMeasurement(null);
    setWarningMsg(null);
  };

  // Step-by-step calculation strictly from actual recorded readings
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const steps: CalculationStep[] = readings.map((r) => ({
      title: `Setting #${r.index} (${WAVEFORM_LABELS[r.waveform]} · f_set = ${r.setFrequencyHz.toFixed(0)} Hz, V_p(set) = ${r.setPeakVoltageV.toFixed(1)} V)`,
      expression: `T = ${r.horizontalDivs.toFixed(2)} div × ${r.timePerDivMs.toFixed(1)} ms/div = ${r.measuredPeriodMs.toFixed(3)} ms  ⇒  f = 1/T = ${r.measuredFrequencyHz.toFixed(1)} Hz   |   V_p = ${r.verticalPeakDivs.toFixed(2)} div × ${r.voltsPerDiv.toFixed(1)} V/div = ${r.measuredPeakVoltageV.toFixed(2)} V (V_pp = ${r.measuredVppV.toFixed(2)} V)`,
      result: `f_${r.index} = ${r.measuredFrequencyHz.toFixed(1)} Hz · V_p = ${r.measuredPeakVoltageV.toFixed(2)} V`,
    }));

    if (
      !resultUnlocked ||
      summary.calibrationSlope === null ||
      summary.meanFreqErrorPercent === null ||
      summary.meanVoltageErrorPercent === null
    ) {
      steps.push({
        title: 'Calibration Slope (f_meas / f_set) & Mean Percentage Error — Pending',
        expression: `Record at least ${MIN_SETTINGS_FOR_RESULT} distinct frequency settings (current: ${summary.distinctCount}/${MIN_SETTINGS_FOR_RESULT}) to unlock linear calibration slope and percentage error.`,
        result: 'Locked',
      });
      return steps;
    }

    steps.push({
      title: 'Best-Fit Linear Calibration Slope (f_meas vs f_set)',
      expression: `Linear fit across ${summary.distinctCount} distinct frequencies: f_meas = ${summary.calibrationSlope.toFixed(4)}·f_set ${summary.calibrationInterceptHz !== null && summary.calibrationInterceptHz >= 0 ? '+' : '−'} ${Math.abs(summary.calibrationInterceptHz ?? 0).toFixed(2)} Hz (R² = ${(summary.rSquared ?? 1).toFixed(4)})`,
      result: `Slope = ${summary.calibrationSlope.toFixed(4)} (Ideal = 1.000)`,
    });

    const freqErrList = readings.map((r) => `${r.freqErrorPercent.toFixed(2)}%`).join(' + ');
    steps.push({
      title: 'Mean Percentage Error in Frequency (f = 1/T) & Peak Voltage (V_p)',
      expression: `Mean f Error = (${freqErrList}) / ${readings.length} = ${summary.meanFreqErrorPercent.toFixed(2)}%   ·   Mean V_p Error = ${summary.meanVoltageErrorPercent.toFixed(2)}%`,
      result: `${summary.meanFreqErrorPercent.toFixed(2)}%`,
    });

    return steps;
  }, [readings, resultUnlocked, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.calibrationSlope === null ||
      summary.meanFreqErrorPercent === null ||
      summary.meanVoltageErrorPercent === null
    ) {
      return [];
    }
    return [
      `Distinct Frequency Settings Verified: ${summary.distinctCount} settings`,
      `Oscilloscope Calibration Slope (df_meas / df_set): ${summary.calibrationSlope.toFixed(4)} (Ideal 1.0000, R² = ${(summary.rSquared ?? 1).toFixed(4)})`,
      `Mean Frequency Error (f = 1/T): ${summary.meanFreqErrorPercent.toFixed(2)}%  ·  Mean Peak Voltage Error: ${summary.meanVoltageErrorPercent.toFixed(2)}%`,
    ];
  }, [resultUnlocked, summary]);

  // Direct PDF Report Graph Series & Auto-Scaled Domain
  const printGraphMaxHz = useMemo(() => {
    if (readings.length === 0) return 2000;
    const maxF = Math.max(
      ...readings.map((r) => Math.max(r.setFrequencyHz, r.measuredFrequencyHz))
    );
    return Math.max(500, Math.ceil((maxF * 1.15) / 200) * 200);
  }, [readings]);

  const printGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const series: PrintGraphSeries[] = [
      {
        name: 'Oscilloscope Measured Frequency f_meas (Hz)',
        kind: 'scatter',
        color: '#b45309',
        points: readings.map((r) => ({
          x: r.setFrequencyHz,
          y: r.measuredFrequencyHz,
        })),
      },
    ];
    if (
      resultUnlocked &&
      summary.calibrationSlope !== null &&
      summary.calibrationInterceptHz !== null &&
      readings.length > 0
    ) {
      const m = summary.calibrationSlope;
      const b = summary.calibrationInterceptHz;
      series.push({
        name: `Best-Fit Line (Slope = ${m.toFixed(4)})`,
        kind: 'line',
        color: '#047857',
        points: [
          { x: 0, y: Math.max(0, b) },
          { x: printGraphMaxHz, y: Math.min(printGraphMaxHz, m * printGraphMaxHz + b) },
        ],
      });
    }
    return series;
  }, [
    readings,
    resultUnlocked,
    summary.calibrationSlope,
    summary.calibrationInterceptHz,
    printGraphMaxHz,
  ]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={ELECTRONICS_INSTRUMENTATION_TEXTS.title}
      subtitle={ELECTRONICS_INSTRUMENTATION_TEXTS.subtitle}
      printButtonLabel={ELECTRONICS_INSTRUMENTATION_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="T = N_h × (Time/div)  ·  f = 1 / T  ·  V_p = N_v × (Volts/div)  ·  V_pp = 2 V_p"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="ei-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{ELECTRONICS_INSTRUMENTATION_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={ELECTRONICS_INSTRUMENTATION_TEXTS.title}
          subtitle={ELECTRONICS_INSTRUMENTATION_TEXTS.subtitle}
          tableHeading={ELECTRONICS_INSTRUMENTATION_TEXTS.tableHeading}
          content={ELECTRONICS_INSTRUMENTATION_REPORT}
          columns={[
            '#',
            'Wave',
            'Set f (Hz)',
            'Time/div (ms)',
            'N_h (div)',
            'Period T (ms)',
            'Meas f (Hz)',
            'V/div (V)',
            'N_v (div)',
            'Peak V_p (V)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            WAVEFORM_LABELS[r.waveform].replace(' Wave', ''),
            r.setFrequencyHz.toFixed(0),
            r.timePerDivMs.toFixed(1),
            r.horizontalDivs.toFixed(2),
            r.measuredPeriodMs.toFixed(3),
            r.measuredFrequencyHz.toFixed(1),
            r.voltsPerDiv.toFixed(1),
            r.verticalPeakDivs.toFixed(2),
            r.measuredPeakVoltageV.toFixed(2),
          ])}
          graph={{
            title:
              'Basic Electronics Instrumentation Graph: Measured Frequency f_meas (Hz) vs Set Frequency f_set (Hz)',
            xLabel: 'Set Frequency f_set (Hz)',
            yLabel: 'Measured Frequency f_meas (Hz)',
            xDomain: [0, printGraphMaxHz],
            yDomain: [0, printGraphMaxHz],
            emptyNote:
              'Measure period T and peak voltage V_p from oscilloscope divisions for at least 3 distinct frequencies to plot f_meas vs f_set and verify f = 1/T.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Calibration Slope (f_meas / f_set)',
              value:
                resultUnlocked && summary.calibrationSlope !== null
                  ? `${summary.calibrationSlope.toFixed(4)}`
                  : '—',
            },
            {
              label: 'Mean Frequency Error (f = 1/T)',
              value:
                resultUnlocked && summary.meanFreqErrorPercent !== null
                  ? `${summary.meanFreqErrorPercent.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Mean Peak Voltage Error',
              value:
                resultUnlocked && summary.meanVoltageErrorPercent !== null
                  ? `${summary.meanVoltageErrorPercent.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Distinct Frequency Settings',
              value: `${summary.distinctCount}/${MIN_SETTINGS_FOR_RESULT}`,
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-amber-300 font-semibold">
              f_set {setFrequencyHz.toFixed(0)} Hz
            </span>
            <span className="text-sky-300">
              {timePerDivMs.toFixed(1)} ms/d · {voltsPerDiv.toFixed(1)} V/d
            </span>
            <span className={activeMeasurement ? 'text-emerald-300' : 'text-slate-400'}>
              {activeMeasurement
                ? `${activeMeasurement.measuredFrequencyHz.toFixed(0)} Hz`
                : 'Unread'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReadDivisions}
              data-testid="ei-mobile-read-divisions"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Read Divs</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="ei-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ELECTRONICS_INSTRUMENTATION_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {ELECTRONICS_INSTRUMENTATION_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            10 × 8 Graticule · Probe 1× · Range First · Never Current in Parallel
          </span>
        </div>

        <ElectronicsBenchSvg
          scopeState={scopeState}
          measurement={activeMeasurement}
          dcSupplyOn={dcSupplyOn}
          dcVoltageV={dcVoltageV}
          dmmEval={dmmEval}
        />
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="simulation" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Interactive Simulation Controls
          </h2>
          <button
            type="button"
            onClick={handleResetBench}
            data-testid="ei-reset-bench"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* 1. Function Generator Controls */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-100">
                  1. Function Generator (Signal Source)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGeneratorOn((prev) => !prev);
                  setDivisionMeasurement(null);
                  setWarningMsg(null);
                }}
                aria-pressed={generatorOn}
                data-testid="ei-toggle-generator"
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  generatorOn
                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                    : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Power className="w-3.5 h-3.5" aria-hidden="true" />
                {generatorOn ? 'Generator Output: ON' : 'Generator Output: OFF'}
              </button>
            </div>

            {/* Waveform Selector */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400">Waveform Shape</span>
              <div className="grid grid-cols-3 gap-2">
                {(['sine', 'square', 'triangle'] as WaveformType[]).map((wf) => (
                  <button
                    key={wf}
                    type="button"
                    onClick={() => handleWaveformChange(wf)}
                    aria-pressed={waveform === wf}
                    data-testid={`ei-wave-${wf}`}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      waveform === wf
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {WAVEFORM_LABELS[wf]}
                  </button>
                ))}
              </div>
            </div>

            {/* Set Frequency f_set Presets + Slider */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ei-freq-slider"
                  className="text-xs sm:text-sm font-medium text-slate-200"
                >
                  Set Frequency f_set ({FREQ_MIN_HZ} – {FREQ_MAX_HZ} Hz)
                </label>
                <span
                  data-testid="ei-set-freq-readout"
                  className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
                >
                  f_set = {setFrequencyHz.toFixed(0)} Hz
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {FREQ_PRESETS_HZ.map((hz) => {
                  const active = Math.abs(setFrequencyHz - hz) < 1;
                  const saved = recordedFreqSet.has(hz);
                  return (
                    <button
                      key={hz}
                      type="button"
                      onClick={() => handleFrequencyChange(hz)}
                      data-testid={`ei-freq-preset-${hz}`}
                      aria-pressed={active}
                      className={`min-h-[34px] px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                          : saved
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {hz} Hz{saved ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <input
                  id="ei-freq-slider"
                  data-testid="ei-freq-slider"
                  type="range"
                  min={FREQ_MIN_HZ}
                  max={FREQ_MAX_HZ}
                  step={50}
                  value={setFrequencyHz}
                  onChange={(e) => handleFrequencyChange(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
              </div>
            </div>

            {/* Set Peak Amplitude V_p Slider */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ei-amp-slider"
                  className="text-xs sm:text-sm font-medium text-slate-200"
                >
                  Peak Amplitude V_p ({AMP_MIN_V.toFixed(1)} – {AMP_MAX_V.toFixed(1)} V)
                </label>
                <span
                  data-testid="ei-set-amp-readout"
                  className="text-sm font-mono font-semibold text-sky-300 tabular-nums"
                >
                  V_p = {setPeakVoltageV.toFixed(1)} V (V_pp = {(setPeakVoltageV * 2).toFixed(1)} V)
                </span>
              </div>
              <input
                id="ei-amp-slider"
                data-testid="ei-amp-slider"
                type="range"
                min={AMP_MIN_V}
                max={AMP_MAX_V}
                step={0.5}
                value={setPeakVoltageV}
                onChange={(e) => handleAmplitudeChange(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
            </div>
          </div>

          {/* 2. Oscilloscope (CRO / DSO) Scale & Division Measurement Controls */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-100">
                  2. Oscilloscope Scale Knobs &amp; Division Reading
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAutoScaleScope}
                data-testid="ei-autoscale-scope"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 transition-colors cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                Auto-Scale Scope
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Time/div Selector */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300 font-medium">
                  Horizontal Timebase (Time/div)
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {TIME_PER_DIV_MS_OPTIONS.map((tDiv) => (
                    <button
                      key={tDiv}
                      type="button"
                      onClick={() => handleTimePerDivChange(tDiv)}
                      aria-pressed={timePerDivMs === tDiv}
                      data-testid={`ei-timediv-${tDiv}`}
                      className={`min-h-[36px] px-2 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer tabular-nums ${
                        timePerDivMs === tDiv
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                          : 'border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {tDiv.toFixed(1)} ms
                    </button>
                  ))}
                </div>
              </div>

              {/* Volts/div Selector */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300 font-medium">
                  Vertical Gain (Volts/div)
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {VOLTS_PER_DIV_OPTIONS.map((vDiv) => (
                    <button
                      key={vDiv}
                      type="button"
                      onClick={() => handleVoltsPerDivChange(vDiv)}
                      aria-pressed={voltsPerDiv === vDiv}
                      data-testid={`ei-voltsdiv-${vDiv}`}
                      className={`min-h-[36px] px-2 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer tabular-nums ${
                        voltsPerDiv === vDiv
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200 font-semibold'
                          : 'border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {vDiv.toFixed(1)} V
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Measure Screen Divisions Action + Live Readout */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
              <div className="text-xs text-slate-300 leading-relaxed">
                {activeMeasurement ? (
                  <div
                    data-testid="ei-division-readout"
                    className="font-mono text-emerald-300 space-y-0.5"
                  >
                    <div>
                      N_h = {activeMeasurement.horizontalDivs.toFixed(2)} div ⇒ T ={' '}
                      {activeMeasurement.measuredPeriodMs.toFixed(3)} ms ⇒{' '}
                      <strong>f = {activeMeasurement.measuredFrequencyHz.toFixed(1)} Hz</strong>
                    </div>
                    <div className="text-sky-300">
                      N_v = {activeMeasurement.verticalPeakDivs.toFixed(2)} div ⇒{' '}
                      <strong>V_p = {activeMeasurement.measuredPeakVoltageV.toFixed(2)} V</strong>{' '}
                      (V_pp = {activeMeasurement.measuredVppV.toFixed(2)} V)
                    </div>
                  </div>
                ) : (
                  <span className="text-slate-400">
                    Adjust Time/div and Volts/div until 1–3 unclipped cycles fit cleanly, then click &quot;Read Screen Divisions&quot; to measure N_h and N_v.
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleReadDivisions}
                aria-disabled={!scopeState.isReadableOnScreen}
                data-testid="ei-read-divisions"
                className={`sm:shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  scopeState.isReadableOnScreen
                    ? activeMeasurement
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      : 'border-sky-400 bg-sky-500 text-slate-950 hover:bg-sky-400'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                }`}
              >
                <Crosshair className="w-4 h-4" aria-hidden="true" />
                {activeMeasurement
                  ? 'Re-read Screen Divisions'
                  : 'Read Screen Divisions (N_h, N_v)'}
              </button>
            </div>
          </div>

          {/* 3. DC Power Supply & Digital Multimeter (DMM) Safety Bench */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-100">
                  3. DC Power Supply &amp; Digital Multimeter Safety Check
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDcSupplyOn((prev) => !prev)}
                aria-pressed={dcSupplyOn}
                data-testid="ei-toggle-dc"
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  dcSupplyOn
                    ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-slate-800/70 text-slate-300'
                }`}
              >
                <Power className="w-3.5 h-3.5" aria-hidden="true" />
                {dcSupplyOn ? `DC Supply: ON (${dcVoltageV.toFixed(1)} V)` : 'DC Supply: OFF'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <label htmlFor="ei-dc-slider">DC Power Supply Output ({DC_MIN_V}–{DC_MAX_V} V)</label>
                  <span className="font-mono text-sky-300 tabular-nums">
                    {(dcSupplyOn ? dcVoltageV : 0).toFixed(1)} V DC
                  </span>
                </div>
                <input
                  id="ei-dc-slider"
                  data-testid="ei-dc-slider"
                  type="range"
                  min={DC_MIN_V}
                  max={DC_MAX_V}
                  step={0.5}
                  value={dcVoltageV}
                  onChange={(e) =>
                    setDcVoltageV(roundTo(clamp(parseFloat(e.target.value), DC_MIN_V, DC_MAX_V), 1))
                  }
                  className="lab-slider w-full cursor-pointer"
                />
              </div>

              <div className="rounded-md border border-slate-800 bg-[#111827] px-3 py-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] text-slate-400">{dmmEval.rangeLabel}</div>
                  <div className="text-xs text-slate-300 mt-0.5">{dmmEval.connectionHint}</div>
                </div>
                <div
                  data-testid="ei-dmm-readout"
                  className={`text-base font-mono font-bold tabular-nums shrink-0 ${
                    dmmEval.safe ? 'text-emerald-300' : 'text-rose-400'
                  }`}
                >
                  {dmmEval.displayValue} {dmmEval.unit}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DMM_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDmmMode(m.id)}
                  aria-pressed={dmmMode === m.id}
                  data-testid={`ei-dmm-mode-${m.id}`}
                  className={`min-h-[34px] px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    dmmMode === m.id
                      ? m.danger
                        ? 'border-rose-500 bg-rose-500/20 text-rose-200 font-semibold'
                        : 'border-emerald-400 bg-emerald-500/15 text-emerald-200 font-semibold'
                      : m.danger
                      ? 'border-rose-500/35 bg-[#111827] text-rose-300/90 hover:border-rose-400'
                      : 'border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {dmmEval.safetyAlert && (
              <div
                role="alert"
                data-testid="ei-safety-alert"
                className="flex items-start gap-2.5 rounded-lg border border-rose-500/60 bg-rose-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-rose-200 leading-relaxed"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{dmmEval.safetyAlert}</span>
              </div>
            )}
          </div>

          {/* Add Reading Action Row — never a silent dead button! */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="ei-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                liveValidation.allowed
                  ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {ELECTRONICS_INSTRUMENTATION_TEXTS.addReadingButton}
            </button>

            {!liveValidation.allowed &&
              liveValidation.warning &&
              !/duplicate|already recorded/i.test(liveValidation.warning) && (
                <span
                  data-testid="ei-add-disabled-reason"
                  className="text-xs text-amber-300/90 leading-snug"
                >
                  {liveValidation.warning}
                </span>
              )}
          </div>

          {/* Explicit Click Alert */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="ei-warning"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {ELECTRONICS_INSTRUMENTATION_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              Distinct frequencies: {summary.distinctCount}/{MIN_SETTINGS_FOR_RESULT} min
            </span>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse"
              data-testid="ei-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1526] text-[11px] sm:text-xs font-mono tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Wave</th>
                  <th className="py-2.5 px-3">Set f (Hz)</th>
                  <th className="py-2.5 px-3">Time/div (ms)</th>
                  <th className="py-2.5 px-3">N_h (div)</th>
                  <th className="py-2.5 px-3">Period T (ms)</th>
                  <th className="py-2.5 px-3">Meas f (Hz)</th>
                  <th className="py-2.5 px-3">V/div (V)</th>
                  <th className="py-2.5 px-3">N_v (div)</th>
                  <th className="py-2.5 px-3">Peak V_p (V)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-xs sm:text-sm tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={11}
                      className="py-7 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No oscilloscope readings recorded yet. Choose a frequency and amplitude, adjust Time/div and Volts/div cleanly, click &quot;Read Screen Divisions (N_h, N_v)&quot;, and click &quot;Add Reading&quot; for at least {MIN_SETTINGS_FOR_RESULT} distinct frequencies.
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-3 font-sans text-slate-200">
                        {WAVEFORM_LABELS[r.waveform].replace(' Wave', '')}
                      </td>
                      <td className="py-2.5 px-3 text-amber-300">
                        {r.setFrequencyHz.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {r.timePerDivMs.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.horizontalDivs.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.measuredPeriodMs.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-300">
                        {r.measuredFrequencyHz.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {r.voltsPerDiv.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.verticalPeakDivs.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300 font-semibold">
                        {r.measuredPeakVoltageV.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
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
        </div>

        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graph — Measured Frequency f_meas vs Set Frequency f_set */}
      <ElectronicsGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={ELECTRONICS_INSTRUMENTATION_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 3 distinct frequencies */}
      <ResultSection
        readingsCount={summary.distinctCount}
        minReadings={MIN_SETTINGS_FOR_RESULT}
        locked={!resultUnlocked}
        requirementLabel="distinct frequency settings"
        items={[
          {
            label: 'Calibration Slope (f_meas / f_set)',
            value:
              resultUnlocked && summary.calibrationSlope !== null
                ? `${summary.calibrationSlope.toFixed(4)}`
                : '—',
            subValue: resultUnlocked
              ? `(Ideal = 1.0000 · R² = ${(summary.rSquared ?? 1).toFixed(4)})`
              : undefined,
            tone: 'amber',
            testId: 'ei-result-slope',
          },
          {
            label: 'Mean Frequency Error (f = 1/T)',
            value:
              resultUnlocked && summary.meanFreqErrorPercent !== null
                ? `${summary.meanFreqErrorPercent.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.meanVoltageErrorPercent !== null
                ? `(Mean Peak Voltage Error = ${summary.meanVoltageErrorPercent.toFixed(2)}%)`
                : undefined,
            tone: 'emerald',
            testId: 'ei-result-error',
          },
          {
            label: 'Distinct Frequency Settings',
            value: `${summary.distinctCount}/${MIN_SETTINGS_FOR_RESULT}`,
            tone: 'slate',
            testId: 'ei-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.calibrationSlope !== null &&
          summary.meanFreqErrorPercent !== null &&
          summary.meanVoltageErrorPercent !== null ? (
            <p>
              <strong>Verification Summary:</strong> Across {summary.distinctCount} distinct function generator frequency settings, measuring period T = N_h × (Time/div) and peak voltage V_p = N_v × (Volts/div) on the 10 × 8 oscilloscope graticule confirms f = 1/T with linear calibration slope {summary.calibrationSlope.toFixed(4)} (ideal 1.0000), mean frequency error {summary.meanFreqErrorPercent.toFixed(2)}%, and mean peak voltage error {summary.meanVoltageErrorPercent.toFixed(2)}%.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={ELECTRONICS_INSTRUMENTATION_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={ELECTRONICS_INSTRUMENTATION_TEXTS.vivaHeading}
        questions={ELECTRONICS_INSTRUMENTATION_VIVA}
      />
    </ExperimentShell>
  );
};
