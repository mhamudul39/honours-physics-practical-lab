import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Plus,
  Power,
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
import { MuxDemuxGraph } from '../components/MuxDemuxGraph';
import { MuxDemuxSvg } from '../components/MuxDemuxSvg';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  MUX_PRECAUTIONS,
  MUX_REPORT,
  MUX_TEXTS,
  MUX_VIVA,
} from '../data/content/multiplexer-and-demultiplexer';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  LogicBit,
  MUX_MIN_READINGS,
  MUX_MODES,
  MUX_MODE_LIST,
  MuxDemuxMode,
  MuxInputs,
  MuxReading,
  computeMuxLiveState,
  computeMuxSummary,
  createMuxReading,
  validateMuxReading,
} from '../utils/muxDemux';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'multiplexer-and-demultiplexer';
const DEFAULT_MUX_INPUTS: MuxInputs = { i0: 1, i1: 0, i2: 1, i3: 0 };

export const MuxDemuxPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<MuxReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.mode}-${r.selectCode}-${r.routedInput}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (readings[0]?.mode ?? 'mux') as MuxDemuxMode,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<MuxDemuxMode>(initialSettings.mode);
  const [s1, setS1] = useState<LogicBit>(0);
  const [s0, setS0] = useState<LogicBit>(0);
  const [muxInputs, setMuxInputs] = useState<MuxInputs>(DEFAULT_MUX_INPUTS);
  const [dIn, setDIn] = useState<LogicBit>(1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode });

  const live = useMemo(
    () => computeMuxLiveState({ powerOn, mode, s1, s0, muxInputs, dIn }),
    [powerOn, mode, s1, s0, muxInputs, dIn]
  );

  const validation = useMemo(() => validateMuxReading(live, readings), [live, readings]);
  const summary = useMemo(() => computeMuxSummary(readings, mode), [readings, mode]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `+5 V DC logic supply switched ON (${MUX_MODES[mode].shortName}).`
          : '+5 V DC logic supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: MuxDemuxMode) => {
    setMode(nextMode);
    if (readings.length > 0 && readings[0].mode !== nextMode) {
      setStatusMessage(
        'Operating mode changed after recording. Existing rows and Result stay visible and frozen under the recorded mode.'
      );
    } else {
      setStatusMessage(`Switched logic trainer to ${MUX_MODES[nextMode].shortName}.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedMode) {
      setMode(summary.recordedMode);
      setStatusMessage(`Restored recorded mode (${MUX_MODES[summary.recordedMode].shortName}).`);
    }
  };

  const handleSetSelectAddress = (nextS1: LogicBit, nextS0: LogicBit) => {
    setS1(nextS1);
    setS0(nextS0);
  };

  const handleToggleMuxInput = (key: keyof MuxInputs) => {
    setMuxInputs((prev) => ({ ...prev, [key]: prev[key] === 1 ? 0 : 1 }));
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record truth-table state yet.');
      return;
    }
    const row = createMuxReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.mode === 'mux'
        ? `Recorded MUX state S₁S₀ = ${row.selectCode} → I${row.selectIndex} (${row.routedInput}) routed to Y = ${row.outputY}.`
        : `Recorded DEMUX state S₁S₀ = ${row.selectCode}, D_in = ${row.routedInput} → Y₀Y₁Y₂Y₃ = ${row.y0}${row.y1}${row.y2}${row.y3}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed truth-table observation row.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all MUX / DEMUX observations.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setS1(0);
    setS0(0);
    setMuxInputs(DEFAULT_MUX_INPUTS);
    setDIn(1);
    setStatusMessage('Digital logic trainer reset. +5 V power supply is OFF.');
  };

  const recordedModeSpec = MUX_MODES[summary.recordedMode ?? mode];
  const isRecordedDemux = (summary.recordedMode ?? mode) === 'demux';

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || readings.length === 0) return [];
    const last = readings[readings.length - 1];
    const minterm =
      last.selectCode === '00'
        ? "S₁'·S₀'"
        : last.selectCode === '01'
          ? "S₁'·S₀"
          : last.selectCode === '10'
            ? "S₁·S₀'"
            : 'S₁·S₀';

    const steps: CalculationStep[] = [
      {
        title: '1. Binary Address Decoding (Latest Recorded Row)',
        expression: `Channel index k = 2·S₁ + S₀ = 2(${last.s1}) + ${last.s0} = ${last.selectIndex}  (active minterm m_${last.selectIndex} = ${minterm} = 1)`,
        result: `Selected channel ${last.selectIndex} (S₁S₀ = ${last.selectCode}₂)`,
      },
      last.mode === 'mux'
        ? {
            title: '2. 4-to-1 Multiplexer Boolean Evaluation',
            expression: `Y = m₀I₀ + m₁I₁ + m₂I₂ + m₃I₃ = 1·I${last.selectIndex} = ${last.routedInput}`,
            result: `Observed Y = ${last.outputY} (matches I${last.selectIndex} = ${last.routedInput})`,
          }
        : {
            title: '2. 1-to-4 Demultiplexer Output Distribution',
            expression: `Y_${last.selectIndex} = m_${last.selectIndex}·D_in = 1·${last.routedInput} = ${last.routedInput}; all unselected outputs Y_j (j ≠ ${last.selectIndex}) = 0`,
            result: `Observed Y₀Y₁Y₂Y₃ = ${last.y0}${last.y1}${last.y2}${last.y3}`,
          },
    ];

    if (summary.isUnlocked && summary.logicErrorPct !== null) {
      steps.push({
        title: '3. Full Truth-Table Logic Verification & Error',
        expression: `Matched rows = ${summary.matchedRows} / ${summary.totalReadings} across ${summary.distinctSelectCount}/4 select addresses`,
        result: `Logic Error = ${summary.logicErrorPct.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.logicErrorPct === null) return [];
    return [
      `${summary.verificationLabel} (${summary.totalReadings} truth-table observations).`,
      `Boolean agreement: ${summary.matchedRows}/${summary.totalReadings} rows exact (${summary.logicErrorPct.toFixed(2)}% logic error).`,
    ];
  }, [summary]);

  const reportTableHeaders = isRecordedDemux
    ? ['S₁', 'S₀', 'D_in', 'Y₀', 'Y₁', 'Y₂', 'Y₃', 'Match']
    : ['S₁', 'S₀', 'Inputs I₀..I₃', 'Selected Input', 'Output Y', 'Match'];

  const reportTableRows = summary.sortedReadings.map((r) =>
    isRecordedDemux
      ? [`${r.s1}`, `${r.s0}`, `${r.routedInput}`, `${r.y0}`, `${r.y1}`, `${r.y2}`, `${r.y3}`, r.expectedMatch ? 'OK' : 'ERR']
      : [`${r.s1}`, `${r.s0}`, r.muxInputsStr, `I${r.selectIndex} = ${r.routedInput}`, `${r.outputY}`, r.expectedMatch ? 'OK' : 'ERR']
  );

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `${recordedModeSpec.shortName}: Routed Logic Output vs Select Channel Index`,
      xLabel: 'Select Address Index k = 2S₁ + S₀ (0–3)',
      yLabel: isRecordedDemux ? 'Active Channel Output Bit' : 'MUX Output Y (0 / 1)',
      series: [
        {
          name: 'Observed Output',
          kind: 'scatter',
          color: '#0284c7',
          points: summary.sortedReadings.map((r) => ({ x: r.selectIndex, y: r.outputY })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedModeSpec.shortName, isRecordedDemux]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? '+5V ON' : 'OFF'}
        </span>
        <span className="text-amber-300">S₁S₀={live.selectCode}</span>
        <span className="text-emerald-300">
          {powerOn
            ? mode === 'mux'
              ? `Y=${live.muxOutputY}`
              : `Y=${live.demuxOutputs.y0}${live.demuxOutputs.y1}${live.demuxOutputs.y2}${live.demuxOutputs.y3}`
            : '—'}
        </span>
        <span className="text-slate-300" data-testid="mux-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => {
            const next = (live.selectIndex + 1) % 4;
            handleSetSelectAddress(((next >> 1) & 1) as LogicBit, (next & 1) as LogicBit);
          }}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          Next S₁S₀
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
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Multiplexer and Demultiplexer"
      subtitle="4-to-1 Data Selector (MUX) & 1-to-4 Data Distributor (DEMUX)"
      footerFormula={MUX_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="mux-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {MUX_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Multiplexer and Demultiplexer"
          subtitle={`Mode: ${recordedModeSpec.shortName} · Select Lines S₁, S₀`}
          tableHeading={`Observation Table: ${recordedModeSpec.shortName} Truth Table`}
          content={MUX_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.logicErrorPct !== null
              ? [
                  {
                    label: 'Channel Routing Verification',
                    value: summary.verificationLabel,
                  },
                  {
                    label: 'Truth-Table Agreement & Error',
                    value: `${summary.matchedRows}/${summary.totalReadings} rows exact (${summary.logicErrorPct.toFixed(2)}% logic error)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct select combinations S₁S₀ to verify routing.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <MuxDemuxSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              MUX / DEMUX Trainer Controls — Power, Select Address & Data Switches
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Logic Trainer +5 V DC Power Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="mux-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Power ON (+5 V)' : 'Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="mux-mode-select" className="block text-xs font-mono text-slate-400">
              2. Combinational IC Configuration
            </label>
            <select
              id="mux-mode-select"
              value={mode}
              onChange={(e) => handleSelectMode(e.target.value as MuxDemuxMode)}
              data-testid="mux-mode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {MUX_MODE_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="mux-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Circuit mode changed after recording {summary.totalReadings} state(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under {recordedModeSpec.shortName}. Restore the recorded mode to continue,
                or clear the table to start a new mode.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="mux-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Mode
            </button>
          </div>
        )}

        {/* Select Lines & Data Input Switches */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              3. Select Lines (S₁, S₀) & Data Input Switches
            </span>
            <span className="text-sm font-mono font-bold text-emerald-300" data-testid="mux-live-state">
              {powerOn
                ? `S₁S₀ = ${live.selectCode} · ${live.activeChannelLabel} (${live.routedInput})`
                : 'Power OFF'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Select Address S₁S₀:</span>
            {([
              { s1: 0, s0: 0, label: '00 (Ch 0)' },
              { s1: 0, s0: 1, label: '01 (Ch 1)' },
              { s1: 1, s0: 0, label: '10 (Ch 2)' },
              { s1: 1, s0: 1, label: '11 (Ch 3)' },
            ] as Array<{ s1: LogicBit; s0: LogicBit; label: string }>).map((addr) => {
              const active = s1 === addr.s1 && s0 === addr.s0;
              return (
                <button
                  key={addr.label}
                  type="button"
                  onClick={() => handleSetSelectAddress(addr.s1, addr.s0)}
                  data-testid={`mux-sel-${addr.s1}${addr.s0}`}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {addr.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
            {mode === 'mux' ? (
              <>
                <span className="text-xs font-mono text-slate-400">MUX Data Inputs (I₀–I₃):</span>
                {(['i0', 'i1', 'i2', 'i3'] as Array<keyof MuxInputs>).map((key, idx) => {
                  const isSel = idx === live.selectIndex;
                  const val = muxInputs[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleToggleMuxInput(key)}
                      data-testid={`mux-in-${key}`}
                      className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold border cursor-pointer transition-colors ${
                        val === 1
                          ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      } ${isSel ? 'ring-2 ring-amber-400/70' : ''}`}
                    >
                      I{idx} = {val}
                    </button>
                  );
                })}
              </>
            ) : (
              <>
                <span className="text-xs font-mono text-slate-400">DEMUX Data Input (D_in):</span>
                {([0, 1] as LogicBit[]).map((bit) => (
                  <button
                    key={`din-${bit}`}
                    type="button"
                    onClick={() => setDIn(bit)}
                    data-testid={`mux-din-${bit}`}
                    className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold border cursor-pointer ${
                      dIn === bit
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                    }`}
                  >
                    D_in = {bit}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Status / Gate Reason */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="mux-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="mux-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="mux-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Truth-Table Row (S₁S₀ = {live.selectCode})
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="mux-readings-progress">
            Recorded rows:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> ({summary.distinctSelectCount}/4 select codes · {MUX_MIN_READINGS}+ required)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — {recordedModeSpec.shortName} Truth Table
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="mux-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">S₁</th>
                  <th className="py-2.5 px-3">S₀</th>
                  {isRecordedDemux ? (
                    <>
                      <th className="py-2.5 px-3">D_in</th>
                      <th className="py-2.5 px-3">Y₀</th>
                      <th className="py-2.5 px-3">Y₁</th>
                      <th className="py-2.5 px-3">Y₂</th>
                      <th className="py-2.5 px-3">Y₃</th>
                    </>
                  ) : (
                    <>
                      <th className="py-2.5 px-3">Inputs I₀..I₃</th>
                      <th className="py-2.5 px-3">Selected Channel</th>
                      <th className="py-2.5 px-3">Output Y</th>
                    </>
                  )}
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={isRecordedDemux ? 9 : 7} className="py-6 px-4 text-center text-slate-500">
                      No rows recorded yet. Switch +5 V Power ON, step S₁S₀ through at least 3 distinct addresses, and record each truth-table state.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.s1}</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.s0}</td>
                      {isRecordedDemux ? (
                        <>
                          <td className="py-2 px-3 text-sky-300">{r.routedInput}</td>
                          <td className="py-2 px-3 text-emerald-300">{r.y0}</td>
                          <td className="py-2 px-3 text-emerald-300">{r.y1}</td>
                          <td className="py-2 px-3 text-emerald-300">{r.y2}</td>
                          <td className="py-2 px-3 text-emerald-300">{r.y3}</td>
                        </>
                      ) : (
                        <>
                          <td className="py-2 px-3 text-slate-300">{r.muxInputsStr}</td>
                          <td className="py-2 px-3 text-sky-300">
                            I{r.selectIndex} = {r.routedInput}
                          </td>
                          <td className="py-2 px-3 text-emerald-300 font-bold">{r.outputY}</td>
                        </>
                      )}
                      <td className="py-2 px-3 text-emerald-400 font-semibold">
                        {r.expectedMatch ? 'Verified' : 'Mismatch'}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for S1S0 ${r.selectCode}`}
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

      {/* Live Graph */}
      <MuxDemuxGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={recordedModeSpec.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        locked={!summary.isUnlocked}
        lockNotice={summary.unlockReason ?? undefined}
        emptyText="Switch Power ON and record truth-table states for at least 3 distinct select addresses (S₁S₀) to verify Boolean routing."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={MUX_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct select combinations (S₁S₀)"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded mode:</strong> {summary.mismatchDetail} Your recorded
              truth-table rows and Result stay visible and frozen under {recordedModeSpec.shortName}.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Combinational Verification',
            value: summary.isUnlocked ? summary.verificationLabel : '—',
            subValue: summary.isUnlocked
              ? `(${summary.distinctSelectCount}/4 select addresses · ${summary.totalReadings} rows)`
              : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'mux-result-status',
          },
          {
            label: 'Truth-Table Agreement & Error',
            value:
              summary.isUnlocked && summary.logicErrorPct !== null
                ? `${summary.matchedRows}/${summary.totalReadings} exact`
                : '—',
            subValue:
              summary.isUnlocked && summary.logicErrorPct !== null
                ? `(${summary.logicErrorPct.toFixed(2)}% logic error)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'mux-result-error',
          },
        ]}
        discussion={
          summary.isUnlocked ? (
            <p>
              <strong className="text-slate-100">Routing Conclusion:</strong>{' '}
              {isRecordedDemux
                ? `The 1-to-4 demultiplexer routes D_in exclusively to the selected output line Y_k specified by S₁S₀ while holding all unselected lines at logic 0 (${summary.distinctSelectCount}/4 channels tested, ${(summary.logicErrorPct ?? 0).toFixed(2)}% error).`
                : `The 4-to-1 multiplexer accurately selects input channel I_k onto output Y according to Y = S₁'S₀'I₀ + S₁'S₀I₁ + S₁S₀'I₂ + S₁S₀I₃ (${summary.distinctSelectCount}/4 channels tested, ${(summary.logicErrorPct ?? 0).toFixed(2)}% error).`}
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={MUX_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Multiplexer and Demultiplexer"
        questions={MUX_VIVA}
      />
    </ExperimentShell>
  );
};
