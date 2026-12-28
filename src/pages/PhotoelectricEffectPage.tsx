import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Minus,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Sun,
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
import { PhotoelectricEffectGraph } from '../components/PhotoelectricEffectGraph';
import { PhotoelectricEffectSvg } from '../components/PhotoelectricEffectSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  PE_PRECAUTIONS,
  PE_REPORT,
  PE_TEXTS,
  PE_VIVA,
} from '../data/content/photoelectric-effect';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  PE_CATHODES,
  PE_CATHODE_LIST,
  PE_ELECTRON_CHARGE_1E19,
  PE_FILTERS,
  PE_MIN_READINGS,
  PE_PLANCK_TRUE_1E34,
  PeCathodeId,
  PeReading,
  computePeLiveState,
  computePeSummary,
  createPeReading,
  validatePeReading,
} from '../utils/photoelectricEffect';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'photoelectric-effect';

export const PhotoelectricEffectPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<PeReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.wavelengthNm}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        cathodeId: (readings[0]?.cathodeId ?? 'tube-a') as PeCathodeId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Mercury lamp & retarding DC supply ALWAYS start OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [cathodeId, setCathodeId] = useState<PeCathodeId>(initialSettings.cathodeId);
  const [wavelengthNm, setWavelengthNm] = useState<number>(365);
  const [retardingVoltageV, setRetardingVoltageV] = useState<number>(0);
  const [intensityPct, setIntensityPct] = useState<number>(100);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { cathodeId });

  const live = useMemo(
    () =>
      computePeLiveState({
        powerOn,
        cathodeId,
        wavelengthNm,
        retardingVoltageV,
        intensityPct,
      }),
    [powerOn, cathodeId, wavelengthNm, retardingVoltageV, intensityPct]
  );

  const validation = useMemo(() => validatePeReading(live, readings), [live, readings]);
  const summary = useMemo(() => computePeSummary(readings, cathodeId), [readings, cathodeId]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Mercury lamp and retarding DC supply switched ON (${wavelengthNm} nm filter).`
          : 'Mercury lamp and retarding DC supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectCathode = (nextCathode: PeCathodeId) => {
    setCathodeId(nextCathode);
    setRetardingVoltageV(0);
    if (readings.length > 0 && readings[0].cathodeId !== nextCathode) {
      setStatusMessage(
        'Photocell cathode changed after recording. Existing rows and Result stay visible and frozen under the recorded photocell.'
      );
    } else {
      setStatusMessage(`Installed ${PE_CATHODES[nextCathode].safeLabel}.`);
    }
  };

  const handleSelectWavelength = (wl: number) => {
    setWavelengthNm(wl);
    setRetardingVoltageV(0);
    setStatusMessage(`Inserted ${wl} nm monochromatic filter and reset retarding voltage to 0.00 V.`);
  };

  const handleStepVoltage = (delta: number) => {
    setRetardingVoltageV((prev) => {
      const next = Math.max(0, Math.min(2.0, Math.round((prev + delta) * 100) / 100));
      return next;
    });
  };

  const handleRestoreSetup = () => {
    if (summary.recordedCathodeId) {
      setCathodeId(summary.recordedCathodeId);
      setRetardingVoltageV(0);
      setStatusMessage(
        `Restored recorded photocell (${PE_CATHODES[summary.recordedCathodeId].safeLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record stopping potential yet.');
      return;
    }
    const row = createPeReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded exact stopping potential V₀ = ${row.stoppingVoltageV.toFixed(2)} V at λ = ${row.wavelengthNm} nm (f = ${row.frequency1e14Hz.toFixed(3)} × 10¹⁴ Hz).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all photoelectric effect readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setWavelengthNm(365);
    setRetardingVoltageV(0);
    setIntensityPct(100);
    setStatusMessage('Photoelectric bench reset. Mercury lamp and DC supply are OFF.');
  };

  const nextFilter = useMemo(() => {
    return (
      PE_FILTERS.find((f) => !readings.some((r) => r.wavelengthNm === f.wavelengthNm)) ??
      PE_FILTERS[0]
    );
  }, [readings]);

  const recordedCathode = PE_CATHODES[summary.recordedCathodeId ?? cathodeId];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    const sample = summary.sortedReadings[0];
    if (sample) {
      steps.push({
        title: '1. Photon Frequency Conversion f = c / λ',
        expression: `For λ = ${sample.wavelengthNm} nm = ${sample.wavelengthNm} × 10⁻⁹ m: f = (2.9979 × 10⁸ m/s) / (${sample.wavelengthNm} × 10⁻⁹ m)`,
        result: `f = ${sample.frequency1e14Hz.toFixed(3)} × 10¹⁴ Hz · V₀ = ${sample.stoppingVoltageV.toFixed(2)} V`,
      });
    }

    if (
      summary.slopeVPer1e14Hz !== null &&
      summary.interceptV !== null &&
      summary.measuredPlanckH1e34 !== null &&
      summary.measuredWorkFunctionEv !== null &&
      summary.measuredThreshold1e14Hz !== null &&
      summary.linearR2 !== null
    ) {
      steps.push({
        title: '2. Linear Regression of V₀ vs f (Slope = h / e)',
        expression: `OLS fit across ${summary.sortedReadings.length} filters: V₀ = (${summary.slopeVPer1e14Hz.toFixed(4)}) f₁₄ + (${summary.interceptV.toFixed(3)}) V (R² = ${summary.linearR2.toFixed(4)})`,
        result: `h / e = ${(summary.slopeVPer1e14Hz * 10).toFixed(3)} × 10⁻¹⁵ V·s`,
      });

      steps.push({
        title: "3. Planck's Constant h = e × (Slope)",
        expression: `h = (${PE_ELECTRON_CHARGE_1E19} × 10⁻¹⁹ C) × (${summary.slopeVPer1e14Hz.toFixed(4)} × 10⁻¹⁴ V·s)`,
        result: `h = ${summary.measuredPlanckH1e34.toFixed(3)} × 10⁻³⁴ J·s`,
      });

      steps.push({
        title: '4. Work Function φ = −e·(Intercept) & Threshold Frequency f₀',
        expression: `φ = −(${summary.interceptV.toFixed(3)}) eV = ${summary.measuredWorkFunctionEv.toFixed(3)} eV  ·  f₀ = φ / (h/e) = ${summary.measuredWorkFunctionEv.toFixed(3)} / ${summary.slopeVPer1e14Hz.toFixed(4)}`,
        result: `φ = ${summary.measuredWorkFunctionEv.toFixed(3)} eV · f₀ = ${summary.measuredThreshold1e14Hz.toFixed(2)} × 10¹⁴ Hz`,
      });
    }

    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.measuredPlanckH1e34 === null ||
      summary.planckErrorPct === null ||
      summary.measuredWorkFunctionEv === null ||
      summary.workFunctionErrorPct === null ||
      summary.measuredThreshold1e14Hz === null
    ) {
      return [];
    }
    return [
      `Planck's Constant: h = ${summary.measuredPlanckH1e34.toFixed(3)} × 10⁻³⁴ J·s (Accepted ${PE_PLANCK_TRUE_1E34} × 10⁻³⁴ · ${summary.planckErrorPct.toFixed(2)}% err)`,
      `Cathode Work Function: φ = ${summary.measuredWorkFunctionEv.toFixed(3)} eV (Nominal ${summary.trueWorkFunctionEv.toFixed(2)} eV · ${summary.workFunctionErrorPct.toFixed(2)}% err)`,
      `Threshold Frequency: f₀ = ${summary.measuredThreshold1e14Hz.toFixed(2)} × 10¹⁴ Hz · Linearity R² = ${summary.linearR2!.toFixed(4)}`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Filter λ (nm)',
    'Frequency f (×10¹⁴ Hz)',
    'Stopping V₀ (V)',
    'K_max = eV₀ (eV)',
  ];
  const reportTableRows = summary.sortedReadings.map((r) => [
    String(r.wavelengthNm),
    r.frequency1e14Hz.toFixed(3),
    r.stoppingVoltageV.toFixed(2),
    r.stoppingVoltageV.toFixed(2),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r) => ({
      x: r.frequency1e14Hz,
      y: r.stoppingVoltageV,
    }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured V₀', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (
      pts.length >= 3 &&
      summary.slopeVPer1e14Hz !== null &&
      summary.interceptV !== null
    ) {
      const minX = Math.min(...pts.map((p) => p.x));
      const maxX = Math.max(...pts.map((p) => p.x));
      series.push({
        name: 'Linear Fit (h/e)',
        kind: 'line',
        color: '#d97706',
        points: [
          { x: minX, y: summary.slopeVPer1e14Hz * minX + summary.interceptV },
          { x: maxX, y: summary.slopeVPer1e14Hz * maxX + summary.interceptV },
        ],
      });
    }
    return {
      title: `Photoelectric Stopping Potential (${recordedCathode.shortName}): V₀ (V) vs Frequency f (×10¹⁴ Hz)`,
      xLabel: 'Incident Frequency f (×10¹⁴ Hz)',
      yLabel: 'Stopping Potential V₀ (V)',
      series,
    };
  }, [summary, recordedCathode.shortName]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ON' : 'OFF'}
        </span>
        <span className="text-sky-300">{wavelengthNm} nm</span>
        <span className="text-amber-300">V={retardingVoltageV.toFixed(2)}V</span>
        <span className="text-emerald-300">
          {powerOn ? `${live.photocurrentUa.toFixed(2)}µA` : '—'}
        </span>
        <span className="text-slate-300" data-testid="pe-mobile-progress">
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
          onClick={() => handleSelectWavelength(nextFilter.wavelengthNm)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextFilter.wavelengthNm}nm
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
      title="Photoelectric Effect"
      subtitle="Stopping Potential V₀ vs Light Frequency f · Determination of Planck's Constant h & Work Function φ"
      footerFormula={PE_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="pe-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {PE_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Photoelectric Effect"
          subtitle={`${recordedCathode.shortName} · Mercury Spectral Filters (365–577 nm)`}
          tableHeading="Observation Table: Wavelength, Frequency & Stopping Potential V₀"
          content={PE_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.measuredPlanckH1e34 !== null &&
            summary.measuredWorkFunctionEv !== null &&
            summary.measuredThreshold1e14Hz !== null
              ? [
                  {
                    label: "Planck's Constant h",
                    value: `${summary.measuredPlanckH1e34.toFixed(3)} × 10⁻³⁴ J·s (${summary.planckErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Work Function φ',
                    value: `${summary.measuredWorkFunctionEv.toFixed(3)} eV (Nom ${summary.trueWorkFunctionEv.toFixed(2)} eV · ${summary.workFunctionErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Threshold Frequency f₀',
                    value: `${summary.measuredThreshold1e14Hz.toFixed(2)} × 10¹⁴ Hz (R² = ${summary.linearR2!.toFixed(4)})`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record exact stopping potential V₀ for ≥3 monochromatic filters to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <PhotoelectricEffectSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Mercury Lamp, Monochromatic Filters & Retarding Voltage Controls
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

        {/* Row 1: Power + Photocell Selector + Lamp Intensity Iris */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Mercury Lamp & DC Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="pe-power-toggle"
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
            <label htmlFor="pe-cathode-select" className="block text-xs font-mono text-slate-400">
              2. Vacuum Photocell Cathode
            </label>
            <select
              id="pe-cathode-select"
              value={cathodeId}
              onChange={(e) => handleSelectCathode(e.target.value as PeCathodeId)}
              data-testid="pe-cathode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {PE_CATHODE_LIST.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Lamp Intensity Iris (Tests V₀ Invariance)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[50, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setIntensityPct(pct)}
                  data-testid={`pe-intensity-${pct}`}
                  className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    intensityPct === pct
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  {pct}% Intensity
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="pe-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Photocell changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible and
                frozen under the recorded photocell. Restore the recorded photocell to add more
                readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="pe-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Photocell
            </button>
          </div>
        )}

        {/* Row 2: Monochromatic Spectral Filter Selector */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              4. Monochromatic Optical Filter Wavelength λ (nm)
            </span>
            <span className="text-xs font-mono text-sky-300">
              Selected: {live.filter.name} · f = {live.filter.frequency1e14Hz.toFixed(3)} × 10¹⁴ Hz
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {PE_FILTERS.map((f) => {
              const active = wavelengthNm === f.wavelengthNm;
              const recorded = readings.some((r) => r.wavelengthNm === f.wavelengthNm);
              return (
                <button
                  key={f.wavelengthNm}
                  type="button"
                  onClick={() => handleSelectWavelength(f.wavelengthNm)}
                  data-testid={`pe-filter-${f.wavelengthNm}`}
                  className={`px-2.5 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors text-left ${
                    active
                      ? 'bg-slate-800 border-amber-400 text-white font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                        style={{ backgroundColor: f.beamColor }}
                      />
                      {f.wavelengthNm} nm
                    </span>
                    {recorded && <span className="text-[10px] text-emerald-400">✓</span>}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {f.frequency1e14Hz.toFixed(2)}×10¹⁴ Hz
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Fine Retarding Voltage Slider & ±0.01 V Step Controls */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="pe-voltage-slider" className="text-xs font-mono text-slate-300 font-semibold">
              5. Retarding Voltage V (Dial up until microammeter just drops to 0.00 µA)
            </label>
            <div className="flex items-center gap-3 text-sm font-mono font-bold">
              <span className="text-amber-300">V = {retardingVoltageV.toFixed(2)} V</span>
              <span
                className={
                  live.cutoffState === 'exact-cutoff'
                    ? 'text-emerald-300'
                    : live.photocurrentUa > 0
                      ? 'text-sky-300'
                      : 'text-slate-400'
                }
                data-testid="pe-live-current"
              >
                I = {powerOn ? `${live.photocurrentUa.toFixed(2)} µA` : '—'}
              </span>
            </div>
          </div>

          <input
            id="pe-voltage-slider"
            type="range"
            min={0}
            max={2.0}
            step={0.01}
            value={retardingVoltageV}
            onChange={(e) => setRetardingVoltageV(Number(e.target.value))}
            data-testid="pe-voltage-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {[-0.1, -0.01, 0.01, 0.1].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => handleStepVoltage(delta)}
                data-testid={`pe-v-step-${delta > 0 ? 'plus' : 'minus'}-${Math.abs(delta)}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400 cursor-pointer"
              >
                {delta > 0 ? <Plus className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                {Math.abs(delta).toFixed(2)} V
              </button>
            ))}
            <button
              type="button"
              onClick={() => setRetardingVoltageV(0)}
              className="px-2.5 py-1 rounded-md text-xs font-mono border border-slate-700 bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
            >
              Reset 0.00 V
            </button>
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
                data-testid="pe-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="pe-gate-reason">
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
            data-testid="pe-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Stopping Potential V₀ ({wavelengthNm} nm)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="pe-readings-progress">
            Recorded filters:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> / {PE_MIN_READINGS}+ required
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Wavelength, Frequency & Stopping Potential V₀
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="pe-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Filter λ (nm)</th>
                  <th className="py-2.5 px-3">Frequency f (×10¹⁴ Hz)</th>
                  <th className="py-2.5 px-3">Stopping V₀ (V)</th>
                  <th className="py-2.5 px-3">K_max = eV₀ (eV)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch Power ON, select a monochromatic filter, dial retarding voltage V until photocurrent just drops to 0.00 µA, and record ≥3 wavelengths.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3">
                        <span className="inline-flex items-center gap-2 text-slate-100 font-semibold">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ backgroundColor: r.beamColor }}
                          />
                          {r.wavelengthNm} nm
                        </span>
                      </td>
                      <td className="py-2 px-3 text-violet-300">{r.frequency1e14Hz.toFixed(3)}</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.stoppingVoltageV.toFixed(2)}</td>
                      <td className="py-2 px-3 text-emerald-300">{r.stoppingVoltageV.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for ${r.wavelengthNm} nm`}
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
      <PhotoelectricEffectGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="eV₀ = hf − φ  ·  V₀ = (h/e) f − (φ/e)  ·  h = e × slope  ·  f₀ = φ / (h/e)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record exact stopping potentials V₀ across at least 3 monochromatic wavelengths to calculate Planck's constant h and cathode work function φ."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={PE_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct spectral wavelengths"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded photocell:</strong> {summary.mismatchDetail} Your readings
              and photoelectric results stay visible and frozen under the recorded photocell.
            </span>
          ) : undefined
        }
        items={[
          {
            label: "Planck's Constant h",
            value:
              summary.isUnlocked && summary.measuredPlanckH1e34 !== null
                ? `${summary.measuredPlanckH1e34.toFixed(3)} × 10⁻³⁴ J·s`
                : '—',
            subValue:
              summary.isUnlocked && summary.planckErrorPct !== null
                ? `(Accepted 6.626 × 10⁻³⁴ · ${summary.planckErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'pe-result-h',
          },
          {
            label: 'Work Function φ',
            value:
              summary.isUnlocked && summary.measuredWorkFunctionEv !== null
                ? `${summary.measuredWorkFunctionEv.toFixed(3)} eV`
                : '—',
            subValue:
              summary.isUnlocked && summary.workFunctionErrorPct !== null
                ? `(Nom ${summary.trueWorkFunctionEv.toFixed(2)} eV · ${summary.workFunctionErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'pe-result-phi',
          },
          {
            label: 'Threshold Frequency f₀',
            value:
              summary.isUnlocked && summary.measuredThreshold1e14Hz !== null
                ? `${summary.measuredThreshold1e14Hz.toFixed(2)} × 10¹⁴ Hz`
                : '—',
            subValue:
              summary.isUnlocked && summary.linearR2 !== null
                ? `(Linear fit R² = ${summary.linearR2.toFixed(4)})`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'pe-result-f0',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedCathodeId ? (
            <p>
              <strong className="text-slate-100">Cathode Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {PE_CATHODES[summary.recordedCathodeId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={PE_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Photoelectric Effect"
        questions={PE_VIVA}
      />
    </ExperimentShell>
  );
};
