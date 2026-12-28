import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { OdeRungeKuttaGraph } from '../components/OdeRungeKuttaGraph';
import { OdeRungeKuttaSvg } from '../components/OdeRungeKuttaSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  ODE_RK_PRECAUTIONS,
  ODE_RK_REPORT,
  ODE_RK_TEXTS,
  ODE_RK_VIVA,
} from '../data/content/ode-runge-kutta';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  ODE_MIN_READINGS,
  ODE_PRESETS,
  ODE_PRESET_LIST,
  ODE_STEP_PRESETS,
  OdePresetId,
  OdeReading,
  computeOdeLiveState,
  computeOdeSummary,
  createOdeReading,
  makeOdeSetupSignature,
  validateOdeReading,
} from '../utils/odeRungeKutta';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'ode-runge-kutta';

export const OdeRungeKuttaPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<OdeReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}-${r.x.toFixed(5)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        presetId: 'expGrowth' as OdePresetId,
        expression: readings[0]?.expression ?? ODE_PRESETS.expGrowth.expression,
        x0: readings[0]?.x0 ?? ODE_PRESETS.expGrowth.x0,
        y0: readings[0]?.y0 ?? ODE_PRESETS.expGrowth.y0,
        xFinal: readings[0]?.xFinal ?? ODE_PRESETS.expGrowth.xFinal,
        stepH: readings[0]?.stepH ?? ODE_PRESETS.expGrowth.defaultH,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Integrator Workbench ALWAYS starts Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [presetId, setPresetId] = useState<OdePresetId>(initialSettings.presetId);
  const [expression, setExpression] = useState<string>(initialSettings.expression);
  const [x0, setX0] = useState<number>(initialSettings.x0);
  const [y0, setY0] = useState<number>(initialSettings.y0);
  const [xFinal, setXFinal] = useState<number>(initialSettings.xFinal);
  const [stepH, setStepH] = useState<number>(initialSettings.stepH);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { presetId, expression, x0, y0, xFinal, stepH });

  const live = useMemo(
    () =>
      computeOdeLiveState({
        powerOn,
        presetId,
        expression,
        x0,
        y0,
        xFinal,
        stepH,
        activeStepIndex,
      }),
    [powerOn, presetId, expression, x0, y0, xFinal, stepH, activeStepIndex]
  );

  const currentSig = useMemo(
    () => makeOdeSetupSignature(expression, x0, y0, xFinal, stepH),
    [expression, x0, y0, xFinal, stepH]
  );

  const validation = useMemo(() => validateOdeReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeOdeSummary(readings, currentSig),
    [readings, currentSig]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `ODE Integrator ON — dy/dx = ${expression.trim()}, y(${x0}) = ${y0}, h = ${stepH}.`
          : 'ODE Integrator Workbench switched OFF.'
      );
      return next;
    });
  };

  const handleSelectPreset = (id: Exclude<OdePresetId, 'custom'>) => {
    const p = ODE_PRESETS[id];
    setPresetId(id);
    setExpression(p.expression);
    setX0(p.x0);
    setY0(p.y0);
    setXFinal(p.xFinal);
    setStepH(p.defaultH);
    setActiveStepIndex(1);
    const nextSig = makeOdeSetupSignature(p.expression, p.x0, p.y0, p.xFinal, p.defaultH);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'ODE setup changed after recording. Existing steps and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Loaded ${p.label} · Exact: ${p.exactLabel}`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedSetup) {
      const rs = summary.recordedSetup;
      const matched = ODE_PRESET_LIST.find((p) => p.expression === rs.expression);
      setPresetId(matched ? matched.id : 'custom');
      setExpression(rs.expression);
      setX0(rs.x0);
      setY0(rs.y0);
      setXFinal(rs.xFinal);
      setStepH(rs.stepH);
      setStatusMessage(
        `Restored recorded ODE setup: dy/dx = ${rs.expression}, y(${rs.x0}) = ${rs.y0}, h = ${rs.stepH}.`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record step yet.');
      return;
    }
    const row = createOdeReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded Step n = ${row.stepIndex} (x = ${row.x.toFixed(2)}): Euler y = ${row.eulerY.toFixed(5)}, RK4 y = ${row.rk4Y.toFixed(5)}${row.exactY !== null ? `, Exact = ${row.exactY.toFixed(5)}` : ''}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed ODE trajectory point.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setActiveStepIndex(1);
    setStatusMessage('Cleared all ODE trajectory readings.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setActiveStepIndex(1);
    setStatusMessage('ODE workbench reset. Power is OFF.');
  };

  const activeSetup = summary.recordedSetup ?? { expression: expression.trim(), x0, y0, xFinal, stepH };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0) return [];
    const stepped = summary.sortedReadings.filter((r) => r.stepIndex > 0 && r.k1 !== null);
    const sample = stepped[stepped.length - 1] ?? summary.sortedReadings[summary.sortedReadings.length - 1];
    const steps: CalculationStep[] = [];

    if (
      sample.prevX !== null &&
      sample.prevEulerY !== null &&
      sample.prevRk4Y !== null &&
      sample.eulerSlope !== null &&
      sample.k1 !== null &&
      sample.k2 !== null &&
      sample.k3 !== null &&
      sample.k4 !== null
    ) {
      steps.push({
        title: `1. Euler Method Step (x = ${sample.prevX.toFixed(2)} → ${sample.x.toFixed(2)}, h = ${sample.stepH})`,
        expression: `y_Euler = y_{n−1} + h·f(x_{n−1}, y_{n−1}) = ${sample.prevEulerY.toFixed(6)} + ${sample.stepH} × (${sample.eulerSlope.toFixed(6)})`,
        result: `${sample.eulerY.toFixed(6)}${sample.eulerPctError !== null ? `  (${sample.eulerPctError.toFixed(3)}% error)` : ''}`,
      });
      steps.push({
        title: `2. RK4 Four Slope Increments at Step n = ${sample.stepIndex}`,
        expression: `k₁ = ${sample.k1.toFixed(6)},  k₂ = ${sample.k2.toFixed(6)},  k₃ = ${sample.k3.toFixed(6)},  k₄ = ${sample.k4.toFixed(6)}`,
        result: `Weighted Δy = (${sample.k1.toFixed(5)} + 2·${sample.k2.toFixed(5)} + 2·${sample.k3.toFixed(5)} + ${sample.k4.toFixed(5)}) / 6 = ${((sample.k1 + 2 * sample.k2 + 2 * sample.k3 + sample.k4) / 6).toFixed(6)}`,
      });
      steps.push({
        title: `3. RK4 Updated Solution y_RK4(${sample.x.toFixed(2)})`,
        expression: `y_RK4 = ${sample.prevRk4Y.toFixed(6)} + Δy`,
        result: `${sample.rk4Y.toFixed(6)}${sample.exactY !== null ? `  vs Exact = ${sample.exactY.toFixed(6)} (${sample.rk4PctError!.toFixed(4)}% error)` : ''}`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.meanEulerPctError !== null &&
      summary.meanRk4PctError !== null &&
      summary.maxEulerAbsError !== null &&
      summary.maxRk4AbsError !== null
    ) {
      steps.push({
        title: `${steps.length + 1}. Euler vs RK4 Global Error Comparison (${summary.distinctReadingsCount} Distinct Steps)`,
        expression: `Max |Err_Euler| = ${summary.maxEulerAbsError.toFixed(6)} (Mean ${summary.meanEulerPctError.toFixed(3)}%)  vs  Max |Err_RK4| = ${summary.maxRk4AbsError.toFixed(6)} (Mean ${summary.meanRk4PctError.toFixed(4)}%)`,
        result:
          summary.rk4ImprovementFactor !== null
            ? `RK4 is ${summary.rk4ImprovementFactor}× closer to Exact`
            : 'RK4 matches Exact to precision',
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || !summary.finalPoint || summary.meanRk4PctError === null || summary.meanEulerPctError === null) {
      return [];
    }
    return [
      `At x = ${summary.finalPoint.x.toFixed(2)} (h = ${activeSetup.stepH}): RK4 = ${summary.finalPoint.rk4Y.toFixed(6)}, Euler = ${summary.finalPoint.eulerY.toFixed(6)}${summary.finalPoint.exactY !== null ? `, Exact = ${summary.finalPoint.exactY.toFixed(6)}` : ''}.`,
      `Mean percentage error across recorded steps: RK4 = ${summary.meanRk4PctError.toFixed(4)}% vs Euler = ${summary.meanEulerPctError.toFixed(3)}%.`,
    ];
  }, [summary, activeSetup.stepH]);

  const reportTableHeaders = [
    'Step n',
    'x',
    'Euler y',
    'RK4 y',
    'Exact y',
    '|Err Euler|',
    '|Err RK4|',
    'RK4 % Err',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    String(r.stepIndex),
    r.x.toFixed(2),
    r.eulerY.toFixed(6),
    r.rk4Y.toFixed(6),
    r.exactY !== null ? r.exactY.toFixed(6) : '—',
    r.eulerAbsError !== null ? r.eulerAbsError.toFixed(6) : '—',
    r.rk4AbsError !== null ? r.rk4AbsError.toFixed(6) : '—',
    r.rk4PctError !== null ? `${r.rk4PctError.toFixed(4)}%` : '—',
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [
      {
        name: 'Euler y(x)',
        kind: 'line',
        color: '#0284c7',
        points: summary.sortedReadings.map((r) => ({ x: r.x, y: r.eulerY })),
      },
      {
        name: 'RK4 y(x)',
        kind: 'line',
        color: '#059669',
        points: summary.sortedReadings.map((r) => ({ x: r.x, y: r.rk4Y })),
      },
    ];
    const ex = summary.sortedReadings.filter((r) => r.exactY !== null);
    if (ex.length >= 2) {
      series.push({
        name: 'Exact y(x)',
        kind: 'line',
        color: '#d97706',
        points: ex.map((r) => ({ x: r.x, y: r.exactY! })),
      });
    }
    return {
      title: `ODE Solution y(x) vs x — dy/dx = ${activeSetup.expression} (h = ${activeSetup.stepH})`,
      xLabel: 'x',
      yLabel: 'y(x)',
      series,
    };
  }, [summary.sortedReadings, activeSetup.expression, activeSetup.stepH]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ONLINE' : 'OFF'}
        </span>
        <span className="text-sky-300">
          n={live.activeStepIndex}/{live.totalSteps} · h={stepH}
        </span>
        <span className="text-emerald-300">
          {powerOn && live.currentPoint ? `RK4 ${live.currentPoint.rk4Y.toFixed(3)}` : '—'}
        </span>
        <span className="text-slate-300" data-testid="ode-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setActiveStepIndex((s) => Math.min(live.totalSteps, s + 1))}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          Next x
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record x={live.currentPoint ? live.currentPoint.x.toFixed(2) : (x0 + activeStepIndex * stepH).toFixed(2)}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Ordinary Differential Equation: Runge-Kutta Method"
      subtitle="Solving First-Order ODE dy/dx = f(x, y) by Euler’s Method & 4th-Order Runge-Kutta (RK4)"
      footerFormula={ODE_RK_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="ode-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {ODE_RK_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Ordinary Differential Equation: Runge-Kutta Method"
          subtitle={`dy/dx = ${activeSetup.expression} · y(${activeSetup.x0}) = ${activeSetup.y0} · h = ${activeSetup.stepH}`}
          tableHeading="Observation Table: Euler, RK4 & Exact ODE Solutions"
          content={ODE_RK_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.meanRk4PctError !== null && summary.meanEulerPctError !== null
              ? [
                  {
                    label: 'Mean Percentage Error (RK4 vs Euler)',
                    value: `RK4: ${summary.meanRk4PctError.toFixed(4)}% vs Euler: ${summary.meanEulerPctError.toFixed(3)}%`,
                  },
                  {
                    label: 'Accuracy Comparison',
                    value:
                      summary.rk4ImprovementFactor !== null
                        ? `RK4 is ${summary.rk4ImprovementFactor}× closer to Exact (max |Err| ${summary.maxRk4AbsError!.toFixed(6)} vs ${summary.maxEulerAbsError!.toFixed(6)})`
                        : 'RK4 matches Exact to precision',
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct x steps to compare Euler and RK4 accuracy.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <OdeRungeKuttaSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              ODE Solver Controls — Equation dy/dx = f(x, y), IVP, Step h & Marching
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Workbench
          </button>
        </div>

        {/* Row 1: Power + ODE Presets + Custom Expression */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. ODE Integrator Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="ode-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Integrator Power ON' : 'Integrator Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="ode-expr-input" className="block text-xs font-mono text-slate-400">
              2. Differential Equation dy/dx = f(x, y) — Preset or Custom
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {ODE_PRESET_LIST.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p.id)}
                  data-testid={`ode-preset-${p.id}`}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    presetId === p.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  dy/dx = {p.expression}
                </button>
              ))}
            </div>
            <input
              id="ode-expr-input"
              type="text"
              value={expression}
              onChange={(e) => {
                setPresetId('custom');
                setExpression(e.target.value);
              }}
              data-testid="ode-expr-input"
              placeholder="e.g. y, -0.8*y, x + y, 2 - y"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="ode-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                ODE setup changed after recording {summary.totalReadings} step(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result stay visible and
                frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="ode-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Initial Condition (x0, y0), Final x_f, Step Size h */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-400 block">Initial x₀</span>
              <input
                type="number"
                step="0.1"
                value={x0}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v)) setX0(v);
                }}
                data-testid="ode-x0-input"
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 block">Initial y₀</span>
              <input
                type="number"
                step="0.5"
                value={y0}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v)) setY0(v);
                }}
                data-testid="ode-y0-input"
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 block">Final x_f</span>
              <input
                type="number"
                step="0.2"
                value={xFinal}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v)) setXFinal(v);
                }}
                data-testid="ode-xf-input"
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2 text-slate-100"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>3. Integration Step Size h</span>
              <span className="text-amber-300 font-bold" data-testid="ode-h-val">
                h = {stepH} ({live.totalSteps} steps)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ODE_STEP_PRESETS.map((hv) => (
                <button
                  key={hv}
                  type="button"
                  onClick={() => {
                    setStepH(hv);
                    setActiveStepIndex(1);
                  }}
                  data-testid={`ode-h-preset-${hv}`}
                  className={`px-3 py-1.5 rounded text-xs font-mono font-bold border cursor-pointer transition-colors ${
                    Math.abs(stepH - hv) < 1e-6
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  h = {hv}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Interactive Step Marcher */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="ode-step-slider" className="text-slate-300 font-semibold">
              4. March Integration Step Index n (0 to {live.totalSteps})
            </label>
            <span className="text-emerald-300 font-bold" data-testid="ode-step-label">
              Step n = {live.activeStepIndex} → x ={' '}
              {live.currentPoint ? live.currentPoint.x.toFixed(2) : (x0 + live.activeStepIndex * stepH).toFixed(2)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveStepIndex((s) => Math.max(0, s - 1))}
              data-testid="ode-prev-step"
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-mono inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <input
              id="ode-step-slider"
              type="range"
              min={0}
              max={Math.max(1, live.totalSteps)}
              step={1}
              value={live.activeStepIndex}
              onChange={(e) => setActiveStepIndex(Number(e.target.value))}
              data-testid="ode-step-slider"
              className="flex-1 accent-emerald-400 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setActiveStepIndex((s) => Math.min(live.totalSteps, s + 1))}
              data-testid="ode-next-step"
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-mono inline-flex items-center gap-1 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Status / Gate Notice */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="ode-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="ode-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="ode-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Step n = {live.activeStepIndex} (x ={' '}
            {live.currentPoint ? live.currentPoint.x.toFixed(2) : (x0 + live.activeStepIndex * stepH).toFixed(2)})
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="ode-readings-progress">
            Recorded steps:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {ODE_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — dy/dx = {activeSetup.expression} (h = {activeSetup.stepH})
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="ode-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Step n</th>
                  <th className="py-2.5 px-3">x</th>
                  <th className="py-2.5 px-3">Euler y</th>
                  <th className="py-2.5 px-3">RK4 y</th>
                  <th className="py-2.5 px-3">Exact y</th>
                  <th className="py-2.5 px-3">|Err Euler|</th>
                  <th className="py-2.5 px-3">|Err RK4|</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No steps recorded yet. Switch the ODE Integrator ON and record at least 3 distinct x steps across [x₀, x_f].
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-300 font-bold">{r.stepIndex}</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.x.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-300">{r.eulerY.toFixed(6)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.rk4Y.toFixed(6)}</td>
                      <td className="py-2 px-3 text-amber-200">
                        {r.exactY !== null ? r.exactY.toFixed(6) : '—'}
                      </td>
                      <td className="py-2 px-3 text-rose-300">
                        {r.eulerAbsError !== null ? r.eulerAbsError.toFixed(6) : '—'}
                      </td>
                      <td className="py-2 px-3 text-emerald-200">
                        {r.rk4AbsError !== null ? r.rk4AbsError.toFixed(6) : '—'}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete step reading at x = ${r.x.toFixed(2)}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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
      </section>

      {/* Live Dual Graphs */}
      <OdeRungeKuttaGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={ODE_RK_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch the ODE Integrator ON and record at least 3 distinct x steps to compare Euler and 4th-order Runge-Kutta calculations."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={ODE_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct integration x steps"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Recorded steps and
              Result stay visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'RK4 vs Euler Mean Percentage Error',
            value:
              summary.isUnlocked &&
              summary.meanRk4PctError !== null &&
              summary.meanEulerPctError !== null
                ? `RK4: ${summary.meanRk4PctError.toFixed(4)}% vs Euler: ${summary.meanEulerPctError.toFixed(3)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.maxRk4AbsError !== null && summary.maxEulerAbsError !== null
                ? `Max |Err| → RK4: ${summary.maxRk4AbsError.toFixed(6)} · Euler: ${summary.maxEulerAbsError.toFixed(6)}`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'ode-result-error',
          },
          {
            label: 'RK4 Accuracy Advantage',
            value:
              summary.isUnlocked
                ? summary.rk4ImprovementFactor !== null
                  ? `${summary.rk4ImprovementFactor}× Closer to Exact`
                  : 'Exact Precision Match'
                : '—',
            subValue:
              summary.isUnlocked && summary.finalPoint
                ? `At x = ${summary.finalPoint.x.toFixed(2)}: RK4 = ${summary.finalPoint.rk4Y.toFixed(5)} vs Euler = ${summary.finalPoint.eulerY.toFixed(5)}`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'ode-result-factor',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.meanRk4PctError !== null &&
          summary.meanEulerPctError !== null ? (
            <p>
              <strong className="text-slate-100">Euler vs RK4 Comparison:</strong> Across{' '}
              {summary.distinctReadingsCount} recorded steps for dy/dx = {activeSetup.expression} at
              step size h = {activeSetup.stepH}, the 4th-order Runge-Kutta (RK4) solution stayed far
              closer to the exact curve (mean error {summary.meanRk4PctError.toFixed(4)}%) than
              Euler’s first-order method (mean error {summary.meanEulerPctError.toFixed(3)}%),
              confirming O(h⁴) versus O(h) global accuracy.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={ODE_RK_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Ordinary Differential Equation: Runge-Kutta Method"
        questions={ODE_RK_VIVA}
      />
    </ExperimentShell>
  );
};
