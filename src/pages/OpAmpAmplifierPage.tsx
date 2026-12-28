import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { OpAmpAmplifierGraph } from '../components/OpAmpAmplifierGraph';
import { OpAmpAmplifierSvg } from '../components/OpAmpAmplifierSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  OPAMP_AMP_PRECAUTIONS,
  OPAMP_AMP_REPORT,
  OPAMP_AMP_TEXTS,
  OPAMP_AMP_VIVA,
} from '../data/content/op-amp-inverting-non-inverting';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  OPAMP_AMP_MODES,
  OPAMP_AMP_MODE_LIST,
  OPAMP_MIN_READINGS,
  OPAMP_R1_OPTIONS,
  OPAMP_RF_PRESETS,
  OpAmpAmpMode,
  OpAmpAmpReading,
  OpAmpR1Kohm,
  computeOpAmpAmpLiveState,
  computeOpAmpAmpSummary,
  createOpAmpAmpReading,
  validateOpAmpAmpReading,
} from '../utils/opAmpAmplifier';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'op-amp-inverting-non-inverting';

export const OpAmpAmplifierPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<OpAmpAmpReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.r1Kohm.toFixed(1)}-${r.mode}-${r.rfKohm.toFixed(2)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (readings[0]?.mode ?? 'inverting') as OpAmpAmpMode,
        r1Kohm: (readings[0]?.r1Kohm ?? 1.0) as OpAmpR1Kohm,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<OpAmpAmpMode>(initialSettings.mode);
  const [r1Kohm, setR1Kohm] = useState<OpAmpR1Kohm>(initialSettings.r1Kohm);
  const [rfKohm, setRfKohm] = useState<number>(2.0);
  const [vInPeak, setVInPeak] = useState<number>(1.0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode, r1Kohm });

  const live = useMemo(
    () => computeOpAmpAmpLiveState({ powerOn, mode, r1Kohm, rfKohm, vInPeak }),
    [powerOn, mode, r1Kohm, rfKohm, vInPeak]
  );

  const validation = useMemo(() => validateOpAmpAmpReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeOpAmpAmpSummary(readings, r1Kohm),
    [readings, r1Kohm]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `±15 V Dual DC Power Supply switched ON (${OPAMP_AMP_MODES[mode].shortName}, R₁ = ${r1Kohm.toFixed(1)} kΩ).`
          : '±15 V Dual DC Power Supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: OpAmpAmpMode) => {
    setMode(nextMode);
    setStatusMessage(
      `Switched op-amp bench to ${OPAMP_AMP_MODES[nextMode].shortName} mode (${OPAMP_AMP_MODES[nextMode].phaseText}).`
    );
  };

  const handleSelectR1 = (nextR1: OpAmpR1Kohm) => {
    setR1Kohm(nextR1);
    if (readings.length > 0 && readings[0].r1Kohm !== nextR1) {
      setStatusMessage(
        'Input resistor R₁ changed after recording. Existing rows and Result stay visible and frozen under the recorded R₁.'
      );
    } else {
      setStatusMessage(`Fixed input resistor set to R₁ = ${nextR1.toFixed(1)} kΩ.`);
    }
  };

  const handleRestoreR1 = () => {
    if (summary.recordedR1Kohm !== null) {
      setR1Kohm(summary.recordedR1Kohm);
      setStatusMessage(
        `Restored recorded input resistor R₁ = ${summary.recordedR1Kohm.toFixed(1)} kΩ.`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createOpAmpAmpReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded ${OPAMP_AMP_MODES[row.mode].shortName} at R_f = ${row.rfKohm.toFixed(1)} kΩ → A_v = ${row.measuredGainSigned >= 0 ? '+' : ''}${row.measuredGainSigned.toFixed(3)} (${row.phaseDeg}°, ${row.errorPct.toFixed(2)}% error).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed gain reading row.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all op-amp amplifier readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setRfKohm(2.0);
    setVInPeak(1.0);
    setStatusMessage('Op-amp amplifier bench reset. ±15 V supply is OFF.');
  };

  const activeR1 = summary.recordedR1Kohm ?? r1Kohm;

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0) return [];
    const last = summary.sortedReadings[summary.sortedReadings.length - 1];
    const lastModeSpec = OPAMP_AMP_MODES[last.mode];
    const theoryExpr =
      last.mode === 'inverting'
        ? `A_theory = −R_f / R₁ = −(${last.rfKohm.toFixed(1)} / ${last.r1Kohm.toFixed(1)}) = ${last.theoreticalGainSigned.toFixed(3)}`
        : `A_theory = 1 + R_f / R₁ = 1 + (${last.rfKohm.toFixed(1)} / ${last.r1Kohm.toFixed(1)}) = +${last.theoreticalGainSigned.toFixed(3)}`;

    const steps: CalculationStep[] = [
      {
        title: `1. Measured Closed-Loop Gain (${lastModeSpec.shortName}, R_f = ${last.rfKohm.toFixed(1)} kΩ)`,
        expression: `A_meas = V_out / V_in = (${last.vOutSigned >= 0 ? '+' : ''}${last.vOutSigned.toFixed(3)} V) / (${last.vInPeak.toFixed(2)} V)`,
        result: `${last.measuredGainSigned >= 0 ? '+' : ''}${last.measuredGainSigned.toFixed(4)}  (φ = ${last.phaseDeg}°)`,
      },
      {
        title: '2. Theoretical Gain & Single-Point Percentage Error',
        expression: `${theoryExpr}  ⇒  % Error = |${last.measuredGainMag.toFixed(4)} − ${last.theoreticalGainMag.toFixed(4)}| / ${last.theoreticalGainMag.toFixed(4)} × 100%`,
        result: `${last.errorPct.toFixed(2)}%`,
      },
    ];

    if (
      summary.invertingStats &&
      summary.invertingStats.slope !== null &&
      summary.invertingStats.intercept !== null
    ) {
      steps.push({
        title: `3. Inverting Mode Linear Fit (|A_v| vs R_f/R₁, n = ${summary.invertingStats.count})`,
        expression: `|A_v| = ${summary.invertingStats.slope.toFixed(4)}·(R_f/R₁) ${summary.invertingStats.intercept >= 0 ? '+' : '−'} ${Math.abs(summary.invertingStats.intercept).toFixed(4)}  (Expected slope 1.000, intercept 0.000, φ = 180°)`,
        result: `Mean Error = ${summary.invertingStats.meanErrorPct.toFixed(2)}%`,
      });
    }

    if (
      summary.nonInvertingStats &&
      summary.nonInvertingStats.slope !== null &&
      summary.nonInvertingStats.intercept !== null
    ) {
      steps.push({
        title: `${steps.length + 1}. Non-Inverting Mode Linear Fit (A_v vs R_f/R₁, n = ${summary.nonInvertingStats.count})`,
        expression: `A_v = ${summary.nonInvertingStats.slope.toFixed(4)}·(R_f/R₁) ${summary.nonInvertingStats.intercept >= 0 ? '+' : '−'} ${Math.abs(summary.nonInvertingStats.intercept).toFixed(4)}  (Expected slope 1.000, intercept +1.000, φ = 0°)`,
        result: `Mean Error = ${summary.nonInvertingStats.meanErrorPct.toFixed(2)}%`,
      });
    }

    if (summary.isUnlocked && summary.meanErrorPct !== null) {
      steps.push({
        title: `${steps.length + 1}. Overall Mean Percentage Gain Error (${summary.distinctReadingsCount} Distinct Readings)`,
        expression: `Mean % Error = (Σ % Error_i) / ${summary.sortedReadings.length} across R₁ = ${activeR1.toFixed(1)} kΩ`,
        result: `${summary.meanErrorPct.toFixed(2)}%`,
      });
    }

    return steps;
  }, [summary, activeR1]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.meanErrorPct === null) return [];
    const lines = [
      `Overall mean gain error vs theory = ${summary.meanErrorPct.toFixed(2)}% across ${summary.distinctReadingsCount} distinct (Mode, R_f) settings (R₁ = ${activeR1.toFixed(1)} kΩ).`,
    ];
    const phaseParts: string[] = [];
    if (summary.phaseInversionObserved) phaseParts.push('Inverting 180° phase inversion verified');
    if (summary.nonInvertingPhaseObserved) phaseParts.push('Non-Inverting 0° in-phase output verified');
    if (phaseParts.length > 0) lines.push(`${phaseParts.join(' · ')}.`);
    return lines;
  }, [summary, activeR1]);

  const reportTableHeaders = [
    'Mode',
    'R_f (kΩ)',
    'R_f / R₁',
    'V_in (V)',
    'V_out (V)',
    'A_v (Meas)',
    'A_v (Theory)',
    'Phase',
    '% Error',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    OPAMP_AMP_MODES[r.mode].shortName,
    r.rfKohm.toFixed(1),
    r.ratio.toFixed(2),
    r.vInPeak.toFixed(2),
    `${r.vOutSigned >= 0 ? '+' : ''}${r.vOutSigned.toFixed(3)}`,
    `${r.measuredGainSigned >= 0 ? '+' : ''}${r.measuredGainSigned.toFixed(3)}`,
    `${r.theoreticalGainSigned >= 0 ? '+' : ''}${r.theoreticalGainSigned.toFixed(3)}`,
    `${r.phaseDeg}°`,
    `${r.errorPct.toFixed(2)}%`,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [];
    if (summary.invertingReadings.length > 0) {
      series.push({
        name: 'Inverting |A_v| (180°)',
        kind: 'line',
        color: '#0284c7',
        points: summary.invertingReadings.map((r) => ({ x: r.ratio, y: r.measuredGainMag })),
      });
    }
    if (summary.nonInvertingReadings.length > 0) {
      series.push({
        name: 'Non-Inverting A_v (0°)',
        kind: 'line',
        color: '#059669',
        points: summary.nonInvertingReadings.map((r) => ({ x: r.ratio, y: r.measuredGainMag })),
      });
    }
    return {
      title: `Op-Amp Measured Gain |A_v| vs R_f / R₁ (R₁ = ${activeR1.toFixed(1)} kΩ)`,
      xLabel: 'Resistor Ratio R_f / R₁',
      yLabel: 'Measured Voltage Gain |A_v|',
      series,
    };
  }, [summary.sortedReadings, summary.invertingReadings, summary.nonInvertingReadings, activeR1]);

  const phaseVerificationText = useMemo(() => {
    if (!summary.isUnlocked) return '—';
    if (summary.phaseInversionObserved && summary.nonInvertingPhaseObserved) {
      return '180° Inverted & 0° In-Phase Verified';
    }
    if (summary.phaseInversionObserved) return '180° Inverted (Inverting Verified)';
    if (summary.nonInvertingPhaseObserved) return '0° In-Phase (Non-Inverting Verified)';
    return '—';
  }, [summary.isUnlocked, summary.phaseInversionObserved, summary.nonInvertingPhaseObserved]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? '±15V ON' : 'OFF'}
        </span>
        <span className="text-sky-300">
          {OPAMP_AMP_MODES[mode].shortName} · R_f {rfKohm.toFixed(1)}k
        </span>
        <span className={live.isSaturated ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
          {powerOn
            ? `A_v ${live.measuredGainSigned >= 0 ? '+' : ''}${live.measuredGainSigned.toFixed(2)}`
            : '—'}
        </span>
        <span className="text-slate-300" data-testid="opamp-amp-mobile-progress">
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
          onClick={() => handleSelectMode(mode === 'inverting' ? 'non-inverting' : 'inverting')}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          {mode === 'inverting' ? 'Non-Inv' : 'Inv'}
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
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Op-Amp Inverting and Non-Inverting Amplifier"
      subtitle="IC 741 Closed-Loop Voltage Gain & Phase Inversion Study"
      footerFormula={OPAMP_AMP_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="opamp-amp-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {OPAMP_AMP_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Op-Amp Inverting and Non-Inverting Amplifier"
          subtitle={`IC 741 · Fixed Input Resistor R₁ = ${activeR1.toFixed(1)} kΩ`}
          tableHeading="Observation Table: IC 741 Closed-Loop Voltage Gain & Phase Measurements"
          content={OPAMP_AMP_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.meanErrorPct !== null
              ? [
                  {
                    label: 'Mean Percentage Gain Error',
                    value: `${summary.meanErrorPct.toFixed(2)}% across ${summary.distinctReadingsCount} distinct settings`,
                  },
                  {
                    label: 'Phase Relationship',
                    value: phaseVerificationText,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct gain readings to evaluate amplifier error and phase.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <OpAmpAmplifierSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Op-Amp Bench Controls — ±15 V Supply, Configuration & Feedback Network
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Dual ±15 V Power Supply */}
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. ±15 V Dual DC Power Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="opamp-amp-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? '±15 V Power ON' : 'Power OFF'}
            </button>
          </div>

          {/* 2. Amplifier Mode */}
          <div className="space-y-1.5">
            <label htmlFor="opamp-amp-mode-select" className="block text-xs font-mono text-slate-400">
              2. Amplifier Configuration Mode
            </label>
            <select
              id="opamp-amp-mode-select"
              value={mode}
              onChange={(e) => handleSelectMode(e.target.value as OpAmpAmpMode)}
              data-testid="opamp-amp-mode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {OPAMP_AMP_MODE_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Fixed Input Resistor R1 */}
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Input Resistor R₁ (Fixed per Run)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {OPAMP_R1_OPTIONS.map((rVal) => (
                <button
                  key={rVal}
                  type="button"
                  onClick={() => handleSelectR1(rVal)}
                  data-testid={`opamp-amp-r1-${rVal}`}
                  className={`py-2.5 px-3 rounded-lg font-mono text-sm font-bold border cursor-pointer transition-colors ${
                    r1Kohm === rVal
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {rVal.toFixed(1)} kΩ
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning (R1 changed after recording) */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="opamp-amp-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Input resistor R₁ changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under R₁ = {activeR1.toFixed(1)} kΩ.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreR1}
              data-testid="opamp-amp-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore R₁ = {activeR1.toFixed(1)} kΩ
            </button>
          </div>
        )}

        {/* Sliders for R_f and V_in */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          {/* Feedback Resistor R_f */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <label htmlFor="opamp-amp-rf-slider">4. Feedback Resistor R_f (1.0 – 10.0 kΩ)</label>
              <span className="text-amber-300 font-bold" data-testid="opamp-amp-rf-val">
                {rfKohm.toFixed(1)} kΩ (R_f/R₁ = {live.ratio.toFixed(2)})
              </span>
            </div>
            <input
              id="opamp-amp-rf-slider"
              type="range"
              min={1.0}
              max={10.0}
              step={0.1}
              value={rfKohm}
              onChange={(e) => setRfKohm(Number(e.target.value))}
              data-testid="opamp-amp-rf-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {OPAMP_RF_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRfKohm(preset)}
                  data-testid={`opamp-amp-rf-preset-${preset}`}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                    Math.abs(rfKohm - preset) < 0.05
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset.toFixed(1)} kΩ
                </button>
              ))}
            </div>
          </div>

          {/* Sinusoidal Input Amplitude V_in */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <label htmlFor="opamp-amp-vin-slider">5. Input Sine Peak V_in (0.20 – 2.00 V)</label>
              <span className="text-sky-300 font-bold" data-testid="opamp-amp-vin-val">
                {vInPeak.toFixed(2)} V peak
              </span>
            </div>
            <input
              id="opamp-amp-vin-slider"
              type="range"
              min={0.2}
              max={2.0}
              step={0.1}
              value={vInPeak}
              onChange={(e) => setVInPeak(Number(e.target.value))}
              data-testid="opamp-amp-vin-slider"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs font-mono pt-1">
              <span className="text-slate-400">Live Output V_out:</span>
              <span
                className={
                  !powerOn
                    ? 'text-slate-500'
                    : live.isSaturated
                      ? 'text-rose-400 font-bold'
                      : 'text-emerald-300 font-bold'
                }
                data-testid="opamp-amp-live-vout"
              >
                {powerOn
                  ? `${live.vOutSigned >= 0 ? '+' : ''}${live.vOutSigned.toFixed(3)} V (A_v = ${live.measuredGainSigned >= 0 ? '+' : ''}${live.measuredGainSigned.toFixed(3)})`
                  : 'Power OFF'}
              </span>
            </div>
          </div>
        </div>

        {/* Status / Gate Reason */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="opamp-amp-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="opamp-amp-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="opamp-amp-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record {OPAMP_AMP_MODES[mode].shortName} Reading (R_f = {rfKohm.toFixed(1)} kΩ)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="opamp-amp-readings-progress">
            Recorded readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {OPAMP_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Fixed R₁ = {activeR1.toFixed(1)} kΩ
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="opamp-amp-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">R_f (kΩ)</th>
                  <th className="py-2.5 px-3">R_f / R₁</th>
                  <th className="py-2.5 px-3">V_in (V)</th>
                  <th className="py-2.5 px-3">V_out (V)</th>
                  <th className="py-2.5 px-3">A_v = V_out/V_in</th>
                  <th className="py-2.5 px-3">Phase φ</th>
                  <th className="py-2.5 px-3">% Error</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                      No readings recorded yet. Switch the ±15 V supply ON and record at least 3 distinct (Mode, R_f) gain settings across Inverting and Non-Inverting modes.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td
                        className={`py-2 px-3 font-bold ${
                          r.mode === 'inverting' ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {OPAMP_AMP_MODES[r.mode].shortName}
                      </td>
                      <td className="py-2 px-3 text-amber-300 font-semibold">{r.rfKohm.toFixed(1)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.ratio.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-200">{r.vInPeak.toFixed(2)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">
                        {r.vOutSigned >= 0 ? '+' : ''}
                        {r.vOutSigned.toFixed(3)}
                      </td>
                      <td className="py-2 px-3 text-amber-200 font-bold">
                        {r.measuredGainSigned >= 0 ? '+' : ''}
                        {r.measuredGainSigned.toFixed(3)}
                      </td>
                      <td className="py-2 px-3 text-purple-300">{r.phaseDeg}°</td>
                      <td className="py-2 px-3 text-slate-300">{r.errorPct.toFixed(2)}%</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete ${OPAMP_AMP_MODES[r.mode].shortName} reading at R_f ${r.rfKohm.toFixed(1)} kΩ`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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

      {/* Live Gain Graph */}
      <OpAmpAmplifierGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={OPAMP_AMP_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch the ±15 V supply ON and record at least 3 distinct gain settings to compute closed-loop voltage gain, slope, and percentage error."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={OPAMP_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct (Mode, R_f) gain readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your recorded
              rows and Result stay visible and frozen under R₁ = {activeR1.toFixed(1)} kΩ.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Mean Voltage Gain Error vs Theory',
            value:
              summary.isUnlocked && summary.meanErrorPct !== null
                ? `${summary.meanErrorPct.toFixed(2)}%`
                : '—',
            subValue: summary.isUnlocked
              ? `(Across ${summary.distinctReadingsCount} distinct settings · R₁ = ${activeR1.toFixed(1)} kΩ)`
              : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'opamp-amp-result-error',
          },
          {
            label: 'Phase Relationship Observed',
            value: phaseVerificationText,
            subValue: summary.isUnlocked
              ? `(Inverting: ${summary.invertingReadings.length} pts · Non-Inverting: ${summary.nonInvertingReadings.length} pts)`
              : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'opamp-amp-result-phase',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.meanErrorPct !== null ? (
            <p>
              <strong className="text-slate-100">Amplifier Verification:</strong> Across{' '}
              {summary.distinctReadingsCount} distinct feedback resistor settings with fixed R₁ ={' '}
              {activeR1.toFixed(1)} kΩ, the IC 741 closed-loop voltage gain closely obeys{' '}
              A_v = −R_f / R₁ (180° phase inversion) and A_v = 1 + R_f / R₁ (0° in-phase), with a
              mean experimental error of {summary.meanErrorPct.toFixed(2)}%.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={OPAMP_AMP_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Op-Amp Inverting and Non-Inverting Amplifier"
        questions={OPAMP_AMP_VIVA}
      />
    </ExperimentShell>
  );
};
