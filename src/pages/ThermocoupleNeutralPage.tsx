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
  THERMOCOUPLE_NEUTRAL_REPORT,
  THERMOCOUPLE_NEUTRAL_TEXTS,
  THERMOCOUPLE_NEUTRAL_VIVA,
} from '../data/experimentsContent';
import {
  CalibrationInstrumentMode,
  HOT_BATH_LIMITS_C,
  HOT_BATH_PRESETS_C,
  MIN_READINGS_FOR_NEUTRAL,
  NEUTRAL_EMF_JITTER_MV,
  NeutralTempReading,
  POT_GRADIENT_MV_PER_CM,
  POT_WIRE_LENGTH_CM,
  THERMOCOUPLE_MODEL_VERSION,
  areStoredNeutralReadingsCompatible,
  calculateParabolicEmfMv,
  clamp,
  computeNeutralTempSummary,
  createNeutralReading,
  evaluateNeutralThermocoupleState,
  formatEmfMv,
  formatTempC,
  isNeutralResultUnlocked,
  roundTo,
  validateNeutralReading,
} from '../utils/thermocoupleNeutral';
import { ExperimentShell } from '../components/ExperimentShell';
import { ThermocoupleNeutralSvg } from '../components/ThermocoupleNeutralSvg';
import { ThermocoupleNeutralGraphSection } from '../components/ThermocoupleNeutralGraphSection';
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

interface ThermocoupleNeutralPageProps {
  onBackHome: () => void;
}

const SLUG = 'calibration-thermocouple-neutral-temp';

export const ThermocoupleNeutralPage: React.FC<ThermocoupleNeutralPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        hotTempC: HOT_BATH_LIMITS_C.default,
        coldJunctionInIce: true,
        instrumentMode: 'millivoltmeter' as CalibrationInstrumentMode,
        jockeyPosCm: 25.0,
        modelVersion: '' as string,
      }),
    []
  );

  const [hotTempC, setHotTempC] = useState<number>(initialSettings.hotTempC);
  const [coldJunctionInIce, setColdJunctionInIce] = useState<boolean>(
    initialSettings.coldJunctionInIce
  );
  const [instrumentMode, setInstrumentMode] =
    useState<CalibrationInstrumentMode>(initialSettings.instrumentMode);
  const [jockeyPosCm, setJockeyPosCm] = useState<number>(
    initialSettings.jockeyPosCm
  );

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<NeutralTempReading>(SLUG);
  const [modelResetNotice, setModelResetNotice] = useState<string | null>(null);

  // Version-check saved readings on load: invalidate & clear incompatible legacy readings
  useEffect(() => {
    const env = readExperimentEnvelope<NeutralTempReading>(SLUG);
    const savedVersion = initialSettings.modelVersion || env?.settings?.modelVersion;
    if (
      readings.length > 0 &&
      !areStoredNeutralReadingsCompatible(readings, savedVersion)
    ) {
      clearReadings();
      nextSeqRef.current = 1;
      setModelResetNotice(
        'Previously saved readings were cleared because they did not match the current Copper–Iron thermocouple model. Please record fresh readings.'
      );
    }
    // Run once on initial load to validate restored localStorage readings
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  usePersistExperimentSettings(SLUG, {
    hotTempC,
    coldJunctionInIce,
    instrumentMode,
    jockeyPosCm,
    modelVersion: THERMOCOUPLE_MODEL_VERSION,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const state = useMemo(
    () =>
      evaluateNeutralThermocoupleState(
        hotTempC,
        coldJunctionInIce,
        instrumentMode,
        jockeyPosCm
      ),
    [hotTempC, coldJunctionInIce, instrumentMode, jockeyPosCm]
  );

  const summary = useMemo(
    () => computeNeutralTempSummary(readings),
    [readings]
  );

  const resultUnlocked = isNeutralResultUnlocked(readings.length, summary);
  const isPotMode = instrumentMode === 'potentiometer';
  const liveDisplayEmfMv = isPotMode ? state.potVoltageMv : state.trueEmfMv;

  const handleSetHotTemp = (nextTemp: number) => {
    setHotTempC(
      roundTo(clamp(nextTemp, HOT_BATH_LIMITS_C.min, HOT_BATH_LIMITS_C.max), 0)
    );
    setWarningMsg(null);
  };

  const handleToggleColdIce = (inIce: boolean) => {
    setColdJunctionInIce(inIce);
    setWarningMsg(null);
  };

  const handleSelectMode = (mode: CalibrationInstrumentMode) => {
    setInstrumentMode(mode);
    setWarningMsg(null);
  };

  const handleSetJockey = (nextPos: number) => {
    setJockeyPosCm(roundTo(clamp(nextPos, 0, POT_WIRE_LENGTH_CM), 2));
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
    setJockeyPosCm(25.0);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateNeutralReading(state, instrumentMode, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `cnt-${Date.now()}-${seq}`;
    const nextReading = createNeutralReading(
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
          ? `E_${r.index} = k·l = ${POT_GRADIENT_MV_PER_CM.toFixed(3)} × ${r.balanceLengthCm.toFixed(2)} cm  (Hot = ${r.hotTempC.toFixed(0)}°C, Cold = 0.0°C)`
          : `Hot t = ${r.hotTempC.toFixed(0)}°C, Cold = 0.0°C  (Direct Millivoltmeter)`;

      steps.push({
        title: `Reading #${r.index} — t = ${r.hotTempC.toFixed(0)}°C (${
          r.instrumentMode === 'potentiometer' ? 'Potentiometer' : 'Millivoltmeter'
        })`,
        expression: expr,
        result: `E_${r.index} = ${formatEmfMv(r.measuredEmfMv)}`,
      });
    });

    if (
      readings.length >= MIN_READINGS_FOR_NEUTRAL &&
      summary.distinctTempCount >= MIN_READINGS_FOR_NEUTRAL &&
      summary.fittedAMvPerC !== null &&
      summary.fittedBMvPerC2 !== null &&
      summary.fittedAUvPerC !== null &&
      summary.fittedBUvPerC2 !== null
    ) {
      steps.push({
        title: `Parabolic Calibration Fit E = a·t − b·t² (${readings.length} readings across ${summary.distinctTempCount} temperatures)`,
        expression: `a = ${summary.fittedAMvPerC.toFixed(5)} mV/°C (${summary.fittedAUvPerC.toFixed(2)} μV/°C),  b = ${summary.fittedBMvPerC2.toFixed(6)} mV/°C² (${summary.fittedBUvPerC2.toFixed(4)} μV/°C²)`,
        result: `E(t) = ${summary.fittedAMvPerC.toFixed(4)}·t − ${summary.fittedBMvPerC2.toFixed(6)}·t² mV`,
      });
    }

    if (
      resultUnlocked &&
      summary.fittedAMvPerC !== null &&
      summary.fittedBMvPerC2 !== null &&
      summary.neutralTempC !== null &&
      summary.inversionTempC !== null &&
      summary.maxEmfMv !== null
    ) {
      steps.push({
        title: 'Neutral Temperature tₙ (Maximum E where dE/dt = a − 2bt = 0)',
        expression: `tₙ = a / (2b) = ${summary.fittedAMvPerC.toFixed(5)} / (2 × ${summary.fittedBMvPerC2.toFixed(6)})`,
        result: `tₙ = ${formatTempC(summary.neutralTempC)}  (E_max = ${formatEmfMv(summary.maxEmfMv)})`,
      });

      steps.push({
        title: 'Inversion Temperature tᵢ (Where E Returns to Zero with Cold Junction at 0°C)',
        expression: `tᵢ = a / b = 2 × tₙ = 2 × ${summary.neutralTempC.toFixed(1)}°C`,
        result: `tᵢ = ${formatTempC(summary.inversionTempC)}`,
      });

      if (summary.percentErrorNeutral !== null) {
        steps.push({
          title: `Percentage Error (Standard Copper–Iron Neutral Temperature: tₙ₀ ≈ ${summary.standardNeutralTempC.toFixed(0)}°C)`,
          expression: `% Error = |${summary.neutralTempC.toFixed(1)} − ${summary.standardNeutralTempC.toFixed(0)}| / ${summary.standardNeutralTempC.toFixed(0)} × 100`,
          result: `${summary.percentErrorNeutral.toFixed(2)}%`,
        });
      }
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    const lines: string[] = [];
    if (
      readings.length >= MIN_READINGS_FOR_NEUTRAL &&
      summary.distinctTempCount >= MIN_READINGS_FOR_NEUTRAL &&
      summary.fittedAUvPerC !== null &&
      summary.fittedBUvPerC2 !== null
    ) {
      lines.push(
        `Parabolic fit E = a·t − b·t²: a = ${summary.fittedAUvPerC.toFixed(2)} μV/°C · b = ${summary.fittedBUvPerC2.toFixed(4)} μV/°C²`
      );
    }
    if (
      resultUnlocked &&
      summary.neutralTempC !== null &&
      summary.inversionTempC !== null &&
      summary.maxEmfMv !== null
    ) {
      lines.push(
        `Neutral Temperature tₙ = ${formatTempC(summary.neutralTempC)} (E_max = ${formatEmfMv(summary.maxEmfMv)}) · Inversion Temperature tᵢ = ${formatTempC(summary.inversionTempC)}`
      );
    }
    if (resultUnlocked && summary.percentErrorNeutral !== null) {
      lines.push(
        `Standard tₙ₀ ≈ ${summary.standardNeutralTempC.toFixed(0)}°C · Percentage Error = ${summary.percentErrorNeutral.toFixed(2)}%`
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

    if (summary.fittedAMvPerC !== null && summary.fittedBMvPerC2 !== null) {
      const endT = resultUnlocked
        ? Math.round(summary.inversionTempC ?? 540)
        : Math.max(400, ...readings.map((r) => r.hotTempC));
      const curvePts: Array<{ x: number; y: number }> = [];
      for (let t = 0; t <= endT; t += 20) {
        const e = calculateParabolicEmfMv(
          t,
          summary.fittedAMvPerC,
          summary.fittedBMvPerC2
        );
        if (e >= 0) {
          curvePts.push({ x: t, y: roundTo(e, 3) });
        }
      }
      if (resultUnlocked && summary.inversionTempC !== null) {
        curvePts.push({ x: roundTo(summary.inversionTempC, 1), y: 0 });
      }
      series.push({
        name: resultUnlocked && summary.neutralTempC !== null
          ? `Parabolic Fit (tₙ = ${summary.neutralTempC.toFixed(1)}°C, tᵢ = ${summary.inversionTempC?.toFixed(1)}°C)`
          : 'Parabolic Fit E = a·t − b·t²',
        kind: 'line',
        color: '#b45309',
        points: curvePts,
      });
    }

    if (
      resultUnlocked &&
      summary.neutralTempC !== null &&
      summary.maxEmfMv !== null
    ) {
      series.push({
        name: `Neutral Temp Max (${summary.neutralTempC.toFixed(1)}°C, ${summary.maxEmfMv.toFixed(2)} mV)`,
        kind: 'scatter',
        color: '#059669',
        points: [
          {
            x: roundTo(summary.neutralTempC, 1),
            y: roundTo(summary.maxEmfMv, 3),
          },
        ],
      });
    }

    return series;
  }, [readings, summary, resultUnlocked]);

  // Helpful requirement banner when >=5 readings exist OR rising-only readings exist without points beyond peak
  const needsBeyondMaxNotice =
    readings.length >= MIN_READINGS_FOR_NEUTRAL && !resultUnlocked;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={THERMOCOUPLE_NEUTRAL_TEXTS.title}
      subtitle={THERMOCOUPLE_NEUTRAL_TEXTS.subtitle}
      printButtonLabel={THERMOCOUPLE_NEUTRAL_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="E = a·t − b·t²  ·  tₙ = a / (2b)  ·  tᵢ = 2tₙ  ·  Cold Junction = 0°C (Ice)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="cnt-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{THERMOCOUPLE_NEUTRAL_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={THERMOCOUPLE_NEUTRAL_TEXTS.title}
          subtitle={THERMOCOUPLE_NEUTRAL_TEXTS.subtitle}
          tableHeading={THERMOCOUPLE_NEUTRAL_TEXTS.tableHeading}
          content={THERMOCOUPLE_NEUTRAL_REPORT}
          columns={[
            '#',
            'Hot t (°C)',
            'Cold (°C)',
            'Instrument',
            'Length l (cm)',
            'E (mV)',
          ]}
          rows={readings.map((r) => [
            r.index,
            r.hotTempC.toFixed(0),
            r.coldTempC.toFixed(1),
            r.instrumentMode === 'potentiometer' ? 'Potentiometer' : 'Millivoltmeter',
            r.balanceLengthCm !== null ? r.balanceLengthCm.toFixed(2) : '—',
            r.measuredEmfMv.toFixed(3),
          ])}
          graph={{
            title: 'Thermocouple Calibration Parabola: E (mV) vs t (°C)',
            xLabel: 'Hot Junction Temperature t (°C)',
            yLabel: 'Thermo-emf E (mV)',
            emptyNote:
              'Measure thermo-emf E across 50°C–400°C (at least 5 readings including points beyond the peak) to plot the calibration parabola here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Neutral Temperature (tₙ)',
              value:
                resultUnlocked && summary.neutralTempC !== null
                  ? formatTempC(summary.neutralTempC)
                  : '—',
            },
            {
              label: 'Inversion Temperature (tᵢ)',
              value:
                resultUnlocked && summary.inversionTempC !== null
                  ? formatTempC(summary.inversionTempC)
                  : '—',
            },
            {
              label: 'Maximum Thermo-emf (E_max)',
              value:
                resultUnlocked && summary.maxEmfMv !== null
                  ? formatEmfMv(summary.maxEmfMv)
                  : '—',
            },
            {
              label: 'Percentage Error (tₙ)',
              value:
                resultUnlocked && summary.percentErrorNeutral !== null
                  ? `${summary.percentErrorNeutral.toFixed(2)}%`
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
                  max={POT_WIRE_LENGTH_CM}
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
                  min={HOT_BATH_LIMITS_C.min}
                  max={HOT_BATH_LIMITS_C.max}
                  step={HOT_BATH_LIMITS_C.step}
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
                data-testid="cnt-mobile-null"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 active:bg-emerald-500/25 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Null</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="cnt-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{THERMOCOUPLE_NEUTRAL_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {modelResetNotice && (
        <div
          role="status"
          data-testid="cnt-model-version-notice"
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
            {THERMOCOUPLE_NEUTRAL_TEXTS.apparatusHeading}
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
              {isPotMode && !state.isPotBalanced ? 'k·l:' : 'E:'}{' '}
              <strong className="text-amber-300">{liveDisplayEmfMv.toFixed(3)} mV</strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <ThermocoupleNeutralSvg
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
          {/* Step A: Instrument Mode & Cold Junction Ice Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-800">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Gauge className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Measuring Instrument
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="cnt-mode-millivoltmeter"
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
                  data-testid="cnt-mode-potentiometer"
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

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Snowflake className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Cold Junction Reference
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="cnt-cold-ice-on"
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
                  data-testid="cnt-cold-ice-off"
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

          {/* Step B: Hot Junction Furnace Temperature (0°C–400°C) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="cnt-hot-slider"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
              >
                <Flame className="w-4 h-4 text-orange-400" aria-hidden="true" />
                Hot Junction Temperature (t up to 400°C)
              </label>
              <span
                data-testid="cnt-live-temp-emf"
                className="text-xs sm:text-sm font-mono font-semibold text-orange-300 tabular-nums"
              >
                {isPotMode
                  ? state.isPotBalanced
                    ? `t = ${hotTempC.toFixed(0)}°C · E = k·l = ${state.potVoltageMv.toFixed(3)} mV`
                    : `t = ${hotTempC.toFixed(0)}°C · Balance potentiometer to measure E`
                  : `t = ${hotTempC.toFixed(0)}°C · E = ${state.trueEmfMv.toFixed(3)} mV`}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {HOT_BATH_PRESETS_C.map((tVal) => {
                const active = Math.abs(hotTempC - tVal) < 0.5;
                return (
                  <button
                    key={tVal}
                    type="button"
                    data-testid={`cnt-hot-${tVal}`}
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
                id="cnt-hot-slider"
                data-testid="cnt-hot-slider"
                type="range"
                min={HOT_BATH_LIMITS_C.min}
                max={HOT_BATH_LIMITS_C.max}
                step={HOT_BATH_LIMITS_C.step}
                value={hotTempC}
                onChange={(e) => handleSetHotTemp(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>0°C</span>
                <span>100°C</span>
                <span>200°C</span>
                <span>300°C</span>
                <span>400°C</span>
              </div>
            </div>
          </div>

          {/* Step C: Potentiometer Null-Balance Controls */}
          {isPotMode && (
            <div className="space-y-3.5 rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-medium text-slate-200">
                    Potentiometer Null Balance (k = {POT_GRADIENT_MV_PER_CM.toFixed(3)} mV/cm)
                  </span>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Slide the jockey along the 100 cm wire until the galvanometer reads 0.00 div, then record E = k·l.
                  </p>
                </div>
                <span
                  data-testid="cnt-pot-status"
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
                    htmlFor="cnt-jockey-slider"
                    className="text-xs font-medium text-slate-300"
                  >
                    Jockey Balance Length (l)
                  </label>
                  <span
                    data-testid="cnt-live-jockey"
                    className="text-xs sm:text-sm font-mono font-semibold text-slate-100 tabular-nums"
                  >
                    l = {jockeyPosCm.toFixed(2)} cm · k·l = {state.potVoltageMv.toFixed(3)} mV
                  </span>
                </div>
                <input
                  id="cnt-jockey-slider"
                  data-testid="cnt-jockey-slider"
                  type="range"
                  min={0}
                  max={POT_WIRE_LENGTH_CM}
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
                      data-testid="cnt-find-null"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md border border-emerald-500/55 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                      Find Null Point
                    </button>
                    <button
                      type="button"
                      onClick={handleResetPot}
                      data-testid="cnt-reset-pot"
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
              data-testid="cnt-warning"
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
            data-testid="cnt-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {isPotMode && !state.isPotBalanced
              ? `${THERMOCOUPLE_NEUTRAL_TEXTS.addReadingButton} (t = ${hotTempC.toFixed(0)}°C — Balance Potentiometer First)`
              : `${THERMOCOUPLE_NEUTRAL_TEXTS.addReadingButton} (t = ${hotTempC.toFixed(0)}°C, E = ${liveDisplayEmfMv.toFixed(3)} mV)`}
          </button>

          <NoiseNotice
            toleranceText={`±${NEUTRAL_EMF_JITTER_MV.toFixed(3)} mV millivoltmeter / potentiometer calibration precision`}
          />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {THERMOCOUPLE_NEUTRAL_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="cnt-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">t (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">Cold (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Method</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">l (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">E (mV)</th>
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
                      — No readings yet. Keep the cold junction in ice (0°C) and measure E at 5 or more temperatures from 50°C to 400°C (including points beyond the peak) —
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

      {/* Section 4: Live Auto-Scaled Parabolic Graph (E vs t) */}
      <ThermocoupleNeutralGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={THERMOCOUPLE_NEUTRAL_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error (>=5 readings + points beyond maximum required) */}
      {needsBeyondMaxNotice && (
        <div
          role="alert"
          data-testid="cnt-beyond-max-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          {summary.distinctTempCount < MIN_READINGS_FOR_NEUTRAL
            ? `Record readings at least at ${MIN_READINGS_FOR_NEUTRAL} different hot-junction temperatures, including points beyond the maximum where E begins to fall.`
            : 'Include readings strictly beyond the maximum thermo-emf (for example 300°C, 350°C, and 400°C where E clearly decreases) before unlocking the neutral temperature result.'}
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctTempCount}
        minReadings={MIN_READINGS_FOR_NEUTRAL}
        locked={!resultUnlocked}
        lockReason={
          summary.distinctTempCount < MIN_READINGS_FOR_NEUTRAL
            ? `Record at least ${MIN_READINGS_FOR_NEUTRAL} distinct hot-junction temperatures including points beyond the peak (current: ${summary.distinctTempCount}/${MIN_READINGS_FOR_NEUTRAL}).`
            : `Recorded ${summary.distinctTempCount} distinct temperatures, but still missing points strictly beyond the peak where E decreases (e.g., 300°C, 350°C, 400°C).`
        }
        requirementLabel="distinct temperatures (including points beyond the peak)"
        items={[
          {
            label: 'Neutral Temp (tₙ)',
            value:
              resultUnlocked && summary.neutralTempC !== null
                ? formatTempC(summary.neutralTempC)
                : '—',
            subValue:
              resultUnlocked && summary.maxEmfMv !== null
                ? `(Peak E_max = ${formatEmfMv(summary.maxEmfMv)})`
                : undefined,
            tone: 'amber',
            testId: 'cnt-result-neutral',
          },
          {
            label: 'Inversion Temp (tᵢ)',
            value:
              resultUnlocked && summary.inversionTempC !== null
                ? formatTempC(summary.inversionTempC)
                : '—',
            subValue:
              resultUnlocked
                ? '(tᵢ = 2·tₙ with cold junction at 0°C)'
                : undefined,
            tone: 'sky',
            testId: 'cnt-result-inversion',
          },
          {
            label: 'Percentage Error (tₙ)',
            value:
              resultUnlocked && summary.percentErrorNeutral !== null
                ? `${summary.percentErrorNeutral.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked
                ? `(vs standard Cu–Fe tₙ₀ = ${summary.standardNeutralTempC.toFixed(0)}°C: |tₙ − tₙ₀| / tₙ₀ × 100)`
                : undefined,
            tone: 'emerald',
            testId: 'cnt-result-error',
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.neutralTempC !== null &&
          summary.inversionTempC !== null &&
          summary.maxEmfMv !== null ? (
            <p>
              <strong>Discussion:</strong> With the cold junction held strictly in
              melting ice at 0°C, the parabolic calibration fit{' '}
              <span className="font-mono text-slate-100">E = a·t − b·t²</span> peaks at
              a measured neutral temperature of{' '}
              <span className="font-mono text-amber-300">
                tₙ = {formatTempC(summary.neutralTempC)}
              </span>{' '}
              (peak emf{' '}
              <span className="font-mono text-amber-300">
                E_max = {formatEmfMv(summary.maxEmfMv)}
              </span>
              , error {summary.percentErrorNeutral?.toFixed(2)}% against standard{' '}
              <span className="font-mono text-sky-300">
                tₙ₀ ≈ {summary.standardNeutralTempC.toFixed(0)}°C
              </span>
              ). Because the parabola is symmetric about its maximum, the thermo-emf
              returns to zero and reverses sign at an inversion temperature of{' '}
              <span className="font-mono text-sky-300">
                tᵢ = 2tₙ = {formatTempC(summary.inversionTempC)}
              </span>
              . Recording points beyond the maximum is essential to pin down the vertex
              accurately, and keeping the cold junction in ice throughout avoids
              baseline voltage drift.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items, explicitly highlighting cold junction in ice throughout) */}
      <PrecautionsSection items={THERMOCOUPLE_NEUTRAL_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={THERMOCOUPLE_NEUTRAL_TEXTS.vivaHeading}
        questions={THERMOCOUPLE_NEUTRAL_VIVA}
      />
    </ExperimentShell>
  );
};
