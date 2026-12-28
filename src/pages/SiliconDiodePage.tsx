import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Gauge,
  Plus,
  Power,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import { SILICON_DIODE_REPORT, SILICON_DIODE_TEXTS, SILICON_DIODE_VIVA } from '../data/content/silicon-diode';
import {
  CONDUCTING_CURRENT_THRESHOLD_MA,
  DiodeBiasMode,
  DiodeReading,
  FORWARD_RHEOSTAT_PRESETS,
  FORWARD_SUPPLY_MAX_V,
  MAX_SAFE_FORWARD_CURRENT_MA,
  MIN_CONDUCTING_POINTS,
  MIN_FORWARD_READINGS,
  REVERSE_RHEOSTAT_PRESETS,
  REVERSE_SUPPLY_MAX_V,
  SERIES_PROTECTION_RESISTOR_OHM,
  STANDARD_SI_KNEE_V,
  clamp,
  computeDiodeSummary,
  createDiodeReading,
  evaluateDiodeCircuit,
  isDiodeResultUnlocked,
  validateDiodeReading,
} from '../utils/siliconDiode';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { SiliconDiodeCircuitSvg } from '../components/SiliconDiodeCircuitSvg';
import { SiliconDiodeGraphSection } from '../components/SiliconDiodeGraphSection';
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

interface SiliconDiodePageProps {
  onBackHome: () => void;
}

const SLUG = 'iv-si-diode';

export const SiliconDiodePage: React.FC<SiliconDiodePageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        biasMode: 'forward' as DiodeBiasMode,
        rheostatFraction: 0.25 / FORWARD_SUPPLY_MAX_V,
      }),
    []
  );

  const [biasMode, setBiasMode] = useState<DiodeBiasMode>(
    initialSettings.biasMode
  );
  // Circuit always starts with DC power OFF (including after reload)
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [rheostatFraction, setRheostatFraction] = useState<number>(
    clamp(initialSettings.rheostatFraction, 0, 1)
  );
  const [graphTab, setGraphTab] = useState<DiodeBiasMode>(
    initialSettings.biasMode
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<DiodeReading>(SLUG);
  const nextIdRef = useRef<number>(getNextReadingSeq(readings));

  const persistedSettings = useMemo(
    () => ({
      biasMode,
      rheostatFraction,
    }),
    [biasMode, rheostatFraction]
  );
  usePersistExperimentSettings(SLUG, persistedSettings);

  // Live physics state for the active bias & rheostat potential divider setting
  const circuitState = useMemo(
    () => evaluateDiodeCircuit(biasMode, powerOn, rheostatFraction),
    [biasMode, powerOn, rheostatFraction]
  );

  const validation = useMemo(
    () => validateDiodeReading(circuitState, readings),
    [circuitState, readings]
  );

  const summary = useMemo(() => computeDiodeSummary(readings), [readings]);
  const resultUnlocked = useMemo(
    () => isDiodeResultUnlocked(summary),
    [summary]
  );

  const forwardReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'forward')
        .sort((a, b) => a.voltageV - b.voltageV),
    [readings]
  );

  const reverseReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'reverse')
        .sort((a, b) => a.voltageV - b.voltageV),
    [readings]
  );

  const handleBiasChange = (nextMode: DiodeBiasMode) => {
    if (nextMode === biasMode) return;
    setBiasMode(nextMode);
    setGraphTab(nextMode);
    // Safe bench practice: start rheostat low when reversing polarity
    setRheostatFraction(
      nextMode === 'forward'
        ? 0.25 / FORWARD_SUPPLY_MAX_V
        : 2.0 / REVERSE_SUPPLY_MAX_V
    );
    setStatusMessage({
      type: 'info',
      text:
        nextMode === 'forward'
          ? 'Switched to Forward Bias (Anode P to +, milliammeter mA in series). Keep forward current ≤ 50 mA.'
          : 'Switched to Reverse Bias (Cathode N to +, microammeter μA in series). Check small reverse saturation current.',
    });
  };

  const handleRheostatChange = (fraction: number) => {
    setRheostatFraction(clamp(fraction, 0, 1));
    setStatusMessage(null);
  };

  const handleAddReading = () => {
    if (!validation.allowed) {
      setStatusMessage({
        type: circuitState.isOvercurrent ? 'error' : 'warning',
        text:
          validation.reason ??
          'Cannot add reading at the current circuit setting.',
      });
      return;
    }

    const seq = nextIdRef.current++;
    const newReading = createDiodeReading(`sd-${Date.now()}-${seq}`, circuitState, seq);
    setReadings((prev) => [...prev, newReading]);
    setGraphTab(newReading.biasMode);
    setStatusMessage({
      type: 'info',
      text:
        newReading.biasMode === 'forward'
          ? `Recorded Forward Reading: V_f = ${newReading.voltageV.toFixed(3)} V, I_f = ${newReading.currentValue.toFixed(2)} mA.`
          : `Recorded Reverse Reading: V_r = ${newReading.voltageV.toFixed(2)} V, I_r = ${newReading.currentValue.toFixed(2)} μA.`,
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
      text: 'All recorded forward and reverse readings cleared.',
    });
  };

  const handleResetBench = () => {
    setBiasMode('forward');
    setGraphTab('forward');
    setPowerOn(true);
    setRheostatFraction(0.25 / FORWARD_SUPPLY_MAX_V);
    setStatusMessage(null);
  };

  // Step-by-step calculation strictly from actual recorded readings (ZERO leakage before unlock!)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) {
      return [];
    }

    const steps: CalculationStep[] = [];
    const sampleFwd = forwardReadings[forwardReadings.length - 1];

    if (sampleFwd) {
      steps.push({
        title: 'Step 1 — Static DC Resistance R_dc at Recorded Forward Operating Point',
        expression:
          sampleFwd.currentValue >= 0.05
            ? `R_dc = V_f / I_f = ${sampleFwd.voltageV.toFixed(3)} V / (${sampleFwd.currentValue.toFixed(2)} × 10⁻³ A)`
            : `At V_f = ${sampleFwd.voltageV.toFixed(3)} V, I_f = ${sampleFwd.currentValue.toFixed(2)} mA (below conduction knee; diode resistance is very high).`,
        result: `R_dc = ${sampleFwd.staticResistanceLabel}`,
      });
    } else {
      steps.push({
        title: 'Step 1 — Forward Bias Observations Needed',
        expression:
          'Only reverse-bias readings are recorded so far. Switch to Forward Bias to collect at least 5 distinct forward readings.',
        result: `0/${MIN_FORWARD_READINGS} forward readings`,
      });
    }

    if (!resultUnlocked) {
      const remainingFwd = Math.max(
        0,
        MIN_FORWARD_READINGS - summary.distinctForwardCount
      );
      const remainingCond = Math.max(
        0,
        MIN_CONDUCTING_POINTS - summary.conductingForwardCount
      );
      const lockDetail =
        remainingFwd > 0
          ? `Record ${remainingFwd} more distinct forward reading${remainingFwd === 1 ? '' : 's'} (total ≥ ${MIN_FORWARD_READINGS}) to unlock the linear conducting slope, dynamic resistance r_d, and knee voltage V_knee.`
          : `Record ${remainingCond} more forward reading${remainingCond === 1 ? '' : 's'} inside the conducting region (I_f ≥ ${CONDUCTING_CURRENT_THRESHOLD_MA.toFixed(0)} mA) to fit the tangent slope.`;

      steps.push({
        title: 'Step 2 — Linear Conducting Slope, Dynamic Resistance r_d & Knee Voltage V_knee',
        expression: lockDetail,
        result: `Locked (${summary.distinctForwardCount}/${MIN_FORWARD_READINGS} forward · ${summary.conductingForwardCount}/${MIN_CONDUCTING_POINTS} conducting)`,
      });
    } else if (
      summary.linearSlopeMaPerV !== null &&
      summary.linearInterceptMa !== null &&
      summary.dynamicResistanceOhm !== null &&
      summary.kneeVoltageV !== null &&
      summary.kneeErrorPercent !== null
    ) {
      steps.push({
        title: 'Step 2 — Linear Conducting Region Fit & Dynamic Resistance (r_d = ΔV / ΔI)',
        expression: `Fitting ${summary.conductingForwardCount} conducting forward points (I_f ≥ ${CONDUCTING_CURRENT_THRESHOLD_MA.toFixed(0)} mA, V_f ∈ [${(summary.linearFitMinV ?? 0).toFixed(3)}, ${(summary.linearFitMaxV ?? 0).toFixed(3)}] V): slope m = ${summary.linearSlopeMaPerV.toFixed(2)} mA/V, intercept c = ${summary.linearInterceptMa.toFixed(2)} mA (R² = ${(summary.linearRSquared ?? 1).toFixed(4)}). Thus r_d = 1000 / ${summary.linearSlopeMaPerV.toFixed(2)}`,
        result: `r_d = ${summary.dynamicResistanceOhm.toFixed(2)} Ω`,
      });

      steps.push({
        title: 'Step 3 — Experimental Knee Voltage V_knee (Voltage Intercept at I_f = 0)',
        expression: `V_knee = −c / m = −(${summary.linearInterceptMa.toFixed(2)}) / ${summary.linearSlopeMaPerV.toFixed(2)}`,
        result: `V_knee = ${summary.kneeVoltageV.toFixed(3)} V`,
      });

      steps.push({
        title: 'Step 4 — Percentage Error vs Standard Silicon Knee Voltage',
        expression: `% Error = |${summary.kneeVoltageV.toFixed(3)} − ${STANDARD_SI_KNEE_V.toFixed(2)}| / ${STANDARD_SI_KNEE_V.toFixed(2)} × 100%`,
        result: `${summary.kneeErrorPercent.toFixed(2)}%`,
      });
    }

    if (reverseReadings.length > 0 && summary.meanReverseCurrentUa !== null) {
      steps.push({
        title: `Step ${resultUnlocked ? 5 : 3} — Reverse Saturation Current Summary`,
        expression: `Mean I_r = (Σ I_r) / ${reverseReadings.length} across V_r up to ${reverseReadings[reverseReadings.length - 1].voltageV.toFixed(1)} V`,
        result: `Mean I_r = ${summary.meanReverseCurrentUa.toFixed(2)} μA`,
      });
    }

    return steps;
  }, [readings, forwardReadings, reverseReadings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (!resultUnlocked || summary.kneeVoltageV === null || summary.dynamicResistanceOhm === null || summary.kneeErrorPercent === null) {
      return [];
    }
    return [
      `Experimental Silicon Knee Voltage: V_knee = ${summary.kneeVoltageV.toFixed(3)} V (Standard Si ≈ ${STANDARD_SI_KNEE_V.toFixed(2)} V · Error = ${summary.kneeErrorPercent.toFixed(2)}%)`,
      `Dynamic Forward Resistance from linear slope: r_d = ΔV / ΔI = ${summary.dynamicResistanceOhm.toFixed(2)} Ω (R² = ${(summary.linearRSquared ?? 1).toFixed(4)})`,
      summary.meanReverseCurrentUa !== null
        ? `Reverse Saturation Current: Mean I_r = ${summary.meanReverseCurrentUa.toFixed(2)} μA across ${reverseReadings.length} reverse reading${reverseReadings.length === 1 ? '' : 's'}`
        : 'Reverse Bias: Switch to Reverse Bias to record microampere saturation current.',
    ];
  }, [resultUnlocked, summary, reverseReadings.length]);

  // Printable PDF Lab Report rows, graph series, and result items
  const reportColumns = [
    'Obs #',
    'Bias Mode',
    'Tap V_tap (V)',
    'Diode V (V)',
    'Current I',
    'Static R_dc',
  ];

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.biasMode === 'forward' ? 'Forward' : 'Reverse',
        r.tapVoltageV.toFixed(2),
        r.biasMode === 'forward' ? r.voltageV.toFixed(3) : r.voltageV.toFixed(2),
        `${r.currentValue.toFixed(2)} ${r.currentUnit}`,
        r.staticResistanceLabel,
      ]),
    [readings]
  );

  const printGraphDomains = useMemo(() => {
    const maxV =
      forwardReadings.length > 0
        ? Math.max(...forwardReadings.map((r) => r.voltageV), 0.9) * 1.15
        : 1.0;
    const maxI =
      forwardReadings.length > 0
        ? Math.max(...forwardReadings.map((r) => r.currentValue), 10) * 1.15
        : 50;
    return {
      xMax: Math.ceil(maxV * 5) / 5,
      yMax: Math.ceil(maxI / 10) * 10,
    };
  }, [forwardReadings]);

  const reportGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const series: PrintGraphSeries[] = [];
    if (forwardReadings.length > 0) {
      series.push({
        name: 'Forward I_f vs V_f (Recorded Points)',
        kind: 'scatter',
        points: forwardReadings.map((r) => ({ x: r.voltageV, y: r.currentValue })),
        color: '#047857',
      });
    }
    if (
      resultUnlocked &&
      summary.kneeVoltageV !== null &&
      summary.linearSlopeMaPerV !== null &&
      summary.linearInterceptMa !== null
    ) {
      const vKnee = summary.kneeVoltageV;
      const m = summary.linearSlopeMaPerV;
      const c = summary.linearInterceptMa;
      const vTop = Math.min(printGraphDomains.xMax, Math.max(vKnee + 0.05, (printGraphDomains.yMax - c) / m));
      series.push({
        name: `Linear Tangent (V_knee = ${vKnee.toFixed(2)} V, r_d = ${(summary.dynamicResistanceOhm ?? 0).toFixed(1)} Ω)`,
        kind: 'line',
        points: [
          { x: vKnee, y: 0 },
          { x: vTop, y: Math.min(printGraphDomains.yMax, Math.max(0, m * vTop + c)) },
        ],
        color: '#b45309',
      });
    }
    return series;
  }, [forwardReadings, resultUnlocked, summary, printGraphDomains]);

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Experimental Knee Voltage (V_knee)',
        value:
          resultUnlocked && summary.kneeVoltageV !== null
            ? `${summary.kneeVoltageV.toFixed(3)} V`
            : `Locked (${summary.distinctForwardCount}/${MIN_FORWARD_READINGS} Fwd · ${summary.conductingForwardCount}/${MIN_CONDUCTING_POINTS} Cond)`,
      },
      {
        label: 'Dynamic Forward Resistance (r_d = ΔV/ΔI)',
        value:
          resultUnlocked && summary.dynamicResistanceOhm !== null
            ? `${summary.dynamicResistanceOhm.toFixed(2)} Ω`
            : `Locked (${summary.distinctForwardCount}/${MIN_FORWARD_READINGS} Fwd · ${summary.conductingForwardCount}/${MIN_CONDUCTING_POINTS} Cond)`,
      },
      {
        label: 'Percentage Error vs Standard Si (0.70 V)',
        value:
          resultUnlocked && summary.kneeErrorPercent !== null
            ? `${summary.kneeErrorPercent.toFixed(2)}%`
            : '—',
      },
      {
        label: 'Reverse Saturation Current (Mean I_r)',
        value:
          summary.meanReverseCurrentUa !== null
            ? `${summary.meanReverseCurrentUa.toFixed(2)} μA`
            : 'Not yet recorded',
      },
    ],
    [resultUnlocked, summary]
  );

  const presets =
    biasMode === 'forward' ? FORWARD_RHEOSTAT_PRESETS : REVERSE_RHEOSTAT_PRESETS;
  const maxSupplyV =
    biasMode === 'forward' ? FORWARD_SUPPLY_MAX_V : REVERSE_SUPPLY_MAX_V;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={SILICON_DIODE_TEXTS.title}
      subtitle={SILICON_DIODE_TEXTS.subtitle}
      printButtonLabel={SILICON_DIODE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="r_d = ΔV / ΔI  ·  V_knee = V-intercept  ·  R_dc = V / I  ·  Max I_f ≤ 50 mA"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="sd-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{SILICON_DIODE_TEXTS.objective}</span>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-sky-300 font-semibold">
              {biasMode === 'forward' ? 'V_f' : 'V_r'}{' '}
              {powerOn
                ? `${circuitState.diodeVoltageV.toFixed(biasMode === 'forward' ? 3 : 2)} V`
                : '0 V'}
            </span>
            <span
              className={
                circuitState.isOvercurrent
                  ? 'text-rose-400 font-semibold'
                  : biasMode === 'forward'
                  ? 'text-emerald-300'
                  : 'text-cyan-300'
              }
            >
              {powerOn
                ? biasMode === 'forward'
                  ? `${circuitState.forwardCurrentMa.toFixed(1)} mA`
                  : `${circuitState.reverseCurrentUa.toFixed(2)} μA`
                : '0'}
            </span>
            <span className="text-slate-400" data-testid="sd-mobile-progress">
              Fwd {summary.distinctForwardCount}/{MIN_FORWARD_READINGS} · Cond {summary.conductingForwardCount}/{MIN_CONDUCTING_POINTS}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleBiasChange(biasMode === 'forward' ? 'reverse' : 'forward')
              }
              data-testid="sd-mobile-toggle-bias"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{biasMode === 'forward' ? 'Rev Bias' : 'Fwd Bias'}</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!validation.allowed}
              data-testid="sd-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SILICON_DIODE_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={SLUG}
          title={SILICON_DIODE_TEXTS.title}
          subtitle={SILICON_DIODE_TEXTS.subtitle}
          tableHeading={SILICON_DIODE_TEXTS.tableHeading}
          content={SILICON_DIODE_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Forward V-I Characteristic Curve of Silicon Diode (I_f vs V_f)',
            xLabel: 'Forward Diode Voltage V_f (V)',
            yLabel: 'Forward Current I_f (mA)',
            xDomain: [0, printGraphDomains.xMax],
            yDomain: [0, printGraphDomains.yMax],
            emptyNote:
              'Record at least 5 distinct forward-bias readings spanning below and above the knee region to plot I_f vs V_f and extract V_knee and dynamic resistance r_d.',
            series: reportGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Section 1: Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {SILICON_DIODE_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            R_s = {SERIES_PROTECTION_RESISTOR_OHM} Ω Protection · Max I_f = {MAX_SAFE_FORWARD_CURRENT_MA.toFixed(0)} mA · Check Polarity
          </span>
        </div>
        <SiliconDiodeCircuitSvg circuitState={circuitState} />
      </section>

      {/* Section 2: Interactive Bench Controls */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" aria-hidden="true" />
            Interactive Circuit Simulation Controls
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Panel: Bias Polarity, Power Key & Rheostat Potential Divider */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* Bias Mode & Power Key Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  1. Diode Bias Polarity
                </span>
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => handleBiasChange('forward')}
                    data-testid="sd-bias-forward"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      biasMode === 'forward'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Forward Bias (mA)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBiasChange('reverse')}
                    data-testid="sd-bias-reverse"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      biasMode === 'reverse'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Reverse Bias (μA)
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  2. DC Power Key (K)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPowerOn((prev) => !prev);
                    setStatusMessage(null);
                  }}
                  data-testid="sd-power-toggle"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    powerOn
                      ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" aria-hidden="true" />
                  Power Key: {powerOn ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Rheostat Potential Divider Slider */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sd-rheostat-slider"
                  className="text-xs font-semibold text-slate-200"
                >
                  3. Rheostat Potential Divider (V_tap: 0.00 V – {maxSupplyV.toFixed(1)} V)
                </label>
                <span className="text-xs font-mono text-sky-300 bg-sky-500/10 border border-sky-500/30 px-2 py-0.5 rounded">
                  Tap = {circuitState.tapVoltageV.toFixed(2)} V ({Math.round(rheostatFraction * 100)}%)
                </span>
              </div>
              <input
                id="sd-rheostat-slider"
                data-testid="sd-rheostat-slider"
                type="range"
                min={0}
                max={1000}
                step={5}
                value={Math.round(rheostatFraction * 1000)}
                onChange={(e) => handleRheostatChange(Number(e.target.value) / 1000)}
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>0.00 V (Start Safe)</span>
                <span>
                  {biasMode === 'forward'
                    ? 'Safe forward current ≤ 50 mA'
                    : 'Safe reverse sweep (below breakdown)'}
                </span>
                <span>{maxSupplyV.toFixed(1)} V</span>
              </div>

              {/* Quick Tap Presets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {presets.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    data-testid={`sd-preset-${biasMode}-${idx}`}
                    onClick={() => handleRheostatChange(p.fraction)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-mono border border-slate-700 bg-slate-900/90 text-slate-300 hover:border-sky-500/60 hover:text-sky-200 transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Live Meters, Safety Monitor & Add Reading Action */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                  Live Meter Readouts
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {biasMode === 'forward' ? 'Forward mA Scale' : 'Reverse μA Scale'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3">
                  <div className="text-[11px] font-mono text-slate-400">
                    Voltmeter ({biasMode === 'forward' ? 'V_f' : 'V_r'})
                  </div>
                  <div
                    data-testid="sd-readout-voltage"
                    className="text-xl font-mono font-bold text-sky-300 mt-1"
                  >
                    {powerOn
                      ? `${circuitState.diodeVoltageV.toFixed(biasMode === 'forward' ? 3 : 2)} V`
                      : '0.000 V'}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                    Parallel across diode
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-3 ${
                    circuitState.isOvercurrent
                      ? 'border-rose-500/70 bg-rose-950/35'
                      : 'border-slate-800 bg-slate-950/90'
                  }`}
                >
                  <div className="text-[11px] font-mono text-slate-400">
                    {biasMode === 'forward' ? 'Milliammeter (I_f)' : 'Microammeter (I_r)'}
                  </div>
                  <div
                    data-testid="sd-readout-current"
                    className={`text-xl font-mono font-bold mt-1 ${
                      circuitState.isOvercurrent
                        ? 'text-rose-400'
                        : biasMode === 'forward'
                        ? 'text-emerald-300'
                        : 'text-sky-300'
                    }`}
                  >
                    {powerOn
                      ? biasMode === 'forward'
                        ? `${circuitState.forwardCurrentMa.toFixed(2)} mA`
                        : `${circuitState.reverseCurrentUa.toFixed(2)} μA`
                      : biasMode === 'forward'
                      ? '0.00 mA'
                      : '0.00 μA'}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                    In series with R_s = {SERIES_PROTECTION_RESISTOR_OHM} Ω
                  </div>
                </div>
              </div>

              {/* Overcurrent / Polarity Safety Banner */}
              {circuitState.isOvercurrent ? (
                <div
                  role="alert"
                  data-testid="sd-overcurrent-alert"
                  className="rounded-lg border border-rose-500/60 bg-rose-500/15 px-3 py-2.5 text-xs text-rose-200 flex items-start gap-2"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Overcurrent Warning ({circuitState.forwardCurrentMa.toFixed(1)} mA &gt; 50 mA):</strong> Never exceed the maximum forward current rating! Lower the rheostat slider immediately to protect the diode and milliammeter.
                  </span>
                </div>
              ) : circuitState.isNearMaxCurrent ? (
                <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Approaching the 50 mA maximum safe forward current limit — advance the rheostat carefully.
                  </span>
                </div>
              ) : (
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-300 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{circuitState.regionLabel}</span>
                </div>
              )}
            </div>

            {/* Add Reading Action + Explicit Disabled Reason (no silent dead buttons!) */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.allowed}
                data-testid="sd-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  validation.allowed
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-800/90'
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {SILICON_DIODE_TEXTS.addReadingButton} ({biasMode === 'forward' ? 'Forward' : 'Reverse'})
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="sd-disabled-reason"
                    className="text-xs text-amber-300/95 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <div
                  role={statusMessage.type === 'info' ? 'status' : 'alert'}
                  data-testid="sd-status-message"
                  className={`text-xs rounded-lg px-3 py-2 border ${
                    statusMessage.type === 'error'
                      ? 'bg-rose-500/15 border-rose-500/45 text-rose-200'
                      : statusMessage.type === 'warning'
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
            <h2 className="text-base sm:text-lg font-semibold text-slate-100">
              {SILICON_DIODE_TEXTS.tableHeading}
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Forward: {summary.distinctForwardCount} distinct (need ≥ {MIN_FORWARD_READINGS}, with ≥ {MIN_CONDUCTING_POINTS} at I_f ≥ {CONDUCTING_CURRENT_THRESHOLD_MA.toFixed(0)} mA) · Reverse: {summary.distinctReverseCount} recorded
            </p>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton
              onConfirm={handleClearReadings}
              label="Clear All Readings"
            />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Forward Bias Table */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-300 font-mono">
                Table A: Forward Bias (I_f in mA)
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {forwardReadings.length} row{forwardReadings.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">V_f (V)</th>
                    <th className="py-2 px-3">I_f (mA)</th>
                    <th className="py-2 px-3">R_dc = V/I</th>
                    <th className="py-2 px-2 text-right">Del</th>
                  </tr>
                </thead>
                <tbody data-testid="sd-forward-tbody">
                  {forwardReadings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 px-3 text-center text-slate-500">
                        No forward readings yet. Vary the rheostat and click Add Reading.
                      </td>
                    </tr>
                  ) : (
                    forwardReadings.map((r, idx) => (
                      <tr
                        key={r.id}
                        className="border-b border-slate-800/60 text-slate-200 hover:bg-slate-800/35"
                      >
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-sky-300">{r.voltageV.toFixed(3)}</td>
                        <td className="py-2 px-3 text-emerald-300 font-semibold">
                          {r.currentValue.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-slate-300">{r.staticResistanceLabel}</td>
                        <td className="py-2 px-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete forward reading ${idx + 1}`}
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

          {/* Reverse Bias Table */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
              <span className="text-xs font-semibold text-sky-300 font-mono">
                Table B: Reverse Bias (I_r in μA)
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {reverseReadings.length} row{reverseReadings.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">V_r (V)</th>
                    <th className="py-2 px-3">I_r (μA)</th>
                    <th className="py-2 px-3">R_rev = V/I</th>
                    <th className="py-2 px-2 text-right">Del</th>
                  </tr>
                </thead>
                <tbody data-testid="sd-reverse-tbody">
                  {reverseReadings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 px-3 text-center text-slate-500">
                        Switch to Reverse Bias to record small saturation current (μA).
                      </td>
                    </tr>
                  ) : (
                    reverseReadings.map((r, idx) => (
                      <tr
                        key={r.id}
                        className="border-b border-slate-800/60 text-slate-200 hover:bg-slate-800/35"
                      >
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-sky-300">{r.voltageV.toFixed(2)}</td>
                        <td className="py-2 px-3 text-cyan-300 font-semibold">
                          {r.currentValue.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-slate-300">{r.staticResistanceLabel}</td>
                        <td className="py-2 px-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete reverse reading ${idx + 1}`}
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
        </div>

        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graph — I_f vs V_f (with locked Knee Marker) & I_r vs V_r */}
      <SiliconDiodeGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
        activeTab={graphTab}
        onChangeTab={setGraphTab}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={SILICON_DIODE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 5 distinct forward readings */}
      <ResultSection
        readingsCount={summary.distinctForwardCount}
        minReadings={MIN_FORWARD_READINGS}
        locked={!resultUnlocked}
        lockReason={`Record at least ${MIN_CONDUCTING_POINTS} conducting forward points with I_f ≥ ${CONDUCTING_CURRENT_THRESHOLD_MA.toFixed(0)} mA (current: ${summary.distinctForwardCount}/${MIN_FORWARD_READINGS} forward · ${summary.conductingForwardCount}/${MIN_CONDUCTING_POINTS} conducting) to fit the linear slope and unlock V_knee.`}
        requirementLabel="distinct forward readings (including ≥ 2 conducting points ≥ 5 mA)"
        items={[
          {
            label: 'Experimental Knee Voltage (V_knee)',
            value:
              resultUnlocked && summary.kneeVoltageV !== null
                ? `${summary.kneeVoltageV.toFixed(3)} V`
                : '—',
            subValue:
              resultUnlocked && summary.kneeErrorPercent !== null
                ? `Ref V_ref = ${STANDARD_SI_KNEE_V.toFixed(2)} V · Error = |V_knee − V_ref| / V_ref = ${summary.kneeErrorPercent.toFixed(2)}%`
                : undefined,
            tone: 'amber',
            testId: 'sd-result-knee',
          },
          {
            label: 'Dynamic Forward Resistance (r_d = ΔV/ΔI)',
            value:
              resultUnlocked && summary.dynamicResistanceOhm !== null
                ? `${summary.dynamicResistanceOhm.toFixed(2)} Ω`
                : '—',
            subValue:
              resultUnlocked && summary.linearSlopeMaPerV !== null
                ? `Slope = ${summary.linearSlopeMaPerV.toFixed(1)} mA/V · R² = ${(summary.linearRSquared ?? 1).toFixed(4)}`
                : undefined,
            tone: 'emerald',
            testId: 'sd-result-rd',
          },
          {
            label: 'Forward & Conducting Progress',
            value: `${summary.distinctForwardCount}/${MIN_FORWARD_READINGS} Fwd · ${summary.conductingForwardCount}/${MIN_CONDUCTING_POINTS} Cond`,
            subValue:
              summary.meanReverseCurrentUa !== null
                ? `${summary.distinctReverseCount} Rev · Mean I_r = ${summary.meanReverseCurrentUa.toFixed(2)} μA`
                : `${summary.distinctReverseCount} Rev recorded`,
            tone: 'slate',
            testId: 'sd-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.kneeVoltageV !== null &&
          summary.dynamicResistanceOhm !== null &&
          summary.kneeErrorPercent !== null ? (
            <p>
              <strong>Result Summary:</strong> From {summary.distinctForwardCount} distinct forward-bias readings ({summary.conductingForwardCount} conducting points with I_f ≥ {CONDUCTING_CURRENT_THRESHOLD_MA.toFixed(0)} mA), the silicon p-n junction diode exhibits negligible current below the cut-in barrier followed by steep linear conduction with experimental knee voltage <strong>V_knee = {summary.kneeVoltageV.toFixed(3)} V</strong> (percentage error |V_knee − V_ref| / V_ref × 100% = {summary.kneeErrorPercent.toFixed(2)}% against standard silicon reference V_ref = {STANDARD_SI_KNEE_V.toFixed(2)} V) and dynamic resistance <strong>r_d = {summary.dynamicResistanceOhm.toFixed(2)} Ω</strong>.
              {summary.meanReverseCurrentUa !== null
                ? ` Under reverse bias (${summary.distinctReverseCount} reading${summary.distinctReverseCount === 1 ? '' : 's'}), the mean saturation current remained tiny at ${summary.meanReverseCurrentUa.toFixed(2)} μA.`
                : ''}
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SILICON_DIODE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={SILICON_DIODE_TEXTS.vivaHeading}
        questions={SILICON_DIODE_VIVA}
      />
    </ExperimentShell>
  );
};
