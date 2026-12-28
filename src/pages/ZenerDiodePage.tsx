import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Flame,
  Gauge,
  Plus,
  Power,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import { ZENER_DIODE_REPORT, ZENER_DIODE_TEXTS, ZENER_DIODE_VIVA } from '../data/content/zener-diode';
import {
  BREAKDOWN_CURRENT_THRESHOLD_MA,
  FORWARD_SUPPLY_MAX_V,
  FORWARD_ZENER_PRESETS,
  MAX_SAFE_POWER_MW,
  MIN_BREAKDOWN_POINTS,
  MIN_REVERSE_READINGS,
  REVERSE_SUPPLY_MAX_V,
  REVERSE_ZENER_PRESETS,
  SERIES_RESISTOR_OHM,
  STANDARD_FORWARD_KNEE_V,
  STANDARD_ZENER_VOLTAGE_V,
  ZenerBiasMode,
  ZenerReading,
  buildSignedAlignedAxis,
  clamp,
  computeZenerSummary,
  createZenerReading,
  evaluateZenerCircuit,
  isZenerResultUnlocked,
  validateZenerReading,
} from '../utils/zenerDiode';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { ZenerDiodeCircuitSvg } from '../components/ZenerDiodeCircuitSvg';
import { ZenerDiodeGraphSection } from '../components/ZenerDiodeGraphSection';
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

interface ZenerDiodePageProps {
  onBackHome: () => void;
}

const SLUG = 'iv-zener-diode';

export const ZenerDiodePage: React.FC<ZenerDiodePageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        biasMode: 'reverse' as ZenerBiasMode,
        rheostatFraction: 2.0 / REVERSE_SUPPLY_MAX_V,
      }),
    []
  );

  const [biasMode, setBiasMode] = useState<ZenerBiasMode>(
    initialSettings.biasMode
  );
  // Circuit always starts with DC power OFF (including after reload)
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [rheostatFraction, setRheostatFraction] = useState<number>(
    clamp(initialSettings.rheostatFraction, 0, 1)
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<ZenerReading>(SLUG);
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
    () => evaluateZenerCircuit(biasMode, powerOn, rheostatFraction),
    [biasMode, powerOn, rheostatFraction]
  );

  const validation = useMemo(
    () => validateZenerReading(circuitState, readings),
    [circuitState, readings]
  );

  const summary = useMemo(() => computeZenerSummary(readings), [readings]);
  const resultUnlocked = useMemo(
    () => isZenerResultUnlocked(summary),
    [summary]
  );

  const reverseReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'reverse')
        .sort((a, b) => a.tapVoltageV - b.tapVoltageV),
    [readings]
  );

  const forwardReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'forward')
        .sort((a, b) => a.voltageV - b.voltageV),
    [readings]
  );

  const handleBiasChange = (nextMode: ZenerBiasMode) => {
    if (nextMode === biasMode) return;
    setBiasMode(nextMode);
    // Safe bench practice: start rheostat low when reversing polarity
    setRheostatFraction(
      nextMode === 'reverse'
        ? 2.0 / REVERSE_SUPPLY_MAX_V
        : 0.3 / FORWARD_SUPPLY_MAX_V
    );
    setStatusMessage({
      type: 'info',
      text:
        nextMode === 'reverse'
          ? 'Switched to Reverse Bias (Cathode K to +, Anode A to −). Increase voltage smoothly across breakdown while keeping power P ≤ 400 mW.'
          : 'Switched to Forward Bias (Anode A to +, Cathode K to −). The Zener diode now conducts like an ordinary silicon diode.',
    });
  };

  const handleRheostatChange = (fraction: number) => {
    setRheostatFraction(clamp(fraction, 0, 1));
    setStatusMessage(null);
  };

  const handleAddReading = () => {
    if (!validation.allowed) {
      setStatusMessage({
        type: circuitState.isOverPower ? 'error' : 'warning',
        text:
          validation.reason ??
          'Cannot add reading at the current circuit setting.',
      });
      return;
    }

    const seq = nextIdRef.current++;
    const newReading = createZenerReading(
      `zd-${Date.now()}-${seq}`,
      circuitState,
      seq
    );
    setReadings((prev) => [...prev, newReading]);
    setStatusMessage({
      type: 'info',
      text:
        newReading.biasMode === 'reverse'
          ? `Recorded Reverse Reading: V_r = ${newReading.voltageV.toFixed(3)} V, I_r = ${newReading.currentMa.toFixed(2)} mA, P = ${newReading.powerMw.toFixed(1)} mW.`
          : `Recorded Forward Reading: V_f = ${newReading.voltageV.toFixed(3)} V, I_f = ${newReading.currentMa.toFixed(2)} mA, P = ${newReading.powerMw.toFixed(1)} mW.`,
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
      text: 'All recorded reverse and forward readings cleared.',
    });
  };

  const handleResetBench = () => {
    setBiasMode('reverse');
    setPowerOn(true);
    setRheostatFraction(2.0 / REVERSE_SUPPLY_MAX_V);
    setStatusMessage(null);
  };

  // Step-by-step calculation strictly from actual recorded readings (ZERO answer leakage before unlock!)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) {
      return [];
    }

    const steps: CalculationStep[] = [];
    const sampleRev = reverseReadings[reverseReadings.length - 1];

    if (sampleRev) {
      steps.push({
        title:
          'Step 1 — Power Dissipation P = V_r × I_r & Static Resistance R_dc at Latest Reverse Point',
        expression: `At V_r = ${sampleRev.voltageV.toFixed(3)} V, I_r = ${sampleRev.currentMa.toFixed(2)} mA: P = ${sampleRev.voltageV.toFixed(3)} × ${sampleRev.currentMa.toFixed(2)} = ${sampleRev.powerMw.toFixed(1)} mW (≤ ${MAX_SAFE_POWER_MW} mW safe limit). ${
          sampleRev.currentMa >= 0.05
            ? `R_dc = V_r / I_r = ${sampleRev.voltageV.toFixed(3)} V / (${sampleRev.currentMa.toFixed(2)} × 10⁻³ A)`
            : 'Current is negligible below breakdown; static resistance is very high.'
        }`,
        result: `P = ${sampleRev.powerMw.toFixed(1)} mW · R_dc = ${sampleRev.staticResistanceLabel}`,
      });
    } else {
      steps.push({
        title: 'Step 1 — Reverse Breakdown Observations Needed',
        expression: `Only forward-bias readings are recorded so far. Switch to Reverse Bias to collect at least ${MIN_REVERSE_READINGS} distinct reverse readings spanning before and inside breakdown.`,
        result: `0/${MIN_REVERSE_READINGS} reverse readings`,
      });
    }

    if (!resultUnlocked) {
      const remainingRev = Math.max(
        0,
        MIN_REVERSE_READINGS - summary.distinctReverseCount
      );
      const remainingBrk = Math.max(
        0,
        MIN_BREAKDOWN_POINTS - summary.breakdownReverseCount
      );
      const lockDetail =
        remainingRev > 0
          ? `Record ${remainingRev} more distinct reverse reading${remainingRev === 1 ? '' : 's'} (total ≥ ${MIN_REVERSE_READINGS}, with ≥ ${MIN_BREAKDOWN_POINTS} inside breakdown at I_r ≥ ${BREAKDOWN_CURRENT_THRESHOLD_MA.toFixed(0)} mA) to unlock the breakdown tangent slope, dynamic Zener resistance r_z, and Zener voltage V_Z.`
          : `Record ${remainingBrk} more reverse reading${remainingBrk === 1 ? '' : 's'} inside the breakdown region (I_r ≥ ${BREAKDOWN_CURRENT_THRESHOLD_MA.toFixed(0)} mA) to fit the breakdown tangent line.`;

      steps.push({
        title:
          'Step 2 — Breakdown Linear Slope, Dynamic Zener Resistance r_z & Zener Voltage V_Z',
        expression: lockDetail,
        result: `Locked (${summary.distinctReverseCount}/${MIN_REVERSE_READINGS} reverse · ${summary.breakdownReverseCount}/${MIN_BREAKDOWN_POINTS} breakdown)`,
      });
    } else if (
      summary.breakdownSlopeMaPerV !== null &&
      summary.breakdownInterceptMa !== null &&
      summary.dynamicZenerResistanceOhm !== null &&
      summary.zenerVoltageV !== null &&
      summary.zenerErrorPercent !== null
    ) {
      steps.push({
        title:
          'Step 2 — Breakdown Region Linear Fit & Dynamic Zener Resistance (r_z = ΔV / ΔI)',
        expression: `Fitting ${summary.breakdownReverseCount} breakdown points (I_r ≥ ${BREAKDOWN_CURRENT_THRESHOLD_MA.toFixed(0)} mA, V_r ∈ [${(summary.breakdownFitMinV ?? 0).toFixed(3)}, ${(summary.breakdownFitMaxV ?? 0).toFixed(3)}] V): slope m = ${summary.breakdownSlopeMaPerV.toFixed(2)} mA/V, intercept c = ${summary.breakdownInterceptMa.toFixed(2)} mA (R² = ${(summary.breakdownRSquared ?? 1).toFixed(4)}). Thus r_z = 1000 / ${summary.breakdownSlopeMaPerV.toFixed(2)}`,
        result: `r_z = ${summary.dynamicZenerResistanceOhm.toFixed(2)} Ω`,
      });

      steps.push({
        title:
          'Step 3 — Experimental Zener Breakdown Voltage V_Z (Voltage Intercept at I_r = 0)',
        expression: `V_Z = −c / m = −(${summary.breakdownInterceptMa.toFixed(2)}) / ${summary.breakdownSlopeMaPerV.toFixed(2)}`,
        result: `V_Z = ${summary.zenerVoltageV.toFixed(3)} V`,
      });

      steps.push({
        title: 'Step 4 — Percentage Error vs Standard Zener Breakdown Voltage',
        expression: `% Error = |${summary.zenerVoltageV.toFixed(3)} − ${STANDARD_ZENER_VOLTAGE_V.toFixed(2)}| / ${STANDARD_ZENER_VOLTAGE_V.toFixed(2)} × 100%`,
        result: `${summary.zenerErrorPercent.toFixed(2)}%`,
      });
    }

    if (
      resultUnlocked &&
      summary.forwardKneeVoltageV !== null &&
      summary.forwardDynamicResistanceOhm !== null
    ) {
      steps.push({
        title: 'Step 5 — Forward-Bias Silicon Knee Voltage Verification',
        expression: `From ${summary.distinctForwardCount} distinct forward readings (${summary.conductingForwardCount} conducting ≥ 5 mA), tangent intercept gives forward knee V_f(knee) vs typical silicon ${STANDARD_FORWARD_KNEE_V.toFixed(2)} V`,
        result: `V_f(knee) = ${summary.forwardKneeVoltageV.toFixed(3)} V · r_f = ${summary.forwardDynamicResistanceOhm.toFixed(2)} Ω`,
      });
    }

    return steps;
  }, [readings, reverseReadings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (
      !resultUnlocked ||
      summary.zenerVoltageV === null ||
      summary.dynamicZenerResistanceOhm === null ||
      summary.zenerErrorPercent === null
    ) {
      return [];
    }
    return [
      `Experimental Zener Breakdown Voltage: V_Z = ${summary.zenerVoltageV.toFixed(3)} V (Standard = ${STANDARD_ZENER_VOLTAGE_V.toFixed(2)} V · Error = ${summary.zenerErrorPercent.toFixed(2)}%)`,
      `Dynamic Breakdown Resistance: r_z = ΔV / ΔI = ${summary.dynamicZenerResistanceOhm.toFixed(2)} Ω (R² = ${(summary.breakdownRSquared ?? 1).toFixed(4)})`,
      summary.forwardKneeVoltageV !== null
        ? `Forward-Bias Silicon Knee Voltage: V_f(knee) = ${summary.forwardKneeVoltageV.toFixed(3)} V (from ${summary.distinctForwardCount} forward readings)`
        : 'Forward Bias: Switch to Forward Bias and take ≥ 3 distinct readings to verify the silicon forward knee.',
    ];
  }, [resultUnlocked, summary]);

  // Printable PDF Lab Report rows, bipolar graph series, and result items
  const reportColumns = [
    'Obs #',
    'Bias Mode',
    'Tap V_tap (V)',
    'Diode V (V)',
    'Current I (mA)',
    'Power P (mW)',
    'Static R_dc',
  ];

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.biasMode === 'reverse' ? 'Reverse' : 'Forward',
        r.tapVoltageV.toFixed(2),
        r.voltageV.toFixed(3),
        r.currentMa.toFixed(2),
        r.powerMw.toFixed(1),
        r.staticResistanceLabel,
      ]),
    [readings]
  );

  const printGraphAxes = useMemo(() => {
    const maxRevV =
      reverseReadings.length > 0
        ? Math.max(...reverseReadings.map((r) => r.voltageV), 5.5) * 1.1
        : 6.0;
    const maxFwdV =
      forwardReadings.length > 0
        ? Math.max(...forwardReadings.map((r) => r.voltageV), 1.2) * 1.25
        : 2.0;
    const maxRevI =
      reverseReadings.length > 0
        ? Math.max(...reverseReadings.map((r) => r.currentMa), 20) * 1.15
        : 60;
    const maxFwdI =
      forwardReadings.length > 0
        ? Math.max(...forwardReadings.map((r) => r.currentMa), 15) * 1.2
        : 40;

    return {
      xAxis: buildSignedAlignedAxis(-maxRevV, maxFwdV, 7),
      yAxis: buildSignedAlignedAxis(-maxRevI, maxFwdI, 6),
    };
  }, [reverseReadings, forwardReadings]);

  const reportGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const series: PrintGraphSeries[] = [];
    if (reverseReadings.length > 0) {
      series.push({
        name: 'Reverse Breakdown (−V_r, −I_r)',
        kind: 'scatter',
        points: reverseReadings.map((r) => ({ x: -r.voltageV, y: -r.currentMa })),
        color: '#0369a1',
      });
    }
    if (forwardReadings.length > 0) {
      series.push({
        name: 'Forward Bias (+V_f, +I_f)',
        kind: 'scatter',
        points: forwardReadings.map((r) => ({ x: r.voltageV, y: r.currentMa })),
        color: '#047857',
      });
    }
    if (
      resultUnlocked &&
      summary.zenerVoltageV !== null &&
      summary.breakdownSlopeMaPerV !== null &&
      summary.breakdownInterceptMa !== null
    ) {
      const vZ = summary.zenerVoltageV;
      const m = summary.breakdownSlopeMaPerV;
      const c = summary.breakdownInterceptMa;
      const iLim = Math.abs(printGraphAxes.yAxis.min);
      const vEnd = Math.min(
        Math.abs(printGraphAxes.xAxis.min),
        Math.max(vZ + 0.08, (iLim - c) / m)
      );
      const iEnd = Math.min(iLim, Math.max(0, m * vEnd + c));
      series.push({
        name: `Breakdown Tangent (V_Z = ${vZ.toFixed(2)} V, r_z = ${(summary.dynamicZenerResistanceOhm ?? 0).toFixed(1)} Ω)`,
        kind: 'line',
        points: [
          { x: -vZ, y: 0 },
          { x: -vEnd, y: -iEnd },
        ],
        color: '#b45309',
      });
    }
    return series;
  }, [reverseReadings, forwardReadings, resultUnlocked, summary, printGraphAxes]);

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Experimental Zener Voltage (V_Z)',
        value:
          resultUnlocked && summary.zenerVoltageV !== null
            ? `${summary.zenerVoltageV.toFixed(3)} V`
            : `Locked (${summary.distinctReverseCount}/${MIN_REVERSE_READINGS} Rev · ${summary.breakdownReverseCount}/${MIN_BREAKDOWN_POINTS} Brk)`,
      },
      {
        label: 'Dynamic Zener Resistance (r_z = ΔV/ΔI)',
        value:
          resultUnlocked && summary.dynamicZenerResistanceOhm !== null
            ? `${summary.dynamicZenerResistanceOhm.toFixed(2)} Ω`
            : `Locked (${summary.distinctReverseCount}/${MIN_REVERSE_READINGS} Rev · ${summary.breakdownReverseCount}/${MIN_BREAKDOWN_POINTS} Brk)`,
      },
      {
        label: resultUnlocked
          ? `Percentage Error vs Standard (${STANDARD_ZENER_VOLTAGE_V.toFixed(2)} V)`
          : 'Percentage Error vs Standard Zener Voltage',
        value:
          resultUnlocked && summary.zenerErrorPercent !== null
            ? `${summary.zenerErrorPercent.toFixed(2)}%`
            : '—',
      },
      {
        label: 'Forward-Bias Silicon Knee Voltage',
        value:
          resultUnlocked && summary.forwardKneeVoltageV !== null
            ? `${summary.forwardKneeVoltageV.toFixed(3)} V`
            : `${summary.distinctForwardCount} forward reading${summary.distinctForwardCount === 1 ? '' : 's'} recorded`,
      },
    ],
    [resultUnlocked, summary]
  );

  const presets =
    biasMode === 'reverse' ? REVERSE_ZENER_PRESETS : FORWARD_ZENER_PRESETS;
  const maxSupplyV =
    biasMode === 'reverse' ? REVERSE_SUPPLY_MAX_V : FORWARD_SUPPLY_MAX_V;
  const powerPercent = Math.min(
    100,
    Math.round((circuitState.powerMw / MAX_SAFE_POWER_MW) * 100)
  );

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={ZENER_DIODE_TEXTS.title}
      subtitle={ZENER_DIODE_TEXTS.subtitle}
      printButtonLabel={ZENER_DIODE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="r_z = ΔV / ΔI  ·  V_Z = breakdown V-intercept  ·  P = V × I ≤ 400 mW"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="zd-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{ZENER_DIODE_TEXTS.objective}</span>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-sky-300 font-semibold">
              {biasMode === 'reverse' ? 'V_r' : 'V_f'}{' '}
              {powerOn ? `${circuitState.diodeVoltageV.toFixed(2)} V` : '0.00 V'}
            </span>
            <span
              className={
                circuitState.isOverPower
                  ? 'text-rose-400 font-semibold'
                  : biasMode === 'reverse'
                  ? 'text-sky-300'
                  : 'text-emerald-300'
              }
            >
              {powerOn ? `${circuitState.currentMa.toFixed(1)} mA` : '0.0 mA'}
            </span>
            <span
              className={
                circuitState.isOverPower
                  ? 'text-rose-400 font-bold'
                  : circuitState.isNearPowerLimit
                  ? 'text-amber-300'
                  : 'text-slate-300'
              }
            >
              {circuitState.powerMw.toFixed(0)}/{MAX_SAFE_POWER_MW} mW
            </span>
            <span className="text-slate-400" data-testid="zd-mobile-progress">
              Rev {summary.distinctReverseCount}/{MIN_REVERSE_READINGS} · Brk {summary.breakdownReverseCount}/{MIN_BREAKDOWN_POINTS}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleBiasChange(biasMode === 'reverse' ? 'forward' : 'reverse')
              }
              data-testid="zd-mobile-toggle-bias"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{biasMode === 'reverse' ? 'Fwd Bias' : 'Rev Bias'}</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!validation.allowed}
              data-testid="zd-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ZENER_DIODE_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={SLUG}
          title={ZENER_DIODE_TEXTS.title}
          subtitle={ZENER_DIODE_TEXTS.subtitle}
          tableHeading={ZENER_DIODE_TEXTS.tableHeading}
          content={ZENER_DIODE_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Bipolar V-I Characteristic Curve of Zener Diode (Forward Q1 & Reverse Breakdown Q3)',
            xLabel: 'Diode Voltage V (V)  [Reverse (−) ← 0 → Forward (+)]',
            yLabel: 'Diode Current I (mA)',
            xDomain: [printGraphAxes.xAxis.min, printGraphAxes.xAxis.max],
            yDomain: [printGraphAxes.yAxis.min, printGraphAxes.yAxis.max],
            emptyNote:
              'Record at least 5 distinct reverse readings (spanning below and inside breakdown) plus optional forward readings to plot the bipolar I-V characteristic.',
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
            {ZENER_DIODE_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            R_s = {SERIES_RESISTOR_OHM} Ω Protection · Max Power P_max = {MAX_SAFE_POWER_MW} mW · Check Polarity
          </span>
        </div>
        <ZenerDiodeCircuitSvg circuitState={circuitState} />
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
                  1. Zener Diode Bias Polarity
                </span>
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => handleBiasChange('reverse')}
                    data-testid="zd-bias-reverse"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      biasMode === 'reverse'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Reverse Bias (Breakdown)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBiasChange('forward')}
                    data-testid="zd-bias-forward"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      biasMode === 'forward'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Forward Bias (Si Mode)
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
                  data-testid="zd-power-toggle"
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
                  htmlFor="zd-rheostat-slider"
                  className="text-xs font-semibold text-slate-200"
                >
                  3. Rheostat Potential Divider (V_tap: 0.00 V – {maxSupplyV.toFixed(1)} V)
                </label>
                <span className="text-xs font-mono text-sky-300 bg-sky-500/10 border border-sky-500/30 px-2 py-0.5 rounded">
                  Tap = {circuitState.tapVoltageV.toFixed(2)} V ({Math.round(rheostatFraction * 100)}%)
                </span>
              </div>
              <input
                id="zd-rheostat-slider"
                data-testid="zd-rheostat-slider"
                type="range"
                min={0}
                max={1000}
                step={5}
                value={Math.round(rheostatFraction * 1000)}
                onChange={(e) => handleRheostatChange(Number(e.target.value) / 1000)}
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                <span className="shrink-0">0.00 V (Start Safe)</span>
                <span className="hidden sm:inline text-center">
                  {biasMode === 'reverse'
                    ? `Keep power P = V_r × I_r ≤ ${MAX_SAFE_POWER_MW} mW`
                    : 'Forward silicon conduction (keep I_f ≤ 50 mA)'}
                </span>
                <span className="shrink-0">{maxSupplyV.toFixed(1)} V</span>
              </div>

              {/* Quick Tap Presets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {presets.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    data-testid={`zd-preset-${biasMode}-${idx}`}
                    onClick={() => handleRheostatChange(p.fraction)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-mono border border-slate-700 bg-slate-900/90 text-slate-300 hover:border-sky-500/60 hover:text-sky-200 transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Live Meters, Power Rating Monitor & Add Reading */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                  Live Meter &amp; Power Readouts
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {biasMode === 'reverse' ? 'Reverse Zener Mode' : 'Forward Si Mode'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[11px] font-mono text-slate-400">
                    Voltmeter ({biasMode === 'reverse' ? 'V_r' : 'V_f'})
                  </div>
                  <div
                    data-testid="zd-readout-voltage"
                    className="text-base sm:text-lg font-mono font-bold text-sky-300 mt-1 tabular-nums"
                  >
                    {powerOn ? `${circuitState.diodeVoltageV.toFixed(3)} V` : '0.000 V'}
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-2.5 ${
                    circuitState.isOverPower
                      ? 'border-rose-500/70 bg-rose-950/35'
                      : 'border-slate-800 bg-slate-950/90'
                  }`}
                >
                  <div className="text-[11px] font-mono text-slate-400">
                    Current ({biasMode === 'reverse' ? 'I_r' : 'I_f'})
                  </div>
                  <div
                    data-testid="zd-readout-current"
                    className={`text-base sm:text-lg font-mono font-bold mt-1 tabular-nums ${
                      circuitState.isOverPower
                        ? 'text-rose-400'
                        : biasMode === 'reverse'
                        ? 'text-sky-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    {powerOn ? `${circuitState.currentMa.toFixed(2)} mA` : '0.00 mA'}
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-2.5 ${
                    circuitState.isOverPower
                      ? 'border-rose-500/70 bg-rose-950/35'
                      : circuitState.isNearPowerLimit
                      ? 'border-amber-500/60 bg-amber-950/25'
                      : 'border-slate-800 bg-slate-950/90'
                  }`}
                >
                  <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-amber-400 shrink-0" aria-hidden="true" />
                    <span>Power P</span>
                  </div>
                  <div
                    data-testid="zd-readout-power"
                    className={`text-base sm:text-lg font-mono font-bold mt-1 tabular-nums ${
                      circuitState.isOverPower
                        ? 'text-rose-400'
                        : circuitState.isNearPowerLimit
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    {powerOn ? `${circuitState.powerMw.toFixed(1)} mW` : '0.0 mW'}
                  </div>
                </div>
              </div>

              {/* Compact Power Utilization Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Zener Power Utilization (P = V × I)</span>
                  <span
                    className={
                      circuitState.isOverPower
                        ? 'text-rose-400 font-bold'
                        : circuitState.isNearPowerLimit
                        ? 'text-amber-300 font-semibold'
                        : 'text-slate-300'
                    }
                  >
                    {powerPercent}% of {MAX_SAFE_POWER_MW} mW max
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      circuitState.isOverPower
                        ? 'bg-rose-500'
                        : circuitState.isNearPowerLimit
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${powerPercent}%` }}
                  />
                </div>
              </div>

              {/* Over-Power / Near-Limit / Operating Region Banner */}
              {circuitState.isOverPower ? (
                <div
                  role="alert"
                  data-testid="zd-overpower-alert"
                  className="rounded-lg border border-rose-500/60 bg-rose-500/15 px-3 py-2.5 text-xs text-rose-200 flex items-start gap-2"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Power Rating Exceeded ({circuitState.powerMw.toFixed(0)} mW &gt; {MAX_SAFE_POWER_MW} mW):</strong> Never exceed the Zener diode power rating! Lower the rheostat immediately to prevent thermal burnout.
                  </span>
                </div>
              ) : circuitState.isNearPowerLimit ? (
                <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Approaching the {MAX_SAFE_POWER_MW} mW Zener power limit — advance the rheostat carefully.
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
                data-testid="zd-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  validation.allowed
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-800/90'
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {ZENER_DIODE_TEXTS.addReadingButton} ({biasMode === 'reverse' ? 'Reverse' : 'Forward'})
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="zd-disabled-reason"
                    className="text-xs text-amber-300/95 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <div
                  role={statusMessage.type === 'info' ? 'status' : 'alert'}
                  data-testid="zd-status-message"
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
              {ZENER_DIODE_TEXTS.tableHeading}
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Reverse: {summary.distinctReverseCount} distinct (need ≥ {MIN_REVERSE_READINGS}, with ≥ {MIN_BREAKDOWN_POINTS} breakdown points ≥ {BREAKDOWN_CURRENT_THRESHOLD_MA.toFixed(0)} mA) · Forward: {summary.distinctForwardCount} recorded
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
          {/* Table A: Reverse Bias (Breakdown) */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
              <span className="text-xs font-semibold text-sky-300 font-mono">
                Table A: Reverse Bias — Zener Breakdown
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {reverseReadings.length} row{reverseReadings.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                    <th className="py-2 px-2.5">#</th>
                    <th className="py-2 px-2.5">V_r (V)</th>
                    <th className="py-2 px-2.5">I_r (mA)</th>
                    <th className="py-2 px-2.5">P (mW)</th>
                    <th className="py-2 px-2.5">R_dc</th>
                    <th className="py-2 px-2 text-right">Del</th>
                  </tr>
                </thead>
                <tbody data-testid="zd-reverse-tbody">
                  {reverseReadings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 px-3 text-center text-slate-500">
                        No reverse readings yet. Vary the rheostat across breakdown and click Add Reading.
                      </td>
                    </tr>
                  ) : (
                    reverseReadings.map((r, idx) => (
                      <tr
                        key={r.id}
                        className="border-b border-slate-800/60 text-slate-200 hover:bg-slate-800/35"
                      >
                        <td className="py-2 px-2.5 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-2.5 text-sky-300">{r.voltageV.toFixed(3)}</td>
                        <td className="py-2 px-2.5 text-cyan-300 font-semibold">
                          {r.currentMa.toFixed(2)}
                        </td>
                        <td className="py-2 px-2.5 text-amber-300">{r.powerMw.toFixed(1)}</td>
                        <td className="py-2 px-2.5 text-slate-300">{r.staticResistanceLabel}</td>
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

          {/* Table B: Forward Bias (Si Mode) */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-300 font-mono">
                Table B: Forward Bias — Normal Silicon Mode
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {forwardReadings.length} row{forwardReadings.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                    <th className="py-2 px-2.5">#</th>
                    <th className="py-2 px-2.5">V_f (V)</th>
                    <th className="py-2 px-2.5">I_f (mA)</th>
                    <th className="py-2 px-2.5">P (mW)</th>
                    <th className="py-2 px-2.5">R_dc</th>
                    <th className="py-2 px-2 text-right">Del</th>
                  </tr>
                </thead>
                <tbody data-testid="zd-forward-tbody">
                  {forwardReadings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 px-3 text-center text-slate-500">
                        Switch to Forward Bias to map the forward silicon curve in Quadrant I.
                      </td>
                    </tr>
                  ) : (
                    forwardReadings.map((r, idx) => (
                      <tr
                        key={r.id}
                        className="border-b border-slate-800/60 text-slate-200 hover:bg-slate-800/35"
                      >
                        <td className="py-2 px-2.5 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-2.5 text-sky-300">{r.voltageV.toFixed(3)}</td>
                        <td className="py-2 px-2.5 text-emerald-300 font-semibold">
                          {r.currentMa.toFixed(2)}
                        </td>
                        <td className="py-2 px-2.5 text-amber-300">{r.powerMw.toFixed(1)}</td>
                        <td className="py-2 px-2.5 text-slate-300">{r.staticResistanceLabel}</td>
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
        </div>

        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graph — Both-Sides Bipolar I vs V (Quadrant I Forward + Quadrant III Reverse) */}
      <ZenerDiodeGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={ZENER_DIODE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 5 distinct reverse readings */}
      <ResultSection
        readingsCount={summary.distinctReverseCount}
        minReadings={MIN_REVERSE_READINGS}
        locked={!resultUnlocked}
        lockReason={`Record at least ${MIN_BREAKDOWN_POINTS} reverse breakdown points with I_r ≥ ${BREAKDOWN_CURRENT_THRESHOLD_MA.toFixed(0)} mA (current: ${summary.distinctReverseCount}/${MIN_REVERSE_READINGS} reverse · ${summary.breakdownReverseCount}/${MIN_BREAKDOWN_POINTS} breakdown) to fit the breakdown tangent and unlock V_Z.`}
        requirementLabel="distinct reverse readings (including ≥ 2 breakdown points ≥ 5 mA)"
        items={[
          {
            label: 'Experimental Zener Voltage (V_Z)',
            value:
              resultUnlocked && summary.zenerVoltageV !== null
                ? `${summary.zenerVoltageV.toFixed(3)} V`
                : '—',
            subValue:
              resultUnlocked && summary.zenerErrorPercent !== null
                ? `Ref V_ref = ${STANDARD_ZENER_VOLTAGE_V.toFixed(2)} V · Error = |V_Z − V_ref| / V_ref = ${summary.zenerErrorPercent.toFixed(2)}%`
                : undefined,
            tone: 'amber',
            testId: 'zd-result-vz',
          },
          {
            label: 'Dynamic Zener Resistance (r_z = ΔV/ΔI)',
            value:
              resultUnlocked && summary.dynamicZenerResistanceOhm !== null
                ? `${summary.dynamicZenerResistanceOhm.toFixed(2)} Ω`
                : '—',
            subValue:
              resultUnlocked && summary.breakdownSlopeMaPerV !== null
                ? `Slope = ${summary.breakdownSlopeMaPerV.toFixed(1)} mA/V · R² = ${(summary.breakdownRSquared ?? 1).toFixed(4)}`
                : undefined,
            tone: 'emerald',
            testId: 'zd-result-rz',
          },
          {
            label: 'Reverse & Breakdown Progress',
            value: `${summary.distinctReverseCount}/${MIN_REVERSE_READINGS} Rev · ${summary.breakdownReverseCount}/${MIN_BREAKDOWN_POINTS} Brk`,
            subValue:
              resultUnlocked && summary.forwardKneeVoltageV !== null
                ? `${summary.distinctForwardCount} Fwd · Forward Knee V_f ≈ ${summary.forwardKneeVoltageV.toFixed(2)} V`
                : `${summary.distinctForwardCount} Fwd recorded`,
            tone: 'slate',
            testId: 'zd-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.zenerVoltageV !== null &&
          summary.dynamicZenerResistanceOhm !== null &&
          summary.zenerErrorPercent !== null ? (
            <p>
              <strong>Result Summary:</strong> From {summary.distinctReverseCount} distinct reverse-bias readings ({summary.breakdownReverseCount} breakdown points with I_r ≥ {BREAKDOWN_CURRENT_THRESHOLD_MA.toFixed(0)} mA), the silicon Zener diode blocks current below breakdown and then clamps voltage tightly at experimental breakdown voltage <strong>V_Z = {summary.zenerVoltageV.toFixed(3)} V</strong> (percentage error |V_Z − V_ref| / V_ref × 100% = {summary.zenerErrorPercent.toFixed(2)}% against standard reference V_ref = {STANDARD_ZENER_VOLTAGE_V.toFixed(2)} V) with low dynamic resistance <strong>r_z = {summary.dynamicZenerResistanceOhm.toFixed(2)} Ω</strong>, confirming its suitability as a voltage regulator within the {MAX_SAFE_POWER_MW} mW power rating.
              {summary.forwardKneeVoltageV !== null
                ? ` In forward bias (${summary.distinctForwardCount} distinct readings), it conducted like a standard silicon diode with knee voltage V_f(knee) = ${summary.forwardKneeVoltageV.toFixed(3)} V.`
                : ''}
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (highlighting Power Rating safety) */}
      <PrecautionsSection items={ZENER_DIODE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={ZENER_DIODE_TEXTS.vivaHeading}
        questions={ZENER_DIODE_VIVA}
      />
    </ExperimentShell>
  );
};
