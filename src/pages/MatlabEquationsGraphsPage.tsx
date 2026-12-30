import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { MatlabEquationsGraphsSvg } from '../components/MatlabEquationsGraphsSvg';
import { MatlabEquationsGraphsGraph } from '../components/MatlabEquationsGraphsGraph';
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
  LINEAR_PRESETS,
  MATLAB_FORMATS,
  MATLAB_MIN_READINGS,
  PLOT_PRESETS,
  POLY_PRESETS,
  executeMatlabTask,
  isDuplicateMatlabReading,
  summarizeMatlabReadings,
  type MatlabFormatMode,
  type MatlabReading,
  type MatlabSetup,
  type MatlabTaskType,
  type PlotFunctionId,
} from '../utils/matlabEquationsGraphs';
import {
  MATLAB_EQ_PRECAUTIONS,
  MATLAB_EQ_REPORT,
  MATLAB_EQ_TEXTS,
  MATLAB_EQ_VIVA,
} from '../data/content/matlab-equations-graphs';

const EXPERIMENT_ID = 'matlab-equations-graphs';
const PLOT_IDS: PlotFunctionId[] = ['sin-cos', 'damped-cos', 'harmonics'];

export const MatlabEquationsGraphsPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Workstation ALWAYS starts Power OFF on initial load and after reload
  const [powerOn, setPowerOn] = useState(false);
  const [formatMode, setFormatMode] = useState<MatlabFormatMode>('short');
  const [taskType, setTaskType] = useState<MatlabTaskType>('polynomial');

  // Polynomial state
  const [polyCoeffs, setPolyCoeffs] = useState<number[]>(POLY_PRESETS[0].coeffs);

  // Linear system state
  const [linearPresetId, setLinearPresetId] = useState<string>(LINEAR_PRESETS[0].id);
  const [linearB, setLinearB] = useState<number[]>(LINEAR_PRESETS[0].b);

  // Function plot state
  const [plotPresetId, setPlotPresetId] = useState<PlotFunctionId>('sin-cos');
  const [plotXMin, setPlotXMin] = useState<number>(PLOT_PRESETS['sin-cos'].defaultXMin);
  const [plotXMax, setPlotXMax] = useState<number>(PLOT_PRESETS['sin-cos'].defaultXMax);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<MatlabReading>(EXPERIMENT_ID);

  const activeLinearPreset = useMemo(
    () => LINEAR_PRESETS.find((p) => p.id === linearPresetId) ?? LINEAR_PRESETS[0],
    [linearPresetId]
  );

  const executionResult = useMemo(
    () =>
      executeMatlabTask({
        powerOn,
        taskType,
        formatMode,
        polyCoeffs,
        linearPresetId,
        linearBOverride: linearB,
        plotPresetId,
        plotXMin,
        plotXMax,
      }),
    [
      powerOn,
      taskType,
      formatMode,
      polyCoeffs,
      linearPresetId,
      linearB,
      plotPresetId,
      plotXMin,
      plotXMax,
    ]
  );

  const activeSetup: MatlabSetup = { formatMode };
  const summary = useMemo(
    () => summarizeMatlabReadings(readings, activeSetup),
    [readings, formatMode]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `MATLAB Workstation booted ON (${MATLAB_FORMATS[formatMode].command}). Select a numerical task and click Record Task.`
          : 'MATLAB Workstation switched OFF. Session returned to standby.'
      );
      return next;
    });
  };

  const handleSelectLinearPreset = (id: string) => {
    const preset = LINEAR_PRESETS.find((p) => p.id === id) ?? LINEAR_PRESETS[0];
    setLinearPresetId(preset.id);
    setLinearB([...preset.b]);
    setStatusMsg(`Loaded ${preset.label}.`);
  };

  const handleSelectPlotPreset = (id: PlotFunctionId) => {
    const preset = PLOT_PRESETS[id];
    setPlotPresetId(id);
    setPlotXMin(preset.defaultXMin);
    setPlotXMax(preset.defaultXMax);
    setStatusMsg(`Loaded plot preset: ${preset.title}.`);
  };

  const handleRestoreRecordedSetup = () => {
    const recFmt = summary.recordedSetup.formatMode;
    setFormatMode(recFmt);
    setStatusMsg(`Restored recorded MATLAB precision mode: ${MATLAB_FORMATS[recFmt].label}.`);
  };

  const handleRecordTask = () => {
    if (!powerOn) {
      setStatusMsg(
        'MATLAB Workstation is OFF. Switch Power ON first to execute and record a task.'
      );
      return;
    }
    if (!executionResult) {
      setStatusMsg('No active MATLAB output to record.');
      return;
    }
    if (!executionResult.passed) {
      setStatusMsg(
        `Cannot record unverified output (${executionResult.outputDisplay}). Adjust coefficients or matrix inputs so a valid real solution is produced.`
      );
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Observation table is locked to ${MATLAB_FORMATS[summary.recordedSetup.formatMode].command}. Restore that format or clear the table before recording with ${MATLAB_FORMATS[formatMode].command}.`
      );
      return;
    }
    if (isDuplicateMatlabReading(readings, executionResult.taskKey)) {
      setStatusMsg(
        `Duplicate task refused: "${executionResult.taskLabel}" is already recorded. Change task, coefficients, RHS vector, or plot range.`
      );
      return;
    }

    const newReading: MatlabReading = {
      id: `ml-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      taskType: executionResult.taskType,
      taskKey: executionResult.taskKey,
      taskLabel: executionResult.taskLabel,
      command: executionResult.command,
      outputDisplay: executionResult.outputDisplay,
      checkedValue: executionResult.checkedValue,
      residual: executionResult.residual,
      percentError: executionResult.percentError,
      passed: executionResult.passed,
      setup: { formatMode },
      plotData: executionResult.plotData,
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Task #${next.length}: ${newReading.taskLabel} → ${newReading.outputDisplay}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted MATLAB task from observation table.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded MATLAB tasks.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const perTask = readings.map((r, idx) => ({
      title: `${idx + 1}. ${r.taskLabel}`,
      expression: `Command: ${r.command}\nMATLAB Output: ${r.outputDisplay}\nVerification Check: ${r.checkedValue}`,
      result: `${r.percentError.toFixed(3)}% err`,
    }));

    perTask.push({
      title: `${readings.length + 1}. Overall Session Verification (${readings.length} Tasks)`,
      expression: `Passed = ${summary.passedCount} / ${summary.count}  |  Max Residual = ${summary.maxResidual.toExponential(
        2
      )}\nMean Error (%) = (${readings
        .map((r) => r.percentError.toFixed(3))
        .join(' + ')}) / ${readings.length}`,
      result: `${summary.meanErrorPct.toFixed(3)}% mean err`,
    });

    return perTask;
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    return [
      {
        label: 'Verified MATLAB Tasks',
        value: `${summary.passedCount} / ${summary.count} Passed`,
        subValue: `${summary.distinctTypes} task categor${summary.distinctTypes === 1 ? 'y' : 'ies'} (${MATLAB_FORMATS[summary.recordedSetup.formatMode].command})`,
        tone: 'emerald' as const,
        testId: 'matlab-result-pass',
      },
      {
        label: 'Maximum Verification Residual',
        value: summary.maxResidual.toExponential(2),
        subValue: 'Back-substitution |p(r)|, ‖Ax−b‖∞, or grid delta',
        tone: 'sky' as const,
        testId: 'matlab-result-residual',
      },
      {
        label: 'Mean Percentage Error',
        value: `${summary.meanErrorPct.toFixed(3)}%`,
        subValue: 'Against independent analytical checks',
        tone: 'amber' as const,
        testId: 'matlab-result-error',
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    const plotReading =
      [...readings].reverse().find((r) => r.taskType === 'function-plot' && r.plotData) ??
      [...readings].reverse().find((r) => r.plotData);
    const pd = plotReading?.plotData;
    if (!pd || pd.points.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [
      {
        name: pd.y1Label,
        kind: 'line',
        color: '#0284c7',
        points: pd.points.map((p) => ({ x: p.x, y: p.y1 })),
      },
    ];
    if (pd.y2Label) {
      series.push({
        name: pd.y2Label,
        kind: 'line',
        color: '#d97706',
        points: pd.points.map((p) => ({ x: p.x, y: p.y2 })),
      });
    }
    return {
      title: pd.title,
      xLabel: pd.xLabel,
      yLabel: pd.yLabel,
      series,
    };
  }, [readings]);

  const reportColumns = [
    '#',
    'Task',
    'MATLAB Command',
    'Computed Output',
    'Checked Value',
    '% Error',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.taskLabel,
    r.command,
    r.outputDisplay,
    r.checkedValue,
    `${r.percentError.toFixed(3)}%`,
  ]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={MATLAB_EQ_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`MATLAB Numerical & Graphical Session Log (${MATLAB_FORMATS[summary.recordedSetup.formatMode].command})`}
      content={MATLAB_EQ_REPORT}
      columns={reportColumns}
      rows={reportRows}
      resultItems={
        summary.unlocked
          ? resultItems.map((it) => ({
              label: it.label,
              value: it.subValue ? `${it.value} (${it.subValue})` : it.value,
            }))
          : [
              {
                label: 'Status',
                value: `Record at least ${MATLAB_MIN_READINGS} distinct MATLAB tasks to unlock verified results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={[summary.verdict]}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `MATLAB ON · ${formatMode}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[165px]">
          {powerOn && executionResult ? executionResult.outputDisplay : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length} / {MATLAB_MIN_READINGS}+ tasks
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={MATLAB_EQ_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={MATLAB_EQ_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {MATLAB_EQ_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive MATLAB Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <MatlabEquationsGraphsSvg
          powerOn={powerOn}
          formatMode={formatMode}
          taskType={taskType}
          result={executionResult}
        />

        {/* Sticky Readout Bar directly below Diagram */}
        <div
          data-testid="matlab-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Workstation &amp; Format</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON · ${MATLAB_FORMATS[formatMode].command}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Active MATLAB Output</div>
              <div className="font-bold text-sky-300 mt-0.5 truncate">
                {powerOn && executionResult ? executionResult.outputDisplay : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Verification Residual</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn && executionResult && Number.isFinite(executionResult.residual)
                  ? executionResult.residual.toExponential(2)
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Analytical Check</div>
              <div
                className={`font-bold mt-0.5 ${
                  powerOn && executionResult
                    ? executionResult.passed
                      ? 'text-emerald-300'
                      : 'text-rose-300'
                    : 'text-slate-400'
                }`}
              >
                {powerOn && executionResult
                  ? executionResult.passed
                    ? `PASS (${executionResult.percentError.toFixed(3)}%)`
                    : 'FAILED'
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
                Interactive MATLAB Command &amp; Plotter Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="matlab-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Workstation Power: ON' : 'Workstation Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="matlab-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to{' '}
                  <strong>{MATLAB_FORMATS[summary.recordedSetup.formatMode].command}</strong>, while
                  the console is previewing{' '}
                  <strong>{MATLAB_FORMATS[formatMode].command}</strong>. Restore{' '}
                  {MATLAB_FORMATS[summary.recordedSetup.formatMode].command} to add more tasks or
                  clear the table to switch format.
                </span>
              </div>
              <button
                type="button"
                data-testid="matlab-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {MATLAB_FORMATS[summary.recordedSetup.formatMode].command}
              </button>
            </div>
          )}

          {/* 1. Format Mode Setup & 2. Task Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                1. Numeric Display Format
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['short', 'long'] as MatlabFormatMode[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    data-testid={`matlab-format-${fmt}`}
                    onClick={() => {
                      setFormatMode(fmt);
                      setStatusMsg(`Precision format set to ${MATLAB_FORMATS[fmt].label}.`);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                      formatMode === fmt
                        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    format {fmt}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                Keep display precision constant across all recorded session tasks.
              </p>
            </div>

            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Select MATLAB Task Module
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'polynomial' as MatlabTaskType, label: 'Polynomial Roots', sub: 'roots(p)' },
                  { id: 'linear-system' as MatlabTaskType, label: 'Linear System', sub: 'x = A \\ b' },
                  { id: 'function-plot' as MatlabTaskType, label: '2D Function Plot', sub: 'plot(x, y)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    data-testid={`matlab-task-${t.id}`}
                    onClick={() => {
                      setTaskType(t.id);
                      setStatusMsg(`Switched active module to ${t.label} (${t.sub}).`);
                    }}
                    className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                      taskType === t.id
                        ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold text-sm">{t.label}</div>
                    <div className="text-[11px] opacity-80">{t.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Task-Specific Inputs */}
          {taskType === 'polynomial' && (
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                  3. Polynomial Coefficients p (descending powers of x)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POLY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`matlab-poly-${preset.id}`}
                      onClick={() => {
                        setPolyCoeffs([...preset.coeffs]);
                        setStatusMsg(`Loaded polynomial ${preset.equationDisplay}.`);
                      }}
                      className="px-2.5 py-1 rounded-md border border-slate-700 bg-[#0d1526] text-xs font-mono text-sky-300 hover:border-sky-400 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {polyCoeffs.map((coeff, idx) => {
                  const power = polyCoeffs.length - 1 - idx;
                  const label = power === 0 ? 'Constant c' : power === 1 ? 'x term' : `x^${power} term`;
                  return (
                    <label key={idx} className="block space-y-1 text-xs font-mono text-slate-300">
                      <span>{label}</span>
                      <input
                        type="number"
                        step="0.5"
                        value={coeff}
                        onChange={(e) => {
                          const next = [...polyCoeffs];
                          next[idx] = Number(e.target.value);
                          setPolyCoeffs(next);
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-2.5 py-1.5 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {taskType === 'linear-system' && (
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                  3. Linear System Matrix A and RHS Vector b (x = A \ b)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LINEAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`matlab-lin-${preset.id}`}
                      onClick={() => handleSelectLinearPreset(preset.id)}
                      className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer ${
                        linearPresetId === preset.id
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200 font-bold'
                          : 'border-slate-700 bg-[#0d1526] text-slate-300 hover:border-sky-400'
                      }`}
                    >
                      {preset.size}×{preset.size}: {preset.id === 'lin-2x2' ? '2x+y=5' : preset.id === 'lin-3x3-circuit' ? 'Mesh 3×3' : 'Exact 3×3'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs font-mono text-cyan-300 bg-[#0d1526] rounded-lg px-3 py-2 border border-slate-800">
                System: {activeLinearPreset.systemDisplay}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {linearB.map((val, idx) => (
                  <label key={idx} className="block space-y-1 text-xs font-mono text-slate-300">
                    <span>{`RHS b_${idx + 1}`}</span>
                    <input
                      type="number"
                      step="1"
                      value={val}
                      onChange={(e) => {
                        const next = [...linearB];
                        next[idx] = Number(e.target.value);
                        setLinearB(next);
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-2.5 py-1.5 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {taskType === 'function-plot' && (
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3">
              <span className="block text-xs sm:text-sm font-mono font-bold text-slate-200">
                3. Function Pair &amp; Domain [x_min, x_max]
              </span>
              <div className="flex flex-wrap gap-2">
                {PLOT_IDS.map((pid) => {
                  const pr = PLOT_PRESETS[pid];
                  return (
                    <button
                      key={pid}
                      type="button"
                      data-testid={`matlab-plot-${pid}`}
                      onClick={() => handleSelectPlotPreset(pid)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
                        plotPresetId === pid
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200 font-bold'
                          : 'border-slate-700 bg-[#0d1526] text-slate-300 hover:border-sky-400'
                      }`}
                    >
                      {pr.y1Label} &amp; {pr.y2Label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-md">
                <label className="block space-y-1 text-xs font-mono text-slate-300">
                  <span>x_min</span>
                  <input
                    type="number"
                    step="0.5"
                    value={plotXMin}
                    onChange={(e) => setPlotXMin(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-2.5 py-1.5 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
                <label className="block space-y-1 text-xs font-mono text-slate-300">
                  <span>x_max</span>
                  <input
                    type="number"
                    step="0.5"
                    value={plotXMax}
                    onChange={(e) => setPlotXMax(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-[#0d1526] px-2.5 py-1.5 text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Record Button & Progress */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-mono text-slate-200" data-testid="matlab-progress-count">
                Recorded: <strong>{readings.length}</strong> task{readings.length === 1 ? '' : 's'} (
                {MATLAB_MIN_READINGS} distinct required to unlock Result)
              </div>
              <div className="text-xs text-slate-400">
                Record polynomial roots, a linear system A \ b, and a 2D function plot for a complete session.
              </div>
            </div>

            <button
              type="button"
              data-testid="matlab-record-btn"
              onClick={handleRecordTask}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record MATLAB Task
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="matlab-status-msg"
              className="rounded-lg border border-slate-700 bg-[#080e1c] px-3.5 py-2.5 text-xs sm:text-sm font-mono text-cyan-200"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data" className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">Observation Data Table</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="matlab-table-count">
              ({readings.length} reading{readings.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-xs sm:text-sm font-mono text-left border-collapse">
            <thead className="bg-[#080e1c] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Task</th>
                <th className="px-3 py-2.5">MATLAB Output</th>
                <th className="px-3 py-2.5">Independent Check</th>
                <th className="px-3 py-2.5">% Error</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                    No MATLAB tasks recorded yet. Switch Workstation Power ON, configure a task, and
                    click <strong>Record MATLAB Task</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300 font-semibold">{r.taskLabel}</td>
                    <td className="px-3 py-2.5 text-emerald-300">{r.outputDisplay}</td>
                    <td className="px-3 py-2.5 text-slate-300">{r.checkedValue}</td>
                    <td className="px-3 py-2.5 text-amber-300">{r.percentError.toFixed(3)}%</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete MATLAB reading ${idx + 1}`}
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

      {/* Live Graph */}
      <MatlabEquationsGraphsGraph readings={readings} activeResult={executionResult} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="p(r) = 0 via roots(p)  |  x = A \ b with ‖Ax − b‖∞ ≈ 0  |  y_1 = sin(x), y_2 = cos(x)"
        steps={calculationSteps}
        emptyText="Switch Workstation ON and record MATLAB tasks above to inspect back-substitution residuals and analytical verification steps."
      />

      {/* Result */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={MATLAB_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${MATLAB_MIN_READINGS} distinct MATLAB tasks (polynomial roots, linear system A \\ b, and 2D function plot) to unlock verified results.`}
        discussion={summary.unlocked ? <p>{summary.verdict}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={MATLAB_EQ_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={MATLAB_EQ_VIVA} />
    </ExperimentShell>
  );
};
