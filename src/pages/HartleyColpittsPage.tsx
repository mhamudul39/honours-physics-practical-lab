import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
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
import { HartleyColpittsGraph } from '../components/HartleyColpittsGraph';
import { HartleyColpittsSvg } from '../components/HartleyColpittsSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  HARTLEY_COLPITTS_PRECAUTIONS,
  HARTLEY_COLPITTS_REPORT,
  HARTLEY_COLPITTS_TEXTS,
  HARTLEY_COLPITTS_VIVA,
} from '../data/content/hartley-colpitts-oscillator';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  HCO_BENCHES,
  HCO_COLPITTS_PRESETS,
  HCO_C_MAX_NF,
  HCO_C_MIN_NF,
  HCO_HARTLEY_PRESETS,
  HCO_L_MAX_MH,
  HCO_L_MIN_MH,
  HCO_THEORETICAL_CONST,
  HcoBenchId,
  HcoMode,
  HcoReading,
  computeHcoLiveState,
  computeHcoSummary,
  createHcoReading,
  formatHcoFreqKhz,
  validateHcoReading,
} from '../utils/hartleyColpitts';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'hartley-colpitts-oscillator';

export const HartleyColpittsPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<HcoReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.mode}:${r.lEqMh.toFixed(2)}:${r.cEqNf.toFixed(2)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        benchId: (readings[0]?.benchId ?? 'air-core') as HcoBenchId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // DC power supply ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [benchId, setBenchId] = useState<HcoBenchId>(initialSettings.benchId);
  const [mode, setMode] = useState<HcoMode>('hartley');

  usePersistExperimentSettings(EXPERIMENT_ID, { benchId });

  // Hartley inputs
  const [l1Input, setL1Input] = useState('0.40');
  const [l2Input, setL2Input] = useState('0.60');
  const [cTankInput, setCTankInput] = useState('10.0');

  // Colpitts inputs
  const [lTankInput, setLTankInput] = useState('1.00');
  const [c1Input, setC1Input] = useState('20.0');
  const [c2Input, setC2Input] = useState('20.0');

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const live = useMemo(
    () =>
      computeHcoLiveState({
        powerOn,
        benchId,
        mode,
        l1Mh: Number.parseFloat(l1Input),
        l2Mh: Number.parseFloat(l2Input),
        cTankNf: Number.parseFloat(cTankInput),
        lTankMh: Number.parseFloat(lTankInput),
        c1Nf: Number.parseFloat(c1Input),
        c2Nf: Number.parseFloat(c2Input),
      }),
    [powerOn, benchId, mode, l1Input, l2Input, cTankInput, lTankInput, c1Input, c2Input]
  );

  const validation = useMemo(
    () => validateHcoReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeHcoSummary(readings, benchId),
    [readings, benchId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `DC supply (+12 V) switched ON in ${mode === 'hartley' ? 'Hartley' : 'Colpitts'} mode.`
          : 'DC supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectBench = (nextBench: HcoBenchId) => {
    setBenchId(nextBench);
    setStatusMessage(
      readings.length > 0 && readings[0].benchId !== nextBench
        ? 'Oscillator bench changed after recording readings. Existing rows and Result stay visible and frozen under the recorded bench.'
        : `Selected ${HCO_BENCHES[nextBench].safeLabel}.`
    );
  };

  const handleRestoreBench = () => {
    if (summary.recordedBenchId) {
      setBenchId(summary.recordedBenchId);
      setStatusMessage(
        `Restored recorded bench (${HCO_BENCHES[summary.recordedBenchId].safeLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createHcoReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded ${row.mode === 'hartley' ? 'Hartley' : 'Colpitts'} point: L_eq = ${row.lEqMh.toFixed(2)} mH, C_eq = ${row.cEqNf.toFixed(2)} nF → T = ${row.periodUs.toFixed(row.periodUs >= 100 ? 1 : row.periodUs >= 10 ? 2 : 3)} μs, f = ${formatHcoFreqKhz(row.measuredFreqKhz)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all Hartley and Colpitts readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setMode('hartley');
    setL1Input('0.40');
    setL2Input('0.60');
    setCTankInput('10.0');
    setLTankInput('1.00');
    setC1Input('20.0');
    setC2Input('20.0');
    setStatusMessage('Oscillator controls reset. DC supply is OFF.');
  };

  // Step-by-step calculation strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const hartleyLast = [...readings].reverse().find((r) => r.mode === 'hartley');
    const colpittsLast = [...readings].reverse().find((r) => r.mode === 'colpitts');

    if (hartleyLast) {
      const tStr = hartleyLast.periodUs.toFixed(
        hartleyLast.periodUs >= 100 ? 1 : hartleyLast.periodUs >= 10 ? 2 : 3
      );
      steps.push({
        title: '1. Hartley Equivalent Inductance & Measured Frequency',
        expression: `L_eq = L₁ + L₂ = ${(hartleyLast.l1Mh ?? 0).toFixed(2)} + ${(hartleyLast.l2Mh ?? 0).toFixed(2)} = ${hartleyLast.lEqMh.toFixed(2)} mH, C = ${hartleyLast.cEqNf.toFixed(1)} nF;  f = 1000 / ${tStr} μs`,
        result: `${hartleyLast.measuredFreqKhz.toFixed(2)} kHz`,
      });
    }

    if (colpittsLast) {
      const tStr = colpittsLast.periodUs.toFixed(
        colpittsLast.periodUs >= 100 ? 1 : colpittsLast.periodUs >= 10 ? 2 : 3
      );
      steps.push({
        title: '2. Colpitts Series Capacitance & Measured Frequency',
        expression: `C_eq = (${(colpittsLast.c1Nf ?? 0).toFixed(1)} × ${(colpittsLast.c2Nf ?? 0).toFixed(1)}) / (${(colpittsLast.c1Nf ?? 0).toFixed(1)} + ${(colpittsLast.c2Nf ?? 0).toFixed(1)}) = ${colpittsLast.cEqNf.toFixed(2)} nF, L = ${colpittsLast.lEqMh.toFixed(2)} mH;  f = 1000 / ${tStr} μs`,
        result: `${colpittsLast.measuredFreqKhz.toFixed(2)} kHz`,
      });
    }

    if (summary.isUnlocked && summary.hartleyFit && summary.colpittsFit) {
      steps.push({
        title: '3. Hartley Linear Slope df / d(1/√LC) & Formula Error',
        expression: `Slope = ${summary.hartleyFit.experimentalConst.toFixed(5)} vs 1/(2π) = ${HCO_THEORETICAL_CONST.toFixed(5)} (slope err ${summary.hartleyFit.constErrorPct.toFixed(2)}%); latest f_th = ${summary.hartleyFit.latestTheoreticalKhz.toFixed(2)} kHz`,
        result: `Mean err = ${summary.hartleyFit.meanFreqErrorPct.toFixed(2)}%`,
      });
      steps.push({
        title: '4. Colpitts Linear Slope df / d(1/√LC) & Formula Error',
        expression: `Slope = ${summary.colpittsFit.experimentalConst.toFixed(5)} vs 1/(2π) = ${HCO_THEORETICAL_CONST.toFixed(5)} (slope err ${summary.colpittsFit.constErrorPct.toFixed(2)}%); latest f_th = ${summary.colpittsFit.latestTheoreticalKhz.toFixed(2)} kHz`,
        result: `Mean err = ${summary.colpittsFit.meanFreqErrorPct.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || !summary.hartleyFit || !summary.colpittsFit) return [];
    return [
      `Hartley Mode: f_latest = ${formatHcoFreqKhz(summary.hartleyFit.latestMeasuredKhz)} (slope = ${summary.hartleyFit.experimentalConst.toFixed(5)}, mean err = ${summary.hartleyFit.meanFreqErrorPct.toFixed(2)}%)`,
      `Colpitts Mode: f_latest = ${formatHcoFreqKhz(summary.colpittsFit.latestMeasuredKhz)} (slope = ${summary.colpittsFit.experimentalConst.toFixed(5)}, mean err = ${summary.colpittsFit.meanFreqErrorPct.toFixed(2)}%)`,
      `Theoretical LC Resonance Slope Constant: 1 / (2π) = ${HCO_THEORETICAL_CONST.toFixed(5)}`,
    ];
  }, [summary]);

  // PDF Report data
  const reportTableHeaders = [
    'Mode',
    'L_eq (mH)',
    'C_eq (nF)',
    '1/√(LC) (×10⁵ s⁻¹)',
    'Period T (μs)',
    'Measured f (kHz)',
  ];
  const reportTableRows = readings.map((r) => [
    r.mode === 'hartley' ? 'Hartley' : 'Colpitts',
    r.lEqMh.toFixed(2),
    r.cEqNf.toFixed(2),
    r.invSqrtLc1e5.toFixed(3),
    r.periodUs.toFixed(r.periodUs >= 100 ? 1 : r.periodUs >= 10 ? 2 : 3),
    r.measuredFreqKhz.toFixed(2),
  ]);

  const reportGraph: PrintGraphConfig | undefined =
    readings.length >= 2
      ? {
          title: 'Hartley & Colpitts Oscillators: Measured f (kHz) vs 1 / √(L_eq C_eq)',
          xLabel: '1 / √(L_eq C_eq) (× 10⁵ s⁻¹)',
          yLabel: 'Measured Frequency f (kHz)',
          series: [
            {
              name: 'Hartley Measured f (kHz)',
              kind: 'scatter' as const,
              color: '#059669',
              points: readings
                .filter((r) => r.mode === 'hartley')
                .sort((a, b) => a.invSqrtLc1e5 - b.invSqrtLc1e5)
                .map((r) => ({ x: r.invSqrtLc1e5, y: r.measuredFreqKhz })),
            },
            {
              name: 'Colpitts Measured f (kHz)',
              kind: 'scatter' as const,
              color: '#0284c7',
              points: readings
                .filter((r) => r.mode === 'colpitts')
                .sort((a, b) => a.invSqrtLc1e5 - b.invSqrtLc1e5)
                .map((r) => ({ x: r.invSqrtLc1e5, y: r.measuredFreqKhz })),
            },
          ].filter((s) => s.points.length > 0),
        }
      : undefined;

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'DC ON' : 'OFF'}
        </span>
        <span className="text-amber-300">{mode === 'hartley' ? 'Hartley' : 'Colpitts'}</span>
        <span className="text-emerald-300">
          {powerOn && live.isValidInput ? formatHcoFreqKhz(live.measuredFreqKhz) : '—'}
        </span>
        <span className="text-slate-300" data-testid="hco-mobile-progress">
          {summary.totalReadings} (H:{summary.hartleyCount} C:{summary.colpittsCount})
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
          onClick={() => setMode((m) => (m === 'hartley' ? 'colpitts' : 'hartley'))}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Switch: {mode === 'hartley' ? 'Colpitts' : 'Hartley'}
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
      title="Hartley and Colpitts Oscillator"
      subtitle="LC Tank Resonant Oscillators: f = 1 / [2π √(L_eq C_eq)]"
      footerFormula={HARTLEY_COLPITTS_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="hco-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {HARTLEY_COLPITTS_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Hartley and Colpitts Oscillator"
          subtitle="LC Tank Resonant Oscillators"
          tableHeading="Observation Table: Hartley and Colpitts LC Oscillator Frequencies"
          content={HARTLEY_COLPITTS_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.hartleyFit && summary.colpittsFit
              ? [
                  {
                    label: 'Hartley Latest Frequency & Mean Error',
                    value: `${formatHcoFreqKhz(summary.hartleyFit.latestMeasuredKhz)} (${summary.hartleyFit.meanFreqErrorPct.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Colpitts Latest Frequency & Mean Error',
                    value: `${formatHcoFreqKhz(summary.colpittsFit.latestMeasuredKhz)} (${summary.colpittsFit.meanFreqErrorPct.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Verified LC Slopes vs 1/(2π) = 0.15915',
                    value: `Hartley ${summary.hartleyFit.experimentalConst.toFixed(5)} · Colpitts ${summary.colpittsFit.experimentalConst.toFixed(5)}`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record at least 3 distinct Hartley and 3 distinct Colpitts readings to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <HartleyColpittsSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-semibold text-white">
              Hartley & Colpitts LC Tank Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Setup
          </button>
        </div>

        {/* Row 1: Power, Bench, Mode Toggle */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. +12 V DC Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="hco-power-toggle"
              className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg font-mono text-sm font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-900/60'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'DC Power ON' : 'DC Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hco-bench-select" className="block text-xs font-mono text-slate-400">
              2. LC Oscillator Bench
            </label>
            <select
              id="hco-bench-select"
              data-testid="hco-bench-select"
              value={benchId}
              onChange={(e) => handleSelectBench(e.target.value as HcoBenchId)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-400"
            >
              {(Object.keys(HCO_BENCHES) as HcoBenchId[]).map((id) => (
                <option key={id} value={id}>
                  {HCO_BENCHES[id].safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Oscillator Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode('hartley');
                  setStatusMessage('Switched LC tank to Hartley mode (tapped inductors L₁, L₂ + C).');
                }}
                data-testid="hco-mode-hartley"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                  mode === 'hartley'
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Hartley (L₁, L₂)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('colpitts');
                  setStatusMessage('Switched LC tank to Colpitts mode (inductor L + split C₁, C₂).');
                }}
                data-testid="hco-mode-colpitts"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                  mode === 'colpitts'
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Colpitts (C₁, C₂)
              </button>
            </div>
          </div>
        </div>

        {/* Bench Change Freeze Warning */}
        {summary.benchMismatch && summary.recordedBenchId && (
          <div
            data-testid="hco-constant-warning"
            className="rounded-lg border border-amber-500/50 bg-amber-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your {readings.length} recorded reading{readings.length === 1 ? '' : 's'} belong to{' '}
                <strong>{HCO_BENCHES[summary.recordedBenchId].safeLabel}</strong>. Existing rows and
                Result remain visible and frozen under the recorded bench. Restore the recorded bench
                to add more readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreBench}
              data-testid="hco-restore-setup"
              className="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Bench
            </button>
          </div>
        )}

        {/* Row 2: Student-entered L & C inputs depending on active mode */}
        {mode === 'hartley' ? (
          <div className="space-y-3 pt-1 border-t border-slate-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label htmlFor="hco-l1-input" className="block text-xs font-mono text-slate-400">
                  Inductor L₁ ({HCO_L_MIN_MH}–{HCO_L_MAX_MH} mH)
                </label>
                <input
                  id="hco-l1-input"
                  data-testid="hco-l1-input"
                  type="number"
                  step="0.05"
                  min={HCO_L_MIN_MH}
                  max={HCO_L_MAX_MH}
                  value={l1Input}
                  onChange={(e) => setL1Input(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hco-l2-input" className="block text-xs font-mono text-slate-400">
                  Inductor L₂ ({HCO_L_MIN_MH}–{HCO_L_MAX_MH} mH)
                </label>
                <input
                  id="hco-l2-input"
                  data-testid="hco-l2-input"
                  type="number"
                  step="0.05"
                  min={HCO_L_MIN_MH}
                  max={HCO_L_MAX_MH}
                  value={l2Input}
                  onChange={(e) => setL2Input(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hco-ctank-input" className="block text-xs font-mono text-slate-400">
                  Tank Capacitor C ({HCO_C_MIN_NF}–{HCO_C_MAX_NF} nF)
                </label>
                <input
                  id="hco-ctank-input"
                  data-testid="hco-ctank-input"
                  type="number"
                  step="0.5"
                  min={HCO_C_MIN_NF}
                  max={HCO_C_MAX_NF}
                  value={cTankInput}
                  onChange={(e) => setCTankInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-sky-300 font-mono focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">Hartley Presets:</span>
              {HCO_HARTLEY_PRESETS.map((p, idx) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setL1Input(p.l1Mh.toFixed(2));
                    setL2Input(p.l2Mh.toFixed(2));
                    setCTankInput(p.cNf.toFixed(1));
                    setStatusMessage(`Loaded Hartley tank preset: ${p.label}.`);
                  }}
                  data-testid={`hco-hartley-preset-${idx}`}
                  className="px-2 py-1 rounded-md text-[11px] font-mono bg-slate-900 border border-slate-700 text-slate-300 hover:border-amber-400 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1 border-t border-slate-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label htmlFor="hco-ltank-input" className="block text-xs font-mono text-slate-400">
                  Tank Inductor L ({HCO_L_MIN_MH}–{HCO_L_MAX_MH} mH)
                </label>
                <input
                  id="hco-ltank-input"
                  data-testid="hco-ltank-input"
                  type="number"
                  step="0.05"
                  min={HCO_L_MIN_MH}
                  max={HCO_L_MAX_MH}
                  value={lTankInput}
                  onChange={(e) => setLTankInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hco-c1-input" className="block text-xs font-mono text-slate-400">
                  Capacitor C₁ ({HCO_C_MIN_NF}–{HCO_C_MAX_NF} nF)
                </label>
                <input
                  id="hco-c1-input"
                  data-testid="hco-c1-input"
                  type="number"
                  step="0.5"
                  min={HCO_C_MIN_NF}
                  max={HCO_C_MAX_NF}
                  value={c1Input}
                  onChange={(e) => setC1Input(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-sky-300 font-mono focus:outline-none focus:border-sky-400"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hco-c2-input" className="block text-xs font-mono text-slate-400">
                  Capacitor C₂ ({HCO_C_MIN_NF}–{HCO_C_MAX_NF} nF)
                </label>
                <input
                  id="hco-c2-input"
                  data-testid="hco-c2-input"
                  type="number"
                  step="0.5"
                  min={HCO_C_MIN_NF}
                  max={HCO_C_MAX_NF}
                  value={c2Input}
                  onChange={(e) => setC2Input(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm text-sky-300 font-mono focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">Colpitts Presets:</span>
              {HCO_COLPITTS_PRESETS.map((p, idx) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setLTankInput(p.lMh.toFixed(2));
                    setC1Input(p.c1Nf.toFixed(1));
                    setC2Input(p.c2Nf.toFixed(1));
                    setStatusMessage(`Loaded Colpitts tank preset: ${p.label}.`);
                  }}
                  data-testid={`hco-colpitts-preset-${idx}`}
                  className="px-2 py-1 rounded-md text-[11px] font-mono bg-slate-900 border border-slate-700 text-slate-300 hover:border-sky-400 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status Message + Record Button */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono min-h-[1.25rem]">
            {statusMessage ? (
              <span className="text-amber-200" data-testid="hco-status-msg">
                {statusMessage}
              </span>
            ) : !validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) ? (
              <span className="text-slate-400" data-testid="hco-gate-reason">
                {validation.reason}
              </span>
            ) : (
              <span className="text-emerald-300" data-testid="hco-gate-reason">
                {mode === 'hartley' ? 'Hartley' : 'Colpitts'} oscillating: T ={' '}
                {live.periodUs.toFixed(live.periodUs >= 100 ? 1 : live.periodUs >= 10 ? 2 : 3)} μs → f ={' '}
                {formatHcoFreqKhz(live.measuredFreqKhz)}. Ready to record.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="hco-add-reading"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record {mode === 'hartley' ? 'Hartley' : 'Colpitts'} Reading
          </button>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — Hartley & Colpitts LC Oscillations
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="hco-readings-progress"
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                summary.isUnlocked
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {summary.totalReadings} readings (Hartley: {summary.hartleyCount}, Colpitts:{' '}
              {summary.colpittsCount})
            </span>
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="hco-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Mode</th>
                <th className="py-2.5 px-3">L_eq (mH)</th>
                <th className="py-2.5 px-3">C_eq (nF)</th>
                <th className="py-2.5 px-3">1/√(LC) (×10⁵ s⁻¹)</th>
                <th className="py-2.5 px-3">Period T (μs)</th>
                <th className="py-2.5 px-3">Measured f (kHz)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs sm:text-sm divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch ON the +12 V DC supply and record at least 3 distinct Hartley settings and 3 distinct Colpitts settings.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] border ${
                          r.mode === 'hartley'
                            ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                            : 'bg-sky-950/50 border-sky-500/40 text-sky-300'
                        }`}
                      >
                        {r.mode === 'hartley' ? 'Hartley' : 'Colpitts'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-amber-300 font-bold">{r.lEqMh.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-sky-300">{r.cEqNf.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{r.invSqrtLc1e5.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-slate-200">
                      {r.periodUs.toFixed(r.periodUs >= 100 ? 1 : r.periodUs >= 10 ? 2 : 3)}
                    </td>
                    <td className="py-2.5 px-3 text-emerald-300 font-bold">
                      {r.measuredFreqKhz.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete ${r.mode} reading row ${idx + 1}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 cursor-pointer"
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
      </section>

      {/* Live Dual-Mode Graph */}
      <HartleyColpittsGraph readings={readings} summary={summary} activeMode={mode} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={HARTLEY_COLPITTS_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record tank settings in both Hartley and Colpitts modes above to compute L_eq, C_eq, measured f = 1/T, slopes df/d(1/√LC), and percentage errors."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minPerMode * 2}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.benchMismatch && summary.recordedBenchId ? (
            <span>
              <strong>Frozen on recorded bench:</strong> Results stay visible and frozen for{' '}
              <strong>{HCO_BENCHES[summary.recordedBenchId].safeLabel}</strong>. Restore the recorded
              bench to add more readings, or clear the table to start fresh.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Hartley Frequency & Error',
            value:
              summary.isUnlocked && summary.hartleyFit
                ? formatHcoFreqKhz(summary.hartleyFit.latestMeasuredKhz)
                : '—',
            subValue:
              summary.isUnlocked && summary.hartleyFit
                ? `Mean err ${summary.hartleyFit.meanFreqErrorPct.toFixed(2)}% · Slope ${summary.hartleyFit.experimentalConst.toFixed(5)}`
                : `${summary.hartleyCount}/${summary.minPerMode} Hartley readings`,
            tone: 'emerald',
            testId: 'hco-result-hartley',
          },
          {
            label: 'Colpitts Frequency & Error',
            value:
              summary.isUnlocked && summary.colpittsFit
                ? formatHcoFreqKhz(summary.colpittsFit.latestMeasuredKhz)
                : '—',
            subValue:
              summary.isUnlocked && summary.colpittsFit
                ? `Mean err ${summary.colpittsFit.meanFreqErrorPct.toFixed(2)}% · Slope ${summary.colpittsFit.experimentalConst.toFixed(5)}`
                : `${summary.colpittsCount}/${summary.minPerMode} Colpitts readings`,
            tone: 'sky',
            testId: 'hco-result-colpitts',
          },
          {
            label: 'Theoretical LC Slope Constant',
            value:
              summary.isUnlocked ? HCO_THEORETICAL_CONST.toFixed(5) : '—',
            subValue:
              summary.isUnlocked && summary.recordedBenchId
                ? `1 / (2π) · ${HCO_BENCHES[summary.recordedBenchId].revealedLabel}`
                : 'Revealed after 3+ readings in both modes',
            tone: 'amber',
            testId: 'hco-result-const',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.hartleyFit && summary.colpittsFit ? (
            <p>
              <strong className="text-slate-100">Dual-Mode Resonance Verification:</strong> Hartley slope{' '}
              <span className="font-mono text-emerald-300">
                {summary.hartleyFit.experimentalConst.toFixed(5)}
              </span>{' '}
              and Colpitts slope{' '}
              <span className="font-mono text-sky-300">
                {summary.colpittsFit.experimentalConst.toFixed(5)}
              </span>{' '}
              both agree closely with theoretical{' '}
              <span className="font-mono text-amber-300">
                1 / (2π) = {HCO_THEORETICAL_CONST.toFixed(5)}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={HARTLEY_COLPITTS_PRECAUTIONS} />

      {/* Viva Voce (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading="Viva Voce — Hartley and Colpitts Oscillator"
        questions={HARTLEY_COLPITTS_VIVA}
      />
    </ExperimentShell>
  );
};
