import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Play,
  Power,
  RotateCcw,
  Table2,
  Terminal,
  Trash2,
  Wrench,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ProgrammingEnvironmentGraph } from '../components/ProgrammingEnvironmentGraph';
import { ProgrammingEnvironmentSvg } from '../components/ProgrammingEnvironmentSvg';
import { ResultSection } from '../components/ResultSection';
import {
  PROG_ENV_PRECAUTIONS,
  PROG_ENV_REPORT,
  PROG_ENV_TEXTS,
  PROG_ENV_VIVA,
} from '../data/content/programming-environment';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  COMPILER_STANDARDS,
  COMPILER_STANDARD_LIST,
  PROG_MIN_READINGS,
  PROG_TASKS,
  PROG_TASK_LIST,
  applySingleDiagnosticFix,
  compileCSource,
  computeProgSummary,
  runCompiledCSource,
  setupsMatch,
  validateProgReading,
  type CompileResult,
  type CompilerStandardId,
  type ProgReading,
  type ProgSetup,
  type ProgTaskId,
  type RunResult,
} from '../utils/programmingEnvironment';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'programming-environment';

export const ProgrammingEnvironmentPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<ProgReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => r.taskId,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        standardId: (readings[0]?.setup.standardId ?? 'c11') as CompilerStandardId,
        taskId: 'hello-world' as ProgTaskId,
        codeByTask: {} as Partial<Record<ProgTaskId, string>>,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const restoredTaskId: ProgTaskId =
    initialSettings.taskId && initialSettings.taskId in PROG_TASKS
      ? initialSettings.taskId
      : 'hello-world';
  const restoredCodeByTask: Partial<Record<ProgTaskId, string>> =
    initialSettings.codeByTask && typeof initialSettings.codeByTask === 'object'
      ? initialSettings.codeByTask
      : {};

  // Workstation ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [standardId, setStandardId] = useState<CompilerStandardId>(initialSettings.standardId);
  const [taskId, setTaskId] = useState<ProgTaskId>(restoredTaskId);
  const [codeByTask, setCodeByTask] =
    useState<Partial<Record<ProgTaskId, string>>>(restoredCodeByTask);
  const [code, setCode] = useState<string>(
    restoredCodeByTask[restoredTaskId] ?? PROG_TASKS[restoredTaskId].starterBuggyCode
  );
  const [compileResult, setCompileResult] = useState<CompileResult | null>(null);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [compileAttempts, setCompileAttempts] = useState(0);
  const [errorsFoundCount, setErrorsFoundCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const activeSetup: ProgSetup = useMemo(() => ({ standardId }), [standardId]);
  const task = PROG_TASKS[taskId];
  const standard = COMPILER_STANDARDS[standardId];

  usePersistExperimentSettings(EXPERIMENT_ID, { standardId, taskId, codeByTask });

  const liveActiveErrorCount = useMemo(() => {
    if (!powerOn) return 0;
    if (compileResult) return compileResult.diagnostics.length;
    if (compileAttempts > 0 || errorsFoundCount > 0) {
      return compileCSource(code, standardId).diagnostics.length;
    }
    return 0;
  }, [powerOn, compileResult, compileAttempts, errorsFoundCount, code, standardId]);

  const validation = useMemo(
    () => validateProgReading(powerOn, taskId, compileResult, runResult, readings, activeSetup),
    [powerOn, taskId, compileResult, runResult, readings, activeSetup]
  );

  const summary = useMemo(
    () => computeProgSummary(readings, activeSetup),
    [readings, activeSetup]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) {
        setCompileResult(null);
        setRunResult(null);
      }
      return next;
    });
    setStatusMessage(null);
  };

  const handleSelectTask = (nextId: ProgTaskId) => {
    setTaskId(nextId);
    setCode(codeByTask[nextId] ?? PROG_TASKS[nextId].starterBuggyCode);
    setCompileResult(null);
    setRunResult(null);
    setCompileAttempts(0);
    setErrorsFoundCount(0);
    setStatusMessage(null);
  };

  const handleSelectStandard = (nextStd: CompilerStandardId) => {
    setStandardId(nextStd);
    setCompileResult(null);
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    setCodeByTask((prev) => ({ ...prev, [taskId]: nextCode }));
    setCompileResult(null);
    setRunResult(null);
  };

  const handleCompile = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before compiling C source code.');
      return;
    }
    const res = compileCSource(code, standardId);
    setCompileResult(res);
    setRunResult(null);
    setCompileAttempts((c) => c + 1);
    if (!res.success) {
      setErrorsFoundCount((prev) => Math.max(prev, res.diagnostics.length));
      setStatusMessage(
        `Build failed with ${res.diagnostics.length} error(s). Inspect the Error List and fix each issue.`
      );
    } else {
      setStatusMessage(
        `Compiled and linked cleanly (${task.executableName} created, 0 errors). Click Run Executable next.`
      );
    }
  };

  const handleFixNextError = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON first.');
      return;
    }
    const { nextSource, fixNote } = applySingleDiagnosticFix(code, task, standardId);
    setCode(nextSource);
    setCodeByTask((prev) => ({ ...prev, [taskId]: nextSource }));
    setCompileResult(null);
    setRunResult(null);
    const remaining = compileCSource(nextSource, standardId).diagnostics.length;
    setStatusMessage(
      remaining > 0
        ? `${fixNote} ${remaining} error(s) still active — re-run Compile & Link to inspect.`
        : `${fixNote} 0 active errors left — re-run Compile & Link to build the executable.`
    );
  };

  const handleRun = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before running the executable.');
      return;
    }
    if (!compileResult || !compileResult.success) {
      setStatusMessage(
        'Cannot run executable: compile and link the C program with 0 errors first.'
      );
      return;
    }
    const res = runCompiledCSource(code, task);
    setRunResult(res);
    if (res.outputMatched) {
      setStatusMessage(
        `Executed ${task.executableName} (exit code 0). Console output matches specification — ready to record.`
      );
    } else {
      setStatusMessage(
        `Executed ${task.executableName} (exit code 0), but output does not match the task specification yet.`
      );
    }
  };

  const handleRecord = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this program task yet.');
      return;
    }
    if (!runResult) return;
    const nextReading: ProgReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      taskId,
      taskTitle: task.shortTitle,
      fileName: task.fileName,
      errorsFound: errorsFoundCount,
      errorsFixed: errorsFoundCount,
      compileAttempts: Math.max(1, compileAttempts),
      consoleOutput: runResult.stdout,
      outputMatched: runResult.outputMatched,
      pipelineStagesCompleted: 4,
      setup: activeSetup,
    };
    setReadings((prev) => [...prev, nextReading]);
    setStatusMessage(`Recorded ${task.shortTitle} (${task.fileName}) to observation table.`);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage(null);
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setCode(task.starterBuggyCode);
    setCodeByTask((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
    setCompileResult(null);
    setRunResult(null);
    setCompileAttempts(0);
    setErrorsFoundCount(0);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    if (readings.length === 0) return;
    setStandardId(readings[0].setup.standardId);
    setCompileResult(null);
    setRunResult(null);
    setStatusMessage('Restored the compiler standard matching your recorded table.');
  };

  const recordedTaskIds = useMemo(() => new Set(readings.map((r) => r.taskId)), [readings]);
  const nextUnrecordedTask = useMemo(
    () => PROG_TASK_LIST.find((t) => !recordedTaskIds.has(t.id)),
    [recordedTaskIds]
  );

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const recStd = COMPILER_STANDARDS[summary.recordedSetup.standardId];
    const steps: CalculationStep[] = [
      {
        title: '1. Canonical C Program Structure Verified',
        expression: `Toolchain: ${recStd.flags}\nStructure: #include <stdio.h>  →  int main(void) { ... }  →  return 0;`,
        result: `${readings.length} file(s) built cleanly`,
      },
      {
        title: '2. Compile & Link Diagnostics Fixed',
        expression: `Total Errors Found = ${readings.map((r) => r.errorsFound).join(' + ')} = ${summary.totalErrorsFound}\nTotal Errors Fixed = ${readings.map((r) => r.errorsFixed).join(' + ')} = ${summary.totalErrorsFixed}`,
        result: `${summary.totalErrorsFixed} / ${summary.totalErrorsFound} resolved`,
      },
      {
        title: '3. Pipeline Stages Completed',
        expression: `4 stages per verified program (Preprocess, Compile, Link, Run)\nTotal Stages = ${readings.length} × 4 = ${summary.totalStagesCompleted}`,
        result: `${summary.totalStagesCompleted} stages`,
      },
      {
        title: '4. Console Output Verification Rate',
        expression: `Match Rate = (${summary.matchedTasks} / ${summary.totalTasks}) × 100% = ${summary.matchPercent.toFixed(1)}%\nVerification Discrepancy = |100% − ${summary.matchPercent.toFixed(1)}%| = ${summary.discrepancyPercent.toFixed(1)}%`,
        result: `${summary.matchPercent.toFixed(1)}% match`,
      },
    ];
    return steps;
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    const recStd = COMPILER_STANDARDS[summary.recordedSetup.standardId];
    return [
      {
        label: 'Hello World & Arithmetic Verification',
        value:
          summary.helloWorldDone && summary.arithmeticDone
            ? 'PASS — All Programs Verified'
            : `${summary.matchedTasks} / ${summary.totalTasks} Tasks Matched`,
        subValue: `Compiler profile: ${recStd.label}`,
        tone: 'emerald' as const,
        testId: 'pe-result-status',
      },
      {
        label: 'Tasks Completed & Stages',
        value: `${summary.totalTasks} tasks (${summary.totalStagesCompleted} stages)`,
        subValue: 'Preprocess → Compile → Link → Execute',
        tone: 'sky' as const,
      },
      {
        label: 'Compile/Link Errors Fixed',
        value: `${summary.totalErrorsFixed} / ${summary.totalErrorsFound}`,
        subValue: '0 remaining build errors across recorded files',
        tone: 'amber' as const,
      },
      {
        label: 'Output Match & Discrepancy',
        value: `${summary.matchPercent.toFixed(1)}% (${summary.discrepancyPercent.toFixed(1)}% err)`,
        subValue: 'Exact stdout match against lab specification',
        tone: 'slate' as const,
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    let cum = 0;
    const pts = readings.map((r, i) => {
      cum += r.pipelineStagesCompleted;
      return { x: i + 1, y: cum };
    });
    const series: PrintGraphConfig['series'] = [
      {
        name: 'Completed Pipeline Stages',
        kind: 'line',
        color: '#059669',
        points: pts,
      },
      {
        name: 'Recorded Program Tasks',
        kind: 'scatter',
        color: '#0284c7',
        points: pts,
      },
    ];
    return {
      title: 'C Build Pipeline Progress vs Recorded Tasks',
      xLabel: 'Recorded Program Task Number (n)',
      yLabel: 'Cumulative Pipeline Steps Completed',
      series,
    };
  }, [readings]);

  const reportColumns = [
    'Task',
    'Source File',
    'Errors Found',
    'Errors Fixed',
    'Console Output',
    'Output Match',
  ];
  const reportRows = readings.map((r) => [
    r.taskTitle,
    r.fileName,
    String(r.errorsFound),
    String(r.errorsFixed),
    r.consoleOutput,
    r.outputMatched ? 'Matched' : 'Mismatch',
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Compiler Standard: ${COMPILER_STANDARDS[summary.recordedSetup.standardId].label}`,
        `Program Tasks Completed: ${summary.totalTasks} (${summary.totalStagesCompleted} build stages)`,
        `Compile & Link Errors Resolved: ${summary.totalErrorsFixed} / ${summary.totalErrorsFound}`,
        `Output Verification Accuracy: ${summary.matchPercent.toFixed(1)}% (Error: ${summary.discrepancyPercent.toFixed(1)}%)`,
      ]
    : ['Complete at least 3 distinct C program tasks to finalize verification results.'];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={PROG_ENV_TEXTS.title}
      subtitle=""
      tableHeading="Programming Environment Task Verification Table"
      content={PROG_ENV_REPORT}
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
                value: `Complete at least ${PROG_MIN_READINGS} distinct C program tasks to finalize results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={reportSummaryLines}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'PC ON' : 'PC OFF'}
        </span>
        <span className="text-amber-300 truncate">{task.fileName}</span>
        <span className="text-sky-300">
          {compileResult
            ? compileResult.success
              ? runResult?.executed
                ? 'Exit 0'
                : 'Linked'
              : `${compileResult.diagnostics.length} Err`
            : 'Ready'}
        </span>
        <span className="text-slate-300" data-testid="pe-mobile-progress">
          {readings.length} tasks
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
            powerOn
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleCompile}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/70 border border-sky-500/60 text-sky-200 cursor-pointer"
        >
          Compile
        </button>
        <button
          type="button"
          onClick={handleRun}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 cursor-pointer"
        >
          Run
        </button>
        <button
          type="button"
          onClick={handleRecord}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={PROG_ENV_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="#include <stdio.h> → int main(void) { ... } → return 0;"
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="pe-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {PROG_ENV_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Labelled Apparatus Diagram + Live Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <ProgrammingEnvironmentSvg
          powerOn={powerOn}
          standard={standard}
          task={task}
          compileResult={compileResult}
          runResult={runResult}
          errorsFoundCount={errorsFoundCount}
          activeErrorCount={liveActiveErrorCount}
          recordedCount={readings.length}
        />
      </section>

      {/* Interactive C Programming Bench */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive C Editor, Compiler &amp; Linker Bench
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="pe-power-toggle"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {powerOn ? 'Workstation Power: ON' : 'Workstation Power: OFF'}
            </button>
            <button
              type="button"
              onClick={handleResetBench}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Editor
            </button>
          </div>
        </div>

        {/* Setup mismatch warning banner */}
        {summary.setupMismatch && (
          <div
            data-testid="pe-setup-mismatch"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Active compiler standard ({standard.label}) differs from recorded rows (
                {COMPILER_STANDARDS[summary.recordedSetup.standardId].label}). Your recorded Result
                remains visible and frozen.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="pe-restore-setup"
              className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-100 font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: Program Task Selector + Compiler Standard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                1. Lab Program Task
              </div>
              {nextUnrecordedTask && nextUnrecordedTask.id !== taskId && (
                <button
                  type="button"
                  onClick={() => handleSelectTask(nextUnrecordedTask.id)}
                  data-testid="pe-next-task"
                  className="text-xs font-mono px-2.5 py-1 rounded border border-sky-500/50 bg-sky-950/40 text-sky-200 hover:bg-sky-900/50 cursor-pointer"
                >
                  Next Task ({nextUnrecordedTask.fileName})
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PROG_TASK_LIST.map((item) => {
                const done = recordedTaskIds.has(item.id);
                const selected = item.id === taskId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTask(item.id)}
                    data-testid={`pe-task-${item.id}`}
                    className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                        : done
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200'
                          : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div>
                      <div>{item.shortTitle}</div>
                      <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                        {item.fileName}
                      </div>
                    </div>
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.accentHex }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              2. Compiler Standard Profile
            </div>
            <div className="space-y-1.5">
              {COMPILER_STANDARD_LIST.map((std) => (
                <button
                  key={std.id}
                  type="button"
                  onClick={() => handleSelectStandard(std.id)}
                  data-testid={`pe-std-${std.id}`}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-mono border text-left cursor-pointer transition-colors ${
                    standardId === std.id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {std.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: C Code Editor + Error List & Console Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Code Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="pe-code-editor"
                className="text-xs font-mono font-semibold text-sky-300"
              >
                Source Editor — {task.fileName}
              </label>
              <span className="text-[11px] font-mono text-slate-400">
                {code.split('\n').length} lines
              </span>
            </div>
            <p className="text-xs text-slate-400">{task.requirementHint}</p>
            <textarea
              id="pe-code-editor"
              data-testid="pe-code-editor"
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              rows={11}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-700 bg-[#060b16] px-3 py-2.5 font-mono text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-sky-400 focus:outline-none resize-y"
            />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCompile}
                data-testid="pe-compile-btn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold bg-sky-500/20 border border-sky-400 text-sky-100 hover:bg-sky-500/30 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                Compile &amp; Link
              </button>
              {compileResult && !compileResult.success && (
                <button
                  type="button"
                  onClick={handleFixNextError}
                  data-testid="pe-fix-error-btn"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500/20 border border-amber-400 text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                >
                  Fix Reported Error
                </button>
              )}
              <button
                type="button"
                onClick={handleRun}
                data-testid="pe-run-btn"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  powerOn && compileResult?.success
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 hover:bg-emerald-500/30'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Run Executable
              </button>
            </div>
          </div>

          {/* Error List + Console Output */}
          <div className="space-y-3">
            {/* Compiler & Linker Error List */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-rose-300">
                  Compiler &amp; Linker Error List
                </span>
                <span className="text-slate-400" data-testid="pe-error-count">
                  {compileResult ? `${compileResult.diagnostics.length} error(s)` : 'Not compiled'}
                </span>
              </div>
              <div
                data-testid="pe-error-list"
                className="min-h-[108px] max-h-[155px] overflow-y-auto rounded border border-slate-800 bg-[#060b16] p-2.5 font-mono text-xs space-y-1.5"
              >
                {!powerOn ? (
                  <div className="text-slate-500">
                    Workstation power is OFF. Switch power ON to invoke gcc.
                  </div>
                ) : !compileResult ? (
                  <div className="text-slate-400">
                    Click <strong className="text-slate-200">Compile &amp; Link</strong> to run{' '}
                    <code>{standard.flags} {task.fileName} -o {task.executableName.replace('./', '')}</code>.
                  </div>
                ) : compileResult.diagnostics.length === 0 ? (
                  <div className="text-emerald-300">
                    ✓ Build succeeded (0 errors, 0 warnings). Linked executable: {task.executableName}
                  </div>
                ) : (
                  compileResult.diagnostics.map((d, idx) => (
                    <div key={idx} className="text-rose-300 leading-snug">
                      <span className="text-amber-300">
                        {task.fileName}:{d.line}:
                      </span>{' '}
                      <span className="text-rose-400 font-bold">[{d.stage} {d.severity}]</span>{' '}
                      {d.message}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Console Output */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  Runtime Console Output (stdout)
                </span>
                <span className="text-slate-400">
                  {runResult?.executed ? `exit code: ${runResult.exitCode}` : 'idle'}
                </span>
              </div>
              <div
                data-testid="pe-console-output"
                className="min-h-[96px] rounded border border-slate-800 bg-[#040812] p-2.5 font-mono text-xs space-y-1.5"
              >
                {!powerOn ? (
                  <div className="text-slate-500">$ (terminal offline — workstation power OFF)</div>
                ) : runResult?.executed ? (
                  <>
                    <div className="text-slate-400">$ {task.executableName}</div>
                    <pre className="text-emerald-300 whitespace-pre-wrap font-mono text-sm">
                      {runResult.stdout}
                    </pre>
                    <div
                      className={`text-[11px] ${
                        runResult.outputMatched ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {runResult.outputMatched
                        ? '✓ Output verified against task specification (return 0).'
                        : '⚠ Program executed, but stdout does not yet match task specification.'}
                    </div>
                  </>
                ) : (
                  <div className="text-slate-500">
                    $ awaiting clean build and execution of {task.executableName}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Record Row & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="pe-progress-count">
            Total Recorded: <strong className="text-amber-300">{readings.length}</strong> (min{' '}
            {PROG_MIN_READINGS} distinct C programs)
          </div>
          <button
            type="button"
            onClick={handleRecord}
            data-testid="pe-record-btn"
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
              validation.canRecord
                ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            Record Completed Task ({task.fileName})
          </button>
        </div>

        {statusMessage && (
          <div
            data-testid="pe-status-msg"
            className="rounded-lg border border-amber-500/40 bg-amber-950/25 px-3 py-2 text-xs font-mono text-amber-200"
          >
            {statusMessage}
          </div>
        )}
      </section>

      {/* Observation Data Table */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Data Table</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="pe-table-count">
              ({readings.length} readings)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Task</th>
                <th className="px-3 py-2.5">File</th>
                <th className="px-3 py-2.5">Errors Found</th>
                <th className="px-3 py-2.5">Errors Fixed</th>
                <th className="px-3 py-2.5">Console Output</th>
                <th className="px-3 py-2.5">Output Match</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                    No C program tasks recorded yet. Switch Workstation Power ON, compile and debug{' '}
                    <code>hello.c</code>, run it, and record at least 3 distinct tasks.
                  </td>
                </tr>
              ) : (
                readings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-100">{r.taskTitle}</td>
                    <td className="px-3 py-2.5 text-sky-300">{r.fileName}</td>
                    <td className="px-3 py-2.5 text-rose-300">{r.errorsFound}</td>
                    <td className="px-3 py-2.5 text-emerald-300">{r.errorsFixed}</td>
                    <td className="px-3 py-2.5 text-amber-200">{r.consoleOutput}</td>
                    <td className="px-3 py-2.5 text-emerald-400 font-bold">
                      {r.outputMatched ? 'Matched' : 'Mismatch'}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading for ${r.fileName}`}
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
      <ProgrammingEnvironmentGraph readings={readings} summary={summary} />

      {/* Program Structure & Step-by-Step Calculation */}
      <CalculationSection
        heading="Program Structure & Step-by-Step Verification"
        formula="#include <stdio.h>  →  int main(void) { ... }  →  return 0;"
        steps={calculationSteps}
        emptyText="Compile, run, and record C program tasks above to see your live build and verification breakdown."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={PROG_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Complete at least ${PROG_MIN_READINGS} distinct C program tasks (Hello World and simple arithmetic) to unlock the final verification result.`}
        discussion={
          summary.unlocked ? (
            <p>
              Verified C toolchain workflow across {summary.totalTasks} distinct programs using{' '}
              <strong>{COMPILER_STANDARDS[summary.recordedSetup.standardId].label}</strong>. All{' '}
              {summary.totalErrorsFound} encountered preprocessor, syntax, and linker diagnostics
              were resolved ({summary.totalErrorsFixed} fixed), producing 100% matched console
              output with exit code 0.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={PROG_ENV_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={PROG_ENV_VIVA} />
    </ExperimentShell>
  );
};
