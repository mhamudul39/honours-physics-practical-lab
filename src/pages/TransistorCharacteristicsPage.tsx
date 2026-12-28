import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Gauge,
  Layers,
  Plus,
  Power,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { TRANSISTOR_CE_REPORT, TRANSISTOR_CE_TEXTS, TRANSISTOR_CE_VIVA } from '../data/content/transistor-ce';
import {
  ACTIVE_REGION_MIN_VCE_V,
  DEFAULT_INPUT_VBE_V,
  DEFAULT_INPUT_VCE_V,
  DEFAULT_OUTPUT_IB_UA,
  DEFAULT_OUTPUT_VCE_V,
  INPUT_VBE_PRESETS_V,
  INPUT_VCE_PRESETS_V,
  MAX_SLIDER_IB_UA,
  MAX_SLIDER_VCE_V,
  MAX_VBE_V,
  MIN_CONDUCTING_INPUT_POINTS,
  MIN_DISTINCT_IB_VALUES,
  MIN_DISTINCT_OUTPUT_VCE_VALUES,
  MIN_IB_UA,
  MIN_INPUT_READINGS,
  MIN_VBE_V,
  MIN_VCE_V,
  OUTPUT_IB_PRESETS_UA,
  OUTPUT_VCE_PRESETS_V,
  SAFE_MAX_IC_MA,
  SAFE_MAX_POWER_MW,
  SAFE_MAX_VCE_V,
  STANDARD_BETA_DC,
  TRANSISTOR_MODEL_NAME,
  TransistorMode,
  TransistorReading,
  clamp,
  computeTransistorSummary,
  createTransistorReading,
  evaluateTransistorCircuit,
  isTransistorResultUnlocked,
  sampleOutputCurve,
  validateTransistorReading,
} from '../utils/transistorCe';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { TransistorCeSvg } from '../components/TransistorCeSvg';
import { TransistorCeGraphSection } from '../components/TransistorCeGraphSection';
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

interface TransistorCharacteristicsPageProps {
  onBackHome: () => void;
}

const SLUG = 'transistor-characteristics';

const REPORT_FAMILY_COLORS = [
  '#0284c7',
  '#059669',
  '#d97706',
  '#db2777',
  '#7c3aed',
  '#ea580c',
];

export const TransistorCharacteristicsPage: React.FC<
  TransistorCharacteristicsPageProps
> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        mode: 'output' as TransistorMode,
        outputIbUa: DEFAULT_OUTPUT_IB_UA,
        outputVceV: DEFAULT_OUTPUT_VCE_V,
        inputVceV: DEFAULT_INPUT_VCE_V,
        inputVbeV: DEFAULT_INPUT_VBE_V,
      }),
    []
  );

  // Circuit ALWAYS starts safely with DC power OFF!
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [mode, setMode] = useState<TransistorMode>(
    initialSettings.mode === 'input' ? 'input' : 'output'
  );
  const [outputIbUa, setOutputIbUa] = useState<number>(
    clamp(initialSettings.outputIbUa, MIN_IB_UA, MAX_SLIDER_IB_UA)
  );
  const [outputVceV, setOutputVceV] = useState<number>(
    clamp(initialSettings.outputVceV, MIN_VCE_V, MAX_SLIDER_VCE_V)
  );
  const [inputVceV, setInputVceV] = useState<number>(
    clamp(initialSettings.inputVceV, MIN_VCE_V, SAFE_MAX_VCE_V)
  );
  const [inputVbeV, setInputVbeV] = useState<number>(
    clamp(initialSettings.inputVbeV, MIN_VBE_V, MAX_VBE_V)
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<TransistorReading>(SLUG);
  const nextIdRef = useRef<number>(
    getNextReadingSeq(readings.map((r) => ({ index: r.id })))
  );

  const persistedSettings = useMemo(
    () => ({
      mode,
      outputIbUa,
      outputVceV,
      inputVceV,
      inputVbeV,
    }),
    [mode, outputIbUa, outputVceV, inputVceV, inputVbeV]
  );
  usePersistExperimentSettings(SLUG, persistedSettings);

  const circuitState = useMemo(
    () =>
      evaluateTransistorCircuit({
        mode,
        powerOn,
        outputIbUa,
        outputVceV,
        inputVceV,
        inputVbeV,
      }),
    [mode, powerOn, outputIbUa, outputVceV, inputVceV, inputVbeV]
  );

  const validation = useMemo(
    () => validateTransistorReading(circuitState, readings),
    [circuitState, readings]
  );

  const summary = useMemo(
    () => computeTransistorSummary(readings),
    [readings]
  );

  const unlocked = useMemo(
    () => isTransistorResultUnlocked(readings),
    [readings]
  );

  const handleAddReading = () => {
    if (!validation.allowed) {
      setStatusMessage({
        type: 'warning',
        text: validation.reason ?? 'Cannot record this setting.',
      });
      return;
    }

    const reading = createTransistorReading(nextIdRef.current++, circuitState);
    setReadings((prev) => [...prev, reading]);
    setStatusMessage({
      type: 'info',
      text:
        reading.mode === 'output'
          ? `Recorded Output reading: I_B = ${reading.ibUa.toFixed(0)} μA, V_CE = ${reading.vceV.toFixed(1)} V, I_C = ${reading.icMa.toFixed(2)} mA.`
          : `Recorded Input reading: V_CE = ${reading.vceV.toFixed(1)} V, V_BE = ${reading.vbeV.toFixed(2)} V, I_B = ${reading.ibUa.toFixed(1)} μA.`,
    });
  };

  const handleDeleteReading = (id: number) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextIdRef.current = 1;
    setStatusMessage(null);
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setMode('output');
    setOutputIbUa(DEFAULT_OUTPUT_IB_UA);
    setOutputVceV(DEFAULT_OUTPUT_VCE_V);
    setInputVceV(DEFAULT_INPUT_VCE_V);
    setInputVbeV(DEFAULT_INPUT_VBE_V);
    setStatusMessage({
      type: 'info',
      text: 'Bench reset safely: DC Power Key S1 is OFF and supply controls returned to safe defaults.',
    });
  };

  // ==================== STEP-BY-STEP CALCULATION ====================
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.unlocked || summary.meanBetaDc === null) {
      return [
        {
          title: 'Step 1 — Output Family Curves (≥ 3 Distinct Active I_B + V_CE Sweep)',
          expression: `Active I_B curves: ${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES} · Output V_CE sweep: ${summary.distinctOutputVceCount}/${MIN_DISTINCT_OUTPUT_VCE_VALUES} distinct V_CE (${summary.hasOutputVceSweep ? 'sweep complete ✓' : 'include ≥ 1.5 V active V_CE span along one I_B curve'}).`,
          result: `I_B ${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES} · V_CE ${summary.distinctOutputVceCount}/${MIN_DISTINCT_OUTPUT_VCE_VALUES}`,
        },
        {
          title: 'Step 2 — Input Characteristics (I_B vs V_BE) to Unlock β, r_o & r_i',
          expression: `Switch to Input Characteristics mode and record at least ${MIN_INPUT_READINGS} distinct V_BE points (including ≥ ${MIN_CONDUCTING_INPUT_POINTS} conducting points with I_B ≥ 5 μA). Current: ${summary.distinctInputVbeCount}/${MIN_INPUT_READINGS} V_BE · ${summary.conductingInputCount}/${MIN_CONDUCTING_INPUT_POINTS} conducting.`,
          result: summary.hasInputCharacteristics ? 'Input complete ✓' : `In ${summary.distinctInputVbeCount}/${MIN_INPUT_READINGS}`,
        },
      ];
    }

    const activeOutput = readings.filter(
      (r) => r.mode === 'output' && r.ibUa >= 5 && r.vceV >= ACTIVE_REGION_MIN_VCE_V
    );
    const sample = activeOutput[0];
    const sampleIbMa = sample.ibUa / 1000;
    const sampleBeta = sample.icMa / sampleIbMa;

    const steps: CalculationStep[] = [
      {
        title: 'Step 1 — Sample DC Current Gain β_dc from an Active-Region Reading',
        expression: `At I_B = ${sample.ibUa.toFixed(0)} μA (${sampleIbMa.toFixed(3)} mA), V_CE = ${sample.vceV.toFixed(1)} V, I_C = ${sample.icMa.toFixed(2)} mA → β_dc = I_C / I_B = ${sample.icMa.toFixed(2)} / ${sampleIbMa.toFixed(3)}`,
        result: `β_dc = ${sampleBeta.toFixed(1)}`,
      },
      {
        title: `Step 2 — Mean DC Current Gain β_dc Across ${activeOutput.length} Active Readings (${summary.distinctActiveIbCount} I_B Curves)`,
        expression: `β_dc(mean) = (1 / N) · Σ(I_C / I_B) averaged across I_B = ${summary.distinctActiveIbValues.map((v) => `${v} μA`).join(', ')} in the active region (V_CE ≥ 1.0 V)`,
        result: `β_dc = ${summary.meanBetaDc.toFixed(1)}`,
      },
      {
        title: 'Step 3 — AC Current Gain β_ac from Transfer Slope ΔI_C / ΔI_B',
        expression: `Linear least-squares slope of collector current I_C (mA) versus base current I_B (mA) across ${summary.distinctActiveIbCount} distinct I_B levels`,
        result:
          summary.acBetaFromSlope !== null
            ? `β_ac = ${summary.acBetaFromSlope.toFixed(1)}`
            : '—',
      },
      {
        title: 'Step 4 — Percentage Error Relative to Nominal Transistor Gain β_0',
        expression: `(|${summary.meanBetaDc.toFixed(1)} − ${STANDARD_BETA_DC}| / ${STANDARD_BETA_DC}) × 100% (includes Early effect 1 + V_CE / V_A)`,
        result:
          summary.percentErrorBeta !== null
            ? `${summary.percentErrorBeta.toFixed(2)}%`
            : '—',
      },
    ];

    if (summary.outputResistanceKOhm !== null) {
      steps.push({
        title: 'Step 5 — Output Dynamic Resistance r_o in Active Region',
        expression:
          'r_o = ΔV_CE / ΔI_C extracted from the gentle upward Early-effect slope along multi-voltage constant-I_B output curves',
        result: `r_o = ${summary.outputResistanceKOhm.toFixed(1)} kΩ`,
      });
    }

    if (summary.inputDynamicResistanceOhm !== null) {
      steps.push({
        title: `Step ${steps.length + 1} — Input Dynamic Resistance r_i from Input Characteristics`,
        expression: `r_i = ΔV_BE / ΔI_B calculated from ${summary.inputCount} recorded input characteristic points (knee V_BE ≈ ${summary.inputKneeV?.toFixed(2) ?? '0.65'} V)`,
        result: `r_i = ${summary.inputDynamicResistanceOhm} Ω`,
      });
    }

    return steps;
  }, [readings, summary]);

  const calculationSummary: string[] = useMemo(() => {
    if (!summary.unlocked || summary.meanBetaDc === null) {
      return [];
    }
    return [
      `Mean DC Current Gain: β_dc = ${summary.meanBetaDc.toFixed(1)} across ${summary.distinctActiveIbCount} distinct I_B curves (Deviation vs β_0 = ${STANDARD_BETA_DC}: ${(summary.percentErrorBeta ?? 0).toFixed(2)}%)`,
      summary.acBetaFromSlope !== null
        ? `AC Transfer Current Gain: β_ac = ΔI_C / ΔI_B = ${summary.acBetaFromSlope.toFixed(1)}`
        : '',
      summary.outputResistanceKOhm !== null
        ? `Output Dynamic Resistance: r_o = ${summary.outputResistanceKOhm.toFixed(1)} kΩ`
        : '',
      summary.inputDynamicResistanceOhm !== null
        ? `Input Dynamic Resistance: r_i = ${summary.inputDynamicResistanceOhm} Ω`
        : '',
    ].filter(Boolean);
  }, [summary]);

  // ==================== PDF REPORT DATA ====================
  const reportColumns = [
    '#',
    'Mode',
    'V_BE (V)',
    'I_B (μA)',
    'V_CE (V)',
    'I_C (mA)',
    'β = I_C/I_B',
  ];

  const reportRows: (string | number)[][] = useMemo(
    () =>
      readings.map((r, i) => [
        i + 1,
        r.mode === 'output' ? 'Output' : 'Input',
        r.vbeV.toFixed(2),
        r.ibUa.toFixed(1),
        r.vceV.toFixed(1),
        r.icMa.toFixed(2),
        r.betaDc !== null ? r.betaDc.toFixed(1) : '—',
      ]),
    [readings]
  );

  const printAxes = useMemo(() => {
    const out = readings.filter((r) => r.mode === 'output');
    const maxX = Math.max(10, ...out.map((r) => r.vceV));
    const maxY = Math.max(8, ...out.map((r) => r.icMa * 1.15));
    return {
      xAxis: buildAlignedAxis(0, maxX, 6, { clampMinZero: true }),
      yAxis: buildAlignedAxis(0, maxY, 5, { clampMinZero: true }),
    };
  }, [readings]);

  const reportGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const out = readings.filter((r) => r.mode === 'output');
    const byIb = new Map<number, TransistorReading[]>();
    for (const r of out) {
      const key = Math.round(r.ibUa);
      const list = byIb.get(key) ?? [];
      list.push(r);
      byIb.set(key, list);
    }
    const series: PrintGraphSeries[] = [];
    const sortedKeys = Array.from(byIb.keys()).sort((a, b) => a - b);
    sortedKeys.forEach((ibKey, idx) => {
      const pts = [...byIb.get(ibKey)!].sort((a, b) => a.vceV - b.vceV);
      const color = REPORT_FAMILY_COLORS[idx % REPORT_FAMILY_COLORS.length];
      series.push({
        name: `I_B = ${ibKey} μA`,
        kind: 'scatter',
        color,
        points: pts.map((r) => ({ x: r.vceV, y: r.icMa })),
      });
      if (summary.unlocked) {
        series.push({
          name: `Curve I_B = ${ibKey} μA`,
          kind: 'line',
          color,
          points: sampleOutputCurve(
            ibKey,
            Math.min(printAxes.xAxis.max, SAFE_MAX_VCE_V)
          ).filter((p) => p.y <= printAxes.yAxis.max),
        });
      }
    });
    return series;
  }, [readings, summary.unlocked, printAxes]);

  const reportResultItems = [
    {
      label: 'Mean DC Current Gain (β_dc = I_C / I_B)',
      value:
        summary.unlocked && summary.meanBetaDc !== null
          ? `${summary.meanBetaDc.toFixed(1)}`
          : `Locked (I_B ${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES} · V_CE ${summary.distinctOutputVceCount}/${MIN_DISTINCT_OUTPUT_VCE_VALUES} · In ${summary.distinctInputVbeCount}/${MIN_INPUT_READINGS})`,
    },
    {
      label: 'AC Current Gain (β_ac = ΔI_C / ΔI_B)',
      value:
        summary.unlocked && summary.acBetaFromSlope !== null
          ? `${summary.acBetaFromSlope.toFixed(1)}`
          : '—',
    },
    {
      label: 'Deviation vs Nominal β_0 = 100 (|β_dc − β_0| / β_0)',
      value:
        summary.unlocked && summary.percentErrorBeta !== null
          ? `${summary.percentErrorBeta.toFixed(2)}%`
          : '—',
    },
    {
      label: 'Gating Progress (I_B / V_CE / Input)',
      value: `I_B ${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES} · V_CE ${summary.distinctOutputVceCount}/${MIN_DISTINCT_OUTPUT_VCE_VALUES} · In ${summary.distinctInputVbeCount}/${MIN_INPUT_READINGS}`,
    },
  ];

  const isDuplicateBlocked =
    powerOn && !circuitState.overLimit && !validation.allowed;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={TRANSISTOR_CE_TEXTS.title}
      subtitle={TRANSISTOR_CE_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="β_dc = I_C / I_B  |  β_ac = ΔI_C / ΔI_B  |  r_i = ΔV_BE / ΔI_B  |  r_o = ΔV_CE / ΔI_C"
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 leading-relaxed"
          data-testid="ce-objective"
        >
          <span className="font-semibold text-amber-300">Objective: </span>
          {TRANSISTOR_CE_TEXTS.objective}
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span
              className={
                !powerOn
                  ? 'text-rose-300 font-semibold'
                  : circuitState.overLimit
                  ? 'text-rose-400 font-semibold'
                  : 'text-emerald-300 font-semibold'
              }
            >
              {!powerOn
                ? 'POWER OFF'
                : circuitState.overLimit
                ? 'OVER LIMIT!'
                : `I_C ${circuitState.icMa.toFixed(2)}mA`}
            </span>
            <span className="text-sky-300">
              I_B {circuitState.ibUa.toFixed(0)}μA
            </span>
            <span className="text-amber-300">
              V_CE {circuitState.vceV.toFixed(1)}V
            </span>
            <span className="text-slate-400" data-testid="ce-mobile-progress">
              I_B {summary.distinctActiveIbCount}/{MIN_DISTINCT_IB_VALUES} · V_CE {summary.distinctOutputVceCount}/{MIN_DISTINCT_OUTPUT_VCE_VALUES} · In {summary.distinctInputVbeCount}/{MIN_INPUT_READINGS}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPowerOn((p) => !p);
                setStatusMessage(null);
              }}
              data-testid="ce-mobile-power"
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
              data-testid="ce-mobile-add-reading"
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
                  : circuitState.overLimit
                  ? 'Rating Exceeded'
                  : !validation.allowed
                  ? 'Already Recorded'
                  : TRANSISTOR_CE_TEXTS.addReadingButton}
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
          title={TRANSISTOR_CE_TEXTS.title}
          subtitle={TRANSISTOR_CE_TEXTS.subtitle}
          tableHeading={TRANSISTOR_CE_TEXTS.tableHeading}
          content={TRANSISTOR_CE_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Common-Emitter NPN Output Characteristics: I_C (mA) vs V_CE (V)',
            xLabel: 'Collector-Emitter Voltage V_CE (V)',
            yLabel: 'Collector Current I_C (mA)',
            xDomain: [printAxes.xAxis.min, printAxes.xAxis.max],
            yDomain: [printAxes.yAxis.min, printAxes.yAxis.max],
            emptyNote:
              'Switch DC Power ON and record output characteristics across at least 3 distinct base currents I_B to plot the output family curves and determine β.',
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
            {TRANSISTOR_CE_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            {TRANSISTOR_MODEL_NAME} · Safe Limits: V_CE ≤ {SAFE_MAX_VCE_V} V, I_C ≤ {SAFE_MAX_IC_MA} mA
          </span>
        </div>
        <TransistorCeSvg circuitState={circuitState} />
      </section>

      {/* Section 2: Interactive Simulation Workbench */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" aria-hidden="true" />
            Interactive CE Transistor Workbench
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

        {/* Safety Rating Overload Banner */}
        {circuitState.overLimit && (
          <div
            role="alert"
            data-testid="ce-safety-alert"
            className="rounded-xl border border-rose-500/60 bg-rose-950/50 px-4 py-3 flex items-start gap-3 text-sm text-rose-200"
          >
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-rose-100">
                Maximum Transistor Rating Exceeded!
              </p>
              <p className="text-xs text-rose-200/90 mt-0.5">
                Never exceed V_CE(max) = {SAFE_MAX_VCE_V} V, I_C(max) = {SAFE_MAX_IC_MA} mA, or P_C(max) = {SAFE_MAX_POWER_MW} mW. Lower V_CE or I_B immediately before recording readings.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Panel: Mode, Power Switch S1 & Bias Controls */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* Row 1: Characteristic Mode + DC Power Key S1 */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  1. Characteristic Mode
                </span>
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('output');
                      setStatusMessage(null);
                    }}
                    data-testid="ce-mode-output"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      mode === 'output'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Output (I_C vs V_CE)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('input');
                      setStatusMessage(null);
                    }}
                    data-testid="ce-mode-input"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      mode === 'input'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Input (I_B vs V_BE)
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  2. Dual DC Power Switch (S1)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPowerOn((prev) => !prev);
                    setStatusMessage(null);
                  }}
                  data-testid="ce-power-toggle"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    powerOn
                      ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-rose-500/15 border-rose-500/45 text-rose-200 hover:bg-rose-500/25'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" aria-hidden="true" />
                  DC Power: {powerOn ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {mode === 'output' ? (
              <>
                {/* 3. Base Current I_B Selector */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="ce-ib-slider"
                      className="text-xs font-semibold text-slate-200"
                    >
                      3. Base Current I_B (Select ≥ 3 Distinct Values for Family Curves)
                    </label>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-300 tabular-nums">
                      I_B = {outputIbUa.toFixed(0)} μA
                    </span>
                  </div>
                  <input
                    id="ce-ib-slider"
                    type="range"
                    min={MIN_IB_UA}
                    max={MAX_SLIDER_IB_UA}
                    step={10}
                    value={outputIbUa}
                    onChange={(e) => {
                      setOutputIbUa(parseFloat(e.target.value));
                      setStatusMessage(null);
                    }}
                    data-testid="ce-ib-slider"
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {OUTPUT_IB_PRESETS_UA.map((preset) => {
                      const active = Math.abs(outputIbUa - preset) < 0.5;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setOutputIbUa(preset);
                            setStatusMessage(null);
                          }}
                          data-testid={`ce-ib-preset-${preset}`}
                          className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-500/20 border-sky-500/50 text-sky-200 font-semibold'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {preset} μA
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Collector-Emitter Voltage V_CE Selector */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="ce-vce-slider"
                      className="text-xs font-semibold text-slate-200"
                    >
                      4. Collector-Emitter Voltage V_CE (Safe Max {SAFE_MAX_VCE_V} V)
                    </label>
                    <span
                      className={`text-xs font-mono px-2 py-0.5 rounded border tabular-nums ${
                        outputVceV > SAFE_MAX_VCE_V
                          ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      }`}
                    >
                      V_CE = {outputVceV.toFixed(1)} V
                    </span>
                  </div>
                  <input
                    id="ce-vce-slider"
                    type="range"
                    min={MIN_VCE_V}
                    max={MAX_SLIDER_VCE_V}
                    step={0.2}
                    value={outputVceV}
                    onChange={(e) => {
                      setOutputVceV(parseFloat(e.target.value));
                      setStatusMessage(null);
                    }}
                    data-testid="ce-vce-slider"
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {OUTPUT_VCE_PRESETS_V.map((preset) => {
                      const active = Math.abs(outputVceV - preset) < 0.05;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setOutputVceV(preset);
                            setStatusMessage(null);
                          }}
                          data-testid={`ce-vce-preset-${String(preset).replace('.', '_')}`}
                          className={`px-2 py-1 rounded text-xs font-mono border transition-colors cursor-pointer ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-semibold'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {preset.toFixed(1)} V
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Input Mode: 3. Fixed V_CE Selector */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="block text-xs font-semibold text-slate-200">
                    3. Constant Collector-Emitter Voltage V_CE (for Input Curve)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {INPUT_VCE_PRESETS_V.map((preset) => {
                      const active = Math.abs(inputVceV - preset) < 0.05;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setInputVceV(preset);
                            setStatusMessage(null);
                          }}
                          data-testid={`ce-in-vce-${preset}`}
                          className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors cursor-pointer ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-semibold'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          V_CE = {preset.toFixed(1)} V
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Input Mode: 4. Base-Emitter Voltage V_BE Slider & Presets */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="ce-vbe-slider"
                      className="text-xs font-semibold text-slate-200"
                    >
                      4. Base-Emitter Voltage V_BE (0.00–0.80 V)
                    </label>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-300 tabular-nums">
                      V_BE = {inputVbeV.toFixed(2)} V
                    </span>
                  </div>
                  <input
                    id="ce-vbe-slider"
                    type="range"
                    min={MIN_VBE_V}
                    max={MAX_VBE_V}
                    step={0.01}
                    value={inputVbeV}
                    onChange={(e) => {
                      setInputVbeV(parseFloat(e.target.value));
                      setStatusMessage(null);
                    }}
                    data-testid="ce-vbe-slider"
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {INPUT_VBE_PRESETS_V.map((preset) => {
                      const active = Math.abs(inputVbeV - preset) < 0.005;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setInputVbeV(preset);
                            setStatusMessage(null);
                          }}
                          data-testid={`ce-vbe-preset-${String(preset).replace('.', '_')}`}
                          className={`px-2 py-1 rounded text-xs font-mono border transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-500/20 border-sky-500/50 text-sky-200 font-semibold'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {preset.toFixed(2)} V
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Panel: Live Meter Readouts & Add Reading Action */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                  Live Meter Readouts
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {!powerOn
                    ? 'OFF'
                    : circuitState.region.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5">
                  <span className="block text-[11px] font-mono text-slate-400">
                    Collector Current (I_C)
                  </span>
                  <span
                    className={`text-base font-mono font-semibold tabular-nums ${
                      circuitState.overIcLimit
                        ? 'text-rose-400'
                        : powerOn
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                    }`}
                    data-testid="ce-readout-ic"
                  >
                    {circuitState.icMa.toFixed(2)} mA
                  </span>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5">
                  <span className="block text-[11px] font-mono text-slate-400">
                    Base Current (I_B)
                  </span>
                  <span
                    className={`text-base font-mono font-semibold tabular-nums ${
                      powerOn ? 'text-sky-300' : 'text-slate-400'
                    }`}
                    data-testid="ce-readout-ib"
                  >
                    {circuitState.ibUa.toFixed(1)} μA
                  </span>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5">
                  <span className="block text-[11px] font-mono text-slate-400">
                    Collector Voltage (V_CE)
                  </span>
                  <span
                    className={`text-base font-mono font-semibold tabular-nums ${
                      circuitState.overVceLimit
                        ? 'text-rose-400'
                        : powerOn
                        ? 'text-amber-300'
                        : 'text-slate-400'
                    }`}
                    data-testid="ce-readout-vce"
                  >
                    {circuitState.vceV.toFixed(1)} V
                  </span>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-2.5">
                  <span className="block text-[11px] font-mono text-slate-400">
                    Base-Emitter (V_BE)
                  </span>
                  <span
                    className={`text-base font-mono font-semibold tabular-nums ${
                      powerOn ? 'text-slate-100' : 'text-slate-400'
                    }`}
                    data-testid="ce-readout-vbe"
                  >
                    {circuitState.vbeV.toFixed(2)} V
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800/80 bg-[#0d1424] px-3 py-2 text-xs text-slate-300 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  Power P_C = V_CE × I_C
                </span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    circuitState.overPowerLimit ? 'text-rose-400' : 'text-slate-200'
                  }`}
                >
                  {circuitState.powerMw.toFixed(1)} mW / {SAFE_MAX_POWER_MW} mW
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.allowed}
                data-testid="ce-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  validation.allowed
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TRANSISTOR_CE_TEXTS.addReadingButton} (
                  {mode === 'output' ? 'Output' : 'Input'})
                </span>
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="ce-disabled-reason"
                    className={`text-xs rounded-lg px-3 py-2 border ${
                      circuitState.overLimit
                        ? 'text-rose-200 bg-rose-500/15 border-rose-500/40'
                        : 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                    }`}
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <div
                  role={statusMessage.type === 'info' ? 'status' : 'alert'}
                  data-testid="ce-status-message"
                  className={`text-xs rounded-lg px-3 py-2 border ${
                    statusMessage.type === 'info'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  {statusMessage.text}
                </div>
              )}

              {isDuplicateBlocked && !statusMessage && (
                <p className="text-[11px] font-mono text-slate-400">
                  Tip: Select a new I_B (e.g. 20, 40, 60 μA) or step V_CE to extend the family curves.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-400" aria-hidden="true" />
            {TRANSISTOR_CE_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-400" data-testid="ce-table-progress">
              {readings.length} saved · I_B {summary.distinctActiveIbCount}/{MIN_DISTINCT_IB_VALUES} · V_CE {summary.distinctOutputVceCount}/{MIN_DISTINCT_OUTPUT_VCE_VALUES} · Input {summary.distinctInputVbeCount}/{MIN_INPUT_READINGS}
            </span>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">V_BE (V)</th>
                  <th className="py-2.5 px-3">I_B (μA)</th>
                  <th className="py-2.5 px-3">V_CE (V)</th>
                  <th className="py-2.5 px-3">I_C (mA)</th>
                  <th className="py-2.5 px-3">β = I_C / I_B</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody data-testid="ce-readings-tbody" className="divide-y divide-slate-800/80">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No readings recorded yet. Switch DC Power ON and record output readings across at least {MIN_DISTINCT_IB_VALUES} distinct base currents I_B (e.g., 20, 40, 60 μA), plus optional input readings (I_B vs V_BE).
                    </td>
                  </tr>
                ) : (
                  readings.map((r, index) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{index + 1}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            r.mode === 'output'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                          }`}
                        >
                          {r.mode === 'output' ? 'Output' : 'Input'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">{r.vbeV.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-sky-300">{r.ibUa.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-amber-300">{r.vceV.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-emerald-300 font-semibold">
                        {r.icMa.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.betaDc !== null ? r.betaDc.toFixed(1) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading ${index + 1}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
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
        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graphs (Output Family Curves + Input Characteristics) */}
      <TransistorCeGraphSection readings={readings} summary={summary} />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={TRANSISTOR_CE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result & Percentage Error */}
      <ResultSection
        readingsCount={
          summary.distinctActiveIbCount +
          (summary.hasOutputVceSweep ? 1 : 0) +
          (summary.hasInputCharacteristics ? 1 : 0)
        }
        minReadings={MIN_DISTINCT_IB_VALUES + 2}
        locked={!unlocked}
        lockReason={`Complete all 3 CE characteristic requirements: (1) ≥ ${MIN_DISTINCT_IB_VALUES} distinct active I_B curves (${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES}), (2) Output V_CE sweep across ≥ ${MIN_DISTINCT_OUTPUT_VCE_VALUES} voltages with ≥ 1.5 V active span (${summary.distinctOutputVceCount}/${MIN_DISTINCT_OUTPUT_VCE_VALUES}${summary.hasOutputVceSweep ? ' ✓' : ''}), and (3) ≥ ${MIN_INPUT_READINGS} Input V_BE points with ≥ ${MIN_CONDUCTING_INPUT_POINTS} conducting (${summary.distinctInputVbeCount}/${MIN_INPUT_READINGS} V_BE, ${summary.conductingInputCount}/${MIN_CONDUCTING_INPUT_POINTS} cond).`}
        requirementLabel="CE milestones (3 distinct active I_B curves + output V_CE sweep + input characteristics)"
        items={[
          {
            label: 'Mean DC Current Gain (β_dc = I_C / I_B)',
            value:
              unlocked && summary.meanBetaDc !== null
                ? summary.meanBetaDc.toFixed(1)
                : '—',
            subValue:
              unlocked && summary.percentErrorBeta !== null
                ? `Ref β_0 = ${STANDARD_BETA_DC} · |β_dc − β_0|/β_0 = ${summary.percentErrorBeta.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'ce-result-beta',
          },
          {
            label: 'AC Current Gain (β_ac = ΔI_C / ΔI_B)',
            value:
              unlocked && summary.acBetaFromSlope !== null
                ? summary.acBetaFromSlope.toFixed(1)
                : '—',
            subValue:
              unlocked && summary.outputResistanceKOhm !== null
                ? `Output resistance r_o = ${summary.outputResistanceKOhm.toFixed(1)} kΩ`
                : undefined,
            tone: 'amber',
            testId: 'ce-result-beta-ac',
          },
          {
            label: 'CE Progress & Input Resistance r_i',
            value:
              unlocked && summary.inputDynamicResistanceOhm !== null
                ? `r_i = ${summary.inputDynamicResistanceOhm} Ω`
                : `I_B ${summary.distinctActiveIbCount}/${MIN_DISTINCT_IB_VALUES} · V_CE ${summary.distinctOutputVceCount}/${MIN_DISTINCT_OUTPUT_VCE_VALUES} · In ${summary.distinctInputVbeCount}/${MIN_INPUT_READINGS}`,
            subValue: unlocked
              ? `I_B curves: ${summary.distinctActiveIbValues.map((v) => `${v} μA`).join(', ')}`
              : `Conducting input: ${summary.conductingInputCount}/${MIN_CONDUCTING_INPUT_POINTS}`,
            tone: 'slate',
            testId: 'ce-result-ri',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          unlocked && summary.meanBetaDc !== null ? (
            <p>
              <strong>Result Summary:</strong> Across {summary.distinctActiveIbCount} distinct base currents ({summary.distinctActiveIbValues.map((v) => `${v} μA`).join(', ')}) with an output V_CE sweep ({summary.distinctOutputVceCount} voltages) and input characteristics ({summary.distinctInputVbeCount} V_BE points), collector current I_C scaled linearly with I_B in the active region, giving mean DC current gain <strong>β_dc = {summary.meanBetaDc.toFixed(1)}</strong>, AC transfer gain <strong>β_ac = {summary.acBetaFromSlope?.toFixed(1) ?? '—'}</strong> (deviation |β_dc − β_0| / β_0 × 100% = {(summary.percentErrorBeta ?? 0).toFixed(2)}% vs nominal β_0 = {STANDARD_BETA_DC}), output resistance <strong>r_o = {summary.outputResistanceKOhm?.toFixed(1) ?? '—'} kΩ</strong>, and input dynamic resistance <strong>r_i = {summary.inputDynamicResistanceOhm ?? '—'} Ω</strong>.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={TRANSISTOR_CE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={TRANSISTOR_CE_TEXTS.vivaHeading}
        questions={TRANSISTOR_CE_VIVA}
      />
    </ExperimentShell>
  );
};
