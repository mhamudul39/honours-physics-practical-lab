import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Grid,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { BooleanKmapSvg } from '../components/BooleanKmapSvg';
import { BooleanKmapGraph } from '../components/BooleanKmapGraph';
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
  KMAP_COL_LABELS,
  KMAP_GRID_MINTERMS,
  KMAP_MIN_READINGS,
  KMAP_PRESETS,
  KMAP_ROW_LABELS,
  KMAP_VAR_NAMES,
  evaluateBooleanKmap,
  formatMintermSum,
  isDuplicateKmapReading,
  mintermToBits,
  normalizeMinterms,
  summarizeKmapReadings,
  type KmapNumVars,
  type KmapReading,
  type KmapSetup,
} from '../utils/booleanKmap';
import {
  KMAP_PRECAUTIONS,
  KMAP_REPORT,
  KMAP_TEXTS,
  KMAP_VIVA,
} from '../data/content/boolean-minimization-kmap';

const EXPERIMENT_ID = 'boolean-minimization-kmap';

export const BooleanKmapPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<KmapReading>(EXPERIMENT_ID);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        numVars: (latestReading?.numVars ?? 3) as KmapNumVars,
        minterms: latestReading?.minterms ?? KMAP_PRESETS[3][0].minterms,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Digital Logic Trainer power ALWAYS starts OFF on every page load
  const [powerOn, setPowerOn] = useState(false);
  const [numVars, setNumVars] = useState<KmapNumVars>(initialSettings.numVars);
  const [minterms, setMinterms] = useState<number[]>(
    normalizeMinterms(initialSettings.numVars, initialSettings.minterms)
  );

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [selectedGraphIdx, setSelectedGraphIdx] = useState<number>(
    readings.length > 0 ? readings.length - 1 : 0
  );
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { numVars, minterms });

  const currentSetup: KmapSetup = { numVars };

  const evaluation = useMemo(
    () =>
      evaluateBooleanKmap({
        powerOn,
        numVars,
        minterms,
      }),
    [powerOn, numVars, minterms]
  );

  const summary = useMemo(
    () => summarizeKmapReadings(readings, currentSetup),
    [readings, numVars]
  );

  const setupMismatch = readings.length > 0 && summary.recordedSetup.numVars !== numVars;
  const varNames = KMAP_VAR_NAMES[numVars];
  const rowLabels = KMAP_ROW_LABELS[numVars];
  const colLabels = KMAP_COL_LABELS[numVars];
  const kmapGrid = KMAP_GRID_MINTERMS[numVars];
  const totalRows = 1 << numVars;
  const mintermSet = useMemo(() => new Set(minterms), [minterms]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `+5.0 V Digital Logic Trainer switched ON. K-map prime implicant grouping and ${totalRows}-row truth-table verifier are active.`
          : '+5.0 V Digital Logic Trainer switched OFF. Live K-map solver and gate verifier returned to standby.'
      );
      return next;
    });
  };

  const handleSelectNumVars = (nextVars: KmapNumVars) => {
    if (nextVars === numVars) return;
    setNumVars(nextVars);
    setMinterms(KMAP_PRESETS[nextVars][0].minterms);
    setStatusMsg(
      `Switched variable selector to ${nextVars}-variable mode F(${KMAP_VAR_NAMES[nextVars].join(',')}) (${
        1 << nextVars
      } truth-table rows).`
    );
  };

  const handleRestoreRecordedSetup = () => {
    const recVars = summary.recordedSetup.numVars;
    setNumVars(recVars);
    setMinterms(KMAP_PRESETS[recVars][0].minterms);
    setStatusMsg(
      `Restored recorded setup: ${recVars}-variable F(${KMAP_VAR_NAMES[recVars].join(',')}).`
    );
  };

  const handleToggleMinterm = (m: number) => {
    setMinterms((prev) => {
      const exists = prev.includes(m);
      const next = exists ? prev.filter((x) => x !== m) : [...prev, m];
      return normalizeMinterms(numVars, next);
    });
    setStatusMsg(null);
  };

  const handleApplyPreset = (presetMinterms: number[], label: string) => {
    setMinterms(normalizeMinterms(numVars, presetMinterms));
    setStatusMsg(`Loaded ${numVars}-variable truth table ${label}.`);
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg(
        '+5.0 V Digital Logic Trainer Power is OFF. Switch Power ON first to run K-map minimization and record a reading.'
      );
      return;
    }

    if (minterms.length === 0) {
      setStatusMsg(
        'No minterms selected (Y = 1). Toggle at least one row in the truth table or select a lab preset before recording.'
      );
      return;
    }

    if (!evaluation) {
      setStatusMsg('Unable to evaluate Boolean function. Check trainer power and minterm entries.');
      return;
    }

    if (readings.length > 0 && summary.recordedSetup.numVars !== numVars) {
      setStatusMsg(
        `Current table stores ${summary.recordedSetup.numVars}-variable functions. Restore ${summary.recordedSetup.numVars}-Variable mode or clear the table before recording ${numVars}-variable functions.`
      );
      return;
    }

    if (isDuplicateKmapReading(readings, numVars, minterms)) {
      setStatusMsg(
        `Duplicate reading refused: ${formatMintermSum(minterms)} (${numVars}-variable) is already recorded. Toggle minterms or pick another preset.`
      );
      return;
    }

    const newReading: KmapReading = {
      id: `kmap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      numVars,
      minterms: evaluation.minterms,
      mintermsLabel: formatMintermSum(evaluation.minterms),
      groupCount: evaluation.groups.length,
      groupSizesLabel: evaluation.groups.map((g) => `${g.size}`).join(', '),
      minimizedSop: evaluation.minimizedSop,
      canonicalLiterals: evaluation.canonicalLiterals,
      minimizedLiterals: evaluation.minimizedLiterals,
      literalReductionPct: evaluation.literalReductionPct,
      verifiedRows: evaluation.verifiedRows,
      totalRows: evaluation.totalRows,
      verificationErrorPct: evaluation.verificationErrorPct,
      groups: evaluation.groups,
    };

    const next = [...readings, newReading];
    setReadings(next);
    setSelectedGraphIdx(next.length - 1);
    setStatusMsg(
      `Recorded Reading #${next.length}: ${newReading.mintermsLabel} → F = ${newReading.minimizedSop} (${newReading.verifiedRows}/${newReading.totalRows} verified, literal reduction ${newReading.literalReductionPct.toFixed(2)}%).`
    );
  };

  const handleDeleteReading = (id: string) => {
    const next = readings.filter((r) => r.id !== id);
    setReadings(next);
    if (selectedGraphIdx >= next.length) {
      setSelectedGraphIdx(Math.max(0, next.length - 1));
    }
    setStatusMsg('Deleted reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setSelectedGraphIdx(0);
    setStatusMsg('Cleared all recorded Boolean minimization readings.');
  };

  // Step-by-step calculation built directly from the inspected recorded reading
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const chosenIdx = Math.min(selectedGraphIdx, readings.length - 1);
    const r = readings[chosenIdx] ?? readings[readings.length - 1];
    const groupsBreakdown = r.groups
      .map(
        (g) =>
          `${g.id}: m(${g.minterms.join(',')}) [size 2^${Math.round(Math.log2(g.size))} = ${g.size}${
            g.wrapsCol || g.wrapsRow ? ', wrap' : ''
          }] → ${g.term} (${g.literalCount} lit)`
      )
      .join('\n');

    return [
      {
        title: `1. Canonical SOP from Truth Table (Reading #${chosenIdx + 1})`,
        expression: `F(${KMAP_VAR_NAMES[r.numVars].join(',')}) = ${r.mintermsLabel}\nCanonical Literals L_canon = ${r.minterms.length} minterms × ${r.numVars} vars`,
        result: `${r.canonicalLiterals} literals`,
      },
      {
        title: '2. Gray-Code K-Map Grouping (Powers of Two & Prime Implicants)',
        expression: groupsBreakdown,
        result: `${r.groupCount} group(s)`,
      },
      {
        title: '3. Minimized SOP & Literal Reduction Percentage',
        expression: `F_min = ${r.minimizedSop} (L_min = ${r.minimizedLiterals} literals)\nReduction = ((${r.canonicalLiterals} − ${r.minimizedLiterals}) / ${r.canonicalLiterals}) × 100%`,
        result: `${r.literalReductionPct.toFixed(2)}% reduction`,
      },
      {
        title: `4. Exhaustive Truth-Table Verification & Dataset Mean (${readings.length} Function(s))`,
        expression: `Matched Rows = ${r.verifiedRows} / ${r.totalRows} → Error = ((${r.totalRows} − ${r.verifiedRows}) / ${r.totalRows}) × 100% = ${r.verificationErrorPct.toFixed(2)}%\nMean Literal Reduction = (${readings
          .map((x) => x.literalReductionPct.toFixed(2))
          .join(' + ')}) / ${readings.length}`,
        result: `${summary.meanLiteralReductionPct.toFixed(2)}% mean saved`,
      },
    ];
  }, [readings, selectedGraphIdx, summary.meanLiteralReductionPct]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    const recVars = summary.recordedSetup.numVars;
    return [
      {
        label: 'Recorded Variable Mode',
        value: `${recVars}-Variable F(${KMAP_VAR_NAMES[recVars].join(',')})`,
        subValue: `${1 << recVars} truth-table states per function`,
        tone: 'sky' as const,
        testId: 'kmap-result-mode',
      },
      {
        label: 'Latest Verified Minimized SOP',
        value: summary.latestSop,
        subValue: `Across ${summary.count} distinct Boolean functions`,
        tone: 'emerald' as const,
        testId: 'kmap-result-sop',
      },
      {
        label: 'Mean Literal Reduction',
        value: `${summary.meanLiteralReductionPct.toFixed(2)}%`,
        subValue: `Peak savings: ${summary.bestReductionPct.toFixed(2)}%`,
        tone: 'amber' as const,
        testId: 'kmap-result-reduction',
      },
      {
        label: 'Truth-Table Verification Error',
        value: `${summary.meanVerificationErrorPct.toFixed(2)}%`,
        subValue: `${summary.totalVerifiedRows}/${summary.totalCheckedRows} rows verified identical`,
        tone: 'slate' as const,
        testId: 'kmap-result-error',
      },
    ];
  }, [summary]);

  // PDF Report graph config: Canonical vs Minimized Literals across recorded functions
  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    return {
      title: `K-Map Minimization: Canonical vs Minimized Literals (${summary.recordedSetup.numVars}-Var)`,
      xLabel: 'Recorded Function Index (#)',
      yLabel: 'Total Literals Count',
      series: [
        {
          name: 'Canonical SOP Literals',
          kind: 'line',
          color: '#d97706',
          points: readings.map((r, i) => ({ x: i + 1, y: r.canonicalLiterals })),
        },
        {
          name: 'Minimized SOP Literals',
          kind: 'line',
          color: '#059669',
          points: readings.map((r, i) => ({ x: i + 1, y: r.minimizedLiterals })),
        },
      ],
    };
  }, [readings, summary.recordedSetup.numVars]);

  const reportColumns = [
    '#',
    'Vars',
    'Minterms Σm',
    'Groups (2^k)',
    'Minimized SOP (F)',
    'L_canon → L_min',
    'Reduction %',
    'Truth-Table Match',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    `${r.numVars}-Var`,
    r.mintermsLabel,
    `${r.groupCount} (${r.groupSizesLabel})`,
    `F = ${r.minimizedSop}`,
    `${r.canonicalLiterals} → ${r.minimizedLiterals}`,
    `${r.literalReductionPct.toFixed(2)}%`,
    `${r.verifiedRows}/${r.totalRows} (${r.verificationErrorPct.toFixed(2)}%)`,
  ]);

  const reportSummaryLines = summary.unlocked
    ? [
        `Recorded Variable Mode: ${summary.recordedSetup.numVars}-Variable F(${KMAP_VAR_NAMES[summary.recordedSetup.numVars].join(',')})`,
        `Latest Minimized SOP: ${summary.latestSop}`,
        `Mean Literal Reduction: ${summary.meanLiteralReductionPct.toFixed(2)}% across ${summary.count} functions`,
        `Truth-Table Verification: ${summary.totalVerifiedRows}/${summary.totalCheckedRows} rows matched (${summary.meanVerificationErrorPct.toFixed(2)}% error)`,
      ]
    : [`Record at least ${KMAP_MIN_READINGS} distinct Boolean functions to finalize K-map minimization results.`];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={KMAP_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Karnaugh Map Minimization Observation Table (${summary.recordedSetup.numVars}-Variable)`}
      content={KMAP_REPORT}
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
                value: `Record at least ${KMAP_MIN_READINGS} distinct Boolean functions to unlock final results.`,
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
          {powerOn ? `ON · ${numVars}-Var` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[165px]">
          {powerOn && evaluation
            ? `F = ${evaluation.minimizedSop}`
            : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0" data-testid="kmap-mobile-progress">
          {readings.length} / {KMAP_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={KMAP_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={KMAP_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed" data-testid="kmap-objective">
            {KMAP_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Simulation Bench */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <BooleanKmapSvg
          powerOn={powerOn}
          numVars={numVars}
          minterms={minterms}
          evaluation={evaluation}
        />

        {/* Sticky Live Readout Bar below Diagram while entering data */}
        <div
          data-testid="kmap-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Trainer Supply &amp; Mode</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON · ${numVars}-Var F(${varNames.join(',')})` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Selected Minterms</div>
              <div className="font-bold text-amber-300 mt-0.5 truncate" title={formatMintermSum(minterms)}>
                {formatMintermSum(minterms)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Minimized SOP (F)</div>
              <div className="font-bold text-emerald-300 mt-0.5 truncate">
                {powerOn && evaluation ? `F = ${evaluation.minimizedSop}` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Groups &amp; Truth-Table Check</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn && evaluation
                  ? `${evaluation.groups.length} grp · ${evaluation.verifiedRows}/${evaluation.totalRows} OK`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Simulation Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Interactive K-Map &amp; Truth Table Bench
            </h2>
          </div>

          <button
            type="button"
            data-testid="kmap-power-toggle"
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

        {/* Setup Mismatch Warning (keeps Result frozen to recorded setup) */}
        {setupMismatch && (
          <div
            data-testid="kmap-setup-mismatch"
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your observation table and Result are frozen for{' '}
                <strong>{summary.recordedSetup.numVars}-Variable</strong> functions, while the bench is
                currently previewing <strong>{numVars}-Variable</strong> mode. Restore{' '}
                {summary.recordedSetup.numVars}-Variable mode to add more readings or clear the table to
                start a new {numVars}-Variable dataset.
              </span>
            </div>
            <button
              type="button"
              data-testid="kmap-restore-setup"
              onClick={handleRestoreRecordedSetup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Restore {summary.recordedSetup.numVars}-Var Setup
            </button>
          </div>
        )}

        {/* Row 1: Variable Selector (3 or 4) + Curated Lab Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Variable Selector (3 or 4 Variables)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="kmap-vars-3"
                onClick={() => handleSelectNumVars(3)}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-semibold border text-left transition cursor-pointer ${
                  numVars === 3
                    ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                    : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="font-bold">3 Variables (A, B, C)</div>
                <div className="text-[11px] opacity-80">2×4 K-Map · 8 rows</div>
              </button>
              <button
                type="button"
                data-testid="kmap-vars-4"
                onClick={() => handleSelectNumVars(4)}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-semibold border text-left transition cursor-pointer ${
                  numVars === 4
                    ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                    : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="font-bold">4 Variables (A, B, C, D)</div>
                <div className="text-[11px] opacity-80">4×4 K-Map · 16 rows</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              2. Standard Lab Boolean Presets ({numVars}-Variable)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {KMAP_PRESETS[numVars].map((preset, idx) => {
                const isSelected =
                  preset.minterms.length === minterms.length &&
                  preset.minterms.every((m, i) => m === minterms[i]);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    data-testid={`kmap-preset-${idx}`}
                    onClick={() => handleApplyPreset(preset.minterms, preset.label)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-200'
                        : 'bg-[#080e1c] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-bold truncate">{preset.label}</div>
                    <div className="text-[10.5px] text-slate-400 truncate">{preset.shortDesc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Synchronized Interactive Truth Table Input + Direct Clickable K-Map Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Interactive Truth Table Input */}
          <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#080e1c] p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                  Truth Table Input (Click any row to toggle Y = 0 / 1)
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="kmap-clear-minterms"
                  onClick={() => {
                    setMinterms([]);
                    setStatusMsg('Reset all truth-table outputs to Y = 0.');
                  }}
                  className="px-2 py-1 rounded text-[11px] font-mono bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                >
                  All 0s
                </button>
                <button
                  type="button"
                  data-testid="kmap-fill-minterms"
                  onClick={() => {
                    setMinterms(Array.from({ length: totalRows }, (_, i) => i));
                    setStatusMsg('Set all truth-table outputs to Y = 1 (tautology).');
                  }}
                  className="px-2 py-1 rounded text-[11px] font-mono bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                >
                  All 1s
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-left">
                    <th className="py-1.5 px-2">Row</th>
                    {varNames.map((vn) => (
                      <th key={vn} className="py-1.5 px-2 text-center">
                        {vn}
                      </th>
                    ))}
                    <th className="py-1.5 px-2 text-center">Target Y</th>
                    <th className="py-1.5 px-2 text-center">Verified F_min</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {Array.from({ length: totalRows }, (_, m) => {
                    const bits = mintermToBits(m, numVars);
                    const isOne = mintermSet.has(m);
                    const verifiedRow = evaluation?.truthTable[m];
                    return (
                      <tr
                        key={`trow-${m}`}
                        className={isOne ? 'bg-emerald-950/20' : 'hover:bg-slate-900/40'}
                      >
                        <td className="py-1.5 px-2 text-slate-400">m{m}</td>
                        {bits.map((b, bi) => (
                          <td key={`${m}-b-${bi}`} className="py-1.5 px-2 text-center text-slate-300">
                            {b}
                          </td>
                        ))}
                        <td className="py-1.5 px-2 text-center">
                          <button
                            type="button"
                            data-testid={`kmap-tt-toggle-${m}`}
                            onClick={() => handleToggleMinterm(m)}
                            aria-label={`Toggle minterm m${m} output, currently ${isOne ? '1' : '0'}`}
                            className={`px-3 py-0.5 rounded font-bold border transition cursor-pointer ${
                              isOne
                                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                                : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                            }`}
                          >
                            {isOne ? '1' : '0'}
                          </button>
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          {powerOn && verifiedRow ? (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                verifiedRow.matches ? 'text-cyan-300' : 'text-rose-400'
                              }`}
                            >
                              {verifiedRow.verifiedY}
                              {verifiedRow.matches && (
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Gray-Code K-Map Entry Grid */}
          <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#080e1c] p-3 sm:p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Grid className="w-4 h-4 text-violet-400" aria-hidden="true" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-slate-200">
                  Interactive K-Map Grid ({numVars === 3 ? 'A \\ BC' : 'AB \\ CD'})
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Click any Gray-code cell to toggle its minterm directly (synchronized with the truth table).
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse font-mono text-xs text-center">
                  <thead>
                    <tr>
                      <th className="p-1.5 text-slate-400 border border-slate-800 bg-[#0b1324]">
                        {numVars === 3 ? 'A \\ BC' : 'AB \\ CD'}
                      </th>
                      {colLabels.map((cl) => (
                        <th
                          key={`in-col-${cl}`}
                          className="p-1.5 text-sky-300 border border-slate-800 bg-[#0b1324]"
                        >
                          {cl}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {kmapGrid.map((rowArr, r) => (
                      <tr key={`in-row-${rowLabels[r]}`}>
                        <th className="p-1.5 text-amber-300 border border-slate-800 bg-[#0b1324]">
                          {rowLabels[r]}
                        </th>
                        {rowArr.map((m) => {
                          const isOne = mintermSet.has(m);
                          return (
                            <td key={`in-cell-${m}`} className="p-1 border border-slate-800">
                              <button
                                type="button"
                                data-testid={`kmap-cell-toggle-${m}`}
                                onClick={() => handleToggleMinterm(m)}
                                aria-label={`Toggle K-map cell m${m}, currently ${isOne ? '1' : '0'}`}
                                className={`w-full py-2.5 rounded-md border transition cursor-pointer flex flex-col items-center justify-center ${
                                  isOne
                                    ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200'
                                    : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:border-slate-600'
                                }`}
                              >
                                <span className="text-[10px] opacity-70">m{m}</span>
                                <span className="text-base font-bold leading-tight">
                                  {isOne ? '1' : '0'}
                                </span>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Grouping Preview Note (respects Power OFF) */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1324] p-3 text-xs font-mono space-y-1">
              <div className="text-slate-400">Live K-Map Solver Status:</div>
              {powerOn && evaluation ? (
                <>
                  <div className="text-emerald-300 font-bold break-words">
                    F = {evaluation.minimizedSop}
                  </div>
                  <div className="text-slate-300">
                    Groups: {evaluation.groups.length} ({evaluation.groups.map((g) => g.term).join(', ') || 'none'}) · Literals:{' '}
                    {evaluation.canonicalLiterals} → {evaluation.minimizedLiterals} (
                    {evaluation.literalReductionPct.toFixed(2)}% reduction)
                  </div>
                </>
              ) : (
                <div className="text-slate-400">
                  Switch +5.0 V Power ON to compute prime implicants and verify the minimized SOP.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Record Button & Uncapped Progress Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <div className="space-y-0.5">
            <div
              className="text-xs sm:text-sm font-mono text-slate-200"
              data-testid="kmap-progress-count"
            >
              Recorded: <strong>{readings.length}</strong> reading{readings.length === 1 ? '' : 's'} (
              {KMAP_MIN_READINGS} distinct required to unlock Result)
            </div>
            <div className="text-xs text-slate-400">
              Record at least {KMAP_MIN_READINGS} distinct minterm functions in the same variable mode.
            </div>
          </div>

          <button
            type="button"
            data-testid="kmap-record-btn"
            onClick={handleRecordReading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Record Minimization Reading
          </button>
        </div>

        {statusMsg && (
          <div
            role="status"
            data-testid="kmap-status-msg"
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
            <span className="text-xs font-mono text-slate-400" data-testid="kmap-table-count">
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
                <th className="px-3 py-2.5">Vars</th>
                <th className="px-3 py-2.5">Minterms Selected</th>
                <th className="px-3 py-2.5">Groups (2^k)</th>
                <th className="px-3 py-2.5">Minimized SOP</th>
                <th className="px-3 py-2.5">Literals</th>
                <th className="px-3 py-2.5">Reduction</th>
                <th className="px-3 py-2.5">Verified</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Switch +5.0 V Power ON, choose minterms in the truth
                    table, and click <strong>Record Minimization Reading</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-900/40 ${
                      idx === Math.min(selectedGraphIdx, readings.length - 1) ? 'bg-slate-900/50' : ''
                    }`}
                  >
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300">{r.numVars}-Var</td>
                    <td className="px-3 py-2.5 text-amber-300 max-w-[180px] break-words">
                      {r.mintermsLabel}
                    </td>
                    <td className="px-3 py-2.5 text-violet-300">
                      {r.groupCount} ({r.groupSizesLabel})
                    </td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">
                      F = {r.minimizedSop}
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">
                      {r.canonicalLiterals} → {r.minimizedLiterals}
                    </td>
                    <td className="px-3 py-2.5 text-amber-200">
                      {r.literalReductionPct.toFixed(2)}%
                    </td>
                    <td className="px-3 py-2.5 text-cyan-300">
                      {r.verifiedRows}/{r.totalRows} ({r.verificationErrorPct.toFixed(2)}%)
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete K-map reading ${idx + 1}`}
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

      {/* Live Graph: Highlighted Gray-Code K-Map Grid */}
      <BooleanKmapGraph
        readings={readings}
        summary={summary}
        selectedIndex={selectedGraphIdx}
        onSelectIndex={setSelectedGraphIdx}
      />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={KMAP_TEXTS.formulaSummary}
        steps={calculationSteps}
        emptyText="Switch +5.0 V Power ON and record Boolean minimization readings above to view step-by-step prime implicant grouping, literal reduction, and truth-table verification calculations."
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={KMAP_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${KMAP_MIN_READINGS} distinct Boolean functions to unlock minimized SOP and truth-table verification results.`}
        discussion={
          summary.unlocked ? (
            <p>
              <strong>{summary.verdict}</strong> Every prime implicant group obeys the Gray-code
              power-of-two adjacency rule (<code>2^k</code> cells eliminate <code>k</code>{' '}
              variables), confirming that the minimized Sum-of-Products gate circuit is 100%
              logically equivalent to the full canonical truth table.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={KMAP_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={KMAP_VIVA} />
    </ExperimentShell>
  );
};
