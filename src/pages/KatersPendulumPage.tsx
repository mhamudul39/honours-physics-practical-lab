import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ApparatusDiagramFrame } from '../components/ApparatusDiagramFrame';
import { MobileReadoutPanel } from '../components/MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import { FlipVertical2, Pause, Play, Plus, RotateCcw, Timer, Trash2 } from 'lucide-react';
import { KATERS_REPORT, KATERS_TEXTS, KATERS_VIVA } from '../data/content/katers';
import {
  FIXED_HEAVY_Y_CM,
  FIXED_TOP_Y_CM,
  KATERS_LENGTH_CM,
  KATERS_MATCH_TOLERANCE_S,
  KATERS_OSC_COUNT,
  KATERS_UNMATCHED_WARNING,
  KatersReading,
  MAX_MASS_POS_CM,
  MIN_MASS_POS_CM,
  TRUE_G_MS2,
  calculateKatersPeriods,
  computeKatersSummary,
  createKatersReading,
  findKatersCrossings,
  roundTo,
  samplePeriodErrorS,
} from '../utils/katersPendulum';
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

interface KatersPendulumPageProps {
  onBackHome: () => void;
}

export const KatersPendulumPage: React.FC<KatersPendulumPageProps> = ({
  onBackHome,
}) => {
  const isPhone = useIsPhone();
  const initialSettings = useMemo(
    () =>
      loadInitialSettings('katers-pendulum', {
        massPosCm: 50,
        activeEdge: 1 as 1 | 2,
      }),
    []
  );
  const [massPosCm, setMassPosCm] = useState<number>(initialSettings.massPosCm);
  const [activeEdge, setActiveEdge] = useState<1 | 2>(initialSettings.activeEdge);
  const [isSwinging, setIsSwinging] = useState<boolean>(true);
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);
  const [stopwatchSec, setStopwatchSec] = useState<number>(0);
  const [oscillationCount, setOscillationCount] = useState<number>(0);
  const [capturedT1, setCapturedT1] = useState<number | null>(null);
  const [capturedT2, setCapturedT2] = useState<number | null>(null);
  const [readings, setReadings, clearReadings] =
    useExperimentReadings<KatersReading>('katers-pendulum');
  usePersistExperimentSettings('katers-pendulum', { massPosCm, activeEdge });
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));
  const pendulumGroupRef = useRef<SVGGElement | null>(null);

  const periodData = useMemo(
    () => calculateKatersPeriods(massPosCm, TRUE_G_MS2),
    [massPosCm]
  );
  const activePeriod = activeEdge === 1 ? periodData.t1 : periodData.t2;
  const measuredDiff =
    capturedT1 !== null && capturedT2 !== null
      ? Math.abs(capturedT1 - capturedT2)
      : null;
  const isMatched =
    measuredDiff !== null && measuredDiff <= KATERS_MATCH_TOLERANCE_S;

  const summary = useMemo(
    () => computeKatersSummary(readings, TRUE_G_MS2),
    [readings]
  );
  const distinctMatchedCount = useMemo(
    () =>
      new Set(
        readings
          .filter((r) => r.isMatched && r.calculatedG !== null)
          .map((r) => r.massPosCm.toFixed(1))
      ).size,
    [readings]
  );
  // Final result unlocks ONLY after at least 3 distinct matched readings (|T1 - T2| <= 0.015 s)
  const resultUnlocked = hasEnoughReadings(distinctMatchedCount);
  const crossings = useMemo(() => findKatersCrossings(readings), [readings]);

  const calculationSteps = useMemo<CalculationStep[]>(
    () =>
      readings.map((r) => {
        if (!r.isMatched || r.calculatedG === null) {
          return {
            title: `Reading #${r.index} (x = ${r.massPosCm.toFixed(1)} cm)`,
            expression: `|T₁ − T₂| = |${r.t1.toFixed(3)} − ${r.t2.toFixed(3)}| = ${Math.abs(r.t1 - r.t2).toFixed(3)} s (> ${KATERS_MATCH_TOLERANCE_S} s) — plotted to locate T₁ = T₂ crossing`,
            result: 'Unmatched (plot point)',
          };
        }
        return {
          title: `Reading #${r.index} (x = ${r.massPosCm.toFixed(1)} cm, matched)`,
          expression: `Bessel formula: 4π²/g = (T₁² + T₂²)/(2L) + (T₁² − T₂²)/(2(h₁ − h₂)) with T₁ = ${r.t1.toFixed(3)} s, T₂ = ${r.t2.toFixed(3)} s`,
          result: `g = ${r.calculatedG.toFixed(3)} m/s²`,
        };
      }),
    [readings]
  );

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked) return [];
    const matched = readings.filter(
      (r): r is KatersReading & { calculatedG: number } =>
        r.isMatched && r.calculatedG !== null
    );
    if (matched.length > 0 && summary.averageG !== null && summary.percentError !== null) {
      const vals = matched.map((r) => r.calculatedG.toFixed(3)).join(' + ');
      return [
        `Average g (Bessel-corrected matched ${matched.length}/${readings.length}) = (${vals}) / ${matched.length} = ${summary.averageG.toFixed(3)} m/s²`,
        `Error (%) = |${summary.averageG.toFixed(3)} − ${TRUE_G_MS2.toFixed(2)}| / ${TRUE_G_MS2.toFixed(2)} × 100 = ${summary.percentError.toFixed(2)}%`,
      ];
    }
    if (crossings.length > 0 && summary.averageG !== null && summary.percentError !== null) {
      const c = crossings[0];
      return [
        `Interpolated T₁ = T₂ crossing at x ≈ ${c.xCrossCm.toFixed(1)} cm, T_cross = ${c.tCrossS.toFixed(4)} s → g = 4π²L / T_cross² = ${summary.averageG.toFixed(3)} m/s²`,
        `Error (%) = |${summary.averageG.toFixed(3)} − ${TRUE_G_MS2.toFixed(2)}| / ${TRUE_G_MS2.toFixed(2)} × 100 = ${summary.percentError.toFixed(2)}%`,
      ];
    }
    return [
      'Take readings on both sides of the T₁ = T₂ intersection (or match |T₁ − T₂| ≤ 0.015 s) to calculate g accurately without bias.',
    ];
  }, [resultUnlocked, readings, summary, crossings]);

  // Unified simulation clock keeping swing, stopwatch, and oscillation count strictly in sync
  const periodRef = useRef<number>(activePeriod);
  periodRef.current = activePeriod;
  const activeEdgeRef = useRef<1 | 2>(activeEdge);
  activeEdgeRef.current = activeEdge;
  const isSwingingRef = useRef<boolean>(isSwinging);
  isSwingingRef.current = isSwinging;
  const stopwatchRunningRef = useRef<boolean>(stopwatchRunning);
  stopwatchRunningRef.current = stopwatchRunning;
  const phaseRadRef = useRef<number>(0);
  const swElapsedRef = useRef<number>(0);
  const timeScaleRef = useRef<number>(1);

  // Reset captured edge periods when mass position changes
  useEffect(() => {
    setCapturedT1(null);
    setCapturedT2(null);
    setStopwatchRunning(false);
    stopwatchRunningRef.current = false;
    timeScaleRef.current = 1;
    swElapsedRef.current = 0;
    setStopwatchSec(0);
    setOscillationCount(0);
    setWarningMsg(null);
  }, [massPosCm]);

  // Reset stopwatch when switching knife edge (keep other edge's captured reading)
  useEffect(() => {
    setStopwatchRunning(false);
    stopwatchRunningRef.current = false;
    timeScaleRef.current = 1;
    swElapsedRef.current = 0;
    setStopwatchSec(0);
    setOscillationCount(0);
  }, [activeEdge]);

  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      if (isSwingingRef.current) {
        const T = periodRef.current;
        const simDt = dt * (stopwatchRunningRef.current ? timeScaleRef.current : 1);
        phaseRadRef.current += ((2 * Math.PI) / T) * simDt;
        const deg = 10 * Math.sin(phaseRadRef.current);
        if (pendulumGroupRef.current) {
          pendulumGroupRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
        }

        if (stopwatchRunningRef.current) {
          swElapsedRef.current += simDt;
          const completed = Math.floor(swElapsedRef.current / T);
          if (completed >= KATERS_OSC_COUNT) {
            const measuredT = roundTo(T + samplePeriodErrorS(), 3);
            const totalS = roundTo(measuredT * KATERS_OSC_COUNT, 2);
            swElapsedRef.current = totalS;
            stopwatchRunningRef.current = false;
            timeScaleRef.current = 1;
            setStopwatchSec(totalS);
            setOscillationCount(KATERS_OSC_COUNT);
            setStopwatchRunning(false);
            if (activeEdgeRef.current === 1) {
              setCapturedT1(measuredT);
            } else {
              setCapturedT2(measuredT);
            }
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

  const handleTime20Edge = () => {
    setWarningMsg(null);
    setIsSwinging(true);
    swElapsedRef.current = 0;
    phaseRadRef.current = 0;
    timeScaleRef.current = 16; // Smooth live 1..20 count (~2.4s real time)
    setStopwatchSec(0);
    setOscillationCount(0);
    stopwatchRunningRef.current = true;
    setStopwatchRunning(true);
  };

  const handleResetStopwatch = () => {
    setStopwatchRunning(false);
    stopwatchRunningRef.current = false;
    timeScaleRef.current = 1;
    swElapsedRef.current = 0;
    setStopwatchSec(0);
    setOscillationCount(0);
  };

  const handleAddReading = () => {
    if (capturedT1 === null || capturedT2 === null) {
      const missing =
        capturedT1 === null && capturedT2 === null
          ? 'Edge 1 and Edge 2'
          : capturedT1 === null
          ? 'Edge 1'
          : 'Edge 2';
      setWarningMsg(
        `Time 20 oscillations on ${missing} first so both T₁ and T₂ are measured before adding a reading.`
      );
      return;
    }

    const isDup = hasDuplicateSetting(
      readings,
      (r) => Math.abs(r.massPosCm - massPosCm) < 0.05
    );
    if (isDup) {
      setWarningMsg(DUPLICATE_SETTING_WARNING);
      return;
    }

    const seq = nextSeqRef.current++;
    const id = `kp-${Date.now()}-${seq}`;
    const posNow = massPosCm;
    const newReading = createKatersReading(id, readings.length + 1, posNow, Math.random, {
      t1: capturedT1,
      t2: capturedT2,
    });

    if (!newReading.isMatched) {
      setWarningMsg(KATERS_UNMATCHED_WARNING);
    } else {
      setWarningMsg(null);
    }

    setReadings((prev) => [
      ...prev,
      { ...newReading, index: prev.length + 1 },
    ]);
    setCapturedT1(null);
    setCapturedT2(null);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
    setCapturedT1(null);
    setCapturedT2(null);
    handleResetStopwatch();
  };

  // Theoretical T1 & T2 reference curves (drawn ONLY once >= 3 readings unlock result)
  const graphCurves = useMemo(() => {
    const pts: Array<{ x: number; t1: number; t2: number }> = [];
    for (let x = MIN_MASS_POS_CM; x <= MAX_MASS_POS_CM; x += 2) {
      const { t1, t2 } = calculateKatersPeriods(x, TRUE_G_MS2);
      pts.push({ x, t1, t2 });
    }
    return pts;
  }, []);

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.massPosCm - b.massPosCm),
    [readings]
  );

  // SVG Apparatus geometry (aligned with exact rigid-body mass positions)
  const pivotX = 360;
  const pivotY = 96;
  const pxPerCm = 2.5;
  const rodLenPx = 138 * pxPerCm;
  const k1FromTopPx = 19 * pxPerCm;
  const k2FromTopPx = 119 * pxPerCm;
  const adjFromTopPx = (19 + massPosCm) * pxPerCm;
  const heavyFromTopPx = FIXED_HEAVY_Y_CM * pxPerCm;
  const smallTopFromTopPx = FIXED_TOP_Y_CM * pxPerCm;

  const mapY = (yFromTop: number) =>
    activeEdge === 1 ? yFromTop - k1FromTopPx : k2FromTopPx - yFromTop;

  const rodTopY = Math.min(mapY(0), mapY(rodLenPx));
  const otherEdgeY = activeEdge === 1 ? mapY(k2FromTopPx) : mapY(k1FromTopPx);
  const adjMassY = mapY(adjFromTopPx);
  const heavyMassY = mapY(heavyFromTopPx);
  const smallTopY = mapY(smallTopFromTopPx);

  // Graph SVG dimensions — auto-scaled so no student point is ever clipped
  const GW = 540;
  const GH = 250;
  const padL = 52;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const { yMin, yMax, yTicks } = useMemo(() => {
    const vals: number[] = [];
    for (const r of readings) {
      vals.push(r.t1, r.t2);
    }
    if (resultUnlocked) {
      for (const p of graphCurves) {
        vals.push(p.t1, p.t2);
      }
    }
    if (vals.length === 0) {
      const axis = buildAlignedAxis(1.85, 2.05, 4, { fixedStep: 0.05 });
      return { yMin: axis.min, yMax: axis.max, yTicks: axis.ticks };
    }
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const axis = buildAlignedAxis(lo - 0.02, hi + 0.02, 5, { minSpan: 0.15 });
    return { yMin: axis.min, yMax: axis.max, yTicks: axis.ticks };
  }, [readings, resultUnlocked, graphCurves]);

  const xToPx = (x: number) => padL + ((x - MIN_MASS_POS_CM) / (MAX_MASS_POS_CM - MIN_MASS_POS_CM)) * plotW;
  const yToPx = (t: number) => padT + plotH - ((t - yMin) / (yMax - yMin)) * plotH;

  return (
    <ExperimentShell
      experimentId="katers-pendulum"
      title={KATERS_TEXTS.title}
      subtitle={KATERS_TEXTS.subtitle}
      printButtonLabel={KATERS_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="T₁ = T₂ = T  ·  g = 4π²L / T²  ·  L = 100 cm"
      topSlot={
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 leading-relaxed">
          <strong className="text-slate-100">Objective:</strong> {KATERS_REPORT.objective}
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={KATERS_TEXTS.title}
          subtitle={KATERS_TEXTS.subtitle}
          tableHeading={KATERS_TEXTS.tableHeading}
          content={KATERS_REPORT}
          columns={['#', 'x (cm)', 'T1 (s)', 'T2 (s)', 'g (m/s²)']}
          rows={readings.map((r) => [
            r.index,
            r.massPosCm.toFixed(1),
            r.t1.toFixed(3),
            r.t2.toFixed(3),
            r.calculatedG !== null ? r.calculatedG.toFixed(3) : '— (T1≠T2)',
          ])}
          graph={{
            title: 'Periods T₁ and T₂ (s) vs Movable Mass Position x (cm)',
            xLabel: 'Movable Mass Position x (cm)',
            yLabel: 'Time Period T (s)',
            emptyNote: 'Add readings to display the intersecting T₁ and T₂ vs x graph here.',
            series: [
              {
                name: 'T₁ (Knife Edge 1)',
                kind: 'line',
                color: '#0f172a',
                points: readings.map((r) => ({ x: r.massPosCm, y: r.t1 })),
              },
              {
                name: 'T₂ (Knife Edge 2)',
                kind: 'line',
                color: '#0369a1',
                points: readings.map((r) => ({ x: r.massPosCm, y: r.t2 })),
              },
            ],
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Average g',
              value: resultUnlocked && summary.averageG !== null ? `${summary.averageG.toFixed(3)} m/s²` : '—',
            },
            {
              label: 'Error (%)',
              value: resultUnlocked && summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            },
            { label: 'L', value: `${KATERS_LENGTH_CM} cm` },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-amber-400">T1:{capturedT1 !== null ? capturedT1.toFixed(2) : '—'}</span>
              <span className="text-sky-300">T2:{capturedT2 !== null ? capturedT2.toFixed(2) : '—'}</span>
            </div>
            <input
              type="range"
              aria-label={`${KATERS_TEXTS.labels.movableMass} x (cm)`}
              min={MIN_MASS_POS_CM}
              max={MAX_MASS_POS_CM}
              step={0.5}
              value={massPosCm}
              onChange={(e) => setMassPosCm(roundTo(parseFloat(e.target.value), 1))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveEdge((e) => (e === 1 ? 2 : 1))}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 shrink-0 whitespace-nowrap cursor-pointer"
            >
              <FlipVertical2 className="w-3.5 h-3.5" aria-hidden="true" />
              E{activeEdge}
            </button>
            <button
              type="button"
              onClick={() => setIsSwinging((s) => !s)}
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 shrink-0 cursor-pointer"
              aria-label={isSwinging ? 'Pause' : 'Swing'}
            >
              {isSwinging ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="kp-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{KATERS_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {KATERS_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>T1: <strong className="text-amber-400">{capturedT1 !== null ? `${capturedT1.toFixed(3)} s` : '—'}</strong></span>
            <span aria-hidden="true">·</span>
            <span>T2: <strong className="text-sky-300">{capturedT2 !== null ? `${capturedT2.toFixed(3)} s` : '—'}</strong></span>
            {isMatched && (
              <>
                <span aria-hidden="true">·</span>
                <strong className="text-emerald-400">T1 ≈ T2</strong>
              </>
            )}
          </div>
        </div>

        <ApparatusDiagramFrame
          title="Kater's Reversible Pendulum Apparatus"
          testIdPrefix="katers-diagram"
          mobilePanel={
            <MobileReadoutPanel
              title={KATERS_TEXTS.labels.stopwatch}
              statusText={
                stopwatchRunning
                  ? `Timing Edge ${activeEdge}`
                  : isSwinging
                  ? `Swinging (Edge ${activeEdge})`
                  : 'Paused'
              }
              statusColor={stopwatchRunning ? '#10b981' : '#38bdf8'}
              items={[
                {
                  label: 'Stopwatch',
                  value: `${stopwatchSec.toFixed(2)} s`,
                  color: stopwatchRunning ? '#34d399' : '#fbbf24',
                },
                {
                  label: 'Oscillations',
                  value: `${oscillationCount} / ${KATERS_OSC_COUNT}`,
                  color: '#38bdf8',
                },
                {
                  label: `Period T${activeEdge}`,
                  value:
                    (activeEdge === 1 ? capturedT1 : capturedT2) !== null
                      ? `${(activeEdge === 1 ? capturedT1 : capturedT2)!.toFixed(3)} s`
                      : '—',
                  color: '#fde68a',
                },
                {
                  label: 'Movable Mass',
                  value: `${massPosCm.toFixed(0)} cm`,
                  color: '#7dd3fc',
                },
              ]}
            />
          }
        >
            <svg
              viewBox={isPhone ? '146 34 494 406' : '0 34 900 406'}
              className="block w-full h-auto select-none"
              data-testid="katers-svg"
              role="img"
              aria-label={KATERS_TEXTS.apparatusHeading}
            >
              <defs>
                <linearGradient id="kpWall" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="kpBar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="45%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
                <linearGradient id="kpBrass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="55%" stopColor="#ca8a04" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              {/* Subtle lab background grid */}
              <rect width="900" height="470" fill="#0d1526" />
              <g stroke="#1e293b" strokeOpacity="0.45" strokeWidth="1">
                <line x1="0" y1="120" x2="900" y2="120" />
                <line x1="0" y1="240" x2="900" y2="240" />
                <line x1="0" y1="360" x2="900" y2="360" />
              </g>

              {/* Support Bracket (behind swinging bar so top end swings cleanly) */}
              <rect x="200" y="76" width="320" height="12" rx="3" fill="url(#kpWall)" stroke="#475569" strokeWidth="1.4" />
              <rect x="330" y="88" width="60" height="10" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
              <line x1="336" y1="96" x2="384" y2="96" stroke="#cbd5e1" strokeWidth="2.5" />

              {/* Swing arc reference */}
              <path
                d={`M ${pivotX - 88} ${pivotY + 322} Q ${pivotX} ${pivotY + 344} ${pivotX + 88} ${pivotY + 322}`}
                fill="none"
                stroke="#334155"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />

              {/* Animated swinging compound pendulum (ref-driven for 60fps zero-overhead) */}
              <g
                ref={pendulumGroupRef}
                style={{
                  transformOrigin: `${pivotX}px ${pivotY}px`,
                }}
              >
                {/* Metal Rod */}
                <HighlightGroup partKey="rod">
                  <rect
                    x={pivotX - 9}
                    y={pivotY + rodTopY}
                    width="18"
                    height={rodLenPx}
                    rx="4"
                    fill="url(#kpBar)"
                    stroke="#78350f"
                    strokeWidth="1.4"
                  />
                </HighlightGroup>

                {/* Fixed heavy mass */}
                <HighlightGroup partKey="fixedMass">
                  <ellipse
                    cx={pivotX}
                    cy={pivotY + heavyMassY}
                    rx="30"
                    ry="18"
                    fill="url(#kpBrass)"
                    stroke="#78350f"
                    strokeWidth="1.6"
                  />
                </HighlightGroup>

                {/* Fixed top small counterbalance mass */}
                <ellipse
                  cx={pivotX}
                  cy={pivotY + smallTopY}
                  rx="20"
                  ry="11"
                  fill="#475569"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                />

                {/* Movable / adjustable mass */}
                <HighlightGroup partKey="movableMass">
                  <g>
                    <rect
                      x={pivotX - 28}
                      y={pivotY + adjMassY - 12}
                      width="56"
                      height="24"
                      rx="5"
                      fill="#0284c7"
                      stroke="#7dd3fc"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pivotX}
                      y={pivotY + adjMassY + 4}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                    >
                      {massPosCm.toFixed(0)} cm
                    </text>
                  </g>
                </HighlightGroup>

                {/* Active Knife Edge at pivot */}
                <HighlightGroup partKey="knifeEdge">
                  <polygon
                    points={`${pivotX - 20},${pivotY + 2} ${pivotX + 20},${pivotY + 2} ${pivotX},${pivotY - 10}`}
                    fill="#e2e8f0"
                    stroke="#475569"
                    strokeWidth="1.2"
                  />

                  {/* Second Knife Edge */}
                  <polygon
                    points={`${pivotX - 20},${pivotY + otherEdgeY - 2} ${pivotX + 20},${pivotY + otherEdgeY - 2} ${pivotX},${pivotY + otherEdgeY + 10}`}
                    fill="#cbd5e1"
                    stroke="#475569"
                    strokeWidth="1.2"
                  />
                </HighlightGroup>

                {/* L = 100 cm dimension line */}
                <line
                  x1={pivotX - 54}
                  y1={pivotY}
                  x2={pivotX - 54}
                  y2={pivotY + otherEdgeY}
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <text
                  x={pivotX - 64}
                  y={pivotY + otherEdgeY / 2}
                  textAnchor="end"
                  fill="#cbd5e1"
                  fontSize="11.6"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  L = 100 cm
                </text>
              </g>

              {/* Clear Static Callout Labels (non-overlapping on right side) */}
              <g fontSize="13.4" fontWeight="600" fill="#f1f5f9">
                <line x1="384" y1="96" x2="480" y2="96" stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
                <text x="490" y="101">{KATERS_TEXTS.labels.knifeEdge} ({activeEdge === 1 ? '1' : '2'})</text>

                <line x1="392" y1={pivotY + adjMassY} x2="480" y2={pivotY + adjMassY} stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 3" />
                <text x="490" y={pivotY + adjMassY + 5} fill="#bae6fd">{KATERS_TEXTS.labels.movableMass}</text>

                <line x1="374" y1={pivotY + 160} x2="480" y2="305" stroke="#d97706" strokeWidth="1" strokeDasharray="3 3" />
                <text x="490" y="310" fill="#fde68a">{KATERS_TEXTS.labels.rod}</text>
              </g>

              {/* Digital Stopwatch Card inside Apparatus (Desktop only) */}
              {!isPhone && (
              <HighlightGroup partKey="stopwatch">
              <g transform="translate(650, 118)">
                <rect x="0" y="0" width="212" height="176" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
                <rect x="81" y="-12" width="50" height="12" rx="3" fill="#eab308" />
                <rect x="18" y="20" width="176" height="54" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                <text
                  x="106"
                  y="55"
                  textAnchor="middle"
                  fill={stopwatchRunning ? '#34d399' : '#fbbf24'}
                  fontSize="25"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  {stopwatchSec.toFixed(2)} s
                </text>
                <rect x="18" y="84" width="176" height="24" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                <text
                  x="106"
                  y="100"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11.6"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Oscillations: <tspan fill="#38bdf8" fontWeight="700">{oscillationCount}</tspan> / {KATERS_OSC_COUNT}
                </text>
                <text
                  x="106"
                  y="128"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12.4"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  T{activeEdge} = {(activeEdge === 1 ? capturedT1 : capturedT2) !== null ? `${(activeEdge === 1 ? capturedT1 : capturedT2)!.toFixed(3)} s` : '—'}
                </text>
                <text
                  x="106"
                  y="154"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="13.4"
                  fontWeight="600"
                >
                  {KATERS_TEXTS.labels.stopwatch}
                </text>
              </g>
              </HighlightGroup>
              )}
            </svg>
        </ApparatusDiagramFrame>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          <div className="space-y-1.5 md:space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="kp-mass-slider" className="text-[15px] md:text-sm font-medium text-slate-200">
                {KATERS_TEXTS.labels.movableMass} (cm)
              </label>
              <span className="text-sm font-mono font-semibold text-sky-300 tabular-nums">
                {massPosCm.toFixed(1)} cm
              </span>
            </div>
            <input
              id="kp-mass-slider"
              type="range"
              min={MIN_MASS_POS_CM}
              max={MAX_MASS_POS_CM}
              step={0.5}
              value={massPosCm}
              onChange={(e) => setMassPosCm(roundTo(parseFloat(e.target.value), 1))}
              className="lab-slider w-full cursor-pointer"
            />
            <div className="hidden sm:flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
              <span>10 cm</span>
              <span>30 cm</span>
              <span>50 cm</span>
              <span>70 cm</span>
              <span>90 cm</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">Measured T1 (s)</div>
              <div className="text-base font-mono font-semibold text-amber-400 tabular-nums mt-0.5">
                {capturedT1 !== null ? capturedT1.toFixed(3) : '—'}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Measured T2 (s)</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {capturedT2 !== null ? capturedT2.toFixed(3) : '—'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">|T1 − T2|</div>
              <div className={`text-base font-mono font-semibold tabular-nums mt-0.5 ${isMatched ? 'text-emerald-400' : 'text-slate-200'}`}>
                {measuredDiff !== null ? measuredDiff.toFixed(3) : '—'}
              </div>
            </div>
          </div>

          {/* Interactive Knife Edge Flip + Stopwatch + Swing Controls */}
          <div className="flex flex-wrap items-center gap-2 md:gap-2.5">
            <button
              type="button"
              onClick={() => setActiveEdge((e) => (e === 1 ? 2 : 1))}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3 md:px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800/70 text-slate-100 hover:border-amber-500/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FlipVertical2 className="w-4 h-4" aria-hidden="true" />
              Edge {activeEdge} → {activeEdge === 1 ? 2 : 1}
            </button>

            <button
              type="button"
              onClick={() => setIsSwinging((s) => !s)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3 md:px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
            >
              {isSwinging ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isSwinging ? 'Pause' : 'Swing'}
            </button>

            <button
              type="button"
              data-testid="kp-stopwatch-toggle"
              onClick={() => {
                if (!stopwatchRunning && oscillationCount >= KATERS_OSC_COUNT) {
                  swElapsedRef.current = 0;
                  setStopwatchSec(0);
                  setOscillationCount(0);
                }
                setIsSwinging(true);
                setStopwatchRunning((r) => !r);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3 md:px-3.5 py-2 text-xs font-medium rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20 transition-colors cursor-pointer"
            >
              {stopwatchRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {KATERS_TEXTS.labels.stopwatch} ({oscillationCount}/{KATERS_OSC_COUNT})
            </button>

            <button
              type="button"
              data-testid="kp-time-20-btn"
              onClick={handleTime20Edge}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3 md:px-3.5 py-2 text-xs font-medium rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5" aria-hidden="true" />
              Time 20 Osc (E{activeEdge})
            </button>

            <button
              type="button"
              onClick={handleResetStopwatch}
              aria-label="Reset stopwatch"
              className="inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {(capturedT1 !== null || capturedT2 !== null) && (
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-emerald-300">
              {capturedT1 !== null && <span>Stopwatch measured T₁ = {capturedT1.toFixed(3)} s</span>}
              {capturedT2 !== null && <span>Stopwatch measured T₂ = {capturedT2.toFixed(3)} s</span>}
            </div>
          )}

          {warningMsg && (
            <div
              role="alert"
              data-testid="kp-warning"
              className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              {warningMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="kp-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {KATERS_TEXTS.addReadingButton}
          </button>

          <NoiseNotice toleranceText="±0.004 s (per period, averaged over 20 oscillations)" />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">{KATERS_TEXTS.tableHeading}</h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4">#</th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4">x<span className="hidden sm:inline"> (cm)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4">T1<span className="hidden sm:inline"> (s)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4">T2<span className="hidden sm:inline"> (s)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4">g<span className="hidden sm:inline"> (m/s²)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {KATERS_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                      <td className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-slate-100">{r.massPosCm.toFixed(1)}</td>
                      <td className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-amber-300">{r.t1.toFixed(3)}</td>
                      <td className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-sky-300">{r.t2.toFixed(3)}</td>
                      <td className="py-2.5 px-1.5 sm:py-3 sm:px-4 font-semibold">
                        {r.calculatedG !== null ? (
                          <span className="text-emerald-400">{r.calculatedG.toFixed(3)}</span>
                        ) : (
                          <span className="text-amber-300/80 text-[11px]">— (T₁≠T₂)</span>
                        )}
                      </td>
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
        </div>
      </section>

      {/* Section 4: Crossing T1 & T2 Graph */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Graph: T₁ &amp; T₂ vs Position x (cm)
            </h3>
            {!resultUnlocked && (
              <span className="text-xs font-mono text-slate-400">
                Take at least {MIN_READINGS_FOR_RESULT} readings to reveal theoretical reference curves
              </span>
            )}
          </div>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full h-auto block" role="img" aria-label="T1 and T2 vs mass position graph">
              {yTicks.map((t) => (
                <g key={t}>
                  <line x1={padL} y1={yToPx(t)} x2={GW - padR} y2={yToPx(t)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={yToPx(t) + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {t.toFixed(2)}
                  </text>
                </g>
              ))}
              {[10, 30, 50, 70, 90].map((x) => (
                <g key={x}>
                  <line x1={xToPx(x)} y1={padT} x2={xToPx(x)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text x={xToPx(x)} y={padT + plotH + 16} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {x}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Position x (cm)
              </text>
              <text x={14} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 14 ${padT + plotH / 2})`}>
                T (s)
              </text>

              {/* Theoretical reference curves — drawn ONLY after >= 3 readings */}
              {resultUnlocked && (
                <g data-testid="katers-theory-curves">
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.55"
                    points={graphCurves.map((p) => `${xToPx(p.x).toFixed(1)},${yToPx(p.t1).toFixed(1)}`).join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.55"
                    points={graphCurves.map((p) => `${xToPx(p.x).toFixed(1)},${yToPx(p.t2).toFixed(1)}`).join(' ')}
                  />
                </g>
              )}

              {/* Student recorded polylines */}
              {sortedReadings.length >= 2 && (
                <>
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                    points={sortedReadings.map((r) => `${xToPx(r.massPosCm).toFixed(1)},${yToPx(r.t1).toFixed(1)}`).join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                    points={sortedReadings.map((r) => `${xToPx(r.massPosCm).toFixed(1)},${yToPx(r.t2).toFixed(1)}`).join(' ')}
                  />
                </>
              )}

              {/* Current mass position marker line */}
              <line x1={xToPx(massPosCm)} y1={padT} x2={xToPx(massPosCm)} y2={padT + plotH} stroke="#10b981" strokeWidth="1.2" strokeDasharray="4 3" />

              {readings.length === 0 && (
                <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" fill="#64748b" fontSize="11.5">
                  Add readings at different positions to plot the T₁ and T₂ curves
                </text>
              )}

              {/* Recorded points (never clipped) */}
              {readings.map((r) => (
                <g key={r.id}>
                  <circle cx={xToPx(r.massPosCm)} cy={yToPx(r.t1)} r="4.5" fill="#f59e0b" stroke="#0b1120" strokeWidth="1.4" />
                  <circle cx={xToPx(r.massPosCm)} cy={yToPx(r.t2)} r="4.5" fill="#38bdf8" stroke="#0b1120" strokeWidth="1.4" />
                </g>
              ))}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" />T₁ (Recorded)</span>
            <span className="inline-flex items-center gap-1.5 text-sky-300"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />T₂ (Recorded)</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300"><span className="w-3 h-0.5 bg-emerald-400" />Current x</span>
            {resultUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-slate-300"><span className="w-4 h-0 border-t border-dashed border-slate-400" />Theory Ref</span>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={KATERS_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result — unlocks ONLY after >= 3 distinct matched readings */}
      <ResultSection
        readingsCount={distinctMatchedCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        requirementLabel={`matched readings (|T₁ − T₂| ≤ ${KATERS_MATCH_TOLERANCE_S} s)`}
        items={[
          {
            label: 'Average g',
            value: resultUnlocked && summary.averageG !== null ? `${summary.averageG.toFixed(3)} m/s²` : '—',
            tone: 'amber',
            testId: 'kp-result-g',
          },
          {
            label: 'Error (%)',
            value: resultUnlocked && summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            subValue: resultUnlocked
              ? `(vs standard g₀ = ${TRUE_G_MS2.toFixed(2)} m/s²: |g − g₀| / g₀ × 100)`
              : undefined,
            tone: 'emerald',
          },
          {
            label: 'Matched Readings',
            value: `${distinctMatchedCount}/${MIN_READINGS_FOR_RESULT}`,
            tone: 'slate',
            testId: 'kp-matched-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked && summary.averageG !== null ? (
            <p>
              Discussion: Standard gravitational acceleration is g₀ = {TRUE_G_MS2.toFixed(2)} m/s². Using Bessel&apos;s formula across {distinctMatchedCount} matched readings (|T₁ − T₂| ≤ {KATERS_MATCH_TOLERANCE_S} s), g = {summary.averageG.toFixed(3)} m/s² (error {summary.percentError?.toFixed(2)}%).
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={KATERS_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={KATERS_TEXTS.vivaHeading} questions={KATERS_VIVA} />
    </ExperimentShell>
  );
};
