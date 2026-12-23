import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import {
  BENDING_REPORT,
  BENDING_TEXTS,
  BENDING_VIVA,
} from '../data/experimentsContent';
import {
  BEAM_DIMENSION_LIMITS,
  BEAM_MATERIALS,
  BeamConfig,
  BeamMaterialId,
  BendingLoadCycle,
  BendingReading,
  GRAVITY_MS2,
  INSTRUMENT_SPECS,
  MeasuringInstrumentType,
  calculateDepressionMm,
  calculateMomentOfInertiaM4,
  clamp,
  computeBendingSummary,
  createBendingReading,
  evaluateElasticLimit,
  formatInertiaM4,
  formatSciPa,
  isSameBeamConfig,
  roundTo,
  validateBendingReading,
} from '../utils/youngsModulusBending';
import { ExperimentShell } from '../components/ExperimentShell';
import { BendingBeamSvg } from '../components/BendingBeamSvg';
import { BendingGraphSection } from '../components/BendingGraphSection';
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

interface YoungsModulusBendingPageProps {
  onBackHome: () => void;
}

const SLUG = 'youngs-modulus-bending';

export const YoungsModulusBendingPage: React.FC<YoungsModulusBendingPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        material: 'steel' as BeamMaterialId,
        instrument: 'microscope' as MeasuringInstrumentType,
        lengthCm: BEAM_DIMENSION_LIMITS.lengthCm.default,
        breadthCm: BEAM_DIMENSION_LIMITS.breadthCm.default,
        thicknessCm: BEAM_MATERIALS.steel.defaultThicknessCm,
        loadKg: 1.0,
        loadCycle: 'loading' as BendingLoadCycle,
      }),
    []
  );

  const [material, setMaterial] = useState<BeamMaterialId>(initialSettings.material);
  const [instrument, setInstrument] = useState<MeasuringInstrumentType>(
    initialSettings.instrument
  );
  const [lengthCm, setLengthCm] = useState<number>(initialSettings.lengthCm);
  const [breadthCm, setBreadthCm] = useState<number>(initialSettings.breadthCm);
  const [thicknessCm, setThicknessCm] = useState<number>(initialSettings.thicknessCm);
  const [loadKg, setLoadKg] = useState<number>(initialSettings.loadKg);
  const [loadCycle, setLoadCycle] = useState<BendingLoadCycle>(initialSettings.loadCycle);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<BendingReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    material,
    instrument,
    lengthCm,
    breadthCm,
    thicknessCm,
    loadKg,
    loadCycle,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const materialSpec = BEAM_MATERIALS[material];
  const instrumentSpec = INSTRUMENT_SPECS[instrument];

  const config = useMemo<BeamConfig>(
    () => ({
      material,
      lengthCm,
      breadthCm,
      thicknessCm,
    }),
    [material, lengthCm, breadthCm, thicknessCm]
  );

  const weightN = loadKg * GRAVITY_MS2;
  const liveMomentOfInertiaM4 = useMemo(
    () => calculateMomentOfInertiaM4(breadthCm, thicknessCm),
    [breadthCm, thicknessCm]
  );

  const liveDepressionMm = useMemo(
    () =>
      calculateDepressionMm(
        loadKg,
        lengthCm,
        breadthCm,
        thicknessCm,
        materialSpec.trueYPa
      ),
    [loadKg, lengthCm, breadthCm, thicknessCm, materialSpec.trueYPa]
  );

  const elasticStatus = useMemo(
    () => evaluateElasticLimit(loadKg, config),
    [loadKg, config]
  );

  const summary = useMemo(
    () => computeBendingSummary(readings, config),
    [readings, config]
  );

  const hasBeamMismatch =
    readings.length > 0 && !isSameBeamConfig(readings[0], config);

  const hasEnoughDistinctLoads =
    summary.distinctLoadCount >= MIN_READINGS_FOR_RESULT;
  const resultUnlocked =
    hasEnoughReadings(readings.length) && hasEnoughDistinctLoads;

  const activeTableMaterial =
    readings.length > 0 ? BEAM_MATERIALS[readings[0].material] : materialSpec;
  const activeTableConfig: BeamConfig =
    readings.length > 0
      ? {
          material: readings[0].material,
          lengthCm: readings[0].lengthCm,
          breadthCm: readings[0].breadthCm,
          thicknessCm: readings[0].thicknessCm,
        }
      : config;

  const handleSelectMaterial = (nextMat: BeamMaterialId) => {
    const spec = BEAM_MATERIALS[nextMat];
    setMaterial(nextMat);
    setThicknessCm(spec.defaultThicknessCm);
    setLoadKg((prev) => clamp(roundTo(prev, 2), 0, spec.maxLoadKg));
    setWarningMsg(null);
  };

  const handleLoadStep = (delta: number) => {
    setWarningMsg(null);
    setLoadKg((prev) =>
      clamp(roundTo(prev + delta, 2), 0, materialSpec.maxLoadKg)
    );
  };

  const handleAddReading = () => {
    const check = validateBendingReading(loadKg, loadCycle, config, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `ymb-${Date.now()}-${seq}`;
    const nextReading = createBendingReading(
      id,
      readings.length + 1,
      loadKg,
      config,
      instrument,
      loadCycle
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
    const lM = activeTableConfig.lengthCm / 100;
    const bM = activeTableConfig.breadthCm / 100;
    const dM = activeTableConfig.thicknessCm / 100;
    const steps: CalculationStep[] = [
      {
        title: `Beam Geometry (${activeTableMaterial.name})`,
        expression: `I = b·d³ / 12 = (${bM.toFixed(4)} × (${dM.toFixed(5)})³) / 12`,
        result: `I = ${formatInertiaM4(summary.momentOfInertiaM4)}`,
      },
    ];

    if (summary.hasUnloadingReadings) {
      summary.pairedRows.forEach((row, idx) => {
        const deltaM = row.meanDepressionMm / 1000;
        const pairText =
          row.loadingMm !== null && row.unloadingMm !== null
            ? `δ_mean = (${row.loadingMm.toFixed(3)} + ${row.unloadingMm.toFixed(3)}) / 2 = ${row.meanDepressionMm.toFixed(3)} mm`
            : `δ = ${row.meanDepressionMm.toFixed(3)} mm`;
        steps.push({
          title: `Load #${idx + 1} (M = ${row.loadKg.toFixed(2)} kg, W = ${row.weightN.toFixed(2)} N)`,
          expression: `${pairText} → Y = (${row.weightN.toFixed(2)} × ${lM.toFixed(2)}³) / (48 × ${summary.momentOfInertiaM4.toExponential(3)} × ${deltaM.toExponential(3)})`,
          result: `Y = ${formatSciPa(row.calculatedYPa)}`,
        });
      });
    } else {
      readings.forEach((r) => {
        const deltaM = r.depressionMm / 1000;
        steps.push({
          title: `Reading #${r.index} (M = ${r.loadKg.toFixed(2)} kg, W = ${r.weightN.toFixed(2)} N)`,
          expression: `Y = (${r.weightN.toFixed(2)} × ${lM.toFixed(2)}³) / (48 × ${summary.momentOfInertiaM4.toExponential(3)} × ${deltaM.toExponential(3)})`,
          result: `Y = ${formatSciPa(r.calculatedYPa)}`,
        });
      });
    }

    if (
      resultUnlocked &&
      summary.slopeMmPerN !== null &&
      summary.slopeMPerN !== null &&
      summary.slopeYPa !== null
    ) {
      steps.push({
        title: 'Graph Slope Method (δ vs W)',
        expression: `Slope m = dδ/dW = ${summary.slopeMmPerN.toFixed(4)} mm/N = ${summary.slopeMPerN.toExponential(3)} m/N → Y = ${lM.toFixed(2)}³ / (48 × ${summary.momentOfInertiaM4.toExponential(3)} × ${summary.slopeMPerN.toExponential(3)})`,
        result: `Y (slope) = ${formatSciPa(summary.slopeYPa)}`,
      });
    }

    return steps;
  }, [readings, summary, activeTableConfig, activeTableMaterial, resultUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.slopeYPa === null || summary.percentError === null) {
      return [];
    }
    const lines = [
      `Slope dδ/dW = ${summary.slopeMmPerN?.toFixed(4)} mm/N  |  Y (from slope) = ${formatSciPa(summary.slopeYPa)}`,
      `Standard Y₀ (${activeTableMaterial.name}) = ${formatSciPa(activeTableMaterial.trueYPa)}  |  Percentage Error = ${summary.percentError.toFixed(2)}%`,
    ];
    if (summary.averageYPa !== null) {
      lines.push(`Mean Y (from individual rows) = ${formatSciPa(summary.averageYPa)}`);
    }
    return lines;
  }, [resultUnlocked, summary, activeTableMaterial]);

  // Build print-report graph series strictly from student readings
  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    const loadingPts = readings
      .filter((r) => r.cycle === 'loading')
      .map((r) => ({ x: r.weightN, y: r.depressionMm }));
    if (loadingPts.length > 0) {
      series.push({
        name: 'Loading ↑',
        kind: 'scatter',
        color: '#0f172a',
        points: loadingPts,
      });
    }

    const unloadingPts = readings
      .filter((r) => r.cycle === 'unloading')
      .map((r) => ({ x: r.weightN, y: r.depressionMm }));
    if (unloadingPts.length > 0) {
      series.push({
        name: 'Unloading ↓',
        kind: 'scatter',
        color: '#0369a1',
        points: unloadingPts,
      });
    }

    if (
      resultUnlocked &&
      summary.slopeMmPerN !== null &&
      summary.interceptMm !== null &&
      readings.length > 0
    ) {
      const maxW = Math.max(...readings.map((r) => r.weightN));
      series.push({
        name: `Best-Fit (slope ${summary.slopeMmPerN.toFixed(4)} mm/N)`,
        kind: 'line',
        color: '#b45309',
        points: [
          { x: 0, y: Math.max(0, summary.interceptMm) },
          { x: maxW, y: Math.max(0, summary.interceptMm + summary.slopeMmPerN * maxW) },
        ],
      });
    }

    return series;
  }, [readings, resultUnlocked, summary.slopeMmPerN, summary.interceptMm]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={BENDING_TEXTS.title}
      subtitle={BENDING_TEXTS.subtitle}
      printButtonLabel={BENDING_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="δ = W·L³ / (48·Y·I)  ·  I = b·d³ / 12  ·  Y = L³ / (48·I·slope)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="bending-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{BENDING_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={BENDING_TEXTS.title}
          subtitle={BENDING_TEXTS.subtitle}
          tableHeading={BENDING_TEXTS.tableHeading}
          content={BENDING_REPORT}
          columns={['#', 'Cycle', 'M (kg)', 'W (N)', 'Scale (mm)', 'δ (mm)', 'Y (Pa)']}
          rows={readings.map((r) => [
            r.index,
            r.cycle === 'unloading' ? 'Unloading ↓' : 'Loading ↑',
            r.loadKg.toFixed(2),
            r.weightN.toFixed(2),
            r.scaleReadingMm.toFixed(3),
            r.depressionMm.toFixed(3),
            formatSciPa(r.calculatedYPa),
          ])}
          graph={{
            title: `Central Depression δ (mm) vs Load W (N) — ${activeTableMaterial.name} Beam`,
            xLabel: 'Central Load W (N)',
            yLabel: 'Depression δ (mm)',
            emptyNote: 'Add readings at different loads to display the δ vs W graph here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Beam Material',
              value: `${activeTableMaterial.name} (L=${activeTableConfig.lengthCm} cm, b=${activeTableConfig.breadthCm.toFixed(1)} cm, d=${activeTableConfig.thicknessCm.toFixed(2)} cm)`,
            },
            {
              label: 'Slope (dδ/dW)',
              value:
                resultUnlocked && summary.slopeMmPerN !== null
                  ? `${summary.slopeMmPerN.toFixed(4)} mm/N`
                  : '—',
            },
            {
              label: "Young's Modulus Y",
              value:
                resultUnlocked && summary.slopeYPa !== null
                  ? formatSciPa(summary.slopeYPa)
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
              <span className="text-amber-400">M:{loadKg.toFixed(2)}kg</span>
              <span className="text-sky-300">δ:{liveDepressionMm.toFixed(2)}mm</span>
            </div>
            <input
              type="range"
              aria-label="Central load M in kg"
              min={0}
              max={materialSpec.maxLoadKg}
              step={materialSpec.loadStepKg}
              value={loadKg}
              onChange={(e) => {
                setLoadKg(parseFloat(e.target.value));
                setWarningMsg(null);
              }}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadStep(-materialSpec.loadStepKg)}
              disabled={loadKg <= 0}
              aria-label="Decrease central load"
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleLoadStep(materialSpec.loadStepKg)}
              disabled={loadKg >= materialSpec.maxLoadKg}
              aria-label="Increase central load"
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="ymb-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{BENDING_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {BENDING_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              W: <strong className="text-amber-400">{weightN.toFixed(2)} N</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              δ: <strong className="text-sky-300">{liveDepressionMm.toFixed(3)} mm</strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <BendingBeamSvg
              config={config}
              loadKg={loadKg}
              depressionMm={liveDepressionMm}
              instrument={instrument}
              elasticStatus={elasticStatus}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row 1: Material & Measuring Instrument Selectors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4 border-b border-slate-800">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-300">
                Beam Material
              </span>
              <div
                className="grid grid-cols-3 gap-1.5 p-1 rounded-lg border border-slate-700 bg-[#0b1120]"
                role="group"
                aria-label="Beam material selection"
              >
                {(['steel', 'brass', 'wood'] as BeamMaterialId[]).map((matId) => {
                  const spec = BEAM_MATERIALS[matId];
                  const active = material === matId;
                  return (
                    <button
                      key={matId}
                      type="button"
                      data-testid={`ymb-material-${matId}`}
                      onClick={() => handleSelectMaterial(matId)}
                      className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {matId === 'wood' ? 'Wood' : spec.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-300">
                Depression Measuring Instrument
              </span>
              <div
                className="grid grid-cols-2 gap-1.5 p-1 rounded-lg border border-slate-700 bg-[#0b1120]"
                role="group"
                aria-label="Measuring instrument selection"
              >
                {(['microscope', 'spherometer'] as MeasuringInstrumentType[]).map(
                  (instId) => {
                    const active = instrument === instId;
                    return (
                      <button
                        key={instId}
                        type="button"
                        data-testid={`ymb-instrument-${instId}`}
                        onClick={() => setInstrument(instId)}
                        className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                          active
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {INSTRUMENT_SPECS[instId].label}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Beam Dimensions (L, b, d) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-slate-800">
            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Span Length (L)</span>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {lengthCm} cm ({(lengthCm / 100).toFixed(2)} m)
                </span>
              </div>
              <input
                type="range"
                data-testid="ymb-length-slider"
                min={BEAM_DIMENSION_LIMITS.lengthCm.min}
                max={BEAM_DIMENSION_LIMITS.lengthCm.max}
                step={BEAM_DIMENSION_LIMITS.lengthCm.step}
                value={lengthCm}
                onChange={(e) => {
                  setLengthCm(parseFloat(e.target.value));
                  setWarningMsg(null);
                }}
                className="lab-slider w-full cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Breadth (b)</span>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {breadthCm.toFixed(1)} cm ({(breadthCm * 10).toFixed(0)} mm)
                </span>
              </div>
              <input
                type="range"
                data-testid="ymb-breadth-slider"
                min={BEAM_DIMENSION_LIMITS.breadthCm.min}
                max={BEAM_DIMENSION_LIMITS.breadthCm.max}
                step={BEAM_DIMENSION_LIMITS.breadthCm.step}
                value={breadthCm}
                onChange={(e) => {
                  setBreadthCm(parseFloat(e.target.value));
                  setWarningMsg(null);
                }}
                className="lab-slider w-full cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Thickness / Depth (d)</span>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {thicknessCm.toFixed(2)} cm ({(thicknessCm * 10).toFixed(1)} mm)
                </span>
              </div>
              <input
                type="range"
                data-testid="ymb-thickness-slider"
                min={BEAM_DIMENSION_LIMITS.thicknessCm.min}
                max={BEAM_DIMENSION_LIMITS.thicknessCm.max}
                step={BEAM_DIMENSION_LIMITS.thicknessCm.step}
                value={thicknessCm}
                onChange={(e) => {
                  setThicknessCm(parseFloat(e.target.value));
                  setWarningMsg(null);
                }}
                className="lab-slider w-full cursor-pointer"
              />
            </label>
          </div>

          {hasBeamMismatch && (
            <div
              role="alert"
              data-testid="ymb-mismatch-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                The beam material or dimensions differ from the readings currently saved in the table. Restore the original beam setup or clear the table before adding new readings.
              </span>
            </div>
          )}

          {/* Row 3: Load Cycle & Central Hanging Load M */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Central Hanging Mass (M)
              </span>
              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-lg border border-slate-700 bg-[#0b1120] p-0.5">
                  <button
                    type="button"
                    data-testid="ymb-cycle-loading"
                    onClick={() => setLoadCycle('loading')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      loadCycle === 'loading'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Loading ↑
                  </button>
                  <button
                    type="button"
                    data-testid="ymb-cycle-unloading"
                    onClick={() => setLoadCycle('unloading')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      loadCycle === 'unloading'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Unloading ↓
                  </button>
                </div>
                <span className="text-sm font-mono font-semibold text-amber-400 tabular-nums">
                  M = {loadKg.toFixed(2)} kg (W = {weightN.toFixed(2)} N)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleLoadStep(-materialSpec.loadStepKg)}
                disabled={loadKg <= 0}
                data-testid="ymb-decrease-load"
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
                {materialSpec.loadStepKg.toFixed(2)} kg
              </button>
              <button
                type="button"
                onClick={() => handleLoadStep(materialSpec.loadStepKg)}
                disabled={loadKg >= materialSpec.maxLoadKg}
                data-testid="ymb-increase-load"
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {materialSpec.loadStepKg.toFixed(2)} kg
              </button>
            </div>

            <input
              type="range"
              aria-label="Central hanging mass M in kg"
              data-testid="ymb-load-slider"
              min={0}
              max={materialSpec.maxLoadKg}
              step={materialSpec.loadStepKg}
              value={loadKg}
              onChange={(e) => {
                setLoadKg(parseFloat(e.target.value));
                setWarningMsg(null);
              }}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {/* Elastic Limit Warning / Exceeded Alert */}
          {elasticStatus.message && (
            <div
              role="alert"
              data-testid="ymb-elastic-warning"
              className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                elasticStatus.level === 'exceeded'
                  ? 'border-red-500/60 bg-red-500/15 text-red-200'
                  : 'border-amber-500/50 bg-amber-500/10 text-amber-200'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  elasticStatus.level === 'exceeded' ? 'text-red-400' : 'text-amber-400'
                }`}
                aria-hidden="true"
              />
              <span>{elasticStatus.message}</span>
            </div>
          )}

          {/* Live Readout Strip (No Answer Leakage — only measurable quantities shown) */}
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">Load W (N)</div>
              <div className="text-base font-mono font-semibold text-amber-400 tabular-nums mt-0.5">
                {weightN.toFixed(2)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Depression δ (mm)</div>
              <div
                data-testid="ymb-live-depression"
                className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5"
              >
                {liveDepressionMm.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Inertia I = bd³/12</div>
              <div className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tabular-nums mt-1">
                {formatInertiaM4(liveMomentOfInertiaM4)}
              </div>
            </div>
          </div>

          {warningMsg && (
            <div
              role="alert"
              data-testid="ymb-warning"
              className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              {warningMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="ymb-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {BENDING_TEXTS.addReadingButton} ({loadCycle === 'loading' ? 'Loading ↑' : 'Unloading ↓'})
          </button>

          <NoiseNotice toleranceText={instrumentSpec.toleranceLabel} />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {BENDING_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="ymb-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Cycle</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">M (kg)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">W (N)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">
                    Scale (mm)
                  </th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">δ (mm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Y (Pa)</th>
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
                      — No readings yet. Choose a load and click Add Reading —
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
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3">
                        <span
                          className={
                            r.cycle === 'unloading'
                              ? 'text-sky-300 font-semibold'
                              : 'text-amber-300 font-semibold'
                          }
                        >
                          {r.cycle === 'unloading' ? '↓ Unload' : '↑ Load'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-100">
                        {r.loadKg.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-200">
                        {r.weightN.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.scaleReadingMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300">
                        {r.depressionMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">
                        {formatSciPa(r.calculatedYPa)}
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

          {/* Paired Loading / Unloading Mean Depression Summary */}
          {summary.hasUnloadingReadings && summary.pairedRows.length > 0 && (
            <div className="border-t border-slate-800 bg-[#0d1424]/80 px-4 py-3 space-y-2">
              <div className="text-xs font-semibold text-emerald-300">
                Paired Loading / Unloading Mean Depression
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[11px] sm:text-xs tabular-nums">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1.5 pr-3">M (kg)</th>
                      <th className="py-1.5 pr-3">W (N)</th>
                      <th className="py-1.5 pr-3">δ_load (mm)</th>
                      <th className="py-1.5 pr-3">δ_unload (mm)</th>
                      <th className="py-1.5 pr-3">δ_mean (mm)</th>
                      <th className="py-1.5">Y (Pa)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.pairedRows.map((row) => (
                      <tr
                        key={row.loadKg}
                        className="border-b border-slate-800/50 last:border-b-0 text-slate-200"
                      >
                        <td className="py-1.5 pr-3">{row.loadKg.toFixed(2)}</td>
                        <td className="py-1.5 pr-3">{row.weightN.toFixed(2)}</td>
                        <td className="py-1.5 pr-3 text-amber-300">
                          {row.loadingMm !== null ? row.loadingMm.toFixed(3) : '—'}
                        </td>
                        <td className="py-1.5 pr-3 text-sky-300">
                          {row.unloadingMm !== null ? row.unloadingMm.toFixed(3) : '—'}
                        </td>
                        <td className="py-1.5 pr-3 text-emerald-300 font-semibold">
                          {row.meanDepressionMm.toFixed(3)}
                        </td>
                        <td className="py-1.5 text-amber-400">
                          {formatSciPa(row.calculatedYPa)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Live Auto-Scaled δ vs W Graph */}
      <BendingGraphSection
        readings={readings}
        summary={summary}
        config={config}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={BENDING_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctLoads && (
        <div
          role="alert"
          data-testid="ymb-distinct-loads-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record readings at least at {MIN_READINGS_FOR_RESULT} different loads W to compute the graph slope dδ/dW and final Young&apos;s modulus Y.
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctLoadCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        items={[
          {
            label: "Young's Modulus Y (Slope)",
            value:
              resultUnlocked && summary.slopeYPa !== null
                ? formatSciPa(summary.slopeYPa)
                : '—',
            tone: 'amber',
            testId: 'ymb-result-y-slope',
          },
          {
            label: 'Graph Slope (dδ/dW)',
            value:
              resultUnlocked && summary.slopeMmPerN !== null
                ? `${summary.slopeMmPerN.toFixed(4)} mm/N`
                : '—',
            tone: 'sky',
            testId: 'ymb-result-slope',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.averageYPa !== null
                ? `(Mean: ${formatSciPa(summary.averageYPa)})`
                : undefined,
            tone: 'emerald',
            testId: 'ymb-result-error',
          },
        ]}
        discussion={
          resultUnlocked && summary.slopeYPa !== null ? (
            <p>
              <strong>Discussion:</strong> Standard Young&apos;s modulus for{' '}
              {activeTableMaterial.name.toLowerCase()} is{' '}
              <span className="font-mono text-sky-300">
                Y₀ = {formatSciPa(activeTableMaterial.trueYPa)}
              </span>
              . From your δ vs W graph slope ({summary.slopeMmPerN?.toFixed(4)}{' '}
              mm/N) with I = {formatInertiaM4(summary.momentOfInertiaM4)}, your
              measured value is{' '}
              <span className="font-mono text-amber-300">
                Y = {formatSciPa(summary.slopeYPa)}
              </span>{' '}
              (error {summary.percentError?.toFixed(2)}%). Because Y depends on L³
              and 1/d³, small reading variations in δ or d account for the residual
              error.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items) */}
      <PrecautionsSection items={BENDING_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={BENDING_TEXTS.vivaHeading}
        questions={BENDING_VIVA}
      />
    </ExperimentShell>
  );
};
