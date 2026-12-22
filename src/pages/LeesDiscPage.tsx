import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Flame, Pause, Play, Plus, RotateCcw, Snowflake, Trash2 } from 'lucide-react';
import {
  LEES_REPORT,
  LEES_TEXTS,
  LEES_VIVA,
} from '../data/experimentsContent';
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
  hasDuplicateSetting,
  hasEnoughReadings,
  validateLeesDiscReading,
} from '../utils/readingValidation';
import { getNextReadingSeq } from '../utils/experimentStorage';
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

interface LeesDiscPageProps {
  onBackHome: () => void;
}

type SimMode = 'idle' | 'heating' | 'cooling';

export const LeesDiscPage: React.FC<LeesDiscPageProps> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () => loadInitialSettings('lees-disc', { hasReachedSteady: false }),
    []
  );
  const [mode, setMode] = useState<SimMode>('idle');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [t1, setT1] = useState<number>(ROOM_TEMP_C);
  const [t2, setT2] = useState<number>(ROOM_TEMP_C);
  const [coolTimeSec, setCoolTimeSec] = useState<number>(0);
  const [flameTick, setFlameTick] = useState<number>(0);
  const [readings, setReadings, clearStoredReadings] =
    useExperimentReadings<LeesCoolingReading>('lees-disc');
  const [readingWarning, setReadingWarning] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const [hasReachedSteady, setHasReachedSteady] = useState<boolean>(
    initialSettings.hasReachedSteady
  );
  const skipNextSettingsSaveRef = useRef<boolean>(false);
  usePersistExperimentSettings(
    'lees-disc',
    { hasReachedSteady },
    skipNextSettingsSaveRef
  );
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));
  const lastRecordedStepRef = useRef<number>(-1);

  const steadyReached = t1 >= STEADY_T1_C - 0.5 && t2 >= STEADY_T2_C - 0.5;
  const canStartCooling = steadyReached || hasReachedSteady || mode === 'cooling';
  const canAddReading = mode === 'cooling' || steadyReached || hasReachedSteady;
  const summary = useMemo(() => computeLeesSummary(readings), [readings]);
  const resultUnlocked = hasEnoughReadings(readings.length);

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
    if (uniquePts.length < 2 || summary.slopeCPerSec === null || summary.calculatedK === null) {
      const r0 = readings[0];
      return [
        constantsStep,
        {
          title: `Reading #1 (t = ${r0.timeSec} s)`,
          expression: `T_disc = ${r0.temperatureC.toFixed(1)} °C — ভিন্ন সময়ে আরও রিডিং যোগ করলে ঢাল (dT/dt) ও K হিসাব হবে`,
          result: 'Pending',
        },
      ];
    }
    const first = uniquePts[0];
    const last = uniquePts[uniquePts.length - 1];
    const dT = STEADY_T1_C - STEADY_T2_C;
    const dedupNote =
      uniquePts.length < readings.length
        ? ` (${readings.length} rows → ${uniquePts.length} unique timestamps averaged)`
        : '';
    return [
      constantsStep,
      {
        title: `Step 2 — Cooling Curve Slope at T₂ (${STEADY_T2_C} °C)`,
        expression: `From ${uniquePts.length} unique time points${dedupNote} (t = ${first.timeSec}–${last.timeSec} s, T_disc = ${first.temperatureC.toFixed(1)}–${last.temperatureC.toFixed(1)} °C) → local tangent slope dT/dt`,
        result: `dT/dt = ${summary.slopeCPerSec.toFixed(5)} °C/s`,
      },
      {
        title: 'Step 3 — Thermal Conductivity K',
        expression: `K = [${LEES_DISC_MASS_KG} × ${LEES_BRASS_SPEC_HEAT} × ${summary.slopeCPerSec.toFixed(5)} × ${LEES_SAMPLE_THICKNESS_M}] / [${LEES_AREA_M2.toExponential(3)} × (${STEADY_T1_C} − ${STEADY_T2_C})] (ΔT = ${dT} °C)`,
        result: `K = ${summary.calculatedK.toFixed(4)} W/(m·K)`,
      },
    ];
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.calculatedK === null || summary.percentError === null) {
      return [];
    }
    return [
      `Calculated K = ${summary.calculatedK.toFixed(4)} W/(m·K)`,
      `Error (%) = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [summary, resultUnlocked]);

  // Accelerated physics simulation loop (heating & auto-recording cooling curve)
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
          const nextSec = prevSec + 15; // 15 simulated seconds per 450 ms tick
          const temp = calculateCoolingTemperatureC(nextSec);
          setT2(temp);

          // Automatically record a row every 45 simulated seconds up to 630 s
          const step = Math.floor(nextSec / 45);
          if (step > lastRecordedStepRef.current && nextSec <= 630) {
            lastRecordedStepRef.current = step;
            const seq = nextSeqRef.current++;
            const id = `ld-${Date.now()}-${seq}`;
            setReadings((prev) => [
              ...prev,
              createLeesReading(id, prev.length + 1, nextSec, temp),
            ]);
          }
          if (nextSec >= 630) {
            setIsPaused(true);
          }
          return nextSec;
        });
      }
    }, 450);

    return () => window.clearInterval(interval);
  }, [mode, isPaused, setReadings]);

  const handleStartHeating = () => {
    setMode('heating');
    setIsPaused(false);
    setReadingWarning(null);
  };

  const handleStartCooling = () => {
    if (!canStartCooling) {
      setReadingWarning(
        'আগে তাপ দিয়ে স্থির অবস্থা (Steady State: T₁ ≈ 98°C, T₂ ≈ 72°C) অর্জন করো — তারপর শীতলীকরণ শুরু করো।'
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
    const seq = nextSeqRef.current++;
    const first = createLeesReading(
      `ld-${Date.now()}-${seq}`,
      1,
      0,
      COOLING_START_TEMP_C
    );
    setReadings([first]);
  };

  const handleManualAddReading = () => {
    const validationPhase =
      mode === 'cooling'
        ? 'cooling'
        : steadyReached
        ? 'steady'
        : mode;
    const check = validateLeesDiscReading({ phase: validationPhase });
    if (!check.ok) {
      setReadingWarning(check.error ?? 'আগে স্থির অবস্থা পূর্ণ করে শীতলীকরণ পর্ব শুরু করো।');
      return;
    }
    setReadingWarning(null);

    const curSec = mode === 'cooling' ? coolTimeSec : 0;
    const isDup = hasDuplicateSetting(readings, (r) => r.timeSec === curSec);
    setDuplicateWarning(isDup ? DUPLICATE_SETTING_WARNING : null);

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

  // Cooling curve SVG dimensions — auto-scaled strictly from student readings (never pre-drawn!)
  const GW = 540;
  const GH = 250;
  const padL = 52;
  const padR = 20;
  const padT = 20;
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

  const maxDataSec = uniqueCurvePoints.length > 0 ? uniqueCurvePoints[uniqueCurvePoints.length - 1].timeSec : 0;
  const tMaxSec = Math.max(300, Math.ceil((maxDataSec + 45) / 60) * 60);
  const minDataTemp = uniqueCurvePoints.length > 0 ? Math.min(...uniqueCurvePoints.map((r) => r.temperatureC)) : 50;
  const maxDataTemp = uniqueCurvePoints.length > 0 ? Math.max(...uniqueCurvePoints.map((r) => r.temperatureC)) : 85;
  const tempMin = uniqueCurvePoints.length > 0 ? Math.max(20, Math.floor((minDataTemp - 4) / 5) * 5) : 50;
  const tempMax = uniqueCurvePoints.length > 0 ? Math.min(100, Math.ceil((maxDataTemp + 4) / 5) * 5) : 85;

  const tempTicks = Array.from({ length: 6 }, (_, i) => tempMin + ((tempMax - tempMin) * i) / 5);
  const timeTicks = Array.from({ length: 5 }, (_, i) => Math.round((tMaxSec * i) / 4));

  const xToPx = (sec: number) => padL + (clamp(sec, 0, tMaxSec) / Math.max(1, tMaxSec)) * plotW;
  const yToPx = (temp: number) =>
    padT + plotH - ((clamp(temp, tempMin, tempMax) - tempMin) / Math.max(1, tempMax - tempMin)) * plotH;

  // Tangent line derived ONLY from deduplicated student readings (requires >= 2 unique time points)
  const studentTangent = useMemo(() => {
    if (uniqueCurvePoints.length < 2 || summary.slopeCPerSec === null) return null;
    const local = uniqueCurvePoints.filter((r) => Math.abs(r.temperatureC - STEADY_T2_C) <= 10);
    const pool = local.length >= 2 ? local : uniqueCurvePoints;
    const meanT = pool.reduce((s, r) => s + r.timeSec, 0) / pool.length;
    const meanTemp = pool.reduce((s, r) => s + r.temperatureC, 0) / pool.length;
    const span = Math.max(60, (pool[pool.length - 1].timeSec - pool[0].timeSec) * 0.65);
    const x1 = clamp(meanT - span, 0, tMaxSec);
    const x2 = clamp(meanT + span, 0, tMaxSec);
    const y1 = meanTemp + summary.slopeCPerSec * (meanT - x1);
    const y2 = meanTemp - summary.slopeCPerSec * (x2 - meanT);
    return { x1, y1, x2, y2 };
  }, [uniqueCurvePoints, summary.slopeCPerSec, tMaxSec]);

  const flameScale = 0.92 + (flameTick % 3) * 0.08;
  const t1FillH = clamp(((t1 - 20) / 85) * 90, 6, 90);
  const t2FillH = clamp(((t2 - 20) / 85) * 90, 6, 90);

  return (
    <ExperimentShell
      experimentId="lees-disc"
      title={LEES_TEXTS.title}
      subtitle={LEES_TEXTS.subtitle}
      printButtonLabel={LEES_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="K = [ m · s · (dT/dt) · d ] / [ A · (T₁ − T₂) ]"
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
            emptyNote: 'শীতলীকরণ রিডিং যোগ করলে T₂ বনাম t শীতলীকরণ বক্ররেখা এখানে প্রদর্শিত হবে।',
            series: [
              {
                name: 'Recorded Cooling Points',
                kind: 'line',
                color: '#0f172a',
                points: readings.map((r) => ({ x: r.timeSec, y: r.temperatureC })),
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
                  : 'আরও রিডিং নিন',
            },
            {
              label: 'Error (%)',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'dT/dt',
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
              {mode === 'cooling' ? 'T1(স্থির):' : 'T1:'}
              <strong className="text-red-400">{t1.toFixed(1)}°</strong>
            </span>
            <span className="text-slate-300">
              {mode === 'cooling' ? 'ডিস্ক T₂:' : 'T2:'}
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
              disabled={!canStartCooling}
              aria-label="Cooling Mode"
              className={`inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg shrink-0 transition-opacity ${
                !canStartCooling
                  ? 'bg-slate-800/60 border border-slate-700 text-slate-500 opacity-50 cursor-not-allowed'
                  : mode === 'cooling'
                  ? 'bg-sky-500 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 border border-sky-500/40 text-sky-300 cursor-pointer'
              }`}
            >
              <Snowflake className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleManualAddReading}
              disabled={!canAddReading}
              data-testid="ld-mobile-add-reading"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg whitespace-nowrap ${
                !canAddReading
                  ? 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{LEES_TEXTS.addReadingButton}</span>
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
            {LEES_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              {mode === 'cooling' ? 'T1 (স্থির)' : 'T1'}:{' '}
              <strong className={mode === 'cooling' ? 'text-slate-400' : 'text-red-400'}>
                {t1.toFixed(1)} °C
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {mode === 'cooling' ? 'ডিস্কের তাপমাত্রা T₂' : 'T2'}:{' '}
              <strong className="text-sky-300">{t2.toFixed(1)} °C</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>t: <strong className="text-amber-400">{coolTimeSec} s</strong></span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <svg
              viewBox="0 0 920 460"
              className="block w-full max-h-[215px] sm:max-h-[340px] md:max-h-none md:min-w-[720px] md:min-h-[400px] h-auto select-none"
              data-testid="lees-svg"
              role="img"
              aria-label={LEES_TEXTS.apparatusHeading}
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

              {/* Suspension cords */}
              <line x1="280" y1="30" x2="280" y2="230" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
              <line x1="480" y1="30" x2="480" y2="230" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
              <rect x="240" y="22" width="280" height="12" rx="3" fill="#334155" stroke="#64748b" />

              <HighlightGroup partKey="steamChamber">
                <g
                  style={{
                    opacity: mode === 'cooling' ? 0.34 : 1,
                    transform: mode === 'cooling' ? 'translateY(-44px)' : 'translateY(0px)',
                    transition: 'all 350ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <rect x="276" y="128" width="208" height="72" rx="6" fill="url(#ldMetal)" stroke="#cbd5e1" strokeWidth="1.5" />
                  <path d="M 276 156 L 210 156" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
                  <path d="M 484 156 L 542 156" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
                  {mode === 'heating' && (
                    <g fill="#e2e8f0" fillOpacity="0.45">
                      <circle cx={552} cy={144 - (flameTick % 4) * 5} r="5" />
                      <circle cx={562} cy={136 - (flameTick % 3) * 6} r="4" />
                    </g>
                  )}
                  <rect x="316" y="148" width="128" height="30" rx="6" fill="#0f172a" fillOpacity="0.72" />
                  <text x="380" y="168" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="700">
                    {LEES_TEXTS.labels.steamChamber}
                  </text>
                </g>
              </HighlightGroup>

              <HighlightGroup partKey="specimenDisc">
                <rect
                  x="278"
                  y="202"
                  width="204"
                  height="16"
                  rx="2"
                  fill="#b45309"
                  stroke="#fde68a"
                  strokeWidth="1"
                />
              </HighlightGroup>

              <HighlightGroup partKey="disc">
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
                <text x="380" y="244" textAnchor="middle" fill="#1c1917" fontSize="13.5" fontWeight="700">
                  {LEES_TEXTS.labels.disc}
                </text>
              </HighlightGroup>

              <HighlightGroup partKey="thermometer">
                <g transform="translate(150, 96)" opacity={mode === 'cooling' ? 0.5 : 1}>
                  <rect x="0" y="0" width="24" height="122" rx="12" fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
                  <rect x="8" y={102 - t1FillH} width="8" height={t1FillH} rx="3" fill="#dc2626" />
                  <circle cx="12" cy="108" r="7" fill="#dc2626" />
                  <line x1="24" y1="74" x2="126" y2="74" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 3" />
                  <text x="12" y="-12" textAnchor="middle" fill="#fca5a5" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                    {mode === 'cooling' ? `T1(স্থির): ${t1.toFixed(1)}°` : `T1: ${t1.toFixed(1)}°`}
                  </text>
                  <text x="12" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">
                    {LEES_TEXTS.labels.thermometer} 1
                  </text>
                </g>

                <g transform="translate(558, 178)">
                  <rect x="0" y="0" width="24" height="122" rx="12" fill="#e2e8f0" stroke={mode === 'cooling' ? '#38bdf8' : '#475569'} strokeWidth={mode === 'cooling' ? '2' : '1.4'} />
                  <rect x="8" y={102 - t2FillH} width="8" height={t2FillH} rx="3" fill="#0284c7" />
                  <circle cx="12" cy="108" r="7" fill="#0284c7" />
                  <line x1="-74" y1="62" x2="0" y2="62" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 3" />
                  <text x="12" y="-12" textAnchor="middle" fill="#bae6fd" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                    {mode === 'cooling' ? `T_disc: ${t2.toFixed(1)}°` : `T2: ${t2.toFixed(1)}°`}
                  </text>
                  <text x="12" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">
                    {mode === 'cooling' ? 'ডিস্কের তাপমাত্রা (T2)' : `${LEES_TEXTS.labels.thermometer} 2`}
                  </text>
                </g>
              </HighlightGroup>

              {/* Bunsen Burner with Animated Flame */}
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

              <HighlightGroup partKey="stopwatch">
                <g transform="translate(668, 128)">
                  <rect x="0" y="0" width="204" height="148" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
                  <rect x="77" y="-12" width="50" height="12" rx="3" fill="#eab308" />
                  <rect x="20" y="24" width="164" height="58" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                  <text
                    x="102"
                    y="62"
                    textAnchor="middle"
                    fill={mode === 'cooling' && !isPaused ? '#38bdf8' : '#fbbf24'}
                    fontSize="26"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    {coolTimeSec} s
                  </text>
                  <text x="102" y="108" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                    {mode === 'heating'
                      ? steadyReached
                        ? 'STEADY STATE'
                        : 'HEATING'
                      : mode === 'cooling'
                      ? 'COOLING'
                      : 'READY'}
                  </text>
                  <text x="102" y="132" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="600">
                    {LEES_TEXTS.labels.stopwatch}
                  </text>
                </g>
              </HighlightGroup>

              {/* Constants caption */}
              <text x="380" y="440" textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                m = {LEES_DISC_MASS_KG} kg · s = {LEES_BRASS_SPEC_HEAT} J/(kg·K) · r = {(LEES_RADIUS_M * 100).toFixed(1)} cm · d = {(LEES_SAMPLE_THICKNESS_M * 1000).toFixed(1)} mm · A = {(LEES_AREA_M2 * 1e4).toFixed(1)} cm²
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-b border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">
                {mode === 'cooling' ? 'Steam T₁ (স্থির)' : 'Steam T₁ (°C)'}
              </div>
              <div className={`text-base md:text-lg font-mono font-semibold tabular-nums mt-0.5 ${mode === 'cooling' ? 'text-slate-400' : 'text-red-400'}`}>
                {t1.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                {mode === 'cooling' ? 'ডিস্কের তাপমাত্রা T₂ (°C)' : 'Disc T₂ (°C)'}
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
              disabled={!canStartCooling}
              data-testid="ld-start-cooling"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors ${
                !canStartCooling
                  ? 'border-slate-700 bg-slate-800/50 text-slate-500 cursor-not-allowed'
                  : 'border-sky-500/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 cursor-pointer'
              }`}
            >
              <Snowflake className="w-4 h-4" />
              Cooling Mode
            </button>
          </div>

          {!canStartCooling && (
            <p className="text-xs text-slate-400" data-testid="ld-steady-gate-note">
              আগে বাষ্প দিয়ে স্থির অবস্থা (Steady State: T₁ ≈ {STEADY_T1_C.toFixed(0)}°C, T₂ ≈ {STEADY_T2_C.toFixed(0)}°C) অর্জন করো — তখন Cooling Mode ও রিডিং যোগ সক্রিয় হবে।
            </p>
          )}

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

          <button
            type="button"
            onClick={handleManualAddReading}
            disabled={!canAddReading}
            data-testid="ld-add-reading"
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors ${
              !canAddReading
                ? 'border-slate-700 bg-slate-800/40 text-slate-500 cursor-not-allowed'
                : 'border-amber-500/50 text-amber-300 hover:bg-amber-500/10 cursor-pointer'
            }`}
          >
            <Plus className="w-4 h-4" />
            {LEES_TEXTS.addReadingButton}
          </button>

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
              <ConfirmClearButton onConfirmClear={handleClearReadings} />
            )}
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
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

      {/* Section 4: Live Cooling Curve Graph (drawn ONLY from student readings) */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">
            {LEES_TEXTS.labels.coolingCurve} (T vs t)
          </h3>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2 relative">
            {sortedReadings.length === 0 && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4">
                <span className="text-xs font-mono text-slate-400 bg-[#0b1120]/90 px-3 py-1.5 rounded border border-slate-800 text-center">
                  শীতলীকরণ রিডিং নিলে লেখচিত্র ও স্পর্শক আঁকা হবে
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
              <text x={15} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 15 ${padT + plotH / 2})`}>
                T (°C)
              </text>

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

              {/* Tangent line drawn ONLY from student readings */}
              {studentTangent && (
                <line
                  data-testid="lees-student-tangent"
                  x1={xToPx(studentTangent.x1)}
                  y1={yToPx(studentTangent.y1)}
                  x2={xToPx(studentTangent.x2)}
                  y2={yToPx(studentTangent.y2)}
                  stroke="#10b981"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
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
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0 border-t-2 border-dashed border-emerald-400" />
              Tangent dT/dt: {summary.slopeCPerSec !== null ? `${summary.slopeCPerSec.toFixed(4)} °C/s` : '—'}
            </span>
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={LEES_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        readingsCount={readings.length}
        items={[
          {
            label: 'Thermal Conductivity K',
            value: summary.calculatedK !== null ? `${summary.calculatedK.toFixed(4)} W/(m·K)` : '—',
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
            <strong className="text-slate-100">আলোচনা (Discussion):</strong> ইবোনাইট নমুনার আদর্শ তাপ পরিবাহিতাঙ্ক{' '}
            <span className="font-mono text-sky-300">K₀ = {TRUE_K_WMK.toFixed(4)} W/(m·K)</span>। তোমার নির্ণীত মান{' '}
            <span className="font-mono text-amber-300">{summary.calculatedK?.toFixed(4)} W/(m·K)</span> এবং ত্রুটি{' '}
            <span className="font-mono text-emerald-300">{summary.percentError?.toFixed(2)}%</span>।
          </span>
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={LEES_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={LEES_TEXTS.vivaHeading} questions={LEES_VIVA} />
    </ExperimentShell>
  );
};
