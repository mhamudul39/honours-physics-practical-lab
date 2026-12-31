import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
  Zap,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { SequentialFlipFlopsSvg } from '../components/SequentialFlipFlopsSvg';
import { SequentialFlipFlopsGraph } from '../components/SequentialFlipFlopsGraph';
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
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  FLIP_FLOP_MIN_READINGS,
  FLIP_FLOP_SPECS,
  evaluateFlipFlopTransition,
  isDuplicateFlipFlopReading,
  summarizeFlipFlopReadings,
  type Bit,
  type FlipFlopReading,
  type FlipFlopSetup,
  type FlipFlopTimingSample,
  type FlipFlopTransition,
  type FlipFlopType,
} from '../utils/sequentialFlipFlops';
import {
  SEQ_FF_PRECAUTIONS,
  SEQ_FF_REPORT,
  SEQ_FF_TEXTS,
  SEQ_FF_VIVA,
} from '../data/content/sequential-logic-flip-flops';

const EXPERIMENT_ID = 'sequential-logic-flip-flops';
const FF_TYPES: FlipFlopType[] = ['sr', 'd', 'jk', 't'];

export const SequentialFlipFlopsPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings] = useExperimentReadings<FlipFlopReading>(EXPERIMENT_ID);

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{ ffType: FlipFlopType }>(EXPERIMENT_ID, {
        ffType: readings[0]?.ffType ?? 'jk',
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [ffType, setFfType] = useState<FlipFlopType>(initialSettings.ffType);
  const [inA, setInA] = useState<Bit>(1);
  const [inB, setInB] = useState<Bit>(0);
  const [preN, setPreN] = useState<Bit>(1);
  const [clrN, setClrN] = useState<Bit>(1);
  const [qState, setQState] = useState<Bit>(0);
  const [forbiddenState, setForbiddenState] = useState(false);
  const [clockCount, setClockCount] = useState(0);
  const [lastTransition, setLastTransition] = useState<FlipFlopTransition | null>(null);
  const [timingSamples, setTimingSamples] = useState<FlipFlopTimingSample[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { ffType });

  const spec = FLIP_FLOP_SPECS[ffType];
  const activeSetup: FlipFlopSetup = { ffType };
  const summary = useMemo(
    () => summarizeFlipFlopReadings(readings, activeSetup),
    [readings, ffType]
  );
  const recSpec = FLIP_FLOP_SPECS[summary.recordedSetup.ffType];

  const applyAsyncIfActive = (nextPre: Bit, nextClr: Bit, activePower: boolean, typeNow: FlipFlopType) => {
    if (!activePower) return;
    if (nextPre === 1 && nextClr === 1) return;
    const tr = evaluateFlipFlopTransition({
      ffType: typeNow,
      preN: nextPre,
      clrN: nextClr,
      inA,
      inB,
      qNow: qState,
    });
    const nextStep = timingSamples.length + 1;
    setLastTransition(tr);
    if (tr.forbidden) {
      setForbiddenState(true);
      setStatusMsg(`FORBIDDEN ASYNC STATE: ${tr.actionLabel}`);
    } else {
      setForbiddenState(false);
      setQState(tr.qNext ?? 0);
      setStatusMsg(`${tr.actionLabel} applied immediately (independent of clock).`);
    }
    setTimingSamples((prev) => [
      ...prev,
      {
        step: nextStep,
        inA,
        inB: FLIP_FLOP_SPECS[typeNow].inputBLabel ? inB : null,
        preN: nextPre,
        clrN: nextClr,
        qBefore: qState,
        qAfter: tr.qNext,
        forbidden: tr.forbidden,
        asyncOverride: true,
        label: tr.actionLabel,
      },
    ]);
  };

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) {
        setForbiddenState(false);
        setLastTransition(null);
        setStatusMsg('Trainer +5 V DC Power switched OFF. IC returned to standby.');
      } else {
        setQState(0);
        setForbiddenState(false);
        setStatusMsg(
          `Trainer +5 V DC Power switched ON (${spec.shortName}). Set inputs and press Apply Clock Edge.`
        );
      }
      return next;
    });
  };

  const handleSelectFfType = (nextType: FlipFlopType) => {
    if (nextType === ffType) return;
    const nextSpec = FLIP_FLOP_SPECS[nextType];
    setFfType(nextType);
    setQState(0);
    setForbiddenState(false);
    setClockCount(0);
    setLastTransition(null);
    setTimingSamples([]);
    setPreN(1);
    setClrN(1);
    setStatusMsg(
      `Mounted ${nextSpec.name} (${nextSpec.edgeLabel}) on trainer board.`
    );
  };

  const handleRestoreRecordedSetup = () => {
    const recType = summary.recordedSetup.ffType;
    const restoredSpec = FLIP_FLOP_SPECS[recType];
    setFfType(recType);
    setQState(0);
    setForbiddenState(false);
    setClockCount(0);
    setLastTransition(null);
    setTimingSamples([]);
    setPreN(1);
    setClrN(1);
    setStatusMsg(
      `Restored recorded flip-flop setup: ${restoredSpec.shortName} (${restoredSpec.edgeLabel}).`
    );
  };

  const handleTogglePreN = () => {
    const nextPre: Bit = preN === 1 ? 0 : 1;
    setPreN(nextPre);
    if (nextPre === 0) {
      applyAsyncIfActive(nextPre, clrN, powerOn, ffType);
    } else {
      setForbiddenState(false);
      setStatusMsg("PRE' released to HIGH (1).");
    }
  };

  const handleToggleClrN = () => {
    const nextClr: Bit = clrN === 1 ? 0 : 1;
    setClrN(nextClr);
    if (nextClr === 0) {
      applyAsyncIfActive(preN, nextClr, powerOn, ffType);
    } else {
      setForbiddenState(false);
      setStatusMsg("CLR' released to HIGH (1).");
    }
  };

  const handleApplyClockEdge = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON before applying clock edges.');
      return;
    }

    const tr = evaluateFlipFlopTransition({
      ffType,
      preN,
      clrN,
      inA,
      inB,
      qNow: qState,
    });

    const nextClk = clockCount + 1;
    setClockCount(nextClk);
    setLastTransition(tr);

    if (tr.forbidden) {
      setForbiddenState(true);
      setStatusMsg(`Clock Pulse #${nextClk}: ${tr.actionLabel}`);
    } else {
      setForbiddenState(false);
      setQState(tr.qNext ?? 0);
      setStatusMsg(
        `Clock Pulse #${nextClk} (${spec.edgeLabel}): ${tr.inputDisplay}, Q_now=${tr.qNow} → Q_next=${tr.qNext}, Q'_next=${tr.qBarNext} (${tr.actionLabel}).`
      );
    }

    setTimingSamples((prev) => [
      ...prev,
      {
        step: nextClk,
        inA,
        inB: spec.inputBLabel ? inB : null,
        preN,
        clrN,
        qBefore: qState,
        qAfter: tr.qNext,
        forbidden: tr.forbidden,
        asyncOverride: tr.asyncOverride,
        label: tr.actionLabel,
      },
    ]);
  };

  const handleRecordTransition = () => {
    if (!powerOn) {
      setStatusMsg('Trainer Power is OFF. Switch +5 V DC Power ON first.');
      return;
    }
    if (!lastTransition || lastTransition.ffType !== ffType) {
      setStatusMsg(
        'Apply a Clock Edge (or active-LOW PRE\'/CLR\' override) first so the flip-flop latches a transition to record.'
      );
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Observation table is locked to ${recSpec.shortName}. Restore ${recSpec.shortName} or clear the table before recording ${spec.shortName} rows.`
      );
      return;
    }
    if (isDuplicateFlipFlopReading(readings, lastTransition.comboKey)) {
      setStatusMsg(
        `Duplicate combination refused: (${lastTransition.inputDisplay}, Q_now=${lastTransition.qNow}, PRE'=${lastTransition.preN}, CLR'=${lastTransition.clrN}) is already recorded.`
      );
      return;
    }

    const newReading: FlipFlopReading = {
      id: `ff-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...lastTransition,
      setup: { ffType },
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Row #${next.length}: ${newReading.inputDisplay}, Q_now=${newReading.qNow} → ${
        newReading.forbidden ? 'FORBIDDEN' : `Q_next=${newReading.qNext}`
      } (${newReading.actionLabel}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted flip-flop truth-table row.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded flip-flop truth-table rows.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.unlocked || readings.length === 0) return [];
    return [
      {
        title: `1. Characteristic Equation for ${recSpec.shortName}`,
        expression: `Characteristic Law: ${recSpec.characteristicEq}\nTrigger Mode: ${recSpec.edgeLabel}  |  IC: ${recSpec.icNumber}`,
        result: `${readings.length} rows`,
      },
      {
        title: '2. Row-by-Row Truth-Table Verification',
        expression: readings
          .map(
            (r, i) =>
              `Row ${i + 1}: [${r.inputDisplay}, PRE'=${r.preN}, CLR'=${r.clrN}, Q=${r.qNow}] → ${
                r.forbidden ? 'FORBIDDEN / INVALID' : `Q_next=${r.qNext}, Q'=${r.qBarNext}`
              } (${r.actionLabel}) ✓`
          )
          .join('\n'),
        result: `${summary.verifiedCount}/${summary.count} OK`,
      },
      {
        title: '3. Truth-Table Accuracy & Logic Error',
        expression: `Accuracy = (${summary.verifiedCount} / ${summary.count}) × 100% = ${summary.accuracyPct.toFixed(
          2
        )}%\nLogic Error = 100% − ${summary.accuracyPct.toFixed(2)}%`,
        result: `${summary.percentError.toFixed(2)}% err`,
      },
    ];
  }, [readings, recSpec, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    return [
      {
        label: 'Verified Flip-Flop IC',
        value: recSpec.shortName,
        subValue: `${recSpec.icNumber} · ${recSpec.edgeLabel}`,
        tone: 'sky' as const,
        testId: 'ff-result-type',
      },
      {
        label: 'Truth-Table Match Rate',
        value: `${summary.verifiedCount} / ${summary.count} (${summary.accuracyPct.toFixed(1)}%)`,
        subValue: summary.forbiddenCaptured
          ? 'Includes explicitly flagged FORBIDDEN state'
          : 'All synchronous & async states verified',
        tone: 'emerald' as const,
        testId: 'ff-result-match',
      },
      {
        label: 'Logic Verification Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `Against ${recSpec.characteristicEq}`,
        tone: 'amber' as const,
        testId: 'ff-result-error',
      },
    ];
  }, [summary, recSpec]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (timingSamples.length < 2) return undefined;
    return {
      title: `Digital Timing Output Q vs Clock Cycle (${spec.shortName})`,
      xLabel: 'Clock Pulse Index',
      yLabel: 'Output Logic Level Q (0 / 1)',
      series: [
        {
          name: 'Output Q',
          kind: 'line',
          color: '#059669',
          points: timingSamples.map((s) => ({ x: s.step, y: s.qAfter ?? 0 })),
        },
      ],
    };
  }, [timingSamples, spec.shortName]);

  const reportColumns = [
    '#',
    "PRE' / CLR'",
    'Inputs',
    'Q_now',
    'Q_next',
    "Q'_next",
    'Operation / Status',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    `${r.preN} / ${r.clrN}`,
    r.inputDisplay,
    String(r.qNow),
    r.forbidden ? 'INVALID' : String(r.qNext),
    r.forbidden ? 'INVALID' : String(r.qBarNext),
    r.actionLabel,
  ]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={SEQ_FF_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Verified Flip-Flop Truth Table (${recSpec.shortName})`}
      content={SEQ_FF_REPORT}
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
                value: `Record at least ${FLIP_FLOP_MIN_READINGS} distinct transitions to unlock truth-table verification.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={summary.unlocked ? [summary.verdict] : []}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · ${spec.shortName}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[155px]">
          {powerOn ? (forbiddenState ? 'FORBIDDEN' : `Q=${qState}, Q'=${qState === 1 ? 0 : 1}`) : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length} / {FLIP_FLOP_MIN_READINGS}+ rows
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={SEQ_FF_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={SEQ_FF_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SEQ_FF_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <SequentialFlipFlopsSvg
          powerOn={powerOn}
          ffType={ffType}
          inA={inA}
          inB={inB}
          preN={preN}
          clrN={clrN}
          qState={qState}
          forbidden={forbiddenState}
          clockCount={clockCount}
        />

        {/* Sticky Live Readout Bar */}
        <div
          data-testid="ff-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">IC &amp; Supply</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON (+5V) · ${spec.shortName}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Switch Inputs</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {spec.inputBLabel
                  ? `${spec.inputALabel}=${inA}, ${spec.inputBLabel}=${inB}`
                  : `${spec.inputALabel}=${inA}`}{' '}
                · PRE&apos;={preN} CLR&apos;={clrN}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Latched Output Q / Q&apos;</div>
              <div
                data-testid="ff-q-readout"
                className={`font-bold mt-0.5 ${
                  !powerOn
                    ? 'text-slate-400'
                    : forbiddenState
                      ? 'text-rose-400'
                      : 'text-emerald-300'
                }`}
              >
                {!powerOn
                  ? '—'
                  : forbiddenState
                    ? 'FORBIDDEN / INVALID'
                    : `Q = ${qState}  ·  Q' = ${qState === 1 ? 0 : 1}`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Last Edge Action</div>
              <div className="font-bold text-amber-300 mt-0.5 truncate">
                {powerOn && lastTransition ? lastTransition.actionLabel : 'Waiting for clock edge'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Trainer Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Flip-Flop Trainer Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="ff-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Trainer +5 V Power: ON' : 'Trainer +5 V Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="ff-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to{' '}
                  <strong>{recSpec.shortName}</strong>. Restore {recSpec.shortName} to add more
                  rows or clear the table to test {spec.shortName}.
                </span>
              </div>
              <button
                type="button"
                data-testid="ff-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recSpec.shortName}
              </button>
            </div>
          )}

          {/* Forbidden State Alert */}
          {powerOn && forbiddenState && (
            <div
              role="alert"
              data-testid="ff-forbidden-warning"
              className="rounded-lg border border-rose-500/60 bg-rose-950/50 p-3 flex items-start gap-2.5 text-xs sm:text-sm font-mono text-rose-200"
            >
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>FORBIDDEN / INVALID STATE DETECTED:</strong>{' '}
                {preN === 0 && clrN === 0
                  ? "Simultaneous active-LOW PRE'=0 and CLR'=0 forces both Q and Q' HIGH."
                  : 'SR flip-flop with S = 1 and R = 1 violates Q\' = NOT Q and leaves the latched output indeterminate.'}
              </span>
            </div>
          )}

          {/* 1. Flip-Flop Type Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Flip-Flop IC Selector (SR / D 7474 / JK 7476 / T)
            </span>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {FF_TYPES.map((t) => {
                const sp = FLIP_FLOP_SPECS[t];
                return (
                  <button
                    key={t}
                    type="button"
                    data-testid={`ff-type-${t}`}
                    onClick={() => handleSelectFfType(t)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                      ffType === t
                        ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                        : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold text-sm">{sp.shortName}</div>
                    <div className="text-[10.5px] opacity-80">{sp.edgeLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Synchronous Inputs + 3. Async Active-LOW PRE'/CLR' + 4. Clock Trigger */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-3">
              <span className="block text-xs font-mono font-bold text-slate-200">
                2. Synchronous Input Switches (Sampled on Clock Edge)
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-testid="ff-toggle-inA"
                  onClick={() => setInA((p) => (p === 1 ? 0 : 1))}
                  className={`px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-mono font-bold transition cursor-pointer ${
                    inA === 1
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-[#0d1526] border-slate-700 text-slate-300'
                  }`}
                >
                  {spec.inputALabel} = {inA}
                </button>
                {spec.inputBLabel ? (
                  <button
                    type="button"
                    data-testid="ff-toggle-inB"
                    onClick={() => setInB((p) => (p === 1 ? 0 : 1))}
                    className={`px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-mono font-bold transition cursor-pointer ${
                      inB === 1
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-[#0d1526] border-slate-700 text-slate-300'
                    }`}
                  >
                    {spec.inputBLabel} = {inB}
                  </button>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-800 flex items-center justify-center text-[11px] font-mono text-slate-500">
                    Single Input
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Toggling switches does not alter Q until you press <strong>Apply Clock Edge</strong>.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-3">
              <span className="block text-xs font-mono font-bold text-slate-200">
                3. Async Active-LOW PRE&apos; &amp; CLR&apos;
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-testid="ff-toggle-pre"
                  onClick={handleTogglePreN}
                  className={`px-3 py-2.5 rounded-lg border text-xs font-mono font-bold transition cursor-pointer ${
                    preN === 0
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-[#0d1526] border-slate-700 text-slate-300'
                  }`}
                >
                  PRE&apos; = {preN} {preN === 0 ? '(ACT)' : ''}
                </button>
                <button
                  type="button"
                  data-testid="ff-toggle-clr"
                  onClick={handleToggleClrN}
                  className={`px-3 py-2.5 rounded-lg border text-xs font-mono font-bold transition cursor-pointer ${
                    clrN === 0
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-[#0d1526] border-slate-700 text-slate-300'
                  }`}
                >
                  CLR&apos; = {clrN} {clrN === 0 ? '(ACT)' : ''}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Keep PRE&apos; = 1 and CLR&apos; = 1 for normal synchronous clocked testing.
              </p>
            </div>

            <div className="lg:col-span-3 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 flex flex-col justify-between gap-2.5">
              <span className="block text-xs font-mono font-bold text-amber-300">
                4. Manual Clock Pulser
              </span>
              <button
                type="button"
                data-testid="ff-clock-edge"
                onClick={handleApplyClockEdge}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-mono font-bold shadow transition cursor-pointer"
              >
                <Zap className="w-4 h-4" aria-hidden="true" />
                Apply Clock Edge
              </button>
              <span className="text-[11px] font-mono text-slate-400 text-center">
                {spec.edgeLabel}
              </span>
            </div>
          </div>

          {/* Record Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-mono text-slate-200" data-testid="ff-progress-count">
                Recorded: <strong>{readings.length}</strong> transition{readings.length === 1 ? '' : 's'} (
                {FLIP_FLOP_MIN_READINGS} distinct combinations required to unlock Result)
              </div>
              <div className="text-xs text-slate-400">
                Apply a clock edge first, verify Q and Q&apos;, then click Record Transition Row.
              </div>
            </div>

            <button
              type="button"
              data-testid="ff-record-btn"
              onClick={handleRecordTransition}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record Transition Row
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="ff-status-msg"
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
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Observation Data Table (Verified Truth Table)
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="ff-table-count">
              ({readings.length} row{readings.length === 1 ? '' : 's'})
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
                <th className="px-3 py-2.5">PRE&apos; / CLR&apos;</th>
                <th className="px-3 py-2.5">Inputs</th>
                <th className="px-3 py-2.5">Q_now</th>
                <th className="px-3 py-2.5">Q_next</th>
                <th className="px-3 py-2.5">Q&apos;_next</th>
                <th className="px-3 py-2.5">State / Verification</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-400">
                    No transitions recorded yet. Switch +5 V Power ON, apply a clock edge, and click{' '}
                    <strong>Record Transition Row</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-slate-300">
                      {r.preN} / {r.clrN}
                    </td>
                    <td className="px-3 py-2.5 text-sky-300 font-bold">{r.inputDisplay}</td>
                    <td className="px-3 py-2.5 text-amber-300">{r.qNow}</td>
                    <td
                      className={`px-3 py-2.5 font-bold ${
                        r.forbidden ? 'text-rose-400' : 'text-emerald-300'
                      }`}
                    >
                      {r.forbidden ? 'INVALID' : r.qNext}
                    </td>
                    <td
                      className={`px-3 py-2.5 ${
                        r.forbidden ? 'text-rose-400' : 'text-cyan-300'
                      }`}
                    >
                      {r.forbidden ? 'INVALID' : r.qBarNext}
                    </td>
                    <td
                      className={`px-3 py-2.5 ${
                        r.forbidden ? 'text-rose-300 font-bold' : 'text-slate-200'
                      }`}
                    >
                      {r.actionLabel}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete flip-flop row ${idx + 1}`}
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

      {/* Live Timing Diagram */}
      <SequentialFlipFlopsGraph ffType={ffType} samples={timingSamples} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="D: Q_next = D  |  JK: Q_next = J·Q' + K'·Q  |  T: Q_next = T ⊕ Q  |  SR: S = R = 1 Forbidden"
        steps={calculationSteps}
        locked={!summary.unlocked}
        lockNotice={`Record at least ${FLIP_FLOP_MIN_READINGS} distinct input/state transitions to unlock truth-table verification calculations.`}
        emptyText="Switch +5 V Power ON, apply clock edges, and record truth-table transitions above to inspect characteristic-equation verification."
      />

      {/* Result */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={FLIP_FLOP_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${FLIP_FLOP_MIN_READINGS} distinct input/state transitions to unlock flip-flop truth-table verification results.`}
        discussion={summary.unlocked ? <p>{summary.verdict}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={SEQ_FF_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={SEQ_FF_VIVA} />
    </ExperimentShell>
  );
};
