import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Cpu,
  Gauge,
  Plus,
  Power,
  RotateCcw,
  Trash2,
  Zap,
} from 'lucide-react';
import { KIRCHHOFFS_LAWS_REPORT, KIRCHHOFFS_LAWS_TEXTS, KIRCHHOFFS_LAWS_VIVA } from '../data/content/kirchhoffs-laws';
import {
  BATTERY_E1_OPTIONS_V,
  BATTERY_E2_OPTIONS_V,
  DEFAULT_KIRCHHOFF_SETTINGS,
  KIRCHHOFF_AMMETER_NOISE_A,
  KIRCHHOFF_VOLTMETER_NOISE_V,
  KirchhoffReading,
  MIN_READINGS_FOR_KIRCHHOFF,
  RESISTOR_R1_OPTIONS_OHM,
  RESISTOR_R2_OPTIONS_OHM,
  RESISTOR_R3_OPTIONS_OHM,
  computeKirchhoffSummary,
  createKirchhoffReading,
  evaluateKirchhoffCircuit,
  isKirchhoffResultUnlocked,
  roundTo,
  validateKirchhoffReading,
} from '../utils/kirchhoffsLaws';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { KirchhoffsLawsSvg } from '../components/KirchhoffsLawsSvg';
import { KirchhoffsLawsGraphSection } from '../components/KirchhoffsLawsGraphSection';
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

interface KirchhoffsLawsPageProps {
  onBackHome: () => void;
}

const SLUG = 'kirchhoffs-laws';

export const KirchhoffsLawsPage: React.FC<KirchhoffsLawsPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        e1V: DEFAULT_KIRCHHOFF_SETTINGS.e1V as number,
        e2V: DEFAULT_KIRCHHOFF_SETTINGS.e2V as number,
        r1Ohm: DEFAULT_KIRCHHOFF_SETTINGS.r1Ohm as number,
        r2Ohm: DEFAULT_KIRCHHOFF_SETTINGS.r2Ohm as number,
        r3Ohm: DEFAULT_KIRCHHOFF_SETTINGS.r3Ohm as number,
      }),
    []
  );

  const [e1V, setE1V] = useState<number>(initialSettings.e1V);
  const [e2V, setE2V] = useState<number>(initialSettings.e2V);
  const [r1Ohm, setR1Ohm] = useState<number>(initialSettings.r1Ohm);
  const [r2Ohm, setR2Ohm] = useState<number>(initialSettings.r2Ohm);
  const [r3Ohm, setR3Ohm] = useState<number>(initialSettings.r3Ohm);
  // Circuit switch always starts OPEN for lab safety, including after reload
  const [keyClosed, setKeyClosed] = useState<boolean>(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<KirchhoffReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    e1V,
    e2V,
    r1Ohm,
    r2Ohm,
    r3Ohm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const state = useMemo(
    () =>
      evaluateKirchhoffCircuit({
        e1V,
        e2V,
        r1Ohm,
        r2Ohm,
        r3Ohm,
        keyClosed,
      }),
    [e1V, e2V, r1Ohm, r2Ohm, r3Ohm, keyClosed]
  );

  const liveValidation = useMemo(
    () => validateKirchhoffReading(state, readings),
    [state, readings]
  );

  const summary = useMemo(() => computeKirchhoffSummary(readings), [readings]);
  const resultUnlocked = isKirchhoffResultUnlocked(summary);

  const handleToggleKey = () => {
    setKeyClosed((prev) => !prev);
    setWarningMsg(null);
  };

  const handleResetCircuit = () => {
    setE1V(DEFAULT_KIRCHHOFF_SETTINGS.e1V);
    setE2V(DEFAULT_KIRCHHOFF_SETTINGS.e2V);
    setR1Ohm(DEFAULT_KIRCHHOFF_SETTINGS.r1Ohm);
    setR2Ohm(DEFAULT_KIRCHHOFF_SETTINGS.r2Ohm);
    setR3Ohm(DEFAULT_KIRCHHOFF_SETTINGS.r3Ohm);
    setKeyClosed(false);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateKirchhoffReading(state, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(null);
    const seq = nextSeqRef.current++;
    const id = `kl-${Date.now()}-${seq}`;
    const newRow = createKirchhoffReading(id, readings.length + 1, {
      e1V,
      e2V,
      r1Ohm,
      r2Ohm,
      r3Ohm,
    });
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

  // Step-by-step calculations from actual recorded readings (no summary/mean leakage before 3 distinct settings)
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const steps: CalculationStep[] = [];
    for (const r of readings) {
      const settingTag = `E₁=${r.e1V.toFixed(1)}V, E₂=${r.e2V.toFixed(1)}V | R₁=${r.r1Ohm}Ω, R₂=${r.r2Ohm}Ω, R₃=${r.r3Ohm}Ω`;
      steps.push({
        title: `Reading #${r.index} — Junction Rule KCL at Node B (${settingTag})`,
        expression: `I₂ + I₃ = ${r.i2A.toFixed(3)} + ${r.i3A.toFixed(3)} = ${r.i2PlusI3A.toFixed(3)} A  vs  I₁ = ${r.i1A.toFixed(3)} A  →  |I₁ − (I₂ + I₃)| / I₁ × 100%`,
        result: `ΔI = ${r.kclDiffA.toFixed(4)} A (${r.kclPercentDiff.toFixed(2)}%)`,
      });
      steps.push({
        title: `Reading #${r.index} — Loop Rule KVL (Loop 1 & Loop 2)`,
        expression: `Loop 1: +E₁ − V₁ − V₂ = ${r.e1V.toFixed(1)} − ${r.vR1V.toFixed(2)} − ${r.vR2V.toFixed(2)} = ${r.loop1SumV >= 0 ? '+' : ''}${r.loop1SumV.toFixed(2)} V (${r.loop1PercentDiff.toFixed(2)}%)  |  Loop 2: +V₂ − V₃ − E₂ = ${r.vR2V.toFixed(2)} − ${r.vR3V.toFixed(2)} − ${r.e2V.toFixed(1)} = ${r.loop2SumV >= 0 ? '+' : ''}${r.loop2SumV.toFixed(2)} V (${r.loop2PercentDiff.toFixed(2)}%)`,
        result: `ΣV₁ = ${r.loop1SumV.toFixed(2)} V, ΣV₂ = ${r.loop2SumV.toFixed(2)} V`,
      });
    }

    if (
      !resultUnlocked ||
      summary.meanKclPercentDiff === null ||
      summary.meanLoop1PercentDiff === null ||
      summary.meanLoop2PercentDiff === null ||
      summary.meanOverallKvlPercentDiff === null
    ) {
      steps.push({
        title: 'Overall KCL & KVL Verification Summary — Pending',
        expression: `Record at least ${MIN_READINGS_FOR_KIRCHHOFF} distinct battery/resistor circuit settings (current: ${summary.distinctCount}/${MIN_READINGS_FOR_KIRCHHOFF}) to unlock mean Junction % difference, mean Loop % difference, and the y = x graph reference line.`,
        result: 'Locked',
      });
      return steps;
    }

    steps.push({
      title: `Mean Junction Rule (KCL) Percentage Difference (${summary.distinctCount} distinct settings)`,
      expression: `Mean KCL % Diff = (1/${summary.distinctCount}) · Σ |I₁ − (I₂ + I₃)| / I₁ × 100%`,
      result: `${summary.meanKclPercentDiff.toFixed(2)}%`,
    });

    steps.push({
      title: `Mean Loop Rule (KVL) Percentage Difference (${summary.distinctCount} distinct settings)`,
      expression: `Loop 1 mean = ${summary.meanLoop1PercentDiff.toFixed(2)}%  ·  Loop 2 mean = ${summary.meanLoop2PercentDiff.toFixed(2)}%  ·  Overall KVL mean = (${summary.meanLoop1PercentDiff.toFixed(2)} + ${summary.meanLoop2PercentDiff.toFixed(2)}) / 2`,
      result: `${summary.meanOverallKvlPercentDiff.toFixed(2)}%`,
    });

    return steps;
  }, [readings, resultUnlocked, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.meanKclPercentDiff === null ||
      summary.meanOverallKvlPercentDiff === null ||
      summary.meanLoop1PercentDiff === null ||
      summary.meanLoop2PercentDiff === null
    ) {
      return [];
    }
    return [
      `Junction Rule (KCL: I₁ = I₂ + I₃): Mean percentage difference = ${summary.meanKclPercentDiff.toFixed(2)}% across ${summary.distinctCount} distinct settings (max |ΔI| = ${summary.maxKclDiffA?.toFixed(4)} A)`,
      `Loop Rule (KVL: ΣV = 0): Overall mean percentage difference = ${summary.meanOverallKvlPercentDiff.toFixed(2)}% (Loop 1: ${summary.meanLoop1PercentDiff.toFixed(2)}%, Loop 2: ${summary.meanLoop2PercentDiff.toFixed(2)}%)`,
    ];
  }, [resultUnlocked, summary]);

  // Direct PDF Report Graph Data
  const pdfAxisMax = useMemo(() => {
    if (readings.length === 0) return 0.6;
    const maxI = Math.max(...readings.map((r) => Math.max(r.i1A, r.i2PlusI3A)));
    return Math.max(0.2, roundTo(maxI * 1.15, 2));
  }, [readings]);

  const printGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Readings (I₂ + I₃, I₁)',
        kind: 'scatter',
        color: '#b45309',
        points: readings.map((r) => ({ x: r.i2PlusI3A, y: r.i1A })),
      },
    ];
    if (resultUnlocked && readings.length > 0) {
      series.push({
        name: 'Theoretical KCL Line: y = x (I₁ = I₂ + I₃)',
        kind: 'line',
        color: '#047857',
        points: [
          { x: 0, y: 0 },
          { x: pdfAxisMax, y: pdfAxisMax },
        ],
      });
    }
    return series;
  }, [readings, resultUnlocked, pdfAxisMax]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={KIRCHHOFFS_LAWS_TEXTS.title}
      subtitle={KIRCHHOFFS_LAWS_TEXTS.subtitle}
      printButtonLabel={KIRCHHOFFS_LAWS_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="I₁ = I₂ + I₃ (KCL)   ·   Loop 1: E₁ − V₁ − V₂ = 0   ·   Loop 2: V₂ − V₃ − E₂ = 0 (KVL)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="kl-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{KIRCHHOFFS_LAWS_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={KIRCHHOFFS_LAWS_TEXTS.title}
          subtitle={KIRCHHOFFS_LAWS_TEXTS.subtitle}
          tableHeading={KIRCHHOFFS_LAWS_TEXTS.tableHeading}
          content={KIRCHHOFFS_LAWS_REPORT}
          columns={[
            '#',
            'E₁, E₂ (V)',
            'R₁, R₂, R₃ (Ω)',
            'I₁ (A)',
            'I₂ (A)',
            'I₃ (A)',
            'I₂+I₃ (A)',
            'V₁, V₂, V₃ (V)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            `${r.e1V.toFixed(1)}, ${r.e2V.toFixed(1)}`,
            `${r.r1Ohm}, ${r.r2Ohm}, ${r.r3Ohm}`,
            r.i1A.toFixed(3),
            r.i2A.toFixed(3),
            r.i3A.toFixed(3),
            r.i2PlusI3A.toFixed(3),
            `${r.vR1V.toFixed(2)}, ${r.vR2V.toFixed(2)}, ${r.vR3V.toFixed(2)}`,
          ])}
          graph={{
            title: "Kirchhoff's Current Law Graph: I₁ (A) vs (I₂ + I₃) (A)",
            xLabel: 'Sum of Leaving Currents I₂ + I₃ (A)',
            yLabel: 'Entering Current I₁ (A)',
            xDomain: [0, pdfAxisMax],
            yDomain: [0, pdfAxisMax],
            emptyNote:
              'Record at least 3 distinct circuit settings to plot I₁ versus (I₂ + I₃) along the y = x reference line.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Mean Junction % Diff (KCL)',
              value:
                resultUnlocked && summary.meanKclPercentDiff !== null
                  ? `${summary.meanKclPercentDiff.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Mean Loop 1 % Diff (KVL)',
              value:
                resultUnlocked && summary.meanLoop1PercentDiff !== null
                  ? `${summary.meanLoop1PercentDiff.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Mean Loop 2 % Diff (KVL)',
              value:
                resultUnlocked && summary.meanLoop2PercentDiff !== null
                  ? `${summary.meanLoop2PercentDiff.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Overall Loop % Diff (KVL)',
              value:
                resultUnlocked && summary.meanOverallKvlPercentDiff !== null
                  ? `${summary.meanOverallKvlPercentDiff.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-sky-300">I₁ {state.i1A.toFixed(3)}A</span>
            <span className="text-sky-300">I₂ {state.i2A.toFixed(3)}A</span>
            <span className="text-sky-300">I₃ {state.i3A.toFixed(3)}A</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleKey}
              data-testid="kl-mobile-key"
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
              data-testid="kl-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{KIRCHHOFFS_LAWS_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Two-Loop Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {KIRCHHOFFS_LAWS_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Two loops · Two batteries (E₁, E₂) · Three resistors (R₁, R₂, R₃)
          </span>
        </div>

        <KirchhoffsLawsSvg state={state} />
      </section>

      {/* Section 2: Interactive Two-Loop Circuit Simulation */}
      <section id="simulation" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Interactive Simulation Controls
          </h2>
          <button
            type="button"
            onClick={handleResetCircuit}
            data-testid="kl-reset-circuit"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Circuit
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Live Branch Ammeter & Voltmeter Readouts (raw readings only — NO sums or % errors leaked!) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Series Ammeter Readings */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Gauge className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>Branch Ammeters (Series)</span>
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div>
                  <div className="text-[11px] text-slate-500">A₁ (I₁)</div>
                  <div
                    data-testid="kl-live-i1"
                    className="text-sm sm:text-base font-bold text-sky-300"
                  >
                    {state.i1A.toFixed(3)} A
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">A₂ (I₂)</div>
                  <div
                    data-testid="kl-live-i2"
                    className="text-sm sm:text-base font-bold text-sky-300"
                  >
                    {state.i2A.toFixed(3)} A
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">A₃ (I₃)</div>
                  <div
                    data-testid="kl-live-i3"
                    className="text-sm sm:text-base font-bold text-sky-300"
                  >
                    {state.i3A.toFixed(3)} A
                  </div>
                </div>
              </div>
            </div>

            {/* Parallel Voltmeter Readings */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Branch Voltmeter Drops (Parallel)</span>
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div>
                  <div className="text-[11px] text-slate-500">Across R₁</div>
                  <div
                    data-testid="kl-live-v1"
                    className="text-sm sm:text-base font-bold text-emerald-300"
                  >
                    {state.vR1V.toFixed(2)} V
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Across R₂</div>
                  <div
                    data-testid="kl-live-v2"
                    className="text-sm sm:text-base font-bold text-emerald-300"
                  >
                    {state.vR2V.toFixed(2)} V
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Across R₃</div>
                  <div
                    data-testid="kl-live-v3"
                    className="text-sm sm:text-base font-bold text-emerald-300"
                  >
                    {state.vR3V.toFixed(2)} V
                  </div>
                </div>
              </div>
            </div>

            {/* Main Circuit Switch K */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Main Circuit Switch (Key K)</span>
                <span
                  data-testid="kl-key-status"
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
                data-testid="kl-toggle-key"
                className={`mt-2 w-full inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  keyClosed
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {keyClosed ? 'Open Circuit Switch (OFF)' : 'Close Circuit Switch (ON)'}
              </button>
            </div>
          </div>

          {/* Two Battery Voltage Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <BatteryCharging className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Left Loop Battery (E₁)</span>
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  {e1V.toFixed(1)} V
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BATTERY_E1_OPTIONS_V.map((v) => {
                  const active = Math.abs(e1V - v) < 0.05;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setE1V(v);
                        setWarningMsg(null);
                      }}
                      data-testid={`kl-e1-${v}`}
                      aria-pressed={active}
                      className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      {v.toFixed(1)} V
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <BatteryCharging className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Right Loop Battery (E₂)</span>
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  {e2V.toFixed(1)} V
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BATTERY_E2_OPTIONS_V.map((v) => {
                  const active = Math.abs(e2V - v) < 0.05;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setE2V(v);
                        setWarningMsg(null);
                      }}
                      data-testid={`kl-e2-${v}`}
                      aria-pressed={active}
                      className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      {v.toFixed(1)} V
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Three Selectable Branch Resistors (R1, R2, R3) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* R1 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <Cpu className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <span>Left Resistor (R₁)</span>
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  {r1Ohm} Ω
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {RESISTOR_R1_OPTIONS_OHM.map((ohm) => {
                  const active = r1Ohm === ohm;
                  return (
                    <button
                      key={ohm}
                      type="button"
                      onClick={() => {
                        setR1Ohm(ohm);
                        setWarningMsg(null);
                      }}
                      data-testid={`kl-r1-${ohm}`}
                      aria-pressed={active}
                      className={`min-h-[38px] px-2 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {ohm} Ω
                    </button>
                  );
                })}
              </div>
            </div>

            {/* R2 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <Cpu className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <span>Center Resistor (R₂)</span>
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  {r2Ohm} Ω
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {RESISTOR_R2_OPTIONS_OHM.map((ohm) => {
                  const active = r2Ohm === ohm;
                  return (
                    <button
                      key={ohm}
                      type="button"
                      onClick={() => {
                        setR2Ohm(ohm);
                        setWarningMsg(null);
                      }}
                      data-testid={`kl-r2-${ohm}`}
                      aria-pressed={active}
                      className={`min-h-[38px] px-2 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {ohm} Ω
                    </button>
                  );
                })}
              </div>
            </div>

            {/* R3 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <Cpu className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <span>Right Resistor (R₃)</span>
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  {r3Ohm} Ω
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {RESISTOR_R3_OPTIONS_OHM.map((ohm) => {
                  const active = r3Ohm === ohm;
                  return (
                    <button
                      key={ohm}
                      type="button"
                      onClick={() => {
                        setR3Ohm(ohm);
                        setWarningMsg(null);
                      }}
                      data-testid={`kl-r3-${ohm}`}
                      aria-pressed={active}
                      className={`min-h-[38px] px-2 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {ohm} Ω
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Add Reading Action Row — never a silent dead button! */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="kl-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                liveValidation.allowed
                  ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {KIRCHHOFFS_LAWS_TEXTS.addReadingButton}
            </button>

            {!liveValidation.allowed &&
              liveValidation.warning &&
              !/duplicate|already recorded/i.test(liveValidation.warning) && (
                <span
                  data-testid="kl-add-disabled-reason"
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
              data-testid="kl-warning"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{warningMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Observation Data Table */}
      <section id="readings" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {KIRCHHOFFS_LAWS_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              Distinct settings: {summary.distinctCount}/{MIN_READINGS_FOR_KIRCHHOFF} min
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
              data-testid="kl-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1526] text-[11px] sm:text-xs font-mono tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Setting (E₁, E₂ | R₁, R₂, R₃)</th>
                  <th className="py-2.5 px-3">I₁ (A)</th>
                  <th className="py-2.5 px-3">I₂ (A)</th>
                  <th className="py-2.5 px-3">I₃ (A)</th>
                  <th className="py-2.5 px-3">I₂+I₃ (A)</th>
                  <th className="py-2.5 px-3">V₁, V₂, V₃ (V)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-xs sm:text-sm tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-7 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No readings recorded yet. Close Switch K, select battery and resistor values, and record at least {MIN_READINGS_FOR_KIRCHHOFF} distinct circuit settings.
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-3 text-slate-200 whitespace-nowrap">
                        {r.e1V.toFixed(1)}V, {r.e2V.toFixed(1)}V · {r.r1Ohm}/{r.r2Ohm}/{r.r3Ohm}Ω
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-amber-300">
                        {r.i1A.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.i2A.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.i3A.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-amber-300">
                        {r.i2PlusI3A.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300 whitespace-nowrap">
                        {r.vR1V.toFixed(2)}, {r.vR2V.toFixed(2)}, {r.vR3V.toFixed(2)}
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
            toleranceText={`±${KIRCHHOFF_AMMETER_NOISE_A.toFixed(3)} A ammeters, ±${KIRCHHOFF_VOLTMETER_NOISE_V.toFixed(2)} V voltmeter`}
          />
        </div>
      </section>

      {/* Section 4: Live Graph — I1 vs (I2 + I3) */}
      <KirchhoffsLawsGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={KIRCHHOFFS_LAWS_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Difference — strictly locked before 3 distinct settings */}
      <ResultSection
        readingsCount={summary.distinctCount}
        minReadings={MIN_READINGS_FOR_KIRCHHOFF}
        locked={!resultUnlocked}
        requirementLabel="Record at least 3 distinct battery/resistor circuit settings to unlock final KCL and KVL verification results."
        items={[
          {
            label: 'Junction % Diff (KCL)',
            value:
              resultUnlocked && summary.meanKclPercentDiff !== null
                ? `${summary.meanKclPercentDiff.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.maxKclDiffA !== null
                ? `(Max |I₁ − (I₂+I₃)| = ${summary.maxKclDiffA.toFixed(4)} A)`
                : undefined,
            tone: 'amber',
            testId: 'kl-result-kcl',
          },
          {
            label: 'Loop % Diff (KVL)',
            value:
              resultUnlocked && summary.meanOverallKvlPercentDiff !== null
                ? `${summary.meanOverallKvlPercentDiff.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked &&
              summary.meanLoop1PercentDiff !== null &&
              summary.meanLoop2PercentDiff !== null
                ? `(Loop 1: ${summary.meanLoop1PercentDiff.toFixed(2)}% · Loop 2: ${summary.meanLoop2PercentDiff.toFixed(2)}%)`
                : undefined,
            tone: 'emerald',
            testId: 'kl-result-kvl',
          },
          {
            label: 'Distinct Settings',
            value: `${summary.distinctCount}/${MIN_READINGS_FOR_KIRCHHOFF}`,
            tone: 'slate',
            testId: 'kl-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          summary.meanKclPercentDiff !== null &&
          summary.meanOverallKvlPercentDiff !== null &&
          summary.meanLoop1AbsResidualV !== null &&
          summary.meanLoop2AbsResidualV !== null ? (
            <p>
              <strong>Verification Summary:</strong> Across {summary.distinctCount} distinct two-loop circuit settings, the plotted I₁ versus (I₂ + I₃) points lie tightly along the y = x line with a mean Junction Rule (KCL) percentage difference of {summary.meanKclPercentDiff.toFixed(2)}%, verifying I₁ = I₂ + I₃ at Junction B. Around both closed loops, the algebraic sum of emfs and voltage drops settles near zero (mean |ΣV₁| = {summary.meanLoop1AbsResidualV.toFixed(3)} V in Loop 1, mean |ΣV₂| = {summary.meanLoop2AbsResidualV.toFixed(3)} V in Loop 2, overall KVL percentage difference {summary.meanOverallKvlPercentDiff.toFixed(2)}%), confirming Kirchhoff&apos;s Voltage Law (ΣV = 0) within instrument tolerance.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={KIRCHHOFFS_LAWS_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={KIRCHHOFFS_LAWS_TEXTS.vivaHeading}
        questions={KIRCHHOFFS_LAWS_VIVA}
      />
    </ExperimentShell>
  );
};
