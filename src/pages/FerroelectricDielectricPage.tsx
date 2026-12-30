import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Snowflake,
  Table2,
  Thermometer,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { FerroelectricDielectricSvg } from '../components/FerroelectricDielectricSvg';
import { FerroelectricDielectricGraph } from '../components/FerroelectricDielectricGraph';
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
  EPSILON_0_F_PER_M,
  FE_ACCEPTED_CURIE_C,
  FE_COOLING_STEPS_C,
  FE_DIAMETER_PRESETS_MM,
  FE_HEATING_STEPS_C,
  FE_LCR_FREQ_HZ,
  FE_MAX_TEMP_C,
  FE_MIN_READINGS,
  FE_MIN_TEMP_C,
  FE_THICKNESS_PRESETS_MM,
  analyzeFerroelectricReadings,
  isDuplicateFerroReading,
  simulateFerroelectric,
  type FerroPelletSetup,
  type FerroReading,
  type FerroSweepPhase,
} from '../utils/ferroelectricDielectric';
import {
  FE_PRECAUTIONS,
  FE_REPORT,
  FE_TEXTS,
  FE_VIVA,
} from '../data/content/dielectric-constant-ferroelectric';

const EXPERIMENT_ID = 'dielectric-constant-ferroelectric';

export const FerroelectricDielectricPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [thicknessMm, setThicknessMm] = useState<number>(1.0);
  const [diameterMm, setDiameterMm] = useState<number>(10.0);
  const [sweepPhase, setSweepPhase] = useState<FerroSweepPhase>('heating');
  const [tempC, setTempC] = useState<number>(25);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<FerroReading>(EXPERIMENT_ID);

  const activeSetup: FerroPelletSetup = useMemo(
    () => ({ thicknessMm, diameterMm }),
    [thicknessMm, diameterMm]
  );

  const currentMeasurement = useMemo(
    () => simulateFerroelectric(tempC, sweepPhase, activeSetup),
    [tempC, sweepPhase, activeSetup]
  );

  const summary = useMemo(
    () => analyzeFerroelectricReadings(readings, activeSetup),
    [readings, activeSetup]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `1 kHz LCR Bridge & Oven Power ON (BaTiO₃ pellet d = ${thicknessMm.toFixed(1)} mm, D = ${diameterMm.toFixed(1)} mm). Record ≥ ${FE_MIN_READINGS} heating points across the ~120 °C peak and above, then add cooling points.`
          : 'LCR Bridge & Oven Power switched OFF. Apparatus returned to standby.'
      );
      return next;
    });
  };

  const handleRestoreRecordedSetup = () => {
    setThicknessMm(summary.recordedSetup.thicknessMm);
    setDiameterMm(summary.recordedSetup.diameterMm);
    setStatusMsg(
      `Restored recorded pellet geometry: d = ${summary.recordedSetup.thicknessMm.toFixed(1)} mm, D = ${summary.recordedSetup.diameterMm.toFixed(1)} mm.`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg('Power is OFF. Switch LCR Bridge & Oven Power ON before recording measurements.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Pellet dimensions changed (recorded table uses d = ${summary.recordedSetup.thicknessMm.toFixed(1)} mm, D = ${summary.recordedSetup.diameterMm.toFixed(1)} mm). Restore that setup or clear the table first.`
      );
      return;
    }
    if (isDuplicateFerroReading(readings, sweepPhase, currentMeasurement.tempC)) {
      setStatusMsg(
        `Duplicate ${sweepPhase} reading refused: a ${sweepPhase} reading near T = ${currentMeasurement.tempC.toFixed(1)} °C is already recorded. Adjust temperature by at least 1.5 °C or switch Heating/Cooling.`
      );
      return;
    }

    const nextRow: FerroReading = {
      id: `fe-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      setup: { ...activeSetup },
      ...currentMeasurement,
    };

    setReadings([...readings, nextRow]);
    setStatusMsg(
      `Recorded [${sweepPhase.toUpperCase()}] T = ${nextRow.tempC.toFixed(1)} °C: C = ${nextRow.capacitancePf.toFixed(1)} pF (${nextRow.capacitanceNf.toFixed(3)} nF), ε_r = ${nextRow.epsilonR.toFixed(0)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Removed temperature reading and recalculated Curie peak and Curie–Weiss fit.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all ferroelectric dielectric readings.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [
      {
        title: '1. Parallel-Plate Electrode Area & Dielectric Constant Conversion',
        expression: `Pellet thickness d = ${summary.recordedSetup.thicknessMm.toFixed(1)} mm = ${(summary.recordedSetup.thicknessMm * 1e-3).toExponential(2)} m\nElectrode diameter D = ${summary.recordedSetup.diameterMm.toFixed(1)} mm → Area A = π(D/2)² = ${summary.electrodeAreaM2.toExponential(4)} m²\nε_r = C d / (ε_0 A)   with ε_0 = ${EPSILON_0_F_PER_M.toExponential(3)} F/m at f = ${(FE_LCR_FREQ_HZ / 1000).toFixed(1)} kHz`,
        result: `Peak ε_r = ${summary.peakEpsilonR.toFixed(0)}`,
      },
    ];

    if (summary.ready) {
      steps.push(
        {
          title: '2. Curie Temperature T_c & Percentage Error vs BaTiO₃ Literature Value',
          expression: `Maximum dielectric constant observed at T_c = ${summary.measuredCurieC.toFixed(1)} °C (${summary.measuredCurieK.toFixed(1)} K)\n% Error = |${summary.measuredCurieC.toFixed(1)} − ${FE_ACCEPTED_CURIE_C}| / ${FE_ACCEPTED_CURIE_C} × 100%`,
          result: `${summary.percentError.toFixed(2)} %`,
        },
        {
          title: `3. Curie–Weiss Law Linear Regression Above T_c (${summary.cwPointCount} Paraelectric Points)`,
          expression: `1 / ε_r = (1 / C_cw) · T − (T_0 / C_cw)\nFitted slope = ${summary.cwSlopePerK.toExponential(4)} K⁻¹   (R² = ${summary.cwRSquared.toFixed(5)})\nCurie–Weiss constant C_cw = 1 / slope = ${summary.curieWeissConstK.toFixed(0)} K\nExtrapolated Curie–Weiss temperature T_0 = −intercept / slope = ${summary.weissTempT0C.toFixed(1)} °C`,
          result: `C_cw = ${(summary.curieWeissConstK / 1e5).toFixed(2)}×10⁵ K`,
        }
      );

      if (summary.coolingCurieC !== null && summary.thermalHysteresisC !== null) {
        steps.push({
          title: '4. First-Order Thermal Hysteresis (Heating vs Cooling Peak)',
          expression: `Heating peak T_c(heat) = ${summary.measuredCurieC.toFixed(1)} °C vs Cooling peak T_c(cool) = ${summary.coolingCurieC.toFixed(1)} °C\nThermal hysteresis ΔT_hyst = T_c(heat) − T_c(cool)`,
          result: `ΔT = ${summary.thermalHysteresisC.toFixed(1)} °C`,
        });
      }
    }
    return steps;
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    if (!summary.ready) return [];
    return [
      {
        label: 'Curie Temperature T_c (BaTiO₃)',
        value: `${summary.measuredCurieC.toFixed(1)} °C`,
        subValue: `${summary.measuredCurieK.toFixed(1)} K · Accepted: ${FE_ACCEPTED_CURIE_C} °C`,
        tone: 'emerald' as const,
        testId: 'fe-result-tc',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue:
          summary.thermalHysteresisC !== null
            ? `Peak ε_r = ${summary.peakEpsilonR.toFixed(0)} · Hysteresis ΔT = ${summary.thermalHysteresisC.toFixed(1)} °C`
            : `Peak ε_r = ${summary.peakEpsilonR.toFixed(0)}`,
        tone: 'amber' as const,
        testId: 'fe-result-error',
      },
      {
        label: 'Curie–Weiss Constant C_cw & T_0',
        value: `${(summary.curieWeissConstK / 1e5).toFixed(2)} × 10⁵ K`,
        subValue: `T_0 = ${summary.weissTempT0C.toFixed(1)} °C · R² = ${summary.cwRSquared.toFixed(5)}`,
        tone: 'sky' as const,
        testId: 'fe-result-cw',
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length < 2) return undefined;
    const heating = readings
      .filter((r) => r.sweepPhase === 'heating')
      .sort((a, b) => a.tempC - b.tempC);
    const cooling = readings
      .filter((r) => r.sweepPhase === 'cooling')
      .sort((a, b) => a.tempC - b.tempC);
    const series: PrintGraphConfig['series'] = [];
    if (heating.length > 0) {
      series.push({
        name: 'Heating Sweep',
        kind: 'line',
        color: '#ea580c',
        points: heating.map((r) => ({ x: r.tempC, y: r.epsilonR })),
      });
    }
    if (cooling.length > 0) {
      series.push({
        name: 'Cooling Sweep',
        kind: 'line',
        color: '#0284c7',
        points: cooling.map((r) => ({ x: r.tempC, y: r.epsilonR })),
      });
    }
    return {
      title: 'Dielectric Constant ε_r vs Temperature T (BaTiO₃ Ferroelectric)',
      xLabel: 'Temperature T (°C)',
      yLabel: 'Dielectric Constant ε_r',
      series,
    };
  }, [readings]);

  const reportColumns = [
    '#',
    'Sweep',
    'T (°C)',
    'T (K)',
    'C (pF)',
    'ε_r',
    '1/ε_r (×10⁻⁴)',
    'Phase',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.sweepPhase === 'heating' ? 'Heating' : 'Cooling',
    r.tempC.toFixed(1),
    r.tempK.toFixed(1),
    r.capacitancePf.toFixed(1),
    r.epsilonR.toFixed(0),
    (r.invEpsilonR * 1e4).toFixed(3),
    r.phaseLabel,
  ]);

  const resultStatement = summary.ready
    ? `For the silver-electroded BaTiO₃ pellet (d = ${summary.recordedSetup.thicknessMm.toFixed(1)} mm, D = ${summary.recordedSetup.diameterMm.toFixed(1)} mm) measured at 1.0 kHz, the relative dielectric constant peaked sharply at ε_r = ${summary.peakEpsilonR.toFixed(0)} at Curie temperature T_c = ${summary.measuredCurieC.toFixed(1)} °C (${summary.measuredCurieK.toFixed(1)} K), giving ${summary.percentError.toFixed(2)}% error against the accepted 120 °C transition of Barium Titanate. Above T_c, linear regression of 1/ε_r versus T confirmed the Curie–Weiss law (R² = ${summary.cwRSquared.toFixed(5)}) with C_cw = ${(summary.curieWeissConstK / 1e5).toFixed(2)} × 10⁵ K and extrapolated intercept T_0 = ${summary.weissTempT0C.toFixed(1)} °C.${summary.thermalHysteresisC !== null ? ` Cooling readings peaked at ${summary.coolingCurieC?.toFixed(1)} °C, confirming ${summary.thermalHysteresisC.toFixed(1)} °C first-order thermal hysteresis.` : ''}`
    : `Record at least ${FE_MIN_READINGS} temperatures spanning below, across (~120 °C), and above T_c (currently ${readings.length}) to determine T_c and verify the Curie–Weiss law.`;

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={FE_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`BaTiO₃ Dielectric Constant Log (d = ${summary.recordedSetup.thicknessMm.toFixed(1)} mm, D = ${summary.recordedSetup.diameterMm.toFixed(1)} mm, f = 1.0 kHz)`}
      content={FE_REPORT}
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
        <span className="text-sky-300">
          {powerOn ? `C=${currentMeasurement.capacitanceNf.toFixed(2)}nF` : 'Standby'}
        </span>
        <span className="text-amber-300">
          {powerOn ? `ε_r=${currentMeasurement.epsilonR.toFixed(0)}` : '—'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length}/{FE_MIN_READINGS}+
        </span>
      </div>
    </MobileStickyBar>
  );

  const activeSteps =
    sweepPhase === 'heating' ? FE_HEATING_STEPS_C : FE_COOLING_STEPS_C;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={FE_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={FE_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {FE_TEXTS.objective}
          </p>
        </section>
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <FerroelectricDielectricSvg
          powerOn={powerOn}
          setup={activeSetup}
          measurement={currentMeasurement}
        />

        {/* Sticky Live Readout Strip */}
        <div
          data-testid="fe-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Oven Temp T</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-orange-300' : 'text-slate-400'}`}>
                {powerOn
                  ? `${currentMeasurement.tempC.toFixed(1)} °C (${currentMeasurement.tempK.toFixed(0)} K)`
                  : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">LCR Capacitance C (1 kHz)</div>
              <div className="font-bold text-sky-300 mt-0.5" data-testid="fe-cap-readout">
                {powerOn
                  ? `${currentMeasurement.capacitancePf.toFixed(1)} pF (${currentMeasurement.capacitanceNf.toFixed(3)} nF)`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Dielectric Constant ε_r</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn ? currentMeasurement.epsilonR.toFixed(0) : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">1/ε_r &amp; Crystal Phase</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn
                  ? `${(currentMeasurement.invEpsilonR * 1e4).toFixed(2)}×10⁻⁴ · ${currentMeasurement.phaseLabel}`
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
                Interactive Oven &amp; 1 kHz LCR Bridge Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="fe-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'LCR Bridge & Oven: ON' : 'LCR Bridge & Oven: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="fe-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to pellet geometry{' '}
                  <strong>
                    d = {summary.recordedSetup.thicknessMm.toFixed(1)} mm, D ={' '}
                    {summary.recordedSetup.diameterMm.toFixed(1)} mm
                  </strong>
                  . Restore that geometry to add more points or clear the table for a fresh pellet.
                </span>
              </div>
              <button
                type="button"
                data-testid="fe-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore Pellet Setup
              </button>
            </div>
          )}

          {/* 1. Pellet Dimensions & 2. Heating / Cooling Mode */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">
                  <span className="uppercase tracking-wider">Pellet Thickness</span> (d)
                </span>
                <span className="text-sky-300 font-bold">{thicknessMm.toFixed(1)} mm</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {FE_THICKNESS_PRESETS_MM.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`fe-thick-${val}`}
                    onClick={() => setThicknessMm(val)}
                    className={`py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                      Math.abs(thicknessMm - val) < 1e-6
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {val.toFixed(1)} mm
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 uppercase tracking-wider">Electrode Dia D</span>
                <span className="text-emerald-300 font-bold">{diameterMm.toFixed(1)} mm</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {FE_DIAMETER_PRESETS_MM.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`fe-dia-${val}`}
                    onClick={() => setDiameterMm(val)}
                    className={`py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                      Math.abs(diameterMm - val) < 1e-6
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {val.toFixed(0)} mm
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Area A = {currentMeasurement.areaMm2.toFixed(1)} mm²
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Sweep Direction
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="fe-phase-heating"
                  onClick={() => setSweepPhase('heating')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                    sweepPhase === 'heating'
                      ? 'bg-orange-500/25 border-orange-400 text-orange-100'
                      : 'bg-[#0d1526] border-slate-800 text-slate-300'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  Heating ↑
                </button>
                <button
                  type="button"
                  data-testid="fe-phase-cooling"
                  onClick={() => setSweepPhase('cooling')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                    sweepPhase === 'cooling'
                      ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                      : 'bg-[#0d1526] border-slate-800 text-slate-300'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
                  Cooling ↓
                </button>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Cooling reveals thermal hysteresis
              </div>
            </div>
          </div>

          {/* 3. Temperature Sweep Control */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-200 font-semibold">
                <Thermometer className="w-4 h-4 text-orange-400" aria-hidden="true" />
                <span>
                  Oven Temperature T ({FE_MIN_TEMP_C}–{FE_MAX_TEMP_C} °C) ·{' '}
                  {sweepPhase === 'heating' ? 'Heating Sweep' : 'Cooling Sweep'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={FE_MIN_TEMP_C}
                  max={FE_MAX_TEMP_C}
                  step={1}
                  aria-label="Oven temperature in degrees Celsius"
                  value={tempC}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      setTempC(Math.max(FE_MIN_TEMP_C, Math.min(FE_MAX_TEMP_C, v)));
                    }
                  }}
                  className="w-20 rounded-md bg-slate-900 border border-slate-700 px-2 py-1 text-right font-mono text-xs text-orange-200"
                />
                <span className="text-xs font-mono text-slate-400">°C</span>
              </div>
            </div>

            <input
              type="range"
              min={FE_MIN_TEMP_C}
              max={FE_MAX_TEMP_C}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              aria-label="Oven temperature slider"
              className="w-full accent-orange-400 cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">
                {sweepPhase === 'heating' ? 'Heating Steps:' : 'Cooling Steps:'}
              </span>
              {activeSteps.map((t) => {
                const alreadyTaken = readings.some(
                  (r) => r.sweepPhase === sweepPhase && Math.abs(r.tempC - t) < 1.5
                );
                return (
                  <button
                    key={`${sweepPhase}-${t}`}
                    type="button"
                    data-testid={`fe-step-${sweepPhase}-${t}`}
                    onClick={() => setTempC(t)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                      Math.abs(tempC - t) < 0.8
                        ? sweepPhase === 'heating'
                          ? 'bg-orange-500/25 border-orange-400 text-orange-100 font-bold'
                          : 'bg-sky-500/25 border-sky-400 text-sky-100 font-bold'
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
                data-testid="fe-record-btn"
                onClick={handleRecordReading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-mono font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                Record {sweepPhase === 'heating' ? 'Heating' : 'Cooling'} Point at {tempC.toFixed(0)} °C
              </button>

              <span className="text-xs font-mono text-slate-400">
                Recorded: <strong className="text-slate-200">{readings.length}</strong> /{' '}
                {FE_MIN_READINGS}+ points ({summary.heatingCount} heat, {summary.coolingCount} cool)
              </span>
            </div>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="fe-status"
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
              Observation Data Table — BaTiO₃ Capacitance &amp; Dielectric Constant
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="fe-table-count">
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
                <th className="px-2.5 py-2.5">Sweep</th>
                <th className="px-2.5 py-2.5">T (°C)</th>
                <th className="px-2.5 py-2.5">T (K)</th>
                <th className="px-2.5 py-2.5">C (pF)</th>
                <th className="px-2.5 py-2.5">ε_r</th>
                <th className="px-2.5 py-2.5">1/ε_r (×10⁻⁴)</th>
                <th className="px-2.5 py-2.5">Phase</th>
                <th className="px-2.5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Switch Power ON, record at least {FE_MIN_READINGS}{' '}
                    heating temperatures across 25–180 °C (closely spaced near 120 °C), then add
                    cooling points to show thermal hysteresis.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-2.5 py-2 text-slate-400">{idx + 1}</td>
                    <td className="px-2.5 py-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          r.sweepPhase === 'heating'
                            ? 'bg-orange-500/15 text-orange-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {r.sweepPhase === 'heating' ? 'Heating ↑' : 'Cooling ↓'}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-orange-200 font-semibold">{r.tempC.toFixed(1)}</td>
                    <td className="px-2.5 py-2">{r.tempK.toFixed(1)}</td>
                    <td className="px-2.5 py-2 text-sky-300">{r.capacitancePf.toFixed(1)}</td>
                    <td className="px-2.5 py-2 text-emerald-300 font-semibold">
                      {r.epsilonR.toFixed(0)}
                    </td>
                    <td className="px-2.5 py-2 text-amber-300">
                      {(r.invEpsilonR * 1e4).toFixed(3)}
                    </td>
                    <td className="px-2.5 py-2">
                      <span
                        className={
                          r.phaseLabel === 'Ferroelectric' ? 'text-emerald-300' : 'text-pink-300'
                        }
                      >
                        {r.phaseLabel}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete ${r.sweepPhase} reading at ${r.tempC} °C`}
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

      {/* Live Graphs */}
      <section id="graph" className="scroll-mt-20">
        <FerroelectricDielectricGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="ε_r = C d / (ε_0 A)  |  T > T_c: 1 / ε_r = (T − T_0) / C_cw  |  C_cw = 1 / slope"
        steps={calculationSteps}
        emptyText={`Switch Power ON and record at least ${FE_MIN_READINGS} temperatures spanning below, across (~120 °C), and above T_c to compute T_c, C_cw, and T_0.`}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={FE_MIN_READINGS}
        locked={!summary.ready}
        requirementLabel={
          readings.length >= FE_MIN_READINGS && !summary.hasParaelectricTail
            ? 'Continue heating above the ~120 °C peak (e.g., 135 °C, 155 °C, 180 °C) so the paraelectric Curie–Weiss line 1/ε_r vs T can be fitted.'
            : `Record at least ${FE_MIN_READINGS} temperatures spanning across the ~120 °C dielectric peak and above (${readings.length}/${FE_MIN_READINGS}) to unlock the Curie temperature and Curie–Weiss Result.`
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={FE_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={FE_VIVA} />
    </ExperimentShell>
  );
};
