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
import { FerromagneticCurieSvg } from '../components/FerromagneticCurieSvg';
import { FerromagneticCurieGraph } from '../components/FerromagneticCurieGraph';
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
  CURIE_MATERIALS,
  CURIE_MATERIAL_LIST,
  CURIE_MIN_READINGS,
  PRIMARY_CURRENT_MA,
  PRIMARY_FREQ_HZ,
  analyzeCurieReadings,
  isDuplicateCurieReading,
  simulateCurieMeasurement,
  type CurieMaterialId,
  type CurieReading,
  type CurieSweepPhase,
} from '../utils/ferromagneticCurie';
import {
  CURIE_PRECAUTIONS,
  CURIE_REPORT,
  CURIE_TEXTS,
  CURIE_VIVA,
} from '../data/content/ferromagnetic-curie-temp';

const EXPERIMENT_ID = 'ferromagnetic-curie-temp';

export const FerromagneticCuriePage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [materialId, setMaterialId] = useState<CurieMaterialId>('nickel');
  const [sweepPhase, setSweepPhase] = useState<CurieSweepPhase>('heating');
  const [tempC, setTempC] = useState<number>(40);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<CurieReading>(EXPERIMENT_ID);

  const spec = CURIE_MATERIALS[materialId];

  const currentMeasurement = useMemo(
    () => simulateCurieMeasurement(materialId, tempC, sweepPhase),
    [materialId, tempC, sweepPhase]
  );

  const summary = useMemo(
    () => analyzeCurieReadings(readings, materialId),
    [readings, materialId]
  );

  const recordedSpec = CURIE_MATERIALS[summary.recordedMaterialId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `Furnace & 1 kHz AC Supply Power ON (${spec.shortName}, I_p = ${PRIMARY_CURRENT_MA} mA). Record ≥ ${CURIE_MIN_READINGS} heating points across the drop, then add cooling points.`
          : 'Furnace & AC Primary Supply switched OFF. Apparatus returned to standby.'
      );
      return next;
    });
  };

  const handleSelectMaterial = (nextMat: CurieMaterialId) => {
    setMaterialId(nextMat);
    const nextSpec = CURIE_MATERIALS[nextMat];
    setTempC(nextSpec.quickStepsC[0]);
    setSweepPhase('heating');
    setStatusMsg(`Selected specimen: ${nextSpec.name} (range ${nextSpec.minTempC}–${nextSpec.maxTempC} °C).`);
  };

  const handleRestoreRecordedMaterial = () => {
    const recSpec = CURIE_MATERIALS[summary.recordedMaterialId];
    setMaterialId(summary.recordedMaterialId);
    setTempC(Math.max(recSpec.minTempC, Math.min(recSpec.maxTempC, tempC)));
    setStatusMsg(`Restored recorded specimen: ${recSpec.name}.`);
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg('Power is OFF. Switch Furnace & AC Supply Power ON before recording measurements.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Specimen changed (recorded table uses ${recordedSpec.shortName}). Restore ${recordedSpec.shortName} or clear the table before recording ${spec.shortName}.`
      );
      return;
    }
    if (isDuplicateCurieReading(readings, sweepPhase, currentMeasurement.tempC)) {
      setStatusMsg(
        `Duplicate ${sweepPhase} reading refused: a ${sweepPhase} point near T = ${currentMeasurement.tempC.toFixed(1)} °C is already recorded. Shift temperature by at least 2 °C or switch Heating/Cooling phase.`
      );
      return;
    }

    const nextRow: CurieReading = {
      id: `curie-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...currentMeasurement,
    };

    setReadings([...readings, nextRow]);
    setStatusMsg(
      `Recorded [${sweepPhase.toUpperCase()}] T = ${nextRow.tempC.toFixed(1)} °C: E = ${nextRow.inducedEmfMv.toFixed(2)} mV (E/E_base = ${nextRow.relativePermeabilityProxy.toFixed(2)}×).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Removed temperature reading and recalculated transition analysis.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all Curie temperature readings.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [
      {
        title: `1. Permeability Range & EMF Collapse (${recordedSpec.shortName})`,
        expression: `Primary excitation: I_p = ${PRIMARY_CURRENT_MA} mA RMS at f = ${(PRIMARY_FREQ_HZ / 1000).toFixed(1)} kHz\nObserved EMF range: E_max = ${summary.maxEmfMv.toFixed(2)} mV (ferromagnetic) → E_min = ${summary.minEmfMv.toFixed(2)} mV (paramagnetic baseline)\nRecorded points: ${summary.heatingCount} heating, ${summary.coolingCount} cooling (total ${summary.count})`,
        result: `E_max / E_min = ${summary.emfDropRatio.toFixed(2)}×`,
      },
    ];

    if (summary.ready) {
      steps.push(
        {
          title: '2. Steepest Negative Slope |dE/dT| Inflection Point',
          expression: `Maximum negative gradient across transition: |dE/dT|_max = ${summary.maxSlopeMvPerC.toFixed(2)} mV/°C near T = ${summary.steepestMidTempC.toFixed(1)} °C\nCubic-weighted inflection centroid gives T_c = ${summary.measuredCurieC.toFixed(1)} °C (${summary.measuredCurieK.toFixed(1)} K)`,
          result: `T_c = ${summary.measuredCurieC.toFixed(1)} °C`,
        },
        {
          title: '3. Percentage Error vs Accepted Curie Temperature',
          expression: `% Error = |T_c(measured) − T_c(accepted)| / T_c(accepted) × 100%\n= |${summary.measuredCurieC.toFixed(1)} − ${summary.acceptedCurieC}| / ${summary.acceptedCurieC} × 100%`,
          result: `${summary.percentError.toFixed(2)} %`,
        }
      );
      if (summary.coolingCurieC !== null) {
        steps.push({
          title: '4. Cooling Curve Reversibility Check',
          expression: `Cooling-sweep inflection T_c(cooling) = ${summary.coolingCurieC.toFixed(1)} °C vs Heating T_c = ${summary.measuredCurieC.toFixed(1)} °C\nThermal lag offset ΔT = ${Math.abs(summary.measuredCurieC - summary.coolingCurieC).toFixed(1)} °C (reversible transition confirmed)`,
          result: `T_c(cool) = ${summary.coolingCurieC.toFixed(1)} °C`,
        });
      }
    }
    return steps;
  }, [readings, summary, recordedSpec.shortName]);

  const resultItems = useMemo(() => {
    if (!summary.ready) return [];
    return [
      {
        label: `Measured Curie Temp T_c (${recordedSpec.shortName})`,
        value: `${summary.measuredCurieC.toFixed(1)} °C`,
        subValue: `${summary.measuredCurieK.toFixed(1)} K · Accepted: ${summary.acceptedCurieC} °C`,
        tone: 'emerald' as const,
        testId: 'curie-result-tc',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `Max |dE/dT| = ${summary.maxSlopeMvPerC.toFixed(2)} mV/°C`,
        tone: 'amber' as const,
        testId: 'curie-result-error',
      },
      {
        label: 'EMF Drop & Sweep Coverage',
        value: `${summary.maxEmfMv.toFixed(1)} → ${summary.minEmfMv.toFixed(1)} mV`,
        subValue:
          summary.coolingCurieC !== null
            ? `${summary.heatingCount} heat / ${summary.coolingCount} cool · T_c(cool) = ${summary.coolingCurieC.toFixed(1)} °C`
            : `${summary.heatingCount} heat / ${summary.coolingCount} cool points`,
        tone: 'sky' as const,
        testId: 'curie-result-drop',
      },
    ];
  }, [summary, recordedSpec.shortName]);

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
        points: heating.map((r) => ({ x: r.tempC, y: r.inducedEmfMv })),
      });
    }
    if (cooling.length > 0) {
      series.push({
        name: 'Cooling Sweep',
        kind: 'line',
        color: '#0284c7',
        points: cooling.map((r) => ({ x: r.tempC, y: r.inducedEmfMv })),
      });
    }
    return {
      title: `Induced EMF vs Temperature (${recordedSpec.shortName})`,
      xLabel: 'Temperature T (°C)',
      yLabel: 'Secondary Induced EMF E (mV)',
      series,
    };
  }, [readings, recordedSpec.shortName]);

  const reportColumns = [
    '#',
    'Sweep',
    'T (°C)',
    'T (K)',
    'Induced EMF E (mV)',
    'E / E_base',
    'Magnetic Phase',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.sweepPhase === 'heating' ? 'Heating' : 'Cooling',
    r.tempC.toFixed(1),
    r.tempK.toFixed(2),
    r.inducedEmfMv.toFixed(2),
    `${r.relativePermeabilityProxy.toFixed(2)}×`,
    r.magneticOrderFraction >= 0.5 ? 'Ferromagnetic' : 'Paramagnetic',
  ]);

  const resultStatement = summary.ready
    ? `For ${recordedSpec.name}, the secondary-coil induced emf dropped sharply from ${summary.maxEmfMv.toFixed(2)} mV in the ferromagnetic state to a small constant paramagnetic baseline of ${summary.minEmfMv.toFixed(2)} mV above the transition. From the steepest negative gradient (|dE/dT| = ${summary.maxSlopeMvPerC.toFixed(2)} mV/°C), the Curie temperature was determined to be T_c = ${summary.measuredCurieC.toFixed(1)} °C (${summary.measuredCurieK.toFixed(1)} K), giving a percentage error of ${summary.percentError.toFixed(2)}% against the accepted value of ${summary.acceptedCurieC} °C.${summary.coolingCurieC !== null ? ` Cooling readings confirmed reversible recovery with T_c(cooling) = ${summary.coolingCurieC.toFixed(1)} °C.` : ''}`
    : `Record at least ${CURIE_MIN_READINGS} readings spanning below and above the sharp EMF drop (currently ${readings.length}) to determine the Curie temperature T_c.`;

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={CURIE_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Ferromagnetic Transition Log (${recordedSpec.name}, I_p = ${PRIMARY_CURRENT_MA} mA @ 1 kHz)`}
      content={CURIE_REPORT}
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
          {powerOn ? `E = ${currentMeasurement.inducedEmfMv.toFixed(1)} mV` : 'Standby'}
        </span>
        <span className={sweepPhase === 'heating' ? 'text-orange-300' : 'text-sky-300'}>
          {sweepPhase === 'heating' ? 'Heat ↑' : 'Cool ↓'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length}/{CURIE_MIN_READINGS}+
        </span>
      </div>
    </MobileStickyBar>
  );

  const activeQuickSteps =
    sweepPhase === 'heating' ? spec.quickStepsC : spec.coolingStepsC;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={CURIE_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={CURIE_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {CURIE_TEXTS.objective}
          </p>
        </section>
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <FerromagneticCurieSvg powerOn={powerOn} measurement={currentMeasurement} />

        {/* Sticky Live Readout Strip */}
        <div
          data-testid="curie-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Furnace Temp T</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-orange-300' : 'text-slate-400'}`}>
                {powerOn
                  ? `${currentMeasurement.tempC.toFixed(1)} °C (${currentMeasurement.tempK.toFixed(0)} K)`
                  : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Secondary EMF E</div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="curie-emf-readout">
                {powerOn ? `${currentMeasurement.inducedEmfMv.toFixed(2)} mV` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Permeability Ratio E / E_base</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn ? `${currentMeasurement.relativePermeabilityProxy.toFixed(2)}×` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Magnetic State</div>
              <div
                className={`font-bold mt-0.5 ${
                  !powerOn
                    ? 'text-slate-400'
                    : currentMeasurement.magneticOrderFraction >= 0.5
                      ? 'text-emerald-300'
                      : 'text-pink-300'
                }`}
              >
                {powerOn
                  ? currentMeasurement.magneticOrderFraction >= 0.5
                    ? 'Ferromagnetic'
                    : 'Paramagnetic'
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
                Interactive Furnace &amp; Transformer Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="curie-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Furnace & AC Supply: ON' : 'Furnace & AC Supply: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="curie-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to{' '}
                  <strong>{recordedSpec.name}</strong>. Restore {recordedSpec.shortName} to add
                  more points or clear the table to test {spec.shortName}.
                </span>
              </div>
              <button
                type="button"
                data-testid="curie-restore-setup"
                onClick={handleRestoreRecordedMaterial}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedSpec.shortName}
              </button>
            </div>
          )}

          {/* 1. Specimen Core Selector & 2. Heating / Cooling Sweep Toggle */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                1. Ferromagnetic Core Specimen
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {CURIE_MATERIAL_LIST.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`curie-mat-${m.id}`}
                    onClick={() => handleSelectMaterial(m.id)}
                    className={`px-3 py-2 rounded-lg border text-left text-xs font-mono cursor-pointer transition ${
                      materialId === m.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>{m.shortName}</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      {m.minTempC}–{m.maxTempC} °C
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Sweep Direction (Heating vs Cooling)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="curie-phase-heating"
                  onClick={() => setSweepPhase('heating')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border text-xs font-mono font-bold cursor-pointer transition ${
                    sweepPhase === 'heating'
                      ? 'bg-orange-500/25 border-orange-400 text-orange-100'
                      : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  Heating ↑
                </button>
                <button
                  type="button"
                  data-testid="curie-phase-cooling"
                  onClick={() => setSweepPhase('cooling')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border text-xs font-mono font-bold cursor-pointer transition ${
                    sweepPhase === 'cooling'
                      ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                      : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
                  Cooling ↓
                </button>
              </div>
            </div>
          </div>

          {/* 3. Furnace Temperature Control */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-200 font-semibold">
                <Thermometer className="w-4 h-4 text-orange-400" aria-hidden="true" />
                <span>
                  Furnace Temperature T ({spec.minTempC}–{spec.maxTempC} °C) ·{' '}
                  {sweepPhase === 'heating' ? 'Heating Sweep' : 'Cooling Sweep'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={spec.minTempC}
                  max={spec.maxTempC}
                  step={1}
                  aria-label="Furnace temperature in degrees Celsius"
                  value={tempC}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      setTempC(Math.max(spec.minTempC, Math.min(spec.maxTempC, v)));
                    }
                  }}
                  className="w-20 rounded-md bg-slate-900 border border-slate-700 px-2 py-1 text-right font-mono text-xs text-orange-200"
                />
                <span className="text-xs font-mono text-slate-400">°C</span>
              </div>
            </div>

            <input
              type="range"
              min={spec.minTempC}
              max={spec.maxTempC}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              aria-label="Furnace temperature slider"
              className="w-full accent-orange-400 cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">
                {sweepPhase === 'heating' ? 'Heating Steps:' : 'Cooling Steps:'}
              </span>
              {activeQuickSteps.map((t) => {
                const alreadyTaken = readings.some(
                  (r) => r.sweepPhase === sweepPhase && Math.abs(r.tempC - t) < 2.0
                );
                return (
                  <button
                    key={`${sweepPhase}-${t}`}
                    type="button"
                    data-testid={`curie-step-${sweepPhase}-${t}`}
                    onClick={() => setTempC(t)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                      Math.abs(tempC - t) < 1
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
                data-testid="curie-record-btn"
                onClick={handleRecordReading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-mono font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                Record {sweepPhase === 'heating' ? 'Heating' : 'Cooling'} Point at {tempC.toFixed(0)} °C
              </button>

              <span className="text-xs font-mono text-slate-400">
                Recorded: <strong className="text-slate-200">{readings.length}</strong> /{' '}
                {CURIE_MIN_READINGS}+ points ({summary.heatingCount} heat, {summary.coolingCount}{' '}
                cool)
              </span>
            </div>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="curie-status"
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
              Observation Data Table — Heating &amp; Cooling Sweeps
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="curie-table-count">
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
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Sweep</th>
                <th className="px-3 py-2.5">T (°C)</th>
                <th className="px-3 py-2.5">T (K)</th>
                <th className="px-3 py-2.5">Induced EMF E (mV)</th>
                <th className="px-3 py-2.5">E / E_base</th>
                <th className="px-3 py-2.5">Magnetic State</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Switch Power ON, record at least {CURIE_MIN_READINGS}{' '}
                    points spanning below and above the sharp drop in E, then switch to Cooling mode
                    to verify reversibility.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                    <td className="px-3 py-2">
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
                    <td className="px-3 py-2 text-orange-200 font-semibold">{r.tempC.toFixed(1)}</td>
                    <td className="px-3 py-2">{r.tempK.toFixed(1)}</td>
                    <td className="px-3 py-2 text-amber-300 font-semibold">
                      {r.inducedEmfMv.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-sky-300">{r.relativePermeabilityProxy.toFixed(2)}×</td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          r.magneticOrderFraction >= 0.5 ? 'text-emerald-300' : 'text-pink-300'
                        }
                      >
                        {r.magneticOrderFraction >= 0.5 ? 'Ferromagnetic' : 'Paramagnetic'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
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

      {/* Live Transition Graph */}
      <section id="graph" className="scroll-mt-20">
        <FerromagneticCurieGraph
          materialId={materialId}
          readings={readings}
          summary={summary}
        />
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="E(T) ∝ μ_r(T) = 1 + χ(T)  |  T_c = Steepest |dE/dT| Inflection  |  T > T_c: χ(T) = C / (T − T_c)"
        steps={calculationSteps}
        emptyText={`Switch Power ON and record at least ${CURIE_MIN_READINGS} temperatures spanning across the ferromagnetic-to-paramagnetic collapse to calculate T_c.`}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={CURIE_MIN_READINGS}
        locked={!summary.ready}
        requirementLabel={
          readings.length >= CURIE_MIN_READINGS && !summary.spansTransition
            ? 'Continue heating above the sharp EMF drop onto the small paramagnetic baseline so the transition inflection point can be determined.'
            : `Record at least ${CURIE_MIN_READINGS} temperatures spanning across the sharp EMF collapse (${readings.length}/${CURIE_MIN_READINGS}) to unlock the Curie temperature Result.`
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={CURIE_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={CURIE_VIVA} />
    </ExperimentShell>
  );
};
