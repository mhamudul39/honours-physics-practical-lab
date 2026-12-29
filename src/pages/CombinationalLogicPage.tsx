import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { CombinationalLogicSvg } from '../components/CombinationalLogicSvg';
import { CombinationalLogicGraph } from '../components/CombinationalLogicGraph';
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
  COMB_CIRCUITS,
  COMB_MIN_READINGS,
  COMB_QUICK_STATES,
  DEFAULT_COMB_INPUTS,
  evaluateCombinational,
  isDuplicateCombReading,
  summarizeCombReadings,
  type CombCircuitType,
  type CombInputs,
  type CombReading,
  type CombSetup,
} from '../utils/combinationalLogic';
import {
  COMB_PRECAUTIONS,
  COMB_REPORT,
  COMB_TEXTS,
  COMB_VIVA,
} from '../data/content/combinational-logic-circuits';

const EXPERIMENT_ID = 'combinational-logic-circuits';

const CIRCUIT_LIST: CombCircuitType[] = [
  'full-adder',
  'full-subtractor',
  'mux-4to1',
  'encoder-4to2',
];

export const CombinationalLogicPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Digital Logic Trainer power ALWAYS starts OFF on every page load
  const [powerOn, setPowerOn] = useState(false);
  const [circuit, setCircuit] = useState<CombCircuitType>('full-adder');
  const [inputs, setInputs] = useState<CombInputs>(DEFAULT_COMB_INPUTS);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<CombReading>(EXPERIMENT_ID);

  const currentSetup: CombSetup = { circuit };
  const activeSpec = COMB_CIRCUITS[circuit];

  const evaluation = useMemo(
    () =>
      evaluateCombinational({
        powerOn,
        circuit,
        inputs,
      }),
    [powerOn, circuit, inputs]
  );

  const summary = useMemo(
    () => summarizeCombReadings(readings, currentSetup),
    [readings, circuit]
  );

  const recordedSpec = COMB_CIRCUITS[summary.recordedSetup.circuit];
  const setupMismatch = readings.length > 0 && summary.recordedSetup.circuit !== circuit;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `+5.0 V Digital Logic Trainer switched ON. ${activeSpec.shortName} IC gates and output LEDs are energized.`
          : '+5.0 V Digital Logic Trainer switched OFF. Output LEDs returned to dark standby.'
      );
      return next;
    });
  };

  const handleSelectCircuit = (nextCircuit: CombCircuitType) => {
    if (nextCircuit === circuit) return;
    setCircuit(nextCircuit);
    setStatusMsg(
      `Selected ${COMB_CIRCUITS[nextCircuit].name} (${COMB_CIRCUITS[nextCircuit].icLabel}).`
    );
  };

  const handleRestoreRecordedSetup = () => {
    const rec = summary.recordedSetup.circuit;
    setCircuit(rec);
    setStatusMsg(`Restored recorded circuit: ${COMB_CIRCUITS[rec].shortName}.`);
  };

  const toggleBit = (key: keyof CombInputs) => {
    setInputs((prev) => ({
      ...prev,
      [key]: prev[key] === 1 ? 0 : 1,
    }));
    setStatusMsg(null);
  };

  const applyQuickState = (patch: Partial<CombInputs>, label: string) => {
    setInputs((prev) => ({ ...prev, ...patch }));
    setStatusMsg(`Applied ${activeSpec.shortName} input combination ${label}.`);
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg(
        '+5.0 V Digital Logic Trainer Power is OFF. Switch Power ON first to observe output LEDs and record a truth-table row.'
      );
      return;
    }

    if (!evaluation) {
      setStatusMsg('Unable to evaluate combinational circuit. Check trainer power.');
      return;
    }

    if (readings.length > 0 && summary.recordedSetup.circuit !== circuit) {
      setStatusMsg(
        `Observation table is locked to ${recordedSpec.shortName}. Restore ${recordedSpec.shortName} or clear the table before recording ${activeSpec.shortName} rows.`
      );
      return;
    }

    if (isDuplicateCombReading(readings, circuit, evaluation.inputSignature)) {
      setStatusMsg(
        `Duplicate reading refused: ${evaluation.inputLabel} is already recorded in the ${activeSpec.shortName} table. Select a different input combination.`
      );
      return;
    }

    const newReading: CombReading = {
      id: `comb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      circuit: evaluation.circuit,
      inputSignature: evaluation.inputSignature,
      inputLabel: evaluation.inputLabel,
      canonicalRowIndex: evaluation.canonicalRowIndex,
      outputLabel: evaluation.outputLabel,
      expectedOutputLabel: evaluation.expectedOutputLabel,
      booleanTrace: evaluation.booleanTrace,
      outputs: evaluation.outputs,
      matchesTheory: evaluation.matchesTheory,
      percentError: evaluation.percentError,
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Row #${next.length}: ${newReading.inputLabel} → ${newReading.outputLabel} (verified against Boolean formula).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted reading from truth-table observation log.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded combinational logic truth-table rows.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const latest = readings[readings.length - 1];
    return [
      {
        title: `1. Active Combinational Circuit & Boolean Equation (${recordedSpec.shortName})`,
        expression: `${recordedSpec.icLabel}\n${recordedSpec.formulaLabel}`,
        result: `${recordedSpec.totalCanonicalRows} canonical states`,
      },
      {
        title: `2. Boolean Substitution Check (Latest Row #${readings.length}: ${latest.inputLabel})`,
        expression: latest.booleanTrace,
        result: latest.outputLabel,
      },
      {
        title: '3. Truth-Table Completion Coverage Percentage',
        expression: `Coverage = (Unique Canonical Rows Verified / Total Canonical Rows) × 100%\n= (${summary.uniqueCanonicalCovered} / ${summary.totalCanonicalRows}) × 100%`,
        result: `${summary.coveragePct.toFixed(2)}%`,
      },
      {
        title: `4. Logical Verification Error Across All ${readings.length} Recorded Row(s)`,
        expression: `Verified Rows = ${summary.verifiedCount} / ${readings.length}\nMean Error = (${readings
          .map((x) => x.percentError.toFixed(2))
          .join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPercentError.toFixed(2)}% error`,
      },
    ];
  }, [readings, recordedSpec, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    return [
      {
        label: 'Recorded Combinational Circuit',
        value: recordedSpec.shortName,
        subValue: recordedSpec.icLabel,
        tone: 'sky' as const,
        testId: 'comb-result-circuit',
      },
      {
        label: 'Truth-Table Combinations Verified',
        value: `${summary.uniqueCanonicalCovered} / ${summary.totalCanonicalRows} (${summary.coveragePct.toFixed(1)}%)`,
        subValue: `${summary.count} total distinct reading(s) logged`,
        tone: 'emerald' as const,
        testId: 'comb-result-coverage',
      },
      {
        label: 'Boolean Formula Agreement',
        value: `${summary.verifiedCount} / ${summary.count} Matched`,
        subValue: recordedSpec.formulaLabel,
        tone: 'amber' as const,
        testId: 'comb-result-match',
      },
      {
        label: 'Mean Logical Error',
        value: `${summary.meanPercentError.toFixed(2)}%`,
        subValue: 'Measured trainer LEDs vs theoretical Boolean output',
        tone: 'slate' as const,
        testId: 'comb-result-error',
      },
    ];
  }, [summary, recordedSpec]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const seen = new Set<number>();
    const pts = readings.map((r, i) => {
      if (r.canonicalRowIndex >= 0 && r.canonicalRowIndex < recordedSpec.totalCanonicalRows) {
        seen.add(r.canonicalRowIndex);
      }
      return { x: i + 1, y: seen.size };
    });
    return {
      title: `Truth Table Rows Completed Progress (${recordedSpec.shortName})`,
      xLabel: 'Recorded Reading Trial (#)',
      yLabel: `Cumulative Verified Rows (0–${recordedSpec.totalCanonicalRows})`,
      series: [
        {
          name: 'Verified Truth-Table Rows',
          kind: 'line',
          color: '#059669',
          points: pts,
        },
      ],
    };
  }, [readings, recordedSpec]);

  const reportColumns = [
    '#',
    'Circuit',
    recordedSpec.inputHeader,
    `Measured ${recordedSpec.outputHeader}`,
    'Expected Boolean Output',
    'Logical Error',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    COMB_CIRCUITS[r.circuit].shortName,
    r.inputLabel,
    r.outputLabel,
    r.expectedOutputLabel,
    `${r.percentError.toFixed(2)}%`,
  ]);

  const reportSummaryLines = summary.unlocked
    ? [
        `Recorded Circuit: ${recordedSpec.name}`,
        `Formula: ${recordedSpec.formulaLabel}`,
        `Truth-Table Completion: ${summary.uniqueCanonicalCovered}/${summary.totalCanonicalRows} (${summary.coveragePct.toFixed(2)}%)`,
        `Mean Logical Error: ${summary.meanPercentError.toFixed(2)}% (${summary.verifiedCount}/${summary.count} verified)`,
      ]
    : [`Record at least ${COMB_MIN_READINGS} distinct input combinations to finalize truth-table verification.`];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={COMB_TEXTS.title}
      subtitle=""
      tableHeading={`Combinational Logic Truth Table (${recordedSpec.shortName})`}
      content={COMB_REPORT}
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
                value: `Record at least ${COMB_MIN_READINGS} distinct input combinations to unlock final results.`,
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
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · ${activeSpec.shortName}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[160px]">
          {powerOn && evaluation ? evaluation.outputLabel : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0" data-testid="comb-mobile-progress">
          {readings.length} / {COMB_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  const activeInputSummary =
    circuit === 'full-adder'
      ? `A=${inputs.a}, B=${inputs.b}, C_in=${inputs.cIn}`
      : circuit === 'full-subtractor'
      ? `A=${inputs.a}, B=${inputs.b}, B_in=${inputs.cIn}`
      : circuit === 'mux-4to1'
      ? `S1S0=${inputs.s1}${inputs.s0}, D=[${inputs.d0}${inputs.d1}${inputs.d2}${inputs.d3}]`
      : `I3..I0=${inputs.i3}${inputs.i2}${inputs.i1}${inputs.i0}`;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={COMB_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={COMB_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed" data-testid="comb-objective">
            {COMB_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Bench Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <CombinationalLogicSvg
          powerOn={powerOn}
          circuit={circuit}
          inputs={inputs}
          evaluation={evaluation}
        />

        {/* Sticky Live Readout Bar directly below Diagram while entering data */}
        <div
          data-testid="comb-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Supply &amp; Circuit</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON · ${activeSpec.shortName}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Active Input Switches</div>
              <div className="font-bold text-amber-300 mt-0.5 truncate">{activeInputSummary}</div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Output LEDs Readout</div>
              <div className="font-bold text-emerald-300 mt-0.5 truncate">
                {powerOn && evaluation ? evaluation.outputLabel : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Truth-Table Progress</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {summary.uniqueCanonicalCovered}/{summary.totalCanonicalRows} rows ({summary.coveragePct.toFixed(0)}%)
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Bench Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Combinational IC Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="comb-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? '+5.0 V Power: ON' : '+5.0 V Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning (keeps Result frozen to recorded circuit) */}
          {setupMismatch && (
            <div
              data-testid="comb-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your recorded truth table and Result are frozen for{' '}
                  <strong>{recordedSpec.shortName}</strong>, while the trainer is currently
                  previewing <strong>{activeSpec.shortName}</strong>. Restore{' '}
                  {recordedSpec.shortName} to add more rows or clear the table to start testing{' '}
                  {activeSpec.shortName}.
                </span>
              </div>
              <button
                type="button"
                data-testid="comb-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedSpec.shortName}
              </button>
            </div>
          )}

          {/* 1. Circuit Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Combinational Circuit Selector
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {CIRCUIT_LIST.map((cid) => {
                const c = COMB_CIRCUITS[cid];
                const active = circuit === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    data-testid={`comb-circuit-${cid}`}
                    onClick={() => handleSelectCircuit(cid)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                        : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-sm">{c.shortName}</div>
                    <div className="text-[10.5px] opacity-80 truncate">{c.icLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Binary Input Toggle Switches + Quick Canonical Row Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                  2. Manual Binary Input Switches
                </h3>
              </div>

              {(circuit === 'full-adder' || circuit === 'full-subtractor') && (
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'a', label: 'Input A' },
                      { key: 'b', label: 'Input B' },
                      { key: 'cIn', label: circuit === 'full-adder' ? 'Carry C_in' : 'Borrow B_in' },
                    ] as const
                  ).map((sw) => {
                    const val = inputs[sw.key];
                    return (
                      <button
                        key={sw.key}
                        type="button"
                        data-testid={`comb-sw-${sw.key}`}
                        onClick={() => toggleBit(sw.key)}
                        className={`p-3 rounded-lg border font-mono text-center transition cursor-pointer ${
                          val === 1
                            ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200'
                            : 'bg-[#0d1526] border-slate-700 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        <div className="text-[11px] opacity-85">{sw.label}</div>
                        <div className="text-xl font-bold mt-1">{val}</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {circuit === 'mux-4to1' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: 's1', label: 'Select S1 (MSB)' },
                        { key: 's0', label: 'Select S0 (LSB)' },
                      ] as const
                    ).map((sw) => {
                      const val = inputs[sw.key];
                      return (
                        <button
                          key={sw.key}
                          type="button"
                          data-testid={`comb-sw-${sw.key}`}
                          onClick={() => toggleBit(sw.key)}
                          className={`p-2.5 rounded-lg border font-mono text-center transition cursor-pointer ${
                            val === 1
                              ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                              : 'bg-[#0d1526] border-slate-700 text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          <div className="text-[11px]">{sw.label}</div>
                          <div className="text-lg font-bold">{val}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['d0', 'd1', 'd2', 'd3'] as const).map((k, idx) => {
                      const val = inputs[k];
                      const selected = inputs.s1 * 2 + inputs.s0 === idx;
                      return (
                        <button
                          key={k}
                          type="button"
                          data-testid={`comb-sw-${k}`}
                          onClick={() => toggleBit(k)}
                          className={`p-2 rounded-lg border font-mono text-center transition cursor-pointer ${
                            selected
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          <div className="text-[11px]">D{idx}</div>
                          <div className="text-base font-bold">{val}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {circuit === 'encoder-4to2' && (
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { key: 'i3', label: 'I3 (High)' },
                      { key: 'i2', label: 'I2' },
                      { key: 'i1', label: 'I1' },
                      { key: 'i0', label: 'I0 (Low)' },
                    ] as const
                  ).map((sw) => {
                    const val = inputs[sw.key];
                    return (
                      <button
                        key={sw.key}
                        type="button"
                        data-testid={`comb-sw-${sw.key}`}
                        onClick={() => toggleBit(sw.key)}
                        className={`p-2.5 rounded-lg border font-mono text-center transition cursor-pointer ${
                          val === 1
                            ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200'
                            : 'bg-[#0d1526] border-slate-700 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        <div className="text-[10.5px]">{sw.label}</div>
                        <div className="text-lg font-bold mt-0.5">{val}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Canonical Truth-Table Row Buttons */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                  3. Quick Canonical Input Combinations ({activeSpec.totalCanonicalRows} States)
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  Click a state, verify LEDs, then record
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COMB_QUICK_STATES[circuit].map((st, idx) => (
                  <button
                    key={st.label}
                    type="button"
                    data-testid={`comb-quick-${idx}`}
                    onClick={() => applyQuickState(st.patch, st.label)}
                    className="px-2.5 py-2 rounded-lg border border-slate-800 bg-[#0d1526] hover:border-sky-500/60 text-xs font-mono text-slate-200 transition cursor-pointer text-center"
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Record Button & Uncapped Progress Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div
                className="text-xs sm:text-sm font-mono text-slate-200"
                data-testid="comb-progress-count"
              >
                Recorded: <strong>{readings.length}</strong> reading{readings.length === 1 ? '' : 's'} (
                {COMB_MIN_READINGS} distinct required to unlock Result)
              </div>
              <div className="text-xs text-slate-400">
                Complete all {activeSpec.totalCanonicalRows} canonical rows for 100% truth-table verification.
              </div>
            </div>

            <button
              type="button"
              data-testid="comb-record-btn"
              onClick={handleRecordReading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record Truth-Table Row
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="comb-status-msg"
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
              Observation Data Table
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="comb-table-count">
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
                <th className="px-3 py-2.5">Circuit</th>
                <th className="px-3 py-2.5">{recordedSpec.inputHeader}</th>
                <th className="px-3 py-2.5">Measured LED Output</th>
                <th className="px-3 py-2.5">Formula Verification</th>
                <th className="px-3 py-2.5">% Error</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                    No truth-table rows recorded yet. Switch +5.0 V Power ON, toggle input switches,
                    and click <strong>Record Truth-Table Row</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300">{COMB_CIRCUITS[r.circuit].shortName}</td>
                    <td className="px-3 py-2.5 text-amber-300">{r.inputLabel}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">{r.outputLabel}</td>
                    <td className="px-3 py-2.5 text-slate-300 text-xs">{r.booleanTrace}</td>
                    <td className="px-3 py-2.5 text-cyan-300">{r.percentError.toFixed(2)}%</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete truth-table reading ${idx + 1}`}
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

      {/* Live Graph: Truth Table Rows Completed Progress */}
      <CombinationalLogicGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={recordedSpec.formulaLabel}
        steps={calculationSteps}
        emptyText="Switch +5.0 V Power ON and record truth-table combinations above to view step-by-step Boolean substitutions, coverage percentage, and logical error calculations."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={COMB_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${COMB_MIN_READINGS} distinct input combinations to unlock combinational logic truth-table verification results.`}
        discussion={
          summary.unlocked ? (
            <p>
              <strong>{summary.verdict}</strong> Measured TTL trainer LED outputs agree 100% with
              the theoretical Boolean equations (<code>{recordedSpec.formulaLabel}</code>) across
              every tested input state.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={COMB_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={COMB_VIVA} />
    </ExperimentShell>
  );
};
