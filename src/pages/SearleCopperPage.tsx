import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  FastForward,
  Flame,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import {
  SEARLE_COPPER_REPORT,
  SEARLE_COPPER_TEXTS,
  SEARLE_COPPER_VIVA,
} from '../data/experimentsContent';
import {
  BAR_WELL_SPACING_CM,
  DIAMETER_LIMITS_CM,
  DIAMETER_PRESETS_CM,
  FLOW_RATE_LIMITS_GS,
  FLOW_RATE_PRESETS_GS,
  MASS_JITTER_G,
  MIN_COLLECTION_TIME_S,
  SearleCopperReading,
  TEMP_JITTER_C,
  WATER_SPECIFIC_HEAT,
  calculateCrossSectionAreaM2,
  calculateSteadyState,
  computeSearleCopperSummary,
  createSearleCopperReading,
  formatK,
  interpolateHeatingTemps,
  roundTo,
  validateSearleCopperReading,
} from '../utils/searleCopper';
import { ExperimentShell } from '../components/ExperimentShell';
import { SearleCopperSvg } from '../components/SearleCopperSvg';
import { SearleCopperGraphSection } from '../components/SearleCopperGraphSection';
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
  MIN_READINGS_FOR_RESULT,
  hasEnoughReadings,
} from '../utils/readingValidation';

interface SearleCopperPageProps {
  onBackHome: () => void;
}

const SLUG = 'thermal-conductivity-copper-searle';
const MAX_COLLECTION_S = 180;

export const SearleCopperPage: React.FC<SearleCopperPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        diameterCm: DIAMETER_LIMITS_CM.default,
        flowRateGs: FLOW_RATE_LIMITS_GS.default,
      }),
    []
  );

  const [diameterCm, setDiameterCm] = useState<number>(initialSettings.diameterCm);
  const [flowRateGs, setFlowRateGs] = useState<number>(initialSettings.flowRateGs);

  // Stage 1: Steam heating to steady state
  const [isHeating, setIsHeating] = useState<boolean>(false);
  const [heatingProgress, setHeatingProgress] = useState<number>(0);

  // Stage 2: Cooling water collection (mass m in time t)
  const [isCollecting, setIsCollecting] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 10>(10);
  const [timeS, setTimeS] = useState<number>(0);
  const [massG, setMassG] = useState<number>(0);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<SearleCopperReading>(SLUG);

  usePersistExperimentSettings(SLUG, { diameterCm, flowRateGs });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const isSteadyState = heatingProgress >= 0.999;

  const steadyState = useMemo(
    () => calculateSteadyState(diameterCm, flowRateGs, BAR_WELL_SPACING_CM),
    [diameterCm, flowRateGs]
  );

  const liveTemps = useMemo(
    () => interpolateHeatingTemps(steadyState, heatingProgress),
    [steadyState, heatingProgress]
  );

  const areaM2 = useMemo(
    () => calculateCrossSectionAreaM2(diameterCm),
    [diameterCm]
  );

  const summary = useMemo(
    () => computeSearleCopperSummary(readings, diameterCm, BAR_WELL_SPACING_CM),
    [readings, diameterCm]
  );

  const hasDiameterMismatch =
    readings.length > 0 && Math.abs(readings[0].diameterCm - diameterCm) >= 0.05;

  const hasEnoughDistinctFlows =
    summary.distinctFlowCount >= MIN_READINGS_FOR_RESULT;
  const resultUnlocked =
    hasEnoughReadings(summary.distinctFlowCount) && hasEnoughDistinctFlows;

  const resetCollection = useCallback(() => {
    setIsCollecting(false);
    setTimeS(0);
    setMassG(0);
  }, []);

  const handleChangeDiameter = (nextD: number) => {
    setDiameterCm(nextD);
    setIsHeating(false);
    setHeatingProgress(0);
    resetCollection();
    setWarningMsg(null);
  };

  const handleChangeFlowRate = (nextFlow: number) => {
    setFlowRateGs(nextFlow);
    resetCollection();
    // If steam heating already reached steady state, smoothly re-equilibrate automatically
    // instead of silently breaking Collect with an unannounced stall.
    setHeatingProgress((prev) => {
      if (prev >= 0.999) {
        setWarningMsg(null);
        return 1;
      }
      setWarningMsg(null);
      return prev;
    });
  };

  // Smooth steam warm-up loop (0 -> 1 in ~2.5 s)
  useEffect(() => {
    if (!isHeating) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setHeatingProgress((prev) => {
        const next = Math.min(1, prev + dt * 0.42);
        if (next >= 1) {
          setIsHeating(false);
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isHeating]);

  // Water collection stopwatch & beaker mass accumulation loop
  useEffect(() => {
    if (!isCollecting) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtReal = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const dtSim = dtReal * speedMultiplier;

      setTimeS((prevT) => {
        const nextT = Math.min(MAX_COLLECTION_S, roundTo(prevT + dtSim, 1));
        setMassG(roundTo(flowRateGs * nextT, 1));
        if (nextT >= MAX_COLLECTION_S) {
          setIsCollecting(false);
        }
        return nextT;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isCollecting, speedMultiplier, flowRateGs]);

  const handleToggleHeating = () => {
    if (isSteadyState) {
      setWarningMsg(
        'Thermal steady state is already active. You can collect cooling water in Step B or click Cool Down to restart heating.'
      );
      return;
    }
    setWarningMsg(null);
    setIsHeating((prev) => !prev);
  };

  const handleReachSteadyState = () => {
    if (isSteadyState) {
      setWarningMsg(
        'Thermal steady state is already active. Proceed to Step B to collect cooling water.'
      );
      return;
    }
    setIsHeating(false);
    setHeatingProgress(1);
    setWarningMsg(null);
  };

  const handleCoolDown = () => {
    setIsHeating(false);
    setHeatingProgress(0);
    resetCollection();
    setWarningMsg(null);
  };

  const handleToggleCollection = () => {
    if (!isSteadyState) {
      setWarningMsg(
        'Steam heating has not reached thermal steady state yet. Stabilize T₁, T₂, θ₁, and θ₂ first before collecting cooling water.'
      );
      return;
    }
    setWarningMsg(null);
    if (!isCollecting && timeS >= MAX_COLLECTION_S) {
      setTimeS(0);
      setMassG(0);
    }
    setIsCollecting((prev) => !prev);
  };

  const handleQuickCollect60s = () => {
    if (!isSteadyState) {
      setWarningMsg(
        'Wait for steam heating to reach thermal steady state before collecting cooling water.'
      );
      return;
    }
    setIsCollecting(false);
    const targetT = 60.0;
    setTimeS(targetT);
    setMassG(roundTo(flowRateGs * targetT, 1));
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateSearleCopperReading(
      diameterCm,
      flowRateGs,
      isSteadyState,
      isCollecting,
      timeS,
      massG,
      readings
    );
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `sc-${Date.now()}-${seq}`;
    const nextReading = createSearleCopperReading(
      id,
      readings.length + 1,
      diameterCm,
      flowRateGs,
      timeS,
      BAR_WELL_SPACING_CM
    );
    setReadings((prev) => [...prev, { ...nextReading, index: prev.length + 1 }]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const dM = summary.diameterCm / 100;
    const lM = summary.lengthCm / 100;

    const steps: CalculationStep[] = [
      {
        title: `Copper Bar Geometry & Water Constant (d = ${summary.diameterCm.toFixed(1)} cm)`,
        expression: `A = π·d² / 4 = π × (${dM.toFixed(3)})² / 4 = ${summary.areaM2.toExponential(4)} m²,  L = ${lM.toFixed(2)} m,  s = ${WATER_SPECIFIC_HEAT} J/(kg·K)`,
        result: `A = ${(summary.areaM2 * 1e4).toFixed(2)} cm² (${summary.areaM2.toExponential(3)} m²)`,
      },
    ];

    readings.forEach((r) => {
      const barDrop = r.t1C - r.t2C;
      steps.push({
        title: `Reading #${r.index} (flow = ${r.flowRateGs.toFixed(2)} g/s, m = ${r.massG.toFixed(1)} g in t = ${r.timeS.toFixed(1)} s)`,
        expression: `T₁ − T₂ = ${r.t1C.toFixed(2)} − ${r.t2C.toFixed(2)} = ${barDrop.toFixed(2)}°C,  θ₂ − θ₁ = ${r.theta2C.toFixed(2)} − ${r.theta1C.toFixed(2)} = ${r.waterDeltaThetaC.toFixed(2)}°C  ⇒  K = [${(r.massG / 1000).toFixed(4)} × ${WATER_SPECIFIC_HEAT} × ${r.waterDeltaThetaC.toFixed(2)} × ${lM.toFixed(2)}] / [${r.areaM2.toExponential(3)} × ${barDrop.toFixed(2)} × ${r.timeS.toFixed(1)}]`,
        result: `K_${r.index} = ${formatK(r.calculatedK)}  (Q̇ = ${r.heatRateW.toFixed(1)} W)`,
      });
    });

    if (resultUnlocked && summary.meanK !== null) {
      steps.push({
        title: `Mean Thermal Conductivity of Copper (${readings.length} distinct readings)`,
        expression: `K_mean = (${readings.map((r) => r.calculatedK.toFixed(1)).join(' + ')}) / ${readings.length}`,
        result: `K = ${formatK(summary.meanK)}`,
      });
    }

    if (resultUnlocked && summary.meanK !== null && summary.percentError !== null) {
      steps.push({
        title: `Percentage Error (Standard Pure Copper: K₀ = ${summary.standardK} W/(m·K))`,
        expression: `% Error = |${summary.meanK.toFixed(1)} − ${summary.standardK}| / ${summary.standardK} × 100`,
        result: `${summary.percentError.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (!resultUnlocked) return [];
    const lines: string[] = [];
    if (summary.meanK !== null && summary.meanHeatRateW !== null) {
      lines.push(
        `Mean thermal conductivity from ${readings.length} steady readings: K = ${formatK(summary.meanK)}  ·  Mean heat rate Q̇ = ${summary.meanHeatRateW.toFixed(1)} W`
      );
    }
    if (summary.percentError !== null) {
      lines.push(
        `Standard pure copper K₀ = ${summary.standardK} W/(m·K)  ·  Percentage Error = ${summary.percentError.toFixed(2)}%`
      );
    }
    return lines;
  }, [readings.length, summary, resultUnlocked]);

  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    if (readings.length > 0) {
      series.push({
        name: `Measured (d = ${summary.diameterCm.toFixed(1)} cm)`,
        kind: 'scatter',
        color: '#0f172a',
        points: readings.map((r) => ({ x: r.flowRateGs, y: r.waterDeltaThetaC })),
      });
    }

    if (resultUnlocked && summary.fittedHeatRateW !== null && readings.length >= 2) {
      const flows = readings.map((r) => r.flowRateGs);
      const minF = Math.max(0.9, Math.min(...flows) * 0.9);
      const maxF = Math.max(...flows) * 1.05;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 24; i++) {
        const f = minF + (i / 24) * (maxF - minF);
        pts.push({
          x: roundTo(f, 3),
          y: roundTo(summary.fittedHeatRateW / ((f / 1000) * WATER_SPECIFIC_HEAT), 2),
        });
      }
      series.push({
        name: `Inverse Fit (Q̇ ≈ ${summary.fittedHeatRateW.toFixed(1)} W)`,
        kind: 'line',
        color: '#b45309',
        points: pts,
      });
    }

    return series;
  }, [readings, resultUnlocked, summary.diameterCm, summary.fittedHeatRateW]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={SEARLE_COPPER_TEXTS.title}
      subtitle={SEARLE_COPPER_TEXTS.subtitle}
      printButtonLabel={SEARLE_COPPER_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="K = [m · s · (θ₂ − θ₁) · L] / [A · (T₁ − T₂) · t]  ·  Lagged Copper Bar at Steady State"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="searle-copper-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{SEARLE_COPPER_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SEARLE_COPPER_TEXTS.title}
          subtitle={SEARLE_COPPER_TEXTS.subtitle}
          tableHeading={SEARLE_COPPER_TEXTS.tableHeading}
          content={SEARLE_COPPER_REPORT}
          columns={[
            '#',
            'd (cm)',
            'm/t (g/s)',
            'T₁ (°C)',
            'T₂ (°C)',
            'θ₁ (°C)',
            'θ₂ (°C)',
            'm (g)',
            't (s)',
            'K (W/m·K)',
          ]}
          rows={readings.map((r) => [
            r.index,
            r.diameterCm.toFixed(1),
            r.flowRateGs.toFixed(2),
            r.t1C.toFixed(2),
            r.t2C.toFixed(2),
            r.theta1C.toFixed(2),
            r.theta2C.toFixed(2),
            r.massG.toFixed(1),
            r.timeS.toFixed(1),
            r.calculatedK.toFixed(1),
          ])}
          graph={{
            title: `Water Temperature Rise (θ₂ − θ₁) vs Cooling Water Flow Rate (m/t) — Copper Bar d = ${summary.diameterCm.toFixed(1)} cm`,
            xLabel: 'Cooling Water Flow Rate m/t (g/s)',
            yLabel: 'Water Temp Rise θ₂ − θ₁ (°C)',
            emptyNote:
              'Record steady-state readings at different cooling water flow rates to display the Δθ vs flow rate graph here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Copper Bar Dimensions',
              value: `d = ${summary.diameterCm.toFixed(1)} cm (A = ${(summary.areaM2 * 1e4).toFixed(2)} cm²), L = ${summary.lengthCm} cm`,
            },
            {
              label: 'Mean Heat Flow Rate Q̇',
              value:
                resultUnlocked && summary.meanHeatRateW !== null
                  ? `${summary.meanHeatRateW.toFixed(1)} W`
                  : '—',
            },
            {
              label: 'Thermal Conductivity K',
              value:
                resultUnlocked && summary.meanK !== null
                  ? formatK(summary.meanK)
                  : '—',
            },
            {
              label: 'Percentage Error',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-sky-300">{flowRateGs.toFixed(2)}g/s</span>
              <span className={isSteadyState ? 'text-emerald-300' : 'text-amber-300'}>
                {isSteadyState ? 'Steady' : `${Math.round(heatingProgress * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              aria-label="Cooling water flow rate in grams per second"
              min={FLOW_RATE_LIMITS_GS.min}
              max={FLOW_RATE_LIMITS_GS.max}
              step={FLOW_RATE_LIMITS_GS.step}
              value={flowRateGs}
              onChange={(e) => handleChangeFlowRate(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            {!isSteadyState ? (
              <button
                type="button"
                onClick={handleReachSteadyState}
                data-testid="searle-mobile-steady"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-orange-500/50 bg-orange-500/15 text-orange-200 active:bg-orange-500/25 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Steady</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleQuickCollect60s}
                data-testid="searle-mobile-collect"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-200 active:bg-sky-500/25 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>60s</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="searle-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SEARLE_COPPER_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {SEARLE_COPPER_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              d: <strong className="text-orange-300">{diameterCm.toFixed(1)} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              L: <strong className="text-slate-200">{BAR_WELL_SPACING_CM} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Flow: <strong className="text-sky-300">{flowRateGs.toFixed(2)} g/s</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className={isSteadyState ? 'text-emerald-300 font-semibold' : 'text-amber-300'}>
              {isSteadyState ? 'Steady State' : `Heating ${Math.round(heatingProgress * 100)}%`}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <SearleCopperSvg
              diameterCm={diameterCm}
              lengthCm={BAR_WELL_SPACING_CM}
              flowRateGs={flowRateGs}
              t1C={liveTemps.t1C}
              t2C={liveTemps.t2C}
              theta1C={liveTemps.theta1C}
              theta2C={liveTemps.theta2C}
              heatingProgress={heatingProgress}
              isHeating={isHeating}
              isSteadyState={isSteadyState}
              isCollecting={isCollecting}
              timeS={timeS}
              massG={massG}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row 1: Copper Bar Diameter d & Cooling Water Flow Rate m/t */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-slate-800">
            {/* Bar Diameter d */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="searle-diameter-slider"
                  className="text-sm font-medium text-slate-200"
                >
                  Copper Bar Diameter (d)
                </label>
                <span className="text-xs sm:text-sm font-mono font-semibold text-orange-300 tabular-nums">
                  {diameterCm.toFixed(1)} cm · A = {(areaM2 * 1e4).toFixed(2)} cm²
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DIAMETER_PRESETS_CM.map((dVal) => {
                  const active = Math.abs(diameterCm - dVal) < 0.05;
                  return (
                    <button
                      key={dVal}
                      type="button"
                      data-testid={`searle-diam-${Math.round(dVal * 10)}`}
                      onClick={() => handleChangeDiameter(dVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-orange-500/20 border-orange-400 text-orange-200 font-semibold'
                          : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {dVal.toFixed(1)} cm
                    </button>
                  );
                })}
              </div>
              <input
                id="searle-diameter-slider"
                data-testid="searle-diameter-slider"
                type="range"
                min={DIAMETER_LIMITS_CM.min}
                max={DIAMETER_LIMITS_CM.max}
                step={DIAMETER_LIMITS_CM.step}
                value={diameterCm}
                onChange={(e) => handleChangeDiameter(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{DIAMETER_LIMITS_CM.min.toFixed(1)} cm (Thin bar)</span>
                <span>{DIAMETER_LIMITS_CM.max.toFixed(1)} cm (Thick bar)</span>
              </div>
            </div>

            {/* Water Flow Rate */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="searle-flow-slider"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                >
                  <Droplets className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  Cooling Water Flow Rate (m/t)
                </label>
                <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                  {flowRateGs.toFixed(2)} g/s
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FLOW_RATE_PRESETS_GS.map((fVal) => {
                  const active = Math.abs(flowRateGs - fVal) < 0.05;
                  return (
                    <button
                      key={fVal}
                      type="button"
                      data-testid={`searle-flow-${Math.round(fVal * 10)}`}
                      onClick={() => handleChangeFlowRate(fVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                          : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {fVal.toFixed(1)} g/s
                    </button>
                  );
                })}
              </div>
              <input
                id="searle-flow-slider"
                data-testid="searle-flow-slider"
                type="range"
                min={FLOW_RATE_LIMITS_GS.min}
                max={FLOW_RATE_LIMITS_GS.max}
                step={FLOW_RATE_LIMITS_GS.step}
                value={flowRateGs}
                onChange={(e) => handleChangeFlowRate(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{FLOW_RATE_LIMITS_GS.min.toFixed(1)} g/s (Higher Δθ)</span>
                <span>{FLOW_RATE_LIMITS_GS.max.toFixed(1)} g/s (Lower Δθ)</span>
              </div>
            </div>
          </div>

          {/* Diameter Mismatch Banner */}
          {hasDiameterMismatch && (
            <div
              role="alert"
              data-testid="searle-diameter-mismatch"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your table stores readings for copper bar diameter d = {readings[0].diameterCm.toFixed(1)} cm. Keep the same bar diameter while varying water flow rate, or clear the table to test a different diameter.
              </span>
            </div>
          )}

          {/* Stage 1: Steam Heating to Steady State */}
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-sm font-medium text-slate-200">
                  Step A — Steam Heating to Thermal Steady State
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pass 100°C steam through the chamber until T₁, T₂, θ₁, and θ₂ settle at constant values.
                </p>
              </div>
              <span
                data-testid="searle-steady-badge"
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                  isSteadyState ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {isSteadyState && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                {isSteadyState
                  ? 'Steady State Reached'
                  : `Progress: ${Math.round(heatingProgress * 100)}%`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleToggleHeating}
                data-testid="searle-heat-toggle"
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg border border-orange-500/60 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25 transition-colors cursor-pointer ${
                  isSteadyState ? 'opacity-60' : ''
                }`}
              >
                <Flame className="w-4 h-4" aria-hidden="true" />
                {isSteadyState
                  ? 'Steady State Active'
                  : isHeating
                  ? 'Pause Steam'
                  : 'Start Steam Heating'}
              </button>

              <button
                type="button"
                onClick={handleReachSteadyState}
                data-testid="searle-steady-btn"
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg border border-emerald-500/55 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer ${
                  isSteadyState ? 'opacity-60' : ''
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Reach Steady State
              </button>

              <button
                type="button"
                onClick={handleCoolDown}
                data-testid="searle-cool-btn"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Cool Down
              </button>
            </div>
          </div>

          {/* Stage 2: Collect Cooling Water (m in time t) */}
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-sm font-medium text-slate-200">
                  Step B — Collect Cooling Water (Mass m in Time t)
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Once at steady state, collect outlet water for at least {MIN_COLLECTION_TIME_S} s, stop collection, and add the reading.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#111827] p-0.5 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setSpeedMultiplier(1)}
                  className={`px-2 py-1 rounded cursor-pointer ${
                    speedMultiplier === 1
                      ? 'bg-sky-500/20 text-sky-200 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  1× Real
                </button>
                <button
                  type="button"
                  onClick={() => setSpeedMultiplier(10)}
                  className={`px-2 py-1 rounded cursor-pointer ${
                    speedMultiplier === 10
                      ? 'bg-sky-500/20 text-sky-200 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  10× Fast
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleToggleCollection}
                data-testid="searle-collect-toggle"
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isCollecting
                    ? 'bg-red-500/20 border-red-400/70 text-red-200 hover:bg-red-500/30'
                    : 'bg-sky-500/20 border-sky-400/70 text-sky-200 hover:bg-sky-500/30'
                }`}
              >
                {isCollecting ? (
                  <>
                    <Square className="w-4 h-4" aria-hidden="true" />
                    Stop Collection
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Start Collection
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleQuickCollect60s}
                data-testid="searle-collect-60s"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
              >
                <FastForward className="w-4 h-4" aria-hidden="true" />
                Collect 60 s
              </button>

              <button
                type="button"
                onClick={resetCollection}
                data-testid="searle-collect-reset"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Empty Beaker
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs font-mono tabular-nums text-slate-300">
              <span>
                T₁ − T₂: <strong className="text-red-300">{(liveTemps.t1C - liveTemps.t2C).toFixed(2)}°C</strong>
              </span>
              <span>
                θ₂ − θ₁: <strong className="text-amber-300">{(liveTemps.theta2C - liveTemps.theta1C).toFixed(2)}°C</strong>
              </span>
              <span>
                Mass m: <strong className="text-sky-300" data-testid="searle-live-mass">{massG.toFixed(1)} g</strong>
              </span>
              <span>
                Time t: <strong className="text-amber-300" data-testid="searle-live-time">{timeS.toFixed(1)} s</strong>
              </span>
            </div>
          </div>

          {/* Validation / Duplicate Warning */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="searle-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}

          {/* Primary Add Reading Button */}
          <button
            type="button"
            onClick={handleAddReading}
            data-testid="searle-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {SEARLE_COPPER_TEXTS.addReadingButton} (flow = {flowRateGs.toFixed(2)} g/s, m = {massG.toFixed(1)} g, t = {timeS.toFixed(1)} s)
          </button>

          <NoiseNotice
            toleranceText={`±${TEMP_JITTER_C.toFixed(2)}°C thermometer & ±${MASS_JITTER_G.toFixed(1)} g balance`}
          />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {SEARLE_COPPER_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="searle-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">m/t (g/s)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">T₁−T₂ (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">θ₂−θ₁ (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">m (g)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">t (s)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">K (W/m·K)</th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-3 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500"
                    >
                      — No readings yet. Heat with steam to steady state, collect cooling water for at least {MIN_COLLECTION_TIME_S} s, and add a reading —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums"
                    >
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400">
                        {r.index}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300">
                        {r.flowRateGs.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-red-300">
                        {(r.t1C - r.t2C).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-amber-300">
                        {r.waterDeltaThetaC.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-300 hidden sm:table-cell">
                        {r.massG.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.timeS.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">
                        {r.calculatedK.toFixed(1)}
                      </td>
                      <td className="py-2 px-1 sm:py-3 sm:px-3 text-right">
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

      {/* Section 4: Live Auto-Scaled Graph (Water Temp Rise vs Flow Rate) */}
      <SearleCopperGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={SEARLE_COPPER_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctFlows && (
        <div
          role="alert"
          data-testid="searle-distinct-flows-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record steady-state readings at least at {MIN_READINGS_FOR_RESULT} different flow rates to map Δθ vs flow rate and unlock the final result.
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctFlowCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        locked={!resultUnlocked}
        lockReason={`Record steady-state readings at ${MIN_READINGS_FOR_RESULT} or more distinct cooling-water flow rates (current: ${summary.distinctFlowCount}/${MIN_READINGS_FOR_RESULT}) to unlock K.`}
        requirementLabel="distinct cooling-water flow rates"
        items={[
          {
            label: 'Thermal Conductivity K',
            value:
              resultUnlocked && summary.meanK !== null
                ? formatK(summary.meanK)
                : '—',
            subValue:
              resultUnlocked && summary.meanK !== null
                ? `(Copper bar d = ${summary.diameterCm.toFixed(1)} cm)`
                : undefined,
            tone: 'amber',
            testId: 'searle-result-k',
          },
          {
            label: 'Mean Heat Flow Rate Q̇',
            value:
              resultUnlocked && summary.meanHeatRateW !== null
                ? `${summary.meanHeatRateW.toFixed(1)} W`
                : '—',
            subValue:
              resultUnlocked && summary.areaM2 > 0
                ? `(A = ${(summary.areaM2 * 1e4).toFixed(2)} cm²)`
                : undefined,
            tone: 'sky',
            testId: 'searle-result-q',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked
                ? `(vs copper K₀ = ${summary.standardK} W/(m·K): |K − K₀| / K₀ × 100)`
                : undefined,
            tone: 'emerald',
            testId: 'searle-result-error',
          },
        ]}
        discussion={
          resultUnlocked && summary.meanK !== null ? (
            <p>
              <strong>Discussion:</strong> Standard thermal conductivity of pure copper is{' '}
              <span className="font-mono text-sky-300">
                K₀ ≈ {summary.standardK} W/(m·K)
              </span>
              . From your steady-state readings across{' '}
              <span className="font-mono text-slate-100">
                {summary.distinctFlowCount} water flow rates
              </span>{' '}
              on the lagged copper bar (d = {summary.diameterCm.toFixed(1)} cm, L ={' '}
              {summary.lengthCm} cm), your measured thermal conductivity is{' '}
              <span className="font-mono text-amber-300">
                K = {formatK(summary.meanK)}
              </span>{' '}
              (error {summary.percentError?.toFixed(2)}%). The inverse curve of water
              temperature rise (θ₂ − θ₁) against flow rate (m/t) confirms steady heat
              transfer along the bar, while thick felt/wool lagging keeps radial heat
              losses minimal.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items, explicitly including Lagging & Heat Loss) */}
      <PrecautionsSection items={SEARLE_COPPER_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={SEARLE_COPPER_TEXTS.vivaHeading}
        questions={SEARLE_COPPER_VIVA}
      />
    </ExperimentShell>
  );
};
