import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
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
import { GaussEliminationGraph } from '../components/GaussEliminationGraph';
import { GaussEliminationSvg } from '../components/GaussEliminationSvg';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  GAUSS_PRECAUTIONS,
  GAUSS_REPORT,
  GAUSS_TEXTS,
  GAUSS_VIVA,
} from '../data/content/gauss-elimination-linear-equations';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  GAUSS_MIN_READINGS,
  GAUSS_PRESETS,
  GAUSS_PRESET_LIST,
  GaussPresetId,
  GaussReading,
  GaussSystemSize,
  cloneMatrix,
  computeGaussLiveState,
  computeGaussSummary,
  createGaussReading,
  getVariableNames,
  makeGaussMatrixSignature,
  validateGaussReading,
} from '../utils/gaussElimination';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'gauss-elimination-linear-equations';

export const GaussEliminationPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<GaussReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.matrixSignature}-stage-${r.stageIndex}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        presetId: 'circuit3' as GaussPresetId,
        size: (readings[0]?.size ?? 3) as GaussSystemSize,
        matrixA: readings[0]?.initialMatrixA ?? cloneMatrix(GAUSS_PRESETS.circuit3.matrixA),
        vectorB: readings[0]?.initialVectorB ?? [...GAUSS_PRESETS.circuit3.vectorB],
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Solver Workbench ALWAYS starts Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [presetId, setPresetId] = useState<GaussPresetId>(initialSettings.presetId);
  const [size, setSize] = useState<GaussSystemSize>(initialSettings.size);
  const [matrixA, setMatrixA] = useState<number[][]>(
    Array.isArray(initialSettings.matrixA) && initialSettings.matrixA.length === initialSettings.size
      ? cloneMatrix(initialSettings.matrixA)
      : cloneMatrix(GAUSS_PRESETS.circuit3.matrixA)
  );
  const [vectorB, setVectorB] = useState<number[]>(
    Array.isArray(initialSettings.vectorB) && initialSettings.vectorB.length === initialSettings.size
      ? [...initialSettings.vectorB]
      : [...GAUSS_PRESETS.circuit3.vectorB]
  );
  const [activeStage, setActiveStage] = useState<number>(1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { presetId, size, matrixA, vectorB });

  const live = useMemo(
    () => computeGaussLiveState({ powerOn, size, matrixA, vectorB, activeStage }),
    [powerOn, size, matrixA, vectorB, activeStage]
  );

  const currentSig = useMemo(
    () => makeGaussMatrixSignature(size, matrixA, vectorB),
    [size, matrixA, vectorB]
  );

  const validation = useMemo(() => validateGaussReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeGaussSummary(readings, currentSig),
    [readings, currentSig]
  );

  const vars = getVariableNames(size);
  const recordedVars = getVariableNames(summary.recordedSize ?? size);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Gauss Solver Workbench ON (${size}×${size} system, Stage ${activeStage} ready).`
          : 'Gauss Solver Workbench switched OFF.'
      );
      return next;
    });
  };

  const handleSelectPreset = (id: Exclude<GaussPresetId, 'custom'>) => {
    const spec = GAUSS_PRESETS[id];
    setPresetId(id);
    setSize(spec.size);
    setMatrixA(cloneMatrix(spec.matrixA));
    setVectorB([...spec.vectorB]);
    setActiveStage(1);
    const nextSig = makeGaussMatrixSignature(spec.size, spec.matrixA, spec.vectorB);
    if (readings.length > 0 && readings[0].matrixSignature !== nextSig) {
      setStatusMessage(
        'Matrix changed after recording. Existing stages and Result remain visible and frozen under the recorded system.'
      );
    } else {
      setStatusMessage(`Loaded ${spec.label}. ${spec.description}`);
    }
  };

  const handleSelectSize = (nextSize: GaussSystemSize) => {
    if (nextSize === size) return;
    handleSelectPreset(nextSize === 3 ? 'circuit3' : 'node4');
  };

  const handleMatrixCellChange = (r: number, c: number, raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    setPresetId('custom');
    setMatrixA((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row))
    );
  };

  const handleVectorBChange = (r: number, raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    setPresetId('custom');
    setVectorB((prev) => prev.map((v, ri) => (ri === r ? val : v)));
  };

  const handleRestoreRecordedMatrix = () => {
    if (summary.initialMatrixA && summary.initialVectorB && summary.recordedSize) {
      setSize(summary.recordedSize);
      setMatrixA(cloneMatrix(summary.initialMatrixA));
      setVectorB([...summary.initialVectorB]);
      setPresetId('custom');
      setStatusMessage(
        `Restored recorded ${summary.recordedSize}×${summary.recordedSize} augmented matrix [A | b].`
      );
    }
  };

  const handleRecordStage = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record stage yet.');
      return;
    }
    const row = createGaussReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.kind === 'back-substitution' && row.solution
        ? `Recorded ${row.stageLabel}: ${row.solution.map((v, i) => `${vars[i]} = ${v.toFixed(4)}`).join(', ')} (max |r_i| = ${row.maxResidual!.toExponential(2)}).`
        : `Recorded ${row.stageLabel} (${row.pivotInfo}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed elimination stage row.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setActiveStage(1);
    setStatusMessage('Cleared all Gauss elimination stage records.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setActiveStage(1);
    setStatusMessage('Gauss solver workbench reset. Power is OFF.');
  };

  const stageButtons = useMemo(() => {
    const list: Array<{ stage: number; label: string }> = [];
    for (let s = 1; s < size; s++) {
      list.push({ stage: s, label: `Stage ${s}: Col ${s} Elim` });
    }
    list.push({ stage: size, label: `Stage ${size}: Back Sub` });
    return list;
  }, [size]);

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];

    for (const r of summary.sortedReadings) {
      if (r.kind === 'elimination') {
        steps.push({
          title: `${steps.length + 1}. ${r.stageLabel} (${r.pivotInfo})`,
          expression: `Apply row operations R_i ← R_i − m_ik R_k using ${r.multipliersText}`,
          result: `Column ${r.stageIndex} below diagonal eliminated to 0`,
        });
      } else if (r.solution && r.axValues && r.initialVectorB) {
        const rv = getVariableNames(r.size);
        steps.push({
          title: `${steps.length + 1}. Back Substitution on Upper Triangular [U | c]`,
          expression: `Solve U_ii x_i = c_i − Σ_{j>i} U_ij x_j from ${rv[r.size - 1]} up to ${rv[0]}`,
          result: r.solution.map((v, i) => `${rv[i]} = ${v.toFixed(4)}`).join(', '),
        });
        steps.push({
          title: `${steps.length + 1}. Direct Substitution Verification (A x vs b)`,
          expression: r.axValues
            .map((axv, i) => `Eq${i + 1}: (Ax)_${i + 1}=${axv.toFixed(4)} vs b_${i + 1}=${r.initialVectorB[i].toFixed(4)}`)
            .join(' · '),
          result: `Max |r_i| = ${r.maxResidual!.toExponential(2)} (${r.relativeResidualPct!.toFixed(4)}% rel. error)`,
        });
      }
    }
    return steps;
  }, [summary.sortedReadings]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || !summary.solution || summary.maxResidual === null) return [];
    const solStr = summary.solution
      .map((v, i) => `${recordedVars[i]} = ${v.toFixed(4)}`)
      .join(', ');
    return [
      `Verified Solution Vector: (${solStr}) across ${summary.distinctReadingsCount} recorded Gauss elimination stages.`,
      `Direct substitution maximum residual ‖Ax − b‖∞ = ${summary.maxResidual.toExponential(2)} (relative residual = ${summary.relativeResidualPct!.toFixed(4)}%).`,
    ];
  }, [summary, recordedVars]);

  const reportTableHeaders = [
    'Stage',
    'Pivot & Swap',
    'Multipliers / Operation',
    'Diagonal / Solution',
    'Max Residual',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => {
    const rv = getVariableNames(r.size);
    const diagStr = r.solution
      ? r.solution.map((v, i) => `${rv[i]}=${v.toFixed(4)}`).join(', ')
      : `U_${r.stageIndex}${r.stageIndex} = ${r.pivotValue.toFixed(3)}`;
    return [
      r.stageLabel,
      r.pivotInfo,
      r.multipliersText,
      diagStr,
      r.maxResidual !== null ? r.maxResidual.toExponential(2) : '—',
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.axValues || !summary.initialVectorB) return undefined;
    return {
      title: `Direct Substitution Check: (Ax)_i vs b_i (${summary.recordedSize}×${summary.recordedSize} System)`,
      xLabel: 'Equation Index i',
      yLabel: 'Value (Ax)_i and b_i',
      series: [
        {
          name: 'Target b_i',
          kind: 'line',
          color: '#0284c7',
          points: summary.initialVectorB.map((v, i) => ({ x: i + 1, y: v })),
        },
        {
          name: 'Computed (Ax)_i',
          kind: 'line',
          color: '#059669',
          points: summary.axValues.map((v, i) => ({ x: i + 1, y: v })),
        },
      ],
    };
  }, [summary.axValues, summary.initialVectorB, summary.recordedSize]);

  const solutionDisplayText = useMemo(() => {
    if (!summary.isUnlocked || !summary.solution) return '—';
    return summary.solution.map((v, i) => `${recordedVars[i]} = ${v.toFixed(4)}`).join(', ');
  }, [summary.isUnlocked, summary.solution, recordedVars]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ONLINE' : 'OFF'}
        </span>
        <span className="text-sky-300">
          {size}×{size} · Stage {activeStage}/{size}
        </span>
        <span className="text-emerald-300">
          {powerOn && live.currentStageStep?.pivotValue !== null && live.currentStageStep?.pivotValue !== undefined
            ? `Piv ${live.currentStageStep.pivotValue.toFixed(2)}`
            : '—'}
        </span>
        <span className="text-slate-300" data-testid="gauss-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setActiveStage((s) => (s < size ? s + 1 : 1))}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          Next Stg
        </button>
        <button
          type="button"
          onClick={handleRecordStage}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record Stage {activeStage}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Solving Linear Equations by Gauss Elimination"
      subtitle="3×3 & 4×4 Linear Systems with Partial Pivoting, Back Substitution & Residual Verification"
      footerFormula={GAUSS_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="gauss-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {GAUSS_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Solving Linear Equations by Gauss Elimination"
          subtitle={`${summary.recordedSize ?? size}×${summary.recordedSize ?? size} System · Partial Pivoting & Back Substitution`}
          tableHeading="Observation Table: Gauss Elimination Stages, Pivots & Multipliers"
          content={GAUSS_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.solution && summary.maxResidual !== null
              ? [
                  {
                    label: 'Verified Solution Vector x',
                    value: solutionDisplayText,
                  },
                  {
                    label: 'Direct Substitution Max Residual ‖Ax − b‖∞',
                    value: `${summary.maxResidual.toExponential(2)} (${summary.relativeResidualPct!.toFixed(4)}% relative error)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record all elimination stages including Back Substitution to unlock the verified solution.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <GaussEliminationSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Gauss Elimination Workbench Controls — Matrix [A | b] & Stage Stepping
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Workbench
          </button>
        </div>

        {/* Row 1: Power + Size + Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Solver Workbench Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="gauss-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Solver Power ON' : 'Solver Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              2. Linear System Size
            </span>
            <div className="grid grid-cols-2 gap-2">
              {([3, 4] as GaussSystemSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleSelectSize(sz)}
                  data-testid={`gauss-size-${sz}`}
                  className={`py-2.5 px-3 rounded-lg font-mono text-sm font-bold border cursor-pointer transition-colors ${
                    size === sz
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {sz}×{sz} System
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Lab Preset Systems
            </span>
            <div className="flex flex-wrap gap-1.5">
              {GAUSS_PRESET_LIST.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p.id)}
                  data-testid={`gauss-preset-${p.id}`}
                  className={`px-2.5 py-1.5 rounded text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    presetId === p.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {p.label.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning (Matrix changed after recording) */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="gauss-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Augmented matrix changed after recording {summary.totalReadings} stage(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing stages and Result remain visible
                and frozen under the recorded matrix.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedMatrix}
              data-testid="gauss-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Matrix
            </button>
          </div>
        )}

        {/* Row 2: Editable Augmented Matrix [A | b] */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              4. Editable Augmented Matrix [A | b] ({size}×{size})
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Partial pivoting automatically selects max |a_rk| per column
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full max-w-xl text-xs font-mono border-collapse">
              <thead>
                <tr className="text-slate-400">
                  <th className="py-1 px-1 text-left">Eq</th>
                  {vars.map((v) => (
                    <th key={v} className="py-1 px-1 text-center text-amber-300">
                      {v}
                    </th>
                  ))}
                  <th className="py-1 px-2 text-center border-l border-amber-500/40 text-sky-300">
                    b
                  </th>
                </tr>
              </thead>
              <tbody>
                {matrixA.slice(0, size).map((row, r) => (
                  <tr key={`edit-row-${r}`}>
                    <td className="py-1 pr-2 text-slate-400 font-bold">R{r + 1}</td>
                    {row.slice(0, size).map((val, c) => (
                      <td key={`edit-${r}-${c}`} className="py-1 px-1">
                        <input
                          type="number"
                          step="1"
                          value={val}
                          onChange={(e) => handleMatrixCellChange(r, c, e.target.value)}
                          aria-label={`Matrix A row ${r + 1} column ${c + 1}`}
                          data-testid={`gauss-cell-${r}-${c}`}
                          className="w-full min-w-[54px] rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-center text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                      </td>
                    ))}
                    <td className="py-1 pl-2 border-l border-amber-500/40">
                      <input
                        type="number"
                        step="1"
                        value={vectorB[r] ?? 0}
                        onChange={(e) => handleVectorBChange(r, e.target.value)}
                        aria-label={`Vector b row ${r + 1}`}
                        data-testid={`gauss-b-${r}`}
                        className="w-full min-w-[54px] rounded border border-sky-700/60 bg-slate-900 px-2 py-1.5 text-center text-sky-200 font-bold focus:outline-none focus:border-sky-400"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Row 3: Stage Selector */}
        <div className="space-y-2">
          <span className="block text-xs font-mono text-slate-400">
            5. Select Gauss Elimination Stage (Execute & Record Stages 1 through {size})
          </span>
          <div className="flex flex-wrap gap-2">
            {stageButtons.map((sb) => {
              const recorded = summary.sortedReadings.some((r) => r.stageIndex === sb.stage);
              return (
                <button
                  key={sb.stage}
                  type="button"
                  onClick={() => setActiveStage(sb.stage)}
                  data-testid={`gauss-stage-${sb.stage}`}
                  className={`px-3 py-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    activeStage === sb.stage
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : recorded
                        ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:border-emerald-400'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {sb.label} {recorded ? '✓' : ''}
                </button>
              );
            })}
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
                data-testid="gauss-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="gauss-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordStage}
            data-testid="gauss-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Stage {activeStage} ({activeStage === size ? 'Back Substitution' : `Col ${activeStage} Elim`})
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="gauss-readings-progress">
            Recorded stages:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {GAUSS_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — Elimination Stages, Pivots & Multipliers
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="gauss-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Stage</th>
                  <th className="py-2.5 px-3">Pivot & Row Swap</th>
                  <th className="py-2.5 px-3">Multipliers / Step</th>
                  <th className="py-2.5 px-3">Solution / Pivot Value</th>
                  <th className="py-2.5 px-3">Max |Ax − b|</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                      No stages recorded yet. Switch the Solver Workbench ON and record Stage 1, Stage 2, and Back Substitution.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => {
                    const rv = getVariableNames(r.size);
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-amber-300 font-bold">{r.stageLabel}</td>
                        <td className="py-2 px-3 text-sky-300">{r.pivotInfo}</td>
                        <td className="py-2 px-3 text-slate-300">{r.multipliersText}</td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">
                          {r.solution
                            ? r.solution.map((v, i) => `${rv[i]}=${v.toFixed(4)}`).join(', ')
                            : `Pivot = ${r.pivotValue.toFixed(3)}`}
                        </td>
                        <td className="py-2 px-3 text-amber-200">
                          {r.maxResidual !== null ? r.maxResidual.toExponential(2) : '—'}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete ${r.stageLabel}`}
                            className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Step-by-Step Augmented Matrix Progression & Direct Substitution Chart */}
      <GaussEliminationGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={GAUSS_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch the Solver Workbench ON and record all elimination stages through Back Substitution to inspect pivots, multipliers, and direct substitution verification."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={GAUSS_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct elimination & back-substitution stages"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded matrix:</strong> {summary.mismatchDetail} Your recorded
              stages and verified Result remain visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Verified Solution Vector (A x = b)',
            value: solutionDisplayText,
            subValue: summary.isUnlocked
              ? `Solved from ${summary.recordedSize}×${summary.recordedSize} upper-triangular [U | c]`
              : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'gauss-result-solution',
          },
          {
            label: 'Direct Substitution Residual & % Error',
            value:
              summary.isUnlocked && summary.maxResidual !== null
                ? `‖Ax − b‖∞ = ${summary.maxResidual.toExponential(2)}`
                : '—',
            subValue:
              summary.isUnlocked && summary.relativeResidualPct !== null
                ? `Relative Residual Error = ${summary.relativeResidualPct.toFixed(4)}%`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'gauss-result-residual',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.solution && summary.maxResidual !== null ? (
            <p>
              <strong className="text-slate-100">Direct Substitution Verification:</strong> Gauss
              elimination with partial pivoting reduced the {summary.recordedSize}×
              {summary.recordedSize} augmented matrix cleanly to upper-triangular form without
              zero-pivot instability. Substituting ({solutionDisplayText}) back into the original
              equations yields a maximum residual of {summary.maxResidual.toExponential(2)} (
              {summary.relativeResidualPct!.toFixed(4)}% relative error), confirming an exact
              solution.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={GAUSS_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Solving Linear Equations by Gauss Elimination"
        questions={GAUSS_VIVA}
      />
    </ExperimentShell>
  );
};
