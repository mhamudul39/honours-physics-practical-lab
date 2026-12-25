import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  FastForward,
  Play,
  Plus,
  RotateCcw,
  Square,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  POISEUILLE_REPORT,
  POISEUILLE_TEXTS,
  POISEUILLE_VIVA,
} from '../data/experimentsContent';
import {
  CYLINDER_JITTER_ML,
  GRAVITY_MS2,
  HEAD_LIMITS_CM,
  LENGTH_LIMITS_CM,
  MIN_COLLECTION_TIME_S,
  PoiseuilleConfig,
  PoiseuilleReading,
  RADIUS_LIMITS_MM,
  TEMPERATURE_LIMITS,
  TEMPERATURE_PRESETS,
  calculateFlowRateMlPerS,
  computePoiseuilleSummary,
  createPoiseuilleReading,
  evaluateFlowRegime,
  formatViscosityMPaS,
  formatViscosityPaS,
  getWaterDensityKgM3,
  isSamePoiseuilleConfig,
  roundTo,
  validatePoiseuilleReading,
} from '../utils/poiseuilleViscosity';
import { ExperimentShell } from '../components/ExperimentShell';
import { PoiseuilleViscositySvg } from '../components/PoiseuilleViscositySvg';
import { PoiseuilleGraphSection } from '../components/PoiseuilleGraphSection';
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

interface PoiseuilleViscosityPageProps {
  onBackHome: () => void;
}

const SLUG = 'coefficient-of-viscosity-capillary';
const RADIUS_PRESETS_MM = [0.45, 0.55, 0.65, 0.75] as const;
const LENGTH_PRESETS_CM = [15, 20, 25, 30, 35] as const;
const HEAD_PRESETS_CM = [10, 20, 30, 40, 50] as const;
const MAX_STOPWATCH_S = 120;

export const PoiseuilleViscosityPage: React.FC<PoiseuilleViscosityPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        radiusMm: RADIUS_LIMITS_MM.default,
        lengthCm: LENGTH_LIMITS_CM.default,
        temperatureC: TEMPERATURE_LIMITS.default,
        headCm: HEAD_LIMITS_CM.default,
      }),
    []
  );

  const [radiusMm, setRadiusMm] = useState<number>(initialSettings.radiusMm);
  const [lengthCm, setLengthCm] = useState<number>(initialSettings.lengthCm);
  const [temperatureC, setTemperatureC] = useState<number>(
    initialSettings.temperatureC
  );
  const [headCm, setHeadCm] = useState<number>(initialSettings.headCm);

  // Interactive stopwatch & measuring cylinder state
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 10>(10);
  const [timeS, setTimeS] = useState<number>(0);
  const [volumeMl, setVolumeMl] = useState<number>(0);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<PoiseuilleReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    radiusMm,
    lengthCm,
    temperatureC,
    headCm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const config = useMemo<PoiseuilleConfig>(
    () => ({ radiusMm, lengthCm, temperatureC }),
    [radiusMm, lengthCm, temperatureC]
  );

  const densityKgM3 = useMemo(
    () => getWaterDensityKgM3(temperatureC),
    [temperatureC]
  );

  const flowRegime = useMemo(
    () => evaluateFlowRegime(headCm, config),
    [headCm, config]
  );

  const trueFlowRateMlPerS = useMemo(
    () => calculateFlowRateMlPerS(headCm, config),
    [headCm, config]
  );

  const summary = useMemo(
    () => computePoiseuilleSummary(readings, config),
    [readings, config]
  );

  const hasConfigMismatch =
    readings.length > 0 && !isSamePoiseuilleConfig(readings[0], config);

  const hasEnoughDistinctHeads =
    summary.distinctHeadCount >= MIN_READINGS_FOR_RESULT;
  const resultUnlocked =
    hasEnoughReadings(summary.distinctHeadCount) && hasEnoughDistinctHeads;

  // Reset stopwatch & cylinder cleanly whenever any apparatus parameter changes
  const resetCollection = useCallback(() => {
    setIsRunning(false);
    setTimeS(0);
    setVolumeMl(0);
    setWarningMsg(null);
  }, []);

  const handleChangeRadius = (next: number) => {
    setRadiusMm(next);
    resetCollection();
  };

  const handleChangeLength = (next: number) => {
    setLengthCm(next);
    resetCollection();
  };

  const handleChangeTemperature = (next: number) => {
    setTemperatureC(next);
    resetCollection();
  };

  const handleChangeHead = (next: number) => {
    setHeadCm(next);
    resetCollection();
  };

  // Live animation loop for stopwatch & graduated measuring cylinder
  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtReal = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const dtSim = dtReal * speedMultiplier;

      setTimeS((prevT) => {
        const nextT = Math.min(MAX_STOPWATCH_S, roundTo(prevT + dtSim, 2));
        setVolumeMl(roundTo(trueFlowRateMlPerS * nextT, 2));
        if (nextT >= MAX_STOPWATCH_S) {
          setIsRunning(false);
        }
        return nextT;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, speedMultiplier, trueFlowRateMlPerS]);

  const handleToggleStopwatch = () => {
    if (!isRunning && flowRegime.level === 'turbulent') {
      setWarningMsg(flowRegime.message);
      return;
    }
    setWarningMsg(null);
    if (!isRunning && timeS >= MAX_STOPWATCH_S) {
      setTimeS(0);
      setVolumeMl(0);
    }
    setIsRunning((prev) => !prev);
  };

  const handleQuickCollect30s = () => {
    setIsRunning(false);
    if (flowRegime.level === 'turbulent') {
      setWarningMsg(flowRegime.message);
      return;
    }
    const targetTime = 30.0;
    setTimeS(targetTime);
    setVolumeMl(roundTo(trueFlowRateMlPerS * targetTime, 2));
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validatePoiseuilleReading(
      headCm,
      timeS,
      volumeMl,
      isRunning,
      config,
      readings
    );
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `pv-${Date.now()}-${seq}`;
    const nextReading = createPoiseuilleReading(
      id,
      readings.length + 1,
      headCm,
      timeS,
      config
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
    const cfg = summary.config;
    const rM = cfg.radiusMm / 1000;
    const lM = cfg.lengthCm / 100;
    const r4 = Math.pow(rM, 4);

    const steps: CalculationStep[] = [
      {
        title: `Apparatus & Water Constants (${cfg.temperatureC}°C)`,
        expression: `r = ${cfg.radiusMm.toFixed(2)} mm = ${rM.toExponential(3)} m  (r⁴ = ${r4.toExponential(3)} m⁴),  ℓ = ${cfg.lengthCm} cm = ${lM.toFixed(2)} m,  ρ = ${summary.densityKgM3.toFixed(1)} kg/m³,  g = ${GRAVITY_MS2} m/s²`,
        result: `π·r⁴·ρ·g / (8·ℓ) = ${((Math.PI * r4 * summary.densityKgM3 * GRAVITY_MS2) / (8 * lM)).toExponential(4)} N·m/s`,
      },
    ];

    readings.forEach((r) => {
      steps.push({
        title: `Reading #${r.index} (h = ${r.headCm} cm, t = ${r.timeS.toFixed(1)} s, V = ${r.volumeMl.toFixed(2)} mL)`,
        expression: `Q = V/t = ${r.volumeMl.toFixed(2)} / ${r.timeS.toFixed(1)} = ${r.flowRateMlPerS.toFixed(4)} mL/s  ⇒  η = (π·r⁴·ρ·g·h·t) / (8·V·ℓ)`,
        result: `η_${r.index} = ${formatViscosityPaS(r.calculatedEtaPaS)}`,
      });
    });

    if (
      resultUnlocked &&
      summary.slopeMlPerSCm !== null &&
      summary.slopeM2PerS !== null &&
      summary.slopeEtaPaS !== null
    ) {
      steps.push({
        title: 'Best-Fit Slope from V/t vs h Graph',
        expression: `m = d(V/t)/dh = ${summary.slopeMlPerSCm.toFixed(4)} mL/(s·cm) = ${summary.slopeM2PerS.toExponential(4)} m²/s`,
        result: `m = ${summary.slopeM2PerS.toExponential(4)} m²/s`,
      });
      steps.push({
        title: 'Coefficient of Viscosity η from Graph Slope',
        expression: `η = (π · r⁴ · ρ · g) / (8 · ℓ · m) = (π × ${r4.toExponential(3)} × ${summary.densityKgM3.toFixed(1)} × ${GRAVITY_MS2}) / (8 × ${lM.toFixed(2)} × ${summary.slopeM2PerS.toExponential(4)})`,
        result: `η = ${formatViscosityPaS(summary.slopeEtaPaS)} (${formatViscosityMPaS(summary.slopeEtaPaS)})`,
      });
    }

    if (resultUnlocked && summary.percentError !== null && summary.slopeEtaPaS !== null) {
      steps.push({
        title: `Percentage Error (Standard Water at ${cfg.temperatureC}°C: η₀ = ${formatViscosityPaS(summary.standardEtaPaS)})`,
        expression: `% Error = |${summary.slopeEtaPaS.toFixed(5)} − ${summary.standardEtaPaS.toFixed(5)}| / ${summary.standardEtaPaS.toFixed(5)} × 100`,
        result: `${summary.percentError.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (!resultUnlocked) return [];
    const lines: string[] = [];
    if (summary.averageEtaPaS !== null) {
      lines.push(
        `Mean viscosity from ${readings.length} distinct readings: η_mean = ${formatViscosityPaS(summary.averageEtaPaS)} (${formatViscosityMPaS(summary.averageEtaPaS)})`
      );
    }
    if (summary.slopeEtaPaS !== null && summary.slopeMlPerSCm !== null) {
      lines.push(
        `Slope-derived viscosity (m = ${summary.slopeMlPerSCm.toFixed(4)} mL/(s·cm)): η = ${formatViscosityPaS(summary.slopeEtaPaS)}`
      );
      if (summary.percentError !== null) {
        lines.push(
          `Standard value at ${summary.config.temperatureC}°C: η₀ = ${formatViscosityPaS(summary.standardEtaPaS)}  ·  Percentage Error = ${summary.percentError.toFixed(2)}%`
        );
      }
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
        name: `Measured Flow Rate (${summary.config.temperatureC}°C)`,
        kind: 'scatter',
        color: '#0f172a',
        points: readings.map((r) => ({ x: r.headCm, y: r.flowRateMlPerS })),
      });
    }

    if (
      resultUnlocked &&
      summary.slopeMlPerSCm !== null &&
      summary.interceptMlPerS !== null &&
      readings.length > 0
    ) {
      const maxH = Math.max(...readings.map((r) => r.headCm));
      series.push({
        name: `Best-Fit (slope ${summary.slopeMlPerSCm.toFixed(4)} mL/(s·cm))`,
        kind: 'line',
        color: '#b45309',
        points: [
          { x: 0, y: Math.max(0, summary.interceptMlPerS) },
          {
            x: maxH,
            y: Math.max(0, summary.interceptMlPerS + summary.slopeMlPerSCm * maxH),
          },
        ],
      });
    }

    return series;
  }, [readings, resultUnlocked, summary.slopeMlPerSCm, summary.interceptMlPerS, summary.config.temperatureC]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={POISEUILLE_TEXTS.title}
      subtitle={POISEUILLE_TEXTS.subtitle}
      printButtonLabel={POISEUILLE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="η = (π · r⁴ · ρ · g · h · t) / (8 · V · ℓ)  ·  Laminar Flow Condition: Re < 2000"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="poiseuille-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{POISEUILLE_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={POISEUILLE_TEXTS.title}
          subtitle={POISEUILLE_TEXTS.subtitle}
          tableHeading={POISEUILLE_TEXTS.tableHeading}
          content={POISEUILLE_REPORT}
          columns={[
            '#',
            'r (mm)',
            'ℓ (cm)',
            'Temp (°C)',
            'h (cm)',
            't (s)',
            'V (mL)',
            'V/t (mL/s)',
            'η (Pa·s)',
          ]}
          rows={readings.map((r) => [
            r.index,
            r.radiusMm.toFixed(2),
            r.lengthCm.toFixed(0),
            `${r.temperatureC}°C`,
            r.headCm.toFixed(0),
            r.timeS.toFixed(1),
            r.volumeMl.toFixed(2),
            r.flowRateMlPerS.toFixed(4),
            r.calculatedEtaPaS.toFixed(5),
          ])}
          graph={{
            title: `Flow Rate V/t (mL/s) vs Pressure Head h (cm) — Water at ${summary.config.temperatureC}°C (r = ${summary.config.radiusMm.toFixed(2)} mm, ℓ = ${summary.config.lengthCm} cm)`,
            xLabel: 'Constant Pressure Head h (cm)',
            yLabel: 'Flow Rate V/t (mL/s)',
            emptyNote:
              'Collect readings at different pressure heads h to display the V/t vs h graph here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Apparatus & Water',
              value: `r = ${summary.config.radiusMm.toFixed(2)} mm, ℓ = ${summary.config.lengthCm} cm, Temp = ${summary.config.temperatureC}°C (ρ = ${summary.densityKgM3.toFixed(1)} kg/m³)`,
            },
            {
              label: 'Graph Slope d(V/t)/dh',
              value:
                resultUnlocked && summary.slopeMlPerSCm !== null
                  ? `${summary.slopeMlPerSCm.toFixed(4)} mL/(s·cm)`
                  : '—',
            },
            {
              label: 'Coefficient of Viscosity η',
              value:
                resultUnlocked && summary.slopeEtaPaS !== null
                  ? `${formatViscosityPaS(summary.slopeEtaPaS)} (${formatViscosityMPaS(summary.slopeEtaPaS)})`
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
              <span className="text-amber-300">h:{headCm}cm</span>
              <span className="text-sky-300">V:{volumeMl.toFixed(1)}mL</span>
              <span className="text-slate-300">t:{timeS.toFixed(0)}s</span>
            </div>
            <input
              type="range"
              aria-label="Constant pressure head h in cm"
              min={HEAD_LIMITS_CM.min}
              max={HEAD_LIMITS_CM.max}
              step={HEAD_LIMITS_CM.step}
              value={headCm}
              onChange={(e) => handleChangeHead(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickCollect30s}
              data-testid="pv-mobile-collect-30s"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-200 active:bg-sky-500/25 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>30s</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="pv-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{POISEUILLE_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {POISEUILLE_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              r: <strong className="text-sky-300">{radiusMm.toFixed(2)} mm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              ℓ: <strong className="text-sky-300">{lengthCm} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              h: <strong className="text-amber-300">{headCm} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Temp: <strong className="text-slate-200">{temperatureC}°C</strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <PoiseuilleViscositySvg
              radiusMm={radiusMm}
              lengthCm={lengthCm}
              headCm={headCm}
              temperatureC={temperatureC}
              timeS={timeS}
              volumeMl={volumeMl}
              isRunning={isRunning}
              flowRegime={flowRegime}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row 1: Capillary Tube Radius r & Length l */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-slate-800">
            {/* Radius r */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="pv-radius-slider"
                  className="text-sm font-medium text-slate-200"
                >
                  Capillary Inner Radius (r)
                </label>
                <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                  {radiusMm.toFixed(2)} mm
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RADIUS_PRESETS_MM.map((rVal) => {
                  const active = Math.abs(radiusMm - rVal) < 0.005;
                  return (
                    <button
                      key={rVal}
                      type="button"
                      data-testid={`pv-radius-${Math.round(rVal * 100)}`}
                      onClick={() => handleChangeRadius(rVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                          : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {rVal.toFixed(2)} mm
                    </button>
                  );
                })}
              </div>
              <input
                id="pv-radius-slider"
                data-testid="pv-radius-slider"
                type="range"
                min={RADIUS_LIMITS_MM.min}
                max={RADIUS_LIMITS_MM.max}
                step={RADIUS_LIMITS_MM.step}
                value={radiusMm}
                onChange={(e) => handleChangeRadius(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{RADIUS_LIMITS_MM.min.toFixed(2)} mm (Narrow)</span>
                <span>{RADIUS_LIMITS_MM.max.toFixed(2)} mm (Wide)</span>
              </div>
            </div>

            {/* Length l */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="pv-length-slider"
                  className="text-sm font-medium text-slate-200"
                >
                  Capillary Tube Length (ℓ)
                </label>
                <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                  {lengthCm} cm
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LENGTH_PRESETS_CM.map((lVal) => {
                  const active = Math.abs(lengthCm - lVal) < 0.1;
                  return (
                    <button
                      key={lVal}
                      type="button"
                      data-testid={`pv-length-${lVal}`}
                      onClick={() => handleChangeLength(lVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                          : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {lVal} cm
                    </button>
                  );
                })}
              </div>
              <input
                id="pv-length-slider"
                data-testid="pv-length-slider"
                type="range"
                min={LENGTH_LIMITS_CM.min}
                max={LENGTH_LIMITS_CM.max}
                step={LENGTH_LIMITS_CM.step}
                value={lengthCm}
                onChange={(e) => handleChangeLength(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{LENGTH_LIMITS_CM.min} cm (Short)</span>
                <span>{LENGTH_LIMITS_CM.max} cm (Long)</span>
              </div>
            </div>
          </div>

          {/* Row 2: Water Temperature & Constant Pressure Head h */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-slate-800">
            {/* Water Temperature */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="pv-temp-slider"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                >
                  <Thermometer className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  Water Temperature
                </label>
                <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tabular-nums">
                  {temperatureC}°C · ρ = {densityKgM3.toFixed(1)} kg/m³
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TEMPERATURE_PRESETS.map((tVal) => {
                  const active = temperatureC === tVal;
                  return (
                    <button
                      key={tVal}
                      type="button"
                      data-testid={`pv-temp-${tVal}`}
                      onClick={() => handleChangeTemperature(tVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                          : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {tVal}°C
                    </button>
                  );
                })}
              </div>
              <input
                id="pv-temp-slider"
                data-testid="pv-temp-slider"
                type="range"
                min={TEMPERATURE_LIMITS.min}
                max={TEMPERATURE_LIMITS.max}
                step={TEMPERATURE_LIMITS.step}
                value={temperatureC}
                onChange={(e) => handleChangeTemperature(parseInt(e.target.value, 10))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{TEMPERATURE_LIMITS.min}°C (Higher viscosity)</span>
                <span>{TEMPERATURE_LIMITS.max}°C (Lower viscosity)</span>
              </div>
            </div>

            {/* Constant Pressure Head h */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="pv-head-slider"
                  className="text-sm font-medium text-slate-200"
                >
                  Constant Pressure Head (h)
                </label>
                <span className="text-xs sm:text-sm font-mono font-semibold text-amber-300 tabular-nums">
                  h = {headCm} cm (P = {(densityKgM3 * GRAVITY_MS2 * (headCm / 100)).toFixed(0)} Pa)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HEAD_PRESETS_CM.map((hVal) => {
                  const active = headCm === hVal;
                  return (
                    <button
                      key={hVal}
                      type="button"
                      data-testid={`pv-head-${hVal}`}
                      onClick={() => handleChangeHead(hVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                          : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {hVal} cm
                    </button>
                  );
                })}
              </div>
              <input
                id="pv-head-slider"
                data-testid="pv-head-slider"
                type="range"
                min={HEAD_LIMITS_CM.min}
                max={HEAD_LIMITS_CM.max}
                step={HEAD_LIMITS_CM.step}
                value={headCm}
                onChange={(e) => handleChangeHead(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{HEAD_LIMITS_CM.min} cm (Gentle laminar)</span>
                <span>{HEAD_LIMITS_CM.max} cm (High pressure)</span>
              </div>
            </div>
          </div>

          {/* Config Mismatch Banner */}
          {hasConfigMismatch && (
            <div
              role="alert"
              data-testid="pv-config-mismatch"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your table currently stores readings for r = {readings[0].radiusMm.toFixed(2)} mm, ℓ = {readings[0].lengthCm} cm at {readings[0].temperatureC}°C. Keep r, ℓ, and temperature fixed while varying h, or clear the table to start a fresh run.
              </span>
            </div>
          )}

          {/* Laminar / Turbulent Flow Regime Banner */}
          {flowRegime.message && (
            <div
              role="alert"
              data-testid="pv-flow-warning"
              className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                flowRegime.level === 'turbulent'
                  ? 'border-red-500/50 bg-red-500/10 text-red-200'
                  : 'border-amber-500/45 bg-amber-500/10 text-amber-200'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  flowRegime.level === 'turbulent' ? 'text-red-400' : 'text-amber-400'
                }`}
                aria-hidden="true"
              />
              <span>{flowRegime.message}</span>
            </div>
          )}

          {/* Row 3: Interactive Stopwatch & Measuring Cylinder Controls */}
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-sm font-medium text-slate-200">
                  Stopwatch &amp; Measuring Cylinder Collection
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Start the stopwatch to collect water in the cylinder for at least {MIN_COLLECTION_TIME_S} s, stop flow, then add the reading.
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
                onClick={handleToggleStopwatch}
                data-testid="pv-stopwatch-toggle"
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isRunning
                    ? 'bg-red-500/20 border-red-400/70 text-red-200 hover:bg-red-500/30'
                    : 'bg-sky-500/20 border-sky-400/70 text-sky-200 hover:bg-sky-500/30'
                }`}
              >
                {isRunning ? (
                  <>
                    <Square className="w-4 h-4" aria-hidden="true" />
                    Stop Flow
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Start Flow
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleQuickCollect30s}
                data-testid="pv-collect-30s"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
              >
                <FastForward className="w-4 h-4" aria-hidden="true" />
                Collect 30 s
              </button>

              <button
                type="button"
                onClick={resetCollection}
                data-testid="pv-stopwatch-reset"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset Cylinder
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs font-mono tabular-nums text-slate-300">
              <span>
                Time t: <strong className="text-amber-300" data-testid="pv-live-time">{timeS.toFixed(1)} s</strong>
              </span>
              <span>
                Volume V: <strong className="text-sky-300" data-testid="pv-live-volume">{volumeMl.toFixed(2)} mL</strong>
              </span>
              <span>
                Flow Rate V/t:{' '}
                <strong className="text-slate-100" data-testid="pv-live-flowrate">
                  {timeS > 0.05 ? `${(volumeMl / timeS).toFixed(4)} mL/s` : '—'}
                </strong>
              </span>
            </div>
          </div>

          {/* Validation / Duplicate Warning */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="pv-warning"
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
            data-testid="pv-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {POISEUILLE_TEXTS.addReadingButton} (h = {headCm} cm, t = {timeS.toFixed(1)} s, V = {volumeMl.toFixed(2)} mL)
          </button>

          <NoiseNotice toleranceText={`±${CYLINDER_JITTER_ML.toFixed(2)} mL`} />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {POISEUILLE_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="pv-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">h (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">t (s)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">V (mL)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">V/t (mL/s)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">η (Pa·s)</th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-3 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500"
                    >
                      — No readings yet. Set a laminar head h, collect water for at least {MIN_COLLECTION_TIME_S} s, and add a reading —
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
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-amber-300">
                        {r.headCm.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-300">
                        {r.timeS.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300">
                        {r.volumeMl.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-100">
                        {r.flowRateMlPerS.toFixed(4)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">
                        {r.calculatedEtaPaS.toFixed(5)}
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

      {/* Section 4: Live Auto-Scaled V/t vs h Graph */}
      <PoiseuilleGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={POISEUILLE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctHeads && (
        <div
          role="alert"
          data-testid="pv-distinct-heads-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record readings at least at {MIN_READINGS_FOR_RESULT} different laminar head heights h to compute the V/t vs h graph slope and final viscosity η.
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctHeadCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        locked={!resultUnlocked}
        lockReason={`Record readings at ${MIN_READINGS_FOR_RESULT} or more distinct laminar head heights h (current: ${summary.distinctHeadCount}/${MIN_READINGS_FOR_RESULT}) to unlock η.`}
        requirementLabel="distinct laminar head heights"
        items={[
          {
            label: 'Viscosity η (Slope)',
            value:
              resultUnlocked && summary.slopeEtaPaS !== null
                ? formatViscosityPaS(summary.slopeEtaPaS)
                : '—',
            subValue:
              resultUnlocked && summary.slopeEtaPaS !== null
                ? `(${formatViscosityMPaS(summary.slopeEtaPaS)})`
                : undefined,
            tone: 'amber',
            testId: 'pv-result-eta-slope',
          },
          {
            label: 'Graph Slope d(V/t)/dh',
            value:
              resultUnlocked && summary.slopeMlPerSCm !== null
                ? `${summary.slopeMlPerSCm.toFixed(4)} mL/(s·cm)`
                : '—',
            subValue:
              resultUnlocked && summary.slopeM2PerS !== null
                ? `(${summary.slopeM2PerS.toExponential(3)} m²/s)`
                : undefined,
            tone: 'sky',
            testId: 'pv-result-slope',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked
                ? `(vs water η₀ = ${formatViscosityPaS(summary.standardEtaPaS)} at ${summary.config.temperatureC}°C: |η − η₀| / η₀ × 100)`
                : undefined,
            tone: 'emerald',
            testId: 'pv-result-error',
          },
        ]}
        discussion={
          resultUnlocked && summary.slopeEtaPaS !== null ? (
            <p>
              <strong>Discussion:</strong> Standard dynamic viscosity of pure water at{' '}
              <span className="font-mono text-slate-100">
                {summary.config.temperatureC}°C
              </span>{' '}
              (ρ = {summary.densityKgM3.toFixed(1)} kg/m³) is{' '}
              <span className="font-mono text-sky-300">
                η₀ = {formatViscosityPaS(summary.standardEtaPaS)}
              </span>{' '}
              ({formatViscosityMPaS(summary.standardEtaPaS)}). From your V/t vs h graph
              slope ({summary.slopeMlPerSCm?.toFixed(4)} mL/(s·cm)) using r ={' '}
              {summary.config.radiusMm.toFixed(2)} mm and ℓ = {summary.config.lengthCm} cm,
              your measured viscosity is{' '}
              <span className="font-mono text-amber-300">
                η = {formatViscosityPaS(summary.slopeEtaPaS)}
              </span>{' '}
              (error {summary.percentError?.toFixed(2)}%). Keeping flow steady and laminar
              (Re &lt; 2000) and maintaining constant water temperature are essential because
              water viscosity decreases sharply as temperature rises.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items, explicitly including Laminar Flow Condition) */}
      <PrecautionsSection items={POISEUILLE_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={POISEUILLE_TEXTS.vivaHeading}
        questions={POISEUILLE_VIVA}
      />
    </ExperimentShell>
  );
};
