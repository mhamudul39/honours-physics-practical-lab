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
import { IoLibraryFunctionsGraph } from '../components/IoLibraryFunctionsGraph';
import { IoLibraryFunctionsSvg } from '../components/IoLibraryFunctionsSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  IO_LIB_PRECAUTIONS,
  IO_LIB_REPORT,
  IO_LIB_TEXTS,
  IO_LIB_VIVA,
} from '../data/content/io-library-functions';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  IO_MIN_READINGS,
  MATH_FUNCS,
  MATH_FUNC_LIST,
  PRINTF_FORMATS,
  buildCSourceTemplate,
  compileAndRunIoProgram,
  computeIoSummary,
  validateIoReading,
  type IoCompileRunResult,
  type IoReading,
  type IoSetup,
  type MathFuncId,
  type PrintfFormatId,
} from '../utils/ioLibraryFunctions';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'io-library-functions';

export const IoLibraryFunctionsPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<IoReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.fnId}:${r.primaryInput.toFixed(4)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        fnId: (readings[0]?.setup.fnId ?? 'sqrt') as MathFuncId,
        secondaryB: readings[0]?.setup.secondaryB ?? 4,
        formatSpec: '%.4f' as PrintfFormatId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workstation ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [fnId, setFnId] = useState<MathFuncId>(initialSettings.fnId);
  const [secondaryBText, setSecondaryBText] = useState<string>(String(initialSettings.secondaryB));
  const [primaryInputText, setPrimaryInputText] = useState<string>(
    String(MATH_FUNCS[initialSettings.fnId].defaultPrimary)
  );
  const [formatSpec, setFormatSpec] = useState<PrintfFormatId>(initialSettings.formatSpec);
  const [linkMathFlag, setLinkMathFlag] = useState<boolean>(true);
  const [code, setCode] = useState<string>(() =>
    buildCSourceTemplate(initialSettings.fnId, initialSettings.formatSpec)
  );
  const [runResult, setRunResult] = useState<IoCompileRunResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const funcSpec = MATH_FUNCS[fnId];
  const parsedPrimary = Number.parseFloat(primaryInputText);
  const parsedSecondaryB = Number.parseFloat(secondaryBText);

  const activeSetup: IoSetup = useMemo(
    () => ({
      fnId,
      secondaryB:
        fnId === 'sqrt' ? (Number.isFinite(parsedSecondaryB) ? parsedSecondaryB : 4) : 0,
    }),
    [fnId, parsedSecondaryB]
  );

  usePersistExperimentSettings(EXPERIMENT_ID, {
    fnId,
    secondaryB: activeSetup.secondaryB,
    formatSpec,
  });

  const validation = useMemo(
    () => validateIoReading(powerOn, runResult, parsedPrimary, readings, activeSetup),
    [powerOn, runResult, parsedPrimary, readings, activeSetup]
  );

  const summary = useMemo(
    () => computeIoSummary(readings, activeSetup),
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

  const handleSelectFunc = (nextFn: MathFuncId) => {
    setFnId(nextFn);
    setPrimaryInputText(String(MATH_FUNCS[nextFn].defaultPrimary));
    if (nextFn === 'sqrt' && (!Number.isFinite(parsedSecondaryB) || parsedSecondaryB <= 0)) {
      setSecondaryBText(String(MATH_FUNCS.sqrt.defaultSecondaryB));
    }
    setCode(buildCSourceTemplate(nextFn, formatSpec));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleSelectFormat = (nextFmt: PrintfFormatId) => {
    setFormatSpec(nextFmt);
    setCode(buildCSourceTemplate(fnId, nextFmt));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handlePrimaryChange = (val: string) => {
    setPrimaryInputText(val);
    setRunResult(null);
  };

  const handleSecondaryChange = (val: string) => {
    setSecondaryBText(val);
    setRunResult(null);
  };

  const handleCompileAndRun = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before compiling and running.');
      return;
    }
    const res = compileAndRunIoProgram({
      powerOn,
      code,
      fnId,
      primaryInput: parsedPrimary,
      secondaryB: activeSetup.secondaryB,
      formatSpec,
      linkMathFlag,
    });
    setRunResult(res);
    if (!res.ok) {
      setStatusMessage(res.diagnostics[0] ?? 'Compilation or domain error detected.');
    } else {
      setStatusMessage(
        `Compiled with -lm and executed cleanly: "${res.consoleLine}". Ready to record trial.`
      );
    }
  };

  const handleRecord = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this trial yet.');
      return;
    }
    if (!runResult || !runResult.ok || runResult.exactOutput === null || runResult.displayedNumericValue === null) {
      return;
    }
    const inputDisplay = funcSpec.usesSecondaryB
      ? `a = ${parsedPrimary}, b = ${activeSetup.secondaryB}`
      : `${funcSpec.inputSymbol} = ${parsedPrimary}${funcSpec.inputUnit ? ` ${funcSpec.inputUnit}` : ''}`;

    const nextRow: IoReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fnId,
      primaryInput: parsedPrimary,
      secondaryB: activeSetup.secondaryB,
      inputDisplay,
      scanfSpec: funcSpec.usesSecondaryB ? '%lf %lf' : '%lf',
      printfSpec: formatSpec,
      formattedOutput: runResult.formattedOutput,
      displayedNumericValue: runResult.displayedNumericValue,
      exactOutput: runResult.exactOutput,
      roundingErrorPct: runResult.roundingErrorPct,
      consoleLine: runResult.consoleLine,
      setup: activeSetup,
    };

    setReadings((prev) => [...prev, nextRow]);
    setStatusMessage(`Recorded ${funcSpec.callName} reading (${inputDisplay} → ${runResult.formattedOutput}).`);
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
    setLinkMathFlag(true);
    setCode(buildCSourceTemplate(fnId, formatSpec));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    if (readings.length === 0) return;
    const rec = readings[0].setup;
    setFnId(rec.fnId);
    if (rec.fnId === 'sqrt') {
      setSecondaryBText(String(rec.secondaryB));
    }
    setPrimaryInputText(String(MATH_FUNCS[rec.fnId].defaultPrimary));
    setCode(buildCSourceTemplate(rec.fnId, formatSpec));
    setRunResult(null);
    setStatusMessage(`Restored recorded <math.h> setup (${MATH_FUNCS[rec.fnId].callName}).`);
  };

  const recordedInputs = useMemo(
    () => readings.map((r) => r.primaryInput),
    [readings]
  );

  const nextPreset = useMemo(
    () =>
      funcSpec.presets.find(
        (p) => !recordedInputs.some((rec) => Math.abs(rec - p) < 1e-4)
      ),
    [funcSpec.presets, recordedInputs]
  );

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const recSpec = MATH_FUNCS[summary.recordedSetup.fnId];
    const sample = summary.sortedReadings[0];

    let formulaSubst = '';
    if (recSpec.id === 'sqrt') {
      formulaSubst = `h = sqrt(${sample.primaryInput}² + ${sample.secondaryB}²) = sqrt(${(
        sample.primaryInput ** 2 +
        sample.secondaryB ** 2
      ).toFixed(4)}) = ${sample.exactOutput.toFixed(6)}`;
    } else if (recSpec.id === 'pow') {
      formulaSubst = `A = π × pow(${sample.primaryInput}, 2) = 3.141593 × ${(
        sample.primaryInput ** 2
      ).toFixed(4)} = ${sample.exactOutput.toFixed(6)}`;
    } else if (recSpec.id === 'sin') {
      const rad = (sample.primaryInput * Math.PI) / 180;
      formulaSubst = `rad = ${sample.primaryInput}° × π / 180 = ${rad.toFixed(6)} rad  →  sin(rad) = ${sample.exactOutput.toFixed(6)}`;
    } else {
      formulaSubst = `y = log(${sample.primaryInput}) = ln(${sample.primaryInput}) = ${sample.exactOutput.toFixed(6)}`;
    }

    const errExpr = readings.map((r) => r.roundingErrorPct.toFixed(4)).join(' + ');

    return [
      {
        title: '1. Formatted Input Parsing (scanf)',
        expression: `Function: ${recSpec.title}\nInput specifier: scanf("${sample.scanfSpec}", ...)  |  First trial: ${sample.inputDisplay}`,
        result: `${readings.length} trial(s) parsed`,
      },
      {
        title: `2. <math.h> Evaluation (${recSpec.callName})`,
        expression: `${recSpec.formulaLabel}\n${formulaSubst}`,
        result: `Exact = ${sample.exactOutput.toFixed(6)}`,
      },
      {
        title: '3. Formatted stdout Verification (printf)',
        expression: `printf specifier: "${sample.printfSpec}"  →  Displayed: ${sample.formattedOutput}\nRelative rounding error = |${sample.displayedNumericValue} − ${sample.exactOutput.toFixed(6)}| / |${sample.exactOutput.toFixed(6)}| × 100% = ${sample.roundingErrorPct.toFixed(4)}%`,
        result: `Out = ${sample.formattedOutput}`,
      },
      {
        title: '4. Mean Formatting Error Across All Recorded Trials',
        expression: `Mean Error = (${errExpr}) / ${readings.length} = ${summary.meanRoundingErrorPct.toFixed(4)}%`,
        result: `${summary.meanRoundingErrorPct.toFixed(4)}%`,
      },
    ];
  }, [readings, summary]);

  const resultItems = useMemo(() => {
    const recSpec = MATH_FUNCS[summary.recordedSetup.fnId];
    return [
      {
        label: 'Library Function Verified',
        value: `${recSpec.callName} — PASS`,
        subValue: recSpec.formulaLabel,
        tone: 'emerald' as const,
        testId: 'io-result-status',
      },
      {
        label: 'Mean Formatting Error',
        value: `${summary.meanRoundingErrorPct.toFixed(4)}%`,
        subValue: `Max trial error: ${summary.maxRoundingErrorPct.toFixed(4)}%`,
        tone: 'amber' as const,
        testId: 'io-result-err',
      },
      {
        label: 'Format Specifiers Verified',
        value: summary.formatsUsed.join(', ') || '—',
        subValue: `scanf("${recSpec.usesSecondaryB ? '%lf %lf' : '%lf'}") + printf()`,
        tone: 'sky' as const,
      },
      {
        label: 'Distinct Inputs Verified',
        value: `${summary.count} readings`,
        subValue: 'Linked with <math.h> (-lm)',
        tone: 'slate' as const,
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const recSpec = MATH_FUNCS[summary.recordedSetup.fnId];
    const pts = summary.sortedReadings.map((r) => ({
      x: r.primaryInput,
      y: r.displayedNumericValue,
    }));
    const series: PrintGraphConfig['series'] = [
      {
        name: `${recSpec.callName} Curve`,
        kind: 'line',
        color: '#d97706',
        points: pts,
      },
      {
        name: 'Recorded Trials',
        kind: 'scatter',
        color: '#0284c7',
        points: pts,
      },
    ];
    return {
      title: `${recSpec.outputLabel} vs ${recSpec.inputLabel} (${recSpec.callName})`,
      xLabel: recSpec.inputUnit ? `${recSpec.inputLabel} (${recSpec.inputUnit})` : recSpec.inputLabel,
      yLabel: recSpec.outputUnit ? `${recSpec.outputLabel} (${recSpec.outputUnit})` : recSpec.outputLabel,
      series,
    };
  }, [summary]);

  const reportColumns = [
    'Function',
    'Input Value(s)',
    'Format Used',
    'Formatted Output',
    'Exact Reference',
    'Rounding Err (%)',
  ];
  const reportRows = summary.sortedReadings.map((r) => [
    MATH_FUNCS[r.fnId].callName,
    r.inputDisplay,
    `${r.scanfSpec} / ${r.printfSpec}`,
    r.formattedOutput,
    r.exactOutput.toFixed(6),
    `${r.roundingErrorPct.toFixed(4)}%`,
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Verified <math.h> Function: ${MATH_FUNCS[summary.recordedSetup.fnId].title}`,
        `Format Specifiers Used: ${summary.formatsUsed.join(', ')}`,
        `Distinct Input Trials Recorded: ${summary.count}`,
        `Mean Relative Formatting Error: ${summary.meanRoundingErrorPct.toFixed(4)}%`,
      ]
    : ['Record at least 3 distinct inputs for the selected <math.h> function to unlock final results.'];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={IO_LIB_TEXTS.title}
      subtitle=""
      tableHeading="Formatted I/O and <math.h> Observation Table"
      content={IO_LIB_REPORT}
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
                value: `Record at least ${IO_MIN_READINGS} distinct inputs to finalize results.`,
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
        <span className="text-amber-300">{funcSpec.callName}</span>
        <span className="text-sky-300">
          {powerOn && runResult?.ok ? runResult.formattedOutput : formatSpec}
        </span>
        <span className="text-slate-300" data-testid="io-mobile-progress">
          {readings.length} pts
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
      title={IO_LIB_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="A = π·pow(r, 2) | h = sqrt(a² + b²) | sin(θ_rad), log(x)"
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="io-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {IO_LIB_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Labelled Apparatus Diagram + Live Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <IoLibraryFunctionsSvg
          powerOn={powerOn}
          funcSpec={funcSpec}
          primaryInputText={primaryInputText}
          secondaryBText={secondaryBText}
          formatSpec={formatSpec}
          linkMathFlag={linkMathFlag}
          runResult={runResult}
        />
      </section>

      {/* Interactive C I/O & <math.h> Bench */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive scanf / printf &amp; &lt;math.h&gt; Bench
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="io-power-toggle"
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
            data-testid="io-setup-mismatch"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Active setup ({funcSpec.callName}) differs from recorded rows (
                {MATH_FUNCS[summary.recordedSetup.fnId].callName}). Recorded Result stays visible
                and frozen.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="io-restore-setup"
              className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-100 font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: <math.h> Function Selector + Format Specifier & Linker Flag */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Select <span className="normal-case">&lt;math.h&gt;</span> Library Function
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MATH_FUNC_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectFunc(item.id)}
                  data-testid={`io-fn-${item.id}`}
                  className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    fnId === item.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div>{item.title}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                      {item.formulaLabel}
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

          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                2. <span className="normal-case">printf()</span> Format Specifier
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PRINTF_FORMATS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleSelectFormat(fmt)}
                    data-testid={`io-fmt-${fmt.replace(/[^a-z0-9]/gi, '')}`}
                    className={`py-2 rounded-lg text-xs font-mono border cursor-pointer ${
                      formatSpec === fmt
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                3. Math Library Linker Flag (<span className="normal-case">-lm</span>)
              </div>
              <button
                type="button"
                onClick={() => {
                  setLinkMathFlag((v) => !v);
                  setRunResult(null);
                }}
                data-testid="io-lm-toggle"
                className={`w-full py-2 px-3 rounded-lg text-xs font-mono border text-left cursor-pointer ${
                  linkMathFlag
                    ? 'bg-emerald-950/50 border-emerald-400 text-emerald-200 font-bold'
                    : 'bg-rose-950/40 border-rose-400 text-rose-200 font-bold'
                }`}
              >
                {linkMathFlag ? 'Linker Flag: -lm ENABLED (libm linked)' : 'Linker Flag: -lm OFF (triggers linker error)'}
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: C Code Editor + stdin Input & Console Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Code Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="io-code-editor" className="font-semibold text-sky-300">
                C Source Editor — {funcSpec.fileName}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCode(buildCSourceTemplate(fnId, formatSpec));
                  setRunResult(null);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
              >
                Reset Template
              </button>
            </div>
            <textarea
              id="io-code-editor"
              data-testid="io-code-editor"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setRunResult(null);
              }}
              rows={11}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-700 bg-[#060b16] px-3 py-2.5 font-mono text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-sky-400 focus:outline-none resize-y"
            />
          </div>

          {/* stdin Input Controls + Execution Console */}
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-amber-300">
                  stdin Input Values ({funcSpec.usesSecondaryB ? 'scanf("%lf %lf", &a, &b)' : `scanf("%lf", &${funcSpec.inputSymbol})`})
                </span>
                {nextPreset !== undefined && (
                  <button
                    type="button"
                    onClick={() => handlePrimaryChange(String(nextPreset))}
                    data-testid="io-next-input"
                    className="text-xs font-mono px-2.5 py-1 rounded border border-sky-500/50 bg-sky-950/40 text-sky-200 hover:bg-sky-900/50 cursor-pointer"
                  >
                    Next Input ({funcSpec.inputSymbol}={nextPreset})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="io-primary-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    {funcSpec.inputLabel} ({funcSpec.inputSymbol}
                    {funcSpec.inputUnit ? `, ${funcSpec.inputUnit}` : ''})
                  </label>
                  <input
                    id="io-primary-input"
                    data-testid="io-primary-input"
                    type="number"
                    step="any"
                    value={primaryInputText}
                    onChange={(e) => handlePrimaryChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {funcSpec.usesSecondaryB && (
                  <div>
                    <label
                      htmlFor="io-secondary-input"
                      className="block text-[11px] font-mono text-slate-400 mb-1"
                    >
                      Fixed Leg b (cm)
                    </label>
                    <input
                      id="io-secondary-input"
                      data-testid="io-secondary-input"
                      type="number"
                      step="any"
                      value={secondaryBText}
                      onChange={(e) => handleSecondaryChange(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Input Presets */}
              <div className="flex flex-wrap gap-1.5">
                {funcSpec.presets.map((p) => {
                  const isRec =
                    !summary.setupMismatch &&
                    recordedInputs.some((rec) => Math.abs(rec - p) < 1e-4);
                  const isActive = Math.abs(parsedPrimary - p) < 1e-4;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePrimaryChange(String(p))}
                      data-testid={`io-preset-${p}`}
                      className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : isRec
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {p}
                      {isRec ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCompileAndRun}
                data-testid="io-run-btn"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Compile &amp; Run ({funcSpec.callName})
              </button>
            </div>

            {/* Console Output */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  Runtime Console Output (stdout)
                </span>
                <span className="text-slate-400">
                  {runResult ? (runResult.ok ? 'exit code: 0' : 'error') : 'idle'}
                </span>
              </div>
              <div
                data-testid="io-console-output"
                className="min-h-[82px] rounded border border-slate-800 bg-[#040812] p-2.5 font-mono text-xs space-y-1"
              >
                {!powerOn ? (
                  <div className="text-slate-500">$ (workstation offline — power OFF)</div>
                ) : !runResult ? (
                  <div className="text-slate-500">
                    $ enter stdin input and click Compile &amp; Run to observe formatted output
                  </div>
                ) : !runResult.ok ? (
                  runResult.diagnostics.map((d, i) => (
                    <div key={i} className="text-rose-300">
                      ✗ {d}
                    </div>
                  ))
                ) : (
                  <>
                    <div className="text-slate-400">
                      $ ./app &lt;&lt;&lt; &quot;
                      {funcSpec.usesSecondaryB
                        ? `${parsedPrimary} ${activeSetup.secondaryB}`
                        : `${parsedPrimary}`}
                      &quot;
                    </div>
                    <div className="text-emerald-300 text-sm font-bold">{runResult.consoleLine}</div>
                    <div className="text-[11px] text-slate-400">
                      Exact IEEE-754 double: {runResult.exactOutput?.toFixed(6)} · Rounding Err:{' '}
                      {runResult.roundingErrorPct.toFixed(4)}%
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Record Row & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="io-progress-count">
            Total Recorded: <strong className="text-amber-300">{readings.length}</strong> (min{' '}
            {IO_MIN_READINGS} distinct inputs for selected function)
          </div>
          <button
            type="button"
            onClick={handleRecord}
            data-testid="io-record-btn"
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
              validation.canRecord
                ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            Record Trial ({funcSpec.inputSymbol} = {primaryInputText || '?'})
          </button>
        </div>

        {statusMessage && (
          <div
            data-testid="io-status-msg"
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
            <span className="text-xs font-mono text-slate-400" data-testid="io-table-count">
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
                <th className="px-3 py-2.5">Function</th>
                <th className="px-3 py-2.5">Input Value(s)</th>
                <th className="px-3 py-2.5">Format Used</th>
                <th className="px-3 py-2.5">Formatted Output</th>
                <th className="px-3 py-2.5">Exact Reference</th>
                <th className="px-3 py-2.5">Rounding Err (%)</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                    No I/O readings recorded yet. Switch Workstation Power ON, choose a{' '}
                    <code>&lt;math.h&gt;</code> function, compile &amp; run with at least 3 distinct
                    inputs, and record each trial.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-sky-300 font-bold">
                      {MATH_FUNCS[r.fnId].callName}
                    </td>
                    <td className="px-3 py-2.5 text-slate-100">{r.inputDisplay}</td>
                    <td className="px-3 py-2.5 text-purple-300">
                      {r.scanfSpec} / {r.printfSpec}
                    </td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.formattedOutput}</td>
                    <td className="px-3 py-2.5 text-slate-300">{r.exactOutput.toFixed(6)}</td>
                    <td className="px-3 py-2.5 text-amber-300">
                      {r.roundingErrorPct.toFixed(4)}%
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading for ${r.inputDisplay}`}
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
      <IoLibraryFunctionsGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="A = π·pow(r, 2)  |  h = sqrt(a² + b²)  |  y = sin(θ_rad), log(x)"
        steps={calculationSteps}
        emptyText="Compile, run, and record input/output trials above to see the step-by-step calculation and precision analysis."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={IO_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${IO_MIN_READINGS} distinct inputs for the selected <math.h> function to unlock the verified result.`}
        discussion={
          summary.unlocked ? (
            <p>
              Verified formatted C input/output (<code>scanf</code>/<code>printf</code>) and{' '}
              <code>&lt;math.h&gt;</code> function{' '}
              <strong>{MATH_FUNCS[summary.recordedSetup.fnId].title}</strong> across{' '}
              {summary.count} distinct inputs with mean formatting error{' '}
              <strong>{summary.meanRoundingErrorPct.toFixed(4)}%</strong>.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={IO_LIB_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={IO_LIB_VIVA} />
    </ExperimentShell>
  );
};
