import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Power,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { ThinFilmInterferenceSvg } from '../components/ThinFilmInterferenceSvg';
import { ThinFilmInterferenceGraph } from '../components/ThinFilmInterferenceGraph';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { STANDING_TEXTS } from '../data/sharedTexts';
import {
  TF_MAX_NM,
  TF_MIN_EXTREMA,
  TF_MIN_NM,
  TF_MIN_SPAN_NM,
  THIN_FILM_SAMPLES,
  THIN_FILM_SAMPLE_LIST,
  analyzeThinFilmReadings,
  canUnlockThinFilmAnalysis,
  detectExtremumAtWavelength,
  getSampleFringeTargets,
  getTransmittancePercent,
  isDuplicateThinFilmReading,
  type ThinFilmReading,
  type ThinFilmSampleId,
} from '../utils/thinFilmInterference';
import {
  TF_PRECAUTIONS,
  TF_REPORT,
  TF_TEXTS,
  TF_VIVA,
} from '../data/content/thin-film-thickness-uv-vis';

const EXPERIMENT_ID = 'thin-film-thickness-uv-vis';

interface ThinFilmInterferencePageProps {
  onBackHome: () => void;
}

export const ThinFilmInterferencePage: React.FC<ThinFilmInterferencePageProps> = ({
  onBackHome,
}) => {
  const [readings, setReadings] = useExperimentReadings<ThinFilmReading>(EXPERIMENT_ID);

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{
        sampleId: ThinFilmSampleId;
        baselineZeroed: boolean;
      }>(EXPERIMENT_ID, {
        sampleId: readings[0]?.sampleId ?? 'zno',
        baselineZeroed: readings.length > 0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Spectrophotometer ALWAYS starts power OFF, including after reload
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [baselineZeroed, setBaselineZeroed] = useState<boolean>(
    initialSettings.baselineZeroed || readings.length > 0
  );
  const [sampleId, setSampleId] = useState<ThinFilmSampleId>(initialSettings.sampleId);
  const [wavelengthNm, setWavelengthNm] = useState<number>(850);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'warn' | 'ok'>('info');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { sampleId, baselineZeroed });

  // Determine the sample associated with existing readings (for setup freeze & restore)
  const recordedSampleId: ThinFilmSampleId =
    readings.length > 0 ? readings[0].sampleId : sampleId;
  const setupMismatch = readings.length > 0 && recordedSampleId !== sampleId;

  const activeSample = THIN_FILM_SAMPLES[sampleId];
  const recordedSample = THIN_FILM_SAMPLES[recordedSampleId];
  const clampedWavelength = Math.max(TF_MIN_NM, Math.min(TF_MAX_NM, wavelengthNm));

  const fringeTargets = useMemo(() => getSampleFringeTargets(sampleId), [sampleId]);

  const currentTransmittance = useMemo(
    () => getTransmittancePercent(sampleId, clampedWavelength),
    [sampleId, clampedWavelength]
  );

  const currentExtremum = useMemo(
    () => detectExtremumAtWavelength(sampleId, clampedWavelength),
    [sampleId, clampedWavelength]
  );

  const unlockGate = useMemo(
    () => canUnlockThinFilmAnalysis(readings, recordedSampleId),
    [readings, recordedSampleId]
  );

  const analysis = useMemo(
    () => analyzeThinFilmReadings(readings, recordedSampleId),
    [readings, recordedSampleId]
  );

  const sortedRecordedReadings = useMemo(
    () =>
      readings
        .filter((r) => r.sampleId === recordedSampleId)
        .slice()
        .sort((a, b) => b.wavelengthNm - a.wavelengthNm),
    [readings, recordedSampleId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusTone('info');
      setStatusMessage(
        next
          ? baselineZeroed
            ? 'UV-Visible spectrophotometer energized. Saved blank glass 100% T baseline is restored (you can re-zero anytime).'
            : 'UV-Visible spectrophotometer energized. Zero the baseline with the uncoated blank glass substrate before scanning the thin film.'
          : 'UV-Visible spectrophotometer powered OFF. Saved blank glass baseline calibration is retained.'
      );
      return next;
    });
  };

  const handleZeroBaseline = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('Turn Power ON before zeroing with the blank glass substrate.');
      return;
    }
    setBaselineZeroed(true);
    setStatusTone('ok');
    setStatusMessage(
      'Blank glass substrate baseline calibrated to 100% T across 400–900 nm. You can now scan and record thin film interference extrema.'
    );
  };

  const handleSelectSample = (nextSample: ThinFilmSampleId) => {
    setSampleId(nextSample);
    const firstTarget = getSampleFringeTargets(nextSample)[0];
    if (firstTarget) setWavelengthNm(firstTarget.wavelengthNm);
    setStatusMessage(null);
  };

  const handleRestoreSample = () => {
    setSampleId(recordedSampleId);
    setStatusTone('info');
    setStatusMessage(`Restored active sample to ${recordedSample.name}.`);
  };

  const handleRecordExtremum = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('Spectrophotometer is OFF. Turn Power ON and zero with blank glass first.');
      return;
    }
    if (!baselineZeroed) {
      setStatusTone('warn');
      setStatusMessage('Zero the 100% T baseline with the uncoated blank glass substrate first.');
      return;
    }
    if (setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Sample changed to ${activeSample.shortName} while recorded fringes belong to ${recordedSample.shortName}. Click "Restore" or clear the table first.`
      );
      return;
    }
    if (!currentExtremum.isExtremum || !currentExtremum.extremumType || currentExtremum.orderIndex === null) {
      setStatusTone('warn');
      setStatusMessage(
        'Current wavelength is on a mid-slope between fringes. Tune onto a transmittance maximum (peak) or minimum (trough) before recording.'
      );
      return;
    }
    if (isDuplicateThinFilmReading(readings, sampleId, clampedWavelength)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate fringe refused: an extremum near λ = ${clampedWavelength.toFixed(1)} nm is already recorded.`
      );
      return;
    }

    const newReading: ThinFilmReading = {
      id: `tf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sampleId,
      wavelengthNm: Number(clampedWavelength.toFixed(1)),
      transmittancePercent: currentTransmittance,
      extremumType: currentExtremum.extremumType,
      orderIndex: currentExtremum.orderIndex,
    };

    setReadings((prev) => [...prev, newReading]);
    setStatusTone('ok');
    setStatusMessage(
      `Recorded ${currentExtremum.extremumType === 'max' ? 'Transmittance Maximum' : 'Transmittance Minimum'} at λ = ${newReading.wavelengthNm.toFixed(1)} nm (%T = ${newReading.transmittancePercent.toFixed(1)}%).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusTone('info');
    setStatusMessage('Deleted fringe reading and updated analysis.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusTone('info');
    setStatusMessage('Cleared all recorded fringe readings.');
  };

  const lockMessage = unlockGate.reasons.join(' ');

  // Step-by-step calculation (STRICTLY empty until unlocked!)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!analysis) return [];
    const n = recordedSample.refractiveIndex;

    const steps: CalculationStep[] = [
      {
        title: 'Step 1 — Optical Interference Parameters',
        expression: `2 n d = m λ  (maxima),  d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)]  |  Sample: ${recordedSample.name}, n = ${n.toFixed(2)}, ${sortedRecordedReadings.length} extrema (${analysis.maximaCount} maxima, ${analysis.minimaCount} minima) spanning ${analysis.wavelengthSpanNm.toFixed(1)} nm`,
        result: `${analysis.pairs.length} consecutive same-type fringe pairs formed`,
      },
    ];

    analysis.pairs.forEach((pair) => {
      const denom = 2 * n * (pair.lambda1Nm - pair.lambda2Nm);
      const numer = pair.fringeCountM * pair.lambda1Nm * pair.lambda2Nm;
      steps.push({
        title: `Pair ${pair.pairIndex} (${pair.label1} & ${pair.label2}, m = ${pair.fringeCountM})`,
        expression: `d = (${pair.fringeCountM} × ${pair.lambda1Nm.toFixed(1)} × ${pair.lambda2Nm.toFixed(1)}) / [2 × ${n.toFixed(2)} × (${pair.lambda1Nm.toFixed(1)} − ${pair.lambda2Nm.toFixed(1)})] = ${numer.toFixed(0)} / ${denom.toFixed(2)}`,
        result: `d = ${pair.thicknessNm.toFixed(1)} nm = ${pair.thicknessUm.toFixed(3)} μm`,
      });
    });

    if (analysis.wideSpanPair) {
      const w = analysis.wideSpanPair;
      steps.push({
        title: `Wide-Span Cross-Check (${w.label1} to ${w.label2}, m = ${w.fringeCountM} cycles)`,
        expression: `d = (${w.fringeCountM} × ${w.lambda1Nm.toFixed(1)} × ${w.lambda2Nm.toFixed(1)}) / [2 × ${n.toFixed(2)} × (${w.lambda1Nm.toFixed(1)} − ${w.lambda2Nm.toFixed(1)})]`,
        result: `d = ${w.thicknessNm.toFixed(1)} nm (${w.thicknessUm.toFixed(3)} μm)`,
      });
    }

    const sumExpr = analysis.pairs.map((p) => p.thicknessNm.toFixed(1)).join(' + ');
    steps.push({
      title: 'Mean Film Thickness (nm and μm)',
      expression: `d̄ = (${sumExpr}) / ${analysis.pairs.length} = ${analysis.meanThicknessNm.toFixed(1)} nm (± ${analysis.stdDevNm.toFixed(1)} nm),  d (μm) = d (nm) / 1000`,
      result: `d = ${analysis.meanThicknessNm.toFixed(1)} nm = ${analysis.meanThicknessUm.toFixed(3)} μm`,
    });

    steps.push({
      title: 'Percentage Error vs Accepted Thickness',
      expression: `|${analysis.meanThicknessNm.toFixed(1)} − ${analysis.acceptedThicknessNm.toFixed(1)}| / ${analysis.acceptedThicknessNm.toFixed(1)} × 100%`,
      result: `${analysis.percentError.toFixed(2)}%`,
    });

    return steps;
  }, [analysis, recordedSample, sortedRecordedReadings.length]);

  const resultStatement = analysis
    ? `From ${analysis.pairs.length} consecutive interference fringe pairs recorded across ${analysis.wavelengthSpanNm.toFixed(1)} nm on ${recordedSample.name} (n = ${recordedSample.refractiveIndex.toFixed(2)}), the mean thin-film thickness is d = ${analysis.meanThicknessNm.toFixed(1)} nm (${analysis.meanThicknessUm.toFixed(3)} μm), compared with the accepted thickness of ${analysis.acceptedThicknessNm.toFixed(1)} nm (${analysis.acceptedThicknessUm.toFixed(3)} μm) — percentage error ${analysis.percentError.toFixed(2)}%.`
    : '';

  const resultItems = useMemo(() => {
    const meanNm = analysis ? `${analysis.meanThicknessNm.toFixed(1)} nm` : '—';
    const meanUm = analysis ? `${analysis.meanThicknessUm.toFixed(3)} μm` : '—';
    const errVal = analysis ? `${analysis.percentError.toFixed(2)}%` : '—';
    const acceptedSub = analysis
      ? `Accepted: ${analysis.acceptedThicknessNm.toFixed(0)} nm (${analysis.acceptedThicknessUm.toFixed(3)} μm)`
      : undefined;

    return [
      {
        label: `Film Thickness d (${recordedSample.formula}, nm)`,
        value: meanNm,
        subValue: acceptedSub,
        tone: 'emerald' as const,
        testId: 'tf-result-nm',
      },
      {
        label: 'Film Thickness d (μm)',
        value: meanUm,
        subValue: analysis ? `± ${(analysis.stdDevNm / 1000).toFixed(4)} μm` : undefined,
        tone: 'sky' as const,
        testId: 'tf-result-um',
      },
      {
        label: 'Percentage Error',
        value: errVal,
        subValue: analysis ? `Across ${analysis.pairs.length} fringe pairs` : undefined,
        tone: analysis && analysis.percentError <= 5 ? ('emerald' as const) : ('amber' as const),
        testId: 'tf-result-error',
      },
    ];
  }, [analysis, recordedSample]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!analysis) return undefined;
    const asc = [...sortedRecordedReadings].sort((a, b) => a.wavelengthNm - b.wavelengthNm);
    return {
      title: `UV-Visible Transmittance Extrema — ${recordedSample.shortName}`,
      xLabel: 'Wavelength λ (nm)',
      yLabel: 'Transmittance (%T)',
      series: [
        {
          name: 'Recorded Extrema',
          points: asc.map((r) => ({ x: r.wavelengthNm, y: r.transmittancePercent })),
          kind: 'line',
          color: '#0284c7',
        },
      ],
    };
  }, [analysis, sortedRecordedReadings, recordedSample]);

  const reportRows: (string | number)[][] = useMemo(
    () =>
      sortedRecordedReadings.map((r, idx) => [
        idx + 1,
        r.wavelengthNm.toFixed(1),
        r.transmittancePercent.toFixed(1),
        r.extremumType === 'max' ? 'Maximum (Peak)' : 'Minimum (Trough)',
      ]),
    [sortedRecordedReadings]
  );

  // Numbered table labels matching the graph (M1, M2... and m1, m2...)
  const tableRowsWithLabels = useMemo(() => {
    let maxIdx = 0;
    let minIdx = 0;
    return sortedRecordedReadings.map((r) => {
      if (r.extremumType === 'max') {
        maxIdx += 1;
        return { ...r, fringeLabel: `M${maxIdx}` };
      }
      minIdx += 1;
      return { ...r, fringeLabel: `m${minIdx}` };
    });
  }, [sortedRecordedReadings]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={TF_TEXTS.title}
      subtitle={TF_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={TF_TEXTS.formulaSummary}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {TF_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <span>
                <span className="text-slate-400">λ </span>
                <strong className="text-sky-300">
                  {powerOn ? `${clampedWavelength.toFixed(1)} nm` : 'OFF'}
                </strong>
              </span>
              <span>
                <span className="text-slate-400">Extrema </span>
                <strong className="text-emerald-300">
                  {sortedRecordedReadings.length}/{TF_MIN_EXTREMA}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={
                !powerOn
                  ? handleTogglePower
                  : !baselineZeroed
                    ? handleZeroBaseline
                    : handleRecordExtremum
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                !powerOn
                  ? 'bg-amber-500 text-slate-950'
                  : !baselineZeroed
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-emerald-500 text-slate-950'
              }`}
            >
              {!powerOn ? 'Power ON' : !baselineZeroed ? 'Zero Blank' : 'Record Fringe'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={TF_TEXTS.title}
          subtitle={TF_TEXTS.subtitle}
          tableHeading={`UV-Visible Interference Extrema (${recordedSample.name})`}
          content={TF_REPORT}
          columns={['#', 'Wavelength λ (nm)', 'Transmittance (%T)', 'Fringe Type']}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={analysis ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <ThinFilmInterferenceSvg
          powerOn={powerOn}
          baselineZeroed={baselineZeroed}
          sampleId={sampleId}
          wavelengthNm={clampedWavelength}
          transmittancePercent={currentTransmittance}
          extremumType={currentExtremum.extremumType}
        />

        {/* Sticky Readout Strip on Phone (static on desktop) */}
        <div className="sticky top-[56px] z-20 md:static rounded-xl border border-slate-700/90 bg-[#0d1424]/95 backdrop-blur-md p-3 sm:p-4 shadow-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Wavelength λ</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn ? `${clampedWavelength.toFixed(1)} nm` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Transmittance %T</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn && baselineZeroed ? `${currentTransmittance.toFixed(2)}%` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Refractive Index n</div>
              <div className="font-bold text-indigo-300 mt-0.5">
                {activeSample.refractiveIndex.toFixed(2)} ({activeSample.formula})
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Fringe Status</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {!powerOn
                  ? 'Power OFF'
                  : !baselineZeroed
                    ? 'Zero Blank Slide'
                    : currentExtremum.extremumType === 'max'
                      ? 'Peak (Maximum)'
                      : currentExtremum.extremumType === 'min'
                        ? 'Trough (Minimum)'
                        : 'Mid-slope'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal
                className={`w-5 h-5 shrink-0 mt-0.5 ${powerOn ? 'text-sky-400' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  UV-Visible Spectrophotometer Controls (400 – 900 nm)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {TF_TEXTS.unlockRuleNote}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="tf-power-toggle"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  powerOn
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 hover:bg-emerald-500/30'
                    : 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {powerOn ? 'Power: ON' : 'Power: OFF (Turn ON)'}
              </button>

              <button
                type="button"
                onClick={handleZeroBaseline}
                data-testid="tf-zero-blank"
                disabled={!powerOn}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  baselineZeroed
                    ? 'bg-emerald-950/60 border-emerald-600/80 text-emerald-300'
                    : 'bg-sky-500/20 border-sky-400 text-sky-200 hover:bg-sky-500/30'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {baselineZeroed ? 'Blank Glass Zeroed (100% T)' : 'Zero with Blank Glass'}
              </button>
            </div>
          </div>

          {/* Setup Freeze / Mismatch Warning */}
          {setupMismatch && (
            <div
              data-testid="tf-setup-mismatch"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Your recorded fringes belong to <strong>{recordedSample.name}</strong>. The calculation and result stay frozen until you restore the sample or clear the table.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreSample}
                data-testid="tf-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-semibold text-xs hover:bg-amber-300 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedSample.formula}
              </button>
            </div>
          )}

          {/* Sample Slide Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Transparent Thin Film Slide (Normal Incidence)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THIN_FILM_SAMPLE_LIST.map((s) => {
                const selected = sampleId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSample(s.id)}
                    data-testid={`tf-sample-${s.id}`}
                    className={`text-left rounded-lg border px-3.5 py-2.5 transition cursor-pointer ${
                      selected
                        ? 'border-sky-400 bg-sky-500/15 text-slate-100'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-semibold text-sm">{s.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Film n = {s.refractiveIndex.toFixed(2)} · Substrate: {s.substrate}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wavelength Tuning Slider */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="tf-wavelength-slider" className="font-semibold text-slate-200">
                Monochromator Wavelength λ:
              </label>
              <span className="font-mono font-bold text-sky-300">
                {clampedWavelength.toFixed(1)} nm
              </span>
            </div>
            <input
              id="tf-wavelength-slider"
              type="range"
              min={TF_MIN_NM}
              max={TF_MAX_NM}
              step={0.1}
              value={clampedWavelength}
              onChange={(e) => setWavelengthNm(Number(e.target.value))}
              disabled={!powerOn}
              className="w-full accent-sky-400 cursor-pointer disabled:opacity-50"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>400 nm (Violet)</span>
              <span>550 nm (Green)</span>
              <span>700 nm (Red)</span>
              <span>900 nm (Near-IR)</span>
            </div>
          </div>

          {/* Quick-Tune Extrema Chips (reveals ONLY wavelength extrema, never thickness d) */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">
              Quick-Tune to Observed Fringe Peaks & Troughs ({activeSample.formula})
            </div>
            <div className="flex flex-wrap gap-2">
              {fringeTargets.map((target) => {
                const isAlreadyRecorded = readings.some(
                  (r) =>
                    r.sampleId === sampleId &&
                    Math.abs(r.wavelengthNm - target.wavelengthNm) < 8
                );
                const isActive = Math.abs(clampedWavelength - target.wavelengthNm) < 0.6;
                return (
                  <button
                    key={`${sampleId}-${target.index}`}
                    type="button"
                    data-testid={`tf-tune-fringe-${target.index}`}
                    disabled={!powerOn || !baselineZeroed}
                    onClick={() => setWavelengthNm(target.wavelengthNm)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isAlreadyRecorded
                        ? 'border-emerald-600/70 bg-emerald-950/50 text-emerald-300'
                        : isActive
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {target.label}: {target.wavelengthNm.toFixed(1)} nm
                    {isAlreadyRecorded ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={handleRecordExtremum}
              data-testid="tf-record-btn"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Fringe Extremum
            </button>

            <div className="text-xs font-mono text-slate-400">
              Progress: {unlockGate.sampleReadingsCount}/{TF_MIN_EXTREMA} extrema · Span:{' '}
              {unlockGate.wavelengthSpanNm.toFixed(0)}/{TF_MIN_SPAN_NM} nm · Pairs:{' '}
              {unlockGate.pairCount}/4+
            </div>
          </div>

          {statusMessage && (
            <p
              data-testid="tf-status"
              role="status"
              aria-live="polite"
              className={`text-xs sm:text-sm rounded-lg px-3.5 py-2.5 border ${
                statusTone === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : statusTone === 'warn'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-200'
              }`}
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Data Table */}
      <section
        id="data-table"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              {STANDING_TEXTS.tableHeading}
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="tf-table-count">
              ({sortedRecordedReadings.length}{' '}
              {sortedRecordedReadings.length === 1 ? 'extremum' : 'extrema'})
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Sample: {recordedSample.name} · Refractive Index n = {recordedSample.refractiveIndex.toFixed(2)} · Blank Glass Zero Reference: 100% T
        </p>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Label</th>
                <th className="py-2.5 px-3">Wavelength λ (nm)</th>
                <th className="py-2.5 px-3">Transmittance (%T)</th>
                <th className="py-2.5 px-3">Extremum Type</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {tableRowsWithLabels.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                    No interference extrema recorded yet. Power ON, zero with the blank glass slide, and record at least {TF_MIN_EXTREMA} maxima/minima spanning ≥ {TF_MIN_SPAN_NM} nm.
                  </td>
                </tr>
              ) : (
                tableRowsWithLabels.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 text-slate-400">{i + 1}</td>
                    <td className="py-2.5 px-3 font-bold">
                      <span
                        className={
                          r.extremumType === 'max' ? 'text-emerald-300' : 'text-amber-300'
                        }
                      >
                        {r.fringeLabel}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-sky-300">
                      {r.wavelengthNm.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">
                      {r.transmittancePercent.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-xs font-sans">
                      <span
                        className={
                          r.extremumType === 'max'
                            ? 'text-emerald-300 font-medium'
                            : 'text-amber-300 font-medium'
                        }
                      >
                        {r.extremumType === 'max'
                          ? 'Constructive Maximum (Peak)'
                          : 'Destructive Minimum (Trough)'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete extremum at ${r.wavelengthNm} nanometres`}
                        className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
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
        <LocalSaveNote />
      </section>

      {/* Live Dual Graph */}
      <section id="graph" className="scroll-mt-20">
        <ThinFilmInterferenceGraph
          sampleId={sampleId}
          powerOn={powerOn}
          baselineZeroed={baselineZeroed}
          wavelengthNm={clampedWavelength}
          readings={readings}
          analysis={analysis}
        />
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="2 n d = m λ  |  d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)]  |  1 μm = 1000 nm"
        steps={calculationSteps}
        emptyText={lockMessage}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={unlockGate.sampleReadingsCount}
        minReadings={TF_MIN_EXTREMA}
        locked={!analysis}
        requirementLabel={`interference extrema spanning ≥ ${TF_MIN_SPAN_NM} nm`}
        notice={
          setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedSample.shortName}</strong> spectrum. Restore or clear to measure another slide.
            </span>
          ) : !analysis && unlockGate.sampleReadingsCount >= TF_MIN_EXTREMA ? (
            <span>{lockMessage}</span>
          ) : undefined
        }
        discussion={analysis ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={TF_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading={STANDING_TEXTS.vivaHeading} questions={TF_VIVA} />
    </ExperimentShell>
  );
};

export default ThinFilmInterferencePage;
