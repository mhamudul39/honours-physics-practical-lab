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
import { LoopsArrayStringPointerGraph } from '../components/LoopsArrayStringPointerGraph';
import { LoopsArrayStringPointerSvg } from '../components/LoopsArrayStringPointerSvg';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  LOOPS_ASP_PRECAUTIONS,
  LOOPS_ASP_REPORT,
  LOOPS_ASP_TEXTS,
  LOOPS_ASP_VIVA,
} from '../data/content/loops-array-string-pointer';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  LOOPS_ASP_MIN_READINGS,
  LOOPS_ASP_PRESETS,
  LOOP_CONSTRUCTS,
  LOOP_CONSTRUCT_LIST,
  buildLoopsAspDedupeKey,
  buildLoopsAspSource,
  compileAndRunLoopsAsp,
  computeLoopsAspSummary,
  parseArrayInput,
  validateLoopsAspReading,
  type LoopConstructId,
  type LoopsAspReading,
  type LoopsAspRunResult,
  type LoopsAspSetup,
} from '../utils/loopsArrayStringPointer';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'loops-array-string-pointer';

export const LoopsArrayStringPointerPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<LoopsAspReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => buildLoopsAspDedupeKey(r.values, r.stringInput, r.ptrIndex),
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        loopType: (readings[0]?.setup.loopType ?? 'for') as LoopConstructId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workstation ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [loopType, setLoopType] = useState<LoopConstructId>(initialSettings.loopType);
  const [arrayText, setArrayText] = useState<string>(LOOPS_ASP_PRESETS[0].arrayText);
  const [stringText, setStringText] = useState<string>(LOOPS_ASP_PRESETS[0].stringText);
  const [ptrIndexText, setPtrIndexText] = useState<string>(String(LOOPS_ASP_PRESETS[0].ptrIndex));
  const [code, setCode] = useState<string>(() => buildLoopsAspSource(initialSettings.loopType));
  const [runResult, setRunResult] = useState<LoopsAspRunResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const loopSpec = LOOP_CONSTRUCTS[loopType];
  const parsedPtrIndex = Number(ptrIndexText);
  const parsedPreview = useMemo(() => parseArrayInput(arrayText), [arrayText]);

  const activeSetup: LoopsAspSetup = useMemo(() => ({ loopType }), [loopType]);

  usePersistExperimentSettings(EXPERIMENT_ID, { loopType });

  const validation = useMemo(
    () => validateLoopsAspReading(powerOn, runResult, readings, activeSetup),
    [powerOn, runResult, readings, activeSetup]
  );

  const summary = useMemo(
    () => computeLoopsAspSummary(readings, activeSetup),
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

  const handleSelectLoop = (nextLoop: LoopConstructId) => {
    setLoopType(nextLoop);
    setCode(buildLoopsAspSource(nextLoop));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleApplyPreset = (presetIdx: number) => {
    const preset = LOOPS_ASP_PRESETS[presetIdx];
    if (!preset) return;
    setArrayText(preset.arrayText);
    setStringText(preset.stringText);
    setPtrIndexText(String(preset.ptrIndex));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleCompileAndRun = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before compiling and executing.');
      return;
    }
    const res = compileAndRunLoopsAsp({
      powerOn,
      code,
      loopType,
      arrayText,
      stringText,
      ptrIndex: parsedPtrIndex,
    });
    setRunResult(res);
    if (!res.ok) {
      setStatusMessage(res.diagnostics[0] ?? 'Compilation or input bounds error detected.');
    } else {
      setStatusMessage(
        `Compiled and executed (${loopType} loop): Sum=${res.sum}, Avg=${res.average.toFixed(2)}, Rev="${res.reversedString}", *(p+${res.ptrIndex})=${res.ptrDerefValue}. Ready to record.`
      );
    }
  };

  const handleRecord = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this run yet.');
      return;
    }
    if (!runResult || !runResult.ok) return;

    const nextRow: LoopsAspReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      loopType,
      values: runResult.values,
      arrayIterations: runResult.arrayIterations,
      sum: runResult.sum,
      average: runResult.average,
      maxValue: runResult.maxValue,
      maxIndex: runResult.maxIndex,
      stringInput: runResult.stringInput,
      stringLength: runResult.stringLength,
      reversedString: runResult.reversedString,
      ptrIndex: runResult.ptrIndex,
      ptrAddress: runResult.ptrAddress,
      ptrDerefValue: runResult.ptrDerefValue,
      pointerVerified: runResult.pointerVerified,
      setup: activeSetup,
    };

    setReadings((prev) => [...prev, nextRow]);
    setStatusMessage(
      `Recorded run #${readings.length + 1}: [${runResult.values.join(', ')}], "${runResult.stringInput}", *(p+${runResult.ptrIndex})=${runResult.ptrDerefValue}.`
    );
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
    setCode(buildLoopsAspSource(loopType));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    if (readings.length === 0) return;
    const rec = readings[0].setup;
    setLoopType(rec.loopType);
    setCode(buildLoopsAspSource(rec.loopType));
    setRunResult(null);
    setStatusMessage(`Restored recorded loop setup (${LOOP_CONSTRUCTS[rec.loopType].title}).`);
  };

  const recordedKeys = useMemo(
    () => new Set(readings.map((r) => buildLoopsAspDedupeKey(r.values, r.stringInput, r.ptrIndex))),
    [readings]
  );

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.latestReading) return [];
    const r = summary.latestReading;
    const sumExpr = r.values.join(' + ');
    return [
      {
        title: `1. Loop Traversal & Array Sum (${r.loopType} loop)`,
        expression: `n = ${r.arrayIterations} iterations\nS = ${sumExpr} = ${r.sum}`,
        result: `Sum = ${r.sum}`,
      },
      {
        title: '2. Floating-Point Average & Maximum Element',
        expression: `x̄ = (double)S / n = ${r.sum} / ${r.arrayIterations} = ${r.average.toFixed(2)}\nMax element: arr[${r.maxIndex}] = ${r.maxValue}`,
        result: `Avg = ${r.average.toFixed(2)}`,
      },
      {
        title: '3. Null-Terminated String Length & Reversal',
        expression: `Input string: "${r.stringInput}" (ends with '\\0')\nstrlen = ${r.stringLength}  →  Reversed: "${r.reversedString}"`,
        result: `Rev = "${r.reversedString}"`,
      },
      {
        title: '4. Pointer Arithmetic & Dereference Verification',
        expression: `addr(p + ${r.ptrIndex}) = 0x7ffd1000 + ${r.ptrIndex} × 4 = ${r.ptrAddress}\n*(p + ${r.ptrIndex}) = ${r.ptrDerefValue}  ===  arr[${r.ptrIndex}] (${r.values[r.ptrIndex]})`,
        result: `*(p+${r.ptrIndex}) = ${r.ptrDerefValue}`,
      },
    ];
  }, [summary]);

  const resultItems = useMemo(() => {
    const recLoop = LOOP_CONSTRUCTS[summary.recordedSetup.loopType];
    return [
      {
        label: 'Task Verification Status',
        value: 'Loop, Array, String & Pointer — PASS',
        subValue: `${recLoop.title} (${summary.count} datasets)`,
        tone: 'emerald' as const,
        testId: 'lasp-result-status',
      },
      {
        label: 'Total Loop Iterations',
        value: `${summary.totalIterations} passes`,
        subValue: `Mean array average: ${summary.meanAverage.toFixed(2)}`,
        tone: 'amber' as const,
        testId: 'lasp-result-iters',
      },
      {
        label: 'Pointer Dereference',
        value: summary.allPointersVerified ? '*(p + k) === arr[k]' : 'Check Bounds',
        subValue: '4-byte int stride verified across all runs',
        tone: 'sky' as const,
      },
      {
        label: 'String Operations',
        value: `${summary.count} / ${summary.count} Verified`,
        subValue: 'Exact length & null-terminated reverse',
        tone: 'slate' as const,
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    const row = summary.latestReading;
    if (!row || row.values.length < 2) return undefined;
    const pts = row.values.map((v, i) => ({ x: i, y: v }));
    const minVal = Math.min(0, ...row.values);
    const maxVal = Math.max(10, ...row.values);
    return {
      title: `Array Index vs Element Value (${row.loopType} loop, Avg = ${row.average.toFixed(2)})`,
      xLabel: 'Array Index (i)',
      yLabel: 'Element Value arr[i]',
      yDomain: [minVal, Math.ceil(maxVal * 1.15)],
      series: [
        {
          name: 'arr[i] Values',
          kind: 'line',
          color: '#0284c7',
          points: pts,
        },
        {
          name: 'Elements',
          kind: 'scatter',
          color: '#d97706',
          points: pts,
        },
      ],
    };
  }, [summary]);

  const reportColumns = [
    'Loop (Iter)',
    'Array Values',
    'Sum / Avg / Max',
    'String (Len → Rev)',
    'Pointer &arr[k] → *(p+k)',
  ];
  const reportRows = readings.map((r) => [
    `${r.loopType} (${r.arrayIterations})`,
    `[${r.values.join(', ')}]`,
    `${r.sum} / ${r.average.toFixed(2)} / ${r.maxValue}`,
    `${r.stringInput} (${r.stringLength} → ${r.reversedString})`,
    `p+${r.ptrIndex} (${r.ptrAddress}) → ${r.ptrDerefValue}`,
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Verified Loop Construct: ${LOOP_CONSTRUCTS[summary.recordedSetup.loopType].title}`,
        `Total Datasets Verified: ${summary.count} (${summary.totalIterations} total array iterations)`,
        `Pointer Dereference Identity: *(p + k) === arr[k] verified across all runs (sizeof(int) = 4 B).`,
        `String Operations: Length and null-terminated reversal verified across all runs.`,
      ]
    : [
        `Record at least ${LOOPS_ASP_MIN_READINGS} distinct array/string/pointer runs to unlock final results.`,
      ];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={LOOPS_ASP_TEXTS.title}
      subtitle=""
      tableHeading="Loops, Array, String & Pointer Observation Table"
      content={LOOPS_ASP_REPORT}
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
                value: `Record at least ${LOOPS_ASP_MIN_READINGS} distinct runs to finalize results.`,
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
        <span className="text-amber-300">{loopType} loop</span>
        <span className="text-sky-300">
          {powerOn && runResult?.ok ? `*(p+${runResult.ptrIndex})=${runResult.ptrDerefValue}` : 'idle'}
        </span>
        <span className="text-slate-300" data-testid="lasp-mobile-progress">
          {readings.length} runs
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
      title={LOOPS_ASP_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="S = Σ a[i]  |  x̄ = S / n  |  *(p + k) = a[k]"
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="lasp-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {LOOPS_ASP_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Labelled Apparatus Diagram + Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <LoopsArrayStringPointerSvg
          powerOn={powerOn}
          loopSpec={loopSpec}
          arrayText={arrayText}
          stringText={stringText}
          ptrIndex={parsedPtrIndex}
          runResult={runResult}
        />
      </section>

      {/* Interactive Loops, Array, String & Pointer Bench */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive Loops, Array, String &amp; Pointer Bench
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="lasp-power-toggle"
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
            data-testid="lasp-setup-mismatch"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Active loop construct ({loopSpec.title}) differs from your recorded table (
                {LOOP_CONSTRUCTS[summary.recordedSetup.loopType].title}). Recorded Result stays
                visible and frozen.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="lasp-restore-setup"
              className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-100 font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Loop Construct Selector */}
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
            1. Select Loop Construct (<span className="normal-case">for / while</span>)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LOOP_CONSTRUCT_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectLoop(item.id)}
                data-testid={`lasp-loop-${item.id}`}
                className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  loopType === item.id
                    ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div>
                  <div>{item.title}</div>
                  <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                    {item.syntaxLabel}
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

        {/* Code Editor + Inputs & Console */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Code Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="lasp-code-editor" className="font-semibold text-sky-300">
                C Source Editor — {loopSpec.fileName}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCode(buildLoopsAspSource(loopType));
                  setRunResult(null);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
              >
                Reset Template
              </button>
            </div>
            <textarea
              id="lasp-code-editor"
              data-testid="lasp-code-editor"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setRunResult(null);
              }}
              rows={14}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-700 bg-[#060b16] px-3 py-2.5 font-mono text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-sky-400 focus:outline-none resize-y"
            />
          </div>

          {/* Inputs + Console */}
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-amber-300">
                  2. Array, C String &amp; Pointer Inputs
                </span>
              </div>

              {/* Quick Dataset Presets */}
              <div className="flex flex-wrap gap-1.5">
                {LOOPS_ASP_PRESETS.map((preset, idx) => {
                  const pVals = parseArrayInput(preset.arrayText).values;
                  const pKey = buildLoopsAspDedupeKey(pVals, preset.stringText, preset.ptrIndex);
                  const isRec = !summary.setupMismatch && recordedKeys.has(pKey);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(idx)}
                      data-testid={`lasp-preset-${idx}`}
                      className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                        arrayText === preset.arrayText && stringText === preset.stringText
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : isRec
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {preset.label}
                      {isRec ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <div>
                  <label
                    htmlFor="lasp-array-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Array Elements int arr[] (3–10 integers, comma or space separated)
                  </label>
                  <input
                    id="lasp-array-input"
                    data-testid="lasp-array-input"
                    type="text"
                    value={arrayText}
                    onChange={(e) => {
                      setArrayText(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="lasp-string-input"
                      className="block text-[11px] font-mono text-slate-400 mb-1"
                    >
                      C String char str[] (1–20 chars)
                    </label>
                    <input
                      id="lasp-string-input"
                      data-testid="lasp-string-input"
                      type="text"
                      value={stringText}
                      onChange={(e) => {
                        setStringText(e.target.value);
                        setRunResult(null);
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lasp-ptr-index"
                      className="block text-[11px] font-mono text-slate-400 mb-1"
                    >
                      Pointer Index k (0..{Math.max(0, parsedPreview.values.length - 1)})
                    </label>
                    <input
                      id="lasp-ptr-index"
                      data-testid="lasp-ptr-index"
                      type="number"
                      step="1"
                      min="0"
                      max={Math.max(0, parsedPreview.values.length - 1)}
                      value={ptrIndexText}
                      onChange={(e) => {
                        setPtrIndexText(e.target.value);
                        setRunResult(null);
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCompileAndRun}
                data-testid="lasp-run-btn"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Compile &amp; Execute ({loopType} loop)
              </button>
            </div>

            {/* Runtime Console */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  Execution Console Output (stdout)
                </span>
                <span className="text-slate-400">
                  {runResult ? (runResult.ok ? 'exit code: 0' : 'error') : 'idle'}
                </span>
              </div>
              <div
                data-testid="lasp-console-output"
                className="min-h-[86px] rounded border border-slate-800 bg-[#040812] p-2.5 font-mono text-xs space-y-1"
              >
                {!powerOn ? (
                  <div className="text-slate-500">$ (workstation offline — power OFF)</div>
                ) : !runResult ? (
                  <div className="text-slate-500">
                    $ enter array, string, and pointer index k, then click Compile &amp; Execute
                  </div>
                ) : !runResult.ok ? (
                  runResult.diagnostics.map((d, i) => (
                    <div key={i} className="text-rose-300">
                      ✗ {d}
                    </div>
                  ))
                ) : (
                  <>
                    <div className="text-emerald-300 font-bold break-all">
                      {runResult.consoleLine}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Loop iterations: {runResult.arrayIterations} (array) + {runResult.stringIterations} (string) · Pointer check: *(p+{runResult.ptrIndex}) === arr[{runResult.ptrIndex}] ✓
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Record Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="lasp-progress-count">
            Total Recorded: <strong className="text-amber-300">{readings.length}</strong> (min{' '}
            {LOOPS_ASP_MIN_READINGS} distinct runs for active loop construct)
          </div>
          <button
            type="button"
            onClick={handleRecord}
            data-testid="lasp-record-btn"
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
              validation.canRecord
                ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            Record Run
          </button>
        </div>

        {statusMessage && (
          <div
            data-testid="lasp-status-msg"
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
            <span className="text-xs font-mono text-slate-400" data-testid="lasp-table-count">
              ({readings.length} runs)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Loop (Iter)</th>
                <th className="px-3 py-2.5">Array Values</th>
                <th className="px-3 py-2.5">Sum / Avg / Max</th>
                <th className="px-3 py-2.5">String (Len / Rev)</th>
                <th className="px-3 py-2.5">Pointer &amp;arr[k] → *(p+k)</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                    No runs recorded yet. Switch Workstation Power ON, choose a loop construct,
                    compile &amp; execute at least 3 distinct array/string/pointer datasets, and
                    record each run.
                  </td>
                </tr>
              ) : (
                readings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-sky-300 font-bold">
                      {r.loopType} ({r.arrayIterations})
                    </td>
                    <td className="px-3 py-2.5 text-slate-100">[{r.values.join(', ')}]</td>
                    <td className="px-3 py-2.5 text-amber-300">
                      {r.sum} / {r.average.toFixed(2)} / {r.maxValue}
                    </td>
                    <td className="px-3 py-2.5 text-purple-300">
                      {r.stringInput} (L={r.stringLength}, {r.reversedString})
                    </td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">
                      {r.ptrAddress} → *(p+{r.ptrIndex})={r.ptrDerefValue}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete run for string ${r.stringInput}`}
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

      {/* Live Graph: Array Index vs Value Bar Chart */}
      <LoopsArrayStringPointerGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="S = Σ a[i]  |  x̄ = S / n  |  *(p + k) = a[k]  |  addr(p + k) = base + 4k"
        steps={calculationSteps}
        emptyText="Compile, execute, and record array, string, and pointer runs above to see the step-by-step calculation."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={LOOPS_ASP_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${LOOPS_ASP_MIN_READINGS} distinct array, string, and pointer runs for the active loop construct to unlock the verified result.`}
        discussion={
          summary.unlocked ? (
            <p>
              Verified C <strong>{LOOP_CONSTRUCTS[summary.recordedSetup.loopType].title}</strong>,
              array aggregation (sum, average, max), null-terminated string reversal, and pointer
              dereferencing (<code>*(p + k) === arr[k]</code>) across {summary.count} distinct
              datasets ({summary.totalIterations} total array iterations).
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={LOOPS_ASP_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={LOOPS_ASP_VIVA} />
    </ExperimentShell>
  );
};
