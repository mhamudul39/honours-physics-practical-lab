import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Flame,
  Gauge,
  Plus,
  RotateCcw,
  Snowflake,
  Trash2,
} from 'lucide-react';
import {
  THERMO_EMF_REPORT,
  THERMO_EMF_TEXTS,
  THERMO_EMF_VIVA,
} from '../data/experimentsContent';
import {
  EMF_JITTER_MV,
  HOT_TEMP_LIMITS_C,
  HOT_TEMP_PRESETS_C,
  InstrumentMode,
  POTENTIOMETER_GRADIENT_MV_PER_CM,
  POTENTIOMETER_LENGTH_CM,
  SEEBECK_REF_TEMP_C,
  THERMO_EMF_MODEL_VERSION,
  ThermoEmfReading,
  areStoredThermoEmfReadingsCompatible,
  calculateThermoEmfMv,
  clamp,
  computeThermoEmfSummary,
  createThermoEmfReading,
  evaluateThermocoupleState,
  formatEmfMv,
  formatSeebeck,
  roundTo,
  validateThermoEmfReading,
} from '../utils/thermoEmf';
import { ExperimentShell } from '../components/ExperimentShell';
import { ThermoEmfSvg } from '../components/ThermoEmfSvg';
import { ThermoEmfGraphSection } from '../components/ThermoEmfGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { NoiseNotice } from '../components/NoiseNotice';
import {
  getNextReadingSeq,
  readExperimentEnvelope,
} from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  MIN_READINGS_FOR_RESULT,
  hasEnoughReadings,
} from '../utils/readingValidation';

interface ThermoEmfPageProps {
  onBackHome: () => void;
}

const SLUG = 'thermo-emf-thermocouple';

export const ThermoEmfPage: React.FC<ThermoEmfPageProps> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        hotTempC: HOT_TEMP_LIMITS_C.default,
        coldJunctionInIce: true,
        instrumentMode: 'millivoltmeter' as InstrumentMode,
        jockeyPosCm: 20.0,
        modelVersion: '' as string,
      }),
    []
  );

  const [hotTempC, setHotTempC] = useState<number>(initialSettings.hotTempC);
  const [coldJunctionInIce, setColdJunctionInIce] = useState<boolean>(
    initialSettings.coldJunctionInIce
  );
  const [instrumentMode, setInstrumentMode] = useState<InstrumentMode>(
    initialSettings.instrumentMode
  );
  const [jockeyPosCm, setJockeyPosCm] = useState<number>(
    initialSettings.jockeyPosCm
  );

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<ThermoEmfReading>(SLUG);
  const [modelResetNotice, setModelResetNotice] = useState<string | null>(null);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  // Version-check saved readings on load: clear stale/pre-fix readings cleanly
  useEffect(() => {
    const env = readExperimentEnvelope<ThermoEmfReading>(SLUG);
    const savedVersion = initialSettings.modelVersion || env?.settings?.modelVersion;
    if (
      readings.length > 0 &&
      !areStoredThermoEmfReadingsCompatible(readings, savedVersion)
    ) {
      clearReadings();
      nextSeqRef.current = 1;
      setModelResetNotice(
        'Previously saved readings were cleared because they did not match the current Copper–Constantan thermocouple model. Please record fresh readings.'
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  usePersistExperimentSettings(SLUG, {
    hotTempC,
    coldJunctionInIce,
    instrumentMode,
    jockeyPosCm,
    modelVersion: THERMO_EMF_MODEL_VERSION,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const state = useMemo(
    () =>
      evaluateThermocoupleState(
        hotTempC,
        coldJunctionInIce,
        instrumentMode,
        jockeyPosCm
      ),
    [hotTempC, coldJunctionInIce, instrumentMode, jockeyPosCm]
  );

  const summary = useMemo(() => computeThermoEmfSummary(readings), [readings]);

  const hasEnoughDistinctTemps =
    summary.distinctTempCount >= MIN_READINGS_FOR_RESULT;
  const resultUnlocked =
    hasEnoughReadings(summary.distinctTempCount) && hasEnoughDistinctTemps;

  const isPotMode = instrumentMode === 'potentiometer';
  const liveDisplayEmfMv = isPotMode ? state.potVoltageMv : state.trueEmfMv;

  const handleSetHotTemp = (nextTemp: number) => {
    setHotTempC(
      roundTo(clamp(nextTemp, HOT_TEMP_LIMITS_C.min, HOT_TEMP_LIMITS_C.max), 0)
    );
    setWarningMsg(null);
  };

  const handleToggleColdIce = (inIce: boolean) => {
    setColdJunctionInIce(inIce);
    setWarningMsg(null);
  };

  const handleSelectMode = (mode: InstrumentMode) => {
    setInstrumentMode(mode);
    setWarningMsg(null);
  };

  const handleSetJockey = (nextPos: number) => {
    setJockeyPosCm(roundTo(clamp(nextPos, 0, POTENTIOMETER_LENGTH_CM), 2));
    setWarningMsg(null);
  };

  const handleNudgeJockey = (deltaCm: number) => {
    handleSetJockey(jockeyPosCm + deltaCm);
  };

  const handleFindNull = () => {
    setJockeyPosCm(roundTo(state.exactNullCm, 2));
    setWarningMsg(null);
  };

  const handleResetPot = () => {
    setJockeyPosCm(20.0);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateThermoEmfReading(state, instrumentMode, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `te-${Date.now()}-${seq}`;
    const nextReading = createThermoEmfReading(
      id,
      readings.length + 1,
      hotTempC,
      instrumentMode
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
    const steps: CalculationStep[] = [];

    readings.forEach((r) => {
      const expr =
        r.instrumentMode === 'potentiometer' && r.balanceLengthCm !== null
          ? `E_${r.index} = k·l = ${POTENTIOMETER_GRADIENT_MV_PER_CM.toFixed(2)} × ${r.balanceLengthCm.toFixed(2)} cm  |  E/t = (${r.measuredEmfMv.toFixed(3)} / ${r.hotTempC.toFixed(0)}) × 1000`
          : `t = ${r.hotTempC.toFixed(0)}°C (Cold = 0°C)  |  E/t = (${r.measuredEmfMv.toFixed(3)} mV / ${r.hotTempC.toFixed(0)}°C) × 1000`;

      steps.push({
        title: `Reading #${r.index} — Hot Junction t = ${r.hotTempC.toFixed(0)}°C (${
          r.instrumentMode === 'potentiometer' ? 'Potentiometer' : 'Millivoltmeter'
        })`,
        expression: expr,
        result: `E = ${formatEmfMv(r.measuredEmfMv)}  (E/t = ${r.secantSeebeckUvPerC.toFixed(1)} μV/°C)`,
      });
    });

    if (
      resultUnlocked &&
      summary.fittedAUvPerC !== null &&
      summary.fittedBUvPerC2 !== null &&
      summary.fittedAMvPerC !== null &&
      summary.fittedBMvPerC2 !== null
    ) {
      const bSign = summary.fittedBUvPerC2 >= 0 ? '+' : '−';
      steps.push({
        title: `Parabolic Curve Fit E = a·t + b·t² (${readings.length} readings across ${summary.distinctTempCount} temperatures)`,
        expression: `a = ${summary.fittedAMvPerC.toFixed(5)} mV/°C (${summary.fittedAUvPerC.toFixed(2)} μV/°C),  b = ${bSign}${Math.abs(summary.fittedBMvPerC2).toFixed(6)} mV/°C² (${bSign}${Math.abs(summary.fittedBUvPerC2).toFixed(4)} μV/°C²)`,
        result: `E(t) = ${summary.fittedAMvPerC.toFixed(4)}·t ${bSign} ${Math.abs(summary.fittedBMvPerC2).toFixed(6)}·t² mV`,
      });
    }

    if (
      resultUnlocked &&
      summary.seebeckAt100UvPerC !== null &&
      summary.fittedAUvPerC !== null &&
      summary.fittedBUvPerC2 !== null
    ) {
      const bSign = summary.fittedBUvPerC2 >= 0 ? '+' : '−';
      steps.push({
        title: `Seebeck Coefficient (Thermoelectric Power) S = dE/dt at t = ${SEEBECK_REF_TEMP_C}°C`,
        expression: `S(${SEEBECK_REF_TEMP_C}°C) = a + 2·b·(${SEEBECK_REF_TEMP_C}) = ${summary.fittedAUvPerC.toFixed(2)} ${bSign} 2 × ${Math.abs(summary.fittedBUvPerC2).toFixed(4)} × ${SEEBECK_REF_TEMP_C}`,
        result: `S(100°C) = ${formatSeebeck(summary.seebeckAt100UvPerC)}`,
      });
    }

    if (
      resultUnlocked &&
      summary.seebeckAt100UvPerC !== null &&
      summary.percentErrorSeebeck !== null
    ) {
      steps.push({
        title: `Percentage Error (Standard Copper–Constantan at 100°C: S₀ = ${summary.standardSeebeck100UvPerC.toFixed(1)} μV/°C)`,
        expression: `% Error = |${summary.seebeckAt100UvPerC.toFixed(2)} − ${summary.standardSeebeck100UvPerC.toFixed(1)}| / ${summary.standardSeebeck100UvPerC.toFixed(1)} × 100`,
        result: `${summary.percentErrorSeebeck.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (!resultUnlocked) return [];
    const lines: string[] = [];
    if (summary.fittedAUvPerC !== null && summary.fittedBUvPerC2 !== null) {
      lines.push(
        `Fitted coefficients: a = ${summary.fittedAUvPerC.toFixed(2)} μV/°C  ·  b = ${summary.fittedBUvPerC2 >= 0 ? '+' : '−'}${Math.abs(summary.fittedBUvPerC2).toFixed(4)} μV/°C²`
      );
    }
    if (summary.seebeckAt100UvPerC !== null) {
      lines.push(
        `Seebeck slope S(100°C) = dE/dt = ${formatSeebeck(summary.seebeckAt100UvPerC)}`
      );
    }
    if (summary.percentErrorSeebeck !== null) {
      lines.push(
        `Standard Copper–Constantan S₀(100°C) = ${summary.standardSeebeck100UvPerC.toFixed(1)} μV/°C  ·  Percentage Error = ${summary.percentErrorSeebeck.toFixed(2)}%`
      );
    }
    return lines;
  }, [summary, resultUnlocked]);

  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    if (readings.length > 0) {
      series.push({
        name: 'Measured Points (t, E)',
        kind: 'scatter',
        color: '#0f172a',
        points: readings.map((r) => ({ x: r.hotTempC, y: r.measuredEmfMv })),
      });
    }

    if (resultUnlocked && summary.fittedAMvPerC !== null && summary.fittedBMvPerC2 !== null) {
      const maxT = Math.max(300, ...readings.map((r) => r.hotTempC));
      const curvePts: Array<{ x: number; y: number }> = [];
      for (let t = 0; t <= maxT; t += 15) {
        curvePts.push({
          x: t,
          y: roundTo(
            Math.max(
              0,
              calculateThermoEmfMv(t, summary.fittedAMvPerC, summary.fittedBMvPerC2)
            ),
            3
          ),
        });
      }
      series.push({
        name: `Quadratic Fit E = a·t + b·t² (S₁₀₀ = ${summary.seebeckAt100UvPerC?.toFixed(1)} μV/°C)`,
        kind: 'line',
        color: '#b45309',
        points: curvePts,
      });
    }

    return series;
  }, [readings, resultUnlocked, summary]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={THERMO_EMF_TEXTS.title}
      subtitle={THERMO_EMF_TEXTS.subtitle}
      printButtonLabel={THERMO_EMF_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="E = a·t + b·t²  ·  S(t) = dE/dt = a + 2b·t  ·  Cold Junction = 0°C (Ice)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="te-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{THERMO_EMF_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={THERMO_EMF_TEXTS.title}
          subtitle={THERMO_EMF_TEXTS.subtitle}
          tableHeading={THERMO_EMF_TEXTS.tableHeading}
          content={THERMO_EMF_REPORT}
          columns={[
            '#',
            'Hot t (°C)',
            'Cold (°C)',
            'Instrument',
            'Length l (cm)',
            'E (mV)',
            'E/t (μV/°C)',
          ]}
          rows={readings.map((r) => [
            r.index,
            r.hotTempC.toFixed(0),
            r.coldTempC.toFixed(1),
            r.instrumentMode === 'potentiometer' ? 'Potentiometer' : 'Millivoltmeter',
            r.balanceLengthCm !== null ? r.balanceLengthCm.toFixed(2) : '—',
            r.measuredEmfMv.toFixed(3),
            r.secantSeebeckUvPerC.toFixed(2),
          ])}
          graph={{
            title: 'Thermo-emf (E) vs Hot Junction Temperature (t)',
            xLabel: 'Hot Junction Temperature t (°C)',
            yLabel: 'Thermo-emf E (mV)',
            emptyNote:
              'Heat the Copper–Constantan hot junction (50°C–300°C) with the cold junction at 0°C to plot the E vs t curve here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Seebeck Coefficient S(100°C)',
              value:
                resultUnlocked && summary.seebeckAt100UvPerC !== null
                  ? formatSeebeck(summary.seebeckAt100UvPerC)
                  : '—',
            },
            {
              label: 'Linear Coefficient a (0°C)',
              value:
                resultUnlocked && summary.fittedAUvPerC !== null
                  ? formatSeebeck(summary.fittedAUvPerC)
                  : '—',
            },
            {
              label: 'Quadratic Coefficient b',
              value:
                resultUnlocked && summary.fittedBUvPerC2 !== null
                  ? `${summary.fittedBUvPerC2 >= 0 ? '+' : '−'}${Math.abs(summary.fittedBUvPerC2).toFixed(4)} μV/°C²`
                  : '—',
            },
            {
              label: 'Percentage Error (S at 100°C)',
              value:
                resultUnlocked && summary.percentErrorSeebeck !== null
                  ? `${summary.percentErrorSeebeck.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            {isPotMode ? (
              <>
                <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
                  <span className="text-slate-200">{jockeyPosCm.toFixed(1)}cm</span>
                  <span
                    className={
                      state.isPotBalanced ? 'text-emerald-300' : 'text-amber-300'
                    }
                  >
                    {state.isPotBalanced
                      ? 'Null'
                      : `${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(1)}`}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Potentiometer jockey position in centimetres"
                  min={0}
                  max={POTENTIOMETER_LENGTH_CM}
                  step={0.1}
                  value={jockeyPosCm}
                  onChange={(e) => handleSetJockey(parseFloat(e.target.value))}
                  className="lab-slider flex-1 min-w-0 cursor-pointer"
                />
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
                  <span className="text-orange-300">{hotTempC.toFixed(0)}°C</span>
                  <span className="text-amber-300">
                    {state.trueEmfMv.toFixed(2)}mV
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Hot junction temperature in degrees Celsius"
                  min={HOT_TEMP_LIMITS_C.min}
                  max={HOT_TEMP_LIMITS_C.max}
                  step={HOT_TEMP_LIMITS_C.step}
                  value={hotTempC}
                  onChange={(e) => handleSetHotTemp(parseFloat(e.target.value))}
                  className="lab-slider flex-1 min-w-0 cursor-pointer"
                />
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isPotMode && (
              <button
                type="button"
                onClick={handleFindNull}
                data-testid="te-mobile-null"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 active:bg-emerald-500/25 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Null</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="te-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{THERMO_EMF_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {modelResetNotice && (
        <div
          role="status"
          data-testid="te-model-version-notice"
          className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200 leading-relaxed"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{modelResetNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setModelResetNotice(null)}
            className="shrink-0 text-xs font-medium text-amber-300 hover:text-amber-100 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {THERMO_EMF_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              Hot: <strong className="text-orange-300">{hotTempC.toFixed(0)}°C</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Cold:{' '}
              <strong
                className={coldJunctionInIce ? 'text-sky-300' : 'text-red-300'}
              >
                {coldJunctionInIce ? '0.0°C (Ice)' : '25.0°C (Room!)'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isPotMode ? 'Pot k·l:' : 'Meter:'}{' '}
              <strong className="text-amber-300">
                {isPotMode
                  ? state.isPotBalanced
                    ? `${state.potVoltageMv.toFixed(3)} mV (Null)`
                    : `${state.potVoltageMv.toFixed(3)} mV (Unbalanced)`
                  : `${state.trueEmfMv.toFixed(3)} mV`}
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <ThermoEmfSvg
              hotTempC={hotTempC}
              coldJunctionInIce={coldJunctionInIce}
              instrumentMode={instrumentMode}
              jockeyPosCm={jockeyPosCm}
              state={state}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Step A: Instrument & Cold Junction Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-800">
            {/* Measuring Instrument Toggle */}
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Gauge className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Measuring Instrument
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="te-mode-millivoltmeter"
                  onClick={() => handleSelectMode('millivoltmeter')}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    !isPotMode
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Millivoltmeter
                </button>
                <button
                  type="button"
                  data-testid="te-mode-potentiometer"
                  onClick={() => handleSelectMode('potentiometer')}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    isPotMode
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                      : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Potentiometer
                </button>
              </div>
            </div>

            {/* Cold Junction Ice Bath Reference Toggle */}
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Snowflake className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Cold Junction Reference
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="te-cold-ice-on"
                  onClick={() => handleToggleColdIce(true)}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    coldJunctionInIce
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  In Melting Ice (0°C)
                </button>
                <button
                  type="button"
                  data-testid="te-cold-ice-off"
                  onClick={() => handleToggleColdIce(false)}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    !coldJunctionInIce
                      ? 'bg-red-500/20 border-red-400 text-red-200 font-semibold'
                      : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Room Air (25°C)
                </button>
              </div>
            </div>
          </div>

          {/* Step B: Hot Junction Temperature Selection (0°C–300°C) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="te-hot-slider"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
              >
                <Flame className="w-4 h-4 text-orange-400" aria-hidden="true" />
                Hot Junction Temperature (t)
              </label>
              <span
                data-testid="te-live-temp-emf"
                className="text-xs sm:text-sm font-mono font-semibold text-orange-300 tabular-nums"
              >
                {isPotMode
                  ? state.isPotBalanced
                    ? `t = ${hotTempC.toFixed(0)}°C · Balanced: k·l = ${state.potVoltageMv.toFixed(3)} mV`
                    : `t = ${hotTempC.toFixed(0)}°C · Balance potentiometer below`
                  : `t = ${hotTempC.toFixed(0)}°C · Meter = ${state.trueEmfMv.toFixed(3)} mV`}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {HOT_TEMP_PRESETS_C.map((tVal) => {
                const active = Math.abs(hotTempC - tVal) < 0.5;
                return (
                  <button
                    key={tVal}
                    type="button"
                    data-testid={`te-hot-${tVal}`}
                    onClick={() => handleSetHotTemp(tVal)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-orange-500/20 border-orange-400 text-orange-200 font-semibold'
                        : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {tVal === 0 ? '0°C (Zero)' : `${tVal}°C`}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-1">
              <input
                id="te-hot-slider"
                data-testid="te-hot-slider"
                type="range"
                min={HOT_TEMP_LIMITS_C.min}
                max={HOT_TEMP_LIMITS_C.max}
                step={HOT_TEMP_LIMITS_C.step}
                value={hotTempC}
                onChange={(e) => handleSetHotTemp(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>0°C (Ice)</span>
                <span>100°C (Boiling)</span>
                <span>200°C (Oil Bath)</span>
                <span>300°C (Max)</span>
              </div>
            </div>
          </div>

          {/* Step C: Potentiometer Null-Balance Controls (only when Potentiometer Mode is selected) */}
          {isPotMode && (
            <div className="space-y-3.5 rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-medium text-slate-200">
                    Potentiometer Null Balance (k = {POTENTIOMETER_GRADIENT_MV_PER_CM.toFixed(2)} mV/cm)
                  </span>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Slide the jockey along the 100 cm wire until the galvanometer reads 0.00 div, then record E = k·l.
                  </p>
                </div>
                <span
                  data-testid="te-pot-status"
                  className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                    state.isPotBalanced ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {state.isPotBalanced && (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {state.isPotBalanced
                    ? 'Balanced (Null)'
                    : `G = ${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(2)} div`}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="te-jockey-slider"
                    className="text-xs font-medium text-slate-300"
                  >
                    Jockey Balance Length (l)
                  </label>
                  <span
                    data-testid="te-live-jockey"
                    className="text-xs sm:text-sm font-mono font-semibold text-slate-100 tabular-nums"
                  >
                    l = {jockeyPosCm.toFixed(2)} cm · k·l = {state.potVoltageMv.toFixed(3)} mV
                  </span>
                </div>
                <input
                  id="te-jockey-slider"
                  data-testid="te-jockey-slider"
                  type="range"
                  min={0}
                  max={POTENTIOMETER_LENGTH_CM}
                  step={0.1}
                  value={jockeyPosCm}
                  onChange={(e) => handleSetJockey(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '−1 cm', delta: -1 },
                      { label: '−0.1 cm', delta: -0.1 },
                      { label: '+0.1 cm', delta: 0.1 },
                      { label: '+1 cm', delta: 1 },
                    ].map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => handleNudgeJockey(btn.delta)}
                        className="px-2.5 py-1.5 rounded-md text-xs font-mono border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 cursor-pointer"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleFindNull}
                      data-testid="te-find-null"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md border border-emerald-500/55 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                      Find Null Point
                    </button>
                    <button
                      type="button"
                      onClick={handleResetPot}
                      data-testid="te-reset-pot"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Validation / Duplicate Warning */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="te-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{warningMsg}</span>
            </div>
          )}

          {/* Primary Add Reading Button */}
          <button
            type="button"
            onClick={handleAddReading}
            data-testid="te-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {THERMO_EMF_TEXTS.addReadingButton} (t = {hotTempC.toFixed(0)}°C, E ={' '}
            {liveDisplayEmfMv.toFixed(3)} mV)
          </button>

          <NoiseNotice
            toleranceText={`±${EMF_JITTER_MV.toFixed(2)} mV millivoltmeter / potentiometer null precision`}
          />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {THERMO_EMF_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="te-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">t (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">Cold (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Method</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">l (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">E (mV)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">E/t (μV/°C)</th>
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
                      — No readings yet. Keep the cold junction in ice (0°C), heat the hot junction (50°C–300°C), and add readings —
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
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-orange-300 font-semibold">
                        {r.hotTempC.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300 hidden sm:table-cell">
                        {r.coldTempC.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-300">
                        {r.instrumentMode === 'potentiometer' ? 'Pot.' : 'mV'}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.balanceLengthCm !== null ? r.balanceLengthCm.toFixed(2) : '—'}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">
                        {r.measuredEmfMv.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-emerald-300">
                        {r.secantSeebeckUvPerC.toFixed(1)}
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

      {/* Section 4: Live Auto-Scaled Graph (Thermo-emf E vs Hot Junction Temperature t) */}
      <ThermoEmfGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={THERMO_EMF_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctTemps && (
        <div
          role="alert"
          data-testid="te-distinct-temps-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record thermo-emf at least at {MIN_READINGS_FOR_RESULT} different hot junction temperatures (for example 100°C, 200°C, and 300°C) to fit E = a·t + b·t² and compute the Seebeck coefficient.
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctTempCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        locked={!resultUnlocked}
        lockReason={`Record readings at ${MIN_READINGS_FOR_RESULT} or more distinct hot junction temperatures (current: ${summary.distinctTempCount}/${MIN_READINGS_FOR_RESULT}) to unlock S(100°C).`}
        requirementLabel="distinct hot-junction temperatures"
        items={[
          {
            label: 'Seebeck Coeff S(100°C)',
            value:
              resultUnlocked && summary.seebeckAt100UvPerC !== null
                ? formatSeebeck(summary.seebeckAt100UvPerC)
                : '—',
            subValue:
              resultUnlocked
                ? '(Slope dE/dt = a + 2bt at 100°C)'
                : undefined,
            tone: 'amber',
            testId: 'te-result-seebeck',
          },
          {
            label: 'Fitted Coeff a (0°C)',
            value:
              resultUnlocked && summary.fittedAUvPerC !== null
                ? formatSeebeck(summary.fittedAUvPerC)
                : '—',
            subValue:
              resultUnlocked && summary.fittedBUvPerC2 !== null
                ? `(b = ${summary.fittedBUvPerC2 >= 0 ? '+' : '−'}${Math.abs(summary.fittedBUvPerC2).toFixed(4)} μV/°C²)`
                : undefined,
            tone: 'sky',
            testId: 'te-result-a',
          },
          {
            label: 'Percentage Error (S)',
            value:
              resultUnlocked && summary.percentErrorSeebeck !== null
                ? `${summary.percentErrorSeebeck.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked
                ? `(vs standard S₀ = ${summary.standardSeebeck100UvPerC.toFixed(1)} μV/°C: |S − S₀| / S₀ × 100)`
                : undefined,
            tone: 'emerald',
            testId: 'te-result-error',
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.seebeckAt100UvPerC !== null &&
          summary.fittedAUvPerC !== null ? (
            <p>
              <strong>Discussion:</strong> For a standard Copper–Constantan (Type T)
              thermocouple with the cold junction in melting ice at 0°C, the standard
              Seebeck coefficient at 100°C is{' '}
              <span className="font-mono text-sky-300">
                S₀ ≈ {summary.standardSeebeck100UvPerC.toFixed(1)} μV/°C
              </span>{' '}
              (a₀ ≈ {summary.standardAUvPerC.toFixed(1)} μV/°C). From your parabolic{' '}
              <span className="font-mono text-slate-100">E = a·t + b·t²</span> fit, the
              measured tangent slope at 100°C is{' '}
              <span className="font-mono text-amber-300">
                S(100°C) = {formatSeebeck(summary.seebeckAt100UvPerC)}
              </span>{' '}
              (error {summary.percentErrorSeebeck?.toFixed(2)}%). Because both{' '}
              <span className="font-mono text-slate-100">a</span> and{' '}
              <span className="font-mono text-slate-100">b</span> are positive across
              0–300°C, Copper–Constantan curves gently upward without reaching a neutral
              temperature in this range, while keeping the cold junction strictly at 0°C
              in melting ice prevents room-temperature voltage drift.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items, explicitly highlighting cold junction at 0°C in melting ice) */}
      <PrecautionsSection items={THERMO_EMF_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked, includes neutral temperature) */}
      <GenericVivaSection
        heading={THERMO_EMF_TEXTS.vivaHeading}
        questions={THERMO_EMF_VIVA}
      />
    </ExperimentShell>
  );
};
