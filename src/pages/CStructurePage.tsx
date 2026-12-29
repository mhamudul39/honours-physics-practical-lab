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
import { CStructureGraph } from '../components/CStructureGraph';
import { CStructureSvg } from '../components/CStructureSvg';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  C_STRUCT_PRECAUTIONS,
  C_STRUCT_REPORT,
  C_STRUCT_TEXTS,
  C_STRUCT_VIVA,
} from '../data/content/c-structure';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  C_STRUCT_MIN_READINGS,
  SIZEOF_STUDENT_STRUCT,
  STRUCT_SORT_MODES,
  STRUCT_SORT_MODE_LIST,
  STUDENT_PRESETS,
  buildCStructSource,
  compileAndEvaluateStudent,
  computeCStructSummary,
  validateStudentReading,
  type CStructRunResult,
  type CStructSetup,
  type StructSortModeId,
  type StudentStructReading,
} from '../utils/cStructure';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'c-structure';

export const CStructurePage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<StudentStructReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => String(r.roll),
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        sortMode: (readings[0]?.setup.sortMode ?? 'avg-desc') as StructSortModeId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workstation ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [sortMode, setSortMode] = useState<StructSortModeId>(initialSettings.sortMode);
  const [nameText, setNameText] = useState<string>(STUDENT_PRESETS[0].name);
  const [rollText, setRollText] = useState<string>(String(STUDENT_PRESETS[0].roll));
  const [m1Text, setM1Text] = useState<string>(String(STUDENT_PRESETS[0].m1));
  const [m2Text, setM2Text] = useState<string>(String(STUDENT_PRESETS[0].m2));
  const [m3Text, setM3Text] = useState<string>(String(STUDENT_PRESETS[0].m3));
  const [code, setCode] = useState<string>(() => buildCStructSource(initialSettings.sortMode));
  const [runResult, setRunResult] = useState<CStructRunResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const sortSpec = STRUCT_SORT_MODES[sortMode];
  const parsedRoll = Number(rollText);
  const parsedM1 = Number(m1Text);
  const parsedM2 = Number(m2Text);
  const parsedM3 = Number(m3Text);

  const activeSetup: CStructSetup = useMemo(() => ({ sortMode }), [sortMode]);

  usePersistExperimentSettings(EXPERIMENT_ID, { sortMode });

  const validation = useMemo(
    () => validateStudentReading(powerOn, runResult, readings, activeSetup),
    [powerOn, runResult, readings, activeSetup]
  );

  const summary = useMemo(
    () => computeCStructSummary(readings, activeSetup),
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

  const handleSelectSortMode = (nextMode: StructSortModeId) => {
    setSortMode(nextMode);
    setCode(buildCStructSource(nextMode));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleApplyPreset = (idx: number) => {
    const p = STUDENT_PRESETS[idx];
    if (!p) return;
    setNameText(p.name);
    setRollText(String(p.roll));
    setM1Text(String(p.m1));
    setM2Text(String(p.m2));
    setM3Text(String(p.m3));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleCompileAndEvaluate = () => {
    if (!powerOn) {
      setStatusMessage('Switch the Lab Workstation power ON before compiling and evaluating.');
      return;
    }
    const res = compileAndEvaluateStudent({
      powerOn,
      code,
      name: nameText,
      roll: parsedRoll,
      m1: parsedM1,
      m2: parsedM2,
      m3: parsedM3,
    });
    setRunResult(res);
    if (!res.ok) {
      setStatusMessage(res.diagnostics[0] ?? 'Compilation or student field error detected.');
    } else {
      setStatusMessage(
        `Evaluated struct Student (Roll ${res.roll}, ${res.name}): Total=${res.total}, Avg=${res.average.toFixed(2)}, Grade=${res.grade}. Ready to add.`
      );
    }
  };

  const handleRecord = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot add this student record yet.');
      return;
    }
    if (!runResult || !runResult.ok) return;

    const nextRow: StudentStructReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: runResult.name,
      roll: runResult.roll,
      m1: runResult.m1,
      m2: runResult.m2,
      m3: runResult.m3,
      total: runResult.total,
      average: runResult.average,
      grade: runResult.grade,
      gpa: runResult.gpa,
      setup: activeSetup,
    };

    setReadings((prev) => [...prev, nextRow]);
    setStatusMessage(
      `Stored struct Student record #${runResult.roll} (${runResult.name}) — Avg ${runResult.average.toFixed(2)} (${runResult.grade}).`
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
    setCode(buildCStructSource(sortMode));
    setRunResult(null);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    if (readings.length === 0) return;
    const rec = readings[0].setup;
    setSortMode(rec.sortMode);
    setCode(buildCStructSource(rec.sortMode));
    setRunResult(null);
    setStatusMessage(
      `Restored recorded sort setup (${STRUCT_SORT_MODES[rec.sortMode].title}).`
    );
  };

  const recordedRolls = useMemo(() => new Set(readings.map((r) => r.roll)), [readings]);

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (summary.sortedReadings.length === 0) return [];
    const first = summary.sortedReadings[0];
    const avgList = summary.sortedReadings.map((r) => r.average.toFixed(2)).join(' + ');
    return [
      {
        title: `1. Total Marks for First Ranked Record (Roll ${first.roll} — ${first.name})`,
        expression: `Total = m₁ + m₂ + m₃ = ${first.m1} + ${first.m2} + ${first.m3} = ${first.total}`,
        result: `Total = ${first.total}`,
      },
      {
        title: '2. Floating-Point Average & Grade Boundary Assignment',
        expression: `Average = (double)Total / 3.0 = ${first.total} / 3.0 = ${first.average.toFixed(2)}\nBoundary check → Grade = "${first.grade}" (GPA ${first.gpa.toFixed(2)})`,
        result: `${first.average.toFixed(2)} (${first.grade})`,
      },
      {
        title: '3. Class Mean Across All Stored struct Student Elements',
        expression: `Class Mean = (${avgList}) / ${summary.count} = ${summary.classAverage.toFixed(2)}`,
        result: `Mean = ${summary.classAverage.toFixed(2)}`,
      },
      {
        title: '4. Array of Structures Memory & Sorting Verification',
        expression: `Sort rule: ${STRUCT_SORT_MODES[summary.recordedSetup.sortMode].title}\nMemory allocated: ${summary.count} × ${SIZEOF_STUDENT_STRUCT} bytes = ${summary.totalBytes} bytes`,
        result: `${summary.totalBytes} B sorted`,
      },
    ];
  }, [summary]);

  const resultItems = useMemo(() => {
    const recSort = STRUCT_SORT_MODES[summary.recordedSetup.sortMode];
    return [
      {
        label: 'Structure Verification Status',
        value: 'Records Stored, Sorted & Displayed — PASS',
        subValue: `${recSort.title}`,
        tone: 'emerald' as const,
        testId: 'cs-result-status',
      },
      {
        label: 'Top Student Record',
        value: summary.topStudent
          ? `${summary.topStudent.name} (#${summary.topStudent.roll})`
          : '—',
        subValue: summary.topStudent
          ? `Avg ${summary.topStudent.average.toFixed(2)} · Grade ${summary.topStudent.grade}`
          : '',
        tone: 'amber' as const,
        testId: 'cs-result-top',
      },
      {
        label: 'Class Average Marks',
        value: `${summary.classAverage.toFixed(2)} / 100`,
        subValue: `Across ${summary.count} student struct(s)`,
        tone: 'sky' as const,
      },
      {
        label: 'Contiguous Struct Memory',
        value: `${summary.totalBytes} bytes`,
        subValue: `${summary.count} × sizeof(struct Student) (${SIZEOF_STUDENT_STRUCT} B)`,
        tone: 'slate' as const,
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const pts = summary.sortedReadings.map((r, i) => ({ x: i + 1, y: Number(r.average.toFixed(2)) }));
    return {
      title: `Student vs Average Marks (${STRUCT_SORT_MODES[summary.recordedSetup.sortMode].title})`,
      xLabel: 'Sorted Record Position (1..n)',
      yLabel: 'Average Marks (%)',
      series: [
        {
          name: 'Student Average',
          kind: 'line',
          color: '#0284c7',
          points: pts,
        },
        {
          name: 'Records',
          kind: 'scatter',
          color: '#d97706',
          points: pts,
        },
      ],
    };
  }, [summary]);

  const reportColumns = [
    'Rank / Index',
    'Roll',
    'Student Name',
    'Marks (m1, m2, m3)',
    'Total',
    'Average',
    'Grade',
  ];
  const reportRows = summary.sortedReadings.map((r, idx) => [
    `s[${idx}]`,
    String(r.roll),
    r.name,
    `${r.m1}, ${r.m2}, ${r.m3}`,
    String(r.total),
    r.average.toFixed(2),
    `${r.grade} (${r.gpa.toFixed(2)})`,
  ]);
  const reportSummaryLines = summary.unlocked
    ? [
        `Active Sort Rule: ${STRUCT_SORT_MODES[summary.recordedSetup.sortMode].title}`,
        `Total Student Records Stored: ${summary.count} (${summary.totalBytes} bytes contiguous memory)`,
        `Class Average Marks: ${summary.classAverage.toFixed(2)} / 100`,
        `Top Performer: ${summary.topStudent?.name ?? '—'} (Roll ${summary.topStudent?.roll ?? '—'}, Avg ${summary.topStudent?.average.toFixed(2) ?? '—'}, Grade ${summary.topStudent?.grade ?? '—'})`,
      ]
    : [
        `Add at least ${C_STRUCT_MIN_READINGS} distinct student records to unlock final sorted results.`,
      ];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={C_STRUCT_TEXTS.title}
      subtitle=""
      tableHeading="Sorted Array of struct Student Records"
      content={C_STRUCT_REPORT}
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
                value: `Add at least ${C_STRUCT_MIN_READINGS} distinct student records to finalize results.`,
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
        <span className="text-amber-300 truncate">Roll {rollText || '?'}</span>
        <span className="text-sky-300">
          {powerOn && runResult?.ok ? `${runResult.average.toFixed(1)} (${runResult.grade})` : 'idle'}
        </span>
        <span className="text-slate-300" data-testid="cs-mobile-progress">
          {readings.length} stu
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
          onClick={handleCompileAndEvaluate}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 cursor-pointer"
        >
          Eval
        </button>
        <button
          type="button"
          onClick={handleRecord}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Add Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={C_STRUCT_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="Total = m₁ + m₂ + m₃  |  Avg = Total / 3.0  |  Grade Boundaries"
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="cs-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {C_STRUCT_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Labelled Apparatus Diagram + Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <CStructureSvg
          powerOn={powerOn}
          sortSpec={sortSpec}
          nameText={nameText}
          rollText={rollText}
          m1Text={m1Text}
          m2Text={m2Text}
          m3Text={m3Text}
          runResult={runResult}
          sortedReadings={summary.sortedReadings}
        />
      </section>

      {/* Interactive C Structure Bench */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive C <span className="font-mono text-amber-300">struct Student</span> Bench
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="cs-power-toggle"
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

        {/* Setup mismatch banner */}
        {summary.setupMismatch && (
          <div
            data-testid="cs-setup-mismatch"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Active sort order ({sortSpec.title}) differs from your recorded array (
                {STRUCT_SORT_MODES[summary.recordedSetup.sortMode].title}). Recorded Result stays
                visible and frozen.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="cs-restore-setup"
              className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-100 font-bold hover:bg-amber-500/30 cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Sort Order Selector */}
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
            1. Select Array of Structures Sorting Rule (<span className="normal-case">struct Student s[]</span>)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STRUCT_SORT_MODE_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSortMode(item.id)}
                data-testid={`cs-sort-${item.id}`}
                className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  sortMode === item.id
                    ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div>
                  <div>{item.title}</div>
                  <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                    {item.ruleLabel}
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

        {/* Code Editor + Student Record Form & Console */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* C Source Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="cs-code-editor" className="font-semibold text-sky-300">
                C Source Editor — {sortSpec.fileName}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCode(buildCStructSource(sortMode));
                  setRunResult(null);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
              >
                Reset Template
              </button>
            </div>
            <textarea
              id="cs-code-editor"
              data-testid="cs-code-editor"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setRunResult(null);
              }}
              rows={15}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-700 bg-[#060b16] px-3 py-2.5 font-mono text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-sky-400 focus:outline-none resize-y"
            />
          </div>

          {/* Student Fields + Console */}
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-3">
              <div className="text-xs font-mono font-semibold text-amber-300">
                2. Enter Student Record Fields (name, roll, 3 subject marks)
              </div>

              {/* Quick Student Presets */}
              <div className="flex flex-wrap gap-1.5">
                {STUDENT_PRESETS.map((p, idx) => {
                  const isRec = !summary.setupMismatch && recordedRolls.has(p.roll);
                  const isActive = parsedRoll === p.roll && nameText === p.name;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleApplyPreset(idx)}
                      data-testid={`cs-preset-${idx}`}
                      className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : isRec
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {p.label}
                      {isRec ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cs-name-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Student Name (char name[32])
                  </label>
                  <input
                    id="cs-name-input"
                    data-testid="cs-name-input"
                    type="text"
                    value={nameText}
                    onChange={(e) => {
                      setNameText(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cs-roll-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Roll Number (int roll, unique)
                  </label>
                  <input
                    id="cs-roll-input"
                    data-testid="cs-roll-input"
                    type="number"
                    step="1"
                    value={rollText}
                    onChange={(e) => {
                      setRollText(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="cs-m1-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Physics (m1)
                  </label>
                  <input
                    id="cs-m1-input"
                    data-testid="cs-m1-input"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={m1Text}
                    onChange={(e) => {
                      setM1Text(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cs-m2-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Maths (m2)
                  </label>
                  <input
                    id="cs-m2-input"
                    data-testid="cs-m2-input"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={m2Text}
                    onChange={(e) => {
                      setM2Text(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cs-m3-input"
                    className="block text-[11px] font-mono text-slate-400 mb-1"
                  >
                    Lab (m3)
                  </label>
                  <input
                    id="cs-m3-input"
                    data-testid="cs-m3-input"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={m3Text}
                    onChange={(e) => {
                      setM3Text(e.target.value);
                      setRunResult(null);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCompileAndEvaluate}
                data-testid="cs-run-btn"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Compile &amp; Evaluate struct Student
              </button>
            </div>

            {/* Runtime Console */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  Runtime Struct Inspector (stdout)
                </span>
                <span className="text-slate-400">
                  {runResult ? (runResult.ok ? 'exit code: 0' : 'error') : 'idle'}
                </span>
              </div>
              <div
                data-testid="cs-console-output"
                className="min-h-[82px] rounded border border-slate-800 bg-[#040812] p-2.5 font-mono text-xs space-y-1"
              >
                {!powerOn ? (
                  <div className="text-slate-500">$ (workstation offline — power OFF)</div>
                ) : !runResult ? (
                  <div className="text-slate-500">
                    $ enter student fields and click Compile &amp; Evaluate to compute total, avg, and grade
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
                      assignGrade(&amp;st) verified · GPA = {runResult.gpa.toFixed(2)} · ready to insert
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Record Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="cs-progress-count">
            Total Records Stored: <strong className="text-amber-300">{readings.length}</strong> (min{' '}
            {C_STRUCT_MIN_READINGS} distinct student records)
          </div>
          <button
            type="button"
            onClick={handleRecord}
            data-testid="cs-record-btn"
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
              validation.canRecord
                ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            Add Student Record (Roll {rollText || '?'})
          </button>
        </div>

        {statusMessage && (
          <div
            data-testid="cs-status-msg"
            className="rounded-lg border border-amber-500/40 bg-amber-950/25 px-3 py-2 text-xs font-mono text-amber-200"
          >
            {statusMessage}
          </div>
        )}
      </section>

      {/* Observation Data Table (Sorted Array of Structures) */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Sorted Array of <span className="font-mono text-sky-300">struct Student</span> Table
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="cs-table-count">
              ({readings.length} records)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Slot</th>
                <th className="px-3 py-2.5">Roll</th>
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5">Marks (m1, m2, m3)</th>
                <th className="px-3 py-2.5">Total</th>
                <th className="px-3 py-2.5">Average</th>
                <th className="px-3 py-2.5">Grade</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-slate-500">
                    No student records stored yet. Switch Workstation Power ON, evaluate at least 3
                    distinct student records, and add each record into <code>struct Student s[]</code>.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-sky-300 font-bold">s[{idx}]</td>
                    <td className="px-3 py-2.5 text-amber-300 font-bold">{r.roll}</td>
                    <td className="px-3 py-2.5 text-slate-100 font-bold">{r.name}</td>
                    <td className="px-3 py-2.5 text-slate-300">
                      {r.m1}, {r.m2}, {r.m3}
                    </td>
                    <td className="px-3 py-2.5 text-purple-300 font-bold">{r.total}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">
                      {r.average.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-amber-200 font-bold">
                      {r.grade} ({r.gpa.toFixed(2)})
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete record for Roll ${r.roll} ${r.name}`}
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

      {/* Live Graph: Student vs Average Bar Chart */}
      <CStructureGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="Total = m₁ + m₂ + m₃  |  Average = Total / 3.0  |  Grade Boundaries (80/70/60/50/40)"
        steps={calculationSteps}
        emptyText="Evaluate and store student records above to see the step-by-step total, average, grade, and struct memory calculation."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={C_STRUCT_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Store at least ${C_STRUCT_MIN_READINGS} distinct student records in struct Student s[] to unlock the sorted verification result.`}
        discussion={
          summary.unlocked ? (
            <p>
              Stored, graded, sorted (
              <strong>{STRUCT_SORT_MODES[summary.recordedSetup.sortMode].title}</strong>), and
              displayed {summary.count} <code>struct Student</code> records cleanly with class mean{' '}
              <strong>{summary.classAverage.toFixed(2)}</strong> and top scorer{' '}
              <strong>
                {summary.topStudent?.name} (#{summary.topStudent?.roll},{' '}
                {summary.topStudent?.average.toFixed(2)}, Grade {summary.topStudent?.grade})
              </strong>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={C_STRUCT_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={C_STRUCT_VIVA} />
    </ExperimentShell>
  );
};
