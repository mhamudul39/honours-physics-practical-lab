import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ApparatusDiagramFrame } from '../components/ApparatusDiagramFrame';
import { MobileReadoutPanel } from '../components/MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import {
  ArrowDownUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import { COMPOUND_REPORT, COMPOUND_TEXTS, COMPOUND_VIVA } from '../data/content/compound';
import {
  BAR_LENGTH_CM,
  CompoundReading,
  OSCILLATIONS_COUNT,
  PIVOT_HOLES_CM,
  PivotSide,
  TRUE_G_MS2,
  TRUE_K_CM,
  TRUE_K_DISPLAY_CM,
  buildCompoundCurveBranches,
  calculateCompoundPeriodS,
  computeCompoundSummary,
  createCompoundReading,
  getTheoreticalMinPeriodS,
  isValidPivotHoleCm,
  roundTo,
  sampleStopwatchNoiseS,
  snapToPivotHoleCm,
} from '../utils/compoundPendulum';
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
import { buildAlignedAxis } from '../utils/graphAxis';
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

interface CompoundPendulumPageProps {
  onBackHome: () => void;
}

const HOLE_PRESETS_CM = PIVOT_HOLES_CM;
const STANDARD_BAR_HOLES_CM = PIVOT_HOLES_CM;

export const CompoundPendulumPage: React.FC<CompoundPendulumPageProps> = ({
  onBackHome,
}) => {
  const isPhone = useIsPhone();
  const initialSettings = useMemo(
    () =>
      loadInitialSettings('compound-pendulum', {
        pivotLCm: 25,
        pivotSide: 'above' as PivotSide,
        refPeriodOverride: undefined as number | undefined,
      }),
    []
  );
  const [pivotLCm, setPivotLCm] = useState<number>(() => snapToPivotHoleCm(initialSettings.pivotLCm));
  const [pivotSide, setPivotSide] = useState<PivotSide>(initialSettings.pivotSide);
  const [isSwinging, setIsSwinging] = useState<boolean>(true);

  // Stopwatch state
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);
  const [stopwatchSec, setStopwatchSec] = useState<number>(0);
  const [oscillationCount, setOscillationCount] = useState<number>(0);
  const [captured20Sec, setCaptured20Sec] = useState<number | null>(null);

  // Recorded table & interactive conjugate line T (persisted in localStorage)
  const [readings, setReadings, clearReadings] =
    useExperimentReadings<CompoundReading>('compound-pendulum', {
      dedupeKey: (r) => `${r.side}:${r.lCm.toFixed(1)}`,
    });
  const [refPeriodOverride, setRefPeriodOverride] = useState<number | undefined>(
    initialSettings.refPeriodOverride
  );
  const skipNextSettingsSaveRef = useRef<boolean>(false);
  usePersistExperimentSettings(
    'compound-pendulum',
    { pivotLCm, pivotSide, refPeriodOverride },
    skipNextSettingsSaveRef
  );
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));
  const pendulumGroupRef = useRef<SVGGElement | null>(null);

  const exactPeriodS = useMemo(
    () => calculateCompoundPeriodS(pivotLCm, TRUE_G_MS2, TRUE_K_CM),
    [pivotLCm]
  );
  const theoreticalTMinS = useMemo(() => getTheoreticalMinPeriodS(), []);
  const signedLCm = pivotSide === 'above' ? pivotLCm : -pivotLCm;

  const distinctSettingCount = useMemo(() => {
    const keys = new Set(readings.map((r) => `${r.side}:${r.lCm.toFixed(1)}`));
    return keys.size;
  }, [readings]);

  const summary = useMemo(
    () => computeCompoundSummary(readings, refPeriodOverride, TRUE_G_MS2, TRUE_K_CM),
    [readings, refPeriodOverride]
  );
  const resultUnlocked = hasEnoughReadings(distinctSettingCount);

  // Refs for unified pendulum + stopwatch simulation clock
  const periodRef = useRef<number>(exactPeriodS);
  periodRef.current = exactPeriodS;
  const pivotLCmRef = useRef<number>(pivotLCm);
  pivotLCmRef.current = pivotLCm;
  const pivotSideRef = useRef<PivotSide>(pivotSide);
  pivotSideRef.current = pivotSide;
  const readingsRef = useRef<CompoundReading[]>(readings);
  readingsRef.current = readings;
  const isSwingingRef = useRef<boolean>(isSwinging);
  isSwingingRef.current = isSwinging;
  const stopwatchRunningRef = useRef<boolean>(stopwatchRunning);
  stopwatchRunningRef.current = stopwatchRunning;
  const timeScaleRef = useRef<number>(1);
  const phaseRadRef = useRef<number>(0);
  const swElapsedRef = useRef<number>(0);

  // Reset stopwatch & captured reading cleanly whenever pivot position or side changes
  useEffect(() => {
    setCaptured20Sec(null);
    setWarningMsg(null);
    setStopwatchRunning(false);
    stopwatchRunningRef.current = false;
    timeScaleRef.current = 1;
    swElapsedRef.current = 0;
    setStopwatchSec(0);
    setOscillationCount(0);
  }, [pivotLCm, pivotSide]);

  // Single unified RAF loop: pendulum swing, stopwatch, and oscillation count stay strictly in sync
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const realDt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      const dt = realDt * timeScaleRef.current;

      if (isSwingingRef.current) {
        const T = periodRef.current;
        phaseRadRef.current += ((2 * Math.PI) / T) * dt;
        const deg = 4.6 * Math.sin(phaseRadRef.current);
        if (pendulumGroupRef.current) {
          pendulumGroupRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
        }

        if (stopwatchRunningRef.current) {
          swElapsedRef.current += dt;
          const completed = Math.floor(swElapsedRef.current / T);
          if (completed >= OSCILLATIONS_COUNT) {
            const measured = roundTo(
              OSCILLATIONS_COUNT * T + sampleStopwatchNoiseS(),
              2
            );
            swElapsedRef.current = measured;
            stopwatchRunningRef.current = false;
            timeScaleRef.current = 1;
            setStopwatchSec(measured);
            setOscillationCount(OSCILLATIONS_COUNT);
            setCaptured20Sec(measured);
            setStopwatchRunning(false);
            setWarningMsg(null);
          } else {
            setStopwatchSec(swElapsedRef.current);
            setOscillationCount(completed);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleTime20Helper = () => {
    if (!isValidPivotHoleCm(pivotLCm)) {
      setWarningMsg(
        'Pivot can only be placed at a drilled hole (15, 20, 25, 30, 35, or 40 cm from CG).'
      );
      return;
    }
    const isDup = hasDuplicateSetting(
      readings,
      (r) => r.side === pivotSide && Math.abs(r.lCm - pivotLCm) < 0.05
    );
    if (isDup) {
      setWarningMsg(DUPLICATE_SETTING_WARNING);
      return;
    }
    setWarningMsg(null);
    setCaptured20Sec(null);
    swElapsedRef.current = 0;
    phaseRadRef.current = 0;
    setStopwatchSec(0);
    setOscillationCount(0);
    // Run live accelerated swing & stopwatch so 20 oscillations visibly count 1..20 (~3.5-4.5 s real time); user then presses Add Reading
    timeScaleRef.current = 9;
    setIsSwinging(true);
    isSwingingRef.current = true;
    setStopwatchRunning(true);
    stopwatchRunningRef.current = true;
  };

  const handleResetStopwatch = () => {
    setStopwatchRunning(false);
    stopwatchRunningRef.current = false;
    timeScaleRef.current = 1;
    swElapsedRef.current = 0;
    setStopwatchSec(0);
    setOscillationCount(0);
    setCaptured20Sec(null);
  };

  const handleAddReading = () => {
    if (!isValidPivotHoleCm(pivotLCm)) {
      setWarningMsg(
        'Pivot can only be placed at a drilled hole (15, 20, 25, 30, 35, or 40 cm from CG).'
      );
      return;
    }
    if (stopwatchRunning) {
      setWarningMsg(
        `Timing in progress (${oscillationCount}/${OSCILLATIONS_COUNT} oscillations). Wait for all ${OSCILLATIONS_COUNT} oscillations to finish before recording.`
      );
      return;
    }
    if (captured20Sec === null) {
      setWarningMsg(
        `Time ${OSCILLATIONS_COUNT} oscillations first using "Time 20 Oscillations" or the stopwatch before adding a reading.`
      );
      return;
    }
    const isDup = hasDuplicateSetting(
      readings,
      (r) => r.side === pivotSide && Math.abs(r.lCm - pivotLCm) < 0.05
    );
    if (isDup) {
      setWarningMsg(DUPLICATE_SETTING_WARNING);
      return;
    }
    setWarningMsg(null);

    const seq = nextSeqRef.current++;
    const id = `cp-${Date.now()}-${seq}`;
    const reading = createCompoundReading(id, readings.length + 1, pivotLCm, pivotSide, {
      measuredTime20s: captured20Sec,
    });
    setReadings((prev) => [...prev, { ...reading, index: prev.length + 1 }]);
    setCaptured20Sec(null);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, idx) => ({ ...r, index: idx + 1 }))
    );
  };

  const handleClearReadings = () => {
    skipNextSettingsSaveRef.current = true;
    clearReadings();
    nextSeqRef.current = 1;
    setRefPeriodOverride(undefined);
    setWarningMsg(null);
    handleResetStopwatch();
  };

  // Calculation steps from student readings (never leak g or k before >=3 distinct settings)
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    if (resultUnlocked && summary.method === 'conjugate' && summary.conjugate) {
      const c = summary.conjugate;
      const lMeters = (c.equivalentLengthCm / 100).toFixed(4);
      return [
        {
          title: `1. Conjugate Points at T = ${c.refPeriodS.toFixed(3)} s`,
          expression: `From T vs ℓ graph: inner ℓ₁ = ${c.l1Cm.toFixed(2)} cm, outer ℓ₂ = ${c.l2Cm.toFixed(2)} cm (same T)`,
          result: `ℓ₁ = ${c.l1Cm.toFixed(2)} cm, ℓ₂ = ${c.l2Cm.toFixed(2)} cm`,
        },
        {
          title: '2. Equivalent Simple Pendulum Length (L)',
          expression: `L = ℓ₁ + ℓ₂ = ${c.l1Cm.toFixed(2)} + ${c.l2Cm.toFixed(2)} cm`,
          result: `L = ${c.equivalentLengthCm.toFixed(2)} cm (${lMeters} m)`,
        },
        {
          title: '3. Gravitational Acceleration (g)',
          expression: `g = 4π²L / T² = 4π² × ${lMeters} / (${c.refPeriodS.toFixed(3)})²`,
          result: `g = ${c.calculatedG.toFixed(3)} m/s²`,
        },
        {
          title: '4. Radius of Gyration (k)',
          expression: `k = √(ℓ₁ · ℓ₂) = √(${c.l1Cm.toFixed(2)} × ${c.l2Cm.toFixed(2)})`,
          result: `k = ${c.calculatedKCm.toFixed(2)} cm`,
        },
      ];
    }

    // Individual period steps only while collecting readings
    return readings.map((r) => {
      return {
        title: `Reading #${r.index} (ℓ = ${r.side === 'above' ? '+' : '−'}${r.lCm.toFixed(1)} cm)`,
        expression: `t₂₀ = ${r.time20s.toFixed(2)} s → T = t₂₀ / 20 = ${r.periodS.toFixed(3)} s`,
        result: `T = ${r.periodS.toFixed(3)} s`,
      };
    });
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked) {
      return [];
    }
    if (summary.method !== 'conjugate' || summary.calculatedG === null || summary.gPercentError === null) {
      return [
        'To find g and k by the conjugate graph method, take readings from both regions: at least one inner hole (ℓ ≤ 25 cm) and one outer hole (ℓ ≥ 30 cm).',
      ];
    }
    const lines = [
      `g = ${summary.calculatedG.toFixed(3)} m/s²  |  Error vs 9.81 m/s² = ${summary.gPercentError.toFixed(2)}%`,
    ];
    if (summary.calculatedKCm !== null && summary.kPercentError !== null) {
      lines.push(
        `k = ${summary.calculatedKCm.toFixed(2)} cm  |  Error vs ${TRUE_K_DISPLAY_CM} cm = ${summary.kPercentError.toFixed(2)}%`
      );
    }
    return lines;
  }, [resultUnlocked, summary]);

  // Precompute theoretical T vs ℓ curves (only displayed as reference once result is unlocked)
  const curveBranches = useMemo(() => buildCompoundCurveBranches(TRUE_G_MS2, TRUE_K_CM), []);

  // Active conjugate points ONLY from student readings (never pre-drawn from theory before measurement)
  const activeConjugate = useMemo(() => {
    if (!resultUnlocked || !summary.conjugate) return null;
    return {
      isStudentFit: true,
      refPeriodS: summary.conjugate.refPeriodS,
      minRefPeriodS: summary.conjugate.minRefPeriodS,
      maxRefPeriodS: summary.conjugate.maxRefPeriodS,
      l1Cm: summary.conjugate.l1Cm,
      l2Cm: summary.conjugate.l2Cm,
      equivalentLengthCm: summary.conjugate.equivalentLengthCm,
    };
  }, [resultUnlocked, summary.conjugate]);

  // Student-recorded polyline branches sorted by signed ℓ
  const studentPosLine = useMemo(
    () => [...readings].filter((r) => r.side === 'above').sort((a, b) => a.signedLCm - b.signedLCm),
    [readings]
  );
  const studentNegLine = useMemo(
    () => [...readings].filter((r) => r.side === 'below').sort((a, b) => a.signedLCm - b.signedLCm),
    [readings]
  );

  // SVG Apparatus geometry
  // Wall bracket & knife edge fixed at (310, 128). 100 cm bar scaled at 2.35 px/cm (235 px long).
  const pivotX = 310;
  const pivotY = 128;
  const pxPerCm = 2.35;
  const halfBarPx = (BAR_LENGTH_CM / 2) * pxPerCm; // 117.5 px
  // CG always hangs BELOW the knife edge at y = pivotY + ℓ * pxPerCm
  const cgLocalY = pivotLCm * pxPerCm;
  const barTopLocalY = cgLocalY - halfBarPx;
  const barBottomLocalY = cgLocalY + halfBarPx;

  // Graph SVG geometry — auto-scaled with equal-step ticks covering full axis range and clear y-axis label margin
  const GW = 640;
  const GH = 290;
  const padL = 68;
  const padR = 22;
  const padT = 22;
  const padB = 44;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const xMin = -50;
  const xMax = 50;
  const xTicks = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];

  const { yMin, yMax, yTicks } = useMemo(() => {
    const vals = readings.map((r) => r.periodS);
    if (activeConjugate) vals.push(activeConjugate.refPeriodS);
    if (resultUnlocked) vals.push(theoreticalTMinS);
    if (vals.length === 0) {
      const axis = buildAlignedAxis(1.4, 2.0, 6, { fixedStep: 0.1 });
      return { yMin: axis.min, yMax: axis.max, yTicks: axis.ticks };
    }
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const minBound = Math.min(1.45, Math.max(1.0, lo - 0.05));
    const maxBound = Math.max(1.95, hi + 0.05);
    const axis = buildAlignedAxis(minBound, maxBound, 5, { minSpan: 0.4 });
    return { yMin: axis.min, yMax: axis.max, yTicks: axis.ticks };
  }, [readings, activeConjugate, resultUnlocked, theoreticalTMinS]);

  const xToPx = (signedL: number) => padL + ((signedL - xMin) / (xMax - xMin)) * plotW;
  const yToPx = (t: number) => padT + plotH - ((t - yMin) / (yMax - yMin)) * plotH;

  const positiveCurvePath = useMemo(() => {
    const pts = curveBranches.positive.filter((p) => p.periodS >= yMin && p.periodS <= yMax);
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p.signedLCm).toFixed(1)} ${yToPx(p.periodS).toFixed(1)}`)
      .join(' ');
  }, [curveBranches.positive, yMin, yMax]);

  const negativeCurvePath = useMemo(() => {
    const pts = curveBranches.negative.filter((p) => p.periodS >= yMin && p.periodS <= yMax);
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p.signedLCm).toFixed(1)} ${yToPx(p.periodS).toFixed(1)}`)
      .join(' ');
  }, [curveBranches.negative, yMin, yMax]);

  return (
    <ExperimentShell
      experimentId="compound-pendulum"
      title={COMPOUND_TEXTS.title}
      subtitle={COMPOUND_TEXTS.subtitle}
      printButtonLabel={COMPOUND_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="T = 2π√((k² + ℓ²) / (g·ℓ))  ·  L = ℓ₁ + ℓ₂  ·  g = 4π²L / T²  ·  k = √(ℓ₁·ℓ₂)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="cp-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{COMPOUND_REPORT.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={COMPOUND_TEXTS.title}
          subtitle={COMPOUND_TEXTS.subtitle}
          tableHeading={COMPOUND_TEXTS.tableHeading}
          content={COMPOUND_REPORT}
          columns={['#', 'Side', 'ℓ (cm)', 't₂₀ (s)', 'T (s)']}
          rows={readings.map((r) => [
            r.index,
            r.side === 'above' ? 'Above CG (+)' : 'Below CG (−)',
            r.lCm.toFixed(1),
            r.time20s.toFixed(2),
            r.periodS.toFixed(3),
          ])}
          graph={{
            title: 'Time Period T (s) vs Pivot Distance ℓ from CG (cm)',
            xLabel: 'Distance from CG, ℓ (cm)',
            yLabel: 'Time Period T (s)',
            xDomain: [-50, 50],
            yDomain: [1.4, 2.05],
            emptyNote: 'Add readings above and below CG to display the symmetric T vs ℓ graph here.',
            series: [
              {
                name: 'Above CG (+ℓ)',
                kind: 'line',
                color: '#0f172a',
                points: readings
                  .filter((r) => r.side === 'above')
                  .map((r) => ({ x: r.lCm, y: r.periodS })),
              },
              {
                name: 'Below CG (−ℓ)',
                kind: 'line',
                color: '#0369a1',
                points: readings
                  .filter((r) => r.side === 'below')
                  .map((r) => ({ x: -r.lCm, y: r.periodS })),
              },
            ],
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Calculated g',
              value:
                resultUnlocked && summary.calculatedG !== null
                  ? `${summary.calculatedG.toFixed(3)} m/s² (${summary.gPercentError?.toFixed(2)}% err)`
                  : '—',
            },
            {
              label: 'Radius of Gyration k',
              value:
                resultUnlocked && summary.calculatedKCm !== null
                  ? `${summary.calculatedKCm.toFixed(2)} cm (${summary.kPercentError?.toFixed(2)}% err)`
                  : '—',
            },
            {
              label: 'Min Observed T',
              value:
                resultUnlocked && summary.minObservedPeriodS !== null
                  ? `${summary.minObservedPeriodS.toFixed(3)} s`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-amber-400">
                ℓ:{pivotSide === 'above' ? '+' : '−'}
                {pivotLCm.toFixed(0)}
              </span>
              <span className="text-sky-300">
                {captured20Sec !== null
                  ? `T:${(captured20Sec / OSCILLATIONS_COUNT).toFixed(2)}s`
                  : `${oscillationCount}/${OSCILLATIONS_COUNT}`}
              </span>
            </div>
            <div
              role="group"
              aria-label="Select drilled hole distance from CG (cm)"
              className="grid grid-cols-6 gap-1 flex-1 min-w-0"
            >
              {HOLE_PRESETS_CM.map((val) => {
                const active = Math.abs(pivotLCm - val) < 0.05;
                return (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={active}
                    data-testid={`cp-mobile-hole-${val}`}
                    onClick={() => setPivotLCm(val)}
                    className={`min-h-[34px] rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPivotSide((s) => (s === 'above' ? 'below' : 'above'))}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 shrink-0 whitespace-nowrap cursor-pointer"
            >
              <ArrowDownUp className="w-3.5 h-3.5" aria-hidden="true" />
              {pivotSide === 'above' ? '+CG' : '−CG'}
            </button>
            <button
              type="button"
              onClick={() => setIsSwinging((s) => !s)}
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 shrink-0 cursor-pointer"
              aria-label={isSwinging ? 'Pause swing' : 'Start swing'}
            >
              {isSwinging ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="mobile-add-reading-btn"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COMPOUND_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Apparatus Setup & Live Simulation */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {COMPOUND_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Uniform Bar Length = {BAR_LENGTH_CM} cm · CG at 50 cm
          </span>
        </div>

        <ApparatusDiagramFrame
          title="Compound Bar Pendulum Apparatus"
          testIdPrefix="compound-pendulum-diagram"
          mobilePanel={
            <MobileReadoutPanel
              title="Stopwatch & Status"
              statusText={
                stopwatchRunning
                  ? `Counting ${oscillationCount}/${OSCILLATIONS_COUNT}`
                  : isSwinging
                  ? 'Swinging (SHM)'
                  : 'Paused'
              }
              statusColor={isSwinging ? '#10b981' : '#f59e0b'}
              items={[
                {
                  label: 'Stopwatch',
                  value: `${stopwatchSec.toFixed(2)} s`,
                  color: stopwatchRunning ? '#34d399' : '#fbbf24',
                },
                {
                  label: 'Oscillations',
                  value: `${oscillationCount} / ${OSCILLATIONS_COUNT}`,
                  color: '#38bdf8',
                },
                {
                  label: 'Period T',
                  value:
                    captured20Sec !== null
                      ? `${(captured20Sec / OSCILLATIONS_COUNT).toFixed(3)} s`
                      : stopwatchRunning
                      ? 'Timing...'
                      : '—',
                  color: '#fbbf24',
                },
                {
                  label: 'Pivot Side',
                  value: pivotSide === 'above' ? 'Above CG (+ℓ)' : 'Below CG (−ℓ)',
                  color: '#e2e8f0',
                },
              ]}
            />
          }
        >
          <svg
            viewBox={isPhone ? '22 18 470 372' : '22 18 716 372'}
            className="block w-full h-auto select-none"
            role="img"
            aria-label="Compound Pendulum apparatus simulation"
          >
            <defs>
              <linearGradient id="cp-bar-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="45%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              <linearGradient id="cp-wall-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="760" height="390" fill="#0b1120" />

            {/* Subtle vertical equilibrium reference line */}
            <line
              x1={pivotX}
              y1="26"
              x2={pivotX}
              y2="375"
              stroke="#334155"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Wall Bracket */}
            <HighlightGroup partKey="wallBracket">
              <rect
                x="185"
                y="112"
                width="250"
                height="16"
                rx="3"
                fill="url(#cp-wall-grad)"
                stroke="#64748b"
                strokeWidth="1.4"
              />
              <rect x="185" y="96" width="22" height="52" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
              <rect x="413" y="96" width="22" height="52" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
              <circle cx="196" cy="108" r="3" fill="#94a3b8" />
              <circle cx="424" cy="108" r="3" fill="#94a3b8" />
              <text
                x="185"
                y="78"
                textAnchor="start"
                fill="#cbd5e1"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                Wall Bracket
              </text>
            </HighlightGroup>

            {/* Metre Scale beside the pendulum */}
            <HighlightGroup partKey="meterScale">
              <g transform="translate(72, 86)">
                <rect x="0" y="0" width="24" height="248" rx="3" fill="#fde68a" fillOpacity="0.14" stroke="#f59e0b" strokeOpacity="0.65" strokeWidth="1.2" />
                {Array.from({ length: 11 }).map((_, idx) => {
                  const y = 8 + idx * 23.2;
                  return (
                    <g key={idx}>
                      <line x1="12" y1={y} x2="24" y2={y} stroke="#fbbf24" strokeWidth="1.2" />
                      <text x="-6" y={y + 3.5} textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                        {idx * 10}
                      </text>
                    </g>
                  );
                })}
                <text x="12" y="264" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  Metre Scale (cm)
                </text>
              </g>
            </HighlightGroup>

            {/* Swinging Compound Pendulum Bar (rotates around knife edge pivot) */}
            <g transform={`translate(${pivotX}, ${pivotY})`}>
              <g ref={pendulumGroupRef} style={{ transformOrigin: '0px 0px' }}>
                <HighlightGroup partKey="bar">
                  {/* Uniform 100 cm metal bar — physically flips 180° when pivoted Below CG */}
                  <rect
                    x="-11"
                    y={barTopLocalY}
                    width="22"
                    height={BAR_LENGTH_CM * pxPerCm}
                    rx="4"
                    fill="url(#cp-bar-grad)"
                    stroke="#334155"
                    strokeWidth="1.5"
                  />

                  {/* Colored End-A (amber, 0 cm) and End-B (sky, 100 cm) bands that flip upside down */}
                  <rect
                    x="-11"
                    y={barTopLocalY}
                    width="22"
                    height="18"
                    rx="3"
                    fill={pivotSide === 'above' ? '#f59e0b' : '#0284c7'}
                  />
                  <rect
                    x="-11"
                    y={barBottomLocalY - 18}
                    width="22"
                    height="18"
                    rx="3"
                    fill={pivotSide === 'above' ? '#0284c7' : '#f59e0b'}
                  />

                  {/* Half-bar tint showing A-half vs B-half flipped visually */}
                  <rect
                    x="-10"
                    y={pivotSide === 'above' ? barTopLocalY + 18 : cgLocalY}
                    width="4"
                    height={halfBarPx - 18}
                    fill="#f59e0b"
                    fillOpacity="0.45"
                  />
                  <rect
                    x="-10"
                    y={pivotSide === 'above' ? cgLocalY : barTopLocalY + 18}
                    width="4"
                    height={halfBarPx - 18}
                    fill="#38bdf8"
                    fillOpacity="0.45"
                  />

                  {/* End A and End B labels (physically inverted when Below CG) */}
                  <text
                    x="0"
                    y={barTopLocalY + 12.5}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pivotSide === 'above' ? 'A' : 'B'}
                  </text>
                  <text
                    x="-16"
                    y={barTopLocalY + 12}
                    textAnchor="end"
                    fill={pivotSide === 'above' ? '#fcd34d' : '#7dd3fc'}
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pivotSide === 'above' ? '0 cm' : '100 cm'}
                  </text>
                  <text
                    x="0"
                    y={barBottomLocalY - 5.5}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pivotSide === 'above' ? 'B' : 'A'}
                  </text>
                  <text
                    x="-16"
                    y={barBottomLocalY - 5.5}
                    textAnchor="end"
                    fill={pivotSide === 'above' ? '#7dd3fc' : '#fcd34d'}
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pivotSide === 'above' ? '100 cm' : '0 cm'}
                  </text>

                  {/* Inverted orientation tag when bar is flipped */}
                  {pivotSide === 'below' && (
                    <g transform={`translate(22, ${barTopLocalY + 2})`} data-testid="cp-bar-flipped-badge">
                      <rect x="0" y="0" width="96" height="17" rx="4" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1" />
                      <text x="48" y="11.5" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        Flipped (B up)
                      </text>
                    </g>
                  )}

                  {/* Symmetrically drilled holes along both sides of CG */}
                  {STANDARD_BAR_HOLES_CM.map((hCm) => {
                    const yAbove = cgLocalY - hCm * pxPerCm;
                    const yBelow = cgLocalY + hCm * pxPerCm;
                    return (
                      <g key={hCm}>
                        <circle cx="0" cy={yAbove} r="3.4" fill="#0b1120" stroke="#475569" strokeWidth="1" />
                        <circle cx="0" cy={yBelow} r="3.4" fill="#0b1120" stroke="#475569" strokeWidth="1" />
                      </g>
                    );
                  })}

                  {/* Active pivot hole ring at (0,0) */}
                  <circle cx="0" cy="0" r="4.8" fill="#0b1120" stroke="#fbbf24" strokeWidth="1.6" />

                  {/* Centre of Gravity (CG) marker */}
                  <line x1="-16" y1={cgLocalY} x2="16" y2={cgLocalY} stroke="#10b981" strokeWidth="2" />
                  <circle cx="0" cy={cgLocalY} r="4.2" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
                  <g transform={`translate(22, ${cgLocalY - 9})`}>
                    <rect x="0" y="0" width="60" height="18" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
                    <text x="30" y="12.5" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      CG (50)
                    </text>
                  </g>

                  {/* Distance ℓ bracket from knife edge (y=0) to CG (y=cgLocalY) */}
                  <line x1="-26" y1="0" x2="-26" y2={cgLocalY} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="-31" y1="0" x2="-21" y2="0" stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="-31" y1={cgLocalY} x2="-21" y2={cgLocalY} stroke="#38bdf8" strokeWidth="1.5" />
                  <text
                    x="-34"
                    y={cgLocalY / 2 + 3.5}
                    textAnchor="end"
                    fill="#38bdf8"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    ℓ = {pivotLCm.toFixed(1)} cm
                  </text>
                </HighlightGroup>
              </g>
            </g>

            {/* Knife Edge Pivot Triangle (fixed on bracket) */}
            <HighlightGroup partKey="knifeEdge">
              <polygon
                points={`${pivotX - 10},${pivotY + 2} ${pivotX + 10},${pivotY + 2} ${pivotX},${pivotY - 12}`}
                fill="#f59e0b"
                stroke="#fef3c7"
                strokeWidth="1.2"
              />
              <circle cx={pivotX} cy={pivotY} r="2.8" fill="#0f172a" />
              <line x1={pivotX + 8} y1={pivotY - 14} x2={pivotX + 24} y2={pivotY - 40} stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="2 2" />
              <text
                x={pivotX + 28}
                y={pivotY - 42}
                fill="#fbbf24"
                fontSize="11"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                Knife Edge (Pivot)
              </text>
            </HighlightGroup>

            {/* Embedded Digital Stopwatch Panel (Desktop only) */}
            {!isPhone && (
            <HighlightGroup partKey="stopwatch">
              <g transform="translate(505, 68)">
                <rect x="0" y="0" width="224" height="176" rx="14" fill="#111827" stroke="#334155" strokeWidth="1.6" />
                <text x="112" y="24" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                  STOPWATCH
                </text>
                <rect x="18" y="36" width="188" height="58" rx="8" fill="#020617" stroke="#1e293b" strokeWidth="1.2" />
                <text
                  x="112"
                  y="73"
                  textAnchor="middle"
                  fill={stopwatchRunning ? '#34d399' : '#fbbf24'}
                  fontSize="27"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {stopwatchSec.toFixed(2)} s
                </text>

                {/* Oscillation counter pill */}
                <rect x="18" y="106" width="188" height="28" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                <text x="112" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  Oscillations: <tspan fill="#38bdf8" fontWeight="700">{oscillationCount}</tspan> / {OSCILLATIONS_COUNT}
                </text>

                {/* Current T readout — revealed only after timing completes */}
                <text x="112" y="156" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  Period T ={' '}
                  <tspan fill="#fbbf24" fontWeight="700">
                    {captured20Sec !== null
                      ? `${(captured20Sec / OSCILLATIONS_COUNT).toFixed(3)} s`
                      : stopwatchRunning
                      ? 'Timing...'
                      : '—'}
                  </tspan>
                </text>
              </g>
            </HighlightGroup>
            )}

            {/* Small-angle arc indicator near bottom */}
            <path
              d={`M ${pivotX - 30} 366 Q ${pivotX} 375 ${pivotX + 30} 366`}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x={pivotX}
              y="384"
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Amplitude &lt; 5° (SHM)
            </text>

            {/* Live status card bottom-right (Desktop only) */}
            {!isPhone && (
            <g transform="translate(505, 260)">
              <rect x="0" y="0" width="224" height="92" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1.3" />
              <text x="14" y="24" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Side: <tspan fill="#e2e8f0" fontWeight="700">{pivotSide === 'above' ? 'Above CG (+ℓ)' : 'Below CG (−ℓ)'}</tspan>
              </text>
              <text x="14" y="46" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                20 Osc:{' '}
                <tspan fill="#38bdf8" fontWeight="700">
                  {captured20Sec !== null
                    ? `${captured20Sec.toFixed(2)} s`
                    : stopwatchRunning
                    ? `${stopwatchSec.toFixed(2)} s`
                    : 'Not timed'}
                </tspan>
              </text>
              <text x="14" y="68" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Status:{' '}
                <tspan fill={isSwinging ? '#34d399' : '#fbbf24'} fontWeight="700">
                  {stopwatchRunning ? `Counting ${oscillationCount}/${OSCILLATIONS_COUNT}` : isSwinging ? 'Swinging (SHM)' : 'Paused'}
                </tspan>
              </text>
            </g>
            )}
          </svg>
        </ApparatusDiagramFrame>

        {/* Main Controls Card */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Pivot side + Hole slider */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4 space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Pivot Side of CG
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="side-above-btn"
                  onClick={() => setPivotSide('above')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    pivotSide === 'above'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  Above CG (+ℓ)
                </button>
                <button
                  type="button"
                  data-testid="side-below-btn"
                  onClick={() => setPivotSide('below')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    pivotSide === 'below'
                      ? 'bg-sky-500 text-slate-950 border-sky-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  Below CG (−ℓ)
                </button>
              </div>
            </div>

            <div className="md:col-span-8 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span id="cp-hole-selector-label" className="font-medium text-slate-200">
                  Drilled Hole Position from CG (ℓ · 5 cm spacing)
                </span>
                <span
                  data-testid="cp-selected-hole"
                  className="font-mono font-semibold text-amber-400 tabular-nums"
                >
                  {signedLCm > 0 ? `+${pivotLCm.toFixed(0)}` : `−${pivotLCm.toFixed(0)}`} cm
                </span>
              </div>
              <div
                role="group"
                aria-labelledby="cp-hole-selector-label"
                data-testid="cp-hole-selector"
                className="grid grid-cols-3 sm:grid-cols-6 gap-2"
              >
                {HOLE_PRESETS_CM.map((val) => {
                  const active = Math.abs(pivotLCm - val) < 0.05;
                  return (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={active}
                      data-testid={`cp-hole-${val}`}
                      onClick={() => setPivotLCm(val)}
                      className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {val} cm
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Readout Strip (T and t₂₀ stay hidden until 20 oscillations are timed) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Signed ℓ</div>
              <div className="text-sm sm:text-base font-mono font-semibold text-amber-400 tabular-nums">
                {signedLCm > 0 ? `+${pivotLCm.toFixed(1)}` : `−${pivotLCm.toFixed(1)}`} cm
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Measured Period T</div>
              <div
                data-testid="live-period-value"
                className="text-sm sm:text-base font-mono font-semibold text-sky-300 tabular-nums"
              >
                {captured20Sec !== null
                  ? `${(captured20Sec / OSCILLATIONS_COUNT).toFixed(3)} s`
                  : stopwatchRunning
                  ? `${oscillationCount}/${OSCILLATIONS_COUNT} osc`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">20 Osc (t₂₀)</div>
              <div
                data-testid="live-time20-value"
                className="text-sm sm:text-base font-mono font-semibold text-emerald-400 tabular-nums"
              >
                {captured20Sec !== null
                  ? `${captured20Sec.toFixed(2)} s`
                  : stopwatchRunning
                  ? `${stopwatchSec.toFixed(2)} s`
                  : '—'}
              </div>
            </div>
          </div>

          {/* Stopwatch & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSwinging((s) => !s)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500 cursor-pointer"
            >
              {isSwinging ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isSwinging ? 'Pause Swing' : 'Start Swing'}</span>
            </button>

            <button
              type="button"
              data-testid="stopwatch-toggle-btn"
              onClick={() => {
                timeScaleRef.current = 1;
                if (!stopwatchRunning && oscillationCount >= OSCILLATIONS_COUNT) {
                  swElapsedRef.current = 0;
                  setStopwatchSec(0);
                  setOscillationCount(0);
                  setCaptured20Sec(null);
                }
                setIsSwinging(true);
                setStopwatchRunning((r) => !r);
              }}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border cursor-pointer ${
                stopwatchRunning
                  ? 'border-red-500/60 bg-red-500/15 text-red-300'
                  : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
              <span>{stopwatchRunning ? 'Stop Stopwatch' : 'Start Stopwatch (1×)'}</span>
            </button>

            <button
              type="button"
              data-testid="time-20-helper-btn"
              onClick={handleTime20Helper}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 cursor-pointer"
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
              <span>
                {stopwatchRunning
                  ? `Timing ${oscillationCount}/${OSCILLATIONS_COUNT}...`
                  : 'Time 20 Oscillations'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetStopwatch}
              aria-label="Reset stopwatch"
              className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 text-xs rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {warningMsg && (
            <div
              role="alert"
              data-testid="cp-warning"
              className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              {warningMsg}
            </div>
          )}

          {captured20Sec !== null && !stopwatchRunning && (
            <div
              role="status"
              data-testid="cp-timing-ready"
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs sm:text-sm text-emerald-200"
            >
              Timing complete (t₂₀ = {captured20Sec.toFixed(2)} s, T = {(captured20Sec / OSCILLATIONS_COUNT).toFixed(3)} s). Click &quot;{COMPOUND_TEXTS.addReadingButton}&quot; below to record this row.
            </div>
          )}

          <button
            type="button"
            data-testid="cp-add-reading"
            onClick={handleAddReading}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{COMPOUND_TEXTS.addReadingButton}</span>
          </button>

          <NoiseNotice toleranceText="±0.10 s (over 20 oscillations)" />
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-lg font-semibold text-slate-100">
              {COMPOUND_TEXTS.tableHeading}
            </h2>
            <LocalSaveNote />
          </div>
          <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <table className="w-full text-left border-collapse font-mono text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0d1424] text-slate-400">
                <th className="py-2.5 px-2.5 sm:px-4">#</th>
                <th className="py-2.5 px-2 sm:px-4">Side</th>
                <th className="py-2.5 px-2 sm:px-4">ℓ (cm)</th>
                <th className="py-2.5 px-2 sm:px-4">t₂₀ (s)</th>
                <th className="py-2.5 px-2 sm:px-4">T (s)</th>
                <th className="py-2.5 px-2 sm:px-4 text-right">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center font-sans text-sm text-slate-400">
                    No readings added yet. Choose a pivot distance ℓ, click &quot;Time 20 Oscillations&quot;, and then click &quot;Add Reading&quot; to record.
                  </td>
                </tr>
              ) : (
                readings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/30">
                    <td className="py-2 px-2.5 sm:px-4 text-slate-400">{r.index}</td>
                    <td className="py-2 px-2 sm:px-4">
                      <span
                        className={
                          r.side === 'above' ? 'text-amber-400 font-semibold' : 'text-sky-300 font-semibold'
                        }
                      >
                        {r.side === 'above' ? '+CG' : '−CG'}
                      </span>
                    </td>
                    <td className="py-2 px-2 sm:px-4 text-slate-100">
                      {r.signedLCm > 0 ? `+${r.lCm.toFixed(1)}` : `−${r.lCm.toFixed(1)}`}
                    </td>
                    <td className="py-2 px-2 sm:px-4 text-slate-300">{r.time20s.toFixed(2)}</td>
                    <td className="py-2 px-2 sm:px-4 text-emerald-400 font-semibold">
                      {r.periodS.toFixed(3)}
                    </td>
                    <td className="py-2 px-2 sm:px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading #${r.index}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-400 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Zoomed T vs ℓ Graph with Student Curves & Conjugate Points */}
      <section id="graph" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-100">
            Graph: Time Period T vs Distance ℓ (T vs ℓ Graph)
          </h2>
          <span className="text-xs font-mono text-slate-400">
            {resultUnlocked
              ? `Theory reference: T_min ≈ ${theoreticalTMinS.toFixed(2)} s at ℓ = ±${TRUE_K_DISPLAY_CM} cm`
              : `Take at least ${MIN_READINGS_FOR_RESULT} readings to reveal full analysis`}
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-5 space-y-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            data-testid="compound-graph-svg"
            className="block w-full h-auto select-none"
            role="img"
            aria-label="Compound pendulum period T versus pivot distance ℓ graph"
          >
            <rect x="0" y="0" width={GW} height={GH} rx="8" fill="#0b1120" />

            {/* Horizontal grid lines & Y axis labels */}
            {yTicks.map((t) => {
              const y = yToPx(t);
              return (
                <g key={t}>
                  <line x1={padL} y1={y} x2={GW - padR} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {t.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid lines & X axis labels */}
            {xTicks.map((l) => {
              const x = xToPx(l);
              return (
                <g key={l}>
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={GH - padB}
                    stroke={l === 0 ? '#475569' : '#1e293b'}
                    strokeWidth={l === 0 ? 1.5 : 1}
                    strokeDasharray={l === 0 ? '4 3' : undefined}
                  />
                  <text
                    x={x}
                    y={GH - padB + 16}
                    textAnchor="middle"
                    fill={l === 0 ? '#e2e8f0' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {l === 0 ? 'CG' : l > 0 ? `+${l}` : `${l}`}
                  </text>
                </g>
              );
            })}

            {/* Axes border */}
            <line x1={padL} y1={padT} x2={padL} y2={GH - padB} stroke="#475569" strokeWidth="1.4" />
            <line x1={padL} y1={GH - padB} x2={GW - padR} y2={GH - padB} stroke="#475569" strokeWidth="1.4" />

            {/* Theoretical reference curves — revealed ONLY after >= 3 student readings */}
            {resultUnlocked && (
              <g data-testid="compound-theory-overlay">
                <path
                  d={negativeCurvePath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  opacity="0.55"
                />
                <path
                  d={positiveCurvePath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  opacity="0.55"
                />
                {[-TRUE_K_CM, TRUE_K_CM].map((kSigned) => {
                  const mx = xToPx(kSigned);
                  const my = yToPx(theoreticalTMinS);
                  return (
                    <g key={kSigned}>
                      <line x1={mx} y1={my} x2={mx} y2={GH - padB} stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" />
                      <circle cx={mx} cy={my} r="4" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
                    </g>
                  );
                })}
                <text
                  x={xToPx(TRUE_K_CM)}
                  y={yToPx(theoreticalTMinS) + 16}
                  textAnchor="middle"
                  fill="#34d399"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  T_min (ℓ=k)
                </text>
              </g>
            )}

            {/* Student-recorded polylines (always drawn from student data) */}
            {studentPosLine.length >= 2 && (
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                points={studentPosLine.map((r) => `${xToPx(r.signedLCm).toFixed(1)},${yToPx(r.periodS).toFixed(1)}`).join(' ')}
              />
            )}
            {studentNegLine.length >= 2 && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                points={studentNegLine.map((r) => `${xToPx(r.signedLCm).toFixed(1)},${yToPx(r.periodS).toFixed(1)}`).join(' ')}
              />
            )}

            {/* Horizontal Conjugate Points Line (drawn strictly from student readings) */}
            {activeConjugate && activeConjugate.refPeriodS <= yMax && activeConjugate.refPeriodS >= yMin && (
              <g>
                <line
                  x1={xToPx(-activeConjugate.l2Cm)}
                  y1={yToPx(activeConjugate.refPeriodS)}
                  x2={xToPx(activeConjugate.l2Cm)}
                  y2={yToPx(activeConjugate.refPeriodS)}
                  stroke="#ec4899"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                {[
                  { val: activeConjugate.l1Cm, label: 'ℓ₁' },
                  { val: activeConjugate.l2Cm, label: 'ℓ₂' },
                ].map((pt) => {
                  const px = xToPx(pt.val);
                  const py = yToPx(activeConjugate.refPeriodS);
                  return (
                    <g key={pt.label}>
                      <line x1={px} y1={py} x2={px} y2={GH - padB} stroke="#ec4899" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
                      <circle cx={px} cy={py} r="4.2" fill="#ec4899" stroke="#fdf2f8" strokeWidth="1.2" />
                      <text x={px} y={py - 8} textAnchor="middle" fill="#f472b6" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
                <circle cx={xToPx(-activeConjugate.l1Cm)} cy={yToPx(activeConjugate.refPeriodS)} r="3.5" fill="#ec4899" opacity="0.75" />
                <circle cx={xToPx(-activeConjugate.l2Cm)} cy={yToPx(activeConjugate.refPeriodS)} r="3.5" fill="#ec4899" opacity="0.75" />
                <text
                  x={xToPx(0)}
                  y={yToPx(activeConjugate.refPeriodS) - 6}
                  textAnchor="middle"
                  fill="#f472b6"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  T = {activeConjugate.refPeriodS.toFixed(3)} s · L = {activeConjugate.equivalentLengthCm.toFixed(1)} cm
                </text>
              </g>
            )}

            {/* Empty-state message inside graph */}
            {readings.length === 0 && (
              <text
                x={padL + plotW / 2}
                y={padT + plotH / 2}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
              >
                Add readings to plot the T vs ℓ graph here
              </text>
            )}

            {/* Student Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.signedLCm)}
                cy={yToPx(r.periodS)}
                r="4.8"
                fill={r.side === 'above' ? '#fbbf24' : '#38bdf8'}
                stroke="#0b1120"
                strokeWidth="1.5"
              />
            ))}

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={GH - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Distance from CG, ℓ (cm)  [← Below CG (−ℓ) | Above CG (+ℓ) →]
            </text>
            <text
              x="18"
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
              data-testid="cp-y-axis-label"
            >
              Period T (s)
            </text>
          </svg>

          {/* Interactive Conjugate Line selector + Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/80 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-slate-300 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> +ℓ (Above CG)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> −ℓ (Below CG)
              </span>
              {resultUnlocked && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Theory T_min (ℓ=k)
                </span>
              )}
              {activeConjugate && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500" /> Conjugate (ℓ₁, ℓ₂)
                </span>
              )}
            </div>

            {activeConjugate && (
              <div className="flex items-center gap-2 font-mono text-pink-300 shrink-0">
                <label htmlFor="conjugate-t-slider" className="whitespace-nowrap">
                  Conjugate T:
                </label>
                <input
                  id="conjugate-t-slider"
                  data-testid="conjugate-t-slider"
                  type="range"
                  min={activeConjugate.minRefPeriodS}
                  max={activeConjugate.maxRefPeriodS}
                  step={0.002}
                  value={activeConjugate.refPeriodS}
                  onChange={(e) => setRefPeriodOverride(roundTo(parseFloat(e.target.value), 3))}
                  className="w-24 accent-pink-500 cursor-pointer"
                />
                <span className="tabular-nums">{activeConjugate.refPeriodS.toFixed(3)}s</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="L = ℓ₁ + ℓ₂   |   g = 4π²L / T²   |   k = √(ℓ₁ · ℓ₂)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Final Result */}
      <ResultSection
        readingsCount={distinctSettingCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        locked={summary.calculatedG === null}
        lockReason="To find g and k by the conjugate graph method, record readings on both sides of k: at least one inner hole (ℓ ≤ 25 cm) and one outer hole (ℓ ≥ 30 cm)."
        items={[
          {
            label: 'Calculated g',
            value:
              resultUnlocked && summary.calculatedG !== null
                ? `${summary.calculatedG.toFixed(3)} m/s²`
                : '—',
            subValue:
              resultUnlocked && summary.gPercentError !== null
                ? `(${summary.gPercentError.toFixed(2)}% err vs g₀)`
                : undefined,
            tone: 'amber',
            testId: 'result-g-value',
          },
          {
            label: 'Radius of Gyration k',
            value:
              resultUnlocked && summary.calculatedKCm !== null
                ? `${summary.calculatedKCm.toFixed(2)} cm`
                : '—',
            subValue:
              resultUnlocked && summary.kPercentError !== null
                ? `(${summary.kPercentError.toFixed(2)}% err vs k₀)`
                : undefined,
            tone: 'emerald',
            testId: 'result-k-value',
          },
          {
            label: 'Min Observed Period (T_min)',
            value:
              resultUnlocked && summary.minObservedPeriodS !== null
                ? `${summary.minObservedPeriodS.toFixed(3)} s`
                : '—',
            tone: 'sky',
            testId: 'result-tmin-value',
          },
        ]}
        discussion={
          resultUnlocked && summary.calculatedG !== null ? (
            <p>
              Discussion: Standard reference gravitational acceleration is g₀ = {TRUE_G_MS2.toFixed(2)} m/s², theoretical radius of gyration for a uniform 100 cm bar is k₀ = 100/√12 ≈ {TRUE_K_DISPLAY_CM} cm, and minimum period is T_min ≈ {theoreticalTMinS.toFixed(2)} s. Your measured g = {summary.calculatedG.toFixed(3)} m/s² has percentage error {summary.gPercentError?.toFixed(2)}% (|g − g₀| / g₀ × 100% using reference g₀ = {TRUE_G_MS2.toFixed(2)} m/s²), and k = {summary.calculatedKCm?.toFixed(2)} cm has percentage error {summary.kPercentError?.toFixed(2)}% (|k − k₀| / k₀ × 100% using reference k₀ = {TRUE_K_CM.toFixed(2)} cm).
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={COMPOUND_REPORT.precautions} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading={COMPOUND_TEXTS.vivaHeading} questions={COMPOUND_VIVA} />
    </ExperimentShell>
  );
};
