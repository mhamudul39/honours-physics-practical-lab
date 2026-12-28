import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RefreshCw,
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
import { NumDiffInterpGraph } from '../components/NumDiffInterpGraph';
import { NumDiffInterpSvg } from '../components/NumDiffInterpSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  NUM_DIFF_PRECAUTIONS,
  NUM_DIFF_REPORT,
  NUM_DIFF_TEXTS,
  NUM_DIFF_VIVA,
} from '../data/content/numerical-differentiation-interpolation';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  InterpolationNode,
  NUM_DIFF_MIN_READINGS,
  NUM_FUNC_PRESETS,
  NUM_FUNC_PRESET_LIST,
  NUM_STEP_PRESETS,
  NumDiffInterpReading,
  NumFuncPresetId,
  buildNodesForExpression,
  computeNumDiffInterpLiveState,
  computeNumDiffInterpSummary,
  createNumDiffInterpReading,
  validateNumDiffInterpReading,
} from '../utils/numDiffInterp';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'numerical-differentiation-interpolation';

export const NumDiffInterpPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<NumDiffInterpReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}-${r.stepH.toFixed(5)}`,
    }
  );

  const defaultNodes = useMemo(
    () => buildNodesForExpression(NUM_FUNC_PRESETS.sin.expression, NUM_FUNC_PRESETS.sin.defaultNodesX),
    []
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        presetId: 'sin' as NumFuncPresetId,
        expression: readings[0]?.expression ?? NUM_FUNC_PRESETS.sin.expression,
        xPoint: readings[0]?.xPoint ?? NUM_FUNC_PRESETS.sin.defaultX,
        nodes: defaultNodes,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workbench ALWAYS starts Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [presetId, setPresetId] = useState<NumFuncPresetId>(initialSettings.presetId);
  const [expression, setExpression] = useState<string>(initialSettings.expression);
  const [xPoint, setXPoint] = useState<number>(initialSettings.xPoint);
  const [stepH, setStepH] = useState<number>(0.1);
  const [nodes, setNodes] = useState<InterpolationNode[]>(
    Array.isArray(initialSettings.nodes) && initialSettings.nodes.length >= 2
      ? initialSettings.nodes
      : defaultNodes
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { presetId, expression, xPoint, nodes });

  const live = useMemo(
    () => computeNumDiffInterpLiveState({ powerOn, presetId, expression, xPoint, stepH, nodes }),
    [powerOn, presetId, expression, xPoint, stepH, nodes]
  );

  const validation = useMemo(
    () => validateNumDiffInterpReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeNumDiffInterpSummary(readings, expression, xPoint),
    [readings, expression, xPoint]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Computation Workbench ON — evaluating f(x) = ${expression.trim()} at x = ${xPoint.toFixed(2)}, h = ${stepH}.`
          : 'Computation Workbench switched OFF.'
      );
      return next;
    });
  };

  const handleSelectPreset = (id: Exclude<NumFuncPresetId, 'custom'>) => {
    const spec = NUM_FUNC_PRESETS[id];
    setPresetId(id);
    setExpression(spec.expression);
    setXPoint(spec.defaultX);
    setNodes(buildNodesForExpression(spec.expression, spec.defaultNodesX));
    if (readings.length > 0 && readings[0].expression !== spec.expression) {
      setStatusMessage(
        'Function changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Loaded preset ${spec.label} with 5 synchronized interpolation nodes.`);
    }
  };

  const handleExpressionChange = (nextExpr: string) => {
    setPresetId('custom');
    setExpression(nextExpr);
  };

  const handleSyncNodesToFunction = () => {
    const xs = nodes.map((n) => n.x);
    setNodes(buildNodesForExpression(expression, xs));
    setStatusMessage(`Synchronized all ${xs.length} data points y_i = f(x_i) for ${expression.trim()}.`);
  };

  const handleUpdateNode = (idx: number, field: 'x' | 'y', raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    setNodes((prev) => prev.map((n, i) => (i === idx ? { ...n, [field]: num } : n)));
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedExpression !== null && summary.recordedXPoint !== null) {
      const matched = NUM_FUNC_PRESET_LIST.find((p) => p.expression === summary.recordedExpression);
      setPresetId(matched ? matched.id : 'custom');
      setExpression(summary.recordedExpression);
      setXPoint(summary.recordedXPoint);
      setNodes(
        buildNodesForExpression(
          summary.recordedExpression,
          matched ? matched.defaultNodesX : nodes.map((n) => n.x)
        )
      );
      setStatusMessage(
        `Restored recorded setup: f(x) = ${summary.recordedExpression} at x = ${summary.recordedXPoint.toFixed(2)}.`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createNumDiffInterpReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded h = ${row.stepH} → Forward D_f = ${row.forwardDiff.toFixed(5)} (${row.forwardPctError.toFixed(3)}% err), Central D_c = ${row.centralDiff.toFixed(5)} (${row.centralPctError.toFixed(3)}% err), P(x) = ${row.lagrangeValue.toFixed(5)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed step-size reading row.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all differentiation and interpolation readings.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setStepH(0.1);
    setStatusMessage('Computation workbench reset. Power is OFF.');
  };

  const activeExpr = summary.recordedExpression ?? expression.trim();
  const activeX = summary.recordedXPoint ?? xPoint;

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0) return [];
    const best = summary.bestCentralReading ?? summary.sortedReadings[0];
    const coarse = summary.sortedReadings[summary.sortedReadings.length - 1];

    const steps: CalculationStep[] = [
      {
        title: `1. Forward Finite Difference at Smallest Recorded h = ${best.stepH}`,
        expression: `D_f = [f(${best.xPoint.toFixed(2)} + ${best.stepH}) − f(${best.xPoint.toFixed(2)})] / ${best.stepH} = (${best.fxPlusH.toFixed(6)} − ${best.fx.toFixed(6)}) / ${best.stepH}`,
        result: `${best.forwardDiff.toFixed(6)}  (|Err_f| = ${best.forwardAbsError.toFixed(6)}, ${best.forwardPctError.toFixed(3)}%)`,
      },
      {
        title: `2. Central Finite Difference at h = ${best.stepH}`,
        expression: `D_c = [f(x + h) − f(x − h)] / (2h) = (${best.fxPlusH.toFixed(6)} − ${best.fxMinusH.toFixed(6)}) / ${(2 * best.stepH).toFixed(4)}`,
        result: `${best.centralDiff.toFixed(6)}  (|Err_c| = ${best.centralAbsError.toFixed(6)}, ${best.centralPctError.toFixed(3)}%)`,
      },
      {
        title: `3. Lagrange Polynomial Interpolation P_n(${best.xPoint.toFixed(2)})`,
        expression: `P_n(${best.xPoint.toFixed(2)}) = Σ y_i · Π_{j≠i} (${best.xPoint.toFixed(2)} − x_j)/(x_i − x_j) vs Exact f(${best.xPoint.toFixed(2)}) = ${best.fx.toFixed(6)}`,
        result: `${best.lagrangeValue.toFixed(6)}  (|P − f| = ${best.interpAbsError.toFixed(6)}, ${best.interpPctError.toFixed(3)}%)`,
      },
    ];

    if (summary.sortedReadings.length >= 2 && coarse.stepH > best.stepH) {
      const hRatio = coarse.stepH / best.stepH;
      const errRatio =
        best.centralAbsError > 1e-9
          ? coarse.centralAbsError / best.centralAbsError
          : null;
      steps.push({
        title: `4. Convergence Order Check (h = ${coarse.stepH} → h = ${best.stepH}, ratio ${hRatio.toFixed(1)}×)`,
        expression: `Central error dropped from ${coarse.centralAbsError.toFixed(6)} to ${best.centralAbsError.toFixed(6)} (expected ~${(hRatio * hRatio).toFixed(1)}× reduction for O(h²))`,
        result: errRatio !== null ? `${errRatio.toFixed(1)}× smaller` : 'Near exact precision',
      });
    }

    if (summary.isUnlocked && summary.meanCentralPctError !== null && summary.meanForwardPctError !== null) {
      steps.push({
        title: `${steps.length + 1}. Mean Derivative Percentage Errors (${summary.distinctReadingsCount} Distinct Step Sizes)`,
        expression: `Mean Forward % Error = ${summary.meanForwardPctError.toFixed(3)}%  ·  Mean Central % Error = ${summary.meanCentralPctError.toFixed(3)}%`,
        result: `Central beats Forward by ${(summary.meanForwardPctError / Math.max(1e-6, summary.meanCentralPctError)).toFixed(1)}×`,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || !summary.bestCentralReading || summary.latestInterpPctError === null) {
      return [];
    }
    return [
      `Best Central Difference at h = ${summary.bestCentralReading.stepH}: D_c = ${summary.bestCentralReading.centralDiff.toFixed(6)} vs exact f′(${activeX.toFixed(2)}) = ${summary.bestCentralReading.exactDeriv.toFixed(6)} (${summary.bestCentralReading.centralPctError.toFixed(3)}% error).`,
      `Lagrange Interpolation at x = ${activeX.toFixed(2)}: P_n(x) = ${summary.latestInterpValue!.toFixed(6)} vs f(x) = ${summary.exactFxAtRecordedX!.toFixed(6)} (${summary.latestInterpPctError.toFixed(3)}% error).`,
    ];
  }, [summary, activeX]);

  const reportTableHeaders = [
    'Step h',
    'Forward D_f',
    'Central D_c',
    'Exact f′(x)',
    '|Err_f|',
    '|Err_c|',
    'Lagrange P(x)',
    'Interp % Err',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    String(r.stepH),
    r.forwardDiff.toFixed(6),
    r.centralDiff.toFixed(6),
    r.exactDeriv.toFixed(6),
    r.forwardAbsError.toFixed(6),
    r.centralAbsError.toFixed(6),
    r.lagrangeValue.toFixed(6),
    `${r.interpPctError.toFixed(3)}%`,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Finite-Difference Error vs Step Size h — f(x) = ${activeExpr} at x = ${activeX.toFixed(2)}`,
      xLabel: 'Step Size h',
      yLabel: 'Absolute Error |D(h) − f′(x)|',
      series: [
        {
          name: 'Forward Error O(h)',
          kind: 'line',
          color: '#0284c7',
          points: summary.sortedReadings.map((r) => ({ x: r.stepH, y: r.forwardAbsError })),
        },
        {
          name: 'Central Error O(h²)',
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({ x: r.stepH, y: r.centralAbsError })),
        },
      ],
    };
  }, [summary.sortedReadings, activeExpr, activeX]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ONLINE' : 'OFF'}
        </span>
        <span className="text-sky-300">
          x={xPoint.toFixed(2)} · h={stepH}
        </span>
        <span className="text-emerald-300">
          {powerOn && live.centralDiff !== null ? `D_c ${live.centralDiff.toFixed(4)}` : '—'}
        </span>
        <span className="text-slate-300" data-testid="numdiff-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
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
          + Record (h = {stepH})
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Numerical Differentiation and Interpolation"
      subtitle="Forward & Central Finite Differences and Lagrange Polynomial Interpolation"
      footerFormula={NUM_DIFF_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="numdiff-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {NUM_DIFF_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Numerical Differentiation and Interpolation"
          subtitle={`Target f(x) = ${activeExpr} · Evaluation Point x = ${activeX.toFixed(2)}`}
          tableHeading="Observation Table: Finite-Difference Derivatives & Lagrange Interpolation"
          content={NUM_DIFF_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.bestCentralReading && summary.latestInterpPctError !== null
              ? [
                  {
                    label: 'Best Central Difference Derivative Error',
                    value: `${summary.bestCentralReading.centralPctError.toFixed(3)}% (D_c = ${summary.bestCentralReading.centralDiff.toFixed(6)} at h = ${summary.bestCentralReading.stepH})`,
                  },
                  {
                    label: 'Lagrange Interpolation Accuracy',
                    value: `${(100 - summary.latestInterpPctError).toFixed(3)}% (${summary.latestInterpPctError.toFixed(3)}% error · P(x) = ${summary.latestInterpValue!.toFixed(6)})`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct step sizes h to evaluate derivative and interpolation accuracy.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <NumDiffInterpSvg live={live} />
      </section>

      {/* Interactive Workbench Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Numerical Workbench Controls — Function f(x), Point x, Step h & Data Points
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

        {/* Row 1: Power + Function Presets + Custom Expression */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Computation Workbench Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="numdiff-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Workbench Power ON' : 'Workbench Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="numdiff-expr-input" className="block text-xs font-mono text-slate-400">
              2. Target Function f(x) — Choose Preset or Enter Custom Expression
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {NUM_FUNC_PRESET_LIST.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p.id as Exclude<NumFuncPresetId, 'custom'>)}
                  data-testid={`numdiff-preset-${p.id}`}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    presetId === p.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <input
              id="numdiff-expr-input"
              type="text"
              value={expression}
              onChange={(e) => handleExpressionChange(e.target.value)}
              data-testid="numdiff-expr-input"
              placeholder="e.g. sin(x) or x^3 - 2*x^2 + 3*x + 1"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Setup Mismatch Warning (Function or x changed after recording) */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="numdiff-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Function or evaluation point changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result stay visible and
                frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="numdiff-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Evaluation Point x & Step Size h */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <label htmlFor="numdiff-x-slider">3. Evaluation Point x (0.10 – 1.90)</label>
              <span className="text-sky-300 font-bold" data-testid="numdiff-x-val">
                x = {xPoint.toFixed(2)}
              </span>
            </div>
            <input
              id="numdiff-x-slider"
              type="range"
              min={0.1}
              max={1.9}
              step={0.05}
              value={xPoint}
              onChange={(e) => setXPoint(Number(e.target.value))}
              data-testid="numdiff-x-slider"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs font-mono pt-1">
              <span className="text-slate-400">Live Lagrange P_n(x):</span>
              <span className="text-emerald-300 font-bold" data-testid="numdiff-live-lagrange">
                {powerOn && live.lagrangeValue !== null
                  ? `${live.lagrangeValue.toFixed(6)} (Err ${live.interpPctError!.toFixed(3)}%)`
                  : 'Power OFF'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <label htmlFor="numdiff-h-slider">4. Step Size h (0.005 – 0.500)</label>
              <span className="text-amber-300 font-bold" data-testid="numdiff-h-val">
                h = {stepH}
              </span>
            </div>
            <input
              id="numdiff-h-slider"
              type="range"
              min={0.005}
              max={0.5}
              step={0.005}
              value={stepH}
              onChange={(e) => setStepH(Number(e.target.value))}
              data-testid="numdiff-h-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {NUM_STEP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setStepH(preset)}
                  data-testid={`numdiff-h-preset-${preset}`}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                    Math.abs(stepH - preset) < 1e-6
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Editable Tabulated Data Points (x_i, y_i) for Lagrange Interpolation */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              5. Tabulated Data Points (x_i, y_i) for Lagrange Interpolation
            </span>
            <button
              type="button"
              onClick={handleSyncNodesToFunction}
              data-testid="numdiff-sync-nodes"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-sky-500/40 bg-sky-950/50 hover:bg-sky-950 text-sky-200 text-xs font-mono cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Sync y_i = f(x_i)
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {nodes.map((node, idx) => (
              <div
                key={`node-input-${idx}`}
                className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 space-y-1.5 font-mono text-xs"
              >
                <div className="text-[11px] text-slate-400 font-bold">Node {idx}</div>
                <label className="flex items-center justify-between gap-1">
                  <span className="text-sky-300">x_{idx}</span>
                  <input
                    type="number"
                    step="0.1"
                    value={node.x}
                    onChange={(e) => handleUpdateNode(idx, 'x', e.target.value)}
                    aria-label={`Node ${idx} x value`}
                    className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-right text-slate-100"
                  />
                </label>
                <label className="flex items-center justify-between gap-1">
                  <span className="text-amber-300">y_{idx}</span>
                  <input
                    type="number"
                    step="0.01"
                    value={node.y}
                    onChange={(e) => handleUpdateNode(idx, 'y', e.target.value)}
                    aria-label={`Node ${idx} y value`}
                    className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-right text-slate-100"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Status & Gate Notice */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="numdiff-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="numdiff-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="numdiff-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Reading at h = {stepH}
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="numdiff-readings-progress">
            Recorded readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {NUM_DIFF_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — f(x) = {activeExpr} at x = {activeX.toFixed(2)}
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="numdiff-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Step h</th>
                  <th className="py-2.5 px-3">Forward D_f</th>
                  <th className="py-2.5 px-3">Central D_c</th>
                  <th className="py-2.5 px-3">|Err_f|</th>
                  <th className="py-2.5 px-3">|Err_c|</th>
                  <th className="py-2.5 px-3">Lagrange P(x)</th>
                  <th className="py-2.5 px-3">Interp |Err|</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No readings recorded yet. Switch the Computation Workbench ON and record at least 3 distinct step sizes h (for example 0.25, 0.1, 0.01).
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.stepH}</td>
                      <td className="py-2 px-3 text-sky-300">{r.forwardDiff.toFixed(6)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.centralDiff.toFixed(6)}</td>
                      <td className="py-2 px-3 text-sky-200">{r.forwardAbsError.toFixed(6)}</td>
                      <td className="py-2 px-3 text-emerald-200">{r.centralAbsError.toFixed(6)}</td>
                      <td className="py-2 px-3 text-amber-200 font-semibold">{r.lagrangeValue.toFixed(6)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.interpAbsError.toFixed(6)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading at step size h = ${r.stepH}`}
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
      <NumDiffInterpGraph live={live} summary={summary} nodes={nodes} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={NUM_DIFF_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch the Computation Workbench ON and record at least 3 distinct step sizes h to inspect finite-difference errors and Lagrange polynomial accuracy."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={NUM_DIFF_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct step sizes h"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your recorded rows
              and Result remain visible and frozen under f(x) = {activeExpr} at x ={' '}
              {activeX.toFixed(2)}.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Best Central Difference Derivative Error',
            value:
              summary.isUnlocked && summary.bestCentralReading
                ? `${summary.bestCentralReading.centralPctError.toFixed(3)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.bestCentralReading && summary.bestForwardReading
                ? `D_c = ${summary.bestCentralReading.centralDiff.toFixed(6)} at h = ${summary.bestCentralReading.stepH} (vs Forward ${summary.bestForwardReading.forwardPctError.toFixed(3)}%)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'numdiff-result-deriv-error',
          },
          {
            label: 'Lagrange Interpolation Accuracy',
            value:
              summary.isUnlocked && summary.latestInterpPctError !== null
                ? `${(100 - summary.latestInterpPctError).toFixed(3)}%`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.latestInterpValue !== null &&
              summary.latestInterpPctError !== null
                ? `P(${activeX.toFixed(2)}) = ${summary.latestInterpValue.toFixed(6)} · % Error = ${summary.latestInterpPctError.toFixed(3)}%`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'numdiff-result-interp-accuracy',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.bestCentralReading &&
          summary.meanForwardPctError !== null &&
          summary.meanCentralPctError !== null ? (
            <p>
              <strong className="text-slate-100">Numerical Accuracy Summary:</strong> Across{' '}
              {summary.distinctReadingsCount} distinct step sizes for f(x) = {activeExpr} at x ={' '}
              {activeX.toFixed(2)}, the Central Difference achieved a mean error of{' '}
              {summary.meanCentralPctError.toFixed(3)}% versus {summary.meanForwardPctError.toFixed(3)}%
              for the Forward Difference, confirming quadratic O(h²) convergence. Lagrange
              interpolation reproduced f({activeX.toFixed(2)}) with{' '}
              {(100 - (summary.latestInterpPctError ?? 0)).toFixed(3)}% accuracy.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={NUM_DIFF_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Numerical Differentiation and Interpolation"
        questions={NUM_DIFF_VIVA}
      />
    </ExperimentShell>
  );
};
