import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { PrismRefractiveSvg } from '../components/PrismRefractiveSvg';
import { PrismRefractiveGraphSection } from '../components/PrismRefractiveGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  DeviationReading,
  MIN_PRISM_DEVIATION_READINGS,
  PRISM_GLASS_NAME,
  PRISM_INCIDENCE_PRESETS_DEG,
  PRISM_REFLECTION_OFFSETS,
  PRISM_TRUE_ANGLE_DEG,
  PrismAngleTrial,
  PrismLabStep,
  SPECTRAL_LINES,
  SpectralLineId,
  computeCauchyMu,
  computeMinDevIncidenceDeg,
  computeMinimumDeviationDeg,
  computePrismDeviation,
  computePrismRefractiveSummary,
  evaluateReflectionMethod,
  getSpectralLine,
  sampleDeviationCurve,
  validateDeviationReading,
  validatePrismAngleTrial,
} from '../utils/prismOptics';
import { PRISM_REFRACTIVE_REPORT, PRISM_REFRACTIVE_TEXTS, PRISM_REFRACTIVE_VIVA } from '../data/content/prism-refractive';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'refractive-index-prism';

interface RefractiveIndexPrismPageProps {
  onBackHome: () => void;
}

type StoredPrismSettings = {
  step: PrismLabStep;
  sourceId: SpectralLineId;
  incidenceDeg: number;
  offsetDeg: number;
};

const DEFAULT_SETTINGS: StoredPrismSettings = {
  step: 'prism-angle',
  sourceId: 'yellow',
  incidenceDeg: 46,
  offsetDeg: 0,
};

const SELECTABLE_SOURCES: SpectralLineId[] = ['yellow', 'green', 'red', 'violet'];

export const RefractiveIndexPrismPage: React.FC<RefractiveIndexPrismPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () => loadInitialSettings<StoredPrismSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Spectral lamp starts OFF
  const [lampOn, setLampOn] = useState(false);
  const [step, setStep] = useState<PrismLabStep>(initialSettings.step);
  const [sourceId, setSourceId] = useState<SpectralLineId>(initialSettings.sourceId);
  const [incidenceDeg, setIncidenceDeg] = useState<number>(initialSettings.incidenceDeg);
  const [offsetDeg, setOffsetDeg] = useState<number>(initialSettings.offsetDeg);
  const [alignedLeft, setAlignedLeft] = useState(false);
  const [alignedRight, setAlignedRight] = useState(false);

  const [angleTrials, setAngleTrials, clearAngleTrials] = useExperimentReadings<PrismAngleTrial>(
    EXPERIMENT_ID,
    { subKey: 'angle-trials' }
  );
  const [deviationReadings, setDeviationReadings, clearDeviationReadings] =
    useExperimentReadings<DeviationReading>(EXPERIMENT_ID);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  usePersistExperimentSettings<StoredPrismSettings>(EXPERIMENT_ID, {
    step,
    sourceId,
    incidenceDeg,
    offsetDeg,
  });

  useEffect(() => {
    setAlignedLeft(false);
    setAlignedRight(false);
  }, [offsetDeg]);

  useEffect(() => {
    setStatusMessage(null);
  }, [lampOn, step, sourceId, incidenceDeg, offsetDeg]);

  const source = useMemo(() => getSpectralLine(sourceId), [sourceId]);
  const trueMu = useMemo(() => computeCauchyMu(source.wavelengthNm), [source.wavelengthNm]);
  const trueDm = useMemo(() => computeMinimumDeviationDeg(trueMu), [trueMu]);
  const trueIm = useMemo(() => computeMinDevIncidenceDeg(trueMu), [trueMu]);

  const reflectionReadout = useMemo(() => evaluateReflectionMethod(offsetDeg), [offsetDeg]);
  const rayReadout = useMemo(
    () => computePrismDeviation(incidenceDeg, trueMu, PRISM_TRUE_ANGLE_DEG),
    [incidenceDeg, trueMu]
  );
  const isNearMinDev = Math.abs(incidenceDeg - trueIm) <= 1.2;

  const angleValidation = useMemo(
    () =>
      validatePrismAngleTrial({
        lampOn,
        alignedLeft,
        alignedRight,
        offsetDeg,
        existingTrials: angleTrials,
      }),
    [lampOn, alignedLeft, alignedRight, offsetDeg, angleTrials]
  );

  const devValidation = useMemo(
    () =>
      validateDeviationReading({
        lampOn,
        sourceId,
        incidenceDeg,
        validRay: rayReadout.valid,
        existingReadings: deviationReadings,
      }),
    [lampOn, sourceId, incidenceDeg, rayReadout.valid, deviationReadings]
  );

  const activeValidation = step === 'prism-angle' ? angleValidation : devValidation;
  const summary = useMemo(
    () => computePrismRefractiveSummary(angleTrials, deviationReadings, sourceId),
    [angleTrials, deviationReadings, sourceId]
  );
  const unlocked = summary.unlocked;

  const handleRecordActive = () => {
    if (step === 'prism-angle') {
      if (!angleValidation.allowed) {
        setStatusMessage(angleValidation.reason ?? 'Cannot record prism angle A.');
        return;
      }
      const nextId = getNextReadingSeq(angleTrials.map((t) => ({ index: t.id })));
      const next: PrismAngleTrial = {
        id: nextId,
        trialOffsetDeg: offsetDeg,
        ...reflectionReadout,
      };
      setAngleTrials((prev) => [...prev, next]);
      setStatusMessage(
        `Step 1 Recorded: T₁ = ${next.leftFaceDeg.toFixed(1)}°, T₂ = ${next.rightFaceDeg.toFixed(1)}° ⇒ 2A = ${next.angle2ADeg.toFixed(1)}° ⇒ A = ${next.measuredADeg.toFixed(2)}°. Now proceed to Step 2.`
      );
      return;
    }

    if (!devValidation.allowed) {
      setStatusMessage(devValidation.reason ?? 'Cannot record deviation reading.');
      return;
    }
    const nextId = getNextReadingSeq(deviationReadings.map((r) => ({ index: r.id })));
    const next: DeviationReading = {
      id: nextId,
      sourceId,
      sourceLabel: source.sourceName,
      wavelengthNm: source.wavelengthNm,
      incidenceDeg: Number(incidenceDeg.toFixed(1)),
      emergenceDeg: rayReadout.emergenceDeg,
      deviationDeg: rayReadout.deviationDeg,
    };
    setDeviationReadings((prev) => [...prev, next]);
    setStatusMessage(
      `Step 2 Recorded (${source.labelShort}): i = ${next.incidenceDeg.toFixed(1)}°, e = ${next.emergenceDeg.toFixed(2)}°, δ = ${next.deviationDeg.toFixed(2)}°.`
    );
  };

  const handleClearAll = () => {
    clearAngleTrials();
    clearDeviationReadings();
    setStatusMessage('Cleared all prism angle and deviation readings.');
  };

  const handleResetBench = () => {
    setLampOn(false);
    setStep('prism-angle');
    setSourceId('yellow');
    setIncidenceDeg(46);
    setOffsetDeg(0);
    setAlignedLeft(false);
    setAlignedRight(false);
    setStatusMessage('Spectrometer bench reset (spectral lamp OFF).');
  };

  const calculationSteps = useMemo(() => {
    if (!unlocked || summary.meanPrismAngleDeg === null || summary.minDeviationDeg === null || summary.measuredMu === null) {
      return [];
    }
    const halfSum = (summary.meanPrismAngleDeg + summary.minDeviationDeg) / 2;
    const halfA = summary.meanPrismAngleDeg / 2;
    const sinNum = Math.sin((halfSum * Math.PI) / 180);
    const sinDen = Math.sin((halfA * Math.PI) / 180);
    return [
      {
        title: 'Step 1 — Mean Prism Angle A from Reflection Method',
        expression: `A = |T₂ − T₁| / 2 averaged over ${summary.angleTrialsCount} reflection trial(s)`,
        result: `A = ${summary.meanPrismAngleDeg.toFixed(2)}°`,
      },
      {
        title: `Step 2 — Minimum Deviation D_m from δ vs i Curve (${source.labelShort})`,
        expression: `Turning-point vertex from ${summary.distinctIncidenceCount} incidence angles (at i_m ≈ ${summary.minDevIncidenceDeg?.toFixed(1)}°)`,
        result: `D_m = ${summary.minDeviationDeg.toFixed(2)}°`,
      },
      {
        title: 'Step 3 — Evaluate Numerator & Denominator of Prism Formula',
        expression: `sin[(A + D_m)/2] = sin(${halfSum.toFixed(2)}°) = ${sinNum.toFixed(4)}  |  sin(A/2) = sin(${halfA.toFixed(2)}°) = ${sinDen.toFixed(4)}`,
        result: `Ratio = ${sinNum.toFixed(4)} / ${sinDen.toFixed(4)}`,
      },
      {
        title: 'Step 4 — Refractive Index μ and Percentage Error',
        expression: `μ = sin[(A + D_m)/2] / sin(A/2) vs Standard μ = ${summary.standardMu.toFixed(4)}`,
        result: `μ = ${summary.measuredMu.toFixed(4)} (Error = ${summary.percentErrorMu?.toFixed(2)}%)`,
      },
    ];
  }, [source.labelShort, summary, unlocked]);

  const calculationSummary = useMemo(() => {
    if (!unlocked || summary.meanPrismAngleDeg === null || summary.minDeviationDeg === null || summary.measuredMu === null) {
      return [];
    }
    return [
      `Prism Material: ${PRISM_GLASS_NAME} · Light Source: ${source.sourceName} (${source.wavelengthNm} nm)`,
      `Measured Prism Angle A = ${summary.meanPrismAngleDeg.toFixed(2)}° · Minimum Deviation D_m = ${summary.minDeviationDeg.toFixed(2)}°`,
      `Refractive Index μ = ${summary.measuredMu.toFixed(4)} (Standard = ${summary.standardMu.toFixed(4)} · Error = ${summary.percentErrorMu?.toFixed(2)}%)`,
    ];
  }, [source, summary, unlocked]);

  const reportGraph = useMemo(() => {
    const forSource = deviationReadings
      .filter((r) => r.sourceId === sourceId)
      .sort((a, b) => a.incidenceDeg - b.incidenceDeg);
    const xAxis = buildAlignedAxis(40, 75, 5);
    const yAxis = buildAlignedAxis(
      Math.min(48, ...forSource.map((r) => r.deviationDeg)),
      Math.max(60, ...forSource.map((r) => r.deviationDeg)),
      5
    );
    const series: PrintGraphSeries[] = [];
    if (unlocked && summary.measuredMu && summary.meanPrismAngleDeg) {
      const sampled = sampleDeviationCurve(summary.measuredMu, summary.meanPrismAngleDeg, xAxis.min, xAxis.max, 56);
      series.push({
        name: `Deviation Curve (${source.labelShort})`,
        kind: 'line',
        points: sampled.map((p) => ({ x: p.i, y: p.delta })),
        color: '#059669',
      });
    }
    if (forSource.length > 0) {
      series.push({
        name: 'Measured δ(i)',
        kind: 'scatter',
        points: forSource.map((r) => ({ x: r.incidenceDeg, y: r.deviationDeg })),
        color: '#2563eb',
      });
    }
    return {
      title: `Prism Deviation Curve: δ vs i (${source.sourceName})`,
      xLabel: 'Angle of Incidence i (°)',
      yLabel: 'Angle of Deviation δ (°)',
      xDomain: [xAxis.min, xAxis.max] as [number, number],
      yDomain: [yAxis.min, yAxis.max] as [number, number],
      emptyNote: `Record Prism Angle A and at least ${MIN_PRISM_DEVIATION_READINGS} distinct incidence angles to plot the δ vs i curve.`,
      series,
    };
  }, [deviationReadings, source, sourceId, summary, unlocked]);

  const reportRows = useMemo(
    () => [
      ...angleTrials.map((t, i) => [
        `A-${i + 1}`,
        'Step 1: Angle A (Reflection)',
        `T₁=${t.leftFaceDeg.toFixed(1)}°, T₂=${t.rightFaceDeg.toFixed(1)}°`,
        `2A=${t.angle2ADeg.toFixed(1)}°`,
        `A=${t.measuredADeg.toFixed(2)}°`,
      ]),
      ...deviationReadings.map((r, i) => [
        `D-${i + 1}`,
        `Step 2: ${r.sourceLabel}`,
        `i=${r.incidenceDeg.toFixed(1)}°`,
        `e=${r.emergenceDeg.toFixed(2)}°`,
        `δ=${r.deviationDeg.toFixed(2)}°`,
      ]),
    ],
    [angleTrials, deviationReadings]
  );

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Measured Prism Angle (A)',
        value: summary.meanPrismAngleDeg !== null ? `${summary.meanPrismAngleDeg.toFixed(2)}°` : 'Pending Step 1',
      },
      {
        label: `Minimum Deviation D_m (${source.labelShort})`,
        value: unlocked && summary.minDeviationDeg !== null ? `${summary.minDeviationDeg.toFixed(2)}°` : 'Locked',
      },
      {
        label: `Refractive Index μ (${source.labelShort})`,
        value:
          unlocked && summary.measuredMu !== null
            ? `${summary.measuredMu.toFixed(4)} (Error ${summary.percentErrorMu?.toFixed(2)}%)`
            : 'Locked (need A + >= 3 angles)',
      },
    ],
    [source.labelShort, summary, unlocked]
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={PRISM_REFRACTIVE_TEXTS.title}
      subtitle={PRISM_REFRACTIVE_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={PRISM_REFRACTIVE_REPORT.formula}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300"
          data-testid="prism-objective"
        >
          <span className="font-semibold text-amber-400">Objective: </span>
          {PRISM_REFRACTIVE_REPORT.objective}
        </div>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={lampOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                {lampOn ? 'LAMP ON' : 'LAMP OFF'}
              </span>
              <span className="text-sky-300">
                {step === 'prism-angle' ? 'Step 1: Angle A' : `i ${incidenceDeg.toFixed(1)}° · δ ${rayReadout.deviationDeg.toFixed(1)}°`}
              </span>
              <span className="text-slate-400">
                A:{angleTrials.length} · D:{summary.distinctIncidenceCount}/{MIN_PRISM_DEVIATION_READINGS}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="prism-mobile-lamp"
                className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  lampOn
                    ? 'bg-emerald-950/70 text-emerald-200 border-emerald-500/50'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/50'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {lampOn ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={handleRecordActive}
                aria-disabled={!activeValidation.allowed}
                data-testid="prism-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  activeValidation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                {activeValidation.allowed
                  ? step === 'prism-angle'
                    ? 'Record Prism Angle A'
                    : 'Record Deviation δ'
                  : !lampOn
                  ? 'Switch Lamp ON First'
                  : 'Complete Step / No Dup'}
              </button>
            </div>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={showReport}
          onClose={() => setShowReport(false)}
          experimentId={EXPERIMENT_ID}
          title={PRISM_REFRACTIVE_TEXTS.title}
          subtitle={PRISM_REFRACTIVE_TEXTS.subtitle}
          tableHeading={PRISM_REFRACTIVE_TEXTS.tableHeading}
          content={PRISM_REFRACTIVE_REPORT}
          columns={['Obs #', 'Measurement Step', 'Primary Reading', 'Secondary Reading', 'Angle Result']}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Section 1: Labelled Apparatus */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            Labelled Prism Spectrometer Setup (Reflection Method for A &amp; Minimum Deviation D_m)
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            {PRISM_GLASS_NAME} · Active Source: {source.sourceName} ({source.wavelengthNm} nm)
          </p>
        </div>
        <PrismRefractiveSvg
          lampOn={lampOn}
          step={step}
          source={source}
          incidenceDeg={incidenceDeg}
          deviationDeg={lampOn ? rayReadout.deviationDeg : 0}
          isNearMinDev={isNearMinDev}
          alignedLeft={alignedLeft}
          alignedRight={alignedRight}
          measuredADeg={reflectionReadout.measuredADeg}
          recordedADeg={summary.meanPrismAngleDeg}
        />
      </section>

      {/* Section 2: Interactive Simulation */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive Prism Spectrometer Workbench</h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Bench
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Controls */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* 1. Spectral Lamp Power + Light Source Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <p className="text-xs font-mono text-slate-400">1. SPECTRAL LAMP POWER</p>
                <p className="text-sm font-semibold text-white">
                  {lampOn ? `${source.sourceName} ON` : 'Lamp OFF — Circuit Starts Unpowered'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="prism-lamp-toggle"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  lampOn
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/60 hover:bg-rose-900/70'
                }`}
              >
                <Power className="w-4 h-4" />
                {lampOn ? 'Lamp: ON' : 'Switch Lamp ON'}
              </button>
            </div>

            {/* 2. Light Source Selector */}
            <div className="space-y-1.5 pb-3 border-b border-slate-800">
              <span className="text-xs font-mono text-slate-400">2. SELECT MONOCHROMATIC LIGHT SOURCE</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SELECTABLE_SOURCES.map((id) => {
                  const s = SPECTRAL_LINES.find((item) => item.id === id)!;
                  const active = sourceId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSourceId(id)}
                      data-testid={`prism-source-${id}`}
                      className={`min-h-[40px] px-2.5 rounded-lg text-xs font-mono border transition-colors flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-slate-800 border-amber-400 text-white font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.hexColor }}
                      />
                      {s.labelShort}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Two Separate Experimental Steps */}
            <div className="space-y-2 pb-3 border-b border-slate-800">
              <span className="text-xs font-mono text-slate-400">3. CHOOSE MEASUREMENT STEP</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStep('prism-angle')}
                  data-testid="prism-step-angle"
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors text-left ${
                    step === 'prism-angle'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div>Step 1: Prism Angle A (Reflection)</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Recorded: {angleTrials.length} trial{angleTrials.length === 1 ? '' : 's'}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('min-deviation')}
                  data-testid="prism-step-deviation"
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors text-left ${
                    step === 'min-deviation'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div>Step 2: Minimum Deviation D_m</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Recorded ({source.labelShort}): {summary.distinctIncidenceCount}/{MIN_PRISM_DEVIATION_READINGS}
                  </div>
                </button>
              </div>
            </div>

            {/* 4. Step-Specific Controls */}
            {step === 'prism-angle' ? (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-mono text-slate-400">
                    4A. PRISM TABLE BASE POSITION (FOR INDEPENDENT TRIALS)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PRISM_REFLECTION_OFFSETS.map((off) => (
                      <button
                        key={off}
                        type="button"
                        onClick={() => setOffsetDeg(off)}
                        data-testid={`prism-offset-${off}`}
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-mono border transition-colors ${
                          offsetDeg === off
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        Table +{off}°
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={!lampOn}
                    onClick={() => setAlignedLeft(true)}
                    data-testid="prism-align-left"
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center justify-center gap-2 ${
                      alignedLeft
                        ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200'
                        : lampOn
                        ? 'bg-slate-900 border-sky-500/50 text-sky-200 hover:bg-slate-800'
                        : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    {alignedLeft
                      ? `Face 1 Aligned: T₁ = ${reflectionReadout.leftFaceDeg.toFixed(1)}° ✓`
                      : 'Align Telescope to Left Face (T₁)'}
                  </button>
                  <button
                    type="button"
                    disabled={!lampOn}
                    onClick={() => setAlignedRight(true)}
                    data-testid="prism-align-right"
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center justify-center gap-2 ${
                      alignedRight
                        ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200'
                        : lampOn
                        ? 'bg-slate-900 border-sky-500/50 text-sky-200 hover:bg-slate-800'
                        : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    {alignedRight
                      ? `Face 2 Aligned: T₂ = ${reflectionReadout.rightFaceDeg.toFixed(1)}° ✓`
                      : 'Align Telescope to Right Face (T₂)'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="prism-inc-slider" className="text-xs font-mono text-slate-400">
                    4B. ROTATE PRISM TABLE — INCIDENCE ANGLE i (42° – 74°)
                  </label>
                  <span className="text-sm font-mono font-bold text-amber-300" data-testid="prism-inc-display">
                    i = {incidenceDeg.toFixed(1)}°
                  </span>
                </div>
                <input
                  id="prism-inc-slider"
                  type="range"
                  min={42}
                  max={74}
                  step={0.5}
                  value={incidenceDeg}
                  onChange={(e) => setIncidenceDeg(Number(e.target.value))}
                  data-testid="prism-inc-slider"
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="flex flex-wrap gap-1.5">
                  {PRISM_INCIDENCE_PRESETS_DEG.map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setIncidenceDeg(deg)}
                      data-testid={`prism-inc-preset-${deg}`}
                      className={`min-h-[34px] px-2.5 rounded-md text-xs font-mono border transition-colors ${
                        Math.abs(incidenceDeg - deg) < 0.25
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Readouts & Record */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">LIVE SPECTROMETER READINGS</span>
                <span className="text-xs font-mono text-emerald-300">
                  {step === 'prism-angle'
                    ? 'Reflection Mode'
                    : isNearMinDev && lampOn
                    ? 'Near Minimum Deviation!'
                    : 'Refraction Mode'}
                </span>
              </div>

              {step === 'prism-angle' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                    <div className="text-[11px] font-mono text-slate-400">Left Reflection T₁</div>
                    <div className="text-lg font-mono font-bold text-sky-300" data-testid="prism-readout-t1">
                      {lampOn && alignedLeft ? `${reflectionReadout.leftFaceDeg.toFixed(1)}°` : '—'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                    <div className="text-[11px] font-mono text-slate-400">Right Reflection T₂</div>
                    <div className="text-lg font-mono font-bold text-sky-300" data-testid="prism-readout-t2">
                      {lampOn && alignedRight ? `${reflectionReadout.rightFaceDeg.toFixed(1)}°` : '—'}
                    </div>
                  </div>
                  <div className="col-span-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-mono text-slate-400">Prism Angle A = |T₂ − T₁| / 2</div>
                      <div className="text-lg font-mono font-bold text-emerald-300" data-testid="prism-readout-a">
                        {lampOn && alignedLeft && alignedRight ? `${reflectionReadout.measuredADeg.toFixed(2)}°` : 'Align T₁ & T₂'}
                      </div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {lampOn && alignedLeft && alignedRight
                        ? `2A = ${reflectionReadout.angle2ADeg.toFixed(1)}°`
                        : '2A = —'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                    <div className="text-[11px] font-mono text-slate-400">Incidence Angle i</div>
                    <div className="text-lg font-mono font-bold text-sky-300" data-testid="prism-readout-i">
                      {lampOn ? `${incidenceDeg.toFixed(1)}°` : '0.0°'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                    <div className="text-[11px] font-mono text-slate-400">Emergence Angle e</div>
                    <div className="text-lg font-mono font-bold text-slate-200">
                      {lampOn ? `${rayReadout.emergenceDeg.toFixed(2)}°` : '0.00°'}
                    </div>
                  </div>
                  <div className="col-span-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-mono text-slate-400">Deviation Angle δ = i + e − A</div>
                      <div className="text-lg font-mono font-bold text-amber-300" data-testid="prism-readout-delta">
                        {lampOn ? `${rayReadout.deviationDeg.toFixed(2)}°` : '0.00°'}
                      </div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {lampOn ? 'Sweep i to locate turning point D_m' : 'Switch lamp ON'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleRecordActive}
                aria-disabled={!activeValidation.allowed}
                data-testid="prism-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  activeValidation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {step === 'prism-angle'
                  ? `Record Prism Angle A (${angleTrials.length} logged)`
                  : `Record Deviation Reading (${summary.distinctIncidenceCount}/${MIN_PRISM_DEVIATION_READINGS})`}
              </button>

              {!activeValidation.allowed &&
                activeValidation.reason &&
                !/duplicate|already recorded/i.test(activeValidation.reason) && (
                  <p
                    data-testid="prism-disabled-reason"
                    className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {activeValidation.reason}
                  </p>
                )}

              {statusMessage && (
                <p
                  data-testid="prism-status-message"
                  role="status"
                  className="text-xs text-sky-200 bg-sky-950/40 border border-sky-500/30 rounded-lg px-3 py-2"
                >
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Observation Data Tables (Step 1: Angle A &amp; Step 2: Deviation δ)</h2>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            <ConfirmClearButton
              count={angleTrials.length + deviationReadings.length}
              onConfirmClear={handleClearAll}
              label="Clear All"
            />
          </div>
        </div>

        {/* Table 1: Prism Angle A */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <div className="px-4 py-2 bg-slate-900/70 border-b border-slate-800 text-xs font-mono font-semibold text-sky-300">
            Part A — Prism Angle A by Reflection Method ({angleTrials.length} trial{angleTrials.length === 1 ? '' : 's'})
          </div>
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/50 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 px-3">#</th>
                <th className="py-2 px-3">Table Offset</th>
                <th className="py-2 px-3">Left Face T₁ (°)</th>
                <th className="py-2 px-3">Right Face T₂ (°)</th>
                <th className="py-2 px-3">2A = |T₂ − T₁|</th>
                <th className="py-2 px-3">Prism Angle A (°)</th>
                <th className="py-2 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody data-testid="prism-angle-tbody" className="divide-y divide-slate-800/80">
              {angleTrials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-4 px-4 text-center text-slate-500">
                    No prism angle trials yet. Complete Step 1 above to record A.
                  </td>
                </tr>
              ) : (
                angleTrials.map((t, idx) => (
                  <tr key={t.id} className="text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3">+{t.trialOffsetDeg}°</td>
                    <td className="py-2 px-3">{t.leftFaceDeg.toFixed(1)}°</td>
                    <td className="py-2 px-3">{t.rightFaceDeg.toFixed(1)}°</td>
                    <td className="py-2 px-3 text-amber-300">{t.angle2ADeg.toFixed(1)}°</td>
                    <td className="py-2 px-3 text-emerald-300 font-semibold">{t.measuredADeg.toFixed(2)}°</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setAngleTrials((prev) => prev.filter((item) => item.id !== t.id))}
                        aria-label={`Delete prism angle trial ${idx + 1}`}
                        className="p-1.5 rounded hover:bg-rose-950/60 text-slate-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table 2: Minimum Deviation Readings */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <div className="px-4 py-2 bg-slate-900/70 border-b border-slate-800 text-xs font-mono font-semibold text-emerald-300">
            Part B — Angle of Deviation δ vs Angle of Incidence i ({deviationReadings.length} readings · {summary.distinctIncidenceCount}/{MIN_PRISM_DEVIATION_READINGS} for {source.labelShort})
          </div>
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/50 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 px-3">#</th>
                <th className="py-2 px-3">Light Source</th>
                <th className="py-2 px-3">Incidence i (°)</th>
                <th className="py-2 px-3">Emergence e (°)</th>
                <th className="py-2 px-3">Deviation δ (°)</th>
                <th className="py-2 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody data-testid="prism-dev-tbody" className="divide-y divide-slate-800/80">
              {deviationReadings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-5 px-4 text-center text-slate-500">
                    No deviation readings yet. Switch to Step 2 and record at least {MIN_PRISM_DEVIATION_READINGS} distinct incidence angles.
                  </td>
                </tr>
              ) : (
                deviationReadings.map((r, idx) => (
                  <tr key={r.id} className="text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-sky-300">{r.sourceLabel}</td>
                    <td className="py-2 px-3">{r.incidenceDeg.toFixed(1)}°</td>
                    <td className="py-2 px-3">{r.emergenceDeg.toFixed(2)}°</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">{r.deviationDeg.toFixed(2)}°</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setDeviationReadings((prev) => prev.filter((item) => item.id !== r.id))
                        }
                        aria-label={`Delete deviation reading ${idx + 1}`}
                        className="p-1.5 rounded hover:bg-rose-950/60 text-slate-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Live Graph */}
      <PrismRefractiveGraphSection
        readings={deviationReadings}
        source={source}
        summary={summary}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula="A = |T₂ − T₁| / 2  |  μ = sin[(A + D_m) / 2] / sin(A / 2)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={`Measure Prism Angle A in Step 1 and record at least ${MIN_PRISM_DEVIATION_READINGS} distinct incidence angles in Step 2 to unlock step-by-step calculations.`}
      />

      {/* Section 6: Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.angleTrialsCount + summary.distinctIncidenceCount}
        minReadings={1 + MIN_PRISM_DEVIATION_READINGS}
        locked={!unlocked}
        lockReason={
          summary.angleTrialsCount === 0
            ? `Complete Step 1 (measure Prism Angle A) in addition to Step 2 deviation readings (current: Angle A 0/1 · Deviation ${summary.distinctIncidenceCount}/${MIN_PRISM_DEVIATION_READINGS}).`
            : `Record at least ${MIN_PRISM_DEVIATION_READINGS} distinct incidence angles in Step 2 (current: Angle A ${summary.angleTrialsCount}/1 · Deviation ${summary.distinctIncidenceCount}/${MIN_PRISM_DEVIATION_READINGS}).`
        }
        requirementLabel="required measurements (1 Prism Angle A in Step 1 + 3 distinct incidence angles in Step 2)"
        items={[
          {
            label: `Refractive Index μ (${source.labelShort})`,
            value: unlocked && summary.measuredMu !== null ? summary.measuredMu.toFixed(4) : '—',
            subValue:
              unlocked && summary.percentErrorMu !== null
                ? `Ref μ_ref = ${summary.standardMu.toFixed(4)} · |μ − μ_ref|/μ_ref = ${summary.percentErrorMu.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'prism-result-mu',
          },
          {
            label: 'Minimum Deviation (D_m)',
            value:
              unlocked && summary.minDeviationDeg !== null
                ? `${summary.minDeviationDeg.toFixed(2)}°`
                : '—',
            subValue:
              unlocked && summary.minDevIncidenceDeg !== null
                ? `Occurs at i_m = (A + D_m)/2 = ${summary.minDevIncidenceDeg.toFixed(2)}°`
                : undefined,
            tone: 'amber',
            testId: 'prism-result-dm',
          },
          {
            label: 'Measured Prism Angle (A)',
            value:
              summary.meanPrismAngleDeg !== null
                ? `${summary.meanPrismAngleDeg.toFixed(2)}°`
                : '0/1 logged',
            subValue:
              summary.angleTrialsCount > 0
                ? `${summary.angleTrialsCount} A trial(s) · ${summary.distinctIncidenceCount}/${MIN_PRISM_DEVIATION_READINGS} dev angles`
                : `Step 1 pending · ${summary.distinctIncidenceCount}/${MIN_PRISM_DEVIATION_READINGS} dev angles`,
            tone: 'slate',
            testId: 'prism-result-a',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          unlocked && summary.measuredMu !== null ? (
            <p>
              <strong>Result Summary:</strong> From the reflection method (Step 1), the prism angle is{' '}
              <strong>A = {summary.meanPrismAngleDeg?.toFixed(2)}°</strong>. From the Snell&apos;s-law δ vs i curve for {source.sourceName} (Step 2), minimum deviation is{' '}
              <strong>D_m = {summary.minDeviationDeg?.toFixed(2)}°</strong> at symmetric incidence <strong>i_m = (A + D_m)/2 = {summary.minDevIncidenceDeg?.toFixed(2)}°</strong>, yielding refractive index{' '}
              <strong>μ = {summary.measuredMu.toFixed(4)}</strong> for {PRISM_GLASS_NAME} (percentage error |μ − μ_ref| / μ_ref × 100% = {summary.percentErrorMu?.toFixed(2)}% vs standard reference μ_ref = {summary.standardMu.toFixed(4)}).
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={PRISM_REFRACTIVE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions */}
      <GenericVivaSection
        heading={PRISM_REFRACTIVE_TEXTS.vivaHeading}
        questions={PRISM_REFRACTIVE_VIVA}
      />
    </ExperimentShell>
  );
};
