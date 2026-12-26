import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Play,
  Plus,
  RotateCcw,
  Sliders,
  Square,
  Table2,
  Timer,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { SpringApparatusSvg } from '../components/SpringApparatusSvg';
import { SpringGraphSection } from '../components/SpringGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  MIN_SPRING_READINGS,
  SPRING_MASS_PRESETS_G,
  SPRING_OSCILLATION_COUNT,
  SPRING_SAMPLES,
  SpringOscillationReading,
  SpringSampleId,
  buildSpringReading,
  computeSimulatedTime20Sec,
  computeSpringSummary,
  getSpringSample,
  validateSpringReading,
} from '../utils/springConstant';
import {
  SPRING_CONSTANT_REPORT,
  SPRING_CONSTANT_TEXTS,
  SPRING_CONSTANT_VIVA,
} from '../data/content/spring-constant';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'spring-constant-effective-mass';

interface SpringConstantPageProps {
  onBackHome: () => void;
}

type StoredSpringSettings = {
  springId: SpringSampleId;
  massG: number;
};

const DEFAULT_SETTINGS: StoredSpringSettings = {
  springId: 'spring-a',
  massG: 100,
};

const SPRING_ORDER: SpringSampleId[] = ['spring-a', 'spring-b'];

export const SpringConstantPage: React.FC<SpringConstantPageProps> = ({ onBackHome }) => {
  const initial = useMemo(
    () => loadInitialSettings<StoredSpringSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Apparatus always starts at rest (not oscillating) on page load / reload
  const [springId, setSpringId] = useState<SpringSampleId>(initial.springId);
  const [massG, setMassG] = useState<number>(initial.massG);
  const [oscillating, setOscillating] = useState(false);
  const [isTiming, setIsTiming] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [oscillationCount, setOscillationCount] = useState(0);
  const [timed20Sec, setTimed20Sec] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  const timerRef = useRef<number | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<SpringOscillationReading>(EXPERIMENT_ID);

  usePersistExperimentSettings<StoredSpringSettings>(EXPERIMENT_ID, {
    springId,
    massG,
  });

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopTimer();
  }, []);

  // Reset pending timing whenever spring or added mass changes
  useEffect(() => {
    stopTimer();
    setIsTiming(false);
    setElapsedSec(0);
    setOscillationCount(0);
    setTimed20Sec(null);
    setStatusMessage(null);
  }, [springId, massG]);

  const springSpec = useMemo(() => getSpringSample(springId), [springId]);

  const validation = useMemo(
    () =>
      validateSpringReading({
        springId,
        massG,
        timed20Sec,
        isTiming,
        existingReadings: readings,
      }),
    [springId, massG, timed20Sec, isTiming, readings]
  );

  const summary = useMemo(
    () => computeSpringSummary({ readings, springId }),
    [readings, springId]
  );

  const handleStartTiming = () => {
    if (isTiming) return;
    stopTimer();
    const targetT20 = computeSimulatedTime20Sec(springId, massG);
    setOscillating(true);
    setIsTiming(true);
    setTimed20Sec(null);
    setElapsedSec(0);
    setOscillationCount(0);
    setStatusMessage(`Timing ${SPRING_OSCILLATION_COUNT} complete vertical oscillations for m = ${massG} g...`);

    // Smooth 1.2s accelerated stopwatch run showing live count 0..20 and t_20 climbing accurately
    const animDurationMs = 1200;
    const startMs = performance.now();
    timerRef.current = window.setInterval(() => {
      const frac = Math.min(1, (performance.now() - startMs) / animDurationMs);
      const currentT = Number((targetT20 * frac).toFixed(2));
      const currentOsc = Math.min(
        SPRING_OSCILLATION_COUNT,
        Math.floor(frac * SPRING_OSCILLATION_COUNT)
      );
      setElapsedSec(currentT);
      setOscillationCount(currentOsc);
      if (frac >= 1) {
        stopTimer();
        setIsTiming(false);
        setElapsedSec(targetT20);
        setOscillationCount(SPRING_OSCILLATION_COUNT);
        setTimed20Sec(targetT20);
        setStatusMessage(
          `Completed 20 oscillations: t₂₀ = ${targetT20.toFixed(2)} s (T = ${(
            targetT20 / SPRING_OSCILLATION_COUNT
          ).toFixed(4)} s). Ready to add to table.`
        );
      }
    }, 50);
  };

  const handleStopOscillation = () => {
    stopTimer();
    setIsTiming(false);
    setOscillating(false);
  };

  const handleAddReading = () => {
    if (!validation.canRecord || timed20Sec === null) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading yet.');
      return;
    }
    const nextSeq = getNextReadingSeq(readings);
    const entry = buildSpringReading({
      id: `sp-${Date.now()}-${nextSeq}`,
      seq: nextSeq,
      springId,
      massG,
      time20Sec: timed20Sec,
    });
    setReadings((prev) => [...prev, entry]);
    setTimed20Sec(null);
    setElapsedSec(0);
    setOscillationCount(0);
    setStatusMessage(
      `Recorded m = ${entry.massG} g: t₂₀ = ${entry.time20Sec.toFixed(2)} s, T = ${entry.periodSec.toFixed(4)} s, T² = ${entry.periodSqSec2.toFixed(5)} s².`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    clearReadings();
    setTimed20Sec(null);
    setElapsedSec(0);
    setOscillationCount(0);
    setStatusMessage('Cleared all oscillation timing readings.');
  };

  const handleResetRig = () => {
    stopTimer();
    setOscillating(false);
    setIsTiming(false);
    setElapsedSec(0);
    setOscillationCount(0);
    setTimed20Sec(null);
    setStatusMessage(null);
  };

  const calculationSteps = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.slopeSec2PerKg === null ||
      summary.interceptSec2 === null ||
      summary.measuredK === null ||
      summary.measuredEffectiveMassG === null
    ) {
      return [];
    }
    return [
      {
        title: '1. Linear Regression of T² (s²) vs Added Mass m (kg)',
        expression: `From ${summary.activeReadings.length} distinct loads on ${springSpec.shortLabel}: T² = Slope · m + Intercept`,
        result: `Slope = ${summary.slopeSec2PerKg.toFixed(4)} s²/kg  |  Intercept b = ${summary.interceptSec2.toFixed(5)} s²`,
      },
      {
        title: '2. Spring Constant (Force Constant) k',
        expression: `k = 4π² / Slope = 39.4784 / ${summary.slopeSec2PerKg.toFixed(4)}`,
        result: `k = ${summary.measuredK.toFixed(2)} N/m`,
      },
      {
        title: '3. Effective Mass of the Spring m_eff',
        expression: `m_eff = (Intercept / Slope) × 1000 = (${summary.interceptSec2.toFixed(5)} / ${summary.slopeSec2PerKg.toFixed(4)}) × 1000`,
        result: `m_eff = ${summary.measuredEffectiveMassG.toFixed(2)} g`,
      },
    ];
  }, [summary, springSpec.shortLabel]);

  const calculationSummary = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.measuredK === null ||
      summary.measuredEffectiveMassG === null ||
      summary.percentErrorK === null ||
      summary.percentErrorMeff === null
    ) {
      return [];
    }
    return [
      `Measured Spring Constant k = ${summary.measuredK.toFixed(2)} N/m (Ref = ${summary.standardK.toFixed(1)} N/m · Error = ${summary.percentErrorK.toFixed(2)}%)`,
      `Measured Effective Mass m_eff = ${summary.measuredEffectiveMassG.toFixed(2)} g (Ref m_s/3 = ${summary.standardEffectiveMassG.toFixed(1)} g · Error = ${summary.percentErrorMeff.toFixed(2)}%)`,
    ];
  }, [summary]);

  const reportSeries: PrintGraphSeries[] = useMemo(() => {
    const pts = summary.activeReadings.map((r) => ({ x: r.massKg, y: r.periodSqSec2 }));
    const s: PrintGraphSeries[] = [
      {
        name: `Measured Points (${springSpec.shortLabel})`,
        color: '#b45309',
        points: pts,
        kind: 'scatter',
      },
    ];
    if (
      summary.unlocked &&
      summary.slopeSec2PerKg !== null &&
      summary.interceptSec2 !== null &&
      pts.length >= 2
    ) {
      const x1 = pts[pts.length - 1].x;
      s.push({
        name: `OLS Fit (Slope = ${summary.slopeSec2PerKg.toFixed(4)} s²/kg)`,
        color: '#047857',
        points: [
          { x: 0, y: summary.interceptSec2 },
          { x: x1, y: summary.interceptSec2 + summary.slopeSec2PerKg * x1 },
        ],
        kind: 'line',
      });
    }
    return s;
  }, [summary, springSpec.shortLabel]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={SPRING_CONSTANT_TEXTS.title}
      subtitle={SPRING_CONSTANT_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={SPRING_CONSTANT_TEXTS.formulaBanner}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 space-y-1"
          data-testid="spring-objective"
        >
          <p>
            <span className="font-semibold text-amber-400">Objective: </span>
            {SPRING_CONSTANT_TEXTS.objective}
          </p>
          <p className="text-xs font-mono text-sky-300">{SPRING_CONSTANT_TEXTS.formulaBanner}</p>
        </div>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={oscillating ? 'text-emerald-300 font-semibold' : 'text-slate-400 font-semibold'}>
                {isTiming ? `TIMING ${oscillationCount}/20` : oscillating ? 'OSCILLATING' : 'AT REST'}
              </span>
              <span className="text-sky-300">
                m={massG} g · t₂₀={timed20Sec !== null ? `${timed20Sec.toFixed(2)}s` : `${elapsedSec.toFixed(2)}s`}
              </span>
              <span className="text-slate-400">
                {summary.distinctMassCount}/{MIN_SPRING_READINGS} masses
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartTiming}
                disabled={isTiming}
                data-testid="spring-mobile-time-btn"
                className="min-h-[44px] px-3 rounded-lg text-xs font-semibold border border-sky-500/50 bg-sky-950/70 text-sky-200 inline-flex items-center gap-1.5"
              >
                <Timer className="w-3.5 h-3.5" />
                {isTiming ? 'Timing...' : 'Time 20 Osc'}
              </button>
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.canRecord}
                data-testid="spring-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  validation.canRecord
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <Plus className="w-4 h-4" />
                {validation.canRecord ? `Add m=${massG} g` : 'Time 20 Osc First'}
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
          title={SPRING_CONSTANT_TEXTS.title}
          subtitle={SPRING_CONSTANT_TEXTS.subtitle}
          tableHeading={SPRING_CONSTANT_TEXTS.tableHeading}
          content={SPRING_CONSTANT_REPORT}
          columns={['#', 'Mass m (g)', 'm (kg)', 'Time t₂₀ (s)', 'Period T (s)', 'T² (s²)']}
          rows={summary.activeReadings.map((r, i) => [
            String(i + 1),
            String(r.massG),
            r.massKg.toFixed(3),
            r.time20Sec.toFixed(2),
            r.periodSec.toFixed(4),
            r.periodSqSec2.toFixed(5),
          ])}
          graph={{
            title: 'Squared Period T² (s²) vs Added Mass m (kg)',
            xLabel: 'Added Mass m (kg)',
            yLabel: 'T² (s²)',
            series: reportSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.unlocked &&
            summary.measuredK !== null &&
            summary.measuredEffectiveMassG !== null &&
            summary.percentErrorK !== null &&
            summary.percentErrorMeff !== null
              ? [
                  {
                    label: `Spring Constant k (${springSpec.shortLabel})`,
                    value: `${summary.measuredK.toFixed(2)} N/m`,
                  },
                  {
                    label: 'Effective Mass m_eff',
                    value: `${summary.measuredEffectiveMassG.toFixed(2)} g`,
                  },
                  {
                    label: 'Percentage Error in k',
                    value: `${summary.percentErrorK.toFixed(2)}%`,
                  },
                  {
                    label: 'Percentage Error in m_eff',
                    value: `${summary.percentErrorMeff.toFixed(2)}%`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value: summary.lockReason ?? 'Time at least 3 distinct masses to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Labelled Helical Spring Oscillation Setup
          </h2>
          <span className="text-xs font-mono text-slate-400" data-testid="spring-progress-badge">
            Progress: {Math.min(MIN_SPRING_READINGS, summary.distinctMassCount)}/{MIN_SPRING_READINGS} distinct masses
          </span>
        </div>

        <SpringApparatusSvg
          springId={springId}
          massG={massG}
          oscillating={oscillating}
          isTiming={isTiming}
          elapsedSec={elapsedSec}
          oscillationCount={oscillationCount}
          timed20Sec={timed20Sec}
        />
      </section>

      {/* Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive Spring &amp; Stopwatch Controls</h2>
          </div>
          <button
            type="button"
            onClick={handleResetRig}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Rig
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Spring Sample & Added Mass Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">
                1. Select Helical Spring Sample
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SPRING_ORDER.map((id) => {
                  const spec = SPRING_SAMPLES[id];
                  const active = springId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSpringId(id)}
                      data-testid={`spring-sample-${id}`}
                      className={`min-h-[42px] px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {spec.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-mono text-slate-400">
                2. Total Added Mass m (Hanger + Slotted Weights)
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {SPRING_MASS_PRESETS_G.map((m) => {
                  const recorded = summary.activeReadings.some((r) => r.massG === m);
                  const active = massG === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMassG(m)}
                      data-testid={`spring-mass-${m}`}
                      className={`min-h-[40px] px-2 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : recorded
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {m}g{recorded ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stopwatch Release & Timing Row */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartTiming}
                disabled={isTiming}
                data-testid="spring-time-20-btn"
                className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                  isTiming
                    ? 'bg-sky-900 text-sky-200 border border-sky-500/50 cursor-wait'
                    : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                }`}
              >
                <Play className="w-4 h-4" />
                {isTiming
                  ? `Timing (${oscillationCount}/${SPRING_OSCILLATION_COUNT})...`
                  : `Release & Time ${SPRING_OSCILLATION_COUNT} Oscillations`}
              </button>

              {oscillating && (
                <button
                  type="button"
                  onClick={handleStopOscillation}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop Motion
                </button>
              )}
            </div>

            <div className="text-xs font-mono text-slate-300 space-x-3" data-testid="spring-live-timer">
              <span>
                t₂₀:{' '}
                <strong className="text-amber-300">
                  {timed20Sec !== null ? `${timed20Sec.toFixed(2)} s` : `${elapsedSec.toFixed(2)} s`}
                </strong>
              </span>
              <span>
                T = t₂₀/20:{' '}
                <strong className="text-emerald-300">
                  {timed20Sec !== null
                    ? `${(timed20Sec / SPRING_OSCILLATION_COUNT).toFixed(4)} s`
                    : '—'}
                </strong>
              </span>
            </div>
          </div>

          {/* Add Reading Row + Clear Disabled Reason */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="spring-add-reading-btn"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              Add Timing Reading (m = {massG} g)
            </button>

            <div className="text-xs font-mono" data-testid="spring-status-note">
              {statusMessage ? (
                <span className="text-amber-300">{statusMessage}</span>
              ) : validation.reason ? (
                <span className="text-slate-400">Reason: {validation.reason}</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  20 oscillations timed — ready to record
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">
              {SPRING_CONSTANT_TEXTS.tableHeading} ({springSpec.shortLabel})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <LocalSaveNote />
            <ConfirmClearButton count={readings.length} onConfirmClear={handleClearAll} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="spring-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Mass m (g)</th>
                <th className="py-2.5 px-3">m (kg)</th>
                <th className="py-2.5 px-3">Time t₂₀ (s)</th>
                <th className="py-2.5 px-3">Period T (s)</th>
                <th className="py-2.5 px-3">T² (s²)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.activeReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No timing readings recorded yet for {springSpec.shortLabel}.
                  </td>
                </tr>
              ) : (
                summary.activeReadings.map((r, idx) => (
                  <tr key={r.id} className="border-b border-slate-800/70 font-mono text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.massG}</td>
                    <td className="py-2 px-3">{r.massKg.toFixed(3)}</td>
                    <td className="py-2 px-3">{r.time20Sec.toFixed(2)}</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">{r.periodSec.toFixed(4)}</td>
                    <td className="py-2 px-3 text-emerald-300 font-semibold">{r.periodSqSec2.toFixed(5)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading for ${r.massG} g`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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
      <SpringGraphSection summary={summary} springShortLabel={springSpec.shortLabel} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="T² = (4π² / k)(m + m_eff)   ⇒   k = 4π² / Slope   |   m_eff = Intercept / Slope"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.lockReason ??
          `Time 20 oscillations for at least ${MIN_SPRING_READINGS} distinct added masses to unlock calculations.`
        }
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={Math.min(MIN_SPRING_READINGS, summary.distinctMassCount)}
        minReadings={MIN_SPRING_READINGS}
        locked={!summary.unlocked}
        lockReason={summary.lockReason ?? undefined}
        requirementLabel="distinct added mass timing readings"
        items={[
          {
            label: `Spring Constant k (${springSpec.shortLabel})`,
            value:
              summary.unlocked && summary.measuredK !== null
                ? `${summary.measuredK.toFixed(2)} N/m`
                : '—',
            subValue:
              summary.unlocked && summary.percentErrorK !== null
                ? `Ref (${springSpec.referenceLabel}): ${summary.standardK.toFixed(1)} N/m · |k − k_ref|/k_ref = ${summary.percentErrorK.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'spring-result-k',
          },
          {
            label: 'Effective Mass m_eff',
            value:
              summary.unlocked && summary.measuredEffectiveMassG !== null
                ? `${summary.measuredEffectiveMassG.toFixed(2)} g`
                : '—',
            subValue:
              summary.unlocked && summary.percentErrorMeff !== null
                ? `Ref (m_s/3): ${summary.standardEffectiveMassG.toFixed(1)} g · |m_eff − ref|/ref = ${summary.percentErrorMeff.toFixed(2)}%`
                : undefined,
            tone: 'amber',
            testId: 'spring-result-meff',
          },
          {
            label: 'Graph Slope (4π² / k)',
            value:
              summary.unlocked && summary.slopeSec2PerKg !== null
                ? `${summary.slopeSec2PerKg.toFixed(4)} s²/kg`
                : '—',
            subValue:
              summary.unlocked && summary.interceptSec2 !== null
                ? `y-intercept b = ${summary.interceptSec2.toFixed(5)} s²`
                : undefined,
            tone: 'sky',
          },
        ]}
        discussion={
          summary.unlocked &&
          summary.measuredK !== null &&
          summary.measuredEffectiveMassG !== null &&
          summary.percentErrorK !== null &&
          summary.percentErrorMeff !== null ? (
            <p>
              <strong>Result Summary:</strong> From the linear graph of T² vs added mass m (kg) for{' '}
              {springSpec.label}, the slope 4π²/k ={' '}
              <strong>{summary.slopeSec2PerKg?.toFixed(4)} s²/kg</strong> gives spring constant{' '}
              <strong>k = {summary.measuredK.toFixed(2)} N/m</strong> (percentage error
              |k − k_ref|/k_ref × 100% = {summary.percentErrorK.toFixed(2)}% vs{' '}
              {summary.standardK.toFixed(1)} N/m), and the positive y-intercept{' '}
              <strong>b = {summary.interceptSec2?.toFixed(5)} s²</strong> gives effective spring
              mass <strong>m_eff = {summary.measuredEffectiveMassG.toFixed(2)} g</strong>{' '}
              (percentage error |m_eff − m_ref|/m_ref × 100% = {summary.percentErrorMeff.toFixed(2)}%
              vs m_s/3 = {summary.standardEffectiveMassG.toFixed(1)} g).
            </p>
          ) : undefined
        }
      />

      <PrecautionsSection items={SPRING_CONSTANT_TEXTS.precautions} />
      <GenericVivaSection
        heading={SPRING_CONSTANT_TEXTS.vivaHeading}
        questions={SPRING_CONSTANT_VIVA}
      />
    </ExperimentShell>
  );
};
