import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { BandGapSemiconductorGraph } from '../components/BandGapSemiconductorGraph';
import { BandGapSemiconductorSvg } from '../components/BandGapSemiconductorSvg';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  BG_PRECAUTIONS,
  BG_REPORT,
  BG_TEXTS,
  BG_VIVA,
} from '../data/content/band-gap-semiconductor';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  BG_DIODES,
  BG_DIODE_LIST,
  BG_GE_ACCEPTED_EV,
  BG_KB_EV_PER_K,
  BG_MIN_READINGS,
  BG_TEMP_MAX_C,
  BG_TEMP_MIN_C,
  BG_TEMP_PRESETS_C,
  BandGapDiodeId,
  BandGapReading,
  computeBandGapLiveState,
  computeBandGapSummary,
  createBandGapReading,
  validateBandGapReading,
} from '../utils/bandGapSemiconductor';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'band-gap-semiconductor';

export const BandGapSemiconductorPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<BandGapReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${Math.round(r.tempC * 2)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        diodeId: (readings[0]?.diodeId ?? 'ge-a') as BandGapDiodeId,
        reverseBiasV: readings[0]?.reverseBiasV ?? 2.0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [diodeId, setDiodeId] = useState<BandGapDiodeId>(initialSettings.diodeId);
  const [reverseBiasV, setReverseBiasV] = useState<number>(initialSettings.reverseBiasV);
  const [tempC, setTempC] = useState<number>(30);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { diodeId, reverseBiasV });

  const live = useMemo(
    () => computeBandGapLiveState({ powerOn, diodeId, tempC, reverseBiasV }),
    [powerOn, diodeId, tempC, reverseBiasV]
  );

  const validation = useMemo(() => validateBandGapReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeBandGapSummary(readings, diodeId, reverseBiasV),
    [readings, diodeId, reverseBiasV]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Reverse-bias supply (V_R = ${reverseBiasV.toFixed(1)} V) and oil-bath heater switched ON.`
          : 'Reverse-bias supply and oil-bath heater switched OFF.'
      );
      return next;
    });
  };

  const handleSelectDiode = (nextId: BandGapDiodeId) => {
    setDiodeId(nextId);
    if (readings.length > 0 && readings[0].diodeId !== nextId) {
      setStatusMessage(
        'Diode specimen changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Installed ${BG_DIODES[nextId].safeLabel}.`);
    }
  };

  const handleSelectBias = (nextV: number) => {
    setReverseBiasV(nextV);
    if (readings.length > 0 && Math.abs(readings[0].reverseBiasV - nextV) > 0.05) {
      setStatusMessage(
        'Reverse bias voltage changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set constant reverse bias V_R = ${nextV.toFixed(1)} V.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedDiodeId) setDiodeId(summary.recordedDiodeId);
    if (summary.recordedReverseBiasV !== null) setReverseBiasV(summary.recordedReverseBiasV);
    setStatusMessage('Restored recorded diode specimen and reverse bias voltage.');
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createBandGapReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded T = ${row.tempK.toFixed(2)} K (${row.tempC.toFixed(1)} °C) · I_s = ${row.currentUa.toFixed(2)} µA · ln(I_s) = ${row.lnCurrent.toFixed(4)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all band gap readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setTempC(30);
    setStatusMessage('Oil-bath bench reset. Power supply and heater are OFF.');
  };

  const nextTemp = useMemo(() => {
    return (
      BG_TEMP_PRESETS_C.find((t) => !readings.some((r) => Math.abs(r.tempC - t) < 0.25)) ?? 30
    );
  }, [readings]);

  const recordedDiode = BG_DIODES[summary.recordedDiodeId ?? diodeId];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    const sample = summary.sortedReadings[summary.sortedReadings.length - 1];
    if (sample) {
      steps.push({
        title: '1. Absolute Temperature & Arrhenius Coordinates',
        expression: `At T = ${sample.tempC.toFixed(1)} °C: T = ${sample.tempC.toFixed(1)} + 273.15 = ${sample.tempK.toFixed(2)} K  ·  1000/T = ${sample.invT1000.toFixed(4)} K⁻¹  ·  ln(${sample.currentUa.toFixed(2)})`,
        result: `1000/T = ${sample.invT1000.toFixed(4)} K⁻¹ · ln(I_s) = ${sample.lnCurrent.toFixed(4)}`,
      });
    }

    if (
      summary.slopePer1000InvT !== null &&
      summary.interceptLn !== null &&
      summary.measuredEgEv !== null &&
      summary.errorPct !== null &&
      summary.linearR2 !== null
    ) {
      const slopeInvT = summary.slopePer1000InvT * 1000;
      steps.push({
        title: '2. Linear Regression of ln(I_s) vs 1000/T',
        expression: `OLS fit across ${summary.sortedReadings.length} temperatures: ln(I_s) = (${summary.slopePer1000InvT.toFixed(4)})(1000/T) + ${summary.interceptLn.toFixed(3)} (R² = ${summary.linearR2.toFixed(4)})`,
        result: `Slope(1000/T) = ${summary.slopePer1000InvT.toFixed(4)} × 10^3 K  →  Slope(1/T) = ${slopeInvT.toFixed(1)} K`,
      });

      steps.push({
        title: '3. Energy Band Gap E_g = −2 k_B × Slope(1/T)',
        expression: `E_g = −2 × (${BG_KB_EV_PER_K.toExponential(4)} eV/K) × (${slopeInvT.toFixed(1)} K)`,
        result: `E_g = ${summary.measuredEgEv.toFixed(3)} eV`,
      });

      steps.push({
        title: '4. Percentage Error vs Accepted Germanium Band Gap',
        expression: `% Error = |${summary.measuredEgEv.toFixed(3)} − ${BG_GE_ACCEPTED_EV.toFixed(2)}| / ${BG_GE_ACCEPTED_EV.toFixed(2)} × 100%`,
        result: `${summary.errorPct.toFixed(2)}% error`,
      });
    }

    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.measuredEgEv === null || summary.errorPct === null) {
      return [];
    }
    return [
      `Measured Band Gap: E_g = ${summary.measuredEgEv.toFixed(3)} eV (Accepted Ge 0.66 eV · ${summary.errorPct.toFixed(2)}% err)`,
      `Arrhenius Slope (vs 1000/T): ${summary.slopePer1000InvT!.toFixed(4)} × 10^3 K (= ${(summary.slopePer1000InvT! * 1000).toFixed(1)} K vs 1/T) · Linearity R² = ${summary.linearR2!.toFixed(4)}`,
    ];
  }, [summary]);

  const reportTableHeaders = ['Temp (°C)', 'Temp T (K)', '1000 / T (K⁻¹)', 'I_s (µA)', 'ln(I_s)'];
  const reportTableRows = summary.sortedReadings.map((r) => [
    r.tempC.toFixed(1),
    r.tempK.toFixed(2),
    r.invT1000.toFixed(4),
    r.currentUa.toFixed(2),
    r.lnCurrent.toFixed(4),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r) => ({ x: r.invT1000, y: r.lnCurrent }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured ln(I_s)', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (
      pts.length >= 3 &&
      summary.slopePer1000InvT !== null &&
      summary.interceptLn !== null
    ) {
      const minX = Math.min(...pts.map((p) => p.x));
      const maxX = Math.max(...pts.map((p) => p.x));
      series.push({
        name: 'Arrhenius Fit',
        kind: 'line',
        color: '#d97706',
        points: [
          { x: minX, y: summary.slopePer1000InvT * minX + summary.interceptLn },
          { x: maxX, y: summary.slopePer1000InvT * maxX + summary.interceptLn },
        ],
      });
    }
    return {
      title: `Band Gap of Germanium (${recordedDiode.shortName}): ln(I_s) vs 1000/T`,
      xLabel: '1000 / T (K⁻¹)',
      yLabel: 'ln(I_s)  (I_s in µA)',
      series,
    };
  }, [summary, recordedDiode.shortName]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-amber-300">{live.tempK.toFixed(1)} K</span>
        <span className="text-emerald-300">
          {powerOn ? `${live.currentUa.toFixed(1)} µA` : '—'}
        </span>
        <span className="text-slate-300" data-testid="bg-mobile-progress">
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
          onClick={() => setTempC(nextTemp)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextTemp}°C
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
      title="Band Gap of Semiconductor"
      subtitle="Reverse Saturation Current I_s vs Temperature T · Energy Band Gap E_g of Germanium Diode"
      footerFormula={BG_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="bg-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {BG_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Band Gap of Semiconductor"
          subtitle={`${recordedDiode.shortName} · V_R = ${(summary.recordedReverseBiasV ?? reverseBiasV).toFixed(1)} V`}
          tableHeading="Observation Table: Temperature T, 1000/T & Reverse Saturation Current I_s"
          content={BG_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.measuredEgEv !== null && summary.errorPct !== null
              ? [
                  {
                    label: 'Energy Band Gap E_g',
                    value: `${summary.measuredEgEv.toFixed(3)} eV (Accepted Ge 0.66 eV · ${summary.errorPct.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Arrhenius Slope (vs 1000/T)',
                    value: `${summary.slopePer1000InvT!.toFixed(4)} × 10^3 K (R² = ${summary.linearR2!.toFixed(4)})`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record reverse saturation current I_s at ≥3 distinct temperatures to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <BandGapSemiconductorSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Oil-Bath Temperature & Reverse-Bias Supply Controls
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

        {/* Row 1: Power + Diode + Reverse Bias */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. DC Supply & Oil-Bath Heater
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="bg-power-toggle"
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
            <label htmlFor="bg-diode-select" className="block text-xs font-mono text-slate-400">
              2. Germanium Diode Specimen
            </label>
            <select
              id="bg-diode-select"
              value={diodeId}
              onChange={(e) => handleSelectDiode(e.target.value as BandGapDiodeId)}
              data-testid="bg-diode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {BG_DIODE_LIST.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Constant Reverse Bias V_R
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[1.5, 2.0, 3.0].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleSelectBias(v)}
                  data-testid={`bg-bias-${v.toFixed(1)}`}
                  className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    Math.abs(reverseBiasV - v) < 0.05
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {v.toFixed(1)} V
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="bg-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Setup changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under the recorded setup. Restore the recorded setup to add more
                readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="bg-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Oil-Bath Temperature Control */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="bg-temp-slider" className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              4. Oil-Bath Temperature T ({BG_TEMP_MIN_C}–{BG_TEMP_MAX_C} °C)
            </label>
            <div className="flex items-center gap-3 text-sm font-mono font-bold">
              <span className="text-amber-300">
                {tempC.toFixed(1)} °C ({live.tempK.toFixed(2)} K)
              </span>
              <span className="text-emerald-300" data-testid="bg-live-current">
                I_s = {powerOn ? `${live.currentUa.toFixed(2)} µA` : '—'}
              </span>
            </div>
          </div>

          <input
            id="bg-temp-slider"
            type="range"
            min={BG_TEMP_MIN_C}
            max={BG_TEMP_MAX_C}
            step={1}
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
            data-testid="bg-temp-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {BG_TEMP_PRESETS_C.map((t) => {
              const recorded = readings.some((r) => Math.abs(r.tempC - t) < 0.25);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTempC(t)}
                  data-testid={`bg-temp-preset-${t}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                    Math.abs(tempC - t) < 0.25
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {t} °C ({(t + 273.15).toFixed(0)} K){recorded ? ' ✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status / Gate Reason (passive duplicate text suppressed) */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="bg-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="bg-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        {/* Record Button + Uncapped Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="bg-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Reading ({live.tempK.toFixed(1)} K)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="bg-readings-progress">
            Recorded temperatures:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> / {BG_MIN_READINGS}+ required
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Temperature T & Reverse Saturation Current I_s
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="bg-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Temp (°C)</th>
                  <th className="py-2.5 px-3">Temp T (K)</th>
                  <th className="py-2.5 px-3">1000 / T (K⁻¹)</th>
                  <th className="py-2.5 px-3">Current I_s (µA)</th>
                  <th className="py-2.5 px-3">ln(I_s)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch Power ON, step the oil-bath temperature across 30–80 °C, and record ≥3 distinct temperatures.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 text-slate-200">{r.tempC.toFixed(1)}</td>
                      <td className="py-2 px-3 text-amber-300 font-semibold">{r.tempK.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-300">{r.invT1000.toFixed(4)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.currentUa.toFixed(2)}</td>
                      <td className="py-2 px-3 text-violet-300">{r.lnCurrent.toFixed(4)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for ${r.tempC.toFixed(1)} °C`}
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
      <BandGapSemiconductorGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="ln(I_s) = −(E_g / 2k_B)(1/T) + C  ·  E_g = −2 k_B × slope(ln I_s vs 1/T)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        locked={!summary.isUnlocked}
        lockNotice={summary.unlockReason ?? undefined}
        emptyText="Record reverse saturation current I_s at least 3 distinct bath temperatures to calculate the energy band gap E_g of germanium."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={BG_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct temperature readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your readings and
              band gap result stay visible and frozen under the recorded setup.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Energy Band Gap E_g',
            value:
              summary.isUnlocked && summary.measuredEgEv !== null
                ? `${summary.measuredEgEv.toFixed(3)} eV`
                : '—',
            subValue:
              summary.isUnlocked && summary.errorPct !== null
                ? `(Accepted Ge ${BG_GE_ACCEPTED_EV.toFixed(2)} eV · ${summary.errorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'bg-result-eg',
          },
          {
            label: 'Arrhenius Slope (vs 1000/T)',
            value:
              summary.isUnlocked && summary.slopePer1000InvT !== null
                ? `${summary.slopePer1000InvT.toFixed(4)} × 10^3 K`
                : '—',
            subValue:
              summary.isUnlocked && summary.slopePer1000InvT !== null && summary.linearR2 !== null
                ? `(= ${(summary.slopePer1000InvT * 1000).toFixed(1)} K vs 1/T · R² = ${summary.linearR2.toFixed(4)})`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'bg-result-slope',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedDiodeId ? (
            <p>
              <strong className="text-slate-100">Specimen Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {BG_DIODES[summary.recordedDiodeId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={BG_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Band Gap of Semiconductor"
        questions={BG_VIVA}
      />
    </ExperimentShell>
  );
};
