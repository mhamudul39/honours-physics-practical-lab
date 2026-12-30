import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Thermometer,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { FourProbeGermaniumSvg } from '../components/FourProbeGermaniumSvg';
import { FourProbeGermaniumGraph } from '../components/FourProbeGermaniumGraph';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { CalculationSection, type CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import {
  BOLTZMANN_EV_PER_K,
  CURRENT_PRESETS_MA,
  GE_ACCEPTED_BAND_GAP_EV,
  GE_MAX_TEMP_C,
  GE_MIN_READINGS,
  GE_MIN_TEMP_C,
  PROBE_SPACING_PRESETS_CM,
  QUICK_TEMP_STEPS_C,
  WAFER_THICKNESS_PRESETS_CM,
  analyzeGeBandGap,
  isDuplicateGeTemp,
  simulateGeFourProbe,
  type GeFourProbeReading,
  type GeFourProbeSetup,
} from '../utils/fourProbeGermanium';
import {
  GE_FP_PRECAUTIONS,
  GE_FP_REPORT,
  GE_FP_TEXTS,
  GE_FP_VIVA,
} from '../data/content/four-probe-germanium';

const EXPERIMENT_ID = 'four-probe-germanium';

export const FourProbeGermaniumPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [probeSpacingCm, setProbeSpacingCm] = useState<number>(0.2);
  const [thicknessCm, setThicknessCm] = useState<number>(0.05);
  const [currentMa, setCurrentMa] = useState<number>(2.0);
  const [tempC, setTempC] = useState<number>(25);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<GeFourProbeReading>(EXPERIMENT_ID);

  const activeSetup: GeFourProbeSetup = useMemo(
    () => ({ probeSpacingCm, thicknessCm, currentMa }),
    [probeSpacingCm, thicknessCm, currentMa]
  );

  const currentMeasurement = useMemo(
    () => simulateGeFourProbe(tempC, activeSetup),
    [tempC, activeSetup]
  );

  const summary = useMemo(
    () => analyzeGeBandGap(readings, activeSetup),
    [readings, activeSetup]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `Four-Probe & Oven Power ON (s = ${probeSpacingCm.toFixed(2)} cm, W = ${thicknessCm.toFixed(2)} cm, I = ${currentMa.toFixed(1)} mA). Set temperature T and record at least ${GE_MIN_READINGS} points.`
          : 'Four-Probe & Oven Power switched OFF. Apparatus returned to standby.'
      );
      return next;
    });
  };

  const handleRestoreRecordedSetup = () => {
    setProbeSpacingCm(summary.recordedSetup.probeSpacingCm);
    setThicknessCm(summary.recordedSetup.thicknessCm);
    setCurrentMa(summary.recordedSetup.currentMa);
    setStatusMsg(
      `Restored recorded setup: s = ${summary.recordedSetup.probeSpacingCm.toFixed(2)} cm, W = ${summary.recordedSetup.thicknessCm.toFixed(2)} cm, I = ${summary.recordedSetup.currentMa.toFixed(1)} mA.`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg('Power is OFF. Switch Four-Probe & Oven Power ON before recording measurements.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Setup changed (recorded table uses s = ${summary.recordedSetup.probeSpacingCm.toFixed(2)} cm, W = ${summary.recordedSetup.thicknessCm.toFixed(2)} cm, I = ${summary.recordedSetup.currentMa.toFixed(1)} mA). Restore that setup or clear the table first.`
      );
      return;
    }
    if (isDuplicateGeTemp(readings, currentMeasurement.tempC)) {
      setStatusMsg(
        `Duplicate temperature refused: a reading near T = ${currentMeasurement.tempC.toFixed(1)} °C is already recorded. Adjust temperature by at least 1 °C.`
      );
      return;
    }

    const nextRow: GeFourProbeReading = {
      id: `gefp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      setup: { ...activeSetup },
      ...currentMeasurement,
    };

    const updated = [...readings, nextRow].sort((a, b) => a.tempC - b.tempC);
    setReadings(updated);
    setStatusMsg(
      `Recorded T = ${nextRow.tempC.toFixed(1)} °C (${nextRow.tempK.toFixed(1)} K): V = ${nextRow.voltageMv.toFixed(2)} mV, ρ = ${nextRow.rhoOhmCm.toFixed(2)} Ω·cm, σ = ${nextRow.sigmaSPerCm.toFixed(4)} S/cm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Removed temperature reading and recalculated Arrhenius fit.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all Germanium four-probe readings.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const first = readings[0];
    const last = readings[readings.length - 1];
    const steps: CalculationStep[] = [
      {
        title: '1. Valdes Finite-Thickness Correction Factor G_7(W/s)',
        expression: `s = ${summary.recordedSetup.probeSpacingCm.toFixed(2)} cm,  W = ${summary.recordedSetup.thicknessCm.toFixed(2)} cm,  W/s = ${(summary.recordedSetup.thicknessCm / summary.recordedSetup.probeSpacingCm).toFixed(3)},  I = ${summary.recordedSetup.currentMa.toFixed(2)} mA\nρ_0 = 2πs (V / I),   ρ = ρ_0 / G_7(W/s),   σ = 1 / ρ`,
        result: `G_7 = ${first.g7Factor.toFixed(4)}`,
      },
      {
        title: '2. Sample Resistivity & Conductivity Conversion (Lowest vs Highest T)',
        expression: `At ${first.tempC.toFixed(1)} °C: V = ${first.voltageMv.toFixed(2)} mV → ρ = ${first.rhoOhmCm.toFixed(2)} Ω·cm, ln(σ) = ${first.lnSigma.toFixed(3)}\nAt ${last.tempC.toFixed(1)} °C: V = ${last.voltageMv.toFixed(2)} mV → ρ = ${last.rhoOhmCm.toFixed(2)} Ω·cm, ln(σ) = ${last.lnSigma.toFixed(3)}`,
        result: `${summary.maxRhoOhmCm.toFixed(2)} → ${summary.minRhoOhmCm.toFixed(2)} Ω·cm`,
      },
    ];

    if (summary.ready) {
      steps.push(
        {
          title: '3. Ordinary Least-Squares Slope of ln(σ) vs 1000/T',
          expression: `m = S_xy / S_xx = (${summary.sxy.toFixed(5)}) / (${summary.sxx.toFixed(5)})   [N = ${summary.count} points]\nx̄ = ${summary.xMean.toFixed(4)} K⁻¹,  ȳ = ${summary.yMean.toFixed(4)},  R² = ${summary.rSquared.toFixed(5)}`,
          result: `m = ${summary.slopeK.toFixed(4)} K`,
        },
        {
          title: '4. Energy Band Gap E_g of Germanium',
          expression: `E_g = −2000 · k_B · m = −2000 × ${BOLTZMANN_EV_PER_K.toExponential(4)} × (${summary.slopeK.toFixed(4)})`,
          result: `E_g = ${summary.bandGapEv.toFixed(4)} eV`,
        },
        {
          title: '5. Percentage Error vs Accepted Germanium Band Gap (0.66 eV)',
          expression: `% Error = |${summary.bandGapEv.toFixed(4)} − ${GE_ACCEPTED_BAND_GAP_EV.toFixed(2)}| / ${GE_ACCEPTED_BAND_GAP_EV.toFixed(2)} × 100%`,
          result: `${summary.percentError.toFixed(2)} %`,
        }
      );
    }
    return steps;
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    if (!summary.ready) return [];
    return [
      {
        label: 'Germanium Band Gap (E_g)',
        value: `${summary.bandGapEv.toFixed(3)} eV`,
        subValue: `Accepted: ${GE_ACCEPTED_BAND_GAP_EV.toFixed(2)} eV`,
        tone: 'emerald' as const,
        testId: 'gefp-result-eg',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `R² = ${summary.rSquared.toFixed(5)} across ${summary.count} points`,
        tone: 'amber' as const,
        testId: 'gefp-result-error',
      },
      {
        label: 'Room-Temp Resistivity ρ(25 °C)',
        value: `${summary.roomTempRhoOhmCm.toFixed(2)} Ω·cm`,
        subValue: `Slope m = ${summary.slopeK.toFixed(3)} K · G_7 = ${readings[0].g7Factor.toFixed(3)}`,
        tone: 'sky' as const,
        testId: 'gefp-result-rho',
      },
    ];
  }, [summary, readings]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length < 2) return undefined;
    const sorted = [...readings].sort((a, b) => a.invTemp1000 - b.invTemp1000);
    const series: PrintGraphConfig['series'] = [
      {
        name: 'Measured Ge Points',
        kind: 'scatter',
        color: '#059669',
        points: sorted.map((r) => ({ x: r.invTemp1000, y: r.lnSigma })),
      },
    ];
    if (summary.sxx > 1e-9) {
      const x1 = sorted[0].invTemp1000;
      const x2 = sorted[sorted.length - 1].invTemp1000;
      series.push({
        name: `OLS Fit (m = ${summary.slopeK.toFixed(3)} K)`,
        kind: 'line',
        color: '#0284c7',
        points: [
          { x: x1, y: summary.intercept + summary.slopeK * x1 },
          { x: x2, y: summary.intercept + summary.slopeK * x2 },
        ],
      });
    }
    return {
      title: 'Arrhenius Plot: ln(σ) vs 1000/T (Germanium Four-Probe)',
      xLabel: '1000 / T (K⁻¹)',
      yLabel: 'ln(σ) [σ in S/cm]',
      series,
    };
  }, [readings, summary]);

  const reportColumns = [
    '#',
    'T (°C)',
    'T (K)',
    '1000/T (K⁻¹)',
    'I (mA)',
    'V (mV)',
    'ρ (Ω·cm)',
    'σ (S/cm)',
    'ln(σ)',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.tempC.toFixed(1),
    r.tempK.toFixed(2),
    r.invTemp1000.toFixed(3),
    r.currentMa.toFixed(2),
    r.voltageMv.toFixed(2),
    r.rhoOhmCm.toFixed(2),
    r.sigmaSPerCm.toFixed(4),
    r.lnSigma.toFixed(3),
  ]);

  const resultStatement = summary.ready
    ? `Using the collinear four-probe method with Valdes thickness correction G_7(W/s) = ${readings[0].g7Factor.toFixed(3)} across ${summary.minTempC.toFixed(0)}–${summary.maxTempC.toFixed(0)} °C, the electrical resistivity of Germanium fell from ${summary.maxRhoOhmCm.toFixed(2)} Ω·cm to ${summary.minRhoOhmCm.toFixed(2)} Ω·cm. From the linear Arrhenius fit of ln(σ) vs 1000/T (slope = ${summary.slopeK.toFixed(3)} K, R² = ${summary.rSquared.toFixed(5)}), the forbidden energy band gap of Germanium was found to be E_g = ${summary.bandGapEv.toFixed(3)} eV (percentage error ${summary.percentError.toFixed(2)}% relative to accepted 0.66 eV).`
    : `Record at least ${GE_MIN_READINGS} distinct temperatures (currently ${readings.length}) to determine the Germanium band gap.`;

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={GE_FP_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Germanium Four-Probe Temperature Log (s = ${summary.recordedSetup.probeSpacingCm.toFixed(2)} cm, W = ${summary.recordedSetup.thicknessCm.toFixed(2)} cm, I = ${summary.recordedSetup.currentMa.toFixed(1)} mA)`}
      content={GE_FP_REPORT}
      columns={reportColumns}
      rows={reportRows}
      resultItems={
        summary.ready
          ? resultItems.map((it) => ({
              label: it.label,
              value: it.subValue ? `${it.value} (${it.subValue})` : it.value,
            }))
          : [{ label: 'Status', value: resultStatement }]
      }
      calculationSteps={calculationSteps}
      calculationSummary={[resultStatement]}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `${currentMeasurement.tempC.toFixed(0)}°C` : 'POWER OFF'}
        </span>
        <span className="text-amber-300">
          {powerOn ? `V = ${currentMeasurement.voltageMv.toFixed(1)} mV` : 'Standby'}
        </span>
        <span className="text-sky-300">
          {powerOn ? `ρ = ${currentMeasurement.rhoOhmCm.toFixed(1)} Ω·cm` : '—'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length}/{GE_MIN_READINGS}+
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={GE_FP_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={GE_FP_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {GE_FP_TEXTS.objective}
          </p>
        </section>
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <FourProbeGermaniumSvg
          powerOn={powerOn}
          setup={activeSetup}
          measurement={currentMeasurement}
        />

        {/* Sticky Live Readout Strip */}
        <div
          data-testid="gefp-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Oven Temp T</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-orange-300' : 'text-slate-400'}`}>
                {powerOn
                  ? `${currentMeasurement.tempC.toFixed(1)} °C (${currentMeasurement.tempK.toFixed(1)} K)`
                  : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Inner Voltage V</div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="gefp-voltage-readout">
                {powerOn ? `${currentMeasurement.voltageMv.toFixed(2)} mV` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Resistivity ρ(T)</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn ? `${currentMeasurement.rhoOhmCm.toFixed(2)} Ω·cm` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Conductivity σ &amp; ln(σ)</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn
                  ? `${currentMeasurement.sigmaSPerCm.toFixed(4)} S/cm (${currentMeasurement.lnSigma.toFixed(2)})`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Four-Probe &amp; Oven Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="gefp-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Four-Probe & Oven Power: ON' : 'Four-Probe & Oven Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="gefp-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to{' '}
                  <strong>
                    s = {summary.recordedSetup.probeSpacingCm.toFixed(2)} cm, W ={' '}
                    {summary.recordedSetup.thicknessCm.toFixed(2)} cm, I ={' '}
                    {summary.recordedSetup.currentMa.toFixed(1)} mA
                  </strong>
                  . Restore that setup to add more temperatures or clear the table to start a fresh
                  run.
                </span>
              </div>
              <button
                type="button"
                data-testid="gefp-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore Recorded Setup
              </button>
            </div>
          )}

          {/* Setup Parameters: Probe Spacing s, Thickness W, Current I */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 uppercase tracking-wider">Probe Spacing s</span>
                <span className="text-sky-300 font-bold">{probeSpacingCm.toFixed(2)} cm</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PROBE_SPACING_PRESETS_CM.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`gefp-spacing-${val}`}
                    onClick={() => setProbeSpacingCm(val)}
                    className={`py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                      Math.abs(probeSpacingCm - val) < 1e-6
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {val.toFixed(2)} cm
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 uppercase tracking-wider">Wafer Thickness W</span>
                <span className="text-emerald-300 font-bold">{thicknessCm.toFixed(2)} cm</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {WAFER_THICKNESS_PRESETS_CM.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`gefp-thickness-${val}`}
                    onClick={() => setThicknessCm(val)}
                    className={`py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                      Math.abs(thicknessCm - val) < 1e-6
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {val.toFixed(2)} cm
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                {`W/s = ${(thicknessCm / probeSpacingCm).toFixed(3)} · G_7(W/s) = ${currentMeasurement.g7Factor.toFixed(3)}`}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 uppercase tracking-wider">Outer Current I</span>
                <span className="text-amber-300 font-bold">{currentMa.toFixed(1)} mA</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {CURRENT_PRESETS_MA.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`gefp-current-${val}`}
                    onClick={() => setCurrentMa(val)}
                    className={`py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                      Math.abs(currentMa - val) < 1e-6
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {val.toFixed(0)} mA
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Kept constant during heating sweep
              </div>
            </div>
          </div>

          {/* Temperature Sweep Controls */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-200 font-semibold">
                <Thermometer className="w-4 h-4 text-orange-400" aria-hidden="true" />
                <span>Oven Temperature Setpoint T ({GE_MIN_TEMP_C}–{GE_MAX_TEMP_C} °C)</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={GE_MIN_TEMP_C}
                  max={GE_MAX_TEMP_C}
                  step={1}
                  aria-label="Oven temperature in degrees Celsius"
                  value={tempC}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      setTempC(Math.max(GE_MIN_TEMP_C, Math.min(GE_MAX_TEMP_C, v)));
                    }
                  }}
                  className="w-20 rounded-md bg-slate-900 border border-slate-700 px-2 py-1 text-right font-mono text-xs text-orange-200"
                />
                <span className="text-xs font-mono text-slate-400">°C</span>
              </div>
            </div>

            <input
              type="range"
              min={GE_MIN_TEMP_C}
              max={GE_MAX_TEMP_C}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              aria-label="Oven temperature slider"
              className="w-full accent-orange-400 cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                Quick Steps:
              </span>
              {QUICK_TEMP_STEPS_C.map((t) => {
                const alreadyTaken = readings.some((r) => Math.abs(r.tempC - t) < 1.0);
                return (
                  <button
                    key={t}
                    type="button"
                    data-testid={`gefp-temp-${t}`}
                    onClick={() => setTempC(t)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                      Math.abs(tempC - t) < 0.5
                        ? 'bg-orange-500/25 border-orange-400 text-orange-100 font-bold'
                        : alreadyTaken
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {t}°C{alreadyTaken ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                data-testid="gefp-record-btn"
                onClick={handleRecordReading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-mono font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                Record Reading at {tempC.toFixed(0)} °C
              </button>

              <span className="text-xs font-mono text-slate-400">
                Recorded: <strong className="text-slate-200">{readings.length}</strong> /{' '}
                {GE_MIN_READINGS}+ points required
              </span>
            </div>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="gefp-status"
              className="rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-mono text-cyan-200"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Observation Data Table — Germanium ρ(T) &amp; σ(T)
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="gefp-table-count">
              ({readings.length} reading{readings.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-[#080e1c] text-slate-300 border-b border-slate-800">
                <th className="px-2.5 py-2.5">#</th>
                <th className="px-2.5 py-2.5">T (°C)</th>
                <th className="px-2.5 py-2.5">T (K)</th>
                <th className="px-2.5 py-2.5">1000/T (K⁻¹)</th>
                <th className="px-2.5 py-2.5">I (mA)</th>
                <th className="px-2.5 py-2.5">V (mV)</th>
                <th className="px-2.5 py-2.5">ρ_0 (Ω·cm)</th>
                <th className="px-2.5 py-2.5">ρ (Ω·cm)</th>
                <th className="px-2.5 py-2.5">σ (S/cm)</th>
                <th className="px-2.5 py-2.5">ln(σ)</th>
                <th className="px-2.5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Turn Power ON, step the oven across at least{' '}
                    {GE_MIN_READINGS} temperatures (e.g., 25 °C to 145 °C), and record each
                    stabilized voltage V.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-2.5 py-2 text-slate-400">{idx + 1}</td>
                    <td className="px-2.5 py-2 text-orange-300 font-semibold">{r.tempC.toFixed(1)}</td>
                    <td className="px-2.5 py-2">{r.tempK.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-sky-300">{r.invTemp1000.toFixed(3)}</td>
                    <td className="px-2.5 py-2">{r.currentMa.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-amber-300">{r.voltageMv.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-slate-400">{r.rho0OhmCm.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-emerald-300 font-semibold">{r.rhoOhmCm.toFixed(2)}</td>
                    <td className="px-2.5 py-2">{r.sigmaSPerCm.toFixed(4)}</td>
                    <td className="px-2.5 py-2 text-pink-300">{r.lnSigma.toFixed(3)}</td>
                    <td className="px-2.5 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading at ${r.tempC} °C`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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

      {/* Live Arrhenius Graph */}
      <section id="graph" className="scroll-mt-20">
        <FourProbeGermaniumGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="ρ_0 = 2πs(V/I)  |  ρ = ρ_0 / G_7(W/s)  |  σ = 1/ρ  |  E_g = −2000 k_B × [d(ln σ)/d(1000/T)]"
        steps={calculationSteps}
        emptyText={`Switch Power ON, vary oven temperature across at least ${GE_MIN_READINGS} steps (25–145 °C), and record voltage V to unlock the full Arrhenius slope and E_g calculation.`}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={GE_MIN_READINGS}
        locked={!summary.ready}
        requirementLabel={`Record at least ${GE_MIN_READINGS} distinct temperature readings (${readings.length}/${GE_MIN_READINGS}) to unlock the Germanium band gap Result.`}
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={GE_FP_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={GE_FP_VIVA} />
    </ExperimentShell>
  );
};
