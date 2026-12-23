import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Flame,
  Gauge,
  Plus,
  RotateCcw,
  Ruler,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  LINEAR_EXPANSION_REPORT,
  LINEAR_EXPANSION_TEXTS,
  LINEAR_EXPANSION_VIVA,
} from '../data/experimentsContent';
import {
  DELTA_T_LIMITS_C,
  DELTA_T_PRESETS_C,
  ExpansionInstrumentMode,
  LinearExpansionReading,
  EXPANSION_NOISE_MM,
  METAL_MATERIALS,
  METAL_MATERIAL_LIST,
  MIN_READINGS_FOR_EXPANSION,
  MetalMaterialId,
  ROD_LENGTH_LIMITS_CM,
  ROD_LENGTH_PRESETS_CM,
  SCREW_LIMITS_MM,
  clamp,
  computeLinearExpansionSummary,
  createLinearExpansionReading,
  evaluateLinearExpansionState,
  formatAlphaPerC,
  formatExpansionMm,
  isLinearExpansionResultUnlocked,
  roundTo,
  validateLinearExpansionReading,
} from '../utils/linearExpansion';
import { ExperimentShell } from '../components/ExperimentShell';
import { LinearExpansionSvg } from '../components/LinearExpansionSvg';
import { LinearExpansionGraphSection } from '../components/LinearExpansionGraphSection';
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

interface LinearExpansionPageProps {
  onBackHome: () => void;
}

const SLUG = 'coefficient-of-linear-expansion';

export const LinearExpansionPage: React.FC<LinearExpansionPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        materialId: 'copper' as MetalMaterialId,
        rodLengthCm: ROD_LENGTH_LIMITS_CM.default as number,
        deltaTC: DELTA_T_LIMITS_C.default as number,
        instrumentMode: 'micrometer' as ExpansionInstrumentMode,
        isSteadyTemp: true,
        screwReadingMm: 1.5,
      }),
    []
  );

  const [materialId, setMaterialId] = useState<MetalMaterialId>(
    initialSettings.materialId
  );
  const [rodLengthCm, setRodLengthCm] = useState<number>(
    initialSettings.rodLengthCm
  );
  const [deltaTC, setDeltaTC] = useState<number>(initialSettings.deltaTC);
  const [instrumentMode, setInstrumentMode] =
    useState<ExpansionInstrumentMode>(initialSettings.instrumentMode);
  const [isSteadyTemp, setIsSteadyTemp] = useState<boolean>(
    initialSettings.isSteadyTemp
  );
  const [screwReadingMm, setScrewReadingMm] = useState<number>(
    initialSettings.screwReadingMm
  );

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<LinearExpansionReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    materialId,
    rodLengthCm,
    deltaTC,
    instrumentMode,
    isSteadyTemp,
    screwReadingMm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const state = useMemo(
    () =>
      evaluateLinearExpansionState(
        materialId,
        rodLengthCm,
        deltaTC,
        instrumentMode,
        isSteadyTemp,
        screwReadingMm
      ),
    [materialId, rodLengthCm, deltaTC, instrumentMode, isSteadyTemp, screwReadingMm]
  );

  const summary = useMemo(
    () => computeLinearExpansionSummary(readings),
    [readings]
  );

  const resultUnlocked = isLinearExpansionResultUnlocked(
    readings.length,
    summary
  );

  const activeMaterial = METAL_MATERIALS[materialId];

  const handleSelectMaterial = (nextMat: MetalMaterialId) => {
    setMaterialId(nextMat);
    setScrewReadingMm(SCREW_LIMITS_MM.max);
    setWarningMsg(null);
  };

  const handleSetRodLength = (nextLen: number) => {
    setRodLengthCm(
      roundTo(
        clamp(nextLen, ROD_LENGTH_LIMITS_CM.min, ROD_LENGTH_LIMITS_CM.max),
        0
      )
    );
    setScrewReadingMm(SCREW_LIMITS_MM.max);
    setWarningMsg(null);
  };

  const handleSetDeltaT = (nextDt: number) => {
    setDeltaTC(
      roundTo(clamp(nextDt, DELTA_T_LIMITS_C.min, DELTA_T_LIMITS_C.max), 0)
    );
    // Back off screw slightly whenever temperature changes (good lab practice)
    setScrewReadingMm(SCREW_LIMITS_MM.max);
    setWarningMsg(null);
  };

  const handleSelectInstrument = (mode: ExpansionInstrumentMode) => {
    setInstrumentMode(mode);
    setWarningMsg(null);
  };

  const handleSetSteady = (steady: boolean) => {
    setIsSteadyTemp(steady);
    setWarningMsg(null);
  };

  const handleSetScrew = (nextMm: number) => {
    setScrewReadingMm(
      roundTo(clamp(nextMm, SCREW_LIMITS_MM.min, SCREW_LIMITS_MM.max), 2)
    );
    setWarningMsg(null);
  };

  const handleNudgeScrew = (deltaMm: number) => {
    handleSetScrew(screwReadingMm + deltaMm);
  };

  const handleFindContact = () => {
    setScrewReadingMm(
      roundTo(
        clamp(state.trueExpansionMm, SCREW_LIMITS_MM.min, SCREW_LIMITS_MM.max),
        2
      )
    );
    setWarningMsg(null);
  };

  const handleBackOffScrew = () => {
    setScrewReadingMm(SCREW_LIMITS_MM.max);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateLinearExpansionReading(state, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }

    const seq = nextSeqRef.current++;
    const nextReading = createLinearExpansionReading(state, seq);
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

  // Step-by-step calculations strictly from actual readings (zero answer leakage before unlock)
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const first = readings[0];
    const matName = METAL_MATERIALS[first.materialId].name;
    const l0M = first.rodLengthCm / 100;
    const l0Mm = first.rodLengthCm * 10;

    const steps: CalculationStep[] = readings.map((r, idx) => ({
      title: `Reading #${idx + 1} — ${matName} (L₀ = ${r.rodLengthCm.toFixed(0)} cm, ΔT = ${r.deltaTC.toFixed(1)}°C)`,
      expression: `α_${idx + 1} = ΔL / (L₀ · ΔT) = ${r.measuredExpansionMm.toFixed(3)} mm / (${(r.rodLengthCm * 10).toFixed(0)} mm × ${r.deltaTC.toFixed(1)}°C)`,
      result: `ΔL_${idx + 1} = ${formatExpansionMm(r.measuredExpansionMm)}  ⇒  α_${idx + 1} = ${formatAlphaPerC(r.singleAlphaPerC)}`,
    }));

    if (
      !resultUnlocked ||
      summary.slopeMmPerC === null ||
      summary.alphaFromSlopePerC === null
    ) {
      return steps;
    }

    const slopeMPerC = summary.slopeMmPerC / 1000;
    const stdAlpha =
      summary.standardAlphaPerC ??
      METAL_MATERIALS[first.materialId].standardAlphaPerC;

    steps.push(
      {
        title: `Best-Fit Slope of ΔL vs ΔT Graph (${readings.length} readings across ${summary.distinctDeltaTCount} ΔT steps)`,
        expression: `m = d(ΔL) / d(ΔT) = ${summary.slopeMmPerC.toFixed(5)} mm/°C = ${(slopeMPerC * 1e6).toFixed(2)} × 10⁻⁶ m/°C`,
        result: `Slope m = ${summary.slopeMmPerC.toFixed(5)} mm/°C  (R² = ${(summary.rSquared ?? 1).toFixed(4)})`,
      },
      {
        title: 'Coefficient of Linear Expansion (α) from Graph Slope',
        expression: `α = m / L₀ = (${summary.slopeMmPerC.toFixed(5)} mm/°C) / (${l0Mm.toFixed(0)} mm)  [L₀ = ${l0M.toFixed(2)} m]`,
        result: `α = ${formatAlphaPerC(summary.alphaFromSlopePerC)}`,
      },
      {
        title: `Percentage Error (Standard ${matName}: α₀ = ${(stdAlpha * 1e6).toFixed(1)} × 10⁻⁶ /°C)`,
        expression: `% Error = |${(summary.alphaFromSlopePerC * 1e6).toFixed(2)} − ${(stdAlpha * 1e6).toFixed(1)}| / ${(stdAlpha * 1e6).toFixed(1)} × 100`,
        result: `${(summary.percentError ?? 0).toFixed(2)}%`,
      }
    );

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.alphaFromSlopePerC === null || summary.materialId === null) {
      return [];
    }
    const mat = METAL_MATERIALS[summary.materialId];
    return [
      `Metal Rod: ${mat.name} (${mat.symbol}), Original Length L₀ = ${summary.rodLengthCm?.toFixed(0)} cm`,
      `Graph Slope m = ${summary.slopeMmPerC?.toFixed(5)} mm/°C  ⇒  Experimental α = ${formatAlphaPerC(summary.alphaFromSlopePerC)}`,
      `Standard α₀ (${mat.name}) = ${formatAlphaPerC(mat.standardAlphaPerC)}  |  Percentage Error = ${(summary.percentError ?? 0).toFixed(2)}%`,
    ];
  }, [resultUnlocked, summary]);

  // Series for PDF Lab Report Graph (white paper print version)
  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    if (readings.length > 0) {
      series.push({
        name: 'Measured Points (ΔT, ΔL)',
        kind: 'scatter',
        color: '#0f172a',
        points: readings.map((r) => ({
          x: r.deltaTC,
          y: r.measuredExpansionMm,
        })),
      });
    }

    if (
      resultUnlocked &&
      summary.slopeMmPerC !== null &&
      summary.interceptMm !== null
    ) {
      const maxX = Math.max(75, ...readings.map((r) => r.deltaTC));
      series.push({
        name: `Best-Fit Line (m = ${summary.slopeMmPerC.toFixed(5)} mm/°C)`,
        kind: 'line',
        color: '#b45309',
        points: [
          { x: 0, y: roundTo(Math.max(0, summary.interceptMm), 3) },
          {
            x: maxX,
            y: roundTo(summary.slopeMmPerC * maxX + summary.interceptMm, 3),
          },
        ],
      });
    }

    return series;
  }, [readings, summary, resultUnlocked]);

  const needsDistinctNotice =
    readings.length >= MIN_READINGS_FOR_EXPANSION && !resultUnlocked;

  const unlockedMat = summary.materialId
    ? METAL_MATERIALS[summary.materialId]
    : null;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={LINEAR_EXPANSION_TEXTS.title}
      subtitle={LINEAR_EXPANSION_TEXTS.subtitle}
      printButtonLabel={LINEAR_EXPANSION_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="α = ΔL / (L₀·ΔT)  ·  Slope m = d(ΔL)/d(ΔT)  ·  α = m / L₀"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="le-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{LINEAR_EXPANSION_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={LINEAR_EXPANSION_TEXTS.title}
          subtitle={LINEAR_EXPANSION_TEXTS.subtitle}
          tableHeading={LINEAR_EXPANSION_TEXTS.tableHeading}
          content={LINEAR_EXPANSION_REPORT}
          columns={[
            '#',
            'Metal',
            'Instrument',
            'L₀ (cm)',
            'T₁ (°C)',
            'T₂ (°C)',
            'ΔT (°C)',
            'ΔL (mm)',
            'α (×10⁻⁶ /°C)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            METAL_MATERIALS[r.materialId].name,
            r.instrumentMode === 'micrometer' ? 'Micrometer' : 'Spherometer',
            r.rodLengthCm.toFixed(0),
            r.initialTempC.toFixed(1),
            r.finalTempC.toFixed(1),
            r.deltaTC.toFixed(1),
            r.measuredExpansionMm.toFixed(3),
            (r.singleAlphaPerC * 1e6).toFixed(2),
          ])}
          graph={{
            title: 'Linear Expansion Graph: ΔL (mm) vs ΔT (°C)',
            xLabel: 'Temperature Rise ΔT (°C)',
            yLabel: 'Linear Expansion ΔL (mm)',
            emptyNote:
              'Record at least 3 steady (ΔT, ΔL) readings to plot the linear expansion line and determine α from the slope.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Experimental α (from Slope)',
              value:
                resultUnlocked && summary.alphaFromSlopePerC !== null
                  ? formatAlphaPerC(summary.alphaFromSlopePerC)
                  : '—',
            },
            {
              label: unlockedMat ? `Standard α₀ (${unlockedMat.name})` : 'Standard α₀',
              value:
                resultUnlocked && unlockedMat
                  ? formatAlphaPerC(unlockedMat.standardAlphaPerC)
                  : '—',
            },
            {
              label: 'Graph Slope (dΔL / dΔT)',
              value:
                resultUnlocked && summary.slopeMmPerC !== null
                  ? `${summary.slopeMmPerC.toFixed(5)} mm/°C`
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
              <span className="text-orange-300">ΔT {deltaTC.toFixed(0)}°C</span>
              <span
                className={
                  state.isInContact ? 'text-emerald-300' : 'text-amber-300'
                }
              >
                {screwReadingMm.toFixed(2)}mm
              </span>
            </div>
            <input
              type="range"
              aria-label="Micrometer or spherometer screw reading in millimetres"
              min={SCREW_LIMITS_MM.min}
              max={SCREW_LIMITS_MM.max}
              step={SCREW_LIMITS_MM.leastCount}
              value={screwReadingMm}
              onChange={(e) => handleSetScrew(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFindContact}
              data-testid="le-mobile-contact"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 active:bg-emerald-500/30 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Find Contact</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="le-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{LINEAR_EXPANSION_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {LINEAR_EXPANSION_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              Rod: <strong className="text-amber-300">{activeMaterial.name}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              L₀: <strong className="text-sky-300">{rodLengthCm.toFixed(0)} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              ΔT:{' '}
              <strong className="text-orange-300">
                {deltaTC.toFixed(0)}°C ({state.finalTempC.toFixed(0)}°C)
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <LinearExpansionSvg state={state} />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row A: Metal Material & Measuring Instrument */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-800">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Ruler className="w-4 h-4 text-amber-400" aria-hidden="true" />
                Metal Rod Material
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-2">
                {METAL_MATERIAL_LIST.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    data-testid={`le-mat-${mat.id}`}
                    onClick={() => handleSelectMaterial(mat.id)}
                    className={`min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      materialId === mat.id
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {mat.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                Keep the same metal rod and initial length L₀ while collecting points for one ΔL vs ΔT graph.
              </p>
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Gauge className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Expansion Measuring Instrument (LC = 0.01 mm)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="le-mode-micrometer"
                  onClick={() => handleSelectInstrument('micrometer')}
                  className={`min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    instrumentMode === 'micrometer'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Micrometer Screw
                </button>
                <button
                  type="button"
                  data-testid="le-mode-spherometer"
                  onClick={() => handleSelectInstrument('spherometer')}
                  className={`min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    instrumentMode === 'spherometer'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Spherometer
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Both heads measure tiny rod elongation ΔL to 0.01 mm using the electrical contact lamp.
              </p>
            </div>
          </div>

          {/* Row B: Initial Rod Length L0 & Steam Jacket Temperature Rise ΔT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-4 border-b border-slate-800">
            {/* Rod Length L0 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="le-len-slider"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                >
                  <Ruler className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  Original Rod Length (L₀)
                </label>
                <span className="text-sm font-mono font-semibold text-sky-300 tabular-nums">
                  {rodLengthCm.toFixed(0)} cm ({state.rodLengthMm.toFixed(0)} mm)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ROD_LENGTH_PRESETS_CM.map((len) => (
                  <button
                    key={len}
                    type="button"
                    data-testid={`le-len-${len}`}
                    onClick={() => handleSetRodLength(len)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                      Math.abs(rodLengthCm - len) < 0.5
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {len} cm
                  </button>
                ))}
              </div>
              <input
                id="le-len-slider"
                data-testid="le-len-slider"
                type="range"
                min={ROD_LENGTH_LIMITS_CM.min}
                max={ROD_LENGTH_LIMITS_CM.max}
                step={ROD_LENGTH_LIMITS_CM.step}
                value={rodLengthCm}
                onChange={(e) => handleSetRodLength(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>40 cm</span>
                <span>70 cm</span>
                <span>100 cm</span>
              </div>
            </div>

            {/* Temperature Rise ΔT + Thermal State */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="le-dt-slider"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
                >
                  <Flame className="w-4 h-4 text-orange-400" aria-hidden="true" />
                  Temperature Rise (ΔT)
                </label>
                <span
                  data-testid="le-live-temp"
                  className="text-sm font-mono font-semibold text-orange-300 tabular-nums"
                >
                  ΔT = {deltaTC.toFixed(0)}°C (T₂ = {state.finalTempC.toFixed(0)}°C)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DELTA_T_PRESETS_C.map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    data-testid={`le-dt-${dt}`}
                    onClick={() => handleSetDeltaT(dt)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                      Math.abs(deltaTC - dt) < 0.5
                        ? 'bg-orange-500/20 border-orange-400 text-orange-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    +{dt}°C
                  </button>
                ))}
              </div>
              <input
                id="le-dt-slider"
                data-testid="le-dt-slider"
                type="range"
                min={DELTA_T_LIMITS_C.min}
                max={DELTA_T_LIMITS_C.max}
                step={DELTA_T_LIMITS_C.step}
                value={deltaTC}
                onChange={(e) => handleSetDeltaT(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              {/* Thermal Equilibrium State Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <Thermometer className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                  Jacket Thermal State:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="le-steady-on"
                    onClick={() => handleSetSteady(true)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSteadyTemp
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    Steady Temp
                  </button>
                  <button
                    type="button"
                    data-testid="le-steady-off"
                    onClick={() => handleSetSteady(false)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      !isSteadyTemp
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    Still Heating
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Row C: Micrometer / Spherometer Screw Alignment */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="le-screw-slider"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
              >
                <Crosshair className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                {instrumentMode === 'micrometer'
                  ? 'Micrometer Screw Reading (ΔL)'
                  : 'Spherometer Screw Reading (ΔL)'}
              </label>
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span
                  data-testid="le-contact-status"
                  className={`font-semibold ${
                    state.contactStatus === 'contact'
                      ? 'text-emerald-300'
                      : state.contactStatus === 'overtight'
                      ? 'text-red-300'
                      : 'text-amber-300'
                  }`}
                >
                  {state.contactStatus === 'contact'
                    ? 'Contact Lamp ON (Ready)'
                    : state.contactStatus === 'overtight'
                    ? 'Over-Tightened — Back Off'
                    : 'Gap Open — Turn Screw In'}
                </span>
                <span
                  data-testid="le-live-screw"
                  className="text-sm font-bold text-slate-100"
                >
                  {screwReadingMm.toFixed(2)} mm
                </span>
              </div>
            </div>

            <input
              id="le-screw-slider"
              data-testid="le-screw-slider"
              type="range"
              min={SCREW_LIMITS_MM.min}
              max={SCREW_LIMITS_MM.max}
              step={SCREW_LIMITS_MM.leastCount}
              value={screwReadingMm}
              onChange={(e) => handleSetScrew(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[-0.05, -0.01, 0.01, 0.05].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => handleNudgeScrew(step)}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-900 border border-slate-700 text-slate-200 hover:border-slate-500 cursor-pointer whitespace-nowrap"
                  >
                    {step > 0 ? `+${step.toFixed(2)}` : step.toFixed(2)} mm
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="le-find-contact"
                  onClick={handleFindContact}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Find Contact</span>
                </button>
                <button
                  type="button"
                  data-testid="le-back-off"
                  onClick={handleBackOffScrew}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium bg-slate-900 border border-slate-700 text-slate-300 hover:border-slate-500 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Back Off Screw</span>
                </button>
              </div>
            </div>
          </div>

          {/* Hot Rod Safety Banner when T2 >= 50°C */}
          {state.finalTempC >= 50 && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Hot Rod Warning ({state.finalTempC.toFixed(0)}°C):</strong> Do not touch the heated metal rod or steam jacket with bare hands. Wait for a completely steady thermometer reading before aligning the screw.
              </span>
            </div>
          )}

          {/* Validation Warning */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="le-warning"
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
              data-testid="le-add-reading"
              onClick={handleAddReading}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 active:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{LINEAR_EXPANSION_TEXTS.addReadingButton}</span>
            </button>
            <NoiseNotice
              toleranceText={`±${EXPANSION_NOISE_MM.toFixed(3)} mm micrometer / spherometer least-count & thermometer scatter`}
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
                {LINEAR_EXPANSION_TEXTS.tableHeading}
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
              data-testid="le-data-table"
            >
              <thead>
                <tr className="bg-slate-900/90 border-b border-slate-800 text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Metal</th>
                  <th className="py-2.5 px-3">Instrument</th>
                  <th className="py-2.5 px-3">L₀ (cm)</th>
                  <th className="py-2.5 px-3">T₁ (°C)</th>
                  <th className="py-2.5 px-3">T₂ (°C)</th>
                  <th className="py-2.5 px-3">ΔT (°C)</th>
                  <th className="py-2.5 px-3">ΔL (mm)</th>
                  <th className="py-2.5 px-3">α (×10⁻⁶ /°C)</th>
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
                      No readings yet. Heat the jacket to a steady temperature, align the screw to contact, and click Add Reading.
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
                        {METAL_MATERIALS[r.materialId].name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 font-sans">
                        {r.instrumentMode === 'micrometer'
                          ? 'Micrometer'
                          : 'Spherometer'}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.rodLengthCm.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {r.initialTempC.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-orange-300">
                        {r.finalTempC.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-amber-300 font-semibold">
                        {r.deltaTC.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300 font-semibold">
                        {r.measuredExpansionMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {(r.singleAlphaPerC * 1e6).toFixed(2)}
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

      {/* Section 4: Live Auto-Scaled Graph (ΔL vs ΔT) */}
      <LinearExpansionGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={LINEAR_EXPANSION_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error (>= 3 distinct ΔT readings required) */}
      {needsDistinctNotice && (
        <div
          role="alert"
          data-testid="le-distinct-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record at least {MIN_READINGS_FOR_EXPANSION} readings at different steady temperature rises (ΔT) so the ΔL vs ΔT slope can be fitted accurately.
        </div>
      )}
      <ResultSection
        readingsCount={
          resultUnlocked
            ? readings.length
            : Math.min(readings.length, MIN_READINGS_FOR_EXPANSION - 1)
        }
        minReadings={MIN_READINGS_FOR_EXPANSION}
        items={[
          {
            label: 'Experimental α (from Slope)',
            value:
              resultUnlocked && summary.alphaFromSlopePerC !== null
                ? formatAlphaPerC(summary.alphaFromSlopePerC)
                : '—',
            subValue:
              resultUnlocked && summary.slopeMmPerC !== null
                ? `(Slope m = ${summary.slopeMmPerC.toFixed(5)} mm/°C)`
                : undefined,
            tone: 'amber',
            testId: 'le-result-alpha',
          },
          {
            label:
              resultUnlocked && unlockedMat
                ? `Standard α₀ (${unlockedMat.name})`
                : 'Standard α₀',
            value:
              resultUnlocked && unlockedMat
                ? formatAlphaPerC(unlockedMat.standardAlphaPerC)
                : '—',
            subValue:
              resultUnlocked && summary.rodLengthCm !== null
                ? `(L₀ = ${summary.rodLengthCm.toFixed(0)} cm)`
                : undefined,
            tone: 'sky',
            testId: 'le-result-standard',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.meanAlphaPerC !== null
                ? `(Row mean: ${formatAlphaPerC(summary.meanAlphaPerC)})`
                : undefined,
            tone: 'emerald',
            testId: 'le-result-error',
          },
        ]}
        discussion={
          resultUnlocked &&
          unlockedMat &&
          summary.alphaFromSlopePerC !== null &&
          summary.percentError !== null
            ? `From ${readings.length} steady readings on the ${unlockedMat.name} rod (L₀ = ${summary.rodLengthCm?.toFixed(0)} cm), the best-fit slope of ΔL versus ΔT yields α = ${formatAlphaPerC(summary.alphaFromSlopePerC)}, matching the standard value of ${formatAlphaPerC(unlockedMat.standardAlphaPerC)} with ${summary.percentError.toFixed(2)}% error.`
            : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={LINEAR_EXPANSION_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions (answers hidden until clicked) */}
      <GenericVivaSection
        heading={LINEAR_EXPANSION_TEXTS.vivaHeading}
        questions={LINEAR_EXPANSION_VIVA}
      />
    </ExperimentShell>
  );
};
