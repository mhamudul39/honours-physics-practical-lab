import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Thermometer,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { ThermistorTempGraph } from '../components/ThermistorTempGraph';
import { ThermistorTempSvg } from '../components/ThermistorTempSvg';
import {
  THERMISTOR_PRECAUTIONS,
  THERMISTOR_REPORT,
  THERMISTOR_TEXTS,
  THERMISTOR_VIVA,
} from '../data/content/thermistor-temperature-coefficient';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  THERMISTOR_LIST,
  THERMISTOR_TYPES,
  THERM_MIN_READINGS,
  THERM_T0_K,
  THERM_TEMP_MAX_C,
  THERM_TEMP_MIN_C,
  ThermistorReading,
  ThermistorTypeId,
  computeThermistorLiveState,
  computeThermistorSummary,
  createThermistorReading,
  makeThermistorSetupSignature,
  roundTo,
  validateThermistorReading,
} from '../utils/thermistorTemp';

const EXPERIMENT_ID = 'thermistor-temperature-coefficient';

export const ThermistorTempPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<ThermistorReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|T=${r.tempC.toFixed(1)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        thermistorId: (readings[0]?.thermistorId ?? 'ntc-10k') as ThermistorTypeId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Heater & Ohmmeter ALWAYS start OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [thermistorId, setThermistorId] = useState<ThermistorTypeId>(
    THERMISTOR_TYPES[initialSettings.thermistorId] ? initialSettings.thermistorId : 'ntc-10k'
  );
  const [tempC, setTempC] = useState<number>(30);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { thermistorId });

  const live = useMemo(
    () => computeThermistorLiveState({ powerOn, thermistorId, tempC }),
    [powerOn, thermistorId, tempC]
  );

  const currentSig = useMemo(() => makeThermistorSetupSignature(thermistorId), [thermistorId]);
  const validation = useMemo(() => validateThermistorReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeThermistorSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeSpec = THERMISTOR_TYPES[thermistorId];
  const recordedSpec = summary.recordedThermistorId
    ? THERMISTOR_TYPES[summary.recordedThermistorId]
    : activeSpec;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Water Bath Heater & Ohmmeter ON (${activeSpec.shortLabel}). Record resistance R across 30 °C – 90 °C.`
          : 'Heater & Ohmmeter switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectThermistor = (id: ThermistorTypeId) => {
    setThermistorId(id);
    const nextSig = makeThermistorSetupSignature(id);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Thermistor probe changed after recording. Existing rows and Result stay visible and frozen under the recorded probe.'
      );
    } else {
      setStatusMessage(`Selected ${THERMISTOR_TYPES[id].name}.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (!summary.recordedThermistorId) return;
    setThermistorId(summary.recordedThermistorId);
    setStatusMessage(`Restored recorded probe: ${THERMISTOR_TYPES[summary.recordedThermistorId].shortLabel}.`);
  };

  const adjustTemp = (delta: number) => {
    setTempC((prev) =>
      roundTo(Math.min(THERM_TEMP_MAX_C, Math.max(THERM_TEMP_MIN_C, prev + delta)), 1)
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record temperature reading yet.');
      return;
    }
    const row = createThermistorReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded T = ${row.tempC.toFixed(1)} °C (${row.tempK.toFixed(2)} K): R = ${row.resistanceOhm.toFixed(1)} Ω, ln(R) = ${row.lnR.toFixed(4)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all recorded thermistor readings.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setTempC(30);
    setStatusMessage('Reset water bath workbench. Heater & Ohmmeter are OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || !summary.fit || summary.measuredBetaK === null) return [];
    return [
      {
        title: `1. Linear Regression of ln(R) vs 1000/T (${summary.distinctReadingsCount} Temperatures)`,
        expression: `ln(R) = ${summary.fit.slopePer1000K.toFixed(5)} · (1000/T) + (${summary.fit.intercept.toFixed(4)})   [R² = ${summary.fit.rSquared.toFixed(6)}]`,
        result: `Slope = ${summary.fit.slopePer1000K.toFixed(5)}`,
      },
      {
        title: '2. Material Constant B = Slope × 1000',
        expression: `B = ${summary.fit.slopePer1000K.toFixed(5)} × 1000 K`,
        result: `${summary.measuredBetaK.toFixed(1)} K`,
      },
      {
        title: `3. Temperature Coefficient α = −B / T₀² at T₀ = ${THERM_T0_K} K (25 °C)`,
        expression: `α = −${summary.measuredBetaK.toFixed(1)} / (${THERM_T0_K})² = −${summary.measuredBetaK.toFixed(1)} / ${(THERM_T0_K * THERM_T0_K).toFixed(1)}`,
        result: `${summary.measuredAlphaRefPerK!.toFixed(5)} K⁻¹ (${summary.measuredAlphaRefPctPerK!.toFixed(2)} %/K)`,
      },
      {
        title: '4. Percentage Error vs Reference Material Constant B',
        expression: `|${summary.measuredBetaK.toFixed(1)} − ${summary.referenceBetaK}| / ${summary.referenceBetaK} × 100%`,
        result: `${summary.pctErrorBeta!.toFixed(2)}%`,
      },
    ];
  }, [summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.measuredBetaK === null) return [];
    return [
      `Material Constant B = ${summary.measuredBetaK.toFixed(1)} K (Reference: ${summary.referenceBetaK} K, Error: ${summary.pctErrorBeta!.toFixed(2)}%).`,
      `Temperature Coefficient at 25 °C: α = ${summary.measuredAlphaRefPerK!.toFixed(5)} K⁻¹ (${summary.measuredAlphaRefPctPerK!.toFixed(2)} %/K).`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Temp t (°C)',
    'Temp T (K)',
    '1000/T (K⁻¹)',
    'Resistance R (Ω)',
    'ln(R)',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    r.tempC.toFixed(1),
    r.tempK.toFixed(2),
    r.invT1000.toFixed(4),
    r.resistanceOhm.toFixed(1),
    r.lnR.toFixed(4),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Thermistor ln(R) vs 1000/T — ${recordedSpec.shortLabel}`,
      xLabel: 'Reciprocal Temperature 1000/T (K⁻¹)',
      yLabel: 'ln(R)',
      series: [
        {
          name: 'Recorded ln(R)',
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({ x: r.invT1000, y: r.lnR })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedSpec.shortLabel]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-amber-300">T={live.tempC.toFixed(0)}°C</span>
        <span className="text-emerald-300">
          R={powerOn && live.resistanceOhm !== null ? `${live.resistanceOhm.toFixed(0)}Ω` : '—'}
        </span>
        <span className="text-slate-300" data-testid="th-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => adjustTemp(10)}
          className="px-2 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          +10°C
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record ({live.tempC.toFixed(0)}°C)
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={THERMISTOR_TEXTS.title}
      subtitle="NTC Resistance–Temperature Law, Material Constant B & Temperature Coefficient α"
      footerFormula={THERMISTOR_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="th-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {THERMISTOR_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={THERMISTOR_TEXTS.title}
          subtitle={recordedSpec.name}
          tableHeading="Observation Table: NTC Thermistor Resistance R vs Temperature T"
          content={THERMISTOR_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.measuredBetaK !== null
              ? [
                  {
                    label: 'Material Constant B',
                    value: `${summary.measuredBetaK.toFixed(1)} K (Ref ${summary.referenceBetaK} K, Error ${summary.pctErrorBeta!.toFixed(2)}%)`,
                  },
                  {
                    label: 'Temperature Coefficient α (at 25 °C)',
                    value: `${summary.measuredAlphaRefPerK!.toFixed(5)} K⁻¹ (${summary.measuredAlphaRefPctPerK!.toFixed(2)} %/K)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥ 3 distinct temperatures to compute B and α.',
                  },
                ]
          }
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20">
        <ThermistorTempSvg live={live} />
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Water Bath &amp; Ohmmeter</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="th-power-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {powerOn ? 'Heater & Meter: ON' : 'Heater & Meter: OFF'}
            </button>
            <button
              type="button"
              onClick={handleResetWorkbench}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-300 bg-slate-900 border border-slate-700 hover:border-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {summary.setupMismatch && summary.recordedThermistorId && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="th-setup-mismatch"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Thermistor probe changed after recording. Existing table and Result remain frozen under{' '}
                <strong>{recordedSpec.shortLabel}</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="th-restore-setup"
              className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            1. Select NTC Thermistor Probe
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {THERMISTOR_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectThermistor(t.id)}
                data-testid={`th-probe-${t.id}`}
                className={`px-3 py-2 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer ${
                  thermistorId === t.id
                    ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div>{t.shortLabel}</div>
                <div className="text-[10px] text-slate-400">R₀ = {t.r0Ohm} Ω at 25 °C</div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-amber-400" aria-hidden="true" />
              2. Water Bath Temperature:{' '}
              <strong className="text-amber-300" data-testid="th-temp-value">
                {live.tempC.toFixed(1)} °C ({live.tempK.toFixed(2)} K)
              </strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustTemp(-5)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −5 °C
              </button>
              <button
                type="button"
                onClick={() => adjustTemp(5)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                +5 °C
              </button>
              <button
                type="button"
                onClick={() => adjustTemp(10)}
                data-testid="th-step-plus10"
                className="px-2 py-1 rounded bg-sky-950/80 border border-sky-500/50 text-xs font-mono text-sky-200 font-bold cursor-pointer"
              >
                +10 °C
              </button>
            </div>
          </div>

          <input
            type="range"
            min={THERM_TEMP_MIN_C}
            max={THERM_TEMP_MAX_C}
            step={1}
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
            aria-label="Water bath temperature in degrees Celsius"
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="th-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Reading (T = {live.tempC.toFixed(1)} °C)
            </button>
            <span className="text-xs font-mono text-slate-400" data-testid="th-progress-counter">
              {summary.totalReadings} recorded · min {THERM_MIN_READINGS} distinct
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="th-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Table</h2>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton
              onConfirm={handleClearReadings}
              count={readings.length}
              label="Clear Table"
            />
          )}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Temp t (°C)</th>
                <th className="py-2.5 px-3">Temp T (K)</th>
                <th className="py-2.5 px-3">1000/T (K⁻¹)</th>
                <th className="py-2.5 px-3">Resistance R (Ω)</th>
                <th className="py-2.5 px-3">ln(R)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="th-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No readings recorded yet. Switch Heater &amp; Ohmmeter ON and record resistance across at least 3 temperatures.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">{r.tempC.toFixed(1)}</td>
                    <td className="py-2 px-3">{r.tempK.toFixed(2)}</td>
                    <td className="py-2 px-3 text-sky-300">{r.invT1000.toFixed(4)}</td>
                    <td className="py-2 px-3 text-emerald-300 font-bold">{r.resistanceOhm.toFixed(1)}</td>
                    <td className="py-2 px-3">{r.lnR.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading ${idx + 1}`}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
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

      <ThermistorTempGraph summary={summary} />

      <CalculationSection
        formula={THERMISTOR_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Material Constant B & Coefficient α)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${THERM_MIN_READINGS} distinct temperatures to compute B and α.`
        }
      />

      <ResultSection
        readingsCount={summary.sortedReadings.length}
        minReadings={THERM_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${THERM_MIN_READINGS} distinct temperatures to unlock thermistor results.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded probe ({recordedSpec.shortLabel}). Restore setup to add more
              readings.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Material Constant B',
            value:
              summary.isUnlocked && summary.measuredBetaK !== null
                ? `${summary.measuredBetaK.toFixed(1)} K`
                : '—',
            subValue:
              summary.isUnlocked && summary.referenceBetaK !== null
                ? `Ref ${summary.referenceBetaK} K · Error: ${summary.pctErrorBeta!.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'th-result-beta',
          },
          {
            label: 'Temp Coefficient α (25 °C)',
            value:
              summary.isUnlocked && summary.measuredAlphaRefPerK !== null
                ? `${summary.measuredAlphaRefPerK.toFixed(5)} K⁻¹`
                : '—',
            subValue:
              summary.isUnlocked && summary.measuredAlphaRefPctPerK !== null
                ? `${summary.measuredAlphaRefPctPerK.toFixed(2)} %/K (α = −B / T₀²)`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'th-result-alpha',
          },
          {
            label: 'Linearity Fit R²',
            value:
              summary.isUnlocked && summary.fit ? summary.fit.rSquared.toFixed(6) : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Slope = ${summary.fit.slopePer1000K.toFixed(4)} per (1000/T)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'th-result-r2',
          },
        ]}
      />

      <PrecautionsSection items={THERMISTOR_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Thermistor Temperature Coefficient"
        questions={THERMISTOR_VIVA}
      />
    </ExperimentShell>
  );
};
