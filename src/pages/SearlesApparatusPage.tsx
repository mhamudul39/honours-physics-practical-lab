import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ApparatusDiagramFrame } from '../components/ApparatusDiagramFrame';
import { useIsPhone } from '../utils/useIsPhone';
import { AlertTriangle, Minus, Plus, RotateCw, Timer, Trash2 } from 'lucide-react';
import { SEARLES_REPORT, SEARLES_TEXTS, SEARLES_VIVA } from '../data/content/searles';
import {
  DEAD_LOAD_KG,
  ELASTIC_LIMIT_WARN_KG,
  LOAD_STEP_KG,
  LoadCycle,
  MAX_LOAD_KG,
  MIN_LOAD_KG,
  SEARLES_L_CM,
  SEARLES_R_CM,
  SearlesReading,
  TORSION_INERTIA_KGM2,
  TORSION_LENGTH_OPTIONS_CM,
  TORSION_OSC_COUNT,
  TRUE_ETA_PA,
  TRUE_POISSON_SIGMA,
  TRUE_Y_PA,
  TorsionReading,
  calculateExtensionMm,
  calculateTorsionPeriodS,
  clamp,
  computeElasticConstantsSummary,
  computeSearlesSummary,
  createSearlesReading,
  createTorsionReading,
  formatSciPa,
  roundTo,
} from '../utils/searlesApparatus';
import { ExperimentShell, HighlightGroup } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { NoiseNotice } from '../components/NoiseNotice';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  DUPLICATE_SETTING_WARNING,
  MIN_READINGS_FOR_RESULT,
  hasDuplicateSetting,
  hasEnoughReadings,
} from '../utils/readingValidation';

interface SearlesApparatusPageProps {
  onBackHome: () => void;
}

export const SearlesApparatusPage: React.FC<SearlesApparatusPageProps> = ({
  onBackHome,
}) => {
  const isPhone = useIsPhone();
  const initialSettings = useMemo(
    () =>
      loadInitialSettings('searles-apparatus', {
        loadKg: 1.5,
        loadCycle: 'loading' as LoadCycle,
        torsionLengthCm: 50,
      }),
    []
  );
  const [loadKg, setLoadKg] = useState<number>(initialSettings.loadKg);
  const [loadCycle, setLoadCycle] = useState<LoadCycle>(initialSettings.loadCycle);
  const [readings, setReadings, clearReadings] =
    useExperimentReadings<SearlesReading>('searles-apparatus', {
      dedupeKey: (r) => `${r.loadKg.toFixed(1)}:${r.cycle}`,
    });
  const [torsionLengthCm, setTorsionLengthCm] = useState<number>(
    initialSettings.torsionLengthCm
  );
  const [torsionReadings, setTorsionReadings, clearTorsionReadings] =
    useExperimentReadings<TorsionReading>('searles-apparatus', {
      subKey: 'torsion',
      dedupeKey: (r) => `${r.lengthCm.toFixed(1)}`,
    });
  usePersistExperimentSettings('searles-apparatus', {
    loadKg,
    loadCycle,
    torsionLengthCm,
  });
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [torsionWarning, setTorsionWarning] = useState<string | null>(null);
  const [torsionTiming, setTorsionTiming] = useState<boolean>(false);
  const [torsionOscCount, setTorsionOscCount] = useState<number>(0);
  const [torsionElapsedS, setTorsionElapsedS] = useState<number>(0);
  const [capturedTorsion10s, setCapturedTorsion10s] = useState<number | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));
  const nextTorsionSeqRef = useRef<number>(getNextReadingSeq(torsionReadings));

  const extensionMm = useMemo(
    () => calculateExtensionMm(loadKg, TRUE_Y_PA),
    [loadKg]
  );
  const nearElasticLimit = loadKg >= ELASTIC_LIMIT_WARN_KG;

  const torsionPeriodExactS = useMemo(
    () => calculateTorsionPeriodS(torsionLengthCm, TRUE_ETA_PA),
    [torsionLengthCm]
  );

  // Reset timed torsion period whenever the torsion wire length changes
  useEffect(() => {
    setTorsionTiming(false);
    setTorsionOscCount(0);
    setTorsionElapsedS(0);
    setCapturedTorsion10s(null);
  }, [torsionLengthCm]);

  // Smooth live torsion stopwatch for 10 oscillations (~1.5 s real time)
  useEffect(() => {
    if (!torsionTiming) return;
    let rafId = 0;
    const totalSimTimeS = torsionPeriodExactS * TORSION_OSC_COUNT;
    const realDurationMs = 1500;
    const startMs = performance.now();

    const step = (now: number) => {
      const frac = Math.min(1, (now - startMs) / realDurationMs);
      const simElapsed = frac * totalSimTimeS;
      const oscDone = Math.min(TORSION_OSC_COUNT, Math.floor(frac * TORSION_OSC_COUNT));
      if (frac >= 1) {
        const sign = Math.random() < 0.5 ? -1 : 1;
        const err10s = sign * roundTo(0.02 + Math.random() * 0.06, 2);
        const measured10s = roundTo(Math.max(1, totalSimTimeS + err10s), 2);
        setTorsionOscCount(TORSION_OSC_COUNT);
        setTorsionElapsedS(measured10s);
        setCapturedTorsion10s(measured10s);
        setTorsionTiming(false);
        setTorsionWarning(null);
        return;
      }
      setTorsionOscCount(oscDone);
      setTorsionElapsedS(simElapsed);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [torsionTiming, torsionPeriodExactS]);

  const summary = useMemo(
    () => computeSearlesSummary(readings, TRUE_Y_PA),
    [readings]
  );
  const distinctLoadCount = summary.pairedRows.length;
  const resultUnlocked = hasEnoughReadings(distinctLoadCount);

  const distinctTorsionCount = useMemo(
    () => new Set(torsionReadings.map((r) => r.lengthCm)).size,
    [torsionReadings]
  );
  const torsionUnlocked = hasEnoughReadings(distinctTorsionCount);

  const elasticSummary = useMemo(
    () =>
      computeElasticConstantsSummary(
        resultUnlocked ? summary.averageYPa : null,
        torsionReadings
      ),
    [resultUnlocked, summary.averageYPa, torsionReadings]
  );

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    const steps: CalculationStep[] = summary.pairedRows.map((row) => {
      const eM = row.meanExtensionMm / 1000;
      const matchingRows = readings
        .filter((r) => Math.abs(r.loadKg - row.loadKg) < 0.05)
        .sort((a, b) => a.index - b.index);
      const refLabel =
        matchingRows.length > 1
          ? `Readings ${matchingRows.map((r) => `#${r.index}`).join(' & ')}`
          : matchingRows.length === 1
          ? `Reading #${matchingRows[0].index}`
          : '';
      const pairText =
        row.loadingMm !== null && row.unloadingMm !== null
          ? `e_mean = (${row.loadingMm.toFixed(3)} + ${row.unloadingMm.toFixed(3)}) / 2 = ${row.meanExtensionMm.toFixed(3)} mm`
          : `e = ${row.meanExtensionMm.toFixed(3)} mm`;
      return {
        title: `${refLabel ? `${refLabel} — ` : ''}Load M = ${row.loadKg.toFixed(1)} kg (Added Load above ${DEAD_LOAD_KG.toFixed(1)} kg Dead Load)`,
        expression: `${pairText} → Y = (${row.loadKg.toFixed(1)} × 9.81 × 2.00) / (π × (2.5×10⁻⁴)² × ${eM.toExponential(3)})`,
        result: `Y = ${formatSciPa(row.calculatedYPa)}`,
      };
    });

    if (torsionUnlocked && elasticSummary.averageEtaPa !== null) {
      const sample = torsionReadings[torsionReadings.length - 1];
      steps.push({
        title: `Rigidity Modulus η (Torsion, ${torsionReadings.length} trials)`,
        expression: `η = 8π·I·Lₜ / (r⁴·T²) [e.g. Lₜ = ${(sample.lengthCm / 100).toFixed(2)} m, T = ${sample.periodS.toFixed(3)} s]`,
        result: `Mean η = ${formatSciPa(elasticSummary.averageEtaPa)}`,
      });
    }

    if (
      resultUnlocked &&
      torsionUnlocked &&
      summary.averageYPa !== null &&
      elasticSummary.averageEtaPa !== null &&
      elasticSummary.poissonSigma !== null
    ) {
      steps.push({
        title: "Poisson's Ratio (σ)",
        expression: `σ = Y / (2η) − 1 = (${(summary.averageYPa / 1e11).toFixed(2)}×10¹¹) / (2 × ${(elasticSummary.averageEtaPa / 1e11).toFixed(2)}×10¹¹) − 1`,
        result: `σ = ${elasticSummary.poissonSigma.toFixed(3)}`,
      });
    }

    return steps;
  }, [readings, summary, torsionReadings, elasticSummary, resultUnlocked, torsionUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.averageYPa === null ||
      summary.percentError === null
    ) {
      return [];
    }
    const lines = [
      `Average Y = ${formatSciPa(summary.averageYPa)}  |  Error vs ${formatSciPa(TRUE_Y_PA)} = ${summary.percentError.toFixed(2)}%`,
    ];
    if (torsionUnlocked && elasticSummary.averageEtaPa !== null && elasticSummary.etaPercentError !== null) {
      lines.push(
        `Average η = ${formatSciPa(elasticSummary.averageEtaPa)}  |  Error vs ${formatSciPa(TRUE_ETA_PA)} = ${elasticSummary.etaPercentError.toFixed(2)}%`
      );
    }
    if (torsionUnlocked && elasticSummary.poissonSigma !== null && elasticSummary.sigmaPercentError !== null) {
      lines.push(
        `Poisson's Ratio σ = ${elasticSummary.poissonSigma.toFixed(3)}  |  Error vs ${TRUE_POISSON_SIGMA.toFixed(3)} = ${elasticSummary.sigmaPercentError.toFixed(2)}%`
      );
    }
    return lines;
  }, [resultUnlocked, torsionUnlocked, summary, elasticSummary]);

  const handleLoadStep = (delta: number) => {
    setWarningMsg(null);
    setLoadKg((prev) => clamp(roundTo(prev + delta, 1), MIN_LOAD_KG, MAX_LOAD_KG));
  };

  const handleAddReading = () => {
    const isDup = hasDuplicateSetting(
      readings,
      (r) =>
        Math.abs(r.loadKg - loadKg) < 0.05 &&
        (r.cycle ?? 'loading') === loadCycle
    );
    if (isDup) {
      setWarningMsg(
        `${DUPLICATE_SETTING_WARNING} (M = ${loadKg.toFixed(1)} kg, ${loadCycle === 'loading' ? 'Loading' : 'Unloading'} already recorded.)`
      );
      return;
    }
    setWarningMsg(null);

    const seq = nextSeqRef.current++;
    const id = `sr-${Date.now()}-${seq}`;
    const loadNow = loadKg;
    const cycleNow = loadCycle;
    setReadings((prev) => [
      ...prev,
      createSearlesReading(id, prev.length + 1, loadNow, Math.random, cycleNow),
    ]);
  };

  const handleTimeTorsion = () => {
    setTorsionWarning(null);
    setCapturedTorsion10s(null);
    setTorsionOscCount(0);
    setTorsionElapsedS(0);
    setTorsionTiming(true);
  };

  const handleAddTorsionReading = () => {
    if (torsionTiming) {
      setTorsionWarning(
        `Timing in progress (${torsionOscCount}/${TORSION_OSC_COUNT} oscillations). Wait for all ${TORSION_OSC_COUNT} torsional oscillations to complete before adding.`
      );
      return;
    }
    if (capturedTorsion10s === null) {
      setTorsionWarning(
        `Time ${TORSION_OSC_COUNT} torsional oscillations first using "Time ${TORSION_OSC_COUNT} Oscillations" before adding a torsion reading.`
      );
      return;
    }
    const isDup = hasDuplicateSetting(
      torsionReadings,
      (r) => Math.abs(r.lengthCm - torsionLengthCm) < 0.5
    );
    if (isDup) {
      setTorsionWarning(
        `${DUPLICATE_SETTING_WARNING} (Wire length Lₜ = ${torsionLengthCm} cm already recorded.)`
      );
      return;
    }
    setTorsionWarning(null);
    const seq = nextTorsionSeqRef.current++;
    const id = `sr-tor-${Date.now()}-${seq}`;
    const measured10s = capturedTorsion10s;
    setTorsionReadings((prev) => [
      ...prev,
      createTorsionReading(id, prev.length + 1, torsionLengthCm, Math.random, measured10s),
    ]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  const handleDeleteTorsion = (id: string) => {
    setTorsionReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  const handleClearTorsion = () => {
    clearTorsionReadings();
    nextTorsionSeqRef.current = 1;
    setTorsionWarning(null);
  };

  // Visual wire drop kept cleanly clear of bottom labels even at M = 5.0 kg (10 slotted weights)
  const dropPx = extensionMm * 9.5;
  const numWeights = Math.round(loadKg / 0.5);

  // Student-fitted straight line through origin (e = slope * M) — computed from distinct load settings only
  const studentSlopeMmPerKg = useMemo(() => {
    if (!resultUnlocked || summary.pairedRows.length < MIN_READINGS_FOR_RESULT) return null;
    const sumM2 = summary.pairedRows.reduce((acc, r) => acc + r.loadKg * r.loadKg, 0);
    const sumMe = summary.pairedRows.reduce((acc, r) => acc + r.loadKg * r.meanExtensionMm, 0);
    return sumM2 > 0 ? sumMe / sumM2 : null;
  }, [summary.pairedRows, resultUnlocked]);

  // Graph: Added Load M (kg) vs Extension e (mm) — auto-scaled tightly with uniform ticks
  const GW = 540;
  const GH = 250;
  const padL = 54;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const mMin = 0;
  const { mMax, mTicks } = useMemo(() => {
    const maxM = readings.reduce((acc, r) => Math.max(acc, r.loadKg), 0);
    const niceMax = maxM > 0 ? Math.max(2, Math.ceil(maxM * 1.15)) : 5;
    const ticks: number[] = [];
    for (let m = 0; m <= niceMax; m += 1) {
      ticks.push(m);
    }
    return { mMax: niceMax, mTicks: ticks };
  }, [readings]);
  const eMin = 0;
  const { eMax, eTicks } = useMemo(() => {
    const maxDataE = readings.reduce((acc, r) => Math.max(acc, r.extensionMm), 0);
    const fitAtMax =
      resultUnlocked && studentSlopeMmPerKg !== null
        ? studentSlopeMmPerKg * mMax
        : 0;
    const theoryAtMax = resultUnlocked ? calculateExtensionMm(mMax, TRUE_Y_PA) : 0;
    const targetMax =
      maxDataE > 0
        ? Math.max(0.5, maxDataE * 1.2, fitAtMax * 1.05, theoryAtMax * 1.05)
        : 3.0;
    const step = targetMax > 4 ? 1.0 : targetMax > 1.5 ? 0.5 : 0.2;
    const niceMax = roundTo(Math.ceil(targetMax / step) * step, 1);
    const ticks: number[] = [];
    for (let e = 0; e <= niceMax + 0.001; e += step) {
      ticks.push(roundTo(e, 1));
    }
    return { eMax: niceMax, eTicks: ticks };
  }, [readings, studentSlopeMmPerKg, resultUnlocked, mMax]);

  const xToPx = (m: number) => padL + ((m - mMin) / (mMax - mMin)) * plotW;
  const yToPx = (e: number) => padT + plotH - ((e - eMin) / (eMax - eMin)) * plotH;

  return (
    <ExperimentShell
      experimentId="searles-apparatus"
      title={SEARLES_TEXTS.title}
      subtitle={SEARLES_TEXTS.subtitle}
      printButtonLabel={SEARLES_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="Y = (M·g·L)/(πr²e)  ·  η = 8πILₜ/(r⁴T²)  ·  σ = Y/(2η) − 1  ·  M = Added Load above 1.0 kg Dead Load"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="searles-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>
            Determine Young&apos;s modulus (Y) of a steel wire by measuring its elastic extension under load using Searle&apos;s apparatus, and find its rigidity modulus (η) and Poisson&apos;s ratio (σ).
          </span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SEARLES_TEXTS.title}
          subtitle={SEARLES_TEXTS.subtitle}
          tableHeading={SEARLES_TEXTS.tableHeading}
          content={SEARLES_REPORT}
          columns={['#', 'Cycle', 'Added M (kg)', 'e (mm)', 'Y (Pa)']}
          rows={readings.map((r) => [
            r.index,
            (r.cycle ?? 'loading') === 'unloading' ? 'Unloading ↓' : 'Loading ↑',
            r.loadKg.toFixed(1),
            r.extensionMm.toFixed(3),
            formatSciPa(r.calculatedYPa),
          ])}
          graph={{
            title: 'Wire Extension e (mm) vs Added Load M (kg)',
            xLabel: 'Added Load M (kg)',
            yLabel: 'Extension e (mm)',
            emptyNote: 'Add loading/unloading readings to display the e vs M graph here.',
            series: [
              {
                name: 'Loading ↑',
                kind: 'line',
                color: '#0f172a',
                points: readings
                  .filter((r) => (r.cycle ?? 'loading') === 'loading')
                  .map((r) => ({ x: r.loadKg, y: r.extensionMm })),
              },
              {
                name: 'Unloading ↓',
                kind: 'line',
                color: '#0369a1',
                points: readings
                  .filter((r) => r.cycle === 'unloading')
                  .map((r) => ({ x: r.loadKg, y: r.extensionMm })),
              },
            ],
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Average Y',
              value: resultUnlocked && summary.averageYPa !== null ? formatSciPa(summary.averageYPa) : '—',
            },
            {
              label: 'Error (%)',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Rigidity η',
              value: torsionUnlocked && elasticSummary.averageEtaPa !== null ? formatSciPa(elasticSummary.averageEtaPa) : '—',
            },
            {
              label: "Poisson's σ",
              value: resultUnlocked && torsionUnlocked && elasticSummary.poissonSigma !== null ? elasticSummary.poissonSigma.toFixed(3) : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-amber-400">M:{loadKg.toFixed(1)}</span>
              <span className="text-sky-300">e:{extensionMm.toFixed(2)}</span>
            </div>
            <input
              type="range"
              aria-label="Load M (kg)"
              min={MIN_LOAD_KG}
              max={MAX_LOAD_KG}
              step={LOAD_STEP_KG}
              value={loadKg}
              onChange={(e) => setLoadKg(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadStep(-LOAD_STEP_KG)}
              disabled={loadKg <= MIN_LOAD_KG}
              aria-label="Decrease load 0.5 kg"
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleLoadStep(LOAD_STEP_KG)}
              disabled={loadKg >= MAX_LOAD_KG}
              aria-label="Increase load 0.5 kg"
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="sr-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SEARLES_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {SEARLES_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>M: <strong className="text-amber-400">{loadKg.toFixed(1)} kg</strong></span>
            <span aria-hidden="true">·</span>
            <span>e: <strong className="text-sky-300">{extensionMm.toFixed(3)} mm</strong></span>
          </div>
        </div>

        <ApparatusDiagramFrame
          title="Searle's Elastic Constants Apparatus"
          testIdPrefix="searles-diagram"
          mobilePanel={
            <div className="rounded-xl border border-slate-700/80 bg-[#0b1120] p-3 font-mono">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  {SEARLES_TEXTS.labels.screwGauge}
                </span>
                <span className="text-sm font-bold text-sky-400">
                  e = {extensionMm.toFixed(3)} mm
                </span>
              </div>
              <svg viewBox="14 48 258 88" className="block w-full h-auto max-h-[82px] select-none" aria-hidden="true">
                <rect x="26" y="66" width="160" height="36" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
                <line x1="34" y1="84" x2="178" y2="84" stroke="#0f172a" strokeWidth="1.5" />
                {[0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((mm) => {
                  const tx = 40 + mm * 44;
                  const isMajor = Number.isInteger(mm);
                  return (
                    <g key={mm}>
                      <line x1={tx} y1={isMajor ? 72 : 78} x2={tx} y2={isMajor ? 94 : 90} stroke="#0f172a" strokeWidth={isMajor ? 1.5 : 1} />
                      {isMajor && (
                        <text x={tx} y="124" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
                          {mm}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x="196" y="124" fill="#94a3b8" fontSize="11">mm</text>
                <g
                  style={{
                    transform: `translateX(${clamp(extensionMm * 44, 0, 132)}px)`,
                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <rect x="40" y="56" width="68" height="56" rx="4" fill="#334155" stroke="#f59e0b" strokeWidth="1.8" />
                  <line x1="48" y1="62" x2="48" y2="106" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 3" />
                  <line x1="90" y1="60" x2="90" y2="108" stroke="#64748b" strokeWidth="1.2" />
                  <polygon points="40,84 47,80 47,88" fill="#f59e0b" />
                </g>
              </svg>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 border-t border-slate-800 pt-2">
                <span className="text-amber-300 font-semibold">
                  Added M = {loadKg.toFixed(1)} kg (+{DEAD_LOAD_KG.toFixed(1)} kg Dead)
                </span>
                <span className="text-slate-400">
                  L = {SEARLES_L_CM} cm · r = {SEARLES_R_CM} cm
                </span>
              </div>
            </div>
          }
        >
            <svg
              viewBox={isPhone ? '156 16 416 420' : '156 16 730 440'}
              className="block w-full h-auto select-none"
              data-testid="searles-svg"
              role="img"
              aria-label={SEARLES_TEXTS.apparatusHeading}
            >
              <defs>
                <linearGradient id="slMetal" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="slBrass" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              <rect width="920" height="460" fill="#0d1526" />

              {/* Rigid Ceiling Support Beam */}
              <rect x="170" y="28" width="380" height="22" rx="4" fill="url(#slMetal)" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="290" cy="50" r="6" fill="#eab308" stroke="#78350f" />
              <circle cx="430" cy="50" r="6" fill="#eab308" stroke="#78350f" />

              {/* Reference Wire (Left - constant length) */}
              <HighlightGroup partKey="referenceWire">
                <line x1="290" y1="50" x2="290" y2="230" stroke="#94a3b8" strokeWidth="2.4" />
              </HighlightGroup>

              {/* Experimental Test Wire (Right - stretches by dropPx) */}
              <HighlightGroup partKey="testWire">
                <line
                  x1="430"
                  y1="50"
                  x2="430"
                  y2={230 + dropPx}
                  stroke="#f59e0b"
                  strokeWidth="2.6"
                  style={{ transition: 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </HighlightGroup>

              {/* Left Reference Frame */}
              <HighlightGroup partKey="frame">
                <g>
                  <rect x="260" y="220" width="60" height="72" rx="5" fill="none" stroke="#94a3b8" strokeWidth="4" />
                  {/* Constant 1.0 kg dead load on reference wire */}
                  <line x1="290" y1="292" x2="290" y2="320" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="260" y="320" width="60" height="22" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
                  <text x="290" y="334" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                    Dead 1kg
                  </text>
                </g>
              </HighlightGroup>

              {/* Right Test Frame (moves downward by dropPx) */}
              <g
                style={{
                  transform: `translateY(${dropPx}px)`,
                  transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <HighlightGroup partKey="frame">
                  <rect x="400" y="220" width="60" height="72" rx="5" fill="none" stroke="#f59e0b" strokeWidth="4" />
                </HighlightGroup>
                {/* Hanger rod + permanent 1.0 kg Dead Load base */}
                <line x1="430" y1="292" x2="430" y2="312" stroke="#e2e8f0" strokeWidth="2.2" />
                <rect x="402" y="312" width="56" height="16" rx="2.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
                <text x="430" y="323" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  Dead 1kg
                </text>
                {/* Added slotted weights M in 0.5 kg steps */}
                <HighlightGroup partKey="weight">
                  {Array.from({ length: Math.min(10, numWeights) }).map((_, i) => (
                    <rect
                      key={i}
                      x="402"
                      y={330 + i * 7}
                      width="56"
                      height="5.6"
                      rx="1.5"
                      fill="url(#slBrass)"
                      stroke="#451a03"
                      strokeWidth="0.7"
                    />
                  ))}
                </HighlightGroup>
              </g>

              {/* Spirit Level bridge between the two frames */}
              <HighlightGroup partKey="frame">
                <line
                  x1="320"
                  y1="256"
                  x2="400"
                  y2={256 + dropPx}
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  style={{ transition: 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
                {/* Bubble inside spirit level */}
                <circle
                  cx={360 + Math.min(18, dropPx * 0.45)}
                  cy={256 + dropPx / 2}
                  r="4"
                  fill="#ecfdf5"
                  style={{ transition: 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </HighlightGroup>

              {/* Magnified Micrometer Screw Gauge Panel on Right (Desktop only) */}
              {!isPhone && (
              <HighlightGroup partKey="screwGauge">
              <g transform="translate(585, 114)">
                <rect x="0" y="0" width="286" height="206" rx="12" fill="#1e293b" stroke="#475569" strokeWidth="1.6" />
                <text x="143" y="28" textAnchor="middle" fill="#f1f5f9" fontSize="14.5" fontWeight="600">
                  {SEARLES_TEXTS.labels.screwGauge}
                </text>

                {/* Main sleeve barrel */}
                <rect x="26" y="66" width="160" height="36" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
                <line x1="34" y1="84" x2="178" y2="84" stroke="#0f172a" strokeWidth="1.5" />
                {[0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((mm) => {
                  const tx = 40 + mm * 44;
                  const isMajor = Number.isInteger(mm);
                  return (
                    <g key={mm}>
                      <line
                        x1={tx}
                        y1={isMajor ? 72 : 78}
                        x2={tx}
                        y2={isMajor ? 94 : 90}
                        stroke="#0f172a"
                        strokeWidth={isMajor ? 1.5 : 1}
                      />
                      {isMajor && (
                        <text
                          x={tx}
                          y="128"
                          textAnchor="middle"
                          fill="#cbd5e1"
                          fontSize="11"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="600"
                        >
                          {mm}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x="196" y="128" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  mm
                </text>

                {/* Movable thimble shifting by extension */}
                <g
                  style={{
                    transform: `translateX(${clamp(extensionMm * 44, 0, 132)}px)`,
                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <rect x="40" y="56" width="68" height="56" rx="4" fill="#334155" stroke="#f59e0b" strokeWidth="1.8" />
                  <line x1="48" y1="62" x2="48" y2="106" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 3" />
                  <line x1="90" y1="60" x2="90" y2="108" stroke="#64748b" strokeWidth="1.2" />
                  <polygon points="40,84 47,80 47,88" fill="#f59e0b" />
                </g>

                {/* Live digital extension readout */}
                <rect x="42" y="144" width="202" height="42" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                <text
                  x="143"
                  y="171"
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="18"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  e = {extensionMm.toFixed(3)} mm
                </text>
              </g>
              </HighlightGroup>
              )}

              {/* Apparatus Labels */}
              <g fontSize="13.5" fontWeight="600">
                <text x="276" y="136" textAnchor="end" fill="#cbd5e1">
                  {SEARLES_TEXTS.labels.referenceWire}
                </text>
                <text x="444" y="136" textAnchor="start" fill="#fde68a">
                  {SEARLES_TEXTS.labels.testWire}
                </text>
                <text x="242" y="260" textAnchor="end" fill="#e2e8f0">
                  {SEARLES_TEXTS.labels.frame}
                </text>
                {!isPhone && (
                <>
                <text x="478" y="346" textAnchor="start" fill="#fde68a" fontSize="11">
                  Added M = {loadKg.toFixed(1)} kg (+{DEAD_LOAD_KG.toFixed(1)} kg Dead)
                </text>
                <text x="360" y="446" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  L = {SEARLES_L_CM} cm · r = {SEARLES_R_CM} cm · Dead Load = {DEAD_LOAD_KG.toFixed(1)} kg
                </text>
                </>
                )}
              </g>
            </svg>
        </ApparatusDiagramFrame>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          {/* Loading vs Unloading Cycle Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <span className="text-xs font-medium text-slate-300">
              Load Cycle:
            </span>
            <div className="inline-flex rounded-lg border border-slate-700 bg-[#0b1120] p-0.5">
              <button
                type="button"
                data-testid="sr-cycle-loading"
                onClick={() => setLoadCycle('loading')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  loadCycle === 'loading'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Loading ↑
              </button>
              <button
                type="button"
                data-testid="sr-cycle-unloading"
                onClick={() => setLoadCycle('unloading')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  loadCycle === 'unloading'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Unloading ↓
              </button>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[15px] md:text-sm font-medium text-slate-200">
                Added Load M (kg){' '}
                <span className="text-xs text-slate-400">
                  [excluding {DEAD_LOAD_KG.toFixed(1)} kg dead load]
                </span>
              </span>
              <span className="text-sm font-mono font-semibold text-amber-400 tabular-nums">
                M = {loadKg.toFixed(1)} kg (Total {(loadKg + DEAD_LOAD_KG).toFixed(1)} kg)
              </span>
            </div>

            <div className="flex items-center gap-2.5 md:gap-3">
              <button
                type="button"
                onClick={() => handleLoadStep(-LOAD_STEP_KG)}
                disabled={loadKg <= MIN_LOAD_KG}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
                0.5 kg
              </button>
              <button
                type="button"
                onClick={() => handleLoadStep(LOAD_STEP_KG)}
                disabled={loadKg >= MAX_LOAD_KG}
                data-testid="sr-add-weight"
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                0.5 kg
              </button>
            </div>

            <input
              type="range"
              aria-label="Added Load M (kg) above 1.0 kg dead load"
              data-testid="sr-load-slider"
              min={MIN_LOAD_KG}
              max={MAX_LOAD_KG}
              step={LOAD_STEP_KG}
              value={loadKg}
              onChange={(e) => setLoadKg(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {nearElasticLimit && (
            <div
              role="alert"
              data-testid="sr-elastic-limit-warning"
              className="flex items-start gap-2 rounded-lg border border-red-500/50 bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-red-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Elastic Limit Warning: Added load M = {loadKg.toFixed(1)} kg is close to the wire&apos;s elastic limit (≈ 5.0 kg). Adding more load can cause permanent set.
              </span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">Added M (kg)</div>
              <div className="text-base font-mono font-semibold text-amber-400 tabular-nums mt-0.5">
                {loadKg.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">e (mm)</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {extensionMm.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Dead / L / r</div>
              <div className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tabular-nums mt-1">
                1kg · 200cm · 0.025cm
              </div>
            </div>
          </div>

          {warningMsg && (
            <div
              role="alert"
              data-testid="sr-warning"
              className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              {warningMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="sr-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {SEARLES_TEXTS.addReadingButton} ({loadCycle === 'loading' ? 'Loading ↑' : 'Unloading ↓'})
          </button>

          <NoiseNotice toleranceText="±0.015 mm" />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">{SEARLES_TEXTS.tableHeading}</h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Cycle</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">M<span className="hidden sm:inline"> (kg)</span></th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">e<span className="hidden sm:inline"> (mm)</span></th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Y<span className="hidden sm:inline"> (Pa)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {SEARLES_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4">
                        <span
                          className={
                            (r.cycle ?? 'loading') === 'unloading'
                              ? 'text-sky-300 font-semibold'
                              : 'text-amber-300 font-semibold'
                          }
                        >
                          {(r.cycle ?? 'loading') === 'unloading' ? '↓ Unload' : '↑ Load'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-100">{r.loadKg.toFixed(1)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">{r.extensionMm.toFixed(3)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 font-semibold text-amber-400">{formatSciPa(r.calculatedYPa)}</td>
                      <td className="py-2 px-1 sm:py-3 sm:px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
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

          {/* Paired Loading & Unloading Mean Extension Summary */}
          {summary.hasUnloadingReadings && summary.pairedRows.length > 0 && (
            <div className="border-t border-slate-800 bg-[#0d1424]/80 px-4 py-3 space-y-2">
              <div className="text-xs font-semibold text-emerald-300">
                Paired Loading / Unloading Mean Extension
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[11px] sm:text-xs tabular-nums">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1.5 pr-3">M (kg)</th>
                      <th className="py-1.5 pr-3">e_load (mm)</th>
                      <th className="py-1.5 pr-3">e_unload (mm)</th>
                      <th className="py-1.5 pr-3">e_mean (mm)</th>
                      <th className="py-1.5">Y (Pa)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.pairedRows.map((row) => (
                      <tr key={row.loadKg} className="border-b border-slate-800/50 last:border-b-0 text-slate-200">
                        <td className="py-1.5 pr-3">{row.loadKg.toFixed(1)}</td>
                        <td className="py-1.5 pr-3 text-amber-300">{row.loadingMm !== null ? row.loadingMm.toFixed(3) : '—'}</td>
                        <td className="py-1.5 pr-3 text-sky-300">{row.unloadingMm !== null ? row.unloadingMm.toFixed(3) : '—'}</td>
                        <td className="py-1.5 pr-3 text-emerald-300 font-semibold">{row.meanExtensionMm.toFixed(3)}</td>
                        <td className="py-1.5 text-amber-400">{formatSciPa(row.calculatedYPa)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Live Zoomed Load vs Extension Graph */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Graph: Load (M) vs Extension (e)
            </h3>
            {!resultUnlocked && (
              <span className="text-xs font-mono text-slate-400">
                Take at least {MIN_READINGS_FOR_RESULT} readings to reveal the theoretical line
              </span>
            )}
          </div>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full h-auto block" role="img" aria-label="Load vs Extension straight line graph">
              {eTicks.map((e) => (
                <g key={e}>
                  <line x1={padL} y1={yToPx(e)} x2={GW - padR} y2={yToPx(e)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={yToPx(e) + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {e.toFixed(1)}
                  </text>
                </g>
              ))}
              {mTicks.map((m) => (
                <g key={m}>
                  <line x1={xToPx(m)} y1={padT} x2={xToPx(m)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text x={xToPx(m)} y={padT + plotH + 16} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {m}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Added Load M (kg)
              </text>
              <text x={18} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 18 ${padT + plotH / 2})`}>
                Extension e (mm)
              </text>

              {/* Student best-fit line through origin (revealed only after >= 3 distinct loads) */}
              {resultUnlocked && studentSlopeMmPerKg !== null && (
                <line
                  x1={xToPx(0)}
                  y1={yToPx(0)}
                  x2={xToPx(mMax)}
                  y2={yToPx(Math.min(eMax, studentSlopeMmPerKg * mMax))}
                  stroke="#f59e0b"
                  strokeWidth="2"
                  opacity="0.85"
                />
              )}

              {/* Theoretical Hooke's law line — revealed ONLY after >= 3 distinct loads */}
              {resultUnlocked && (
                <line
                  data-testid="searles-theory-line"
                  x1={xToPx(0)}
                  y1={yToPx(0)}
                  x2={xToPx(mMax)}
                  y2={yToPx(Math.min(eMax, calculateExtensionMm(mMax, TRUE_Y_PA)))}
                  stroke="#38bdf8"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
              )}

              {readings.length === 0 && (
                <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="11.5">
                  Add readings at different loads M to plot the M vs e straight line
                </text>
              )}

              {/* Recorded points (never clipped) */}
              {readings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(r.loadKg)}
                  cy={yToPx(r.extensionMm)}
                  r="5"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.8"
                />
              ))}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" />Recorded Points</span>
            {studentSlopeMmPerKg !== null && (
              <span className="inline-flex items-center gap-1.5 text-amber-300"><span className="w-4 h-0.5 bg-amber-400" />Student Fit</span>
            )}
            {resultUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-sky-300"><span className="w-4 h-0 border-t border-dashed border-sky-400" />Theory (Steel)</span>
            )}
          </div>
        </div>
      </section>

      {/* Section 4B: Rigidity Modulus (η) & Poisson's Ratio (σ) via Torsional Oscillation */}
      <section id="rigidity-poisson" className="scroll-mt-20 space-y-3" data-testid="searles-rigidity-section">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                Rigidity Modulus (η) &amp; Poisson&apos;s Ratio (σ)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Suspend the brass cylinder (I = {TORSION_INERTIA_KGM2.toExponential(1)} kg·m², r = {SEARLES_R_CM} cm) from the same steel wire, measure torsional period T, and calculate η and σ = Y/(2η) − 1.
              </p>
            </div>
            <ConfirmClearButton count={torsionReadings.length} onConfirm={handleClearTorsion} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-300">
                Torsion Wire Length Lₜ (cm):
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {TORSION_LENGTH_OPTIONS_CM.map((len) => (
                  <button
                    key={len}
                    type="button"
                    data-testid={`sr-torsion-len-${len}`}
                    onClick={() => {
                      setTorsionLengthCm(len);
                      setTorsionWarning(null);
                    }}
                    className={`min-h-[40px] rounded-lg border font-mono text-xs font-semibold cursor-pointer ${
                      torsionLengthCm === len
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-[#0b1120] text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {len} cm
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5">
                <div className="text-[11px] font-mono text-slate-400">Period T (s)</div>
                <div
                  data-testid="sr-torsion-period-value"
                  className="text-sm font-mono font-semibold text-sky-300 tabular-nums mt-0.5"
                >
                  {capturedTorsion10s !== null
                    ? `${(capturedTorsion10s / TORSION_OSC_COUNT).toFixed(3)} s`
                    : torsionTiming
                    ? `${torsionOscCount}/${TORSION_OSC_COUNT} osc`
                    : '—'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5">
                <div className="text-[11px] font-mono text-slate-400">{TORSION_OSC_COUNT} Osc (t₁₀)</div>
                <div
                  data-testid="sr-torsion-time10-value"
                  className="text-sm font-mono font-semibold text-amber-300 tabular-nums mt-0.5"
                >
                  {capturedTorsion10s !== null
                    ? `${capturedTorsion10s.toFixed(2)} s`
                    : torsionTiming
                    ? `${torsionElapsedS.toFixed(2)} s`
                    : '—'}
                </div>
              </div>
            </div>
          </div>

          {torsionWarning && (
            <div
              role="alert"
              data-testid="sr-torsion-warning"
              className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
            >
              {torsionWarning}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="sr-time-torsion"
              onClick={handleTimeTorsion}
              disabled={torsionTiming}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-amber-500/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 disabled:opacity-60 cursor-pointer"
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
              {torsionTiming
                ? `Timing ${torsionOscCount}/${TORSION_OSC_COUNT}...`
                : `Time ${TORSION_OSC_COUNT} Oscillations`}
            </button>

            <button
              type="button"
              data-testid="sr-add-torsion-reading"
              onClick={handleAddTorsionReading}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 cursor-pointer"
            >
              <RotateCw className="w-4 h-4" aria-hidden="true" />
              Add Torsion Reading (for η)
            </button>
          </div>

          {torsionReadings.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0b1120]">
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Lₜ (cm)</th>
                    <th className="py-2 px-3">t₁₀ (s)</th>
                    <th className="py-2 px-3">T (s)</th>
                    <th className="py-2 px-3">η (Pa)</th>
                    <th className="py-2 px-3 text-right">Del</th>
                  </tr>
                </thead>
                <tbody>
                  {torsionReadings.map((tr) => (
                    <tr key={tr.id} className="border-b border-slate-800/60 last:border-b-0">
                      <td className="py-2 px-3 text-slate-400">{tr.index}</td>
                      <td className="py-2 px-3 text-slate-100">{tr.lengthCm}</td>
                      <td className="py-2 px-3 text-slate-300">{tr.time10s.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-300">{tr.periodS.toFixed(3)}</td>
                      <td className="py-2 px-3 text-emerald-400 font-semibold">{formatSciPa(tr.calculatedEtaPa)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteTorsion(tr.id)}
                          aria-label={`Delete torsion reading #${tr.index}`}
                          className="inline-flex items-center justify-center w-7 h-7 rounded text-slate-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Live Rigidity & Poisson Ratio readout cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-center font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="text-[11px] text-slate-400">Rigidity Modulus η = 8πILₜ / (r⁴T²)</div>
              <div data-testid="sr-eta-value" className="text-sm sm:text-base font-semibold text-emerald-400 mt-1">
                {torsionUnlocked && elasticSummary.averageEtaPa !== null
                  ? formatSciPa(elasticSummary.averageEtaPa)
                  : `— (Take ${MIN_READINGS_FOR_RESULT} distinct torsion lengths)`}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="text-[11px] text-slate-400">Poisson&apos;s Ratio σ = Y / (2η) − 1</div>
              <div data-testid="sr-sigma-value" className="text-sm sm:text-base font-semibold text-amber-300 mt-1">
                {resultUnlocked && torsionUnlocked && elasticSummary.poissonSigma !== null
                  ? `${elasticSummary.poissonSigma.toFixed(3)}`
                  : '— (Unlock both Y and η first)'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={SEARLES_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        readingsCount={distinctLoadCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        requirementLabel="distinct added loads (for Y)"
        items={[
          {
            label: 'Young’s Modulus Y',
            value: resultUnlocked && summary.averageYPa !== null ? formatSciPa(summary.averageYPa) : '—',
            subValue: resultUnlocked && summary.percentError !== null ? `(${summary.percentError.toFixed(2)}% vs Y₀ = ${formatSciPa(TRUE_Y_PA)})` : undefined,
            tone: 'amber',
          },
          {
            label: 'Rigidity Modulus η',
            value: torsionUnlocked && elasticSummary.averageEtaPa !== null ? formatSciPa(elasticSummary.averageEtaPa) : '—',
            subValue:
              torsionUnlocked && elasticSummary.etaPercentError !== null
                ? `(${elasticSummary.etaPercentError.toFixed(2)}% vs η₀ = ${formatSciPa(TRUE_ETA_PA)})`
                : `Take ${MIN_READINGS_FOR_RESULT} distinct torsion lengths`,
            tone: 'emerald',
          },
          {
            label: "Poisson's Ratio σ",
            value: resultUnlocked && torsionUnlocked && elasticSummary.poissonSigma !== null ? elasticSummary.poissonSigma.toFixed(3) : '—',
            subValue:
              resultUnlocked && torsionUnlocked && elasticSummary.sigmaPercentError !== null
                ? `(${elasticSummary.sigmaPercentError.toFixed(2)}% vs σ₀ = ${TRUE_POISSON_SIGMA.toFixed(2)})`
                : 'Requires both Y and η unlocked',
            tone: 'sky',
          },
        ]}
        discussion={
          resultUnlocked && summary.averageYPa !== null ? (
            <p>
              Discussion: Standard values for steel wire are Y₀ = {formatSciPa(TRUE_Y_PA)}, η₀ = {formatSciPa(TRUE_ETA_PA)}, and Poisson&apos;s ratio σ₀ ≈ {TRUE_POISSON_SIGMA.toFixed(2)}. Your measured average is Y = {formatSciPa(summary.averageYPa)} (error {summary.percentError?.toFixed(2)}%)
              {torsionUnlocked && elasticSummary.averageEtaPa !== null && ` · η = ${formatSciPa(elasticSummary.averageEtaPa)}`}
              {torsionUnlocked && elasticSummary.poissonSigma !== null && ` · σ = ${elasticSummary.poissonSigma.toFixed(3)}`}.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SEARLES_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={SEARLES_TEXTS.vivaHeading} questions={SEARLES_VIVA} />
    </ExperimentShell>
  );
};
