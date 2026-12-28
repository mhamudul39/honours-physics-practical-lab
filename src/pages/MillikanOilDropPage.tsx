import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Droplets,
  Plus,
  Power,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import { MILLIKAN_REPORT, MILLIKAN_TEXTS, MILLIKAN_VIVA } from '../data/content/millikan';
import {
  MILLIKAN_CONSTANTS,
  MILLIKAN_DROPS,
  MILLIKAN_DROP_LIST,
  MILLIKAN_V_MAX,
  MILLIKAN_V_MIN,
  MIN_DROPS_FOR_MILLIKAN,
  MillikanDropId,
  MillikanFallMeasurement,
  MillikanReading,
  clamp,
  computeMillikanSummary,
  createMillikanReading,
  evaluateMillikanChamberState,
  isMillikanResultUnlocked,
  measureDropFallTime,
  roundTo,
  validateMillikanReading,
} from '../utils/millikanOilDrop';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { MillikanOilDropSvg } from '../components/MillikanOilDropSvg';
import { MillikanGraphSection } from '../components/MillikanGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import {
  CalculationSection,
  CalculationStep,
} from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

interface MillikanOilDropPageProps {
  onBackHome: () => void;
}

const SLUG = 'millikans-oil-drop';

export const MillikanOilDropPage: React.FC<MillikanOilDropPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        dropId: 'drop-1' as MillikanDropId,
        plateVoltageV: 180.0,
        fallMeasurement: null as MillikanFallMeasurement | null,
      }),
    []
  );

  const [dropId, setDropId] = useState<MillikanDropId>(initialSettings.dropId);
  // Electric field always starts OFF (including after reload)
  const [fieldOn, setFieldOn] = useState<boolean>(false);
  const [plateVoltageV, setPlateVoltageV] = useState<number>(
    initialSettings.plateVoltageV
  );
  const [fallMeasurement, setFallMeasurement] =
    useState<MillikanFallMeasurement | null>(initialSettings.fallMeasurement);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<MillikanReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    dropId,
    plateVoltageV,
    fallMeasurement,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const activeFall =
    fallMeasurement && fallMeasurement.dropId === dropId
      ? fallMeasurement
      : null;

  const state = useMemo(
    () => evaluateMillikanChamberState(dropId, fieldOn, plateVoltageV),
    [dropId, fieldOn, plateVoltageV]
  );

  const liveValidation = useMemo(
    () => validateMillikanReading(state, activeFall, readings),
    [state, activeFall, readings]
  );

  const summary = useMemo(() => computeMillikanSummary(readings), [readings]);
  const resultUnlocked = isMillikanResultUnlocked(summary);
  const activeDrop = MILLIKAN_DROPS[dropId];

  const recordedDropIds = useMemo(
    () => new Set(readings.map((r) => r.dropId)),
    [readings]
  );

  const handleSelectDrop = (nextDrop: MillikanDropId) => {
    setDropId(nextDrop);
    // Switch field OFF automatically when picking a fresh drop so the student measures t_f first
    setFieldOn(false);
    setPlateVoltageV(180.0);
    if (fallMeasurement?.dropId !== nextDrop) {
      setFallMeasurement(null);
    }
    setWarningMsg(null);
  };

  const handleToggleField = () => {
    setFieldOn((prev) => !prev);
    setWarningMsg(null);
  };

  const handleMeasureFallTime = () => {
    if (fieldOn) {
      setWarningMsg(
        'Switch Electric Field OFF first so the oil drop falls freely under gravity alone to measure terminal fall time t_f.'
      );
      return;
    }
    const measured = measureDropFallTime(dropId);
    setFallMeasurement(measured);
    setWarningMsg(null);
  };

  const handleSetVoltage = (nextV: number) => {
    setPlateVoltageV(
      roundTo(clamp(nextV, MILLIKAN_V_MIN, MILLIKAN_V_MAX), 1)
    );
    setWarningMsg(null);
  };

  const handleFineTuneBalance = () => {
    if (!activeFall) {
      setWarningMsg(
        `Measure terminal fall time t_f for ${activeDrop.label} with Electric Field OFF before balancing plate voltage V.`
      );
      return;
    }
    if (!fieldOn) {
      setWarningMsg(
        'Cannot balance the drop while Electric Field is OFF. Switch Electric Field ON first.'
      );
      return;
    }
    const roundedTarget = Math.round(state.trueBalanceVoltageV * 2) / 2;
    setPlateVoltageV(clamp(roundedTarget, MILLIKAN_V_MIN, MILLIKAN_V_MAX));
    setWarningMsg(null);
  };

  const handleResetChamber = () => {
    setFieldOn(false);
    setPlateVoltageV(180.0);
    setFallMeasurement(null);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateMillikanReading(state, activeFall, readings);
    if (!check.allowed || !activeFall) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(null);
    const seq = nextSeqRef.current++;
    const id = `mod-${Date.now()}-${seq}`;
    const row = createMillikanReading(id, readings.length + 1, state, activeFall);
    setReadings((prev) => [...prev, { ...row, index: prev.length + 1 }]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, index: idx + 1 }))
    );
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  // Step-by-step calculation strictly from actual recorded readings
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const steps: CalculationStep[] = readings.map((r) => {
      const mE15 = r.effectiveMassKg / 1e-15;
      return {
        title: `Drop #${r.index} (${MILLIKAN_DROPS[r.dropId].label}: t_f = ${r.fallTimeS.toFixed(2)} s, V = ${r.balanceVoltageV.toFixed(1)} V)`,
        expression: `v_f = 0.50 / ${r.fallTimeS.toFixed(2)} = ${r.terminalVelocityMmS.toFixed(3)} mm/s  ⇒  r = ${r.radiusUm.toFixed(3)} µm,  m = ${mE15.toFixed(3)} × 10⁻¹⁵ kg  ⇒  q = m·g·d / V`,
        result: `q_${r.index} = ${r.chargeE19.toFixed(3)} × 10⁻¹⁹ C`,
      };
    });

    if (
      !resultUnlocked ||
      summary.elementaryChargeFromStepE19 === null ||
      summary.meanElementaryChargeE19 === null ||
      summary.percentError === null
    ) {
      steps.push({
        title: 'Charge Quantization Steps, Mean e = mean(q/n) & Error — Pending',
        expression: `Record at least ${MIN_DROPS_FOR_MILLIKAN} distinct oil drops (current: ${summary.distinctCount}/${MIN_DROPS_FOR_MILLIKAN}) to unlock charge plateaus, integer multiples n, mean elementary charge e = mean(q/n), and percentage error.`,
        result: 'Locked',
      });
      return steps;
    }

    const levelList = summary.levels
      .map((l) => `${l.meanChargeE19.toFixed(3)}`)
      .join(', ');
    const stepList = summary.stepSizesE19
      .map((s) => `${s.toFixed(3)}`)
      .join(', ');

    steps.push({
      title: `Quantization Charge Levels & Smallest Step Δq_min (${summary.levels.length} plateaus)`,
      expression: `Levels (×10⁻¹⁹ C): [${levelList}]   ⇒   Consecutive Steps Δq: [${stepList}]  ⇒  Smallest step Δq_min = ${summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C (used to assign n_i = round(q_i / Δq_min))`,
      result: `Δq_min = ${summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C`,
    });

    const qOverNTerms = readings
      .map((r) => {
        const n = summary.inferredMultiples[r.id] ?? 1;
        return `${r.chargeE19.toFixed(3)}/${n}`;
      })
      .join(' + ');

    steps.push({
      title: `Elementary Charge e from Mean (q / n) across ${summary.distinctCount} Drops`,
      expression: `e = (1 / ${summary.distinctCount}) · (${qOverNTerms}) × 10⁻¹⁹ C`,
      result: `e = ${summary.meanElementaryChargeE19.toFixed(3)} × 10⁻¹⁹ C`,
    });

    const stdE19 = MILLIKAN_CONSTANTS.standardElementaryChargeC / 1e-19;
    steps.push({
      title: 'Percentage Error vs Standard Elementary Charge e₀',
      expression: `% Error = |e − e₀| / e₀ × 100% = |${summary.meanElementaryChargeE19.toFixed(3)} − ${stdE19.toFixed(3)}| / ${stdE19.toFixed(3)} × 100%`,
      result: `${summary.percentError.toFixed(2)}%`,
    });

    return steps;
  }, [readings, resultUnlocked, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.meanElementaryChargeE19 === null ||
      summary.elementaryChargeFromStepE19 === null ||
      summary.percentError === null
    ) {
      return [];
    }
    const stdE19 = MILLIKAN_CONSTANTS.standardElementaryChargeC / 1e-19;
    return [
      `Distinct Oil Drops Measured: ${summary.distinctCount} drops across ${summary.levels.length} discrete charge plateaus`,
      `Elementary Charge from Mean (q/n): e = ${summary.meanElementaryChargeE19.toFixed(3)} × 10⁻¹⁹ C (smallest plateau step Δq_min = ${summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C)`,
      `Standard Elementary Charge Reference (e₀): ${stdE19.toFixed(3)} × 10⁻¹⁹ C  ·  Percentage Error = |e − e₀| / e₀ × 100% = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [resultUnlocked, summary]);

  // Direct PDF Report Graph Series & Auto-Scaled Domain
  const printGraphXMax = Math.max(6, readings.length + 1);
  const printGraphYMax = useMemo(() => {
    if (readings.length === 0) return 10;
    const maxQ = Math.max(...readings.map((r) => r.chargeE19));
    return Math.max(6, Math.ceil((maxQ * 1.2) / 2) * 2);
  }, [readings]);

  const printGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Oil Drop Charge q (×10⁻¹⁹ C)',
        kind: 'scatter',
        color: '#b45309',
        points: readings.map((r) => ({ x: r.index, y: r.chargeE19 })),
      },
    ];
    if (
      resultUnlocked &&
      summary.meanElementaryChargeE19 !== null &&
      readings.length > 0
    ) {
      const eMean = summary.meanElementaryChargeE19;
      series.push({
        name: `1e Quantization Level (mean q/n = ${eMean.toFixed(3)} × 10⁻¹⁹ C)`,
        kind: 'line',
        color: '#047857',
        points: [
          { x: 0, y: eMean },
          { x: printGraphXMax, y: eMean },
        ],
      });
    }
    return series;
  }, [
    readings,
    resultUnlocked,
    summary.meanElementaryChargeE19,
    printGraphXMax,
  ]);

  const stdE19 = MILLIKAN_CONSTANTS.standardElementaryChargeC / 1e-19;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={MILLIKAN_TEXTS.title}
      subtitle={MILLIKAN_TEXTS.subtitle}
      printButtonLabel={MILLIKAN_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="r = √[9ηv_f / (2(ρ_oil − ρ_air)g)]   ·   q = m g d / V = n·e"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="millikan-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{MILLIKAN_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={MILLIKAN_TEXTS.title}
          subtitle={MILLIKAN_TEXTS.subtitle}
          tableHeading={MILLIKAN_TEXTS.tableHeading}
          content={MILLIKAN_REPORT}
          columns={[
            '#',
            'Drop',
            't_f (s)',
            'r (µm)',
            'm (×10⁻¹⁵ kg)',
            'Balance V (V)',
            'q (×10⁻¹⁹ C)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            MILLIKAN_DROPS[r.dropId].shortLabel,
            r.fallTimeS.toFixed(2),
            r.radiusUm.toFixed(3),
            (r.effectiveMassKg / 1e-15).toFixed(3),
            r.balanceVoltageV.toFixed(1),
            r.chargeE19.toFixed(3),
          ])}
          graph={{
            title: 'Millikan Oil Drop Graph: Measured Charge q (×10⁻¹⁹ C) by Drop',
            xLabel: 'Measured Oil Drop',
            yLabel: 'Measured Charge q (×10⁻¹⁹ C)',
            xDomain: [0, printGraphXMax],
            yDomain: [0, printGraphYMax],
            emptyNote:
              'Measure terminal fall time (field OFF) and balancing voltage (field ON) for at least 5 distinct oil drops to display charge quantization steps and determine e.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Elementary Charge e = mean(q/n)',
              value:
                resultUnlocked && summary.meanElementaryChargeE19 !== null
                  ? `${summary.meanElementaryChargeE19.toFixed(3)} × 10⁻¹⁹ C`
                  : '—',
            },
            {
              label: 'Standard Elementary Charge Reference (e₀)',
              value: resultUnlocked ? `${stdE19.toFixed(3)} × 10⁻¹⁹ C` : '—',
            },
            {
              label: 'Percentage Error (|e − e₀| / e₀)',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Distinct Oil Drops',
              value: `${summary.distinctCount}/${MIN_DROPS_FOR_MILLIKAN}`,
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span
              className={
                state.isBalanced
                  ? 'text-emerald-300 font-semibold'
                  : !fieldOn
                  ? 'text-amber-300'
                  : 'text-sky-300'
              }
            >
              v {state.netVelocityMmS > 0 ? '+' : ''}
              {state.netVelocityMmS.toFixed(3)} mm/s
            </span>
            <span className="text-slate-300">{activeDrop.shortLabel}</span>
            <span className="text-sky-300">
              {fieldOn ? `${plateVoltageV.toFixed(1)} V` : 'Field OFF'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fieldOn ? handleFineTuneBalance : handleMeasureFallTime}
              data-testid="millikan-mobile-action"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 cursor-pointer whitespace-nowrap"
            >
              {fieldOn ? (
                <>
                  <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Balance V</span>
                </>
              ) : (
                <>
                  <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Time t_f</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="millikan-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{MILLIKAN_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {MILLIKAN_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            d = {MILLIKAN_CONSTANTS.plateSeparationMm.toFixed(1)} mm · s = {MILLIKAN_CONSTANTS.fallDistanceMm.toFixed(2)} mm · ρ_oil = {MILLIKAN_CONSTANTS.oilDensityKgM3} kg/m³ · η = 1.81×10⁻⁵ Pa·s
          </span>
        </div>

        <MillikanOilDropSvg state={state} fallMeasurement={activeFall} />
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="simulation" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Interactive Simulation Controls
          </h2>
          <button
            type="button"
            onClick={handleResetChamber}
            data-testid="millikan-reset-chamber"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Chamber
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Live Status Cards (NEVER leak trueChargeN, trueBalanceVoltageV, or 1.602!) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Droplets className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Oil Drop Vertical Velocity (v)</span>
              </div>
              <div
                data-testid="millikan-live-velocity"
                className={`mt-1 text-xl font-mono font-bold tabular-nums ${
                  state.isBalanced
                    ? 'text-emerald-300'
                    : !fieldOn
                    ? 'text-amber-300'
                    : 'text-sky-300'
                }`}
              >
                {state.netVelocityMmS > 0 ? '+' : ''}
                {state.netVelocityMmS.toFixed(3)} mm/s
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {!fieldOn
                  ? 'Falling steadily under gravity (Field OFF)'
                  : state.isBalanced
                  ? 'Balanced motionless — ready to record'
                  : state.motionState === 'falling'
                  ? 'Falling downward — increase voltage V'
                  : 'Rising upward — decrease voltage V'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Timer className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Stokes Fall Measurement (Field OFF)</span>
              </div>
              <div
                data-testid="millikan-live-falltime"
                className={`mt-1 text-xl font-mono font-bold tabular-nums ${
                  activeFall ? 'text-emerald-300' : 'text-slate-400'
                }`}
              >
                {activeFall ? `t_f = ${activeFall.fallTimeS.toFixed(2)} s` : 'Not timed'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                {activeFall
                  ? `r = ${activeFall.radiusUm.toFixed(3)} μm · m = ${(activeFall.effectiveMassKg / 1e-15).toFixed(3)}×10⁻¹⁵ kg`
                  : `Measure fall across s = ${MILLIKAN_CONSTANTS.fallDistanceMm.toFixed(2)} mm`}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Parallel-Plate Electric Field</span>
                <span
                  data-testid="millikan-field-status"
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded ${
                    fieldOn
                      ? 'bg-sky-500/15 text-sky-300 border border-sky-500/35'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                  }`}
                >
                  {fieldOn ? 'FIELD ON' : 'FIELD OFF'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleField}
                data-testid="millikan-toggle-field"
                aria-pressed={fieldOn}
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  fieldOn
                    ? 'border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                    : 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
                {fieldOn ? 'Switch Field OFF (Gravity Fall)' : 'Switch Field ON (Balance V)'}
              </button>
            </div>
          </div>

          {/* 1. Select Oil Drop (6 distinct drops — NEVER leaks r, n, or V_bal!) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-200">
                1. Select an Illuminated Oil Drop in the Chamber
              </span>
              <span className="text-xs text-slate-400">
                Measure at least {MIN_DROPS_FOR_MILLIKAN} distinct drops to observe charge quantization
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MILLIKAN_DROP_LIST.map((spec) => {
                const active = spec.id === dropId;
                const alreadySaved = recordedDropIds.has(spec.id);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleSelectDrop(spec.id)}
                    data-testid={`millikan-drop-${spec.id}`}
                    aria-pressed={active}
                    className={`min-h-[54px] px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : alreadySaved
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400'
                        : 'border-slate-700/90 bg-[#0b1120] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: spec.dotHex }}
                          aria-hidden="true"
                        />
                        {spec.label}
                      </span>
                      {alreadySaved && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {spec.visualNote}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Field OFF — Measure Terminal Fall Time t_f (Stokes Law) */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <Timer className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>2. Field OFF — Measure Terminal Fall Time (t_f across 0.50 mm)</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Determines terminal velocity v_f = s / t_f, Stokes radius r, and effective mass m before applying electric field.
                </p>
              </div>
              <button
                type="button"
                onClick={handleMeasureFallTime}
                aria-disabled={fieldOn}
                data-testid="millikan-measure-fall"
                className={`sm:shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  fieldOn
                    ? 'border-slate-700 bg-slate-800/60 text-slate-400'
                    : activeFall
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                }`}
              >
                <Timer className="w-4 h-4" aria-hidden="true" />
                {activeFall ? 'Re-measure Fall Time (t_f)' : 'Measure Fall Time (t_f)'}
              </button>
            </div>

            {activeFall ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-mono">
                <div className="rounded-md border border-slate-800 bg-[#111827] px-3 py-2">
                  <div className="text-slate-400 font-sans text-[11px]">
                    Fall Time &amp; Terminal Velocity
                  </div>
                  <div className="text-slate-200 mt-0.5 tabular-nums">
                    t_f = {activeFall.fallTimeS.toFixed(2)} s · v_f = {(activeFall.terminalVelocityMS * 1000).toFixed(3)} mm/s
                  </div>
                </div>
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                  <div className="text-slate-400 font-sans text-[11px]">
                    Stokes Radius (r)
                  </div>
                  <div
                    data-testid="millikan-measured-radius"
                    className="text-emerald-300 font-semibold mt-0.5 tabular-nums"
                  >
                    r = {activeFall.radiusUm.toFixed(3)} μm
                  </div>
                </div>
                <div className="rounded-md border border-sky-500/30 bg-sky-500/5 px-3 py-2">
                  <div className="text-slate-400 font-sans text-[11px]">
                    Effective Mass m = (4/3)πr³Δρ
                  </div>
                  <div
                    data-testid="millikan-measured-mass"
                    className="text-sky-300 font-semibold mt-0.5 tabular-nums"
                  >
                    {(activeFall.effectiveMassKg / 1e-15).toFixed(3)} × 10⁻¹⁵ kg
                  </div>
                </div>
              </div>
            ) : (
              <div
                data-testid="millikan-fall-missing-note"
                className="text-xs text-amber-300/90 flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {fieldOn
                    ? 'Electric Field is ON — switch Field OFF to measure free-fall time t_f for this drop.'
                    : `Click "Measure Fall Time (t_f)" to time ${activeDrop.label} across the 0.50 mm reticule.`}
                </span>
              </div>
            )}
          </div>

          {/* 3. Field ON — High-Voltage Plate Control */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="millikan-voltage-slider"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200"
              >
                <Zap className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>3. Field ON — Adjust Plate Voltage V (0 – 650 V) to Balance Drop (v = 0)</span>
              </label>
              <span
                data-testid="millikan-voltage-readout"
                className={`text-sm font-mono font-semibold tabular-nums ${
                  fieldOn ? 'text-sky-300' : 'text-slate-400'
                }`}
              >
                V = {plateVoltageV.toFixed(1)} V {fieldOn ? '(Applied)' : '(Field OFF)'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                id="millikan-voltage-slider"
                data-testid="millikan-voltage-slider"
                type="range"
                min={MILLIKAN_V_MIN}
                max={MILLIKAN_V_MAX}
                step={0.5}
                value={plateVoltageV}
                onChange={(e) => handleSetVoltage(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[-20, -5, -0.5, 0.5, 5, 20].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => handleSetVoltage(plateVoltageV + delta)}
                    className="min-h-[34px] px-2.5 py-1 text-xs font-mono rounded-md border border-slate-700 bg-[#0b1120] text-slate-200 hover:border-sky-500/40 cursor-pointer tabular-nums"
                  >
                    {delta > 0 ? `+${delta}` : delta} V
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleFineTuneBalance}
                data-testid="millikan-balance-v"
                aria-disabled={!fieldOn || !activeFall}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  fieldOn && activeFall
                    ? 'border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Fine-Tune V to Balance (v = 0)
              </button>
            </div>
          </div>

          {/* Add Reading Action Row — never a silent dead button! */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="millikan-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                liveValidation.allowed
                  ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {MILLIKAN_TEXTS.addReadingButton}
            </button>

            {!liveValidation.allowed &&
              liveValidation.warning &&
              !/duplicate|already recorded/i.test(liveValidation.warning) && (
                <span
                  data-testid="millikan-add-disabled-reason"
                  className="text-xs text-amber-300/90 leading-snug"
                >
                  {liveValidation.warning}
                </span>
              )}
          </div>

          {/* Explicit Click Alert */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="millikan-warning"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {MILLIKAN_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              Distinct drops: {summary.distinctCount}/{MIN_DROPS_FOR_MILLIKAN} min
            </span>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse"
              data-testid="millikan-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1526] text-[11px] sm:text-xs font-mono tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Drop</th>
                  <th className="py-2.5 px-3">Fall Time t_f (s)</th>
                  <th className="py-2.5 px-3">Radius r (µm)</th>
                  <th className="py-2.5 px-3">Mass m (×10⁻¹⁵ kg)</th>
                  <th className="py-2.5 px-3">Balance V (V)</th>
                  <th className="py-2.5 px-3">Charge q (×10⁻¹⁹ C)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-xs sm:text-sm tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-7 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No oil drops recorded yet. With Electric Field OFF, measure fall time t_f, then switch Field ON, balance the drop (v = 0), and click &quot;Add Reading&quot; for at least {MIN_DROPS_FOR_MILLIKAN} distinct drops.
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-3 font-sans text-slate-200">
                        {MILLIKAN_DROPS[r.dropId].shortLabel}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.fallTimeS.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300">
                        {r.radiusUm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {(r.effectiveMassKg / 1e-15).toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.balanceVoltageV.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-amber-300">
                        {r.chargeE19.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graph — Charge q vs Drop Number showing Quantization Steps */}
      <MillikanGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={MILLIKAN_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 5 distinct drops */}
      <ResultSection
        readingsCount={summary.distinctCount}
        minReadings={MIN_DROPS_FOR_MILLIKAN}
        locked={!resultUnlocked}
        requirementLabel="distinct oil drops"
        items={[
          {
            label: 'Elementary Charge e = Mean (q / n)',
            value:
              resultUnlocked && summary.meanElementaryChargeE19 !== null
                ? `${summary.meanElementaryChargeE19.toFixed(3)} × 10⁻¹⁹ C`
                : '—',
            subValue:
              resultUnlocked && summary.elementaryChargeFromStepE19 !== null
                ? `(Smallest step Δq_min = ${summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C)`
                : undefined,
            tone: 'amber',
            testId: 'millikan-result-e',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue: resultUnlocked
              ? `(|e − e₀| / e₀, Ref e₀ = ${stdE19.toFixed(3)} × 10⁻¹⁹ C)`
              : undefined,
            tone: 'emerald',
            testId: 'millikan-result-error',
          },
          {
            label: 'Distinct Oil Drops',
            value: `${summary.distinctCount}/${MIN_DROPS_FOR_MILLIKAN}`,
            tone: 'slate',
            testId: 'millikan-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.meanElementaryChargeE19 !== null &&
          summary.elementaryChargeFromStepE19 !== null &&
          summary.percentError !== null ? (
            <p>
              <strong>Verification Summary:</strong> Across {summary.distinctCount} distinct oil drops, the measured electric charges cluster onto {summary.levels.length} discrete horizontal plateaus (smallest step Δq_min = {summary.elementaryChargeFromStepE19.toFixed(3)} × 10⁻¹⁹ C). Averaging q/n across all drops yields elementary charge <strong>e = {summary.meanElementaryChargeE19.toFixed(3)} × 10⁻¹⁹ C</strong>, confirming charge quantization (q = n·e) and agreeing with standard reference e₀ = {stdE19.toFixed(3)} × 10⁻¹⁹ C within {summary.percentError.toFixed(2)}% error (|e − e₀| / e₀ × 100%).
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={MILLIKAN_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={MILLIKAN_TEXTS.vivaHeading}
        questions={MILLIKAN_VIVA}
      />
    </ExperimentShell>
  );
};
