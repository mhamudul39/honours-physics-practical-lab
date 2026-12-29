import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Layers,
  Power,
  Radio,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { BetaMaxEnergyFoilGraph } from '../components/BetaMaxEnergyFoilGraph';
import { BetaMaxEnergyFoilSvg } from '../components/BetaMaxEnergyFoilSvg';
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
  BETA_FOIL_PRECAUTIONS,
  BETA_FOIL_REPORT,
  BETA_FOIL_TEXTS,
  BETA_FOIL_VIVA,
} from '../data/content/beta-max-energy-foil';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  BETA_FOIL_COMMON_PRESETS_MG_CM2,
  BETA_FOIL_GATE_TIMES_S,
  BETA_FOIL_MIN_ACTIVE_READINGS,
  BETA_FOIL_OPERATING_HV,
  BETA_FOIL_SOURCES,
  BETA_FOIL_SOURCE_LIST,
  BetaFoilReading,
  BetaFoilSetup,
  BetaFoilSourceId,
  betaFoilSetupsMatch,
  computeBetaFoilLiveState,
  computeBetaFoilSummary,
  createBetaFoilReading,
  validateBetaFoilReading,
} from '../utils/betaMaxEnergyFoil';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'beta-max-energy-foil';

export const BetaMaxEnergyFoilPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<BetaFoilReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) =>
        r.kind === 'background' ? `bg:${r.id}` : `foil:${r.thicknessMgCm2.toFixed(1)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        sourceId: (readings[0]?.setup.sourceId ?? 'p32-a') as BetaFoilSourceId,
        gateTimeS: readings[0]?.setup.gateTimeS ?? 60,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // EHT supply ALWAYS starts OFF (including after reload)
  const [hvOn, setHvOn] = useState(false);
  const [sourceId, setSourceId] = useState<BetaFoilSourceId>(initialSettings.sourceId);
  const [gateTimeS, setGateTimeS] = useState<number>(initialSettings.gateTimeS);
  const [sourceIn, setSourceIn] = useState(false); // Start Source OUT to record background first
  const [thicknessText, setThicknessText] = useState<string>('0');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const activeSetup: BetaFoilSetup = useMemo(
    () => ({ sourceId, gateTimeS }),
    [sourceId, gateTimeS]
  );

  usePersistExperimentSettings(EXPERIMENT_ID, { sourceId, gateTimeS });

  const parsedThickness = Number.parseFloat(thicknessText);
  const live = useMemo(
    () =>
      computeBetaFoilLiveState({
        hvOn,
        setup: activeSetup,
        sourceIn,
        thicknessMgCm2: Number.isFinite(parsedThickness) ? parsedThickness : NaN,
      }),
    [hvOn, activeSetup, sourceIn, parsedThickness]
  );

  const validation = useMemo(() => validateBetaFoilReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeBetaFoilSummary(readings, activeSetup),
    [readings, activeSetup]
  );

  const handleToggleHv = () => {
    setHvOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `G-M EHT supply switched ON at plateau voltage (${BETA_FOIL_OPERATING_HV} V).`
          : 'G-M EHT supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectSource = (nextId: BetaFoilSourceId) => {
    setSourceId(nextId);
    if (readings.length > 0 && readings[0].setup.sourceId !== nextId) {
      setStatusMessage(
        'Beta source changed after recording. Existing table and Result remain visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${BETA_FOIL_SOURCES[nextId].safeLabel}.`);
    }
  };

  const handleSelectGateTime = (nextTime: number) => {
    setGateTimeS(nextTime);
    if (readings.length > 0 && readings[0].setup.gateTimeS !== nextTime) {
      setStatusMessage(
        `Counter timer changed to ${nextTime} s after recording. Existing table and Result stay frozen under the recorded setup.`
      );
    } else {
      setStatusMessage(`Set fixed scaler counting gate time t = ${nextTime} s.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedSetup) {
      setSourceId(summary.recordedSetup.sourceId);
      setGateTimeS(summary.recordedSetup.gateTimeS);
      setStatusMessage(
        `Restored recorded setup (${BETA_FOIL_SOURCES[summary.recordedSetup.sourceId].safeLabel}, t = ${summary.recordedSetup.gateTimeS} s).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record count yet.');
      return;
    }
    const row = createBetaFoilReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.kind === 'background'
        ? `Recorded Background (Source OUT): ${row.counts} counts in ${row.setup.gateTimeS} s → R_bg = ${row.totalRateCpm.toFixed(1)} cpm.`
        : `Recorded Al foil x = ${row.thicknessMgCm2.toFixed(1)} mg/cm²: ${row.counts} counts in ${row.setup.gateTimeS} s → R_total = ${row.totalRateCpm.toFixed(1)} cpm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all beta foil absorption readings.');
  };

  const handleResetBench = () => {
    setHvOn(false);
    setSourceIn(false);
    setThicknessText('0');
    setStatusMessage('Apparatus reset. EHT High Voltage supply is OFF.');
  };

  const nextFoilPreset = useMemo(() => {
    const pool = BETA_FOIL_COMMON_PRESETS_MG_CM2;
    return (
      pool.find(
        (x) => !readings.some((r) => r.kind === 'source' && Math.abs(r.thicknessMgCm2 - x) < 1)
      ) ?? pool[0]
    );
  }, [readings]);

  const recordedSetup = summary.recordedSetup ?? activeSetup;
  const recordedSource = BETA_FOIL_SOURCES[recordedSetup.sourceId];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (summary.meanBgRateCpm !== null && summary.log10BgRate !== null) {
      steps.push({
        title: '1. Ambient Background Rate R_bg (Source OUT)',
        expression: `Mean of ${summary.backgroundReadings.length} background run(s) over t = ${recordedSetup.gateTimeS} s → log₁₀(R_bg) = log₁₀(${summary.meanBgRateCpm.toFixed(1)})`,
        result: `R_bg = ${summary.meanBgRateCpm.toFixed(1)} cpm · log₁₀(R_bg) = ${summary.log10BgRate.toFixed(4)}`,
      });
    }

    if (summary.activeBetaReadings.length > 0 && summary.meanBgRateCpm !== null) {
      const sample = summary.activeBetaReadings[0];
      steps.push({
        title: `2. Net Beta Count Rate at x = ${sample.thicknessMgCm2.toFixed(1)} mg/cm²`,
        expression: `R_net = R_total − R_bg = ${sample.totalRateCpm.toFixed(1)} − ${summary.meanBgRateCpm.toFixed(1)} = ${sample.netRateCpm.toFixed(1)} cpm`,
        result: `log₁₀(R_net) = ${sample.log10NetRate?.toFixed(4)}`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.fitSlope !== null &&
      summary.fitIntercept !== null &&
      summary.fitR2 !== null &&
      summary.log10BgRate !== null &&
      summary.measuredRangeMgCm2 !== null &&
      summary.measuredEmaxMeV !== null &&
      summary.referenceEmaxMeV !== null &&
      summary.emaxPctError !== null
    ) {
      steps.push({
        title: '3. Semi-Log Linear Regression: log₁₀(R_net) = c + m · x',
        expression: `OLS fit across ${summary.activeBetaReadings.length} active beta absorption points: c = ${summary.fitIntercept.toFixed(4)}, m = ${summary.fitSlope.toFixed(6)} cm²/mg (R² = ${summary.fitR2.toFixed(4)})`,
        result: `μ_m = ${summary.massAbsCoeffCm2Mg?.toFixed(5)} cm²/mg`,
      });

      steps.push({
        title: '4. Extrapolation to Background Floor → Maximum Beta Range R',
        expression: `R = [log₁₀(R_bg) − c] / m = (${summary.log10BgRate.toFixed(4)} − ${summary.fitIntercept.toFixed(4)}) / (${summary.fitSlope.toFixed(6)})`,
        result: `R = ${summary.measuredRangeMgCm2.toFixed(1)} mg/cm² (${summary.measuredRangeMm?.toFixed(3)} mm Al)`,
      });

      steps.push({
        title: '5. Maximum Beta Energy E_max (Feather’s Range–Energy Relation)',
        expression: `E_max = (R + 133) / 542 = (${summary.measuredRangeMgCm2.toFixed(1)} + 133) / 542`,
        result: `E_max = ${summary.measuredEmaxMeV.toFixed(3)} MeV (Error: ${summary.emaxPctError.toFixed(2)}%)`,
      });
    }

    return steps;
  }, [readings.length, summary, recordedSetup]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.measuredRangeMgCm2 === null ||
      summary.measuredEmaxMeV === null ||
      summary.referenceRangeMgCm2 === null ||
      summary.referenceEmaxMeV === null ||
      summary.rangePctError === null ||
      summary.emaxPctError === null
    ) {
      return [];
    }
    return [
      `Maximum Beta Range in Aluminium: R = ${summary.measuredRangeMgCm2.toFixed(1)} mg/cm² (Ref: ${summary.referenceRangeMgCm2.toFixed(1)} mg/cm² · Error: ${summary.rangePctError.toFixed(2)}%)`,
      `Maximum Beta Kinetic Energy: E_max = ${summary.measuredEmaxMeV.toFixed(3)} MeV (Ref: ${summary.referenceEmaxMeV.toFixed(3)} MeV · Error: ${summary.emaxPctError.toFixed(2)}%)`,
    ];
  }, [summary]);

  const printGraph: PrintGraphConfig | undefined = useMemo(() => {
    const active = summary.activeBetaReadings.filter((r) => r.log10NetRate !== null);
    if (active.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [
      {
        name: 'Recorded log₁₀(R_net)',
        kind: 'scatter',
        color: '#0284c7',
        points: active.map((r) => ({ x: r.thicknessMgCm2, y: r.log10NetRate! })),
      },
    ];
    if (active.length >= 3 && summary.fitSlope !== null && summary.fitIntercept !== null) {
      const minX = Math.min(...active.map((r) => r.thicknessMgCm2));
      const maxX = Math.max(...active.map((r) => r.thicknessMgCm2));
      series.push({
        name: 'Semi-Log Linear Fit',
        kind: 'line',
        color: '#059669',
        points: [
          { x: minX, y: summary.fitSlope * minX + summary.fitIntercept },
          { x: maxX, y: summary.fitSlope * maxX + summary.fitIntercept },
        ],
      });
    }
    return {
      title: 'Semi-Log Beta Absorption: log₁₀(R_net) vs Aluminium Thickness x (mg/cm²)',
      xLabel: 'Aluminium Foil Thickness x (mg/cm²)',
      yLabel: 'log₁₀(Net Count Rate R_net)',
      series,
    };
  }, [summary]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={BETA_FOIL_TEXTS.title}
      subtitle=""
      tableHeading="Beta Absorption in Aluminium Foils Observation Table"
      content={BETA_FOIL_REPORT}
      columns={[
        'Type',
        'x (mg/cm²)',
        't (mm)',
        'Counts N',
        'R_total (cpm)',
        'R_net (cpm)',
        'log₁₀(R_net)',
      ]}
      rows={readings.map((r) => {
        if (r.kind === 'background') {
          return ['Background', '—', '—', String(r.counts), r.totalRateCpm.toFixed(1), 'Bg Ref', '—'];
        }
        const comp = summary.foilReadings.find((f) => f.id === r.id);
        return [
          'Al Foil',
          r.thicknessMgCm2.toFixed(1),
          comp ? comp.thicknessMm.toFixed(3) : '—',
          String(r.counts),
          r.totalRateCpm.toFixed(1),
          comp ? comp.netRateCpm.toFixed(1) : '—',
          comp && comp.log10NetRate !== null ? comp.log10NetRate.toFixed(4) : 'BG Floor',
        ];
      })}
      resultItems={
        summary.isUnlocked &&
        summary.measuredRangeMgCm2 !== null &&
        summary.measuredEmaxMeV !== null &&
        summary.emaxPctError !== null &&
        summary.rangePctError !== null
          ? [
              {
                label: 'Identified Beta Source',
                value: summary.referenceLabel ?? recordedSource.safeLabel,
              },
              {
                label: 'Maximum Beta Range in Aluminium (R)',
                value: `${summary.measuredRangeMgCm2.toFixed(1)} mg/cm² (${summary.measuredRangeMm?.toFixed(3)} mm Al · Error: ${summary.rangePctError.toFixed(2)}%)`,
              },
              {
                label: 'Maximum Beta Energy (E_max)',
                value: `${summary.measuredEmaxMeV.toFixed(3)} MeV (Ref: ${summary.referenceEmaxMeV?.toFixed(3)} MeV · Error: ${summary.emaxPctError.toFixed(2)}%)`,
              },
            ]
          : [
              {
                label: 'Status',
                value:
                  summary.unlockReason ??
                  'Record 1 Background reading and at least 3 distinct Al foil thicknesses in the active absorption region.',
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={calculationSummary}
      graph={printGraph}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
        <span className={hvOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {hvOn ? 'EHT ON' : 'EHT OFF'}
        </span>
        <span className="text-amber-300">
          {sourceIn ? `x=${Number.isFinite(parsedThickness) ? parsedThickness : 0}` : 'BG OUT'}
        </span>
        <span className="text-sky-300">{hvOn ? `${live.totalRateCpm.toFixed(0)}cpm` : '0cpm'}</span>
        <span className="text-slate-300" data-testid="bfoil-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleHv}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
            hvOn
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {hvOn ? 'EHT ON' : 'EHT OFF'}
        </button>
        <button
          type="button"
          onClick={() => setSourceIn((v) => !v)}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/70 border border-sky-500/60 text-sky-200 cursor-pointer"
        >
          {sourceIn ? 'Src IN' : 'BG OUT'}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  const setupChanged =
    readings.length > 0 && !betaFoilSetupsMatch(readings[0].setup, activeSetup);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={BETA_FOIL_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={BETA_FOIL_TEXTS.formulaBanner}
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="bfoil-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {BETA_FOIL_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Readout */}
      <section id="apparatus" className="scroll-mt-20">
        <BetaMaxEnergyFoilSvg live={live} />
      </section>

      {/* Interactive Aluminium Foil Absorption Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive Beta Foil Absorption Bench
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleHv}
              aria-pressed={hvOn}
              data-testid="bfoil-hv-toggle"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
                hvOn
                  ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              EHT Supply ({BETA_FOIL_OPERATING_HV} V): {hvOn ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleResetBench}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {(summary.setupMismatch || setupChanged) && summary.recordedSetup && (
          <div
            data-testid="bfoil-setup-mismatch"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {summary.mismatchDetail} Existing observations and Result remain visible and frozen
                until you restore the recorded setup or clear the table.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="bfoil-restore-setup"
              className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: Beta Source + Timer + Mode */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Sealed Beta Source (Unknown <span className="normal-case">E_max</span> Until Measured)
            </div>
            <div className="space-y-1.5">
              {BETA_FOIL_SOURCE_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSource(item.id)}
                  data-testid={`bfoil-source-${item.id}`}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-mono border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    sourceId === item.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{item.safeLabel}</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 ml-2"
                    style={{ backgroundColor: item.accentHex }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Counter Gate Timer <span className="normal-case">t (s)</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BETA_FOIL_GATE_TIMES_S.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleSelectGateTime(sec)}
                    data-testid={`bfoil-timer-${sec}`}
                    className={`py-2 rounded-lg text-xs font-mono border cursor-pointer ${
                      gateTimeS === sec
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {sec} s
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                3. Source Position Mode
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSourceIn(false)}
                  data-testid="bfoil-mode-bg"
                  className={`py-2 px-3 rounded-lg text-xs font-mono border cursor-pointer ${
                    !sourceIn
                      ? 'bg-rose-950/60 border-rose-400 text-rose-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  Source OUT (Background)
                </button>
                <button
                  type="button"
                  onClick={() => setSourceIn(true)}
                  data-testid="bfoil-mode-source"
                  className={`py-2 px-3 rounded-lg text-xs font-mono border cursor-pointer ${
                    sourceIn
                      ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  Source IN (Absorber Run)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Aluminium Foil Thickness Entry & Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="bfoil-thickness-input" className="text-xs font-mono text-slate-300">
              4. Aluminium Foil Areal Thickness x (mg/cm²):{' '}
              <span className="text-amber-300 font-bold">
                {Number.isFinite(parsedThickness) ? parsedThickness.toFixed(1) : '—'} mg/cm²
              </span>
              {' · '}
              <span className="text-slate-400">{live.thicknessMm.toFixed(3)} mm Al</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setSourceIn(true);
                setThicknessText(String(nextFoilPreset));
              }}
              data-testid="bfoil-next-foil"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-sky-950/70 border border-sky-500/60 text-sky-200 hover:bg-sky-900/70 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              Next Foil ({nextFoilPreset} mg/cm²)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="bfoil-thickness-input"
              type="number"
              min={0}
              max={1600}
              step={10}
              value={thicknessText}
              onChange={(e) => {
                setSourceIn(true);
                setThicknessText(e.target.value);
              }}
              data-testid="bfoil-thickness-input"
              className="w-36 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
            />
            <span className="text-xs font-mono text-slate-400">mg/cm²</span>
            <input
              type="range"
              min={0}
              max={1400}
              step={25}
              value={Number.isFinite(parsedThickness) ? Math.min(1400, Math.max(0, parsedThickness)) : 0}
              onChange={(e) => {
                setSourceIn(true);
                setThicknessText(e.target.value);
              }}
              aria-label="Aluminium foil areal thickness slider in milligrams per square centimeter"
              className="flex-1 min-w-[160px] accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BETA_FOIL_COMMON_PRESETS_MG_CM2.map((xVal) => {
              const recorded = readings.some(
                (r) => r.kind === 'source' && Math.abs(r.thicknessMgCm2 - xVal) < 1
              );
              return (
                <button
                  key={xVal}
                  type="button"
                  onClick={() => {
                    setSourceIn(true);
                    setThicknessText(String(xVal));
                  }}
                  data-testid={`bfoil-preset-${xVal}`}
                  className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                    sourceIn && Math.abs(parsedThickness - xVal) < 0.5
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : recorded
                      ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {xVal}{recorded ? ' ✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Bar & Status Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="bfoil-progress-count">
            Total Recorded: <span className="text-amber-300 font-bold">{summary.totalReadings}</span>{' '}
            ({summary.backgroundReadings.length} BG + {summary.foilReadings.length} Foil ·{' '}
            {summary.activeBetaReadings.length} active beta pts, min {BETA_FOIL_MIN_ACTIVE_READINGS})
          </div>

          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="bfoil-record-btn"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-bold transition-colors cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-600 text-slate-300'
            }`}
          >
            <Radio className="w-4 h-4" aria-hidden="true" />
            {sourceIn
              ? `Record Al Foil x = ${Number.isFinite(parsedThickness) ? parsedThickness.toFixed(1) : '—'} mg/cm²`
              : 'Record Background Count (Source OUT)'}
          </button>
        </div>

        {(statusMessage || (!validation.ok && validation.reason)) && (
          <div
            data-testid="bfoil-status-msg"
            className={`rounded-lg border px-3.5 py-2 text-xs font-mono ${
              validation.ok
                ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                : 'border-amber-500/30 bg-amber-950/30 text-amber-200'
            }`}
          >
            {statusMessage ?? validation.reason}
          </div>
        )}
      </section>

      {/* Observation Data Table */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Data Table</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="bfoil-table-count">
              ({readings.length} readings)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">x (mg/cm²)</th>
                <th className="px-3 py-2.5">t (mm)</th>
                <th className="px-3 py-2.5">Counts N</th>
                <th className="px-3 py-2.5">R_total (cpm)</th>
                <th className="px-3 py-2.5">R_net (cpm)</th>
                <th className="px-3 py-2.5">log₁₀(R_net)</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-slate-500">
                    No counts recorded yet. Switch EHT ON, record Background (Source OUT), then
                    record counts across 3 or more distinct aluminium foil thicknesses.
                  </td>
                </tr>
              ) : (
                readings.map((r) => {
                  const comp =
                    r.kind === 'source'
                      ? summary.foilReadings.find((f) => f.id === r.id)
                      : undefined;
                  return (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-3 py-2">
                        <span
                          className={
                            r.kind === 'background'
                              ? 'text-rose-300 font-semibold'
                              : comp?.isActiveBetaRegion
                              ? 'text-emerald-300 font-semibold'
                              : 'text-slate-400 font-semibold'
                          }
                        >
                          {r.kind === 'background'
                            ? 'Background'
                            : comp?.isActiveBetaRegion
                            ? 'Al Foil (β)'
                            : 'Al Foil (BG Floor)'}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {r.kind === 'background' ? '—' : r.thicknessMgCm2.toFixed(1)}
                      </td>
                      <td className="px-3 py-2">
                        {comp ? comp.thicknessMm.toFixed(3) : '—'}
                      </td>
                      <td className="px-3 py-2">{r.counts.toLocaleString('en-US')}</td>
                      <td className="px-3 py-2">{r.totalRateCpm.toFixed(1)}</td>
                      <td className="px-3 py-2 text-sky-300">
                        {r.kind === 'background'
                          ? 'Bg Ref'
                          : summary.meanBgRateCpm !== null && comp
                          ? comp.netRateCpm.toFixed(1)
                          : 'Need BG'}
                      </td>
                      <td className="px-3 py-2 text-amber-300 font-semibold">
                        {r.kind === 'background'
                          ? summary.log10BgRate !== null
                            ? summary.log10BgRate.toFixed(4)
                            : '—'
                          : comp && comp.isActiveBetaRegion && comp.log10NetRate !== null
                          ? comp.log10NetRate.toFixed(4)
                          : comp && summary.meanBgRateCpm !== null
                          ? 'BG Floor'
                          : '—'}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete ${r.kind === 'background' ? 'background' : `x = ${r.thicknessMgCm2} mg/cm²`} reading`}
                          className="p-1.5 rounded hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Semi-Log Graph */}
      <BetaMaxEnergyFoilGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={BETA_FOIL_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record Background (Source OUT) and aluminium foil counts across distinct areal thicknesses to see the live step-by-step range and energy calculation."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.activeBetaReadings.length}
        minReadings={BETA_FOIL_MIN_ACTIVE_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least 1 Background reading and ${BETA_FOIL_MIN_ACTIVE_READINGS} distinct active aluminium foil thicknesses to determine range R and E_max.`
        }
        requirementLabel="distinct active aluminium foil thicknesses (plus 1 Background count)"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen under recorded setup:</strong> {summary.mismatchDetail}
            </span>
          ) : undefined
        }
        discussion={
          summary.isUnlocked && summary.referenceLabel ? (
            <span>
              <strong>Reference &amp; Absorption Summary:</strong> {summary.referenceLabel}. Mass
              absorption coefficient μ_m = {summary.massAbsCoeffCm2Mg?.toFixed(5)} cm²/mg (R² ={' '}
              {summary.fitR2?.toFixed(4)}), range error = {summary.rangePctError?.toFixed(2)}%.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Maximum Beta Range (R)',
            value:
              summary.measuredRangeMgCm2 !== null
                ? `${summary.measuredRangeMgCm2.toFixed(1)} mg/cm²`
                : '—',
            subValue:
              summary.measuredRangeMm !== null
                ? `(${summary.measuredRangeMm.toFixed(3)} mm Al)`
                : undefined,
            tone: 'sky',
            testId: 'bfoil-result-range',
          },
          {
            label: 'Maximum Beta Energy (E_max)',
            value:
              summary.measuredEmaxMeV !== null
                ? `${summary.measuredEmaxMeV.toFixed(3)} MeV`
                : '—',
            subValue:
              summary.referenceEmaxMeV !== null
                ? `(Ref ${summary.referenceEmaxMeV.toFixed(3)} MeV)`
                : undefined,
            tone: 'amber',
            testId: 'bfoil-result-emax',
          },
          {
            label: 'Percentage Error (E_max)',
            value: summary.emaxPctError !== null ? `${summary.emaxPctError.toFixed(2)}%` : '—',
            subValue: `(${summary.totalReadings} total pts)`,
            tone: 'emerald',
            testId: 'bfoil-result-error',
          },
        ]}
      />

      {/* Precautions */}
      <PrecautionsSection items={BETA_FOIL_PRECAUTIONS} />

      {/* Viva Questions (8 items, answers hidden until clicked) */}
      <GenericVivaSection heading="Viva Questions" questions={BETA_FOIL_VIVA} />
    </ExperimentShell>
  );
};
