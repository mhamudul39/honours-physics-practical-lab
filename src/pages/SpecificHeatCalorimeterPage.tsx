import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Droplets,
  Flame,
  Plus,
  RotateCcw,
  Scale,
  Thermometer,
  Trash2,
  Waves,
} from 'lucide-react';
import {
  SPECIFIC_HEAT_REPORT,
  SPECIFIC_HEAT_TEXTS,
  SPECIFIC_HEAT_VIVA,
} from '../data/experimentsContent';
import {
  CALORIMETER_METALS,
  CALORIMETER_METAL_LIST,
  CalorimeterMetalId,
  HOT_TEMP_LIMITS_C,
  HOT_TEMP_PRESETS_C,
  INITIAL_TEMP_LIMITS_C,
  METAL_MASS_LIMITS_G,
  METAL_MASS_PRESETS_G,
  MIN_READINGS_FOR_SPECIFIC_HEAT,
  MIXTURE_TEMP_NOISE_C,
  SpecificHeatReading,
  WATER_EQUIV_LIMITS_G,
  WATER_MASS_LIMITS_G,
  WATER_MASS_PRESETS_G,
  WATER_SPECIFIC_HEAT_J_PER_KG_K,
  calculateEquilibriumTempC,
  clamp,
  computeSpecificHeatSummary,
  createSpecificHeatReading,
  evaluateCalorimeterState,
  formatSpecificHeatSI,
  isSpecificHeatResultUnlocked,
  roundTo,
  toCalPerGC,
  validateCalorimeterReading,
} from '../utils/specificHeatCalorimeter';
import { ExperimentShell } from '../components/ExperimentShell';
import { SpecificHeatCalorimeterSvg } from '../components/SpecificHeatCalorimeterSvg';
import { SpecificHeatGraphSection } from '../components/SpecificHeatGraphSection';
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

interface SpecificHeatCalorimeterPageProps {
  onBackHome: () => void;
}

const SLUG = 'specific-heat-calorimeter';

export const SpecificHeatCalorimeterPage: React.FC<
  SpecificHeatCalorimeterPageProps
> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        metalId: 'copper' as CalorimeterMetalId,
        metalMassG: METAL_MASS_LIMITS_G.default as number,
        waterMassG: WATER_MASS_LIMITS_G.default as number,
        waterEquivalentG: WATER_EQUIV_LIMITS_G.default as number,
        initialWaterTempC: INITIAL_TEMP_LIMITS_C.default as number,
        hotMetalTempC: HOT_TEMP_LIMITS_C.default as number,
        isDropped: false,
        isStirred: true,
      }),
    []
  );

  const [metalId, setMetalId] = useState<CalorimeterMetalId>(
    initialSettings.metalId
  );
  const [metalMassG, setMetalMassG] = useState<number>(
    initialSettings.metalMassG
  );
  const [waterMassG, setWaterMassG] = useState<number>(
    initialSettings.waterMassG
  );
  const [waterEquivalentG, setWaterEquivalentG] = useState<number>(
    initialSettings.waterEquivalentG
  );
  const [initialWaterTempC, setInitialWaterTempC] = useState<number>(
    initialSettings.initialWaterTempC
  );
  const [hotMetalTempC, setHotMetalTempC] = useState<number>(
    initialSettings.hotMetalTempC
  );
  const [isDropped, setIsDropped] = useState<boolean>(
    initialSettings.isDropped
  );
  const [isStirred, setIsStirred] = useState<boolean>(
    initialSettings.isStirred
  );

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<SpecificHeatReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    metalId,
    metalMassG,
    waterMassG,
    waterEquivalentG,
    initialWaterTempC,
    hotMetalTempC,
    isDropped,
    isStirred,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const state = useMemo(
    () =>
      evaluateCalorimeterState(
        metalId,
        metalMassG,
        waterMassG,
        waterEquivalentG,
        initialWaterTempC,
        hotMetalTempC,
        isDropped,
        isStirred
      ),
    [
      metalId,
      metalMassG,
      waterMassG,
      waterEquivalentG,
      initialWaterTempC,
      hotMetalTempC,
      isDropped,
      isStirred,
    ]
  );

  const summary = useMemo(
    () => computeSpecificHeatSummary(readings),
    [readings]
  );

  const resultUnlocked = isSpecificHeatResultUnlocked(readings.length, summary);
  const activeMetal = CALORIMETER_METALS[metalId];

  const handleSelectMetal = (nextMetal: CalorimeterMetalId) => {
    setMetalId(nextMetal);
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleSetMetalMass = (nextG: number) => {
    setMetalMassG(
      roundTo(clamp(nextG, METAL_MASS_LIMITS_G.min, METAL_MASS_LIMITS_G.max), 0)
    );
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleSetWaterMass = (nextG: number) => {
    setWaterMassG(
      roundTo(clamp(nextG, WATER_MASS_LIMITS_G.min, WATER_MASS_LIMITS_G.max), 0)
    );
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleSetWaterEquiv = (nextG: number) => {
    setWaterEquivalentG(
      roundTo(clamp(nextG, WATER_EQUIV_LIMITS_G.min, WATER_EQUIV_LIMITS_G.max), 0)
    );
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleSetInitialTemp = (nextC: number) => {
    setInitialWaterTempC(
      roundTo(
        clamp(nextC, INITIAL_TEMP_LIMITS_C.min, INITIAL_TEMP_LIMITS_C.max),
        1
      )
    );
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleSetHotTemp = (nextC: number) => {
    setHotMetalTempC(
      roundTo(clamp(nextC, HOT_TEMP_LIMITS_C.min, HOT_TEMP_LIMITS_C.max), 0)
    );
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleDropAndStir = () => {
    if (metalMassG <= 0) {
      setWarningMsg(
        'Metal mass m_m is 0 g. Choose a positive mass of solid pieces (for example 40–200 g) before dropping.'
      );
      return;
    }
    if (hotMetalTempC <= initialWaterTempC + 0.5) {
      setWarningMsg(
        'Hot metal temperature θ₂ must be higher than initial water temperature θ₁. Heat the solid in the steam heater first.'
      );
      return;
    }
    setIsDropped(true);
    setIsStirred(true);
    setWarningMsg(null);
  };

  const handleReturnToHeater = () => {
    setIsDropped(false);
    setWarningMsg(null);
  };

  const handleSetStirred = (stirred: boolean) => {
    setIsStirred(stirred);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateCalorimeterReading(state, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }

    const seq = nextSeqRef.current++;
    const nextReading = createSpecificHeatReading(state, seq);
    setReadings((prev) => [...prev, nextReading]);
    setWarningMsg(check.warning);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    setWarningMsg(null);
  };

  // Step-by-step calculation strictly from actual measured readings (zero leakage before unlock)
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const first = readings[0];
    const matName = CALORIMETER_METALS[first.metalId].name;

    const steps: CalculationStep[] = readings.map((r, idx) => {
      const effWater = r.waterMassG + r.waterEquivalentG;
      const dThetaWater = r.finalTempC - r.initialWaterTempC;
      const dThetaMetal = r.hotMetalTempC - r.finalTempC;
      return {
        title: `Trial #${idx + 1} — ${matName} (m_m = ${r.metalMassG.toFixed(0)} g, m_w + W = ${effWater.toFixed(0)} g)`,
        expression: `s_${idx + 1} = (${effWater.toFixed(0)} × ${WATER_SPECIFIC_HEAT_J_PER_KG_K} × (${r.finalTempC.toFixed(2)} − ${r.initialWaterTempC.toFixed(1)})) / (${r.metalMassG.toFixed(0)} × (${r.hotMetalTempC.toFixed(1)} − ${r.finalTempC.toFixed(2)}))  [Δθ_w = ${dThetaWater.toFixed(2)}°C, Δθ_m = ${dThetaMetal.toFixed(2)}°C]`,
        result: `s_${idx + 1} = ${formatSpecificHeatSI(r.specificHeatJPerKgK)}  (${toCalPerGC(r.specificHeatJPerKgK).toFixed(4)} cal/(g·°C))`,
      };
    });

    if (
      !resultUnlocked ||
      summary.meanSpecificHeatJPerKgK === null ||
      summary.standardSpecificHeatJPerKgK === null
    ) {
      return steps;
    }

    const meanS = summary.meanSpecificHeatJPerKgK;
    const stdS = summary.standardSpecificHeatJPerKgK;
    const sumStr = readings
      .map((r) => r.specificHeatJPerKgK.toFixed(1))
      .join(' + ');

    steps.push(
      {
        title: `Mean Experimental Specific Heat (${readings.length} trials across ${summary.distinctMassCount} distinct masses)`,
        expression: `s_mean = (${sumStr}) / ${readings.length}`,
        result: `s = ${formatSpecificHeatSI(meanS)}  (${toCalPerGC(meanS).toFixed(4)} cal/(g·°C))`,
      },
      {
        title: `Percentage Error (Standard ${matName}: s₀ = ${stdS.toFixed(0)} J/(kg·K))`,
        expression: `% Error = |${meanS.toFixed(1)} − ${stdS.toFixed(0)}| / ${stdS.toFixed(0)} × 100`,
        result: `${(summary.percentError ?? 0).toFixed(2)}%`,
      }
    );

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.meanSpecificHeatJPerKgK === null ||
      summary.metalId === null
    ) {
      return [];
    }
    const mat = CALORIMETER_METALS[summary.metalId];
    return [
      `Solid Sample: ${mat.name} (${mat.symbol}) across ${readings.length} trials (${summary.distinctMassCount} distinct metal masses)`,
      `Mean Experimental Specific Heat s = ${formatSpecificHeatSI(summary.meanSpecificHeatJPerKgK)} (${toCalPerGC(summary.meanSpecificHeatJPerKgK).toFixed(4)} cal/(g·°C))`,
      `Standard s₀ (${mat.name}) = ${mat.standardSpecificHeatJPerKgK} J/(kg·K)  |  Percentage Error = ${(summary.percentError ?? 0).toFixed(2)}%`,
    ];
  }, [resultUnlocked, summary, readings.length]);

  // White-paper PDF print graph series
  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    if (readings.length > 0) {
      series.push({
        name: 'Measured Mixture Temp (m_m, θ)',
        kind: 'scatter',
        color: '#0f172a',
        points: readings.map((r) => ({
          x: r.metalMassG,
          y: r.finalTempC,
        })),
      });
    }

    if (
      resultUnlocked &&
      summary.hasUniformBath &&
      summary.meanSpecificHeatJPerKgK !== null &&
      summary.waterMassG !== null &&
      summary.waterEquivalentG !== null &&
      summary.initialWaterTempC !== null &&
      summary.hotMetalTempC !== null
    ) {
      const maxX = Math.max(200, ...readings.map((r) => r.metalMassG));
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 25; i += 1) {
        const mm = (maxX * i) / 25;
        const tEq = calculateEquilibriumTempC(
          summary.meanSpecificHeatJPerKgK,
          mm,
          summary.waterMassG,
          summary.waterEquivalentG,
          summary.initialWaterTempC,
          summary.hotMetalTempC
        );
        pts.push({ x: roundTo(mm, 1), y: roundTo(tEq, 2) });
      }
      series.push({
        name: `Experimental Curve (s = ${summary.meanSpecificHeatJPerKgK.toFixed(1)} J/(kg·K))`,
        kind: 'line',
        color: '#b45309',
        points: pts,
      });
    }

    return series;
  }, [readings, summary, resultUnlocked]);

  const needsDistinctNotice =
    readings.length >= MIN_READINGS_FOR_SPECIFIC_HEAT && !resultUnlocked;

  const unlockedMat = summary.metalId
    ? CALORIMETER_METALS[summary.metalId]
    : null;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={SPECIFIC_HEAT_TEXTS.title}
      subtitle={SPECIFIC_HEAT_TEXTS.subtitle}
      printButtonLabel={SPECIFIC_HEAT_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="s = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)]  ·  s_w = 4186 J/(kg·K)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="sh-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{SPECIFIC_HEAT_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SPECIFIC_HEAT_TEXTS.title}
          subtitle={SPECIFIC_HEAT_TEXTS.subtitle}
          tableHeading={SPECIFIC_HEAT_TEXTS.tableHeading}
          content={SPECIFIC_HEAT_REPORT}
          columns={[
            '#',
            'Metal',
            'm_m (g)',
            'm_w (g)',
            'W (g)',
            'θ₁ (°C)',
            'θ₂ (°C)',
            'θ (°C)',
            's (J/kg·K)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            CALORIMETER_METALS[r.metalId].name,
            r.metalMassG.toFixed(0),
            r.waterMassG.toFixed(0),
            r.waterEquivalentG.toFixed(0),
            r.initialWaterTempC.toFixed(1),
            r.hotMetalTempC.toFixed(1),
            r.finalTempC.toFixed(2),
            r.specificHeatJPerKgK.toFixed(1),
          ])}
          graph={{
            title: 'Calorimetry Graph: Final Temperature θ (°C) vs Metal Mass m_m (g)',
            xLabel: 'Mass of Hot Metal Pieces m_m (g)',
            yLabel: 'Final Equilibrium Temperature θ (°C)',
            emptyNote:
              'Record at least 3 trials with different metal masses m_m to plot the θ vs m_m curve and determine specific heat s.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Experimental Specific Heat (s)',
              value:
                resultUnlocked && summary.meanSpecificHeatJPerKgK !== null
                  ? formatSpecificHeatSI(summary.meanSpecificHeatJPerKgK)
                  : '—',
            },
            {
              label: unlockedMat
                ? `Standard s₀ (${unlockedMat.name})`
                : 'Standard s₀',
              value:
                resultUnlocked && unlockedMat
                  ? `${unlockedMat.standardSpecificHeatJPerKgK} J/(kg·K)`
                  : '—',
            },
            {
              label: 'CGS Equivalent (cal/g·°C)',
              value:
                resultUnlocked && summary.meanSpecificHeatJPerKgK !== null
                  ? `${toCalPerGC(summary.meanSpecificHeatJPerKgK).toFixed(4)} cal/(g·°C)`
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
              <span className="text-amber-300">m_m {metalMassG.toFixed(0)}g</span>
              <span
                className={
                  state.isDropped && state.isStirred
                    ? 'text-emerald-300'
                    : 'text-sky-300'
                }
              >
                θ {state.liveCalorimeterTempC.toFixed(1)}°C
              </span>
            </div>
            <input
              type="range"
              aria-label="Mass of metal pieces in grams"
              min={METAL_MASS_LIMITS_G.min}
              max={METAL_MASS_LIMITS_G.max}
              step={METAL_MASS_LIMITS_G.step}
              value={metalMassG}
              onChange={(e) => handleSetMetalMass(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDropAndStir}
              data-testid="sh-mobile-drop"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 active:bg-emerald-500/30 cursor-pointer whitespace-nowrap"
            >
              <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Drop &amp; Stir</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="sh-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SPECIFIC_HEAT_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {SPECIFIC_HEAT_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              Solid: <strong className="text-amber-300">{activeMetal.name}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              m_m: <strong className="text-amber-300">{metalMassG.toFixed(0)} g</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              θ₂: <strong className="text-orange-300">{hotMetalTempC.toFixed(0)}°C</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              θ:{' '}
              <strong className="text-emerald-300">
                {state.liveCalorimeterTempC.toFixed(2)}°C
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <SpecificHeatCalorimeterSvg state={state} />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row A: Solid Metal Selection & Metal Mass m_m */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-slate-800">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Scale className="w-4 h-4 text-amber-400" aria-hidden="true" />
                Solid Metal Sample
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-2">
                {CALORIMETER_METAL_LIST.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    data-testid={`sh-mat-${mat.id}`}
                    onClick={() => handleSelectMetal(mat.id)}
                    className={`min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      metalId === mat.id
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {mat.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                Keep the same metal sample across at least 3 different masses m_m to compute mean specific heat s and plot θ vs m_m.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sh-mass-slider"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                >
                  <Scale className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  Mass of Hot Metal Pieces (m_m)
                </label>
                <span
                  data-testid="sh-live-mass"
                  className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
                >
                  {metalMassG.toFixed(0)} g
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {METAL_MASS_PRESETS_G.map((g) => (
                  <button
                    key={g}
                    type="button"
                    data-testid={`sh-mass-${g}`}
                    onClick={() => handleSetMetalMass(g)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                      Math.abs(metalMassG - g) < 0.5
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {g} g
                  </button>
                ))}
              </div>
              <input
                id="sh-mass-slider"
                data-testid="sh-mass-slider"
                type="range"
                min={METAL_MASS_LIMITS_G.min}
                max={METAL_MASS_LIMITS_G.max}
                step={METAL_MASS_LIMITS_G.step}
                value={metalMassG}
                onChange={(e) => handleSetMetalMass(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Row B: Calorimeter Water (m_w, W) & Temperatures (θ₁, θ₂) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-slate-800">
            {/* Water mass m_w and water equivalent W */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sh-water-slider"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                  >
                    <Droplets className="w-4 h-4 text-sky-400" aria-hidden="true" />
                    Mass of Cold Water (m_w)
                  </label>
                  <span className="text-sm font-mono font-semibold text-sky-300 tabular-nums">
                    {waterMassG.toFixed(0)} g
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {WATER_MASS_PRESETS_G.map((g) => (
                    <button
                      key={g}
                      type="button"
                      data-testid={`sh-water-${g}`}
                      onClick={() => handleSetWaterMass(g)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                        Math.abs(waterMassG - g) < 0.5
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {g} g
                    </button>
                  ))}
                </div>
                <input
                  id="sh-water-slider"
                  data-testid="sh-water-slider"
                  type="range"
                  min={WATER_MASS_LIMITS_G.min}
                  max={WATER_MASS_LIMITS_G.max}
                  step={WATER_MASS_LIMITS_G.step}
                  value={waterMassG}
                  onChange={(e) => handleSetWaterMass(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sh-weq-slider"
                    className="text-xs sm:text-sm font-medium text-slate-300"
                  >
                    Calorimeter Water Equivalent (W)
                  </label>
                  <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                    {waterEquivalentG.toFixed(0)} g (m_w + W = {(waterMassG + waterEquivalentG).toFixed(0)} g)
                  </span>
                </div>
                <input
                  id="sh-weq-slider"
                  data-testid="sh-weq-slider"
                  type="range"
                  min={WATER_EQUIV_LIMITS_G.min}
                  max={WATER_EQUIV_LIMITS_G.max}
                  step={WATER_EQUIV_LIMITS_G.step}
                  value={waterEquivalentG}
                  onChange={(e) => handleSetWaterEquiv(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
              </div>
            </div>

            {/* Temperatures θ₁ and θ₂ */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sh-hot-slider"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                  >
                    <Flame className="w-4 h-4 text-orange-400" aria-hidden="true" />
                    Hot Metal Temperature in Heater (θ₂)
                  </label>
                  <span
                    data-testid="sh-live-hot-temp"
                    className="text-sm font-mono font-semibold text-orange-300 tabular-nums"
                  >
                    {hotMetalTempC.toFixed(0)}°C
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {HOT_TEMP_PRESETS_C.map((t) => (
                    <button
                      key={t}
                      type="button"
                      data-testid={`sh-hot-${t}`}
                      onClick={() => handleSetHotTemp(t)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                        Math.abs(hotMetalTempC - t) < 0.5
                          ? 'bg-orange-500/20 border-orange-400 text-orange-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {t}°C
                    </button>
                  ))}
                </div>
                <input
                  id="sh-hot-slider"
                  data-testid="sh-hot-slider"
                  type="range"
                  min={HOT_TEMP_LIMITS_C.min}
                  max={HOT_TEMP_LIMITS_C.max}
                  step={HOT_TEMP_LIMITS_C.step}
                  value={hotMetalTempC}
                  onChange={(e) => handleSetHotTemp(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sh-init-slider"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300"
                  >
                    <Thermometer className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                    Initial Water Temperature (θ₁)
                  </label>
                  <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                    {initialWaterTempC.toFixed(1)}°C
                  </span>
                </div>
                <input
                  id="sh-init-slider"
                  data-testid="sh-init-slider"
                  type="range"
                  min={INITIAL_TEMP_LIMITS_C.min}
                  max={INITIAL_TEMP_LIMITS_C.max}
                  step={INITIAL_TEMP_LIMITS_C.step}
                  value={initialWaterTempC}
                  onChange={(e) => handleSetInitialTemp(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Row C: Quick Transfer & Gentle Stirring Action Bar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                  <Waves className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Transfer Hot Metal &amp; Stir Calorimeter
                </span>
                <p className="text-xs text-slate-400">
                  Drop the heated solid quickly into the cold water and stir gently until the calorimeter thermometer reaches steady equilibrium θ.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span
                  data-testid="sh-transfer-status"
                  className={`font-semibold ${
                    state.isDropped && state.isStirred
                      ? 'text-emerald-300'
                      : state.isDropped
                      ? 'text-amber-300'
                      : 'text-sky-300'
                  }`}
                >
                  {state.isDropped && state.isStirred
                    ? 'Steady Equilibrium θ Reached'
                    : state.isDropped
                    ? 'Dropped — Stir Gently'
                    : 'Waiting in Steam Heater'}
                </span>
                <span
                  data-testid="sh-live-theta"
                  className="text-sm font-bold text-slate-100"
                >
                  θ = {state.liveCalorimeterTempC.toFixed(2)}°C
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="sh-drop-stir"
                  onClick={handleDropAndStir}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer whitespace-nowrap"
                >
                  <ArrowDownToLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Drop Hot Metal &amp; Stir</span>
                </button>
                <button
                  type="button"
                  data-testid="sh-reset-heater"
                  onClick={handleReturnToHeater}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium bg-slate-900 border border-slate-700 text-slate-300 hover:border-slate-500 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Return to Heater</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Stirring:</span>
                <button
                  type="button"
                  data-testid="sh-stir-on"
                  onClick={() => handleSetStirred(true)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    isStirred
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  Stirred Gently
                </button>
                <button
                  type="button"
                  data-testid="sh-stir-off"
                  onClick={() => handleSetStirred(false)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    !isStirred
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  Not Stirred
                </button>
              </div>
            </div>
          </div>

          {/* Hot Transfer Reminder Banner */}
          {hotMetalTempC >= 55 && (
            <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-3.5 py-2.5 text-xs text-orange-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Calorimetry Tip ({hotMetalTempC.toFixed(0)}°C):</strong> Transfer the hot solid quickly without splashing water out, close the wooden lid immediately, and stir gently so heat spreads uniformly before recording θ.
              </span>
            </div>
          )}

          {/* Validation Warning */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="sh-warning"
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}

          {/* Primary Add Reading Action */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              data-testid="sh-add-reading"
              onClick={handleAddReading}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 active:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SPECIFIC_HEAT_TEXTS.addReadingButton}</span>
            </button>
            <NoiseNotice
              toleranceText={`±${MIXTURE_TEMP_NOISE_C.toFixed(2)}°C calorimeter thermometer & quick-transfer scatter`}
            />
          </div>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {SPECIFIC_HEAT_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table
              className="w-full text-left border-collapse"
              data-testid="sh-data-table"
            >
              <thead>
                <tr className="bg-slate-900/90 border-b border-slate-800 text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Metal</th>
                  <th className="py-2.5 px-3">m_m (g)</th>
                  <th className="py-2.5 px-3">m_w (g)</th>
                  <th className="py-2.5 px-3">W (g)</th>
                  <th className="py-2.5 px-3">θ₁ (°C)</th>
                  <th className="py-2.5 px-3">θ₂ (°C)</th>
                  <th className="py-2.5 px-3">θ (°C)</th>
                  <th className="py-2.5 px-3">s (J/kg·K)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs sm:text-sm font-mono tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="py-8 px-4 text-center text-slate-400 font-sans"
                    >
                      No readings yet. Choose a metal mass m_m, click Drop Hot Metal &amp; Stir, and click Add Reading to record θ.
                    </td>
                  </tr>
                ) : (
                  readings.map((r, idx) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 px-3 text-slate-200 font-sans">
                        {CALORIMETER_METALS[r.metalId].name}
                      </td>
                      <td className="py-2.5 px-3 text-amber-300 font-semibold">
                        {r.metalMassG.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.waterMassG.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {r.waterEquivalentG.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.initialWaterTempC.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-orange-300">
                        {r.hotMetalTempC.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300 font-semibold">
                        {r.finalTempC.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-100">
                        {r.specificHeatJPerKgK.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading ${idx + 1}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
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

      {/* Section 4: Live Auto-Scaled Graph (θ vs m_m) */}
      <SpecificHeatGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={SPECIFIC_HEAT_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error (>= 3 distinct metal masses required) */}
      {needsDistinctNotice && (
        <div
          role="alert"
          data-testid="sh-distinct-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record at least {MIN_READINGS_FOR_SPECIFIC_HEAT} readings across {MIN_READINGS_FOR_SPECIFIC_HEAT} different metal masses (m_m) to plot the θ vs m_m curve and unlock the final specific heat result.
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctMassCount}
        minReadings={MIN_READINGS_FOR_SPECIFIC_HEAT}
        locked={!resultUnlocked}
        lockReason={`Record at least ${MIN_READINGS_FOR_SPECIFIC_HEAT} readings across ${MIN_READINGS_FOR_SPECIFIC_HEAT} distinct metal masses (current: ${summary.distinctMassCount}/${MIN_READINGS_FOR_SPECIFIC_HEAT}).`}
        requirementLabel="distinct metal masses"
        items={[
          {
            label: 'Experimental Specific Heat (s)',
            value:
              resultUnlocked && summary.meanSpecificHeatJPerKgK !== null
                ? formatSpecificHeatSI(summary.meanSpecificHeatJPerKgK)
                : '—',
            subValue:
              resultUnlocked && summary.meanSpecificHeatJPerKgK !== null
                ? `(${toCalPerGC(summary.meanSpecificHeatJPerKgK).toFixed(4)} cal/(g·°C))`
                : undefined,
            tone: 'amber',
            testId: 'sh-result-s',
          },
          {
            label:
              resultUnlocked && unlockedMat
                ? `Standard s₀ (${unlockedMat.name})`
                : 'Standard s₀',
            value:
              resultUnlocked && unlockedMat
                ? `${unlockedMat.standardSpecificHeatJPerKgK} J/(kg·K)`
                : '—',
            subValue:
              resultUnlocked && unlockedMat
                ? `(${toCalPerGC(unlockedMat.standardSpecificHeatJPerKgK).toFixed(4)} cal/(g·°C))`
                : undefined,
            tone: 'sky',
            testId: 'sh-result-standard',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && unlockedMat
                ? `(vs s₀ = ${unlockedMat.standardSpecificHeatJPerKgK} J/(kg·K): |s − s₀| / s₀ × 100)`
                : undefined,
            tone: 'emerald',
            testId: 'sh-result-error',
          },
        ]}
        discussion={
          resultUnlocked &&
          unlockedMat &&
          summary.meanSpecificHeatJPerKgK !== null &&
          summary.percentError !== null
            ? `From ${readings.length} calorimetry trials on ${unlockedMat.name} across ${summary.distinctMassCount} different metal masses, the mean experimental specific heat is s = ${formatSpecificHeatSI(summary.meanSpecificHeatJPerKgK)}, agreeing with the standard value of ${unlockedMat.standardSpecificHeatJPerKgK} J/(kg·K) within ${summary.percentError.toFixed(2)}% error.`
            : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SPECIFIC_HEAT_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions (answers hidden until clicked) */}
      <GenericVivaSection
        heading={SPECIFIC_HEAT_TEXTS.vivaHeading}
        questions={SPECIFIC_HEAT_VIVA}
      />
    </ExperimentShell>
  );
};
