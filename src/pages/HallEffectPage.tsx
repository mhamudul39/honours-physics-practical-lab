import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Magnet,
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
import { HallEffectGraph } from '../components/HallEffectGraph';
import { HallEffectSvg } from '../components/HallEffectSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  HALL_PRECAUTIONS,
  HALL_REPORT,
  HALL_TEXTS,
  HALL_VIVA,
} from '../data/content/hall-effect';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  HALL_B_MAX_T,
  HALL_B_MIN_T,
  HALL_B_PRESETS_T,
  HALL_E_COULOMB,
  HALL_MIN_READINGS,
  HALL_SLABS,
  HALL_SLAB_LIST,
  HallReading,
  HallSlabId,
  computeHallLiveState,
  computeHallSummary,
  createHallReading,
  validateHallReading,
} from '../utils/hallEffect';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'hall-effect';

function formatSci(val: number): string {
  const exp = Math.floor(Math.log10(Math.abs(val)));
  const mant = val / 10 ** exp;
  return `${mant.toFixed(2)} × 10^${exp}`;
}

export const HallEffectPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<HallReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${Math.round(r.magneticFieldT * 100)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        slabId: (readings[0]?.slabId ?? 'slab-a') as HallSlabId,
        probeCurrentMa: readings[0]?.probeCurrentMa ?? 4.0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [slabId, setSlabId] = useState<HallSlabId>(initialSettings.slabId);
  const [probeCurrentMa, setProbeCurrentMa] = useState<number>(initialSettings.probeCurrentMa);
  const [magneticFieldT, setMagneticFieldT] = useState<number>(0.1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { slabId, probeCurrentMa });

  const live = useMemo(
    () => computeHallLiveState({ powerOn, slabId, probeCurrentMa, magneticFieldT }),
    [powerOn, slabId, probeCurrentMa, magneticFieldT]
  );

  const validation = useMemo(() => validateHallReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeHallSummary(readings, slabId, probeCurrentMa),
    [readings, slabId, probeCurrentMa]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Constant current supply (I = ${probeCurrentMa.toFixed(1)} mA) and electromagnet switched ON.`
          : 'Constant current supply and electromagnet switched OFF.'
      );
      return next;
    });
  };

  const handleSelectSlab = (nextSlab: HallSlabId) => {
    setSlabId(nextSlab);
    if (readings.length > 0 && readings[0].slabId !== nextSlab) {
      setStatusMessage(
        'Semiconductor slab changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Mounted ${HALL_SLABS[nextSlab].safeLabel}.`);
    }
  };

  const handleSelectCurrent = (nextMa: number) => {
    setProbeCurrentMa(nextMa);
    if (readings.length > 0 && Math.abs(readings[0].probeCurrentMa - nextMa) > 0.05) {
      setStatusMessage(
        'Probe current I changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set constant probe current I = ${nextMa.toFixed(1)} mA.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedSlabId) setSlabId(summary.recordedSlabId);
    if (summary.recordedCurrentMa !== null) setProbeCurrentMa(summary.recordedCurrentMa);
    setStatusMessage('Restored recorded semiconductor slab and constant probe current.');
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record Hall reading yet.');
      return;
    }
    const row = createHallReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded B = ${row.magneticFieldT.toFixed(2)} T · V_H = ${row.hallVoltageMv >= 0 ? '+' : ''}${row.hallVoltageMv.toFixed(2)} mV · R_H = ${row.rh1e3M3PerC >= 0 ? '+' : ''}${row.rh1e3M3PerC.toFixed(3)} × 10⁻³ m³/C.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all Hall effect readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setMagneticFieldT(0.1);
    setStatusMessage('Hall bench reset. Supplies are OFF.');
  };

  const nextB = useMemo(() => {
    return (
      HALL_B_PRESETS_T.find((b) => !readings.some((r) => Math.abs(r.magneticFieldT - b) < 0.008)) ??
      0.1
    );
  }, [readings]);

  const recordedSlab = HALL_SLABS[summary.recordedSlabId ?? slabId];
  const recordedCurrentMa = summary.recordedCurrentMa ?? probeCurrentMa;

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    const sample = summary.sortedReadings[0];
    if (sample) {
      steps.push({
        title: '1. Single-Point Check R_H = V_H t / (I B)',
        expression: `At B = ${sample.magneticFieldT.toFixed(2)} T: R_H = (${sample.hallVoltageMv.toFixed(2)} mV × ${sample.thicknessMm.toFixed(2)} mm) / (${sample.probeCurrentMa.toFixed(1)} mA × ${sample.magneticFieldT.toFixed(2)} T) × 10⁻³`,
        result: `R_H = ${sample.rh1e3M3PerC >= 0 ? '+' : ''}${sample.rh1e3M3PerC.toFixed(3)} × 10⁻³ m³/C`,
      });
    }

    if (
      summary.slopeMvPerT !== null &&
      summary.measuredRh1e3 !== null &&
      summary.measuredRhM3PerC !== null &&
      summary.carrierConcentrationM3 !== null &&
      summary.measuredCarrierType !== null &&
      summary.linearR2 !== null
    ) {
      steps.push({
        title: '2. Linear Slope of V_H vs B & Hall Coefficient R_H',
        expression: `Slope S = ΔV_H / ΔB = ${summary.slopeMvPerT.toFixed(3)} mV/T (R² = ${summary.linearR2.toFixed(4)})  ·  R_H = (S × t) / I = (${summary.slopeMvPerT.toFixed(3)} × ${recordedSlab.thicknessMm.toFixed(2)}) / ${recordedCurrentMa.toFixed(1)} × 10⁻³`,
        result: `R_H = ${summary.measuredRh1e3 >= 0 ? '+' : ''}${summary.measuredRh1e3.toFixed(3)} × 10⁻³ m³/C`,
      });

      steps.push({
        title: '3. Majority Carrier Concentration n = 1 / (e |R_H|)',
        expression: `n = 1 / (${HALL_E_COULOMB.toExponential(4)} C × ${Math.abs(summary.measuredRhM3PerC).toExponential(3)} m³/C)`,
        result: `n = ${formatSci(summary.carrierConcentrationM3)} m⁻³`,
      });

      steps.push({
        title: '4. Carrier Type Identification from Sign of R_H',
        expression: `Since R_H = ${summary.measuredRh1e3 >= 0 ? '+' : ''}${summary.measuredRh1e3.toFixed(3)} × 10⁻³ m³/C is ${summary.measuredRh1e3 < 0 ? 'negative (< 0)' : 'positive (> 0)'}`,
        result: summary.measuredCarrierType,
      });
    }

    return steps;
  }, [readings.length, summary, recordedSlab.thicknessMm, recordedCurrentMa]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.measuredRh1e3 === null ||
      summary.carrierConcentrationM3 === null ||
      summary.measuredCarrierType === null ||
      summary.rhErrorPct === null
    ) {
      return [];
    }
    return [
      `Hall Coefficient: R_H = ${summary.measuredRh1e3 >= 0 ? '+' : ''}${summary.measuredRh1e3.toFixed(3)} × 10⁻³ m³/C (Nom ${summary.nominalRh1e3 >= 0 ? '+' : ''}${summary.nominalRh1e3.toFixed(2)} × 10⁻³ · ${summary.rhErrorPct.toFixed(2)}% err)`,
      `Carrier Concentration: n = ${formatSci(summary.carrierConcentrationM3)} m⁻³ · Type: ${summary.measuredCarrierType}`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Field B (T)',
    'Current I (mA)',
    'Thickness t (mm)',
    'Hall V_H (mV)',
    'R_H (×10⁻³ m³/C)',
  ];
  const reportTableRows = summary.sortedReadings.map((r) => [
    r.magneticFieldT.toFixed(2),
    r.probeCurrentMa.toFixed(1),
    r.thicknessMm.toFixed(2),
    `${r.hallVoltageMv >= 0 ? '+' : ''}${r.hallVoltageMv.toFixed(2)}`,
    `${r.rh1e3M3PerC >= 0 ? '+' : ''}${r.rh1e3M3PerC.toFixed(3)}`,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r) => ({ x: r.magneticFieldT, y: r.hallVoltageMv }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured V_H', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (
      pts.length >= 3 &&
      summary.slopeMvPerT !== null &&
      summary.interceptMv !== null
    ) {
      const minX = Math.min(...pts.map((p) => p.x));
      const maxX = Math.max(...pts.map((p) => p.x));
      series.push({
        name: 'Linear Fit',
        kind: 'line',
        color: '#d97706',
        points: [
          { x: minX, y: summary.slopeMvPerT * minX + summary.interceptMv },
          { x: maxX, y: summary.slopeMvPerT * maxX + summary.interceptMv },
        ],
      });
    }
    return {
      title: `Hall Effect (${recordedSlab.shortName}, I = ${recordedCurrentMa.toFixed(1)} mA): V_H (mV) vs B (T)`,
      xLabel: 'Magnetic Field B (T)',
      yLabel: 'Hall Voltage V_H (mV)',
      series,
    };
  }, [summary, recordedSlab.shortName, recordedCurrentMa]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-sky-300">B={magneticFieldT.toFixed(2)}T</span>
        <span className="text-amber-300">
          {powerOn ? `${live.hallVoltageMv >= 0 ? '+' : ''}${live.hallVoltageMv.toFixed(1)}mV` : '—'}
        </span>
        <span className="text-slate-300" data-testid="hall-mobile-progress">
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
          onClick={() => setMagneticFieldT(nextB)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextB.toFixed(2)}T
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
      title="Hall Effect"
      subtitle="Hall Voltage V_H vs Magnetic Field B · Hall Coefficient R_H, Carrier Density n & Type"
      footerFormula={HALL_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="hall-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {HALL_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Hall Effect"
          subtitle={`${recordedSlab.shortName} · I = ${recordedCurrentMa.toFixed(1)} mA · t = ${recordedSlab.thicknessMm.toFixed(2)} mm`}
          tableHeading="Observation Table: Magnetic Field B & Signed Hall Voltage V_H"
          content={HALL_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.measuredRh1e3 !== null &&
            summary.carrierConcentrationM3 !== null &&
            summary.measuredCarrierType !== null
              ? [
                  {
                    label: 'Hall Coefficient R_H',
                    value: `${summary.measuredRh1e3 >= 0 ? '+' : ''}${summary.measuredRh1e3.toFixed(3)} × 10⁻³ m³/C (${summary.rhErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Carrier Concentration n',
                    value: `${formatSci(summary.carrierConcentrationM3)} m⁻³`,
                  },
                  {
                    label: 'Majority Carrier Type',
                    value: summary.measuredCarrierType,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record Hall voltage V_H across ≥3 distinct magnetic fields to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <HallEffectSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Electromagnet Field B & Constant Probe Current Controls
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
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Current Supply & Electromagnet
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="hall-power-toggle"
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
            <label htmlFor="hall-slab-select" className="block text-xs font-mono text-slate-400">
              2. Semiconductor Crystal Slab
            </label>
            <select
              id="hall-slab-select"
              value={slabId}
              onChange={(e) => handleSelectSlab(e.target.value as HallSlabId)}
              data-testid="hall-slab-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {HALL_SLAB_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Constant Probe Current I
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[2.0, 4.0, 6.0].map((ma) => (
                <button
                  key={ma}
                  type="button"
                  onClick={() => handleSelectCurrent(ma)}
                  data-testid={`hall-current-${ma.toFixed(1)}`}
                  className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    Math.abs(probeCurrentMa - ma) < 0.05
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {ma.toFixed(1)} mA
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="hall-constant-warning"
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
              data-testid="hall-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Magnetic Field Control */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="hall-b-slider" className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Magnet className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              4. Magnetic Field Strength B ({HALL_B_MIN_T.toFixed(2)}–{HALL_B_MAX_T.toFixed(2)} T)
            </label>
            <div className="flex items-center gap-3 text-sm font-mono font-bold">
              <span className="text-sky-300">B = {magneticFieldT.toFixed(2)} T</span>
              <span className="text-amber-300" data-testid="hall-live-vh">
                V_H = {powerOn ? `${live.hallVoltageMv >= 0 ? '+' : ''}${live.hallVoltageMv.toFixed(2)} mV` : '—'}
              </span>
            </div>
          </div>

          <input
            id="hall-b-slider"
            type="range"
            min={HALL_B_MIN_T}
            max={HALL_B_MAX_T}
            step={0.02}
            value={magneticFieldT}
            onChange={(e) => setMagneticFieldT(Number(e.target.value))}
            data-testid="hall-b-slider"
            className="w-full accent-sky-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {HALL_B_PRESETS_T.map((b) => {
              const recorded = readings.some((r) => Math.abs(r.magneticFieldT - b) < 0.008);
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setMagneticFieldT(b)}
                  data-testid={`hall-b-preset-${b.toFixed(2)}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                    Math.abs(magneticFieldT - b) < 0.008
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {b.toFixed(2)} T{recorded ? ' ✓' : ''}
                </button>
              );
            })}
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
                data-testid="hall-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="hall-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="hall-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Hall Voltage (B = {magneticFieldT.toFixed(2)} T)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="hall-readings-progress">
            Recorded fields:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> / {HALL_MIN_READINGS}+ required
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Magnetic Field B & Signed Hall Voltage V_H
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="hall-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Field B (T)</th>
                  <th className="py-2.5 px-3">Current I (mA)</th>
                  <th className="py-2.5 px-3">Thickness t (mm)</th>
                  <th className="py-2.5 px-3">Hall V_H (mV)</th>
                  <th className="py-2.5 px-3">R_H (×10⁻³ m³/C)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch Power ON, vary magnetic field B across 0.10–0.60 T at fixed current I, and record ≥3 distinct fields.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 text-sky-300 font-semibold">{r.magneticFieldT.toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-200">{r.probeCurrentMa.toFixed(1)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.thicknessMm.toFixed(2)}</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">
                        {r.hallVoltageMv >= 0 ? '+' : ''}
                        {r.hallVoltageMv.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-emerald-300">
                        {r.rh1e3M3PerC >= 0 ? '+' : ''}
                        {r.rh1e3M3PerC.toFixed(3)}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for B = ${r.magneticFieldT.toFixed(2)} T`}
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
      <HallEffectGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="R_H = (V_H t) / (I B)  ·  n = 1 / (e |R_H|)  ·  Sign(R_H) → n-type (−) / p-type (+)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record signed Hall voltage V_H across at least 3 distinct magnetic fields B to determine R_H, carrier concentration n, and carrier type."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={HALL_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct magnetic field readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your readings and
              Hall effect results stay visible and frozen under the recorded setup.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Hall Coefficient R_H',
            value:
              summary.isUnlocked && summary.measuredRh1e3 !== null
                ? `${summary.measuredRh1e3 >= 0 ? '+' : ''}${summary.measuredRh1e3.toFixed(3)} × 10⁻³ m³/C`
                : '—',
            subValue:
              summary.isUnlocked && summary.rhErrorPct !== null
                ? `(Nom ${summary.nominalRh1e3 >= 0 ? '+' : ''}${summary.nominalRh1e3.toFixed(2)} × 10⁻³ · ${summary.rhErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'hall-result-rh',
          },
          {
            label: 'Carrier Concentration n',
            value:
              summary.isUnlocked && summary.carrierConcentrationM3 !== null
                ? `${formatSci(summary.carrierConcentrationM3)} m⁻³`
                : '—',
            subValue:
              summary.isUnlocked && summary.linearR2 !== null
                ? `(Linear fit R² = ${summary.linearR2.toFixed(4)})`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'hall-result-n',
          },
          {
            label: 'Semiconductor Carrier Type',
            value:
              summary.isUnlocked && summary.measuredCarrierType !== null
                ? summary.measuredCarrierType
                : '—',
            subValue: summary.isUnlocked ? '(Determined from algebraic sign of V_H)' : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'hall-result-type',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedSlabId ? (
            <p>
              <strong className="text-slate-100">Slab Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {HALL_SLABS[summary.recordedSlabId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={HALL_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Hall Effect"
        questions={HALL_VIVA}
      />
    </ExperimentShell>
  );
};
