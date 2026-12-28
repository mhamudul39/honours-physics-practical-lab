import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
  Zap,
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
import { ThomsonEmGraph } from '../components/ThomsonEmGraph';
import { ThomsonEmSvg } from '../components/ThomsonEmSvg';
import {
  THOMSON_PRECAUTIONS,
  THOMSON_REPORT,
  THOMSON_TEXTS,
  THOMSON_VIVA,
} from '../data/content/e-by-m-electron';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  HELMHOLTZ_K_MT_PER_A,
  HELMHOLTZ_RADIUS_M,
  HELMHOLTZ_TURNS,
  THOMSON_ACCEPTED_EM_1E11,
  THOMSON_CURRENT_MAX_A,
  THOMSON_CURRENT_MIN_A,
  THOMSON_CURRENT_PRESETS_A,
  THOMSON_CURRENT_STEP_A,
  THOMSON_MIN_READINGS,
  THOMSON_VOLTAGE_OPTIONS_V,
  ThomsonAnodeVoltageV,
  ThomsonReading,
  computeThomsonLiveState,
  computeThomsonSummary,
  createThomsonReading,
  validateThomsonReading,
} from '../utils/thomsonEm';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'e-by-m-electron';

export const ThomsonEmPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<ThomsonReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${Math.round(r.coilCurrentA * 100)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        anodeVoltageV: (readings[0]?.anodeVoltageV ?? 200) as ThomsonAnodeVoltageV,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [anodeVoltageV, setAnodeVoltageV] = useState<ThomsonAnodeVoltageV>(
    initialSettings.anodeVoltageV
  );
  const [coilCurrentA, setCoilCurrentA] = useState<number>(1.5);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { anodeVoltageV });

  const live = useMemo(
    () => computeThomsonLiveState({ powerOn, anodeVoltageV, coilCurrentA }),
    [powerOn, anodeVoltageV, coilCurrentA]
  );

  const validation = useMemo(() => validateThomsonReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeThomsonSummary(readings, anodeVoltageV),
    [readings, anodeVoltageV]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Anode HV (${anodeVoltageV} V) and Helmholtz coil supply switched ON.`
          : 'Anode HV and Helmholtz coil supplies switched OFF.'
      );
      return next;
    });
  };

  const handleSelectVoltage = (nextV: ThomsonAnodeVoltageV) => {
    setAnodeVoltageV(nextV);
    if (readings.length > 0 && readings[0].anodeVoltageV !== nextV) {
      setStatusMessage(
        'Anode voltage changed after recording. Existing rows and Result stay visible and frozen under the recorded voltage.'
      );
    } else {
      setStatusMessage(`Accelerating anode voltage set to V = ${nextV} V.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedVoltageV !== null) {
      setAnodeVoltageV(summary.recordedVoltageV);
      setStatusMessage(`Restored recorded accelerating voltage V = ${summary.recordedVoltageV} V.`);
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createThomsonReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded I = ${row.coilCurrentA.toFixed(2)} A · B = ${row.magneticFieldMt.toFixed(3)} mT · r = ${row.beamRadiusCm.toFixed(2)} cm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all Thomson e/m readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setCoilCurrentA(1.5);
    setStatusMessage('Thomson e/m bench reset. Power supplies are OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const first = summary.sortedReadings[0];
    const steps: CalculationStep[] = [
      {
        title: '1. Helmholtz Coil Calibration & Magnetic Field (First Reading)',
        expression: `B = μ₀ (4/5)^(3/2) (N I / R) = (${HELMHOLTZ_K_MT_PER_A.toFixed(4)} mT/A) × ${first.coilCurrentA.toFixed(2)} A  (N = ${HELMHOLTZ_TURNS}, R = ${HELMHOLTZ_RADIUS_M.toFixed(3)} m)`,
        result: `B = ${first.magneticFieldMt.toFixed(3)} mT  ⇒  B² = ${first.bSquaredMt2.toFixed(3)} mT²`,
      },
      {
        title: '2. Individual Specific Charge e/m Check (First Reading)',
        expression: `e/m = 2V / (B² r²) = (2 × ${first.anodeVoltageV}) / [(${first.magneticFieldMt.toFixed(3)}×10⁻³)² × (${(first.beamRadiusCm / 100).toFixed(4)})²]`,
        result: `e/m = ${first.em1e11.toFixed(3)} × 10¹¹ C/kg`,
      },
    ];

    if (
      summary.isUnlocked &&
      summary.slopeM2PerMt2 !== null &&
      summary.emFromSlope1e11 !== null &&
      summary.errorPct !== null &&
      summary.recordedVoltageV !== null
    ) {
      steps.push({
        title: `3. Linear Regression Slope of 1/r² (m⁻²) vs B² (mT²) (${summary.distinctReadingsCount} Distinct Readings)`,
        expression: `S = Δ(1/r²) / Δ(B²)  (R² = ${summary.rSquared?.toFixed(4)})`,
        result: `S = ${summary.slopeM2PerMt2.toFixed(2)} m⁻²/mT²`,
      });
      steps.push({
        title: '4. Specific Charge e/m from Graph Slope',
        expression: `e/m = 2 V × S × 10⁶ = 2 × ${summary.recordedVoltageV} × ${summary.slopeM2PerMt2.toFixed(2)} × 10⁶ C/kg`,
        result: `e/m = ${summary.emFromSlope1e11.toFixed(3)} × 10¹¹ C/kg`,
      });
      steps.push({
        title: '5. Percentage Error vs Accepted Value (1.7588 × 10¹¹ C/kg)',
        expression: `% Error = |${summary.emFromSlope1e11.toFixed(3)} − ${THOMSON_ACCEPTED_EM_1E11.toFixed(4)}| / ${THOMSON_ACCEPTED_EM_1E11.toFixed(4)} × 100%`,
        result: `${summary.errorPct.toFixed(2)}% error`,
      });
    }

    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.emFromSlope1e11 === null ||
      summary.emMean1e11 === null ||
      summary.errorPct === null
    ) {
      return [];
    }
    return [
      `Specific Charge from 1/r² vs B² Slope: e/m = ${summary.emFromSlope1e11.toFixed(3)} × 10¹¹ C/kg (Accepted: ${THOMSON_ACCEPTED_EM_1E11.toFixed(4)} × 10¹¹ C/kg · ${summary.errorPct.toFixed(2)}% error)`,
      `Mean Individual e/m across ${summary.distinctReadingsCount} distinct coil currents: ${summary.emMean1e11.toFixed(3)} × 10¹¹ C/kg`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Coil I (A)',
    'Field B (mT)',
    'Radius r (cm)',
    'B² (mT²)',
    '1/r² (m⁻²)',
    'e/m (×10¹¹ C/kg)',
  ];
  const reportTableRows = summary.sortedReadings.map((r) => [
    r.coilCurrentA.toFixed(2),
    r.magneticFieldMt.toFixed(3),
    r.beamRadiusCm.toFixed(2),
    r.bSquaredMt2.toFixed(3),
    r.invRSquaredM2.toFixed(1),
    r.em1e11.toFixed(3),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r) => ({
      x: r.bSquaredMt2,
      y: r.invRSquaredM2,
    }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured Points', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (
      summary.slopeM2PerMt2 !== null &&
      summary.interceptM2 !== null &&
      summary.xMinMt2 !== null &&
      summary.xMaxMt2 !== null
    ) {
      series.push({
        name: 'Linear Fit',
        kind: 'line',
        color: '#059669',
        points: [
          { x: summary.xMinMt2, y: summary.slopeM2PerMt2 * summary.xMinMt2 + summary.interceptM2 },
          { x: summary.xMaxMt2, y: summary.slopeM2PerMt2 * summary.xMaxMt2 + summary.interceptM2 },
        ],
      });
    }
    return {
      title: `Thomson e/m Linear Plot (V = ${summary.recordedVoltageV ?? anodeVoltageV} V): 1/r² vs B²`,
      xLabel: 'Magnetic Field Squared B² (mT²)',
      yLabel: 'Inverse Radius Squared 1/r² (m⁻²)',
      series,
    };
  }, [summary, anodeVoltageV]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-sky-300">I={coilCurrentA.toFixed(2)}A</span>
        <span className="text-emerald-300">
          {powerOn ? `r=${live.beamRadiusCm.toFixed(2)}cm` : '—'}
        </span>
        <span className="text-slate-300" data-testid="em-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-3 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record Reading
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Determination of e/m by Thomson Method"
      subtitle="Fine-Beam CRT in Helmholtz Magnetic Field · 1/r² vs B² Linear Analysis"
      footerFormula={THOMSON_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="em-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {THOMSON_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Determination of e/m by Thomson Method"
          subtitle={`Anode Voltage V = ${summary.recordedVoltageV ?? anodeVoltageV} V · Helmholtz N = ${HELMHOLTZ_TURNS}, R = ${(HELMHOLTZ_RADIUS_M * 100).toFixed(1)} cm`}
          tableHeading="Observation Table: Helmholtz Current I, Field B & Electron Beam Radius r"
          content={THOMSON_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.emFromSlope1e11 !== null &&
            summary.emMean1e11 !== null &&
            summary.errorPct !== null
              ? [
                  {
                    label: 'Specific Charge e/m (from 1/r² vs B² slope)',
                    value: `${summary.emFromSlope1e11.toFixed(3)} × 10¹¹ C/kg (${summary.errorPct.toFixed(2)}% error)`,
                  },
                  {
                    label: 'Mean Individual e/m',
                    value: `${summary.emMean1e11.toFixed(3)} × 10¹¹ C/kg (Accepted: ${THOMSON_ACCEPTED_EM_1E11.toFixed(4)} × 10¹¹ C/kg)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct coil current readings to unlock e/m result.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <ThomsonEmSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Anode High-Voltage & Helmholtz Coil Controls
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. CRT Heater, Anode HV & Coil Supply Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="em-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Power ON' : 'Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="em-voltage-select" className="block text-xs font-mono text-slate-400">
              2. Constant Accelerating Anode Voltage V (V)
            </label>
            <select
              id="em-voltage-select"
              value={anodeVoltageV}
              onChange={(e) => handleSelectVoltage(Number(e.target.value) as ThomsonAnodeVoltageV)}
              data-testid="em-voltage-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {THOMSON_VOLTAGE_OPTIONS_V.map((v) => (
                <option key={v} value={v}>
                  V = {v} V (Fixed Accelerating Potential)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="em-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Anode voltage changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under the recorded voltage. Restore V = {summary.recordedVoltageV} V to
                add more readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="em-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore V = {summary.recordedVoltageV} V
            </button>
          </div>
        )}

        {/* Helmholtz Coil Current Slider & Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="em-i-slider" className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              3. Helmholtz Coil Current I ({THOMSON_CURRENT_MIN_A.toFixed(2)}–{THOMSON_CURRENT_MAX_A.toFixed(2)} A)
            </label>
            <div className="flex items-center gap-3 text-sm font-mono font-bold">
              <span className="text-sky-300">I = {coilCurrentA.toFixed(2)} A</span>
              <span className="text-emerald-300" data-testid="em-live-radius">
                r = {powerOn ? `${live.beamRadiusCm.toFixed(2)} cm` : '—'}
              </span>
            </div>
          </div>

          <input
            id="em-i-slider"
            type="range"
            min={THOMSON_CURRENT_MIN_A}
            max={THOMSON_CURRENT_MAX_A}
            step={THOMSON_CURRENT_STEP_A}
            value={coilCurrentA}
            onChange={(e) => setCoilCurrentA(Number(e.target.value))}
            data-testid="em-i-slider"
            className="w-full accent-sky-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {THOMSON_CURRENT_PRESETS_A.map((presetI) => (
              <button
                key={presetI}
                type="button"
                onClick={() => setCoilCurrentA(presetI)}
                data-testid={`em-i-preset-${presetI.toFixed(2)}`}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                  Math.abs(coilCurrentA - presetI) < 0.01
                    ? 'bg-sky-950/80 border-sky-400 text-sky-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-500/60'
                }`}
              >
                {presetI.toFixed(2)} A
              </button>
            ))}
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
                data-testid="em-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="em-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="em-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Reading (I = {coilCurrentA.toFixed(2)} A)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="em-readings-progress">
            Recorded readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {THOMSON_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Helmholtz Field B & Electron Beam Radius r
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="em-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Coil I (A)</th>
                  <th className="py-2.5 px-3">Field B (mT)</th>
                  <th className="py-2.5 px-3">Radius r (cm)</th>
                  <th className="py-2.5 px-3">B² (mT²)</th>
                  <th className="py-2.5 px-3">1/r² (m⁻²)</th>
                  <th className="py-2.5 px-3">e/m (×10¹¹)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch Power ON, select coil current I, and record at least 3 distinct circular beam radii.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 text-sky-300 font-semibold">{r.coilCurrentA.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-200">{r.magneticFieldMt.toFixed(3)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.beamRadiusCm.toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.bSquaredMt2.toFixed(3)}</td>
                      <td className="py-2 px-3 text-amber-300">{r.invRSquaredM2.toFixed(1)}</td>
                      <td className="py-2 px-3 text-emerald-200">{r.em1e11.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for ${r.coilCurrentA.toFixed(2)} A`}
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

      {/* Live Graph */}
      <ThomsonEmGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="e/m = 2V / (B² r²)   ·   1/r² = [(e/m)/(2V)] B²   ⇒   e/m = 2V × slope × 10⁶ C/kg"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record at least 3 distinct Helmholtz coil currents at a constant anode voltage to determine the electron specific charge e/m."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={THOMSON_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct coil current readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded anode voltage:</strong> {summary.mismatchDetail} Your
              readings and e/m result stay visible and frozen under V = {summary.recordedVoltageV} V.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Specific Charge e/m (Graph Slope)',
            value:
              summary.isUnlocked && summary.emFromSlope1e11 !== null
                ? `${summary.emFromSlope1e11.toFixed(3)} × 10¹¹ C/kg`
                : '—',
            subValue:
              summary.isUnlocked && summary.errorPct !== null
                ? `(Accepted ${THOMSON_ACCEPTED_EM_1E11.toFixed(4)} × 10¹¹ · ${summary.errorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'em-result-slope',
          },
          {
            label: 'Mean Individual e/m',
            value:
              summary.isUnlocked && summary.emMean1e11 !== null
                ? `${summary.emMean1e11.toFixed(3)} × 10¹¹ C/kg`
                : '—',
            subValue:
              summary.isUnlocked && summary.meanErrorPct !== null
                ? `(${summary.distinctReadingsCount} distinct points · ${summary.meanErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'em-result-mean',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.rSquared !== null ? (
            <p>
              <strong className="text-slate-100">Linearity Check:</strong> Fit of{' '}
              <span className="font-mono text-sky-300">1/r² vs B²</span> yields{' '}
              <span className="font-mono text-emerald-300">R² = {summary.rSquared.toFixed(4)}</span>{' '}
              at constant accelerating potential{' '}
              <span className="font-mono text-amber-300">V = {summary.recordedVoltageV} V</span>.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={THOMSON_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Determination of e/m by Thomson Method"
        questions={THOMSON_VIVA}
      />
    </ExperimentShell>
  );
};
