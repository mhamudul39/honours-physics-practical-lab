import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Code2,
  FileText,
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
import { TextFileHandlingGraph } from '../components/TextFileHandlingGraph';
import { TextFileHandlingSvg } from '../components/TextFileHandlingSvg';
import {
  TEXT_FILE_PRECAUTIONS,
  TEXT_FILE_REPORT,
  TEXT_FILE_TEXTS,
  TEXT_FILE_VIVA,
} from '../data/content/text-file-handling';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  FILE_TARGETS,
  FILE_TARGET_LIST,
  FOPEN_MODES,
  FOPEN_MODE_LIST,
  TEXT_FILE_MIN_READINGS,
  TEXT_PAYLOAD_PRESETS,
  buildTextFileSource,
  compileAndRunTextFile,
  computeTextFileSummary,
  validateTextFileReading,
  type FileTargetId,
  type FopenModeId,
  type TextFileReading,
  type TextFileRunResult,
  type TextFileSetup,
} from '../utils/textFileHandling';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'text-file-handling';

export const TextFileHandlingPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<TextFileReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => r.signature,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        targetFile: (readings[0]?.setup.targetFile ?? 'lab_data.txt') as FileTargetId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workstation ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [targetFile, setTargetFile] = useState<FileTargetId>(initialSettings.targetFile);
  const [mode, setMode] = useState<FopenModeId>('w');
  const [payloadText, setPayloadText] = useState<string>(TEXT_PAYLOAD_PRESETS[0].payload);
  const [virtualLines, setVirtualLines] = useState<string[]>(() =>
    readings.length > 0 ? readings[readings.length - 1].resultingLines : []
  );
  const [code, setCode] = useState<string>(() =>
    buildTextFileSource(initialSettings.targetFile, 'w')
  );
  const [runResult, setRunResult] = useState<TextFileRunResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const modeSpec = FOPEN_MODES[mode];
  const activeSetup: TextFileSetup = useMemo(() => ({ targetFile }), [targetFile]);

  usePersistExperimentSettings(EXPERIMENT_ID, { targetFile });

  const validation = useMemo(
    () => validateTextFileReading(powerOn, runResult, readings, activeSetup),
    [powerOn, runResult, readings, activeSetup]
  );

  const summary = useMemo(
    () => computeTextFileSummary(readings, activeSetup),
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

  const handleSelectTargetFile = (nextFile: FileTargetId) => {
    setTargetFile(nextFile);
    setCode(buildTextFileSource(nextFile, mode));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleSelectMode = (nextMode: FopenModeId) => {
    setMode(nextMode);
    setCode(buildTextFileSource(targetFile, nextMode));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleApplyPreset = (idx: number) => {
    const p = TEXT_PAYLOAD_PRESETS[idx];
    if (!p) return;
    setMode(p.recommendedMode);
    setCode(buildTextFileSource(targetFile, p.recommendedMode));
    setPayloadText(p.payload);
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleCompileAndRun = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before compiling and executing file I/O.');
      return;
    }
    const res = compileAndRunTextFile({
      powerOn,
      code,
      targetFile,
      mode,
      payloadText,
      currentFileLines: virtualLines,
    });
    setRunResult(res);
    if (!res.ok) {
      setStatusMessage(res.diagnostics[0] ?? 'Compilation or fopen() error detected.');
    } else {
      setStatusMessage(`${res.consoleLine}. Ready to record file operation.`);
    }
  };

  const handleRecord = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this file operation yet.');
      return;
    }
    if (!runResult || !runResult.ok) return;

    const nextRow: TextFileReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      stepNumber: readings.length + 1,
      targetFile,
      mode: runResult.mode,
      linesWritten: runResult.linesWritten,
      linesReadBack: runResult.linesReadBack,
      wordCount: runResult.wordCount,
      charCount: runResult.charCount,
      contentMatches: runResult.contentMatches,
      resultingLines: runResult.resultingLines,
      signature: runResult.signature,
      setup: activeSetup,
    };

    setReadings((prev) => [...prev, nextRow]);
    setVirtualLines(runResult.resultingLines);
    setStatusMessage(
      `Recorded Step #${readings.length + 1} (fopen "${runResult.mode}") — ${runResult.linesReadBack} line(s), ${runResult.wordCount} words, ${runResult.charCount} chars.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => {
      const next = prev.filter((r) => r.id !== id);
      setVirtualLines(next.length > 0 ? next[next.length - 1].resultingLines : []);
      return next;
    });
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    setVirtualLines([]);
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setCode(buildTextFileSource(targetFile, mode));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    if (readings.length === 0) return;
    const rec = readings[0].setup;
    setTargetFile(rec.targetFile);
    setCode(buildTextFileSource(rec.targetFile, mode));
    setRunResult(null);
    setStatusMessage(`Restored recorded target file (${rec.targetFile}).`);
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.latestReading) return [];
    const latest = summary.latestReading;
    const wordPerLine = latest.resultingLines.map((ln) => ln.trim().split(/\s+/).filter(Boolean).length);
    const charPerLine = latest.resultingLines.map((ln) => ln.length + 1);

    return [
      {
        title: `1. Cumulative Line Count (L) in ${latest.targetFile}`,
        expression: `Logged operations: ${summary.count} step(s) (${summary.modesVerified.map((m) => `"${m}"`).join(', ')})\nLines persisted & read back via fgets(): L = ${latest.linesReadBack}`,
        result: `L = ${latest.linesReadBack} lines`,
      },
      {
        title: '2. Word Count Calculation (W = Σ words per line)',
        expression: `Words per line: ${wordPerLine.join(' + ')} = ${latest.wordCount} words`,
        result: `W = ${latest.wordCount} words`,
      },
      {
        title: '3. Character / Byte Count (C = Σ (len(line) + 1 for \\n))',
        expression: `Bytes per line (including '\\n'): ${charPerLine.join(' + ')} = ${latest.charCount} chars`,
        result: `C = ${latest.charCount} chars`,
      },
      {
        title: '4. Write / Append / Read Content Integrity',
        expression: `Total lines written across "w"/"a" steps: ${summary.totalLinesWritten}\nRead-back content comparison: ${summary.allMatched ? '100% Exact Byte Match (0% mismatch)' : 'Check log'}`,
        result: summary.allMatched ? 'Exact Match ✓' : 'Mismatch',
      },
    ];
  }, [summary]);

  const resultItems = useMemo(() => {
    const latest = summary.latestReading;
    return [
      {
        label: 'File I/O Verification Status',
        value: 'File Write, Read & Append Verified — PASS',
        subValue: `${summary.recordedSetup.targetFile} · Exact content match`,
        tone: 'emerald' as const,
        testId: 'tfh-result-status',
      },
      {
        label: 'fopen() Modes Tested',
        value: summary.modesVerified.map((m) => `"${m}"`).join(', ') || '—',
        subValue: `${summary.count} logged operation step(s)`,
        tone: 'amber' as const,
        testId: 'tfh-result-modes',
      },
      {
        label: 'Final Lines & Words',
        value: latest ? `${latest.linesReadBack} lines · ${latest.wordCount} words` : '—',
        subValue: latest ? `${latest.charCount} characters (incl. '\\n')` : '',
        tone: 'sky' as const,
      },
      {
        label: 'Content Integrity Error',
        value: '0.00%',
        subValue: 'All lines written match fgets() read-back',
        tone: 'slate' as const,
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length < 2) return undefined;
    return {
      title: `Operation Steps Progress (${summary.recordedSetup.targetFile})`,
      xLabel: 'File Operation Step (#)',
      yLabel: 'Cumulative Count (Words / Lines)',
      series: [
        {
          name: 'Cumulative Words (W)',
          kind: 'line',
          color: '#0284c7',
          points: readings.map((r, i) => ({ x: i + 1, y: r.wordCount })),
        },
        {
          name: 'Cumulative Lines (L)',
          kind: 'line',
          color: '#059669',
          points: readings.map((r, i) => ({ x: i + 1, y: r.linesReadBack })),
        },
      ],
    };
  }, [readings, summary]);

  const reportColumns = [
    'Step',
    'fopen Mode',
    'Lines Written',
    'Lines Read Back',
    'Word Count',
    'Char Count',
    'Match',
  ];
  const reportRows = readings.map((r, idx) => [
    `#${idx + 1}`,
    `"${r.mode}" (${FOPEN_MODES[r.mode].label.split(' ')[0]})`,
    String(r.linesWritten),
    String(r.linesReadBack),
    String(r.wordCount),
    String(r.charCount),
    r.contentMatches ? 'MATCH' : 'DIFF',
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Target Text File: ${summary.recordedSetup.targetFile}`,
        `Verified fopen() Modes: ${summary.modesVerified.map((m) => `"${m}"`).join(', ')}`,
        `Final Verified Counts: ${summary.latestReading?.linesReadBack ?? 0} lines, ${summary.latestReading?.wordCount ?? 0} words, ${summary.latestReading?.charCount ?? 0} characters.`,
        `Content Match: 100% exact match between written/appended text and fgets() read-back.`,
      ]
    : [
        `Record at least ${TEXT_FILE_MIN_READINGS} distinct file operations (e.g. Write, Append, Read) to unlock final results.`,
      ];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={TEXT_FILE_TEXTS.title}
      subtitle=""
      tableHeading="C Text File Operations Observation Table"
      content={TEXT_FILE_REPORT}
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
                value: `Record at least ${TEXT_FILE_MIN_READINGS} distinct file operations to finalize results.`,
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
        <span className="text-amber-300">fopen({modeSpec.code})</span>
        <span className="text-sky-300">
          {powerOn && runResult?.ok ? `${runResult.linesReadBack}L/${runResult.wordCount}W` : 'idle'}
        </span>
        <span className="text-slate-300" data-testid="tfh-mobile-progress">
          {readings.length} ops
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
          + Record Op
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={TEXT_FILE_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula='fopen(file, "w" | "a" | "r")  |  Line Count L  |  Word Count W'
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="tfh-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {TEXT_FILE_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Labelled Apparatus Diagram + Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <TextFileHandlingSvg
          powerOn={powerOn}
          targetFile={targetFile}
          modeSpec={modeSpec}
          virtualLines={virtualLines}
          runResult={runResult}
        />
      </section>

      {/* Interactive C Text File Handling Bench */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive C Text File I/O Bench
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="tfh-power-toggle"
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
            data-testid="tfh-setup-mismatch"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Active target file ({targetFile}) differs from your recorded file log (
                {summary.recordedSetup.targetFile}). Recorded Result stays visible and frozen.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="tfh-restore-setup"
              className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-100 font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: Target File + fopen Mode */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Select Target Virtual Text File
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FILE_TARGET_LIST.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleSelectTargetFile(f.id)}
                  data-testid={`tfh-file-${f.id.replace(/[^a-z0-9]/gi, '-')}`}
                  className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    targetFile === f.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div>{f.title}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                      {f.description}
                    </div>
                  </div>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: f.accentHex }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              2. Select <span className="normal-case">fopen()</span> Mode (<span className="normal-case">&quot;w&quot; / &quot;a&quot; / &quot;r&quot;</span>)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {FOPEN_MODE_LIST.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMode(m.id)}
                  data-testid={`tfh-mode-${m.id}`}
                  className={`px-2.5 py-2.5 rounded-lg text-xs font-mono border text-center transition-colors cursor-pointer ${
                    mode === m.id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>{m.label}</div>
                </button>
              ))}
            </div>
            <div className="text-[11px] font-mono text-slate-400">{modeSpec.summary}</div>
          </div>
        </div>

        {/* Row 2: C Source Editor + Text Payload / Virtual File Buffer & Console */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Code Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="tfh-code-editor" className="font-semibold text-sky-300">
                C Source Editor — file_io_{mode}.c
              </label>
              <button
                type="button"
                onClick={() => {
                  setCode(buildTextFileSource(targetFile, mode));
                  setRunResult(null);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
              >
                Reset Template
              </button>
            </div>
            <textarea
              id="tfh-code-editor"
              data-testid="tfh-code-editor"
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

          {/* Payload Input + Execution Console */}
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-amber-300">
                  3. Text Payload for fprintf() / Virtual File Content
                </span>
              </div>

              {/* Quick Payload Presets */}
              <div className="flex flex-wrap gap-1.5">
                {TEXT_PAYLOAD_PRESETS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPreset(idx)}
                    data-testid={`tfh-preset-${idx}`}
                    className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                      payloadText === p.payload && mode === p.recommendedMode
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {p.label} (&quot;{p.recommendedMode}&quot;)
                  </button>
                ))}
              </div>

              {mode === 'r' ? (
                <div className="rounded-lg border border-slate-800 bg-[#060b16] p-3 text-xs font-mono text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    Read Mode (&quot;r&quot;) — Reading Existing {targetFile}
                  </div>
                  <p className="text-slate-400">
                    {virtualLines.length > 0
                      ? `Currently ${virtualLines.length} persisted line(s) ready to read back via fgets().`
                      : `File ${targetFile} does not exist yet — run Write ("w") first or execute to observe fp == NULL.`}
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="tfh-payload-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Lines to {mode === 'w' ? 'Write ("w")' : 'Append ("a")'} to {targetFile}
                  </label>
                  <textarea
                    id="tfh-payload-input"
                    data-testid="tfh-payload-input"
                    rows={3}
                    value={payloadText}
                    onChange={(e) => {
                      setPayloadText(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm font-mono text-white focus:border-amber-400 focus:outline-none resize-y"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleCompileAndRun}
                data-testid="tfh-run-btn"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Compile &amp; Execute fopen(&quot;{targetFile}&quot;, {modeSpec.code})
              </button>
            </div>

            {/* Runtime Console */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  File I/O Execution Console (stdout)
                </span>
                <span className="text-slate-400">
                  {runResult ? (runResult.ok ? 'exit code: 0' : 'error') : 'idle'}
                </span>
              </div>
              <div
                data-testid="tfh-console-output"
                className="min-h-[82px] rounded border border-slate-800 bg-[#040812] p-2.5 font-mono text-xs space-y-1"
              >
                {!powerOn ? (
                  <div className="text-slate-500">$ (workstation offline — power OFF)</div>
                ) : !runResult ? (
                  <div className="text-slate-500">
                    $ choose fopen mode (&quot;w&quot;, &quot;a&quot;, or &quot;r&quot;) and click Compile &amp; Execute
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
                      fclose(fp) flushed · Content match: {runResult.contentMatches ? 'EXACT MATCH ✓' : 'DIFF'}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Record Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="tfh-progress-count">
            Total Operations Logged: <strong className="text-amber-300">{readings.length}</strong>{' '}
            (min {TEXT_FILE_MIN_READINGS} distinct operations)
          </div>
          <button
            type="button"
            onClick={handleRecord}
            data-testid="tfh-record-btn"
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
              validation.canRecord
                ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            Record File Operation (fopen {modeSpec.code})
          </button>
        </div>

        {statusMessage && (
          <div
            data-testid="tfh-status-msg"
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
            <h2 className="text-lg font-semibold text-white">File Operations Observation Table</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="tfh-table-count">
              ({readings.length} operations)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Step</th>
                <th className="px-3 py-2.5">fopen Mode</th>
                <th className="px-3 py-2.5">Lines Written</th>
                <th className="px-3 py-2.5">Lines Read Back</th>
                <th className="px-3 py-2.5">Words</th>
                <th className="px-3 py-2.5">Chars</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-slate-500">
                    No file operations logged yet. Switch Workstation Power ON, execute Write (
                    <code>&quot;w&quot;</code>), Append (<code>&quot;a&quot;</code>), and Read (
                    <code>&quot;r&quot;</code>), and record at least 3 operations.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-200 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300 font-bold">
                      &quot;{r.mode}&quot; ({FOPEN_MODES[r.mode].label.split(' ')[0]})
                    </td>
                    <td className="px-3 py-2.5 text-amber-300">{r.linesWritten}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.linesReadBack}</td>
                    <td className="px-3 py-2.5 text-purple-300 font-bold">{r.wordCount}</td>
                    <td className="px-3 py-2.5 text-slate-300">{r.charCount}</td>
                    <td className="px-3 py-2.5 text-emerald-400">
                      {r.contentMatches ? 'Match ✓' : 'Diff'}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete file operation step ${idx + 1}`}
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

      {/* Live Graph: Operation Steps Progress */}
      <TextFileHandlingGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="Line Count L = Σ lines  |  Word Count W = Σ tokens  |  Char Count C = Σ (len(line) + 1)"
        steps={calculationSteps}
        emptyText="Execute and record file operations above to see the step-by-step line, word, character, and content integrity verification."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={TEXT_FILE_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Log at least ${TEXT_FILE_MIN_READINGS} distinct text file operations (e.g. Write, Append, Read) to unlock the verified result.`}
        discussion={
          summary.unlocked ? (
            <p>
              Verified C text file operations on{' '}
              <strong>{FILE_TARGETS[summary.recordedSetup.targetFile].title}</strong> across{' '}
              {summary.count} steps (modes{' '}
              <code>{summary.modesVerified.map((m) => `"${m}"`).join(', ')}</code>), confirming{' '}
              <strong>{summary.latestReading?.linesReadBack ?? 0} lines</strong>,{' '}
              <strong>{summary.latestReading?.wordCount ?? 0} words</strong>, and{' '}
              <strong>{summary.latestReading?.charCount ?? 0} characters</strong> with exact
              write/append/read-back integrity.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={TEXT_FILE_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={TEXT_FILE_VIVA} />
    </ExperimentShell>
  );
};
