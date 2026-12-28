import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Gauge,
  Plus,
  Power,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import { OHMS_LAW_REPORT, OHMS_LAW_TEXTS, OHMS_LAW_VIVA } from '../data/content/ohms-law';
import {
  AMMETER_NOISE_A,
  BATTERY_EMF_V,
  MIN_READINGS_FOR_OHMS_LAW,
  OHM_RESISTORS,
  OHM_RESISTOR_LIST,
  OhmReading,
  OhmResistorId,
  RHEOSTAT_LIMITS_OHM,
  RHEOSTAT_PRESETS_OHM,
  VOLTMETER_NOISE_V,
  clamp,
  computeOhmSummary,
  createOhmReading,
  evaluateOhmCircuitState,
  formatCurrentA,
  formatResistanceOhm,
  formatVoltageV,
  isOhmResultUnlocked,
  roundTo,
  validateOhmReading,
} from '../utils/ohmsLaw';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { OhmsLawSvg } from '../components/OhmsLawSvg';
import { OhmsLawGraphSection } from '../components/OhmsLawGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { NoiseNotice } from '../components/NoiseNotice';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

interface OhmsLawPageProps {
  onBackHome: () => void;
}

const SLUG = 'ohms-law';

export const OhmsLawPage: React.FC<OhmsLawPageProps> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        resistorId: 'coil-b' as OhmResistorId,
        rheostatOhm: RHEOSTAT_LIMITS_OHM.default as number,
      }),
    []
  );

  const [resistorId, setResistorId] = useState<OhmResistorId>(
    initialSettings.resistorId
  );
  const [rheostatOhm, setRheostatOhm] = useState<number>(
    initialSettings.rheostatOhm
  );
  // Plug key always starts OPEN for circuit safety, including after reload
  const [keyClosed, setKeyClosed] = useState<boolean>(false);

  const [readings, setReadings, clearReadings] = useExperimentReadings<OhmReading>(SLUG, {
    dedupeKey: (r) => `${r.resistorId}:${Math.round(r.rheostatOhm)}`,
    normalize: (loaded) => loaded.map((r, idx) => ({ ...r, index: idx + 1 })),
  });

  usePersistExperimentSettings(SLUG, {
    resistorId,
    rheostatOhm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const state = useMemo(
    () => evaluateOhmCircuitState(resistorId, rheostatOhm, keyClosed),
    [resistorId, rheostatOhm, keyClosed]
  );

  const liveValidation = useMemo(
    () => validateOhmReading(state, readings),
    [state, readings]
  );

  const summary = useMemo(() => computeOhmSummary(readings), [readings]);
  const resultUnlocked = isOhmResultUnlocked(summary);
  const activeResistor = OHM_RESISTORS[resistorId];
  const recordedResistorId = readings.length > 0 ? readings[0].resistorId : null;
  const hasResistorMismatch =
    recordedResistorId !== null && recordedResistorId !== resistorId;

  const handleSelectResistor = (nextId: OhmResistorId) => {
    setResistorId(nextId);
    setWarningMsg(null);
  };

  const handleRestoreRecordedResistor = () => {
    if (recordedResistorId) {
      setResistorId(recordedResistorId);
      setWarningMsg(null);
    }
  };

  const handleSetRheostat = (nextOhm: number) => {
    setRheostatOhm(
      roundTo(
        clamp(nextOhm, RHEOSTAT_LIMITS_OHM.min, RHEOSTAT_LIMITS_OHM.max),
        0
      )
    );
    setWarningMsg(null);
  };

  const handleToggleKey = () => {
    setKeyClosed((prev) => !prev);
    setWarningMsg(null);
  };

  const handleResetCircuit = () => {
    setRheostatOhm(RHEOSTAT_LIMITS_OHM.default);
    setKeyClosed(true);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateOhmReading(state, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(null);
    const seq = nextSeqRef.current++;
    const id = `ohm-${Date.now()}-${seq}`;
    const newRow = createOhmReading(id, readings.length + 1, resistorId, rheostatOhm);
    setReadings((prev) => [...prev, { ...newRow, index: prev.length + 1 }]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, idx) => ({ ...r, index: idx + 1 }))
    );
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  // Step-by-step calculation from actual recorded readings (strictly no mean/slope/standard leakage before 3 distinct readings)
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const steps: CalculationStep[] = readings.map((r) => ({
      title: `Reading #${r.index} (${OHM_RESISTORS[r.resistorId].shortLabel}, R_h = ${r.rheostatOhm.toFixed(0)} Ω)`,
      expression: `R_${r.index} = V / I = ${r.voltageV.toFixed(2)} V / ${r.currentA.toFixed(3)} A`,
      result: `R_${r.index} = ${formatResistanceOhm(r.calculatedROhm)}`,
    }));

    if (!resultUnlocked || summary.meanROhm === null || summary.slopeROhm === null) {
      steps.push({
        title: 'Mean Resistance, Graph Slope & Verification — Pending',
        expression: `Record at least ${MIN_READINGS_FOR_OHMS_LAW} distinct rheostat settings for the same resistor coil (current: ${summary.distinctCount}/${MIN_READINGS_FOR_OHMS_LAW}) to unlock mean R, V vs I straight-line slope, and percentage error.`,
        result: 'Locked',
      });
      return steps;
    }

    const rSumStr = readings.map((r) => r.calculatedROhm.toFixed(2)).join(' + ');
    steps.push({
      title: `Mean Resistance from Table (${summary.distinctCount} distinct readings)`,
      expression: `R_mean = (${rSumStr}) / ${summary.distinctCount}`,
      result: `R_mean = ${formatResistanceOhm(summary.meanROhm)}`,
    });

    const sumIV = readings.reduce((acc, r) => acc + r.currentA * r.voltageV, 0);
    const sumI2 = readings.reduce((acc, r) => acc + r.currentA * r.currentA, 0);
    steps.push({
      title: 'Graph Slope of V vs I Line through Origin (0, 0)',
      expression: `R_slope = Σ(I · V) / Σ(I²) = ${sumIV.toFixed(4)} / ${sumI2.toFixed(4)}`,
      result: `Slope R = ${formatResistanceOhm(summary.slopeROhm)}`,
    });

    if (summary.standardROhm !== null && summary.percentErrorSlope !== null) {
      steps.push({
        title: `Percentage Error vs Standard Coil Resistance (R₀ = ${summary.standardROhm.toFixed(1)} Ω)`,
        expression: `Error = |${summary.slopeROhm.toFixed(2)} − ${summary.standardROhm.toFixed(2)}| / ${summary.standardROhm.toFixed(2)} × 100%`,
        result: `${summary.percentErrorSlope.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, resultUnlocked, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.meanROhm === null || summary.slopeROhm === null) {
      return [];
    }
    const lines = [
      `Mean Resistance (R = V / I): ${formatResistanceOhm(summary.meanROhm)} across ${summary.distinctCount} distinct readings`,
      `V vs I Graph Slope through Origin (R = ΔV / ΔI): ${formatResistanceOhm(summary.slopeROhm)}${
        summary.rSquared !== null ? `  (Linearity R² = ${summary.rSquared.toFixed(4)})` : ''
      }`,
    ];
    if (summary.standardROhm !== null && summary.percentErrorSlope !== null) {
      lines.push(
        `Standard Resistance R₀ = ${summary.standardROhm.toFixed(2)} Ω  ·  Percentage Error = ${summary.percentErrorSlope.toFixed(2)}%`
      );
    }
    return lines;
  }, [resultUnlocked, summary]);

  // Direct PDF report graph series
  const printGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Readings (I, V)',
        kind: 'scatter',
        color: '#b45309',
        points: readings.map((r) => ({ x: r.currentA, y: r.voltageV })),
      },
    ];
    if (resultUnlocked && summary.slopeROhm !== null && readings.length > 0) {
      const maxI = Math.max(...readings.map((r) => r.currentA)) * 1.1;
      series.push({
        name: `Straight Line through Origin (Slope R = ${summary.slopeROhm.toFixed(2)} Ω)`,
        kind: 'line',
        color: '#047857',
        points: [
          { x: 0, y: 0 },
          { x: roundTo(maxI, 3), y: roundTo(summary.slopeROhm * maxI, 2) },
        ],
      });
    }
    return series;
  }, [readings, resultUnlocked, summary.slopeROhm]);

  const unlockedResistor = summary.resistorId
    ? OHM_RESISTORS[summary.resistorId]
    : null;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={OHMS_LAW_TEXTS.title}
      subtitle={OHMS_LAW_TEXTS.subtitle}
      printButtonLabel={OHMS_LAW_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="V = I · R   ·   R = V / I = Slope (ΔV / ΔI)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="ohm-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{OHMS_LAW_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={OHMS_LAW_TEXTS.title}
          subtitle={OHMS_LAW_TEXTS.subtitle}
          tableHeading={OHMS_LAW_TEXTS.tableHeading}
          content={OHMS_LAW_REPORT}
          columns={[
            '#',
            'Resistor',
            'Rheostat R_h (Ω)',
            'Current I (A)',
            'Voltage V (V)',
            'R = V / I (Ω)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            OHM_RESISTORS[r.resistorId].shortLabel,
            r.rheostatOhm.toFixed(0),
            r.currentA.toFixed(3),
            r.voltageV.toFixed(2),
            r.calculatedROhm.toFixed(2),
          ])}
          graph={{
            title: "Ohm's Law Graph: Potential Difference V (V) vs Current I (A)",
            xLabel: 'Current I (A)',
            yLabel: 'Potential Difference V (V)',
            xDomain: [
              0,
              Math.max(
                0.5,
                ...readings.map((r) => roundTo(r.currentA * 1.15, 2))
              ),
            ],
            yDomain: [
              0,
              Math.max(
                2,
                ...readings.map((r) => roundTo(r.voltageV * 1.15, 1))
              ),
            ],
            emptyNote:
              'Record at least 3 distinct (I, V) readings using the rheostat to plot the V vs I straight line through the origin and determine slope R.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Mean Resistance (R = V / I)',
              value:
                resultUnlocked && summary.meanROhm !== null
                  ? formatResistanceOhm(summary.meanROhm)
                  : '—',
            },
            {
              label: 'Graph Slope Resistance (ΔV / ΔI)',
              value:
                resultUnlocked && summary.slopeROhm !== null
                  ? formatResistanceOhm(summary.slopeROhm)
                  : '—',
            },
            {
              label: unlockedResistor
                ? `Standard R₀ (${unlockedResistor.shortLabel})`
                : 'Standard R₀',
              value:
                resultUnlocked && summary.standardROhm !== null
                  ? formatResistanceOhm(summary.standardROhm)
                  : '—',
            },
            {
              label: 'Percentage Error',
              value:
                resultUnlocked && summary.percentErrorSlope !== null
                  ? `${summary.percentErrorSlope.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-sky-300">I {state.currentA.toFixed(2)}A</span>
              <span className="text-emerald-300">V {state.voltageV.toFixed(2)}V</span>
            </div>
            <input
              type="range"
              aria-label="Rheostat resistance in ohms"
              min={RHEOSTAT_LIMITS_OHM.min}
              max={RHEOSTAT_LIMITS_OHM.max}
              step={RHEOSTAT_LIMITS_OHM.step}
              value={rheostatOhm}
              onChange={(e) => handleSetRheostat(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleKey}
              data-testid="ohm-mobile-key"
              className={`inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap ${
                keyClosed
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
              }`}
            >
              <Power className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{keyClosed ? 'Key: ON' : 'Key: OFF'}</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="ohm-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{OHMS_LAW_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {OHMS_LAW_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Supply E = {BATTERY_EMF_V.toFixed(1)} V DC · Ammeter in series · Voltmeter in parallel
          </span>
        </div>

        <OhmsLawSvg state={state} />
      </section>

      {/* Section 2: Interactive Circuit Simulation Controls */}
      <section id="simulation" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Interactive Simulation Controls
          </h2>
          <button
            type="button"
            onClick={handleResetCircuit}
            data-testid="ohm-reset-circuit"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Circuit
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Live Meter Readouts (V and I only — NEVER leak R or R₀ here) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Gauge className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>Ammeter Reading (I)</span>
              </div>
              <div
                data-testid="ohm-live-current"
                className="mt-1 text-xl font-mono font-bold text-sky-300 tabular-nums"
              >
                {formatCurrentA(state.currentA)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Connected in series
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Voltmeter Reading (V)</span>
              </div>
              <div
                data-testid="ohm-live-voltage"
                className="mt-1 text-xl font-mono font-bold text-emerald-300 tabular-nums"
              >
                {formatVoltageV(state.voltageV)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Connected in parallel across {activeResistor.shortLabel}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Plug Key (Switch K)</span>
                <span
                  data-testid="ohm-key-status"
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded ${
                    keyClosed
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                  }`}
                >
                  {keyClosed ? 'CLOSED' : 'OPEN'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleKey}
                data-testid="ohm-toggle-key"
                className={`mt-2 w-full inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  keyClosed
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {keyClosed ? 'Open Plug Key (Turn OFF)' : 'Close Plug Key (Turn ON)'}
              </button>
            </div>
          </div>

          {/* Selectable Test Resistor Coils (no resistance ohm value leaked!) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-200">
                Select Test Resistor Coil
              </span>
              <span className="text-xs text-slate-400">
                Measure V and I to determine unknown resistance R
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {OHM_RESISTOR_LIST.map((coil) => {
                const active = coil.id === resistorId;
                return (
                  <button
                    key={coil.id}
                    type="button"
                    onClick={() => handleSelectResistor(coil.id)}
                    data-testid={`ohm-resistor-${coil.id}`}
                    aria-pressed={active}
                    className={`min-h-[48px] px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700/90 bg-[#0b1120] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs sm:text-sm font-semibold">
                        {coil.label}
                      </span>
                      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                        {coil.bandColors.map((color, idx) => (
                          <span
                            key={idx}
                            className="w-1.5 h-3 rounded-xs border border-slate-600/60"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {coil.wireNote}
                    </div>
                  </button>
                );
              })}
            </div>

            {hasResistorMismatch && recordedResistorId && (
              <div
                data-testid="ohm-constant-warning"
                className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-amber-500/45 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-200"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Test resistor coil changed after recording {readings.length} reading(s). Existing rows and Result remain visible and frozen for{' '}
                    <strong>{OHM_RESISTORS[recordedResistorId].label}</strong>. Restore the recorded coil to add more rows, or clear the table to measure{' '}
                    <strong>{activeResistor.label}</strong>.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRestoreRecordedResistor}
                  data-testid="ohm-restore-setup"
                  className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer shrink-0"
                >
                  Restore {OHM_RESISTORS[recordedResistorId].shortLabel}
                </button>
              </div>
            )}
          </div>

          {/* Sliding Rheostat Control */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ohm-rheostat-slider"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Rheostat Sliding Resistance (R_h)</span>
              </label>
              <span
                data-testid="ohm-rheostat-readout"
                className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
              >
                {rheostatOhm.toFixed(0)} Ω
              </span>
            </div>

            <input
              id="ohm-rheostat-slider"
              data-testid="ohm-rheostat-slider"
              type="range"
              min={RHEOSTAT_LIMITS_OHM.min}
              max={RHEOSTAT_LIMITS_OHM.max}
              step={RHEOSTAT_LIMITS_OHM.step}
              value={rheostatOhm}
              onChange={(e) => handleSetRheostat(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 mr-1">Quick settings:</span>
              {RHEOSTAT_PRESETS_OHM.map((preset) => {
                const active = Math.abs(rheostatOhm - preset) < 0.5;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSetRheostat(preset)}
                    data-testid={`ohm-rheo-${preset}`}
                    className={`min-h-[34px] px-2.5 py-1 text-xs font-mono font-medium rounded-md border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                        : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/40'
                    }`}
                  >
                    {preset} Ω
                  </button>
                );
              })}
            </div>
          </div>

          {/* High-Current Heating Warning (live feedback) */}
          {state.isHighCurrentHeating && (
            <div
              role="status"
              data-testid="ohm-heating-warning"
              className="flex items-start gap-2.5 rounded-lg border border-orange-500/45 bg-orange-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-orange-200 leading-relaxed"
            >
              <Flame className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>High current heating notice:</strong> Current is high (I = {state.currentA.toFixed(3)} A, power P = {state.powerW.toFixed(2)} W). In a real lab, prolonged high current heats the resistor wire and causes R to increase — record promptly or increase rheostat resistance R_h and open the plug key between readings.
              </span>
            </div>
          )}

          {/* Add Reading Action Row — never a silent dead button! */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="ohm-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                liveValidation.allowed
                  ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {OHMS_LAW_TEXTS.addReadingButton}
            </button>

            {!liveValidation.allowed &&
              liveValidation.warning &&
              !liveValidation.isDuplicate && (
                <span
                  data-testid="ohm-add-disabled-reason"
                  className="text-xs text-amber-300/90 leading-snug"
                >
                  {liveValidation.warning}
                </span>
              )}
          </div>

          {/* Explicit Click Alert */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="ohm-warning"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Observation Data Table */}
      <section id="readings" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {OHMS_LAW_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              Distinct readings: {summary.distinctCount}/{MIN_READINGS_FOR_OHMS_LAW} min
            </span>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse"
              data-testid="ohm-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1526] text-[11px] sm:text-xs font-mono tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Resistor</th>
                  <th className="py-2.5 px-3">Rheostat R_h (Ω)</th>
                  <th className="py-2.5 px-3">Current I (A)</th>
                  <th className="py-2.5 px-3">Voltage V (V)</th>
                  <th className="py-2.5 px-3">R = V / I (Ω)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-xs sm:text-sm tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-7 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No readings recorded yet. Close the plug key, set the rheostat slider, and click &quot;Add Reading&quot; for at least {MIN_READINGS_FOR_OHMS_LAW} distinct positions.
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-3 font-sans text-slate-200">
                        {OHM_RESISTORS[r.resistorId].shortLabel}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {r.rheostatOhm.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.currentA.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300">
                        {r.voltageV.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-amber-300">
                        {r.calculatedROhm.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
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
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <LocalSaveNote />
          <NoiseNotice
            toleranceText={`±${VOLTMETER_NOISE_V.toFixed(3)} V voltmeter, ±${AMMETER_NOISE_A.toFixed(3)} A ammeter`}
          />
        </div>
      </section>

      {/* Section 4: Live V vs I Graph */}
      <OhmsLawGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={OHMS_LAW_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={`Record at least ${MIN_READINGS_FOR_OHMS_LAW} distinct (I, V) readings above to compute R = V / I, mean resistance, and graph slope step by step.`}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 3 distinct readings */}
      <ResultSection
        readingsCount={summary.distinctCount}
        minReadings={MIN_READINGS_FOR_OHMS_LAW}
        locked={!resultUnlocked}
        notice={
          hasResistorMismatch && recordedResistorId ? (
            <span>
              <strong>Frozen on recorded setup ({OHM_RESISTORS[recordedResistorId].label}):</strong>{' '}
              The live selector now points to {activeResistor.label}, but these results remain calculated strictly from your {summary.distinctCount} recorded readings for {OHM_RESISTORS[recordedResistorId].label}.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Graph Slope Resistance (R)',
            value:
              resultUnlocked && summary.slopeROhm !== null
                ? formatResistanceOhm(summary.slopeROhm)
                : '—',
            subValue:
              resultUnlocked && summary.meanROhm !== null
                ? `(Mean R = ${summary.meanROhm.toFixed(2)} Ω)`
                : undefined,
            tone: 'amber',
            testId: 'ohm-result-r',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentErrorSlope !== null
                ? `${summary.percentErrorSlope.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.standardROhm !== null
                ? `(Standard R₀ = ${summary.standardROhm.toFixed(1)} Ω)`
                : undefined,
            tone: 'emerald',
            testId: 'ohm-result-error',
          },
          {
            label: 'Distinct Readings',
            value: `${summary.distinctCount}/${MIN_READINGS_FOR_OHMS_LAW}`,
            tone: 'slate',
            testId: 'ohm-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          unlockedResistor &&
          summary.slopeROhm !== null &&
          summary.meanROhm !== null &&
          summary.standardROhm !== null &&
          summary.percentErrorSlope !== null ? (
            <p>
              <strong>Verification Summary:</strong> For {unlockedResistor.label}, the plotted V versus I readings fall along a straight line through the origin (0, 0)
              {summary.rSquared !== null ? ` (linearity R² = ${summary.rSquared.toFixed(4)})` : ''}, confirming Ohm&apos;s Law (V ∝ I). The graph slope gives R = {summary.slopeROhm.toFixed(2)} Ω and the table mean gives R = {summary.meanROhm.toFixed(2)} Ω, agreeing with the standard coil value R₀ = {summary.standardROhm.toFixed(2)} Ω within {summary.percentErrorSlope.toFixed(2)}% error.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (includes High-Current Heating Warning) */}
      <PrecautionsSection items={OHMS_LAW_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={OHMS_LAW_TEXTS.vivaHeading}
        questions={OHMS_LAW_VIVA}
      />
    </ExperimentShell>
  );
};
