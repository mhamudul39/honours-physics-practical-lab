import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Gauge,
  Layers,
  Plus,
  Power,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { HALF_WAVE_REPORT, HALF_WAVE_TEXTS, HALF_WAVE_VIVA } from '../data/content/half-wave';
import {
  AC_FREQUENCY_HZ,
  DEFAULT_INPUT_VRMS,
  FILTER_CAPACITOR_UF,
  HW_INPUT_PRESETS,
  HalfWaveReading,
  IDEAL_HW_EFFICIENCY_PERCENT,
  IDEAL_HW_RIPPLE_FILTERED,
  IDEAL_HW_RIPPLE_UNFILTERED,
  IDEAL_HW_SLOPE_VDC_PER_VRMS,
  LOAD_RESISTOR_OHM,
  MAX_INPUT_VRMS,
  MIN_DISTINCT_READINGS,
  MIN_INPUT_VRMS,
  clamp,
  computeHalfWaveSummary,
  createHalfWaveReading,
  evaluateHalfWaveCircuit,
  isHalfWaveResultUnlocked,
  sampleHalfWaveWaveforms,
  validateHalfWaveReading,
} from '../utils/halfWaveRectifier';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { HalfWaveRectifierSvg } from '../components/HalfWaveRectifierSvg';
import { RectifierScopeSvg } from '../components/RectifierScopeSvg';
import { HalfWaveGraphSection } from '../components/HalfWaveGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import {
  CalculationSection,
  CalculationStep,
} from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

interface HalfWaveRectifierPageProps {
  onBackHome: () => void;
}

const SLUG = 'half-wave-rectifier';

export const HalfWaveRectifierPage: React.FC<HalfWaveRectifierPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        inputVrms: DEFAULT_INPUT_VRMS,
        filterOn: false,
      }),
    []
  );

  // Circuit ALWAYS starts safely with AC power OFF!
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [filterOn, setFilterOn] = useState<boolean>(initialSettings.filterOn);
  const [inputVrms, setInputVrms] = useState<number>(
    clamp(initialSettings.inputVrms, MIN_INPUT_VRMS, MAX_INPUT_VRMS)
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<HalfWaveReading>(SLUG);
  const nextIdRef = useRef<number>(getNextReadingSeq(readings));

  const persistedSettings = useMemo(
    () => ({
      inputVrms,
      filterOn,
    }),
    [inputVrms, filterOn]
  );
  usePersistExperimentSettings(SLUG, persistedSettings);

  const circuitState = useMemo(
    () => evaluateHalfWaveCircuit(inputVrms, powerOn, filterOn),
    [inputVrms, powerOn, filterOn]
  );

  const scopeSamples = useMemo(
    () => sampleHalfWaveWaveforms(inputVrms, powerOn, filterOn, 160),
    [inputVrms, powerOn, filterOn]
  );

  const validation = useMemo(
    () => validateHalfWaveReading(circuitState, readings),
    [circuitState, readings]
  );

  const summary = useMemo(() => computeHalfWaveSummary(readings), [readings]);
  const resultUnlocked = useMemo(
    () => isHalfWaveResultUnlocked(summary),
    [summary]
  );

  const sortedReadings = useMemo(
    () =>
      [...readings].sort((a, b) =>
        a.filterOn === b.filterOn
          ? a.inputVrms - b.inputVrms
          : a.filterOn
          ? 1
          : -1
      ),
    [readings]
  );

  const handleAddReading = () => {
    if (!validation.allowed) {
      setStatusMessage({
        type: 'warning',
        text:
          validation.reason ??
          'Cannot add reading at the current circuit setting.',
      });
      return;
    }

    const seq = nextIdRef.current++;
    const newReading = createHalfWaveReading(
      `hw-${Date.now()}-${seq}`,
      circuitState,
      seq
    );
    setReadings((prev) => [...prev, newReading]);
    setStatusMessage({
      type: 'info',
      text: `Recorded (${newReading.filterOn ? 'Filter ON' : 'Filter OFF'}): V_in = ${newReading.inputVrms.toFixed(1)} V RMS → V_dc = ${newReading.vDc.toFixed(3)} V, γ = ${newReading.rippleFactor.toFixed(3)}, η = ${newReading.efficiencyPercent.toFixed(1)}%.`,
    });
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextIdRef.current = 1;
    setStatusMessage({
      type: 'info',
      text: 'All half-wave rectifier readings cleared.',
    });
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setFilterOn(false);
    setInputVrms(DEFAULT_INPUT_VRMS);
    setStatusMessage(null);
  };

  // Step-by-step calculation strictly from actual readings (ZERO leakage before 3 distinct readings!)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];

    const steps: CalculationStep[] = [];
    const latest = readings[readings.length - 1];

    steps.push({
      title: 'Step 1 — AC Ripple Voltage & Ripple Factor at Latest Observation',
      expression: `At V_in = ${latest.inputVrms.toFixed(1)} V RMS (Filter ${latest.filterOn ? 'ON' : 'OFF'}): V_dc = ${latest.vDc.toFixed(3)} V, V_rms(out) = ${latest.vRmsOut.toFixed(3)} V → V_r(rms) = √(V_rms² − V_dc²) = ${latest.vRippleRms.toFixed(3)} V; γ = V_r(rms) / V_dc`,
      result: `γ = ${latest.rippleFactor.toFixed(3)} · η = ${latest.efficiencyPercent.toFixed(1)}%`,
    });

    if (!resultUnlocked) {
      const remaining = Math.max(
        0,
        MIN_DISTINCT_READINGS - summary.distinctUnlockedCount
      );
      steps.push({
        title: 'Step 2 — Mean Ripple Factor, Rectification Efficiency & V_dc vs V_in Slope',
        expression: `Record ${remaining} more distinct AC input voltage${remaining === 1 ? '' : 's'} in the same filter mode (need ≥ ${MIN_DISTINCT_READINGS} distinct settings) to unlock mean ripple factor γ, efficiency η, linear slope, and percentage error.`,
        result: `Locked (${summary.distinctUnlockedCount}/${MIN_DISTINCT_READINGS} distinct)`,
      });
      return steps;
    }

    const modeName =
      summary.unlockedMode === 'filtered' ? 'Filter ON (100 μF)' : 'Filter OFF (Unfiltered)';

    if (summary.slopeVdcPerVrms !== null && summary.interceptVdc !== null) {
      steps.push({
        title: `Step 2 — Linear Regression of V_dc vs AC Input V_in (${modeName})`,
        expression: `Fitting ${summary.distinctUnlockedCount} distinct voltages: V_dc = ${summary.slopeVdcPerVrms.toFixed(4)} · V_in ${summary.interceptVdc >= 0 ? '+' : '−'} ${Math.abs(summary.interceptVdc).toFixed(3)} V (R² = ${(summary.rSquared ?? 1).toFixed(4)})${
          summary.unlockedMode === 'unfiltered'
            ? ` vs ideal slope √2/π ≈ ${IDEAL_HW_SLOPE_VDC_PER_VRMS.toFixed(3)}`
            : ''
        }`,
        result: `Slope = ${summary.slopeVdcPerVrms.toFixed(4)} V/V`,
      });
    }

    if (summary.meanRippleFactor !== null && summary.rippleErrorPercent !== null) {
      const refGamma =
        summary.unlockedMode === 'filtered'
          ? IDEAL_HW_RIPPLE_FILTERED
          : IDEAL_HW_RIPPLE_UNFILTERED;
      steps.push({
        title: `Step 3 — Mean Ripple Factor γ & Percentage Error (${modeName})`,
        expression: `Mean γ = ${summary.meanRippleFactor.toFixed(3)} vs theoretical ${refGamma.toFixed(3)} → % Error = |${summary.meanRippleFactor.toFixed(3)} − ${refGamma.toFixed(3)}| / ${refGamma.toFixed(3)} × 100%`,
        result: `γ = ${summary.meanRippleFactor.toFixed(3)} (${summary.rippleErrorPercent.toFixed(2)}% error)`,
      });
    }

    if (summary.meanEfficiencyPercent !== null) {
      steps.push({
        title: `Step 4 — Rectification Efficiency η = (P_dc / P_ac) × 100%`,
        expression:
          summary.unlockedMode === 'unfiltered' && summary.efficiencyErrorPercent !== null
            ? `Mean η = ${summary.meanEfficiencyPercent.toFixed(1)}% vs ideal half-wave maximum ${IDEAL_HW_EFFICIENCY_PERCENT.toFixed(1)}% → % Error = ${summary.efficiencyErrorPercent.toFixed(2)}%`
            : `With 100 μF capacitor filter ON, DC output rises sharply and mean DC power share reaches ${summary.meanEfficiencyPercent.toFixed(1)}%.`,
        result: `η = ${summary.meanEfficiencyPercent.toFixed(1)}%`,
      });
    }

    if (
      summary.unfilteredMeanRipple !== null &&
      summary.filteredMeanRipple !== null
    ) {
      const reduction =
        ((summary.unfilteredMeanRipple - summary.filteredMeanRipple) /
          summary.unfilteredMeanRipple) *
        100;
      steps.push({
        title: 'Step 5 — Effect of 100 μF Capacitor Filter on Ripple Factor',
        expression: `Filter OFF mean γ = ${summary.unfilteredMeanRipple.toFixed(3)} → Filter ON mean γ = ${summary.filteredMeanRipple.toFixed(3)}`,
        result: `${reduction.toFixed(1)}% ripple reduction`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.meanRippleFactor === null ||
      summary.meanEfficiencyPercent === null
    ) {
      return [];
    }
    const modeLabel =
      summary.unlockedMode === 'filtered' ? 'Filter ON (100 μF)' : 'Filter OFF';
    return [
      `Half-Wave Rectifier (${modeLabel}): Mean Ripple Factor γ = ${summary.meanRippleFactor.toFixed(3)} (Error = ${(summary.rippleErrorPercent ?? 0).toFixed(2)}%)`,
      `Mean Rectification Efficiency: η = ${summary.meanEfficiencyPercent.toFixed(1)}%${
        summary.efficiencyErrorPercent !== null
          ? ` (vs ideal ${IDEAL_HW_EFFICIENCY_PERCENT.toFixed(1)}%, Error = ${summary.efficiencyErrorPercent.toFixed(2)}%)`
          : ''
      }`,
      summary.slopeVdcPerVrms !== null
        ? `V_dc vs V_in Linear Slope = ${summary.slopeVdcPerVrms.toFixed(4)} V/V (R² = ${(summary.rSquared ?? 1).toFixed(4)})`
        : '',
    ].filter(Boolean);
  }, [resultUnlocked, summary]);

  // PDF Report data
  const reportColumns = [
    'Obs #',
    'Filter C',
    'V_in (V RMS)',
    'V_dc (V)',
    'V_r(rms) (V)',
    'Ripple γ',
    'Efficiency η (%)',
  ];

  const reportRows = useMemo(
    () =>
      sortedReadings.map((r, idx) => [
        idx + 1,
        r.filterOn ? 'ON (100 μF)' : 'OFF',
        r.inputVrms.toFixed(1),
        r.vDc.toFixed(3),
        r.vRippleRms.toFixed(3),
        r.rippleFactor.toFixed(3),
        `${r.efficiencyPercent.toFixed(1)}%`,
      ]),
    [sortedReadings]
  );

  const printAxes = useMemo(() => {
    const maxX =
      readings.length > 0
        ? Math.max(...readings.map((r) => r.inputVrms), 10) * 1.1
        : 15;
    const maxY =
      readings.length > 0
        ? Math.max(...readings.map((r) => r.vDc), 4) * 1.15
        : 10;
    return {
      xAxis: buildAlignedAxis(0, maxX, 6, { clampMinZero: true, minSpan: 6 }),
      yAxis: buildAlignedAxis(0, maxY, 5, { clampMinZero: true, minSpan: 4 }),
    };
  }, [readings]);

  const reportGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const series: PrintGraphSeries[] = [];
    const unf = readings.filter((r) => !r.filterOn).sort((a, b) => a.inputVrms - b.inputVrms);
    const flt = readings.filter((r) => r.filterOn).sort((a, b) => a.inputVrms - b.inputVrms);

    if (unf.length > 0) {
      series.push({
        name: 'Filter OFF (V_dc vs V_in)',
        kind: 'scatter',
        points: unf.map((r) => ({ x: r.inputVrms, y: r.vDc })),
        color: '#b45309',
      });
    }
    if (flt.length > 0) {
      series.push({
        name: 'Filter ON 100 μF (V_dc vs V_in)',
        kind: 'scatter',
        points: flt.map((r) => ({ x: r.inputVrms, y: r.vDc })),
        color: '#047857',
      });
    }
    if (
      resultUnlocked &&
      summary.slopeVdcPerVrms !== null &&
      summary.interceptVdc !== null
    ) {
      const active = summary.unlockedMode === 'filtered' ? flt : unf;
      if (active.length >= MIN_DISTINCT_READINGS) {
        const x1 = active[0].inputVrms;
        const x2 = active[active.length - 1].inputVrms;
        series.push({
          name: `Best-Fit Line (Slope = ${summary.slopeVdcPerVrms.toFixed(3)} V/V)`,
          kind: 'line',
          points: [
            { x: x1, y: Math.max(0, summary.slopeVdcPerVrms * x1 + summary.interceptVdc) },
            { x: x2, y: Math.max(0, summary.slopeVdcPerVrms * x2 + summary.interceptVdc) },
          ],
          color: '#0369a1',
        });
      }
    }
    return series;
  }, [readings, resultUnlocked, summary]);

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Mean Ripple Factor (γ)',
        value:
          resultUnlocked && summary.meanRippleFactor !== null
            ? `${summary.meanRippleFactor.toFixed(3)}`
            : `Locked (${summary.distinctUnlockedCount}/${MIN_DISTINCT_READINGS} distinct)`,
      },
      {
        label: 'Mean Rectification Efficiency (η)',
        value:
          resultUnlocked && summary.meanEfficiencyPercent !== null
            ? `${summary.meanEfficiencyPercent.toFixed(1)}%`
            : `Locked until ≥ ${MIN_DISTINCT_READINGS} distinct voltages`,
      },
      {
        label: 'V_dc vs V_in Linear Slope',
        value:
          resultUnlocked && summary.slopeVdcPerVrms !== null
            ? `${summary.slopeVdcPerVrms.toFixed(4)} V/V`
            : '—',
      },
      {
        label: 'Ripple Percentage Error',
        value:
          resultUnlocked && summary.rippleErrorPercent !== null
            ? `${summary.rippleErrorPercent.toFixed(2)}%`
            : '—',
      },
    ],
    [resultUnlocked, summary]
  );

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={HALF_WAVE_TEXTS.title}
      subtitle={HALF_WAVE_TEXTS.subtitle}
      printButtonLabel={HALF_WAVE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="V_dc = V_p / π  ·  γ = V_r(rms) / V_dc  ·  η = (P_dc / P_ac) × 100%"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="hw-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{HALF_WAVE_TEXTS.objective}</span>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className={powerOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
              {powerOn ? `V_dc ${circuitState.vDc.toFixed(2)}V` : 'POWER OFF'}
            </span>
            <span className="text-sky-300">
              V_in {inputVrms.toFixed(1)}V
            </span>
            <span className="text-amber-300">
              {filterOn ? 'C: ON' : 'C: OFF'}
            </span>
            <span className="text-slate-400">
              {summary.distinctUnlockedCount}/{MIN_DISTINCT_READINGS}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPowerOn((p) => !p);
                setStatusMessage(null);
              }}
              data-testid="hw-mobile-power"
              className={`inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap ${
                powerOn
                  ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-500/45 bg-rose-500/15 text-rose-200'
              }`}
            >
              <Power className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{powerOn ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!validation.allowed}
              data-testid="hw-mobile-add-reading"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                validation.allowed
                  ? 'bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {!powerOn
                  ? 'Switch Power ON First'
                  : !validation.allowed
                  ? 'Already Recorded'
                  : HALF_WAVE_TEXTS.addReadingButton}
              </span>
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={SLUG}
          title={HALF_WAVE_TEXTS.title}
          subtitle={HALF_WAVE_TEXTS.subtitle}
          tableHeading={HALF_WAVE_TEXTS.tableHeading}
          content={HALF_WAVE_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Half-Wave Rectifier: DC Output Voltage V_dc vs AC Input Voltage V_in (RMS)',
            xLabel: 'AC Input Voltage V_in (V RMS)',
            yLabel: 'DC Output Voltage V_dc (V)',
            xDomain: [printAxes.xAxis.min, printAxes.xAxis.max],
            yDomain: [printAxes.yAxis.min, printAxes.yAxis.max],
            emptyNote:
              'Switch AC Power ON and record at least 3 distinct AC input voltages to plot V_dc vs V_in and compute ripple factor and efficiency.',
            series: reportGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Section 1: Labelled Apparatus Diagram (full phone width, readable labels) */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {HALF_WAVE_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            f = {AC_FREQUENCY_HZ} Hz · R_L = {(LOAD_RESISTOR_OHM / 1000).toFixed(1)} kΩ · C = {FILTER_CAPACITOR_UF} μF
          </span>
        </div>
        <HalfWaveRectifierSvg circuitState={circuitState} />
      </section>

      {/* Section 2: Interactive Simulation Controls + Live Dual-Trace Oscilloscope */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" aria-hidden="true" />
            Interactive Simulation &amp; Dual-Trace Oscilloscope
          </h2>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Live Oscilloscope View */}
        <RectifierScopeSvg
          samples={scopeSamples}
          powerOn={powerOn}
          filterOn={filterOn}
          vPeakInput={circuitState.inputVpeak}
          vDc={circuitState.vDc}
          vRipplePp={circuitState.vRipplePp}
          rippleFreqHz={circuitState.rippleFreqHz}
          modeLabel={filterOn ? 'Half-Wave + 100 μF Filter' : 'Half-Wave Unfiltered'}
          testId="hw-scope-svg"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Panel: Power Switch, Filter Capacitor Switch & AC Input Voltage */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* 1. AC Power Switch (Starts OFF) */}
              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  1. AC Mains Power Switch (S1)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPowerOn((prev) => !prev);
                    setStatusMessage(null);
                  }}
                  data-testid="hw-power-toggle"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    powerOn
                      ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-rose-500/15 border-rose-500/45 text-rose-200 hover:bg-rose-500/25'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" aria-hidden="true" />
                  AC Power: {powerOn ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* 2. Capacitor Filter Switch */}
              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  2. Shunt Capacitor Filter (<span className="normal-case">100 μF</span>)
                </span>
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterOn(false);
                      setStatusMessage(null);
                    }}
                    data-testid="hw-filter-off"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      !filterOn
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Filter OFF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterOn(true);
                      setStatusMessage(null);
                    }}
                    data-testid="hw-filter-on"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      filterOn
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Filter ON (100 μF)
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Selectable AC Input Voltage */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="hw-voltage-slider"
                  className="text-xs font-semibold text-slate-200"
                >
                  3. Transformer Secondary AC Input Voltage V_in ({MIN_INPUT_VRMS.toFixed(0)}–{MAX_INPUT_VRMS.toFixed(0)} V RMS)
                </label>
                <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                  V_in = {inputVrms.toFixed(1)} V RMS (V_m = {circuitState.inputVpeak.toFixed(2)} V)
                </span>
              </div>
              <input
                id="hw-voltage-slider"
                data-testid="hw-voltage-slider"
                type="range"
                min={MIN_INPUT_VRMS * 10}
                max={MAX_INPUT_VRMS * 10}
                step={5}
                value={Math.round(inputVrms * 10)}
                onChange={(e) => {
                  setInputVrms(Number(e.target.value) / 10);
                  setStatusMessage(null);
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                <span>{MIN_INPUT_VRMS.toFixed(1)} V RMS</span>
                <span className="hidden sm:inline">Select at least 3 distinct AC voltages</span>
                <span>{MAX_INPUT_VRMS.toFixed(1)} V RMS</span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {HW_INPUT_PRESETS.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    data-testid={`hw-preset-${idx}`}
                    onClick={() => {
                      setInputVrms(p.vRms);
                      setStatusMessage(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors cursor-pointer ${
                      Math.abs(inputVrms - p.vRms) < 0.05
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:border-amber-500/50 hover:text-amber-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Live Readouts + Add Reading */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                  Live Output Measurements
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {filterOn ? '100 μF Filtered' : 'Unfiltered Half-Wave'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">DC Output (V_dc)</div>
                  <div
                    data-testid="hw-readout-vdc"
                    className="text-lg font-mono font-bold text-emerald-300 mt-1 tabular-nums"
                  >
                    {powerOn ? `${circuitState.vDc.toFixed(3)} V` : '0.000 V'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">AC Ripple V_r(rms)</div>
                  <div
                    data-testid="hw-readout-vripple"
                    className="text-lg font-mono font-bold text-sky-300 mt-1 tabular-nums"
                  >
                    {powerOn ? `${circuitState.vRippleRms.toFixed(3)} V` : '0.000 V'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">Ripple Factor (γ)</div>
                  <div
                    data-testid="hw-readout-gamma"
                    className="text-lg font-mono font-bold text-amber-300 mt-1 tabular-nums"
                  >
                    {powerOn ? circuitState.rippleFactor.toFixed(3) : '—'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">Efficiency (η)</div>
                  <div
                    data-testid="hw-readout-eff"
                    className="text-lg font-mono font-bold text-cyan-300 mt-1 tabular-nums"
                  >
                    {powerOn ? `${circuitState.efficiencyPercent.toFixed(1)}%` : '—'}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-300 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                <span>{circuitState.statusLabel}</span>
              </div>
            </div>

            {/* Add Reading + Explicit Disabled Reason */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.allowed}
                data-testid="hw-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  validation.allowed
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-800/90'
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {HALF_WAVE_TEXTS.addReadingButton} ({filterOn ? 'Filter ON' : 'Filter OFF'})
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="hw-disabled-reason"
                    className="text-xs text-amber-300/95 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <div
                  role={statusMessage.type === 'info' ? 'status' : 'alert'}
                  data-testid="hw-status-message"
                  className={`text-xs rounded-lg px-3 py-2 border ${
                    statusMessage.type === 'warning'
                      ? 'bg-amber-500/15 border-amber-500/45 text-amber-200'
                      : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                  }`}
                >
                  {statusMessage.text}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" aria-hidden="true" />
              {HALF_WAVE_TEXTS.tableHeading}
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Filter OFF: {summary.unfilteredCount} distinct · Filter ON: {summary.filteredCount} distinct (need ≥ {MIN_DISTINCT_READINGS} distinct AC input voltages in one mode to unlock Result)
            </p>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton
              onConfirm={handleClearReadings}
              label="Clear All Readings"
            />
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Filter C</th>
                  <th className="py-2.5 px-3">V_in (V RMS)</th>
                  <th className="py-2.5 px-3">V_dc (V)</th>
                  <th className="py-2.5 px-3">V_r(rms) (V)</th>
                  <th className="py-2.5 px-3">Ripple γ</th>
                  <th className="py-2.5 px-3">Efficiency η</th>
                  <th className="py-2.5 px-2 text-right">Del</th>
                </tr>
              </thead>
              <tbody data-testid="hw-readings-tbody">
                {sortedReadings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-3 text-center text-slate-500">
                      No readings yet. Switch AC Power ON, select an input voltage, and click Add Reading.
                    </td>
                  </tr>
                ) : (
                  sortedReadings.map((r, idx) => (
                    <tr
                      key={r.id}
                      className="border-b border-slate-800/60 text-slate-200 hover:bg-slate-800/35"
                    >
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            r.filterOn
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {r.filterOn ? 'ON (100 μF)' : 'OFF'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-amber-300">{r.inputVrms.toFixed(1)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-semibold">{r.vDc.toFixed(3)}</td>
                      <td className="py-2 px-3 text-sky-300">{r.vRippleRms.toFixed(3)}</td>
                      <td className="py-2 px-3 text-slate-200">{r.rippleFactor.toFixed(3)}</td>
                      <td className="py-2 px-3 text-cyan-300">{r.efficiencyPercent.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete half-wave reading ${idx + 1}`}
                          className="p-1 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graph — V_dc vs AC Input Voltage */}
      <HalfWaveGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={HALF_WAVE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 3 distinct input voltages */}
      <ResultSection
        readingsCount={summary.distinctUnlockedCount}
        minReadings={MIN_DISTINCT_READINGS}
        locked={!resultUnlocked}
        requirementLabel="distinct AC input voltages in the same filter mode"
        items={[
          {
            label: 'Mean Ripple Factor (γ)',
            value:
              resultUnlocked && summary.meanRippleFactor !== null
                ? summary.meanRippleFactor.toFixed(3)
                : '—',
            subValue:
              resultUnlocked && summary.rippleErrorPercent !== null
                ? `Ideal = ${(summary.unlockedMode === 'filtered' ? IDEAL_HW_RIPPLE_FILTERED : IDEAL_HW_RIPPLE_UNFILTERED).toFixed(2)} · Error = ${summary.rippleErrorPercent.toFixed(2)}%`
                : undefined,
            tone: 'amber',
            testId: 'hw-result-ripple',
          },
          {
            label: 'Mean Rectification Efficiency (η)',
            value:
              resultUnlocked && summary.meanEfficiencyPercent !== null
                ? `${summary.meanEfficiencyPercent.toFixed(1)}%`
                : '—',
            subValue:
              resultUnlocked && summary.efficiencyErrorPercent !== null
                ? `Ideal Max = ${IDEAL_HW_EFFICIENCY_PERCENT.toFixed(1)}% · Error = ${summary.efficiencyErrorPercent.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'hw-result-efficiency',
          },
          {
            label: 'V_dc vs V_in Slope & Readings',
            value:
              resultUnlocked && summary.slopeVdcPerVrms !== null
                ? `${summary.slopeVdcPerVrms.toFixed(3)} V/V`
                : `${summary.distinctUnlockedCount}/${MIN_DISTINCT_READINGS} distinct`,
            subValue:
              resultUnlocked && summary.rSquared !== null
                ? `R² = ${summary.rSquared.toFixed(4)} · ${summary.unlockedMode === 'filtered' ? 'Filter ON' : 'Filter OFF'}`
                : undefined,
            tone: 'slate',
            testId: 'hw-result-slope',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.meanRippleFactor !== null &&
          summary.meanEfficiencyPercent !== null ? (
            <p>
              <strong>Result Summary:</strong> Across {summary.distinctUnlockedCount} distinct AC input voltages ({summary.unlockedMode === 'filtered' ? 'with 100 μF capacitor filter ON' : 'unfiltered half-wave mode'}), the measured DC output voltage V_dc varied linearly with AC input voltage (slope <strong>{(summary.slopeVdcPerVrms ?? 0).toFixed(3)} V/V</strong>), yielding mean ripple factor <strong>γ = {summary.meanRippleFactor.toFixed(3)}</strong> (percentage error {(summary.rippleErrorPercent ?? 0).toFixed(2)}%) and mean rectification efficiency <strong>η = {summary.meanEfficiencyPercent.toFixed(1)}%</strong>.
              {summary.unfilteredMeanRipple !== null && summary.filteredMeanRipple !== null
                ? ` Switching the 100 μF shunt capacitor filter ON reduced the ripple factor dramatically from ${summary.unfilteredMeanRipple.toFixed(3)} down to ${summary.filteredMeanRipple.toFixed(3)}.`
                : ''}
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={HALF_WAVE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={HALF_WAVE_TEXTS.vivaHeading}
        questions={HALF_WAVE_VIVA}
      />
    </ExperimentShell>
  );
};
