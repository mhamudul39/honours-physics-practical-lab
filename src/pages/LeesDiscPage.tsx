import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ApparatusDiagramFrame } from '../components/ApparatusDiagramFrame';
import { MobileReadoutPanel } from '../components/MobileReadoutPanel';
import { useIsPhone } from '../utils/useIsPhone';
import { AlertTriangle, Flame, Pause, Play, Plus, RotateCcw, Snowflake, Trash2 } from 'lucide-react';
import { LEES_REPORT, LEES_TEXTS, LEES_VIVA } from '../data/content/lees';
import {
  COOLING_START_TEMP_C,
  LEES_AREA_M2,
  LEES_BRASS_SPEC_HEAT,
  LEES_DISC_MASS_KG,
  LEES_RADIUS_M,
  LEES_SAMPLE_THICKNESS_M,
  LeesCoolingReading,
  ROOM_TEMP_C,
  STEADY_T1_C,
  STEADY_T2_C,
  TRUE_K_WMK,
  calculateCoolingTemperatureC,
  clamp,
  computeLeesSummary,
  createLeesReading,
  deduplicateCoolingReadings,
} from '../utils/leesDisc';
import {
  DUPLICATE_SETTING_WARNING,
  MIN_READINGS_FOR_RESULT,
  hasDuplicateSetting,
  validateLeesDiscReading,
} from '../utils/readingValidation';
import { getNextReadingSeq } from '../utils/experimentStorage';
import { buildAlignedAxis } from '../utils/graphAxis';
import { useExperimentReadings } from '../utils/useExperimentReadings';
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

interface LeesDiscPageProps {
  onBackHome: () => void;
}

type SimMode = 'idle' | 'heating' | 'cooling';

const AUTO_RECORD_INTERVAL_SEC = 45;
const SIM_STEP_SEC = 15;
const REAL_TICK_MS = 450;

export const LeesDiscPage: React.FC<LeesDiscPageProps> = ({ onBackHome }) => {
  const isPhone = useIsPhone();
  // Never persist steady-state flag across reload: Cooling Mode stays locked until steady state is reached again.
  const [mode, setMode] = useState<SimMode>('idle');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [autoRecordEnabled, setAutoRecordEnabled] = useState<boolean>(false);
  const [t1, setT1] = useState<number>(ROOM_TEMP_C);
  const [t2, setT2] = useState<number>(ROOM_TEMP_C);
  const [coolTimeSec, setCoolTimeSec] = useState<number>(0);
  const [flameTick, setFlameTick] = useState<number>(0);
  const [readings, setReadings, clearStoredReadings] =
    useExperimentReadings<LeesCoolingReading>('lees-disc', {
      dedupeKey: (r) => String(r.timeSec),
    });
  const [readingWarning, setReadingWarning] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const [hasReachedSteady, setHasReachedSteady] = useState<boolean>(false);

  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));
  const lastRecordedStepRef = useRef<number>(-1);
  const autoRecordRef = useRef<boolean>(autoRecordEnabled);
  autoRecordRef.current = autoRecordEnabled;

  const steadyReached = t1 >= STEADY_T1_C - 0.5 && t2 >= STEADY_T2_C - 0.5;
  const canStartCooling = steadyReached || hasReachedSteady || mode === 'cooling';
  const canAddReading = mode === 'cooling';
  const summary = useMemo(() => computeLeesSummary(readings), [readings]);
  const resultUnlocked =
    summary.uniqueTimeCount >= MIN_READINGS_FOR_RESULT &&
    summary.bracketsT2 &&
    summary.slopeCPerSec !== null &&
    summary.calculatedK !== null;

  useEffect(() => {
    if (steadyReached && !hasReachedSteady) {
      setHasReachedSteady(true);
    }
  }, [steadyReached, hasReachedSteady]);

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const discDiameterCm = LEES_RADIUS_M * 200;
    const areaCm2 = LEES_AREA_M2 * 1e4;
    const constantsStep: CalculationStep = {
      title: 'Step 1 — Brass Disc Geometry & Constants (r, A, s)',
      expression: `D = ${discDiameterCm.toFixed(1)} cm ⇒ r = D / 2 = ${LEES_RADIUS_M.toFixed(3)} m; A = πr² = π × (${LEES_RADIUS_M.toFixed(3)})² = ${LEES_AREA_M2.toExponential(3)} m² (${areaCm2.toFixed(2)} cm²); m = ${LEES_DISC_MASS_KG} kg; s (brass) = ${LEES_BRASS_SPEC_HEAT} J/(kg·K); d = ${LEES_SAMPLE_THICKNESS_M} m`,
      result: `A = ${LEES_AREA_M2.toExponential(3)} m², s = ${LEES_BRASS_SPEC_HEAT} J/(kg·K)`,
    };

    const uniquePts = deduplicateCoolingReadings(readings);
    if (!resultUnlocked || summary.slopeCPerSec === null || summary.calculatedK === null) {
      const pendingSteps: CalculationStep[] = [
        constantsStep,
        ...readings.map((r) => ({
          title: `Reading #${r.index} (t = ${r.timeSec} s)`,
          expression: `Recorded cooling disc temperature at t = ${r.timeSec} s`,
          result: `T_disc = ${r.temperatureC.toFixed(1)} °C`,
        })),
      ];
      pendingSteps.push({
        title: 'Slope dT/dt & Conductivity K — Pending',
        expression:
          uniquePts.length < MIN_READINGS_FOR_RESULT
            ? `Record at least ${MIN_READINGS_FOR_RESULT} distinct timestamps bracketing T₂ = ${STEADY_T2_C.toFixed(0)}°C (both above and below ${STEADY_T2_C.toFixed(0)}°C) to unlock slope dT/dt and K.`
            : `Your cooling readings do not bracket T₂ = ${STEADY_T2_C.toFixed(0)}°C yet. Record temperatures both above and below ${STEADY_T2_C.toFixed(0)}°C so the tangent at T₂ can be found.`,
        result: 'Pending',
      });
      return pendingSteps;
    }

    const first = uniquePts[0];
    const last = uniquePts[uniquePts.length - 1];
    const dT = STEADY_T1_C - STEADY_T2_C;
    return [
      constantsStep,
      {
        title: `Step 2 — Cooling Curve Tangent Slope at T₂ (${STEADY_T2_C} °C)`,
        expression: `From ${uniquePts.length} distinct timestamps (t = ${first.timeSec}–${last.timeSec} s, T_disc = ${first.temperatureC.toFixed(1)}–${last.temperatureC.toFixed(1)} °C) bracketing T₂ = ${STEADY_T2_C}°C at t ≈ ${summary.tangentTimeAtT2Sec?.toFixed(0) ?? '—'} s`,
        result: `dT/dt = ${summary.slopeCPerSec.toFixed(5)} °C/s`,
      },
      {
        title: 'Step 3 — Thermal Conductivity K',
        expression: `K = [${LEES_DISC_MASS_KG} × ${LEES_BRASS_SPEC_HEAT} × ${summary.slopeCPerSec.toFixed(5)} × ${LEES_SAMPLE_THICKNESS_M}] / [${LEES_AREA_M2.toExponential(3)} × (${STEADY_T1_C} − ${STEADY_T2_C})] (ΔT = ${dT} °C)`,
        result: `K = ${summary.calculatedK.toFixed(4)} W/(m·K)`,
      },
    ];
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.calculatedK === null || summary.percentError === null) {
      return [];
    }
    return [
      `Calculated K = ${summary.calculatedK.toFixed(4)} W/(m·K)`,
      `Error (%) = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [summary, resultUnlocked]);

  // Accelerated physics simulation loop (heating & cooling; auto-record ONLY when user opts in)
  useEffect(() => {
    if (mode === 'idle' || isPaused) return;

    const interval = window.setInterval(() => {
      setFlameTick((f) => f + 1);

      if (mode === 'heating') {
        setT1((prev) => {
          const next = prev + (STEADY_T1_C - prev) * 0.24;
          return Math.abs(STEADY_T1_C - next) < 0.08 ? STEADY_T1_C : next;
        });
        setT2((prev) => {
          const next = prev + (STEADY_T2_C - prev) * 0.20;
          return Math.abs(STEADY_T2_C - next) < 0.08 ? STEADY_T2_C : next;
        });
      } else if (mode === 'cooling') {
        setCoolTimeSec((prevSec) => {
          const nextSec = prevSec + SIM_STEP_SEC;
          const temp = calculateCoolingTemperatureC(nextSec);
          setT2(temp);

          // Auto-record ONLY when user explicitly toggles auto-record ON, and never duplicate timestamps
          if (autoRecordRef.current) {
            const step = Math.floor(nextSec / AUTO_RECORD_INTERVAL_SEC);
            if (step > lastRecordedStepRef.current && nextSec <= 630) {
              lastRecordedStepRef.current = step;
              setReadings((prev) => {
                if (prev.some((r) => r.timeSec === nextSec)) return prev;
                const seq = nextSeqRef.current++;
                const id = `ld-${Date.now()}-${seq}`;
                return [
                  ...prev,
                  createLeesReading(id, prev.length + 1, nextSec, temp),
                ];
              });
            }
          }

          if (nextSec >= 630) {
            setIsPaused(true);
          }
          return nextSec;
        });
      }
    }, REAL_TICK_MS);

    return () => window.clearInterval(interval);
  }, [mode, isPaused, setReadings]);

  const handleStartHeating = () => {
    setMode('heating');
    setIsPaused(false);
    setReadingWarning(null);
    setDuplicateWarning(null);
  };

  const handleStartCooling = () => {
    if (!canStartCooling) {
      setReadingWarning(
        `Cooling Mode is locked until steady state is reached. Click "Start Steam Heating" and wait until T₁ ≈ ${STEADY_T1_C.toFixed(0)}°C and T₂ ≈ ${STEADY_T2_C.toFixed(0)}°C.`
      );
      return;
    }
    setMode('cooling');
    setIsPaused(false);
    setReadingWarning(null);
    setDuplicateWarning(null);
    setCoolTimeSec(0);
    setT1(STEADY_T1_C);
    setT2(COOLING_START_TEMP_C);
    lastRecordedStepRef.current = 0;
    // Never wipe existing saved readings and never auto-add a reading without user action.
  };

  const handleManualAddReading = () => {
    if (mode !== 'cooling') {
      const check = validateLeesDiscReading({
        phase: steadyReached || hasReachedSteady ? 'steady' : mode,
      });
      setReadingWarning(
        !check.ok
          ? check.error ?? 'Reach steady state and start Cooling Mode before recording cooling readings.'
          : 'Switch to Cooling Mode first so the brass disc cools freely alone, then click Add Reading.'
      );
      setDuplicateWarning(null);
      return;
    }

    setReadingWarning(null);
    const curSec = Math.round(coolTimeSec);
    const isDup = hasDuplicateSetting(readings, (r) => r.timeSec === curSec);
    if (isDup) {
      setDuplicateWarning(
        `${DUPLICATE_SETTING_WARNING} (Timestamp t = ${curSec} s is already recorded — wait for the cooling timer to advance.)`
      );
      return;
    }
    setDuplicateWarning(null);

    const seq = nextSeqRef.current++;
    const id = `ld-${Date.now()}-${seq}`;
    const curT2 = t2;
    setReadings((prev) => [
      ...prev,
      createLeesReading(id, prev.length + 1, curSec, curT2),
    ]);
  };

  const handleReset = () => {
    setMode('idle');
    setIsPaused(false);
    setHasReachedSteady(false);
    setAutoRecordEnabled(false);
    setT1(ROOM_TEMP_C);
    setT2(ROOM_TEMP_C);
    setCoolTimeSec(0);
    setReadingWarning(null);
    setDuplicateWarning(null);
    lastRecordedStepRef.current = -1;
  };

  const handleClearReadings = () => {
    clearStoredReadings();
    nextSeqRef.current = 1;
    lastRecordedStepRef.current = -1;
    setReadingWarning(null);
    setDuplicateWarning(null);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  // Cooling curve SVG dimensions — auto-scaled strictly from student readings
  const GW = 540;
  const GH = 250;
  const padL = 54;
  const padR = 22;
  const padT = 22;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const sortedReadings = useMemo(
    () => [...readings].sort((a, b) => a.timeSec - b.timeSec),
    [readings]
  );

  const uniqueCurvePoints = useMemo(
    () => deduplicateCoolingReadings(readings),
    [readings]
  );

  const maxDataSec =
    uniqueCurvePoints.length > 0
      ? uniqueCurvePoints[uniqueCurvePoints.length - 1].timeSec
      : 0;
  const rawMaxSec = Math.max(240, maxDataSec + 45);
  const timeStep = rawMaxSec > 480 ? 120 : 60;
  const timeAxis = buildAlignedAxis(0, rawMaxSec, 5, {
    clampMinZero: true,
    fixedStep: timeStep,
  });
  const tMaxSec = timeAxis.max;
  const timeTicks = timeAxis.ticks;

  const minDataTemp =
    uniqueCurvePoints.length > 0
      ? Math.min(...uniqueCurvePoints.map((r) => r.temperatureC))
      : 55;
  const maxDataTemp =
    uniqueCurvePoints.length > 0
      ? Math.max(...uniqueCurvePoints.map((r) => r.temperatureC))
      : 85;
  const rawTempMin =
    uniqueCurvePoints.length > 0 ? Math.max(20, minDataTemp - 4) : 55;
  const rawTempMax =
    uniqueCurvePoints.length > 0 ? Math.min(100, maxDataTemp + 4) : 85;
  const tempStep = rawTempMax - rawTempMin > 30 ? 10 : 5;
  const tempAxis = buildAlignedAxis(rawTempMin, rawTempMax, 5, {
    fixedStep: tempStep,
    minSpan: 15,
  });
  const tempMin = tempAxis.min;
  const tempMax = tempAxis.max;
  const tempTicks = tempAxis.ticks;

  const xToPx = (sec: number) =>
    padL + (clamp(sec, 0, tMaxSec) / Math.max(1, tMaxSec)) * plotW;
  const yToPx = (temp: number) =>
    padT +
    plotH -
    ((clamp(temp, tempMin, tempMax) - tempMin) / Math.max(1, tempMax - tempMin)) *
      plotH;

  // Tangent line strictly touching at T = T2 (72.0 °C) ONLY when resultUnlocked
  const studentTangent = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.slopeCPerSec === null ||
      summary.tangentTimeAtT2Sec === null
    ) {
      return null;
    }
    const t0 = summary.tangentTimeAtT2Sec;
    const T0 = STEADY_T2_C;
    const span = Math.max(60, Math.min(150, tMaxSec * 0.26));
    const x1 = clamp(t0 - span, 0, tMaxSec);
    const x2 = clamp(t0 + span, 0, tMaxSec);
    const y1 = T0 + summary.slopeCPerSec * (t0 - x1);
    const y2 = T0 - summary.slopeCPerSec * (x2 - t0);
    return { t0, T0, x1, y1, x2, y2 };
  }, [resultUnlocked, summary.slopeCPerSec, summary.tangentTimeAtT2Sec, tMaxSec]);

  const flameScale = 0.92 + (flameTick % 3) * 0.08;
  const t1FillH = clamp(((t1 - 20) / 85) * 90, 6, 90);
  const t2FillH = clamp(((t2 - 20) / 85) * 90, 6, 90);
  const isCooling = mode === 'cooling';

  return (
    <ExperimentShell
      experimentId="lees-disc"
      title={LEES_TEXTS.title}
      subtitle={LEES_TEXTS.subtitle}
      printButtonLabel={LEES_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="K = [ m · s · (dT/dt) · d ] / [ A · (T₁ − T₂) ]"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="ld-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{LEES_REPORT.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={LEES_TEXTS.title}
          subtitle={LEES_TEXTS.subtitle}
          tableHeading={LEES_TEXTS.tableHeading}
          content={LEES_REPORT}
          columns={['#', 'Time (s)', 'Disc Temp T₂ (°C)']}
          rows={readings.map((r) => [r.index, r.timeSec, r.temperatureC.toFixed(1)])}
          graph={{
            title: 'Cooling Curve: Disc Temperature T₂ (°C) vs Time t (s)',
            xLabel: 'Time t (s)',
            yLabel: 'Disc Temperature T₂ (°C)',
            emptyNote: 'Add cooling readings to display the T₂ vs t cooling curve here.',
            series: [
              {
                name: 'Recorded Cooling Points',
                kind: 'line',
                color: '#0f172a',
                points: sortedReadings.map((r) => ({ x: r.timeSec, y: r.temperatureC })),
              },
            ],
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'K',
              value:
                resultUnlocked && summary.calculatedK !== null
                  ? `${summary.calculatedK.toFixed(4)} W/(m·K)`
                  : '—',
            },
            {
              label: 'Error (%)',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'dT/dt at T₂',
              value:
                resultUnlocked && summary.slopeCPerSec !== null
                  ? `${summary.slopeCPerSec.toFixed(5)} °C/s`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums px-0.5">
            <span className="text-slate-300">
              {isCooling ? 'T₁(steady):' : 'T₁:'}
              <strong className="text-red-400">{t1.toFixed(1)}°</strong>
            </span>
            <span className="text-slate-300">
              {isCooling ? 'Disc T₂:' : 'T₂:'}
              <strong className="text-sky-300">{t2.toFixed(1)}°</strong>
            </span>
            <span className="text-slate-300">
              t:<strong className="text-amber-400">{coolTimeSec}s</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartHeating}
              aria-label="Heat"
              className={`inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg shrink-0 cursor-pointer ${
                mode === 'heating'
                  ? 'bg-orange-500 text-slate-950'
                  : 'bg-slate-800 border border-slate-700 text-amber-400'
              }`}
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleStartCooling}
              aria-disabled={!canStartCooling}
              aria-label="Cooling Mode"
              className={`inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg shrink-0 transition-opacity cursor-pointer ${
                !canStartCooling
                  ? 'bg-slate-800/60 border border-slate-700 text-slate-500 opacity-60'
                  : isCooling
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800 border border-sky-500/40 text-sky-300'
              }`}
            >
              <Snowflake className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleManualAddReading}
              aria-disabled={!canAddReading}
              data-testid="ld-mobile-add-reading"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                !canAddReading
                  ? 'bg-slate-800 border border-slate-700 text-slate-400'
                  : 'bg-amber-500 text-slate-950 active:bg-amber-400'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{LEES_TEXTS.addReadingButton}</span>
            </button>
          </div>
          {(readingWarning || duplicateWarning) && (
            <p className="text-[11px] text-amber-200 leading-snug">
              {readingWarning || duplicateWarning}
            </p>
          )}
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {LEES_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            {!isCooling && (
              <>
                <span>
                  T₁: <strong className="text-red-400">{t1.toFixed(1)} °C</strong>
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>
              {isCooling ? 'Cooling Disc T₂' : 'T₂'}:{' '}
              <strong className="text-sky-300">{t2.toFixed(1)} °C</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              t: <strong className="text-amber-400">{coolTimeSec} s</strong>
            </span>
          </div>
        </div>

        <ApparatusDiagramFrame
          title="Lee's Disc Thermal Conductivity Apparatus"
          testIdPrefix="lees-diagram"
          mobilePanel={
            <MobileReadoutPanel
              title={LEES_TEXTS.labels.stopwatch}
              statusText={
                mode === 'heating'
                  ? steadyReached
                    ? 'STEADY STATE'
                    : 'HEATING'
                  : isCooling
                  ? 'COOLING ALONE'
                  : 'READY'
              }
              statusColor={steadyReached ? '#10b981' : isCooling ? '#38bdf8' : '#f59e0b'}
              items={[
                {
                  label: 'Cooling Time (t)',
                  value: `${coolTimeSec} s`,
                  color: isCooling && !isPaused ? '#38bdf8' : '#fbbf24',
                },
                {
                  label: isCooling ? 'Disc Temp (T2)' : 'Lower Temp (T2)',
                  value: `${t2.toFixed(1)}°C`,
                  color: '#bae6fd',
                },
                {
                  label: 'Upper Temp (T1)',
                  value: isCooling ? `${STEADY_T1_C.toFixed(1)}°C (steady)` : `${t1.toFixed(1)}°C`,
                  color: '#fca5a5',
                },
                {
                  label: 'Disc Mass (m)',
                  value: `${LEES_DISC_MASS_KG} kg`,
                  color: '#e2e8f0',
                },
              ]}
              hint={`s = ${LEES_BRASS_SPEC_HEAT} J/(kg·K) · r = ${(LEES_RADIUS_M * 100).toFixed(1)} cm · d = ${(LEES_SAMPLE_THICKNESS_M * 1000).toFixed(1)} mm · A = ${(LEES_AREA_M2 * 1e4).toFixed(1)} cm²`}
            />
          }
        >
            <svg
              viewBox={isPhone ? '16 12 624 416' : '16 12 868 440'}
              className="block w-full h-auto select-none"
              data-testid="lees-svg"
              role="img"
              aria-label={
                isCooling
                  ? 'Lee Disc cooling phase showing brass disc suspended alone with Thermometer 2 and stopwatch'
                  : LEES_TEXTS.apparatusHeading
              }
            >
              <defs>
                <linearGradient id="ldMetal" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
                <linearGradient id="ldBrass" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              <rect width="920" height="460" fill="#0d1526" />

              {/* Grounded laboratory bench & connected retort suspension stand */}
              <g data-testid="lees-retort-stand">
                {/* Lab bench tabletop supporting both burner and stand base */}
                <rect x="24" y="414" width="612" height="8" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                {/* Heavy cast-iron retort stand base on bench */}
                <rect x="526" y="400" width="108" height="14" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
                <rect x="616" y="392" width="18" height="8" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
                {/* Vertical steel retort stand rod anchored in base up to bosshead clamp */}
                <rect x="620" y="20" width="10" height="372" rx="2" fill="url(#ldMetal)" stroke="#64748b" strokeWidth="1" />
                {/* Horizontal suspension crossbar clamped to vertical stand rod */}
                <rect x="256" y="24" width="364" height="10" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
                {/* Bosshead clamp & thumbscrew joining vertical rod to crossbar */}
                <rect x="612" y="19" width="24" height="20" rx="3" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
                <circle cx="624" cy="29" r="3" fill="#cbd5e1" />
                {/* Top crossbar suspension hooks */}
                <circle cx="268" cy="36" r="3.5" fill="none" stroke="#cbd5e1" strokeWidth="1.6" />
                <circle cx="492" cy="36" r="3.5" fill="none" stroke="#cbd5e1" strokeWidth="1.6" />
                {/* Taut suspension cords from crossbar hooks down to brass disc side lugs */}
                <line x1="268" y1="39.5" x2="268" y2="225" stroke="#cbd5e1" strokeWidth="1.8" />
                <line x1="492" y1="39.5" x2="492" y2="225" stroke="#cbd5e1" strokeWidth="1.8" />
              </g>

              {/* Heating/Idle Setup: Steam Chamber + Specimen Disc + Thermometer 1 + Burner */}
              {!isCooling ? (
                <>
                  <HighlightGroup partKey="steamChamber">
                    <g data-testid="lees-steam-chamber">
                      <rect x="276" y="128" width="208" height="72" rx="6" fill="url(#ldMetal)" stroke="#cbd5e1" strokeWidth="1.5" />
                      {/* Steam Inlet (left) & Steam Outlet (right) */}
                      <path d="M 276 156 L 204 156" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
                      <path d="M 484 156 L 552 156" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
                      <text x="234" y="143" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                        Steam Inlet →
                      </text>
                      <text x="530" y="143" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                        → Steam Outlet
                      </text>
                      {mode === 'heating' && (
                        <g fill="#e2e8f0" fillOpacity="0.5">
                          <circle cx={566} cy={148 - (flameTick % 4) * 5} r="5" />
                          <circle cx={578} cy={140 - (flameTick % 3) * 6} r="4" />
                        </g>
                      )}
                      <rect x="310" y="148" width="140" height="30" rx="6" fill="#0f172a" fillOpacity="0.78" />
                      <text x="380" y="168" textAnchor="middle" fill="#f8fafc" fontSize="13.4" fontWeight="700">
                        {LEES_TEXTS.labels.steamChamber}
                      </text>
                    </g>
                  </HighlightGroup>

                  <HighlightGroup partKey="specimenDisc">
                    <g data-testid="lees-specimen-disc">
                      <rect
                        x="278"
                        y="202"
                        width="204"
                        height="16"
                        rx="2"
                        fill="#b45309"
                        stroke="#fde68a"
                        strokeWidth="1.2"
                      />
                      {/* Clear Specimen Disc callout label */}
                      <line x1="278" y1="210" x2="218" y2="274" stroke="#fde68a" strokeWidth="1.3" strokeDasharray="3 2" />
                      <rect x="26" y="264" width="192" height="24" rx="5" fill="#0b1120" stroke="#f59e0b" strokeOpacity="0.7" strokeWidth="1.1" />
                      <text x="122" y="280" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                        Specimen Disc (d = 3 mm)
                      </text>
                    </g>
                  </HighlightGroup>
                </>
              ) : (
                /* Cooling Phase: Disc Alone Banner + Cooling Radiation Waves */
                <g data-testid="lees-cooling-alone-banner">
                  <rect x="184" y="64" width="392" height="44" rx="8" fill="#0b1120" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.3" />
                  <text x="380" y="83" textAnchor="middle" fill="#bae6fd" fontSize="11.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                    COOLING PHASE — DISC ALONE
                  </text>
                  <text x="380" y="100" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                    Steam chamber &amp; specimen removed (T₁ steady = {STEADY_T1_C.toFixed(0)}°C)
                  </text>
                  {/* Gentle heat dissipation waves above and below brass disc */}
                  {[315, 380, 445].map((wx) => (
                    <g key={wx} stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.5" fill="none">
                      <path d={`M ${wx} 206 Q ${wx + 6} ${194 - (flameTick % 3) * 3} ${wx} 182`} />
                      <path d={`M ${wx} 274 Q ${wx - 6} ${286 + (flameTick % 3) * 3} ${wx} 298`} />
                    </g>
                  ))}
                </g>
              )}

              {/* Heavy Brass Disc (always suspended via bolted brass side lugs) */}
              <HighlightGroup partKey="disc">
                {/* Side suspension lugs & eyelet rings welded to upper shoulders of brass disc */}
                <rect x="263" y="222" width="15" height="12" rx="2" fill="url(#ldBrass)" stroke="#78350f" strokeWidth="1.2" />
                <circle cx="268" cy="228" r="3.2" fill="#0d1526" stroke="#fde68a" strokeWidth="1.4" />
                <rect x="482" y="222" width="15" height="12" rx="2" fill="url(#ldBrass)" stroke="#78350f" strokeWidth="1.2" />
                <circle cx="492" cy="228" r="3.2" fill="#0d1526" stroke="#fde68a" strokeWidth="1.4" />
                <rect
                  x="276"
                  y="220"
                  width="208"
                  height="38"
                  rx="4"
                  fill="url(#ldBrass)"
                  stroke="#78350f"
                  strokeWidth="1.6"
                />
                {/* Machined thermometer well on right edge of brass disc */}
                <rect x="454" y="240" width="30" height="12" rx="3" fill="#451a03" stroke="#b45309" strokeWidth="1" />
                <text x="372" y="244" textAnchor="middle" fill="#1c1917" fontSize="13.4" fontWeight="700">
                  {LEES_TEXTS.labels.disc}
                </text>
              </HighlightGroup>

              {/* Thermometers: T1 seated directly in steam chamber well; T2 seated directly in brass disc well */}
              <HighlightGroup partKey="thermometer">
                {!isCooling && (
                  <g data-testid="lees-thermometer-1">
                    {/* Machined thermometer pocket in left wall of steam chamber */}
                    <rect x="276" y="176" width="28" height="12" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
                    {/* Horizontal glass thermometer stem extending cleanly into chamber pocket */}
                    <rect x="132" y="175" width="164" height="14" rx="7" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
                    {/* Mercury column proportional to T1 */}
                    <rect
                      x={288 - Math.max(16, (t1FillH / 90) * 144)}
                      y="179"
                      width={Math.max(16, (t1FillH / 90) * 144)}
                      height="6"
                      rx="3"
                      fill="#dc2626"
                    />
                    {/* Mercury bulb seated firmly INSIDE steam chamber well (no floating bulb) */}
                    <circle cx="290" cy="182" r="5.5" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
                    <text x="196" y="167" textAnchor="middle" fill="#fca5a5" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                      T1: {t1.toFixed(1)}°C
                    </text>
                    <text x="150" y="205" textAnchor="middle" fill="#cbd5e1" fontSize="10.8" fontWeight="600">
                      {LEES_TEXTS.labels.thermometer} 1 (in Steam Chamber)
                    </text>
                  </g>
                )}

                <g data-testid="lees-thermometer-2">
                  {/* Horizontal glass thermometer stem inserted directly into brass disc pocket */}
                  <rect
                    x="462"
                    y="239"
                    width="148"
                    height="14"
                    rx="7"
                    fill="#e2e8f0"
                    stroke={isCooling ? '#38bdf8' : '#475569'}
                    strokeWidth={isCooling ? '1.8' : '1.3'}
                  />
                  {/* Blue/mercury column proportional to T2 */}
                  <rect
                    x="468"
                    y="243"
                    width={Math.max(16, (t2FillH / 90) * 130)}
                    height="6"
                    rx="3"
                    fill="#0284c7"
                  />
                  {/* Thermometer bulb seated firmly INSIDE brass disc pocket (never floating) */}
                  <circle cx="468" cy="246" r="5.5" fill="#0284c7" stroke="#075985" strokeWidth="1" />
                  <text x="546" y="229" textAnchor="middle" fill="#bae6fd" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                    {isCooling ? `T_disc: ${t2.toFixed(1)}°C` : `T2: ${t2.toFixed(1)}°C`}
                  </text>
                  <text x="546" y="270" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
                    {isCooling ? 'Disc Temp (T2)' : `${LEES_TEXTS.labels.thermometer} 2 (in Brass Disc)`}
                  </text>
                </g>
              </HighlightGroup>

              {/* Bunsen Burner (only present during heating/idle, removed in cooling phase) */}
              {!isCooling && (
                <g transform="translate(340, 326)">
                  <rect x="10" y="76" width="60" height="12" rx="3" fill="#475569" stroke="#94a3b8" />
                  <rect x="31" y="24" width="18" height="52" rx="2" fill="#64748b" stroke="#cbd5e1" />
                  {mode === 'heating' && (
                    <g
                      style={{
                        transformOrigin: '40px 24px',
                        transform: `scale(${flameScale})`,
                      }}
                    >
                      <path
                        d="M 40 -36 Q 18 -6 30 24 L 50 24 Q 62 -6 40 -36 Z"
                        fill="#f97316"
                        fillOpacity="0.9"
                      />
                      <path
                        d="M 40 -18 Q 29 0 34 24 L 46 24 Q 51 0 40 -18 Z"
                        fill="#38bdf8"
                        fillOpacity="0.95"
                      />
                    </g>
                  )}
                </g>
              )}

              {!isPhone && (
              <>
              <HighlightGroup partKey="stopwatch">
                <g transform="translate(668, 128)">
                  <rect x="0" y="0" width="204" height="148" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
                  <rect x="77" y="-12" width="50" height="12" rx="3" fill="#eab308" />
                  <rect x="20" y="24" width="164" height="58" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                  <text
                    x="102"
                    y="62"
                    textAnchor="middle"
                    fill={isCooling && !isPaused ? '#38bdf8' : '#fbbf24'}
                    fontSize="26"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    {coolTimeSec} s
                  </text>
                  <text x="102" y="108" textAnchor="middle" fill="#cbd5e1" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
                    {mode === 'heating'
                      ? steadyReached
                        ? 'STEADY STATE'
                        : 'HEATING'
                      : isCooling
                      ? 'COOLING ALONE'
                      : 'READY'}
                  </text>
                  <text x="102" y="132" textAnchor="middle" fill="#f8fafc" fontSize="13.4" fontWeight="600">
                    {LEES_TEXTS.labels.stopwatch}
                  </text>
                </g>
              </HighlightGroup>

              {/* Constants caption */}
              <text x="460" y="440" textAnchor="middle" fill="#94a3b8" fontSize="11.6" fontFamily="IBM Plex Mono, monospace">
                m = {LEES_DISC_MASS_KG} kg · s = {LEES_BRASS_SPEC_HEAT} J/(kg·K) · r = {(LEES_RADIUS_M * 100).toFixed(1)} cm · d = {(LEES_SAMPLE_THICKNESS_M * 1000).toFixed(1)} mm · A = {(LEES_AREA_M2 * 1e4).toFixed(1)} cm²
              </text>
              </>
              )}
            </svg>
        </ApparatusDiagramFrame>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-b border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">
                {isCooling ? 'Steam T₁ (steady)' : 'Steam T₁ (°C)'}
              </div>
              <div className={`text-base md:text-lg font-mono font-semibold tabular-nums mt-0.5 ${isCooling ? 'text-slate-400' : 'text-red-400'}`}>
                {t1.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                {isCooling ? 'Disc Temp T₂ (°C)' : 'Disc T₂ (°C)'}
              </div>
              <div className="text-base md:text-lg font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {t2.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Cooling Time (s)</div>
              <div className="text-base md:text-lg font-mono font-semibold text-amber-400 tabular-nums mt-0.5">
                {coolTimeSec}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-3">
            <button
              type="button"
              onClick={handleStartHeating}
              data-testid="ld-start-heating"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'heating'
                  ? 'bg-orange-500 text-slate-950'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              <Flame className="w-4 h-4" />
              {LEES_TEXTS.labels.startButton}
            </button>

            <button
              type="button"
              onClick={handleStartCooling}
              aria-disabled={!canStartCooling}
              data-testid="ld-start-cooling"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                !canStartCooling
                  ? 'border-slate-700 bg-slate-800/50 text-slate-400 opacity-70'
                  : 'border-sky-500/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
              }`}
            >
              <Snowflake className="w-4 h-4" />
              Cooling Mode
            </button>
          </div>

          {!canStartCooling && (
            <p className="text-xs text-slate-400" data-testid="ld-steady-gate-note">
              Reach steady state with steam first (T₁ ≈ {STEADY_T1_C.toFixed(0)}°C, T₂ ≈ {STEADY_T2_C.toFixed(0)}°C) to unlock Cooling Mode and Add Reading.
            </p>
          )}

          {/* Explicit time-speed & optional auto-record disclosure (OFF by default — no auto-adding without user action) */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span data-testid="ld-time-speed-note" className="font-mono text-slate-400">
              Time speed: {SIM_STEP_SEC} s sim / {(REAL_TICK_MS / 1000).toFixed(2)} s real (≈33×) · Optional auto-record interval: every {AUTO_RECORD_INTERVAL_SEC} s
            </span>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-sky-300">
              <input
                type="checkbox"
                data-testid="ld-auto-record-toggle"
                checked={autoRecordEnabled}
                onChange={(e) => setAutoRecordEnabled(e.target.checked)}
                className="rounded border-slate-600 bg-slate-900 text-sky-500 focus:ring-sky-500 cursor-pointer"
              />
              <span>Auto-record every {AUTO_RECORD_INTERVAL_SEC} s</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2 md:gap-2.5">
            <button
              type="button"
              disabled={mode === 'idle'}
              onClick={() => setIsPaused((p) => !p)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-slate-800 text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {isPaused ? 'Resume' : 'Pause'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <button
              type="button"
              onClick={handleManualAddReading}
              aria-disabled={!canAddReading}
              data-testid="ld-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                !canAddReading
                  ? 'border-slate-700 bg-slate-800/40 text-slate-400'
                  : 'border-amber-500/50 text-amber-300 hover:bg-amber-500/10'
              }`}
            >
              <Plus className="w-4 h-4" />
              {LEES_TEXTS.addReadingButton}
            </button>
            {!canAddReading && (
              <span
                data-testid="ld-add-disabled-reason"
                className="text-xs text-amber-300/90 leading-snug"
              >
                {mode === 'idle'
                  ? 'Start Steam Heating first and reach steady state, then enter Cooling Mode to add cooling readings.'
                  : mode === 'heating' && !canStartCooling
                  ? `Unavailable during heating — wait for steady state (T₁ ≈ ${STEADY_T1_C.toFixed(0)}°C, T₂ ≈ ${STEADY_T2_C.toFixed(0)}°C) and switch to Cooling Mode.`
                  : 'Steady state reached — switch to Cooling Mode (remove steam chamber) before adding cooling readings.'}
              </span>
            )}
          </div>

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
              role="alert"
              data-testid="duplicate-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs sm:text-sm text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{duplicateWarning}</span>
            </div>
          )}

          <NoiseNotice toleranceText="±0.2 °C" />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">{LEES_TEXTS.tableHeading}</h2>
              <LocalSaveNote />
            </div>
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="ld-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Time (s)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">
                    <span className="sm:hidden">T_disc (°C)</span>
                    <span className="hidden sm:inline">Disc Temp T₂ (°C)</span>
                  </th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {LEES_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-amber-300">{r.timeSec}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">{r.temperatureC.toFixed(1)}</td>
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

      {/* Section 4: Live Cooling Curve Graph */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">
            {LEES_TEXTS.labels.coolingCurve} (T vs t)
          </h3>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 relative">
            {sortedReadings.length === 0 && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4">
                <span className="text-xs font-mono text-slate-400 bg-[#0b1120]/90 px-3 py-1.5 rounded border border-slate-800 text-center">
                  Take cooling readings above and below T₂ = {STEADY_T2_C.toFixed(0)}°C to draw the cooling curve and tangent at T₂
                </span>
              </div>
            )}
            <svg
              viewBox={`0 0 ${GW} ${GH}`}
              className="w-full h-auto block"
              role="img"
              aria-label={LEES_TEXTS.labels.coolingCurve}
              data-testid="lees-cooling-graph"
            >
              {tempTicks.map((temp) => (
                <g key={temp.toFixed(1)}>
                  <line x1={padL} y1={yToPx(temp)} x2={GW - padR} y2={yToPx(temp)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={yToPx(temp) + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {temp.toFixed(0)}
                  </text>
                </g>
              ))}
              {timeTicks.map((sec) => (
                <g key={sec}>
                  <line x1={xToPx(sec)} y1={padT} x2={xToPx(sec)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text x={xToPx(sec)} y={padT + plotH + 16} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {sec}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Time t (s)
              </text>
              <text x={18} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 18 ${padT + plotH / 2})`}>
                Disc Temp T (°C)
              </text>

              {/* Horizontal T2 reference line when T2 is in range */}
              {STEADY_T2_C >= tempMin && STEADY_T2_C <= tempMax && (
                <line
                  x1={padL}
                  y1={yToPx(STEADY_T2_C)}
                  x2={GW - padR}
                  y2={yToPx(STEADY_T2_C)}
                  stroke="#334155"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {/* Cooling curve drawn ONLY from deduplicated student recorded readings */}
              {uniqueCurvePoints.length >= 2 && (
                <polyline
                  data-testid="lees-student-curve"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  points={uniqueCurvePoints
                    .map((r) => `${xToPx(r.timeSec).toFixed(1)},${yToPx(r.temperatureC).toFixed(1)}`)
                    .join(' ')}
                />
              )}

              {/* Tangent line touching strictly at T2 = 72°C ONLY after unlock */}
              {studentTangent && (
                <g data-testid="lees-student-tangent">
                  <line
                    x1={xToPx(studentTangent.x1)}
                    y1={yToPx(studentTangent.y1)}
                    x2={xToPx(studentTangent.x2)}
                    y2={yToPx(studentTangent.y2)}
                    stroke="#10b981"
                    strokeWidth="1.9"
                    strokeDasharray="6 4"
                  />
                  <circle
                    cx={xToPx(studentTangent.t0)}
                    cy={yToPx(studentTangent.T0)}
                    r="5"
                    fill="#10b981"
                    stroke="#0b1120"
                    strokeWidth="1.5"
                  />
                  <text
                    x={Math.min(GW - padR - 46, xToPx(studentTangent.t0) + 8)}
                    y={Math.max(padT + 12, yToPx(studentTangent.T0) - 8)}
                    fill="#6ee7b7"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    T₂ = {STEADY_T2_C.toFixed(0)}°C
                  </text>
                </g>
              )}

              {/* Recorded points */}
              {sortedReadings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(r.timeSec)}
                  cy={yToPx(r.temperatureC)}
                  r="4.5"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.5"
                />
              ))}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Recorded Points
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="w-4 h-0.5 bg-sky-400" />
              Cooling Curve (Student)
            </span>
            {resultUnlocked && summary.slopeCPerSec !== null && (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400" />
                Tangent at T₂ = {STEADY_T2_C}°C: dT/dt = {summary.slopeCPerSec.toFixed(4)} °C/s
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={LEES_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result (unlocked ONLY when >=3 distinct timestamps bracket T2) */}
      {readings.length >= MIN_READINGS_FOR_RESULT && !resultUnlocked && (
        <div
          role="alert"
          data-testid="ld-bracket-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Your cooling readings must include at least {MIN_READINGS_FOR_RESULT} distinct timestamps bracketing T₂ = {STEADY_T2_C.toFixed(0)}°C (at least one above {STEADY_T2_C.toFixed(0)}°C and one below {STEADY_T2_C.toFixed(0)}°C) before the tangent slope and K can be unlocked.
        </div>
      )}
      <ResultSection
        readingsCount={summary.uniqueTimeCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        locked={!resultUnlocked}
        lockReason={`Your cooling readings must bracket T₂ = ${STEADY_T2_C.toFixed(0)}°C (at least one above ${STEADY_T2_C.toFixed(0)}°C and one below ${STEADY_T2_C.toFixed(0)}°C) to unlock K (recorded: ${summary.uniqueTimeCount}).`}
        items={[
          {
            label: 'Thermal Conductivity K',
            value: resultUnlocked && summary.calculatedK !== null ? `${summary.calculatedK.toFixed(4)} W/(m·K)` : '—',
            tone: 'amber',
          },
          {
            label: 'Error (%)',
            value: resultUnlocked && summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            subValue: resultUnlocked
              ? `(vs ebonite K₀ = ${TRUE_K_WMK.toFixed(4)} W/(m·K): |K − K₀| / K₀ × 100)`
              : undefined,
            tone: 'emerald',
          },
          {
            label: 'Distinct Readings',
            value: `${summary.uniqueTimeCount}`,
            tone: 'slate',
            testId: 'ld-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked && summary.calculatedK !== null ? (
            <span>
              <strong className="text-slate-100">Discussion:</strong> Standard thermal conductivity of ebonite is{' '}
              <span className="font-mono text-sky-300">K₀ = {TRUE_K_WMK.toFixed(4)} W/(m·K)</span>. Your measured value is{' '}
              <span className="font-mono text-amber-300">{summary.calculatedK.toFixed(4)} W/(m·K)</span> with an error of{' '}
              <span className="font-mono text-emerald-300">{summary.percentError?.toFixed(2)}%</span>.
            </span>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={LEES_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={LEES_TEXTS.vivaHeading} questions={LEES_VIVA} />
    </ExperimentShell>
  );
};
