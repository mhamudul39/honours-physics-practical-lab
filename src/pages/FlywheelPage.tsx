import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ApparatusDiagramFrame } from '../components/ApparatusDiagramFrame';
import { MobileReadoutPanel } from '../components/MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import { AlertTriangle, Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { FLYWHEEL_REPORT, FLYWHEEL_TEXTS, FLYWHEEL_VIVA } from '../data/content/flywheel';
import {
  AXLE_RADIUS_M,
  FALL_HEIGHT_M,
  FlywheelReading,
  MASS_OPTIONS_KG,
  MAX_MASS_KG,
  MIN_MASS_KG,
  TRUE_I_KGM2,
  calculateMomentOfInertia,
  clamp,
  computeFlywheelSummary,
  createFlywheelReading,
  formatMassKg,
  parseCustomMassKg,
  roundTo,
  sampleFallTimeErrorS,
  sampleN2ErrorRevs,
  simulateFlywheelRun,
} from '../utils/flywheel';
import {
  DUPLICATE_SETTING_WARNING,
  hasDuplicateSetting,
  hasEnoughReadings,
  validateFlywheelReading,
} from '../utils/readingValidation';
import { getNextReadingSeq } from '../utils/experimentStorage';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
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

interface FlywheelPageProps {
  onBackHome: () => void;
}

type RunPhase = 'idle' | 'falling' | 'coasting' | 'stopped';

const WHEEL_CX = 250;
const WHEEL_CY = 212;
const WHEEL_R = 122;
const THREAD_X = 438;
const WEIGHT_TOP_Y = 262;
const FLOOR_TOP_Y = 424;
const getFallDurationRealS = (m: number) => clamp(3.1 - (m - 0.2) * 0.35, 2.0, 3.1);
const getCoastDurationRealS = (n2Revs: number) => clamp(3.8 + (n2Revs - 20) * 0.16, 4.5, 7.6);
const getWeightHeightPx = (m: number) => clamp(16 + m * 10, 20, 52);

export const FlywheelPage: React.FC<FlywheelPageProps> = ({ onBackHome }) => {
  const isPhone = useIsPhone();
  const initialSettings = useMemo(
    () => loadInitialSettings('flywheel', { massKg: 1 }),
    []
  );
  const [massKg, setMassKg] = useState<number>(initialSettings.massKg);
  const [customMassText, setCustomMassText] = useState<string>(
    initialSettings.massKg.toFixed(1)
  );
  const [customMassError, setCustomMassError] = useState<string | null>(null);
  const [phase, setPhase] = useState<RunPhase>('idle');
  const [measuredResult, setMeasuredResult] = useState<{
    massKg: number;
    fallTimeS: number;
    n1: number;
    n2: number;
    calculatedI: number;
  } | null>(null);
  const geometricN1 = roundTo(FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M), 2);
  const [readings, setReadings, clearStoredReadings] =
    useExperimentReadings<FlywheelReading>('flywheel', {
      dedupeKey: (r) => r.massKg.toFixed(3),
      normalize: (items) =>
        items.map((r, idx) => {
          const t = roundTo(Math.max(0.5, r.fallTimeS), 2);
          const n2 = roundTo(Math.max(0.5, r.n2), 1);
          const n1 = geometricN1;
          const calculatedI = roundTo(calculateMomentOfInertia(r.massKg, t, n1, n2), 5);
          return {
            ...r,
            index: idx + 1,
            fallTimeS: t,
            n1,
            n2,
            calculatedI,
          };
        }),
    });
  usePersistExperimentSettings('flywheel', { massKg });
  const [readingWarning, setReadingWarning] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const [liveTimeText, setLiveTimeText] = useState<string>('0.00 s');
  const [liveTimeLocked, setLiveTimeLocked] = useState<boolean>(false);
  const [liveN1, setLiveN1] = useState<number>(0);
  const [liveN2Text, setLiveN2Text] = useState<string>('0.0');
  const [livePhaseLabel, setLivePhaseLabel] = useState<string>('READY');

  // Direct DOM refs for silky 60fps SVG transform animation
  const wheelRef = useRef<SVGGElement | null>(null);
  const rimDotRef = useRef<SVGCircleElement | null>(null);
  const threadLineRef = useRef<SVGLineElement | null>(null);
  const weightGroupRef = useRef<SVGGElement | null>(null);
  const coilGroupRef = useRef<SVGGElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const animStateRef = useRef({
    running: false,
    phase: 'idle' as RunPhase,
    phaseElapsedRealS: 0,
    lastTs: 0,
    run: simulateFlywheelRun(initialSettings.massKg),
    pendingErrorS: 0,
    pendingN2Err: 0,
    wheelDeg: 0,
    dropPx: 0,
    coilOpacity: 1,
    threadOpacity: 1,
    weightOpacity: 1,
    lastUiSyncMs: 0,
    lastN1: 0,
  });

  const summary = useMemo(
    () => computeFlywheelSummary(readings, TRUE_I_KGM2),
    [readings]
  );

  const distinctCount = useMemo(
    () => new Set(readings.map((r) => r.massKg.toFixed(3))).size,
    [readings]
  );
  const resultUnlocked = hasEnoughReadings(distinctCount);

  const calculationSteps = useMemo<CalculationStep[]>(
    () =>
      readings.map((r) => ({
        title: `Reading ${r.index} (m = ${formatMassKg(r.massKg)} kg)`,
        expression: [
          `n₁ = h / (2πr) = ${FALL_HEIGHT_M} / (2π × ${AXLE_RADIUS_M}) = ${geometricN1.toFixed(2)}`,
          `I = m r² (g t² / (2h) − 1) × [n₂ / (n₁ + n₂)]`,
          `I = ${formatMassKg(r.massKg)} × (${AXLE_RADIUS_M})² × (9.81 × ${r.fallTimeS.toFixed(2)}² / (2 × ${FALL_HEIGHT_M}) − 1) × [${r.n2.toFixed(1)} / (${geometricN1.toFixed(2)} + ${r.n2.toFixed(1)})]`,
        ].join('\n'),
        result: `I = ${r.calculatedI.toFixed(5)} kg·m²`,
      })),
    [readings, geometricN1]
  );

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.averageI === null || summary.percentError === null) {
      return [];
    }
    const vals = readings.map((r) => r.calculatedI.toFixed(5)).join(' + ');
    return [
      `Mean I = (${vals}) / ${readings.length} = ${summary.averageI.toFixed(5)} kg·m²`,
      `Percentage Error (vs standard reference I₀ = ${TRUE_I_KGM2.toFixed(3)} kg·m²) = |${summary.averageI.toFixed(5)} − ${TRUE_I_KGM2.toFixed(3)}| / ${TRUE_I_KGM2.toFixed(3)} × 100 = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [readings, summary, resultUnlocked]);

  const applySvgVisualsFromRef = () => {
    const st = animStateRef.current;
    if (wheelRef.current) {
      wheelRef.current.setAttribute(
        'transform',
        `rotate(${st.wheelDeg.toFixed(1)} ${WHEEL_CX} ${WHEEL_CY})`
      );
    }
    if (threadLineRef.current) {
      threadLineRef.current.setAttribute('x1', String(THREAD_X));
      threadLineRef.current.setAttribute('x2', String(THREAD_X));
      threadLineRef.current.setAttribute('y1', String(WHEEL_CY + 14));
      threadLineRef.current.setAttribute('y2', (WEIGHT_TOP_Y + st.dropPx).toFixed(1));
      threadLineRef.current.setAttribute('stroke-opacity', String(st.threadOpacity));
    }
    if (weightGroupRef.current) {
      weightGroupRef.current.setAttribute(
        'transform',
        `translate(0, ${st.dropPx.toFixed(1)})`
      );
      weightGroupRef.current.setAttribute('opacity', String(st.weightOpacity));
    }
    if (coilGroupRef.current) {
      coilGroupRef.current.setAttribute('opacity', st.coilOpacity.toFixed(2));
    }
  };

  // Re-apply imperative SVG transforms after any React re-render so weight & thread never snap back up
  useLayoutEffect(() => {
    applySvgVisualsFromRef();
  });

  const resetVisuals = () => {
    const st = animStateRef.current;
    st.wheelDeg = 0;
    st.dropPx = 0;
    st.coilOpacity = 1;
    st.threadOpacity = 1;
    st.weightOpacity = 1;
    st.lastUiSyncMs = 0;
    st.lastN1 = 0;
    if (rimDotRef.current) {
      rimDotRef.current.setAttribute('opacity', '1');
    }
    applySvgVisualsFromRef();
    setLiveTimeText('0.00 s');
    setLiveTimeLocked(false);
    setLiveN1(0);
    setLiveN2Text('0.0');
    setLivePhaseLabel('READY');
  };

  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    animStateRef.current.running = false;
  };

  useEffect(() => {
    return () => stopRaf();
  }, []);

  const applyMassKg = (m: number, syncInputText: boolean) => {
    stopRaf();
    setMassKg(m);
    if (syncInputText) {
      setCustomMassText(formatMassKg(m));
    }
    setCustomMassError(null);
    setReadingWarning(null);
    setDuplicateWarning(null);
    setPhase('idle');
    setMeasuredResult(null);
    animStateRef.current.phase = 'idle';
    animStateRef.current.phaseElapsedRealS = 0;
    animStateRef.current.run = simulateFlywheelRun(m);
    resetVisuals();
  };

  const handleSelectMass = (m: number) => {
    applyMassKg(m, true);
  };

  const handleCustomMassChange = (raw: string) => {
    setCustomMassText(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setCustomMassError(null);
      return;
    }
    const parsed = parseCustomMassKg(raw);
    if (parsed !== null) {
      applyMassKg(parsed, false);
    } else {
      const n = Number(trimmed);
      if (!Number.isFinite(n)) {
        setCustomMassError(`Enter a valid number (${MIN_MASS_KG}–${MAX_MASS_KG} kg)`);
      } else if (n > MAX_MASS_KG) {
        setCustomMassError(
          `Warning: mass above 3.0 kg is unsafe (range ${MIN_MASS_KG}–${MAX_MASS_KG.toFixed(1)} kg). Previous mass kept.`
        );
      } else if (n < MIN_MASS_KG) {
        setCustomMassError(
          `Warning: mass must be at least ${MIN_MASS_KG} kg (range ${MIN_MASS_KG}–${MAX_MASS_KG.toFixed(1)} kg).`
        );
      }
    }
  };

  const handleCustomMassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCustomMassKg(customMassText);
    if (parsed === null) {
      const n = Number(customMassText.trim());
      if (Number.isFinite(n) && n > MAX_MASS_KG) {
        setCustomMassError(
          `Warning: mass above 3.0 kg is unsafe (range ${MIN_MASS_KG}–${MAX_MASS_KG.toFixed(1)} kg). Previous mass kept.`
        );
      } else {
        setCustomMassError(
          `Enter a valid mass between ${MIN_MASS_KG} and ${MAX_MASS_KG.toFixed(1)} kg.`
        );
      }
      return;
    }
    applyMassKg(parsed, true);
  };

  const handleStop = () => {
    stopRaf();
    if (phase === 'falling' || phase === 'coasting') {
      setPhase('idle');
      setLivePhaseLabel('STOPPED');
    }
  };

  const handleStart = () => {
    stopRaf();
    const run = simulateFlywheelRun(massKg);
    const errS = sampleFallTimeErrorS(run.trueFallTimeS);
    const errN2 = sampleN2ErrorRevs(run.n2Revs);
    const nowTs = performance.now();
    animStateRef.current = {
      running: true,
      phase: 'falling',
      phaseElapsedRealS: 0,
      lastTs: nowTs,
      run,
      pendingErrorS: errS,
      pendingN2Err: errN2,
      wheelDeg: 0,
      dropPx: 0,
      coilOpacity: 1,
      threadOpacity: 1,
      weightOpacity: 1,
      lastUiSyncMs: nowTs,
      lastN1: 0,
    };
    setMeasuredResult(null);
    setReadingWarning(null);
    setDuplicateWarning(null);
    setPhase('falling');
    setLiveTimeText('0.00 s');
    setLiveTimeLocked(false);
    setLiveN1(0);
    setLiveN2Text('0.0');
    setLivePhaseLabel('FALLING');
    applySvgVisualsFromRef();

    const tick = (now: number) => {
      const st = animStateRef.current;
      if (!st.running) return;
      const dt = Math.min(0.05, Math.max(0, (now - st.lastTs) / 1000));
      st.lastTs = now;
      st.phaseElapsedRealS += dt;

      const r = st.run;
      const wHeight = getWeightHeightPx(r.massKg);
      const fallDistPx = FLOOR_TOP_Y - wHeight - WEIGHT_TOP_Y;
      const measuredT = roundTo(r.trueFallTimeS + st.pendingErrorS, 2);

      const fallDurationRealS = getFallDurationRealS(r.massKg);
      const coastDurationRealS = getCoastDurationRealS(r.n2Revs);

      if (st.phase === 'falling') {
        const u = clamp(st.phaseElapsedRealS / fallDurationRealS, 0, 1);
        const simT = u * r.trueFallTimeS;
        const displayT = u >= 1 ? measuredT : u * measuredT;
        const angleRad = 0.5 * r.alpha1RadS2 * simT * simT;
        const angleDeg = (angleRad * 180) / Math.PI;
        const n1Now = Math.min(r.n1Revs, roundTo(angleRad / (2 * Math.PI), 2));
        const dropPx = u * u * fallDistPx;

        st.wheelDeg = angleDeg;
        st.dropPx = dropPx;
        st.coilOpacity = 1 - u;
        st.threadOpacity = 1;
        st.weightOpacity = 1;
        applySvgVisualsFromRef();

        if (Math.abs(n1Now - st.lastN1) >= 0.05) {
          st.lastN1 = n1Now;
          setLiveN1(n1Now);
        }
        if (now - st.lastUiSyncMs >= 50) {
          st.lastUiSyncMs = now;
          setLiveTimeText(`${displayT.toFixed(2)} s`);
        }

        // Exact moment thread finishes unwinding & weight hits the floor:
        // auto-stop and lock the digital stopwatch immediately!
        if (u >= 1) {
          st.phase = 'coasting';
          st.phaseElapsedRealS = 0;
          st.dropPx = fallDistPx;
          st.coilOpacity = 0;
          st.threadOpacity = 0.28;
          st.weightOpacity = 0.82;
          st.lastN1 = r.n1Revs;
          st.lastUiSyncMs = now;
          applySvgVisualsFromRef();
          setPhase('coasting');
          setLiveTimeText(`${measuredT.toFixed(2)} s`);
          setLiveTimeLocked(true);
          setLiveN1(r.n1Revs);
          setLivePhaseLabel('LOCKED · COASTING');
        }
      } else if (st.phase === 'coasting') {
        const u = clamp(st.phaseElapsedRealS / coastDurationRealS, 0, 1);
        const simCoastT = u * r.coastTimeS;
        const thetaFall = 0.5 * r.alpha1RadS2 * r.trueFallTimeS * r.trueFallTimeS;
        const thetaCoast =
          r.omegaMaxRadS * simCoastT - 0.5 * r.alpha2RadS2 * simCoastT * simCoastT;
        const totalDeg = ((thetaFall + thetaCoast) * 180) / Math.PI;
        const measuredN2 = Math.max(0.5, roundTo(r.n2Revs + st.pendingN2Err, 1));
        const n2Now = (thetaCoast / (2 * Math.PI)) * (measuredN2 / r.n2Revs);

        st.wheelDeg = totalDeg;
        applySvgVisualsFromRef();

        if (now - st.lastUiSyncMs >= 50) {
          st.lastUiSyncMs = now;
          setLiveN2Text(n2Now.toFixed(1));
        }

        if (u >= 1) {
          st.running = false;
          st.phase = 'stopped';
          const n1Final = r.n1Revs;
          const n2Final = measuredN2;
          const calcI = roundTo(calculateMomentOfInertia(r.massKg, measuredT, n1Final, n2Final), 5);
          setPhase('stopped');
          setLivePhaseLabel('DONE');
          setLiveN1(n1Final);
          setLiveN2Text(n2Final.toFixed(1));
          setMeasuredResult({
            massKg: r.massKg,
            fallTimeS: measuredT,
            n1: n1Final,
            n2: n2Final,
            calculatedI: calcI,
          });
          rafRef.current = null;
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleReset = () => {
    stopRaf();
    setPhase('idle');
    setMeasuredResult(null);
    resetVisuals();
  };

  const handleAddReading = () => {
    const check = validateFlywheelReading({
      runCompleted: phase === 'stopped' && measuredResult !== null,
    });
    if (!check.ok || !measuredResult) {
      setReadingWarning(
        check.error ?? 'Release the mass and wait until the flywheel comes to a complete stop first.'
      );
      return;
    }
    setReadingWarning(null);

    const isDup = hasDuplicateSetting(
      readings,
      (r) => Math.abs(r.massKg - measuredResult.massKg) < 1e-4
    );
    if (isDup) {
      setDuplicateWarning(DUPLICATE_SETTING_WARNING);
      return;
    }
    setDuplicateWarning(null);

    const seq = nextSeqRef.current++;
    const id = `fw-${Date.now()}-${seq}`;
    const { massKg: m, fallTimeS, n1, n2 } = measuredResult;
    setReadings((prev) => [
      ...prev,
      createFlywheelReading(id, prev.length + 1, m, fallTimeS, n1, n2),
    ]);
  };

  const handleClearReadings = () => {
    clearStoredReadings();
    nextSeqRef.current = 1;
    setReadingWarning(null);
    setDuplicateWarning(null);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  // Graph: Moment of Inertia I (kg·m²) vs Hanging Mass m (kg) scatter plot
  const GW = 540;
  const GH = 250;
  const padL = 64;
  const padR = 20;
  const padT = 22;
  const padB = 44;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const allPlotI =
    readings.length > 0
      ? resultUnlocked
        ? [...readings.map((r) => r.calculatedI), TRUE_I_KGM2]
        : readings.map((r) => r.calculatedI)
      : [];
  const yAxis =
    allPlotI.length > 0
      ? buildAlignedAxis(
          Math.max(0, Math.min(...allPlotI) - 0.004),
          Math.max(...allPlotI) + 0.004,
          5,
          { clampMinZero: true, minSpan: 0.008 }
        )
      : buildAlignedAxis(0.02, 0.08, 6, { fixedStep: 0.01 });
  const iMin = yAxis.min;
  const iMax = yAxis.max;
  const yTicks = yAxis.ticks;

  const maxRecordedMass = readings.length > 0 ? Math.max(...readings.map((r) => r.massKg)) : 2.5;
  const xAxis = buildAlignedAxis(0, Math.max(3.0, maxRecordedMass), 6, {
    clampMinZero: true,
    fixedStep: 0.5,
  });
  const mMin = xAxis.min;
  const mMax = xAxis.max;
  const xTicks = xAxis.ticks;
  const xToPx = (m: number) =>
    padL + ((clamp(m, mMin, mMax) - mMin) / Math.max(0.5, mMax - mMin)) * plotW;
  const yToPx = (val: number) =>
    padT + plotH - ((clamp(val, iMin, iMax) - iMin) / Math.max(0.001, iMax - iMin)) * plotH;

  const isRunning = phase === 'falling' || phase === 'coasting';
  const weightHeightPx = getWeightHeightPx(massKg);
  const formattedMass = formatMassKg(massKg);

  return (
    <ExperimentShell
      experimentId="flywheel"
      title={FLYWHEEL_TEXTS.title}
      subtitle={FLYWHEEL_TEXTS.subtitle}
      printButtonLabel={FLYWHEEL_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="I = m · r² · (g·t² / 2h − 1) · [n₂ / (n₁ + n₂)]  ·  r = 1.5 cm  ·  h = 100 cm"
      topSlot={
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 leading-relaxed">
          <strong className="text-slate-100">Objective:</strong> {FLYWHEEL_REPORT.objective}
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={FLYWHEEL_TEXTS.title}
          subtitle={FLYWHEEL_TEXTS.subtitle}
          tableHeading={FLYWHEEL_TEXTS.tableHeading}
          content={FLYWHEEL_REPORT}
          columns={['#', 'm (kg)', 't (s)', 'n₁', 'n₂', 'I (kg·m²)']}
          rows={readings.map((r) => [
            r.index,
            formatMassKg(r.massKg),
            r.fallTimeS.toFixed(2),
            r.n1.toFixed(2),
            r.n2.toFixed(1),
            r.calculatedI.toFixed(5),
          ])}
          graph={{
            title: 'Calculated Moment of Inertia I (kg·m²) vs Hanging Mass m (kg)',
            xLabel: 'Hanging Mass m (kg)',
            yLabel: 'Moment of Inertia I (kg·m²)',
            xDomain: [mMin, mMax],
            emptyNote: 'Add readings to display the I vs m scatter graph here.',
            series: [
              {
                name: 'Measured I (scatter)',
                kind: 'scatter',
                color: '#0f172a',
                points: readings.map((r) => ({ x: r.massKg, y: r.calculatedI })),
              },
              ...(resultUnlocked && summary.averageI !== null
                ? [
                    {
                      name: `Mean I (${summary.averageI.toFixed(5)} kg·m²)`,
                      kind: 'dashed' as const,
                      color: '#0369a1',
                      points: [
                        { x: mMin, y: summary.averageI },
                        { x: mMax, y: summary.averageI },
                      ],
                    },
                  ]
                : []),
            ],
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Average I',
              value:
                resultUnlocked && summary.averageI !== null
                  ? `${summary.averageI.toFixed(5)} kg·m²`
                  : 'Take more readings',
            },
            {
              label: 'Error (%)',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'r / h',
              value: `${(AXLE_RADIUS_M * 100).toFixed(1)} cm / ${(FALL_HEIGHT_M * 100).toFixed(0)} cm`,
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums px-0.5">
            <span className="text-slate-300">
              m:<strong className="text-amber-400">{formattedMass}kg</strong>
            </span>
            <span className="text-slate-300">
              t:<strong className={liveTimeLocked ? 'text-emerald-400' : 'text-amber-400'}>{liveTimeText.replace(' ', '')}</strong>
            </span>
            <span className="text-slate-300">
              n₁:<strong className="text-sky-300">{liveN1.toFixed(2)}</strong>
            </span>
            <span className="text-slate-300">
              n₂:<strong className="text-emerald-400">{liveN2Text}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!isRunning ? (
              <button
                type="button"
                onClick={handleStart}
                data-testid="fw-mobile-start"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 active:bg-emerald-400 shrink-0 whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                {FLYWHEEL_TEXTS.labels.startButton}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                data-testid="fw-mobile-stop"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-semibold rounded-lg bg-red-500 text-white active:bg-red-400 shrink-0 whitespace-nowrap cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                {FLYWHEEL_TEXTS.labels.stopButton}
              </button>
            )}
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="fw-mobile-add-reading"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                phase === 'stopped' && measuredResult !== null
                  ? 'bg-amber-500 text-slate-950 active:bg-amber-400'
                  : 'bg-amber-500/60 text-slate-950/90 hover:bg-amber-500/75'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{FLYWHEEL_TEXTS.addReadingButton}</span>
            </button>
          </div>
          {readingWarning && (
            <p className="text-[11px] text-red-300 leading-snug">{readingWarning}</p>
          )}
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {FLYWHEEL_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              m: <strong className="text-amber-400">{formattedMass} kg</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>r: 1.5 cm</span>
            <span aria-hidden="true">·</span>
            <span>h: 100 cm</span>
          </div>
        </div>

        <ApparatusDiagramFrame
          title="Flywheel Moment of Inertia Apparatus"
          testIdPrefix="flywheel-diagram"
          mobilePanel={
            <MobileReadoutPanel
              title={FLYWHEEL_TEXTS.labels.stopwatch}
              statusText={livePhaseLabel}
              statusColor={liveTimeLocked ? '#10b981' : '#38bdf8'}
              items={[
                {
                  label: 'Elapsed Time',
                  value: liveTimeText,
                  color: liveTimeLocked ? '#34d399' : '#fbbf24',
                },
                {
                  label: 'Hanging Mass (m)',
                  value: `${formattedMass} kg`,
                  color: '#fde68a',
                },
              ]}
            />
          }
        >
            <svg
              viewBox={isPhone ? '28 32 586 416' : '28 32 852 416'}
              className="block w-full h-auto select-none"
              data-testid="flywheel-svg"
              role="img"
              aria-label={FLYWHEEL_TEXTS.apparatusHeading}
            >
              <defs>
                <linearGradient id="fwRim" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#64748b" />
                  <stop offset="45%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="fwAxle" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#fef08a" />
                  <stop offset="100%" stopColor="#92400e" />
                </linearGradient>
                <linearGradient id="fwWeight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              <rect width="920" height="460" fill="#0d1526" />

              {/* Lab floor datum */}
              <rect x="40" y="424" width="540" height="12" rx="3" fill="#1e293b" stroke="#334155" />

              {/* Rigid Wall Bracket behind flywheel & axle */}
              <rect x="86" y="44" width="440" height="16" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.4" />
              <rect x="108" y="60" width="16" height="186" rx="3" fill="#334155" stroke="#475569" />
              <rect x="486" y="60" width="16" height="186" rx="3" fill="#334155" stroke="#475569" />
              <rect x="108" y="200" width="394" height="24" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />

              {/* Rotating Flywheel Disc */}
              <g ref={wheelRef} transform={`rotate(0 ${WHEEL_CX} ${WHEEL_CY})`}>
                <HighlightGroup partKey="wheel">
                  {/* Outer heavy cast-iron rim */}
                  <circle
                    cx={WHEEL_CX}
                    cy={WHEEL_CY}
                    r={WHEEL_R}
                    fill="url(#fwRim)"
                    stroke="#94a3b8"
                    strokeWidth="12"
                  />
                  <circle
                    cx={WHEEL_CX}
                    cy={WHEEL_CY}
                    r={WHEEL_R - 18}
                    fill="#0b1120"
                    stroke="#475569"
                    strokeWidth="2"
                  />
                  {/* 6 radial spokes */}
                  {[0, 60, 120, 180, 240, 300].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const x2 = WHEEL_CX + Math.cos(rad) * (WHEEL_R - 18);
                    const y2 = WHEEL_CY + Math.sin(rad) * (WHEEL_R - 18);
                    return (
                      <line
                        key={deg}
                        x1={WHEEL_CX}
                        y1={WHEEL_CY}
                        x2={x2}
                        y2={y2}
                        stroke="#64748b"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  {/* Inner hub */}
                  <circle cx={WHEEL_CX} cy={WHEEL_CY} r="28" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
                </HighlightGroup>
                <HighlightGroup partKey="chalkMark">
                  {/* Bright white chalk mark on top of rim */}
                  <circle
                    ref={rimDotRef}
                    cx={WHEEL_CX}
                    cy={WHEEL_CY - WHEEL_R}
                    r="8"
                    fill="#f8fafc"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                  />
                </HighlightGroup>
              </g>

              <HighlightGroup partKey="axle">
                {/* Horizontal brass Axle extending rightward cleanly past the wheel */}
                <rect
                  x={WHEEL_CX - 14}
                  y={WHEEL_CY - 14}
                  width="244"
                  height="28"
                  rx="6"
                  fill="url(#fwAxle)"
                  stroke="#78350f"
                  strokeWidth="1.5"
                />
                {/* Small Axle Peg */}
                <rect x="424" y={WHEEL_CY - 28} width="6" height="16" rx="2" fill="#e2e8f0" stroke="#475569" />
                <circle cx="427" cy={WHEEL_CY - 28} r="4" fill="#fbbf24" />
              </HighlightGroup>

              <HighlightGroup partKey="thread">
                {/* Thread coils wrapped vertically around the axle drum, terminating at THREAD_X */}
                <g ref={coilGroupRef} opacity="1">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <line
                      key={i}
                      x1={THREAD_X - (5 - i) * 5}
                      y1={WHEEL_CY - 14}
                      x2={THREAD_X - (5 - i) * 5}
                      y2={WHEEL_CY + 14}
                      stroke="#fef08a"
                      strokeWidth="2.4"
                    />
                  ))}
                </g>

                {/* Vertical hanging thread (unwinds downward in open space) */}
                <line
                  ref={threadLineRef}
                  x1={THREAD_X}
                  y1={WHEEL_CY + 14}
                  x2={THREAD_X}
                  y2={WEIGHT_TOP_Y}
                  stroke="#fde047"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </HighlightGroup>

              {/* Height h = 100 cm vertical guide down to exact floor datum */}
              <line x1="504" y1={WEIGHT_TOP_Y + weightHeightPx} x2="504" y2={FLOOR_TOP_Y} stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 4" />
              <line x1="496" y1={WEIGHT_TOP_Y + weightHeightPx} x2="512" y2={WEIGHT_TOP_Y + weightHeightPx} stroke="#38bdf8" strokeWidth="1.4" />
              <line x1="496" y1={FLOOR_TOP_Y} x2="512" y2={FLOOR_TOP_Y} stroke="#38bdf8" strokeWidth="1.4" />
              <text x="520" y={(WEIGHT_TOP_Y + weightHeightPx + FLOOR_TOP_Y) / 2 + 4} fill="#bae6fd" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                h = 100 cm
              </text>

              <HighlightGroup partKey="weight">
                {/* Hanging Weight (drops cleanly with thread) */}
                <g ref={weightGroupRef} transform="translate(0, 0)" opacity="1">
                  <rect
                    x={THREAD_X - 28}
                    y={WEIGHT_TOP_Y}
                    width="56"
                    height={weightHeightPx}
                    rx="4"
                    fill="url(#fwWeight)"
                    stroke="#fef3c7"
                    strokeWidth="1.2"
                  />
                  <text
                    x={THREAD_X}
                    y={WEIGHT_TOP_Y + weightHeightPx / 2 + 4}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize={formattedMass.length > 4 ? '9.5' : '11'}
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    {formattedMass} kg
                  </text>
                  {/* Weight label directly attached to the hanging weight */}
                  <line
                    x1={THREAD_X - 42}
                    y1={WEIGHT_TOP_Y + weightHeightPx / 2}
                    x2={THREAD_X - 28}
                    y2={WEIGHT_TOP_Y + weightHeightPx / 2}
                    stroke="#fde68a"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                  <text
                    x={THREAD_X - 46}
                    y={WEIGHT_TOP_Y + weightHeightPx / 2 + 4}
                    textAnchor="end"
                    fill="#fde68a"
                    fontSize="13.4"
                    fontWeight="600"
                    data-testid="fw-weight-label"
                  >
                    {FLYWHEEL_TEXTS.labels.weight}
                  </text>
                </g>
              </HighlightGroup>

              {!isPhone && (
              <HighlightGroup partKey="stopwatch">
                {/* Digital Stopwatch Card */}
                <g transform="translate(650, 128)">
                  <rect x="0" y="0" width="218" height="164" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
                  <rect x="84" y="-12" width="50" height="12" rx="3" fill="#eab308" />
                  <rect x="20" y="24" width="178" height="60" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                  <text
                    x="109"
                    y="64"
                    textAnchor="middle"
                    fill={liveTimeLocked ? '#34d399' : '#fbbf24'}
                    fontSize="26"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    {liveTimeText}
                  </text>
                  <text
                    x="109"
                    y="112"
                    textAnchor="middle"
                    fill={liveTimeLocked ? '#34d399' : '#38bdf8'}
                    fontSize="12.4"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="600"
                  >
                    {livePhaseLabel}
                  </text>
                  <text x="109" y="140" textAnchor="middle" fill="#f8fafc" fontSize="12.4" fontWeight="600">
                    {FLYWHEEL_TEXTS.labels.stopwatch}
                  </text>
                </g>
              </HighlightGroup>
              )}

              {/* Exact Bangla Labels with clear leader lines */}
              <g fontSize="13.4" fontWeight="600">
                {/* Chalk mark label above wheel */}
                <line x1={WHEEL_CX} y1={WHEEL_CY - WHEEL_R - 10} x2={WHEEL_CX + 58} y2={74} stroke="#f8fafc" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x={WHEEL_CX + 66} y="78" fill="#f8fafc">
                  {FLYWHEEL_TEXTS.labels.chalkMark}
                </text>

                {/* Wheel label below wheel */}
                <text x={WHEEL_CX} y="376" textAnchor="middle" fill="#f1f5f9">
                  {FLYWHEEL_TEXTS.labels.wheel}
                </text>

                {/* Axle label above shaft */}
                <line x1="398" y1={WHEEL_CY - 14} x2="398" y2="156" stroke="#fde68a" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x="398" y="146" textAnchor="middle" fill="#fde68a">
                  {FLYWHEEL_TEXTS.labels.axle}
                </text>

                {/* Thread label beside exposed taut vertical thread */}
                <text x={THREAD_X - 14} y={248} textAnchor="end" fill="#fef08a" fontSize="13.4">
                  {FLYWHEEL_TEXTS.labels.thread}
                </text>
              </g>
            </svg>
        </ApparatusDiagramFrame>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          {/* Mass selector */}
          <div className="space-y-2 md:space-y-2.5">
            <div className="flex items-center justify-between text-[15px] md:text-sm">
              <span className="font-medium text-slate-200">
                {FLYWHEEL_TEXTS.labels.weight} — m (kg)
              </span>
              <span
                data-testid="fw-active-mass"
                className="font-mono font-semibold text-amber-400 tabular-nums"
              >
                {formattedMass} kg
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 md:gap-2">
              {MASS_OPTIONS_KG.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMass(m)}
                  data-testid={`fw-mass-${m}`}
                  className={`min-h-[44px] md:min-h-0 py-2 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer ${
                    Math.abs(massKg - m) < 1e-6
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-[#0b1120] text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {m.toFixed(1)}
                </button>
              ))}
            </div>
            <form
              onSubmit={handleCustomMassSubmit}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1"
            >
              <label
                htmlFor="fw-custom-mass"
                className="text-xs font-mono text-slate-400 whitespace-nowrap"
              >
                Custom m (kg):
              </label>
              <div className="relative flex-1 min-w-[120px]">
                <input
                  id="fw-custom-mass"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={MIN_MASS_KG}
                  max={MAX_MASS_KG}
                  value={customMassText}
                  onChange={(e) => handleCustomMassChange(e.target.value)}
                  placeholder={`${MIN_MASS_KG}–${MAX_MASS_KG}`}
                  data-testid="fw-custom-mass-input"
                  className="w-full h-11 md:h-9 px-3 pr-10 rounded-lg border border-slate-700 bg-[#0b1120] text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40 tabular-nums"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                  kg
                </span>
              </div>
              <button
                type="submit"
                data-testid="fw-custom-mass-apply"
                className="h-11 md:h-9 px-4 text-xs font-mono font-semibold rounded-lg border border-amber-500/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                Set
              </button>
            </form>
            {customMassError && (
              <p
                role="alert"
                data-testid="fw-custom-mass-error"
                className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/35 rounded-md px-2.5 py-1.5"
              >
                {customMassError}
              </p>
            )}
          </div>

          {/* Live Stopwatch + Revolution Counters */}
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">
                {FLYWHEEL_TEXTS.labels.time} (t)
              </div>
              <div
                data-testid="fw-live-time"
                className={`text-base md:text-lg font-mono font-semibold tabular-nums mt-0.5 ${
                  liveTimeLocked ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {liveTimeText}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                {FLYWHEEL_TEXTS.labels.revolutions} (n₁)
              </div>
              <div
                data-testid="fw-live-n1"
                className="text-base md:text-lg font-mono font-semibold text-sky-300 tabular-nums mt-0.5"
              >
                {liveN1.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">
                {FLYWHEEL_TEXTS.labels.revolutions} (n₂)
              </div>
              <div
                data-testid="fw-live-n2"
                className="text-base md:text-lg font-mono font-semibold text-emerald-400 tabular-nums mt-0.5"
              >
                {liveN2Text}
              </div>
            </div>
          </div>

          {/* Measured I readout after stop */}
          {measuredResult && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 md:px-4 py-2 md:py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
              <span className="text-emerald-200">
                t = {measuredResult.fallTimeS.toFixed(2)} s · n₁ = {measuredResult.n1.toFixed(2)} · n₂ = {measuredResult.n2.toFixed(1)}
              </span>
              <strong className="text-amber-300">
                I = {measuredResult.calculatedI.toFixed(5)} kg·m²
              </strong>
            </div>
          )}

          {/* Start / Stop / Reset buttons */}
          <div className="flex flex-wrap gap-2 md:gap-2.5">
            {!isRunning ? (
              <button
                type="button"
                onClick={handleStart}
                data-testid="fw-start"
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {FLYWHEEL_TEXTS.labels.startButton}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                data-testid="fw-stop"
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 text-sm font-semibold rounded-lg bg-red-500 text-white hover:bg-red-400 transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4" />
                {FLYWHEEL_TEXTS.labels.stopButton}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="fw-add-reading"
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
              phase === 'stopped' && measuredResult !== null
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                : 'border-amber-500/35 text-amber-300/80 hover:bg-amber-500/10'
            }`}
          >
            <Plus className="w-4 h-4" />
            {FLYWHEEL_TEXTS.addReadingButton}
          </button>
          {(phase !== 'stopped' || measuredResult === null) && (
            <p className="text-[11px] text-slate-400 text-center">
              Release the mass and let the wheel stop completely before adding a reading.
            </p>
          )}

          {readingWarning && (
            <div
              role="alert"
              data-testid="reading-warning"
              className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs sm:text-sm text-red-200"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{readingWarning}</span>
            </div>
          )}

          {duplicateWarning && (
            <div
              role="status"
              data-testid="duplicate-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs sm:text-sm text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{duplicateWarning}</span>
            </div>
          )}

          <NoiseNotice toleranceText="±0.8% time and ±1% revolutions" />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">{FLYWHEEL_TEXTS.tableHeading}</h2>
              <LocalSaveNote />
            </div>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirmClear={handleClearReadings} />
            )}
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">m<span className="hidden sm:inline"> (kg)</span></th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">t<span className="hidden sm:inline"> (s)</span></th>
                  <th className="hidden sm:table-cell py-3 px-4">n₁</th>
                  <th className="hidden sm:table-cell py-3 px-4">n₂</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">I<span className="hidden sm:inline"> (kg·m²)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {FLYWHEEL_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-100">{formatMassKg(r.massKg)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">
                        {r.fallTimeS.toFixed(2)}
                        <div className="sm:hidden text-[10px] text-slate-400">
                          n₁:{r.n1.toFixed(2)} · n₂:{r.n2.toFixed(1)}
                        </div>
                      </td>
                      <td className="hidden sm:table-cell py-3 px-4 text-slate-300">{r.n1.toFixed(2)}</td>
                      <td className="hidden sm:table-cell py-3 px-4 text-emerald-300">{r.n2.toFixed(1)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 font-semibold text-amber-400">{r.calculatedI.toFixed(5)}</td>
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

      {/* Section 4: Live Scatter Graph (I vs Hanging Mass m) */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Graph: Moment of Inertia I (kg·m²) vs Hanging Mass m (kg)
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Repeat determinations (scatter — I is independent of mass m)
            </span>
          </div>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg
              viewBox={`0 0 ${GW} ${GH}`}
              className="w-full h-auto block"
              role="img"
              aria-label="Moment of inertia I versus hanging mass m scatter graph"
              data-testid="fw-graph-svg"
            >
              {yTicks.map((val) => (
                <g key={val.toFixed(4)}>
                  <line x1={padL} y1={yToPx(val)} x2={GW - padR} y2={yToPx(val)} stroke="#1e293b" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={yToPx(val) + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    data-testid="fw-y-tick"
                  >
                    {val.toFixed(Math.max(3, yAxis.decimals))}
                  </text>
                </g>
              ))}
              {xTicks.map((mVal) => (
                <g key={mVal.toFixed(2)}>
                  <line x1={xToPx(mVal)} y1={padT} x2={xToPx(mVal)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text
                    x={xToPx(mVal)}
                    y={padT + plotH + 16}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontFamily="IBM Plex Mono, monospace"
                    data-testid="fw-x-tick"
                  >
                    {mVal.toFixed(Math.max(1, xAxis.decimals))}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Hanging Mass m (kg)
              </text>
              <text x={18} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 18 ${padT + plotH / 2})`}>
                I (kg·m²)
              </text>

              {/* Average I dashed line — revealed ONLY after >= 3 distinct readings */}
              {resultUnlocked && summary.averageI !== null && (
                <line
                  x1={padL}
                  y1={yToPx(summary.averageI)}
                  x2={GW - padR}
                  y2={yToPx(summary.averageI)}
                  stroke="#10b981"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
              )}

              {/* Reference I line — revealed ONLY after >= 3 distinct readings */}
              {resultUnlocked && (
                <line
                  x1={padL}
                  y1={yToPx(TRUE_I_KGM2)}
                  x2={GW - padR}
                  y2={yToPx(TRUE_I_KGM2)}
                  stroke="#38bdf8"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}

              {/* Scatter points for independent mass trials (no connecting polyline) */}
              {readings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(r.massKg)}
                  cy={yToPx(r.calculatedI)}
                  r="5.2"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.8"
                  data-testid="fw-scatter-point"
                />
              ))}

              {readings.length === 0 && (
                <text
                  x={padL + plotW / 2}
                  y={padT + plotH / 2}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="11.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Run at least 3 different hanging masses m (kg) to plot I vs m &amp; mean line
                </text>
              )}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Measured I (scatter)
            </span>
            {resultUnlocked && summary.averageI !== null && (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400" />
                Mean I: {summary.averageI.toFixed(5)} kg·m²
              </span>
            )}
            {resultUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="w-4 h-0 border-t-2 border-dotted border-sky-400" />
                Reference I₀: {TRUE_I_KGM2.toFixed(3)} kg·m²
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={FLYWHEEL_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        readingsCount={distinctCount}
        items={[
          {
            label: 'Average I',
            value: summary.averageI !== null ? `${summary.averageI.toFixed(5)} kg·m²` : '—',
            tone: 'amber',
          },
          {
            label: 'Error (%)',
            value: summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            tone: 'emerald',
          },
          { label: 'Count', value: `${summary.count}`, tone: 'slate' },
        ]}
        discussion={
          <span>
            <strong className="text-slate-100">Discussion:</strong> Standard reference moment of inertia is{' '}
            <span className="font-mono text-sky-300">I₀ = {TRUE_I_KGM2.toFixed(3)} kg·m²</span>. Your measured mean is{' '}
            <span className="font-mono text-amber-300">{summary.averageI?.toFixed(5)} kg·m²</span> with percentage error{' '}
            <span className="font-mono text-emerald-300">{summary.percentError?.toFixed(2)}%</span>{' '}
            (computed as <span className="font-mono text-slate-300">|I − I₀| / I₀ × 100%</span> using reference <span className="font-mono text-slate-300">I₀ = {TRUE_I_KGM2.toFixed(3)} kg·m²</span>).
          </span>
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={FLYWHEEL_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={FLYWHEEL_TEXTS.vivaHeading} questions={FLYWHEEL_VIVA} />
    </ExperimentShell>
  );
};
