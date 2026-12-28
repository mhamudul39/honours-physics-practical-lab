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
import { FULL_WAVE_REPORT, FULL_WAVE_TEXTS, FULL_WAVE_VIVA } from '../data/content/full-wave';
import {
  FW_AC_FREQUENCY_HZ,
  FW_DEFAULT_INPUT_VRMS,
  FW_FILTER_CAPACITOR_UF,
  FW_INPUT_PRESETS,
  FW_LOAD_RESISTOR_OHM,
  FW_MAX_INPUT_VRMS,
  FW_MIN_DISTINCT_READINGS,
  FW_MIN_INPUT_VRMS,
  FW_RIPPLE_FREQUENCY_HZ,
  FullWaveReading,
  FullWaveTopology,
  IDEAL_FW_EFFICIENCY_PERCENT,
  IDEAL_FW_RIPPLE_FILTERED,
  IDEAL_FW_RIPPLE_UNFILTERED,
  IDEAL_FW_SLOPE_VDC_PER_VRMS,
  clamp,
  computeFullWaveSummary,
  createFullWaveReading,
  evaluateFullWaveCircuit,
  getTopologyLabel,
  isFullWaveResultUnlocked,
  sampleFullWaveWaveforms,
  validateFullWaveReading,
} from '../utils/fullWaveRectifier';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { FullWaveRectifierSvg } from '../components/FullWaveRectifierSvg';
import { RectifierScopeSvg } from '../components/RectifierScopeSvg';
import { FullWaveGraphSection } from '../components/FullWaveGraphSection';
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
import { loadStoredReadings } from '../utils/experimentStorage';
import {
  computeHalfWaveSummary,
  type HalfWaveReading,
} from '../utils/halfWaveRectifier';

interface FullWaveRectifierPageProps {
  onBackHome: () => void;
}

const SLUG = 'full-wave-rectifier';

export const FullWaveRectifierPage: React.FC<FullWaveRectifierPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        topology: 'bridge' as FullWaveTopology,
        inputVrms: FW_DEFAULT_INPUT_VRMS,
        filterOn: false,
      }),
    []
  );

  // Circuit ALWAYS starts safely with AC power OFF!
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [topology, setTopology] = useState<FullWaveTopology>(
    initialSettings.topology
  );
  const [filterOn, setFilterOn] = useState<boolean>(initialSettings.filterOn);
  const [inputVrms, setInputVrms] = useState<number>(
    clamp(initialSettings.inputVrms, FW_MIN_INPUT_VRMS, FW_MAX_INPUT_VRMS)
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<FullWaveReading>(SLUG);
  const nextIdRef = useRef<number>(getNextReadingSeq(readings));

  const persistedSettings = useMemo(
    () => ({
      topology,
      inputVrms,
      filterOn,
    }),
    [topology, inputVrms, filterOn]
  );
  usePersistExperimentSettings(SLUG, persistedSettings);

  const circuitState = useMemo(
    () => evaluateFullWaveCircuit(inputVrms, powerOn, filterOn, topology),
    [inputVrms, powerOn, filterOn, topology]
  );

  const scopeSamples = useMemo(
    () => sampleFullWaveWaveforms(inputVrms, powerOn, filterOn, topology, 160),
    [inputVrms, powerOn, filterOn, topology]
  );

  const validation = useMemo(
    () => validateFullWaveReading(circuitState, readings),
    [circuitState, readings]
  );

  const measuredHalfWaveRef = useMemo(() => {
    const hwReadings = loadStoredReadings<HalfWaveReading>('half-wave-rectifier');
    if (hwReadings.length === 0) return null;
    const hwSummary = computeHalfWaveSummary(hwReadings);
    if (
      !hwSummary.unlockedMode ||
      hwSummary.meanRippleFactor === null ||
      hwSummary.meanEfficiencyPercent === null
    ) {
      return null;
    }
    return {
      filterOn: hwSummary.unlockedMode === 'filtered',
      rippleFactor: hwSummary.meanRippleFactor,
      efficiencyPercent: hwSummary.meanEfficiencyPercent,
      slopeVdcPerVrms: hwSummary.slopeVdcPerVrms,
      readingsCount: hwSummary.distinctUnlockedCount,
    };
  }, []);

  const summary = useMemo(
    () => computeFullWaveSummary(readings, measuredHalfWaveRef),
    [readings, measuredHalfWaveRef]
  );
  const resultUnlocked = useMemo(
    () => isFullWaveResultUnlocked(summary),
    [summary]
  );

  const sortedReadings = useMemo(
    () =>
      [...readings].sort((a, b) => {
        if (a.topology !== b.topology) return a.topology === 'centre-tapped' ? -1 : 1;
        if (a.filterOn !== b.filterOn) return a.filterOn ? 1 : -1;
        return a.inputVrms - b.inputVrms;
      }),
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
    const newReading = createFullWaveReading(
      `fw-${Date.now()}-${seq}`,
      circuitState,
      seq
    );
    setReadings((prev) => [...prev, newReading]);
    setStatusMessage({
      type: 'info',
      text: `Recorded (${getTopologyLabel(newReading.topology)}, Filter ${newReading.filterOn ? 'ON' : 'OFF'}): V_in = ${newReading.inputVrms.toFixed(1)} V RMS → V_dc = ${newReading.vDc.toFixed(3)} V, γ = ${newReading.rippleFactor.toFixed(3)}, η = ${newReading.efficiencyPercent.toFixed(1)}%.`,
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
      text: 'All full-wave rectifier readings cleared.',
    });
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setFilterOn(false);
    setTopology('bridge');
    setInputVrms(FW_DEFAULT_INPUT_VRMS);
    setStatusMessage(null);
  };

  // Step-by-step calculation strictly from actual readings (ZERO leakage before 3 distinct readings!)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];

    const steps: CalculationStep[] = [];
    const latest = readings[readings.length - 1];

    steps.push({
      title: 'Step 1 — AC Ripple Voltage & Ripple Factor at Latest Observation',
      expression: `At V_in = ${latest.inputVrms.toFixed(1)} V RMS (${getTopologyLabel(latest.topology)}, Filter ${latest.filterOn ? 'ON' : 'OFF'}): V_dc = ${latest.vDc.toFixed(3)} V, V_rms(out) = ${latest.vRmsOut.toFixed(3)} V → V_r(rms) = √(V_rms² − V_dc²) = ${latest.vRippleRms.toFixed(3)} V; γ = V_r(rms) / V_dc`,
      result: `γ = ${latest.rippleFactor.toFixed(3)} · η = ${latest.efficiencyPercent.toFixed(1)}%`,
    });

    if (!resultUnlocked || !summary.unlockedGroup) {
      const remaining = Math.max(
        0,
        FW_MIN_DISTINCT_READINGS - summary.distinctBestGroupCount
      );
      steps.push({
        title:
          'Step 2 — Mean Ripple Factor, Rectification Efficiency, Slope & Half-Wave Comparison',
        expression: `Record ${remaining} more distinct AC input voltage${remaining === 1 ? '' : 's'} in the same topology & filter mode (need ≥ ${FW_MIN_DISTINCT_READINGS} distinct settings) to unlock full-wave averages, linear slope, percentage error, and comparison with a half-wave rectifier.`,
        result: `Locked (${summary.distinctBestGroupCount}/${FW_MIN_DISTINCT_READINGS} distinct)`,
      });
      return steps;
    }

    const groupDesc = `${getTopologyLabel(summary.unlockedGroup.topology)}, Filter ${summary.unlockedGroup.filterOn ? 'ON (100 μF)' : 'OFF'}`;

    if (summary.slopeVdcPerVrms !== null && summary.interceptVdc !== null) {
      steps.push({
        title: `Step 2 — Linear Regression of V_dc vs AC Input V_in (${groupDesc})`,
        expression: `Fitting ${summary.distinctBestGroupCount} distinct voltages: V_dc = ${summary.slopeVdcPerVrms.toFixed(4)} · V_in ${summary.interceptVdc >= 0 ? '+' : '−'} ${Math.abs(summary.interceptVdc).toFixed(3)} V (R² = ${(summary.rSquared ?? 1).toFixed(4)})${
          !summary.unlockedGroup.filterOn
            ? ` vs ideal unfiltered full-wave slope 2√2/π ≈ ${IDEAL_FW_SLOPE_VDC_PER_VRMS.toFixed(3)}`
            : ''
        }`,
        result: `Slope = ${summary.slopeVdcPerVrms.toFixed(4)} V/V`,
      });
    }

    if (summary.meanRippleFactor !== null && summary.rippleErrorPercent !== null) {
      const refGamma = summary.unlockedGroup.filterOn
        ? IDEAL_FW_RIPPLE_FILTERED
        : IDEAL_FW_RIPPLE_UNFILTERED;
      steps.push({
        title: `Step 3 — Mean Ripple Factor γ & Percentage Error (${groupDesc})`,
        expression: `Mean γ = ${summary.meanRippleFactor.toFixed(3)} vs theoretical ${refGamma.toFixed(3)} → % Error = |${summary.meanRippleFactor.toFixed(3)} − ${refGamma.toFixed(3)}| / ${refGamma.toFixed(3)} × 100%`,
        result: `γ = ${summary.meanRippleFactor.toFixed(3)} (${summary.rippleErrorPercent.toFixed(2)}% error)`,
      });
    }

    if (summary.meanEfficiencyPercent !== null) {
      steps.push({
        title: 'Step 4 — Rectification Efficiency η = (P_dc / P_ac) × 100%',
        expression:
          !summary.unlockedGroup.filterOn && summary.efficiencyErrorPercent !== null
            ? `Mean η = ${summary.meanEfficiencyPercent.toFixed(1)}% vs ideal full-wave maximum ${IDEAL_FW_EFFICIENCY_PERCENT.toFixed(1)}% → % Error = ${summary.efficiencyErrorPercent.toFixed(2)}%`
            : `With 100 μF capacitor filter ON at 100 Hz ripple frequency, DC power fraction reaches ${summary.meanEfficiencyPercent.toFixed(1)}%.`,
        result: `η = ${summary.meanEfficiencyPercent.toFixed(1)}%`,
      });
    }

    if (summary.halfWaveComparison) {
      const c = summary.halfWaveComparison;
      steps.push({
        title: 'Step 5 — Quantitative Comparison with Half-Wave Rectifier',
        expression: `Full-Wave delivers ~${c.fwSlopeVsHwRatio.toFixed(2)}× the DC output slope, cuts ripple factor by ${c.rippleReductionVsHwPercent.toFixed(1)}% (γ = ${summary.meanRippleFactor?.toFixed(3)} vs Half-Wave ${c.hwRefRipple.toFixed(3)}), boosts efficiency by ${c.efficiencyGainVsHwFactor.toFixed(2)}× (vs ${c.hwRefEfficiencyPercent.toFixed(1)}%), and doubles ripple frequency (100 Hz vs 50 Hz).`,
        result: `~2× DC & Efficiency · −${c.rippleReductionVsHwPercent.toFixed(0)}% Ripple`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (
      !resultUnlocked ||
      !summary.unlockedGroup ||
      summary.meanRippleFactor === null ||
      summary.meanEfficiencyPercent === null
    ) {
      return [];
    }
    const gLabel = `${getTopologyLabel(summary.unlockedGroup.topology)}, Filter ${summary.unlockedGroup.filterOn ? 'ON' : 'OFF'}`;
    return [
      `Full-Wave Rectifier (${gLabel}): Mean Ripple Factor γ = ${summary.meanRippleFactor.toFixed(3)} (Error = ${(summary.rippleErrorPercent ?? 0).toFixed(2)}%)`,
      `Mean Rectification Efficiency: η = ${summary.meanEfficiencyPercent.toFixed(1)}%${
        summary.efficiencyErrorPercent !== null
          ? ` (vs ideal ${IDEAL_FW_EFFICIENCY_PERCENT.toFixed(1)}%, Error = ${summary.efficiencyErrorPercent.toFixed(2)}%)`
          : ''
      }`,
      summary.halfWaveComparison
        ? `Compared with Half-Wave: ~${summary.halfWaveComparison.fwSlopeVsHwRatio.toFixed(2)}× V_dc slope, ${summary.halfWaveComparison.rippleReductionVsHwPercent.toFixed(1)}% lower ripple, and 2× ripple frequency (100 Hz vs 50 Hz).`
        : '',
    ].filter(Boolean);
  }, [resultUnlocked, summary]);

  // PDF Report data
  const reportColumns = [
    'Obs #',
    'Circuit',
    'Filter C',
    'V_in (V RMS)',
    'V_dc (V)',
    'V_r(rms) (V)',
    'Ripple γ',
    'Efficiency η',
  ];

  const reportRows = useMemo(
    () =>
      sortedReadings.map((r, idx) => [
        idx + 1,
        r.topology === 'centre-tapped' ? 'Centre-Tap' : 'Bridge',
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
        ? Math.max(...readings.map((r) => r.vDc), 8) * 1.15
        : 14;
    return {
      xAxis: buildAlignedAxis(0, maxX, 6, { clampMinZero: true, minSpan: 6 }),
      yAxis: buildAlignedAxis(0, maxY, 5, { clampMinZero: true, minSpan: 6 }),
    };
  }, [readings]);

  const reportGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const series: PrintGraphSeries[] = [];
    const ct = readings.filter((r) => r.topology === 'centre-tapped' && !r.filterOn).sort((a, b) => a.inputVrms - b.inputVrms);
    const br = readings.filter((r) => r.topology === 'bridge' && !r.filterOn).sort((a, b) => a.inputVrms - b.inputVrms);
    const flt = readings.filter((r) => r.filterOn).sort((a, b) => a.inputVrms - b.inputVrms);

    if (ct.length > 0) {
      series.push({
        name: 'Centre-Tapped (Filter OFF)',
        kind: 'scatter',
        points: ct.map((r) => ({ x: r.inputVrms, y: r.vDc })),
        color: '#0369a1',
      });
    }
    if (br.length > 0) {
      series.push({
        name: 'Bridge (Filter OFF)',
        kind: 'scatter',
        points: br.map((r) => ({ x: r.inputVrms, y: r.vDc })),
        color: '#b45309',
      });
    }
    if (flt.length > 0) {
      series.push({
        name: 'Filtered 100 μF (Filter ON)',
        kind: 'scatter',
        points: flt.map((r) => ({ x: r.inputVrms, y: r.vDc })),
        color: '#047857',
      });
    }
    if (
      resultUnlocked &&
      summary.unlockedGroup &&
      summary.slopeVdcPerVrms !== null &&
      summary.interceptVdc !== null
    ) {
      const active = readings
        .filter(
          (r) =>
            r.topology === summary.unlockedGroup?.topology &&
            r.filterOn === summary.unlockedGroup?.filterOn
        )
        .sort((a, b) => a.inputVrms - b.inputVrms);
      if (active.length >= FW_MIN_DISTINCT_READINGS) {
        const x1 = active[0].inputVrms;
        const x2 = active[active.length - 1].inputVrms;
        series.push({
          name: `Best-Fit Line (Slope = ${summary.slopeVdcPerVrms.toFixed(3)} V/V)`,
          kind: 'line',
          points: [
            { x: x1, y: Math.max(0, summary.slopeVdcPerVrms * x1 + summary.interceptVdc) },
            { x: x2, y: Math.max(0, summary.slopeVdcPerVrms * x2 + summary.interceptVdc) },
          ],
          color: '#0284c7',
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
            ? summary.meanRippleFactor.toFixed(3)
            : `Locked (${summary.distinctBestGroupCount}/${FW_MIN_DISTINCT_READINGS} distinct)`,
      },
      {
        label: 'Mean Rectification Efficiency (η)',
        value:
          resultUnlocked && summary.meanEfficiencyPercent !== null
            ? `${summary.meanEfficiencyPercent.toFixed(1)}%`
            : `Locked until ≥ ${FW_MIN_DISTINCT_READINGS} distinct voltages`,
      },
      {
        label: 'V_dc vs V_in Linear Slope',
        value:
          resultUnlocked && summary.slopeVdcPerVrms !== null
            ? `${summary.slopeVdcPerVrms.toFixed(4)} V/V`
            : '—',
      },
      {
        label: 'Comparison vs Half-Wave Rectifier',
        value:
          resultUnlocked && summary.halfWaveComparison
            ? `${summary.halfWaveComparison.rippleReductionVsHwPercent.toFixed(1)}% less ripple · ${summary.halfWaveComparison.efficiencyGainVsHwFactor.toFixed(2)}× efficiency`
            : '—',
      },
    ],
    [resultUnlocked, summary]
  );

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={FULL_WAVE_TEXTS.title}
      subtitle={FULL_WAVE_TEXTS.subtitle}
      printButtonLabel={FULL_WAVE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="V_dc = 2 V_p / π  ·  γ = V_r(rms) / V_dc  ·  η = (P_dc / P_ac) × 100%  ·  f_ripple = 2f"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="fw-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{FULL_WAVE_TEXTS.objective}</span>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className={powerOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
              {powerOn ? `V_dc ${circuitState.vDc.toFixed(2)}V` : 'POWER OFF'}
            </span>
            <span className="text-sky-300">
              {topology === 'bridge' ? 'Bridge' : 'CT'}
            </span>
            <span className="text-amber-300">
              {filterOn ? 'C: ON' : 'C: OFF'}
            </span>
            <span className="text-slate-400">
              {summary.distinctBestGroupCount}/{FW_MIN_DISTINCT_READINGS}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPowerOn((p) => !p);
                setStatusMessage(null);
              }}
              data-testid="fw-mobile-power"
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
              data-testid="fw-mobile-add-reading"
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
                  : FULL_WAVE_TEXTS.addReadingButton}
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
          title={FULL_WAVE_TEXTS.title}
          subtitle={FULL_WAVE_TEXTS.subtitle}
          tableHeading={FULL_WAVE_TEXTS.tableHeading}
          content={FULL_WAVE_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Full-Wave Rectifier: DC Output Voltage V_dc vs AC Input Voltage V_in (RMS)',
            xLabel: 'AC Input Voltage V_in (V RMS)',
            yLabel: 'DC Output Voltage V_dc (V)',
            xDomain: [printAxes.xAxis.min, printAxes.xAxis.max],
            yDomain: [printAxes.yAxis.min, printAxes.yAxis.max],
            emptyNote:
              'Switch AC Power ON and record at least 3 distinct AC input voltages in the same circuit mode to plot V_dc vs V_in and compare against half-wave performance.',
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
            {FULL_WAVE_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            f_in = {FW_AC_FREQUENCY_HZ} Hz · f_ripple = {FW_RIPPLE_FREQUENCY_HZ} Hz · R_L = {(FW_LOAD_RESISTOR_OHM / 1000).toFixed(1)} kΩ · C = {FW_FILTER_CAPACITOR_UF} μF
          </span>
        </div>
        <FullWaveRectifierSvg circuitState={circuitState} />
      </section>

      {/* Section 2: Interactive Simulation Controls + Dual-Trace Oscilloscope */}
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
          modeLabel={`${topology === 'bridge' ? 'Bridge' : 'Centre-Tap'}${filterOn ? ' + 100 μF Filter' : ' Unfiltered'}`}
          testId="fw-scope-svg"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Panel: Topology, AC Power Switch, Filter Capacitor Switch & Input Voltage */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* Row 1: Topology + AC Power Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  1. Rectifier Circuit Topology
                </span>
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTopology('centre-tapped');
                      setStatusMessage(null);
                    }}
                    data-testid="fw-topology-ct"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      topology === 'centre-tapped'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Centre-Tapped (2D)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTopology('bridge');
                      setStatusMessage(null);
                    }}
                    data-testid="fw-topology-bridge"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      topology === 'bridge'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Bridge (4D)
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  2. AC Mains Switch (S1)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPowerOn((prev) => !prev);
                    setStatusMessage(null);
                  }}
                  data-testid="fw-power-toggle"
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
            </div>

            {/* Row 2: Capacitor Filter Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                3. Shunt Capacitor Filter (<span className="normal-case">100 μF</span>)
              </span>
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setFilterOn(false);
                    setStatusMessage(null);
                  }}
                  data-testid="fw-filter-off"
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
                  data-testid="fw-filter-on"
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    filterOn
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Filter ON (100 μF)
                </button>
              </div>
            </div>

            {/* Row 3: Selectable AC Input Voltage */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="fw-voltage-slider"
                  className="text-xs font-semibold text-slate-200"
                >
                  4. AC Input Voltage V_in ({FW_MIN_INPUT_VRMS.toFixed(0)}–{FW_MAX_INPUT_VRMS.toFixed(0)} V RMS)
                </label>
                <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                  V_in = {inputVrms.toFixed(1)} V RMS (Drop = {circuitState.diodeDropTotalV.toFixed(1)} V)
                </span>
              </div>
              <input
                id="fw-voltage-slider"
                data-testid="fw-voltage-slider"
                type="range"
                min={FW_MIN_INPUT_VRMS * 10}
                max={FW_MAX_INPUT_VRMS * 10}
                step={5}
                value={Math.round(inputVrms * 10)}
                onChange={(e) => {
                  setInputVrms(Number(e.target.value) / 10);
                  setStatusMessage(null);
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                <span>{FW_MIN_INPUT_VRMS.toFixed(1)} V RMS</span>
                <span className="hidden sm:inline">Take ≥ 3 distinct AC input voltages</span>
                <span>{FW_MAX_INPUT_VRMS.toFixed(1)} V RMS</span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {FW_INPUT_PRESETS.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    data-testid={`fw-preset-${idx}`}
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
                  {topology === 'bridge' ? 'Bridge 4D' : 'Centre-Tap 2D'} · {filterOn ? 'C ON' : 'C OFF'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">DC Output (V_dc)</div>
                  <div
                    data-testid="fw-readout-vdc"
                    className="text-lg font-mono font-bold text-emerald-300 mt-1 tabular-nums"
                  >
                    {powerOn ? `${circuitState.vDc.toFixed(3)} V` : '0.000 V'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">AC Ripple V_r(rms)</div>
                  <div
                    data-testid="fw-readout-vripple"
                    className="text-lg font-mono font-bold text-sky-300 mt-1 tabular-nums"
                  >
                    {powerOn ? `${circuitState.vRippleRms.toFixed(3)} V` : '0.000 V'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">Ripple Factor (γ)</div>
                  <div
                    data-testid="fw-readout-gamma"
                    className="text-lg font-mono font-bold text-amber-300 mt-1 tabular-nums"
                  >
                    {powerOn ? circuitState.rippleFactor.toFixed(3) : '—'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">Efficiency (η)</div>
                  <div
                    data-testid="fw-readout-eff"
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
                data-testid="fw-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  validation.allowed
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-800/90'
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {FULL_WAVE_TEXTS.addReadingButton} ({topology === 'bridge' ? 'Bridge' : 'CT'} · {filterOn ? 'C ON' : 'C OFF'})
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="fw-disabled-reason"
                    className="text-xs text-amber-300/95 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <div
                  role={statusMessage.type === 'info' ? 'status' : 'alert'}
                  data-testid="fw-status-message"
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
              {FULL_WAVE_TEXTS.tableHeading}
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Best matching group: {summary.distinctBestGroupCount}/{FW_MIN_DISTINCT_READINGS} distinct AC input voltages needed to unlock Result &amp; Half-Wave comparison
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
                  <th className="py-2.5 px-2.5">#</th>
                  <th className="py-2.5 px-2.5">Topology</th>
                  <th className="py-2.5 px-2.5">Filter C</th>
                  <th className="py-2.5 px-2.5">V_in (V)</th>
                  <th className="py-2.5 px-2.5">V_dc (V)</th>
                  <th className="py-2.5 px-2.5">V_r(rms)</th>
                  <th className="py-2.5 px-2.5">Ripple γ</th>
                  <th className="py-2.5 px-2.5">Eff η</th>
                  <th className="py-2.5 px-2 text-right">Del</th>
                </tr>
              </thead>
              <tbody data-testid="fw-readings-tbody">
                {sortedReadings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-3 text-center text-slate-500">
                      No readings yet. Switch AC Power ON, select Centre-Tapped or Bridge, and record distinct AC voltages.
                    </td>
                  </tr>
                ) : (
                  sortedReadings.map((r, idx) => (
                    <tr
                      key={r.id}
                      className="border-b border-slate-800/60 text-slate-200 hover:bg-slate-800/35"
                    >
                      <td className="py-2 px-2.5 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            r.topology === 'centre-tapped'
                              ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {r.topology === 'centre-tapped' ? 'Centre-Tap' : 'Bridge'}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-slate-300">
                        {r.filterOn ? 'ON (100 μF)' : 'OFF'}
                      </td>
                      <td className="py-2 px-2.5 text-amber-300">{r.inputVrms.toFixed(1)}</td>
                      <td className="py-2 px-2.5 text-emerald-300 font-semibold">{r.vDc.toFixed(3)}</td>
                      <td className="py-2 px-2.5 text-sky-300">{r.vRippleRms.toFixed(3)}</td>
                      <td className="py-2 px-2.5 text-slate-200">{r.rippleFactor.toFixed(3)}</td>
                      <td className="py-2 px-2.5 text-cyan-300">{r.efficiencyPercent.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete full-wave reading ${idx + 1}`}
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
      <FullWaveGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={FULL_WAVE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result, Percentage Error & Half-Wave Comparison — strictly locked before 3 distinct voltages */}
      <ResultSection
        readingsCount={summary.distinctBestGroupCount}
        minReadings={FW_MIN_DISTINCT_READINGS}
        locked={!resultUnlocked}
        requirementLabel="distinct AC input voltages in the same topology and filter mode"
        items={[
          {
            label: 'Mean Ripple Factor (γ)',
            value:
              resultUnlocked && summary.meanRippleFactor !== null
                ? summary.meanRippleFactor.toFixed(3)
                : '—',
            subValue:
              resultUnlocked && summary.rippleErrorPercent !== null && summary.unlockedGroup
                ? `Ref γ_ref = ${(summary.unlockedGroup.filterOn ? IDEAL_FW_RIPPLE_FILTERED : IDEAL_FW_RIPPLE_UNFILTERED).toFixed(3)} · |γ − γ_ref|/γ_ref = ${summary.rippleErrorPercent.toFixed(2)}%`
                : undefined,
            tone: 'amber',
            testId: 'fw-result-ripple',
          },
          {
            label: 'Mean Rectification Efficiency (η)',
            value:
              resultUnlocked && summary.meanEfficiencyPercent !== null
                ? `${summary.meanEfficiencyPercent.toFixed(1)}%`
                : '—',
            subValue:
              resultUnlocked && summary.efficiencyErrorPercent !== null
                ? `Ref η_ref = ${IDEAL_FW_EFFICIENCY_PERCENT.toFixed(1)}% · |η − η_ref|/η_ref = ${summary.efficiencyErrorPercent.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'fw-result-efficiency',
          },
          {
            label: 'V_dc vs V_in Slope & Readings',
            value:
              resultUnlocked && summary.slopeVdcPerVrms !== null
                ? `${summary.slopeVdcPerVrms.toFixed(3)} V/V`
                : `${summary.distinctBestGroupCount}/${FW_MIN_DISTINCT_READINGS} distinct`,
            subValue:
              resultUnlocked && summary.unlockedGroup
                ? `${getTopologyLabel(summary.unlockedGroup.topology)} · R² = ${(summary.rSquared ?? 1).toFixed(4)}`
                : undefined,
            tone: 'slate',
            testId: 'fw-result-slope',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.unlockedGroup &&
          summary.meanRippleFactor !== null &&
          summary.meanEfficiencyPercent !== null &&
          summary.halfWaveComparison ? (
            <div className="space-y-3" data-testid="fw-hw-comparison">
              <p>
                <strong>Result Summary ({getTopologyLabel(summary.unlockedGroup.topology)}, Filter {summary.unlockedGroup.filterOn ? 'ON' : 'OFF'}):</strong> Across {summary.distinctBestGroupCount} distinct AC input voltages, V_dc increased linearly with slope <strong>{(summary.slopeVdcPerVrms ?? 0).toFixed(3)} V/V</strong>, giving mean ripple factor <strong>γ = {summary.meanRippleFactor.toFixed(3)}</strong> (percentage error |γ − γ_ref| / γ_ref × 100% = {(summary.rippleErrorPercent ?? 0).toFixed(2)}%) and mean rectification efficiency <strong>η = {summary.meanEfficiencyPercent.toFixed(1)}%</strong>.
              </p>
              <div className="rounded-lg border border-slate-700/80 bg-slate-950/75 p-3">
                <div
                  className="text-xs font-mono font-semibold text-sky-300 mb-1"
                  data-testid="fw-hw-comparison-heading"
                >
                  {summary.halfWaveComparison.source === 'measured'
                    ? `Full-Wave vs Measured Half-Wave Rectifier (${summary.halfWaveComparison.hwReadingsCount} Saved Half-Wave Readings)`
                    : 'Full-Wave (Measured) vs Ideal Theoretical Half-Wave Reference'}
                </div>
                {summary.halfWaveComparison.source === 'ideal-theoretical' && (
                  <p className="text-[11px] text-slate-400 mb-2">
                    No matching saved Half-Wave readings found for Filter {summary.unlockedGroup.filterOn ? 'ON' : 'OFF'}; comparing against the Ideal Theoretical Half-Wave Reference. Complete the Half-Wave Rectifier lab in the same filter mode to compare against your own measurements.
                  </p>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1.5 pr-3">Parameter</th>
                        <th className="py-1.5 pr-3 text-emerald-300">Full-Wave (Measured)</th>
                        <th className="py-1.5 pr-3 text-amber-300">
                          {summary.halfWaveComparison.source === 'measured'
                            ? 'Half-Wave (Your Measured)'
                            : 'Ideal Theoretical Half-Wave Reference'}
                        </th>
                        <th className="py-1.5">Advantage</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-200">
                      <tr className="border-b border-slate-800/60">
                        <td className="py-1.5 pr-3 text-slate-400">Ripple Factor γ</td>
                        <td className="py-1.5 pr-3 font-semibold">{summary.meanRippleFactor.toFixed(3)}</td>
                        <td className="py-1.5 pr-3">{summary.halfWaveComparison.hwRefRipple.toFixed(3)}</td>
                        <td className="py-1.5 text-emerald-300">{summary.halfWaveComparison.rippleReductionVsHwPercent.toFixed(1)}% lower ripple</td>
                      </tr>
                      <tr className="border-b border-slate-800/60">
                        <td className="py-1.5 pr-3 text-slate-400">Efficiency η</td>
                        <td className="py-1.5 pr-3 font-semibold">{summary.meanEfficiencyPercent.toFixed(1)}%</td>
                        <td className="py-1.5 pr-3">{summary.halfWaveComparison.hwRefEfficiencyPercent.toFixed(1)}%</td>
                        <td className="py-1.5 text-emerald-300">{summary.halfWaveComparison.efficiencyGainVsHwFactor.toFixed(2)}× efficiency</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 pr-3 text-slate-400">Ripple Frequency</td>
                        <td className="py-1.5 pr-3 font-semibold">100 Hz (2f)</td>
                        <td className="py-1.5 pr-3">50 Hz (f)</td>
                        <td className="py-1.5 text-sky-300">2× easier to filter</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={FULL_WAVE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={FULL_WAVE_TEXTS.vivaHeading}
        questions={FULL_WAVE_VIVA}
      />
    </ExperimentShell>
  );
};
