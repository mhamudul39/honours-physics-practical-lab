import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Code2,
  Play,
  Power,
  RotateCcw,
  Table2,
  Terminal,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { SelectionLogicGraph } from '../components/SelectionLogicGraph';
import { SelectionLogicSvg } from '../components/SelectionLogicSvg';
import {
  SELECTION_PRECAUTIONS,
  SELECTION_REPORT,
  SELECTION_TEXTS,
  SELECTION_VIVA,
} from '../data/content/selection-logic-functions';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  SELECTION_MIN_READINGS,
  SELECTION_MODES,
  SELECTION_MODE_LIST,
  buildSelectionSource,
  compileAndRunSelection,
  computeSelectionSummary,
  validateSelectionReading,
  type SelectionModeId,
  type SelectionReading,
  type SelectionRunResult,
  type SelectionSetup,
} from '../utils/selectionLogicFunctions';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'selection-logic-functions';

export const SelectionLogicPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<SelectionReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.modeId}:${r.primaryInput}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        modeId: (readings[0]?.setup.modeId ?? 'grade') as SelectionModeId,
        paramB: readings[0]?.setup.paramB ?? SELECTION_MODES.max3.defaultB,
        paramC: readings[0]?.setup.paramC ?? SELECTION_MODES.max3.defaultC,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workstation ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [modeId, setModeId] = useState<SelectionModeId>(initialSettings.modeId);
  const [primaryInputText, setPrimaryInputText] = useState<string>(
    String(SELECTION_MODES[initialSettings.modeId].defaultPrimary)
  );
  const [paramBText, setParamBText] = useState<string>(String(initialSettings.paramB));
  const [paramCText, setParamCText] = useState<string>(String(initialSettings.paramC));
  const [code, setCode] = useState<string>(() => buildSelectionSource(initialSettings.modeId));
  const [runResult, setRunResult] = useState<SelectionRunResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const modeSpec = SELECTION_MODES[modeId];
  const parsedPrimary = Number(primaryInputText);
  const parsedB = Number(paramBText);
  const parsedC = Number(paramCText);

  const activeSetup: SelectionSetup = useMemo(
    () => ({
      modeId,
      paramB: modeId === 'max3' ? (Number.isInteger(parsedB) ? parsedB : SELECTION_MODES.max3.defaultB) : 0,
      paramC: modeId === 'max3' ? (Number.isInteger(parsedC) ? parsedC : SELECTION_MODES.max3.defaultC) : 0,
    }),
    [modeId, parsedB, parsedC]
  );

  usePersistExperimentSettings(EXPERIMENT_ID, {
    modeId,
    paramB: activeSetup.paramB,
    paramC: activeSetup.paramC,
  });

  const validation = useMemo(
    () => validateSelectionReading(powerOn, runResult, parsedPrimary, readings, activeSetup),
    [powerOn, runResult, parsedPrimary, readings, activeSetup]
  );

  const summary = useMemo(
    () => computeSelectionSummary(readings, activeSetup),
    [readings, activeSetup]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) setRunResult(null);
      return next;
    });
    setStatusMessage(null);
  };

  const handleSelectMode = (nextMode: SelectionModeId) => {
    setModeId(nextMode);
    setPrimaryInputText(String(SELECTION_MODES[nextMode].defaultPrimary));
    setCode(buildSelectionSource(nextMode));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handlePrimaryChange = (val: string) => {
    setPrimaryInputText(val);
    setRunResult(null);
  };

  const handleCompileAndRun = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before compiling and executing.');
      return;
    }
    const res = compileAndRunSelection({
      powerOn,
      code,
      setup: {
        modeId,
        paramB: parsedB,
        paramC: parsedC,
      },
      primaryInput: parsedPrimary,
    });
    setRunResult(res);
    if (!res.ok) {
      setStatusMessage(res.diagnostics[0] ?? 'Compilation or input error detected.');
    } else {
      setStatusMessage(
        `Compiled and executed cleanly: "${res.consoleLine}" (${res.branchLabel}). Ready to record test case.`
      );
    }
  };

  const handleRecord = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this test case yet.');
      return;
    }
    if (!runResult || !runResult.ok || runResult.returnValue === null) return;

    const inputDisplay = modeSpec.usesBC
      ? `a = ${parsedPrimary}, b = ${activeSetup.paramB}, c = ${activeSetup.paramC}`
      : `${modeSpec.inputSymbol} = ${parsedPrimary}`;

    const functionCall = modeSpec.usesBC
      ? `maxOfThree(${parsedPrimary}, ${activeSetup.paramB}, ${activeSetup.paramC})`
      : modeId === 'grade'
        ? `gradePoint(${parsedPrimary})`
        : `factorial(${parsedPrimary})`;

    const nextRow: SelectionReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      modeId,
      primaryInput: parsedPrimary,
      inputDisplay,
      branchKey: runResult.branchKey,
      branchLabel: runResult.branchLabel,
      functionCall,
      returnValue: runResult.returnValue,
      returnDisplay: runResult.returnDisplay,
      errorPct: runResult.errorPct,
      setup: activeSetup,
    };

    setReadings((prev) => [...prev, nextRow]);
    setStatusMessage(`Recorded test case (${inputDisplay} → ${runResult.returnDisplay}).`);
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
    setCode(buildSelectionSource(modeId));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    if (readings.length === 0) return;
    const rec = readings[0].setup;
    setModeId(rec.modeId);
    if (rec.modeId === 'max3') {
      setParamBText(String(rec.paramB));
      setParamCText(String(rec.paramC));
    }
    setPrimaryInputText(String(SELECTION_MODES[rec.modeId].defaultPrimary));
    setCode(buildSelectionSource(rec.modeId));
    setRunResult(null);
    setStatusMessage(`Restored recorded C function setup (${SELECTION_MODES[rec.modeId].functionName}).`);
  };

  const recordedInputs = useMemo(() => readings.map((r) => r.primaryInput), [readings]);

  const nextPreset = useMemo(
    () => modeSpec.presets.find((p) => !recordedInputs.includes(p)),
    [modeSpec.presets, recordedInputs]
  );

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const recSpec = SELECTION_MODES[summary.recordedSetup.modeId];
    const sample = summary.sortedReadings[0];
    const lastSample = summary.sortedReadings[summary.sortedReadings.length - 1];

    let traceExpr = '';
    if (recSpec.id === 'grade') {
      traceExpr = `Case ${sample.inputDisplay} → ${sample.branchLabel} → Returned ${sample.returnDisplay}\nHighest tested case ${lastSample.inputDisplay} → ${lastSample.branchLabel} → Returned ${lastSample.returnDisplay}`;
    } else if (recSpec.id === 'max3') {
      traceExpr = `Call ${sample.functionCall}: ${sample.branchLabel} → Returned ${sample.returnDisplay}\nCall ${lastSample.functionCall}: ${lastSample.branchLabel} → Returned ${lastSample.returnDisplay}`;
    } else {
      const n = lastSample.primaryInput;
      const expanded =
        n <= 1
          ? '1 (base case n ≤ 1)'
          : Array.from({ length: n }, (_, i) => i + 1).join(' × ');
      traceExpr = `Base/lowest tested: ${sample.functionCall} = ${sample.returnDisplay}\nHighest tested: ${lastSample.functionCall} = ${expanded} = ${lastSample.returnDisplay}`;
    }

    return [
      {
        title: '1. User-Defined Function & Conditional Logic',
        expression: `Module: ${recSpec.title}\nRule: ${recSpec.formulaLabel}`,
        result: `${recSpec.functionName}`,
      },
      {
        title: '2. Branch Execution & Return Verification',
        expression: traceExpr,
        result: `${summary.distinctBranches} branch(es) hit`,
      },
      {
        title: '3. Overall Branch Accuracy Check',
        expression: `Tested ${summary.count} distinct input cases; mean relative error vs analytical specification = ${summary.meanErrorPct.toFixed(4)}%`,
        result: summary.meanErrorPct === 0 ? '100% Match' : `Err ${summary.meanErrorPct.toFixed(2)}%`,
      },
    ];
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    const recSpec = SELECTION_MODES[summary.recordedSetup.modeId];
    return [
      {
        label: 'Branch Verification Status',
        value: 'All Tested Branches Verified — PASS',
        subValue: `${recSpec.functionName} (0.00% error)`,
        tone: 'emerald' as const,
        testId: 'sl-result-status',
      },
      {
        label: 'Distinct Branches Executed',
        value: `${summary.distinctBranches} branch(es)`,
        subValue: `Across ${summary.count} distinct input cases`,
        tone: 'sky' as const,
        testId: 'sl-result-branches',
      },
      {
        label: 'Active Logic Construct',
        value: recSpec.id === 'grade' ? 'if / else if + switch' : 'if / else + User Function',
        subValue: recSpec.title,
        tone: 'amber' as const,
      },
      {
        label: 'Mean Return Error',
        value: `${summary.meanErrorPct.toFixed(4)}%`,
        subValue: 'Exact match with C specification',
        tone: 'slate' as const,
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const recSpec = SELECTION_MODES[summary.recordedSetup.modeId];
    const pts = summary.sortedReadings.map((r) => ({
      x: r.primaryInput,
      y: r.returnValue,
    }));
    const series: PrintGraphConfig['series'] = [
      {
        name: `${recSpec.functionName} Return`,
        kind: 'line',
        color: '#d97706',
        points: pts,
      },
      {
        name: 'Recorded Cases',
        kind: 'scatter',
        color: '#0284c7',
        points: pts,
      },
    ];
    return {
      title: `Input vs Output Cases (${recSpec.functionName})`,
      xLabel: `${recSpec.inputLabel} (${recSpec.inputSymbol})`,
      yLabel:
        recSpec.outputUnit && !recSpec.outputLabel.includes(recSpec.outputUnit)
          ? `${recSpec.outputLabel} (${recSpec.outputUnit})`
          : recSpec.outputLabel,
      series,
    };
  }, [summary]);

  const reportColumns = [
    'Input Case',
    'Branch Taken',
    'Function Call',
    'Return Value',
    'Verification',
  ];
  const reportRows = summary.sortedReadings.map((r) => [
    r.inputDisplay,
    r.branchLabel,
    r.functionCall,
    r.returnDisplay,
    r.errorPct === 0 ? 'Exact Match' : `${r.errorPct.toFixed(2)}% err`,
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Verified Module: ${SELECTION_MODES[summary.recordedSetup.modeId].title}`,
        `Distinct Test Cases Recorded: ${summary.count}`,
        `Distinct Conditional Branches Executed: ${summary.distinctBranches}`,
        `Branch Accuracy: All tested branches returned exact expected values (0.00% error).`,
      ]
    : [
        `Record at least ${SELECTION_MIN_READINGS} distinct test cases for the active C function to unlock final results.`,
      ];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={SELECTION_TEXTS.title}
      subtitle=""
      tableHeading="Selection Logic & Function Test Cases"
      content={SELECTION_REPORT}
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
                value: `Record at least ${SELECTION_MIN_READINGS} distinct test cases to finalize results.`,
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
        <span className="text-amber-300 truncate">{modeSpec.functionName}</span>
        <span className="text-sky-300">
          {powerOn && runResult?.ok ? runResult.returnDisplay : 'idle'}
        </span>
        <span className="text-slate-300" data-testid="sl-mobile-progress">
          {readings.length} cases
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
          onClick={handleCompileAndRun}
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
      title={SELECTION_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="Grade Boundaries (if/else if + switch) | max(a, b, c) | n! by User Function"
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="sl-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SELECTION_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Labelled Apparatus Diagram + Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <SelectionLogicSvg
          powerOn={powerOn}
          modeSpec={modeSpec}
          setup={activeSetup}
          primaryInputText={primaryInputText}
          runResult={runResult}
        />
      </section>

      {/* Interactive C Selection & Functions Bench */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive C Selection &amp; Functions Bench
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="sl-power-toggle"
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
              Reset Bench
            </button>
          </div>
        </div>

        {/* Setup mismatch warning */}
        {summary.setupMismatch && (
          <div
            data-testid="sl-setup-mismatch"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Active C function ({modeSpec.functionName}) differs from your recorded table (
                {SELECTION_MODES[summary.recordedSetup.modeId].functionName}). Recorded Result stays
                visible and frozen.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="sl-restore-setup"
              className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-100 font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Program Mode Selector */}
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
            1. Select C Function &amp; Selection Structure (<span className="normal-case">if-else / switch</span>)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {SELECTION_MODE_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectMode(item.id)}
                data-testid={`sl-mode-${item.id}`}
                className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  modeId === item.id
                    ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div>
                  <div>{item.title}</div>
                  <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                    {item.functionName}
                  </div>
                </div>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.accentHex }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Code Editor + Input & Console */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Code Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="sl-code-editor" className="font-semibold text-sky-300">
                C Source Editor — {modeSpec.fileName}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCode(buildSelectionSource(modeId));
                  setRunResult(null);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
              >
                Reset Template
              </button>
            </div>
            <textarea
              id="sl-code-editor"
              data-testid="sl-code-editor"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setRunResult(null);
              }}
              rows={13}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-700 bg-[#060b16] px-3 py-2.5 font-mono text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-sky-400 focus:outline-none resize-y"
            />
          </div>

          {/* Input Cases & Console */}
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-amber-300">
                  2. Test Case Inputs ({modeSpec.functionName})
                </span>
                {nextPreset !== undefined && (
                  <button
                    type="button"
                    onClick={() => handlePrimaryChange(String(nextPreset))}
                    data-testid="sl-next-case"
                    className="text-xs font-mono px-2.5 py-1 rounded border border-sky-500/50 bg-sky-950/40 text-sky-200 hover:bg-sky-900/50 cursor-pointer"
                  >
                    Next Case ({modeSpec.inputSymbol}={nextPreset})
                  </button>
                )}
              </div>

              <div className={`grid grid-cols-1 ${modeSpec.usesBC ? 'sm:grid-cols-3' : ''} gap-3`}>
                <div>
                  <label
                    htmlFor="sl-primary-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    {modeSpec.inputLabel} ({modeSpec.inputSymbol})
                  </label>
                  <input
                    id="sl-primary-input"
                    data-testid="sl-primary-input"
                    type="number"
                    step="1"
                    value={primaryInputText}
                    onChange={(e) => handlePrimaryChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {modeSpec.usesBC && (
                  <>
                    <div>
                      <label
                        htmlFor="sl-param-b"
                        className="block text-[11px] font-mono text-slate-400 mb-1"
                      >
                        Fixed Number (b)
                      </label>
                      <input
                        id="sl-param-b"
                        data-testid="sl-param-b"
                        type="number"
                        step="1"
                        value={paramBText}
                        onChange={(e) => {
                          setParamBText(e.target.value);
                          setRunResult(null);
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sl-param-c"
                        className="block text-[11px] font-mono text-slate-400 mb-1"
                      >
                        Fixed Number (c)
                      </label>
                      <input
                        id="sl-param-c"
                        data-testid="sl-param-c"
                        type="number"
                        step="1"
                        value={paramCText}
                        onChange={(e) => {
                          setParamCText(e.target.value);
                          setRunResult(null);
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Preset Test Cases */}
              <div className="flex flex-wrap gap-1.5">
                {modeSpec.presets.map((p) => {
                  const isRec = !summary.setupMismatch && recordedInputs.includes(p);
                  const isActive = parsedPrimary === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePrimaryChange(String(p))}
                      data-testid={`sl-preset-${p}`}
                      className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : isRec
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {modeSpec.inputSymbol}={p}
                      {isRec ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCompileAndRun}
                data-testid="sl-run-btn"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Compile &amp; Execute ({modeSpec.functionName})
              </button>
            </div>

            {/* Runtime Console */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  Execution Trace &amp; Console (stdout)
                </span>
                <span className="text-slate-400">
                  {runResult ? (runResult.ok ? 'exit code: 0' : 'error') : 'idle'}
                </span>
              </div>
              <div
                data-testid="sl-console-output"
                className="min-h-[86px] rounded border border-slate-800 bg-[#040812] p-2.5 font-mono text-xs space-y-1"
              >
                {!powerOn ? (
                  <div className="text-slate-500">$ (workstation offline — power OFF)</div>
                ) : !runResult ? (
                  <div className="text-slate-500">
                    $ enter a test case and click Compile &amp; Execute to trace branch &amp; return value
                  </div>
                ) : !runResult.ok ? (
                  runResult.diagnostics.map((d, i) => (
                    <div key={i} className="text-rose-300">
                      ✗ {d}
                    </div>
                  ))
                ) : (
                  <>
                    <div className="text-sky-300">Branch taken: {runResult.branchLabel}</div>
                    <div className="text-emerald-300 text-sm font-bold">{runResult.consoleLine}</div>
                    <div className="text-[11px] text-slate-400">
                      Returned value: {runResult.returnDisplay} · Exit status: 0
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Record Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="sl-progress-count">
            Total Recorded: <strong className="text-amber-300">{readings.length}</strong> (min{' '}
            {SELECTION_MIN_READINGS} distinct test cases for active function)
          </div>
          <button
            type="button"
            onClick={handleRecord}
            data-testid="sl-record-btn"
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
              validation.canRecord
                ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            Record Test Case ({modeSpec.inputSymbol} = {primaryInputText || '?'})
          </button>
        </div>

        {statusMessage && (
          <div
            data-testid="sl-status-msg"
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
            <span className="text-xs font-mono text-slate-400" data-testid="sl-table-count">
              ({readings.length} cases)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Input Case</th>
                <th className="px-3 py-2.5">Branch Taken</th>
                <th className="px-3 py-2.5">Function Call</th>
                <th className="px-3 py-2.5">Return Value</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                    No test cases recorded yet. Switch Workstation Power ON, choose a C function,
                    compile &amp; execute at least 3 distinct input cases, and record each branch.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-100 font-bold">{r.inputDisplay}</td>
                    <td className="px-3 py-2.5 text-sky-300">{r.branchLabel}</td>
                    <td className="px-3 py-2.5 text-purple-300">{r.functionCall}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.returnDisplay}</td>
                    <td className="px-3 py-2.5 text-amber-300">Verified</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete test case for ${r.inputDisplay}`}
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
      <SelectionLogicGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="Grade Boundaries (if/else if + switch)  |  max(a, b, c)  |  n! = 1 (n ≤ 1), n·(n−1)!"
        steps={calculationSteps}
        emptyText="Compile, execute, and record test cases above to see the branch trace and return verification."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={SELECTION_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${SELECTION_MIN_READINGS} distinct input cases for the active C function to unlock the verified result.`}
        discussion={
          summary.unlocked ? (
            <p>
              All tested conditional branches for{' '}
              <strong>{SELECTION_MODES[summary.recordedSetup.modeId].title}</strong> executed
              cleanly across {summary.count} distinct test cases ({summary.distinctBranches}{' '}
              branch path(s) covered) with exact user-defined function return values.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={SELECTION_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={SELECTION_VIVA} />
    </ExperimentShell>
  );
};
